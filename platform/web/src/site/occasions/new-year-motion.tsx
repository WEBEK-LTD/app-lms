"use client";

import { useEffect, useRef } from "react";

/**
 * 253 New Year's page in motion: snow falling over the opening, the
 * website and the closing, every section rising into view as the visitor
 * scrolls with its lines and icons following one after another, the prices
 * and the savings counting up to their amount, and the opening's year and
 * baubles drifting with the scroll. Everything is in the server's HTML in its final state; this only
 * sets `data-motion="on"` on the page (new-year.css hides what rises until
 * it is shown) and runs the snow. With "reduce motion" nothing is hidden or
 * moves: `data-motion="reduced"`.
 */

const REDUCE = "(prefers-reduced-motion: reduce)";

/** The page's motion: reveals and counting numbers. */
export function NewYearMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-ny]");
    if (!root) return;
    if (window.matchMedia(REDUCE).matches || !("IntersectionObserver" in window)) {
      root.dataset.motion = "reduced";
      return;
    }
    root.dataset.motion = "on";
    const shown = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.dataset.shown = "";
          shown.unobserve(el);
          for (const n of el.querySelectorAll<HTMLElement>("[data-count]")) countUp(n);
          if (el.matches("[data-count]")) countUp(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    for (const el of root.querySelectorAll<HTMLElement>("[data-reveal]")) shown.observe(el);
    // The opening's year and baubles drift with the scroll (new-year.css `--ny-scroll`), written once a frame.
    let queued = false;
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        root.style.setProperty("--ny-scroll", String(Math.min(window.scrollY, 1200)));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      shown.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return null;
}

/** Counts a shown amount ("EGP 31,234", "$2,208") up from zero to itself, keeping its words and symbols. */
function countUp(el: HTMLElement) {
  const final = el.textContent ?? "";
  const match = /[\d][\d,.]*/.exec(final);
  if (!match || el.dataset.counted !== undefined) return;
  el.dataset.counted = "";
  const digits = match[0];
  const target = Number(digits.replace(/,/g, ""));
  if (!Number.isFinite(target) || target <= 0) return;
  const decimals = digits.includes(".") ? digits.split(".")[1]!.length : 0;
  const before = final.slice(0, match.index);
  const after = final.slice(match.index + digits.length);
  const start = performance.now();
  const span = 1400;
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / span);
    const eased = 1 - Math.pow(1 - t, 3);
    const value = (target * eased).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    el.textContent = `${before}${value}${after}`;
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = final;
  };
  requestAnimationFrame(step);
}

/** Snow over the opening: soft flakes drifting down, paused off screen and with "reduce motion". */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia(REDUCE).matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const flakes: { x: number; y: number; r: number; vy: number; vx: number; phase: number; alpha: number }[] = [];
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(140, (w * h) / 9000));
      while (flakes.length < count) flakes.push(newFlake(true));
      flakes.length = count;
    };
    const newFlake = (anywhere: boolean) => {
      const r = 0.8 + Math.random() * 2.4;
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -8, r, vy: 0.25 + r * 0.22, vx: (Math.random() - 0.5) * 0.3, phase: Math.random() * Math.PI * 2, alpha: 0.35 + Math.random() * 0.55 };
    };
    let visible = true;
    let frame = 0;
    // The flakes' colour follows the page's theme (new-year.css `--ny-frost`), read again every second so the site's switch changes it live.
    let color = "#f4efe6";
    let ticks = 0;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!visible) return;
      if (ticks++ % 60 === 0) color = getComputedStyle(canvas).getPropertyValue("--ny-frost").trim() || color;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.phase += 0.012;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.35;
        if (f.y > h + 8 || f.x < -8 || f.x > w + 8) Object.assign(f, newFlake(false));
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    resize();
    const observer = new IntersectionObserver(([entry]) => (visible = Boolean(entry?.isIntersecting)));
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="ny-snow" data-bleed="" />;
}
