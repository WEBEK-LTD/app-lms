"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const EVERY_MS = 20_000;
/** A page forgotten open stops asking by itself. */
const MAX_TIMES = 45;

/** 300 Asks for the live page again every 20 seconds while it is in front of someone, for a quarter of an hour. */
export function LiveRefresh() {
  const router = useRouter();
  const [stopped, setStopped] = useState(false);
  useEffect(() => {
    if (stopped) return;
    let times = 0;
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      times += 1;
      if (times > MAX_TIMES) setStopped(true);
      else router.refresh();
    }, EVERY_MS);
    return () => clearInterval(timer);
  }, [router, stopped]);
  return stopped ? (
    <button type="button" onClick={() => setStopped(false)} className="h-9 cursor-pointer rounded-xl border border-line bg-white px-3 text-[13px] font-semibold text-midnight hover:border-midnight">
      Follow live again
    </button>
  ) : (
    <span className="text-[13px] text-muted">Updates every 20 seconds</span>
  );
}
