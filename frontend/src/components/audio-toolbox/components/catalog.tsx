export function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
export const items = [
  [
    "Audio converter",
    "Convert",
    "Export WAV or MP3 with your choice of bitrate, sample rate and channels.",
    "#8350ef",
    "M3 7h17l-4-4m5 14H4l4 4M4 17l4-4M20 7l-4 4",
  ],
  [
    "Audio enhancer",
    "Enhance",
    "Reduce hiss, soften sharp S sounds and clear up vocal recordings.",
    "#008e69",
    "M9 3Q9 12 1 12Q9 12 9 21Q9 12 17 12Q9 12 9 3M19 2v6m-3-3h6m-3 11v6m-3-3h6",
  ],
  [
    "Equalizer",
    "EQ",
    "Shape ten frequency bands or target a harsh frequency with a precise cut.",
    "#2875e5",
    "M5 3v10m0 4v4M12 3v4m0 4v10M19 3v8m0 4v6M3 13h4v4H3zM10 7h4v4h-4zM17 11h4v4h-4z",
  ],
  [
    "Cutter",
    "Trim",
    "Trim audio to a selection and add smooth fades at either end.",
    "#e6762b",
    "M8 6a3 3 0 1 1-6 0a3 3 0 0 1 6 0M8 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0M7 8l14 13M7 16L21 3",
  ],
  [
    "Compressor & limiter",
    "Dynamics",
    "Balance volume, control peaks and adjust loudness for export.",
    "#db4397",
    "M3 12h3l3-9 5 18 3-9h4M3 4h3m12 16h3",
  ],
  [
    "AI stem splitter",
    "Stems",
    "Split vocals and music into two WAV files, or separate all four stems.",
    "#0098b5",
    "M3 9v6M7 5v14M12 2v20M17 7v10M21 10v4",
  ],
];
items.push([
  "Video to Audio",
  "Video",
  "Extract MP3 or WAV from MP4, MOV and other videos supported by your browser.",
  "#8050e8",
  "M3 4h13v16H3zM16 10l5-3v10l-5-3M6 11v2m3-5v8m3-6v4",
]);
export const videoIndex = 6;
export const cards: [number, string, string, string?, string?][] = [
  [videoIndex, "Video to Audio", "#41c5aa"],
  [1, "Audio Enhancer", "#4ac47e"],
  [2, "Equalizer", "#5997ff"],
  [5, "AI Stem Splitter", "#42c69c"],
  [0, "Audio Converter", "#fb5275"],
  [4, "Compressor & Limiter", "#8574ff"],
  [
    7,
    "Noise Reduction",
    "#5296ff",
    "M3 10v4m4-7v10m4-14v18m4-15v12m4-9v6M3 21L21 3",
    "Open Audio Enhancer with noise reduction enabled.",
  ],
  [
    8,
    "Loudness Normalizer",
    "#39c4d7",
    "M3 4h18M3 20h18M5 10v4m5-7v10m5-8v6m5-5v4",
    "Open Dynamics with normalization and limiting enabled.",
  ],
  [3, "Cutter", "#ffab35"],
  [
    9,
    "Key BPM Finder",
    "#ca92ff",
    "M5 20L10 4h4l5 16H5ZM12 16l7-12M8 16h8",
    "Estimate the musical key and tempo of a song.",
  ],
  [
    10,
    "Pitch",
    "#f472d0",
    "M9 18V5l12-2v13M9 9l12-2M6 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0M21 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0",
    "Shift pitch (-12 to +12 semitones) and tempo independently with real-time loop playback.",
  ],
  [
    11,
    "Joiner",
    "#5fbdff",
    "M3 4h6m6 0h6M3 20h6m6 0h6M2 12h8l-3-3m3 3-3 3m15-3h-8l3-3m-3 3 3 3",
    "Merge multiple audio files in your chosen order.",
  ],
  [
    12,
    "Recorder",
    "#fa809b",
    "M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8",
    "Record a microphone take and open it in the editor.",
  ],
];
export const lanes = [
  [
    "vocals",
    "Vocals",
    "#c68aff",
    "M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8",
  ],
  [
    "drums",
    "Drums",
    "#719bff",
    "M3 10q9-6 18 0v8q-9 6-18 0zM3 10q9 6 18 0M7 13v6m10-6v6M5 2l6 7M21 2l-8 7",
  ],
  ["bass", "Bass", "#ff8858", "M3 12h3l3-8 5 16 3-8h4"],
  [
    "other",
    "Other Instruments",
    "#48de99",
    "M9 17V6l12-3v13M9 17a3 3 0 1 1-6 0a3 3 0 1 1 6 0M21 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0M9 10l12-3",
  ],
];

export const vocalMusicLanes = [
  lanes[0],
  ["music", "Music", ...lanes[3].slice(2)],
];
