import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { isValidElement } from "react";
import { describe, expect, it } from "vitest";
import Link from "@/app/admin/link";

const ADMIN = path.resolve(__dirname, "../../src/app/admin");

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sources(full);
    return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
  });
}

describe("279.3 admin links are asked for when opened, never ahead", () => {
  it("every admin file takes Link from the admin's own, not from next/link", () => {
    const own = path.join(ADMIN, "link.tsx");
    const direct = sources(ADMIN).filter((file) => file !== own && /from ["']next\/link["']/.test(readFileSync(file, "utf8")));
    expect(direct.map((file) => path.relative(ADMIN, file))).toEqual([]);
  });

  it("the admin's Link turns loading ahead off, unless a page asks for it", () => {
    const plain = Link({ href: "/admin/watching", children: "Watching" });
    expect(isValidElement(plain)).toBe(true);
    expect((plain.props as { prefetch?: boolean }).prefetch).toBe(false);
    expect((plain.props as { href?: string }).href).toBe("/admin/watching");
    const asked = Link({ href: "/admin", prefetch: true, children: "Admin" });
    expect((asked.props as { prefetch?: boolean }).prefetch).toBe(true);
  });
});
