"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAppContext } from "@/store/AppContext";
import { notifyFileDownload } from "@/components/ads/AdSenseManager";
import { trackEvent } from "@/lib/analytics";
import { classifyPdfError, parsePageRange } from "@/lib/pdfTableExtractor";
import {
  ExtractedWordPage,
  FormattedRun,
  buildDocxBlob,
  extractWordContentFromPage,
} from "@/lib/pdfWordExtractor";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PdfDocumentRef = any;

const MAX_PREVIEW_BLOCKS_PER_PAGE = 80;

function renderFormattedRuns(runs: FormattedRun[]) {
  return runs.map((run, idx) => {
    let content: React.ReactNode = run.text;
    if (run.italic) {
      content = <em>{content}</em>;
    }
    if (run.bold) {
      content = <strong>{content}</strong>;
    }
    return <React.Fragment key={idx}>{content}</React.Fragment>;
  });
}

export const PDFToWordSection = () => {
  const { setActiveSection, openTabs, setOpenTabs } = useAppContext();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfDocRef = useRef<PdfDocumentRef>(null);

  const [fileName, setFileName] = useState("");
  const [fileSizeBytes, setFileSizeBytes] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [pageMode, setPageMode] = useState<"all" | "custom">("all");
  const [pageRangeInput, setPageRangeInput] = useState("");
  const [rangeError, setRangeError] = useState("");
  const [insertPageBreaks, setInsertPageBreaks] = useState(true);

  const [pages, setPages] = useState<ExtractedWordPage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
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
    setPages([]);
    setIsProcessing(false);
    setIsDownloading(false);
    setProgressPct(0);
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
      setProgressPct(2);

      const extracted: ExtractedWordPage[] = [];

      try {
        for (let idx = 0; idx < pagesToExtract.length; idx++) {
          const pageNum = pagesToExtract[idx];
          const pct = Math.max(5, Math.round(((idx + 1) / pagesToExtract.length) * 95));
          setProgressPct(pct);
          setProgressText(`Converting page ${pageNum} (${idx + 1} of ${pagesToExtract.length})...`);

          const page = await doc.getPage(pageNum);
          const viewport = page.getViewport({ scale: 1 });
          const content = await page.getTextContent();

          const resolveFontName = (fontId: string): string => {
            try {
              if (page.commonObjs && typeof page.commonObjs.has === "function" && page.commonObjs.has(fontId)) {
                const fontObj = page.commonObjs.get(fontId);
                return fontObj?.name ? String(fontObj.name) : "";
              }
            } catch {
              // Ignore lookup miss
            }
            return "";
          };

          const wordPage = extractWordContentFromPage(
            content.items || [],
            content.styles,
            viewport.width || 612,
            pageNum,
            resolveFontName
          );
          extracted.push(wordPage);

          if ((idx + 1) % 6 === 0) {
            await new Promise((r) => setTimeout(r, 0));
          }
        }

        setPages(extracted);
        setProgressPct(100);

        const anyText = extracted.some((p) => p.hasText);
        if (anyText) {
          const totalBlocks = extracted.reduce((acc, p) => acc + p.blocks.length, 0);
          const totalTables = extracted.reduce((acc, p) => acc + p.tableCount, 0);
          const twoColCount = extracted.filter((p) => p.isTwoColumn).length;

          setProgressText(`Ready (${extracted.length} page${extracted.length === 1 ? "" : "s"})`);
          setStatusMessage(
            `Reconstructed ${totalBlocks} content block${totalBlocks === 1 ? "" : "s"}` +
              (totalTables > 0 ? `, ${totalTables} table${totalTables === 1 ? "" : "s"}` : "") +
              (twoColCount > 0 ? ` · ${twoColCount} two-column page${twoColCount === 1 ? "" : "s"} ordered` : "") +
              "."
          );

          trackEvent("tool_complete", {
            tool_name: "PDF to Word Converter",
            tool_category: "PDF",
            processing_status: "success",
          });
        } else {
          setProgressText("No text layer found");
          trackEvent("tool_complete", {
            tool_name: "PDF to Word Converter",
            tool_category: "PDF",
            processing_status: "error",
          });
        }
      } catch (err) {
        const readable = classifyPdfError(err);
        console.warn("PDF to Word extraction notice:", readable);
        setErrorMsg(readable);
        setProgressText("Error");
        setProgressPct(0);
        setPages([]);
        trackEvent("tool_error", {
          tool_name: "PDF to Word Converter",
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
      setPages([]);
      return;
    }

    if (file.size === 0) {
      setErrorMsg("The selected PDF file is empty (0 bytes).");
      setPages([]);
      return;
    }

    try {
      if (pdfDocRef.current && typeof pdfDocRef.current.destroy === "function") {
        pdfDocRef.current.destroy();
      }
    } catch {
      // Ignore cleanup error
    }
    pdfDocRef.current = null;

    setFileName(file.name);
    setFileSizeBytes(file.size);
    setErrorMsg("");
    setRangeError("");
    setStatusMessage("");
    setPages([]);
    setIsProcessing(true);
    setProgressPct(2);
    setProgressText("Reading PDF in your browser...");

    trackEvent("tool_start", {
      tool_name: "PDF to Word Converter",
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
      console.warn("PDF to Word load notice:", readable);
      pdfDocRef.current = null;
      setTotalPages(0);
      setIsProcessing(false);
      setProgressPct(0);
      setProgressText("Error");
      setErrorMsg(readable);
      trackEvent("tool_error", {
        tool_name: "PDF to Word Converter",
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
      setRangeError(parsed.error || "Invalid page range.");
      return;
    }

    setRangeError("");
    await extractSelectedPages(doc, parsed.pages);
  };

  const hasDownloadableData = pages.some((p) => p.hasText && p.blocks.length > 0);
  const isScannedOnly = Boolean(
    fileName && totalPages > 0 && !isProcessing && !errorMsg && pages.length > 0 && !hasDownloadableData
  );
  const baseOutputName = (fileName.replace(/\.pdf$/i, "") || "converted-document").trim();

  const handleDownloadDocx = async () => {
    if (!hasDownloadableData || isProcessing || isDownloading) return;

    setIsDownloading(true);
    setErrorMsg("");

    try {
      const blob = await buildDocxBlob(pages, { insertPageBreaks });
      const downloadName = `${baseOutputName}.docx`;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = downloadName;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notifyFileDownload(downloadName);
    } catch (err) {
      console.warn("DOCX generation error:", err);
      setErrorMsg("Failed to generate the Word (.docx) document in your browser.");
    } finally {
      setIsDownloading(false);
    }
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

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="ws pte-ws">
      {/* Main Document Preview Stage */}
      <div className="stage pte-stage">
        <div className="pte-stage-header">
          <div className="pte-stage-title-wrap">
            <h2 className="pte-stage-title">Editable Word Document Preview</h2>
            <p className="pte-privacy-inline">
              Processed in your browser — your PDF is not uploaded anywhere.
            </p>
          </div>

          <span
            className={`pte-status-pill ${
              isProcessing || isDownloading
                ? "is-busy"
                : hasDownloadableData
                ? "is-ok"
                : errorMsg || isScannedOnly
                ? "is-warn"
                : ""
            }`}
          >
            {isDownloading ? "Building .docx..." : progressText}
          </span>
        </div>

        {/* Inline Error State */}
        {errorMsg && (
          <div className="pte-alert pte-alert-error" role="alert">
            <div className="pte-alert-title">Unable to Convert PDF</div>
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Scanned / Image-Only PDF State */}
        {isScannedOnly && (
          <div className="pte-alert pte-alert-ocr" role="status">
            <div className="pte-alert-title">Scanned or Image-Only PDF Detected</div>
            <p>
              This looks like a scanned PDF with no text layer. Use our Image to Text (OCR) tool first.
            </p>
            <div className="pte-alert-actions">
              <Link
                href="/image-to-text-ocr"
                className="pte-alert-btn pte-alert-btn-primary"
                onClick={openOcrInWorkspace}
              >
                Use Image to Text (OCR) →
              </Link>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!fileName && !errorMsg && (
          <div className="pte-empty-stage">
            <div className="pte-empty-icon" aria-hidden="true">
              📝
            </div>
            <h3>Upload a PDF to Convert to Editable Word</h3>
            <p>
              Headings, paragraphs, lists, tables, and two-column pages are reconstructed into an editable Word (.docx) file directly inside your browser.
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

        {/* Progress Bar During Conversion */}
        {isProcessing && (
          <div className="pte-loading-card ptw-progress-card" role="status" aria-live="polite">
            <div className="ptw-progress-top">
              <div className="pte-spinner" aria-hidden="true" />
              <div className="ptw-progress-info">
                <strong>{progressText}</strong>
                <p>Reconstructing reading order, headings, lists, and tables locally...</p>
              </div>
              <span className="ptw-progress-pct">{progressPct}%</span>
            </div>
            <div className="ptw-progress-track" aria-hidden="true">
              <div className="ptw-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        )}

        {/* Document Preview Pages */}
        {!isProcessing && pages.length > 0 && hasDownloadableData && (
          <div className="ptw-preview-list">
            {pages.map((page) => {
              const visibleBlocks = page.blocks.slice(0, MAX_PREVIEW_BLOCKS_PER_PAGE);
              return (
                <section
                  key={page.pageNumber}
                  className="ptw-page-card"
                  aria-label={`Preview of PDF page ${page.pageNumber}`}
                >
                  <div className="ptw-page-header">
                    <span className="ptw-page-badge">Page {page.pageNumber}</span>
                    <div className="ptw-page-tags">
                      {page.isTwoColumn && (
                        <span className="pte-table-kind">2-Column Ordered</span>
                      )}
                      {page.tableCount > 0 && (
                        <span className="pte-table-kind">
                          {page.tableCount} Table{page.tableCount === 1 ? "" : "s"}
                        </span>
                      )}
                      <span className="ptw-page-meta">
                        {page.blocks.length} block{page.blocks.length === 1 ? "" : "s"}
                      </span>
                    </div>
                  </div>

                  {!page.hasText ? (
                    <div className="pte-blank-page-note">
                      No selectable text was found on page {page.pageNumber}.
                    </div>
                  ) : (
                    <div className="ptw-page-body">
                      {visibleBlocks.map((block, bIdx) => {
                        if (block.type === "heading") {
                          if (block.level === 1) {
                            return (
                              <h3 key={bIdx} className="ptw-doc-h1">
                                {renderFormattedRuns(block.runs)}
                              </h3>
                            );
                          }
                          if (block.level === 2) {
                            return (
                              <h4 key={bIdx} className="ptw-doc-h2">
                                {renderFormattedRuns(block.runs)}
                              </h4>
                            );
                          }
                          return (
                            <h5 key={bIdx} className="ptw-doc-h3">
                              {renderFormattedRuns(block.runs)}
                            </h5>
                          );
                        }

                        if (block.type === "paragraph") {
                          return (
                            <p key={bIdx} className="ptw-doc-p">
                              {renderFormattedRuns(block.runs)}
                            </p>
                          );
                        }

                        if (block.type === "list") {
                          const ListTag = block.ordered ? "ol" : "ul";
                          return (
                            <ListTag
                              key={bIdx}
                              className={block.ordered ? "ptw-doc-ol" : "ptw-doc-ul"}
                            >
                              {block.items.map((itemRuns, itemIdx) => (
                                <li key={itemIdx}>{renderFormattedRuns(itemRuns)}</li>
                              ))}
                            </ListTag>
                          );
                        }

                        if (block.type === "table") {
                          return (
                            <div key={bIdx} className="ptw-doc-table-wrap">
                              <table className="ptw-doc-table">
                                <tbody>
                                  {block.rows.map((rowCells, rIdx) => (
                                    <tr key={rIdx} className={rIdx === 0 ? "ptw-doc-tr-head" : undefined}>
                                      {rowCells.map((cellRuns, cIdx) => {
                                        const CellTag = rIdx === 0 ? "th" : "td";
                                        return (
                                          <CellTag key={cIdx}>
                                            {renderFormattedRuns(cellRuns)}
                                          </CellTag>
                                        );
                                      })}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          );
                        }

                        return null;
                      })}

                      {page.blocks.length > MAX_PREVIEW_BLOCKS_PER_PAGE && (
                        <div className="pte-truncation-note">
                          Showing first {MAX_PREVIEW_BLOCKS_PER_PAGE} blocks on page{" "}
                          {page.pageNumber} — all {page.blocks.length} blocks are included in your
                          .docx download.
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* Side Controls Panel */}
      <div className="panel pte-panel">
        <div className="pte-panel-head">
          <h3>PDF to Word</h3>
          <button type="button" className="chip" onClick={clearDocument}>
            Reset
          </button>
        </div>

        {/* Upload Dropzone + Choose File Button */}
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
            {fileName ? "Replace PDF File" : "Drop your PDF here"}
          </div>
          <div className="pte-drop-sub">PDF only · 1 file at a time</div>
          <button
            type="button"
            className="pb ptw-choose-btn"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
          >
            Choose PDF File
          </button>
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

        {/* Loaded File Details */}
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

        {/* Page Range Selector */}
        {totalPages > 0 && (
          <div className="pte-control-card">
            <div className="lb">
              <span>Page Range</span>
              <b>{totalPages} total</b>
            </div>

            <div className="pte-mode-row">
              <button
                type="button"
                className="chip"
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
                className="chip"
                aria-pressed={pageMode === "custom"}
                onClick={() => {
                  setPageMode("custom");
                  if (!pageRangeInput.trim()) {
                    setPageRangeInput(`1-${totalPages}`);
                  }
                }}
              >
                Select Pages
              </button>
            </div>

            {pageMode === "custom" && (
              <div className="pte-range-group">
                <label htmlFor="ptw-page-range-input" className="pte-range-label">
                  Pages or ranges (e.g. 1-3, 5)
                </label>
                <div className="pte-range-row">
                  <input
                    id="ptw-page-range-input"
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

        {/* Word Document Formatting Option */}
        {totalPages > 0 && (
          <div className="pte-control-card">
            <div className="lb">
              <span>Word Output</span>
            </div>
            <label className="pte-checkbox-row">
              <input
                type="checkbox"
                checked={insertPageBreaks}
                onChange={(e) => setInsertPageBreaks(e.target.checked)}
              />
              <span>Insert page breaks between PDF pages</span>
            </label>
          </div>
        )}

        {statusMessage && !errorMsg && (
          <div className="pte-status-summary">{statusMessage}</div>
        )}

        {/* Download Button */}
        <div className="pte-actions">
          <button
            type="button"
            className="dl pte-download-xlsx"
            onClick={handleDownloadDocx}
            disabled={!hasDownloadableData || isProcessing || isDownloading}
          >
            {isDownloading ? "Generating .docx..." : "⬇ Download Word (.docx)"}
          </button>
        </div>
      </div>
    </div>
  );
};
