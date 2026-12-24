export type Device = "ios" | "android" | "other";

/** Link previews and search engines see the page, whatever phone they say they are. */
const BOT = /bot\b|bot\/|crawler|spider|slurp|facebookexternalhit|facebot|whatsapp|telegram|slack|discord|linkedin|skype|embedly|preview|lighthouse|headless/i;

/** The visitor's phone, from its User-Agent: an iPhone or iPad, an Android phone, or anything else. */
export function deviceOf(userAgent: string | null | undefined): Device {
  const ua = userAgent ?? "";
  if (!ua || BOT.test(ua)) return "other";
  if (/iPhone|iPad|iPod/.test(ua)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "other";
}
