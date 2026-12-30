import React from "react";
import Link from "next/link";
import { SocialLinks } from "@/components/SocialLinks";

export function LandingHowAndAbout({ toolCount }: { toolCount: number }) {
  return (
    <>
      <section className="nk-how-section" id="how-it-works" aria-labelledby="how-heading">
        <div className="nk-container">
          <div className="nk-how-header">
            <h2 id="how-heading" className="nk-how-title">
              How It Works
            </h2>
            <p className="nk-how-sub">
              Fast, browser-based digital productivity tools with zero software installation.
            </p>
          </div>

          <div className="nk-how-grid">
            <div className="nk-how-card">
              <div className="nk-how-step-num">1</div>
              <h3 className="nk-how-step-title">Pick a tool</h3>
              <p className="nk-how-step-desc">
                Choose from PDF, image, OCR, sharing, video, design, and developer utilities.
              </p>
            </div>

            <div className="nk-how-card">
              <div className="nk-how-step-num">2</div>
              <h3 className="nk-how-step-title">Add your file</h3>
              <p className="nk-how-step-desc">
                Drop images, documents, videos, or data files directly inside your browser tab.
              </p>
            </div>

            <div className="nk-how-card">
              <div className="nk-how-step-num">3</div>
              <h3 className="nk-how-step-title">Download your result</h3>
              <p className="nk-how-step-desc">
                Adjust sizing, quality, or formatting and save your output right away.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="nk-seo-info-section" id="about-neepank" aria-labelledby="about-heading">
        <div className="nk-container">
          <div className="nk-seo-info-card">
            <div className="nk-seo-info-header">
              <span className="nk-section-label">EVERYDAY DIGITAL PRODUCTIVITY</span>
              <h2 id="about-heading" className="nk-section-heading">
                Practical Online Tools for Students, Professionals, Designers &amp; Developers
              </h2>
              <p className="nk-section-sub">
                Neepank brings together {toolCount} focused utilities in one clean workspace so you can handle everyday file tasks directly from desktop or mobile browsers.
              </p>
            </div>

            <div className="nk-seo-info-grid">
              <div className="nk-seo-info-block">
                <h3>For Students &amp; Job Applicants</h3>
                <p>
                  Combine scanned notes and forms using{" "}
                  <Link href="/jpg-to-pdf" prefetch={false}>JPG to PDF</Link> or{" "}
                  <Link href="/png-to-pdf" prefetch={false}>PNG to PDF</Link>, pull text out of slides with{" "}
                  <Link href="/screenshot-to-text" prefetch={false}>Screenshot to Text</Link>, and fit strict upload limits with{" "}
                  <Link href="/resize-signature-to-20kb" prefetch={false}>Resize Signature to 20 KB</Link> and{" "}
                  <Link href="/resize-photo-to-50kb" prefetch={false}>Resize Photo to 50 KB</Link>.
                </p>
              </div>

              <div className="nk-seo-info-block">
                <h3>For Professionals &amp; Businesses</h3>
                <p>
                  Convert PDF pages using <Link href="/pdf-to-jpg" prefetch={false}>PDF to JPG</Link> or{" "}
                  <Link href="/pdf-to-png" prefetch={false}>PDF to PNG</Link>, convert files with{" "}
                  <Link href="/pdf-to-excel" prefetch={false}>PDF to Excel</Link> and{" "}
                  <Link href="/pdf-to-word" prefetch={false}>PDF to Word</Link>, extract embedded assets with{" "}
                  <Link href="/extract-images-from-ppt" prefetch={false}>Extract Images from PPT</Link> or{" "}
                  <Link href="/extract-images-from-word" prefetch={false}>Extract Images from Word</Link>, convert{" "}
                  <Link href="/heic-to-jpg" prefetch={false}>HEIC to JPG</Link>, create branded{" "}
                  <Link href="/qr-code-generator" prefetch={false}>QR codes</Link>, and share via{" "}
                  <Link href="/p2p-file-transfer" prefetch={false}>P2P File Transfer</Link>.
                </p>
              </div>

              <div className="nk-seo-info-block">
                <h3>For Designers &amp; Content Creators</h3>
                <p>
                  Crop photos cleanly in <Link href="/image-shape-generator" prefetch={false}>Image Shape Cropper</Link> or{" "}
                  <Link href="/shape-presets" prefetch={false}>Shape Presets</Link>, turn clips into animations with{" "}
                  <Link href="/video-to-gif" prefetch={false}>Video to GIF</Link>, recolor PNG icons in{" "}
                  <Link href="/icon-recolor" prefetch={false}>Icon Recolor</Link>, and sample palettes in{" "}
                  <Link href="/color-palette-generator" prefetch={false}>Color Palette Generator</Link>.
                </p>
              </div>

              <div className="nk-seo-info-block">
                <h3>For Web &amp; Software Developers</h3>
                <p>
                  Standardize JSON timestamps and export CSV or Excel files with{" "}
                  <Link href="/json-data-converter" prefetch={false}>JSON Formatter &amp; Converter</Link>, shrink vector graphics via{" "}
                  <Link href="/svg-optimizer" prefetch={false}>SVG Optimizer</Link>, and trace silhouettes into stylesheets in{" "}
                  <Link href="/image-to-css-converter" prefetch={false}>Image to CSS</Link>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function LandingFooter() {
  return (
    <footer className="nk-footer" role="contentinfo">
      <div className="nk-container">
        <div className="nk-footer-inner">
          <div className="nk-footer-brand">
            <img
              src="/landing/assets/neepank-logo.webp"
              alt="Neepank Toolbox"
              className="nk-footer-logo-img"
              width={116}
              height={26}
              loading="lazy"
              decoding="async"
              style={{
                height: "26px",
                maxHeight: "26px",
                width: "auto",
                maxWidth: "130px",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>
          <p className="nk-footer-line">
            Built for students, professionals, designers and developers.
          </p>
          <div className="nk-footer-links">
            <Link href="/about" prefetch={false} className="nk-footer-link">
              About
            </Link>
            <Link href="/contact" prefetch={false} className="nk-footer-link">
              Contact Us
            </Link>
            <Link href="/terms" prefetch={false} className="nk-footer-link">
              Terms
            </Link>
            <Link href="/privacy-policy" prefetch={false} className="nk-footer-link">
              Privacy Policy
            </Link>
            <a href="#top" className="nk-back-top" aria-label="Back to top">
              <span>Back to top</span>
              <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
        <SocialLinks variant="footer" />
      </div>
    </footer>
  );
}
