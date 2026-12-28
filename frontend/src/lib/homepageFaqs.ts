import type { ToolFaqItem } from "./toolsRegistry";

export type FaqSegment =
  | string
  | {
      label: string;
      href: string;
    };

export interface HomepageFaqEntry {
  number: number;
  question: string;
  segments: FaqSegment[];
}

export interface HomepageFaqGroup {
  id: string;
  number: number;
  title: string;
  shortLabel: string;
  items: HomepageFaqEntry[];
}

export const HOMEPAGE_FAQ_GROUPS: HomepageFaqGroup[] = [
  {
    id: "general",
    number: 1,
    title: "General questions",
    shortLabel: "General",
    items: [
      {
        number: 1,
        question: "What is Neepank?",
        segments: [
          "Neepank is an online platform offering free tools for working with PDFs, images, documents, videos, and other digital content. You can use its tools directly through your browser without installing desktop software.",
        ],
      },
      {
        number: 2,
        question: "Are Neepank tools free to use?",
        segments: [
          "Neepank offers free online tools for everyday file conversion, editing, and other tasks. Check the individual tool page for any usage limits or specific requirements.",
        ],
      },
      {
        number: 3,
        question: "Do I need to create an account to use Neepank's free tools?",
        segments: [
          "Many Neepank tools can be accessed directly without creating an account. Visit the tool you need to check its access requirements.",
        ],
      },
      {
        number: 4,
        question: "Do I need to download or install software to use Neepank?",
        segments: [
          "No software installation is generally required. Neepank tools are designed to work through a compatible web browser.",
        ],
      },
      {
        number: 5,
        question: "Can I use Neepank's free online tools on my mobile phone?",
        segments: [
          "Yes. You can access Neepank through a mobile browser. The experience may vary depending on your device, browser, and the tool you're using.",
        ],
      },
      {
        number: 6,
        question: "Which browsers support Neepank?",
        segments: [
          "Neepank is designed for modern web browsers. For the best experience, use an up-to-date version of Chrome, Edge, Firefox, or Safari.",
        ],
      },
      {
        number: 7,
        question: "Are my files uploaded to Neepank's servers?",
        segments: [
          "Many Neepank tools process files locally in your browser, which means the files do not need to be uploaded to a central file-storage server for those operations. Processing methods may vary by tool, so review the relevant tool page and ",
          { label: "Privacy Policy", href: "/privacy-policy" },
          " for details.",
        ],
      },
      {
        number: 8,
        question: "Are Neepank's online tools safe to use?",
        segments: [
          "Neepank provides browser-based utilities for common file and content tasks. Your experience also depends on the files you select, your browser, and any third-party services involved. Only use files you have permission to access and process.",
        ],
      },
      {
        number: 9,
        question: "Can I use Neepank tools for personal and professional tasks?",
        segments: [
          "You can use Neepank tools for a range of everyday personal and professional tasks, subject to the website's terms and any applicable usage limits.",
        ],
      },
      {
        number: 10,
        question: "Where can I get help if a Neepank tool isn't working?",
        segments: [
          "Start by checking the tool's instructions and ensuring your browser is up to date. If the issue continues, contact Neepank through the website's available support channel.",
        ],
      },
    ],
  },
  {
    id: "pdf",
    number: 2,
    title: "Free PDF conversion and document tools",
    shortLabel: "PDF & Docs",
    items: [
      {
        number: 11,
        question: "How can I convert PDF to Word for free online?",
        segments: [
          "Open the ",
          { label: "free PDF to Word converter", href: "/pdf-to-word" },
          ", select your PDF, and follow the on-screen instructions to convert it. Review the resulting document to check its formatting.",
        ],
      },
      {
        number: 12,
        question: "How can I convert an image to PDF for free?",
        segments: [
          "Use the ",
          { label: "free Image to PDF converter", href: "/image-to-pdf-converter" },
          " to turn supported image files into a PDF document.",
        ],
      },
      {
        number: 13,
        question: "Can I convert PDF to Excel for free?",
        segments: [
          "You can use the ",
          { label: "PDF to Excel converter", href: "/pdf-to-excel" },
          " to convert supported PDF content into a spreadsheet. The result may require formatting adjustments, particularly when the original PDF contains complex tables.",
        ],
      },
      {
        number: 14,
        question: "How can I extract images from a PDF online for free?",
        segments: [
          "Use the ",
          { label: "Image Extractor", href: "/image-extractor" },
          " to extract images from supported PDF files.",
        ],
      },
      {
        number: 15,
        question: "Will a free PDF converter preserve the original formatting?",
        segments: [
          "Conversion results depend on the original document's layout, fonts, tables, and formatting. Always review the converted file, as some elements may need manual adjustments.",
        ],
      },
      {
        number: 16,
        question: "Can I convert scanned PDFs into editable documents?",
        segments: [
          "Scanned PDFs contain images of text rather than selectable text. You may need an ",
          { label: "OCR tool", href: "/image-to-text-ocr" },
          " to recognize the text before editing it. Results depend on the scan quality and document layout.",
        ],
      },
      {
        number: 17,
        question: "Can I convert PDF files online without installing software?",
        segments: [
          "Yes. You can access the available PDF tools through your browser without installing a separate PDF application.",
        ],
      },
      {
        number: 18,
        question: "Can I convert multiple PDF files at once for free?",
        segments: [
          "Batch processing availability depends on the individual tool. Check the relevant tool page for supported file selection and processing options.",
        ],
      },
      {
        number: 19,
        question: "Why is my PDF conversion not working?",
        segments: [
          "Check that your PDF is supported, opens correctly, and is not damaged or password-protected. You can also try refreshing the page or using an updated browser.",
        ],
      },
      {
        number: 20,
        question: "Can I use converted PDF documents for professional work?",
        segments: [
          "You can use converted documents for professional tasks, but always review the output for accuracy, formatting, and missing content before sharing or relying on it.",
        ],
      },
    ],
  },
  {
    id: "image",
    number: 3,
    title: "Free image conversion, resizing, and editing tools",
    shortLabel: "Images",
    items: [
      {
        number: 21,
        question: "How can I convert images to different formats online for free?",
        segments: [
          "Use the ",
          { label: "free Image Format Converter", href: "/image-format-converter" },
          " to convert supported images into another available format. Select your image and follow the instructions on the page.",
        ],
      },
      {
        number: 22,
        question: "How can I resize an image online for free?",
        segments: [
          "Neepank provides image-related tools that help you adjust image dimensions. Open the relevant image tool and follow its resizing options.",
        ],
      },
      {
        number: 23,
        question: "How can I resize a photo or signature online for free?",
        segments: [
          "Use the ",
          { label: "Photo and Signature Resizer", href: "/photo-signature-resizer" },
          " to adjust your image dimensions for an application or form. Check the destination website's required size and file specifications before using the resized image.",
        ],
      },
      {
        number: 24,
        question: "Can I create image shapes online for free?",
        segments: [
          "Neepank offers an ",
          { label: "Image Shape Generator", href: "/image-shape-generator" },
          " for creating image-based shapes. Visit the tool to explore its available options.",
        ],
      },
      {
        number: 25,
        question: "How can I create custom shapes online?",
        segments: [
          "Use the ",
          { label: "Custom Shapes tool", href: "/custom-shapes" },
          " to work with custom shape designs through your browser.",
        ],
      },
      {
        number: 26,
        question: "Are free preset shape designs available online?",
        segments: [
          "You can explore the ",
          { label: "Shape Presets tool", href: "/shape-presets" },
          " for available preset options.",
        ],
      },
      {
        number: 27,
        question: "How can I recolor icons online for free?",
        segments: [
          "Use the ",
          { label: "Icon Recolor tool", href: "/icon-recolor" },
          " to work with supported icons and adjust their colors.",
        ],
      },
      {
        number: 28,
        question: "Which image formats can I convert for free?",
        segments: [
          "Supported formats depend on the Image Format Converter. Open the ",
          { label: "Image Format Converter", href: "/image-format-converter" },
          " to check the formats currently available.",
        ],
      },
      {
        number: 29,
        question: "Does resizing an image reduce its quality?",
        segments: [
          "Resizing can affect image quality, particularly when increasing the dimensions of a small image. The final result depends on the original image, the new dimensions, and the processing method.",
        ],
      },
      {
        number: 30,
        question: "Can I use free image editing tools on my phone?",
        segments: [
          "Yes. You can access the image tools through a mobile browser. For larger files or detailed editing tasks, a desktop browser may provide a more convenient experience.",
        ],
      },
    ],
  },
  {
    id: "ocr",
    number: 4,
    title: "Free OCR and text extraction tools",
    shortLabel: "OCR & Text",
    items: [
      {
        number: 31,
        question: "What is OCR and how does it work?",
        segments: [
          "OCR stands for Optical Character Recognition. It is a technology that identifies text in images or scanned documents and converts it into machine-readable text.",
        ],
      },
      {
        number: 32,
        question: "How can I extract text from an image online for free?",
        segments: [
          "Use the ",
          { label: "free Image to Text OCR tool", href: "/image-to-text-ocr" },
          ". Select a supported image and follow the on-screen instructions to extract its text.",
        ],
      },
      {
        number: 33,
        question: "Can I extract text from scanned documents using a free OCR tool?",
        segments: [
          "Yes. OCR can recognize text in scanned documents when the text is sufficiently clear. Accuracy depends on image quality, resolution, language, and document formatting.",
        ],
      },
      {
        number: 34,
        question: "Can a free OCR tool extract handwritten text?",
        segments: [
          "Handwriting recognition depends on the OCR tool's capabilities and the clarity of the handwriting. Results may vary, so review the extracted text carefully.",
        ],
      },
      {
        number: 35,
        question: "How accurate is online OCR text extraction?",
        segments: [
          "OCR may misread characters, numbers, symbols, or poorly scanned text. Proofread the extracted content before using it.",
        ],
      },
      {
        number: 36,
        question: "Can I extract text from images without typing it manually?",
        segments: [
          "Yes. An OCR tool can help recognize and extract text from supported images, reducing the need to type the content manually.",
        ],
      },
    ],
  },
  {
    id: "sharing",
    number: 5,
    title: "Free QR code generation and file sharing",
    shortLabel: "QR & Sharing",
    items: [
      {
        number: 37,
        question: "How can I create a QR code online for free?",
        segments: [
          "Open the ",
          { label: "free QR Code Generator", href: "/qr-code-generator" },
          ", enter the required information, and follow the available options to generate your QR code.",
        ],
      },
      {
        number: 38,
        question: "What can I use a QR code for?",
        segments: [
          "QR codes can make information easier to access. Depending on the generator's supported options, they can be used to share links, contact details, or other information.",
        ],
      },
      {
        number: 39,
        question: "How can I transfer files online without email attachments?",
        segments: [
          "Neepank provides a ",
          { label: "P2P File Transfer tool", href: "/p2p-file-transfer" },
          " for transferring files between devices. Check the tool's instructions and connection requirements before starting a transfer.",
        ],
      },
      {
        number: 40,
        question: "What is peer-to-peer (P2P) file transfer?",
        segments: [
          "Peer-to-peer file transfer allows devices to exchange data directly rather than relying entirely on a central file-storage service. Depending on the implementation, supporting services may help establish the connection.",
        ],
      },
      {
        number: 41,
        question: "Do both devices need an internet connection for P2P file transfer?",
        segments: [
          "An internet connection is generally required for browser-based P2P transfers to establish communication between devices. Follow the connection instructions displayed by the tool.",
        ],
      },
      {
        number: 42,
        question: "Is free P2P file transfer the same as cloud storage?",
        segments: [
          "No. P2P file transfer is designed to move files between connected devices. Cloud storage, by contrast, stores files on remote infrastructure so they can be accessed later.",
        ],
      },
    ],
  },
  {
    id: "video",
    number: 6,
    title: "Free video and GIF tools",
    shortLabel: "Video & GIF",
    items: [
      {
        number: 43,
        question: "How can I convert MP4 to GIF online for free?",
        segments: [
          "Use the ",
          { label: "free MP4 to GIF Converter", href: "/mp4-to-gif-converter" },
          ". Select a supported MP4 video and follow the available conversion settings.",
        ],
      },
      {
        number: 44,
        question: "Can I create GIFs online without installing software?",
        segments: [
          "Yes. You can use the MP4 to GIF Converter through your browser without installing a separate desktop application.",
        ],
      },
      {
        number: 45,
        question: "Does converting MP4 to GIF reduce video quality?",
        segments: [
          "The conversion may affect visual quality because GIF has different color and compression characteristics from MP4. The final result also depends on the source video and conversion settings.",
        ],
      },
      {
        number: 46,
        question: "Why is my converted GIF file larger than expected?",
        segments: [
          "GIF file size depends on factors such as dimensions, frame count, duration, and visual complexity. Longer or higher-resolution GIFs generally require more storage.",
        ],
      },
    ],
  },
  {
    id: "design-dev",
    number: 7,
    title: "Free design and developer tools",
    shortLabel: "Design & Dev",
    items: [
      {
        number: 47,
        question: "What is a color palette generator?",
        segments: [
          "A color palette generator helps you create or explore combinations of colors for websites, graphics, presentations, and other design projects.",
        ],
      },
      {
        number: 48,
        question: "How can I generate a color palette online for free?",
        segments: [
          "Use the ",
          { label: "free Color Palette Generator", href: "/color-palette-generator" },
          " to explore color combinations and available palette options.",
        ],
      },
      {
        number: 49,
        question: "What is an SVG optimizer?",
        segments: [
          "An SVG optimizer reduces unnecessary data in SVG files. This can help make SVG graphics smaller and more efficient to use on websites and in digital projects.",
        ],
      },
      {
        number: 50,
        question: "How can I optimize SVG files online for free?",
        segments: [
          "Open the ",
          { label: "SVG Optimizer", href: "/svg-optimizer" },
          ", select a supported SVG file, and follow the available optimization options.",
        ],
      },
      {
        number: 51,
        question: "What is a JSON formatter?",
        segments: [
          "A JSON formatter organizes JSON data into a readable structure with indentation and line breaks. It makes the data easier to inspect and understand.",
        ],
      },
      {
        number: 52,
        question: "Can I format JSON online for free?",
        segments: [
          "Yes. Use the ",
          { label: "JSON Data Converter", href: "/json-data-converter" },
          " to work with supported JSON data and available formatting or conversion options.",
        ],
      },
      {
        number: 53,
        question: "What is an Image to CSS converter?",
        segments: [
          "An Image to CSS converter helps turn supported image content into CSS-related output. This can be useful for web development and design workflows.",
        ],
      },
      {
        number: 54,
        question: "How can I convert an image to CSS online for free?",
        segments: [
          "Use the ",
          { label: "Image to CSS Converter", href: "/image-to-css-converter" },
          " and follow the instructions to process a supported image.",
        ],
      },
      {
        number: 55,
        question: "Who can benefit from free online developer tools?",
        segments: [
          "Developers, designers, students, and other users can benefit from tools such as JSON formatting, SVG optimization, and Image to CSS conversion for everyday digital tasks.",
        ],
      },
      {
        number: 56,
        question: "Can I use Neepank's free tools for website development?",
        segments: [
          "Yes. Tools such as the ",
          { label: "SVG Optimizer", href: "/svg-optimizer" },
          ", ",
          { label: "JSON Data Converter", href: "/json-data-converter" },
          ", and ",
          { label: "Image to CSS Converter", href: "/image-to-css-converter" },
          " can support selected design and development workflows.",
        ],
      },
    ],
  },
  {
    id: "support",
    number: 8,
    title: "Support and troubleshooting",
    shortLabel: "Support",
    items: [
      {
        number: 57,
        question: "Why is a Neepank tool not loading?",
        segments: [
          "A tool may fail to load because of browser compatibility, network connectivity, temporary website issues, or browser settings. Try refreshing the page, checking your internet connection, or using an updated browser.",
        ],
      },
      {
        number: 58,
        question: "Why is my file not being processed?",
        segments: [
          "Check whether the file format is supported and whether the file is damaged, unusually large, or password-protected. Also confirm that your browser allows the tool to access the selected file.",
        ],
      },
      {
        number: 59,
        question: "What should I do if my downloaded file does not open?",
        segments: [
          "Check that the download completed successfully and that you are opening it with an application that supports its file format. If the issue continues, try processing the original file again.",
        ],
      },
      {
        number: 60,
        question: "How can I contact Neepank for support or feedback?",
        segments: [
          "Visit the ",
          { label: "Neepank website", href: "/" },
          " to find the available contact or support options. When reporting an issue, include the tool name, browser, and a brief description of the problem.",
        ],
      },
    ],
  },
  {
    id: "sarkari-toolbox",
    number: 9,
    title: "Free Sarkari Toolbox for government jobs and exam preparation",
    shortLabel: "Sarkari Toolbox",
    items: [
      {
        number: 61,
        question: "How can I find the latest Sarkari job notifications online?",
        segments: [
          "Open ",
          { label: "Sarkari Updates", href: "/sarkari-toolbox/updates" },
          " and choose Jobs & forms under Notice type. Search for the recruiting organisation or post, then check the application deadline in the official notice.",
        ],
      },
      {
        number: 62,
        question: "Where can I find government job vacancies in my state?",
        segments: [
          "Use the Region / authority filter to select a listed state or region. If your state is missing, check the recruitment board's website directly.",
        ],
      },
      {
        number: 63,
        question: "How do I find my exam date and download my admit card?",
        segments: [
          "Choose Admit cards & dates in ",
          { label: "Sarkari Updates", href: "/sarkari-toolbox/updates" },
          " and search for your exam. Follow the instructions in the official notice to download your admit card from the exam authority's website.",
        ],
      },
      {
        number: 64,
        question: "How can I check my Sarkari exam result online?",
        segments: [
          "Select ",
          { label: "Results", href: "/sarkari-toolbox/updates" },
          " and search for your exam name. Check the year and recruitment stage before opening the result published by the exam authority.",
        ],
      },
      {
        number: 65,
        question: "Can I save government job notifications to read later?",
        segments: [
          "Yes. Save the notice in ",
          { label: "Sarkari Updates", href: "/sarkari-toolbox/updates" },
          ", then choose Saved under Show to find it again. Choose Unread to see notices you haven't opened yet.",
        ],
      },
      {
        number: 66,
        question: "How do I resize a photo and signature for a government job application?",
        segments: [
          "Check the form's pixel dimensions, file format and size limit in KB for each image. Use the ",
          { label: "Photo and Signature Resizer", href: "/sarkari-toolbox/photo-signature" },
          " separately for your photo and signature, then check both files before uploading.",
        ],
      },
      {
        number: 67,
        question: "How can I take a free SSC CGL mock test online?",
        segments: [
          "Open ",
          { label: "Mock Tests", href: "/sarkari-toolbox/exam-practice" },
          ", select SSC CGL and start a timed test. Use the timer to practise deciding when to move on from a difficult question.",
        ],
      },
      {
        number: 68,
        question: "Where can I practise RRB NTPC previous year question papers?",
        segments: [
          "Choose RRB NTPC in ",
          { label: "Mock Tests", href: "/sarkari-toolbox/exam-practice" },
          " and browse the available previous years' papers. Select a paper by year and shift, where listed, to practise that set of questions.",
        ],
      },
      {
        number: 69,
        question: "Can I turn a question paper PDF into an online practice test?",
        segments: [
          "Yes. Choose ",
          { label: "Upload PDF", href: "/sarkari-toolbox/exam-practice" },
          " and select your question paper. Check that each question matches its answer choices before starting the test.",
        ],
      },
      {
        number: 70,
        question: "Why are questions missing from my uploaded exam PDF?",
        segments: [
          "Try selecting a line of text in the PDF. If the page is a scanned image, use ",
          { label: "OCR", href: "/image-to-text-ocr" },
          " to make the text selectable. Check the question numbers and answer choices before trying again.",
        ],
      },
    ],
  },
  {
    id: "audio-toolbox",
    number: 10,
    title: "Free Audio Toolbox for audio editing and conversion",
    shortLabel: "Audio Toolbox",
    items: [
      {
        number: 71,
        question: "How can I convert WAV to MP3 online for free?",
        segments: [
          "Open ",
          { label: "Audio Converter", href: "/audio-toolbox/audio-converter" },
          ", select your WAV file and choose MP3. Pick a bitrate and export the file. A lower bitrate usually gives a smaller download.",
        ],
      },
      {
        number: 72,
        question: "How do I extract audio from an MP4 video?",
        segments: [
          "Open ",
          { label: "Video to Audio", href: "/audio-toolbox/video-to-audio" },
          " and select your MP4 file. If your browser can read its audio track, you can save the sound as MP3 or WAV.",
        ],
      },
      {
        number: 73,
        question: "How can I cut an MP3 online to make a ringtone?",
        segments: [
          "Open ",
          { label: "Cutter", href: "/audio-toolbox/cutter" },
          " and select the part you want to keep. Preview the clip, add a short fade at each end to soften sudden cuts and export the selection.",
        ],
      },
      {
        number: 74,
        question: "Can I merge multiple audio files into one track?",
        segments: [
          "Yes. Add your clips to ",
          { label: "Joiner", href: "/audio-toolbox/joiner" },
          ", arrange them in playback order and export the combined track. Listen to the transitions to check for pauses or repeated words.",
        ],
      },
      {
        number: 75,
        question: "How do I record my voice online without installing an app?",
        segments: [
          "Open ",
          { label: "Recorder", href: "/audio-toolbox/recorder" },
          " and allow microphone access. Record a short test, play it back to check the level, then record your full take and open it in the editor.",
        ],
      },
      {
        number: 76,
        question: "How can I remove background noise from a voice recording?",
        segments: [
          "Open ",
          { label: "Noise Reduction", href: "/audio-toolbox/noise-reduction" },
          " and preview a section with speech and background hiss. Increase the reduction gradually. If the voice starts to sound muffled, lower the setting.",
        ],
      },
      {
        number: 77,
        question: "How can I make speech clearer in a podcast recording?",
        segments: [
          "Use ",
          { label: "Audio Enhancer", href: "/audio-toolbox/audio-enhancer" },
          " to soften sharp \"s\" sounds. Preview a sentence with several of those sounds and adjust the effect until the words still sound natural.",
        ],
      },
      {
        number: 78,
        question: "How can I boost bass with a free online equalizer?",
        segments: [
          "Open ",
          { label: "Equalizer", href: "/audio-toolbox/equalizer" },
          " and raise the low-frequency bands on the left a little at a time. If the bass starts to cover the vocals, reduce the boost.",
        ],
      },
      {
        number: 79,
        question: "How do I make a quiet audio file louder online?",
        segments: [
          "Open ",
          { label: "Loudness Normalizer", href: "/audio-toolbox/loudness-normalizer" },
          ", choose a target loudness and preview the loudest part of your recording. Keep the limiter enabled to control peaks when you export.",
        ],
      },
      {
        number: 80,
        question: "How can I balance loud and quiet parts of a voice recording?",
        segments: [
          "Use ",
          { label: "Compressor & Limiter", href: "/audio-toolbox/compressor-limiter" },
          " to reduce the difference between loud and soft phrases. Preview both sections together so you can hear whether the quieter words are easier to follow.",
        ],
      },
      {
        number: 81,
        question: "How do I remove vocals from a song online?",
        segments: [
          "Open ",
          { label: "AI Stem Splitter", href: "/audio-toolbox/ai-stem-splitter" },
          ", select your song and choose the two-track option. Select Music to hear the instrumental track. Preview the backing track before downloading it. You may still hear some vocals, especially where the original recording has strong echoes.",
        ],
      },
      {
        number: 82,
        question: "Can I isolate vocals from background music online?",
        segments: [
          "Yes. Open ",
          { label: "AI Stem Splitter", href: "/audio-toolbox/ai-stem-splitter" },
          " and choose the two-track option. Download the Vocals WAV file for the isolated voice or the Music WAV file for the accompaniment.",
        ],
      },
      {
        number: 83,
        question: "How can I separate drums, bass and vocals from a song?",
        segments: [
          "Choose the four-track option in ",
          { label: "AI Stem Splitter", href: "/audio-toolbox/ai-stem-splitter" },
          ". It separates the recording into vocals, drums, bass and other instruments, so you can listen to each part on its own.",
        ],
      },
      {
        number: 84,
        question: "How can I find the key and BPM of a song online?",
        segments: [
          "Open ",
          { label: "Key BPM Finder", href: "/audio-toolbox/key-bpm-finder" },
          " and select your audio file. The tool estimates the musical key and tempo in beats per minute. A song with tempo changes may have different speeds in different sections.",
        ],
      },
      {
        number: 85,
        question: "Are my audio files uploaded to a server for editing?",
        segments: [
          { label: "Neepank Audio Toolbox", href: "/audio-toolbox" },
          " processes your audio locally in your browser. The ",
          { label: "AI Stem Splitter", href: "/audio-toolbox/ai-stem-splitter" },
          " may need to download its model before it can separate your tracks.",
        ],
      },
    ],
  },
];

export const HOMEPAGE_FAQS: ToolFaqItem[] = HOMEPAGE_FAQ_GROUPS.flatMap((group) =>
  group.items.map((item) => ({
    question: item.question,
    answer: item.segments
      .map((seg) => (typeof seg === "string" ? seg : seg.label))
      .join(""),
  })),
);
