import { combineMusic } from "./stems";
import { processPitchBuffer } from "./pitch";
import {
  defaults,
  processPCM,
  filter,
  coeff,
  wav,
  resample,
  clamp,
} from "./dsp";
import type { RequestData, Result } from "./types";

const DEFAULT_MODEL_URL =
  "https://shtaaglqfs6smsgd.public.blob.vercel-storage.com/model.onnx";
const MODEL_DB_NAME = "neepank-audio-models";
const MODEL_DB_VERSION = 1;
const MODEL_STORE_NAME = "onnx";
const MIN_MODEL_BYTES = 100 * 1024 * 1024;

declare function importScripts(path: string): void;
declare const lamejs: {
  Mp3Encoder: new (
    ch: number,
    rate: number,
    bits: number,
  ) => { encodeBuffer(...b: Int16Array[]): Int8Array; flush(): Int8Array };
};
declare const Demucs: {
  DemucsProcessor: new (opts: {
    ort: unknown;
    sessionOptions: { executionProviders: string[] };
    onProgress: (e: {
      progress: number;
      currentSegment: number;
      totalSegments: number;
    }) => void;
  }) => {
    loadModel(bytes: ArrayBuffer): Promise<void>;
    separate(
      l: Float32Array,
      r: Float32Array,
    ): Promise<Record<string, { left: Float32Array; right: Float32Array }>>;
  };
};

const send = (data: Result, transfer: Transferable[] = []) =>
  (
    self as unknown as { postMessage: (d: Result, t: Transferable[]) => void }
  ).postMessage(data, transfer);
const report = (p: number, message: string) => send({ p, message });

function openModelDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(MODEL_DB_NAME, MODEL_DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(MODEL_STORE_NAME)) {
          db.createObjectStore(MODEL_STORE_NAME, { keyPath: "url" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readCachedModel(url: string): Promise<ArrayBuffer | null> {
  const db = await openModelDb();
  if (!db) return null;
  try {
    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(MODEL_STORE_NAME, "readonly");
        const req = tx.objectStore(MODEL_STORE_NAME).get(url);
        req.onsuccess = () => {
          const rec = req.result as { bytes?: unknown } | undefined;
          if (
            rec?.bytes instanceof ArrayBuffer &&
            rec.bytes.byteLength >= MIN_MODEL_BYTES
          ) {
            resolve(rec.bytes);
          } else {
            resolve(null);
          }
        };
        req.onerror = () => resolve(null);
        tx.onabort = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  } finally {
    db.close();
  }
}

async function writeCachedModel(url: string, bytes: ArrayBuffer): Promise<void> {
  if (bytes.byteLength < MIN_MODEL_BYTES) return;
  const db = await openModelDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(MODEL_STORE_NAME, "readwrite");
        tx.objectStore(MODEL_STORE_NAME).put({
          url,
          bytes,
          size: bytes.byteLength,
          cachedAt: Date.now(),
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      } catch {
        resolve();
      }
    });
  } finally {
    db.close();
  }
}

function formatMb(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(1);
}

async function downloadModelWithProgress(url: string): Promise<ArrayBuffer> {
  let response: Response;
  try {
    response = await fetch(url, { mode: "cors", credentials: "omit" });
  } catch {
    throw Error(
      "Could not reach the AI model host. Check your internet connection and retry.",
    );
  }
  if (!response.ok) {
    throw Error(
      `Model download failed (HTTP ${response.status}). Please retry.`,
    );
  }
  const totalHeader = Number(response.headers.get("content-length") || 0);
  if (!response.body) {
    const buf = await response.arrayBuffer();
    if (buf.byteLength < MIN_MODEL_BYTES) {
      throw Error("Downloaded model was incomplete. Please retry.");
    }
    return buf;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  let lastReport = 0;
  while (true) {
    let readResult: ReadableStreamReadResult<Uint8Array>;
    try {
      readResult = await reader.read();
    } catch {
      throw Error(
        "Model download was interrupted before finishing. Please retry.",
      );
    }
    if (readResult.done) break;
    const chunk = readResult.value;
    if (chunk && chunk.byteLength > 0) {
      chunks.push(chunk);
      received += chunk.byteLength;
      const now = Date.now();
      if (now - lastReport >= 140 || (totalHeader > 0 && received >= totalHeader)) {
        lastReport = now;
        if (totalHeader > 0) {
          const ratio = Math.min(1, received / totalHeader);
          const pct = Math.round(ratio * 100);
          report(
            5 + 16 * ratio,
            `Downloading AI separation model… ${pct}% (${formatMb(received)} / ${formatMb(totalHeader)} MB)`,
          );
        } else {
          report(
            12,
            `Downloading AI separation model… ${formatMb(received)} MB received`,
          );
        }
      }
    }
  }
  if (received < MIN_MODEL_BYTES || (totalHeader > 0 && received < totalHeader)) {
    throw Error("Downloaded model file was incomplete. Please retry.");
  }
  const merged = new Uint8Array(received);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return merged.buffer;
}

async function getSeparationModel(modelUrl?: string): Promise<ArrayBuffer> {
  const resolvedUrl = (modelUrl || "").trim() || DEFAULT_MODEL_URL;
  report(3, "Checking browser cache for AI model…");
  const cached = await readCachedModel(resolvedUrl);
  if (cached) {
    report(
      18,
      `Loaded cached AI separation model (${formatMb(cached.byteLength)} MB) from your browser.`,
    );
    return cached;
  }
  report(5, "Downloading AI separation model (~172 MB)…");
  const bytes = await downloadModelWithProgress(resolvedUrl);
  report(21, "Caching AI model locally for future runs…");
  await writeCachedModel(resolvedUrl, bytes);
  return bytes;
}

async function split(ch: Float32Array[], modelUrl?: string) {
  importScripts("/audio-assets/demucs.js");
  const root = new URL("/audio-assets/", self.location.href).href;
  report(1, "Loading the local AI engine…");
  const ort = await import(root + "ort.wasm.bundle.min.mjs");
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = root;
  const proc = new Demucs.DemucsProcessor({
    ort,
    sessionOptions: { executionProviders: ["wasm"] },
    onProgress: (e) =>
      report(
        25 + 74 * e.progress,
        "Separating segment " + e.currentSegment + " of " + e.totalSegments,
      ),
  });
  const bytes = await getSeparationModel(modelUrl);
  report(23, "Preparing AI model in your browser…");
  await proc.loadModel(bytes);
  report(25, "Separating vocals and instruments on your device…");
  const tracks = await proc.separate(ch[0], ch[1] || ch[0]);
  report(99, "Preparing WAV tracks…");
  if (!tracks.vocals) throw Error("Missing vocal stem.");
  const music = combineMusic(tracks);
  for (const [name, { left, right }] of Object.entries({ ...tracks, music })) {
    if (!left.every(Number.isFinite) || !right.every(Number.isFinite))
      throw Error("Invalid stem output");
    send(
      {
        name,
        left,
        right,
        blob: new Blob([wav([left, right], 44100, 24)], { type: "audio/wav" }),
      },
      [left.buffer, right.buffer],
    );
  }
  send({ done: true });
}

function encodeAndSend(
  ch: Float32Array[],
  sr: number,
  rate: number,
  bits: number,
  mono: boolean,
  format: "WAV" | "MP3",
  s: RequestData["s"],
  baseProgress: number,
) {
  report(baseProgress, "Encoding " + format + "…");
  if (mono && ch.length === 2) ch = [ch[0].map((v, i) => (v + ch[1][i]) / 2)];
  if (rate !== sr) ch = ch.map((x) => resample(x, sr, rate));
  if (format === "WAV") {
    return send({
      file: new Blob([wav(ch, rate, bits, s.dither, s.shaping)], {
        type: "audio/wav",
      }),
    });
  }
  importScripts("/audio-assets/lame.min.js");
  const enc = new lamejs.Mp3Encoder(ch.length, rate, bits);
  const parts: Int8Array[] = [];
  for (let i = 0; i < ch[0].length; i += 1152) {
    const block = ch.map((x) =>
      Int16Array.from(x.subarray(i, i + 1152), (v) =>
        clamp(Math.round(v * 32767), -32768, 32767),
      ),
    );
    const bytes = enc.encodeBuffer(...block);
    if (bytes.length) parts.push(bytes);
    if (i % (1152 * 50) === 0) {
      report(
        baseProgress + ((98 - baseProgress) * i) / ch[0].length,
        "Encoding MP3…",
      );
    }
  }
  parts.push(enc.flush());
  send({ file: new Blob(parts as BlobPart[], { type: "audio/mpeg" }) });
}

self.onmessage = async ({
  data: { ch, s, job, rate, bits, mono, format, modelUrl },
}: MessageEvent<RequestData>) => {
  try {
    const sr = 44100;
    if (job === "split") return await split(ch, modelUrl);
    if (job === "pitch") {
      report(5, "Shifting pitch & preserving formants locally…");
      const shifted = processPitchBuffer(
        ch,
        sr,
        s.pitch ?? 0,
        s.tempo ?? 1,
        s.formant ?? 100,
        (pct) => report(5 + pct * 0.48, "Rendering polyphonic phase vocoder…"),
      );
      return encodeAndSend(shifted, sr, rate, bits, mono, format, s, 55);
    }
    if (job === "apply") {
      const opts = { ...defaults, ...s };
      if (s.lp) for (const x of ch) filter(x, coeff("lp", s.lp, sr));
      if (s.midGain)
        for (const x of ch)
          filter(x, coeff("peak", s.midFreq, sr, s.midGain, s.q));
      const result = await processPCM(ch, sr, opts, (p) =>
        report(p * 0.98, "Applying settings…"),
      );
      send(
        result,
        result.ch.map((x) => x.buffer),
      );
      return;
    }
    encodeAndSend(ch, sr, rate, bits, mono, format, s, 10);
  } catch (e) {
    send({ error: e instanceof Error ? e.message : String(e) });
  }
};
