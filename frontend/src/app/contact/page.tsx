import type { Metadata } from "next";
import Link from "next/link";
import { OG_IMAGE_URL, PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";
import { StaticPageShell } from "@/components/StaticPageShell";

const PAGE_TITLE = "Contact Us | Neepank";
const PAGE_DESCRIPTION =
  "Contact Neepank for bug reports, feature requests, privacy inquiries, or security disclosures at neepanktool@gmail.com.";
const PAGE_URL = `${PRODUCTION_BASE_URL}/contact`;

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

export default function ContactPage() {
  return (
    <StaticPageShell currentPath="/contact" updatedLabel="Neepank · India">
      <h1 className="nk-legal-h1">Contact Us</h1>

      <section className="nk-legal-section">
        <p>
          Questions, bug reports, or a tool you wish existed? We read everything.
        </p>
        <p>
          <strong>Email:</strong>{" "}
          <a href="mailto:neepanktool@gmail.com">neepanktool@gmail.com</a>
          <br />
          <strong>YouTube:</strong>{" "}
          <a
            href="https://www.youtube.com/@Neepank-m9g"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://www.youtube.com/@Neepank-m9g
          </a>
        </p>
        <p>
          We usually reply within 2–3 business days. Neepank is a small team,
          so replies may take a little longer during exam season — but every
          genuine message gets an answer.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>Before you write</h2>
        <ul>
          <li>
            <strong>Tool not working?</strong> Tell us which tool, what file
            type and size you used, and what happened. A screenshot helps. Please
            do not email us your personal documents — describe the problem
            instead.
          </li>
          <li>
            <strong>Form photo/signature size?</strong> Check the presets inside
            the{" "}
            <Link href="/photo-signature-resizer">
              Photo &amp; Signature Resizer
            </Link>{" "}
            and <Link href="/sarkari-toolbox">Sarkari Toolbox</Link> first — 50
            KB photo and 20 KB signature cover most Indian exam and job forms.
            Always confirm the exact limit in your form&apos;s official
            notification.
          </li>
          <li>
            <strong>Privacy question?</strong> See our{" "}
            <Link href="/privacy-policy">Privacy Policy</Link> first; if it
            doesn&apos;t answer you, email us with &ldquo;Privacy&rdquo; in the
            subject line.
          </li>
          <li>
            <strong>Security issue?</strong> If you found a vulnerability, email
            us with &ldquo;Security&rdquo; in the subject line and give us
            reasonable time to fix it before sharing it publicly.
          </li>
        </ul>
      </section>

      <section className="nk-legal-section">
        <h2>What we can&apos;t do</h2>
        <p>
          We can&apos;t fill your form for you, recover files you deleted, or
          guarantee that any authority will accept a document — final acceptance
          is always decided by the organisation receiving it. What we can do is
          make the file exactly the size and format they asked for.
        </p>
        <p>Neepank is run from India.</p>
      </section>
    </StaticPageShell>
  );
}
