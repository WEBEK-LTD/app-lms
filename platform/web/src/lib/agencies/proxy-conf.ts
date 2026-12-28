/**
 * 92.9 The Apache file that serves an agency's own domain through our proxy
 * on host.webek.org, as deploy/apache-proxy-community.conf serves the
 * community: the proxy fetches every page from Netlify and names the
 * visitor's host in X-Yallapp-Host with the shared secret (left as a
 * placeholder here: our team puts it in on the server).
 *
 * Next.js accepts a form (a server action) only from an origin it knows
 * (next.config.ts › serverActions.allowedOrigins), and an agency's domain is
 * added after the build: the proxy gives the agency's own origin, and only
 * it, our main site's origin, so its forms work and other sites' still don't.
 */
export function agencyProxyConf(domain: string): string {
  const pattern = domain.replace(/[.\-]/g, (c) => `\\${c}`);
  return [
    `# 92.9 ${domain}: an agency's own domain for its clients (Yallapp agencies, white label).`,
    "ProxyRequests Off",
    "ProxyPreserveHost Off",
    "SSLProxyEngine On",
    "SSLProxyVerify require",
    "SSLProxyCheckPeerName On",
    "SSLProxyCheckPeerExpire On",
    "SSLProxyCACertificateFile /etc/pki/tls/certs/ca-bundle.crt",
    "ProxyPass /.well-known/ !",
    "ProxyPass / https://yallapp.netlify.app/ timeout=120 keepalive=On",
    "ProxyPassReverse / https://yallapp.netlify.app/",
    `RequestHeader set X-Yallapp-Host "${domain}"`,
    'RequestHeader set X-Yallapp-Client-Ip "%{REMOTE_ADDR}s"',
    'RequestHeader set X-Yallapp-Proxy-Secret "TRUSTED_PROXY_SECRET_VALUE"',
    'RequestHeader set X-Forwarded-Proto "https"',
    // 300 The address Netlify looks up for the visitor's country and city.
    'RequestHeader set X-Forwarded-For "%{REMOTE_ADDR}s"',
    `RequestHeader edit Origin "^https://${pattern}$" "https://yallapp.com.tr"`,
    "RequestHeader unset X-Yallapp-Client-Country",
    "LimitRequestBody 7340032",
  ].join("\n");
}
