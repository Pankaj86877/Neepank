import { useEffect, useRef } from "react";
type Surface = [CanvasRenderingContext2D, number, number, CanvasGradient];
export function surface(c: HTMLCanvasElement): Surface | null {
  const w = c.clientWidth,
    h = c.clientHeight;
  if (!w) return null;
  c.width = w * 2;
  c.height = h * 2;
  const g = c.getContext("2d")!;
  g.scale(2, 2);
  const grad = g.createLinearGradient(0, 0, w, 0);
  ["#47d8ff", "#3986ff", "#8953ff", "#d853fc", "#ff658a", "#ff9937"].forEach(
    (v, i) => grad.addColorStop(i / 5, v),
  );
  return [g, w, h, grad];
}
export function Art() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const artCanvas = ref.current!;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let frameId = 0,
      visibleArt = false,
      lastPaint = -100,
      artSurface: Surface | null;
    const peaksArt = [
      [0.14, 0.25, 0.08],
      [0.29, 0.4, 0.062],
      [0.49, 0.94, 0.08],
      [0.68, 0.18, 0.075],
      [0.79, 0.67, 0.06],
      [0.94, 0.15, 0.06],
    ];
    function drawArt(t: number) {
      if (!artSurface) return;
      const [g, w, h, grad] = artSurface;
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#bbbaff16";
      for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 1, h);
      for (let y = (h / 2) % 32; y < h; y += 32) g.fillRect(0, y, w, 1);
      g.lineWidth = h > 150 ? 4 : 3;
      g.lineCap = "round";
      g.strokeStyle = grad;
      const step = g.lineWidth + 3;
      for (let x = 3; x < w - 1; x += step) {
        const u = x / w;
        let env = 0.024;
        for (const [a, b, c] of peaksArt) {
          const center = a + 0.026 * Math.sin(2 * t + 16 * a);
          const pulse =
            0.83 +
            0.17 * Math.sin(3.6 * t + 19 * a) +
            0.1 * Math.cos(5 * t - 12 * a);
          env += b * pulse * Math.exp(-(((u - center) / c) ** 2));
        }
        const len =
          h *
          0.45 *
          Math.min(1, env * (0.92 + 0.08 * Math.sin(u * 50 - 5 * t)));
        g.beginPath();
        g.moveTo(x, h / 2 - len);
        g.lineTo(x, h / 2 + len);
        g.stroke();
      }
    }
    function animateArt(ms: number) {
      if (ms - lastPaint >= 32) {
        drawArt(ms / 1000);
        lastPaint = ms;
      }
      frameId = requestAnimationFrame(animateArt);
    }
    function syncArt() {
      cancelAnimationFrame(frameId);
      frameId = 0;
      if (!artSurface || document.hidden || !visibleArt) return;
      if (reducedMotion.matches) drawArt(0);
      else frameId = requestAnimationFrame(animateArt);
    }
    const ro = new ResizeObserver(() => {
      artSurface = surface(artCanvas);
      drawArt(0);
      syncArt();
    });
    ro.observe(artCanvas);
    const io = new IntersectionObserver(([entry]) => {
      visibleArt = entry.isIntersecting;
      syncArt();
    });
    io.observe(artCanvas);
    document.addEventListener("visibilitychange", syncArt);
    reducedMotion.addEventListener("change", syncArt);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frameId);
      document.removeEventListener("visibilitychange", syncArt);
      reducedMotion.removeEventListener("change", syncArt);
    };
  }, []);
  return <canvas id="art" ref={ref} aria-hidden="true" />;
}
