"""283.11 The upload with Yallapp's own Google Play account, against a platform that acts as Google Play.

Run: python3 -m unittest discover build/tests
"""
import hashlib
import io
import json
import os
import re
import sys
import tempfile
import threading
import unittest
from contextlib import redirect_stdout
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "build" / "scripts"))
import google_play  # noqa: E402

BUILD = "0f8e5a52-6c1b-4c39-9d7e-000000000001"
PART = 10


class Platform:
    """The platform's /google-play/ steps, keeping what a real edit would."""

    def __init__(self):
        self.calls, self.files, self.uploads, self.tracks, self.listings = [], [], {}, {}, {}
        self.live, self.dropped, self.edits = {}, [], 0
        self.images = {}
        # Hooks: answer(method, step) -> (status, payload) or "lose" (done, but the answer is lost) or None.
        self.trouble = lambda method, step: None
        platform = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def handle_any(self):
                body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
                step = self.path.split("/google-play/")[1]
                platform.calls.append((self.command, step))
                assert self.headers["Authorization"] == "Bearer pipeline-token"
                trouble = platform.trouble(self.command, step)
                if isinstance(trouble, tuple):
                    status, payload = trouble
                else:
                    status, payload = platform.answer(self.command, step, body, self.headers)
                    if trouble == "lose":
                        status, payload = 502, {"message": "lost"}
                raw = json.dumps(payload).encode()
                self.send_response(status)
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)

            do_GET = do_POST = do_PUT = do_DELETE = handle_any

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.url = f"http://127.0.0.1:{self.server.server_address[1]}"
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def answer(self, method, step, body, headers):
        if (method, step) == ("POST", "edits"):
            self.edits += 1
            return 200, {"id": f"e{self.edits}"}
        if step == "uploads":
            upload = self.uploads[headers["X-Play-Upload"]]
            whole = upload["about"]["size"]
            found = re.match(r"bytes (\d+)-(\d+)/(\d+)$", headers["Content-Range"])
            if found:
                start = int(found[1])
                assert start == len(upload["data"]), "a part out of place"
                upload["data"] += body
            if len(upload["data"]) == whole:
                if upload not in self.files:
                    self.files.append(upload)
                return 200, {"done": True, "version_code": 7}
            return 200, {"done": False, "received": len(upload["data"])}
        if step.endswith("/uploads"):
            name = f"u{len(self.uploads)}"
            self.uploads[name] = {"about": json.loads(body), "data": b""}
            return 200, {"upload": name, "part_bytes": PART}
        if "/tracks/" in step:
            track = step.rsplit("/", 1)[1]
            if method == "GET":
                return 200, {"has_version": track in self.live}
            self.tracks[track] = json.loads(body)
            return 200, {}
        if step.endswith("/commit"):
            self.live.update(self.tracks)
            return 200, {"sent_for_review": True}
        found = re.match(r"edits/\w+/listings/([\w-]+)(?:/(\w+))?$", step)
        if found and not found[2]:
            self.listings[found[1]] = json.loads(body)
            return 200, {}
        if found:
            return 200, {"sha256": self.images.get((found[1], found[2]), [])} if method == "GET" else {}
        if method == "DELETE":
            self.dropped.append(step)
            return 200, {}
        return 404, {"message": "no such step"}


class GooglePlayTest(unittest.TestCase):
    def setUp(self):
        self.platform = Platform()
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)
        self.bundle = self.dir / "app.aab"
        self.bundle.write_bytes(bytes(range(35)))
        self.report = self.dir / "report.json"
        for patch in (
            mock.patch.dict(os.environ, {"PLATFORM_API_URL": self.platform.url, "BUILD_PIPELINE_TOKEN": "pipeline-token"}),
            mock.patch.object(google_play, "wait", lambda attempt: None),
        ):
            patch.start()
            self.addCleanup(patch.stop)
        self.addCleanup(self.platform.server.server_close)
        self.addCleanup(self.platform.server.shutdown)
        self.addCleanup(self.tmp.cleanup)

    def upload(self, share="1"):
        with redirect_stdout(io.StringIO()) as out:
            google_play.upload(BUILD, str(self.bundle), share, str(self.report))
        return out.getvalue()

    def test_everyone_a_share_and_internal_testing(self):
        for share, track, release in (
            ("1", "production", {"status": "completed", "fraction": None}),
            ("0.1", "production", {"status": "inProgress", "fraction": 0.1}),
            ("", "internal", {"status": "completed", "fraction": None}),
        ):
            self.upload(share)
            self.assertEqual(self.platform.live[track], release)
            self.assertEqual(json.loads(self.report.read_text()), {"track": track, "status": release["status"]})
        self.assertTrue(all(f["data"] == self.bundle.read_bytes() for f in self.platform.files))
        self.assertEqual(self.platform.uploads["u0"]["about"], {"kind": "bundle", "size": 35})

    def test_a_part_whose_answer_was_lost_is_not_sent_twice(self):
        seen = []

        def trouble(method, step):
            if step == "uploads":
                seen.append(step)
                return "lose" if len(seen) in (2, 5) else None
            return None

        self.platform.trouble = trouble
        self.upload()
        self.assertEqual(self.platform.files[0]["data"], self.bundle.read_bytes())

    def test_a_send_whose_answer_was_lost_is_not_sent_twice(self):
        self.platform.trouble = lambda method, step: "lose" if step.endswith("/commit") else None
        self.upload()
        self.assertEqual(sum(1 for _, step in self.platform.calls if step.endswith("/commit")), 1)
        self.assertEqual(json.loads(self.report.read_text())["status"], "completed")

    def test_a_draft_until_the_first_release_is_sent_by_hand(self):
        def trouble(method, step):
            if step.endswith("/commit") and self.platform.tracks["production"]["status"] != "draft":
                return 422, {"message": "Google Play answered 400: Only releases with status draft may be created on draft app."}
            return None

        self.platform.trouble = trouble
        self.assertIn("draft release", self.upload("0.2"))
        self.assertEqual(json.loads(self.report.read_text()), {"track": "production", "status": "draft"})
        self.assertEqual(self.platform.live["production"], {"status": "draft", "fraction": None})

    def test_a_refusal_stops_and_throws_the_edit_away(self):
        self.platform.trouble = lambda method, step: (403, {"message": "Yallapp's Google Play account isn't connected for this app."}) if "/tracks/" in step else None
        with self.assertRaisesRegex(google_play.PlayError, "isn't connected"):
            self.upload()
        self.assertEqual(self.platform.dropped, ["edits/e1"])
        self.assertFalse(self.report.exists())

    def test_gives_up_when_nothing_answers(self):
        self.platform.trouble = lambda method, step: (502, {"message": "Google Play couldn't be reached just now."}) if step == "uploads" else None
        with self.assertRaises(google_play.Busy):
            self.upload()

    def test_the_listing_in_every_language_leaves_the_same_pictures_alone(self):
        for language in ("ar", "en-US"):
            folder = self.dir / "listing" / language
            (folder / "images" / "phoneScreenshots").mkdir(parents=True)
            for name in ("title", "short_description", "full_description"):
                (folder / f"{name}.txt").write_text(f"{name} {language}\n")
            (folder / "images" / "icon.png").write_bytes(b"icon")
            (folder / "images" / "phoneScreenshots" / "1_x.png").write_bytes(b"one" + language.encode())
        self.platform.images[("ar", "icon")] = [hashlib.sha256(b"icon").hexdigest()]
        with redirect_stdout(io.StringIO()):
            google_play.listing(BUILD, str(self.dir / "listing"))
        self.assertEqual(self.platform.listings["ar"], {"title": "title ar", "short_description": "short_description ar", "full_description": "full_description ar"})
        sent = [(f["about"]["language"], f["about"]["type"], f["data"]) for f in self.platform.files]
        self.assertEqual(sent, [("ar", "phoneScreenshots", b"onear"), ("en-US", "icon", b"icon"), ("en-US", "phoneScreenshots", b"oneen-US")])


if __name__ == "__main__":
    unittest.main()
