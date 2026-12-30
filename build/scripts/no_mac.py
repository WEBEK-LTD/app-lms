#!/usr/bin/env python3
"""314 The iPhone apps of this run GitHub had no Mac for, and the Mac to ask for next.

Usage: no_mac.py >> "$GITHUB_OUTPUT"   (BUILDS, TRY and GITHUB_TOKEN with `actions: read` in the environment)

GitHub cancels a job no Mac took within 15 minutes. build-apps.yml asks again
in the same run, TRIES times in all, and between two tries this says for which
builds: only those whose every try ended without a runner, never one that ran
(its result, or its failure, stands) nor one somebody cancelled by hand.

It writes `ios` (the builds left, as the queue wrote them) and `mac` (the
runner's label). The two kinds of Mac are asked for in turn: GitHub runs out
of them apart. macos-26 has Xcode 26, which Apple takes until the end of March
2027 (ITMS-90725); from April only xcode-27 is asked for.
"""
import json
import os
import subprocess
import sys
from datetime import date, datetime, timezone
from pathlib import Path

import report

TRIES = 8
NEWEST, OTHER = "xcode-27", "macos-26"
XCODE_27_ONLY_FROM = date(2027, 4, 1)
# GitHub gives up after 15 minutes; a job cancelled sooner was cancelled by someone.
GAVE_UP_MINUTES = 13


def mac_for(attempt, today):
    """The runner's label for a try (1 is the first)."""
    return OTHER if attempt % 2 == 0 and today < XCODE_27_ONLY_FROM else NEWEST


def left(builds, jobs):
    """The builds that still wait for a Mac."""
    out = []
    for build in builds:
        tries = report.no_mac(build["id"], jobs)
        if tries and (report.waited_minutes(tries[-1]) or 0) >= GAVE_UP_MINUTES:
            out.append(build)
    return out


def main():
    builds, attempt = json.loads(os.environ["BUILDS"]), int(os.environ["TRY"])
    waiting = left(builds, report.run_jobs()) if attempt < TRIES else []
    script = Path(__file__).with_name("platform.py")
    for build in waiting:
        # The platform closes a build it hasn't heard of for three hours: this one still waits.
        subprocess.run([sys.executable, str(script), "status", build["id"], json.dumps({"status": "building"})], check=False, stdout=subprocess.DEVNULL)
    mac = mac_for(attempt + 1, datetime.now(timezone.utc).date())
    print(f"Try {attempt}: {len(waiting)} of {len(builds)} without a Mac{f', asking for {mac}' if waiting else ''}.", file=sys.stderr)
    print(f"ios={json.dumps(waiting)}")
    print(f"mac={mac}")


if __name__ == "__main__":
    main()
