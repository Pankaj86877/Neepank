export const PRODUCTION_BASE_URL = "https://neepank.vercel.app";
export const OG_IMAGE_URL = `${PRODUCTION_BASE_URL}/og-image-v2.png`;

export const HOMEPAGE_SEO = {
  title: "Online Digital Toolbox: 16 Creative Tools | Neepank",
  description:
    "Create, convert, extract and edit digital files with Neepank's online toolbox. Explore 16 browser-based tools for images, PDFs, QR codes and more.",
  canonical: `${PRODUCTION_BASE_URL}/`,
};

export type ToolCategory =
  | "Formats"
  | "Crop & Resize"
  | "Extraction"
  | "Sharing"
  | "Colors"
  | "Code";

export interface ToolRegistryEntry {
  id: string;
  num: string;
  slug: string;
  finalName: string;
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
}

export const TOOLS_REGISTRY: ToolRegistryEntry[] = [
  {
    id: "presets",
    num: "03",
    slug: "shape-presets",
    finalName: "Shape Presets",
    shortDesc: "Predefined output formats",
    landingDesc:
      "Predefined output formats. Circles, squares, 16:9, stories, and YouTube presets ready for your creative layouts.",
    icon: "shapePresets",
    color: "#e8682f",
    rgb: "232, 104, 47",
    category: "Crop & Resize",
    canonicalUrl: `${PRODUCTION_BASE_URL}/shape-presets`,
    metaTitle: "Image Shape & Aspect Ratio Presets | Neepank",
    metaDescription:
      "Choose ready-made shape and aspect ratio presets for photos, stories, YouTube visuals and social media. Create consistent layouts for your designs.",
    primaryKeyword: "image shape presets",
  },
  {
    id: "custom",
    num: "02",
    slug: "custom-shapes",
    finalName: "Custom Shape Generator",
    shortDesc: "Advanced Geometries",
    landingDesc:
      "Advanced Geometries. Build your own shapes with custom corners, diagonals, size and precision controls.",
    icon: "customShapes",
    color: "#3b82f6",
    rgb: "59, 130, 246",
    category: "Crop & Resize",
    canonicalUrl: `${PRODUCTION_BASE_URL}/custom-shapes`,
    metaTitle: "Custom Shape Generator Online | Neepank",
    metaDescription:
      "Create custom geometric shapes with adjustable corners, diagonals and dimensions. Design precise shapes for graphics and creative layouts.",
    primaryKeyword: "custom shape generator",
  },
  {
    id: "shape-image",
    num: "04",
    slug: "image-shape-generator",
    finalName: "Image Shape Cropper",
    shortDesc: "Image Cropping & Transformation",
    landingDesc:
      "Image Cropping & Transformation. Place any photo inside custom shapes with adjustable zoom and position.",
    icon: "shapeYourImage",
    color: "#f59e0b",
    light: "#d97706",
    rgb: "245, 158, 11",
    category: "Crop & Resize",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-shape-generator`,
    metaTitle: "Crop Images into Shapes Online | Neepank",
    metaDescription:
      "Crop photos into shapes with adjustable zoom and positioning. Create shaped images for social media, presentations, websites and design projects.",
    primaryKeyword: "crop image into shape",
  },
  {
    id: "extractor",
    num: "05",
    slug: "image-extractor",
    finalName: "Image Extractor",
    shortDesc: "Extract images from PDF, PPT & DOC files.",
    landingDesc:
      "Extract images from PDF, PPT & DOC files. Download assets individually or together as a clean ZIP package.",
    icon: "imageExtractor",
    color: "#10b981",
    light: "#059669",
    rgb: "16, 185, 129",
    category: "Formats",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-extractor`,
    metaTitle: "Extract Images from PDF, PPT & Word Online | Neepank",
    metaDescription:
      "Extract embedded images from PDF, PowerPoint and Word documents. Download individual images or save extracted assets together as a ZIP file.",
    primaryKeyword: "extract images from PDF PPT Word",
  },
  {
    id: "ocr",
    num: "06",
    slug: "image-to-text-ocr",
    finalName: "Image to Text (OCR)",
    shortDesc: "Optical Character Recognition",
    landingDesc:
      "Optical Character Recognition. Turn photos, scans, or screenshots into editable text with high accuracy.",
    icon: "ocr",
    color: "#6366f1",
    rgb: "99, 102, 241",
    category: "Extraction",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-to-text-ocr`,
    metaTitle: "Image to Text Converter Online (OCR) | Neepank",
    metaDescription:
      "Extract editable text from photos, screenshots and scanned documents with online OCR. Copy and reuse recognized text in your digital projects.",
    primaryKeyword: "image to text converter",
  },
  {
    id: "png-overlay",
    num: "07",
    slug: "icon-recolor",
    finalName: "Icon Recolor",
    shortDesc: "Change the color of multiple icons at once",
    landingDesc:
      "Change the color of multiple icons at once. Tint transparent PNGs while preserving sharpness and alpha channels.",
    icon: "pngColorOverlay",
    color: "#ec4899",
    rgb: "236, 72, 153",
    category: "Colors",
    canonicalUrl: `${PRODUCTION_BASE_URL}/icon-recolor`,
    metaTitle: "PNG Icon Color Changer & Batch Recolor | Neepank",
    metaDescription:
      "Recolor multiple PNG icons at once while preserving transparency. Match icons to your brand colors for presentations, websites and creative projects.",
    primaryKeyword: "PNG icon color changer",
  },
  {
    id: "pdf-converter",
    num: "01",
    slug: "image-to-pdf-converter",
    finalName: "Image to PDF",
    shortDesc: "High-Quality Image to PDF",
    landingDesc:
      "High-Quality Image to PDF. Turn images into polished PDFs with custom page sizes and ordering.",
    icon: "pdfConverter",
    color: "#14b8a6",
    light: "#0d9488",
    rgb: "20, 184, 166",
    category: "Formats",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-to-pdf-converter`,
    metaTitle: "Image to PDF Converter Online | Neepank",
    metaDescription:
      "Convert images into PDF documents online. Arrange your images, choose page sizes and create PDFs for sharing, storage and document submissions.",
    primaryKeyword: "image to PDF converter",
  },
  {
    id: "format-converter",
    num: "08",
    slug: "image-format-converter",
    finalName: "Image Format Converter",
    shortDesc: "Convert & Trace Images",
    landingDesc:
      "Convert & Trace Images. Switch between JPG, PNG, WEBP, SVG, and HEIC instantly right inside your browser.",
    icon: "imageConverter",
    color: "#f43f5e",
    rgb: "244, 63, 94",
    category: "Formats",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-format-converter`,
    metaTitle: "Image Format Converter Online | Neepank",
    metaDescription:
      "Convert images between supported formats, including JPG, PNG and WebP. Prepare visuals for websites, social media and creative projects.",
    primaryKeyword: "image format converter",
  },
  {
    id: "mp4-to-gif",
    num: "09",
    slug: "mp4-to-gif-converter",
    finalName: "MP4 to GIF",
    shortDesc: "Video to GIF animation",
    landingDesc:
      "Video to GIF animation. Choose video segments, adjust frame rates, and render lightweight animated GIFs.",
    icon: "mp4ToGif",
    color: "#8b5cf6",
    rgb: "139, 92, 246",
    category: "Formats",
    canonicalUrl: `${PRODUCTION_BASE_URL}/mp4-to-gif-converter`,
    metaTitle: "MP4 to GIF Converter Online | Neepank",
    metaDescription:
      "Turn MP4 video clips into animated GIFs. Select video segments and adjust frame rates to create shareable animations for social media and websites.",
    primaryKeyword: "MP4 to GIF converter",
  },
  {
    id: "qr-generator",
    num: "10",
    slug: "qr-code-generator",
    finalName: "QR Code Generator",
    shortDesc: "Generate QR codes",
    landingDesc:
      "Generate QR codes. Create clean QR codes for URLs, contacts, and text with custom colors and center logos.",
    icon: "qrGenerator",
    color: "#06b6d4",
    light: "#0891b2",
    rgb: "6, 182, 212",
    category: "Sharing",
    canonicalUrl: `${PRODUCTION_BASE_URL}/qr-code-generator`,
    metaTitle: "QR Code Generator Online | Neepank",
    metaDescription:
      "Create QR codes for links, text and contacts. Customize colors and add a center logo for marketing materials, events and everyday sharing.",
    primaryKeyword: "QR code generator",
  },
  {
    id: "data-transfer",
    num: "11",
    slug: "p2p-file-transfer",
    finalName: "P2P File Transfer",
    shortDesc: "P2P file sharing",
    landingDesc:
      "P2P file sharing. Send files directly between devices securely via WebRTC without any cloud uploads.",
    icon: "dataTransfer",
    color: "#84cc16",
    light: "#65a30d",
    rgb: "132, 204, 22",
    category: "Sharing",
    canonicalUrl: `${PRODUCTION_BASE_URL}/p2p-file-transfer`,
    metaTitle: "P2P File Transfer & File Sharing Online | Neepank",
    metaDescription:
      "Share files directly between devices with peer-to-peer WebRTC file transfer. Send files without uploading their contents to cloud storage.",
    primaryKeyword: "P2P file transfer",
  },
  {
    id: "json-date",
    num: "12",
    slug: "json-data-converter",
    finalName: "JSON Formatter & Converter",
    shortDesc: "Format dates and export JSON data",
    landingDesc:
      "Format dates and export JSON data. Parse, clean, transform, and beautify data structures with ease.",
    icon: "jsonConverter",
    color: "#7CFFB2",
    light: "#16a34a",
    rgb: "124, 255, 178",
    category: "Formats",
    canonicalUrl: `${PRODUCTION_BASE_URL}/json-data-converter`,
    metaTitle: "JSON Formatter & Data Converter Online | Neepank",
    metaDescription:
      "Format, clean and transform JSON data online. Beautify structured data, format dates and export results for development and data workflows.",
    primaryKeyword: "JSON formatter and converter",
  },
  {
    id: "color-palette",
    num: "13",
    slug: "color-palette-generator",
    finalName: "Color Palette Generator",
    shortDesc: "Extract and edit palettes",
    landingDesc:
      "Extract and edit palettes. Sample colors from any image, generate harmonious palettes, and copy CSS values.",
    icon: "colorPalette",
    color: "#f43f5e",
    rgb: "244, 63, 94",
    category: "Colors",
    canonicalUrl: `${PRODUCTION_BASE_URL}/color-palette-generator`,
    metaTitle: "Color Palette Generator from Images | Neepank",
    metaDescription:
      "Extract colors from images, create coordinated color palettes and copy CSS color values for branding, websites and graphic design projects.",
    primaryKeyword: "color palette generator",
  },
  {
    id: "svg-optimizer",
    num: "14",
    slug: "svg-optimizer",
    finalName: "SVG Optimizer",
    shortDesc: "Compress & clean SVGs",
    landingDesc:
      "Compress & clean SVGs. Strip redundant metadata, minify paths, and reduce file weights for lightning-fast loads.",
    icon: "svgOptimizer",
    color: "#10b981",
    light: "#059669",
    rgb: "16, 185, 129",
    category: "Code",
    canonicalUrl: `${PRODUCTION_BASE_URL}/svg-optimizer`,
    metaTitle: "SVG Optimizer & Compressor Online | Neepank",
    metaDescription:
      "Optimize SVG files by removing redundant metadata and simplifying code. Reduce vector file sizes for websites and digital design projects.",
    primaryKeyword: "SVG optimizer",
  },
  {
    id: "photo-resizer",
    num: "15",
    slug: "photo-signature-resizer",
    finalName: "Photo & Signature Resizer",
    shortDesc: "Resize and crop precisely",
    landingDesc:
      "Resize and crop precisely. Fit portrait photos and signature scans to exact government or portal requirements.",
    icon: "photoSigResizer",
    color: "#3b82f6",
    rgb: "59, 130, 246",
    category: "Crop & Resize",
    canonicalUrl: `${PRODUCTION_BASE_URL}/photo-signature-resizer`,
    metaTitle: "Photo & Signature Resizer Online | Neepank",
    metaDescription:
      "Resize and crop photos and signatures to specified dimensions for exam forms, job applications and online portals. Prepare images for submission.",
    primaryKeyword: "photo signature resizer",
  },
  {
    id: "image-to-css",
    num: "16",
    slug: "image-to-css-converter",
    finalName: "Image to CSS",
    shortDesc: "Convert images to CSS shapes",
    landingDesc:
      "Convert images to CSS shapes. Turn artwork and icons into pure CSS box-shadows or clip-paths with zero assets.",
    icon: "imageToCss",
    color: "#8b5cf6",
    rgb: "139, 92, 246",
    category: "Code",
    canonicalUrl: `${PRODUCTION_BASE_URL}/image-to-css-converter`,
    metaTitle: "Image to CSS Converter Online | Neepank",
    metaDescription:
      "Convert artwork and icons into CSS shapes using supported box-shadow or clip-path output. Create CSS-ready visuals for web development projects.",
    primaryKeyword: "image to CSS converter",
  },
];

export const TOOLS_BY_ID: Record<string, ToolRegistryEntry> = Object.fromEntries(
  TOOLS_REGISTRY.map((tool) => [tool.id, tool])
);

export const TOOLS_BY_SLUG: Record<string, ToolRegistryEntry> = Object.fromEntries(
  TOOLS_REGISTRY.map((tool) => [tool.slug, tool])
);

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
