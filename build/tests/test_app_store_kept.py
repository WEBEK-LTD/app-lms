"""303 The App Store listing of Yallapp's own apps stays as it is while Apple reviews a version, or when only TestFlight was asked for."""

import json
import pathlib
import re
import shutil
import subprocess
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[2]
FASTFILE = (ROOT / "build" / "fastlane" / "Fastfile").read_text()


def kept(states, testflight_only=""):
    part = FASTFILE[FASTFILE.index("# 303 The states of a version App Review has"):FASTFILE.index("# 275 Turns App Groups on for an App ID")]
    code = part + "\nrequire 'json'\nputs JSON.generate([app_store_listing_kept(JSON.parse(ARGV[0]), ARGV[1])])"
    out = subprocess.run(["ruby", "-e", code, json.dumps(states), testflight_only], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)[0]


@unittest.skipUnless(shutil.which("ruby"), "ruby is needed")
class ListingKept(unittest.TestCase):
    def test_a_version_with_app_review_is_left_alone(self):
        for state in ("WAITING_FOR_REVIEW", "IN_REVIEW", "PENDING_DEVELOPER_RELEASE"):
            why = kept([["1.0.1", "PREPARE_FOR_SUBMISSION"], ["1.0.0", state]])
            self.assertIn("1.0.0", why)
            self.assertIn(state, why)

    def test_the_listing_is_sent_when_nothing_is_under_review(self):
        self.assertIsNone(kept([["1.0.8", "PREPARE_FOR_SUBMISSION"], ["1.0.7", "READY_FOR_DISTRIBUTION"]]))
        self.assertIsNone(kept([["1.0.0", "REJECTED"]]))
        self.assertIsNone(kept([]))

    def test_testflight_only_changes_nothing_in_the_store(self):
        self.assertIn("TestFlight only", kept([["1.0.0", "REJECTED"]], "true"))
        self.assertIsNone(kept([["1.0.0", "REJECTED"]], "false"))


class Workflows(unittest.TestCase):
    def test_both_releases_offer_it_off_by_default_and_pass_it_on(self):
        for app in ("business", "courier"):
            text = (ROOT / ".github" / "workflows" / f"{app}-release.yml").read_text()
            self.assertRegex(text, r"\n      testflight_only:\n        description: [^\n]+\n        type: boolean\n        default: false\n")
            self.assertIn("TESTFLIGHT_ONLY: ${{ inputs.testflight_only }}", text)
            self.assertRegex(text, re.compile(r'testflight_only:"\$TESTFLIGHT_ONLY" kept:"\$RUNNER_TEMP/y[bc]-listing-kept\.txt"'))

    def test_the_courier_can_keep_what_app_review_was_told(self):
        text = (ROOT / ".github" / "workflows" / "courier-release.yml").read_text()
        self.assertRegex(text, r"\n      keep_review_details:\n        description: [^\n]+\n        type: boolean\n        default: false\n")
        self.assertIn("KEEP_REVIEW_DETAILS: ${{ inputs.keep_review_details }}", text)
        self.assertIn('keep_review:"$KEEP_REVIEW_DETAILS"', text)
        lane = FASTFILE[FASTFILE.index("lane :business_appstore"):]
        self.assertLess(lane.index("review = nil if asked_to_keep"), lane.index("app_review_information: review"))

    def test_the_courier_page_alone_builds_nothing(self):
        text = (ROOT / ".github" / "workflows" / "courier-release.yml").read_text()
        page = text[text.index("\n  app-store-page:\n"):]
        self.assertIn("if: ${{ inputs.listing_build != '' &&", page)
        self.assertNotIn("xcode", page)
        self.assertNotIn("business_testflight", page)
        self.assertNotIn("submit:", page)
        # The lane is called with the same words in both jobs.
        call = re.compile(r"bundle exec fastlane ios business_appstore app:courier .*?\n\n", re.S)
        self.assertEqual(len(set(call.findall(text))), 1)
        self.assertEqual(len(call.findall(text)), 2)
        mac = text[text.index("\n  ios:\n"):text.index("\n  app-store-page:\n")]
        self.assertIn("inputs.listing_build == ''", mac)

    def test_the_lane_looks_before_it_changes_anything(self):
        lane = FASTFILE[FASTFILE.index("lane :business_appstore"):]
        self.assertLess(lane.index("app_store_listing_kept(states"), lane.index("create_app_store_review_detail"))
        self.assertLess(lane.index("app_store_listing_kept(states"), lane.index("deliver("))


if __name__ == "__main__":
    unittest.main()
