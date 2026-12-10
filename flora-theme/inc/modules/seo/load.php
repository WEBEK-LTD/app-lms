<?php
/**
 * Module "seo": everything a search engine reads, without an SEO plugin.
 *
 * - The page head: <title> from templates per page type and language, meta
 *   description, canonical, robots, hreflang, Open Graph, X cards,
 *   theme-color and verification codes (head.php).
 * - One JSON-LD @graph per page: Florist + Organization, WebSite with
 *   SearchAction, WebPage, BreadcrumbList, Product with offers, shipping,
 *   returns and reviews, ItemList, Article, FAQPage (schema.php).
 * - XML sitemaps per type and per language with images and hreflang, a
 *   readable XSL view, and a virtual robots.txt (sitemap.php, robots.php).
 * - yf_breadcrumbs() (breadcrumbs.php).
 * - Redirects (table {prefix}yf_redirects), automatic redirects when an
 *   address changes, a 404 log (table {prefix}yf_404), IndexNow, image alt
 *   text and attachment pages (redirects.php, indexnow.php, images.php).
 * - The SEO box on products, pages, posts and categories, and the Flora Admin
 *   screen with the audit (metabox.php, admin*.php, audit.php).
 *
 * The module steps aside (no head output, no schema, no sitemaps, no robots
 * rules, no SEO box) when Yoast, Rank Math, AIOSEO, SEOPress, The SEO
 * Framework or Slim SEO runs; redirects and the 404 log keep working.
 *
 * Public API:
 *   yf_breadcrumbs( $args )              echoes (or returns) the breadcrumb trail.
 *   yf_breadcrumb_items( $lang )         the trail as [ name, url ] items.
 *   yf_seo_on()                          true when this module owns the head.
 *   yf_seo_title( $lang ), yf_seo_description( $lang ), yf_seo_canonical( $lang )
 *   yf_seo_add_faq( $question, $answer ) adds a question to the page's FAQPage.
 *   yf_seo_redirect_add( $source, $target, $code, $args )
 *   yf_seo_indexnow_submit( $urls )
 *
 * Hooks:
 *   filter yf_seo_faq_items     ( $items ) [ [ 'q' => …, 'a' => … ], … ] for the FAQPage.
 *   action yf_seo_faq_printed   ( $items ) after the FAQPage was printed.
 *   filter yf_seo_graph         ( $nodes, $ctx, $lang ) the JSON-LD nodes before printing.
 *   filter yf_seo_post_url      ( $url, $post, $lang ) a post's address in a language.
 *   filter yf_seo_term_url      ( $url, $term, $lang ) a term's address in a language.
 *   filter yf_seo_is_translated ( $bool, $object, $lang ).
 *   filter yf_seo_filter_params ( $params ) query arguments that make a listing "filtered".
 *   filter yf_seo_robots_txt    ( $text ).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_SEO_DIR', YF_DIR . 'inc/modules/seo/' );
define( 'YF_SEO_DB', '1.0.0' );

require YF_SEO_DIR . 'core.php';
require YF_SEO_DIR . 'defaults.php';
require YF_SEO_DIR . 'context.php';
require YF_SEO_DIR . 'tokens.php';
require YF_SEO_DIR . 'head.php';
require YF_SEO_DIR . 'schema.php';
require YF_SEO_DIR . 'breadcrumbs.php';
require YF_SEO_DIR . 'sitemap.php';
require YF_SEO_DIR . 'robots.php';
require YF_SEO_DIR . 'redirects.php';
require YF_SEO_DIR . 'indexnow.php';
require YF_SEO_DIR . 'images.php';

if ( is_admin() ) {
	require YF_SEO_DIR . 'metabox.php';
	require YF_SEO_DIR . 'audit.php';
	require YF_SEO_DIR . 'admin.php';
	require YF_SEO_DIR . 'admin-screens.php';
}
