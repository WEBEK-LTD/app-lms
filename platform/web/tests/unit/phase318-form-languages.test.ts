import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { CROCHET_DEMO } from "@/lib/demo/constants";
import { setupDemoApps } from "@/lib/demo/setup";
import { CatalogConnector } from "@/lib/hosted/connectors/catalog";
import { LogSender } from "@/lib/hosted/otp-sender";
import { handleHosted, type HostedContext, type HostedResult } from "@/lib/hosted/service";
import { applyTranslations, contentRows } from "@/lib/i18n/translations";
import { switchDefaultLanguage } from "@/lib/pages/model";
import { withServedPages } from "@/lib/pages/served-words";
import { editedTranslations } from "@/lib/pages/template-translations";
import { translatedBlock, translatedForm, withMainOptions } from "@/lib/pages/translate";
import type { FormField, LayoutBlock, LayoutContent, StudioForm, StudioNode, StudioPage } from "@/lib/pages/types";
import { parseLayoutContent, parseStudioPage } from "@/lib/pages/validate";
import { appWords } from "@/lib/studio/app-words";
import { KIT_CUSTOM_PAGE } from "@/lib/studio/demo-designs/shop-kit-parts";
import { inLanguages } from "@/lib/studio/design-file";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { newApp } from "@/lib/app/setup";
import { startLayout } from "@/lib/studio/start";
import { TEMPLATES } from "@/lib/studio/sections";
import { allNodes } from "@/lib/studio/tree";
import { expectContract } from "./contract";
import { KEY, NOW } from "./helpers";

/**
 * 318.5 A Studio form in the app's languages: its questions, choices, button
 * and text after sending. A choice shows in the person's language and still
 * reaches the shop in its own.
 */

const store = { appType: "store" as const, backend: "hosted" as const, vertical: null };
const languages = { default: "en", available: ["en", "ar", "tr"] };
const LANGS = ["en", "ar", "tr"] as const;

const saved = (form: Record<string, unknown>, langs = languages) => {
  const page = parseStudioPage({ body: { id: "root", type: "column", children: [{ id: "ask", type: "form", form }] } }, store, langs);
  return page.ok ? page.value.body.children![0]!.form! : page.errors;
};

const PIECE = {
  id: "piece",
  kind: "choice",
  label: "Which piece?",
  required: true,
  options: ["Blanket", "Bag"],
  translations: { ar: { label: "أي قطعة؟" } },
  option_translations: { ar: { Blanket: "بطانية", Bag: "شنطة" } },
};
const FORM = { send_to: "email", submit_label: "Send", success_text: "We have it.", translations: { ar: { submit_label: "إرسال", success_text: "وصلنا طلبك." } }, fields: [PIECE] };

/** The forms of a layout's Studio pages. */
const formsOf = (layout: Pick<LayoutContent, "pages">) => layout.pages.flatMap((p) => (p.studio ? allNodes(p.studio).filter((n) => n.form) : []));

describe("318.5 the templates' forms", () => {
  const withForms = TEMPLATES.filter((t) => /^(crochet|furniture|computers)_signature_/.test(t.id));

  it.each(LANGS)("made in %s, every question, choice, button and text after sending has Studio's other languages", (lang) => {
    const looks: string[] = [];
    for (const template of withForms) {
      const app: App = { ...newApp("client", null, NOW, "store", null), section: "studio", backend: "hosted", appName: "Ghurza" };
      let n = 0;
      const base = { ...defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), languages: { default: lang, available: [...LANGS] } };
      const layout = startLayout(app, template, base, NOW, { brand: "#B4552D", source: "products", app: "Ghurza", lang, w: appWords(lang, "Ghurza"), picture: (f) => `https://yallapp.test/design-pictures/${f}`, newId: () => `f-${++n}` });
      const forms = formsOf(layout);
      if (forms.length) looks.push(template.id);
      for (const node of forms) {
        const form = node.form!;
        for (const other of LANGS.filter((l) => l !== lang)) {
          const at = `${template.id} ${lang} to ${other}`;
          expect(form.translations?.[other]?.submit_label, at).toBeTruthy();
          expect(form.translations?.[other]?.success_text, at).toBeTruthy();
          for (const field of form.fields) {
            expect(field.translations?.[other]?.label, `${at}: ${field.label}`).toBeTruthy();
            for (const option of field.options ?? []) expect(field.option_translations?.[other]?.[option], `${at}: ${option}`).toBeTruthy();
          }
        }
      }
    }
    expect(looks.sort()).toEqual(["computers_signature_d", "crochet_signature_a", "crochet_signature_b", "crochet_signature_c", "furniture_signature_a", "furniture_signature_b", "furniture_signature_c"]);
  });
});

describe("318.5 a saved form", () => {
  it("keeps its words in the other languages, and none for a choice it hasn't", () => {
    expect(saved(FORM)).toEqual(FORM);
    expect(saved({ ...FORM, fields: [{ ...PIECE, options: ["Bag", "Scarf"] }] })).toMatchObject({ fields: [{ option_translations: { ar: { Bag: "شنطة" } } }] });
    // The main language's own words are its options.
    expect((saved({ ...FORM, fields: [{ ...PIECE, option_translations: { en: { Bag: "Sack" }, xx: { Bag: "?" }, ar: "?" } }] }) as StudioForm).fields[0]).not.toHaveProperty("option_translations");
    expect(saved({ ...FORM, fields: [{ ...PIECE, option_translations: { ar: { Bag: "ش".repeat(81) } } }] })).toEqual([expect.stringMatching(/at most 80/)]);
  });

  it("made before is saved and served as it was", () => {
    const before = { fields: [{ id: "piece", kind: "choice", label: "Which piece?", required: true, options: ["Blanket", "Bag"] }], send_to: "email", submit_label: "Send", success_text: null };
    expect(JSON.stringify(saved(before))).toBe(JSON.stringify(before));
    for (const lang of LANGS) expect(translatedForm(saved(before) as StudioForm, lang, "en")).toEqual(before);
  });

  it("is served in the language asked for, its options as the owner wrote them with what each reads", () => {
    const form = saved(FORM) as StudioForm;
    const { translations: _t, option_translations: _o, ...plain } = PIECE;
    void _t;
    void _o;
    expect(translatedForm(form, "ar", "en")).toEqual({ send_to: "email", submit_label: "إرسال", success_text: "وصلنا طلبك.", fields: [{ ...plain, label: "أي قطعة؟", option_labels: ["بطانية", "شنطة"] }] });
    for (const lang of ["en", "tr"]) expect(translatedForm(form, lang, "en")).toEqual({ send_to: "email", submit_label: "Send", success_text: "We have it.", fields: [plain] });
    // A form block too.
    const block = translatedBlock({ id: "b", type: "form", visibility: "everyone", title: null, ...form } as LayoutBlock, "ar", "en");
    expect(block.fields).toEqual([{ ...plain, label: "أي قطعة؟", option_labels: ["بطانية", "شنطة"] }]);
  });

  it("changes its main language with the app's, each choice still its own", () => {
    const page = { slug: "ask", title: "Ask", show_title: true, updated_at: NOW.toISOString(), blocks: [], studio: { body: { id: "root", type: "column", children: [{ id: "ask", type: "form", form: saved(FORM) }] } } as unknown as StudioPage };
    const layout = { languages, tabs: [], pages: [page] } as unknown as LayoutContent;
    const arabic = formsOf(switchDefaultLanguage(layout, "ar"))[0]!.form!;
    expect(arabic).toMatchObject({ submit_label: "إرسال", translations: { en: { submit_label: "Send", success_text: "We have it." } }, fields: [{ label: "أي قطعة؟", options: ["بطانية", "شنطة"], option_translations: { en: { بطانية: "Blanket", شنطة: "Bag" } } }] });
    expect(arabic.fields[0]!.option_translations).not.toHaveProperty("ar");
    // A design taken into an Arabic app, which has no Turkish.
    const node = { id: "ask", type: "form", form: saved(FORM) } as StudioNode;
    expect(inLanguages(node, languages, { default: "ar", available: ["ar", "en"] }).form).toEqual(arabic);
    // Two choices that would read the same stay apart.
    const same = { ...PIECE, option_translations: { ar: { Blanket: "قطعة", Bag: "قطعة" } } } as FormField;
    expect(withMainOptions(same, "en", "ar").options).toEqual(["Blanket", "Bag"]);
  });

  it("drops the template's translation of a question or a choice the owner rewrote (156)", () => {
    const [en, ar] = [appWords("en", "Ghurza"), appWords("ar", "Ghurza")];
    const made = (label: string, options: string[]) => ({ body: { id: "root", type: "column", children: [{ id: "ask", type: "form", form: saved({ send_to: "email", submit_label: en("skCustomSend"), translations: { ar: { submit_label: ar("skCustomSend") } }, fields: [{ id: "piece", kind: "choice", label, required: true, options, translations: { ar: { label: ar("crFieldPiece") } }, option_translations: { ar: { [en("crKindBlanket")]: ar("crKindBlanket"), [en("crKindBag")]: ar("crKindBag") } } }] }) }] } }) as unknown as StudioPage;
    const template = made(en("crFieldPiece"), [en("crKindBlanket"), en("crKindBag")]);
    const read = (page: StudioPage) => translatedForm(page.body.children![0]!.form!, "ar", "en");
    expect(read(editedTranslations(template, template))).toMatchObject({ submit_label: ar("skCustomSend"), fields: [{ label: ar("crFieldPiece"), option_labels: [ar("crKindBlanket"), ar("crKindBag")] }] });
    const own = read(editedTranslations(template, made("What shall we knit?", ["A hat", en("crKindBag")])));
    expect(own).toMatchObject({ submit_label: ar("skCustomSend"), fields: [{ label: "What shall we knit?", option_labels: ["A hat", ar("crKindBag")] }] });
  });

  it("has the languages Yallapp only fills in when it serves (French)", () => {
    const w = appWords("en", "Ghurza");
    const ar = appWords("ar", "Ghurza");
    const form = { send_to: "email", submit_label: w("skCustomSend"), translations: { ar: { submit_label: ar("skCustomSend") } }, fields: [{ id: "piece", kind: "choice", label: w("crFieldPiece"), required: true, options: [w("crKindBlanket"), "Something of ours"], translations: { ar: { label: ar("crFieldPiece") } }, option_translations: { ar: { [w("crKindBlanket")]: ar("crKindBlanket") } } }] };
    const layout = { languages: { default: "en", available: ["en", "ar", "fr"] }, tabs: [], pages: [{ slug: "ask", title: "Ask", blocks: [], studio: { body: { id: "root", type: "column", children: [{ id: "ask", type: "form", form }] } } }] } as unknown as LayoutContent;
    const french = translatedForm(formsOf(withServedPages(layout))[0]!.form!, "fr", "en");
    expect(french.submit_label).not.toBe(form.submit_label);
    expect(french.fields[0]!.label).not.toBe(form.fields[0]!.label);
    expect(french.fields[0]!.options).toEqual(form.fields[0]!.options);
    expect(french.fields[0]!.option_labels![0]).not.toBe(form.fields[0]!.options[0]);
    expect(french.fields[0]!.option_labels![1]).toBe("Something of ours");
  });
});

describe("318.5 the Translations page", () => {
  const layout = () => {
    const app: App = { ...newApp("client", null, NOW, "store", null), section: "studio", backend: "hosted", appName: "Ghurza" };
    const base = defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW);
    const page = { slug: "ask", title: "Ask", show_title: true, updated_at: NOW.toISOString(), blocks: [{ id: "b", type: "form", visibility: "everyone", title: null, send_to: "email", fields: [{ id: "day", kind: "choice", label: "Day", required: true, options: ["Saturday", "Sunday"] }] }], studio: null };
    const studio = { ...page, slug: "order", title: "Order", blocks: [], studio: { body: { id: "root", type: "column", children: [{ id: "ask", type: "form", form: saved(FORM) }] } } };
    return { app, layout: { ...base, languages, pages: [...base.pages, page, studio] } as unknown as LayoutContent };
  };

  it("lists a Studio form's questions, choices, button and text after sending, and a form block's choices", () => {
    const rows = contentRows(layout().layout, "ar").filter((r) => /^(form|question|option)\|/.test(r.id));
    expect(rows.map((r) => [r.id, r.where, r.source, r.value])).toEqual([
      ["option|ask|b|0|0", "Ask › block 1 › Field 1 option 1", "Saturday", ""],
      ["option|ask|b|0|1", "Ask › block 1 › Field 1 option 2", "Sunday", ""],
      ["question|order|ask|0|label", "Order › form › Field 1 label", "Which piece?", "أي قطعة؟"],
      ["option|order|ask|0|0", "Order › form › Field 1 option 1", "Blanket", "بطانية"],
      ["option|order|ask|0|1", "Order › form › Field 1 option 2", "Bag", "شنطة"],
      ["form|order|ask|submit_label", "Order › form › button", "Send", "إرسال"],
      ["form|order|ask|success_text", "Order › form › text after sending", "We have it.", "وصلنا طلبك."],
    ]);
  });

  it("saves what is written there, and takes away what is cleared", () => {
    const { app, layout: before } = layout();
    const next = applyTranslations(before, "tr", { "question|order|ask|0|label": "Hangi parça?", "option|order|ask|0|1": "Çanta", "form|order|ask|submit_label": "Gönder", "option|ask|b|0|0": "Cumartesi", "form|order|ask|send_to": "chat", "option|order|ask|0|9": "?" });
    const cleared = applyTranslations(next, "ar", { "option|order|ask|0|0": "", "option|order|ask|0|1": "" });
    const checked = parseLayoutContent({ ...cleared, strings: {} }, { app, now: NOW });
    if (!checked.ok) throw new Error(checked.errors.join("\n"));
    const form = formsOf(checked.value)[0]!.form!;
    expect(form).toMatchObject({ send_to: "email", translations: { ar: { submit_label: "إرسال" }, tr: { submit_label: "Gönder" } } });
    expect(form.fields[0]).toMatchObject({ options: ["Blanket", "Bag"], translations: { tr: { label: "Hangi parça?" } }, option_translations: { tr: { Bag: "Çanta" } } });
    expect(form.fields[0]!.option_translations).not.toHaveProperty("ar");
    expect(checked.value.pages.find((p) => p.slug === "ask")!.blocks[0]!.fields![0]!.option_translations).toEqual({ tr: { Saturday: "Cumartesi" } });
  });
});

describe("318.5 the crochet demo on the hosted API", () => {
  it("shows its custom-order page in the person's language, and the shop gets the choice in its own", async () => {
    const db = new MemoryStore();
    const made = await setupDemoApps({ store: db, encryptionKey: KEY, putBlob: async () => undefined, assetUrl: (id) => `https://yallapp.test/api/v1/assets/${id}`, platformUrl: "https://yallapp.test", contact: { whatsapp: "+90 544 673 19 42", email: "info@yallapp.test" }, actorEmail: "admin@yallapp.test", now: NOW }, [CROCHET_DEMO]);
    const app = (await db.getAppById(made.apps[0]!.appId))!;
    const assetUrl = (a: string) => `https://yallapp.test/api/v1/assets/${a}`;
    const context = (): HostedContext => ({ store: db, app, active: true, now: NOW, ip: "203.0.113.31", secret: "test-hosted-secret", sender: new LogSender(), push: false, assetUrl, platformUrl: "https://yallapp.test", connector: new CatalogConnector({ store: db, app, assetUrl, platformUrl: "https://yallapp.test" }) });
    const read = async (lang: string) => {
      const result: HostedResult = await handleHosted(context(), { method: "GET", path: ["pages", KIT_CUSTOM_PAGE], query: new URLSearchParams({ platform: "android" }), body: undefined, token: null, headers: new Headers({ "accept-language": lang }) });
      expectContract("GET", "/pages/{slug}", result);
      expect(JSON.stringify(result.body)).not.toMatch(/translations"/);
      return allNodes((result.body as { studio: StudioPage }).studio).find((n) => n.type === "form")!;
    };
    const main = (await read("en")).form!;
    expect(main.fields[0]).not.toHaveProperty("option_labels");
    for (const lang of ["ar", "tr"] as const) {
      const w = appWords(lang, "Ghurza");
      const { id, form } = await read(lang);
      expect(form!.submit_label).toBe(w("skCustomSend"));
      expect(form!.success_text).toBe(w("skCustomSent"));
      expect(form!.fields.map((f) => f.label)).toEqual((["crFieldPiece", "crFieldSize", "crFieldColour", "skFieldDetails", "skFieldName", "skFieldPhone"] as const).map((x) => w(x)));
      expect(form!.fields[0]!.options).toEqual(main.fields[0]!.options);
      expect(form!.fields[0]!.option_labels).toEqual((["crKindBlanket", "crKindCardigan", "crKindScarf", "crKindBag", "crKindToy", "crKindOther"] as const).map((x) => w(x)));
      const answers = Object.fromEntries(form!.fields.map((f) => [f.id, f.kind === "phone" ? "+201000000000" : f.kind === "choice" ? f.options![1]! : "1"]));
      const lines: { label: string; value: string }[] = [];
      const sent = await handleHosted({ ...context(), onFormAnswers: async (x) => void lines.push(...x.lines) }, { method: "POST", path: ["forms", KIT_CUSTOM_PAGE, id], query: new URLSearchParams(), body: { answers }, token: null, headers: new Headers({ "accept-language": lang }) });
      expect(sent.status).toBe(202);
      expect(lines[0]).toEqual({ label: main.fields[0]!.label, value: main.fields[0]!.options![1] });
    }
  });
});
