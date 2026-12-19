export interface ExtractedPdfPageSheet {
  pageNumber: number;
  sheetName: string;
  rows: string[][];
  colCount: number;
  rowCount: number;
  hasText: boolean;
  detectedTableRows: number;
}

export interface PdfExtractionOutcome {
  totalPages: number;
  sheets: ExtractedPdfPageSheet[];
  hasAnyText: boolean;
  selectedPages: number[];
}

export interface PageRangeParseResult {
  valid: boolean;
  pages: number[];
  error?: string;
}

interface RawTextToken {
  text: string;
  x: number;
  xEnd: number;
  y: number;
  fontH: number;
}

interface CellFragment {
  text: string;
  x: number;
  xEnd: number;
  fontH: number;
}

interface ClusteredRow {
  anchorY: number;
  y: number;
  items: RawTextToken[];
  fragments: CellFragment[];
}

interface ColumnBand {
  minX: number;
  maxX: number;
  rowIndices: Set<number>;
}

/**
 * Parse page range syntax such as "1-3, 5, 7-9" into sorted unique 1-based page numbers.
 */
export function parsePageRange(rawInput: string, totalPages: number): PageRangeParseResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      pages: [],
      error: `Enter page numbers between 1 and ${totalPages} (e.g. 1-3, 5).`,
    };
  }

  const parts = trimmed
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return {
      valid: false,
      pages: [],
      error: `Enter page numbers between 1 and ${totalPages}.`,
    };
  }

  const pageSet = new Set<number>();

  for (const part of parts) {
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = parseInt(rangeMatch[1], 10);
      const end = parseInt(rangeMatch[2], 10);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        return {
          valid: false,
          pages: [],
          error: `Page range "${part}" is out of bounds (PDF has ${totalPages} page${totalPages === 1 ? "" : "s"}).`,
        };
      }
      if (start > end) {
        return {
          valid: false,
          pages: [],
          error: `Invalid range "${part}": start page must be less than or equal to end page.`,
        };
      }
      for (let p = start; p <= end; p++) {
        pageSet.add(p);
      }
      continue;
    }

    const singleMatch = part.match(/^\d+$/);
    if (singleMatch) {
      const pageNum = parseInt(part, 10);
      if (pageNum < 1 || pageNum > totalPages) {
        return {
          valid: false,
          pages: [],
          error: `Page ${pageNum} is out of bounds (PDF has ${totalPages} page${totalPages === 1 ? "" : "s"}).`,
        };
      }
      pageSet.add(pageNum);
      continue;
    }

    return {
      valid: false,
      pages: [],
      error: `Unrecognized page syntax "${part}". Use numbers and ranges like "1-3, 5".`,
    };
  }

  const pages = Array.from(pageSet).sort((a, b) => a - b);
  return { valid: true, pages };
}

/**
 * Convert PDF.js loading/parsing errors into clear user-facing messages.
 */
export function classifyPdfError(err: unknown): string {
  const name = err && typeof err === "object" && "name" in err ? String((err as { name: unknown }).name) : "";
  const message = err instanceof Error ? err.message : String(err || "");

  if (name === "PasswordException" || /password/i.test(message)) {
    return "This PDF is password-protected. Please unlock or remove the password before converting locally in your browser.";
  }

  if (
    name === "InvalidPDFException" ||
    name === "MissingPDFException" ||
    name === "FormatError" ||
    name === "UnexpectedResponseException" ||
    /invalid pdf|corrupt|xref|trailer|startxref/i.test(message)
  ) {
    return "This file appears to be corrupted or is not a valid PDF document.";
  }

  return message
    ? `Could not read this PDF (${message}).`
    : "Could not read this PDF. Please verify the file and try again.";
}

function median(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function overlapLength(aMin: number, aMax: number, bMin: number, bMax: number): number {
  return Math.min(aMax, bMax) - Math.max(aMin, bMin);
}

/**
 * Split single PDF TextItems that internally hold wide multi-space tabular runs (3+ spaces),
 * adjusting bounding boxes proportionally.
 */
function tokenizePdfTextItem(
  str: string,
  x: number,
  y: number,
  width: number,
  fontH: number
): RawTextToken[] {
  if (!str || !str.replace(/\s+/g, "")) return [];

  const totalLen = str.length;
  const safeWidth = width > 0 ? width : Math.max(2, totalLen * fontH * 0.45);
  const tokens: RawTextToken[] = [];

  // Match segments separated by 3+ spaces
  const regex = /\S+(?: {1,2}\S+)*/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(str)) !== null) {
    const seg = match[0];
    const startRatio = match.index / totalLen;
    const lenRatio = seg.length / totalLen;
    const segX = x + safeWidth * startRatio;
    const segW = Math.max(1.5, safeWidth * lenRatio);
    tokens.push({
      text: seg,
      x: segX,
      xEnd: segX + segW,
      y,
      fontH,
    });
  }

  return tokens;
}

/**
 * Detect rows & columns from a single PDF page's getTextContent() items.
 */
export function extractTableFromTextItems(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rawItems: any[],
  pageNumber: number
): ExtractedPdfPageSheet {
  const tokens: RawTextToken[] = [];

  for (const item of rawItems) {
    if (!item || typeof item.str !== "string" || !Array.isArray(item.transform)) continue;
    const tx = Number(item.transform[4]) || 0;
    const ty = Number(item.transform[5]) || 0;
    const fontH = Math.max(
      4,
      Number(item.height) ||
        Math.hypot(Number(item.transform[1]) || 0, Number(item.transform[3]) || 0) ||
        10
    );
    const width = Number(item.width) || 0;
    const itemTokens = tokenizePdfTextItem(item.str, tx, ty, width, fontH);
    for (const tok of itemTokens) {
      tokens.push(tok);
    }
  }

  if (tokens.length === 0) {
    return {
      pageNumber,
      sheetName: `Page ${pageNumber}`,
      rows: [],
      colCount: 0,
      rowCount: 0,
      hasText: false,
      detectedTableRows: 0,
    };
  }

  const medianFontH = median(
    tokens.map((t) => t.fontH),
    10
  );
  const yTolerance = Math.max(3, medianFontH * 0.45);

  // 1. Sort top-to-bottom (higher PDF Y first), then left-to-right
  tokens.sort((a, b) => {
    if (Math.abs(b.y - a.y) > yTolerance * 0.35) {
      return b.y - a.y;
    }
    return a.x - b.x;
  });

  // 2. Cluster into horizontal rows
  const clusteredRows: ClusteredRow[] = [];
  for (const tok of tokens) {
    // Check nearby rows (search from back; sorted descending by Y so nearest is near the end)
    let matchedRow: ClusteredRow | null = null;
    for (let i = clusteredRows.length - 1; i >= 0 && i >= clusteredRows.length - 5; i--) {
      const candidate = clusteredRows[i];
      if (Math.abs(tok.y - candidate.anchorY) <= yTolerance) {
        matchedRow = candidate;
        break;
      }
    }

    if (matchedRow) {
      matchedRow.items.push(tok);
      const n = matchedRow.items.length;
      matchedRow.y = (matchedRow.y * (n - 1) + tok.y) / n;
    } else {
      clusteredRows.push({
        anchorY: tok.y,
        y: tok.y,
        items: [tok],
        fragments: [],
      });
    }
  }

  // Ensure rows are sorted strictly top-to-bottom by average Y
  clusteredRows.sort((a, b) => b.y - a.y);

  // 3. Merge adjacent tokens within the same cell in each row
  for (const row of clusteredRows) {
    row.items.sort((a, b) => a.x - b.x);
    const rowFontH = median(
      row.items.map((t) => t.fontH),
      medianFontH
    );
    const mergeGap = Math.max(4.5, rowFontH * 0.65);
    const tightKernGap = Math.max(1.2, rowFontH * 0.14);

    const frags: CellFragment[] = [];
    for (const tok of row.items) {
      const last = frags[frags.length - 1];
      if (last && tok.x - last.xEnd <= mergeGap) {
        const gap = tok.x - last.xEnd;
        const glue = gap <= tightKernGap ? "" : " ";
        last.text = `${last.text}${glue}${tok.text}`;
        last.xEnd = Math.max(last.xEnd, tok.xEnd);
        last.fontH = (last.fontH + tok.fontH) / 2;
      } else {
        frags.push({
          text: tok.text,
          x: tok.x,
          xEnd: tok.xEnd,
          fontH: tok.fontH,
        });
      }
    }
    row.fragments = frags;
  }

  // 4. Discover X-column bands from multi-fragment rows (maintaining blank-cell alignment)
  const multiRowEntries: Array<{ rowIdx: number; frag: CellFragment }> = [];
  let multiRowCount = 0;

  clusteredRows.forEach((row, rowIdx) => {
    if (row.fragments.length >= 2) {
      multiRowCount += 1;
      for (const frag of row.fragments) {
        multiRowEntries.push({ rowIdx, frag });
      }
    }
  });

  // Fallback for single-column pages (no multi-cell rows detected)
  if (multiRowCount === 0) {
    const simpleRows = clusteredRows
      .map((r) => [r.fragments.map((f) => f.text).join(" ").trim()])
      .filter((r) => r[0].length > 0);
    return {
      pageNumber,
      sheetName: `Page ${pageNumber}`,
      rows: simpleRows,
      colCount: simpleRows.length > 0 ? 1 : 0,
      rowCount: simpleRows.length,
      hasText: simpleRows.length > 0,
      detectedTableRows: 0,
    };
  }

  const colTolerance = Math.max(2, medianFontH * 0.25);
  multiRowEntries.sort((a, b) => a.frag.x - b.frag.x || a.frag.xEnd - b.frag.xEnd);

  const bands: ColumnBand[] = [];
  for (const { rowIdx, frag } of multiRowEntries) {
    let bestBand: ColumnBand | null = null;
    let bestScore = -Infinity;

    for (const band of bands) {
      if (band.rowIndices.has(rowIdx)) continue; // Never merge two cells from the same row
      const ov = overlapLength(band.minX, band.maxX, frag.x, frag.xEnd);
      if (ov >= -colTolerance && ov > bestScore) {
        bestScore = ov;
        bestBand = band;
      }
    }

    if (bestBand) {
      bestBand.minX = Math.min(bestBand.minX, frag.x);
      bestBand.maxX = Math.max(bestBand.maxX, frag.xEnd);
      bestBand.rowIndices.add(rowIdx);
    } else {
      bands.push({
        minX: frag.x,
        maxX: frag.xEnd,
        rowIndices: new Set([rowIdx]),
      });
    }
  }

  // Merge any remaining overlapping bands whose row sets are disjoint
  let mergedAny = true;
  while (mergedAny) {
    mergedAny = false;
    bands.sort((a, b) => a.minX - b.minX);
    for (let i = 0; i < bands.length - 1; i++) {
      const a = bands[i];
      for (let j = i + 1; j < bands.length; j++) {
        const b = bands[j];
        if (b.minX > a.maxX + colTolerance) break;
        let conflict = false;
        for (const r of b.rowIndices) {
          if (a.rowIndices.has(r)) {
            conflict = true;
            break;
          }
        }
        if (!conflict && overlapLength(a.minX, a.maxX, b.minX, b.maxX) >= -colTolerance) {
          a.minX = Math.min(a.minX, b.minX);
          a.maxX = Math.max(a.maxX, b.maxX);
          for (const r of b.rowIndices) a.rowIndices.add(r);
          bands.splice(j, 1);
          mergedAny = true;
          break;
        }
      }
      if (mergedAny) break;
    }
  }

  bands.sort((a, b) => (a.minX + a.maxX) / 2 - (b.minX + b.maxX) / 2);

  // 5. Assign every row's fragments onto the column grid
  const rawGrid: string[][] = [];

  for (const row of clusteredRows) {
    const cells = new Array<string>(bands.length).fill("");

    if (row.fragments.length === 1) {
      const frag = row.fragments[0];
      // Check how many distinct bands this fragment spans across
      let spannedCount = 0;
      let bestCol = 0;
      let bestOv = -Infinity;

      bands.forEach((band, colIdx) => {
        const ov = overlapLength(band.minX, band.maxX, frag.x, frag.xEnd);
        if (ov > 2) spannedCount += 1;
        if (ov > bestOv) {
          bestOv = ov;
          bestCol = colIdx;
        }
      });

      if (spannedCount >= 2) {
        // Wide heading / banner / footnote: keep cleanly in Column A
        cells[0] = frag.text;
      } else if (bestOv > -colTolerance * 2) {
        cells[bestCol] = frag.text;
      } else {
        // Snap by closest horizontal center
        const fragCenter = (frag.x + frag.xEnd) / 2;
        let closestCol = 0;
        let closestDist = Infinity;
        bands.forEach((band, colIdx) => {
          const bandCenter = (band.minX + band.maxX) / 2;
          const dist = Math.abs(fragCenter - bandCenter);
          if (dist < closestDist) {
            closestDist = dist;
            closestCol = colIdx;
          }
        });
        cells[closestCol] = frag.text;
      }
    } else {
      let minAllowedCol = 0;
      for (const frag of row.fragments) {
        let bestCol = -1;
        let bestOv = -Infinity;

        for (let colIdx = minAllowedCol; colIdx < bands.length; colIdx++) {
          const band = bands[colIdx];
          const ov = overlapLength(band.minX, band.maxX, frag.x, frag.xEnd);
          if (ov >= -colTolerance && ov > bestOv) {
            bestOv = ov;
            bestCol = colIdx;
          }
        }

        if (bestCol === -1) {
          // Fallback: closest band center at or after minAllowedCol (or overall)
          const fragCenter = (frag.x + frag.xEnd) / 2;
          let closestCol = minAllowedCol < bands.length ? minAllowedCol : bands.length - 1;
          let closestDist = Infinity;
          for (let colIdx = minAllowedCol; colIdx < bands.length; colIdx++) {
            const bandCenter = (bands[colIdx].minX + bands[colIdx].maxX) / 2;
            const dist = Math.abs(fragCenter - bandCenter);
            if (dist < closestDist) {
              closestDist = dist;
              closestCol = colIdx;
            }
          }
          bestCol = closestCol;
        }

        const cleaned = frag.text.replace(/\s+/g, " ").trim();
        if (cleaned) {
          cells[bestCol] = cells[bestCol] ? `${cells[bestCol]} ${cleaned}` : cleaned;
        }
        minAllowedCol = Math.min(bands.length - 1, bestCol + 1);
      }
    }

    if (cells.some((c) => c.trim() !== "")) {
      rawGrid.push(cells.map((c) => c.replace(/\s+/g, " ").trim()));
    }
  }

  // Trim completely empty trailing/unused columns across the sheet
  const activeColMask = new Array<boolean>(bands.length).fill(false);
  for (const r of rawGrid) {
    for (let c = 0; c < r.length; c++) {
      if (r[c] !== "") activeColMask[c] = true;
    }
  }

  const compactRows = rawGrid.map((r) => r.filter((_, idx) => activeColMask[idx]));
  const colCount = compactRows[0]?.length ?? 0;

  return {
    pageNumber,
    sheetName: `Page ${pageNumber}`,
    rows: compactRows,
    colCount,
    rowCount: compactRows.length,
    hasText: compactRows.length > 0,
    detectedTableRows: multiRowCount,
  };
}

/**
 * Convert a plain numeric string to a JS number for native Excel numeric cells,
 * preserving IDs/ZIPs with leading zeros, currency symbols, dates, and text.
 */
export function toExcelCellValue(raw: string): string | number {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  // Plain integer/decimal without leading zeros (e.g. "00123" stays string)
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(trimmed)) {
    const n = Number(trimmed);
    if (Number.isFinite(n)) return n;
  }

  // Thousand-separated numbers (e.g. "1,245.50" or "-12,000")
  if (/^-?[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?$/.test(trimmed)) {
    const normalized = trimmed.replace(/,/g, "");
    const n = Number(normalized);
    if (Number.isFinite(n)) return n;
  }

  return trimmed;
}

/**
 * Generate RFC-4180 compliant CSV string with UTF-8 BOM for clean Excel opening.
 */
export function buildCsvContent(rows: string[][]): string {
  const escapeCell = (val: string) => {
    const s = String(val ?? "");
    if (/[",\r\n]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const body = rows.map((row) => row.map(escapeCell).join(",")).join("\r\n");
  return `\uFEFF${body}`;
}

/**
 * Convert 0-based column index into Excel column letters (0 -> A, 25 -> Z, 26 -> AA).
 */
export function toExcelColumnLabel(index: number): string {
  let n = index;
  let label = "";
  while (n >= 0) {
    label = String.fromCharCode((n % 26) + 65) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label;
}
