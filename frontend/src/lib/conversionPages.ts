import { PRODUCTION_BASE_URL, ToolFaqItem } from "./toolsRegistry";

export interface ConversionLandingEntry {
  slug: string;
  toolId: string;
  finalName: string;
  h1Title: string;
  shortDesc: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  primaryKeyword: string;
  howToSteps: string[];
  keyFeatures: string[];
  supportedFormats: {
    input: string[];
    output: string[];
  };
  useCases: string[];
  relatedConversionSlugs: string[];
  faqs: ToolFaqItem[];
}

export const CONVERSION_PAGES: ConversionLandingEntry[] = [
  {
    slug: "jpg-to-pdf",
    toolId: "pdf-converter",
    finalName: "JPG to PDF",
    h1Title: "Free Online JPG to PDF Converter",
    shortDesc: "Convert one or multiple JPG photos into PDF",
    metaTitle: "JPG to PDF Converter – Convert JPG Photos to PDF | Neepank",
    metaDescription:
      "Convert JPG and JPEG photos into a single PDF document online with drag-and-drop page ordering, A4 or Fit sizing and instant download.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/jpg-to-pdf`,
    primaryKeyword: "JPG to PDF",
    howToSteps: [
      "Upload or drop one or more JPG or JPEG files into the Image to PDF workspace above.",
      "Drag image cards to arrange the exact page sequence.",
      "Select page size (Fit, A4, or Letter), orientation, margin, and quality or target MB size.",
      "Click Generate & Download PDF to save your combined JPG-to-PDF document.",
    ],
    keyFeatures: [
      "Combine single or multiple JPG/JPEG images into one PDF file",
      "Reorder pages visually before generating the PDF",
      "Control output file size via quality slider or target MB limit",
    ],
    supportedFormats: {
      input: ["JPG", "JPEG"],
      output: ["PDF"],
    },
    useCases: [
      "Merging camera photos of handwritten notes or forms into a single PDF submission",
      "Converting JPEG scans of ID cards, bills, or certificates for email or portals",
    ],
    relatedConversionSlugs: ["png-to-pdf", "jpg-to-png", "resize-photo-to-50kb"],
    faqs: [
      {
        question: "Can I merge multiple JPG images into one PDF?",
        answer:
          "Yes. Upload multiple JPG or JPEG images, drag to order them, and export them together as one multi-page PDF.",
      },
      {
        question: "Does this also work with .jpeg files?",
        answer:
          "Yes. Both .jpg and .jpeg extensions are supported identically.",
      },
    ],
  },
  {
    slug: "png-to-pdf",
    toolId: "pdf-converter",
    finalName: "PNG to PDF",
    h1Title: "Free Online PNG to PDF Converter",
    shortDesc: "Turn PNG screenshots and graphics into PDF",
    metaTitle: "PNG to PDF Converter Online – Screenshots to PDF | Neepank",
    metaDescription:
      "Convert PNG screenshots, diagrams and graphics into clean PDF pages online with custom margins, A4/Letter formatting and instant PDF export.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/png-to-pdf`,
    primaryKeyword: "PNG to PDF",
    howToSteps: [
      "Drop your PNG screenshots or graphics into the upload area above.",
      "Arrange the order of your PNG pages by dragging the preview cards.",
      "Choose A4, Letter, or Fit page dimensions and set margins or quality.",
      "Click Generate & Download PDF to save your document.",
    ],
    keyFeatures: [
      "Preserves sharp edges of PNG screenshots, UI mocks, and diagrams",
      "Batch multiple PNG files into an ordered multi-page PDF",
      "Fit-to-image or standard A4/Letter page layouts",
    ],
    supportedFormats: {
      input: ["PNG"],
      output: ["PDF"],
    },
    useCases: [
      "Saving web receipts, confirmation screenshots, or software mockups as PDFs",
      "Compiling PNG slide exports or design boards into a shareable document",
    ],
    relatedConversionSlugs: ["jpg-to-pdf", "png-to-jpg", "screenshot-to-text"],
    faqs: [
      {
        question: "Can I keep exact PNG dimensions in the PDF?",
        answer:
          "Yes. Select the Fit page size option so each PDF page matches the exact dimensions of your PNG image.",
      },
    ],
  },
  {
    slug: "jpg-to-png",
    toolId: "format-converter",
    finalName: "JPG to PNG",
    h1Title: "Online JPG to PNG Converter",
    shortDesc: "Convert JPG & JPEG images into lossless PNG",
    metaTitle: "JPG to PNG Converter Online – Batch Convert | Neepank",
    metaDescription:
      "Convert JPG and JPEG photos into crisp PNG images directly in your browser. Batch process multiple files and optionally resize dimensions.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/jpg-to-png`,
    primaryKeyword: "JPG to PNG",
    howToSteps: [
      "Upload one or more JPG/JPEG images into the Image Format Converter above.",
      "Select PNG as the Output Format.",
      "Optionally specify custom width or height pixels with aspect-ratio lock.",
      "Click Convert & Download to save your PNG file (or ZIP for multiple files).",
    ],
    keyFeatures: [
      "Lossless PNG encoding straight from JPG/JPEG inputs",
      "Batch conversion with automatic ZIP packaging",
      "Optional pixel dimension resizing during conversion",
    ],
    supportedFormats: {
      input: ["JPG", "JPEG"],
      output: ["PNG", "ZIP (batch)"],
    },
    useCases: [
      "Preparing JPG graphics for design software that works best with PNG files",
      "Standardizing mixed image uploads into PNG assets",
    ],
    relatedConversionSlugs: ["png-to-jpg", "webp-to-png", "jpg-to-pdf"],
    faqs: [
      {
        question: "Can I convert multiple JPG files to PNG together?",
        answer:
          "Yes. Upload multiple JPG files, choose PNG, and download all converted PNGs in a single ZIP archive.",
      },
    ],
  },
  {
    slug: "png-to-jpg",
    toolId: "format-converter",
    finalName: "PNG to JPG",
    h1Title: "Online PNG to JPG Converter",
    shortDesc: "Convert PNG images into lightweight JPG files",
    metaTitle: "PNG to JPG Converter Online with Quality Control | Neepank",
    metaDescription:
      "Convert PNG screenshots and graphics into smaller JPG images online. Pick a background fill color, set quality or target KB and download.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/png-to-jpg`,
    primaryKeyword: "PNG to JPG",
    howToSteps: [
      "Drop or choose your PNG files in the converter above.",
      "Select JPG as the Output Format and choose a background color for transparent regions.",
      "Adjust manual quality (%) or set an approximate target size in KB.",
      "Click Convert & Download to save your JPG images.",
    ],
    keyFeatures: [
      "Custom background fill color for transparent PNG areas",
      "Manual quality slider and approximate KB target compression",
      "Batch PNG-to-JPG export via ZIP download",
    ],
    supportedFormats: {
      input: ["PNG"],
      output: ["JPG", "ZIP (batch)"],
    },
    useCases: [
      "Shrinking large PNG screenshots into compact JPGs for forms and email",
      "Converting transparent PNG logos onto a white background for portal uploads",
    ],
    relatedConversionSlugs: ["jpg-to-png", "webp-to-jpg", "resize-photo-to-50kb"],
    faqs: [
      {
        question: "What color fills transparent PNG areas when converting to JPG?",
        answer:
          "White (#FFFFFF) is selected by default, and you can pick any custom background color using the Background picker.",
      },
    ],
  },
  {
    slug: "webp-to-jpg",
    toolId: "format-converter",
    finalName: "WebP to JPG",
    h1Title: "Online WebP to JPG Converter",
    shortDesc: "Convert WebP web images to standard JPG",
    metaTitle: "WebP to JPG Converter Online – Fast Browser Tool | Neepank",
    metaDescription:
      "Convert WebP images into widely supported JPG files directly in your browser with quality control, resizing and batch ZIP download.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/webp-to-jpg`,
    primaryKeyword: "WebP to JPG",
    howToSteps: [
      "Upload one or more .webp images into the converter.",
      "Select JPG under Output Format and adjust quality or resize options if needed.",
      "Click Convert & Download to save compatible JPG files.",
    ],
    keyFeatures: [
      "Converts web-saved WebP files into universal JPG photos",
      "Adjustable JPG quality and custom pixel resizing",
      "Batch ZIP export when converting multiple WebP images",
    ],
    supportedFormats: {
      input: ["WebP"],
      output: ["JPG", "ZIP (batch)"],
    },
    useCases: [
      "Opening images saved from modern browsers in older document editors or portals",
      "Converting WebP product visuals to JPG for forms and print layouts",
    ],
    relatedConversionSlugs: ["webp-to-png", "png-to-jpg", "jpg-to-pdf"],
    faqs: [
      {
        question: "Why convert WebP to JPG?",
        answer:
          "Some document portals, legacy image viewers, and application forms require .jpg uploads and reject .webp files.",
      },
    ],
  },
  {
    slug: "webp-to-png",
    toolId: "format-converter",
    finalName: "WebP to PNG",
    h1Title: "Online WebP to PNG Converter",
    shortDesc: "Convert WebP files to transparent-friendly PNG",
    metaTitle: "WebP to PNG Converter Online – Keep Transparency | Neepank",
    metaDescription:
      "Convert WebP graphics and transparent stickers into PNG files directly inside your browser with optional resizing and batch export.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/webp-to-png`,
    primaryKeyword: "WebP to PNG",
    howToSteps: [
      "Drop your .webp files into the converter above.",
      "Keep PNG selected as the Output Format.",
      "Click Convert & Download to export crisp PNG files.",
    ],
    keyFeatures: [
      "Preserves transparent alpha channels from WebP graphics",
      "Supports single and batch WebP-to-PNG conversions",
      "Optional pixel width and height resizing",
    ],
    supportedFormats: {
      input: ["WebP"],
      output: ["PNG", "ZIP (batch)"],
    },
    useCases: [
      "Converting transparent WebP icons and assets into editable PNG files",
      "Preparing web graphics for PowerPoint, Word, and design suites",
    ],
    relatedConversionSlugs: ["webp-to-jpg", "jpg-to-png", "png-to-pdf"],
    faqs: [
      {
        question: "Does WebP to PNG preserve transparent backgrounds?",
        answer:
          "Yes. PNG supports alpha transparency, keeping transparent WebP regions intact.",
      },
    ],
  },
  {
    slug: "heic-to-jpg",
    toolId: "format-converter",
    finalName: "HEIC to JPG",
    h1Title: "Online HEIC to JPG Converter",
    shortDesc: "Convert iPhone HEIC & HEIF photos to JPG",
    metaTitle: "HEIC to JPG Converter Online – Convert iPhone Photos | Neepank",
    metaDescription:
      "Convert Apple iPhone HEIC and HEIF photos into standard JPG images directly inside your web browser with batch ZIP download.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/heic-to-jpg`,
    primaryKeyword: "HEIC to JPG",
    howToSteps: [
      "Upload or drag .heic or .heif photos into the Image Format Converter above.",
      "Select JPG as the Output Format (or choose PNG/WebP).",
      "Adjust quality or target size if desired, then click Convert & Download.",
    ],
    keyFeatures: [
      "Browser-based HEIC and HEIF decoding without desktop software",
      "Batch converts multiple iPhone photos with ZIP archive download",
      "Includes optional resizing and JPG quality controls",
    ],
    supportedFormats: {
      input: ["HEIC", "HEIF"],
      output: ["JPG", "PNG", "WebP", "ZIP (batch)"],
    },
    useCases: [
      "Converting iPhone camera photos for Windows PCs, Android devices, and job forms",
      "Making HEIC photos compatible with standard web uploads and CMS tools",
    ],
    relatedConversionSlugs: ["jpg-to-pdf", "resize-photo-to-50kb", "jpg-to-png"],
    faqs: [
      {
        question: "Can I convert multiple HEIC photos at once?",
        answer:
          "Yes. Upload multiple .heic or .heif files together and download the converted JPGs in a ZIP package.",
      },
    ],
  },
  {
    slug: "screenshot-to-text",
    toolId: "ocr",
    finalName: "Screenshot to Text",
    h1Title: "Screenshot to Text Converter (Online OCR)",
    shortDesc: "Extract copyable text from screenshots with OCR",
    metaTitle: "Screenshot to Text Converter – Free Online OCR | Neepank",
    metaDescription:
      "Extract editable text from screenshots, slides and video frames using full-image or region-crop OCR directly in your browser.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/screenshot-to-text`,
    primaryKeyword: "Screenshot to Text",
    howToSteps: [
      "Upload your screenshot using Full Scan or Crop Mode in the OCR workspace above.",
      "In Crop Mode, drag a box around the exact text area and click Extract From Selected Area.",
      "Copy the recognized text from the output box with one click.",
    ],
    keyFeatures: [
      "Full-image scan plus Crop Mode for isolating text in busy screenshots",
      "Interactive zoomable stage to highlight small paragraphs or code snippets",
      "Editable result textarea with instant Copy button",
    ],
    supportedFormats: {
      input: ["PNG", "JPG", "JPEG", "WebP", "BMP"],
      output: ["Editable Text (Clipboard)"],
    },
    useCases: [
      "Grabbing error messages, quotes, or table text from non-selectable screenshots",
      "Transcribing presentation slides from recorded meetings or lectures",
    ],
    relatedConversionSlugs: ["extract-images-from-pdf", "png-to-pdf", "jpg-to-pdf"],
    faqs: [
      {
        question: "How do I scan only one section of a screenshot?",
        answer:
          "Switch to Crop Mode in the panel, draw a box over the text you want, and click Extract From Selected Area.",
      },
    ],
  },
  {
    slug: "resize-signature-to-20kb",
    toolId: "photo-resizer",
    finalName: "Resize Signature to 20 KB",
    h1Title: "Resize Signature to 20 KB Online",
    shortDesc: "Compress signature scans to 20 KB & 140×60 px",
    metaTitle: "Resize Signature to 20 KB Online for Forms | Neepank",
    metaDescription:
      "Resize and compress scanned signatures to 20 KB or 10 KB with quick Signature (140×60) dimensions for exam and recruitment portals.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/resize-signature-to-20kb`,
    primaryKeyword: "Resize Signature to 20 KB",
    howToSteps: [
      "Switch to Signature mode in Resizer Settings (defaults target file size to 20 KB).",
      "Upload your JPG, PNG, or WebP signature scan.",
      "Optionally click the Signature (140×60) pixel shortcut or keep original dimensions.",
      "Click Compress and then Download the resized signature image.",
    ],
    keyFeatures: [
      "Signature mode pre-configured to 20 KB target size",
      "One-click 10 KB / 20 KB presets and Signature (140×60) px dimensions",
      "Preview final compressed file size and dimensions before downloading",
    ],
    supportedFormats: {
      input: ["JPG", "JPEG", "PNG", "WebP"],
      output: ["JPG", "PNG", "WebP"],
    },
    useCases: [
      "Preparing handwritten signature uploads for government, banking, and SSC/UPSC/exam portals",
      "Meeting strict 10 KB–20 KB file limits on job application websites",
    ],
    relatedConversionSlugs: ["resize-photo-to-50kb", "resize-photo-to-100kb", "png-to-jpg"],
    faqs: [
      {
        question: "What dimensions are best for a 20 KB signature?",
        answer:
          "Many portals specify 140×60 pixels or similar wide ratios—you can apply 140×60 with one click or enter your form's exact pixel size.",
      },
    ],
  },
  {
    slug: "resize-photo-to-50kb",
    toolId: "photo-resizer",
    finalName: "Resize Photo to 50 KB",
    h1Title: "Resize Photo to 50 KB Online",
    shortDesc: "Compress passport photos to under 50 KB",
    metaTitle: "Resize Photo to 50 KB Online – Passport & Exam Forms | Neepank",
    metaDescription:
      "Compress and resize passport photos to 50 KB or 20 KB with Passport (200×230) pixel presets and background fill options for online forms.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/resize-photo-to-50kb`,
    primaryKeyword: "Resize Photo to 50 KB",
    howToSteps: [
      "Keep Photo mode selected (target size defaults to 50 KB).",
      "Upload your portrait photo (JPG, PNG, or WebP).",
      "Optionally select Passport (200×230) or enter custom pixels and choose a background fill if uploading transparent PNG.",
      "Click Compress and download the under-50 KB photo.",
    ],
    keyFeatures: [
      "Defaults to 50 KB in Photo mode with 10/20/50/100 KB buttons",
      "Includes Passport (200×230) pixel preset and aspect-ratio lock",
      "Shows final compressed KB size and pixel dimensions",
    ],
    supportedFormats: {
      input: ["JPG", "JPEG", "PNG", "WebP"],
      output: ["JPG", "PNG", "WebP"],
    },
    useCases: [
      "Uploading passport photographs to university, scholarship, and recruitment forms",
      "Meeting 50 KB image limits without blurry distortion",
    ],
    relatedConversionSlugs: ["resize-signature-to-20kb", "resize-photo-to-100kb", "heic-to-jpg"],
    faqs: [
      {
        question: "How close to 50 KB will my compressed photo be?",
        answer:
          "The resizer targets at or below your 50 KB maximum limit and prints the exact resulting size before you download.",
      },
    ],
  },
  {
    slug: "resize-photo-to-100kb",
    toolId: "photo-resizer",
    finalName: "Resize Photo to 100 KB",
    h1Title: "Resize Photo to 100 KB Online",
    shortDesc: "Compress ID and document photos to 100 KB",
    metaTitle: "Resize Photo to 100 KB Online for Application Forms | Neepank",
    metaDescription:
      "Reduce photos and document images to under 100 KB online with custom width/height resizing and instant browser download.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/resize-photo-to-100kb`,
    primaryKeyword: "Resize Photo to 100 KB",
    howToSteps: [
      "Upload your image file in Photo mode above.",
      "Click the 100 KB preset button under Target File Size (Max).",
      "Adjust width and height pixels if required, then click Compress and Download.",
    ],
    keyFeatures: [
      "One-click 100 KB target size preset",
      "Custom width/height resize with aspect-ratio lock",
      "Immediate side-by-side output verification before saving",
    ],
    supportedFormats: {
      input: ["JPG", "JPEG", "PNG", "WebP"],
      output: ["JPG", "PNG", "WebP"],
    },
    useCases: [
      "Compressing scanned ID cards, certificates, or headshots for 100 KB portal limits",
      "Reducing portrait image weights for profile uploads",
    ],
    relatedConversionSlugs: ["resize-photo-to-50kb", "resize-signature-to-20kb", "jpg-to-pdf"],
    faqs: [
      {
        question: "Can I keep my original dimensions while resizing to 100 KB?",
        answer:
          "Yes. Click Original Size or leave custom width/height unchanged and click Compress to reduce file size toward 100 KB.",
      },
    ],
  },
  {
    slug: "pdf-to-image",
    toolId: "extractor",
    finalName: "PDF to Image",
    h1Title: "Free Online PDF to Image Converter",
    shortDesc: "Convert PDF pages into high-resolution PNG or JPG images",
    metaTitle: "PDF to Image Converter Online – Save PDF as PNG & JPG | Neepank",
    metaDescription:
      "Convert PDF pages into crisp PNG or JPG images directly in your browser. Preview every rendered page and download individually or as a ZIP archive.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/pdf-to-image`,
    primaryKeyword: "PDF to Image",
    howToSteps: [
      "Upload or drop a .pdf file into the Source Document panel above.",
      "Under PDF Extraction Settings, select PNG (Lossless Quality) or JPG (Smaller Size).",
      "Inspect every rendered PDF page inside the Extracted Asset Gallery.",
      "Download single page images or click Download All as ZIP.",
    ],
    keyFeatures: [
      "Renders multi-page PDF documents into 2x-resolution image files in your browser",
      "Supports choosing lossless PNG or compact JPG page output",
      "Per-page visual gallery with single file and bulk ZIP archive download",
    ],
    supportedFormats: {
      input: ["PDF (.pdf)", "PPTX", "DOCX"],
      output: ["PNG", "JPG", "ZIP Archive"],
    },
    useCases: [
      "Turning PDF slides, handouts, or flyers into shareable images for social apps and presentations",
      "Saving individual brochure or receipt PDF pages as standard picture files",
    ],
    relatedConversionSlugs: ["pdf-to-jpg", "pdf-to-png", "extract-images-from-pdf"],
    faqs: [
      {
        question: "What image formats can I convert a PDF into?",
        answer:
          "You can choose either PNG (Lossless Quality) or JPG (Smaller Size) under PDF Extraction Settings before uploading your PDF.",
      },
      {
        question: "Can I convert a multi-page PDF and download all images together?",
        answer:
          "Yes. Every page is rendered into its own image in the gallery, and you can either download individual pages or export all pages together with Download All as ZIP.",
      },
    ],
  },
  {
    slug: "pdf-to-jpg",
    toolId: "extractor",
    finalName: "PDF to JPG",
    h1Title: "Free Online PDF to JPG Converter",
    shortDesc: "Convert PDF pages into lightweight JPG images",
    metaTitle: "PDF to JPG Converter Online – Fast Browser PDF to JPEG | Neepank",
    metaDescription:
      "Convert PDF document pages into lightweight JPG images online. Preview every page and save single JPGs or all pages in a ZIP.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/pdf-to-jpg`,
    primaryKeyword: "PDF to JPG",
    howToSteps: [
      "Under PDF Extraction Settings in the panel above, switch Format to JPG (Smaller Size).",
      "Drop or select your .pdf document into the Source Document upload zone.",
      "Preview all generated _page-1.jpg, _page-2.jpg files in the gallery.",
      "Click Download on any page or Download All as ZIP.",
    ],
    keyFeatures: [
      "Converts PDF pages into smaller, widely compatible JPG images",
      "Handles single and multi-page PDF files directly in the browser",
      "Instant gallery preview with individual or batch ZIP export",
    ],
    supportedFormats: {
      input: ["PDF (.pdf)"],
      output: ["JPG", "ZIP Archive"],
    },
    useCases: [
      "Converting large PDF portfolios or invoices into smaller JPG images for messaging apps",
      "Uploading PDF pages to portals that only accept JPG attachments",
    ],
    relatedConversionSlugs: ["pdf-to-png", "pdf-to-image", "jpg-to-pdf"],
    faqs: [
      {
        question: "How do I output JPG instead of PNG from a PDF?",
        answer:
          "Select JPG (Smaller Size) inside the PDF Extraction Settings dropdown in the right-hand panel before dropping or picking your PDF.",
      },
    ],
  },
  {
    slug: "pdf-to-png",
    toolId: "extractor",
    finalName: "PDF to PNG",
    h1Title: "Free Online PDF to PNG Converter",
    shortDesc: "Convert PDF pages into lossless PNG images",
    metaTitle: "PDF to PNG Converter Online – Lossless PDF Pages | Neepank",
    metaDescription:
      "Convert PDF pages into crisp, lossless PNG images online inside your browser. Download individual PNG pages or a combined ZIP file.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/pdf-to-png`,
    primaryKeyword: "PDF to PNG",
    howToSteps: [
      "Keep PNG (Lossless Quality) selected under PDF Extraction Settings above.",
      "Upload or drop any .pdf file into the upload area.",
      "View every rendered PNG page inside the Extracted Asset Gallery.",
      "Click Download next to any page or export every page via Download All as ZIP.",
    ],
    keyFeatures: [
      "Exports PDF pages in lossless PNG format with crisp text and diagram edges",
      "2x viewport rendering for sharp high-DPI page output",
      "One-click single PNG download or full multi-page ZIP download",
    ],
    supportedFormats: {
      input: ["PDF (.pdf)"],
      output: ["PNG", "ZIP Archive"],
    },
    useCases: [
      "Converting PDF diagrams, wireframes, or tables into crisp PNG graphics without JPEG blur",
      "Pulling crisp document pages into slide decks, docs, or image editors",
    ],
    relatedConversionSlugs: ["pdf-to-jpg", "pdf-to-image", "png-to-pdf"],
    faqs: [
      {
        question: "Why choose PNG when converting a PDF to an image?",
        answer:
          "PNG preserves sharp edges on text, charts, line art, and UI diagrams without lossy JPEG compression artifacts.",
      },
    ],
  },
  {
    slug: "extract-images-from-pdf",
    toolId: "extractor",
    finalName: "Extract Images from PDF",
    h1Title: "Extract Images from PDF Online",
    shortDesc: "Save PDF page visuals as PNG/JPG & extract PPTX/DOCX media",
    metaTitle: "Extract Images from PDF Online – Single & ZIP Download | Neepank",
    metaDescription:
      "Convert and download visuals from PDF pages as lossless PNG or JPG files in your browser, individually or as a ZIP archive.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/extract-images-from-pdf`,
    primaryKeyword: "Extract Images from PDF",
    howToSteps: [
      "Select your preferred output format (PNG lossless or JPG smaller size) under PDF Extraction Settings.",
      "Drop or select a .pdf file in the Source Document panel above.",
      "Browse the generated page images in the Extracted Asset Gallery.",
      "Download any page image individually or click Download All as ZIP.",
    ],
    keyFeatures: [
      "Renders each PDF page cleanly at 2x scale to PNG or JPG in your browser (ideal for charts, diagrams, and visuals)",
      "Also supports extracting original embedded media files directly from .pptx and .docx documents",
      "Single asset download plus one-click Download All as ZIP",
    ],
    supportedFormats: {
      input: ["PDF (.pdf)", "PPTX", "DOCX"],
      output: ["PNG / JPG Page Images", "ZIP Archive"],
    },
    useCases: [
      "Saving full PDF pages containing diagrams, photos, or figures as crisp PNG or JPG files",
      "Converting scanned receipts or slide handouts from PDF into ready-to-use images",
    ],
    relatedConversionSlugs: ["pdf-to-image", "pdf-to-jpg", "extract-images-from-ppt"],
    faqs: [
      {
        question: "Does this extract raw embedded objects inside PDFs or render PDF pages as images?",
        answer:
          "For PDF files, Image Extractor renders every PDF page into selectable lossless PNG or JPG image files (useful when you want crisp page visuals or need PDF to PNG/JPG output). For PowerPoint (.pptx) and Word (.docx) files, it extracts the original embedded media images directly.",
      },
      {
        question: "Can I download just one image from a PDF instead of all pages?",
        answer:
          "Yes. Each generated page image card includes its own Download button alongside the Download All as ZIP option.",
      },
    ],
  },
  {
    slug: "extract-images-from-ppt",
    toolId: "extractor",
    finalName: "Extract Images from PPT",
    h1Title: "Extract Images from PowerPoint (PPTX) Online",
    shortDesc: "Pull embedded images from PowerPoint decks",
    metaTitle: "Extract Images from PowerPoint (PPTX) Online | Neepank",
    metaDescription:
      "Extract all embedded photos and graphics from PowerPoint (.pptx) presentations online and save them individually or as a ZIP file.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/extract-images-from-ppt`,
    primaryKeyword: "Extract Images from PPT",
    howToSteps: [
      "Upload your .pptx PowerPoint presentation in the panel above.",
      "View every image stored inside the slides in the Extracted Asset Gallery.",
      "Click Download on individual images or Download All as ZIP.",
    ],
    keyFeatures: [
      "Reads .pptx presentation archives directly in your browser (ppt/media)",
      "Preserves original embedded slide media assets",
      "Bulk ZIP export for large slide decks",
    ],
    supportedFormats: {
      input: ["PPTX"],
      output: ["Original Slide Images (PNG/JPG/GIF/SVG/WebP/BMP)", "ZIP Archive"],
    },
    useCases: [
      "Recovering original graphics from client or team PowerPoint presentations",
      "Reusing high-resolution deck photos across web pages or reports",
    ],
    relatedConversionSlugs: ["extract-images-from-word", "extract-images-from-pdf", "pdf-to-image"],
    faqs: [
      {
        question: "Which PowerPoint file extension is supported?",
        answer: "The extractor supports modern XML-based PowerPoint .pptx files and extracts media inside ppt/media/.",
      },
    ],
  },
  {
    slug: "extract-images-from-word",
    toolId: "extractor",
    finalName: "Extract Images from Word",
    h1Title: "Extract Images from Word (DOCX) Online",
    shortDesc: "Save embedded photos from Word documents",
    metaTitle: "Extract Images from Word (DOCX) Online | Neepank",
    metaDescription:
      "Extract embedded photographs and diagrams from Microsoft Word (.docx) documents online with individual and ZIP downloads.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/extract-images-from-word`,
    primaryKeyword: "Extract Images from Word",
    howToSteps: [
      "Select or drag a .docx Word document into the upload area above.",
      "Inspect all extracted images in the gallery preview.",
      "Save individual images or download all assets in a single ZIP file.",
    ],
    keyFeatures: [
      "Extracts original embedded media assets directly from .docx Word documents (word/media)",
      "Visual gallery preview before downloading",
      "Supports single file and bulk ZIP exports",
    ],
    supportedFormats: {
      input: ["DOCX"],
      output: ["Original Embedded Images (PNG/JPG/GIF/SVG/WebP/BMP)", "ZIP Archive"],
    },
    useCases: [
      "Pulling photos sent inside a Word document without losing original quality",
      "Archiving diagrams and figures from reports or manuals",
    ],
    relatedConversionSlugs: ["extract-images-from-ppt", "extract-images-from-pdf", "pdf-to-png"],
    faqs: [
      {
        question: "Which Word format does the extractor accept?",
        answer: "It accepts .docx Word documents and extracts all embedded media assets from word/media/.",
      },
    ],
  },
  {
    slug: "video-to-gif",
    toolId: "mp4-to-gif",
    finalName: "Video to GIF",
    h1Title: "Online Video to GIF Converter",
    shortDesc: "Turn MP4, WebM & MOV clips into animated GIFs",
    metaTitle: "Video to GIF Converter Online – MP4, WebM & MOV | Neepank",
    metaDescription:
      "Convert MP4, WebM and MOV video clips into animated GIFs online. Trim start/end timestamps, adjust dimensions and download GIFs.",
    canonicalUrl: `${PRODUCTION_BASE_URL}/video-to-gif`,
    primaryKeyword: "Video to GIF",
    howToSteps: [
      "Upload an MP4, WebM, OGG, or MOV video file above.",
      "Set start and end timestamps to clip the exact moment you want.",
      "Adjust width/height and compression level, generate the GIF, and click Download GIF.",
    ],
    keyFeatures: [
      "Supports MP4, WebM, OGG, and MOV video inputs",
      "Clip range trimming and resolution scaling",
      "Preview animated GIF output before downloading",
    ],
    supportedFormats: {
      input: ["MP4", "WebM", "OGG", "MOV", "M4V"],
      output: ["GIF"],
    },
    useCases: [
      "Creating looping product walkthroughs from screen recordings",
      "Making short animated reactions or demo snippets for chat and docs",
    ],
    relatedConversionSlugs: ["webp-to-png", "jpg-to-png", "png-to-jpg"],
    faqs: [
      {
        question: "Can I trim the video length before converting to GIF?",
        answer:
          "Yes. Set your desired start and end seconds so only the chosen segment is converted into a GIF.",
      },
    ],
  },
];

export const CONVERSION_PAGES_BY_SLUG: Record<string, ConversionLandingEntry> =
  Object.fromEntries(CONVERSION_PAGES.map((entry) => [entry.slug, entry]));
