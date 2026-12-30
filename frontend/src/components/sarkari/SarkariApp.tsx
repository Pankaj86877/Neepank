"use client";

import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SARKARI_ROUTE_META, SarkariPageId } from "./sarkariMeta";
import { SocialLinks } from "@/components/SocialLinks";
import "./sarkari.css";

const LazyExamPrepWorkspace = lazy(() => import("./ExamPrepWorkspace"));

export type { SarkariPageId };
type InternalRouteId = SarkariPageId | "mock" | "privacy" | "terms";

interface QuestionItem {
  n: number;
  t: string;
  o: string[];
  a: number;
  pick?: number;
  mark?: boolean;
}

interface ActiveTestItem extends QuestionItem {
  pick: number;
  mark: boolean;
}

interface SavedPaper {
  title: string;
  paper: QuestionItem[];
  minutes: number;
  marks: number;
  penalty: number;
  shuffle: boolean;
}

interface ActiveExam {
  title: string;
  paper: QuestionItem[];
  test: ActiveTestItem[];
  pos: number;
  end: number;
  marks: number;
  penalty: number;
  minutes: number;
  shuffle: boolean;
}

interface ExamResultItem {
  title: string;
  date: string;
  score: number;
  total: number;
  marks?: number;
  right: number;
  wrong: number;
  test: ActiveTestItem[];
  penalty: number;
}

interface ExtractModule {
  warmPdf: () => Promise<unknown>;
  read: (
    file: File,
    onProgress: (pct: number | null, msg: string) => void
  ) => Promise<QuestionItem[]>;
}

interface PhotoModule {
  models: () => Promise<unknown>;
  photo: (showFn: (html: string) => void) => void;
  stopCamera?: () => void;
}

interface TypingModule {
  typing: (
    showFn: (html: string) => void,
    setGuard: (fn: (() => boolean) | null) => void
  ) => void;
}

interface UpdatesModule {
  initBell: (onOpenUpdates: (e: Event | null, viewPreset?: string) => void) => void;
  mountLatestCard: (
    slotEl: HTMLElement | null,
    opts?: {
      maxItems?: number;
      onOpenUpdates?: (e: Event | null, viewPreset?: string) => void;
    }
  ) => void;
  updatesPage: (
    showFn: (html: string) => void,
    onOpenUpdates?: (e: Event | null, viewPreset?: string) => void,
    initialViewMode?: string
  ) => void;
  toggleBellAction: (
    isCurrentlyOnUpdates: boolean,
    onOpenUpdates?: (e: Event | null, viewPreset?: string) => void
  ) => void;
  cleanupUpdatesSync: () => void;
}

declare global {
  interface Window {
    icons?: Record<string, string>;
  }
}

let iconsLoadedPromise: Promise<void> | null = null;
function ensureIconsLoaded(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.icons) return Promise.resolve();
  if (iconsLoadedPromise) return iconsLoadedPromise;

  iconsLoadedPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/sarkari-assets/icons.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      iconsLoadedPromise = null;
      reject(new Error("Failed to load icons.js"));
    };
    document.head.appendChild(script);
  });
  return iconsLoadedPromise;
}

const moduleCache = new Map<string, Promise<unknown>>();
function importSarkariModule<T>(url: string): Promise<T> {
  const existing = moduleCache.get(url);
  if (existing) return existing as Promise<T>;

  const p = new Promise<T>((resolve, reject) => {
    const win = window as unknown as Record<string, unknown>;
    const okKey = `__nk_sk_ok_${Math.random().toString(36).slice(2)}`;
    const errKey = `__nk_sk_er_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement("script");
    script.type = "module";

    const cleanup = () => {
      delete win[okKey];
      delete win[errKey];
      script.remove();
    };

    win[okKey] = (mod: T) => {
      cleanup();
      resolve(mod);
    };
    win[errKey] = (err: unknown) => {
      cleanup();
      moduleCache.delete(url);
      reject(err instanceof Error ? err : new Error(String(err)));
    };
    script.onerror = () => {
      cleanup();
      moduleCache.delete(url);
      reject(new Error(`Failed to load module ${url}`));
    };
    script.textContent = `import(${JSON.stringify(url)}).then((m)=>window[${JSON.stringify(okKey)}]?.(m)).catch((e)=>window[${JSON.stringify(errKey)}]?.(e));`;
    document.head.appendChild(script);
  });

  moduleCache.set(url, p);
  return p;
}

function getRouteFromLocation(fallback: SarkariPageId): InternalRouteId {
  if (typeof window === "undefined") return fallback;
  const path = window.location.pathname.replace(/\/+$/, "");
  const hash = window.location.hash.replace(/^#/, "");

  if (hash === "mock" || hash === "privacy" || hash === "terms") {
    return hash;
  }
  if (hash === "pdf") return "pdf";
  if (hash === "typing") return "typing";
  if (hash === "photo") return "photo";
  if (hash === "dashboard") return "dashboard";
  if (hash === "updates") return "updates";
  if (hash === "home") return "home";

  if (path === "/sarkari-toolbox/exam-practice") return "pdf";
  if (path === "/sarkari-toolbox/typing-test") return "typing";
  if (path === "/sarkari-toolbox/photo-signature") return "photo";
  if (path === "/sarkari-toolbox/dashboard") return "dashboard";
  if (path === "/sarkari-toolbox/updates") return "updates";
  if (path === "/sarkari-toolbox") return "home";
  return fallback;
}

const esc = (t: unknown) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function illustration(kind: "typing" | "photo" | "pdf"): string {
  if (kind === "typing") {
    return `<svg class="scene" viewBox="0 0 240 200" aria-hidden="true">
  <defs><linearGradient id="amb" x2=".9" y2="1"><stop stop-color="#ffb85c"/><stop offset="1" stop-color="#e05a2b"/></linearGradient>
  <filter id="lift-amb" x="-40%" y="-40%" width="200%" height="200%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#5c280a" flood-opacity=".22"/></filter></defs>
  <circle cx="122" cy="102" r="88" fill="url(#amb)" opacity=".14"/>
  <path d="M26 52q0 10-10 10 10 0 10 10 0-10 10-10-10 0-10-10M204 26q0 11-11 11 11 0 11 11 0-11 11-11-11 0-11-11" fill="#7ceb8a"/>
  <circle cx="208" cy="138" r="4" fill="url(#amb)"/>
  <g filter="url(#lift-amb)">
  <rect x="26" y="64" width="188" height="94" rx="14" transform="rotate(-4 120 111)" fill="#182235"/>
  <rect x="34" y="72" width="172" height="78" rx="9" transform="rotate(-4 120 111)" fill="#24314a"/>
  <g transform="rotate(-4 120 111)">
  ${[0, 1, 2]
    .map((r) =>
      Array.from(
        { length: 8 },
        (_, c) =>
          `<rect x="${44 + c * 19 + (r === 1 ? 5 : r === 2 ? 10 : 0)}" y="${82 + r * 18}" width="${r === 2 && c === 7 ? 12 : 15}" height="13" rx="3" fill="${(r === 1 && c === 3) || (r === 0 && c === 5) ? "#7ceb8a" : "#eef4ff"}"/>`
      ).join("")
    )
    .join("")}
  <rect x="70" y="136" width="96" height="9" rx="3" fill="#eef4ff"/>
  </g></g>
  <g filter="url(#lift-amb)">
  <rect x="132" y="28" width="76" height="36" rx="10" fill="white"/>
  <text x="170" y="51" font-size="15" font-family="Arial" font-weight="bold" text-anchor="middle" fill="#0b1f10">35 WPM</text>
  </g></svg>`;
  }

  const photo = kind === "photo";
  const id = photo ? "mint" : "sky";
  return `<svg class="scene" viewBox="0 0 240 200" aria-hidden="true">
 <defs><linearGradient id="${id}" x2=".9" y2="1"><stop stop-color="${photo ? "#44dbb1" : "#75aaff"}"/><stop offset="1" stop-color="${photo ? "#00877e" : "#3355dc"}"/></linearGradient>
 <filter id="lift-${id}" x="-40%" y="-40%" width="200%" height="200%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#193f79" flood-opacity=".19"/></filter></defs>
 <circle cx="123" cy="103" r="88" fill="url(#${id})" opacity=".13"/>
 <path d="M25 59q0 10 -10 10 10 0 10 10 0-10 10-10-10 0-10-10M201 19q0 13-13 13 13 0 13 13 0-13 13-13-13 0-13-13" fill="#ffae42"/>
 <circle cx="211" cy="132" r="4" fill="url(#${id})"/><circle cx="47" cy="152" r="5" fill="none" stroke="url(#${id})" stroke-width="3"/>
 <g filter="url(#lift-${id})">
 <rect x="61" y="33" width="112" height="135" rx="12" transform="rotate(-13 117 100)" fill="url(#${id})"/>
 <g transform="rotate(7 120 100)">
 <rect x="72" y="23" width="112" height="145" rx="11" fill="white"/>
 ${
   photo
     ? `<rect x="81" y="32" width="94" height="106" rx="6" fill="#d6f4f1"/>
 <path d="M91 138q1-36 37-36t37 36" fill="#345eda"/>
 <path d="M118 93v15q10 15 20 0V93" fill="#e89867"/>
 <rect x="104" y="51" width="48" height="50" rx="23" fill="#ffc08c"/>
 <path d="M103 79q-8-29 10-30 23-17 39 3 7 10 0 27l-6-17q-14 9-35 4l-5 14" fill="#193559"/>
 <path d="M91 53V42h11m52 0h11v11m0 63v11h-11m-52 0H91v-11" stroke="#09978c" stroke-width="2.5" fill="none"/>`
     : `<rect x="60" y="40" width="62" height="29" rx="7" fill="#f14f55"/><text x="91" y="60" font-size="17" font-family="Arial" font-weight="bold" text-anchor="middle" fill="white">PDF</text>
 <path d="M134 47h35m-35 11h24" stroke="#b9c9ea" stroke-width="5" stroke-linecap="round"/>
 ${[87, 111, 135]
   .map(
     (y, i) =>
       `<circle cx="94" cy="${y}" r="7" fill="${i === 1 ? "#08b289" : "#e5edff"}"/><path d="M111 ${y}h${i === 2 ? 33 : 50}" stroke="${i === 1 ? "#70dabd" : "#c2d3f6"}" stroke-width="6" stroke-linecap="round"/>`
   )
   .join("")}
 <path d="M90 111l3 3 5-6" stroke="white" stroke-width="2" fill="none"/>`
 }
 </g></g>
 <g filter="url(#lift-${id})">${
    photo
      ? `<g transform="rotate(-6 143 151)"><rect x="63" y="126" width="127" height="51" rx="9" fill="#fff" stroke="#d4edea"/>
 <path d="M77 165c51-57 25 3 10-10s42-6 18 5q25-30 15-5t16-7q-4 11 11 6l16-2" fill="none" stroke="#203d7a" stroke-width="2.5" stroke-linecap="round"/></g>
 <g transform="rotate(38 180 119)"><rect x="172" y="71" width="16" height="85" rx="6" fill="#213967"/><path d="M172 87h16v8h-16m0 56h16l-8 20" fill="#ffb441"/><path d="M180 167v5" stroke="#18335f" stroke-width="3"/></g>`
      : `<circle cx="171" cy="148" r="32" fill="url(#sky)" stroke="white" stroke-width="4"/><path d="M171 154v-21m-10 10 10-10 10 10m-25 10v8h30v-8" fill="none" stroke="white" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`
  }</g></svg>`;
}

export function SarkariApp({ initialPage }: { initialPage: SarkariPageId }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeRoute, setActiveRoute] = useState<InternalRouteId>(initialPage);
  const [booted, setBooted] = useState(false);

  const shellRef = useRef<HTMLDivElement>(null);
  const topbarBarRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const navigateRef = useRef<(target: InternalRouteId, pushHistory?: boolean) => void>(() => {});
  const bellActionRef = useRef<() => void>(() => {});
  const examPrepGuardRef = useRef<((proceed: () => void) => boolean) | null>(null);
  const registerExamPrepGuard = useCallback((guard: ((proceed: () => void) => boolean) | null) => {
    examPrepGuardRef.current = guard;
  }, []);

  // Theme sync with Neepank storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("neepank-theme");
      if (saved === "dark" || saved === "light") {
        document.documentElement.setAttribute("data-theme", saved);
        queueMicrotask(() => setTheme(saved));
        return;
      }
    } catch {}

    const prefersDark =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const resolved = prefersDark ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);
    queueMicrotask(() => setTheme(resolved));
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("neepank-theme", next);
    } catch {}
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 25);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Engine initialization & routing (exact port of sarkari-exam/app.js)
  useEffect(() => {
    let disposed = false;
    const shellEl = shellRef.current;
    const topbarBarEl = topbarBarRef.current;
    const mainEl = mainRef.current;
    if (!shellEl || !topbarBarEl || !mainEl) return;

    const $ = <T extends Element = HTMLElement>(s: string): T | null =>
      shellEl.querySelector<T>(s) || document.querySelector<T>(s);
    const I = (k: string) => window.icons?.[k] || "";

    let historyList: ExamResultItem[] = [];
    let paper: QuestionItem[] = [];
    let test: ActiveTestItem[] = [];
    let pos = 0;
    let end = 0;
    let interval: ReturnType<typeof setInterval> | null = null;
    let title = "Practice";
    let penalty = 0.25;
    let minutes = 40;
    let marks = 1;
    let shuffle = true;
    let extractMod: ExtractModule | null = null;
    let photoMod: PhotoModule | null = null;
    let typingMod: TypingModule | null = null;
    let updatesMod: UpdatesModule | null = null;
    let typingGuard: (() => boolean) | null = null;
    let currentRoute: InternalRouteId = initialPage;
    let pendingUpdatesViewMode: string | undefined = undefined;
    let routeToken = 0;

    try {
      historyList = JSON.parse(localStorage.tests || "[]");
    } catch {
      historyList = [];
    }

    const trust = () =>
      `<p class="trust">${I("shield-check")} Your files stay on your device. Nothing is uploaded.</p>`;
    const paperTitle = () => esc(title.replace(/\.(pdf|docx|png|jpe?g)$/i, ""));

    const show = (html: string) => {
      if (disposed) return;
      mainEl.innerHTML = html;
      window.scrollTo(0, 0);
    };

    const ensureExtract = async (): Promise<ExtractModule> => {
      if (!extractMod) {
        extractMod = await importSarkariModule<ExtractModule>("/sarkari-assets/extract.js");
      }
      return extractMod;
    };

    const ensureUpdates = async (): Promise<UpdatesModule> => {
      if (!updatesMod) {
        updatesMod = await importSarkariModule<UpdatesModule>("/sarkari-assets/updates.js");
      }
      return updatesMod;
    };

    const handleOpenUpdates = (e: Event | null, viewPreset?: string) => {
      if (e) e.preventDefault();
      pendingUpdatesViewMode = viewPreset;
      navigateTo("updates", true);
    };

    const syncBellBadge = async (token: number) => {
      try {
        const mod = await ensureUpdates();
        if (disposed || token !== routeToken) return;
        mod.initBell(handleOpenUpdates);
      } catch (err) {
        console.warn("Bell badge init skipped:", err);
      }
    };

    const mountLatest = async (maxItems: number, token: number) => {
      try {
        const mod = await ensureUpdates();
        if (disposed || token !== routeToken) return;
        const slot = mainEl.querySelector<HTMLElement>("#latest");
        if (slot) {
          mod.mountLatestCard(slot, {
            maxItems,
            onOpenUpdates: handleOpenUpdates,
          });
        }
      } catch (err) {
        console.warn("Latest updates teaser skipped:", err);
      }
    };

    const openUpdates = async (token: number) => {
      const initialView = pendingUpdatesViewMode;
      pendingUpdatesViewMode = undefined;
      show(
        '<h1>Sarkari Naukri update</h1><section class="card center"><p>Loading official recruitment notices…</p></section>'
      );
      try {
        const mod = await ensureUpdates();
        if (disposed || token !== routeToken) return;
        mod.updatesPage(show, handleOpenUpdates, initialView);
      } catch (e) {
        console.error(e);
        if (!disposed && token === routeToken) {
          show(
            '<h1>Sarkari Naukri update</h1><p class="warn">Could not load Sarkari Naukri update. Please reload the page.</p>'
          );
        }
      }
    };

    const savePaper = () => {
      try {
        if (paper.length) {
          localStorage.savedPaper = JSON.stringify({
            title,
            paper,
            minutes,
            marks,
            penalty,
            shuffle,
          });
        } else {
          localStorage.removeItem("savedPaper");
        }
      } catch {}
    };

    const loadSavedPaper = (): SavedPaper | null => {
      try {
        const s = JSON.parse(localStorage.savedPaper || "null") as SavedPaper | null;
        return s && Array.isArray(s.paper) && s.paper.length ? s : null;
      } catch {
        return null;
      }
    };

    const saveExam = () => {
      try {
        if (test.length && interval) {
          localStorage.activeExam = JSON.stringify({
            title,
            paper,
            test,
            pos,
            end,
            marks,
            penalty,
            minutes,
            shuffle,
          });
        } else {
          localStorage.removeItem("activeExam");
        }
      } catch {}
    };

    const loadActiveExam = (): ActiveExam | null => {
      try {
        const s = JSON.parse(localStorage.activeExam || "null") as ActiveExam | null;
        return s && Array.isArray(s.test) && s.test.length ? s : null;
      } catch {
        return null;
      }
    };

    const save = () => {
      try {
        localStorage.tests = JSON.stringify(historyList);
      } catch {}
    };

    const closeModal = () => {
      shellEl.querySelector("#exam-modal")?.remove();
    };

    const openModal = (html: string): HTMLElement => {
      closeModal();
      shellEl.insertAdjacentHTML(
        "beforeend",
        `<div id="exam-modal" class="modal-backdrop" role="dialog" aria-modal="true"><div class="modal-box">${html}</div></div>`
      );
      const m = shellEl.querySelector("#exam-modal") as HTMLElement;
      m.addEventListener("click", (e) => {
        if (e.target === m) closeModal();
      });
      return m;
    };

    const mix = <T,>(a: T[]): T[] => {
      if (shuffle) {
        for (let i = a.length - 1; i; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
      }
      return a;
    };

    const getExamCounts = () => {
      let answered = 0;
      let marked = 0;
      let unanswered = 0;
      let markedOnly = 0;
      let both = 0;
      test.forEach((q) => {
        if (q.pick >= 0 && q.mark) {
          both++;
          answered++;
          marked++;
        } else if (q.pick >= 0) {
          answered++;
        } else if (q.mark) {
          markedOnly++;
          marked++;
          unanswered++;
        } else {
          unanswered++;
        }
      });
      return { answered, marked, unanswered, markedOnly, both, total: test.length };
    };

    const tick = () => {
      const s = Math.ceil((end - Date.now()) / 1000);
      if (s <= 0) {
        finish();
        return;
      }
      const timeEl = $<HTMLElement>("#time");
      if (timeEl) {
        timeEl.textContent =
          Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
      }
    };

    const result = (r: ExamResultItem, retry?: boolean) => {
      show(
        `<small>TEST RESULT</small><h1>${r.total ? r.score + " / " + r.total : "Unscored"}</h1><p>${r.right} correct × ${r.marks ?? 1} · ${r.wrong} wrong × −${r.penalty} · ${r.test.filter((q) => q.pick < 0).length} unanswered · ${r.test.filter((q) => q.a < 0).length} without key</p><div class="row">${retry ? '<button class="primary" id="retry">Retake test</button>' : ""}<button id="dash">Dashboard</button></div><h2>Answer review</h2>${r.test
          .map(
            (q, i) =>
              `<article class="card"><b>${i + 1}. ${esc(q.t)}</b><p>Your answer — ${q.pick < 0 ? "Unanswered" : esc(q.o[q.pick])}</p><strong>Correct answer — ${q.a < 0 ? "Key missing" : "ABCD"[q.a] + ". " + esc(q.o[q.a])}</strong></article>`
          )
          .join("")}`
      );
      if (retry) {
        const retryBtn = $<HTMLButtonElement>("#retry");
        if (retryBtn) retryBtn.onclick = begin;
      }
      const dashBtn = $<HTMLButtonElement>("#dash");
      if (dashBtn) dashBtn.onclick = () => navigateTo("dashboard", true);
    };

    const finish = () => {
      closeModal();
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
      shellEl.querySelector("#session")?.remove();
      try {
        localStorage.removeItem("activeExam");
      } catch {}
      const graded = test.filter((q) => q.a >= 0);
      const right = graded.filter((q) => q.a === q.pick).length;
      const wrong = graded.filter((q) => q.pick >= 0 && q.pick !== q.a).length;
      const r: ExamResultItem = {
        title,
        date: new Date().toLocaleString("en-IN"),
        score: +(right * marks - wrong * penalty).toFixed(2),
        total: +(graded.length * marks).toFixed(2),
        marks,
        right,
        wrong,
        test,
        penalty,
      };
      historyList.unshift(r);
      save();
      result(r, true);
    };

    const showSubmitDialog = (onConfirm?: () => void) => {
      const c = getExamCounts();
      const m = openModal(`
        <h2>Submit test?</h2>
        <p>Check your progress before submitting. You cannot change answers after submission.</p>
        <div class="modal-counts">
         <div><span>Answered</span><b class="cnt-ok">${c.answered}</b></div>
         <div><span>Marked for review</span><b class="cnt-mark">${c.marked}</b></div>
         <div><span>Unanswered</span><b class="cnt-un">${c.unanswered}</b></div>
        </div>
        <div class="modal-actions">
         <button type="button" id="modal-cancel">Keep practicing</button>
         <button type="button" class="primary" id="modal-confirm">Submit &amp; view result</button>
        </div>`);
      const cancelBtn = m.querySelector("#modal-cancel") as HTMLButtonElement | null;
      const confirmBtn = m.querySelector("#modal-confirm") as HTMLButtonElement | null;
      if (cancelBtn) cancelBtn.onclick = closeModal;
      if (confirmBtn) {
        confirmBtn.onclick = () => {
          closeModal();
          if (onConfirm) onConfirm();
          else finish();
        };
        confirmBtn.focus();
      }
    };

    const showExitDialog = (onLeave?: () => void) => {
      const c = getExamCounts();
      const m = openModal(`
        <h2>Exit test?</h2>
        <p>You have answered <b>${c.answered}</b> of <b>${c.total}</b> questions (${c.unanswered} unanswered, ${c.marked} marked for review).</p>
        <div class="modal-actions modal-actions-col">
         <button type="button" class="primary" id="exit-submit">Submit &amp; view result</button>
         <button type="button" id="exit-save">Save &amp; exit (resume later)</button>
         <button type="button" class="btn-danger" id="exit-discard">Leave without saving</button>
         <button type="button" id="exit-cancel">Cancel</button>
        </div>`);
      const cancelBtn = m.querySelector("#exit-cancel") as HTMLButtonElement | null;
      const submitBtn = m.querySelector("#exit-submit") as HTMLButtonElement | null;
      const saveBtn = m.querySelector("#exit-save") as HTMLButtonElement | null;
      const discardBtn = m.querySelector("#exit-discard") as HTMLButtonElement | null;

      if (cancelBtn) cancelBtn.onclick = closeModal;
      if (submitBtn) {
        submitBtn.onclick = () => {
          closeModal();
          finish();
        };
      }
      if (saveBtn) {
        saveBtn.onclick = () => {
          saveExam();
          if (interval) {
            clearInterval(interval);
            interval = null;
          }
          shellEl.querySelector("#session")?.remove();
          closeModal();
          if (onLeave) onLeave();
          else renderRoute("pdf");
        };
      }
      if (discardBtn) {
        discardBtn.onclick = () => {
          if (interval) {
            clearInterval(interval);
            interval = null;
          }
          shellEl.querySelector("#session")?.remove();
          try {
            localStorage.removeItem("activeExam");
          } catch {}
          closeModal();
          if (onLeave) onLeave();
          else renderRoute("pdf");
        };
      }
    };

    const states = ["unanswered", "answered", "marked", "both"];
    const labels = [
      "Unanswered",
      "Answered",
      "Marked for review",
      "Answered + marked",
    ];

    const exam = () => {
      const q = test[pos];
      const status = test.map((v) => Number(v.pick >= 0) + 2 * Number(v.mark));
      const counts = [0, 0, 0, 0];
      status.forEach((n) => counts[n]++);

      if (!shellEl.querySelector("#session")) {
        topbarBarEl.insertAdjacentHTML(
          "beforeend",
          `<div id="session"><div id="paperName"><b>${paperTitle()}</b><span>+${marks} correct · ${-penalty} wrong · ${shuffle ? "Shuffled" : "Original order"}</span></div>
          <div class="clock">${I("clock-3")}<b id="time"></b></div><button id="pal" type="button" aria-controls="drawer" aria-expanded="false">${I("layout-grid")} Palette</button><button id="exit-exam" type="button">Exit</button><button id="submit" type="button">Submit</button></div>`
        );
        const submitBtn = $<HTMLButtonElement>("#submit");
        const exitBtn = $<HTMLButtonElement>("#exit-exam");
        const palBtn = $<HTMLButtonElement>("#pal");
        if (submitBtn) submitBtn.onclick = () => showSubmitDialog();
        if (exitBtn) exitBtn.onclick = () => showExitDialog();
        if (palBtn) {
          palBtn.onclick = () => {
            const drawer = $<HTMLElement>("#drawer");
            if (drawer) {
              palBtn.setAttribute(
                "aria-expanded",
                String(drawer.classList.toggle("open"))
              );
            }
          };
        }
      }

      $<HTMLButtonElement>("#pal")?.setAttribute("aria-expanded", "false");

      const html = `<aside id="drawer"><h2>Question palette</h2>
        <div id="numbers">${status.map((s, j) => `<button type="button" class="${states[s]}" aria-current="${j === pos}" aria-label="Question ${j + 1}, ${labels[s]}">${j + 1}</button>`).join("")}</div>
        <div class="counts">${[1, 2, 3, 0].map((s) => `<div><span class="${states[s]}"></span>${labels[s]}<b>${counts[s]}</b></div>`).join("")}</div></aside>
        <div class="work"><section class="card exam">
        <div class="row spread"><b>Question ${pos + 1} / ${test.length}</b><span>+${marks} / ${-penalty}</span></div>
        <h3>${esc(q.t)}</h3>${q.o.map((o, j) => `<button type="button" aria-pressed="${q.pick === j}" class="choice ${q.pick === j ? "selected" : ""}"><b>${"ABCD"[j]}</b> ${esc(o)}</button>`).join("")}
        </section>
        <div class="controls"><button type="button" id="prev" ${pos ? "" : "disabled"}>Previous</button><button type="button" id="flag" aria-pressed="${q.mark}">${I("flag")} ${q.mark ? "Unmark" : "Mark for review"}</button><button type="button" id="clear" ${q.pick < 0 ? "disabled" : ""}>Clear response</button><button type="button" class="primary ribbon" id="next" ${pos === test.length - 1 ? "disabled" : ""}>Next</button></div></div>`;

      const offset = mainEl.querySelector("#numbers")?.scrollTop || 0;
      mainEl.innerHTML = html;
      const numbersEl = mainEl.querySelector("#numbers") as HTMLElement | null;
      if (numbersEl) {
        numbersEl.scrollTop = offset;
        const activeButton = numbersEl.querySelector<HTMLElement>("[aria-current=true]");
        if (
          activeButton &&
          (activeButton.offsetTop < offset ||
            activeButton.offsetTop + activeButton.offsetHeight >
              offset + numbersEl.clientHeight)
        ) {
          numbersEl.scrollTop = activeButton.offsetTop - 40;
        }
      }

      const move = (j: number) => {
        pos = j;
        saveExam();
        exam();
        window.scrollTo(0, 0);
      };

      mainEl.querySelectorAll<HTMLButtonElement>("#drawer button").forEach((b, j) => {
        b.onclick = () => move(j);
      });
      mainEl.querySelectorAll<HTMLButtonElement>(".choice").forEach((b, j) => {
        b.onclick = () => {
          q.pick = j;
          saveExam();
          exam();
          mainEl
            .querySelectorAll<HTMLButtonElement>(".choice")
            [j]?.focus({ preventScroll: true });
        };
      });
      const flagBtn = $<HTMLButtonElement>("#flag");
      const clearBtn = $<HTMLButtonElement>("#clear");
      const nextBtn = $<HTMLButtonElement>("#next");
      const prevBtn = $<HTMLButtonElement>("#prev");

      if (flagBtn) {
        flagBtn.onclick = () => {
          q.mark = !q.mark;
          saveExam();
          exam();
          $<HTMLButtonElement>("#flag")?.focus({ preventScroll: true });
        };
      }
      if (clearBtn) {
        clearBtn.onclick = () => {
          q.pick = -1;
          saveExam();
          exam();
        };
      }
      if (nextBtn) nextBtn.onclick = () => move(pos + 1);
      if (prevBtn) prevBtn.onclick = () => move(pos - 1);
      tick();
    };

    const begin = () => {
      test = mix(
        paper.map((q) => {
          const ids = mix([0, 1, 2, 3]);
          return {
            ...q,
            o: ids.map((j) => q.o[j]),
            a: ids.indexOf(q.a),
            pick: -1,
            mark: false,
          };
        })
      );
      window.scrollTo(0, 0);
      pos = 0;
      end = Date.now() + minutes * 60000;
      if (interval) clearInterval(interval);
      interval = setInterval(tick, 300);
      saveExam();
      exam();
    };

    const setup = () => {
      show(`<form id="setup" class="card">
        <div class="setup-title"><i>${I("settings")}</i><h1>Test Setup</h1><p>${paperTitle()}</p></div>
        <div class="row spread total">Total questions <b>${paper.length}</b></div>
        <label class="random">${I("shuffle")}<span>Shuffle questions and options<span>Change the order on every attempt.</span></span><input id="shuffle" type="checkbox" ${shuffle ? "checked" : ""}></label>
        <div class="fields"><label>Duration (minutes)<input id="mins" type="number" required min="1" max="600" value="${minutes}"></label>
        <label>Marks per question<input id="marks" type="number" required min="0.01" step="0.01" max="10000" value="${marks}"></label></div>
        <label for="pen">Negative marking per wrong answer</label>
        <div class="rates">${[0, 0.25, 0.5, 1].map((v) => `<button type="button" data-rate="${v}">${v ? "−" + v : "None"}</button>`).join("")}</div>
        <input id="pen" type="number" required min="0" max="10000" step="0.01" value="${penalty}" aria-label="Custom deduction per wrong answer">
        <output id="summary"></output>
        <button type="submit" class="primary ribbon" id="start">${I("play")} Start test</button>
        <button type="button" id="back">Review questions</button></form>`);

      const form = $<HTMLFormElement>("#setup");
      const pen = $<HTMLInputElement>("#pen");
      const points = $<HTMLInputElement>("#marks");
      const shuffleEl = $<HTMLInputElement>("#shuffle");
      const minsEl = $<HTMLInputElement>("#mins");
      const summaryEl = $<HTMLElement>("#summary");
      const backBtn = $<HTMLButtonElement>("#back");
      if (!form || !pen || !points || !summaryEl) return;

      const update = () => {
        form.querySelectorAll<HTMLButtonElement>("[data-rate]").forEach((b) => {
          b.setAttribute(
            "aria-pressed",
            String(pen.value !== "" && Number(b.dataset.rate) === Number(pen.value))
          );
        });
        summaryEl.innerHTML =
          points.validity.valid && pen.validity.valid
            ? `<b>+${+points.value} correct</b> · <b>${-pen.value} wrong</b> · 0 skipped`
            : "Enter valid marks and a positive or zero deduction.";
      };

      form.querySelectorAll<HTMLButtonElement>("[data-rate]").forEach((b) => {
        b.onclick = () => {
          pen.value = b.dataset.rate || "0";
          update();
        };
      });
      form.oninput = update;
      update();

      const remember = () => {
        shuffle = Boolean(shuffleEl?.checked);
        if (form.checkValidity() && minsEl) {
          marks = +points.value;
          minutes = +minsEl.value;
          penalty = +pen.value;
        }
      };

      if (backBtn) {
        backBtn.onclick = () => {
          remember();
          preview();
        };
      }
      form.onsubmit = (e) => {
        e.preventDefault();
        remember();
        begin();
      };
    };

    const preview = () => {
      savePaper();
      const gap = paper.some((q, i) => q.n !== i + 1);
      const missingQs = paper.filter((q) => q.a < 0).map((q) => "Q" + q.n);
      const emptyOptQs = paper.flatMap((q) =>
        q.o
          .map((o, j) => (!String(o || "").trim() ? `Q${q.n} (${"ABCD"[j]})` : null))
          .filter(Boolean)
      );

      show(`<small>PAPER PREVIEW</small><h1>${paper.length} ${paper.length === 1 ? "question" : "questions"} found</h1><p>${esc(title)} · Review questions, options, and answers before starting.</p>
        ${gap ? '<p class="warn">Some question numbers are missing or repeated. Check the sequence below.</p>' : ""}
        ${missingQs.length ? `<p class="warn" id="missing-warn">Missing answers (${missingQs.length}): ${missingQs.join(", ")}. Questions without an answer key will not count toward your score unless you set one below.</p>` : '<p class="good ok-banner" id="missing-ok">All answers found — 0 missing.</p>'}
        ${emptyOptQs.length ? `<p class="warn" id="empty-opt-warn">Empty option(s) detected: ${emptyOptQs.join(", ")}. Fill in or delete incomplete questions before continuing.</p>` : ""}
        <p class="warn" id="preview-err" hidden></p>
        <div class="row"><button type="button" id="configure" class="primary">Continue to setup ${I("arrow-right")}</button><button type="button" id="discard">Delete paper</button></div>
        ${paper
          .map(
            (q) =>
              `<article class="card"><div class="row"><b>Q${q.n}</b><input aria-label="Question ${q.n}" value="${esc(q.t)}"><button type="button" aria-label="Delete ${q.n}">${I("trash-2")}</button></div><div class="opts">${q.o
                .map(
                  (o, j) =>
                    `<label>${"ABCD"[j]} <input class="${!String(o || "").trim() ? "opt-empty" : ""}" value="${esc(o)}" placeholder="Option ${"ABCD"[j]} is empty"></label>`
                )
                .join("")}</div>Correct answer <select aria-label="Correct answer for Q${q.n}"><option value="-1">Unknown</option>${q.o
                .map(
                  (_, j) =>
                    `<option value="${j}" ${j === q.a ? "selected" : ""}>${"ABCD"[j]}</option>`
                )
                .join("")}</select></article>`
          )
          .join("")}<button type="button" class="primary" id="continueBottom">Continue to setup ${I("arrow-right")}</button>`);

      const sync = () => {
        mainEl.querySelectorAll("article").forEach((el, i) => {
          const [t, ...o] = Array.from(el.querySelectorAll("input"), (x) =>
            x.value.trim()
          );
          const sel = el.querySelector("select");
          if (paper[i]) {
            Object.assign(paper[i], { t, o, a: sel ? +sel.value : -1 });
          }
        });
        savePaper();
      };

      mainEl
        .querySelectorAll("article input, article select")
        .forEach((el) => el.addEventListener("change", sync));

      mainEl
        .querySelectorAll<HTMLButtonElement>("article button")
        .forEach((b, i) => {
          b.onclick = () => {
            sync();
            paper.splice(i, 1);
            savePaper();
            if (paper.length) preview();
            else upload();
          };
        });

      const discardBtn = $<HTMLButtonElement>("#discard");
      if (discardBtn) {
        discardBtn.onclick = () => {
          paper = [];
          savePaper();
          upload();
        };
      }

      const handleContinue = () => {
        sync();
        if (paper.some((q) => !q.t || q.o.some((v) => !String(v || "").trim()))) {
          const pe = $<HTMLElement>("#preview-err");
          if (pe) {
            pe.hidden = false;
            pe.textContent =
              "Please fill in all blank questions and options, or delete incomplete questions before starting.";
            pe.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          return;
        }
        setup();
      };

      const continueTop = $<HTMLButtonElement>("#configure");
      const continueBot = $<HTMLButtonElement>("#continueBottom");
      if (continueTop) continueTop.onclick = handleContinue;
      if (continueBot) continueBot.onclick = handleContinue;
    };

    const upload = () => {
      const resumable = loadActiveExam();
      const savedP = loadSavedPaper();
      const resumeBanner = resumable
        ? `<section class="card resume-banner"><div><b>Unfinished test found:</b> ${esc(resumable.title.replace(/\.(pdf|docx|png|jpe?g)$/i, ""))} · ${resumable.test.filter((q) => q.pick >= 0).length} / ${resumable.test.length} answered</div><div class="row"><button type="button" class="primary" id="resume-exam">Resume test</button><button type="button" id="discard-exam">Discard</button></div></section>`
        : savedP
          ? `<section class="card resume-banner"><div><b>Last uploaded paper saved on this device:</b> ${esc(savedP.title.replace(/\.(pdf|docx|png|jpe?g)$/i, ""))} (${savedP.paper.length} questions)</div><div class="row"><button type="button" class="primary" id="restore-paper">Open preview</button><button type="button" id="discard-paper">Discard</button></div></section>`
          : "";

      show(`<h1>PDF Exam</h1>${resumeBanner}<section class="card center"><i>${I("upload")}</i><h2>Choose your question paper</h2><p>PDF, DOCX or image · Browser-only, nothing is uploaded</p><label class="btn primary">Upload paper<input id="file" type="file" hidden accept=".pdf,.docx,image/*"></label><div id="extract-prog" class="extract-prog" hidden><progress id="prog" max="100" value="0"></progress><p id="status" role="status" aria-live="polite"></p></div><p id="upload-err" class="warn" hidden></p>${trust()}</section><p>Format example &nbsp; 1. What is the capital of India? &nbsp; A) Delhi B) Pune C) Agra D) Jaipur &nbsp; • &nbsp; Use a separate “Answer Key” heading and list answers as 1-A, 2-B, etc.</p>`);

      const resumeBtn = $<HTMLButtonElement>("#resume-exam");
      if (resumeBtn && resumable) {
        resumeBtn.onclick = () => {
          ({ title, paper, test, pos, end, marks, penalty, minutes, shuffle } =
            resumable);
          if (end <= Date.now()) end = Date.now() + 60000;
          if (interval) clearInterval(interval);
          interval = setInterval(tick, 300);
          exam();
        };
      }
      const discardExamBtn = $<HTMLButtonElement>("#discard-exam");
      if (discardExamBtn) {
        discardExamBtn.onclick = () => {
          try {
            localStorage.removeItem("activeExam");
          } catch {}
          upload();
        };
      }
      const restorePaperBtn = $<HTMLButtonElement>("#restore-paper");
      if (restorePaperBtn && savedP) {
        restorePaperBtn.onclick = () => {
          ({ title, paper, minutes, marks, penalty, shuffle } = savedP);
          preview();
        };
      }
      const discardPaperBtn = $<HTMLButtonElement>("#discard-paper");
      if (discardPaperBtn) {
        discardPaperBtn.onclick = () => {
          try {
            localStorage.removeItem("savedPaper");
          } catch {}
          paper = [];
          upload();
        };
      }

      const progWrap = $<HTMLElement>("#extract-prog");
      const prog = $<HTMLProgressElement>("#prog");
      const status = $<HTMLElement>("#status");
      const errBox = $<HTMLElement>("#upload-err");
      const fileInput = $<HTMLInputElement>("#file");

      // Lazy-load PDF.js + worker only when Exam Practice opens
      ensureExtract()
        .then((m) => m.warmPdf())
        .catch((err) => console.warn("PDF prefetch:", err));

      if (fileInput) {
        fileInput.onchange = async (e) => {
          const inputEl = e.target as HTMLInputElement;
          const f = inputEl.files?.[0];
          if (!f || !progWrap || !prog || !status || !errBox) return;

          inputEl.disabled = true;
          errBox.hidden = true;
          progWrap.hidden = false;
          prog.value = 5;
          status.textContent = "Starting local reader…";

          try {
            const m = await ensureExtract();
            const data = await m.read(f, (pct, msg) => {
              if (!status.isConnected) return;
              if (pct === null) prog.removeAttribute("value");
              else prog.value = pct;
              status.textContent = msg;
            });
            if (!data.some((q) => q.t && q.o.filter(Boolean).length >= 2)) {
              throw new Error("no-questions");
            }
            if (status.isConnected) {
              minutes = 36;
              title = f.name;
              paper = data;
              savePaper();
              preview();
            }
          } catch (err) {
            console.warn(err);
            progWrap.hidden = true;
            errBox.hidden = false;
            errBox.textContent =
              "We could not read questions from this file. Please try a clearer scan or a paper with numbered questions and A–D options.";
          } finally {
            inputEl.disabled = false;
            inputEl.value = "";
          }
        };
      }
    };

    const openPhoto = async (token: number) => {
      show(
        "<h1>Photo &amp; Signature</h1><section class=\"card center\"><p>Loading Photo &amp; Signature tool and local face checks…</p></section>"
      );
      try {
        if (!photoMod) {
          photoMod = await importSarkariModule<PhotoModule>("/sarkari-assets/photo.js");
        }
        await photoMod.models();
        if (disposed || token !== routeToken) return;
        photoMod.photo(show);
      } catch (e) {
        console.error(e);
        if (!disposed && token === routeToken) {
          show(
            '<h1>Photo &amp; Signature</h1><p class="warn">Could not load the photo tool. Please reload the page.</p>'
          );
        }
      }
    };

    const openTyping = async (token: number) => {
      show(
        '<h1>Typing Test</h1><section class="card center"><p>Loading typing test &amp; exam presets…</p></section>'
      );
      try {
        if (!typingMod) {
          typingMod = await importSarkariModule<TypingModule>("/sarkari-assets/typing.js");
        }
        if (disposed || token !== routeToken) return;
        typingMod.typing(show, (fn) => {
          typingGuard = fn;
        });
      } catch (e) {
        console.error(e);
        if (!disposed && token === routeToken) {
          show(
            '<h1>Typing Test</h1><p class="warn">Could not load the typing test. Please reload the page.</p>'
          );
        }
      }
    };

    const mock = () => {
      show(
        '<h1>Mock Tests</h1><section class="card"><small>GENERAL APTITUDE</small><h2>Quick practice</h2><p>Maths · Reasoning · GK &nbsp; / &nbsp; 5 questions</p><button type="button" class="primary">Preview test</button></section>'
      );
      const btn = mainEl.querySelector<HTMLButtonElement>("button");
      if (btn) {
        btn.onclick = () => {
          title = "Quick practice";
          minutes = 5;
          paper = [
            ["What is 25% of 240?", 45, 60, 55, 80, 1],
            ["Complete the series: 3, 6, 12, 24, ?", 28, 36, 48, 42, 2],
            [
              "When did the Constitution of India come into force?",
              "26 Jan 1950",
              "15 Aug 1947",
              "26 Nov 1949",
              "2 Oct 1950",
              0,
            ],
            ["12 × 8 + 4 = ?", 96, 98, 104, 100, 3],
            ["Which is the odd one out?", "Square", "Triangle", "Circle", "Cube", 3],
          ].map(([t, ...v], i) => ({
            t: String(t),
            n: i + 1,
            o: v.slice(0, 4).map(String),
            a: Number(v[4]),
          }));
          preview();
        };
      }
    };

    const dashboard = (token: number) => {
      const g = historyList.filter((r) => r.total);
      show(
        `<h1>Dashboard</h1><section class="card" id="latest" aria-live="polite"></section><div class="card"><h3>${historyList.length} ${historyList.length === 1 ? "attempt" : "attempts"} · Average ${g.length ? ((g.reduce((a, r) => a + r.score / r.total, 0) * 100) / g.length).toFixed(1) + "%" : "—"}</h3>Saved on this device only</div><h2>Recent tests</h2>${
          historyList
            .map(
              (r) =>
                `<article class="card"><b>${esc(r.title)}</b><p>${r.date} · ${r.total ? r.score + " / " + r.total : "Unscored"}</p><button type="button">Review</button> <button type="button">Delete</button></article>`
            )
            .join("") ||
          '<a href="/sarkari-toolbox#mock">Take your first mock test →</a>'
        }`
      );
      void mountLatest(3, token);
      mainEl.querySelectorAll("article").forEach((el, i) => {
        const revBtn = el.querySelector<HTMLButtonElement>("button");
        const delBtn = el.lastElementChild as HTMLButtonElement | null;
        if (revBtn) revBtn.onclick = () => result(historyList[i]);
        if (delBtn) {
          delBtn.onclick = () => {
            historyList.splice(i, 1);
            save();
            dashboard(routeToken);
          };
        }
      });
    };

    const home = (token: number) => {
      show(`<section class="hero launch"><h1>Sarkari Toolbox</h1>
        <div class="launchers">
        <a class="launch-card" href="/sarkari-toolbox/exam-practice" data-sarkari-route="pdf"><div class="banner"><b>TOOL 01</b><b>MOCK TEST</b>${illustration("pdf")}</div><div class="description"><h2>Government Exam <em>Practice Tests</em></h2><p>Build a timed mock, practise a previous year’s paper or upload your own PDF.</p><span>Create Mock Test ${I("arrow-right")}</span></div></a>
        <a class="launch-card" href="/sarkari-toolbox/photo-signature" data-sarkari-route="photo"><div class="banner"><b>TOOL 02</b><b>IMAGE</b>${illustration("photo")}</div><div class="description"><h2>Prepare photo or signature</h2><p>Get your photo and signature ready for government exams and applications.</p><span>Choose Form ${I("arrow-right")}</span></div></a>
        <a class="launch-card launch-typing" href="/sarkari-toolbox/typing-test" data-sarkari-route="typing"><div class="banner"><b>TOOL 03</b><b>TYPING</b>${illustration("typing")}</div><div class="description"><h2>Typing Test</h2><p>SSC CHSL, DEO, DEST, RRB NTPC, Court &amp; RBI presets — Mangal &amp; Kruti Dev scoring.</p><span>Start Typing ${I("arrow-right")}</span></div></a>
        </div>${trust()}</section>
        <section class="card" id="latest" aria-live="polite"></section>
        <a class="card tool mock-link" href="/sarkari-toolbox#mock" data-sarkari-route="mock"><i>${I("book-open")}</i><div><h3>Mock Tests</h3><p>Practise maths, general knowledge and reasoning.</p></div>${I("arrow-right")}</a>
        <div class="sarkari-legal-strip">
          <a href="/sarkari-toolbox/dashboard" data-sarkari-route="dashboard">Dashboard / My Attempts</a>
          <span>·</span>
          <a href="/sarkari-toolbox/updates" data-sarkari-route="updates">Sarkari Naukri update</a>
          <span>·</span>
          <a href="/sarkari-toolbox#privacy" data-sarkari-route="privacy">Privacy Notice</a>
          <span>·</span>
          <a href="/sarkari-toolbox#terms" data-sarkari-route="terms">Terms of Use</a>
        </div>`);
      void mountLatest(1, token);
    };

    const renderRoute = (target: InternalRouteId) => {
      const token = ++routeToken;
      currentRoute = target;
      setActiveRoute(target);
      if (target !== "photo") {
        photoMod?.stopCamera?.();
      }

      if (
        target === "home" ||
        target === "pdf" ||
        target === "typing" ||
        target === "photo" ||
        target === "dashboard" ||
        target === "updates"
      ) {
        document.title = SARKARI_ROUTE_META[target].title;
      } else if (target === "mock") {
        document.title = "Mock Tests – Sarkari Exam Practice | Neepank";
      } else if (target === "privacy") {
        document.title = "Privacy Notice – Sarkari Exam Practice | Neepank";
      } else {
        document.title = "Terms – Sarkari Exam Practice | Neepank";
      }

      if (target === "home") home(token);
      else if (target === "pdf") {
        mainEl.innerHTML = "";
        void syncBellBadge(token);
      } else if (target === "mock") {
        mock();
        void syncBellBadge(token);
      } else if (target === "typing") {
        void openTyping(token);
        void syncBellBadge(token);
      } else if (target === "photo") {
        void openPhoto(token);
        void syncBellBadge(token);
      } else if (target === "dashboard") {
        dashboard(token);
      } else if (target === "updates") {
        void openUpdates(token);
      } else if (target === "privacy") {
        show(
          '<h1>Privacy</h1><p>Your browser processes files on your device. It stores test questions, answers, typing history and results locally. On a shared device, delete your attempts from the Dashboard or Typing Progress. The app does not save your photos. Clearing site data also removes your test history.</p><p><a href="/sarkari-toolbox" data-sarkari-route="home" class="btn">← Back to Sarkari Tools</a></p>'
        );
        void syncBellBadge(token);
      } else {
        show(
          '<h1>Terms</h1><p>Use only papers you have permission to use. Text recognition, typing checks and photo checks can make mistakes. Review your files and the official exam notice before submitting. Neepank is not a government portal.</p><p><a href="/sarkari-toolbox" data-sarkari-route="home" class="btn">← Back to Sarkari Tools</a></p>'
        );
        void syncBellBadge(token);
      }
    };

    const urlForRoute = (target: InternalRouteId): string => {
      if (target === "mock") return "/sarkari-toolbox#mock";
      if (target === "privacy") return "/sarkari-toolbox#privacy";
      if (target === "terms") return "/sarkari-toolbox#terms";
      return SARKARI_ROUTE_META[target].path;
    };

    const navigateTo = (target: InternalRouteId, pushHistory = true) => {
      if (currentRoute === "pdf" && target !== "pdf" && examPrepGuardRef.current) {
        const allow = examPrepGuardRef.current(() => {
          examPrepGuardRef.current = null;
          navigateTo(target, pushHistory);
        });
        if (!allow) return;
      }
      if (interval) {
        showExitDialog(() => {
          navigateTo(target, pushHistory);
        });
        return;
      }
      if (typingGuard) {
        if (!typingGuard()) return;
        typingGuard = null;
      }
      if (pushHistory) {
        const nextUrl = urlForRoute(target);
        if (window.location.pathname + window.location.hash !== nextUrl) {
          window.history.pushState(null, "", nextUrl);
        }
      }
      renderRoute(target);
    };

    navigateRef.current = navigateTo;
    bellActionRef.current = () => {
      if (updatesMod) {
        updatesMod.toggleBellAction(currentRoute === "updates", handleOpenUpdates);
      } else {
        pendingUpdatesViewMode = "Unread";
        navigateTo("updates", true);
      }
    };

    const handleMainClick = (e: MouseEvent) => {
      const targetEl = e.target as HTMLElement | null;
      const anchor = targetEl?.closest("a");
      if (!anchor) return;
      const dataRoute = anchor.getAttribute("data-sarkari-route") as InternalRouteId | null;
      const href = anchor.getAttribute("href") || "";

      if (dataRoute) {
        e.preventDefault();
        navigateTo(dataRoute, true);
        return;
      }
      if (href === "#pdf" || href === "/sarkari-toolbox/exam-practice") {
        e.preventDefault();
        navigateTo("pdf", true);
      } else if (href === "#photo" || href === "/sarkari-toolbox/photo-signature") {
        e.preventDefault();
        navigateTo("photo", true);
      } else if (href === "#typing" || href === "/sarkari-toolbox/typing-test") {
        e.preventDefault();
        navigateTo("typing", true);
      } else if (href === "#dashboard" || href === "/sarkari-toolbox/dashboard") {
        e.preventDefault();
        navigateTo("dashboard", true);
      } else if (href === "#updates" || href === "/sarkari-toolbox/updates") {
        e.preventDefault();
        navigateTo("updates", true);
      } else if (href === "#home" || href === "/sarkari-toolbox") {
        e.preventDefault();
        navigateTo("home", true);
      } else if (href === "#mock" || href === "/sarkari-toolbox#mock") {
        e.preventDefault();
        navigateTo("mock", true);
      } else if (href === "#privacy" || href === "/sarkari-toolbox#privacy") {
        e.preventDefault();
        navigateTo("privacy", true);
      } else if (href === "#terms" || href === "/sarkari-toolbox#terms") {
        e.preventDefault();
        navigateTo("terms", true);
      }
    };

    const handlePopOrHash = () => {
      const next = getRouteFromLocation(initialPage);
      if (currentRoute === "pdf" && next === "pdf") return;
      navigateTo(next, false);
    };

    mainEl.addEventListener("click", handleMainClick);
    window.addEventListener("popstate", handlePopOrHash);
    window.addEventListener("hashchange", handlePopOrHash);

    ensureIconsLoaded()
      .catch((err) => {
        console.warn("Icons script fallback:", err);
      })
      .finally(() => {
        if (disposed) return;
        setBooted(true);
        const startRoute = getRouteFromLocation(initialPage);
        renderRoute(startRoute);
      });

    return () => {
      disposed = true;
      if (interval) clearInterval(interval);
      mainEl.removeEventListener("click", handleMainClick);
      window.removeEventListener("popstate", handlePopOrHash);
      window.removeEventListener("hashchange", handlePopOrHash);
      closeModal();
      photoMod?.stopCamera?.();
      updatesMod?.cleanupUpdatesSync();
      shellEl.querySelector("#session")?.remove();
    };
  }, [initialPage]);

  const handleSubNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: SarkariPageId
  ) => {
    e.preventDefault();
    navigateRef.current(target, true);
  };

  const currentMeta =
    activeRoute === "mock" || activeRoute === "privacy" || activeRoute === "terms"
      ? SARKARI_ROUTE_META.home
      : SARKARI_ROUTE_META[activeRoute];

  return (
    <div
      ref={shellRef}
      className={`nk-landing sarkari-shell ${theme === "dark" ? "dark" : ""}`}
      data-theme={theme}
      id="top"
    >
      {/* Shared Neepank Top Header — exact same links, logo, theme toggle and CTA */}
      <header className={`nk-header ${scrolled ? "nk-scrolled" : ""}`} role="banner">
        <div className="nk-container">
          <div className="nk-nav-inner">
            <Link href="/" className="nk-brand" aria-label="Neepank Toolbox Home">
              <img
                src="/landing/assets/neepank-logo.webp"
                alt="Neepank Toolbox"
                className="nk-brand-logo-img"
                width={143}
                height={32}
                decoding="async"
              />
            </Link>

            <nav className="nk-nav-links" aria-label="Main Navigation">
              <Link href="/#popular-tools" className="nk-nav-link">
                Popular
              </Link>
              <Link href="/#tools" className="nk-nav-link">
                All Tools
              </Link>
              <Link href="/#how-it-works" className="nk-nav-link">
                How it works
              </Link>
              <Link href="/#faq" className="nk-nav-link">
                FAQ
              </Link>

              <button
                type="button"
                className="nk-theme-toggle nk-nav-theme-btn"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                <svg
                  className="nk-theme-svg nk-theme-sun"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
                <svg
                  className="nk-theme-svg nk-theme-moon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              </button>

              <Link
                href="/neepank-toolbox"
                onClick={() => setMobileNavOpen(false)}
                className="nk-nav-cta"
              >
                <span className="nk-nav-cta-full">Explore All Tools</span>
                <span className="nk-nav-cta-short">Toolbox</span>
                <span className="nk-arrow-icon" aria-hidden="true">→</span>
              </Link>

              <button
                type="button"
                className="nk-mobile-menu-btn"
                onClick={() => setMobileNavOpen((v) => !v)}
                aria-expanded={mobileNavOpen}
                aria-controls="nk-sarkari-mobile-drawer"
                aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
              >
                {mobileNavOpen ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </svg>
                )}
              </button>
            </nav>
          </div>

          {mobileNavOpen && (
            <nav
              id="nk-sarkari-mobile-drawer"
              className="nk-mobile-drawer"
              aria-label="Mobile Navigation"
            >
              <Link
                href="/#tool-search"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                Quick Tool Finder
              </Link>
              <Link
                href="/#popular-tools"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                Popular Tools
              </Link>
              <Link
                href="/#tools"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                Explore All Tools
              </Link>
              <Link
                href="/#how-it-works"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                How It Works
              </Link>
              <Link
                href="/#faq"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                FAQ
              </Link>
              <Link
                href="/neepank-toolbox"
                className="nk-mobile-drawer-cta"
                onClick={() => setMobileNavOpen(false)}
              >
                Open Toolbox Workspace →
              </Link>
            </nav>
          )}
        </div>
      </header>

      {/* Sarkari section sub-navigation & active timed exam session bar */}
      <div id="sarkari-topbar" className="sarkari-topbar">
        <div className="bar" ref={topbarBarRef}>
          <nav aria-label="Sarkari Exam Tools Navigation">
            <Link
              href="/sarkari-toolbox"
              className={activeRoute === "home" ? "active" : ""}
              onClick={(e) => handleSubNavClick(e, "home")}
            >
              Sarkari Home
            </Link>
            <Link
              href="/sarkari-toolbox/exam-practice"
              className={activeRoute === "pdf" ? "active" : ""}
              onClick={(e) => handleSubNavClick(e, "pdf")}
            >
              Exam Practice
            </Link>
            <Link
              href="/sarkari-toolbox/typing-test"
              className={activeRoute === "typing" ? "active" : ""}
              onClick={(e) => handleSubNavClick(e, "typing")}
            >
              Typing Test
            </Link>
            <Link
              href="/sarkari-toolbox/photo-signature"
              className={activeRoute === "photo" ? "active" : ""}
              onClick={(e) => handleSubNavClick(e, "photo")}
            >
              Photo &amp; Signature
            </Link>
            <Link
              href="/sarkari-toolbox/dashboard"
              className={activeRoute === "dashboard" ? "active" : ""}
              onClick={(e) => handleSubNavClick(e, "dashboard")}
            >
              Dashboard
            </Link>
            <Link
              href="/sarkari-toolbox/updates"
              className={activeRoute === "updates" ? "active" : ""}
              onClick={(e) => handleSubNavClick(e, "updates")}
            >
              Sarkari Naukri update
            </Link>
            <span className="sarkari-privacy-pill">
              Browser-only · No server upload
            </span>
          </nav>
          <button
            id="bell"
            type="button"
            aria-label="Sarkari Naukri update"
            onClick={() => bellActionRef.current()}
          />
        </div>
      </div>

      {/* Initial SSR landmark content replaced cleanly after client boot */}
      {!booted && (
        <div className="sarkari-ssr-preview" style={{ width: "min(1184px, 92%)", margin: "28px auto 0" }}>
          <h1 style={{ fontFamily: "var(--font-heading)", fontSize: "32px", marginBottom: "8px" }}>
            {currentMeta.h1}
          </h1>
          <p style={{ color: "var(--muted)", margin: 0 }}>{currentMeta.description}</p>
        </div>
      )}

      {/* Main container hosting lazy-loaded Exam Prep (on /exam-practice) + imperative Sarkari views */}
      <main className={`sarkari-main ${activeRoute === "pdf" ? "ep-host" : ""}`}>
        {booted && activeRoute === "pdf" && (
          <Suspense
            fallback={
              <div className="sarkari-ssr-preview" style={{ paddingTop: 12 }}>
                <p style={{ color: "var(--muted)", margin: 0 }}>
                  Loading Government Exam Practice Tests…
                </p>
              </div>
            }
          >
            <LazyExamPrepWorkspace onRegisterLeaveGuard={registerExamPrepGuard} />
          </Suspense>
        )}
        <div
          ref={mainRef}
          className="sarkari-imperative-host"
          hidden={activeRoute === "pdf"}
        />
      </main>

      {/* Shared Neepank Footer */}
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
              <Link href="/about" className="nk-footer-link">
                About
              </Link>
              <Link href="/contact" className="nk-footer-link">
                Contact Us
              </Link>
              <Link href="/terms" className="nk-footer-link">
                Terms
              </Link>
              <Link href="/privacy-policy" className="nk-footer-link">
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
    </div>
  );
}
