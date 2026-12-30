"use client";

import React from "react";
import dynamic from "next/dynamic";
import "@/app/globals.css";
import { AppProvider, useAppContext } from "@/store/AppContext";
import { WorkspaceLayout } from "./layout/WorkspaceLayout";
import { HomeView } from "./HomeView";
import { TOOLS_BY_ID } from "@/lib/toolsRegistry";
import { ConversionLandingEntry } from "@/lib/conversionPages";
import { ToolSeoContent } from "./seo/ToolSeoContent";

const PresetsSection = dynamic(() => import("./tools/PresetsSection").then((m) => m.PresetsSection), { ssr: false });
const CustomShapesSection = dynamic(() => import("./tools/CustomShapesSection").then((m) => m.CustomShapesSection), { ssr: false });
const ShapeYourImageSection = dynamic(() => import("./tools/ShapeYourImageSection").then((m) => m.ShapeYourImageSection), { ssr: false });
const ImageExtractorSection = dynamic(() => import("./tools/ImageExtractorSection").then((m) => m.ImageExtractorSection), { ssr: false });
const OCRSection = dynamic(() => import("./tools/OCRSection").then((m) => m.OCRSection), { ssr: false });
const PNGOverlaySection = dynamic(() => import("./tools/PNGOverlaySection").then((m) => m.PNGOverlaySection), { ssr: false });
const PDFConverterSection = dynamic(() => import("./tools/PDFConverterSection").then((m) => m.PDFConverterSection), { ssr: false });
const FormatConverterSection = dynamic(() => import("./tools/FormatConverterSection").then((m) => m.FormatConverterSection), { ssr: false });
const MP4ToGIFSection = dynamic(() => import("./tools/MP4ToGIFSection").then((m) => m.MP4ToGIFSection), { ssr: false });
const QRGeneratorSection = dynamic(() => import("./tools/QRGeneratorSection").then((m) => m.QRGeneratorSection), { ssr: false });
const DataTransferSection = dynamic(() => import("./tools/DataTransferSection").then((m) => m.DataTransferSection), { ssr: false });
const ColorPaletteSection = dynamic(() => import("./tools/ColorPaletteSection").then((m) => m.ColorPaletteSection), { ssr: false });
const SVGOptimizerSection = dynamic(() => import("./tools/SVGOptimizerSection").then((m) => m.SVGOptimizerSection), { ssr: false });
const ResizerSection = dynamic(() => import("./tools/ResizerSection").then((m) => m.ResizerSection), { ssr: false });
const JSONDateConverterSection = dynamic(() => import("./tools/JSONDateConverterSection").then((m) => m.JSONDateConverterSection), { ssr: false });
const ImageToCssSection = dynamic(() => import("./tools/ImageToCssSection").then((m) => m.ImageToCssSection), { ssr: false });
const PDFToExcelSection = dynamic(() => import("./tools/PDFToExcelSection").then((m) => m.PDFToExcelSection), { ssr: false });
const PDFToWordSection = dynamic(() => import("./tools/PDFToWordSection").then((m) => m.PDFToWordSection), { ssr: false });

const TOOL_COMPONENTS: Array<{ id: string; Component: React.ComponentType }> = [
  { id: "pdf-converter", Component: PDFConverterSection },
  { id: "pdf-to-excel", Component: PDFToExcelSection },
  { id: "pdf-to-word", Component: PDFToWordSection },
  { id: "format-converter", Component: FormatConverterSection },
  { id: "ocr", Component: OCRSection },
  { id: "photo-resizer", Component: ResizerSection },
  { id: "qr-generator", Component: QRGeneratorSection },
  { id: "shape-image", Component: ShapeYourImageSection },
  { id: "json-date", Component: JSONDateConverterSection },
  { id: "extractor", Component: ImageExtractorSection },
  { id: "data-transfer", Component: DataTransferSection },
  { id: "mp4-to-gif", Component: MP4ToGIFSection },
  { id: "color-palette", Component: ColorPaletteSection },
  { id: "presets", Component: PresetsSection },
  { id: "svg-optimizer", Component: SVGOptimizerSection },
  { id: "png-overlay", Component: PNGOverlaySection },
  { id: "custom", Component: CustomShapesSection },
  { id: "image-to-css", Component: ImageToCssSection },
];

const SectionRouter = ({
  conversionPage,
}: {
  conversionPage?: ConversionLandingEntry;
}) => {
  const { activeSection, openTabs, setActiveSection, setOpenTabs } = useAppContext();

  const isMounted = (id: string) => openTabs.includes(id) || activeSection === id;

  const handleSelectTool = (toolId: string) => {
    if (!openTabs.includes(toolId)) {
      setOpenTabs([...openTabs, toolId]);
    }
    setActiveSection(toolId);
  };

  return (
    <>
      <div className="pane" hidden={activeSection !== "home"}>
        <HomeView />
      </div>
      {TOOL_COMPONENTS.map(({ id, Component }) => {
        if (!isMounted(id)) return null;
        const toolMeta = TOOLS_BY_ID[id];
        const activeConv =
          conversionPage && conversionPage.toolId === id ? conversionPage : undefined;

        return (
          <div key={id} className="pane" hidden={activeSection !== id}>
            <div className="pane-tool-stage">
              <Component />
            </div>
            {activeSection === id && toolMeta && (
              <ToolSeoContent
                tool={toolMeta}
                conversion={activeConv}
                onSelectTool={handleSelectTool}
              />
            )}
          </div>
        );
      })}
    </>
  );
};

export const MainApplication = ({
  initialToolId = "home",
  conversionPage,
  onBackToHome,
}: {
  initialToolId?: string;
  conversionPage?: ConversionLandingEntry;
  onBackToHome?: () => void;
}) => {
  return (
    <AppProvider initialToolId={initialToolId} initialConversionSlug={conversionPage?.slug}>
      <WorkspaceLayout conversionPage={conversionPage} onBackToHome={onBackToHome}>
        <SectionRouter conversionPage={conversionPage} />
      </WorkspaceLayout>
    </AppProvider>
  );
};
