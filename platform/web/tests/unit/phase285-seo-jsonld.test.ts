import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { pageFacts } from "@/lib/seo-bot/pages";
import { runAudit } from "@/lib/seo-bot/audit";
import { NOW } from "./helpers";

const BASE = "https://yallapp.com.tr";
// 285 These pages render a breadcrumb (JSON-LD) on the live site, yet the audit called it missing on all 21 of them.
const PATHS = ["/solutions", "/docs", "/developers", "/terms", "/privacy", "/refund", "/delete-account"];

describe("285 Structured data in the SEO audit", () => {
  it("counts the breadcrumb these pages carry, in every language", async () => {
    const store = new MemoryStore();
    for (const lang of ["en", "ar", "tr"] as const) {
      for (const path of PATHS) {
        const url = `${BASE}${lang === "en" ? "" : `/${lang}`}${path}`;
        const facts = await pageFacts(store, { lang, path, url, priority: 0.5 }, NOW);
        expect(facts, `${lang}${path}`).toMatchObject({ path, lang, jsonLd: true });
        const audit = runAudit([facts!], NOW);
        expect(audit.issues.filter((i) => i.type === "jsonld_missing"), `${lang}${path}`).toEqual([]);
      }
    }
  });
});
