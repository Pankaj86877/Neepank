// Client-side PDF question & answer-key extractor (zero server, lazy-loads PDF.js)

export interface ParsedPdfQuestion {
  n: number;
  t: string;
  o: string[];
  a: number;
  subject: string;
  section: string;
  explanation: string;
}

export interface ParsedPdfResult {
  pages: number;
  hasEmbeddedText: boolean;
  questions: ParsedPdfQuestion[];
  answerCount: number;
}

interface PdfTextItem {
  str?: string;
  transform: number[];
}

interface PdfJsModule {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (params: { data: Uint8Array }) => {
    promise: Promise<{
      numPages: number;
      getPage: (p: number) => Promise<{
        getViewport: (opts: { scale: number }) => { width: number; height: number };
        getTextContent: () => Promise<{ items: PdfTextItem[] }>;
      }>;
      destroy: () => Promise<void>;
    }>;
  };
}

let pdfjsLib: PdfJsModule | null = null;

async function getPdfJs(): Promise<PdfJsModule> {
  if (!pdfjsLib) {
    // Load static ES module from /public/exam-prep/vendor without bundler resolution
    const dynamicImport = new Function("u", "return import(u)") as (u: string) => Promise<PdfJsModule>;
    pdfjsLib = await dynamicImport("/exam-prep/vendor/pdf.min.mjs");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/exam-prep/vendor/pdf.worker.min.mjs";
  }
  return pdfjsLib;
}

const Q_START_RE = /^(?:Q(?:uestion)?\.?\s*)?(\d{1,3})\s*[.):\-–]\s*/i;
const KEY_TITLE_RE =
  /\b(?:answer\s*key|correct\s*answers?|model\s*answers?|answer\s*sheet|answer\s*table|key\s*sheet)\b/i;
const SOL_HEAD_RE = /^S\.?\s*(\d{1,3})\s*[.)]\s*Ans\.?\s*\(?([a-e])\)?/i;
const INLINE_ANS_RE = /\b(?:ans(?:wer)?|correct\s*answer)\s*[:.\-–]?\s*\(?([a-e])\)?(?:\s*\.|$)/i;
const PAGE_NUM_RE = /^(?:page\s*\d+(?:\s*(?:of|\/)\s*\d+)?|\d+\s*(?:of|\/)\s*\d+|[-–|]\s*\d+\s*[-–|]|\d{1,3})$/i;
const WATERMARK_RE = /^(?:www\.|https?:\/\/|adda247\s*app|download\s*adda247|all\s*rights\s*reserved)/i;

const cleanWs = (s: unknown) =>
  String(s || "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const normRepeat = (s: string) => cleanWs(s).toLowerCase().replace(/\d+/g, "#");

interface Cell {
  x: number;
  y: number;
  t: string;
}

interface Row {
  y: number;
  cells: Cell[];
}

function itemsToRows(items: PdfTextItem[]): Row[] {
  const rows: Row[] = [];
  const sorted: Cell[] = items
    .filter((i) => i && i.str && i.str.trim())
    .map((i) => ({ x: i.transform[4], y: i.transform[5], t: (i.str || "").trim() }))
    .sort((a, b) => b.y - a.y || a.x - b.x);

  for (const it of sorted) {
    let r = rows[rows.length - 1];
    if (!r || Math.abs(r.y - it.y) > 3.5) {
      r = { y: it.y, cells: [] };
      rows.push(r);
    }
    r.cells.push(it);
  }
  for (const r of rows) r.cells.sort((a, b) => a.x - b.x);
  return rows;
}

const joinCells = (cells: Cell[]) => cleanWs(cells.map((c) => c.t).join(" "));

function findRepeatingDecor(pagesRows: Row[][]): Set<string> {
  const counts = new Map<string, number>();
  if (pagesRows.length < 2) return new Set();
  for (const rows of pagesRows) {
    const edges = [...rows.slice(0, 2), ...rows.slice(-2)];
    const seen = new Set<string>();
    for (const r of edges) {
      const txt = joinCells(r.cells);
      if (txt.length >= 6 && !Q_START_RE.test(txt)) seen.add(normRepeat(txt));
    }
    for (const k of seen) counts.set(k, (counts.get(k) || 0) + 1);
  }
  const decor = new Set<string>();
  for (const [k, v] of counts) if (v >= 2) decor.add(k);
  return decor;
}

function pageRowsToLines(rows: Row[], width: number, height: number, decor: Set<string>): string[] {
  const filtered = rows.filter((r, idx) => {
    const txt = joinCells(r.cells);
    if (!txt || WATERMARK_RE.test(txt)) return false;
    if (Q_START_RE.test(txt)) return true;
    const isEdge = idx < 2 || idx >= rows.length - 2 || r.y > height * 0.92 || r.y < height * 0.07;
    if (isEdge && (PAGE_NUM_RE.test(txt) || decor.has(normRepeat(txt)))) return false;
    return true;
  });
  if (!filtered.length) return [];

  if (
    filtered.some(
      (r) => KEY_TITLE_RE.test(joinCells(r.cells)) || SOL_HEAD_RE.test(joinCells(r.cells))
    )
  ) {
    return filtered.map((r) => joinCells(r.cells));
  }

  const rightStarts = filtered.flatMap((r) =>
    r.cells
      .filter((c) => c.x > width * 0.38 && c.x < width * 0.65 && Q_START_RE.test(c.t))
      .map((c) => c.x)
  );
  if (rightStarts.length >= 2) {
    const splitX = width * 0.48;
    const left: string[] = [];
    const right: string[] = [];
    for (const r of filtered) {
      const lc = r.cells.filter((c) => c.x < splitX);
      const rc = r.cells.filter((c) => c.x >= splitX);
      if (lc.length) left.push(joinCells(lc));
      if (rc.length) right.push(joinCells(rc));
    }
    return [...left, ...right];
  }
  return filtered.map((r) => joinCells(r.cells));
}

function splitOptions(raw: string): { stem: string; opts: string[] } {
  const re = /(?:^|\s)\(?([A-Ea-e])[).]\s+(?=\S)/g;
  const hits: { letter: string; start: number; end: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw)) !== null) {
    hits.push({ letter: m[1].toLowerCase(), start: m.index, end: m.index + m[0].length });
  }
  for (let i = 0; i < hits.length; i++) {
    if (hits[i].letter !== "a") continue;
    const seq = [hits[i]];
    const want = ["b", "c", "d", "e"];
    let wi = 0;
    for (let j = i + 1; j < hits.length && wi < want.length; j++) {
      if (hits[j].letter === want[wi]) {
        seq.push(hits[j]);
        wi++;
      }
    }
    if (seq.length === 4 || seq.length === 5) {
      const stem = cleanWs(raw.slice(0, seq[0].start));
      const opts = seq.map((h, idx) => {
        const nextStart = idx + 1 < seq.length ? seq[idx + 1].start : raw.length;
        return cleanWs(raw.slice(h.end, nextStart));
      });
      if (opts.every((o) => o.length > 0 && o.length <= 320)) {
        return { stem, opts };
      }
    }
  }
  return { stem: cleanWs(raw), opts: [] };
}

function parseAnswerKeyLines(
  lines: string[],
  answers: Record<number, string>,
  explanations: Record<number, string>
) {
  let curSolNum: number | null = null;
  for (const line of lines) {
    const solM = line.match(SOL_HEAD_RE);
    if (solM) {
      curSolNum = Number(solM[1]);
      answers[curSolNum] = solM[2].toLowerCase();
      const rest = cleanWs(
        line.slice(solM[0].length).replace(/^sol(?:ution)?\.?\s*[:\-–]?\s*/i, "")
      );
      if (rest) explanations[curSolNum] = rest;
      continue;
    }
    const pairRe = /\b(\d{1,3})\s*[.):\-–\s]\s*\(?([A-Ea-e])\)?(?=\s|$|,|;)/g;
    let pm: RegExpExecArray | null;
    let foundPairs = 0;
    while ((pm = pairRe.exec(line)) !== null) {
      const qn = Number(pm[1]);
      if (qn >= 1 && qn <= 300) {
        answers[qn] = pm[2].toLowerCase();
        foundPairs++;
      }
    }
    if (foundPairs === 0 && curSolNum !== null && !WATERMARK_RE.test(line)) {
      const cleaned = cleanWs(line.replace(/^sol(?:ution)?\.?\s*[:\-–]?\s*/i, ""));
      if (cleaned) {
        explanations[curSolNum] = explanations[curSolNum]
          ? `${explanations[curSolNum]} ${cleaned}`
          : cleaned;
      }
    }
  }
}

export async function parseUploadedPdf(
  file: File,
  onProgress?: (pct: number, msg: string) => void
): Promise<ParsedPdfResult> {
  const lib = await getPdfJs();
  onProgress?.(10, "Reading PDF pages…");
  const buf = new Uint8Array(await file.arrayBuffer());
  const doc = await lib.getDocument({ data: buf }).promise;
  const maxPages = Math.min(doc.numPages, 120);
  const pagesRows: Row[][] = [];
  const dims: { width: number; height: number }[] = [];
  let totalChars = 0;

  for (let p = 1; p <= maxPages; p++) {
    const page = await doc.getPage(p);
    const vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    const rows = itemsToRows(tc.items);
    for (const r of rows) totalChars += joinCells(r.cells).length;
    pagesRows.push(rows);
    dims.push({ width: vp.width, height: vp.height });
    if (p % 3 === 0 || p === maxPages) {
      onProgress?.(10 + Math.round((p / maxPages) * 65), `Scanning page ${p} of ${maxPages}…`);
    }
  }
  await doc.destroy();

  if (totalChars < 120) {
    return {
      pages: doc.numPages,
      hasEmbeddedText: false,
      questions: [],
      answerCount: 0,
    };
  }

  onProgress?.(82, "Detecting questions, options, and answer key…");
  const decor = findRepeatingDecor(pagesRows);
  const lines: string[] = [];
  for (let i = 0; i < pagesRows.length; i++) {
    lines.push(...pageRowsToLines(pagesRows[i], dims[i].width, dims[i].height, decor));
  }

  const questions: { n: number; raw: string }[] = [];
  const answers: Record<number, string> = {};
  const explanations: Record<number, string> = {};
  const keyLines: string[] = [];
  let cur: { n: number; raw: string } | null = null;
  let inKey = false;

  for (const line of lines) {
    if (inKey) {
      keyLines.push(line);
      continue;
    }
    if (SOL_HEAD_RE.test(line) || (questions.length >= 3 && KEY_TITLE_RE.test(line))) {
      inKey = true;
      keyLines.push(line);
      continue;
    }
    const inlineOnly = line.match(
      /^(?:ans(?:wer)?|correct\s*answer)\s*[:.\-–]?\s*\(?([a-e])\)?\s*\.?$/i
    );
    if (inlineOnly && cur) {
      answers[cur.n] = inlineOnly[1].toLowerCase();
      continue;
    }
    const qm = line.match(Q_START_RE);
    if (qm) {
      const qn = Number(qm[1]);
      const rest = line.slice(qm[0].length).trim();
      if (questions.length >= 5 && /^\(?[a-e]\)?$/i.test(rest)) {
        inKey = true;
        keyLines.push(line);
        continue;
      }
      if (qn >= 1 && qn <= 300) {
        cur = { n: qn, raw: rest };
        questions.push(cur);
        continue;
      }
    }
    if (cur) {
      const im = line.match(INLINE_ANS_RE);
      if (im && line.length < 40) {
        answers[cur.n] = im[1].toLowerCase();
        const before = cleanWs(line.slice(0, im.index));
        if (before) cur.raw += " " + before;
      } else {
        cur.raw += " " + line;
      }
    }
  }

  if (keyLines.length) parseAnswerKeyLines(keyLines, answers, explanations);

  const parsed: ParsedPdfQuestion[] = [];
  const seen = new Set<number>();
  for (const q of questions) {
    if (seen.has(q.n)) continue;
    const { stem, opts } = splitOptions(q.raw);
    if (stem.length < 6 || opts.length < 4) continue;
    seen.add(q.n);
    const letter = answers[q.n];
    const ansIdx = letter ? "abcde".indexOf(letter) : -1;
    parsed.push({
      n: q.n,
      t: stem,
      o: opts,
      a: ansIdx >= 0 && ansIdx < opts.length ? ansIdx : -1,
      subject: "Uploaded PDF",
      section: "Uploaded PDF",
      explanation: explanations[q.n] ? String(explanations[q.n]).slice(0, 700) : "",
    });
  }

  onProgress?.(100, "Done");
  return {
    pages: maxPages,
    hasEmbeddedText: true,
    questions: parsed,
    answerCount: parsed.filter((q) => q.a >= 0).length,
  };
}
