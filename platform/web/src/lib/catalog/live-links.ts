import type { StoreLive, StoreLivePlatform } from "../data/types";

/**
 * 289.17 The links of a shop's lives and what the app embeds, for the
 * server (lib/catalog/lives.ts) and the dashboard's form in the browser
 * alike. Nothing here fetches YouTube or Facebook: a link is read as text,
 * only on their own addresses and over https, and the embed is made from it.
 */

/** `early`: how many minutes before its planned start the owner may press Go live. */
export const LIVE_LIMITS = { titleChars: 120, products: 30, linkChars: 500, hours: 12, upcoming: 20, early: 30 } as const;

/** A live's video as checked: its platform, its id there and its link as kept (the one opened outside the app). */
export interface LiveVideo {
  platform: StoreLivePlatform;
  videoId: string;
  videoUrl: string;
}

const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com"]);
const FACEBOOK_HOSTS = new Set(["facebook.com", "www.facebook.com", "m.facebook.com", "web.facebook.com"]);
const FB_WATCH_HOSTS = new Set(["fb.watch", "www.fb.watch"]);
/** YouTube's video ids: eleven letters, digits, "-" and "_". */
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
/** Facebook's video ids: a number. */
const FACEBOOK_ID = /^\d{5,25}$/;
/** An fb.watch link's code. */
const FB_WATCH_CODE = /^[A-Za-z0-9_-]{4,32}$/;
/** A Facebook page's name or number in a video's link. */
const FACEBOOK_PAGE = /^[A-Za-z0-9._-]{1,100}$/;

const youtube = (id: string): LiveVideo => ({ platform: "youtube", videoId: id, videoUrl: `https://www.youtube.com/watch?v=${id}` });
const facebook = (id: string, url: string): LiveVideo => ({ platform: "facebook", videoId: id, videoUrl: url });

/**
 * The video of a link the owner pasted, or null: a YouTube video or live
 * (`youtube.com/watch?v=…`, `youtube.com/live/…`, `youtu.be/…`) or a Facebook
 * video or live (`facebook.com/<page>/videos/<id>`, `facebook.com/watch/?v=…`,
 * `facebook.com/watch/live/?v=…`, `fb.watch/…`). Only https, only those
 * hosts, no user, password or port.
 */
export function parseLiveLink(text: string): LiveVideo | null {
  const raw = text.trim();
  if (!raw || raw.length > LIVE_LIMITS.linkChars) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const host = url.hostname.toLowerCase();
  const segments = url.pathname.split("/").filter(Boolean);
  if (YOUTUBE_HOSTS.has(host)) {
    const id = segments.length === 1 && segments[0] === "watch" ? url.searchParams.get("v") : segments.length === 2 && segments[0] === "live" ? segments[1]! : null;
    return id && YOUTUBE_ID.test(id) ? youtube(id) : null;
  }
  if (host === "youtu.be") {
    const id = segments.length === 1 ? segments[0]! : null;
    return id && YOUTUBE_ID.test(id) ? youtube(id) : null;
  }
  if (FACEBOOK_HOSTS.has(host)) {
    // facebook.com/watch/?v=<id> and facebook.com/watch/live/?v=<id>.
    if (segments[0] === "watch" && (segments.length === 1 || (segments.length === 2 && segments[1] === "live"))) {
      const id = url.searchParams.get("v");
      return id && FACEBOOK_ID.test(id) ? facebook(id, `https://www.facebook.com/watch/?v=${id}`) : null;
    }
    // facebook.com/<page>/videos/<id>, and the older facebook.com/<page>/videos/<slug>/<id>.
    if ((segments.length === 3 || segments.length === 4) && segments[1] === "videos" && FACEBOOK_PAGE.test(segments[0]!)) {
      const id = segments[segments.length - 1]!;
      return FACEBOOK_ID.test(id) ? facebook(id, `https://www.facebook.com/${segments[0]}/videos/${id}/`) : null;
    }
    return null;
  }
  if (FB_WATCH_HOSTS.has(host)) {
    const code = segments.length === 1 ? segments[0]! : null;
    return code && FB_WATCH_CODE.test(code) ? facebook(code, `https://fb.watch/${code}/`) : null;
  }
  return null;
}

/**
 * What the app shows the video in: YouTube's player
 * (`https://www.youtube.com/embed/<id>?playsinline=1`) or Facebook's
 * (`https://www.facebook.com/plugins/video.php?href=<the link>`).
 */
export function liveEmbedUrl(video: Pick<StoreLive, "platform" | "videoId" | "videoUrl">): string {
  if (video.platform === "youtube") return `https://www.youtube.com/embed/${video.videoId}?playsinline=1`;
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(video.videoUrl)}`;
}
