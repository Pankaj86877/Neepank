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
    title: "Free Audio Converter Online – WAV & MP3 | Neepank",
    description:
      "Convert compatible audio to MP3 or WAV and adjust bitrate, sample rate and channels with Neepank's local browser-based converter.",
  },
  {
    id: 6,
    slug: "video-to-audio",
    path: "/audio-toolbox/video-to-audio",
    name: "Video to Audio",
    title: "Free Video to Audio Converter & MP4 to MP3 | Neepank",
    description:
      "Extract audio from MP4, MOV and other supported video files. Convert video to MP3 or WAV privately in your browser with Neepank.",
  },
  {
    id: 3,
    slug: "cutter",
    path: "/audio-toolbox/cutter",
    name: "Cutter",
    title: "Free MP3 Cutter & Audio Trimmer Online | Neepank",
    description:
      "Trim MP3 and other supported audio files, select the exact section and add smooth fades. Cut audio locally in your browser.",
  },
  {
    id: 1,
    slug: "audio-enhancer",
    path: "/audio-toolbox/audio-enhancer",
    name: "Audio Enhancer",
    title: "Free Audio Enhancer & Voice Clarity Tool | Neepank",
    description:
      "Improve the clarity of vocal recordings and soften harshness or sibilance with Neepank's browser-based audio enhancer.",
  },
  {
    id: 7,
    slug: "noise-reduction",
    path: "/audio-toolbox/noise-reduction",
    name: "Noise Reduction",
    title: "Free Audio Noise Reduction & Background Noise Remover | Neepank",
    description:
      "Reduce unwanted hum, hiss and background noise in compatible audio recordings locally. Preview the result before exporting.",
  },
  {
    id: 2,
    slug: "equalizer",
    path: "/audio-toolbox/equalizer",
    name: "Equalizer",
    title: "Free 10-Band Audio Equalizer Online | Neepank",
    description:
      "Adjust ten audio frequency bands, shape bass, mids and treble, and preview your EQ settings locally in your browser.",
  },
  {
    id: 4,
    slug: "compressor-limiter",
    path: "/audio-toolbox/compressor-limiter",
    name: "Compressor & Limiter",
    title: "Free Audio Compressor & Peak Limiter Online | Neepank",
    description:
      "Control audio dynamics and peaks using a compressor and limiter, with live loudness monitoring in your browser. Not a file-size compressor.",
  },
  {
    id: 8,
    slug: "loudness-normalizer",
    path: "/audio-toolbox/loudness-normalizer",
    name: "Loudness Normalizer",
    title: "Free Audio Normalizer & Loudness Leveler | Neepank",
    description:
      "Normalize audio loudness and control peaks with Neepank's browser-based audio normalizer. Preview your track before exporting locally.",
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
    title: "Free Song Key & BPM Finder Online | Neepank",
    description:
      "Detect the tempo and estimated musical key of a compatible audio track with Neepank's browser-based BPM and key finder.",
  },
  {
    id: 10,
    slug: "pitch",
    path: "/audio-toolbox/pitch",
    name: "Pitch",
    title: "Free Audio Pitch Changer & Tempo Shifter | Neepank",
    description:
      "Change musical pitch and tempo independently, preview adjustments and export MP3 or WAV directly in your browser.",
  },
  {
    id: 11,
    slug: "joiner",
    path: "/audio-toolbox/joiner",
    name: "Joiner",
    title: "Free Audio Joiner & MP3 Merger Online | Neepank",
    description:
      "Merge audio clips in your chosen order, preview the combined track and export locally with Neepank's free online audio joiner.",
  },
  {
    id: 12,
    slug: "recorder",
    path: "/audio-toolbox/recorder",
    name: "Recorder",
    title: "Free Online Voice & Audio Recorder | Neepank",
    description:
      "Record voice directly from your microphone in your browser. Listen, edit and save your recording locally with Neepank.",
  },
];

export const AUDIO_TOOL_BY_ID = new Map<number, AudioToolRouteMeta>(
  AUDIO_TOOL_ROUTES.map((entry) => [entry.id, entry]),
);

export const AUDIO_TOOL_BY_SLUG = new Map<string, AudioToolRouteMeta>(
  AUDIO_TOOL_ROUTES.map((entry) => [entry.slug, entry]),
);
