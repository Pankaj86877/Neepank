export const initial = (end: number) => ({
  ...{
    noise: 0,
    hp: 0,
    lp: 0,
    hum: 0,
    deess: false,
    declick: false,
    compress: false,
    makeup: 0,
    dither: 1,
    shaping: 0,
    range: 70,
    wet: 100,
    soft: false,
    autoRelease: false,
    limitThreshold: 0,
    limitRelease: 80,
    arc: false,
    leveler: false,
    normalize: false,
    limiter: false,
    threshold: -18,
    ratio: 3,
    attack: 10,
    release: 120,
    target: -16,
    ceiling: -1,
    midGain: 0,
    midFreq: 3500,
    q: 1.4,
    dsAmount: 6,
    eq: Array<number>(10).fill(0),
    fadeIn: 0,
    fadeOut: 0,
    pitch: 0,
    tempo: 1,
    formant: 100,
  },
  start: 0,
  end,
});
export type Settings = ReturnType<typeof initial>;
export type Media = {
  name: string;
  audio: AudioBuffer;
  video: boolean;
  tab: number;
};
export type Output = {
  rate: number;
  format: "WAV" | "MP3";
  bits: number;
  mono: boolean;
};
export type Job = "apply" | "split" | "save" | "pitch";
export type RequestData = Output & {
  ch: Float32Array[];
  s: Settings;
  job: Job;
  modelUrl?: string;
};
export type Track = { name: string; audio: AudioBuffer; blob: Blob };
export type Meters = {
  gr: number;
  lr: number;
  inputPeaks: number[];
  outputPeaks: number[];
  clipped: boolean;
};
export type Result =
  | { p: number; message: string }
  | { error: string }
  | { file: Blob }
  | { done: true }
  | { name: string; left: Float32Array; right: Float32Array; blob: Blob }
  | { ch: Float32Array[]; stats: Meters & { peak: number; lufs: number } };
export const time = (t: number) =>
  Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
export const centers = [
  31.25, 62.5, 125, 250, 500, 1000, 2000, 4000, 8000, 16000,
];
