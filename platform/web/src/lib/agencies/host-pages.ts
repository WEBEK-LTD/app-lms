/**
 * 92.9 The pages an agency's address serves: its clients' sign-in and work
 * (dashboard, Studio, the agency's panel, joining a team, signing a contract)
 * and, 92.9b, its clients' apps' download pages (`/get/<slug>` and its QR
 * code, badge and "send me the link"). The rest of our site goes to signing
 * in there (proxy.ts), and our emails' links to these pages go to the
 * agency's address (brand.ts rebrandMail). Free of server imports: the proxy
 * uses it too.
 */
export const AGENCY_PAGE = /^\/(?:(?:ar|tr)\/)?(?:sign-in|forgot-password|reset-password|dashboard|studio|pending|start|team\/join|agency|link-community|contracts\/sign|get\/[^/]+)(?:\/|$)/;

export const agencyPage = (pathname: string): boolean => AGENCY_PAGE.test(pathname);
