// The packages and files in .next/standalone/node_modules that Netlify's server function
// never loads (it runs on glibc x64 Linux): trim-server.mjs removes them on
// Netlify, and handler-size.mjs leaves them out of its count.
export const NETLIFY_UNUSED = [
  "@img/sharp-libvips-linuxmusl-x64",
  "@img/sharp-linuxmusl-x64",
  "@img/sharp-wasm32",
  // 239 argon2's musl build (the function loads the glibc one).
  "@node-rs/argon2-linux-x64-musl",
  // 327 The sizes of every Google font (4 MB): only next/font's own file reads them, while building.
  "next/dist/server/capsize-font-metrics.json",
  "next/dist/server/font-utils.js",
  // 327 PDFKit and its font engine for a browser: Node.js loads pdfkit.js or pdfkit.node.mjs, and main.cjs or module.mjs (each package's "exports").
  "pdfkit/js/pdfkit.standalone.js",
  "pdfkit/js/pdfkit.browser.js",
  "pdfkit/js/pdfkit.browser.mjs",
  "pdfkit/js/pdfkit.browser.old.js",
  "pdfkit/js/pdfkit.browser.old.mjs",
  "fontkit/dist/browser.cjs",
  "fontkit/dist/browser-module.mjs",
];
