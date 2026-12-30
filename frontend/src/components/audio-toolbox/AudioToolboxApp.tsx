"use client";
import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import "./audio-toolbox.css";
import { AUDIO_TOOL_BY_ID, AUDIO_TOOL_BY_SLUG } from "./audioMeta";
import { Joiner, Recorder } from "./components/Capture";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { AdPreview } from "./components/AdPreview";
import { SocialLinks } from "@/components/SocialLinks";
import { cards, Icon } from "./components/catalog";
import type { Media } from "./engine/types";
const Editor = dynamic(() => import("./components/Editor"), {
  ssr: false,
  loading: () => <p>Opening editor…</p>,
});
const videoTypes = "video/*,.mp4,.mov,.webm,.m4v,.mkv,.avi";
const AUDIO_HOME_TITLE = "Audio Toolbox | Neepank";

function syncToolUrl(toolId: number, mode: "push" | "replace" = "push") {
  if (typeof window === "undefined") return;
  const meta = AUDIO_TOOL_BY_ID.get(toolId);
  const targetPath = meta ? meta.path : "/audio-toolbox";
  const targetTitle = meta ? meta.title : AUDIO_HOME_TITLE;
  if (document.title !== targetTitle) {
    document.title = targetTitle;
  }
  if (window.location.pathname !== targetPath) {
    const fn = mode === "replace" ? "replaceState" : "pushState";
    window.history[fn]({ audioTool: toolId }, "", targetPath);
  }
}

export default function AudioToolboxApp({
  initialToolId = -1,
  ssrHeading,
  ssrDescription,
  seoContent,
}: {
  initialToolId?: number;
  ssrHeading?: string;
  ssrDescription?: string;
  seoContent?: React.ReactNode;
}) {
  const [active, setActive] = useState(() =>
      initialToolId === 11 || initialToolId === 12 ? initialToolId : -1,
    ),
    [working, setWorking] = useState(false),
    [splitting, setSplitting] = useState(false);
  const action = useRef<((i: number) => void) | null>(null);
  const cancelGuardRef = useRef<((onConfirm: () => void) => void) | null>(null);
  function guardIfSplitting(onProceed: () => void) {
    if (splitting && cancelGuardRef.current) {
      cancelGuardRef.current(onProceed);
      return;
    }
    onProceed();
  }
  function home(fromPopState = false) {
    const go = () => {
      setMedia(null);
      setActive(-1);
      message("");
      if (!fromPopState) syncToolUrl(-1);
      scrollTo(0, 0);
    };
    if (fromPopState) go();
    else guardIfSplitting(go);
  }
  const capture = active === 11 || active === 12;
  function openAudio(audio: AudioBuffer, name: string) {
    const c = context.current ?? new AudioContext();
    context.current = c;
    setAudioCtx(c);
    setMedia({ audio, name, video: false, tab: 0 });
    setActive(0);
    syncToolUrl(0);
    reset((i) => i + 1);
    message("");
    scrollTo(0, 0);
  }
  function notifyTool(i: number) {
    setActive(i);
    syncToolUrl(i);
  }
  function select(i: number, fromPopState = false) {
    const go = () => {
      if (i === 11 || i === 12) {
        setActive(i);
        if (!fromPopState) syncToolUrl(i);
        message("");
        scrollTo(0, 0);
        return;
      }
      if (!media) {
        void load(null, i, fromPopState);
        return;
      }
      if (action.current) {
        action.current(i);
        if (!fromPopState) syncToolUrl(i);
      } else {
        setActive(i);
        setMedia({ ...media, tab: i });
        if (!fromPopState) syncToolUrl(i);
      }
    };
    if (fromPopState) go();
    else guardIfSplitting(go);
  }
  const input = useRef<HTMLInputElement>(null),
    guide = useRef<HTMLDialogElement>(null),
    context = useRef<AudioContext | null>(null),
    choice = useRef(initialToolId >= 0 ? initialToolId : 0),
    loading = useRef(false);
  const [media, setMedia] = useState<Media | null>(null),
    [audioCtx, setAudioCtx] = useState<AudioContext | null>(null),
    [dark, setDark] = useState(true),
    [msg, message] = useState(""),
    [busy, setBusy] = useState(false),
    [revision, reset] = useState(0);
  function choose(i: number) {
    if (!input.current) return;
    choice.current = i;
    input.current.accept =
      i === 6
        ? videoTypes
        : i === 10
          ? ".mp3,.wav,.m4a,.flac,.ogg,audio/*"
          : "audio/*,.mp3,.wav,.flac,.m4a,.ogg," + videoTypes;
    input.current.value = "";
    input.current.click();
  }
  async function load(
    file: File | null,
    tab: number,
    skipHistory = false,
    isAutoDemo = false,
  ) {
    if (loading.current) return;
    const video =
      !!file &&
      (file.type.startsWith("video/") ||
        /\.(mp4|mov|m4v|mkv|webm|avi|mpeg|3gp)$/i.test(file.name));
    loading.current = true;
    setBusy(true);
    if (!isAutoDemo) {
      message(
        video ? "Extracting audio on your device…" : "Reading on your device…",
      );
    }
    try {
      if (file && file.size > 200 * 1024 * 1024)
        throw Error("Choose a file smaller than 200 MB.");
      if (file && tab === 6 && !video)
        throw Error("Select a video with an audio track.");
      const c = context.current ?? new AudioContext();
      context.current = c;
      setAudioCtx(c);
      void c.resume();
      const bytes = file
        ? await file.arrayBuffer()
        : await fetch("/audio-assets/demo.mp3").then((res) => {
            if (!res.ok) throw Error("Demo audio could not be loaded.");
            return res.arrayBuffer();
          });
      const audio = await new OfflineAudioContext(2, 1, 44100)
        .decodeAudioData(bytes)
        .catch(() => {
          throw Error(
            video
              ? "No readable audio track. Try an MP4 with AAC audio."
              : "Unsupported audio. Try an MP3 or WAV file.",
          );
        });
      if (
        audio.numberOfChannels > 2 ||
        audio.duration > 1200 ||
        audio.duration < 0.001
      )
        throw Error("Choose mono or stereo audio up to 20 minutes.");
      const nextTool = video ? 6 : tab;
      setActive(nextTool);
      if (!skipHistory) syncToolUrl(nextTool);
      setMedia({
        audio,
        name: file?.name || "Voice demo.mp3",
        video,
        tab: nextTool,
      });
      reset((i) => i + 1);
      message("");
      window.scrollTo(0, 0);
    } catch (e) {
      if (!isAutoDemo) {
        message(e instanceof Error ? e.message : "Unable to open file.");
      }
    } finally {
      loading.current = false;
      setBusy(false);
    }
  }
  const latestHandlers = useRef({ select, home, load });
  useEffect(() => {
    latestHandlers.current = { select, home, load };
  });
  useEffect(() => {
    if (initialToolId >= 0 && initialToolId !== 11 && initialToolId !== 12) {
      const timer = window.setTimeout(() => {
        void latestHandlers.current.load(null, initialToolId, true, true);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [initialToolId]);
  useEffect(() => {
    const onPopState = () => {
      const slug = window.location.pathname
        .replace(/^\/audio-toolbox\/?/, "")
        .replace(/\/$/, "");
      if (!slug) {
        latestHandlers.current.home(true);
        return;
      }
      const meta = AUDIO_TOOL_BY_SLUG.get(slug);
      if (meta) {
        latestHandlers.current.select(meta.id, true);
      } else {
        latestHandlers.current.home(true);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  useEffect(
    () => () => {
      void context.current?.close();
    },
    [],
  );
  return (
    <div className={dark ? "nk-audio-shell dark" : "nk-audio-shell"}>
      <Sidebar
        active={active}
        disabled={busy || (working && !splitting)}
        select={select}
        home={home}
      />
      <div className="shell">
        <header>
          <nav>
            <span className="grow breadcrumb">
              {active !== -1 ? (
                cards.find(([i]) => i === active)?.[1]
              ) : (
                <>
                  <span className="desktopTitle">Dashboard</span>
                  <img
                    className="mobileBrand"
                    src="/audio-assets/logo.webp"
                    alt="Neepank"
                    width={111}
                    height={25}
                  />
                </>
              )}
            </span>
            <button id="help" onClick={() => guide.current?.showModal()}>
              How it works
            </button>
            <button
              className="circle"
              id="theme"
              aria-label="Toggle theme"
              onClick={() => setDark(!dark)}
            >
              <Icon
                d={
                  dark
                    ? "M12 6a6 6 0 1 0 .01 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"
                    : "M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"
                }
              />
            </button>
          </nav>
        </header>
        <AdPreview />
        <main
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!capture && !working && e.dataTransfer.files[0])
              void load(e.dataTransfer.files[0], active < 0 ? 0 : active);
          }}
        >
          <input
            hidden
            type="file"
            id="file"
            ref={input}
            accept={"audio/*," + videoTypes}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void load(f, choice.current);
            }}
          />
          {msg && (
            <div className="workStatus" role="status">
              {msg}
            </div>
          )}
          {active === 11 && <Joiner current={media} open={openAudio} />}
          {active === 12 && <Recorder open={openAudio} />}
          {media && audioCtx ? (
            <div hidden={capture}>
              <Editor
                key={revision}
                ctx={audioCtx}
                media={media}
                change={choose}
                action={action}
                active={active}
                notify={notifyTool}
                lock={setWorking}
                onSplittingChange={setSplitting}
                cancelGuardRef={cancelGuardRef}
                close={() => home()}
              />
            </div>
          ) : (
            !capture &&
            (ssrHeading ? (
              <section className="audioSsrHero">
                <h1>{ssrHeading}</h1>
                {ssrDescription && <p>{ssrDescription}</p>}
                <button
                  className="btn primary"
                  type="button"
                  onClick={() => choose(initialToolId >= 0 ? initialToolId : 0)}
                >
                  Choose audio or video file
                </button>
              </section>
            ) : (
              <section id="home" inert={busy}>
                <Dashboard choose={choose} select={select} />
              </section>
            ))
          )}
          {seoContent && (active === initialToolId || !media) && seoContent}
        </main>
        <footer className="row audio-footer">
          <span className="grow">Neepank Audio Toolbox · Local processing · No audio uploads</span>
          <SocialLinks variant="audio-footer" />
        </footer>
      </div>
      <dialog ref={guide}>
        <h2>How it works</h2>
        <p>
          Open an editing tool to try the voice demo. Joiner combines clips and
          Recorder captures your microphone. Choose a file on the dashboard or
          in the editor to work with your own audio or video.
        </p>
        <p>
          Combine settings across tools and apply changes to compare the
          original and processed audio. Download renders the current settings.
          The stem mixer uses the original selection.
        </p>
        <p>
          Your audio stays on your device. The stem model loads only when
          requested. MP3 encoding uses{" "}
          <a href="https://lame.sourceforge.net/">LAME</a>.
        </p>
        <button className="btn primary" onClick={() => guide.current?.close()}>
          Got it
        </button>
      </dialog>
    </div>
  );
}
