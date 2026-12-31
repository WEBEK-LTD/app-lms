"""308 Yallapp Business: a build already in testing is sent for review, on Google Play and on the App Store."""

import json
import pathlib
import re
import shutil
import subprocess
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[2]
FASTFILE = (ROOT / "build" / "fastlane" / "Fastfile").read_text()
WORKFLOW = (ROOT / ".github" / "workflows" / "business-release.yml").read_text()


def job(name):
    """One job of the workflow, as text."""
    return re.search(rf"\n  {name}:\n.*?(?=\n  [a-z-]+:\n|\Z)", WORKFLOW, re.S).group(0)


def ruby(code, *args):
    out = subprocess.run(["ruby", "-e", "require 'json'\n" + code, *args], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


@unittest.skipUnless(shutil.which("ruby"), "ruby is needed")
class Fastlane(unittest.TestCase):
    def refused(self, message):
        part = FASTFILE[FASTFILE.index("def play_send_refused"):FASTFILE.index("# 65 Yallapp Business's package name")]
        return ruby(part + "\nputs JSON.generate([play_send_refused(ARGV[0])])", message)[0]

    def test_google_play_says_what_to_do(self):
        self.assertIn("Release to production", self.refused("Google Api Error: Forbidden: The caller does not have permission\nmore"))
        self.assertIn("internal testing", self.refused("Track 'internal' doesn't have any releases"))
        self.assertEqual(self.refused("Something else\nsecond line"), "Something else")

    def taken_back(self, states):
        """The states after the call, and what was done to the open submission."""
        part = FASTFILE[FASTFILE.index("# 308 The version to take back from App Review's queue"):FASTFILE.index("# 275 Turns App Groups on for an App ID")]
        fakes = """
        module Spaceship; module ConnectAPI; module Platform; IOS = 'IOS'; end; end; end
        module UI; def self.important(_); end; def self.user_error!(m); raise m; end; end
        class Submission; def initialize(app) = @app = app
          def cancel_submission; $done << 'cancel'; @app.states = @app.states.map { |v, s| [v, s == 'WAITING_FOR_REVIEW' ? 'DEVELOPER_REJECTED' : s] }; @app.open = false; end
        end
        class App; attr_accessor :states, :open
          def initialize(states) = (@states = states; @open = states.any? { |_, s| s == 'WAITING_FOR_REVIEW' })
          def get_in_progress_review_submission(platform:) = @open ? Submission.new(self) : nil
        end
        def app_store_states(app) = app.states
        $done = []
        """
        return ruby(fakes + part + "\nstates = JSON.parse(ARGV[0]); app = App.new(states)\nafter = take_back_from_review(app, states)\nputs JSON.generate([after, $done])", json.dumps(states))

    def helpers(self, code, *args):
        part = FASTFILE[FASTFILE.index("# 308 Whether the version's page was filled"):FASTFILE.index("# 308 The version to take back")]
        return ruby("require 'ostruct'\n" + part + "\n" + code, *args)

    def test_the_page_is_ready_only_with_this_build(self):
        code = """
        edit = ->(v, b) { OpenStruct.new(version_string: v, build: b && OpenStruct.new(version: b)) }
        puts JSON.generate([edit.('1.0.9', '231'), edit.('1.0.9', '221'), edit.('1.0.8', '231'), edit.('1.0.9', nil), nil].map { |e| app_store_page_ready?(e, '1.0.9', '231') })
        """
        self.assertEqual(self.helpers(code), [True, False, False, False, False])

    def test_the_watch_goes_on_its_own_tracks_with_its_own_number(self):
        lane = FASTFILE[FASTFILE.index("  lane :business_play_send do |options|"):FASTFILE.index("  # 65 Checks the Google Play sign-in")]
        code = "def lane(name); $lane = ->(o) { yield o }; end\ndef release_app(_) = { id: 'app' }\ndef upload_to_play_store(**o) = $sent = o\n" + lane
        sent = lambda **o: ruby(code + "\n$lane.(JSON.parse(ARGV[0], symbolize_names: true))\nputs JSON.generate($sent)", json.dumps(o))
        phone, watch = sent(build="311"), sent(build="311", wear="true")
        self.assertEqual((phone["track"], phone["version_code"], phone["track_promote_to"]), ("internal", 311, "production"))
        self.assertEqual((watch["track"], watch["version_code"], watch["track_promote_to"]), ("wear:internal", 500000311, "wear:production"))
        self.assertIn("versionCode = 500_000_000 + appBuild", (ROOT / "business" / "wear" / "app" / "build.gradle.kts").read_text())

    def test_the_watch_alone_builds_nothing_and_signs_in_from_the_trusted_file(self):
        watch = job("wear-only")
        self.assertIn("inputs.wear_run != ''", watch)
        self.assertNotIn("flutter build", watch)
        self.assertNotIn("bundleRelease", watch)
        # Google's provider takes this workflow only: no other file may ask it for a token of this app.
        others = [f.name for f in (ROOT / ".github" / "workflows").glob("*.yml") if "YB_PLAY_SERVICE_ACCOUNT" in f.read_text()]
        self.assertEqual([n for n in others if n not in ("business-release.yml", "courier-release.yml", "community-release.yml")], [])

    def test_a_version_without_a_demo_account_is_not_sent(self):
        code = """
        full = { contact_first_name: 'A', contact_last_name: 'B', contact_phone: '1', contact_email: 'a@b.c', demo_account_name: 'secret-name', demo_account_required: true }
        puts JSON.generate([full, full.merge(demo_account_name: ''), full.merge(demo_account_required: false), full.merge(contact_phone: nil)].map { |d| app_review_missing(OpenStruct.new(d)) } + [app_review_missing(nil)])
        """
        self.assertEqual(self.helpers(code), [[], ["demo account"], ["demo account"], ["contact phone"], ["contact and demo account"]])

    def test_only_a_version_still_waiting_is_taken_back(self):
        after, done = self.taken_back([["1.0.8", "WAITING_FOR_REVIEW"], ["1.0.7", "READY_FOR_DISTRIBUTION"]])
        self.assertEqual(done, ["cancel"])
        self.assertEqual(after[0], ["1.0.8", "DEVELOPER_REJECTED"])
        for state in ("IN_REVIEW", "PENDING_DEVELOPER_RELEASE", "READY_FOR_DISTRIBUTION", "REJECTED"):
            states = [["1.0.8", state]]
            self.assertEqual(self.taken_back(states), [states, []])

    def test_a_version_is_taken_back_only_when_asked(self):
        lane = FASTFILE[FASTFILE.index("lane :business_appstore"):]
        self.assertIn('take_back_from_review(app, states) if options[:replace_review].to_s == "true" && options[:testflight_only].to_s != "true"', lane)
        self.assertLess(lane.index("take_back_from_review(app, states)"), lane.index("app_store_listing_kept(states"))
        self.assertIn("automatic_release: false", lane)


class Workflow(unittest.TestCase):
    def test_both_choices_are_off_by_default(self):
        self.assertRegex(WORKFLOW, r"\n      send_build:\n        description: [^\n]+\n        type: string\n        required: false\n        default: ''\n")
        self.assertRegex(WORKFLOW, r"\n      replace_review:\n        description: [^\n]+\n        type: boolean\n        default: false\n")

    def test_sending_builds_nothing(self):
        plan = job("prepare")
        self.assertIn('if [ "$PLAY_CHECK" = true ] || [ -n "$SEND_BUILD" ] || [ -n "$WEAR_RUN" ]; then STORES=none; fi', plan)
        for name in ("send-android", "send-ios"):
            self.assertNotRegex(job(name), "xcode|flutter|testflight:|aab:")

    def test_a_release_never_sends_for_review(self):
        for name in ("android", "ios"):
            self.assertNotRegex(job(name), "submit:|business_play_send|replace_review|track_promote")
        self.assertIn("submit:true", job("send-ios"))
        self.assertIn("business_play_send", job("send-android"))

    def test_the_plan_sends_to_the_chosen_stores(self):
        script = re.search(r"          # 308 Only sending.*?\n(          send_android=no.*?)\n          android=no; ios=no\n", WORKFLOW, re.S).group(1)
        for stores, wanted in (("both", "yes yes"), ("android", "yes no"), ("ios", "no yes")):
            code = f'STORES={stores}; SEND_BUILD=231; WEAR_RUN=; PLAY_CHECK=false; build=9\n{script}\necho "$send_android $send_ios $build"'
            out = subprocess.run(["bash", "-euc", code], capture_output=True, text=True, check=True).stdout.strip()
            self.assertEqual(out, f"{wanted} 231")
            # 319 The watch alone: the phone app isn't sent with it.
            watch = subprocess.run(["bash", "-euc", code.replace("WEAR_RUN=;", "WEAR_RUN=52;")], capture_output=True, text=True, check=True).stdout.strip()
            self.assertEqual(watch, "no no 9")
        bad = subprocess.run(["bash", "-euc", f"STORES=both; SEND_BUILD='231;x'; WEAR_RUN=; PLAY_CHECK=false\n{script}"], capture_output=True, text=True)
        self.assertEqual(bad.returncode, 1)


if __name__ == "__main__":
    unittest.main()
