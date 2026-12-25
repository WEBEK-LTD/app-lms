"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * 124.6 A text cut to its lines, the rest as "…", as the app cuts it. 295.10
 * One that fits in them is drawn whole, as in the app too: where the lines
 * sit tight (a large title), the box also cut the feet of the last line's
 * letters, "ي" and "ج" losing theirs in nearly every Arabic title. Only the
 * browser knows whether a text fits, so it is cut until it has looked.
 */
export function Lines({ lines, as = "span", heading, style, children }: { lines: number; as?: "span" | "b" | "div"; /** The heading's level, for a page's title. */ heading?: number; style?: CSSProperties; children: ReactNode }) {
  const Tag = as as "span";
  const text = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = text.current;
    if (!el) return;
    if (!shown.size) document.fonts?.addEventListener("loadingdone", lookAgain);
    shown.add(el);
    return () => {
      shown.delete(el);
      due.delete(el);
      if (!shown.size) document.fonts?.removeEventListener("loadingdone", lookAgain);
    };
  }, []);
  // After every drawing: other words, another width.
  useEffect(() => {
    if (text.current) look(text.current);
  });
  return (
    <Tag ref={text} role={heading ? "heading" : undefined} aria-level={heading} style={{ ...style, display: "-webkit-box", WebkitBoxOrient: "vertical", whiteSpace: "pre-wrap", WebkitLineClamp: lines, overflow: "hidden" }}>
      {children}
    </Tag>
  );
}

/** The texts drawn now, and those to be looked at before the next frame. */
const shown = new Set<HTMLElement>();
const due = new Set<HTMLElement>();

function look(text: HTMLElement) {
  due.add(text);
  if (due.size === 1) requestAnimationFrame(measure);
}

/** Letters of a font that came in take another width: a text can now need a line more, or less. */
const lookAgain = () => shown.forEach(look);

/** All read and then all written, so a page's texts cost one layout. */
function measure() {
  const texts = [...due];
  due.clear();
  // Past its box by most of a line: it has more lines than it may show (a letter's foot is far less).
  const more = texts.map((t) => {
    const { lineHeight, fontSize } = getComputedStyle(t);
    return t.scrollHeight - t.clientHeight > 0.6 * (parseFloat(lineHeight) || 1.2 * parseFloat(fontSize));
  });
  texts.forEach((t, i) => {
    t.style.overflow = more[i] ? "hidden" : "visible";
  });
}
