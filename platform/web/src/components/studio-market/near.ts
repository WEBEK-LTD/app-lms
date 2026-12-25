import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * 295.11 The market's phones are drawn as they come near the screen: a
 * screen's height away, above or below, or a row's width in a row that is
 * swiped. One after another, the nearest first; one that a quick scroll has
 * left behind waits until the visitor comes back to it, so it never holds up
 * the ones on the screen.
 */
const NEAR = { rootMargin: "100% 0%", scrollMargin: "0% 100%" };

const draws = new WeakMap<Element, () => void>();
const waiting = new Set<Element>();
let drawing: Element | null = null;
let observer: IntersectionObserver | null = null;

function fromMiddle(el: Element): number {
  const { left, top, width, height } = el.getBoundingClientRect();
  return Math.hypot(left + (width - innerWidth) / 2, top + (height - innerHeight) / 2);
}

function drawNext() {
  if (drawing) return;
  const next = [...waiting].map((el) => ({ el, far: fromMiddle(el) })).sort((a, b) => a.far - b.far)[0];
  if (!next) return;
  drawing = next.el;
  waiting.delete(next.el);
  draws.get(next.el)?.();
}

/** Calls `draw` once `el` is near the screen and its turn has come. The next one's turn comes when this one has been drawn or taken away: with the returned function. */
export function whenNear(el: Element, draw: () => void): () => void {
  observer ??= new IntersectionObserver((seen) => {
    for (const { target, isIntersecting } of seen) waiting[isIntersecting ? "add" : "delete"](target);
    drawNext();
  }, NEAR);
  draws.set(el, draw);
  observer.observe(el);
  return () => {
    observer?.unobserve(el);
    waiting.delete(el);
    if (drawing !== el) return;
    drawing = null;
    drawNext();
  };
}

/**
 * Whether an element has come near the screen; true from then on, so a phone
 * is drawn once, with its pictures and fonts, and one the page hides for the
 * other theme never. False on the server: a page's countdowns and greetings
 * follow the clock, which its drawing wouldn't match.
 */
export function useNear<T extends Element>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => (near || !ref.current ? undefined : whenNear(ref.current, () => setNear(true))), [near]);
  return [ref, near];
}
