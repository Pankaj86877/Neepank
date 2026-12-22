export const PRODUCTION_BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.neepank.com";
export const OG_IMAGE_URL = `${PRODUCTION_BASE_URL}/og-image-v2.png`;

export const HOMEPAGE_SEO = {
  title: "Neepank – Free Online Digital Tools for Everyday Tasks",
  description:
    "Convert images to PDF, extract text, resize photos, generate QR codes and access free online digital tools with Neepank.",
  canonical: `${PRODUCTION_BASE_URL}/`,
};

export type ToolCategory =
  | "PDF"
  | "Image"
  | "Extraction"
  | "Sharing"
  | "Video"
  | "Design"
  | "Developer";

export const CATEGORY_FILTERS: ReadonlyArray<"All Tools" | ToolCategory> = [
  "All Tools",
  "PDF",
  "Image",
  "Extraction",
  "Sharing",
  "Video",
  "Design",
  "Developer",
];

export const POPULAR_TOOL_IDS = [
  "pdf-converter",
  "pdf-to-excel",
  "pdf-to-word",
  "extractor",
  "format-converter",
  "ocr",
  "photo-resizer",
  "qr-generator",
  "shape-image",
] as const;

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolRegistryEntry {
  priority: number;
  id: string;
  num: string;
  slug: string;
  finalName: string;
  h1Title: string;
  shortDesc: string;
  landingDesc: string;
  icon: string;
  color: string;
  light?: string;
  rgb: string;
  category: ToolCategory;
  canonicalUrl: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  alternativeNames: string[];
  searchKeywords: string[];
  howToSteps: string[];
  keyFeatures: string[];
  supportedFormats: {
    input: string[];
    output: string[];
  };
  useCases: string[];
  relatedToolIds: string[];
  faqs: ToolFaqItem[];
}

export const TOOLS_REGISTRY: ToolRegistryEntry[] = [
  {
    priority: 1,
    id: "pdf-converter",
    num: "01",
    slug: "image-to-pdf-converter",
    finalName: "Image to PDF",
    h1Title: "Free Online Image to PDF Converter",
    shortDesc: "Convert JPG, PNG & WebP images into PDF",
    landingDesc:
      "Combine JPG, PNG, and WebP images or existing PDF pages into an ordered PDF document with custom page sizes.",
    icon: "pdfConverter",
    color: "#14b8a6",
    light: "#0d9488",
    rgb: "20, 184, 166",
    category: "PDF",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-to-pdf-converter`,
    metaTitle: "Image to PDF Converter – Convert JPG & PNG to PDF | Neepank",
    metaDescription:
      "Convert JPG, PNG and supported image formats into PDF files online with Neepank's Image to PDF converter.",
    primaryKeyword: "Image to PDF Converter",
    alternativeNames: ["PDF Converter", "Photos to PDF", "Img to PDF"],
    searchKeywords: [
      "JPG to PDF",
      "JPEG to PDF",
      "PNG to PDF",
      "Photo to PDF",
      "Screenshot to PDF",
      "WebP to PDF",
      "combine images to PDF",
      "merge PDF images",
    ],
    howToSteps: [
      "Upload or drag and drop JPG, PNG, WebP images or PDF files into the upload zone.",
      "Drag thumbnails to arrange the exact page order you want in the final PDF.",
      "Choose manual quality or target file size (MB), page size (Fit, A4, Letter), orientation, and margins.",
      "Click Generate & Download PDF to save the PDF file directly to your device.",
    ],
    keyFeatures: [
      "Drag-and-drop page reordering with live preview thumbnails",
      "Supports A4, Letter, or Fit-to-Image page sizes with custom margins",
      "Manual quality slider or target output size optimization in MB",
      "Runs directly in your web browser with instant PDF download",
    ],
    supportedFormats: {
      input: ["JPG", "JPEG", "PNG", "WebP", "PDF (page extraction)"],
      output: ["PDF"],
    },
    useCases: [
      "Students submitting scanned homework, notes, or assignment photos as one PDF",
      "Job applicants bundling certificates, IDs, and photographs for online forms",
      "Professionals sharing receipt scans, invoices, or presentation snapshots",
    ],
    relatedToolIds: ["extractor", "format-converter", "photo-resizer", "pdf-to-excel", "pdf-to-word"],
    faqs: [
      {
        question: "Which image formats can I convert to PDF?",
        answer:
          "You can upload JPG, JPEG, PNG, and WebP images, as well as existing PDF files whose pages can be extracted and combined into a new PDF.",
      },
      {
        question: "Can I reorder pages before downloading the PDF?",
        answer:
          "Yes. Drag any image card in the preview list to reorder pages before clicking Generate & Download PDF.",
      },
      {
        question: "Can I control the output PDF page size and file size?",
        answer:
          "Yes. You can choose Fit, A4, or Letter page sizing, adjust margins and orientation, and switch between Manual Quality and Target Size mode.",
      },
    ],
  },
  {
    priority: 2,
    id: "extractor",
    num: "02",
    slug: "image-extractor",
    finalName: "Image Extractor",
    h1Title: "PDF Image Extractor – Extract Images from PDF, PPT & Word",
    shortDesc: "Extract images from PDF, PowerPoint and Word documents.",
    landingDesc:
      "Extract images from PDF, PowerPoint and Word documents.",
    icon: "imageExtractor",
    color: "#10b981",
    light: "#059669",
    rgb: "16, 185, 129",
    category: "Extraction",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-extractor`,
    metaTitle: "PDF Image Extractor – Extract Images from PDF, PPT & Word | Neepank",
    metaDescription:
      "Extract and download images from PDF, PowerPoint and Word documents online with Neepank's free Image Extractor tool.",
    primaryKeyword: "PDF Image Extractor",
    alternativeNames: [
      "PDF/PPT/DOC to Image",
      "PDF Image Extractor",
      "Document Image Extractor",
      "PowerPoint Image Extractor",
      "Word Image Extractor",
      "Online Image Extractor",
      "Free Image Extraction Tool",
    ],
    searchKeywords: [
      "Image Extractor",
      "PDF Image Extractor",
      "Extract images from PDF",
      "PDF to Image",
      "PDF to JPG",
      "PDF to PNG",
      "Extract images from PowerPoint",
      "Extract images from PPT",
      "PPT to Image",
      "PPT to JPG",
      "PPT to PNG",
      "Extract images from Word",
      "Extract images from DOCX",
      "DOCX Image Extractor",
      "PowerPoint Image Extractor",
      "Word Image Extractor",
      "Extract pictures from documents",
      "Download images from PDF",
      "Online Image Extractor",
      "Free Image Extraction Tool",
    ],
    howToSteps: [
      "Drop or select a PDF (.pdf), PowerPoint (.pptx), or Word (.docx) file in the Source Document panel.",
      "For PDF files, choose PNG (Lossless Quality) or JPG (Smaller Size) under PDF Extraction Settings to render PDF pages as images.",
      "Wait for the Extracted Asset Gallery to display every embedded image (from PPTX/DOCX) or rendered PDF page image.",
      "Click Download on any individual image or Download All as ZIP to save every file together.",
    ],
    keyFeatures: [
      "Extracts original embedded images (PNG, JPG, GIF, SVG, WebP, BMP) directly from PowerPoint (.pptx) and Word (.docx) packages",
      "Converts PDF (.pdf) pages into high-resolution PNG or JPG images directly in your browser",
      "Visual Extracted Asset Gallery showing every ready-to-save file before downloading",
      "Single-image download links plus one-click Download All as ZIP archive export",
    ],
    supportedFormats: {
      input: ["PDF (.pdf)", "PowerPoint (.pptx)", "Word (.docx)"],
      output: ["PNG", "JPG", "Original Embedded PPTX/DOCX Images", "ZIP Archive"],
    },
    useCases: [
      "Converting PDF pages into PNG or JPG images (PDF to Image, PDF to JPG, PDF to PNG) without taking screenshots",
      "Recovering original slide photos and graphics embedded inside PowerPoint (.pptx) presentations",
      "Pulling embedded diagrams, charts, and figures out of Word (.docx) documents into one ZIP archive",
    ],
    relatedToolIds: ["pdf-converter", "format-converter", "ocr", "pdf-to-excel"],
    faqs: [
      {
        question: "How does Image Extractor handle PDF vs. PowerPoint and Word files?",
        answer:
          "For PowerPoint (.pptx) and Word (.docx) files, Image Extractor reads the document archive and extracts the original embedded image files (PNG, JPG, GIF, SVG, WebP, BMP). For PDF (.pdf) files, it renders each PDF page cleanly at 2x resolution into downloadable PNG or JPG images (PDF to PNG / PDF to JPG).",
      },
      {
        question: "Can I convert a PDF to JPG or PNG using Image Extractor?",
        answer:
          "Yes. Upload any PDF file and pick either PNG (Lossless Quality) or JPG (Smaller Size) under PDF Extraction Settings to export every page as an image.",
      },
      {
        question: "Can I download all images from a document at once?",
        answer:
          "Yes. You can download individual images from the gallery or click Download All as ZIP to bundle every extracted or rendered image together.",
      },
    ],
  },
  {
    priority: 3,
    id: "format-converter",
    num: "03",
    slug: "image-format-converter",
    finalName: "Image Format Converter",
    h1Title: "Free Online Image Format Converter",
    shortDesc: "Convert JPG, PNG, WebP & HEIC images",
    landingDesc:
      "Convert single or multiple images between JPG, PNG, WebP, and HEIC formats with resize and quality controls.",
    icon: "imageConverter",
    color: "#f43f5e",
    rgb: "244, 63, 94",
    category: "Image",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-format-converter`,
    metaTitle: "Online Image Format Converter – JPG, PNG, WebP | Neepank",
    metaDescription:
      "Convert images between JPG, PNG, WebP and HEIC formats online right in your browser. Batch resize, adjust quality and download cleanly with Neepank.",
    primaryKeyword: "Online Image Converter",
    alternativeNames: ["Image Converter", "Format Converter", "Photo Converter"],
    searchKeywords: [
      "JPG to PNG",
      "PNG to JPG",
      "WebP to JPG",
      "WebP to PNG",
      "HEIC to JPG",
      "Image converter",
      "batch image converter",
    ],
    howToSteps: [
      "Drop or select one or more images (including JPG, PNG, WebP, or HEIC/HEIF photos).",
      "Choose your desired output format: JPG, PNG, or WebP.",
      "Optionally set compression quality, target KB size, pixel dimensions, or a JPG background fill color.",
      "Click Convert & Download to save a single converted file or a ZIP archive for multiple files.",
    ],
    keyFeatures: [
      "Batch conversion supporting multiple files at once with ZIP download",
      "Built-in iPhone HEIC and HEIF decoding directly in the browser",
      "Optional pixel width/height resizing with aspect-ratio lock",
      "Manual quality slider and approximate target KB compression for JPG and WebP",
    ],
    supportedFormats: {
      input: ["JPG", "JPEG", "PNG", "WebP", "HEIC", "HEIF", "GIF", "BMP"],
      output: ["JPG", "PNG", "WebP", "ZIP (batch)"],
    },
    useCases: [
      "Converting iPhone HEIC photos into universally compatible JPG images",
      "Turning WebP downloads into PNG or JPG files for documents and editors",
      "Converting PNG screenshots to lightweight JPG or WebP files for web pages",
    ],
    relatedToolIds: ["pdf-converter", "shape-image", "photo-resizer"],
    faqs: [
      {
        question: "Does this tool convert iPhone HEIC files to JPG?",
        answer:
          "Yes. Upload .heic or .heif photos directly and convert them into JPG, PNG, or WebP in your browser.",
      },
      {
        question: "Can I convert multiple images at the same time?",
        answer:
          "Yes. When you upload multiple images, the converter processes all of them and packages the output into a single ZIP download.",
      },
      {
        question: "What happens to transparency when converting PNG to JPG?",
        answer:
          "JPG does not support transparency, so you can pick a background fill color (white by default) before converting.",
      },
    ],
  },
  {
    priority: 4,
    id: "ocr",
    num: "04",
    slug: "image-to-text-ocr",
    finalName: "Image to Text (OCR)",
    h1Title: "Image to Text Converter – Online OCR Tool",
    shortDesc: "Extract text from PDF, JPG & PNG images (OCR)",
    landingDesc:
      "Turn PDF documents, JPG/PNG photos, screenshots, and scanned pages into copyable text in your browser using full-scan or crop OCR.",
    icon: "ocr",
    color: "#6366f1",
    rgb: "99, 102, 241",
    category: "Extraction",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-to-text-ocr`,
    metaTitle: "Image to Text Converter – Online OCR Tool | Neepank",
    metaDescription:
      "Extract text from PDF files, JPG, PNG images, screenshots and scanned documents using Neepank's online OCR tool.",
    primaryKeyword: "Image to Text Converter",
    alternativeNames: ["OCR Online", "Text Extractor", "Image to Text / OCR", "PDF OCR"],
    searchKeywords: [
      "Image to text",
      "Screenshot to text",
      "Extract text from image",
      "OCR online",
      "photo to text",
      "scan to text",
      "PDF OCR",
      "PDF to text",
      "scanned PDF to text",
    ],
    howToSteps: [
      "Choose Full Image direct scan mode or Crop Selection mode in the panel.",
      "Upload a PDF (.pdf), JPG, PNG, screenshot, or scanned image file.",
      "If using Crop Mode, pick a PDF page (if multi-page), draw a box around the exact region containing the text, and click Extract From Selected Area.",
      "Review and edit the recognized text output, then copy it to your clipboard.",
    ],
    keyFeatures: [
      "Supports PDF documents (including multi-page scanned PDFs) plus JPG, PNG, WebP, BMP, and GIF images",
      "Two capture modes: full-image automatic scan and precision region crop",
      "Interactive zoomable canvas for selecting small text blocks in screenshots or PDF pages",
      "Browser-based OCR processing with zero file uploads or installation required",
    ],
    supportedFormats: {
      input: ["PDF (.pdf)", "JPG", "JPEG", "PNG", "WebP", "BMP", "GIF"],
      output: ["Editable Plain Text (Clipboard Copy)"],
    },
    useCases: [
      "Extracting text from scanned PDF documents, forms, and invoices",
      "Copying text from screenshots, slides, or video frames without retyping",
      "Digitizing printed notes, book pages, receipts, or physical documents",
    ],
    relatedToolIds: ["extractor", "pdf-converter", "format-converter", "pdf-to-excel", "pdf-to-word"],
    faqs: [
      {
        question: "Can I upload a PDF file to extract text with OCR?",
        answer:
          "Yes. You can upload PDF files alongside JPG and PNG images. PDF pages are rendered locally in your browser and scanned with OCR automatically in Direct Scan mode, or page-by-page in Crop Mode.",
      },
      {
        question: "Can I extract text from only part of a screenshot or PDF page?",
        answer:
          "Yes. Switch to Crop Mode, draw a selection rectangle around the paragraph or table you need, and run OCR on that cropped selection.",
      },
      {
        question: "What image types work best for OCR?",
        answer:
          "Clear, high-contrast PDF, PNG, JPG, and WebP files provide the most accurate text recognition.",
      },
    ],
  },
  {
    priority: 5,
    id: "photo-resizer",
    num: "05",
    slug: "photo-signature-resizer",
    finalName: "Photo & Signature Resizer",
    h1Title: "Photo & Signature Resizer Online",
    shortDesc: "Resize photos & signatures to exact KB limits",
    landingDesc:
      "Resize portrait photos and signature scans to exact KB limits and pixel dimensions for exam and job portals.",
    icon: "photoSigResizer",
    color: "#3b82f6",
    rgb: "59, 130, 246",
    category: "Image",
    canonicalUrl: `${PRODUCTION_BASE_URL}/photo-signature-resizer`,
    metaTitle: "Photo & Signature Resizer Online | Neepank",
    metaDescription:
      "Resize photos and signatures for online applications, recruitment forms and document uploads with Neepank.",
    primaryKeyword: "Photo and Signature Resizer",
    alternativeNames: ["Photo & Sig Resizer", "KB Image Compressor", "Exam Photo Resizer"],
    searchKeywords: [
      "Signature resize",
      "Resize photo in KB",
      "Signature to 20 KB",
      "Photo to 50 KB",
      "Photo to 100 KB",
      "passport photo resizer",
      "10 KB signature",
    ],
    howToSteps: [
      "Select Photo mode (defaults to 50 KB) or Signature mode (defaults to 20 KB).",
      "Upload your JPG, PNG, or WebP photograph or signature scan.",
      "Pick a quick KB preset (10 KB, 20 KB, 50 KB, 100 KB) or enter custom width/height dimensions such as Passport (200×230) or Signature (140×60).",
      "Click Compress to hit your target KB size and download the formatted image.",
    ],
    keyFeatures: [
      "Dedicated Photo and Signature modes with portal-ready defaults",
      "Quick KB presets for 10 KB, 20 KB, 50 KB, and 100 KB uploads",
      "Built-in Passport (200×230) and Signature (140×60) dimension shortcuts",
      "Optional background fill (White, Light Blue, Light Red) for transparent PNGs",
    ],
    supportedFormats: {
      input: ["JPG", "JPEG", "PNG", "WebP"],
      output: ["JPG", "PNG", "WebP"],
    },
    useCases: [
      "Job seekers preparing passport photos under 50 KB and signatures under 20 KB",
      "Students uploading ID photos for university admissions and competitive exam portals",
      "Applicants resizing document scans to fit strict government form requirements",
    ],
    relatedToolIds: ["format-converter", "shape-image", "pdf-converter"],
    faqs: [
      {
        question: "How do I resize a signature to under 20 KB?",
        answer:
          "Switch to Signature mode (which automatically sets 20 KB as the target limit), upload your signature image, optionally choose Signature (140×60) dimensions, and click Compress.",
      },
      {
        question: "Can I resize a photo to exactly 50 KB or 100 KB?",
        answer:
          "Yes. Use the 50 KB or 100 KB quick buttons or enter any custom KB limit before clicking Compress.",
      },
    ],
  },
  {
    priority: 6,
    id: "qr-generator",
    num: "06",
    slug: "qr-code-generator",
    finalName: "QR Code Generator",
    h1Title: "Free Online QR Code Generator",
    shortDesc: "Create custom QR codes with optional logos",
    landingDesc:
      "Generate scannable QR codes for URLs and text with custom foreground colors and an optional center logo.",
    icon: "qrGenerator",
    color: "#06b6d4",
    light: "#0891b2",
    rgb: "6, 182, 212",
    category: "Sharing",
    canonicalUrl: `${PRODUCTION_BASE_URL}/qr-code-generator`,
    metaTitle: "Free QR Code Generator Online | Neepank",
    metaDescription:
      "Generate QR codes online for websites, links and supported content using Neepank's QR Code Generator.",
    primaryKeyword: "Free QR Code Generator",
    alternativeNames: ["QR Generator", "QR Maker", "Logo QR Code Generator"],
    searchKeywords: [
      "QR maker",
      "QR generator",
      "create QR code",
      "QR code with logo",
      "link to QR",
    ],
    howToSteps: [
      "Enter a website URL or text string into the Target URL / Content field.",
      "Pick your preferred foreground color using the color picker or hex field.",
      "Optionally upload a PNG, JPG, or SVG icon to place in the center of the QR code.",
      "Download your finished QR code as a PNG or JPG image.",
    ],
    keyFeatures: [
      "Instant QR preview with module count and estimated file size badge",
      "Custom foreground color selection for matching brand palettes",
      "Optional center brand logo or icon upload (PNG, JPG, SVG)",
      "Export clean QR codes as PNG or JPG with one click",
    ],
    supportedFormats: {
      input: ["URL / Plain Text", "Optional Center Logo (PNG, JPG, SVG)"],
      output: ["PNG", "JPG"],
    },
    useCases: [
      "Small businesses printing QR codes on flyers, menus, packaging, or posters",
      "Event organizers sharing registration URLs, Wi-Fi info, or schedule links",
      "Creators adding branded QR links to presentations and business cards",
    ],
    relatedToolIds: ["png-overlay", "color-palette", "data-transfer"],
    faqs: [
      {
        question: "Can I put my own logo inside the QR code?",
        answer:
          "Yes. Upload a PNG, JPG, or SVG logo from the settings panel to render it cleanly in the center of your QR code.",
      },
      {
        question: "Which formats can I download the QR code in?",
        answer: "You can export generated QR codes in either PNG or JPG format.",
      },
    ],
  },
  {
    priority: 7,
    id: "shape-image",
    num: "07",
    slug: "image-shape-generator",
    finalName: "Image Shape Cropper",
    h1Title: "Online Image Shape Cropper",
    shortDesc: "Crop photos into custom geometric shapes",
    landingDesc:
      "Place photos inside geometric frames with zoom, pan, and dimension controls and download crisp transparent PNGs.",
    icon: "shapeYourImage",
    color: "#f59e0b",
    light: "#d97706",
    rgb: "245, 158, 11",
    category: "Image",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-shape-generator`,
    metaTitle: "Online Image Shape Cropper & Photo Frame Tool | Neepank",
    metaDescription:
      "Crop photos into custom geometric shapes online with zoom and pan controls. Export clean PNG shaped images in your browser with Neepank.",
    primaryKeyword: "Online Image Shape Cropper",
    alternativeNames: ["Shape Your Image", "Photo Shape Cropper", "Mask Image Tool"],
    searchKeywords: [
      "Crop image",
      "shape cropper",
      "circle crop photo",
      "rounded image crop",
      "custom photo frame",
    ],
    howToSteps: [
      "Upload any image file directly into the shape cropper workspace.",
      "Adjust width, height, corner radii, or shape geometry controls in the panel.",
      "Drag on the canvas to reposition your photo and scroll to zoom inside the shape.",
      "Download the masked result as a transparent-background PNG.",
    ],
    keyFeatures: [
      "Interactive canvas with smooth drag repositioning and scroll zoom",
      "Adjustable canvas dimensions and shape corner geometry controls",
      "Clean transparent PNG export ready for slides, web UI, and graphics",
      "Live preview checkerboard showing exact transparent areas",
    ],
    supportedFormats: {
      input: ["PNG", "JPG", "JPEG", "WebP", "GIF", "SVG"],
      output: ["PNG (transparent)"],
    },
    useCases: [
      "Designers creating custom-masked avatars, hero cards, and product cutouts",
      "Marketers framing portraits cleanly for presentations and social banners",
      "Students and creators building rounded or geometric visual assets",
    ],
    relatedToolIds: ["presets", "custom", "format-converter"],
    faqs: [
      {
        question: "Are cropped shape images saved with a transparent background?",
        answer:
          "Yes. Exported images are downloaded as PNG files preserving full transparency outside the clipped shape.",
      },
      {
        question: "Can I adjust where my face or subject sits inside the shape?",
        answer:
          "Yes. Drag directly on the canvas to pan the image and use the mouse wheel or zoom controls to scale it.",
      },
    ],
  },
  {
    priority: 8,
    id: "json-date",
    num: "08",
    slug: "json-data-converter",
    finalName: "JSON Formatter & Converter",
    h1Title: "Online JSON Formatter & Data Converter",
    shortDesc: "Format JSON, standardize dates & export CSV/Excel",
    landingDesc:
      "Parse and format JSON, auto-detect date fields, standardize date formats, and export JSON, CSV, or Excel files.",
    icon: "jsonConverter",
    color: "#7CFFB2",
    light: "#16a34a",
    rgb: "124, 255, 178",
    category: "Developer",
    canonicalUrl: `${PRODUCTION_BASE_URL}/json-data-converter`,
    metaTitle: "Online JSON Formatter, Date & CSV Converter | Neepank",
    metaDescription:
      "Format and parse JSON data, standardize detected date fields and convert files to JSON, CSV or Excel spreadsheets right in your browser.",
    primaryKeyword: "Online JSON Formatter",
    alternativeNames: ["JSON Data Converter", "JSON to CSV", "JSON to Excel"],
    searchKeywords: [
      "JSON beautifier",
      "JSON validator",
      "JSON formatter",
      "JSON to CSV",
      "JSON to Excel",
      "format JSON dates",
    ],
    howToSteps: [
      "Upload a JSON, CSV, TXT, or Excel (.xlsx / .xls) file into the converter.",
      "Review automatically detected date fields (ISO 8601, Unix timestamps, or Excel serial dates).",
      "Choose your target date display format and output structure (Same JSON, Flat CSV, or Excel .xlsx).",
      "Click Convert to preview the formatted output and Download the result.",
    ],
    keyFeatures: [
      "Automatic scanning for ISO dates, Unix seconds/milliseconds, and Excel serial dates",
      "Converts between structured JSON, flat CSV tables, and Excel (.xlsx) spreadsheets",
      "Custom date formatting presets including DD/MM/YYYY, MM/DD/YYYY, and YYYY-MM-DD",
      "Live monospace preview of transformed JSON before downloading",
    ],
    supportedFormats: {
      input: ["JSON", "CSV", "TXT", "XLSX", "XLS"],
      output: ["JSON", "CSV", "XLSX"],
    },
    useCases: [
      "Developers cleaning API JSON responses and converting payloads to CSV/Excel",
      "Data analysts normalizing mixed Unix timestamps and date strings across reports",
      "Product and QA teams exporting structured JSON logs into shareable spreadsheets",
    ],
    relatedToolIds: ["svg-optimizer", "data-transfer", "qr-generator", "pdf-to-excel"],
    faqs: [
      {
        question: "What date formats does the converter detect automatically?",
        answer:
          "It scans fields for ISO 8601 strings, YYYY-MM-DD / DD-MM-YYYY strings, Unix timestamps (seconds and milliseconds), and Excel serial date numbers.",
      },
      {
        question: "Can I export formatted JSON as an Excel or CSV file?",
        answer:
          "Yes. Choose Flat (CSV) or Flat Table (Excel .xlsx) under Output Structure, click Convert, and download the spreadsheet.",
      },
    ],
  },
  {
    priority: 9,
    id: "data-transfer",
    num: "09",
    slug: "p2p-file-transfer",
    finalName: "P2P File Transfer",
    h1Title: "Online P2P File Transfer Tool",
    shortDesc: "Direct browser-to-browser WebRTC file sharing",
    landingDesc:
      "Send files directly between devices over peer-to-peer WebRTC with a quick pairing code or QR scan.",
    icon: "dataTransfer",
    color: "#84cc16",
    light: "#65a30d",
    rgb: "132, 204, 22",
    category: "Sharing",
    canonicalUrl: `${PRODUCTION_BASE_URL}/p2p-file-transfer`,
    metaTitle: "Online P2P File Transfer – Peer-to-Peer Sharing | Neepank",
    metaDescription:
      "Transfer files directly between devices online using browser peer-to-peer WebRTC connections and QR pairing without cloud storage.",
    primaryKeyword: "Online P2P File Transfer",
    alternativeNames: ["Data Transfer", "Peer-to-Peer File Sharing"],
    searchKeywords: [
      "Online file sharing",
      "P2P file transfer",
      "send files directly",
      "WebRTC file transfer",
      "device to device file transfer",
    ],
    howToSteps: [
      "On the sending device, enter your name, select one or more files, and click Create Transfer.",
      "Share the generated 6-digit pairing code or let the receiving device scan the pairing QR code.",
      "On the receiving device, enter the pairing code and request access to connect directly via WebRTC.",
      "Approve and transfer the files directly from browser to browser and click Download.",
    ],
    keyFeatures: [
      "Direct browser-to-browser WebRTC data channel transfer",
      "Quick 6-digit transfer code and scannable QR pairing",
      "Live progress bar for both sender and receiver during transfer",
      "Supports sending multiple files without creating an account",
    ],
    supportedFormats: {
      input: ["Any file type supported by your browser"],
      output: ["Original transferred files"],
    },
    useCases: [
      "Moving photos or documents quickly between a phone and a laptop on any browser",
      "Sharing assets directly with a teammate without uploading to third-party drives",
      "Sending multiple files cleanly in a live session using a pairing code",
    ],
    relatedToolIds: ["qr-generator", "pdf-converter", "extractor"],
    faqs: [
      {
        question: "Do both devices need to stay open during P2P File Transfer?",
        answer:
          "Yes. Because files stream directly between the sender and receiver browsers over WebRTC, both browser tabs should remain open until the transfer finishes.",
      },
      {
        question: "How does the receiver connect to my transfer?",
        answer:
          "The receiver enters the 6-digit code in the Receive panel or scans the generated QR link on their device.",
      },
    ],
  },
  {
    priority: 10,
    id: "mp4-to-gif",
    num: "10",
    slug: "mp4-to-gif-converter",
    finalName: "MP4 to GIF",
    h1Title: "Free Online MP4 to GIF Converter",
    shortDesc: "Convert trimmed video clips to animated GIFs",
    landingDesc:
      "Trim MP4, WebM, or MOV video segments, choose compression level and dimensions, and render animated GIFs.",
    icon: "mp4ToGif",
    color: "#8b5cf6",
    rgb: "139, 92, 246",
    category: "Video",
    canonicalUrl: `${PRODUCTION_BASE_URL}/mp4-to-gif-converter`,
    metaTitle: "MP4 to GIF Converter – Video to GIF Online | Neepank",
    metaDescription:
      "Convert MP4, WebM and supported video clips into animated GIFs online. Trim start and end times, resize dimensions and download cleanly.",
    primaryKeyword: "MP4 to GIF Converter",
    alternativeNames: ["Video to GIF", "Clip to GIF Maker"],
    searchKeywords: [
      "Video to GIF",
      "MP4 to GIF",
      "WebM to GIF",
      "MOV to GIF",
      "create animated GIF",
    ],
    howToSteps: [
      "Upload an MP4, WebM, OGG, or MOV video clip into the converter.",
      "Set the start time and end time for the exact clip segment you want to convert.",
      "Optionally adjust output width/height and compression quality level.",
      "Generate the animation preview and click Download GIF.",
    ],
    keyFeatures: [
      "Exact start-to-end clip trimming controls with live video preview",
      "Adjustable output resolution with optional aspect-ratio lock",
      "Compression presets to balance GIF visual smoothness and file size",
      "Instant GIF preview directly inside the stage before saving",
    ],
    supportedFormats: {
      input: ["MP4", "WebM", "OGG", "MOV", "M4V"],
      output: ["GIF"],
    },
    useCases: [
      "Turning product demo screen recordings into looping GIFs for documentation",
      "Creating short reaction or tutorial clips from MP4 videos for social posts",
      "Embedding lightweight animated previews in READMEs, blogs, and emails",
    ],
    relatedToolIds: ["format-converter", "shape-image", "photo-resizer"],
    faqs: [
      {
        question: "Can I convert only part of a video to a GIF?",
        answer:
          "Yes. Use the start and end time controls to select just the segment of your MP4 or video clip you want turned into an animated GIF.",
      },
      {
        question: "Which video file formats are accepted?",
        answer:
          "The converter accepts MP4, WebM, OGG, MOV, and other browser-playable video files.",
      },
    ],
  },
  {
    priority: 11,
    id: "color-palette",
    num: "11",
    slug: "color-palette-generator",
    finalName: "Color Palette Generator",
    h1Title: "Online Color Palette Generator",
    shortDesc: "Extract colors from images & test live UI previews",
    landingDesc:
      "Extract palettes from uploaded images, browse curated industry schemes, customize shades, and test live UI previews.",
    icon: "colorPalette",
    color: "#f43f5e",
    rgb: "244, 63, 94",
    category: "Design",
    canonicalUrl: `${PRODUCTION_BASE_URL}/color-palette-generator`,
    metaTitle: "Online Color Palette Generator from Images | Neepank",
    metaDescription:
      "Extract color palettes from images, explore curated color schemes and test palettes on live design previews directly in your browser.",
    primaryKeyword: "Online Color Palette Generator",
    alternativeNames: ["Color Palette", "Color Scheme Generator", "Image Color Picker"],
    searchKeywords: [
      "Color scheme generator",
      "extract colors from image",
      "palette generator",
      "UI color preview",
    ],
    howToSteps: [
      "Browse curated palettes, pick an industry preset, or switch to Image Extractor to sample colors from any image.",
      "Fine-tune individual swatch colors in the Custom Palette Editor.",
      "Preview your palette live on realistic UI and brand templates before copying color codes.",
    ],
    keyFeatures: [
      "Extract dominant color palettes directly from uploaded photos or artwork",
      "Curated palette library and industry-specific color recommendations",
      "Custom palette editor with live interactive website and brand previews",
      "Save favorite palettes locally in your browser for future projects",
    ],
    supportedFormats: {
      input: ["Image files for extraction (JPG, PNG, WebP, SVG)", "HEX color values"],
      output: ["Copyable HEX / CSS Color Values", "Saved Local Palettes"],
    },
    useCases: [
      "Designers sampling cohesive brand palettes from inspiration photography",
      "Developers testing UI contrast and theme accents on live page layouts",
      "Students and creators organizing colors for slides and posters",
    ],
    relatedToolIds: ["png-overlay", "presets", "image-to-css"],
    faqs: [
      {
        question: "Can I pull a color scheme from a photo or logo?",
        answer:
          "Yes. Open the Image Extractor tab inside Color Palette Generator and upload any image to extract its key colors.",
      },
      {
        question: "Can I test how my colors look on a website mockup?",
        answer:
          "Yes. Switch to the Live Design Preview view to see your active palette mapped onto SaaS and brand templates.",
      },
    ],
  },
  {
    priority: 12,
    id: "presets",
    num: "12",
    slug: "shape-presets",
    finalName: "Shape Presets",
    h1Title: "Image Shape & Aspect Ratio Presets",
    shortDesc: "11 ready-made crop shapes & social aspect ratios",
    landingDesc:
      "Apply 11 predefined shape and social aspect ratio presets (circles, squares, 16:9, stories, hexagons) with PNG export.",
    icon: "shapePresets",
    color: "#e8682f",
    rgb: "232, 104, 47",
    category: "Design",
    canonicalUrl: `${PRODUCTION_BASE_URL}/shape-presets`,
    metaTitle: "Image Shape Presets & Social Crop Layouts | Neepank",
    metaDescription:
      "Crop photos using ready-made circle, square, 16:9, story and social media shape presets directly in your browser with instant PNG export.",
    primaryKeyword: "Image Shape Presets",
    alternativeNames: ["Preset Shapes", "Social Aspect Ratio Crops"],
    searchKeywords: [
      "image shape presets",
      "circle avatar preset",
      "16:9 thumbnail crop",
      "story frame shape",
      "hexagon photo crop",
    ],
    howToSteps: [
      "Browse the 11 shape and aspect-ratio studios displayed in the workspace.",
      "Upload your photo directly into the preset studio card you want to use.",
      "Reposition or zoom inside the frame and click Download to export the PNG.",
    ],
    keyFeatures: [
      "11 ready-to-use geometry and social aspect-ratio presets",
      "Interactive pan and zoom inside each individual preset card",
      "Instant transparent PNG export per preset",
    ],
    supportedFormats: {
      input: ["JPG", "PNG", "WebP", "GIF", "SVG"],
      output: ["PNG"],
    },
    useCases: [
      "Creators preparing matching profile circles, banners, and story visuals",
      "Designers rapidly testing multiple geometric crops side by side",
    ],
    relatedToolIds: ["shape-image", "custom", "color-palette"],
    faqs: [
      {
        question: "How many presets are included in Shape Presets?",
        answer:
          "There are 11 predefined geometry and aspect-ratio studios covering circles, squares, widescreen 16:9, stories, badges, and hexagons.",
      },
    ],
  },
  {
    priority: 13,
    id: "svg-optimizer",
    num: "13",
    slug: "svg-optimizer",
    finalName: "SVG Optimizer",
    h1Title: "Online SVG Optimizer & Compressor",
    shortDesc: "Minify & clean SVG code in your browser",
    landingDesc:
      "Remove XML declarations, comments, metadata, and redundant decimals from SVG files and copy or download .min.svg.",
    icon: "svgOptimizer",
    color: "#10b981",
    light: "#059669",
    rgb: "16, 185, 129",
    category: "Developer",
    canonicalUrl: `${PRODUCTION_BASE_URL}/svg-optimizer`,
    metaTitle: "Online SVG Optimizer & Vector Compressor | Neepank",
    metaDescription:
      "Optimize and minify SVG files online by stripping XML declarations, comments, metadata and redundant decimals right inside your browser.",
    primaryKeyword: "Online SVG Optimizer",
    alternativeNames: ["SVG Compressor", "SVG Minifier"],
    searchKeywords: [
      "SVG compressor",
      "minify SVG",
      "clean SVG code",
      "reduce SVG size",
    ],
    howToSteps: [
      "Drop or select an .svg file from your computer.",
      "Inspect the original vs. optimized file size comparison and live SVG preview.",
      "Copy the cleaned SVG markup or download the optimized .min.svg file.",
    ],
    keyFeatures: [
      "Strips XML prologs, DOCTYPE tags, comments, metadata, titles, and empty groups",
      "Rounds floating-point path decimals cleanly to shrink SVG size",
      "Shows byte savings and allows copying code or downloading .min.svg",
    ],
    supportedFormats: {
      input: ["SVG"],
      output: ["Minified SVG (.min.svg)", "Clipboard SVG Markup"],
    },
    useCases: [
      "Front-end developers shrinking vector icons exported from Figma or Illustrator",
      "Web designers cleaning inline SVG code before embedding in React or HTML",
    ],
    relatedToolIds: ["png-overlay", "image-to-css", "color-palette"],
    faqs: [
      {
        question: "What does the SVG Optimizer remove?",
        answer:
          "It removes XML declarations, DOCTYPE headers, HTML comments, metadata/title/desc tags, empty elements, and rounds overly long coordinate decimals.",
      },
    ],
  },
  {
    priority: 14,
    id: "png-overlay",
    num: "14",
    slug: "icon-recolor",
    finalName: "Icon Recolor",
    h1Title: "Online Icon Recolor Tool",
    shortDesc: "Batch tint transparent PNG icons in any color",
    landingDesc:
      "Recolor multiple transparent PNG icons at once while preserving sharp edges and download individually or as ZIP.",
    icon: "pngColorOverlay",
    color: "#ec4899",
    rgb: "236, 72, 153",
    category: "Design",
    canonicalUrl: `${PRODUCTION_BASE_URL}/icon-recolor`,
    metaTitle: "Online Icon Recolor & Batch PNG Tint Tool | Neepank",
    metaDescription:
      "Change colors of multiple transparent PNG icons at once in your browser. Preview recolored icons and download individually or as a ZIP.",
    primaryKeyword: "Online Icon Recolor Tool",
    alternativeNames: ["PNG Color Overlay", "Batch Icon Color Changer"],
    searchKeywords: [
      "Change icon color",
      "recolor PNG icon",
      "tint PNG",
      "batch icon recolor",
    ],
    howToSteps: [
      "Drop or upload one or more transparent PNG icons.",
      "Pick any target brand color using the color picker or hex input.",
      "Preview every icon tinted live and download individually or together as a ZIP.",
    ],
    keyFeatures: [
      "Batch recolors multiple PNG icons simultaneously while keeping alpha transparency",
      "Live preview grid for checking crispness before exporting",
      "Single icon PNG download or Download All (ZIP) export",
    ],
    supportedFormats: {
      input: ["PNG (recommended transparent)", "JPG", "WebP"],
      output: ["Recolored PNG", "ZIP Archive (batch)"],
    },
    useCases: [
      "Designers updating black or white UI icon packs to match brand palettes",
      "Presenters adapting downloaded icons to dark or light slide themes",
    ],
    relatedToolIds: ["color-palette", "svg-optimizer", "image-to-css"],
    faqs: [
      {
        question: "Does Icon Recolor keep transparent backgrounds?",
        answer:
          "Yes. Only opaque icon pixels are tinted with your selected color while transparent pixels remain transparent.",
      },
    ],
  },
  {
    priority: 15,
    id: "custom",
    num: "15",
    slug: "custom-shapes",
    finalName: "Custom Shape Generator",
    h1Title: "Online Custom Shape Generator",
    shortDesc: "Create custom corner & diagonal image shapes",
    landingDesc:
      "Build custom geometric image masks with adjustable corner radii, diagonal corner strategies, pan, and zoom.",
    icon: "customShapes",
    color: "#3b82f6",
    rgb: "59, 130, 246",
    category: "Design",
    canonicalUrl: `${PRODUCTION_BASE_URL}/custom-shapes`,
    metaTitle: "Online Custom Shape Generator for Images | Neepank",
    metaDescription:
      "Design custom corner and diagonal clipped shapes for images with adjustable zoom, pan and dimensions, then export PNGs directly in browser.",
    primaryKeyword: "Online Custom Shape Generator",
    alternativeNames: ["Custom Shapes", "Geometric Image Masker"],
    searchKeywords: [
      "custom shape generator",
      "diagonal corner image",
      "custom photo geometry",
    ],
    howToSteps: [
      "Choose a diagonal corner strategy, corner radii, size, and background fill.",
      "Upload an image to frame inside your custom geometry (or export the solid shape).",
      "Drag to position, scroll to zoom, and export your custom shape as a PNG.",
    ],
    keyFeatures: [
      "Diagonal corner clipping strategies (TL+BR or TR+BL) with independent radii",
      "Supports transparent, solid color, or uploaded photo fills",
      "Interactive canvas pan and zoom with crisp PNG export",
    ],
    supportedFormats: {
      input: ["Optional Photo (JPG, PNG, WebP, GIF, SVG)"],
      output: ["PNG"],
    },
    useCases: [
      "UI designers crafting asymmetric hero cards and diagonal showcase badges",
      "Creators generating geometric masks for thumbnails and graphics",
    ],
    relatedToolIds: ["presets", "shape-image", "image-to-css"],
    faqs: [
      {
        question: "Can I use Custom Shape Generator with or without a photo?",
        answer:
          "Yes. You can upload an image to clip inside the geometry or export a standalone colored geometric PNG shape.",
      },
    ],
  },
  {
    priority: 16,
    id: "image-to-css",
    num: "16",
    slug: "image-to-css-converter",
    finalName: "Image to CSS",
    h1Title: "Image to CSS Converter",
    shortDesc: "Convert images & icons into CSS clip-path or SVG",
    landingDesc:
      "Trace PNG, JPG, or SVG artwork into CSS clip-path polygons, CSS paths, mask templates, or SVG code in your browser.",
    icon: "imageToCss",
    color: "#8b5cf6",
    rgb: "139, 92, 246",
    category: "Developer",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-to-css-converter`,
    metaTitle: "Image to CSS Converter – Clip-Path & SVG | Neepank",
    metaDescription:
      "Trace icons and artwork into CSS clip-path polygons, paths, CSS masks or SVG code in your browser and copy or download the CSS snippet.",
    primaryKeyword: "Image to CSS Converter",
    alternativeNames: ["CSS Shape Generator", "Image to Clip-Path"],
    searchKeywords: [
      "Image to CSS",
      "CSS clip-path generator",
      "PNG to CSS polygon",
      "SVG to CSS path",
    ],
    howToSteps: [
      "Upload a PNG, JPG, or SVG shape/icon image.",
      "Pick an output mode (CSS Polygon clip-path, CSS Path clip-path, CSS Mask, SVG, or HTML+CSS).",
      "Tune dimensions, fill color, and trace complexity with live preview.",
      "Copy the generated CSS snippet or download the .css file.",
    ],
    keyFeatures: [
      "Traces raster silhouettes into CSS clip-path polygon() or path() rules",
      "Generates CSS Mask, standalone SVG, and HTML+CSS snippets",
      "Live preview stage with background removal and trace complexity slider",
    ],
    supportedFormats: {
      input: ["PNG", "JPG", "JPEG", "SVG"],
      output: ["CSS (.css)", "SVG Markup", "HTML + CSS"],
    },
    useCases: [
      "Front-end developers creating lightweight CSS clip-path shapes from brand marks",
      "UI engineers converting silhouette icons into copyable stylesheet snippets",
    ],
    relatedToolIds: ["svg-optimizer", "custom", "color-palette"],
    faqs: [
      {
        question: "What CSS output formats does Image to CSS generate?",
        answer:
          "It generates CSS clip-path polygon(), CSS clip-path path(), CSS mask-image templates, SVG markup, and combined HTML+CSS code.",
      },
    ],
  },
  {
    priority: 17,
    id: "pdf-to-excel",
    num: "17",
    slug: "pdf-to-excel",
    finalName: "PDF to Excel",
    h1Title: "Free Online PDF to Excel Converter",
    shortDesc: "Convert PDF tables into Excel (.xlsx) & CSV sheets",
    landingDesc:
      "Extract text and table structures from PDF files by row and column position into multi-sheet Excel (.xlsx) or CSV files right in your browser.",
    icon: "pdfToExcel",
    color: "#22c55e",
    light: "#16a34a",
    rgb: "34, 197, 94",
    category: "PDF",
    canonicalUrl: `${PRODUCTION_BASE_URL}/pdf-to-excel`,
    metaTitle: "PDF to Excel Converter – Convert PDF Tables to Excel Free | Neepank",
    metaDescription:
      "Convert PDF tables to Excel (.xlsx) and CSV files free online. Preview one sheet per PDF page, select page ranges, and convert 100% locally in your browser.",
    primaryKeyword: "PDF to Excel Converter",
    alternativeNames: [
      "PDF to XLSX",
      "PDF Table Extractor",
      "PDF to Spreadsheet",
      "PDF to CSV",
    ],
    searchKeywords: [
      "PDF to Excel",
      "PDF to XLSX",
      "PDF to CSV",
      "Convert PDF table to Excel",
      "Extract table from PDF",
      "PDF spreadsheet converter",
      "PDF table to spreadsheet",
    ],
    howToSteps: [
      "Upload or drop one PDF (.pdf) file into the upload zone. Processed in your browser — your PDF is not uploaded anywhere.",
      "Review the live spreadsheet preview tabs (one sheet per PDF page) detected by row and column coordinates.",
      "Optionally choose Specific Pages (e.g. 1-3, 5) under Page Selection and toggle plain numeric cell formatting.",
      "Click Download Excel (.xlsx) for a multi-sheet Excel workbook or Download CSV (.csv) for the active sheet.",
    ],
    keyFeatures: [
      "100% browser-based extraction — files never leave your device or touch a server",
      "Row and column coordinate clustering keeps blank cells aligned under their matching columns",
      "Interactive sheet preview tabs before download with one Excel sheet per selected PDF page",
      "All-pages or custom page range selection (e.g. 1-3, 5) plus .xlsx and .csv export",
      "Detects scanned or image-only PDFs and guides you to Image to Text (OCR) instead of exporting an empty file",
    ],
    supportedFormats: {
      input: ["PDF (.pdf) with selectable text/tables"],
      output: ["Excel (.xlsx)", "CSV (.csv)"],
    },
    useCases: [
      "Accountants and businesses converting invoices, statements, and expense reports into Excel spreadsheets",
      "Students and researchers extracting published data tables from PDF reports for analysis",
      "Operations teams pulling structured lists and schedules out of multi-page PDF documents",
    ],
    relatedToolIds: ["pdf-converter", "extractor", "ocr", "json-date", "pdf-to-word"],
    faqs: [
      {
        question: "Is my PDF uploaded to any server during conversion?",
        answer:
          "No. Everything runs 100% locally in your web browser using PDF.js and SheetJS. Your PDF file is never uploaded to any server or third-party API.",
      },
      {
        question: "Does PDF to Excel create separate sheets for multi-page PDFs?",
        answer:
          "Yes. When downloading an Excel (.xlsx) workbook, each selected PDF page becomes its own named worksheet (Page 1, Page 2, and so on) matching the preview tabs.",
      },
      {
        question: "What happens if I upload a scanned or image-only PDF?",
        answer:
          "If a PDF contains only scanned images with no selectable text, the converter blocks empty downloads and provides a direct link to Neepank's Image to Text (OCR) tool.",
      },
      {
        question: "Can I convert only specific pages of a PDF?",
        answer:
          "Yes. After loading your PDF, switch Page Selection to Specific Pages, enter page numbers or ranges such as 1-3, 5, and click Apply.",
      },
    ],
  },
  {
    priority: 18,
    id: "pdf-to-word",
    num: "18",
    slug: "pdf-to-word",
    finalName: "PDF to Word",
    h1Title: "Free Online PDF to Word Converter",
    shortDesc: "Convert PDF files into editable Word (.docx) documents",
    landingDesc:
      "Convert PDF pages into editable Word (.docx) files in your browser while preserving headings, paragraphs, lists, tables, and two-column reading order.",
    icon: "pdfToWord",
    color: "#3b82f6",
    light: "#2563eb",
    rgb: "59, 130, 246",
    category: "PDF",
    canonicalUrl: `${PRODUCTION_BASE_URL}/pdf-to-word`,
    metaTitle: "PDF to Word Converter – Convert PDF to Editable Word Free | Neepank",
    metaDescription:
      "Convert PDF to editable Word (.docx) files free online in your browser. Preserves headings, lists, tables, and two-column reading order with zero file uploads.",
    primaryKeyword: "PDF to Word Converter",
    alternativeNames: [
      "PDF to DOCX",
      "Convert PDF to Editable Word",
      "PDF to DOC",
      "Free PDF to Word Converter",
    ],
    searchKeywords: [
      "PDF to Word",
      "PDF to DOCX",
      "Convert PDF to Word",
      "PDF to editable Word",
      "PDF to Word free",
      "PDF document converter",
    ],
    howToSteps: [
      "Drop a PDF (.pdf) file or click Choose PDF File to open it locally. Processed in your browser — your PDF is not uploaded anywhere.",
      "Review the reconstructed document preview (headings, paragraphs, bold/italic text, lists, tables, and two-column reading order).",
      "Optionally switch Page Range to Select Pages (e.g. 1-3, 5) or toggle page breaks between PDF pages.",
      "Click Download Word (.docx) to save the editable Word document directly to your device.",
    ],
    keyFeatures: [
      "100% browser-based conversion — works offline once loaded and never uploads your PDF",
      "Reconstructs headings, paragraphs, bold/italic styling, and bullet or numbered lists",
      "Detects two-column layouts by X-coordinates so left and right columns stay in clean reading order",
      "Converts detected structured PDF tables into editable Word (.docx) tables",
      "Supports all-pages or custom page ranges plus explicit scanned-PDF OCR guidance",
    ],
    supportedFormats: {
      input: ["PDF (.pdf) with selectable text layer"],
      output: ["Word Document (.docx)"],
    },
    useCases: [
      "Students and researchers editing text, notes, and references from digital PDF papers",
      "Professionals updating contracts, proposals, reports, and resumes into Word (.docx)",
      "Businesses converting two-column articles and PDF data tables for Word or Google Docs editing",
    ],
    relatedToolIds: ["pdf-to-excel", "pdf-converter", "ocr"],
    faqs: [
      {
        question: "Is PDF to Word Converter free to use?",
        answer:
          "Yes. PDF to Word runs completely free in your browser with no account, watermark, or daily conversion limits.",
      },
      {
        question: "Is my PDF file uploaded to any server?",
        answer:
          "No. Everything runs 100% locally in your web browser using PDF.js and docx. Your PDF never leaves your device, and conversion keeps working even if your internet disconnects after the page loads.",
      },
      {
        question: "What happens if I upload a scanned or image-only PDF?",
        answer:
          "If a PDF has no selectable text layer, the tool detects that immediately, blocks empty exports, and directs you to Neepank's Image to Text (OCR) tool (/image-to-text-ocr) first.",
      },
      {
        question: "What are the formatting limits of PDF to Word conversion?",
        answer:
          "Complex magazine layouts, exact custom fonts, and images-in-place may not reproduce perfectly; the output is editable text with structure (headings, paragraphs, lists, two-column order, and detected tables), not a pixel-perfect visual replica.",
      },
    ],
  },
];

export const TOOLS_BY_ID: Record<string, ToolRegistryEntry> = Object.fromEntries(
  TOOLS_REGISTRY.map((tool) => [tool.id, tool])
);

export const TOOLS_BY_SLUG: Record<string, ToolRegistryEntry> = Object.fromEntries(
  TOOLS_REGISTRY.map((tool) => [tool.slug, tool])
);

export const POPULAR_TOOLS: ToolRegistryEntry[] = POPULAR_TOOL_IDS.map(
  (id) => TOOLS_BY_ID[id]
).filter(Boolean);

/**
 * Legacy slug/ID aliases that resolve cleanly to a final tool entry.
 */
export const LEGACY_TOOL_ALIASES: Record<string, string> = {
  "pdf-ppt-doc-to-image": "extractor",
  "image-converter": "format-converter",
};

export function resolveToolByIdOrSlug(value: string): ToolRegistryEntry | undefined {
  if (TOOLS_BY_ID[value]) return TOOLS_BY_ID[value];
  if (TOOLS_BY_SLUG[value]) return TOOLS_BY_SLUG[value];
  const aliasId = LEGACY_TOOL_ALIASES[value];
  return aliasId ? TOOLS_BY_ID[aliasId] : undefined;
}

/**
 * Smart client-side search ranking:
 * Matches tool name, alternative names, descriptions, categories, and verified keywords.
 * Ranks exact/startsWith name matches and keyword hits ahead of description-only matches.
 */
export function searchTools(
  tools: ToolRegistryEntry[],
  rawQuery: string
): ToolRegistryEntry[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return tools;

  const scored: Array<{ tool: ToolRegistryEntry; score: number }> = [];

  for (const tool of tools) {
    const name = tool.finalName.toLowerCase();
    const cat = tool.category.toLowerCase();
    const desc = `${tool.shortDesc} ${tool.landingDesc}`.toLowerCase();
    const altNames = tool.alternativeNames.map((a) => a.toLowerCase());
    const keywords = tool.searchKeywords.map((k) => k.toLowerCase());

    let score = 0;

    if (name === q || keywords.includes(q) || altNames.includes(q)) {
      score = 100;
    } else if (name.startsWith(q)) {
      score = 90;
    } else if (keywords.some((k) => k.includes(q)) || altNames.some((a) => a.includes(q))) {
      score = 80;
    } else if (name.includes(q)) {
      score = 70;
    } else if (cat.includes(q)) {
      score = 55;
    } else if (desc.includes(q)) {
      score = 40;
    } else {
      // Token-based partial match for multi-word queries like "resize 20 kb"
      const tokens = q.split(/\s+/).filter(Boolean);
      const haystack = `${name} ${altNames.join(" ")} ${keywords.join(" ")} ${cat} ${desc}`;
      if (tokens.length > 1 && tokens.every((tok) => haystack.includes(tok))) {
        score = 60;
      }
    }

    if (score > 0) {
      scored.push({ tool, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.tool.priority - b.tool.priority;
  });

  return scored.map((s) => s.tool);
}
