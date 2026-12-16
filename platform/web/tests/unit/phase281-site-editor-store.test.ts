import { describe } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { siteEditorStoreSuite } from "./site-editor-store-suite";

/** 281 The site editor's pages on the memory store. */
describe("281 the site editor's pages in the memory store", () => {
  const store = new MemoryStore();
  siteEditorStoreSuite(() => store);
});
