import { useEffect, useState, useRef } from "react";
import styles from "./AdPreview.module.css";

// Layout demonstration only. No ad provider, tracking, or click target.
export function AdPreview() {
  const [placement, setPlacement] = useState<string | null>(null);
  useEffect(() => {
    setPlacement(new URLSearchParams(location.search).get("ads"));
  }, []);
  if (placement === "export") return <ExportMockup />;
  if (placement !== "preview") return null;
  return (
    <aside className={styles.slot} aria-label="Sample advertisement">
      <small>Advertisement · Preview</small>
      <SponsorArt />
    </aside>
  );
}

function SponsorArt() {
  return (
    <div className={styles.banner}>
      <div className={styles.copy}>
        <strong>Fieldnote Audio</strong>
        <span>Sounds from the wild.</span>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 320 100"
        preserveAspectRatio="xMaxYMid slice"
      >
        <circle cx="212" cy="55" r="42" fill="#ff986b" />
        <path
          fill="#97b5a2"
          d="M0 100L86 57 107 66 149 35 193 67 245 41 283 56 320 30V100Z"
        />
        <path
          fill="#527d74"
          d="M46 100L116 69 154 83 202 57 235 67 300 21 320 30V100Z"
        />
        <path fill="#184541" d="M90 100L153 83 206 89 270 62 320 46V100Z" />
        <g fill="#102f32">
          {[236, 246, 259, 267, 281, 296, 305, 317].map((x, i) => (
            <path
              key={x}
              transform={`translate(${x} ${84 - i * 4}) scale(${0.48 + (i % 3) * 0.21})`}
              d="M0 -42L-7 -20H-4L-11 -5H-6L-14 9H-2V60H2V9H14L6 -5H11L4 -20H7Z"
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

function ExportMockup() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [progress, setProgress] = useState(68);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setProgress((p) => Math.min(100, p + 1)),
      40,
    );
    return () => clearInterval(timer);
  }, [running]);
  useEffect(() => {
    if (progress === 100) setRunning(false);
  }, [progress]);
  const done = progress === 100;
  return (
    <dialog
      ref={dialog}
      className={styles.export}
      aria-labelledby="export-title"
      onClose={() => setRunning(false)}
    >
      <div className={styles.head}>
        <img src="/audio-assets/logo.webp" width={111} height={25} alt="Neepank" />
        <span>Export preview</span>
        <button
          aria-label="Close preview"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
      </div>
      <div className={styles.body}>
        <div className={styles.status}>
          <h2 id="export-title">
            {done ? "Your audio is ready" : "Preparing your audio"}
          </h2>
          <strong>{progress}%</strong>
        </div>
        <div className={styles.filename}>
          Voice demo.wav <span>24-bit · 44.1 kHz</span>
        </div>
        <div
          className={styles.meter}
          role="progressbar"
          aria-label="Sample export"
          aria-valuenow={progress}
        >
          <svg
            viewBox="0 0 480 48"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="exportFill"
                gradientUnits="userSpaceOnUse"
                x1="0"
                x2="480"
              >
                <stop stopColor="#67eeb2" />
                <stop offset=".5" stopColor="#78b6ff" />
                <stop offset="1" stopColor="#b38aff" />
              </linearGradient>
              <clipPath id="exportProgress">
                <rect width={4.8 * progress} height="48" />
              </clipPath>
              <g id="exportWave">
                {Array.from({ length: 96 }, (_, i) => {
                  const h =
                    2 +
                    Math.abs(Math.sin(i * 0.21) * Math.cos(i * 0.067)) *
                      (9 + 11 * Math.abs(Math.cos(i * 1.8)));
                  return (
                    <path key={i} d={`M${i * 5 + 2} ${24 - h}v${2 * h}`} />
                  );
                })}
              </g>
            </defs>
            <g strokeWidth="3" strokeLinecap="round">
              <use href="#exportWave" stroke="#39394e" />
              <use
                href="#exportWave"
                stroke="url(#exportFill)"
                clipPath="url(#exportProgress)"
              />
            </g>
          </svg>
        </div>
        <div className={styles.note}>
          <i />
          {done
            ? "Preview complete. No file was saved."
            : "Your download will start automatically."}
        </div>
        <aside className={styles.sponsor}>
          <small>Sponsored · Sample</small>
          <SponsorArt />
        </aside>
        <button
          disabled={running}
          className={styles.replay}
          onClick={() => {
            setProgress(0);
            setRunning(true);
          }}
        >
          {running
            ? "Preview running…"
            : done
              ? "Replay preview"
              : "Play export preview"}
        </button>
      </div>
    </dialog>
  );
}
