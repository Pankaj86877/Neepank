"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { parseUploadedPdf, ParsedPdfQuestion } from "./examPrepPdfParser";
import "./exam-prep.css";

const DATA_BASE = "/exam-prep/data";
const LS_HISTORY = "neepank-mock-history-v1";
const LS_SEEN = "neepank-mock-seen-v1";
const LS_BANNER_PAUSED = "neepank-banner-paused";
const LETTERS = ["A", "B", "C", "D", "E"] as const;

type ExamViewId = "dashboard" | "upload" | "hub" | "exam" | "result";

interface MarkingScheme {
  correct: number;
  wrong: number;
  blank: number;
}

interface BlueprintItem {
  subject: string;
  count: number;
}

interface BlueprintConfig {
  durationMinutes: number;
  marking: MarkingScheme;
  blueprint: BlueprintItem[];
}

interface BankInfo {
  slug: string;
  bankPath: string;
  questionCount: number;
  subjects: Record<string, number>;
  years: string[];
  sizeKB?: number;
}

interface PaperCatalogEntry {
  id: string;
  board: string;
  year: string;
  title: string;
  filename: string;
  set?: string;
  shift?: string | null;
  examDate?: string | null;
  language?: string;
  status: string;
  questionCount: number;
  answeredCount?: number;
  cleanCount?: number;
  explanationCount: number;
  subjects?: string[];
  durationMinutes?: number;
  marking?: MarkingScheme;
  pages?: number;
  jsonPath?: string | null;
}

interface CatalogData {
  totalEntries: number;
  readyPaperCount: number;
  partialPaperCount: number;
  totalBankQuestions: number;
  banks: Record<string, BankInfo>;
  papers: PaperCatalogEntry[];
}

interface QuestionItem {
  id?: string;
  paperId?: string;
  n: number;
  origN?: number;
  board?: string;
  year?: string;
  sourceType?: string;
  subject?: string;
  section?: string;
  t: string;
  o: string[];
  a: number;
  explanation?: string;
  passageId?: string;
  passage?: string;
  flags?: string[];
}

interface BankData {
  board: string;
  slug: string;
  questionCount: number;
  questions: QuestionItem[];
}

interface PaperFileData {
  id: string;
  meta?: {
    durationMinutes?: number;
    marking?: MarkingScheme;
    explanationCount?: number;
  };
  questions: QuestionItem[];
}

type QuestionState = "unvisited" | "skipped" | "answered" | "marked" | "ans-marked";

interface ActiveTestState {
  id: string;
  title: string;
  board: string;
  year: string;
  sourceMode: "random" | "pyq" | "upload";
  durationSec: number;
  marking: MarkingScheme;
  questions: QuestionItem[];
  remainingSec: number;
  elapsedSec: number;
  paused: boolean;
  responses: (number | null)[];
  states: QuestionState[];
  curIdx: number;
  sectionFilter: string;
}

interface HistoryEntry {
  id: string;
  title: string;
  board: string;
  year: string;
  date: string;
  score: number;
  maxMarks: number;
  accuracy: number;
  correct: number;
  wrong: number;
  skipped: number;
}

interface ResultDetail extends QuestionItem {
  userAns: number | null;
  status: "correct" | "wrong" | "skipped" | "ungraded";
  marked: boolean;
  idx: number;
}

interface ExamResultData {
  id: string;
  title: string;
  board: string;
  year: string;
  date: string;
  score: number;
  maxMarks: number;
  correct: number;
  wrong: number;
  skipped: number;
  accuracy: number;
  elapsedSec: number;
  marking: MarkingScheme;
  bySubject: Record<
    string,
    { total: number; correct: number; wrong: number; skipped: number; ungraded: number }
  >;
  details: ResultDetail[];
}

const SAMPLES: [string, string, string[], number, string][] = [
  [
    "Quant",
    "What is 15% of 840?",
    ["112", "120", "126", "132"],
    2,
    "10% is 84 and 5% is 42. Add them to get 126.",
  ],
  [
    "Reasoning",
    "What comes next?  3, 7, 15, 31, …",
    ["63", "61", "62", "65"],
    0,
    "Double each number and add 1.",
  ],
  [
    "English",
    "Each of the files ___ a label.",
    ["have", "has", "are", "were"],
    1,
    "“Each” takes a singular verb, “has”.",
  ],
  [
    "Quant",
    "₹900 is split in a 2 ∶ 3 ratio. What is the larger share?",
    ["₹360", "₹450", "₹500", "₹540"],
    3,
    "Three of five shares give ₹900 × 3/5 = ₹540.",
  ],
  [
    "Reasoning",
    "If CAT becomes DBU, how is DOG coded using the same shift?",
    ["EOG", "EPH", "FPI", "DNG"],
    1,
    "Move each letter forward one place.",
  ],
  [
    "English",
    "Which word means the opposite of “scarce”?",
    ["Rare", "Limited", "Plentiful", "Sparse"],
    2,
    "Plentiful means available in large amounts.",
  ],
];

const VIEW_NAMES: Record<ExamViewId, string> = {
  dashboard: "Dashboard",
  hub: "Mock Tests",
  upload: "Upload PDF",
  exam: "Test",
  result: "Summary",
};

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
}

function fmtStatusLabel(status: string): string {
  switch (status) {
    case "ready":
      return "Full test";
    case "partial":
      return "Short set";
    case "image_mcq":
    case "needs_ocr_review":
    case "needs_ocr":
    case "no_key_or_unparsed":
      return "Coming soon";
    case "descriptive":
      return "Descriptive paper";
    case "audio":
      return "Audio paper";
    case "incomplete":
      return "Unavailable";
    default:
      return status;
  }
}

function shuffleArr<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function practiceConfig(blueprints: Record<string, BlueprintConfig>, board: string): BlueprintConfig {
  return (
    blueprints[board] || {
      durationMinutes: 60,
      marking: { correct: 1, wrong: 0.25, blank: 0 },
      blueprint: [],
    }
  );
}

function practiceMinutes(cfg: BlueprintConfig, count: number): number {
  const total = cfg.blueprint?.reduce((n, item) => n + item.count, 0) || 100;
  return Math.max(10, Math.round((count * cfg.durationMinutes) / total));
}

function practicePool(bank: BankData, year: string, subject: string): QuestionItem[] {
  return bank.questions.filter(
    (q) =>
      (year === "all" || String(q.year) === year) &&
      (subject === "all" || q.subject === subject)
  );
}

function sectionPlan(
  cfg: BlueprintConfig,
  count: number,
  subject: string
): { subject: string; quota: number }[] {
  if (subject !== "all" || count < 20 || !cfg.blueprint?.length) return [];
  const total = cfg.blueprint.reduce((n, item) => n + item.count, 0);
  let weight = 0;
  let assigned = 0;
  return cfg.blueprint.map((item) => {
    weight += item.count;
    const cumulative = Math.round((count * weight) / total);
    const quota = cumulative - assigned;
    assigned = cumulative;
    return { subject: item.subject, quota };
  });
}

function selectWithPassages(
  orderedPool: QuestionItem[],
  quota: number,
  pickedIds: Set<string>
): QuestionItem[] {
  const byPassage = new Map<string, QuestionItem[]>();
  for (const q of orderedPool) {
    if (q.passageId) {
      const list = byPassage.get(q.passageId) || [];
      list.push(q);
      byPassage.set(q.passageId, list);
    }
  }
  const out: QuestionItem[] = [];
  for (const q of orderedPool) {
    if (out.length >= quota) break;
    const qid = q.id || `${q.paperId || ""}-q${q.n}`;
    if (pickedIds.has(qid)) continue;
    if (q.passageId) {
      const rawGroup = byPassage.get(q.passageId) || [];
      const group = rawGroup
        .filter((g) => !pickedIds.has(g.id || `${g.paperId || ""}-q${g.n}`))
        .slice(0, quota - out.length);
      if (group.length > 0) {
        group.sort((a, b) => a.n - b.n);
        for (const g of group) {
          pickedIds.add(g.id || `${g.paperId || ""}-q${g.n}`);
          out.push(g);
        }
      }
    } else {
      pickedIds.add(qid);
      out.push(q);
    }
  }
  return out;
}

export interface ExamPrepWorkspaceProps {
  onRegisterLeaveGuard?: (guard: ((proceed: () => void) => boolean) | null) => void;
}

export function ExamPrepWorkspace({ onRegisterLeaveGuard }: ExamPrepWorkspaceProps) {
  const epSessionRef = useRef<number>(0);
  const bankCacheRef = useRef<Map<string, BankData>>(new Map());
  const paperCacheRef = useRef<Map<string, PaperFileData>>(new Map());
  const dialogOutsideRef = useRef<boolean>(false);

  const [view, setView] = useState<ExamViewId>("dashboard");
  const [prevView, setPrevView] = useState<ExamViewId | null>(null);
  const viewRef = useRef<ExamViewId>("dashboard");
  const prevViewRef = useRef<ExamViewId | null>(null);

  const [bannerPaused, setBannerPaused] = useState(false);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [samplePick, setSamplePick] = useState<number | null>(null);
  const samplePromptRef = useRef<HTMLHeadingElement>(null);

  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [blueprints, setBlueprints] = useState<Record<string, BlueprintConfig>>({});
  const [catalogError, setCatalogError] = useState(false);

  const [historyList, setHistoryList] = useState<HistoryEntry[]>([]);
  const [seenIds, setSeenIds] = useState<string[]>([]);

  // Random Practice controls
  const [rpExam, setRpExam] = useState("");
  const [rpYear, setRpYear] = useState("all");
  const [rpSubject, setRpSubject] = useState("all");
  const [rpCountInput, setRpCountInput] = useState("100");
  const [rpAvailable, setRpAvailable] = useState<number | null>(null);
  const [rpBalancedNote, setRpBalancedNote] = useState(
    "Prioritises questions outside your recent attempts."
  );
  const [rpSummaryLine, setRpSummaryLine] = useState("Loading blueprint…");
  const [rpReady, setRpReady] = useState(false);
  const [rpBuilding, setRpBuilding] = useState(false);

  // Previous Year Papers controls
  const [pyqFilter, setPyqFilter] = useState<"playable" | "all">("playable");
  const [pyqExam, setPyqExam] = useState("");
  const [pyqYear, setPyqYear] = useState("");
  const [pyqLang, setPyqLang] = useState("all");
  const [pyqPaperId, setPyqPaperId] = useState("");
  const [pyqQuestions, setPyqQuestions] = useState<QuestionItem[]>([]);
  const [pyqJump, setPyqJump] = useState("0");

  // Upload PDF controls
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dropActive, setDropActive] = useState(false);
  const [miniDropActive, setMiniDropActive] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ pct: number; msg: string } | null>(null);
  const [uploadedQuestions, setUploadedQuestions] = useState<ParsedPdfQuestion[]>([]);
  const [showUploadSetup, setShowUploadSetup] = useState(false);
  const [upTitle, setUpTitle] = useState("Uploaded Paper");
  const [upDuration, setUpDuration] = useState("30");
  const [upPosMarks, setUpPosMarks] = useState("1");
  const [upNegMarks, setUpNegMarks] = useState("0.25");
  const [uploadNotice, setUploadNotice] = useState("");

  // Live exam & result
  const [activeTest, setActiveTest] = useState<ActiveTestState | null>(null);
  const activeTestRef = useRef<ActiveTestState | null>(null);
  const lastLaunchConfigRef = useRef<{
    id: string;
    title: string;
    board: string;
    year: string;
    sourceMode: "random" | "pyq" | "upload";
    durationSec: number;
    marking: MarkingScheme;
    questions: QuestionItem[];
  } | null>(null);
  const [lastResult, setLastResult] = useState<ExamResultData | null>(null);
  const [reviewFilter, setReviewFilter] = useState<
    "all" | "wrong" | "correct" | "skipped" | "marked"
  >("all");
  const questionPaneRef = useRef<HTMLDivElement>(null);

  // Dialogs & Toast
  const dlgLeaveRef = useRef<HTMLDialogElement>(null);
  const dlgSubmitRef = useRef<HTMLDialogElement>(null);
  const dlgPreviewRef = useRef<HTMLDialogElement>(null);
  const dlgHistoryRef = useRef<HTMLDialogElement>(null);
  const [previewData, setPreviewData] = useState<{
    entry: PaperCatalogEntry;
    questions: QuestionItem[];
    explCount: number;
  } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingExitRef = useRef<(() => void) | ExamViewId | "back" | null>(null);
  const leaveFromPopStateRef = useRef<boolean>(false);

  useEffect(() => {
    activeTestRef.current = activeTest;
  }, [activeTest]);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  useEffect(() => {
    prevViewRef.current = prevView;
  }, [prevView]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const fetchJson = useCallback(async <T,>(path: string): Promise<T> => {
    const res = await fetch(`${DATA_BASE}/${path}`, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${path}`);
    return res.json();
  }, []);

  const loadBank = useCallback(
    async (board: string, cat: CatalogData): Promise<BankData> => {
      const cached = bankCacheRef.current.get(board);
      if (cached) return cached;
      const info = cat.banks[board];
      if (!info) throw new Error(`No bank for ${board}`);
      const data = await fetchJson<BankData>(info.bankPath);
      bankCacheRef.current.set(board, data);
      return data;
    },
    [fetchJson]
  );

  const loadPaper = useCallback(
    async (entry: PaperCatalogEntry): Promise<PaperFileData | null> => {
      if (!entry.jsonPath) return null;
      const cached = paperCacheRef.current.get(entry.id);
      if (cached) return cached;
      const data = await fetchJson<PaperFileData>(entry.jsonPath);
      paperCacheRef.current.set(entry.id, data);
      return data;
    },
    [fetchJson]
  );

  const displayView = useCallback((name: ExamViewId, previous: ExamViewId | null) => {
    viewRef.current = name;
    prevViewRef.current = previous;
    setView(name);
    setPrevView(previous);
    document.title = `${VIEW_NAMES[name]} · Neepank Exam Prep`;
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, []);

  const navigateView = useCallback(
    (name: ExamViewId) => {
      const cur = viewRef.current;
      if (cur === name) return;
      if (cur === "exam" && name !== "result") {
        leaveFromPopStateRef.current = false;
        pendingExitRef.current = name;
        dlgLeaveRef.current?.showModal();
        return;
      }
      const replace = !cur || cur === "exam" || cur === "result";
      const previous = replace ? prevViewRef.current : cur;
      const stateObj = {
        epSession: epSessionRef.current,
        epView: name,
        epPrev: previous,
      };
      if (replace) {
        window.history.replaceState(stateObj, "");
      } else {
        window.history.pushState(stateObj, "");
      }
      displayView(name, previous);
    },
    [displayView]
  );

  const handleBackLink = useCallback(() => {
    if (viewRef.current === "exam") {
      leaveFromPopStateRef.current = false;
      pendingExitRef.current = "back";
      dlgLeaveRef.current?.showModal();
      return;
    }
    if (prevViewRef.current) {
      window.history.back();
    } else {
      navigateView("dashboard");
    }
  }, [navigateView]);

  // Initial storage + catalog load + browser Back/Forward history wiring
  useEffect(() => {
    let cancelled = false;
    epSessionRef.current = Date.now();
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const savedHist = JSON.parse(localStorage.getItem(LS_HISTORY) || "[]");
        const savedSeen = JSON.parse(localStorage.getItem(LS_SEEN) || "[]");
        setHistoryList(Array.isArray(savedHist) ? savedHist : []);
        setSeenIds(Array.isArray(savedSeen) ? savedSeen : []);
        setBannerPaused(localStorage.getItem(LS_BANNER_PAUSED) === "true");
      } catch {}
    });

    const requestedView = new URLSearchParams(window.location.search).get("view");
    const initialView: ExamViewId =
      requestedView === "mock-tests"
        ? "hub"
        : requestedView === "upload-paper"
          ? "upload"
          : "dashboard";
    window.history.replaceState(
      { epSession: epSessionRef.current, epView: initialView, epPrev: null },
      ""
    );
    queueMicrotask(() => {
      if (!cancelled) displayView(initialView, null);
    });

    const onPopState = (ev: PopStateEvent) => {
      const openDialog = document.querySelector<HTMLDialogElement>("dialog.ep-dialog[open]");
      if (openDialog || (viewRef.current === "exam" && activeTestRef.current)) {
        if (openDialog) {
          window.history.pushState(
            {
              epSession: epSessionRef.current,
              epView: viewRef.current,
              epPrev: prevViewRef.current,
            },
            ""
          );
          openDialog.close();
        } else {
          leaveFromPopStateRef.current = true;
          pendingExitRef.current = "back";
          dlgLeaveRef.current?.showModal();
        }
        return;
      }

      const st = ev.state as {
        epSession?: number;
        epView?: ExamViewId;
        epPrev?: ExamViewId | null;
      } | null;
      if (st?.epSession === epSessionRef.current && st.epView) {
        if (st.epView === "exam") {
          window.history.replaceState(
            { epSession: epSessionRef.current, epView: "dashboard", epPrev: null },
            ""
          );
          displayView("dashboard", null);
        } else {
          displayView(st.epView, st.epPrev || null);
        }
      }
    };

    window.addEventListener("popstate", onPopState);

    Promise.all([
      fetchJson<CatalogData>("catalog.json"),
      fetchJson<Record<string, BlueprintConfig>>("blueprints.json").catch(() => ({})),
    ])
      .then(([cat, bps]) => {
        if (cancelled) return;
        setCatalog(cat);
        setBlueprints(bps);
        const sortedBoards = Object.entries(cat.banks).sort((a, b) => {
          if (a[0] === "IBPS PO") return -1;
          if (b[0] === "IBPS PO") return 1;
          return b[1].questionCount - a[1].questionCount;
        });
        if (sortedBoards.length) {
          const initialBoard = sortedBoards[0][0];
          setRpExam(initialBoard);
          const cfg = practiceConfig(bps, initialBoard);
          const total = cfg.blueprint?.reduce((n, item) => n + item.count, 0) || 50;
          setRpCountInput(String(Math.min(total, sortedBoards[0][1].questionCount)));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCatalogError(true);
          showToast("Could not load mock tests right now. Please refresh and try again.");
        }
      });

    return () => {
      cancelled = true;
      window.removeEventListener("popstate", onPopState);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (onRegisterLeaveGuard) onRegisterLeaveGuard(null);
    };
  }, [displayView, fetchJson, onRegisterLeaveGuard, showToast]);

  // Register route-change leave guard with SarkariApp shell
  useEffect(() => {
    if (!onRegisterLeaveGuard) return;
    if (view === "exam" && activeTest) {
      onRegisterLeaveGuard((proceed) => {
        leaveFromPopStateRef.current = false;
        pendingExitRef.current = proceed;
        dlgLeaveRef.current?.showModal();
        return false;
      });
    } else {
      onRegisterLeaveGuard(null);
    }
  }, [activeTest, onRegisterLeaveGuard, view]);

  // Live timer countdown inside Active Exam
  const activeTestPaused = activeTest?.paused ?? false;
  const activeTestId = activeTest?.id ?? "";
  const activeTestHasInstance = Boolean(activeTest);
  useEffect(() => {
    if (view !== "exam" || !activeTestHasInstance || activeTestPaused) return;
    const id = setInterval(() => {
      setActiveTest((prev) => {
        if (!prev || prev.paused) return prev;
        const nextRem = prev.remainingSec - 1;
        return {
          ...prev,
          elapsedSec: prev.elapsedSec + 1,
          remainingSec: Math.max(0, nextRem),
        };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [view, activeTestHasInstance, activeTestPaused, activeTestId]);

  // Auto-submit when timer hits 0
  const submitExam = useCallback(() => {
    if (viewRef.current !== "exam") return;
    const t = activeTestRef.current;
    if (!t) return;
    dlgLeaveRef.current?.close();
    dlgSubmitRef.current?.close();

    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    let ungraded = 0;
    const bySubject: ExamResultData["bySubject"] = {};

    const details: ResultDetail[] = t.questions.map((q, i) => {
      const userAns = t.responses[i];
      const marked = t.states[i] === "marked" || t.states[i] === "ans-marked";
      const sub = q.subject || "General";
      if (!bySubject[sub]) {
        bySubject[sub] = { total: 0, correct: 0, wrong: 0, skipped: 0, ungraded: 0 };
      }
      bySubject[sub].total += 1;
      let status: ResultDetail["status"] = "skipped";
      if (typeof q.a !== "number" || q.a < 0 || q.a >= q.o.length) {
        ungraded += 1;
        bySubject[sub].ungraded += 1;
        status = "ungraded";
      } else if (userAns === null) {
        skipped += 1;
        bySubject[sub].skipped += 1;
      } else if (userAns === q.a) {
        correct += 1;
        status = "correct";
        bySubject[sub].correct += 1;
      } else {
        wrong += 1;
        status = "wrong";
        bySubject[sub].wrong += 1;
      }
      return { ...q, userAns, status, marked, idx: i };
    });

    const gradedTotal = Math.max(0, t.questions.length - ungraded);
    const maxMarks = +(gradedTotal * t.marking.correct).toFixed(2);
    const score = +(correct * t.marking.correct - wrong * t.marking.wrong).toFixed(2);
    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    const newIds = t.questions.map((q) => q.id).filter((x): x is string => Boolean(x));
    setSeenIds((prev) => {
      const merged = [...new Set([...newIds, ...prev])].slice(0, 1200);
      try {
        localStorage.setItem(LS_SEEN, JSON.stringify(merged));
      } catch {}
      return merged;
    });

    const res: ExamResultData = {
      id: t.id,
      title: t.title,
      board: t.board,
      year: t.year,
      date: new Date().toLocaleString(),
      score,
      maxMarks,
      correct,
      wrong,
      skipped,
      accuracy,
      elapsedSec: t.elapsedSec,
      marking: t.marking,
      bySubject,
      details,
    };

    const histEntry: HistoryEntry = {
      id: res.id,
      title: res.title,
      board: res.board,
      year: res.year,
      date: res.date,
      score: res.score,
      maxMarks: res.maxMarks,
      accuracy: res.accuracy,
      correct: res.correct,
      wrong: res.wrong,
      skipped: res.skipped,
    };

    setHistoryList((prev) => {
      const next = [histEntry, ...prev].slice(0, 40);
      try {
        localStorage.setItem(LS_HISTORY, JSON.stringify(next));
      } catch {}
      return next;
    });

    setActiveTest(null);
    setLastResult(res);
    setReviewFilter("all");
    navigateView("result");
  }, [navigateView]);

  const activeRemainingSec = activeTest?.remainingSec ?? 1;
  useEffect(() => {
    if (view === "exam" && activeTestHasInstance && activeRemainingSec <= 0) {
      queueMicrotask(() => {
        showToast("Time is up! Submitting your mock test…");
        submitExam();
      });
    }
  }, [activeRemainingSec, activeTestHasInstance, submitExam, showToast, view]);

  // Update Random Practice summary whenever filters change
  useEffect(() => {
    if (!catalog || !rpExam || !catalog.banks[rpExam]) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setRpReady(false);
      setRpSummaryLine("Checking available questions…");
      setRpBalancedNote("");
    });

    loadBank(rpExam, catalog)
      .then((bank) => {
        if (cancelled) return;
        const pool = practicePool(bank, rpYear, rpSubject);
        setRpAvailable(pool.length);
        const parsedCount = Number(rpCountInput);
        const validInt =
          Number.isInteger(parsedCount) && parsedCount >= 5 && parsedCount <= 200;
        if (!pool.length || !validInt) {
          setRpSummaryLine(
            pool.length
              ? "Enter a whole number from 5 to 200."
              : "No matches. Change the year or subject."
          );
          setRpReady(false);
          return;
        }
        const count = Math.min(pool.length, parsedCount);
        const cfg = practiceConfig(blueprints, rpExam);
        const plan = sectionPlan(cfg, count, rpSubject);
        const balanced =
          plan.length > 0 &&
          plan.every((sec) => pool.filter((q) => q.subject === sec.subject).length >= sec.quota);
        setRpSummaryLine(
          `${count} questions · ${practiceMinutes(cfg, count)} min · +${cfg.marking.correct} / −${cfg.marking.wrong}`
        );
        if (count < parsedCount) {
          setRpBalancedNote(
            `Only ${count} questions match. The test will use all of them.`
          );
        } else if (balanced) {
          setRpBalancedNote(
            plan
              .map((sec) => `${sec.quota} ${sec.subject.replace("Quantitative aptitude", "Quant")}`)
              .join(" · ")
          );
        } else if (plan.length) {
          setRpBalancedNote("Section sizes will vary based on available questions.");
        } else {
          setRpBalancedNote("Questions you haven’t practised are prioritised.");
        }
        setRpReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setRpSummaryLine("Could not load questions. Choose another exam or refresh.");
          setRpReady(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [blueprints, catalog, loadBank, rpCountInput, rpExam, rpSubject, rpYear]);

  // Derived Random Practice bank dropdown lists
  const sortedBankEntries = useMemo(() => {
    if (!catalog) return [];
    return Object.entries(catalog.banks).sort((a, b) => {
      if (a[0] === "IBPS PO") return -1;
      if (b[0] === "IBPS PO") return 1;
      return b[1].questionCount - a[1].questionCount;
    });
  }, [catalog]);

  const rpYears = useMemo(() => {
    const info = catalog?.banks[rpExam];
    if (!info) return [];
    return info.years.slice().sort((a, b) => {
      if (a === "Original mock") return -1;
      if (b === "Original mock") return 1;
      return String(b).localeCompare(String(a));
    });
  }, [catalog, rpExam]);

  const rpSubjects = useMemo(() => {
    const info = catalog?.banks[rpExam];
    if (!info) return [];
    return Object.entries(info.subjects || {});
  }, [catalog, rpExam]);

  // Derived PYQ dropdown lists
  const filteredPapersAll = useMemo(() => {
    if (!catalog) return [];
    if (pyqFilter === "playable") {
      return catalog.papers.filter((p) => p.status === "ready" || p.status === "partial");
    }
    return catalog.papers;
  }, [catalog, pyqFilter]);

  const pyqBoardCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of filteredPapersAll) counts[p.board] = (counts[p.board] || 0) + 1;
    return counts;
  }, [filteredPapersAll]);

  const pyqBoards = useMemo(() => {
    return Object.keys(pyqBoardCounts).sort((a, b) => {
      if (a === "IBPS PO") return -1;
      if (b === "IBPS PO") return 1;
      return pyqBoardCounts[b] - pyqBoardCounts[a];
    });
  }, [pyqBoardCounts]);

  const effectivePyqExam = useMemo(() => {
    if (!pyqBoards.length) return "";
    return pyqBoards.includes(pyqExam) ? pyqExam : pyqBoards[0];
  }, [pyqBoards, pyqExam]);

  const pyqYearCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of filteredPapersAll) {
      if (p.board === effectivePyqExam) counts[p.year] = (counts[p.year] || 0) + 1;
    }
    return counts;
  }, [filteredPapersAll, effectivePyqExam]);

  const pyqYears = useMemo(() => {
    return Object.keys(pyqYearCounts).sort((a, b) => {
      const an = /^\d+$/.test(a) ? Number(a) : a === "Original mock" ? 9999 : -1;
      const bn = /^\d+$/.test(b) ? Number(b) : b === "Original mock" ? 9999 : -1;
      return bn - an;
    });
  }, [pyqYearCounts]);

  const effectivePyqYear = useMemo(() => {
    if (!pyqYears.length) return "";
    return pyqYears.includes(pyqYear)
      ? pyqYear
      : pyqYears.find((y) => /^\d{4}$/.test(y)) || pyqYears[0];
  }, [pyqYears, pyqYear]);

  const pyqFilteredPapers = useMemo(() => {
    return filteredPapersAll.filter(
      (p) =>
        p.board === effectivePyqExam &&
        String(p.year) === String(effectivePyqYear) &&
        (pyqLang === "all" || p.language === pyqLang)
    );
  }, [filteredPapersAll, effectivePyqExam, pyqLang, effectivePyqYear]);

  const selectedPaperEntry = useMemo(() => {
    if (!pyqFilteredPapers.length) return null;
    const exact = pyqFilteredPapers.find((p) => p.id === pyqPaperId);
    if (exact) return exact;
    const pref = pyqFilteredPapers.find((p) =>
      p.filename.includes("23-Aug-2025-2nd-shift")
    );
    return pref || pyqFilteredPapers[0];
  }, [pyqFilteredPapers, pyqPaperId]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setPyqQuestions([]);
      setPyqJump("0");
    });
    if (!selectedPaperEntry || !selectedPaperEntry.jsonPath) {
      return () => {
        cancelled = true;
      };
    }
    loadPaper(selectedPaperEntry)
      .then((data) => {
        if (!cancelled && data) {
          setPyqQuestions(data.questions || []);
        }
      })
      .catch(() => {
        if (!cancelled) showToast("Could not load this paper. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [loadPaper, selectedPaperEntry, showToast]);

  const quickExamsList = useMemo(() => {
    if (!catalog) return [];
    const preferred = [
      "IBPS PO",
      "SSC CGL",
      "RRB NTPC",
      "SBI PO",
      "IBPS CLERK",
      "SSC CHSL",
      "SSC MTS",
    ];
    const available = preferred.filter((b) => catalog.banks[b]);
    available.push(...Object.keys(catalog.banks).filter((b) => !available.includes(b)));
    return available;
  }, [catalog]);

  const startExam = useCallback(
    (cfg: {
      id: string;
      title: string;
      board: string;
      year: string;
      sourceMode: "random" | "pyq" | "upload";
      durationSec: number;
      marking: MarkingScheme;
      questions: QuestionItem[];
      startIndex?: number;
    }) => {
      const n = cfg.questions.length;
      const startIdx = Math.max(0, Math.min(cfg.startIndex || 0, Math.max(0, n - 1)));
      const initialStates: QuestionState[] = new Array(n).fill("unvisited");
      if (n > 0) initialStates[startIdx] = "skipped";

      lastLaunchConfigRef.current = {
        id: cfg.id,
        title: cfg.title,
        board: cfg.board,
        year: cfg.year,
        sourceMode: cfg.sourceMode,
        durationSec: cfg.durationSec,
        marking: cfg.marking,
        questions: cfg.questions,
      };

      const nextActive: ActiveTestState = {
        id: cfg.id,
        title: cfg.title,
        board: cfg.board,
        year: cfg.year,
        sourceMode: cfg.sourceMode,
        durationSec: cfg.durationSec,
        marking: cfg.marking,
        questions: cfg.questions,
        remainingSec: cfg.durationSec,
        elapsedSec: 0,
        paused: false,
        responses: new Array(n).fill(null),
        states: initialStates,
        curIdx: startIdx,
        sectionFilter: "All",
      };
      activeTestRef.current = nextActive;
      setActiveTest(nextActive);
      navigateView("exam");
    },
    [navigateView]
  );

  // Actions: Random Test, Paper Start, Preview, PDF Upload
  const handleSelectRpExam = useCallback(
    (board: string) => {
      setRpExam(board);
      setRpYear("all");
      setRpSubject("all");
      if (catalog?.banks[board]) {
        const cfg = practiceConfig(blueprints, board);
        const total = cfg.blueprint?.reduce((n, item) => n + item.count, 0) || 50;
        setRpCountInput(String(Math.min(total, catalog.banks[board].questionCount)));
      }
    },
    [blueprints, catalog]
  );

  const handleJumpToExam = (board: string) => {
    if (catalog?.banks[board]) {
      handleSelectRpExam(board);
    }
    if (pyqBoards.includes(board)) {
      setPyqExam(board);
    }
    navigateView("hub");
  };

  const handleCreateRandomTest = async () => {
    if (!catalog) return;
    const countVal = Number(rpCountInput);
    if (!Number.isInteger(countVal) || countVal < 5 || countVal > 200) {
      showToast("Enter a whole number of questions between 5 and 200.");
      return;
    }
    setRpBuilding(true);
    try {
      const bank = await loadBank(rpExam, catalog);
      if (viewRef.current !== "hub") return;
      const pool = practicePool(bank, rpYear, rpSubject);
      if (!pool.length) {
        showToast('No questions match those filters. Try "All sources" or "All subjects".');
        return;
      }
      const seenSet = new Set(seenIds);
      const freshFirst = (arr: QuestionItem[]) => [
        ...shuffleArr(arr.filter((q) => !q.id || !seenSet.has(q.id))),
        ...shuffleArr(arr.filter((q) => q.id && seenSet.has(q.id))),
      ];

      const cfg = practiceConfig(blueprints, rpExam);
      const plan = sectionPlan(cfg, Math.min(countVal, pool.length), rpSubject);
      let picked: QuestionItem[] = [];
      if (plan.length) {
        const pickedIds = new Set<string>();
        for (const sec of plan) {
          const secPool = freshFirst(
            pool.filter(
              (q) =>
                q.subject === sec.subject &&
                !pickedIds.has(q.id || `${q.paperId || ""}-q${q.n}`)
            )
          );
          picked.push(...selectWithPassages(secPool, sec.quota, pickedIds));
        }
        if (picked.length < Math.min(countVal, pool.length)) {
          const rest = freshFirst(
            pool.filter((q) => !pickedIds.has(q.id || `${q.paperId || ""}-q${q.n}`))
          );
          picked.push(...selectWithPassages(rest, countVal - picked.length, pickedIds));
        }
      } else {
        picked = selectWithPassages(
          freshFirst(pool),
          Math.min(countVal, pool.length),
          new Set<string>()
        );
      }

      picked = picked.slice(0, countVal).map((q, idx) => ({
        ...q,
        origN: q.n,
        n: idx + 1,
      }));
      const dur = practiceMinutes(cfg, picked.length);
      const titleBits = [
        rpExam,
        rpYear === "all" ? "Mixed practice" : rpYear,
        rpSubject === "all" ? "" : rpSubject,
      ].filter(Boolean);

      startExam({
        id: `rand-${Date.now()}`,
        title: `${titleBits.join(" · ")} (${picked.length} Qs)`,
        board: rpExam,
        year: rpYear === "all" ? "Mixed" : rpYear,
        sourceMode: "random",
        durationSec: dur * 60,
        marking: cfg.marking,
        questions: picked,
        startIndex: 0,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      showToast(`Error building test: ${msg}`);
    } finally {
      setRpBuilding(false);
    }
  };

  const handleStartPaper = async () => {
    if (!selectedPaperEntry || !selectedPaperEntry.jsonPath) return;
    try {
      const data = await loadPaper(selectedPaperEntry);
      if (!data || viewRef.current !== "hub") return;
      const startIndex = parseInt(pyqJump, 10) || 0;
      startExam({
        id: selectedPaperEntry.id,
        title: selectedPaperEntry.title,
        board: selectedPaperEntry.board,
        year: selectedPaperEntry.year,
        sourceMode: "pyq",
        durationSec:
          (data.meta?.durationMinutes || selectedPaperEntry.durationMinutes || 60) * 60,
        marking: data.meta?.marking ||
          selectedPaperEntry.marking || { correct: 1, wrong: 0.25, blank: 0 },
        questions: data.questions.map((q) => ({
          ...q,
          id: `${selectedPaperEntry.id}-q${q.n}`,
        })),
        startIndex,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      showToast(`Failed to start test: ${msg}`);
    }
  };

  const handlePreviewPaper = async () => {
    if (!selectedPaperEntry || !selectedPaperEntry.jsonPath) return;
    try {
      const data = await loadPaper(selectedPaperEntry);
      if (!data) return;
      setPreviewData({
        entry: selectedPaperEntry,
        questions: data.questions,
        explCount: data.meta?.explanationCount || 0,
      });
      dlgPreviewRef.current?.showModal();
    } catch {
      showToast("Could not load paper preview.");
    }
  };

  const handlePdfUpload = async (file: File | null | undefined) => {
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
      showToast("Please select a PDF file.");
      return;
    }
    navigateView("upload");
    setShowUploadSetup(false);
    setPdfProgress({ pct: 5, msg: "Opening PDF…" });

    try {
      const result = await parseUploadedPdf(file, (pct, msg) => {
        setPdfProgress({ pct, msg });
      });
      const qs = result.questions.map((q, idx) => ({ ...q, n: idx + 1 }));
      const cleanTitle =
        file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim() || "Uploaded Paper";
      setUpTitle(cleanTitle);
      setUpDuration(
        String(Math.max(15, Math.min(180, Math.round(Math.max(10, qs.length) * 0.9))))
      );
      setUpPosMarks("1");
      setUpNegMarks("0.25");

      if (!result.hasEmbeddedText) {
        setUploadNotice(
          "This PDF appears to be scanned images only (no selectable text). You can add questions manually below, or upload a digital text PDF."
        );
        setUploadedQuestions([
          {
            n: 1,
            t: "",
            o: ["", "", "", ""],
            a: -1,
            subject: "Uploaded PDF",
            section: "Uploaded PDF",
            explanation: "",
          },
        ]);
      } else if (!qs.length) {
        setUploadNotice(
          "Text was found, but no numbered A–D questions matched automatically. Add questions manually below or check formatting."
        );
        setUploadedQuestions([
          {
            n: 1,
            t: "",
            o: ["", "", "", ""],
            a: -1,
            subject: "Uploaded PDF",
            section: "Uploaded PDF",
            explanation: "",
          },
        ]);
      } else if (result.answerCount === 0) {
        setUploadNotice(
          `Found ${qs.length} questions from ${result.pages} pages. No answer key was detected — select the correct option circles below for scoring, or start ungraded.`
        );
        setUploadedQuestions(qs);
      } else {
        setUploadNotice(
          `Found ${qs.length} questions (${result.answerCount} with detected answers) from ${result.pages} pages. Review or edit anything before starting.`
        );
        setUploadedQuestions(qs);
      }
      setShowUploadSetup(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      showToast(`Could not read PDF: ${msg}`);
    } finally {
      setPdfProgress(null);
    }
  };

  // Live exam actions
  const gotoQuestion = useCallback((idx: number) => {
    setActiveTest((prev) => {
      if (!prev) return prev;
      const clamped = Math.max(0, Math.min(prev.questions.length - 1, idx));
      if (
        clamped !== prev.curIdx &&
        questionPaneRef.current &&
        questionPaneRef.current.getBoundingClientRect().top < 0
      ) {
        questionPaneRef.current.scrollIntoView({ block: "start" });
      }
      const nextStates = prev.states.slice();
      if (nextStates[clamped] === "unvisited") nextStates[clamped] = "skipped";
      const qSec =
        prev.questions[clamped]?.section || prev.questions[clamped]?.subject || "General";
      const nextFilter =
        prev.sectionFilter !== "All" && qSec !== prev.sectionFilter ? qSec : prev.sectionFilter;
      return {
        ...prev,
        curIdx: clamped,
        states: nextStates,
        sectionFilter: nextFilter,
      };
    });
  }, []);

  const selectOption = useCallback((optIdx: number) => {
    setActiveTest((prev) => {
      if (!prev) return prev;
      const nextResp = prev.responses.slice();
      nextResp[prev.curIdx] = optIdx;
      const nextStates = prev.states.slice();
      const curSt = nextStates[prev.curIdx];
      nextStates[prev.curIdx] =
        curSt === "marked" || curSt === "ans-marked" ? "ans-marked" : "answered";
      return { ...prev, responses: nextResp, states: nextStates };
    });
  }, []);

  const clearResponse = useCallback(() => {
    setActiveTest((prev) => {
      if (!prev) return prev;
      const nextResp = prev.responses.slice();
      nextResp[prev.curIdx] = null;
      const nextStates = prev.states.slice();
      nextStates[prev.curIdx] = "skipped";
      return { ...prev, responses: nextResp, states: nextStates };
    });
  }, []);

  const markAndNext = useCallback(() => {
    setActiveTest((prev) => {
      if (!prev) return prev;
      const nextStates = prev.states.slice();
      nextStates[prev.curIdx] = prev.responses[prev.curIdx] !== null ? "ans-marked" : "marked";
      const hasNext = prev.curIdx < prev.questions.length - 1;
      const nextIdx = hasNext ? prev.curIdx + 1 : prev.curIdx;
      if (hasNext && nextStates[nextIdx] === "unvisited") nextStates[nextIdx] = "skipped";
      const qSec =
        prev.questions[nextIdx]?.section || prev.questions[nextIdx]?.subject || "General";
      const nextFilter =
        prev.sectionFilter !== "All" && qSec !== prev.sectionFilter ? qSec : prev.sectionFilter;
      return { ...prev, curIdx: nextIdx, states: nextStates, sectionFilter: nextFilter };
    });
  }, []);

  const saveAndNext = useCallback(() => {
    const t = activeTestRef.current;
    if (!t) return;
    if (t.curIdx < t.questions.length - 1) {
      setActiveTest((prev) => {
        if (!prev) return prev;
        const nextStates = prev.states.slice();
        if (prev.responses[prev.curIdx] !== null) {
          nextStates[prev.curIdx] =
            nextStates[prev.curIdx] === "ans-marked" ? "ans-marked" : "answered";
        } else if (nextStates[prev.curIdx] === "unvisited") {
          nextStates[prev.curIdx] = "skipped";
        }
        const nextIdx = prev.curIdx + 1;
        if (nextStates[nextIdx] === "unvisited") nextStates[nextIdx] = "skipped";
        const qSec =
          prev.questions[nextIdx]?.section || prev.questions[nextIdx]?.subject || "General";
        const nextFilter =
          prev.sectionFilter !== "All" && qSec !== prev.sectionFilter
            ? qSec
            : prev.sectionFilter;
        return { ...prev, curIdx: nextIdx, states: nextStates, sectionFilter: nextFilter };
      });
    } else {
      dlgSubmitRef.current?.showModal();
    }
  }, []);

  // Keyboard shortcuts during active timed exam
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (viewRef.current !== "exam") return;
      if (document.querySelector("dialog.ep-dialog[open]")) return;
      const target = e.target as HTMLElement | null;
      if (e.altKey || e.metaKey || e.ctrlKey || target?.matches("input, select, textarea")) {
        return;
      }
      const k = e.key.toLowerCase();
      const t = activeTestRef.current;
      if (!t) return;
      if (["1", "2", "3", "4", "5"].includes(k)) {
        const idx = Number(k) - 1;
        const q = t.questions[t.curIdx];
        if (q && idx < q.o.length) selectOption(idx);
      } else if (k === "n" || k === "arrowright") {
        gotoQuestion(t.curIdx + 1);
      } else if (k === "p" || k === "arrowleft") {
        gotoQuestion(t.curIdx - 1);
      } else if (k === "m") {
        markAndNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gotoQuestion, markAndNext, selectOption]);

  // Dialog backdrop close fallback (Safari/universal)
  const isOutsideDialog = (e: React.PointerEvent<HTMLDialogElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  const onDialogBackdropDown = (e: React.PointerEvent<HTMLDialogElement>) => {
    dialogOutsideRef.current = isOutsideDialog(e);
  };
  const onDialogBackdropUp = (e: React.PointerEvent<HTMLDialogElement>) => {
    if (dialogOutsideRef.current && isOutsideDialog(e)) {
      e.currentTarget.close();
    }
    dialogOutsideRef.current = false;
  };

  // Computed KPI & Palette summaries
  const avgAcc = historyList.length
    ? Math.round(historyList.reduce((s, x) => s + (x.accuracy || 0), 0) / historyList.length)
    : 0;
  const bestAttempt = historyList.reduce<HistoryEntry | null>(
    (best, x) => (!best || (x.accuracy || 0) >= (best.accuracy || 0) ? x : best),
    null
  );
  const latestAttempt = historyList[0] || null;

  const paletteCounts = useMemo(() => {
    const c = { answered: 0, skipped: 0, marked: 0, "ans-marked": 0, unvisited: 0 };
    if (!activeTest) return c;
    for (const s of activeTest.states) c[s] += 1;
    return c;
  }, [activeTest]);

  const examSections = useMemo(() => {
    if (!activeTest) return [];
    const counts: Record<string, number> = {};
    for (const q of activeTest.questions) {
      const s = q.section || q.subject || "General";
      counts[s] = (counts[s] || 0) + 1;
    }
    return ["All", ...Object.keys(counts)].map((sec) => ({
      sec,
      label: sec === "All" ? `All (${activeTest.questions.length})` : `${sec} (${counts[sec]})`,
    }));
  }, [activeTest]);

  const curSample = SAMPLES[sampleIndex];
  const currentQ = activeTest ? activeTest.questions[activeTest.curIdx] : null;
  const attemptedCount = paletteCounts.answered + paletteCounts["ans-marked"];
  const uploadedKeyedCount = uploadedQuestions.filter(
    (q) => q.a >= 0 && q.a < q.o.length
  ).length;
  const filteredReviewList = useMemo(() => {
    if (!lastResult) return [];
    return lastResult.details.filter((d) => {
      if (reviewFilter === "all") return true;
      if (reviewFilter === "marked") return d.marked;
      return d.status === reviewFilter;
    });
  }, [lastResult, reviewFilter]);

  return (
    <div className="ep-root">
      {/* Compact Exam Prep Sub-bar (preserved without duplicating Neepank site header) */}
      <div className="ep-subbar">
        <div className="ep-topnav" role="navigation" aria-label="Exam Prep Views">
          <button
            type="button"
            className={`ep-nav-pill ${view === "dashboard" ? "active" : ""}`}
            aria-current={view === "dashboard" ? "page" : undefined}
            onClick={() => navigateView("dashboard")}
          >
            Dashboard
          </button>
          <button
            type="button"
            className={`ep-nav-pill ${view === "hub" ? "active" : ""}`}
            aria-current={view === "hub" ? "page" : undefined}
            onClick={() => navigateView("hub")}
          >
            Mock Tests
          </button>
          <button
            type="button"
            className={`ep-nav-pill ${view === "upload" ? "active" : ""}`}
            aria-current={view === "upload" ? "page" : undefined}
            onClick={() => navigateView("upload")}
          >
            Upload PDF
          </button>
        </div>

        <button
          type="button"
          className="ep-btn-ghost ep-btn-sm"
          id="btnHistory"
          hidden={historyList.length === 0}
          onClick={() => dlgHistoryRef.current?.showModal()}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5m4-1v5l3 2"
            />
          </svg>
          <span>Attempts</span>
          <span className="ep-badge-count">{historyList.length}</span>
        </button>
      </div>

      {view !== "dashboard" && (
        <button type="button" className="ep-back-link" id="backView" onClick={handleBackLink}>
          ← Back to {VIEW_NAMES[prevView || "dashboard"]}
        </button>
      )}

      {/* Hidden shared PDF input */}
      <input
        ref={fileInputRef}
        type="file"
        id="pdfFileInput"
        accept=".pdf,application/pdf"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void handlePdfUpload(f);
        }}
      />

      {/* ==================== VIEW 0: DASHBOARD ==================== */}
      <section id="viewDashboard" className="ep-view" hidden={view !== "dashboard"}>
        <div className={`ep-dash-hero ${bannerPaused ? "motion-off ep-motion-off" : ""}`}>
          <button
            type="button"
            className="ep-motion-toggle"
            id="heroMotion"
            aria-label={bannerPaused ? "Play banner animation" : "Pause banner animation"}
            title={bannerPaused ? "Play banner animation" : "Pause banner animation"}
            onClick={() => {
              const next = !bannerPaused;
              setBannerPaused(next);
              try {
                localStorage.setItem(LS_BANNER_PAUSED, String(next));
              } catch {}
            }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
              <path className="ep-pause-symbol" d="M3 2h3v12H3zM10 2h3v12h-3z" />
              <path className="ep-play-symbol" d="M4 2l10 6-10 6z" />
            </svg>
          </button>

          <div className="ep-dash-hero-copy">
            {view === "dashboard" ? (
              <h1>
                Government Exam
                <br />
                <span className="ep-hero-line">
                  <span className="ep-text-gradient">Practice Tests</span>
                  <svg className="ep-flight" aria-hidden="true" viewBox="0 0 122 50" fill="none">
                    <path
                      className="ep-flight-trail"
                      d="M3 30C20 48 58 44 56 26C54 10 31 23 45 34C59 45 85 33 101 16"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeDasharray="3 6"
                    />
                    <g className="ep-plane">
                      <path d="M86 13L116 2L105 32L99 20Z" fill="#22d9ff" />
                      <path d="M99 20L116 2L95 17L94 27Z" fill="#1672d8" />
                      <path d="M99 20L94 27L101 24Z" fill="#06b892" />
                      <path d="M86 13L116 2L95 17Z" fill="#8af1ff" />
                    </g>
                  </svg>
                </span>
              </h1>
            ) : (
              <h2>Government Exam Practice Tests</h2>
            )}
            <p className="ep-subtitle">
              Build a timed mock, practise a previous year’s paper or upload your own PDF.
            </p>

            <div className="ep-dash-cta-row">
              <button
                type="button"
                className="ep-btn-gradient ep-btn-lg"
                id="dashBtnMock"
                onClick={() => navigateView("hub")}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <polygon
                    points="6 4 20 12 6 20 6 4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Mock Tests</span>
              </button>
              <button
                type="button"
                className="ep-btn-outline ep-btn-lg"
                id="dashBtnUpload"
                onClick={() => navigateView("upload")}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 18v-6m-3 3 3-3 3 3"
                  />
                </svg>
                <span>Upload PDF</span>
              </button>
            </div>
          </div>

          <section className="ep-warmup" aria-label="Quick practice">
            <div className="ep-warmup-head">
              <strong>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M14 2 4 14h7l-1 8 10-12h-7z" />
                </svg>
                Quick practice
              </strong>
              <span id="sampleTopic">{curSample[0]}</span>
            </div>
            <h2 id="samplePrompt" ref={samplePromptRef} tabIndex={-1}>
              {curSample[1]}
            </h2>
            <div
              id="sampleChoices"
              className="ep-sample-choices"
              role="group"
              aria-labelledby="samplePrompt"
            >
              {curSample[2].map((choice, idx) => {
                const answered = samplePick !== null;
                const cls = answered
                  ? idx === curSample[3]
                    ? "right"
                    : idx === samplePick
                      ? "wrong"
                      : ""
                  : "";
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={answered}
                    className={cls}
                    onClick={() => setSamplePick(idx)}
                  >
                    <span>{LETTERS[idx]}</span>
                    {choice}
                  </button>
                );
              })}
            </div>
            <div className="ep-sample-foot">
              <span id="sampleFeedback" role="status">
                {samplePick === null
                  ? "Choose an answer to check it."
                  : (samplePick === curSample[3]
                      ? "Correct! "
                      : `Answer ${LETTERS[curSample[3]]}. `) + curSample[4]}
              </span>
              <button
                type="button"
                id="nextSample"
                className="ep-next-sample"
                onClick={() => {
                  setSampleIndex((i) => (i + 1) % SAMPLES.length);
                  setSamplePick(null);
                  queueMicrotask(() => samplePromptRef.current?.focus({ preventScroll: true }));
                }}
              >
                Next →
              </button>
            </div>
          </section>
        </div>

        <div className="ep-choice-grid">
          <article className="ep-card ep-choice-card">
            <div className="ep-choice-head">
              <div className="ep-choice-icon ep-icon-blue">
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 18v-6m-3 3 3-3 3 3"
                  />
                </svg>
              </div>
              <span className="ep-chip">Your paper</span>
            </div>
            <h2>Upload PDF</h2>
            <p className="ep-muted-text">
              Review extracted questions and answer keys before starting. Your PDF stays on this
              device.
            </p>

            <button
              type="button"
              className={`ep-mini-dropzone ${miniDropActive ? "drag" : ""}`}
              id="dashQuickDrop"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setMiniDropActive(true);
              }}
              onDragLeave={() => setMiniDropActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setMiniDropActive(false);
                void handlePdfUpload(e.dataTransfer?.files?.[0]);
              }}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"
                />
              </svg>
              <span>
                <strong>Drop your PDF here</strong> or click to browse
              </span>
            </button>

            <button
              type="button"
              className="ep-btn-gradient ep-choice-btn"
              id="cardBtnUpload"
              onClick={() => navigateView("upload")}
            >
              Open PDF Uploader →
            </button>
          </article>

          <article className="ep-card ep-choice-card ep-choice-mock">
            <div className="ep-choice-head">
              <div className="ep-choice-icon ep-icon-emerald">
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"
                  />
                </svg>
              </div>
              <span className="ep-chip ep-chip-ok">Question bank</span>
            </div>
            <h2>Mock Tests</h2>
            <p className="ep-muted-text">
              Choose an exam to see available papers and customise your practice.
            </p>

            <div className="ep-quick-exams-wrap">
              <div className="ep-quick-label">Choose an exam</div>
              <div className="ep-quick-exams" id="dashQuickExams">
                {catalogError ? (
                  <span className="ep-muted-small">Could not load exam list.</span>
                ) : quickExamsList.length === 0 ? (
                  <span className="ep-muted-small">Loading exams…</span>
                ) : (
                  quickExamsList.map((board) => (
                    <button
                      key={board}
                      type="button"
                      className="ep-exam-pill"
                      data-exam-board={board}
                      onClick={(e) => {
                        const b = e.currentTarget.dataset.examBoard;
                        if (b) handleJumpToExam(b);
                      }}
                    >
                      {board}
                    </button>
                  ))
                )}
              </div>
            </div>

            <button
              type="button"
              className="ep-btn-dark ep-choice-btn"
              id="cardBtnMock"
              onClick={() => navigateView("hub")}
            >
              Browse Mock Tests →
            </button>
          </article>
        </div>

        <article className="ep-card ep-card-compact">
          <div className="ep-card-head" style={{ marginBottom: 14 }}>
            <div className="ep-card-title">
              <svg
                className="ep-accent-icon ep-accent-icon-emerald"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                aria-hidden="true"
              >
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3v18h18M7 15l4-4 4 3 5-6"
                />
              </svg>
              <h3>Your Practice Progress</h3>
            </div>
            <span className="ep-card-meta">Saved on this device</span>
          </div>
          <div className="ep-kpi-grid" id="dashStatsGrid">
            {historyList.length === 0 ? (
              <>
                <div className="ep-kpi">
                  <div className="ep-kpi-label">Tests Taken</div>
                  <div className="ep-kpi-val">0</div>
                </div>
                <div className="ep-kpi">
                  <div className="ep-kpi-label">Average Accuracy</div>
                  <div className="ep-kpi-val">—</div>
                </div>
                <div className="ep-kpi">
                  <div className="ep-kpi-label">Best Score</div>
                  <div className="ep-kpi-val">—</div>
                </div>
                <div className="ep-kpi">
                  <div className="ep-kpi-label">Latest Attempt</div>
                  <div className="ep-kpi-val" style={{ fontSize: 15, fontWeight: 600 }}>
                    Start your first test
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="ep-kpi">
                  <div className="ep-kpi-label">Tests Taken</div>
                  <div className="ep-kpi-val">{historyList.length}</div>
                </div>
                <div
                  className={`ep-kpi ${avgAcc >= 70 ? "ep-kpi-ok" : avgAcc >= 45 ? "ep-kpi-warn" : "ep-kpi-bad"}`}
                >
                  <div className="ep-kpi-label">Average Accuracy</div>
                  <div className="ep-kpi-val">{avgAcc}%</div>
                </div>
                <div className="ep-kpi ep-kpi-ok">
                  <div className="ep-kpi-label">Best Accuracy</div>
                  <div className="ep-kpi-val">{bestAttempt?.accuracy ?? 0}%</div>
                </div>
                <div className="ep-kpi">
                  <div className="ep-kpi-label">Latest Attempt</div>
                  <div
                    className="ep-kpi-val"
                    style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.3 }}
                  >
                    {latestAttempt?.board} · {latestAttempt?.score}/{latestAttempt?.maxMarks}
                  </div>
                </div>
              </>
            )}
          </div>
        </article>
      </section>

      {/* ==================== VIEW 1: UPLOAD PAPER PDF ==================== */}
      <section id="viewUpload" className="ep-view" hidden={view !== "upload"}>
        <div className="ep-hero-row">
          <div>
            {view === "upload" ? <h1>Upload PDF</h1> : <h2>Upload PDF</h2>}
            <p className="ep-subtitle">
              Drop your exam paper PDF below to convert it into a timed practice test — right in
              your browser, completely private.
            </p>
          </div>
        </div>

        <article className="ep-card">
          <div
            className={`ep-dropzone ${dropActive ? "drag" : ""}`}
            id="pdfDropzone"
            role="button"
            tabIndex={0}
            aria-label="Upload PDF file"
            onClick={(e) => {
              if (!(e.target as HTMLElement).closest("button")) {
                fileInputRef.current?.click();
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDropActive(true);
            }}
            onDragLeave={() => setDropActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDropActive(false);
              void handlePdfUpload(e.dataTransfer?.files?.[0]);
            }}
          >
            <div className="ep-dropzone-icon">
              <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 18v-6m-3 3 3-3 3 3"
                />
              </svg>
            </div>
            <h3>Drag &amp; drop your question paper PDF</h3>
            <p className="ep-muted-small">
              Works best with numbered questions, (A)–(D) or (a)–(e) options, and an answer key or
              solution section.
            </p>
            <div className="ep-action-group" style={{ justifyContent: "center", marginTop: 8 }}>
              <button
                type="button"
                className="ep-btn-gradient"
                id="btnChoosePdf"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                Choose PDF file
              </button>
              <button
                type="button"
                className="ep-btn-outline"
                id="btnManualStart"
                onClick={(e) => {
                  e.stopPropagation();
                  setUploadedQuestions([
                    {
                      n: 1,
                      t: "",
                      o: ["", "", "", ""],
                      a: -1,
                      subject: "Custom",
                      section: "Custom",
                      explanation: "",
                    },
                  ]);
                  setUpTitle("Custom Practice Test");
                  setUploadNotice(
                    "Add your questions below, select each correct option circle for scoring, and click Start Practice Exam."
                  );
                  setShowUploadSetup(true);
                }}
              >
                Or create blank test
              </button>
            </div>
          </div>

          {pdfProgress && (
            <div className="ep-progress-wrap" id="pdfProgressWrap">
              <div className="ep-progress-label">
                <span id="pdfProgressText">{pdfProgress.msg}</span>
                <span id="pdfProgressPct">{pdfProgress.pct}%</span>
              </div>
              <div className="ep-bd-bar">
                <div className="ep-bd-fill" style={{ width: `${pdfProgress.pct}%` }} />
              </div>
            </div>
          )}
        </article>

        {showUploadSetup && (
          <article className="ep-card" id="uploadSetupCard">
            <div className="ep-card-head">
              <div className="ep-card-title">
                <h2>Test Setup &amp; Review</h2>
              </div>
              <span className="ep-chip ep-chip-ok" id="uploadSummaryChip">
                {uploadedQuestions.length}{" "}
                {uploadedQuestions.length === 1 ? "question" : "questions"} ·{" "}
                {uploadedKeyedCount} {uploadedKeyedCount === 1 ? "answer" : "answers"} set
              </span>
            </div>

            <div className="ep-form-grid-4">
              <label className="ep-field">
                <span>Test title</span>
                <input
                  type="text"
                  id="upTitle"
                  value={upTitle}
                  placeholder="e.g. SSC Practice Paper"
                  onChange={(e) => setUpTitle(e.target.value)}
                />
              </label>
              <label className="ep-field">
                <span>Duration (minutes)</span>
                <input
                  type="number"
                  id="upDuration"
                  min={5}
                  max={240}
                  value={upDuration}
                  onChange={(e) => setUpDuration(e.target.value)}
                />
              </label>
              <label className="ep-field">
                <span>Correct marks (+)</span>
                <input
                  type="number"
                  id="upPosMarks"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={upPosMarks}
                  onChange={(e) => setUpPosMarks(e.target.value)}
                />
              </label>
              <label className="ep-field">
                <span>Negative marks (−)</span>
                <input
                  type="number"
                  id="upNegMarks"
                  min={0}
                  max={5}
                  step={0.05}
                  value={upNegMarks}
                  onChange={(e) => setUpNegMarks(e.target.value)}
                />
              </label>
            </div>

            <div className="ep-muted-small" id="uploadNotice" style={{ marginTop: 12 }}>
              {uploadNotice}
            </div>

            <div className="ep-card-footer">
              <button
                type="button"
                className="ep-btn-outline"
                id="btnAddQuestion"
                onClick={() =>
                  setUploadedQuestions((prev) => [
                    ...prev,
                    {
                      n: prev.length + 1,
                      t: "",
                      o: ["", "", "", ""],
                      a: -1,
                      subject: "Uploaded PDF",
                      section: "Uploaded PDF",
                      explanation: "",
                    },
                  ])
                }
              >
                + Add question
              </button>
              <button
                type="button"
                className="ep-btn-gradient ep-btn-lg"
                id="btnStartUploaded"
                onClick={() => {
                  const clean = uploadedQuestions
                    .filter((q) => q.t.trim() && q.o.filter((x) => x.trim()).length >= 2)
                    .map((q, i) => ({
                      ...q,
                      n: i + 1,
                      id: `pdf-${Date.now()}-${i}`,
                      t: q.t.trim(),
                      o: q.o.map((x) => x.trim()),
                    }));
                  if (!clean.length) {
                    showToast("Add at least one complete question with options before starting.");
                    return;
                  }
                  const title = upTitle.trim() || "Uploaded Paper Practice";
                  const dur = Math.max(5, parseInt(upDuration, 10) || 30);
                  const pos = Math.max(0.5, parseFloat(upPosMarks) || 1);
                  const neg = Math.max(0, parseFloat(upNegMarks) || 0);
                  startExam({
                    id: `pdf-${Date.now()}`,
                    title,
                    board: "Uploaded PDF",
                    year: String(new Date().getFullYear()),
                    sourceMode: "upload",
                    durationSec: dur * 60,
                    marking: { correct: pos, wrong: neg, blank: 0 },
                    questions: clean,
                    startIndex: 0,
                  });
                }}
              >
                Start Practice Exam →
              </button>
            </div>

            <div className="ep-upload-q-list" id="uploadQuestionsList">
              {uploadedQuestions.map((q, idx) => (
                <div className="ep-uq-card" key={`uq-${idx}`}>
                  <div className="ep-uq-head">
                    <strong>Question {idx + 1}</strong>
                    <div className="ep-action-group">
                      <span className="ep-muted-small">
                        {q.a >= 0 ? `Correct: ${LETTERS[q.a]}` : "No key (ungraded)"}
                      </span>
                      <button
                        type="button"
                        className="ep-btn-ghost ep-btn-sm"
                        onClick={() =>
                          setUploadedQuestions((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <textarea
                    placeholder="Enter question text…"
                    value={q.t}
                    onChange={(e) => {
                      const val = e.target.value;
                      setUploadedQuestions((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, t: val } : item))
                      );
                    }}
                  />
                  <div className="ep-uq-opts">
                    {q.o.map((opt, oi) => (
                      <div className="ep-uq-opt-row" key={`uq-${idx}-o-${oi}`}>
                        <input
                          type="radio"
                          name={`uq-ans-${idx}`}
                          value={oi}
                          checked={q.a === oi}
                          title={`Mark ${LETTERS[oi]} as correct`}
                          aria-label={`Mark option ${LETTERS[oi]} as correct`}
                          onChange={() =>
                            setUploadedQuestions((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, a: oi } : item))
                            )
                          }
                        />
                        <input
                          type="text"
                          value={opt}
                          placeholder={`Option ${LETTERS[oi]}`}
                          onChange={(e) => {
                            const val = e.target.value;
                            setUploadedQuestions((prev) =>
                              prev.map((item, i) => {
                                if (i !== idx) return item;
                                const nextOpts = item.o.slice();
                                nextOpts[oi] = val;
                                return { ...item, o: nextOpts };
                              })
                            );
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>
        )}
      </section>

      {/* ==================== VIEW 2: MOCK TESTS HUB ==================== */}
      <section id="viewHub" className="ep-view" hidden={view !== "hub"}>
        <div className="ep-hero-row">
          <div>
            {view === "hub" ? <h1>Mock Tests</h1> : <h2>Mock Tests</h2>}
            <p className="ep-subtitle">
              Build a timed test or choose a previous year’s paper below.
            </p>
          </div>
        </div>

        {/* CARD 1: RANDOM PRACTICE */}
        <article className="ep-card">
          <div className="ep-card-head">
            <div className="ep-card-title">
              <svg
                className="ep-accent-icon"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                aria-hidden="true"
              >
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 3h5v5M4 20 21 3m0 13v5h-5m-1-6 6 6M4 4l5 5"
                />
              </svg>
              <h2>Random practice</h2>
            </div>
            <span className="ep-card-meta" id="rpKeyedCount">
              {rpAvailable !== null
                ? `${rpAvailable.toLocaleString()} available`
                : catalog?.banks[rpExam]
                  ? `${catalog.banks[rpExam].questionCount.toLocaleString()} questions`
                  : "Loading…"}
            </span>
          </div>

          <div className="ep-form-grid-4">
            <label className="ep-field">
              <span>Exam</span>
              <select
                id="rpExam"
                value={rpExam}
                onChange={(e) => handleSelectRpExam(e.target.value)}
              >
                {sortedBankEntries.map(([board, info]) => (
                  <option key={board} value={board}>
                    {board} ({info.questionCount.toLocaleString()})
                  </option>
                ))}
              </select>
            </label>
            <label className="ep-field">
              <span>Year</span>
              <select
                id="rpYear"
                value={rpYear}
                onChange={(e) => setRpYear(e.target.value)}
              >
                <option value="all">All sources</option>
                {rpYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
            <label className="ep-field">
              <span>Subject</span>
              <select
                id="rpSubject"
                value={rpSubject}
                onChange={(e) => setRpSubject(e.target.value)}
              >
                <option value="all">All subjects</option>
                {rpSubjects.map(([s, cnt]) => (
                  <option key={s} value={s}>
                    {s} ({cnt})
                  </option>
                ))}
              </select>
            </label>
            <label className="ep-field">
              <span>Questions</span>
              <input
                type="number"
                id="rpCount"
                required
                min={5}
                max={200}
                step={1}
                value={rpCountInput}
                onChange={(e) => setRpCountInput(e.target.value)}
              />
            </label>
          </div>

          <div className="ep-card-footer">
            <div className="ep-footer-note">
              <div className="ep-blueprint-line" id="rpBlueprint" aria-live="polite">
                {rpSummaryLine}
              </div>
              <div className="ep-muted-small" id="rpFreshNote">
                {rpBalancedNote}
              </div>
            </div>
            <button
              type="button"
              className="ep-btn-gradient"
              id="btnCreateRandom"
              disabled={!rpReady || rpBuilding}
              onClick={() => void handleCreateRandomTest()}
            >
              {rpBuilding ? "Building test…" : "Start timed test"}
            </button>
          </div>
        </article>

        {/* CARD 2: PREVIOUS YEAR PAPERS */}
        <article className="ep-card">
          <div className="ep-card-head">
            <div className="ep-card-title">
              <svg
                className="ep-accent-icon ep-accent-icon-emerald"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                aria-hidden="true"
              >
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5"
                />
              </svg>
              <h2>Previous year papers</h2>
            </div>
            <div className="ep-segmented" role="group" aria-label="Paper filter">
              <button
                type="button"
                id="filterPlayable"
                className={`ep-seg-btn ${pyqFilter === "playable" ? "active" : ""}`}
                onClick={() => setPyqFilter("playable")}
              >
                Practice tests
              </button>
              <button
                type="button"
                id="filterAll"
                className={`ep-seg-btn ${pyqFilter === "all" ? "active" : ""}`}
                onClick={() => setPyqFilter("all")}
              >
                All papers
              </button>
            </div>
          </div>

          <div className="ep-form-grid-3">
            <label className="ep-field">
              <span>Paper exam</span>
              <select
                id="pyqExam"
                value={effectivePyqExam}
                onChange={(e) => setPyqExam(e.target.value)}
              >
                {pyqBoards.map((b) => (
                  <option key={b} value={b}>
                    {b} ({pyqBoardCounts[b]})
                  </option>
                ))}
              </select>
            </label>
            <label className="ep-field">
              <span>Paper year</span>
              <select
                id="pyqYear"
                value={effectivePyqYear}
                onChange={(e) => setPyqYear(e.target.value)}
              >
                {pyqYears.map((y) => (
                  <option key={y} value={y}>
                    {y} ({pyqYearCounts[y]})
                  </option>
                ))}
              </select>
            </label>
            <label className="ep-field">
              <span>Language</span>
              <select
                id="pyqLang"
                value={pyqLang}
                onChange={(e) => setPyqLang(e.target.value)}
              >
                <option value="all">All languages</option>
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="bilingual">Bilingual</option>
              </select>
            </label>
          </div>

          <label className="ep-field full">
            <span id="pyqPaperLabel">
              Paper or solution · {pyqFilteredPapers.length} file
              {pyqFilteredPapers.length === 1 ? "" : "s"}
            </span>
            <select
              id="pyqPaper"
              value={selectedPaperEntry?.id || ""}
              onChange={(e) => setPyqPaperId(e.target.value)}
            >
              {pyqFilteredPapers.length === 0 ? (
                <option value="">No papers for this filter</option>
              ) : (
                pyqFilteredPapers.map((p) => {
                  const tag =
                    p.questionCount > 0
                      ? `[${p.questionCount} Qs${p.explanationCount ? " · Sol" : ""}] `
                      : `[${fmtStatusLabel(p.status)}] `;
                  return (
                    <option key={p.id} value={p.id}>
                      {tag + p.title}
                    </option>
                  );
                })
              )}
            </select>
          </label>

          <div className="ep-paper-meta-strip" id="pyqPaperMeta">
            {selectedPaperEntry && (
              <>
                {selectedPaperEntry.status === "ready" ? (
                  <span className="ep-chip ep-chip-ok">
                    {selectedPaperEntry.questionCount} questions
                  </span>
                ) : selectedPaperEntry.status === "partial" ? (
                  <span className="ep-chip ep-chip-warn">
                    Short set · {selectedPaperEntry.questionCount} questions
                  </span>
                ) : (
                  <span className="ep-chip ep-chip-warn">
                    {fmtStatusLabel(selectedPaperEntry.status)}
                  </span>
                )}
                {selectedPaperEntry.explanationCount > 0 && (
                  <span className="ep-chip ep-chip-ok">
                    {selectedPaperEntry.explanationCount} solutions
                  </span>
                )}
                {selectedPaperEntry.shift && (
                  <span className="ep-chip">{selectedPaperEntry.shift}</span>
                )}
                {selectedPaperEntry.examDate && (
                  <span className="ep-chip">{selectedPaperEntry.examDate}</span>
                )}
                {selectedPaperEntry.language && (
                  <span className="ep-chip">
                    {selectedPaperEntry.language.toUpperCase()}
                  </span>
                )}
                {selectedPaperEntry.pages ? (
                  <span className="ep-chip">{selectedPaperEntry.pages} pages</span>
                ) : null}
                {selectedPaperEntry.durationMinutes && selectedPaperEntry.questionCount > 0 ? (
                  <span className="ep-chip">{selectedPaperEntry.durationMinutes} min</span>
                ) : null}
                {selectedPaperEntry.subjects && selectedPaperEntry.subjects.length > 0 && (
                  <span className="ep-chip">{selectedPaperEntry.subjects.join(" · ")}</span>
                )}
              </>
            )}
          </div>

          <div
            className="ep-jump-row"
            id="pyqJumpRow"
            hidden={!selectedPaperEntry?.jsonPath}
          >
            <label className="ep-field ep-jump-field">
              <span>Jump to question</span>
              <select
                id="pyqJump"
                value={pyqJump}
                onChange={(e) => setPyqJump(e.target.value)}
              >
                <option value="0">Start of paper</option>
                {pyqQuestions.map((q, idx) => (
                  <option key={`${q.n}-${idx}`} value={String(idx)}>
                    Q{q.n} · {q.subject} — {q.t.slice(0, 62)}
                    {q.t.length > 62 ? "…" : ""}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="ep-btn-outline"
              id="btnPickRandomQ"
              onClick={() => {
                if (!pyqQuestions.length) return;
                const ridx = Math.floor(Math.random() * pyqQuestions.length);
                setPyqJump(String(ridx));
                showToast(
                  `Picked Q${pyqQuestions[ridx].n} — click "Start mock test" to jump there.`
                );
              }}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 3h5v5M4 20 21 3m0 13v5h-5m-1-6 6 6M4 4l5 5"
                />
              </svg>
              <span>Pick random question</span>
            </button>
          </div>

          <div className="ep-card-footer">
            <div className="ep-action-group">
              <button
                type="button"
                className="ep-btn-gradient"
                id="btnStartPaper"
                disabled={!selectedPaperEntry?.jsonPath}
                onClick={() => void handleStartPaper()}
              >
                Start mock test
              </button>
              <button
                type="button"
                className="ep-btn-outline"
                id="btnPreviewPaper"
                disabled={!selectedPaperEntry?.jsonPath}
                onClick={() => void handlePreviewPaper()}
              >
                Preview Q&amp;A
              </button>
            </div>
            {selectedPaperEntry && !selectedPaperEntry.jsonPath && (
              <div className="ep-muted-small" id="pyqHint">
                Interactive test for this paper is not available yet (
                {fmtStatusLabel(selectedPaperEntry.status)}).
              </div>
            )}
          </div>
        </article>
      </section>

      {/* ==================== VIEW 3: LIVE EXAM RUNNER ==================== */}
      <section id="viewExam" className="ep-view" hidden={view !== "exam"}>
        {activeTest && currentQ && (
          <>
            <div className="ep-exam-topbar">
              <div className="ep-exam-info">
                {view === "exam" ? (
                  <h1 id="examTitle" style={{ fontSize: 22 }}>
                    {activeTest.title}
                  </h1>
                ) : (
                  <h2 id="examTitle">{activeTest.title}</h2>
                )}
                <div className="ep-exam-sub" id="examSubMeta">
                  {activeTest.board} · {activeTest.year} · {activeTest.questions.length} questions · +
                  {activeTest.marking.correct} / −{activeTest.marking.wrong}
                </div>
              </div>
              <div className="ep-exam-controls">
                <div
                  className={`ep-timer-box ${activeTest.remainingSec <= 300 ? "low" : ""}`}
                  id="timerBox"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      d="M12 7v5l3 2"
                    />
                  </svg>
                  <span id="timerText">{fmtTime(activeTest.remainingSec)}</span>
                </div>
                <button
                  type="button"
                  className="ep-btn-ghost ep-btn-sm"
                  id="btnPause"
                  onClick={() => {
                    const nextPaused = !activeTest.paused;
                    setActiveTest((prev) =>
                      prev ? { ...prev, paused: !prev.paused } : prev
                    );
                    showToast(nextPaused ? "Timer paused." : "Timer resumed.");
                  }}
                >
                  {activeTest.paused ? "Resume" : "Pause"}
                </button>
                <button
                  type="button"
                  className="ep-btn-gradient ep-btn-sm"
                  id="btnSubmitPrompt"
                  onClick={() => dlgSubmitRef.current?.showModal()}
                >
                  Submit test
                </button>
              </div>
            </div>

            <div className="ep-section-tabs" id="sectionTabs" role="tablist" aria-label="Exam sections">
              {examSections.map(({ sec, label }) => (
                <button
                  key={sec}
                  type="button"
                  role="tab"
                  aria-selected={activeTest.sectionFilter === sec}
                  className={`ep-sec-tab ${activeTest.sectionFilter === sec ? "active" : ""}`}
                  onClick={() => {
                    const firstIdx = activeTest.questions.findIndex(
                      (q) => sec === "All" || (q.section || q.subject || "General") === sec
                    );
                    setActiveTest((prev) => {
                      if (!prev) return prev;
                      const idx = firstIdx >= 0 ? firstIdx : prev.curIdx;
                      const nextStates = prev.states.slice();
                      if (nextStates[idx] === "unvisited") nextStates[idx] = "skipped";
                      return {
                        ...prev,
                        sectionFilter: sec,
                        curIdx: idx,
                        states: nextStates,
                      };
                    });
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="ep-exam-layout">
              <div className="ep-question-pane ep-card" ref={questionPaneRef}>
                <div className="ep-q-header">
                  <div className="ep-q-num-wrap">
                    <strong id="qDisplayNum">
                      Question {activeTest.curIdx + 1} of {activeTest.questions.length}
                      {currentQ.origN && currentQ.origN !== activeTest.curIdx + 1
                        ? ` (Orig Q${currentQ.origN})`
                        : ""}
                    </strong>
                    <span className="ep-tag" id="qSubjectTag">
                      {currentQ.subject || "General"}
                    </span>
                    {currentQ.flags && currentQ.flags.length > 0 && (
                      <span className="ep-tag ep-tag-warn" id="qFlagTag">
                        {currentQ.flags.join(", ").replace(/_/g, " ")}
                      </span>
                    )}
                  </div>
                  <div className="ep-q-marks" id="qMarksInfo">
                    +{activeTest.marking.correct} / −{activeTest.marking.wrong}
                  </div>
                </div>

                {currentQ.passage && (
                  <div className="ep-passage-box" id="qPassageBox">
                    <div className="ep-passage-label">Directions / Passage</div>
                    <div className="ep-passage-text" id="qPassageText">
                      {currentQ.passage}
                    </div>
                  </div>
                )}

                <div className="ep-q-stem" id="qStem">
                  {currentQ.t}
                </div>
                <div
                  className="ep-options-list"
                  id="qOptions"
                  role="radiogroup"
                  aria-label="Answer options"
                >
                  {currentQ.o.map((opt, i) => {
                    const selected = activeTest.responses[activeTest.curIdx] === i;
                    return (
                      <button
                        key={`opt-${activeTest.curIdx}-${i}`}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`ep-opt-btn ${selected ? "selected" : ""}`}
                        onClick={() => selectOption(i)}
                      >
                        <span className="ep-opt-key">{LETTERS[i]}</span>
                        <span className="ep-opt-text">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="ep-q-actions">
                  <div className="ep-q-actions-left">
                    <button
                      type="button"
                      className="ep-btn-outline"
                      id="btnClear"
                      onClick={clearResponse}
                    >
                      Clear response
                    </button>
                    <button
                      type="button"
                      className="ep-btn-outline"
                      id="btnMarkNext"
                      onClick={markAndNext}
                    >
                      Mark for review &amp; next
                    </button>
                  </div>
                  <div className="ep-q-actions-right">
                    <button
                      type="button"
                      className="ep-btn-ghost"
                      id="btnPrev"
                      disabled={activeTest.curIdx === 0}
                      onClick={() => gotoQuestion(activeTest.curIdx - 1)}
                    >
                      ← Previous
                    </button>
                    <button
                      type="button"
                      className="ep-btn-gradient"
                      id="btnSaveNext"
                      onClick={saveAndNext}
                    >
                      {activeTest.curIdx === activeTest.questions.length - 1
                        ? "Review & submit"
                        : "Save & next →"}
                    </button>
                  </div>
                </div>
                <div className="ep-shortcut-hint">
                  Shortcuts: <kbd>1–5</kbd> select option · <kbd>N</kbd>/<kbd>→</kbd> next ·{" "}
                  <kbd>P</kbd>/<kbd>←</kbd> prev · <kbd>M</kbd> mark
                </div>
              </div>

              <aside className="ep-palette-pane ep-card" aria-label="Question palette">
                <h3>Question palette</h3>
                <div className="ep-legend-grid" id="paletteLegend">
                  <div className="ep-legend-item">
                    <span className="ep-dot ep-st-answered" />
                    Answered ({paletteCounts.answered})
                  </div>
                  <div className="ep-legend-item">
                    <span className="ep-dot ep-st-skipped" />
                    Not Ans ({paletteCounts.skipped})
                  </div>
                  <div className="ep-legend-item">
                    <span className="ep-dot ep-st-marked" />
                    Marked ({paletteCounts.marked})
                  </div>
                  <div className="ep-legend-item">
                    <span className="ep-dot ep-st-ans-marked" />
                    Ans &amp; Mark ({paletteCounts["ans-marked"]})
                  </div>
                  <div className="ep-legend-item">
                    <span className="ep-dot ep-st-unvisited" />
                    Unvisited ({paletteCounts.unvisited})
                  </div>
                </div>
                <div className="ep-palette-grid" id="paletteGrid">
                  {activeTest.questions.map((q, i) => {
                    if (
                      activeTest.sectionFilter !== "All" &&
                      (q.section || q.subject || "General") !== activeTest.sectionFilter
                    ) {
                      return null;
                    }
                    const st = activeTest.states[i];
                    return (
                      <button
                        key={`p-${i}`}
                        type="button"
                        className={`ep-p-btn ep-st-${st} ${i === activeTest.curIdx ? "current" : ""}`}
                        onClick={() => gotoQuestion(i)}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </aside>
            </div>
          </>
        )}
      </section>

      {/* ==================== VIEW 4: RESULT & REVIEW ==================== */}
      <section id="viewResult" className="ep-view" hidden={view !== "result"}>
        {lastResult && (
          <>
            <div className="ep-hero-row">
              <div>
                {view === "result" ? (
                  <h1 id="resTitle">{lastResult.title}</h1>
                ) : (
                  <h2 id="resTitle">{lastResult.title}</h2>
                )}
                <p className="ep-subtitle" id="resMeta">
                  {lastResult.board} · {lastResult.year} · Completed in{" "}
                  {fmtTime(lastResult.elapsedSec)} · +{lastResult.marking.correct} / −
                  {lastResult.marking.wrong}
                </p>
              </div>
              <div className="ep-hero-actions">
                <button
                  type="button"
                  className="ep-btn-outline"
                  id="btnRetake"
                  onClick={() => {
                    if (lastLaunchConfigRef.current) {
                      startExam({
                        ...lastLaunchConfigRef.current,
                        id: `${lastLaunchConfigRef.current.id}-retake-${Date.now()}`,
                        startIndex: 0,
                      });
                    }
                  }}
                >
                  Retake test
                </button>
              </div>
            </div>

            <div className="ep-kpi-grid" id="resKpis">
              <div className="ep-kpi">
                <div className="ep-kpi-label">Score</div>
                <div className="ep-kpi-val">
                  {lastResult.score} / {lastResult.maxMarks}
                </div>
              </div>
              <div className="ep-kpi ep-kpi-ok">
                <div className="ep-kpi-label">Correct</div>
                <div className="ep-kpi-val">{lastResult.correct}</div>
              </div>
              <div className="ep-kpi ep-kpi-bad">
                <div className="ep-kpi-label">Wrong</div>
                <div className="ep-kpi-val">{lastResult.wrong}</div>
              </div>
              <div className="ep-kpi">
                <div className="ep-kpi-label">Skipped</div>
                <div className="ep-kpi-val">{lastResult.skipped}</div>
              </div>
              <div
                className={`ep-kpi ${lastResult.accuracy >= 70 ? "ep-kpi-ok" : lastResult.accuracy >= 45 ? "ep-kpi-warn" : "ep-kpi-bad"}`}
              >
                <div className="ep-kpi-label">Accuracy</div>
                <div className="ep-kpi-val">{lastResult.accuracy}%</div>
              </div>
            </div>

            <article className="ep-card">
              <div className="ep-card-head">
                <h3>Subject breakdown</h3>
              </div>
              <div className="ep-breakdown-list" id="resBreakdown">
                {Object.entries(lastResult.bySubject).map(([sub, s]) => {
                  const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
                  return (
                    <div className="ep-bd-row" key={sub}>
                      <strong>{sub}</strong>
                      <div className="ep-bd-bar">
                        <div className="ep-bd-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="ep-bd-stat">
                        {s.correct}/{s.total} ({pct}%)
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>

            <article className="ep-card">
              <div className="ep-card-head">
                <h3>Detailed answer review</h3>
                <div className="ep-segmented" role="group" aria-label="Review filter">
                  {(["all", "wrong", "correct", "skipped", "marked"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={`ep-seg-btn ${reviewFilter === f ? "active" : ""}`}
                      onClick={() => setReviewFilter(f)}
                    >
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="ep-review-list" id="reviewList">
                {filteredReviewList.length === 0 ? (
                  <p className="ep-muted-small">No questions in this filter.</p>
                ) : (
                  filteredReviewList.map((d) => {
                    const badgeCls =
                      d.status === "correct"
                        ? "ep-chip-ok"
                        : d.status === "wrong"
                          ? "ep-chip-bad"
                          : "ep-chip-warn";
                    const statusLabel =
                      d.status === "ungraded" ? "NOT GRADED" : d.status.toUpperCase();
                    return (
                      <div className="ep-rev-item" key={`rev-${d.idx}`}>
                        <div className="ep-rev-head">
                          <strong>
                            Q{d.idx + 1} · {d.subject || "General"}
                          </strong>
                          <div className="ep-action-group">
                            {d.marked && <span className="ep-chip">Marked</span>}
                            <span className={`ep-chip ${badgeCls}`}>{statusLabel}</span>
                          </div>
                        </div>
                        {d.passage && (
                          <div
                            className="ep-passage-box"
                            style={{ marginBottom: 8, maxHeight: 140 }}
                          >
                            <div className="ep-passage-text">{d.passage}</div>
                          </div>
                        )}
                        <div className="ep-rev-stem">{d.t}</div>
                        <div className="ep-rev-opts">
                          {d.o.map((opt, i) => {
                            const cls =
                              i === d.a
                                ? "is-correct"
                                : i === d.userAns && d.status === "wrong"
                                  ? "is-wrong"
                                  : "";
                            const tag =
                              i === d.a
                                ? " ✓ Correct"
                                : i === d.userAns
                                  ? " ✗ Your choice"
                                  : "";
                            return (
                              <div className={`ep-rev-opt ${cls}`} key={`ro-${d.idx}-${i}`}>
                                <strong>({LETTERS[i]})</strong> {opt}
                                {tag && <span className="ep-muted-small">{tag}</span>}
                              </div>
                            );
                          })}
                        </div>
                        {d.explanation && (
                          <div className="ep-rev-expl">
                            <strong>Solution:</strong> {d.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </article>
          </>
        )}
      </section>

      {/* ==================== DIALOGS ==================== */}
      <dialog
        ref={dlgLeaveRef}
        id="dlgLeave"
        className="ep-dialog"
        aria-labelledby="leaveTitle"
        onClose={() => {
          const el = dlgLeaveRef.current;
          if (!el) return;
          const discard = el.returnValue === "leave";
          el.returnValue = "";
          const pending = pendingExitRef.current;
          const fromPop = leaveFromPopStateRef.current;
          pendingExitRef.current = null;
          leaveFromPopStateRef.current = false;

          if (!discard) {
            if (fromPop && viewRef.current === "exam" && activeTestRef.current) {
              window.history.pushState(
                {
                  epSession: epSessionRef.current,
                  epView: "exam",
                  epPrev: prevViewRef.current,
                },
                ""
              );
            }
            return;
          }
          if (viewRef.current !== "exam") return;

          setActiveTest(null);
          activeTestRef.current = null;

          if (typeof pending === "function") {
            pending();
            return;
          }
          const prev = prevViewRef.current || "dashboard";
          if (fromPop) {
            window.history.replaceState(
              { epSession: epSessionRef.current, epView: prev, epPrev: null },
              ""
            );
            displayView(prev, null);
            return;
          }
          window.history.replaceState(
            { epSession: epSessionRef.current, epView: prev, epPrev: null },
            ""
          );
          if (pending === "back" || pending === prev) {
            window.history.back();
          } else if (pending) {
            window.history.replaceState(
              { epSession: epSessionRef.current, epView: pending, epPrev: prev },
              ""
            );
            displayView(pending, prev);
          } else {
            displayView("dashboard", null);
          }
        }}
      >
        <h2 id="leaveTitle">Leave this test?</h2>
        <p className="ep-muted-small">
          Your answers will be discarded. The timer keeps running while you decide.
        </p>
        <form method="dialog" className="ep-dlg-actions">
          <button type="submit" value="cancel" className="ep-btn-outline" autoFocus>
            Keep solving
          </button>
          <button type="submit" value="leave" className="ep-btn-leave">
            Discard test
          </button>
        </form>
      </dialog>

      <dialog
        ref={dlgSubmitRef}
        id="dlgSubmit"
        className="ep-dialog"
        aria-labelledby="dlgSubmitTitle"
        onClose={() => {
          const el = dlgSubmitRef.current;
          if (!el) return;
          const val = el.returnValue;
          el.returnValue = "";
          if (val === "submit") submitExam();
        }}
      >
        <h2 id="dlgSubmitTitle">Submit this mock test?</h2>
        <p className="ep-muted-small" id="dlgSubmitSummary">
          {activeTest
            ? `Time remaining: ${fmtTime(activeTest.remainingSec)}. Answered & marked questions are graded normally.`
            : ""}
        </p>
        <div className="ep-dlg-stats" id="dlgSubmitStats">
          <div className="ep-kpi ep-kpi-ok">
            <div className="ep-kpi-label">Attempted</div>
            <div className="ep-kpi-val">
              {attemptedCount} / {activeTest?.questions.length ?? 0}
            </div>
          </div>
          <div className="ep-kpi ep-kpi-bad">
            <div className="ep-kpi-label">Unattempted</div>
            <div className="ep-kpi-val">
              {Math.max(0, (activeTest?.questions.length ?? 0) - attemptedCount)}
            </div>
          </div>
        </div>
        <form method="dialog" className="ep-dlg-actions">
          <button type="submit" value="cancel" className="ep-btn-outline" autoFocus>
            Keep solving
          </button>
          <button type="submit" value="submit" className="ep-btn-gradient">
            Submit &amp; score
          </button>
        </form>
      </dialog>

      <dialog
        ref={dlgPreviewRef}
        id="dlgPreview"
        className="ep-dialog ep-dlg-wide"
        aria-labelledby="dlgPreviewTitle"
        onPointerDown={onDialogBackdropDown}
        onPointerUp={onDialogBackdropUp}
      >
        <div className="ep-dlg-head">
          <div>
            <h2 id="dlgPreviewTitle">{previewData?.entry.title || "Paper Preview"}</h2>
            <p className="ep-muted-small" id="dlgPreviewSub">
              {previewData
                ? `${previewData.entry.board} · ${previewData.entry.year} · ${previewData.questions.length} questions · ${previewData.explCount} solutions`
                : ""}
            </p>
          </div>
          <form method="dialog">
            <button type="submit" value="close" className="ep-btn-ghost ep-btn-sm">
              Close
            </button>
          </form>
        </div>
        <div className="ep-preview-body" id="dlgPreviewBody">
          {previewData?.questions.map((q) => (
            <div className="ep-rev-item" key={`prev-${q.n}`}>
              <div className="ep-rev-head">
                <strong>
                  Q{q.n} · {q.subject || "General"}
                </strong>
                <span className="ep-chip ep-chip-ok">Ans: {LETTERS[q.a] || "?"}</span>
              </div>
              {q.passage && (
                <div className="ep-passage-box" style={{ marginBottom: 8, maxHeight: 140 }}>
                  <div className="ep-passage-text">{q.passage}</div>
                </div>
              )}
              <div className="ep-rev-stem">{q.t}</div>
              <div className="ep-rev-opts">
                {q.o.map((o, i) => (
                  <div
                    className={`ep-rev-opt ${i === q.a ? "is-correct" : ""}`}
                    key={`po-${q.n}-${i}`}
                  >
                    <strong>({LETTERS[i]})</strong> {o}
                  </div>
                ))}
              </div>
              {q.explanation && (
                <div className="ep-rev-expl">
                  <strong>Solution:</strong> {q.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      </dialog>

      <dialog
        ref={dlgHistoryRef}
        id="dlgHistory"
        className="ep-dialog ep-dlg-wide"
        aria-labelledby="dlgHistoryTitle"
        onPointerDown={onDialogBackdropDown}
        onPointerUp={onDialogBackdropUp}
      >
        <div className="ep-dlg-head">
          <h2 id="dlgHistoryTitle">Recent attempts</h2>
          <div className="ep-action-group">
            <button
              type="button"
              className="ep-btn-ghost ep-btn-sm"
              id="btnClearHistory"
              onClick={() => {
                setHistoryList([]);
                setSeenIds([]);
                try {
                  localStorage.removeItem(LS_HISTORY);
                  localStorage.removeItem(LS_SEEN);
                } catch {}
                dlgHistoryRef.current?.close();
                showToast("Attempt history cleared.");
              }}
            >
              Clear all
            </button>
            <form method="dialog">
              <button type="submit" value="close" className="ep-btn-outline ep-btn-sm">
                Close
              </button>
            </form>
          </div>
        </div>
        <div className="ep-history-body" id="dlgHistoryBody">
          {historyList.map((h, i) => (
            <div className="ep-hist-row" key={`hist-${h.id}-${i}`}>
              <div>
                <strong>{h.title}</strong>
                <div className="ep-muted-small">
                  {h.board} · {h.year} · {h.date}
                </div>
              </div>
              <div className="ep-action-group">
                <span className="ep-chip ep-chip-ok">
                  {h.score}/{h.maxMarks}
                </span>
                <span className="ep-chip">{h.accuracy}% acc</span>
              </div>
            </div>
          ))}
        </div>
      </dialog>

      {/* ==================== TOAST ==================== */}
      {toastMsg && (
        <div id="toast" className="ep-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
export default ExamPrepWorkspace;
