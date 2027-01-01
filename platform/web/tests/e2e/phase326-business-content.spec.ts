import { expect, test, type APIRequestContext } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 326 Yallapp Business over the production build: the whole admin, and a
 * demo app of every kind opened by the team as its client has it. Each menu
 * entry's list, page or form opens, then a first entry with its form, and
 * nothing of ours fails. (What a file marked for the browser gives the
 * server differs there from the unit tests.)
 */
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.226" };
test.use({ extraHTTPHeaders });

const api = `${E2E.baseURL}/api/owner/v1`;
interface To {
  collection: string;
  as: "list" | "item" | "single";
  item: string | null;
  parent: string | null;
}
/** Every page a body leads to (`to`, and an entry's own lists). */
const leads = (x: unknown): To[] => (Array.isArray(x) ? x.flatMap(leads) : x && typeof x === "object" ? Object.entries(x).flatMap(([k, v]) => (k === "to" && v && typeof v === "object" && "collection" in v ? [v as To] : leads(v))) : []);

async function walk(request: APIRequestContext, root: string, headers: Record<string, string>): Promise<{ opened: number; wrong: string[] }> {
  const wrong: string[] = [];
  const seen = new Set<string>();
  const open = async (path: string) => {
    if (seen.has(path)) return null;
    seen.add(path);
    const r = await request.get(`${root}/${path}`, { headers });
    const text = await r.text();
    // 403 and 404: a page this app or role hasn't got. Anything else is ours.
    if (r.status() === 403 || r.status() === 404) return null;
    if (r.status() !== 200) return void wrong.push(`${path}: ${r.status()} ${text.slice(0, 200)}`);
    if (/\[object Object\]|client reference|\bundefined\b/i.test(text)) wrong.push(`${path}: ${/.{60}(?:\[object Object\]|client reference|\bundefined\b).{60}/i.exec(text)?.[0] ?? "a value that isn't there"}`);
    return JSON.parse(text);
  };
  const menu = await open("content?v=2");
  expect(menu.items.length).toBeGreaterThan(20);
  const queue: To[] = menu.items.map((i: { id: string; page?: boolean; single?: boolean }) => ({ collection: i.id, as: i.page ? "item" : i.single ? "single" : "list", item: i.page ? "page" : null, parent: null }));
  const times = new Map<string, number>();
  while (queue.length) {
    const to = queue.shift()!;
    // A few of each kind are enough.
    const kind = `${to.collection}:${to.as}`;
    times.set(kind, (times.get(kind) ?? 0) + 1);
    if (times.get(kind)! > 2) continue;
    const at = (path: string, more = "") => `${path}?v=2${to.parent ? `&parent=${encodeURIComponent(to.parent)}` : ""}${more}`;
    if (to.as === "single") {
      queue.push(...leads(await open(at(`content/${to.collection}/form`))));
      continue;
    }
    if (to.as === "item") {
      queue.push(...leads(await open(at(`content/${to.collection}/items/${encodeURIComponent(to.item ?? "page")}`))));
      continue;
    }
    const list = await open(at(`content/${to.collection}`));
    if (!list) continue;
    queue.push(...leads(list));
    if (list.add_label) await open(at(`content/${to.collection}/form`));
    const first = list.items[0];
    if (!first || first.to) continue;
    const entry = await open(at(`content/${to.collection}/items/${encodeURIComponent(first.id)}`));
    queue.push(...leads(entry));
    if (entry?.can_edit) await open(at(`content/${to.collection}/form`, `&item=${encodeURIComponent(first.id)}`));
  }
  return { opened: seen.size, wrong };
}

test("every page of the admin and of an app of each kind opens", async ({ page, request }) => {
  test.setTimeout(1_200_000);
  page.on("dialog", (dialog) => void dialog.accept());
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.demosAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));
  await page.goto("/admin/demos");
  await page.getByRole("button", { name: /Create the regular demo apps|Refresh all regular demo apps/ }).click();
  await expect(page.getByRole("status")).toContainText("The regular apps' demos are created and up to date.", { timeout: 60_000 });
  const idsHere = () => page.locator('input[name="appId"]').evaluateAll((all) => [...new Set(all.map((i) => (i as HTMLInputElement).value))]);
  const apps = await idsHere();
  await page.goto("/admin/demos?family=studio");
  await page.getByRole("button", { name: /Create Studio's demo apps|Refresh all of Studio's demo apps/ }).click();
  await expect(page.getByRole("status")).toContainText("Yallapp Studio's demos are created and up to date.", { timeout: 60_000 });
  apps.push(...(await idsHere()));
  expect(new Set(apps).size).toBeGreaterThan(15);

  const signedIn = await request.post(`${api}/auth/sign-in`, { data: { email: E2E.demosAdminEmail, password: E2E.adminPassword, staff: true, device: { name: "Pixel 8", platform: "android", app_version: "1.0.11" } } });
  expect(signedIn.status()).toBe(200);
  let headers = { authorization: `Bearer ${(await signedIn.json()).staff.access_token}`, "accept-language": "en" };
  const wrong: string[] = [];
  const admin = await walk(request, `${api}/staff`, headers);
  console.log(`[326] the admin: ${admin.opened} pages`);
  wrong.push(...admin.wrong.map((w) => `admin ${w}`));
  for (const app of new Set(apps)) {
    // The token lives 10 minutes. Signing in is allowed 8 times in each quarter of an hour, and only the
    // newest 10 sessions stay: past the limit the last one goes on, not the first, which may be gone.
    const again = await request.post(`${api}/auth/sign-in`, { data: { email: E2E.demosAdminEmail, password: E2E.adminPassword, staff: true, device: { name: "Pixel 8", platform: "android", app_version: "1.0.11" } } });
    if (again.ok()) headers = { ...headers, authorization: `Bearer ${(await again.json()).staff.access_token}` };
    const r = await walk(request, `${api}/staff/apps/${app}`, headers);
    console.log(`[326] ${app}: ${r.opened} pages`);
    wrong.push(...r.wrong.map((w) => `${app} ${w}`));
  }
  expect(wrong).toEqual([]);
});
