import type { Metadata } from "next";
import Link from "next/link";
import { OG_IMAGE_URL, PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";
import { StaticPageShell } from "@/components/StaticPageShell";

const PAGE_TITLE = "Terms of Use | Neepank";
const PAGE_DESCRIPTION =
  "Read the Terms of Use for Neepank online tools across Neepank Toolbox, Sarkari Toolbox, Audio Toolbox, and Social Media Toolbox.";
const PAGE_URL = `${PRODUCTION_BASE_URL}/terms`;

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: "Neepank",
    type: "website",
    images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: PAGE_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE_URL],
  },
};

export default function TermsPage() {
  return (
    <StaticPageShell
      currentPath="/terms"
      updatedLabel="Last updated: 30 December 2026"
    >
      <h1 className="nk-legal-h1">Terms of Use</h1>

      <section className="nk-legal-section">
        <p>
          Welcome to Neepank. By using neepank.com (&ldquo;Neepank&rdquo;,
          &ldquo;the site&rdquo;, &ldquo;the tools&rdquo;), you agree to these
          terms. If you do not agree, please do not use the site.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>1. What Neepank is</h2>
        <p>
          Neepank provides free online tools — the{" "}
          <Link href="/neepank-toolbox">Neepank Toolbox</Link> (document, image,
          PDF, OCR, QR, file-transfer, design and developer tools), the{" "}
          <Link href="/sarkari-toolbox">Sarkari Toolbox</Link> (exam mock
          tests, photo/signature preparation, typing tests and job updates), the{" "}
          <Link href="/audio-toolbox">Audio Toolbox</Link> (audio editing,
          conversion, recording and AI stem separation), and other tools we may
          add, including a{" "}
          <Link href="/social-media-toolbox">Social Media Toolbox</Link> for
          video creation. The tools are provided free of charge, without
          registration. We may add, change or remove tools at any time. The site
          may display advertising to keep the tools free.
        </p>
        <p>
          Neepank is not a government portal and is not affiliated with SSC,
          IBPS, SBI, RRB, UPSC or any other examining body. Always confirm form
          rules, sizes and dates in the official notification.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>2. Your files are yours</h2>
        <p>
          You keep all rights to the files you process with Neepank and to the
          results you download. We claim no ownership over your content. You are
          responsible for making sure you own the files you use — including
          songs, videos and background music — or have permission to process and
          publish them, and that using them does not break any law or anyone
          else&apos;s rights.
        </p>
        <p>
          Most tools process files in your own browser; see the{" "}
          <Link href="/privacy-policy">Privacy Policy</Link> for how file
          handling works, including{" "}
          <Link href="/p2p-file-transfer">P2P File Transfer</Link>.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>3. Acceptable use</h2>
        <p>You agree not to use Neepank to:</p>
        <ul>
          <li>
            process illegal content, malware, or files you have no right to use;
          </li>
          <li>
            forge, falsify or misrepresent identity documents, certificates,
            signatures or government records;
          </li>
          <li>break copyright, privacy or other laws;</li>
          <li>
            overload, attack, scrape or attempt to disrupt the site or other
            users&apos; transfers;
          </li>
          <li>
            misrepresent Neepank as your own service, or resell access to the
            tools as if they were yours.
          </li>
        </ul>
        <p>
          Personal and ordinary office/business use is welcome — including cyber
          cafés and form-filling shops helping customers — as long as the use
          itself is lawful.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>4. Check your results</h2>
        <p>
          Tools can make mistakes. Text recognition, typing checks, photo checks
          and mock-test answer keys can be wrong. Always open and check the
          downloaded file before submitting it anywhere — especially exact file
          size, dimensions, readability and page order for exam and job forms.
          Final acceptance of any document is decided by the organisation
          receiving it, not by Neepank. Keep your original files backed up; do
          not rely on Neepank as storage.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>5. No warranty</h2>
        <p>
          The tools are provided &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo;, without warranties of any kind. We do not promise that
          the site will always be available, error-free, or suitable for a
          particular purpose or deadline.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>6. Limitation of liability</h2>
        <p>
          To the maximum extent permitted by law, Neepank and its operator are
          not liable for indirect or consequential loss arising from use of the
          site — including a rejected application, missed deadline, lost file or
          lost opportunity — except where liability cannot legally be excluded.
          Nothing in these terms limits liability for fraud or wilful
          misconduct.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>7. Our intellectual property</h2>
        <p>
          The Neepank name, logo, website design, text and tool software belong
          to Pankaj, founder of Neepank, and are protected by applicable law.
          You may link to Neepank and share tool pages freely; you may not copy
          the site or tools to offer as your own.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>8. Third-party links and services</h2>
        <p>
          The site may link to, or load services from, third parties (for
          example hosting, analytics or advertising providers named in the{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>). We are not
          responsible for third-party websites or their content.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>9. Changes and termination</h2>
        <p>
          We may update these terms when the tools or the law change; the date
          at the top will change with them. Continued use after an update means
          you accept the new terms. We may restrict access for users who misuse
          the site.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>10. Governing law</h2>
        <p>These terms are governed by the laws of India.</p>
      </section>

      <section className="nk-legal-section">
        <h2>11. Contact</h2>
        <p>
          Questions about these terms:{" "}
          <a href="mailto:neepanktool@gmail.com">neepanktool@gmail.com</a> or the{" "}
          <Link href="/contact">Contact page</Link>.
        </p>
      </section>
    </StaticPageShell>
  );
}
