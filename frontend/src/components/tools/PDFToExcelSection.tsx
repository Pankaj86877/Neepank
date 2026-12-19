"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAppContext } from "@/store/AppContext";
import { notifyFileDownload } from "@/components/ads/AdSenseManager";
import { trackEvent } from "@/lib/analytics";
import {
  ExtractedPdfPageSheet,
  buildCsvContent,
  classifyPdfError,
  extractTableFromTextItems,
  parsePageRange,
  toExcelCellValue,
  toExcelColumnLabel,
} from "@/lib/pdfTableExtractor";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PdfDocumentRef = any;

const MAX_PREVIEW_ROWS = 250;

export const PDFToExcelSection = () => {
  const { setActiveSection, openTabs, setOpenTabs } = useAppContext();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfDocRef = useRef<PdfDocumentRef>(null);

  const [fileName, setFileName] = useState("");
  const [fileSizeBytes, setFileSizeBytes] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [pageMode, setPageMode] = useState<"all" | "custom">("all");
  const [pageRangeInput, setPageRangeInput] = useState("");
  const [rangeError, setRangeError] = useState("");
  const [detectNumbers, setDetectNumbers] = useState(true);

  const [sheets, setSheets] = useState<ExtractedPdfPageSheet[]>([]);
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressText, setProgressText] = useState("Ready");
  const [errorMsg, setErrorMsg] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    return () => {
      try {
        if (pdfDocRef.current && typeof pdfDocRef.current.destroy === "function") {
          pdfDocRef.current.destroy();
        }
      } catch {
        // Ignore cleanup errors on unmount
      }
    };
  }, []);

  const clearDocument = useCallback(() => {
    try {
      if (pdfDocRef.current && typeof pdfDocRef.current.destroy === "function") {
        pdfDocRef.current.destroy();
      }
    } catch {
      // Ignore cleanup errors
    }
    pdfDocRef.current = null;
    setFileName("");
    setFileSizeBytes(0);
    setTotalPages(0);
    setPageMode("all");
    setPageRangeInput("");
    setRangeError("");
    setSheets([]);
    setActiveSheetIdx(0);
    setIsProcessing(false);
    setProgressText("Ready");
    setErrorMsg("");
    setStatusMessage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const extractSelectedPages = useCallback(
    async (doc: PdfDocumentRef, pagesToExtract: number[]) => {
      setIsProcessing(true);
      setErrorMsg("");
      setStatusMessage("");

      const extracted: ExtractedPdfPageSheet[] = [];

      try {
        for (let idx = 0; idx < pagesToExtract.length; idx++) {
          const pageNum = pagesToExtract[idx];
          setProgressText(`Analyzing page ${pageNum} (${idx + 1} of ${pagesToExtract.length})...`);

          const page = await doc.getPage(pageNum);
          const content = await page.getTextContent();
          const sheet = extractTableFromTextItems(content.items || [], pageNum);
          extracted.push(sheet);
        }

        setSheets(extracted);
        setActiveSheetIdx(0);

        const anyText = extracted.some((s) => s.hasText);
        if (anyText) {
          const totalRows = extracted.reduce((acc, s) => acc + s.rowCount, 0);
          setProgressText(`Extracted ${extracted.length} sheet${extracted.length === 1 ? "" : "s"}`);
          setStatusMessage(
            `Detected ${totalRows} row${totalRows === 1 ? "" : "s"} across ${extracted.length} selected page${extracted.length === 1 ? "" : "s"}.`
          );
          trackEvent("tool_complete", {
            tool_name: "PDF to Excel Converter",
            tool_category: "PDF",
            processing_status: "success",
          });
        } else {
          setProgressText("No selectable text found");
          trackEvent("tool_complete", {
            tool_name: "PDF to Excel Converter",
            tool_category: "PDF",
            processing_status: "error",
          });
        }
      } catch (err) {
        const readable = classifyPdfError(err);
        console.warn("PDF extraction notice:", readable);
        setErrorMsg(readable);
        setProgressText("Error");
        setSheets([]);
        trackEvent("tool_error", {
          tool_name: "PDF to Excel Converter",
          tool_category: "PDF",
          processing_status: "error",
        });
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  const handleFile = async (file: File) => {
    const isPdfMime = file.type === "application/pdf";
    const isPdfExt = file.name.toLowerCase().endsWith(".pdf");

    if (!isPdfMime && !isPdfExt) {
      setErrorMsg("Please select a valid PDF (.pdf) file.");
      setSheets([]);
      return;
    }

    if (file.size === 0) {
      setErrorMsg("The selected PDF file is empty (0 bytes).");
      setSheets([]);
      return;
    }

    try {
      if (pdfDocRef.current && typeof pdfDocRef.current.destroy === "function") {
        pdfDocRef.current.destroy();
      }
    } catch {
      // Ignore previous document cleanup error
    }
    pdfDocRef.current = null;

    setFileName(file.name);
    setFileSizeBytes(file.size);
    setErrorMsg("");
    setRangeError("");
    setStatusMessage("");
    setSheets([]);
    setActiveSheetIdx(0);
    setIsProcessing(true);
    setProgressText("Reading PDF in your browser...");

    trackEvent("tool_start", {
      tool_name: "PDF to Excel Converter",
      tool_category: "PDF",
      processing_status: "started",
    });

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";

      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdfDoc = await loadingTask.promise;
      pdfDocRef.current = pdfDoc;

      const count = pdfDoc.numPages;
      setTotalPages(count);
      setPageMode("all");
      setPageRangeInput(`1-${count}`);

      const allPages = Array.from({ length: count }, (_, i) => i + 1);
      await extractSelectedPages(pdfDoc, allPages);
    } catch (err) {
      const readable = classifyPdfError(err);
      console.warn("PDF load notice:", readable);
      pdfDocRef.current = null;
      setTotalPages(0);
      setIsProcessing(false);
      setProgressText("Error");
      setErrorMsg(readable);
      trackEvent("tool_error", {
        tool_name: "PDF to Excel Converter",
        tool_category: "PDF",
        processing_status: "error",
      });
    }
  };

  const applyPageSelection = async (modeOverride?: "all" | "custom") => {
    const doc = pdfDocRef.current;
    if (!doc || totalPages < 1) return;

    const targetMode = modeOverride ?? pageMode;

    if (targetMode === "all") {
      setRangeError("");
      const allPages = Array.from({ length: totalPages }, (_, i) => i + 1);
      await extractSelectedPages(doc, allPages);
      return;
    }

    const parsed = parsePageRange(pageRangeInput, totalPages);
    if (!parsed.valid) {
      setRangeError(parsed.error || "Invalid page selection.");
      return;
    }

    setRangeError("");
    await extractSelectedPages(doc, parsed.pages);
  };

  const hasDownloadableData = sheets.some((s) => s.hasText && s.rowCount > 0);
  const nonEmptySheets = sheets.filter((s) => s.hasText && s.rowCount > 0);
  const isScannedOnly = Boolean(fileName && totalPages > 0 && !isProcessing && !errorMsg && sheets.length > 0 && !hasDownloadableData);
  const activeSheet = sheets[activeSheetIdx] || sheets[0] || null;

  const baseOutputName = (fileName.replace(/\.pdf$/i, "") || "extracted-tables").trim();

  const triggerBlobDownload = (blob: Blob, downloadName: string) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = downloadName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notifyFileDownload(downloadName);
  };

  const handleDownloadXlsx = async () => {
    if (!hasDownloadableData || nonEmptySheets.length === 0) return;

    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.utils.book_new();

      const usedSheetNames = new Set<string>();
      for (const sheet of sheets) {
        if (!sheet.hasText || sheet.rowCount === 0) continue;

        let safeName = sheet.sheetName.slice(0, 31);
        if (usedSheetNames.has(safeName)) {
          safeName = `P${sheet.pageNumber}`.slice(0, 31);
        }
        usedSheetNames.add(safeName);

        const aoa = sheet.rows.map((row) =>
          row.map((cell) => (detectNumbers ? toExcelCellValue(cell) : cell))
        );
        const ws = XLSX.utils.aoa_to_sheet(aoa);

        // Compute readable column widths based on cell text lengths
        const colWidths: Array<{ wch: number }> = [];
        for (let c = 0; c < sheet.colCount; c++) {
          let maxLen = 8;
          for (let r = 0; r < sheet.rows.length; r++) {
            const val = sheet.rows[r]?.[c] || "";
            if (val.length > maxLen) maxLen = val.length;
          }
          colWidths.push({ wch: Math.min(48, Math.max(10, maxLen + 2)) });
        }
        ws["!cols"] = colWidths;

        XLSX.utils.book_append_sheet(wb, ws, safeName);
      }

      if (wb.SheetNames.length === 0) {
        setErrorMsg("No table or text content was found to export.");
        return;
      }

      const outArray = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      const blob = new Blob([outArray], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      triggerBlobDownload(blob, `${baseOutputName}.xlsx`);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to build the .xlsx workbook in your browser.");
    }
  };

  const handleDownloadCsv = () => {
    if (!hasDownloadableData) return;

    const targetSheet =
      activeSheet && activeSheet.hasText && activeSheet.rowCount > 0
        ? activeSheet
        : nonEmptySheets[0];

    if (!targetSheet) return;

    const csvString = buildCsvContent(targetSheet.rows);
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const suffix = sheets.length > 1 ? `_page-${targetSheet.pageNumber}` : "";
    triggerBlobDownload(blob, `${baseOutputName}${suffix}.csv`);
  };

  const openOcrInWorkspace = (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      if (!openTabs.includes("ocr")) {
        setOpenTabs([...openTabs, "ocr"]);
      }
      setActiveSection("ocr");
    }
  };

  const openExtractorInWorkspace = (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      if (!openTabs.includes("extractor")) {
        setOpenTabs([...openTabs, "extractor"]);
      }
      setActiveSection("extractor");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="ws pte-ws">
      {/* Main Preview Stage */}
      <div className="stage pte-stage">
        <div className="pte-stage-header">
          <div className="pte-stage-title-wrap">
            <h2 className="pte-stage-title">Table Preview (One Sheet per Page)</h2>
            <p className="pte-privacy-inline">
              Processed in your browser — your PDF is not uploaded anywhere.
            </p>
          </div>

          <span
            className={`pte-status-pill ${
              isProcessing
                ? "is-busy"
                : hasDownloadableData
                ? "is-ok"
                : errorMsg || isScannedOnly
                ? "is-warn"
                : ""
            }`}
          >
            {progressText}
          </span>
        </div>

        {/* Inline Error State */}
        {errorMsg && (
          <div className="pte-alert pte-alert-error" role="alert">
            <div className="pte-alert-title">Unable to Read PDF</div>
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Scanned / Image-Only PDF State */}
        {isScannedOnly && (
          <div className="pte-alert pte-alert-ocr" role="status">
            <div className="pte-alert-title">Scanned or Image-Only PDF Detected</div>
            <p>
              No selectable text or table coordinates were found on the selected page(s). This file appears to contain scanned images, so we will not generate an empty spreadsheet.
            </p>
            <div className="pte-alert-actions">
              <Link
                href="/image-to-text-ocr"
                className="pte-alert-btn pte-alert-btn-primary"
                onClick={openOcrInWorkspace}
              >
                Open Image to Text (OCR) →
              </Link>
              <Link
                href="/image-extractor"
                className="pte-alert-btn"
                onClick={openExtractorInWorkspace}
              >
                Convert PDF Pages to Images
              </Link>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!fileName && !errorMsg && (
          <div className="pte-empty-stage">
            <div className="pte-empty-icon" aria-hidden="true">
              📊
            </div>
            <h3>Upload a PDF to Preview Extracted Tables</h3>
            <p>
              Tables are detected by row and column coordinates right inside your browser, creating one Excel sheet per selected PDF page.
            </p>
            <button
              type="button"
              className="pte-empty-upload-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose PDF File
            </button>
          </div>
        )}

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="pte-loading-card" role="status" aria-live="polite">
            <div className="pte-spinner" aria-hidden="true" />
            <div>
              <strong>{progressText}</strong>
              <p>Analyzing text coordinates and aligning table columns locally...</p>
            </div>
          </div>
        )}

        {/* Sheet Tabs & Grid Preview */}
        {!isProcessing && sheets.length > 0 && hasDownloadableData && activeSheet && (
          <div className="pte-preview-shell">
            <div className="pte-sheet-bar">
              <div className="pte-sheet-tabs" role="tablist" aria-label="PDF Page Sheets">
                {sheets.map((sheet, idx) => (
                  <button
                    key={sheet.pageNumber}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeSheetIdx}
                    className={`pte-sheet-tab ${idx === activeSheetIdx ? "active" : ""}`}
                    onClick={() => setActiveSheetIdx(idx)}
                  >
                    <span>{sheet.sheetName}</span>
                    <span className="pte-sheet-tab-meta">
                      {sheet.hasText ? `${sheet.rowCount}r` : "empty"}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pte-sheet-stats">
                {activeSheet.hasText ? (
                  <>
                    <span>
                      {activeSheet.rowCount} row{activeSheet.rowCount === 1 ? "" : "s"} ×{" "}
                      {activeSheet.colCount} col{activeSheet.colCount === 1 ? "" : "s"}
                    </span>
                    <span className="pte-table-kind">
                      {activeSheet.detectedTableRows > 0
                        ? "Table Grid Detected"
                        : "Single-Column Text"}
                    </span>
                  </>
                ) : (
                  <span>No selectable text on this page</span>
                )}
              </div>
            </div>

            {activeSheet.hasText && activeSheet.rowCount > 0 ? (
              <>
                <div className="pte-table-wrap">
                  <table className="pte-table">
                    <thead>
                      <tr>
                        <th className="pte-row-num-head" aria-label="Row number">
                          #
                        </th>
                        {Array.from({ length: activeSheet.colCount }, (_, cIdx) => (
                          <th key={cIdx}>{toExcelColumnLabel(cIdx)}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeSheet.rows.slice(0, MAX_PREVIEW_ROWS).map((row, rIdx) => (
                        <tr key={rIdx} className={rIdx === 0 ? "pte-first-row" : undefined}>
                          <td className="pte-row-num">{rIdx + 1}</td>
                          {Array.from({ length: activeSheet.colCount }, (_, cIdx) => (
                            <td key={cIdx}>{row[cIdx] ?? ""}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {activeSheet.rowCount > MAX_PREVIEW_ROWS && (
                  <div className="pte-truncation-note">
                    Showing first {MAX_PREVIEW_ROWS} rows in preview — all{" "}
                    {activeSheet.rowCount} rows will be included in your download.
                  </div>
                )}
              </>
            ) : (
              <div className="pte-blank-page-note">
                This page contains no selectable text (it may be blank or an image-only page). Try another page tab or use{" "}
                <Link href="/image-to-text-ocr" onClick={openOcrInWorkspace}>
                  Image to Text (OCR)
                </Link>
                .
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controls Side Panel */}
      <div className="panel pte-panel">
        <div className="pte-panel-head">
          <h3>PDF to Excel</h3>
          <button type="button" className="chip" onClick={clearDocument}>
            Reset
          </button>
        </div>

        {/* Upload Dropzone */}
        <div
          className={`pte-dropzone ${isDragOver ? "drag-over" : ""}`}
          role="button"
          tabIndex={0}
          aria-label="Upload or drop one PDF file"
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragEnter={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragOver(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            if (e.dataTransfer.files?.length) {
              handleFile(e.dataTransfer.files[0]);
            }
          }}
        >
          <div className="pte-drop-icon" aria-hidden="true">
            📄
          </div>
          <div className="pte-drop-title">
            {fileName ? "Replace PDF File" : "Drop a PDF file here"}
          </div>
          <div className="pte-drop-sub">
            or click to browse · 1 PDF at a time
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            style={{ display: "none" }}
            onChange={(e) => {
              if (e.target.files?.length) {
                handleFile(e.target.files[0]);
              }
            }}
          />
        </div>

        <p className="pte-privacy-box">
          Processed in your browser — your PDF is not uploaded anywhere.
        </p>

        {/* Loaded File Summary */}
        {fileName && (
          <div className="pte-file-card">
            <div className="pte-file-name" title={fileName}>
              {fileName}
            </div>
            <div className="pte-file-meta">
              <span>{formatFileSize(fileSizeBytes)}</span>
              {totalPages > 0 && (
                <span>
                  · {totalPages} page{totalPages === 1 ? "" : "s"}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Page Range Controls */}
        {totalPages > 0 && (
          <div className="pte-control-card">
            <div className="lb">
              <span>Page Selection</span>
              <b>{totalPages} total</b>
            </div>

            <div className="pte-mode-row">
              <button
                type="button"
                className={`chip ${pageMode === "all" ? "is-active-chip" : ""}`}
                aria-pressed={pageMode === "all"}
                onClick={() => {
                  setPageMode("all");
                  applyPageSelection("all");
                }}
              >
                All Pages
              </button>
              <button
                type="button"
                className={`chip ${pageMode === "custom" ? "is-active-chip" : ""}`}
                aria-pressed={pageMode === "custom"}
                onClick={() => {
                  setPageMode("custom");
                  if (!pageRangeInput.trim()) {
                    setPageRangeInput(`1-${totalPages}`);
                  }
                }}
              >
                Specific Pages
              </button>
            </div>

            {pageMode === "custom" && (
              <div className="pte-range-group">
                <label htmlFor="pte-page-range-input" className="pte-range-label">
                  Enter pages or ranges (e.g. 1-3, 5)
                </label>
                <div className="pte-range-row">
                  <input
                    id="pte-page-range-input"
                    type="text"
                    className="pte-range-input"
                    value={pageRangeInput}
                    onChange={(e) => {
                      setPageRangeInput(e.target.value);
                      if (rangeError) setRangeError("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        applyPageSelection("custom");
                      }
                    }}
                    placeholder={`1-${totalPages}`}
                  />
                  <button
                    type="button"
                    className="pb pte-apply-btn"
                    onClick={() => applyPageSelection("custom")}
                    disabled={isProcessing}
                  >
                    Apply
                  </button>
                </div>
                {rangeError && (
                  <p className="pte-range-error" role="alert">
                    {rangeError}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Workbook Options */}
        {totalPages > 0 && (
          <div className="pte-control-card">
            <div className="lb">
              <span>Excel Formatting</span>
            </div>
            <label className="pte-checkbox-row">
              <input
                type="checkbox"
                checked={detectNumbers}
                onChange={(e) => setDetectNumbers(e.target.checked)}
              />
              <span>Format plain numbers as numeric Excel cells</span>
            </label>
          </div>
        )}

        {statusMessage && !errorMsg && (
          <div className="pte-status-summary">{statusMessage}</div>
        )}

        {/* Export Actions */}
        <div className="pte-actions">
          <button
            type="button"
            className="dl pte-download-xlsx"
            onClick={handleDownloadXlsx}
            disabled={!hasDownloadableData || isProcessing}
          >
            ⬇ Download Excel (.xlsx)
          </button>

          <button
            type="button"
            className="pb pte-download-csv"
            onClick={handleDownloadCsv}
            disabled={!hasDownloadableData || isProcessing}
          >
            {sheets.length > 1 && activeSheet
              ? `Download ${activeSheet.sheetName} (.csv)`
              : "Download CSV (.csv)"}
          </button>
        </div>
      </div>
    </div>
  );
};
