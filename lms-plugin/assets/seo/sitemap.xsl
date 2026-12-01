<?xml version="1.0" encoding="UTF-8"?>
<!-- Yalla SEO: a readable view of the XML sitemaps for people. Search engines read the XML itself. -->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1" exclude-result-prefixes="s image video">
<xsl:output method="html" encoding="UTF-8" indent="yes"/>
<xsl:template match="/">
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="robots" content="noindex, follow"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>XML Sitemap</title>
<style>
:root{--bg:#f6f6f3;--card:#fff;--ink:#0b0b0c;--mut:rgba(11,11,12,.56);--line:rgba(11,11,12,.1);--brand:#0b8a5a}
@media (prefers-color-scheme:dark){:root{--bg:#09090b;--card:#121214;--ink:#f5f5f4;--mut:rgba(245,245,244,.56);--line:rgba(255,255,255,.09);--brand:#3ddc97}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.5 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;padding:32px 16px}
main{max-width:1100px;margin:0 auto}h1{font-size:24px;margin:0 0 6px;letter-spacing:-.01em}p{margin:0 0 18px;color:var(--mut)}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden}table{width:100%;border-collapse:collapse}
th,td{text-align:start;padding:10px 14px;border-bottom:1px solid var(--line);vertical-align:top}th{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);font-weight:600}
tr:last-child td{border-bottom:0}a{color:var(--brand);text-decoration:none;word-break:break-all}a:hover{text-decoration:underline}.n{color:var(--mut);white-space:nowrap;font-variant-numeric:tabular-nums}
</style>
</head>
<body><main>
<h1>XML Sitemap</h1>
<xsl:choose>
<xsl:when test="s:sitemapindex">
<p><xsl:value-of select="count(s:sitemapindex/s:sitemap)"/> sitemaps. Search engines read this file to find every public page of the site.</p>
<div class="card"><table><thead><tr><th>Sitemap</th><th>Last change</th></tr></thead><tbody>
<xsl:for-each select="s:sitemapindex/s:sitemap"><tr><td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td><td class="n"><xsl:value-of select="concat(substring(s:lastmod,1,10),' ',substring(s:lastmod,12,5))"/></td></tr></xsl:for-each>
</tbody></table></div>
</xsl:when>
<xsl:otherwise>
<p><xsl:value-of select="count(s:urlset/s:url)"/> addresses. <a href="./sitemap_index.xml">All sitemaps</a></p>
<div class="card"><table><thead><tr><th>Address</th><th>Images</th><th>Video</th><th>Last change</th></tr></thead><tbody>
<xsl:for-each select="s:urlset/s:url"><tr><td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td><td class="n"><xsl:value-of select="count(image:image)"/></td><td class="n"><xsl:value-of select="count(video:video)"/></td><td class="n"><xsl:value-of select="concat(substring(s:lastmod,1,10),' ',substring(s:lastmod,12,5))"/></td></tr></xsl:for-each>
</tbody></table></div>
</xsl:otherwise>
</xsl:choose>
</main></body>
</html>
</xsl:template>
</xsl:stylesheet>
