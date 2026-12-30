export interface AudioToolSeoEntry {
  slug: string;
  h1: string;
  breadcrumbName: string;
  aboutHeading: string;
  aboutBody: string;
  faqs: { q: string; a: string }[];
  related: { href: string; label: string }[];
  featureList: string[];
}

export const AUDIO_TOOL_SEO_DATA: Record<string, AudioToolSeoEntry> = {
  "video-to-audio": {
    slug: "video-to-audio",
    h1: "Free Video to Audio Converter",
    breadcrumbName: "Video to Audio",
    aboutHeading: "About Video to Audio",
    aboutBody:
      "Need the soundtrack from a video? Choose a compatible video file, preview its audio and export it as MP3 or WAV. Use this video to audio converter for your own clips, recorded interviews, lectures or voice notes. No cloud upload is required.",
    faqs: [
      {
        q: "How do I convert a video to MP3?",
        a: "Choose a supported video, select MP3 export and download the audio.",
      },
      {
        q: "Can I extract WAV audio?",
        a: "Yes, select WAV as the output format.",
      },
      {
        q: "Which videos can I use?",
        a: "Use a browser-supported video format, such as MP4, MOV or WebM. Codec support varies by device.",
      },
      {
        q: "Are videos uploaded?",
        a: "No. Processing takes place locally on your device.",
      },
    ],
    related: [
      { href: "/audio-toolbox/audio-converter", label: "Audio Converter" },
      { href: "/audio-toolbox/cutter", label: "Audio Cutter & Trimmer" },
      { href: "/audio-toolbox/noise-reduction", label: "Noise Reduction" },
      { href: "/audio-toolbox/ai-stem-splitter", label: "AI Stem Splitter" },
    ],
    featureList: [
      "Extract audio tracks from browser-supported video files",
      "Export extracted audio as MP3 or WAV",
      "Preview extracted audio before downloading",
      "Browser-only local processing with zero uploads",
    ],
  },
  cutter: {
    slug: "cutter",
    h1: "MP3 Cutter & Audio Trimmer Online",
    breadcrumbName: "Audio Cutter",
    aboutHeading: "About Audio Cutter",
    aboutBody:
      "Cut the section you need from an audio recording or song. Select the start and end of the clip, preview your selection and apply fade-in or fade-out when needed. Use the audio trimmer to prepare short samples, remove unwanted sections or trim recordings before editing. Your files remain on your device.",
    faqs: [
      {
        q: "How do I cut an MP3 file?",
        a: "Choose your audio, select a section, preview it and export the result.",
      },
      {
        q: "Can I trim audio at an exact point?",
        a: "Use the selection controls to choose the desired start and end.",
      },
      {
        q: "Can I add fades?",
        a: "Yes, fade-in and fade-out are available in the cutter.",
      },
      {
        q: "Do I need to upload my audio?",
        a: "No, trimming is performed in your browser.",
      },
    ],
    related: [
      { href: "/audio-toolbox/joiner", label: "Audio Joiner" },
      { href: "/audio-toolbox/audio-converter", label: "Audio Converter" },
      { href: "/audio-toolbox/ai-stem-splitter", label: "AI Stem Splitter" },
      { href: "/audio-toolbox/recorder", label: "Voice Recorder" },
    ],
    featureList: [
      "Trim supported audio files with start and end selection controls",
      "Apply smooth fade-in and fade-out curves",
      "Preview trimmed audio selection before exporting",
      "Local browser-based processing with zero uploads",
    ],
  },
  joiner: {
    slug: "joiner",
    h1: "Audio Joiner & MP3 Merger",
    breadcrumbName: "Audio Joiner",
    aboutHeading: "About Audio Joiner",
    aboutBody:
      "Combine two or more audio clips into a single track. Add your files, arrange them in the order you want, then join and open the result to listen or export. This is useful for stitching voice recordings, joining music sections or assembling an interview. The processing takes place in your browser.",
    faqs: [
      {
        q: "How can I merge audio files?",
        a: "Add two or more clips, reorder them and choose Join & open.",
      },
      {
        q: "Can I combine MP3 files?",
        a: "Yes, use compatible MP3 files and export your joined track.",
      },
      {
        q: "Can I change the order of clips?",
        a: "Yes, arrange the clips before joining them.",
      },
      {
        q: "Will my files be uploaded?",
        a: "No, the joining process runs on your device.",
      },
    ],
    related: [
      { href: "/audio-toolbox/cutter", label: "Audio Cutter & Trimmer" },
      { href: "/audio-toolbox/audio-converter", label: "Audio Converter" },
      { href: "/audio-toolbox/recorder", label: "Voice Recorder" },
      { href: "/audio-toolbox/loudness-normalizer", label: "Loudness Normalizer" },
    ],
    featureList: [
      "Combine two or more mono or stereo audio clips up to 20 minutes total",
      "Reorder clips before joining",
      "Open the joined track directly in the browser editor for export",
      "Local on-device processing with zero uploads",
    ],
  },
  "audio-converter": {
    slug: "audio-converter",
    h1: "Free Audio Converter to MP3 & WAV",
    breadcrumbName: "Audio Converter",
    aboutHeading: "About Audio Converter",
    aboutBody:
      "Convert your audio recordings and music files into MP3 or WAV directly in your browser. Choose an output format and adjust supported bitrate, sample rate or channel settings to suit your project. MP3 is useful for smaller files; WAV is useful for further editing. Audio files stay on your device.",
    faqs: [
      {
        q: "Can I convert WAV to MP3?",
        a: "Yes, choose a WAV file and export in MP3 format.",
      },
      {
        q: "Can I convert MP3 to WAV?",
        a: "Yes. Converting to WAV does not restore information lost during MP3 compression.",
      },
      {
        q: "Can I convert M4A or FLAC?",
        a: "Use a compatible input file supported by your browser and select MP3 or WAV output.",
      },
      {
        q: "Can I change export settings?",
        a: "Use the available bitrate, sample rate and channel options.",
      },
    ],
    related: [
      { href: "/audio-toolbox/video-to-audio", label: "Video to Audio" },
      { href: "/audio-toolbox/cutter", label: "Audio Cutter & Trimmer" },
      { href: "/audio-toolbox/joiner", label: "Audio Joiner" },
      { href: "/audio-toolbox/loudness-normalizer", label: "Loudness Normalizer" },
    ],
    featureList: [
      "Convert compatible audio files to MP3 or WAV",
      "Adjust bitrate, sample rate and channel options",
      "Browser-only local encoding with no server uploads",
    ],
  },
  recorder: {
    slug: "recorder",
    h1: "Free Online Voice Recorder",
    breadcrumbName: "Voice Recorder",
    aboutHeading: "About Audio Recorder",
    aboutBody:
      "Record your voice, a speech, podcast idea or a practice take using your microphone. Allow microphone access when prompted, start recording, and open your take in the editor when you are finished. The recorder supports sessions up to 20 minutes on your device. Save your recording before leaving the tool.",
    faqs: [
      {
        q: "How do I record my voice online?",
        a: "Allow microphone access, then select Start recording.",
      },
      {
        q: "Do I need a microphone?",
        a: "Yes, use a built-in or connected microphone and grant browser permission.",
      },
      {
        q: "How long can I record?",
        a: "The current recorder supports recordings up to 20 minutes.",
      },
      {
        q: "Can I edit my recording?",
        a: "Open your take in the Audio Toolbox editor to use supported editing controls.",
      },
    ],
    related: [
      { href: "/audio-toolbox/noise-reduction", label: "Noise Reduction" },
      { href: "/audio-toolbox/audio-enhancer", label: "Audio Enhancer" },
      { href: "/audio-toolbox/cutter", label: "Audio Cutter & Trimmer" },
      { href: "/audio-toolbox/audio-converter", label: "Audio Converter" },
    ],
    featureList: [
      "Record directly from your microphone in the browser",
      "Supports recording sessions up to 20 minutes",
      "Open recorded audio straight into the local editor",
      "On-device recording with no cloud upload",
    ],
  },
  "key-bpm-finder": {
    slug: "key-bpm-finder",
    h1: "Song Key & BPM Finder",
    breadcrumbName: "Key & BPM Finder",
    aboutHeading: "About Key & BPM Finder",
    aboutBody:
      "Find the estimated tempo and musical key of your audio track. Use the BPM finder to prepare practice tracks, plan a remix, organize music or choose compatible songs for a mix. Analysis runs on your own device. The result is an estimate, so check tracks with changing tempo, unusual harmony or noisy recordings by listening.",
    faqs: [
      {
        q: "What does BPM mean?",
        a: "Beats per minute describes the tempo of a track.",
      },
      {
        q: "Can I find the musical key of a song?",
        a: "The tool estimates the key from a selected compatible audio file.",
      },
      {
        q: "Are detections always exact?",
        a: "No. Complex rhythms, harmony and recording quality can affect results.",
      },
      {
        q: "Can I change a track's key afterward?",
        a: "Use the Pitch & Tempo Shifter for that separate task.",
      },
    ],
    related: [
      { href: "/audio-toolbox/pitch", label: "Pitch & Tempo Shifter" },
      { href: "/audio-toolbox/ai-stem-splitter", label: "AI Stem Splitter" },
      { href: "/audio-toolbox/cutter", label: "Audio Cutter & Trimmer" },
      { href: "/audio-toolbox/audio-converter", label: "Audio Converter" },
    ],
    featureList: [
      "Estimate tempo (BPM) of compatible audio tracks",
      "Estimate musical key locally in the browser",
      "Private on-device analysis with no server uploads",
    ],
  },
  pitch: {
    slug: "pitch",
    h1: "Audio Pitch Changer & Tempo Shifter",
    breadcrumbName: "Pitch & Tempo Shifter",
    aboutHeading: "About Pitch & Tempo Shifter",
    aboutBody:
      "Transpose compatible audio up or down and change its tempo independently using the Pitch & Tempo Shifter. Use the controls to practise along at a comfortable speed, try another key or prepare a track for editing. Preview the result before exporting to MP3 or WAV. Key and BPM detection can help guide your adjustments.",
    faqs: [
      {
        q: "Can I change pitch without changing tempo?",
        a: "The tool offers independent pitch and tempo controls; preview the result before exporting.",
      },
      {
        q: "Can I change the speed of a song?",
        a: "Yes, adjust the tempo control within its supported range.",
      },
      {
        q: "What is a semitone?",
        a: "A semitone is a half step in musical pitch.",
      },
      {
        q: "Can I export the result?",
        a: "Yes, use the supported MP3 or WAV export.",
      },
    ],
    related: [
      { href: "/audio-toolbox/key-bpm-finder", label: "Key & BPM Finder" },
      { href: "/audio-toolbox/cutter", label: "Audio Cutter & Trimmer" },
      { href: "/audio-toolbox/ai-stem-splitter", label: "AI Stem Splitter" },
      { href: "/audio-toolbox/audio-converter", label: "Audio Converter" },
    ],
    featureList: [
      "Independent pitch shifting (-12 to +12 semitones) and tempo controls",
      "Automatic key and BPM estimate on track load",
      "Real-time loop preview and A/B comparison",
      "Export modified audio to MP3 or WAV locally",
    ],
  },
  equalizer: {
    slug: "equalizer",
    h1: "10-Band Audio Equalizer Online",
    breadcrumbName: "10-Band Audio Equalizer",
    aboutHeading: "About 10-Band Audio Equalizer",
    aboutBody:
      "Shape an audio recording using a ten-band equalizer. Adjust bass, midrange and treble to balance a recording, soften harsh frequencies or make vocals easier to hear. Preview your settings and avoid excessive boosts that may cause distortion. This tool edits a selected audio file locally; it is not a system-wide equalizer.",
    faqs: [
      {
        q: "What is a 10-band equalizer?",
        a: "It provides ten separate frequency-band adjustments.",
      },
      {
        q: "Can I boost bass?",
        a: "Yes, adjust the low-frequency bands carefully and preview the result.",
      },
      {
        q: "Can EQ remove all background noise?",
        a: "No. Use Noise Reduction for noise-focused processing.",
      },
      {
        q: "Does this equalize all browser audio?",
        a: "No, it processes the selected audio file.",
      },
    ],
    related: [
      { href: "/audio-toolbox/audio-enhancer", label: "Audio Enhancer" },
      { href: "/audio-toolbox/noise-reduction", label: "Noise Reduction" },
      { href: "/audio-toolbox/compressor-limiter", label: "Compressor & Limiter" },
      { href: "/audio-toolbox/loudness-normalizer", label: "Loudness Normalizer" },
    ],
    featureList: [
      "Ten-band frequency equalizer for bass, mids and treble",
      "Live EQ preview with frequency response display",
      "Local browser-based audio processing with no uploads",
    ],
  },
  "noise-reduction": {
    slug: "noise-reduction",
    h1: "Remove Background Noise from Audio",
    breadcrumbName: "Noise Reduction",
    aboutHeading: "About Noise Reduction",
    aboutBody:
      "Reduce unwanted background noise in a voice recording, podcast or audio clip. Select your audio, adjust the available noise-reduction settings and compare the result with the original. Use moderate settings to preserve speech and music quality. Results depend on the type of noise and the source recording; heavily overlapping sounds may remain.",
    faqs: [
      {
        q: "Can I remove background noise from a recording?",
        a: "The tool reduces unwanted noise. Results vary with the recording and noise type.",
      },
      {
        q: "Can it remove hum or hiss?",
        a: "Use the available controls and compare the result. Complete removal is not guaranteed.",
      },
      {
        q: "Does it isolate vocals from songs?",
        a: "Use AI Stem Splitter for vocal and instrument separation.",
      },
      {
        q: "Will my audio be uploaded?",
        a: "No, noise reduction runs locally on your device.",
      },
    ],
    related: [
      { href: "/audio-toolbox/audio-enhancer", label: "Audio Enhancer" },
      { href: "/audio-toolbox/recorder", label: "Voice Recorder" },
      { href: "/audio-toolbox/equalizer", label: "10-Band Equalizer" },
      { href: "/audio-toolbox/ai-stem-splitter", label: "AI Stem Splitter" },
    ],
    featureList: [
      "Adjustable noise-reduction controls for voice and audio clips",
      "Compare processed output with original audio",
      "Local on-device processing with zero uploads",
    ],
  },
  "audio-enhancer": {
    slug: "audio-enhancer",
    h1: "Audio Enhancer Online",
    breadcrumbName: "Audio Enhancer",
    aboutHeading: "About Audio Enhancer",
    aboutBody:
      "Improve the listening quality of a compatible voice recording or audio clip. Use the existing enhancement controls to balance harshness, reduce distracting hiss and clarify speech. Preview the processed recording before saving. This tool is useful for voiceovers and spoken-word recordings, but it cannot restore missing information or guarantee studio-quality results.",
    faqs: [
      {
        q: "Can I make a voice recording clearer?",
        a: "Use the available enhancement settings and compare the result with the original.",
      },
      {
        q: "Can it fix a poor-quality recording?",
        a: "It can improve some problems, but cannot recover audio information that was never recorded.",
      },
      {
        q: "What is the difference between enhancement and noise reduction?",
        a: "Enhancement focuses on overall clarity; Noise Reduction targets unwanted background noise.",
      },
      {
        q: "Are recordings uploaded?",
        a: "No, the tool processes selected audio locally.",
      },
    ],
    related: [
      { href: "/audio-toolbox/recorder", label: "Voice Recorder" },
      { href: "/audio-toolbox/noise-reduction", label: "Noise Reduction" },
      { href: "/audio-toolbox/equalizer", label: "10-Band Equalizer" },
      { href: "/audio-toolbox/compressor-limiter", label: "Compressor & Limiter" },
    ],
    featureList: [
      "Voice clarity, hiss reduction and harshness softening controls",
      "Live preview comparison with original audio",
      "Browser-only processing with no server uploads",
    ],
  },
  "compressor-limiter": {
    slug: "compressor-limiter",
    h1: "Audio Dynamics Compressor & Limiter",
    breadcrumbName: "Compressor & Limiter",
    aboutHeading: "About Compressor & Limiter",
    aboutBody:
      "Use the dynamics compressor to reduce the difference between loud and quiet passages, and the limiter to control peaks. Preview the changes and monitor the available loudness readings. Apply gentle adjustments to vocals or music rather than over-compressing. This tool changes audio dynamics, not the size of a compressed audio file.",
    faqs: [
      {
        q: "What does an audio compressor do?",
        a: "A dynamics compressor reduces level differences between louder and quieter audio.",
      },
      {
        q: "What is a limiter?",
        a: "A limiter helps restrain peaks according to its settings.",
      },
      {
        q: "Does this reduce MP3 file size?",
        a: "No. This tool adjusts audio dynamics. Use Audio Converter for supported encoding settings.",
      },
      {
        q: "What is LUFS?",
        a: "LUFS is a measure of perceived audio loudness. Use the available meter for guidance.",
      },
    ],
    related: [
      { href: "/audio-toolbox/loudness-normalizer", label: "Loudness Normalizer" },
      { href: "/audio-toolbox/equalizer", label: "10-Band Equalizer" },
      { href: "/audio-toolbox/audio-enhancer", label: "Audio Enhancer" },
      { href: "/audio-toolbox/audio-converter", label: "Audio Converter" },
    ],
    featureList: [
      "Audio dynamics compression (not file-size compression)",
      "Peak limiter controls and loudness metering",
      "Local browser processing with zero uploads",
    ],
  },
  "loudness-normalizer": {
    slug: "loudness-normalizer",
    h1: "Audio & Loudness Normalizer Online",
    breadcrumbName: "Loudness Normalizer",
    aboutHeading: "About Loudness Normalizer",
    aboutBody:
      "Adjust the loudness of a compatible audio track for a more consistent listening level. Use the available normalization settings and peak limiting, then preview the result before export. Loudness normalization is different from dynamics compression: it primarily aligns a track's overall level with a chosen target rather than compressing individual passages.",
    faqs: [
      {
        q: "What is audio normalization?",
        a: "It adjusts a track's overall audio level toward a target.",
      },
      {
        q: "Is normalization the same as compression?",
        a: "No. Compression changes dynamics; normalization adjusts overall level.",
      },
      {
        q: "What is peak limiting?",
        a: "It helps control peaks while adjusting loudness.",
      },
      {
        q: "Can I normalize my voice recording?",
        a: "Yes, choose a supported audio file, adjust the available settings and preview the result.",
      },
    ],
    related: [
      { href: "/audio-toolbox/compressor-limiter", label: "Compressor & Limiter" },
      { href: "/audio-toolbox/audio-enhancer", label: "Audio Enhancer" },
      { href: "/audio-toolbox/recorder", label: "Voice Recorder" },
      { href: "/audio-toolbox/audio-converter", label: "Audio Converter" },
    ],
    featureList: [
      "Normalize overall track loudness toward a target level",
      "Peak limiting controls with local preview",
      "On-device processing with zero uploads",
    ],
  },
};
