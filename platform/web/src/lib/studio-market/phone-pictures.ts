import { getImageProps } from "next/image";

/**
 * 295.11 The site's own pictures as small as a phone shows them. A template's
 * page is drawn 360 wide and scaled down (components/studio-market/phone.tsx),
 * so the photos of its demo, 700 to 1600 wide in public/, were loaded whole
 * into phones of 170: a page of 67 of them weighed 27 MB to its end.
 */

/** A photo or a screenshot of public/: not an uploaded picture (`/api/`), nor a drawing (SVG), which has no size. */
const OWN = /^\/(?!\/|api\/|_next\/)[\w./-]+\.(?:jpe?g|png|webp)$/i;

/** The most of its phone's width a picture takes, near enough: the frame and the page's margins take the rest. */
const SHARE = 0.85;

/** One picture's address for a phone `width` wide (twice what it shows, for sharp screens); `site`: where the site is, before its own pictures in a design. Any other address stays as it is. */
export function phonePicture(url: string, site: string, width: number): string {
  const path = site && url.startsWith(`${site}/`) ? url.slice(site.length) : url;
  if (!OWN.test(path)) return url;
  const shown = Math.max(1, Math.round(width * SHARE));
  return getImageProps({ src: path, alt: "", width: shown, height: shown }).props.src;
}

/** A page, a look or a content with each of its pictures at that size. */
export function withPhonePictures<T>(value: T, site: string, width: number): T {
  if (typeof value === "string") return phonePicture(value, site, width) as T;
  if (Array.isArray(value)) return value.map((v) => withPhonePictures(v, site, width)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withPhonePictures(v, site, width)])) as T;
  return value;
}
