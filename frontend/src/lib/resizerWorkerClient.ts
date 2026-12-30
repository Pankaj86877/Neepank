export type EncodedFormat = "image/jpeg" | "image/png" | "image/webp";
export type ResizerFormatOption = "auto" | EncodedFormat;

export interface WorkerCompressionRequest {
  requestId: number;
  rgbaBuffer: ArrayBuffer;
  width: number;
  height: number;
  format: ResizerFormatOption;
  targetBytes: number;
}

export interface WorkerCompressionResult {
  blob: Blob;
  byteLength: number;
  mime: EncodedFormat;
  width: number;
  height: number;
  targetMet: boolean;
  verified: boolean;
  methodLabel: string;
  severeDegradation: boolean;
  smallestSafeBytes: number;
  canHitWithJpg: boolean;
  canHitWithWebp: boolean;
}

async function decodeDimensions(
  blob: Blob,
): Promise<{ width: number; height: number }> {
  if (typeof createImageBitmap === "function") {
    const bmp = await createImageBitmap(blob);
    const dims = { width: bmp.width, height: bmp.height };
    bmp.close();
    return dims;
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not verify compressed output image."));
    };
    img.src = url;
  });
}

export function createResizerWorker(): Worker {
  return new Worker("/resizer-codecs/resizer-worker.mjs", { type: "module" });
}

export async function verifyExportedBlob(
  blob: Blob,
  expectedWidth: number,
  expectedHeight: number,
  targetBytes: number,
): Promise<{ verified: boolean; withinBudget: boolean; actualSize: number }> {
  const actualSize = blob.size;
  if (actualSize <= 0) {
    return { verified: false, withinBudget: false, actualSize };
  }
  try {
    const dims = await decodeDimensions(blob);
    const dimensionsMatch =
      dims.width === expectedWidth && dims.height === expectedHeight;
    const withinBudget = actualSize <= targetBytes;
    return {
      verified: dimensionsMatch,
      withinBudget,
      actualSize,
    };
  } catch {
    return { verified: false, withinBudget: false, actualSize };
  }
}

export function compressInWorker(
  worker: Worker,
  params: WorkerCompressionRequest,
  onProgress?: (status: string) => void,
): Promise<WorkerCompressionResult> {
  return new Promise((resolve, reject) => {
    const handleMessage = async (event: MessageEvent) => {
      const msg = event.data;
      if (!msg || msg.requestId !== params.requestId) return;

      if (msg.type === "progress") {
        onProgress?.(String(msg.status || "Optimizing..."));
        return;
      }

      cleanup();

      if (msg.type === "error") {
        reject(new Error(msg.error || "Compression failed in browser worker."));
        return;
      }

      if (msg.type === "done") {
        const mime = msg.mime as EncodedFormat;
        const blob = new Blob([msg.resultBuffer as ArrayBuffer], { type: mime });
        const verification = await verifyExportedBlob(
          blob,
          params.width,
          params.height,
          params.targetBytes,
        );

        resolve({
          blob,
          byteLength: verification.actualSize,
          mime,
          width: params.width,
          height: params.height,
          targetMet: Boolean(msg.targetMet) && verification.actualSize <= params.targetBytes,
          verified: verification.verified,
          methodLabel: String(msg.methodLabel || ""),
          severeDegradation: Boolean(msg.severeDegradation),
          smallestSafeBytes: Number(msg.smallestSafeBytes || verification.actualSize),
          canHitWithJpg: Boolean(msg.canHitWithJpg),
          canHitWithWebp: Boolean(msg.canHitWithWebp),
        });
      }
    };

    const handleError = (err: ErrorEvent) => {
      cleanup();
      reject(new Error(err.message || "Worker execution error."));
    };

    const cleanup = () => {
      worker.removeEventListener("message", handleMessage);
      worker.removeEventListener("error", handleError);
    };

    worker.addEventListener("message", handleMessage);
    worker.addEventListener("error", handleError);

    worker.postMessage(
      {
        requestId: params.requestId,
        rgbaBuffer: params.rgbaBuffer,
        width: params.width,
        height: params.height,
        format: params.format,
        targetBytes: params.targetBytes,
      },
      [params.rgbaBuffer],
    );
  });
}
