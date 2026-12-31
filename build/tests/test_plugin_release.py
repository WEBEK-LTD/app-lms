"""Tests for build/scripts/plugin_release.py. Run: python3 -m unittest discover build/tests"""
import base64
import hashlib
import io
import json
import re
import sys
import tempfile
import unittest
import urllib.error
import zipfile
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "build" / "scripts"))

import plugin_release as release  # noqa: E402


def token(**said):
    part = base64.urlsafe_b64encode(json.dumps(said).encode()).decode().rstrip("=")
    return f"head.{part}.sign"


class FilesTest(unittest.TestCase):
    def test_every_product_can_be_released_as_its_files_stand(self):
        for product in release.PRODUCTS:
            fields = release.describe(product)
            with self.subTest(product):
                self.assertRegex(fields["version"], r"^\d+\.\d+\.\d+$")
                for name in ("requires_wp", "requires_php", "tested_wp"):
                    self.assertRegex(fields[name], r"^\d+\.\d+(\.\d+)?$")
                self.assertTrue(fields["changelog"].startswith("- "), fields["changelog"][:80])
                self.assertLess(len(fields["changelog"]), release.MAX_NOTES)

    def test_notes_of_one_version_only(self):
        readme = "== Changelog ==\n\n= 1.1.0 =\n* **Bold** and `code`,\n  over two lines.\n* Second.\n\n= 1.0.0 =\n* Old.\n"
        self.assertEqual(release.change_notes(readme, "1.1.0"), "- Bold and code, over two lines.\n- Second.")
        self.assertEqual(release.change_notes(readme, "1.0.0"), "- Old.")
        self.assertEqual(release.change_notes(readme, "2.0.0"), "")
        log = "# Changelog\n\n## 1.4.19\n\n- One:\n  - inside it\n\n## 1.4.18\n\n- Before.\n"
        self.assertEqual(release.change_notes(log, "1.4.19"), "- One:\n- inside it")

    def test_a_version_without_notes_stops(self):
        with tempfile.TemporaryDirectory() as folder:
            theme = Path(folder) / "lms-theme"
            theme.mkdir()
            (theme / "style.css").write_text("/*\nTheme Name: Yalla\nVersion: 9.9.9\nRequires at least: 6.0\nTested up to: 6.8\nRequires PHP: 7.4\n*/\n")
            (theme / "readme.txt").write_text("== Changelog ==\n\n= 9.9.8 =\n* Before.\n")
            with self.assertRaisesRegex(release.ReleaseError, "changelog not found"):
                release.describe("yalla_theme", Path(folder))

    def test_the_theme_zip_is_the_version_it_says(self):
        with tempfile.TemporaryDirectory() as out:
            path = release.build("yalla_exams", out)
            with zipfile.ZipFile(path) as made:
                names = made.namelist()
                self.assertTrue(all(name.startswith("yalla-exams/") for name in names))
                main = made.read("yalla-exams/yalla-exams.php").decode()
        self.assertEqual(release.header(main, "Version"), release.describe("yalla_exams")["version"])


class SendTest(unittest.TestCase):
    def setUp(self):
        self.data = b"0123456789"
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.zip = Path(folder.name) / "x.zip"
        self.zip.write_bytes(self.data)
        patcher = mock.patch.object(release, "build", return_value=self.zip)
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_sends_the_parts_in_order_then_finishes(self):
        calls = []

        def ask(site, method, path, body=None, data=None):
            calls.append((method, path, data))
            if method == "POST" and path == "":
                self.assertEqual(body["size"], 10)
                self.assertEqual(body["sha256"], hashlib.sha256(self.data).hexdigest())
                self.assertIs(body["publish"], True)
                return {"status": "upload", "id": "u1", "parts": 3, "part_bytes": 4}
            return {"status": "published"}

        fields, status, new = release.send("https://x.test", "yalla_theme", True, ask=ask)
        self.assertEqual((status, new, fields["product"]), ("published", True, "yalla_theme"))
        self.assertEqual(calls, [("POST", "", None), ("PUT", "/u1/0", b"0123"), ("PUT", "/u1/1", b"4567"), ("PUT", "/u1/2", b"89"), ("POST", "/u1", None)])

    def test_a_version_already_there_sends_nothing(self):
        calls = []

        def ask(site, method, path, body=None, data=None):
            calls.append(path)
            return {"status": "published"}

        self.assertEqual(release.send("https://x.test", "yalla_lms", True, ask=ask)[1:], ("published", False))
        self.assertEqual(calls, [""])


class CallTest(unittest.TestCase):
    def refuse(self, code, body):
        return urllib.error.HTTPError("https://x.test", code, "", {}, io.BytesIO(body))

    def test_a_refused_run_says_what_it_is(self):
        said = token(repository="o/r", ref="refs/heads/other", actor="someone")
        with mock.patch("urllib.request.urlopen", side_effect=self.refuse(401, b'{"message": "Only main."}')):
            with self.assertRaises(release.ReleaseError) as stopped:
                release.call("https://x.test", "POST", "", body={}, token=lambda: said)
        self.assertIn("HTTP 401: Only main.", str(stopped.exception))
        self.assertIn("refs/heads/other", str(stopped.exception))
        self.assertNotIn(said, str(stopped.exception))

    def test_a_busy_platform_is_asked_again_with_a_fresh_token(self):
        answer = mock.MagicMock()
        answer.__enter__.return_value = io.BytesIO(b'{"status": "stored"}')
        made = []
        with mock.patch("urllib.request.urlopen", side_effect=[self.refuse(503, b""), answer]):
            got = release.call("https://x.test", "PUT", "/u/0", data=b"x", token=lambda: made.append(1) or token(), sleep=lambda s: None)
        self.assertEqual(got, {"status": "stored"})
        self.assertEqual(len(made), 2)


class ChoiceTest(unittest.TestCase):
    def test_products(self):
        self.assertEqual(release.chosen("yalla_lms, yalla_theme,yalla_lms"), ["yalla_lms", "yalla_theme"])
        for text in ("", " , ", "yalla_lms,woo"):
            with self.assertRaises(release.ReleaseError):
                release.chosen(text)

    def test_send_needs_the_products_named(self):
        with mock.patch.object(release, "send") as sent, mock.patch("sys.stdout", io.StringIO()):
            self.assertEqual(release.main(["send"]), 1)
        sent.assert_not_called()

    def test_the_platform_knows_this_workflow(self):
        """The address and the file GitHub signs for are the ones the platform checks."""
        code = (ROOT / "platform/web/src/lib/releases/workflow.ts").read_text(encoding="utf-8")
        self.assertIn(f'RELEASE_AUDIENCE = "{release.AUDIENCE}"', code)
        named = re.search(r"/\.github/workflows/([\w-]+\.yml)@", code).group(1)
        flow = (ROOT / ".github/workflows" / named).read_text(encoding="utf-8")
        self.assertIn("build/scripts/plugin_release.py send", flow)
        self.assertIn("runs-on: ubuntu-24.04\n", flow)
        self.assertIn("id-token: write", flow)
        self.assertNotIn("pull_request", flow)


if __name__ == "__main__":
    unittest.main()
