"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * 277 While a run of the SEO bot is going on, the Overview reads it again
 * every few seconds (its pages checked, x of y), for a quarter of an hour at
 * most; not while the tab is hidden.
 */
export function RefreshWhileRunning({ running, everyMs = 8000 }: { running: boolean; everyMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    if (!running) return;
    const until = Date.now() + 15 * 60_000;
    const timer = setInterval(() => {
      if (Date.now() > until) clearInterval(timer);
      else if (document.visibilityState === "visible") router.refresh();
    }, everyMs);
    return () => clearInterval(timer);
  }, [running, everyMs, router]);
  return null;
}
