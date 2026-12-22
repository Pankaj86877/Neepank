import { extractTableFromTextItems } from "./pdfTableExtractor";

export interface FormattedRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  fontSize?: number;
}

export type WordBlock =
  | { type: "heading"; level: 1 | 2 | 3; runs: FormattedRun[] }
  | { type: "paragraph"; runs: FormattedRun[] }
  | { type: "list"; ordered: boolean; items: FormattedRun[][] }
  | { type: "table"; rows: FormattedRun[][][] };

export interface ExtractedWordPage {
  pageNumber: number;
  blocks: WordBlock[];
  isTwoColumn: boolean;
  hasText: boolean;
  charCount: number;
  tableCount: number;
  headingCount: number;
  listCount: number;
}

interface RawSpan {
  text: string;
  x: number;
  xEnd: number;
  y: number;
  fontH: number;
  bold: boolean;
  italic: boolean;
}

interface LineSegment {
  x: number;
  xEnd: number;
  y: number;
  fontH: number;
  runs: FormattedRun[];
  plainText: string;
}

interface VisualLine {
  anchorY: number;
  y: number;
  spans: RawSpan[];
  segments: LineSegment[];
}

function median(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function weightedBodyFontHeight(spans: RawSpan[]): number {
  if (spans.length === 0) return 11;
  const buckets = new Map<number, number>();
  for (const s of spans) {
    const rounded = Math.round(s.fontH * 2) / 2;
    buckets.set(rounded, (buckets.get(rounded) || 0) + s.text.trim().length);
  }
  let bestH = 11;
  let bestWeight = -1;
  for (const [h, weight] of buckets.entries()) {
    if (weight > bestWeight) {
      bestWeight = weight;
      bestH = h;
    }
  }
  return bestH;
}

function detectFontStyle(
  fontName: string | undefined,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  styles: Record<string, any> | undefined,
  resolvedFontName?: string
): { bold: boolean; italic: boolean } {
  const family = fontName && styles && styles[fontName]?.fontFamily ? String(styles[fontName].fontFamily) : "";
  const combined = `${fontName || ""} ${family} ${resolvedFontName || ""}`;
  const bold = /bold|black|heavy|semibold|demibold|demi|-bd\b|_bd\b|700|800|900/i.test(combined);
  const italic = /italic|oblique|slant|-it\b|_it\b/i.test(combined);
  return { bold, italic };
}

function runsToPlainText(runs: FormattedRun[]): string {
  return runs.map((r) => r.text).join("").replace(/\s+/g, " ").trim();
}

function mergeRuns(existing: FormattedRun[], incoming: FormattedRun[], joinWithSpace: boolean): FormattedRun[] {
  const result = existing.map((r) => ({ ...r }));
  if (incoming.length === 0) return result;

  if (joinWithSpace && result.length > 0) {
    const last = result[result.length - 1];
    const firstIn = incoming[0];
    if (!/\s$/.test(last.text) && !/^\s/.test(firstIn.text)) {
      last.text = `${last.text} `;
    }
  }

  for (const run of incoming) {
    const last = result[result.length - 1];
    if (
      last &&
      Boolean(last.bold) === Boolean(run.bold) &&
      Boolean(last.italic) === Boolean(run.italic) &&
      Math.abs((last.fontSize || 0) - (run.fontSize || 0)) < 0.6
    ) {
      last.text += run.text;
    } else {
      result.push({ ...run });
    }
  }

  return result;
}

function isBulletLine(text: string): { isBullet: boolean; ordered: boolean; strippedPrefixLen: number } {
  const trimmed = text.trimStart();
  const leadingOffset = text.length - trimmed.length;

  const bulletMatch = trimmed.match(/^([•●○▪▫‣◦✓✔–—*-])\s+(.+)$/);
  if (bulletMatch) {
    return {
      isBullet: true,
      ordered: false,
      strippedPrefixLen: leadingOffset + bulletMatch[1].length + (trimmed.length - bulletMatch[1].length - bulletMatch[2].length),
    };
  }

  const orderedMatch = trimmed.match(/^(\d{1,3}[.)]|\([a-zA-Z0-9]{1,3}\)|[a-zA-Z][.)])\s+(.+)$/);
  if (orderedMatch) {
    return {
      isBullet: true,
      ordered: true,
      strippedPrefixLen: leadingOffset + orderedMatch[1].length + (trimmed.length - orderedMatch[1].length - orderedMatch[2].length),
    };
  }

  return { isBullet: false, ordered: false, strippedPrefixLen: 0 };
}

function stripLeadingCharsFromRuns(runs: FormattedRun[], countToStrip: number): FormattedRun[] {
  let remaining = countToStrip;
  const out: FormattedRun[] = [];
  for (const r of runs) {
    if (remaining <= 0) {
      out.push({ ...r });
      continue;
    }
    if (r.text.length <= remaining) {
      remaining -= r.text.length;
      continue;
    }
    out.push({ ...r, text: r.text.slice(remaining).replace(/^\s+/, "") });
    remaining = 0;
  }
  return out;
}

function isListMarkerOnly(text: string): boolean {
  const t = text.trim();
  return /^([•●○▪▫‣◦✓✔*-]|\d{1,3}[.)]|\([a-zA-Z0-9]{1,3}\))$/.test(t);
}

/**
 * Group adjacent horizontal spans on a single visual baseline into formatted segments.
 */
function buildLineSegments(spans: RawSpan[], medianFontH: number): LineSegment[] {
  if (spans.length === 0) return [];
  const sorted = [...spans].sort((a, b) => a.x - b.x);
  const rowFontH = median(
    sorted.map((s) => s.fontH),
    medianFontH
  );
  const segGap = Math.max(5.5, rowFontH * 0.72);
  const tightGap = Math.max(1.2, rowFontH * 0.14);

  const segments: LineSegment[] = [];

  for (const span of sorted) {
    const cleanStr = span.text;
    if (!cleanStr.replace(/\s+/g, "")) continue;

    const lastSeg = segments[segments.length - 1];
    const run: FormattedRun = {
      text: cleanStr,
      bold: span.bold,
      italic: span.italic,
      fontSize: span.fontH,
    };

    if (lastSeg && span.x - lastSeg.xEnd <= segGap) {
      const gap = span.x - lastSeg.xEnd;
      lastSeg.runs = mergeRuns(lastSeg.runs, [run], gap > tightGap);
      lastSeg.xEnd = Math.max(lastSeg.xEnd, span.xEnd);
      lastSeg.fontH = Math.max(lastSeg.fontH, span.fontH);
      lastSeg.plainText = runsToPlainText(lastSeg.runs);
    } else {
      segments.push({
        x: span.x,
        xEnd: span.xEnd,
        y: span.y,
        fontH: span.fontH,
        runs: [run],
        plainText: runsToPlainText([run]),
      });
    }
  }

  return segments;
}

/**
 * Parse a contiguous vertical stream of lines (already ordered top-to-bottom within a single reading column)
 * into Headings, Paragraphs, Lists, and Tables.
 */
function parseLinesStreamToBlocks(
  lines: VisualLine[],
  bodyFontH: number,
  allowTableDetection: boolean
): WordBlock[] {
  if (lines.length === 0) return [];

  // Normalize lines where segment[0] is just a bullet marker ("•" or "1.") and segment[1] is the body
  const normalizedLines: VisualLine[] = lines.map((line) => {
    if (line.segments.length >= 2 && isListMarkerOnly(line.segments[0].plainText)) {
      const mergedRuns = line.segments.reduce<FormattedRun[]>(
        (acc, seg, idx) => mergeRuns(acc, seg.runs, idx > 0),
        []
      );
      const mergedSeg: LineSegment = {
        x: line.segments[0].x,
        xEnd: line.segments[line.segments.length - 1].xEnd,
        y: line.y,
        fontH: Math.max(...line.segments.map((s) => s.fontH)),
        runs: mergedRuns,
        plainText: runsToPlainText(mergedRuns),
      };
      return { ...line, segments: [mergedSeg] };
    }
    return line;
  });

  const blocks: WordBlock[] = [];
  let idx = 0;

  // Estimate column horizontal bounds for paragraph wrapping heuristic
  const segStarts = normalizedLines.flatMap((l) => l.segments.map((s) => s.x));
  const segEnds = normalizedLines.flatMap((l) => l.segments.map((s) => s.xEnd));
  const streamLeft = segStarts.length ? Math.min(...segStarts) : 0;
  const streamRight = segEnds.length ? Math.max(...segEnds) : 500;
  const streamWidth = Math.max(120, streamRight - streamLeft);

  while (idx < normalizedLines.length) {
    const line = normalizedLines[idx];

    // 1. Check if starting a contiguous table block (2+ consecutive multi-segment lines)
    if (allowTableDetection && line.segments.length >= 2) {
      let tableEnd = idx;
      while (tableEnd + 1 < normalizedLines.length) {
        const nextLine = normalizedLines[tableEnd + 1];
        const yGap = normalizedLines[tableEnd].y - nextLine.y;
        const maxRowGap = Math.max(24, bodyFontH * 3.0);
        if (yGap > maxRowGap) break;
        if (nextLine.segments.length >= 2) {
          tableEnd += 1;
        } else {
          break;
        }
      }

      if (tableEnd > idx) {
        // Reconstruct grid cleanly using coordinate column alignment
        const sliceLines = normalizedLines.slice(idx, tableEnd + 1);
        const syntheticItems = sliceLines.flatMap((l) =>
          l.segments.map((seg) => ({
            str: seg.plainText,
            transform: [1, 0, 0, 1, seg.x, l.y],
            width: Math.max(2, seg.xEnd - seg.x),
            height: seg.fontH,
          }))
        );
        const extracted = extractTableFromTextItems(syntheticItems, 1);

        if (extracted.colCount >= 2 && extracted.rows.length >= 2) {
          // Convert extracted string rows back into FormattedRun[][][] preserving bold where line was bold
          const formattedRows: FormattedRun[][][] = extracted.rows.map((cells, rIdx) => {
            const sourceLine = sliceLines[rIdx];
            const lineAllBold =
              sourceLine &&
              sourceLine.segments.every((s) => s.runs.every((r) => Boolean(r.bold)));
            return cells.map((cellText) =>
              cellText
                ? [{ text: cellText, bold: rIdx === 0 || lineAllBold, fontSize: bodyFontH }]
                : []
            );
          });

          blocks.push({ type: "table", rows: formattedRows });
          idx = tableEnd + 1;
          continue;
        }
      }
    }

    // Merge multi-segment single line (not part of a multi-row table) cleanly in reading order
    const seg: LineSegment =
      line.segments.length === 1
        ? line.segments[0]
        : {
            x: line.segments[0].x,
            xEnd: line.segments[line.segments.length - 1].xEnd,
            y: line.y,
            fontH: Math.max(...line.segments.map((s) => s.fontH)),
            runs: line.segments.reduce<FormattedRun[]>(
              (acc, s, i) => mergeRuns(acc, s.runs, i > 0),
              []
            ),
            plainText: line.segments.map((s) => s.plainText).join(" ").trim(),
          };

    const text = seg.plainText;
    if (!text) {
      idx += 1;
      continue;
    }

    // 2. Check List Item (bullet or numbered)
    const listCheck = isBulletLine(text);
    if (listCheck.isBullet) {
      const listItems: FormattedRun[][] = [];
      const ordered = listCheck.ordered;

      while (idx < normalizedLines.length) {
        const curLine = normalizedLines[idx];
        if (curLine.segments.length >= 2 && allowTableDetection) {
          // Peek if next line continues a table
          const nextLine = normalizedLines[idx + 1];
          if (nextLine && nextLine.segments.length >= 2) break;
        }

        const curRuns =
          curLine.segments.length === 1
            ? curLine.segments[0].runs
            : curLine.segments.reduce<FormattedRun[]>(
                (acc, s, i) => mergeRuns(acc, s.runs, i > 0),
                []
              );
        const curText = runsToPlainText(curRuns);
        const curCheck = isBulletLine(curText);

        if (curCheck.isBullet && curCheck.ordered === ordered) {
          let itemRuns = stripLeadingCharsFromRuns(curRuns, curCheck.strippedPrefixLen);
          let prevItemY = curLine.y;
          idx += 1;

          // Pull wrapped continuation lines of this list item
          while (idx < normalizedLines.length) {
            const contLine = normalizedLines[idx];
            if (contLine.segments.length >= 2 && allowTableDetection) break;
            const contSeg = contLine.segments[0];
            if (!contSeg) break;
            const contCheck = isBulletLine(contSeg.plainText);
            if (contCheck.isBullet) break;
            if (contSeg.fontH >= bodyFontH * 1.18) break;
            const yGap = prevItemY - contLine.y;
            if (yGap > Math.max(18, bodyFontH * 1.85)) break;
            // Continuation lines in bullet lists typically indent at least as far as the bullet body or wrap naturally
            if (contSeg.x < curLine.segments[0].x - 6) break;

            itemRuns = mergeRuns(itemRuns, contSeg.runs, true);
            prevItemY = contLine.y;
            idx += 1;
          }

          listItems.push(itemRuns);
        } else {
          break;
        }
      }

      if (listItems.length > 0) {
        blocks.push({ type: "list", ordered, items: listItems });
        continue;
      }
    }

    // 3. Check Heading (larger font OR standalone short all-bold line)
    const allBold = seg.runs.length > 0 && seg.runs.every((r) => Boolean(r.bold) || !r.text.trim());
    const nextLineGap =
      idx + 1 < normalizedLines.length ? line.y - normalizedLines[idx + 1].y : Infinity;

    if (seg.fontH >= bodyFontH * 1.42 && text.length <= 150) {
      blocks.push({ type: "heading", level: 1, runs: seg.runs });
      idx += 1;
      continue;
    }

    if (seg.fontH >= bodyFontH * 1.16 && text.length <= 150) {
      blocks.push({ type: "heading", level: 2, runs: seg.runs });
      idx += 1;
      continue;
    }

    if (
      allBold &&
      text.length <= 95 &&
      !/[.,;]$/.test(text) &&
      (nextLineGap > bodyFontH * 1.25 || seg.xEnd - seg.x < streamWidth * 0.72)
    ) {
      blocks.push({ type: "heading", level: 3, runs: seg.runs });
      idx += 1;
      continue;
    }

    // 4. Paragraph grouping across wrapped consecutive lines
    let paraRuns = [...seg.runs];
    let prevLine = line;
    let prevSeg = seg;
    idx += 1;

    while (idx < normalizedLines.length) {
      const nextLine = normalizedLines[idx];
      if (allowTableDetection && nextLine.segments.length >= 2) {
        const peekAfter = normalizedLines[idx + 1];
        if (peekAfter && peekAfter.segments.length >= 2) break;
      }

      const nextSeg =
        nextLine.segments.length === 1
          ? nextLine.segments[0]
          : {
              x: nextLine.segments[0].x,
              xEnd: nextLine.segments[nextLine.segments.length - 1].xEnd,
              y: nextLine.y,
              fontH: Math.max(...nextLine.segments.map((s) => s.fontH)),
              runs: nextLine.segments.reduce<FormattedRun[]>(
                (acc, s, i) => mergeRuns(acc, s.runs, i > 0),
                []
              ),
              plainText: nextLine.segments.map((s) => s.plainText).join(" ").trim(),
            };

      const nextText = nextSeg.plainText;
      if (!nextText) break;
      if (isBulletLine(nextText).isBullet) break;
      if (nextSeg.fontH >= bodyFontH * 1.16) break;

      const yGap = prevLine.y - nextLine.y;
      if (yGap > Math.max(18, bodyFontH * 1.88)) break;

      // Short preceding line that ended with sentence punctuation -> break paragraph
      const prevWidth = prevSeg.xEnd - prevSeg.x;
      const endsWithSentenceStop = /[.!?:]$/.test(prevSeg.plainText);
      if (endsWithSentenceStop && prevWidth < streamWidth * 0.68) break;

      // All-bold short next line is likely an inline subheading
      const nextAllBold = nextSeg.runs.every((r) => Boolean(r.bold) || !r.text.trim());
      if (nextAllBold && nextText.length <= 80 && !/[.,;]$/.test(nextText)) break;

      paraRuns = mergeRuns(paraRuns, nextSeg.runs, true);
      prevLine = nextLine;
      prevSeg = nextSeg;
      idx += 1;
    }

    blocks.push({ type: "paragraph", runs: paraRuns });
  }

  return blocks;
}

/**
 * Detect whether a contiguous range of lines on a page forms a 2-column prose layout
 * with a clean vertical gutter near the center of the page.
 */
function findTwoColumnZone(
  lines: VisualLine[],
  pageWidth: number
): { startIdx: number; endIdx: number; xSplit: number } | null {
  if (lines.length < 4 || pageWidth <= 0) return null;

  const minGapX = pageWidth * 0.34;
  const maxGapX = pageWidth * 0.66;

  // Candidate splits from rows having exactly 2 well-separated segments around center
  const splitCandidates: Array<{ idx: number; split: number; leftText: string; rightText: string }> = [];

  lines.forEach((line, idx) => {
    if (line.segments.length === 2) {
      const [left, right] = line.segments;
      const gap = right.x - left.xEnd;
      const mid = (left.xEnd + right.x) / 2;
      if (gap >= 10 && mid >= minGapX && mid <= maxGapX) {
        splitCandidates.push({
          idx,
          split: mid,
          leftText: left.plainText,
          rightText: right.plainText,
        });
      }
    }
  });

  if (splitCandidates.length < 3) return null;

  // Require prose wrapping evidence so concise 2-column tables aren't split into two separate lists
  const proseLikes = splitCandidates.filter(
    (c) => c.leftText.length >= 22 || c.rightText.length >= 22
  ).length;
  if (proseLikes < 2) return null;

  const xSplit = median(
    splitCandidates.map((c) => c.split),
    pageWidth / 2
  );

  // Verify zero crossing prose segments inside the contiguous 2-column band
  const firstCand = splitCandidates[0].idx;
  const lastCand = splitCandidates[splitCandidates.length - 1].idx;

  let startIdx = firstCand;
  while (startIdx > 0) {
    const prev = lines[startIdx - 1];
    const crosses = prev.segments.some((s) => s.x < xSplit - 6 && s.xEnd > xSplit + 6);
    if (crosses) break;
    // Also stop if previous single segment is centered/full heading above columns
    if (
      prev.segments.length === 1 &&
      prev.segments[0].fontH >= 14 &&
      prev.segments[0].x > pageWidth * 0.18
    ) {
      break;
    }
    startIdx -= 1;
  }

  let endIdx = lastCand;
  while (endIdx + 1 < lines.length) {
    const next = lines[endIdx + 1];
    const crosses = next.segments.some((s) => s.x < xSplit - 6 && s.xEnd > xSplit + 6);
    if (crosses) break;
    endIdx += 1;
  }

  // Ensure inside [startIdx..endIdx], lines don't cross xSplit or contain 3+ column tables
  let crossingLines = 0;
  let threePlusColLines = 0;
  for (let i = startIdx; i <= endIdx; i++) {
    const l = lines[i];
    if (l.segments.length >= 3) threePlusColLines += 1;
    if (l.segments.some((s) => s.x < xSplit - 8 && s.xEnd > xSplit + 8)) {
      crossingLines += 1;
    }
  }

  if (crossingLines > 0 || threePlusColLines >= 2) return null;

  return { startIdx, endIdx, xSplit };
}

/**
 * Extract structured Word blocks (headings, paragraphs, lists, tables, 2-column reading order)
 * from a single PDF page's getTextContent() output.
 */
export function extractWordContentFromPage(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rawItems: any[],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  styles: Record<string, any> | undefined,
  pageWidth: number,
  pageNumber: number,
  resolveFontName?: (fontId: string) => string
): ExtractedWordPage {
  const spans: RawSpan[] = [];

  for (const item of rawItems) {
    if (!item || typeof item.str !== "string" || !Array.isArray(item.transform)) continue;
    if (!item.str.replace(/\s+/g, "")) continue;

    const tx = Number(item.transform[4]) || 0;
    const ty = Number(item.transform[5]) || 0;
    const fontH = Math.max(
      4,
      Number(item.height) ||
        Math.hypot(Number(item.transform[1]) || 0, Number(item.transform[3]) || 0) ||
        11
    );
    const width =
      Number(item.width) > 0
        ? Number(item.width)
        : Math.max(2, item.str.length * fontH * 0.45);

    const extraName = item.fontName && resolveFontName ? resolveFontName(item.fontName) : "";
    const { bold, italic } = detectFontStyle(item.fontName, styles, extraName);

    spans.push({
      text: item.str,
      x: tx,
      xEnd: tx + width,
      y: ty,
      fontH,
      bold,
      italic,
    });
  }

  if (spans.length === 0) {
    return {
      pageNumber,
      blocks: [],
      isTwoColumn: false,
      hasText: false,
      charCount: 0,
      tableCount: 0,
      headingCount: 0,
      listCount: 0,
    };
  }

  const bodyFontH = weightedBodyFontHeight(spans);
  const yTolerance = Math.max(3, bodyFontH * 0.45);

  spans.sort((a, b) => {
    if (Math.abs(b.y - a.y) > yTolerance * 0.35) return b.y - a.y;
    return a.x - b.x;
  });

  const lines: VisualLine[] = [];
  for (const span of spans) {
    let matched: VisualLine | null = null;
    for (let i = lines.length - 1; i >= 0 && i >= lines.length - 5; i--) {
      if (Math.abs(span.y - lines[i].anchorY) <= yTolerance) {
        matched = lines[i];
        break;
      }
    }

    if (matched) {
      matched.spans.push(span);
      const n = matched.spans.length;
      matched.y = (matched.y * (n - 1) + span.y) / n;
    } else {
      lines.push({
        anchorY: span.y,
        y: span.y,
        spans: [span],
        segments: [],
      });
    }
  }

  lines.sort((a, b) => b.y - a.y);
  for (const line of lines) {
    line.segments = buildLineSegments(line.spans, bodyFontH);
  }

  const nonEmptyLines = lines.filter((l) => l.segments.length > 0);
  const twoColZone = findTwoColumnZone(nonEmptyLines, pageWidth);

  let blocks: WordBlock[] = [];
  let isTwoColumn = false;

  if (twoColZone) {
    isTwoColumn = true;
    const topLines = nonEmptyLines.slice(0, twoColZone.startIdx);
    const middleLines = nonEmptyLines.slice(twoColZone.startIdx, twoColZone.endIdx + 1);
    const bottomLines = nonEmptyLines.slice(twoColZone.endIdx + 1);

    const leftColLines: VisualLine[] = [];
    const rightColLines: VisualLine[] = [];

    for (const l of middleLines) {
      const leftSegs = l.segments.filter((s) => s.xEnd <= twoColZone.xSplit + 6);
      const rightSegs = l.segments.filter((s) => s.x >= twoColZone.xSplit - 6);
      if (leftSegs.length > 0) {
        leftColLines.push({ anchorY: l.anchorY, y: l.y, spans: [], segments: leftSegs });
      }
      if (rightSegs.length > 0) {
        rightColLines.push({ anchorY: l.anchorY, y: l.y, spans: [], segments: rightSegs });
      }
    }

    blocks = [
      ...parseLinesStreamToBlocks(topLines, bodyFontH, true),
      ...parseLinesStreamToBlocks(leftColLines, bodyFontH, false),
      ...parseLinesStreamToBlocks(rightColLines, bodyFontH, false),
      ...parseLinesStreamToBlocks(bottomLines, bodyFontH, true),
    ];
  } else {
    blocks = parseLinesStreamToBlocks(nonEmptyLines, bodyFontH, true);
  }

  const charCount = spans.reduce((sum, s) => sum + s.text.trim().length, 0);
  const tableCount = blocks.filter((b) => b.type === "table").length;
  const headingCount = blocks.filter((b) => b.type === "heading").length;
  const listCount = blocks.filter((b) => b.type === "list").length;

  return {
    pageNumber,
    blocks,
    isTwoColumn,
    hasText: blocks.length > 0 && charCount > 0,
    charCount,
    tableCount,
    headingCount,
    listCount,
  };
}

/**
 * Generate a real editable .docx Blob entirely in the browser using the `docx` package.
 */
export async function buildDocxBlob(
  pages: ExtractedWordPage[],
  options: { insertPageBreaks: boolean }
): Promise<Blob> {
  const {
    AlignmentType,
    BorderStyle,
    Document,
    HeadingLevel,
    LevelFormat,
    Packer,
    PageBreak,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableRow,
    TextRun,
    WidthType,
  } = await import("docx");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const children: any[] = [];
  const activePages = pages.filter((p) => p.hasText && p.blocks.length > 0);

  const toTextRuns = (runs: FormattedRun[], overrideSizeHalfPt?: number, forceBold?: boolean) =>
    runs.map(
      (r) =>
        new TextRun({
          text: r.text,
          bold: forceBold ?? Boolean(r.bold),
          italics: Boolean(r.italic),
          size: overrideSizeHalfPt,
        })
    );

  activePages.forEach((page, pageIdx) => {
    const needsPageBreak = options.insertPageBreaks && pageIdx > 0;

    page.blocks.forEach((block, blockIdx) => {
      const pageBreakHere = needsPageBreak && blockIdx === 0;

      if (block.type === "heading") {
        const headingLevel =
          block.level === 1
            ? HeadingLevel.HEADING_1
            : block.level === 2
            ? HeadingLevel.HEADING_2
            : HeadingLevel.HEADING_3;

        children.push(
          new Paragraph({
            heading: headingLevel,
            pageBreakBefore: pageBreakHere,
            spacing: { before: block.level === 1 ? 240 : 180, after: 100 },
            children: toTextRuns(block.runs, undefined, true),
          })
        );
        return;
      }

      if (block.type === "paragraph") {
        children.push(
          new Paragraph({
            pageBreakBefore: pageBreakHere,
            spacing: { after: 120, line: 276 },
            children: toTextRuns(block.runs, 22),
          })
        );
        return;
      }

      if (block.type === "list") {
        block.items.forEach((itemRuns, itemIdx) => {
          children.push(
            new Paragraph({
              pageBreakBefore: pageBreakHere && itemIdx === 0,
              numbering: {
                reference: block.ordered ? "neepank-ordered-list" : "neepank-bullet-list",
                level: 0,
              },
              spacing: { after: 60, line: 264 },
              children: toTextRuns(itemRuns, 22),
            })
          );
        });
        return;
      }

      if (block.type === "table") {
        if (pageBreakHere) {
          children.push(new Paragraph({ children: [new PageBreak()] }));
        }

        const tableRows = block.rows.map(
          (rowCells, rIdx) =>
            new TableRow({
              tableHeader: rIdx === 0,
              children: rowCells.map(
                (cellRuns) =>
                  new TableCell({
                    shading:
                      rIdx === 0
                        ? { fill: "F1F5F9", type: ShadingType.CLEAR, color: "auto" }
                        : undefined,
                    margins: { top: 80, bottom: 80, left: 110, right: 110 },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
                      bottom: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
                      left: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
                      right: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" },
                    },
                    children: [
                      new Paragraph({
                        spacing: { after: 0 },
                        children:
                          cellRuns.length > 0
                            ? toTextRuns(cellRuns, 20, rIdx === 0 ? true : undefined)
                            : [new TextRun({ text: "", size: 20 })],
                      }),
                    ],
                  })
              ),
            })
        );

        children.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: tableRows,
          })
        );
        children.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
      }
    });
  });

  const doc = new Document({
    numbering: {
      config: [
        {
          reference: "neepank-bullet-list",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "\u2022",
              alignment: AlignmentType.LEFT,
              style: {
                paragraph: {
                  indent: { left: 540, hanging: 260 },
                },
              },
            },
          ],
        },
        {
          reference: "neepank-ordered-list",
          levels: [
            {
              level: 0,
              format: LevelFormat.DECIMAL,
              text: "%1.",
              alignment: AlignmentType.LEFT,
              style: {
                paragraph: {
                  indent: { left: 540, hanging: 260 },
                },
              },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}
