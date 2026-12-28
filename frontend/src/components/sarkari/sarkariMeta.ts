import { PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";

export type SarkariPageId =
  | "home"
  | "pdf"
  | "typing"
  | "photo"
  | "dashboard"
  | "updates";

export const SARKARI_ROUTE_META: Record<
  SarkariPageId,
  { path: string; title: string; description: string; h1: string }
> = {
  home: {
    path: "/sarkari-toolbox",
    title: "Sarkari Exam Practice | Neepank",
    description:
      "Practise mock tests from PDF/DOCX question papers, prepare exam-compliant photos & signatures, and take SSC/RRB/Court typing tests locally in your browser.",
    h1: "Sarkari Toolbox",
  },
  pdf: {
    path: "/sarkari-toolbox/exam-practice",
    title: "Exam Practice – Upload PDF Question Paper | Neepank",
    description:
      "Upload any PDF, DOCX, or image question paper to practise timed CBT-style mock tests locally in your browser with zero file uploads.",
    h1: "PDF Exam Practice",
  },
  typing: {
    path: "/sarkari-toolbox/typing-test",
    title: "Sarkari Typing Test – SSC, RRB, Mangal & Kruti Dev | Neepank",
    description:
      "Practise government exam typing tests for SSC CHSL, DEO, DEST, RRB NTPC, Court and RBI in English or Hindi (Mangal & Kruti Dev).",
    h1: "Sarkari Typing Test",
  },
  photo: {
    path: "/sarkari-toolbox/photo-signature",
    title: "Photo & Signature Preparation – Exam Presets | Neepank",
    description:
      "Resize and verify photos, signatures and thumb impressions for SSC, IBPS, UPSC, RRB, NEET, JEE, GATE, Passport and e-Visa forms.",
    h1: "Photo & Signature Preparation",
  },
  dashboard: {
    path: "/sarkari-toolbox/dashboard",
    title: "My Attempts & Exam Dashboard | Neepank",
    description:
      "Review your past Sarkari mock test scores and detailed question-by-question answer keys saved locally on your device.",
    h1: "Dashboard & My Attempts",
  },
  updates: {
    path: "/sarkari-toolbox/updates",
    title: "Sarkari Naukri update – Official Recruitment & Exam Notices | Neepank",
    description:
      "Browse selected official recruitment, admit card, answer key and result notices from SSB, ISRO, SMC and DSSSB portals directly in your browser.",
    h1: "Sarkari Naukri update",
  },
};

export function buildSarkariJsonLd(page: SarkariPageId) {
  const meta = SARKARI_ROUTE_META[page];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${PRODUCTION_BASE_URL}${meta.path}#webpage`,
        url: `${PRODUCTION_BASE_URL}${meta.path}`,
        name: meta.title,
        description: meta.description,
        isPartOf: {
          "@id": `${PRODUCTION_BASE_URL}/#website`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement:
          page === "home"
            ? [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: `${PRODUCTION_BASE_URL}/`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Sarkari Exam Practice",
                  item: `${PRODUCTION_BASE_URL}/sarkari-toolbox`,
                },
              ]
            : [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: `${PRODUCTION_BASE_URL}/`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "Sarkari Exam Practice",
                  item: `${PRODUCTION_BASE_URL}/sarkari-toolbox`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: meta.h1,
                  item: `${PRODUCTION_BASE_URL}${meta.path}`,
                },
              ],
      },
    ],
  };
}
