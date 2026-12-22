"use client";

import React, { useRef, useState } from "react";

import Cropper from "react-cropper";
import "cropperjs/dist/cropper.css";
import { classifyPdfError } from "@/lib/pdfTableExtractor";

type OCRMode = "direct" | "crop";

export const OCRSection = () => {
  const cropperRef = useRef<HTMLImageElement>(null);

  const [mode, setMode] = useState<OCRMode>("direct");
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [pdfPages, setPdfPages] = useState<string[]>([]);
  const [activePdfPage, setActivePdfPage] = useState(1);
  const [pdfFileName, setPdfFileName] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressLabel, setProgressLabel] = useState("Initializing...");
  const [errorMsg, setErrorMsg] = useState("");
  const [buttonText, setButtonText] = useState("📋 Copy Extracted Text");

  const resetState = () => {
    setImageSrc(null);
    setPdfPages([]);
    setActivePdfPage(1);
    setPdfFileName("");
    setExtractedText("");
    setErrorMsg("");
    setIsProcessing(false);
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset this tool? All unsaved work will be lost.")) {
      resetState();
      setMode("direct");
      setProgressLabel("Initializing...");
      setButtonText("📋 Copy Extracted Text");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    resetState();

    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

    if (isPdf) {
      await handlePdfUpload(file);
      return;
    }

    if (!file.type.startsWith("image/") && !/\.(jpg|jpeg|png|webp|bmp|gif)$/i.test(file.name)) {
      setErrorMsg("Please upload a valid PDF, JPG, PNG, WebP, BMP, or GIF file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setImageSrc(result);
      if (mode === "direct") {
        executeOCR(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePdfUpload = async (file: File) => {
    if (file.size === 0) {
      setErrorMsg("The selected PDF file is empty (0 bytes).");
      return;
    }

    setIsProcessing(true);
    setProgressLabel("Loading PDF in your browser...");
    setPdfFileName(file.name);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let pdfDoc: any = null;
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";

      pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const total = pdfDoc.numPages;
      const renderedUrls: string[] = [];

      for (let pageNum = 1; pageNum <= total; pageNum++) {
        setProgressLabel(`Rendering PDF page ${pageNum} of ${total}...`);
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2.0 });

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await page.render({ canvasContext: ctx, viewport } as any).promise;

        renderedUrls.push(canvas.toDataURL("image/png"));
      }

      if (renderedUrls.length === 0) {
        setErrorMsg("Could not render any pages from this PDF.");
        setIsProcessing(false);
        return;
      }

      setPdfPages(renderedUrls);
      setActivePdfPage(1);
      setImageSrc(renderedUrls[0]);

      if (mode === "direct") {
        await executeMultiPageOCR(renderedUrls);
      } else {
        setIsProcessing(false);
      }
    } catch (err) {
      const readable = classifyPdfError(err);
      console.warn("OCR PDF load notice:", readable);
      setErrorMsg(readable);
      setIsProcessing(false);
    } finally {
      try {
        if (pdfDoc && typeof pdfDoc.destroy === "function") {
          pdfDoc.destroy();
        }
      } catch {
        // Ignore cleanup errors
      }
    }
  };

  const executeOCR = async (src: string) => {
    setIsProcessing(true);
    setProgressLabel("Initializing Engine...");
    setExtractedText("");
    setErrorMsg("");

    try {
      // Dynamically import Tesseract to keep it out of the main bundle
      const Tesseract = (await import("tesseract.js")).default;

      const result = await Tesseract.recognize(src, "eng", {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        logger: (m: any) => {
          if (m.status === "recognizing text") {
            setProgressLabel(`Extracting... (${Math.floor(m.progress * 100)}%)`);
          }
        },
      });

      setExtractedText(result.data.text.trim() || "[No text identified in image.]");
    } catch (err) {
      console.error(err);
      setExtractedText("Error during scan.");
    } finally {
      setIsProcessing(false);
    }
  };

  const executeMultiPageOCR = async (pageDataUrls: string[]) => {
    setIsProcessing(true);
    setProgressLabel("Initializing Engine...");
    setExtractedText("");
    setErrorMsg("");

    try {
      const Tesseract = (await import("tesseract.js")).default;
      const total = pageDataUrls.length;
      const pageTexts: string[] = [];

      for (let i = 0; i < total; i++) {
        const pageNum = i + 1;
        setActivePdfPage(pageNum);
        setImageSrc(pageDataUrls[i]);
        setProgressLabel(
          total > 1 ? `Scanning PDF page ${pageNum} of ${total}...` : "Extracting... (0%)"
        );

        const result = await Tesseract.recognize(pageDataUrls[i], "eng", {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          logger: (m: any) => {
            if (m.status === "recognizing text") {
              const pct = Math.floor(m.progress * 100);
              setProgressLabel(
                total > 1
                  ? `Scanning PDF page ${pageNum} of ${total} (${pct}%)`
                  : `Extracting... (${pct}%)`
              );
            }
          },
        });

        const text = result.data.text.trim();
        if (total > 1) {
          pageTexts.push(`--- Page ${pageNum} ---\n${text || "[No text identified on this page.]"}`);
        } else {
          pageTexts.push(text || "[No text identified in PDF.]");
        }
      }

      setExtractedText(pageTexts.join("\n\n"));
    } catch (err) {
      console.error(err);
      setExtractedText("Error during PDF scan.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSelectPdfPage = (pageNum: number) => {
    if (pageNum < 1 || pageNum > pdfPages.length) return;
    setActivePdfPage(pageNum);
    setImageSrc(pdfPages[pageNum - 1]);
  };

  const handleCropExtract = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const imageElement: any = cropperRef?.current;
    const cropper = imageElement?.cropper;
    if (cropper) {
      const croppedCanvas = cropper.getCroppedCanvas({
        imageSmoothingEnabled: true,
        imageSmoothingQuality: "high",
      });
      if (croppedCanvas) {
        executeOCR(croppedCanvas.toDataURL("image/png", 1.0));
      } else {
        setExtractedText("Please draw a crop selection first.");
      }
    }
  };

  const copyToClipboard = () => {
    if (!extractedText) return;
    navigator.clipboard.writeText(extractedText).then(() => {
      setButtonText("✓ Copied to Clipboard!");
      setTimeout(() => setButtonText("📋 Copy Extracted Text"), 2000);
    }).catch(() => alert("Clipboard error."));
  };

  const zoomIn = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const imageElement: any = cropperRef?.current;
    imageElement?.cropper?.zoom(0.1);
  };

  const zoomOut = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const imageElement: any = cropperRef?.current;
    imageElement?.cropper?.zoom(-0.1);
  };

  const recenter = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const imageElement: any = cropperRef?.current;
    imageElement?.cropper?.reset();
  };

  return (
    <div className="ws">
      <div className="stage checkered-bg" style={{ display: 'flex', flexDirection: 'column', padding: '24px', position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <div className="two" style={{ gap: '8px', flex: '1 1 220px' }}>
            <button className="pb" style={mode === "direct" ? { background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' } : {}} onClick={() => { setMode("direct"); resetState(); }}>① Direct Scan</button>
            <button className="pb" style={mode === "crop" ? { background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' } : {}} onClick={() => { setMode("crop"); resetState(); }}>② Crop & Scan</button>
          </div>

          {mode === "crop" && imageSrc && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button className="chip" onClick={zoomIn}>➕ Zoom In</button>
              <button className="chip" onClick={zoomOut}>➖ Zoom Out</button>
              <button className="chip" onClick={recenter}>🔄 Reset</button>
            </div>
          )}
        </div>

        {pdfPages.length > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '12px', padding: '8px 12px', borderRadius: '10px', background: 'var(--card)', border: '1px solid var(--line)' }}>
            <span style={{ fontSize: '12px', color: 'var(--text)', fontWeight: 600 }}>
              {pdfFileName ? `${pdfFileName} · ` : ""}Page {activePdfPage} of {pdfPages.length}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                className="chip"
                disabled={activePdfPage <= 1 || isProcessing}
                onClick={() => handleSelectPdfPage(activePdfPage - 1)}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="chip"
                disabled={activePdfPage >= pdfPages.length || isProcessing}
                onClick={() => handleSelectPdfPage(activePdfPage + 1)}
              >
                Next →
              </button>
              {mode === "direct" && (
                <button
                  type="button"
                  className="chip"
                  disabled={isProcessing}
                  onClick={() => executeOCR(pdfPages[activePdfPage - 1])}
                >
                  Scan Page {activePdfPage} Only
                </button>
              )}
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="pte-alert pte-alert-error" role="alert" style={{ marginBottom: '12px' }}>
            <div className="pte-alert-title">Unable to Read File</div>
            <p>{errorMsg}</p>
          </div>
        )}

        <div style={{ flex: 1, minHeight: '260px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--line)', borderRadius: '12px', background: 'var(--bg)', overflow: 'hidden' }}>
          {!imageSrc && <div style={{ color: 'var(--muted)' }}>Awaiting PDF or Image Upload (PDF, JPG, PNG)...</div>}

          {imageSrc && mode === "direct" && (
            <img src={imageSrc} alt="OCR Workspace" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
          )}

          {imageSrc && mode === "crop" && (
            <div style={{ width: '100%', height: '100%' }}>
              <Cropper
                key={imageSrc}
                src={imageSrc}
                style={{ height: '100%', width: "100%" }}
                initialAspectRatio={NaN}
                guides={true}
                ref={cropperRef}
                viewMode={1}
                dragMode="crop"
                autoCropArea={0.8}
                background={false}
                zoomable={true}
              />
            </div>
          )}

          {isProcessing && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
              <div style={{ width: '40px', height: '40px', border: '3px solid var(--line)', borderTopColor: 'var(--brand)', borderRadius: '50%', animation: 'pte-spin 1s linear infinite', marginBottom: '16px' }}></div>
              <div style={{ color: '#fff', fontWeight: 600 }}>{progressLabel}</div>
            </div>
          )}
        </div>

        <div className="hint" style={{ marginTop: '16px', textAlign: 'center' }}>
          {mode === "direct" ? "💡 Supports PDF, JPG, PNG & screenshots · Full scan mode active" : "💡 Draw a selection box · scroll to zoom"}
        </div>
      </div>

      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>Image to Text (OCR)</h3>
          <button className="chip" onClick={handleReset}>Reset</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>

          {mode === "direct" ? (
            <div>
              <div className="lb">Upload PDF, JPG, or PNG (Full Scan)</div>
              <div style={{ position: 'relative' }}>
                <div className="pb" style={{ textAlign: 'center', cursor: 'pointer', borderStyle: 'dashed' }}>Upload PDF, JPG, PNG...</div>
                <input type="file" accept="image/*,.pdf,application/pdf" onChange={handleFileUpload} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} />
              </div>
            </div>
          ) : (
            <div>
              <div className="lb">Upload PDF, JPG, or PNG (Crop Mode)</div>
              <div style={{ position: 'relative', marginBottom: '12px' }}>
                <div className="pb" style={{ textAlign: 'center', cursor: 'pointer', borderStyle: 'dashed' }}>Upload PDF, JPG, PNG for Crop...</div>
                <input type="file" accept="image/*,.pdf,application/pdf" onChange={handleFileUpload} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} />
              </div>
              <button
                className="dl"
                onClick={handleCropExtract}
                disabled={!imageSrc || isProcessing}
                style={{ width: '100%', background: "var(--brand)", color: '#fff', border: 'none', opacity: (!imageSrc || isProcessing) ? 0.5 : 1 }}
              >
                🔍 Extract From Selected Area
              </button>
            </div>
          )}

          <div style={{ height: '1px', background: 'var(--line)' }}></div>

          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div className="lb" style={{ margin: 0 }}>Extracted Text</div>
              <span style={{ fontSize: '10px', color: 'var(--muted)', background: 'var(--bg)', padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--line)' }}>
                {mode === "direct" ? "Direct Mode" : "Crop Mode"}
              </span>
            </div>

            <textarea
              value={extractedText}
              readOnly
              placeholder="Extracted text will appear here automatically..."
              style={{
                flex: 1,
                minHeight: '200px',
                width: '100%',
                background: 'var(--bg)',
                border: '1px solid var(--line)',
                borderRadius: '8px',
                padding: '12px',
                color: 'var(--text)',
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                resize: 'none',
                marginBottom: '16px'
              }}
            ></textarea>

            <div className="two" style={{ gap: '12px' }}>
              <button
                className="dl"
                onClick={copyToClipboard}
                style={{ background: "var(--brand)", color: '#fff', border: 'none' }}
              >
                {buttonText}
              </button>
              <button
                className="pb"
                onClick={() => setExtractedText("")}
                style={{ border: 'none', background: 'transparent', color: 'var(--muted)' }}
              >
                ✕ Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
