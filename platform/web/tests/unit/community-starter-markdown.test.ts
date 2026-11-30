import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MemberMarkdown } from "@/components/community/site/markdown";

/** The starter tutorials' screenshots show on the site; no other image is ever loaded from what someone writes. */
const html = (source: string) => renderToStaticMarkup(createElement(MemberMarkdown, { source }));

describe("starter screenshots in the community's Markdown", () => {
  it("shows a starter screenshot from the site's own public folder", () => {
    expect(html("![The editor](https://yallapp.com.tr/community/starter/start-editor.png)")).toContain('<img src="/community/starter/start-editor.png" alt="The editor"');
    expect(html("![The editor](/community/starter/start-editor.png)")).toContain('src="/community/starter/start-editor.png"');
    // Load protection: a long tutorial's screenshots load as they scroll into view, not all at once.
    expect(html("![The editor](/community/starter/start-editor.png)")).toContain('loading="lazy" decoding="async"');
  });
  it("never loads another image", () => {
    expect(html("![x](https://evil.example/pixel.png)")).not.toContain("<img");
    expect(html("![x](https://evil.example/community/starter/../../pixel.png)")).not.toContain("<img");
    expect(html("![x](https://evil.example/community/starter/a.svg)")).not.toContain("<img");
  });
});
