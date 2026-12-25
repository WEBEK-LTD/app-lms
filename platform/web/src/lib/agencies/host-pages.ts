/**
 * 92.9 The pages an agency's address serves: its clients' sign-in and work
 * (dashboard, Studio, the agency's panel, joining a team, signing a contract)
 * and, 92.9b, its clients' apps' download pages (`/get/<slug>` and its QR
 * code, badge and "send me the link"). The rest of our site goes to signing
 * in there (proxy.ts), and our emails' links to these pages go to the
 * agency's address (brand.ts rebrandMail). Free of server imports: the proxy
 * uses it too.
 *
 * 297.2 The first group stands alone (signing in also in our site's Arabic
 * and Turkish addresses): below it is nothing, and our site's own "page not
 * found" says our name, so such an address goes to signing in too. In the
 * second, the dashboard, Studio, the first steps and the agency's panel say
 * by themselves that a page isn't there, in their frame.
 */
export const AGENCY_PAGE =
  /^\/(?:(?:(?:ar|tr)\/)?(?:sign-in(?:\/code)?|forgot-password|reset-password)|pending|team\/join|link-community|(?:dashboard|studio|start|agency|contracts\/sign|get\/[^/]+)(?:\/.*)?)\/?$/;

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
