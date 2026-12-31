/** 81.3 Why a website couldn't start an app, as its page says it (`?site_error=`). */
export const SITE_ERRORS = ["invalid_url", "unreachable", "not_html", "too_large", "too_many", "unavailable"] as const;
export type SiteError = (typeof SITE_ERRORS)[number];
