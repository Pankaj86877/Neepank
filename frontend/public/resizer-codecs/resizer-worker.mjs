// Browser-only Web Worker for high-quality adaptive image compression
// Codecs: MozJPEG (JPG), libimagequant + OxiPNG (PNG), libwebp SIMD/scalar (WebP)

function assetUrl(file) {
  return new URL(file, import.meta.url).toString();
}

const SIMD_PROBE_BYTES = new Uint8Array([
  0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8,
  0, 65, 0, 253, 15, 253, 98, 11,
]);

let mozjpegPromise = null;
let imagequantPromise = null;
let oxipngPromise = null;
let webpPromise = null;

async function fetchWasmBinary(file) {
  const res = await fetch(assetUrl(file));
  if (!res.ok) {
    throw new Error(`Failed to load codec asset ${file} (${res.status})`);
  }
  return res.arrayBuffer();
}

async function loadMozjpeg() {
  if (!mozjpegPromise) {
    mozjpegPromise = (async () => {
      const [{ default: factory }, wasmBinary] = await Promise.all([
        import("./mozjpeg_enc.js"),
        fetchWasmBinary("mozjpeg_enc.wasm"),
      ]);
      return factory({
        noInitialRun: true,
        wasmBinary,
        locateFile: (f) => assetUrl(f),
      });
    })();
  }
  return mozjpegPromise;
}

async function loadImagequant() {
  if (!imagequantPromise) {
    imagequantPromise = (async () => {
      const [{ default: factory }, wasmBinary] = await Promise.all([
        import("./imagequant.js"),
        fetchWasmBinary("imagequant.wasm"),
      ]);
      return factory({
        noInitialRun: true,
        wasmBinary,
        locateFile: (f) => assetUrl(f),
      });
    })();
  }
  return imagequantPromise;
}

async function loadOxipng() {
  if (!oxipngPromise) {
    oxipngPromise = (async () => {
      const mod = await import("./squoosh_oxipng.js");
      const wasmBinary = await fetchWasmBinary("squoosh_oxipng_bg.wasm");
      await mod.default(wasmBinary);
      return mod;
    })();
  }
  return oxipngPromise;
}

async function loadWebp() {
  if (!webpPromise) {
    webpPromise = (async () => {
      const hasSimd = WebAssembly.validate(SIMD_PROBE_BYTES);
      const jsFile = hasSimd ? "./webp_enc_simd.js" : "./webp_enc.js";
      const wasmFile = hasSimd ? "webp_enc_simd.wasm" : "webp_enc.wasm";
      const [{ default: factory }, wasmBinary] = await Promise.all([
        import(jsFile),
        fetchWasmBinary(wasmFile),
      ]);
      return factory({
        noInitialRun: true,
        wasmBinary,
        locateFile: (f) => assetUrl(f),
      });
    })();
  }
  return webpPromise;
}

function hasAlphaTransparency(rgba) {
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] < 255) return true;
  }
  return false;
}

function analyzeImageStats(rgba, width, height) {
  const totalPixels = width * height;
  const stride = Math.max(1, Math.floor(totalPixels / 4096));
  const seen = new Set();
  for (let p = 0; p < totalPixels; p += stride) {
    const i = p * 4;
    // Group into 6-bit RGB buckets so subtle camera sensor noise still reads meaningfully
    const r = rgba[i] >> 2;
    const g = rgba[i + 1] >> 2;
    const b = rgba[i + 2] >> 2;
    seen.add((r << 12) | (g << 6) | b);
    if (seen.size > 140) break;
  }
  return {
    uniqueBuckets: seen.size,
    isContinuousTone: seen.size > 96,
  };
}

function computePsnr(origRgba, candidateRgba, width = 0, height = 0) {
  if (!candidateRgba || candidateRgba.length !== origRgba.length) return 0;
  // Compare 2x2 neighborhoods when dimensions are provided so Floyd-Steinberg
  // dithering variance isn't misclassified as color banding, while real
  // posterization (multi-pixel flat steps) still drops PSNR immediately.
  if (width >= 2 && height >= 2) {
    let sumSq = 0;
    let blocks = 0;
    const rowStride = width * 4;
    for (let y = 0; y + 1 < height; y += 2) {
      const row0 = y * rowStride;
      const row1 = row0 + rowStride;
      for (let x = 0; x + 1 < width; x += 2) {
        const i00 = row0 + x * 4;
        const i01 = i00 + 4;
        const i10 = row1 + x * 4;
        const i11 = i10 + 4;
        const dr =
          (origRgba[i00] + origRgba[i01] + origRgba[i10] + origRgba[i11] -
            (candidateRgba[i00] +
              candidateRgba[i01] +
              candidateRgba[i10] +
              candidateRgba[i11])) *
          0.25;
        const dg =
          (origRgba[i00 + 1] +
            origRgba[i01 + 1] +
            origRgba[i10 + 1] +
            origRgba[i11 + 1] -
            (candidateRgba[i00 + 1] +
              candidateRgba[i01 + 1] +
              candidateRgba[i10 + 1] +
              candidateRgba[i11 + 1])) *
          0.25;
        const db =
          (origRgba[i00 + 2] +
            origRgba[i01 + 2] +
            origRgba[i10 + 2] +
            origRgba[i11 + 2] -
            (candidateRgba[i00 + 2] +
              candidateRgba[i01 + 2] +
              candidateRgba[i10 + 2] +
              candidateRgba[i11 + 2])) *
          0.25;
        const da =
          (origRgba[i00 + 3] +
            origRgba[i01 + 3] +
            origRgba[i10 + 3] +
            origRgba[i11 + 3] -
            (candidateRgba[i00 + 3] +
              candidateRgba[i01 + 3] +
              candidateRgba[i10 + 3] +
              candidateRgba[i11 + 3])) *
          0.25;
        sumSq += 0.299 * dr * dr + 0.587 * dg * dg + 0.114 * db * db + 0.5 * da * da;
        blocks++;
      }
    }
    const mse = sumSq / Math.max(1, blocks);
    if (mse <= 1e-6) return 99.9;
    return 10 * Math.log10((255 * 255) / mse);
  }

  let sumSq = 0;
  const len = origRgba.length;
  for (let i = 0; i < len; i += 4) {
    const dr = origRgba[i] - candidateRgba[i];
    const dg = origRgba[i + 1] - candidateRgba[i + 1];
    const db = origRgba[i + 2] - candidateRgba[i + 2];
    const da = origRgba[i + 3] - candidateRgba[i + 3];
    sumSq += 0.299 * dr * dr + 0.587 * dg * dg + 0.114 * db * db + 0.5 * da * da;
  }
  const mse = sumSq / (len / 4);
  if (mse <= 1e-6) return 99.9;
  return 10 * Math.log10((255 * 255) / mse);
}

async function decodeBytesToRgba(bytes, mime, width, height) {
  if (
    typeof createImageBitmap !== "function" ||
    typeof OffscreenCanvas === "undefined"
  ) {
    return null;
  }
  try {
    const blob = new Blob([bytes], { type: mime });
    const bitmap = await createImageBitmap(blob);
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close?.();
      return null;
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();
    const imgData = ctx.getImageData(0, 0, width, height);
    return imgData.data;
  } catch {
    return null;
  }
}

function postProgress(requestId, status) {
  self.postMessage({ type: "progress", requestId, status });
}

function buildMozJpegOptions(quality) {
  const highQuality = quality >= 88;
  const smoothing =
    quality < 30 ? Math.min(35, Math.round((30 - quality) * 1.15)) : 0;
  return {
    quality,
    baseline: false,
    arithmetic: false,
    progressive: true,
    optimize_coding: true,
    smoothing,
    color_space: 3, // YCbCr
    quant_table: 3, // MSSSIM-tuned quant table for natural skin tones & smooth gradients
    trellis_multipass: true,
    trellis_opt_zero: true,
    trellis_opt_table: true,
    trellis_loops: 1,
    auto_subsample: !highQuality,
    chroma_subsample: highQuality ? 1 : 2,
    separate_chroma_quality: false,
    chroma_quality: quality,
  };
}

function buildWebpOptions(quality, lossless, hasAlpha) {
  const lowBitrate = !lossless && quality < 25;
  return {
    quality,
    target_size: 0,
    target_PSNR: 0,
    method: 6, // Maximum compression efficiency without blocking artifacts
    sns_strength: lowBitrate ? 90 : 50,
    filter_strength: lowBitrate ? 95 : 60,
    filter_sharpness: 0,
    filter_type: 1,
    partitions: 0,
    segments: 4,
    pass: 1,
    show_compressed: 0,
    preprocessing: lowBitrate ? 2 : 0,
    autofilter: 1,
    partition_limit: 0,
    alpha_compression: 1,
    alpha_filtering: 1,
    alpha_quality: hasAlpha ? Math.max(60, Math.min(100, quality + 8)) : 100,
    lossless: lossless ? 1 : 0,
    exact: 0,
    image_hint: 0,
    emulate_jpeg_size: 0,
    thread_level: 0,
    low_memory: 0,
    near_lossless: 100,
    use_delta_palette: 0,
    use_sharp_yuv: 1, // Preserves sharp facial details, skin borders, and ink edges
  };
}

// Gentle 3x3 weighted noise-smoothing filter for PNG Stage 3+ so camera grain
// doesn't inflate DEFLATE entropy while skin tones and edges stay natural.
function smoothNoiseRgba(rgba, width, height) {
  if (width < 3 || height < 3) return rgba;
  const out = new Uint8ClampedArray(rgba.length);
  out.set(rgba);
  const rowStride = width * 4;
  for (let y = 1; y < height - 1; y++) {
    const row = y * rowStride;
    for (let x = 1; x < width - 1; x++) {
      const i = row + x * 4;
      const up = i - rowStride;
      const dn = i + rowStride;
      for (let c = 0; c < 4; c++) {
        out[i + c] = Math.round(
          (rgba[i + c] * 8 +
            rgba[i - 4 + c] * 2 +
            rgba[i + 4 + c] * 2 +
            rgba[up + c] * 2 +
            rgba[dn + c] * 2 +
            rgba[up - 4 + c] +
            rgba[up + 4 + c] +
            rgba[dn - 4 + c] +
            rgba[dn + 4 + c]) /
            20,
        );
      }
    }
  }
  return out;
}

async function encodeBestJpg(rgba, width, height, targetBytes, requestId, prefix = "Optimizing JPG (MozJPEG)") {
  const moz = await loadMozjpeg();
  const dataView = new Uint8Array(rgba.buffer, rgba.byteOffset, rgba.byteLength);

  const encodeAt = (q) => {
    const out = moz.encode(dataView, width, height, buildMozJpegOptions(q));
    return new Uint8Array(out); // Detach copy from WASM heap
  };

  postProgress(requestId, `${prefix}…`);
  let bestFit = null;
  let smallest = null;

  const updateBounds = (bytes, q) => {
    if (!smallest || bytes.length < smallest.bytes.length) {
      smallest = { bytes, quality: q };
    }
    if (bytes.length <= targetBytes) {
      if (!bestFit || q > bestFit.quality) {
        bestFit = { bytes, quality: q };
      }
    }
  };

  const high = encodeAt(94);
  updateBounds(high, 94);

  if (bestFit) {
    const top = encodeAt(98);
    updateBounds(top, 98);
    return {
      mime: "image/jpeg",
      bytes: bestFit.bytes,
      qualityScore: bestFit.quality,
      targetMet: true,
      methodLabel: `MozJPEG (Q${bestFit.quality})`,
    };
  }

  let lo = 1;
  let hi = 93;
  for (let i = 0; i < 8 && lo <= hi; i++) {
    const mid = Math.round((lo + hi) / 2);
    const candidate = encodeAt(mid);
    postProgress(
      requestId,
      `${prefix} (Q${mid})… ${(candidate.length / 1024).toFixed(1)} KB`,
    );
    updateBounds(candidate, mid);
    if (candidate.length <= targetBytes) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (!bestFit) {
    const minCandidate = encodeAt(1);
    updateBounds(minCandidate, 1);
  }

  if (bestFit) {
    return {
      mime: "image/jpeg",
      bytes: bestFit.bytes,
      qualityScore: bestFit.quality,
      targetMet: true,
      methodLabel: `MozJPEG (Q${bestFit.quality})`,
    };
  }

  return {
    mime: "image/jpeg",
    bytes: smallest.bytes,
    qualityScore: smallest.quality,
    targetMet: false,
    methodLabel: `MozJPEG (min Q${smallest.quality})`,
  };
}

async function encodeBestWebp(rgba, width, height, targetBytes, hasAlpha, requestId, prefix = "Optimizing WebP") {
  const webp = await loadWebp();
  const dataView = new Uint8Array(rgba.buffer, rgba.byteOffset, rgba.byteLength);

  const encodeAt = (q, lossless = false) => {
    const out = webp.encode(
      dataView,
      width,
      height,
      buildWebpOptions(q, lossless, hasAlpha),
    );
    if (!out) throw new Error("WebP encoder returned empty buffer");
    return new Uint8Array(out);
  };

  postProgress(requestId, `${prefix}…`);
  let bestFit = null;
  let smallest = null;

  const updateBounds = (bytes, q, lossless = false) => {
    if (!smallest || bytes.length < smallest.bytes.length) {
      smallest = { bytes, quality: q, lossless };
    }
    if (bytes.length <= targetBytes) {
      if (!bestFit || lossless || (!bestFit.lossless && q > bestFit.quality)) {
        bestFit = { bytes, quality: q, lossless };
      }
    }
  };

  // Try near-top lossy first; if it fits easily, check true lossless WebP too
  const high = encodeAt(96, false);
  updateBounds(high, 96, false);

  if (bestFit) {
    if (high.length <= targetBytes * 0.85) {
      const losslessBytes = encodeAt(100, true);
      updateBounds(losslessBytes, 100, true);
    }
    return {
      mime: "image/webp",
      bytes: bestFit.bytes,
      qualityScore: bestFit.lossless ? 100 : bestFit.quality,
      targetMet: true,
      methodLabel: bestFit.lossless
        ? "WebP (Lossless)"
        : `WebP (Q${bestFit.quality})`,
    };
  }

  let lo = 1;
  let hi = 95;
  for (let i = 0; i < 8 && lo <= hi; i++) {
    const mid = Math.round((lo + hi) / 2);
    const candidate = encodeAt(mid, false);
    postProgress(
      requestId,
      `${prefix} (Q${mid})… ${(candidate.length / 1024).toFixed(1)} KB`,
    );
    updateBounds(candidate, mid, false);
    if (candidate.length <= targetBytes) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (!bestFit) {
    const minCandidate = encodeAt(1, false);
    updateBounds(minCandidate, 1, false);
  }

  if (bestFit) {
    return {
      mime: "image/webp",
      bytes: bestFit.bytes,
      qualityScore: bestFit.quality,
      targetMet: true,
      methodLabel: `WebP (Q${bestFit.quality})`,
    };
  }

  return {
    mime: "image/webp",
    bytes: smallest.bytes,
    qualityScore: smallest.quality,
    targetMet: false,
    methodLabel: `WebP (min Q${smallest.quality})`,
  };
}

async function encodeBestPng(
  rgba,
  width,
  height,
  targetBytes,
  hasAlpha,
  stats,
  requestId,
  prefix = "Optimizing PNG",
) {
  const oxipng = await loadOxipng();

  postProgress(requestId, `${prefix} (Lossless OxiPNG)…`);
  const losslessOut = oxipng.optimise_raw(
    rgba,
    width,
    height,
    3,
    false,
    hasAlpha,
  );
  const losslessBytes = new Uint8Array(losslessOut);

  if (losslessBytes.length <= targetBytes) {
    return {
      mime: "image/png",
      bytes: losslessBytes,
      psnr: 99.9,
      qualityScore: 100,
      targetMet: true,
      severeDegradation: false,
      methodLabel: "Lossless OxiPNG",
    };
  }

  const iq = await loadImagequant();
  const rawView = new Uint8Array(rgba.buffer, rgba.byteOffset, rgba.byteLength);

  // Stage 2: High-fidelity perceptual quantization via libimagequant (gentle dither)
  const stage2Colors = stats.isContinuousTone
    ? [256, 192, 144, 112]
    : [256, 192, 128, 96];

  let smallestSafe = {
    bytes: losslessBytes,
    psnr: 99.9,
    label: "Lossless OxiPNG",
  };

  for (const colors of stage2Colors) {
    postProgress(
      requestId,
      `${prefix} (libimagequant ${colors} colors + OxiPNG)…`,
    );
    const quantizedRaw = iq.quantize(rawView, width, height, colors, 0.9);
    if (!quantizedRaw) continue;

    const psnr = computePsnr(rgba, quantizedRaw, width, height);
    const pngBytes = new Uint8Array(
      oxipng.optimise_raw(quantizedRaw, width, height, 3, false, hasAlpha),
    );

    if (pngBytes.length < smallestSafe.bytes.length && (colors === 256 || psnr >= 29.0)) {
      smallestSafe = {
        bytes: pngBytes,
        psnr,
        label: `libimagequant (${colors} colors) + OxiPNG`,
      };
    }

    if (colors < 256 && psnr < 29.0) {
      break;
    }

    if (pngBytes.length <= targetBytes) {
      return {
        mime: "image/png",
        bytes: pngBytes,
        psnr,
        qualityScore: Math.round((colors / 256) * 95),
        targetMet: true,
        severeDegradation: false,
        methodLabel: `libimagequant (${colors} colors) + OxiPNG`,
      };
    }
  }

  // Stage 3: Light edge-preserving noise smoothing + tuned dithering (0.45 -> 0.25)
  // DRAMATICALLY cuts PNG DEFLATE size while preserving natural skin tones & gradients.
  const smoothed = smoothNoiseRgba(rgba, width, height);
  const smoothedView = new Uint8Array(
    smoothed.buffer,
    smoothed.byteOffset,
    smoothed.byteLength,
  );
  const stage3Passes = stats.isContinuousTone
    ? [
        { colors: 128, dither: 0.45, minPsnr: 27.0 },
        { colors: 96, dither: 0.4, minPsnr: 26.8 },
        { colors: 64, dither: 0.35, minPsnr: 26.3 },
        { colors: 48, dither: 0.3, minPsnr: 25.8 },
        { colors: 32, dither: 0.25, minPsnr: 25.2 },
      ]
    : [
        { colors: 96, dither: 0.45, minPsnr: 28.0 },
        { colors: 64, dither: 0.35, minPsnr: 27.5 },
        { colors: 32, dither: 0.25, minPsnr: 26.5 },
        { colors: 16, dither: 0.2, minPsnr: 25.5 },
      ];

  for (const pass of stage3Passes) {
    postProgress(
      requestId,
      `${prefix} (adaptive ${pass.colors} colors + OxiPNG)…`,
    );
    const quantizedRaw = iq.quantize(
      smoothedView,
      width,
      height,
      pass.colors,
      pass.dither,
    );
    if (!quantizedRaw) continue;

    const psnr = computePsnr(rgba, quantizedRaw, width, height);
    const pngBytes = new Uint8Array(
      oxipng.optimise_raw(quantizedRaw, width, height, 4, false, hasAlpha),
    );

    if (psnr < pass.minPsnr) {
      break;
    }

    if (pngBytes.length < smallestSafe.bytes.length) {
      smallestSafe = {
        bytes: pngBytes,
        psnr,
        label: `libimagequant (${pass.colors} colors) + OxiPNG`,
      };
    }

    if (pngBytes.length <= targetBytes) {
      return {
        mime: "image/png",
        bytes: pngBytes,
        psnr,
        qualityScore: Math.round((pass.colors / 256) * 85),
        targetMet: true,
        severeDegradation: false,
        methodLabel: `libimagequant (${pass.colors} colors) + OxiPNG`,
      };
    }
  }

  // Target could not be met cleanly in PNG without severe posterization.
  // Return the closest non-degraded PNG so user still has a clean visual + download option,
  // and flag for JPG / WebP recommendation without changing selected format.
  return {
    mime: "image/png",
    bytes: smallestSafe.bytes,
    psnr: smallestSafe.psnr,
    qualityScore: 0,
    targetMet: false,
    severeDegradation: true,
    smallestSafeBytes: smallestSafe.bytes.length,
    methodLabel: smallestSafe.label,
  };
}

async function encodeAutoBestQuality(
  rgba,
  width,
  height,
  targetBytes,
  hasAlpha,
  stats,
  requestId,
) {
  postProgress(requestId, "Auto (Best Quality): testing optimal codecs…");

  const candidates = [];

  // 1. Always check lossless OxiPNG first (perfect quality if it fits)
  const oxipng = await loadOxipng();
  const losslessOut = oxipng.optimise_raw(
    rgba,
    width,
    height,
    3,
    false,
    hasAlpha,
  );
  const losslessBytes = new Uint8Array(losslessOut);
  if (losslessBytes.length <= targetBytes) {
    return {
      mime: "image/png",
      bytes: losslessBytes,
      psnr: 99.9,
      targetMet: true,
      methodLabel: "Auto → Lossless OxiPNG",
    };
  }

  // 2. Evaluate WebP (supports both transparent and opaque photos cleanly)
  const webpRes = await encodeBestWebp(
    rgba,
    width,
    height,
    targetBytes,
    hasAlpha,
    requestId,
    "Auto: benchmarking WebP",
  );
  if (webpRes.targetMet) {
    const decodedWebp = await decodeBytesToRgba(
      webpRes.bytes,
      "image/webp",
      width,
      height,
    );
    candidates.push({
      ...webpRes,
      psnr: decodedWebp ? computePsnr(rgba, decodedWebp, width, height) : webpRes.qualityScore,
    });
  }

  // 3. Evaluate MozJPEG when image has no alpha channel transparency
  if (!hasAlpha) {
    const jpgRes = await encodeBestJpg(
      rgba,
      width,
      height,
      targetBytes,
      requestId,
      "Auto: benchmarking MozJPEG",
    );
    if (jpgRes.targetMet) {
      const decodedJpg = await decodeBytesToRgba(
        jpgRes.bytes,
        "image/jpeg",
        width,
        height,
      );
      candidates.push({
        ...jpgRes,
        psnr: decodedJpg ? computePsnr(rgba, decodedJpg, width, height) : jpgRes.qualityScore - 4,
      });
    }
  }

  // 4. For low-color graphics or generous PNG budgets, compare 256-color libimagequant + OxiPNG
  if (!stats.isContinuousTone || hasAlpha) {
    const iq = await loadImagequant();
    const dataView = new Uint8Array(rgba.buffer, rgba.byteOffset, rgba.byteLength);
    const q256 = iq.quantize(dataView, width, height, 256, 1.0);
    if (q256) {
      const png256 = new Uint8Array(
        oxipng.optimise_raw(q256, width, height, 3, false, hasAlpha),
      );
      if (png256.length <= targetBytes) {
        candidates.push({
          mime: "image/png",
          bytes: png256,
          qualityScore: 95,
          targetMet: true,
          psnr: computePsnr(rgba, q256, width, height),
          methodLabel: "libimagequant (256 colors) + OxiPNG",
        });
      }
    }
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => b.psnr - a.psnr || a.bytes.length - b.bytes.length);
    const winner = candidates[0];
    return {
      ...winner,
      methodLabel: `Auto → ${winner.methodLabel}`,
    };
  }

  // Target was unreachable in any format at the requested dimensions; return smallest candidate
  return {
    ...webpRes,
    targetMet: false,
    methodLabel: `Auto → ${webpRes.methodLabel}`,
  };
}

self.onmessage = async (event) => {
  const { requestId, rgbaBuffer, width, height, format, targetBytes } =
    event.data || {};

  try {
    const rgba = new Uint8ClampedArray(rgbaBuffer);
    const hasAlpha = hasAlphaTransparency(rgba);
    const stats = analyzeImageStats(rgba, width, height);

    let result;
    if (format === "auto") {
      result = await encodeAutoBestQuality(
        rgba,
        width,
        height,
        targetBytes,
        hasAlpha,
        stats,
        requestId,
      );
    } else if (format === "image/png") {
      result = await encodeBestPng(
        rgba,
        width,
        height,
        targetBytes,
        hasAlpha,
        stats,
        requestId,
      );

      // Estimate alternative formats ONLY for accurate recommendation messaging
      if (!result.targetMet) {
        let canJpg = false;
        let canWebp = false;
        try {
          if (!hasAlpha) {
            const jpgProbe = await encodeBestJpg(
              rgba,
              width,
              height,
              targetBytes,
              requestId,
              "Checking JPG alternative",
            );
            canJpg = jpgProbe.targetMet;
          }
          const webpProbe = await encodeBestWebp(
            rgba,
            width,
            height,
            targetBytes,
            hasAlpha,
            requestId,
            "Checking WebP alternative",
          );
          canWebp = webpProbe.targetMet;
        } catch {
          // Non-fatal recommendation probe
        }
        result.canHitWithJpg = canJpg;
        result.canHitWithWebp = canWebp;
      }
    } else if (format === "image/webp") {
      result = await encodeBestWebp(
        rgba,
        width,
        height,
        targetBytes,
        hasAlpha,
        requestId,
      );
    } else {
      result = await encodeBestJpg(rgba, width, height, targetBytes, requestId);
    }

    const outBuffer = result.bytes.buffer.slice(
      result.bytes.byteOffset,
      result.bytes.byteOffset + result.bytes.byteLength,
    );

    self.postMessage(
      {
        type: "done",
        requestId,
        resultBuffer: outBuffer,
        byteLength: result.bytes.byteLength,
        mime: result.mime,
        width,
        height,
        targetMet: result.targetMet,
        methodLabel: result.methodLabel,
        severeDegradation: Boolean(result.severeDegradation),
        smallestSafeBytes: result.smallestSafeBytes ?? result.bytes.byteLength,
        canHitWithJpg: Boolean(result.canHitWithJpg),
        canHitWithWebp: Boolean(result.canHitWithWebp),
      },
      [outBuffer],
    );
  } catch (err) {
    self.postMessage({
      type: "error",
      requestId,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};
