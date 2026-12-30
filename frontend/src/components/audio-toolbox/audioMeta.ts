export interface AudioToolRouteMeta {
  id: number;
  slug: string;
  path: string;
  name: string;
  title: string;
  description: string;
}

export const AUDIO_TOOL_ROUTES: AudioToolRouteMeta[] = [
  {
    id: 0,
    slug: "audio-converter",
    path: "/audio-toolbox/audio-converter",
    name: "Audio Converter",
    title: "Audio Converter – Audio Toolbox | Neepank",
    description:
      "Convert audio files to WAV or MP3 with custom bitrate, sample rate, and channel controls right in your browser.",
  },
  {
    id: 6,
    slug: "video-to-audio",
    path: "/audio-toolbox/video-to-audio",
    name: "Video to Audio",
    title: "Video to Audio – Audio Toolbox | Neepank",
    description:
      "Extract MP3 or WAV audio from MP4, MOV, WebM, and MKV videos directly on your device with no server upload.",
  },
  {
    id: 3,
    slug: "cutter",
    path: "/audio-toolbox/cutter",
    name: "Cutter",
    title: "Audio Cutter & Trimmer – Audio Toolbox | Neepank",
    description:
      "Trim audio to an exact selection and apply smooth fade-in and fade-out curves locally in your browser.",
  },
  {
    id: 1,
    slug: "audio-enhancer",
    path: "/audio-toolbox/audio-enhancer",
    name: "Audio Enhancer",
    title: "Audio Enhancer – Audio Toolbox | Neepank",
    description:
      "Reduce background hiss, soften harsh sibilance, and clarify vocal recordings directly in your browser.",
  },
  {
    id: 7,
    slug: "noise-reduction",
    path: "/audio-toolbox/noise-reduction",
    name: "Noise Reduction",
    title: "Noise Reduction – Audio Toolbox | Neepank",
    description:
      "Clean up background hum and noise from voice or music recordings locally on your device.",
  },
  {
    id: 2,
    slug: "equalizer",
    path: "/audio-toolbox/equalizer",
    name: "Equalizer",
    title: "10-Band Audio Equalizer – Audio Toolbox | Neepank",
    description:
      "Shape ten frequency bands or isolate harsh frequencies with live EQ preview directly in your browser.",
  },
  {
    id: 4,
    slug: "compressor-limiter",
    path: "/audio-toolbox/compressor-limiter",
    name: "Compressor & Limiter",
    title: "Compressor & Limiter – Audio Toolbox | Neepank",
    description:
      "Balance audio dynamics, tame peaks, and monitor live LUFS loudness locally in your browser.",
  },
  {
    id: 8,
    slug: "loudness-normalizer",
    path: "/audio-toolbox/loudness-normalizer",
    name: "Loudness Normalizer",
    title: "Loudness Normalizer – Audio Toolbox | Neepank",
    description:
      "Normalize audio track loudness and apply true-peak limiting directly on your device.",
  },
  {
    id: 5,
    slug: "ai-stem-splitter",
    path: "/audio-toolbox/ai-stem-splitter",
    name: "AI Stem Splitter",
    title: "Free AI Stem Splitter & Vocal Remover Online | Neepank",
    description:
      "Split songs into vocals, drums, bass and instrumental stems with Neepank's free AI Stem Splitter. Process audio locally in your browser without uploading files.",
  },
  {
    id: 9,
    slug: "key-bpm-finder",
    path: "/audio-toolbox/key-bpm-finder",
    name: "Key BPM Finder",
    title: "Key & BPM Finder – Audio Toolbox | Neepank",
    description:
      "Detect the musical key and tempo (BPM) of any audio track locally in your browser.",
  },
  {
    id: 10,
    slug: "pitch",
    path: "/audio-toolbox/pitch",
    name: "Pitch",
    title: "Pitch & Tempo Shifter – Audio Toolbox | Neepank",
    description:
      "Shift musical key (-12 to +12 semitones) and tempo independently with automatic key & BPM detection, real-time loop preview, A/B comparison, and MP3/WAV export.",
  },
  {
    id: 11,
    slug: "joiner",
    path: "/audio-toolbox/joiner",
    name: "Joiner",
    title: "Audio Joiner – Audio Toolbox | Neepank",
    description:
      "Merge multiple audio clips in custom order right inside your browser with zero uploads.",
  },
  {
    id: 12,
    slug: "recorder",
    path: "/audio-toolbox/recorder",
    name: "Recorder",
    title: "Voice & Audio Recorder – Audio Toolbox | Neepank",
    description:
      "Record from your microphone directly in the browser and open your take straight into the editor.",
  },
];

export const AUDIO_TOOL_BY_ID = new Map<number, AudioToolRouteMeta>(
  AUDIO_TOOL_ROUTES.map((entry) => [entry.id, entry]),
);

export const AUDIO_TOOL_BY_SLUG = new Map<string, AudioToolRouteMeta>(
  AUDIO_TOOL_ROUTES.map((entry) => [entry.slug, entry]),
);
