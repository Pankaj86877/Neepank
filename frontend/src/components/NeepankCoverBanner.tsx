"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { TOOLS_REGISTRY } from "@/lib/toolsRegistry";
import { trackEvent } from "@/lib/analytics";

interface CoverSlideMeta {
  name: string;
  path: string;
  category: string;
}

const COVER_SLIDES: CoverSlideMeta[] = [
  { name: "PDF to Excel", path: "pdf-to-excel", category: "PDF" },
  { name: "PDF to Word", path: "pdf-to-word", category: "PDF" },
  { name: "Crop into shapes", path: "image-shape-generator", category: "Image" },
  { name: "Create a QR code", path: "qr-code-generator", category: "Sharing" },
  { name: "Transfer files", path: "p2p-file-transfer", category: "Sharing" },
  { name: "Convert to PDF", path: "image-to-pdf-converter", category: "PDF" },
  { name: "Resize a signature", path: "photo-signature-resizer", category: "Image" },
  { name: "Extract text", path: "image-to-text-ocr", category: "Extraction" },
  { name: "Make a GIF", path: "mp4-to-gif-converter", category: "Video" },
  { name: "Convert images", path: "image-format-converter", category: "Image" },
];

export const NeepankCoverBanner: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    try {
      if (
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        queueMicrotask(() => setIsPlaying(false));
      }
    } catch {
      // Ignore matchMedia issues
    }
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % COVER_SLIDES.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const stepSlide = (step: number) => {
    setIsPlaying(false);
    setActiveIndex((prev) => (prev + step + COVER_SLIDES.length) % COVER_SLIDES.length);
  };

  const currentSlide = COVER_SLIDES[activeIndex];

  return (
    <div className="nk-cover-band" id="hero">
      <div className="nk-container">
        <section className="np-cover" aria-label="Neepank online tools">
          <div className="np-inner">
            <div className="np-copy">
              <h1>
                Your Everyday
                <br />
                <span>Digital Toolbox</span>
              </h1>
              <p>
                Convert, create, edit, extract and share with free online tools — all in one place.
              </p>
              <p className="np-cta-row">
                <a href="#tools">
                  Explore all {TOOLS_REGISTRY.length} free tools →
                </a>
              </p>
            </div>

            <div className={`np-demo ${isPlaying ? "" : "np-paused"}`}>
              <svg aria-hidden="true" viewBox="0 0 440 204" textAnchor="middle">
                <defs>
                  <g id="np-sheet">
                    <path
                      fill="#020618"
                      opacity=".35"
                      d="M-60-65h120v145h-120z"
                      transform="translate(0 5)"
                    />
                    <path
                      fill="#f7faff"
                      d="M-48-75H28L60-43V63Q60 75 48 75H-48Q-60 75-60 63V-63Q-60-75-48-75"
                    />
                    <path fill="#c7d8f4" d="M28-75v21q0 11 11 11h21" />
                    <rect x="-47" y="20" width="94" height="40" rx="9" fill="currentColor" />
                  </g>
                  <g id="np-photo">
                    <rect x="-35" y="-44" width="70" height="51" rx="7" fill="#d5eaff" />
                    <circle cx="15" cy="-31" r="7" fill="#ffae36" />
                    <path d="M-35 0l23-30L17 7h-45q-7 0-7-7" fill="#3881ef" />
                    <path d="M-7 7l26-25 16 18q0 7-7 7" fill="#23bda4" />
                  </g>
                  <path
                    id="np-sign"
                    d="M-41-8Q4-60-15-41T-22-6Q-19 1-3-22T-3-9Q-1-4 9-18T13-12L39-20M-30 4L35-4"
                    fill="none"
                    stroke="#303976"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <clipPath id="np-round">
                    <circle cy="-18" r="26" />
                  </clipPath>
                </defs>

                <path
                  className="np-flow"
                  d="M152 102H286"
                  stroke="#64e5ed"
                  strokeWidth="3"
                  strokeDasharray="6 6"
                />
                <circle cx="220" cy="102" r="25" fill="#82f1e2" />
                <path
                  d="M208 102h24m-10-10 10 10-10 10"
                  fill="none"
                  stroke="#102038"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* 1. PDF to Excel */}
                <g
                  className={`np-slide ${activeIndex === 0 ? "np-active" : ""}`}
                  fill="white"
                  data-name="PDF to Excel"
                  data-path="pdf-to-excel"
                >
                  <g transform="translate(85 102) rotate(-6)" color="#5148c7">
                    <use href="#np-sheet" />
                    <path
                      stroke="#9faecd"
                      strokeWidth="6"
                      strokeLinecap="round"
                      d="M-32-35h55m-55 17h64M-32-1h37"
                    />
                    <text y="47">PDF</text>
                  </g>
                  <g transform="translate(355 102) rotate(6)" color="#087862">
                    <use href="#np-sheet" />
                    <text fill="#087862" fontSize="42" y="-4">
                      X
                    </text>
                    <text y="47">Excel</text>
                  </g>
                </g>

                {/* 2. PDF to Word */}
                <g
                  className={`np-slide ${activeIndex === 1 ? "np-active" : ""}`}
                  fill="white"
                  data-name="PDF to Word"
                  data-path="pdf-to-word"
                >
                  <g transform="translate(85 102) rotate(-6)" color="#5148c7">
                    <use href="#np-sheet" />
                    <path
                      stroke="#9faecd"
                      strokeWidth="6"
                      strokeLinecap="round"
                      d="M-32-35h55m-55 17h64M-32-1h37"
                    />
                    <text y="47">PDF</text>
                  </g>
                  <g transform="translate(355 102) rotate(6)" color="#087862">
                    <use href="#np-sheet" />
                    <text fill="#2263cf" fontSize="42" y="-4">
                      W
                    </text>
                    <text y="47">Word</text>
                  </g>
                </g>

                {/* 3. Crop into shapes */}
                <g
                  className={`np-slide ${activeIndex === 2 ? "np-active" : ""}`}
                  fill="white"
                  data-name="Crop into shapes"
                  data-path="image-shape-generator"
                >
                  <g transform="translate(85 102) rotate(-6)" color="#5148c7">
                    <use href="#np-sheet" />
                    <use href="#np-photo" />
                    <text y="47">Photo</text>
                  </g>
                  <g transform="translate(355 102) rotate(6)" color="#087862">
                    <use href="#np-sheet" />
                    <g clipPath="url(#np-round)">
                      <use href="#np-photo" />
                    </g>
                    <text y="47">Shape</text>
                  </g>
                </g>

                {/* 4. Create a QR code */}
                <g
                  className={`np-slide ${activeIndex === 3 ? "np-active" : ""}`}
                  fill="white"
                  data-name="Create a QR code"
                  data-path="qr-code-generator"
                >
                  <g transform="translate(85 102) rotate(-6)" color="#5148c7">
                    <use href="#np-sheet" />
                    <path
                      d="M-7-12l14-14M-14-19l-8 8a11 11 0 0 0 16 16l10-10M14-19l8-8a11 11 0 0 0-16-16L-4-33"
                      fill="none"
                      stroke="#5c51d9"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <text y="47">Link</text>
                  </g>
                  <g transform="translate(355 102) rotate(6)" color="#087862">
                    <use href="#np-sheet" />
                    <g transform="translate(-26 -45) scale(4)" fill="#182241">
                      <path
                        fillRule="evenodd"
                        d="M0 0h5v5H0zM1 1v3h3V1zM8 0h5v5H8zM9 1v3h3V1zM0 8h5v5H0zM1 9v3h3V9z"
                      />
                      <path d="M2 2h1v1H2zM10 2h1v1h-1zM2 10h1v1H2zM6 0h1v3H6zM6 4h1v3H3V6h3zM0 6h2v1H0zM6 8h3v2H7v3H6zM9 6h4v3h-1V7H9zM10 8h1v3h2v2h-1v-1H9v1H8v-2h2z" />
                    </g>
                    <text y="47">QR code</text>
                  </g>
                </g>

                {/* 5. Transfer files */}
                <g
                  className={`np-slide ${activeIndex === 4 ? "np-active" : ""}`}
                  fill="white"
                  data-name="Transfer files"
                  data-path="p2p-file-transfer"
                >
                  <g transform="translate(85 102) rotate(-6)" color="#5148c7">
                    <use href="#np-sheet" />
                    <rect x="-32" y="-43" width="64" height="43" rx="5" fill="#273453" />
                    <path fill="#81d5ff" d="M-27-38h54v32h-54z" />
                    <path
                      stroke="#52648c"
                      strokeWidth="6"
                      strokeLinecap="round"
                      d="M-36 5h72"
                    />
                    <text y="47">Laptop</text>
                  </g>
                  <g transform="translate(355 102) rotate(6)" color="#087862">
                    <use href="#np-sheet" />
                    <rect x="-17" y="-49" width="34" height="59" rx="6" fill="#273453" />
                    <rect x="-13" y="-44" width="26" height="47" rx="3" fill="#72e8ce" />
                    <text y="47">Phone</text>
                  </g>
                </g>

                {/* 6. Convert to PDF */}
                <g
                  className={`np-slide ${activeIndex === 5 ? "np-active" : ""}`}
                  fill="white"
                  data-name="Convert to PDF"
                  data-path="image-to-pdf-converter"
                >
                  <g transform="translate(85 102) rotate(-6)" color="#2263cf">
                    <use href="#np-sheet" />
                    <use href="#np-photo" />
                    <text y="48">JPG</text>
                  </g>
                  <g transform="translate(355 102) rotate(6)" color="#da374d">
                    <use href="#np-sheet" />
                    <path
                      stroke="#9faecd"
                      strokeWidth="6"
                      strokeLinecap="round"
                      d="M-32-35h55m-55 17h64M-32-1h37"
                    />
                    <text y="48">PDF</text>
                  </g>
                </g>

                {/* 7. Resize a signature */}
                <g
                  className={`np-slide ${activeIndex === 6 ? "np-active" : ""}`}
                  fill="white"
                  data-name="Resize a signature"
                  data-path="photo-signature-resizer"
                >
                  <g transform="translate(85 102) rotate(-6)" color="#52627b">
                    <use href="#np-sheet" />
                    <use href="#np-sign" />
                    <text y="48">85 KB</text>
                  </g>
                  <g transform="translate(355 102) rotate(6)" color="#087862">
                    <use href="#np-sheet" />
                    <use href="#np-sign" />
                    <text y="48">20 KB</text>
                  </g>
                </g>

                {/* 8. Extract text */}
                <g
                  className={`np-slide ${activeIndex === 7 ? "np-active" : ""}`}
                  fill="white"
                  data-name="Extract text"
                  data-path="image-to-text-ocr"
                >
                  <g transform="translate(85 102) rotate(-6)" color="#5148c7">
                    <use href="#np-sheet" />
                    <use href="#np-photo" />
                    <path stroke="#da374d" strokeWidth="4" d="M-38-18h76" />
                    <text y="47">Scan</text>
                  </g>
                  <g transform="translate(355 102) rotate(6)" color="#087862">
                    <use href="#np-sheet" />
                    <text fill="#334273" fontSize="38" y="-5">
                      Aa
                    </text>
                    <text y="47">Text</text>
                  </g>
                </g>

                {/* 9. Make a GIF */}
                <g
                  className={`np-slide ${activeIndex === 8 ? "np-active" : ""}`}
                  fill="white"
                  data-name="Make a GIF"
                  data-path="mp4-to-gif-converter"
                >
                  <g transform="translate(85 102) rotate(-6)" color="#5148c7">
                    <use href="#np-sheet" />
                    <rect x="-34" y="-42" width="68" height="48" rx="8" fill="#6350d8" />
                    <path d="M-8-31v26l22-13z" />
                    <text y="47">Video</text>
                  </g>
                  <g transform="translate(355 102) rotate(6)" color="#087862">
                    <use href="#np-sheet" />
                    <use href="#np-photo" />
                    <path
                      d="M-34-40h68"
                      stroke="white"
                      strokeWidth="5"
                      strokeDasharray="6 5"
                    />
                    <text y="47">GIF</text>
                  </g>
                </g>

                {/* 10. Convert images */}
                <g
                  className={`np-slide ${activeIndex === 9 ? "np-active" : ""}`}
                  fill="white"
                  data-name="Convert images"
                  data-path="image-format-converter"
                >
                  <g transform="translate(85 102) rotate(-6)" color="#7244d9">
                    <use href="#np-sheet" />
                    <use href="#np-photo" />
                    <text y="48">PNG</text>
                  </g>
                  <g transform="translate(355 102) rotate(6)" color="#2263cf">
                    <use href="#np-sheet" />
                    <use href="#np-photo" />
                    <text y="48">JPG</text>
                  </g>
                </g>

                <circle cx="414" cy="47" r="19" fill="#78f0c6" />
                <path
                  d="M405 47l6 6 11-13"
                  fill="none"
                  stroke="#095445"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="np-controls">
                <button
                  type="button"
                  aria-label="Previous tool"
                  onClick={() => stepSlide(-1)}
                >
                  ‹
                </button>
                <Link
                  href={`/${currentSlide.path}`}
                  onFocus={() => setIsPlaying(false)}
                  onMouseEnter={() => setIsPlaying(false)}
                  onClick={() =>
                    trackEvent("tool_open", {
                      tool_name: currentSlide.name,
                      tool_category: currentSlide.category,
                      source_section: "hero_cover",
                    })
                  }
                >
                  {currentSlide.name} ↗
                </Link>
                <button
                  type="button"
                  aria-label="Next tool"
                  onClick={() => stepSlide(1)}
                >
                  ›
                </button>
                <button
                  type="button"
                  aria-label={isPlaying ? "Pause animation" : "Play animation"}
                  onClick={() => setIsPlaying((p) => !p)}
                >
                  {isPlaying ? "Ⅱ" : "▶"}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
