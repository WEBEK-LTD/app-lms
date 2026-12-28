import { shouldServeStreamingMetadata } from "next/dist/server/lib/streaming-metadata";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

/**
 * 299.19 Every page is sent with its title and description in its head. A
 * public page's copy is kept by the network and answers everyone: one made
 * while the database was slow had them at the end of its body.
 */
describe("299.19 a page's title is in its head", () => {
  it.each([
    ["a browser", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36"],
    ["Google", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"],
    ["WhatsApp", "WhatsApp/2.23.20.0"],
    ["the daily check", "yallapp-seo-check"],
  ])("for %s", (_who, userAgent) => {
    expect(shouldServeStreamingMetadata(userAgent, nextConfig.htmlLimitedBots?.source)).toBe(false);
  });
});
