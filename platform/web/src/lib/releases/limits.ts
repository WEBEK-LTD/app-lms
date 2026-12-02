/**
 * 239 The limits of a release upload, shared by the admin page (browser) and
 * the server. A part is 2.5 MiB, about 3.5 MB once a request encodes it, well
 * under the roughly 6 MB a Netlify function takes in one request.
 */
export const PART_BYTES = 2.5 * 1024 * 1024;
/** The largest release zip. */
export const RELEASE_MAX_BYTES = 30 * 1024 * 1024;
/** How long an upload may take before its parts are thrown away. */
export const UPLOAD_TTL_MS = 60 * 60 * 1000;
