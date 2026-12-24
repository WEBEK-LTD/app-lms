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

/**
 * 92.14 What those pages load and open besides, that the proxy can't tell by
 * its kind of file (proxy.ts isPublicFile): the app preview in its frame
 * (/preview-app, and a custom app's in Studio: pages, shaders and fonts), a
 * Media library picture (/m/<id>), the papers they download (an order's or a
 * donation's receipt, a transcript, a payslip, a certificate) and a shop's
 * panel for its boutiques. Our emails' links to these stay at our address.
 */
const AGENCY_FILE =
  /^\/(?:preview-app\/.+|custom-apps\/[^/]+\/preview\/.+|m\/[^/]+|receipts\/(?:orders\/[^/]+|[^/]+\/pdf)|a\/[^/]+\/(?:transcript|payslips|certificate)\/[^/]+\/pdf|partner\/[^/]+)$/;

export const agencyFile = (pathname: string): boolean => AGENCY_FILE.test(pathname);
