"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  compressInWorker,
  createResizerWorker,
  type EncodedFormat,
  type ResizerFormatOption,
} from "@/lib/resizerWorkerClient";

type ResizerMode = "photo" | "signature";
type BgOption = "none" | "#FFFFFF" | "#ADD8E6" | "#FFB6C1";
type FitMode = "fit" | "fill";

type FileData = {
  url: string;
  name: string;
  size: number;
  type: string;
  imgElement: HTMLImageElement;
};

type ResultData = {
  url: string;
  size: number;
  width: number;
  height: number;
  format: EncodedFormat;
  targetMet: boolean;
  verified: boolean;
  methodLabel: string;
  wasAuto: boolean;
};

type WorkspaceState = {
  fileData: FileData | null;
  resultData: ResultData | null;
  resultStale: boolean;
  targetW: number | "";
  targetH: number | "";
  lockAr: boolean;
  originalAr: number;
  fitMode: FitMode;
  zoom: number;
  rotation: number;
  offsetX: number;
  offsetY: number;
  bgColor: BgOption;
  targetKb: number;
  outputFormat: ResizerFormatOption;
  isProcessing: boolean;
  statusMsg: string;
  warningMsg: string;
  altSuggestions: { jpg: boolean; webp: boolean };
};

interface RenderOptions {
  img: HTMLImageElement;
  w: number;
  h: number;
  fitMode: FitMode;
  zoom: number;
  rotation: number;
  offsetX: number;
  offsetY: number;
  bgColor: BgOption;
  allowTransparent: boolean;
}

const FORMAT_LABELS: Record<EncodedFormat, string> = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
};

const FORMAT_EXTS: Record<EncodedFormat, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const PHOTO_PRESETS: Array<[number, number]> = [
  [200, 230],
  [200, 200],
  [300, 200],
  [140, 60],
];

const SIGNATURE_PRESETS: Array<[number, number]> = [
  [140, 60],
  [200, 80],
  [300, 100],
  [200, 200],
];

function createInitialWorkspace(mode: ResizerMode): WorkspaceState {
  return {
    fileData: null,
    resultData: null,
    resultStale: false,
    targetW: "",
    targetH: "",
    lockAr: false,
    originalAr: 1,
    fitMode: "fit",
    zoom: 1,
    rotation: 0,
    offsetX: 0,
    offsetY: 0,
    bgColor: "none",
    targetKb: mode === "signature" ? 20 : 50,
    outputFormat: "image/jpeg",
    isProcessing: false,
    statusMsg: "",
    warningMsg: "",
    altSuggestions: { jpg: false, webp: false },
  };
}

function getBaseFitScale(
  imgW: number,
  imgH: number,
  canvasW: number,
  canvasH: number,
  rotationDeg: number,
  fitMode: FitMode,
): number {
  const rad = (rotationDeg * Math.PI) / 180;
  const absCos = Math.abs(Math.cos(rad));
  const absSin = Math.abs(Math.sin(rad));
  const rotW = imgW * absCos + imgH * absSin;
  const rotH = imgW * absSin + imgH * absCos;
  if (rotW <= 0 || rotH <= 0) return 1;
  return fitMode === "fill"
    ? Math.max(canvasW / rotW, canvasH / rotH)
    : Math.min(canvasW / rotW, canvasH / rotH);
}

function drawAdjustedImage(
  ctx: CanvasRenderingContext2D,
  opts: RenderOptions,
) {
  const {
    img,
    w,
    h,
    fitMode,
    zoom,
    rotation,
    offsetX,
    offsetY,
    bgColor,
    allowTransparent,
  } = opts;

  ctx.clearRect(0, 0, w, h);
  if (bgColor !== "none") {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);
  } else if (!allowTransparent) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
  }

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const baseScale = getBaseFitScale(
    img.width,
    img.height,
    w,
    h,
    rotation,
    fitMode,
  );
  const scale = baseScale * zoom;

  ctx.translate(w / 2 + offsetX, h / 2 + offsetY);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -img.width / 2, -img.height / 2, img.width, img.height);
  ctx.restore();
}

function parsePositiveInt(val: string): number | "" {
  if (val === "") return "";
  const parsed = parseInt(val, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return "";
  return Math.min(8000, parsed);
}

function formatSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export const ResizerSection = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const filePickerTargetRef = useRef<ResizerMode>("photo");
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const holdIntervalRef = useRef<number | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const requestIdsRef = useRef<Record<ResizerMode, number>>({
    photo: 0,
    signature: 0,
  });
  const trackedUrlsRef = useRef<Set<string>>(new Set());
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startOffsetX: number;
    startOffsetY: number;
  } | null>(null);

  const [mode, setMode] = useState<ResizerMode>("photo");
  const [modeExplicitlySelected, setModeExplicitlySelected] =
    useState<boolean>(false);
  const [workspaces, setWorkspaces] = useState<
    Record<ResizerMode, WorkspaceState>
  >(() => ({
    photo: createInitialWorkspace("photo"),
    signature: createInitialWorkspace("signature"),
  }));
  const [isDragOver, setIsDragOver] = useState<false | ResizerMode>(false);

  const ws = workspaces[mode];
  const {
    fileData,
    resultData,
    resultStale,
    targetW,
    targetH,
    lockAr,
    originalAr,
    fitMode,
    zoom,
    rotation,
    offsetX,
    offsetY,
    bgColor,
    targetKb,
    outputFormat,
    isProcessing,
    statusMsg,
    warningMsg,
    altSuggestions,
  } = ws;

  const registerUrl = useCallback((url: string) => {
    trackedUrlsRef.current.add(url);
    return url;
  }, []);

  const revokeUrl = useCallback((url: string | undefined | null) => {
    if (!url) return;
    URL.revokeObjectURL(url);
    trackedUrlsRef.current.delete(url);
  }, []);

  const updateWorkspace = useCallback(
    (
      targetMode: ResizerMode,
      updater: (prev: WorkspaceState) => WorkspaceState,
    ) => {
      setWorkspaces((prev) => ({
        ...prev,
        [targetMode]: updater(prev[targetMode]),
      }));
    },
    [],
  );

  const resolvedW =
    typeof targetW === "number" && targetW > 0
      ? Math.round(targetW)
      : fileData?.imgElement.width || (mode === "signature" ? 140 : 200);
  const resolvedH =
    typeof targetH === "number" && targetH > 0
      ? Math.round(targetH)
      : fileData?.imgElement.height || (mode === "signature" ? 60 : 200);

  const stopNudgeHold = useCallback(() => {
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    const tracked = trackedUrlsRef.current;
    const reqIds = requestIdsRef.current;
    return () => {
      stopNudgeHold();
      reqIds.photo += 1;
      reqIds.signature += 1;
      workerRef.current?.terminate();
      workerRef.current = null;
      tracked.forEach((url) => URL.revokeObjectURL(url));
      tracked.clear();
    };
  }, [stopNudgeHold]);

  // Render live interactive preview canvas whenever active workspace or transform changes
  useEffect(() => {
    if (!fileData) return;
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    canvas.width = resolvedW;
    canvas.height = resolvedH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawAdjustedImage(ctx, {
      img: fileData.imgElement,
      w: resolvedW,
      h: resolvedH,
      fitMode,
      zoom,
      rotation,
      offsetX,
      offsetY,
      bgColor,
      allowTransparent: outputFormat !== "image/jpeg",
    });
  }, [
    mode,
    fileData,
    resolvedW,
    resolvedH,
    fitMode,
    zoom,
    rotation,
    offsetX,
    offsetY,
    bgColor,
    outputFormat,
  ]);

  const selectMode = (nextMode: ResizerMode) => {
    filePickerTargetRef.current = nextMode;
    setMode(nextMode);
    setModeExplicitlySelected(true);
  };

  const openPickerForMode = (targetMode: ResizerMode) => {
    filePickerTargetRef.current = targetMode;
    selectMode(targetMode);
    fileInputRef.current?.click();
  };

  const inferFormatForFile = (file: File): ResizerFormatOption => {
    if (file.type === "image/png" || /\.png$/i.test(file.name)) {
      return "image/png";
    }
    if (file.type === "image/webp" || /\.webp$/i.test(file.name)) {
      return "image/webp";
    }
    return "image/jpeg";
  };

  const loadImageIntoMode = (
    file: File,
    targetMode: ResizerMode,
  ) => {
    const validType =
      file.type.match(/image\/(jpeg|png|webp)/) ||
      /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!validType) {
      updateWorkspace(targetMode, (prev) => ({
        ...prev,
        warningMsg: "Please upload a JPG, JPEG, PNG, or WebP image.",
      }));
      return;
    }

    const otherMode: ResizerMode = targetMode === "photo" ? "signature" : "photo";
    const url = registerUrl(URL.createObjectURL(file));
    const img = new Image();
    img.onload = () => {
      const ar = img.width / Math.max(1, img.height);
      const nextFormat = inferFormatForFile(file);
      setWorkspaces((all) => {
        const prev = all[targetMode];
        const otherUrl = all[otherMode].fileData?.url;
        if (
          prev.fileData?.url &&
          prev.fileData.url !== url &&
          prev.fileData.url !== otherUrl
        ) {
          revokeUrl(prev.fileData.url);
        }
        if (prev.resultData?.url) {
          revokeUrl(prev.resultData.url);
        }
        return {
          ...all,
          [targetMode]: {
            ...createInitialWorkspace(targetMode),
            fileData: {
              url,
              name: file.name,
              size: file.size,
              type: file.type,
              imgElement: img,
            },
            originalAr: ar,
            targetW: img.width,
            targetH: img.height,
            targetKb: targetMode === "signature" ? 20 : 50,
            outputFormat: nextFormat,
          },
        };
      });
      setMode(targetMode);
      setModeExplicitlySelected(true);
    };
    img.onerror = () => {
      revokeUrl(url);
      updateWorkspace(targetMode, (prev) => ({
        ...prev,
        warningMsg:
          "Could not read this image file. Try another JPG, PNG, or WebP.",
      }));
    };
    img.src = url;
  };

  const copyPhotoToSignature = () => {
    const photoFile = workspaces.photo.fileData;
    if (!photoFile) return;
    const ar =
      photoFile.imgElement.width / Math.max(1, photoFile.imgElement.height);
    updateWorkspace("signature", (prev) => {
      if (prev.resultData?.url) revokeUrl(prev.resultData.url);
      return {
        ...createInitialWorkspace("signature"),
        fileData: {
          ...photoFile,
          url: photoFile.url,
        },
        originalAr: ar,
        targetW: photoFile.imgElement.width,
        targetH: photoFile.imgElement.height,
        targetKb: 20,
        outputFormat: workspaces.photo.outputFormat,
      };
    });
    setMode("signature");
    setModeExplicitlySelected(true);
  };

  const handleWChange = (val: string) => {
    const w = parsePositiveInt(val);
    updateWorkspace(mode, (prev) => ({
      ...prev,
      targetW: w,
      targetH:
        prev.lockAr && typeof w === "number" && w > 0
          ? Math.max(1, Math.round(w / prev.originalAr))
          : prev.targetH,
      resultStale: Boolean(prev.resultData),
    }));
  };

  const handleHChange = (val: string) => {
    const h = parsePositiveInt(val);
    updateWorkspace(mode, (prev) => ({
      ...prev,
      targetH: h,
      targetW:
        prev.lockAr && typeof h === "number" && h > 0
          ? Math.max(1, Math.round(h * prev.originalAr))
          : prev.targetW,
      resultStale: Boolean(prev.resultData),
    }));
  };

  const toggleLockAr = (checked: boolean) => {
    updateWorkspace(mode, (prev) => {
      let nextW = prev.targetW;
      let nextH = prev.targetH;
      if (checked && prev.fileData) {
        if (typeof nextW === "number" && nextW > 0) {
          nextH = Math.max(1, Math.round(nextW / prev.originalAr));
        } else if (typeof nextH === "number" && nextH > 0) {
          nextW = Math.max(1, Math.round(nextH * prev.originalAr));
        }
      }
      return {
        ...prev,
        lockAr: checked,
        targetW: nextW,
        targetH: nextH,
        resultStale: Boolean(prev.resultData),
      };
    });
  };

  const applyPresetDimensions = (w: number, h: number) => {
    updateWorkspace(mode, (prev) => ({
      ...prev,
      lockAr: false,
      targetW: w,
      targetH: h,
      offsetX: 0,
      offsetY: 0,
      resultStale: Boolean(prev.resultData),
    }));
  };

  const applyFitOrFill = (nextFit: FitMode) => {
    updateWorkspace(mode, (prev) => ({
      ...prev,
      fitMode: nextFit,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      resultStale: Boolean(prev.resultData),
    }));
  };

  const centerImage = () => {
    updateWorkspace(mode, (prev) => ({
      ...prev,
      offsetX: 0,
      offsetY: 0,
      resultStale: Boolean(prev.resultData),
    }));
  };

  const nudgeStep = Math.max(
    4,
    Math.min(20, Math.round(Math.max(resolvedW, resolvedH) / 50)),
  );

  const nudgePosition = (dx: number, dy: number) => {
    if (!fileData) return;
    updateWorkspace(mode, (prev) => ({
      ...prev,
      offsetX: prev.offsetX + dx,
      offsetY: prev.offsetY + dy,
      resultStale: Boolean(prev.resultData),
    }));
  };

  const startNudgeHold = (
    e: React.PointerEvent<HTMLButtonElement>,
    dx: number,
    dy: number,
  ) => {
    if (!fileData || e.button !== 0) return;
    stopNudgeHold();
    nudgePosition(dx, dy);
    holdIntervalRef.current = window.setInterval(() => {
      nudgePosition(dx, dy);
    }, 70);
  };

  const stepZoom = (delta: number) => {
    if (!fileData) return;
    updateWorkspace(mode, (prev) => ({
      ...prev,
      zoom: Math.min(
        4,
        Math.max(0.25, Math.round((prev.zoom + delta) * 100) / 100),
      ),
      resultStale: Boolean(prev.resultData),
    }));
  };

  const onCanvasKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (!fileData) return;
    const step = e.shiftKey ? nudgeStep * 3 : nudgeStep;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      nudgePosition(-step, 0);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      nudgePosition(step, 0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      nudgePosition(0, -step);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      nudgePosition(0, step);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      stepZoom(0.05);
    } else if (e.key === "-") {
      e.preventDefault();
      stepZoom(-0.05);
    } else if (e.key === "0") {
      e.preventDefault();
      centerImage();
    }
  };

  // Drag-to-reposition inside canvas (scaled accurately to canvas pixel space)
  const onCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!fileData) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startOffsetX: offsetX,
      startOffsetY: offsetY,
    };
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    const canvas = previewCanvasRef.current;
    if (!drag || !drag.active || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const scaleX = resolvedW / rect.width;
    const scaleY = resolvedH / rect.height;
    const dx = (e.clientX - drag.startClientX) * scaleX;
    const dy = (e.clientY - drag.startClientY) * scaleY;
    updateWorkspace(mode, (prev) => ({
      ...prev,
      offsetX: Math.round(drag.startOffsetX + dx),
      offsetY: Math.round(drag.startOffsetY + dy),
      resultStale: Boolean(prev.resultData),
    }));
  };

  const onCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current?.pointerId === e.pointerId) {
      dragStateRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const compressImage = async (formatOverride?: ResizerFormatOption) => {
    const targetMode = mode;
    const snapshot = workspaces[targetMode];
    if (!snapshot.fileData) return;

    const activeFormat = formatOverride ?? snapshot.outputFormat;
    const origW = snapshot.fileData.imgElement.width;
    const origH = snapshot.fileData.imgElement.height;
    let w = origW;
    let h = origH;

    if (
      typeof snapshot.targetW === "number" &&
      snapshot.targetW > 0 &&
      typeof snapshot.targetH === "number" &&
      snapshot.targetH > 0
    ) {
      w = Math.round(snapshot.targetW);
      h = Math.round(snapshot.targetH);
    } else if (typeof snapshot.targetW === "number" && snapshot.targetW > 0) {
      w = Math.round(snapshot.targetW);
      h = Math.max(1, Math.round(w / snapshot.originalAr));
    } else if (typeof snapshot.targetH === "number" && snapshot.targetH > 0) {
      h = Math.round(snapshot.targetH);
      w = Math.max(1, Math.round(h * snapshot.originalAr));
    }

    const targetBytes = Math.max(1024, snapshot.targetKb * 1024);
    const requestId = ++requestIdsRef.current[targetMode];

    updateWorkspace(targetMode, (prev) => ({
      ...prev,
      targetW: w,
      targetH: h,
      isProcessing: true,
      warningMsg: "",
      altSuggestions: { jpg: false, webp: false },
      statusMsg: "Rendering exact canvas...",
    }));

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = w;
    exportCanvas.height = h;
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) {
      updateWorkspace(targetMode, (prev) => ({ ...prev, isProcessing: false }));
      return;
    }

    drawAdjustedImage(ctx, {
      img: snapshot.fileData.imgElement,
      w,
      h,
      fitMode: snapshot.fitMode,
      zoom: snapshot.zoom,
      rotation: snapshot.rotation,
      offsetX: snapshot.offsetX,
      offsetY: snapshot.offsetY,
      bgColor: snapshot.bgColor,
      allowTransparent: activeFormat !== "image/jpeg",
    });

    const imageData = ctx.getImageData(0, 0, w, h);

    if (!workerRef.current) {
      workerRef.current = createResizerWorker();
    }

    try {
      const workerResult = await compressInWorker(
        workerRef.current,
        {
          requestId,
          rgbaBuffer: imageData.data.buffer,
          width: w,
          height: h,
          format: activeFormat,
          targetBytes,
        },
        (msg) => {
          if (requestIdsRef.current[targetMode] === requestId) {
            updateWorkspace(targetMode, (prev) => ({
              ...prev,
              statusMsg: msg,
            }));
          }
        },
      );

      if (requestIdsRef.current[targetMode] !== requestId) return;

      const finalBlob = workerResult.blob;
      const targetMet =
        workerResult.targetMet &&
        workerResult.verified &&
        finalBlob.size <= targetBytes;

      let nextWarning = "";
      let nextAlts = { jpg: false, webp: false };

      if (!targetMet) {
        if (activeFormat === "image/png") {
          nextAlts = {
            jpg: workerResult.canHitWithJpg,
            webp: workerResult.canHitWithWebp,
          };
          const suggestions: string[] = [];
          if (workerResult.canHitWithJpg) suggestions.push("JPG");
          if (workerResult.canHitWithWebp) suggestions.push("WebP");
          const recText =
            suggestions.length > 0
              ? `Recommend switching Format to ${suggestions.join(" or ")} (or Auto (Best Quality)) to reach ${snapshot.targetKb} KB cleanly.`
              : "Switch Format to JPG or WebP, or increase the target KB size.";
          nextWarning = `Cannot reach ${snapshot.targetKb} KB as high-quality PNG at ${w} × ${h} px without severe quality degradation or banding (closest clean PNG is ${formatSize(finalBlob.size)}). ${recText}`;
        } else {
          const activeLabel =
            activeFormat === "auto"
              ? FORMAT_LABELS[workerResult.mime]
              : FORMAT_LABELS[activeFormat];
          nextWarning = `Could not reach ${snapshot.targetKb} KB at ${w} × ${h} px in ${activeLabel} — smallest achievable size without changing resolution is ${formatSize(finalBlob.size)}.`;
        }
      }

      const resultUrl = registerUrl(URL.createObjectURL(finalBlob));
      updateWorkspace(targetMode, (prev) => {
        if (prev.resultData?.url && prev.resultData.url !== resultUrl) {
          revokeUrl(prev.resultData.url);
        }
        return {
          ...prev,
          isProcessing: false,
          statusMsg: "",
          warningMsg: nextWarning,
          altSuggestions: nextAlts,
          resultStale: false,
          resultData: {
            url: resultUrl,
            size: finalBlob.size,
            width: workerResult.width,
            height: workerResult.height,
            format: workerResult.mime,
            targetMet,
            verified: workerResult.verified,
            methodLabel: workerResult.methodLabel,
            wasAuto: activeFormat === "auto",
          },
        };
      });
    } catch (err) {
      if (requestIdsRef.current[targetMode] === requestId) {
        updateWorkspace(targetMode, (prev) => ({
          ...prev,
          isProcessing: false,
          statusMsg: "",
          warningMsg:
            err instanceof Error
              ? `Compression failed: ${err.message}`
              : "Compression failed. Please try again.",
        }));
      }
    }
  };

  const handleDownload = () => {
    if (!resultData || !fileData || !resultData.verified) {
      return;
    }
    const a = document.createElement("a");
    a.href = resultData.url;
    const ext = FORMAT_EXTS[resultData.format];
    const fname = fileData.name.replace(/\.[^.]+$/, "") || mode;
    a.download = `${fname}_${resultData.width}x${resultData.height}_${targetKb}kb.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Resets adjustments, dimensions & preview inside the current tab while keeping uploaded image
  const resetSettings = () => {
    requestIdsRef.current[mode] += 1;
    updateWorkspace(mode, (prev) => {
      if (prev.resultData?.url) {
        revokeUrl(prev.resultData.url);
      }
      return {
        ...createInitialWorkspace(mode),
        fileData: prev.fileData,
        originalAr: prev.originalAr,
        targetW: prev.fileData ? prev.fileData.imgElement.width : "",
        targetH: prev.fileData ? prev.fileData.imgElement.height : "",
        outputFormat: prev.outputFormat,
      };
    });
  };

  // Clears the uploaded image for the current tab so user can pick a new image
  const clearUploadedFile = () => {
    const otherMode: ResizerMode = mode === "photo" ? "signature" : "photo";
    requestIdsRef.current[mode] += 1;
    setWorkspaces((all) => {
      const prev = all[mode];
      const otherUrl = all[otherMode].fileData?.url;
      if (prev.fileData?.url && prev.fileData.url !== otherUrl) {
        revokeUrl(prev.fileData.url);
      }
      if (prev.resultData?.url) revokeUrl(prev.resultData.url);
      return {
        ...all,
        [mode]: createInitialWorkspace(mode),
      };
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const showDualUploadLanding =
    !modeExplicitlySelected &&
    !workspaces.photo.fileData &&
    !workspaces.signature.fileData;

  const activePresets = mode === "signature" ? SIGNATURE_PRESETS : PHOTO_PRESETS;
  const entityLabel = mode === "signature" ? "Signature" : "Photo";

  return (
    <div className="ws">
      <div
        className="stage"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "18px",
          padding: "20px",
          overflowY: "auto",
          justifyContent: "flex-start",
          alignItems: "stretch",
        }}
      >
        {showDualUploadLanding ? (
          <div
            style={{
              display: "flex",
              gap: "20px",
              height: "100%",
              minHeight: "320px",
              alignItems: "center",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <div
              className={`dz-upload-zone ${isDragOver === "photo" ? "drag-over" : ""}`}
              style={{
                width: "100%",
                maxWidth: "320px",
                aspectRatio: "1 / 1",
                border: "2px dashed var(--line)",
                borderRadius: "12px",
                padding: "24px",
                textAlign: "center",
                cursor: "pointer",
                background: "var(--card)",
                transition: "all 0.2s ease",
                borderColor:
                  isDragOver === "photo" ? "var(--brand)" : "var(--line)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
              onClick={() => openPickerForMode("photo")}
              onDragEnter={(e) => {
                e.preventDefault();
                setIsDragOver("photo");
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver("photo");
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragOver(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (e.dataTransfer.files[0]) {
                  loadImageIntoMode(e.dataTransfer.files[0], "photo");
                }
              }}
            >
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>🧑‍💼</div>
              <div
                style={{ fontWeight: 600, fontSize: "18px", marginBottom: "8px" }}
              >
                Upload your Photo
              </div>
              <div style={{ fontSize: "13px", color: "var(--muted)" }}>
                Drag &amp; drop or click · JPG, JPEG, PNG, WebP
              </div>
            </div>

            <div
              className={`dz-upload-zone ${isDragOver === "signature" ? "drag-over" : ""}`}
              style={{
                width: "100%",
                maxWidth: "320px",
                aspectRatio: "1 / 1",
                border: "2px dashed var(--line)",
                borderRadius: "12px",
                padding: "24px",
                textAlign: "center",
                cursor: "pointer",
                background: "var(--card)",
                transition: "all 0.2s ease",
                borderColor:
                  isDragOver === "signature" ? "var(--brand)" : "var(--line)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
              onClick={() => openPickerForMode("signature")}
              onDragEnter={(e) => {
                e.preventDefault();
                setIsDragOver("signature");
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver("signature");
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragOver(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (e.dataTransfer.files[0]) {
                  loadImageIntoMode(e.dataTransfer.files[0], "signature");
                }
              }}
            >
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>✒️</div>
              <div
                style={{ fontWeight: 600, fontSize: "18px", marginBottom: "8px" }}
              >
                Upload your Signature
              </div>
              <div style={{ fontSize: "13px", color: "var(--muted)" }}>
                Drag &amp; drop or click · JPG, JPEG, PNG, WebP
              </div>
            </div>
          </div>
        ) : !fileData ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              height: "100%",
              minHeight: "320px",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              id={`resizer-${mode}-dropzone`}
              className={`dz-upload-zone ${isDragOver === mode ? "drag-over" : ""}`}
              style={{
                width: "100%",
                maxWidth: "360px",
                aspectRatio: mode === "signature" ? "4 / 3" : "1 / 1",
                border: "2px dashed var(--line)",
                borderRadius: "12px",
                padding: "24px",
                textAlign: "center",
                cursor: "pointer",
                background: "var(--card)",
                transition: "all 0.2s ease",
                borderColor:
                  isDragOver === mode ? "var(--brand)" : "var(--line)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
              onClick={() => openPickerForMode(mode)}
              onDragEnter={(e) => {
                e.preventDefault();
                setIsDragOver(mode);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(mode);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragOver(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (e.dataTransfer.files[0]) {
                  loadImageIntoMode(e.dataTransfer.files[0], mode);
                }
              }}
            >
              <div style={{ fontSize: "48px", marginBottom: "14px" }}>
                {mode === "signature" ? "✒️" : "🧑‍💼"}
              </div>
              <div
                style={{ fontWeight: 600, fontSize: "18px", marginBottom: "8px" }}
              >
                Upload your {entityLabel}
              </div>
              <div style={{ fontSize: "13px", color: "var(--muted)" }}>
                Drag &amp; drop or click · JPG, JPEG, PNG, WebP
              </div>
              {mode === "signature" && (
                <div
                  style={{
                    marginTop: "10px",
                    fontSize: "12px",
                    color: "var(--brand)",
                  }}
                >
                  Recommended presets: 140×60 px · 20 KB
                </div>
              )}
            </div>

            {mode === "signature" && workspaces.photo.fileData && (
              <button
                type="button"
                id="resizer-use-photo-as-signature"
                className="chip"
                onClick={copyPhotoToSignature}
              >
                Use loaded Photo image as Signature →
              </button>
            )}

            {mode === "signature" && workspaces.photo.fileData && (
              <button
                type="button"
                className="chip"
                onClick={() => selectMode("photo")}
              >
                ← Back to Photo
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <div>
                <h2 style={{ margin: "0 0 6px 0", wordBreak: "break-all" }}>
                  {fileData.name}
                </h2>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <span className="dim-badge">
                    Original: {formatSize(fileData.size)}
                  </span>
                  <span className="dim-badge">
                    {fileData.imgElement.width} × {fileData.imgElement.height} px
                  </span>
                  <span className="dim-badge" style={{ color: "var(--brand)" }}>
                    Target Canvas: {resolvedW} × {resolvedH} px
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="chip"
                onClick={clearUploadedFile}
              >
                Upload New {entityLabel}
              </button>
            </div>

            <div style={{ display: "flex", gap: "18px", flexWrap: "wrap" }}>
              {/* Live Interactive Canvas Area */}
              <div
                style={{
                  flex: "1 1 min(320px, 100%)",
                  minWidth: 0,
                  background: "var(--card)",
                  border: "1px solid var(--line)",
                  borderRadius: "12px",
                  padding: "14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    paddingBottom: "10px",
                    borderBottom: "1px solid var(--line)",
                    fontSize: "12px",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    color: "var(--muted)",
                  }}
                >
                  <span>Canvas Adjuster (Export Area)</span>
                  <span className="mono">
                    {resolvedW} × {resolvedH} px
                  </span>
                </div>

                <div
                  className="checkered-bg"
                  style={{
                    height: "260px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "8px",
                    padding: "12px",
                    overflow: "hidden",
                  }}
                >
                  <canvas
                    ref={previewCanvasRef}
                    tabIndex={0}
                    aria-label="Interactive canvas preview — drag or use arrow keys to position image"
                    onPointerDown={onCanvasPointerDown}
                    onPointerMove={onCanvasPointerMove}
                    onPointerUp={onCanvasPointerUp}
                    onPointerCancel={onCanvasPointerUp}
                    onKeyDown={onCanvasKeyDown}
                    style={{
                      maxWidth: "100%",
                      maxHeight: "100%",
                      width: "auto",
                      height: "auto",
                      objectFit: "contain",
                      cursor: "grab",
                      touchAction: "none",
                      border: "2px solid var(--brand)",
                      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.35)",
                      outline: "none",
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    fontSize: "11.5px",
                    color: "var(--muted)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "6px",
                    }}
                  >
                    <span>Drag inside frame or use controls to adjust</span>
                    <span className="mono" id="resizer-offset-readout">
                      X: {offsetX}px · Y: {offsetY}px
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "8px",
                    }}
                  >
                    <div
                      role="group"
                      aria-label="Move image position"
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "5px",
                      }}
                    >
                      <button
                        id="resizer-move-left"
                        type="button"
                        className="chip"
                        aria-label="Move image left"
                        style={{ padding: "5px 9px", fontSize: "11.5px" }}
                        onPointerDown={(e) => startNudgeHold(e, -nudgeStep, 0)}
                        onPointerUp={stopNudgeHold}
                        onPointerLeave={stopNudgeHold}
                        onPointerCancel={stopNudgeHold}
                        onBlur={stopNudgeHold}
                        onClick={(e) => {
                          if (e.detail === 0) nudgePosition(-nudgeStep, 0);
                        }}
                      >
                        ← Left
                      </button>
                      <button
                        id="resizer-move-up"
                        type="button"
                        className="chip"
                        aria-label="Move image up"
                        style={{ padding: "5px 9px", fontSize: "11.5px" }}
                        onPointerDown={(e) => startNudgeHold(e, 0, -nudgeStep)}
                        onPointerUp={stopNudgeHold}
                        onPointerLeave={stopNudgeHold}
                        onPointerCancel={stopNudgeHold}
                        onBlur={stopNudgeHold}
                        onClick={(e) => {
                          if (e.detail === 0) nudgePosition(0, -nudgeStep);
                        }}
                      >
                        ↑ Up
                      </button>
                      <button
                        id="resizer-move-down"
                        type="button"
                        className="chip"
                        aria-label="Move image down"
                        style={{ padding: "5px 9px", fontSize: "11.5px" }}
                        onPointerDown={(e) => startNudgeHold(e, 0, nudgeStep)}
                        onPointerUp={stopNudgeHold}
                        onPointerLeave={stopNudgeHold}
                        onPointerCancel={stopNudgeHold}
                        onBlur={stopNudgeHold}
                        onClick={(e) => {
                          if (e.detail === 0) nudgePosition(0, nudgeStep);
                        }}
                      >
                        ↓ Down
                      </button>
                      <button
                        id="resizer-move-right"
                        type="button"
                        className="chip"
                        aria-label="Move image right"
                        style={{ padding: "5px 9px", fontSize: "11.5px" }}
                        onPointerDown={(e) => startNudgeHold(e, nudgeStep, 0)}
                        onPointerUp={stopNudgeHold}
                        onPointerLeave={stopNudgeHold}
                        onPointerCancel={stopNudgeHold}
                        onBlur={stopNudgeHold}
                        onClick={(e) => {
                          if (e.detail === 0) nudgePosition(nudgeStep, 0);
                        }}
                      >
                        → Right
                      </button>
                    </div>

                    <div
                      role="group"
                      aria-label="Align and scale image"
                      style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}
                    >
                      <button
                        id="resizer-center"
                        type="button"
                        className="chip"
                        aria-label="Center image"
                        style={{ padding: "5px 9px", fontSize: "11.5px" }}
                        onClick={centerImage}
                      >
                        Center
                      </button>
                      <button
                        type="button"
                        className="chip"
                        style={{ padding: "5px 9px", fontSize: "11.5px" }}
                        onClick={() => applyFitOrFill("fit")}
                        aria-pressed={fitMode === "fit"}
                      >
                        Fit
                      </button>
                      <button
                        type="button"
                        className="chip"
                        style={{ padding: "5px 9px", fontSize: "11.5px" }}
                        onClick={() => applyFitOrFill("fill")}
                        aria-pressed={fitMode === "fill"}
                      >
                        Fill
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Final Export Preview */}
              <div
                style={{
                  flex: "1 1 min(320px, 100%)",
                  minWidth: 0,
                  background: "var(--card)",
                  border:
                    resultData && resultData.targetMet && !resultStale
                      ? "1px solid var(--brand)"
                      : "1px solid var(--line)",
                  borderRadius: "12px",
                  padding: "14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                    paddingBottom: "10px",
                    borderBottom: "1px solid var(--line)",
                    color: "var(--text)",
                    fontSize: "12px",
                    fontWeight: 600,
                    textTransform: "uppercase",
                  }}
                >
                  <span>
                    {resultStale ? "Result (Outdated)" : "Final Export Preview"}
                  </span>
                  {resultData && (
                    <span
                      style={{
                        color: resultData.targetMet ? "var(--brand)" : "#ff3b30",
                      }}
                    >
                      {formatSize(resultData.size)} · {resultData.width} ×{" "}
                      {resultData.height} px · {FORMAT_LABELS[resultData.format]}
                    </span>
                  )}
                </div>

                <div
                  className="checkered-bg"
                  style={{
                    height: "260px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "8px",
                    padding: "12px",
                    overflow: "hidden",
                  }}
                >
                  {resultData ? (
                    <img
                      src={resultData.url}
                      style={{
                        maxWidth: "100%",
                        maxHeight: "100%",
                        objectFit: "contain",
                      }}
                      alt="Result"
                    />
                  ) : (
                    <div
                      style={{
                        color: "var(--muted)",
                        fontSize: "13px",
                        textAlign: "center",
                        padding: "0 12px",
                      }}
                    >
                      {isProcessing
                        ? "Compressing locally in browser..."
                        : "Adjust canvas & click Compress to preview exact output"}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    fontSize: "11.5px",
                    color: "var(--muted)",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <span>
                    {resultData
                      ? `${resultData.wasAuto ? `${FORMAT_LABELS[resultData.format]} (Auto)` : FORMAT_LABELS[resultData.format]} · ${resultData.methodLabel} · ${resultData.width} × ${resultData.height} px`
                      : "Processed 100% in your browser — never uploaded"}
                  </span>
                  {resultStale && (
                    <span style={{ color: "var(--brand)", fontWeight: 600 }}>
                      Click Compress to refresh
                    </span>
                  )}
                </div>
              </div>
            </div>

            {warningMsg && (
              <div
                role="alert"
                style={{
                  padding: "12px 16px",
                  background: "rgba(255,59,48,0.1)",
                  color: "#ff3b30",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,59,48,0.25)",
                  fontSize: "13px",
                  lineHeight: 1.5,
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <span>{warningMsg}</span>
                {(altSuggestions.jpg || altSuggestions.webp) && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {altSuggestions.jpg && (
                      <button
                        type="button"
                        id="resizer-switch-jpg"
                        className="chip"
                        onClick={() => {
                          updateWorkspace(mode, (prev) => ({
                            ...prev,
                            outputFormat: "image/jpeg",
                          }));
                          void compressImage("image/jpeg");
                        }}
                      >
                        Convert to JPG (≤ {targetKb} KB)
                      </button>
                    )}
                    {altSuggestions.webp && (
                      <button
                        type="button"
                        id="resizer-switch-webp"
                        className="chip"
                        onClick={() => {
                          updateWorkspace(mode, (prev) => ({
                            ...prev,
                            outputFormat: "image/webp",
                          }));
                          void compressImage("image/webp");
                        }}
                      >
                        Convert to WebP (≤ {targetKb} KB)
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <input
          type="file"
          ref={fileInputRef}
          accept="image/png,image/jpeg,image/webp,.jpg,.jpeg,.png,.webp"
          style={{ display: "none" }}
          onChange={(e) => {
            if (e.target.files?.[0]) {
              loadImageIntoMode(e.target.files[0], filePickerTargetRef.current);
            }
          }}
        />
      </div>

      {/* Settings Sidebar */}
      <div className="panel" style={{ gap: "12px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <h3 style={{ margin: 0 }}>Resizer Settings</h3>
          <button
            id="resizer-reset-settings"
            type="button"
            className="chip"
            aria-label="Reset settings"
            title="Reset dimensions, zoom, rotation, position, and target size"
            disabled={!fileData}
            onClick={resetSettings}
            style={{
              padding: "4px 10px",
              fontSize: "11.5px",
              opacity: fileData ? 1 : 0.45,
              cursor: fileData ? "pointer" : "not-allowed",
            }}
          >
            ↺ Reset
          </button>
        </div>

        <div
          style={{
            display: "flex",
            gap: "6px",
            background: "var(--bg)",
            padding: "4px",
            borderRadius: "8px",
            border: "1px solid var(--line)",
          }}
        >
          <button
            id="resizer-mode-photo"
            type="button"
            aria-pressed={mode === "photo"}
            style={{
              flex: 1,
              padding: "6px",
              border: "none",
              background: mode === "photo" ? "var(--card)" : "transparent",
              color: "var(--text)",
              borderRadius: "6px",
              fontWeight: 600,
              cursor: "pointer",
            }}
            onClick={() => selectMode("photo")}
          >
            Photo
          </button>
          <button
            id="resizer-mode-signature"
            type="button"
            aria-pressed={mode === "signature"}
            style={{
              flex: 1,
              padding: "6px",
              border: "none",
              background: mode === "signature" ? "var(--card)" : "transparent",
              color: "var(--text)",
              borderRadius: "6px",
              fontWeight: 600,
              cursor: "pointer",
            }}
            onClick={() => selectMode("signature")}
          >
            Signature
          </button>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            flex: 1,
            opacity: fileData ? 1 : 0.55,
            pointerEvents: fileData ? "auto" : "none",
            transition: "opacity 0.2s ease",
          }}
        >
          {/* Step 2: Canvas Dimensions */}
          <div>
            <div className="lb">Canvas Dimensions (Pixels)</div>
            <div
              style={{
                display: "flex",
                gap: "8px",
                flexWrap: "wrap",
                marginBottom: "8px",
              }}
            >
              <div
                style={{
                  flex: "1 1 100px",
                  minWidth: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                }}
              >
                <label
                  htmlFor="resizer-width"
                  style={{ fontSize: "11.5px", color: "var(--muted)" }}
                >
                  Width
                </label>
                <input
                  id="resizer-width"
                  type="number"
                  min="1"
                  max="8000"
                  value={targetW}
                  onChange={(e) => handleWChange(e.target.value)}
                  style={{
                    background: "var(--bg)",
                    border: "1px solid var(--line)",
                    color: "var(--text)",
                    padding: "7px 9px",
                    borderRadius: "6px",
                    width: "100%",
                    boxSizing: "border-box",
                  }}
                  placeholder="Auto"
                />
              </div>
              <div
                style={{
                  flex: "1 1 100px",
                  minWidth: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                }}
              >
                <label
                  htmlFor="resizer-height"
                  style={{ fontSize: "11.5px", color: "var(--muted)" }}
                >
                  Height
                </label>
                <input
                  id="resizer-height"
                  type="number"
                  min="1"
                  max="8000"
                  value={targetH}
                  onChange={(e) => handleHChange(e.target.value)}
                  style={{
                    background: "var(--bg)",
                    border: "1px solid var(--line)",
                    color: "var(--text)",
                    padding: "7px 9px",
                    borderRadius: "6px",
                    width: "100%",
                    boxSizing: "border-box",
                  }}
                  placeholder="Auto"
                />
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "8px",
              }}
            >
              <input
                id="resizer-lock-ar"
                type="checkbox"
                checked={lockAr}
                onChange={(e) => toggleLockAr(e.target.checked)}
                style={{
                  accentColor: "var(--brand)",
                  width: "15px",
                  height: "15px",
                  cursor: "pointer",
                }}
              />
              <label
                htmlFor="resizer-lock-ar"
                style={{
                  fontSize: "12px",
                  color: "var(--muted)",
                  cursor: "pointer",
                }}
              >
                Lock aspect ratio
              </label>
            </div>

            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {activePresets.map(([pw, ph]) => (
                <button
                  key={`${pw}x${ph}`}
                  type="button"
                  className="chip"
                  onClick={() => applyPresetDimensions(pw, ph)}
                >
                  {pw}×{ph}
                </button>
              ))}
              <button
                type="button"
                className="chip"
                onClick={() => {
                  if (fileData) {
                    applyPresetDimensions(
                      fileData.imgElement.width,
                      fileData.imgElement.height,
                    );
                  }
                }}
              >
                Original
              </button>
            </div>
          </div>

          {/* Step 3: Zoom, Rotation & Background */}
          <div>
            <div className="lb">
              <span>Zoom</span>
              <b id="resizer-zoom-readout">{Math.round(zoom * 100)}%</b>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button
                id="resizer-zoom-out"
                type="button"
                className="chip"
                aria-label="Zoom out"
                onClick={() => stepZoom(-0.1)}
                style={{ minWidth: "32px", justifyContent: "center" }}
              >
                −
              </button>
              <input
                id="resizer-zoom"
                type="range"
                min={0.25}
                max={4}
                step={0.01}
                value={zoom}
                aria-label="Image zoom"
                style={{ flex: 1 }}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  updateWorkspace(mode, (prev) => ({
                    ...prev,
                    zoom: val,
                    resultStale: Boolean(prev.resultData),
                  }));
                }}
              />
              <button
                id="resizer-zoom-in"
                type="button"
                className="chip"
                aria-label="Zoom in"
                onClick={() => stepZoom(0.1)}
                style={{ minWidth: "32px", justifyContent: "center" }}
              >
                +
              </button>
            </div>
          </div>

          <div>
            <div className="lb">
              <span>Rotation</span>
              <b>{rotation}°</b>
            </div>
            <input
              id="resizer-rotation"
              type="range"
              min={-180}
              max={180}
              step={1}
              value={rotation}
              aria-label="Image rotation"
              onChange={(e) => {
                const rot = parseInt(e.target.value, 10);
                updateWorkspace(mode, (prev) => ({
                  ...prev,
                  rotation: rot,
                  resultStale: Boolean(prev.resultData),
                }));
              }}
            />
            <div style={{ display: "flex", gap: "6px", marginTop: "6px" }}>
              <button
                type="button"
                className="chip"
                style={{ flex: 1 }}
                onClick={() =>
                  updateWorkspace(mode, (prev) => ({
                    ...prev,
                    rotation: Math.max(-180, prev.rotation - 90),
                    resultStale: Boolean(prev.resultData),
                  }))
                }
              >
                -90°
              </button>
              <button
                type="button"
                className="chip"
                style={{ flex: 1 }}
                onClick={() =>
                  updateWorkspace(mode, (prev) => ({
                    ...prev,
                    rotation: 0,
                    resultStale: Boolean(prev.resultData),
                  }))
                }
              >
                0°
              </button>
              <button
                type="button"
                className="chip"
                style={{ flex: 1 }}
                onClick={() =>
                  updateWorkspace(mode, (prev) => ({
                    ...prev,
                    rotation: Math.min(180, prev.rotation + 90),
                    resultStale: Boolean(prev.resultData),
                  }))
                }
              >
                +90°
              </button>
            </div>
          </div>

          <div>
            <div className="lb">Background Fill</div>
            <select
              aria-label="Background fill"
              value={bgColor}
              onChange={(e) => {
                const bg = e.target.value as BgOption;
                updateWorkspace(mode, (prev) => ({
                  ...prev,
                  bgColor: bg,
                  resultStale: Boolean(prev.resultData),
                }));
              }}
              style={{
                width: "100%",
                padding: "7px 9px",
                background: "var(--bg)",
                border: "1px solid var(--line)",
                borderRadius: "6px",
                color: "var(--text)",
                outline: "none",
              }}
            >
              <option value="none">Transparent (PNG/WebP) / White (JPG)</option>
              <option value="#FFFFFF">White</option>
              <option value="#ADD8E6">Light Blue</option>
              <option value="#FFB6C1">Light Pink</option>
            </select>
          </div>

          {/* Step 4: Target Size & Output Format */}
          <div>
            <div className="lb">Target Max Size &amp; Format</div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
              <input
                id="resizer-kb"
                type="number"
                min="1"
                max="5000"
                value={targetKb}
                aria-label="Target file size in KB"
                onChange={(e) => {
                  const kb = Math.max(1, parseInt(e.target.value, 10) || 1);
                  updateWorkspace(mode, (prev) => ({
                    ...prev,
                    targetKb: kb,
                    resultStale: Boolean(prev.resultData),
                  }));
                }}
                style={{
                  flex: 1,
                  minWidth: 0,
                  background: "var(--bg)",
                  border: "1px solid var(--line)",
                  color: "var(--text)",
                  padding: "7px 9px",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
              />
              <div
                style={{
                  background: "var(--bg)",
                  border: "1px solid var(--line)",
                  color: "var(--text)",
                  padding: "7px 10px",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  fontWeight: 600,
                  fontSize: "12px",
                }}
              >
                KB
              </div>
              <select
                id="resizer-format"
                aria-label="Output image format"
                value={outputFormat}
                onChange={(e) => {
                  const fmt = e.target.value as ResizerFormatOption;
                  updateWorkspace(mode, (prev) => ({
                    ...prev,
                    outputFormat: fmt,
                    resultStale: Boolean(prev.resultData),
                  }));
                }}
                style={{
                  maxWidth: "136px",
                  padding: "7px 6px",
                  background: "var(--bg)",
                  border: "1px solid var(--line)",
                  borderRadius: "6px",
                  color: "var(--text)",
                  outline: "none",
                }}
              >
                <option value="auto">Auto (Best Quality)</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>

            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {[10, 20, 50, 100, 200].map((kb) => (
                <button
                  type="button"
                  key={kb}
                  className="chip"
                  aria-pressed={targetKb === kb}
                  onClick={() =>
                    updateWorkspace(mode, (prev) => ({
                      ...prev,
                      targetKb: kb,
                      resultStale: Boolean(prev.resultData),
                    }))
                  }
                >
                  {kb} KB
                </button>
              ))}
            </div>
          </div>

          {/* Step 5: Compress & Download */}
          <div style={{ marginTop: "auto", paddingTop: "6px" }}>
            {statusMsg && (
              <div
                style={{
                  marginBottom: "8px",
                  fontSize: "11.5px",
                  fontFamily: "var(--font-mono)",
                  color: "var(--brand)",
                  textAlign: "center",
                }}
              >
                {statusMsg}
              </div>
            )}

            <div
              style={{ display: "flex", flexDirection: "column", gap: "8px" }}
            >
              <button
                type="button"
                id="resizer-compress"
                className="dl"
                onClick={() => void compressImage()}
                disabled={isProcessing || !targetKb}
                style={{
                  width: "100%",
                  padding: "11px",
                  background: "var(--text)",
                  color: "var(--bg)",
                  border: "none",
                  opacity: isProcessing || !targetKb ? 0.5 : 1,
                }}
              >
                ⚡ Compress
              </button>
              {resultData && (
                <button
                  type="button"
                  id="resizer-download"
                  className="dl"
                  onClick={handleDownload}
                  disabled={!resultData.verified}
                  style={{
                    width: "100%",
                    padding: "11px",
                    background: resultData.verified
                      ? "var(--brand)"
                      : "var(--line)",
                    color: resultData.verified ? "#fff" : "var(--muted)",
                    border: "none",
                    opacity: resultData.verified ? 1 : 0.65,
                    cursor: resultData.verified ? "pointer" : "not-allowed",
                  }}
                >
                  {resultData.targetMet
                    ? `⬇ Download ${FORMAT_LABELS[resultData.format]} (${resultData.width}×${resultData.height} · ${formatSize(resultData.size)})`
                    : `⬇ Download Closest ${FORMAT_LABELS[resultData.format]} (${resultData.width}×${resultData.height} · ${formatSize(resultData.size)})`}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
