"""Custom apps (custom-apps/<slug>/, Admin › Custom apps): the queue names one, the
build makes that project; without one, mobile/ exactly as before.
Run: python3 -m unittest discover build/tests"""
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "build" / "scripts"))

import app_code  # noqa: E402

SCRIPTS = ROOT / "build" / "scripts"


def load_platform():
    import importlib.util

    spec = importlib.util.spec_from_file_location("yallapp_platform", SCRIPTS / "platform.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def make_app(root, folder_name, **manifest):
    slug = folder_name
    folder = Path(root) / "custom-apps" / folder_name
    (folder / "tool").mkdir(parents=True)
    (folder / "tool" / "apply_config.dart").write_text("void main() {}\n")
    data = {"slug": slug, "name": "X", "site_name": "X", "site_url": "https://x.example",
            "flutter_version": "3.50.1", "platforms": ["android", "ios"]}
    data.update(manifest)
    (folder / "custom-app.json").write_text(json.dumps(data))
    return folder


class YallappAppTest(unittest.TestCase):
    """No custom app: everything the build did before custom apps."""

    def test_no_slug_is_mobile_with_its_flutter(self):
        self.assertEqual(app_code.resolve(""), ("mobile", "3.47.5", ["android", "ios"]))
        self.assertEqual(app_code.resolve(None), ("mobile", "3.47.5", ["android", "ios"]))
        self.assertEqual(app_code.resolve("  "), ("mobile", "3.47.5", ["android", "ios"]))

    def test_the_cli_prints_mobile(self):
        out = subprocess.run([sys.executable, str(SCRIPTS / "app_code.py"), "dir", ""], capture_output=True, text=True, check=True).stdout
        self.assertEqual(out.strip(), "mobile")
        env = subprocess.run([sys.executable, str(SCRIPTS / "app_code.py"), "env"], capture_output=True, text=True, check=True).stdout
        self.assertEqual(env.splitlines(), ["dir=mobile", "flutter=3.47.5", "platforms=android,ios"])

    def test_queue_entries_without_a_custom_app(self):
        yallapp_platform = load_platform()
        entry = yallapp_platform.queue_entry({"id": "b1", "auto_publish": True})
        self.assertEqual(entry["custom_app"], "")
        entry = yallapp_platform.queue_entry({"id": "b1", "auto_publish": True, "custom_app": None})
        self.assertEqual(entry["custom_app"], "")

    def test_the_scripts_build_mobile_unless_the_queue_names_a_custom_app(self):
        for name in ("android.sh", "ios.sh"):
            script = (SCRIPTS / name).read_text()
            # mobile/ is set first, unconditionally, as before.
            self.assertIn('MOBILE="$ROOT/mobile"\n', script, name)
            # Only a non-empty CUSTOM_APP changes it.
            self.assertIn('if [ -n "${CUSTOM_APP:-}" ]; then\n\tMOBILE="$ROOT/$(python3 "$SCRIPTS/app_code.py" dir "$CUSTOM_APP")"', script, name)
            self.assertEqual(script.count("MOBILE="), 2, name)

    def test_the_workflow_resolves_the_project_in_both_jobs(self):
        workflow = (ROOT / ".github" / "workflows" / "build-apps.yml").read_text()
        self.assertEqual(workflow.count("CUSTOM_APP: ${{ matrix.build.custom_app }}"), 2)
        self.assertEqual(workflow.count('python3 build/scripts/app_code.py env "$CUSTOM_APP" >> "$GITHUB_OUTPUT"'), 2)
        self.assertEqual(workflow.count("flutter-version: ${{ steps.code.outputs.flutter }}"), 2)
        self.assertEqual(workflow.count("working-directory: ${{ steps.code.outputs.dir }}"), 2)
        self.assertNotIn("working-directory: mobile\n        run: flutter pub get", workflow)


class CustomAppTest(unittest.TestCase):
    def test_a_custom_app_resolves_from_its_manifest(self):
        with tempfile.TemporaryDirectory() as root:
            make_app(root, "acme", flutter_version="3.50.1", platforms=["android"])
            self.assertEqual(app_code.resolve("acme", root), ("custom-apps/acme", "3.50.1", ["android"]))

    def test_unknown_or_unsafe_slugs_are_refused(self):
        with tempfile.TemporaryDirectory() as root:
            for slug in ("nope", "../mobile", "Acme", "a/b", "-x", "x-"):
                with self.assertRaises(app_code.AppCodeError, msg=slug):
                    app_code.resolve(slug, root)

    def test_broken_manifests_are_refused(self):
        cases = [
            {"slug": "other"},
            {"flutter_version": "stable"},
            {"platforms": []},
            {"platforms": ["web"]},
        ]
        for case in cases:
            with tempfile.TemporaryDirectory() as root:
                make_app(root, "acme", **case)
                with self.assertRaises(app_code.AppCodeError, msg=str(case)):
                    app_code.resolve("acme", root)
        with tempfile.TemporaryDirectory() as root:
            folder = make_app(root, "acme")
            (folder / "tool" / "apply_config.dart").unlink()
            with self.assertRaises(app_code.AppCodeError):
                app_code.resolve("acme", root)

    def test_the_cli_fails_plainly_for_an_unknown_app(self):
        run = subprocess.run([sys.executable, str(SCRIPTS / "app_code.py"), "dir", "no-such-app"], capture_output=True, text=True)
        self.assertEqual(run.returncode, 1)
        self.assertIn("no custom app 'no-such-app'", run.stderr)

    def test_queue_entries_carry_the_custom_app(self):
        entry = load_platform().queue_entry({"id": "b1", "auto_publish": False, "custom_app": "bedo-pro"})
        self.assertEqual(entry["custom_app"], "bedo-pro")

    def test_every_custom_app_in_the_repository_builds(self):
        """Each folder under custom-apps/ has a valid manifest, the apply_config
        contract, its own lockfile, and the icon folders make_icons.py writes."""
        folders = sorted(p for p in (ROOT / "custom-apps").iterdir() if p.is_dir())
        self.assertIn("bedo-pro", [p.name for p in folders])
        for folder in folders:
            folder_name, flutter, platforms = app_code.resolve(folder.name)
            self.assertEqual(folder_name, f"custom-apps/{folder.name}")
            self.assertTrue((folder / "pubspec.lock").is_file(), folder.name)
            # 257 Every custom app appears in Studio: its fields, and its live preview built into the platform.
            editor = json.loads((folder / "editor.json").read_text())
            self.assertIsInstance(editor.get("groups"), list, folder.name)
            self.assertTrue((ROOT / "platform/web/public/custom-apps" / folder.name / "preview/index.html").is_file(), folder.name)
            if "android" in platforms:
                self.assertTrue((folder / "android/app/src/main/res").is_dir(), folder.name)
                gradle = (folder / "android/app/build.gradle.kts").read_text()
                self.assertIn("key.properties", gradle, folder.name)
            if "ios" in platforms:
                self.assertTrue((folder / "ios/Runner/Assets.xcassets/AppIcon.appiconset/Contents.json").is_file(), folder.name)
                self.assertTrue((folder / "ios/Runner.xcworkspace").is_dir(), folder.name)

    def test_the_icons_script_writes_into_a_custom_app(self):
        """make_icons.py takes the project folder, so a client's icon (if set) lands in the custom app."""
        from PIL import Image

        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp) / "app"
            iconset = project / "ios/Runner/Assets.xcassets/AppIcon.appiconset"
            iconset.mkdir(parents=True)
            source = ROOT / "custom-apps/bedo-pro/ios/Runner/Assets.xcassets/AppIcon.appiconset/Contents.json"
            (iconset / "Contents.json").write_text(source.read_text())
            (project / "android/app/src/main/res").mkdir(parents=True)
            icon = Path(tmp) / "icon.png"
            Image.new("RGB", (1024, 1024), (10, 42, 71)).save(icon)
            subprocess.run([sys.executable, str(SCRIPTS / "make_icons.py"), str(icon), str(project)], check=True, env={**os.environ})
            self.assertTrue((iconset / "Icon-App-1024x1024@1x.png").is_file())
            self.assertTrue((project / "android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png").is_file())


if __name__ == "__main__":
    unittest.main()
