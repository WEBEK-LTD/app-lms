// The packages in .next/standalone/node_modules that Netlify's server function
// never loads (it runs on glibc x64 Linux): trim-server.mjs removes them on
// Netlify, and handler-size.mjs leaves them out of its count.
export const NETLIFY_UNUSED = [
  "@img/sharp-libvips-linuxmusl-x64",
  "@img/sharp-linuxmusl-x64",
  "@img/sharp-wasm32",
  // 239 argon2's musl build (the function loads the glibc one).
  "@node-rs/argon2-linux-x64-musl",
];
