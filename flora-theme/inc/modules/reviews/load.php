<?php
/**
 * Reviews: what customers said, from two sources, for every template and
 * both editors.
 *
 *   - approved WooCommerce product reviews (rating, first name + initial,
 *     date, product, verified buyer);
 *   - reviews the shop enters itself in Flora Admin › Reviews (text per
 *     language, author, city, rating, where it was written, date, link,
 *     product).
 *
 * The owner may also type the shop's Google rating; it is always shown with
 * its source and never merged into the average. Averages and counts come
 * only from real reviews: nothing is invented, the demo adds none, and the
 * section stays hidden while there are none. Structured data keeps
 * WooCommerce's own product rating only (module seo); shop-entered reviews
 * never go into it.
 *
 * Public API:
 *   yf_reviews( $args )          normalised reviews (see data.php).
 *   yf_reviews_summary( $args )  { average, count, total, by_source }.
 *   yf_reviews_google()          the owner-typed Google rating, or null.
 *   yf_reviews_sources()         source key => label.
 * Section "reviews" (template-parts/sections/reviews.php, overridable by a
 * template through yf_part). Optional email "review_request".
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_REVIEWS_DIR', __DIR__ . '/' );

require YF_REVIEWS_DIR . 'data.php';
require YF_REVIEWS_DIR . 'section.php';
require YF_REVIEWS_DIR . 'mail.php';

if ( is_admin() ) {
	require YF_REVIEWS_DIR . 'admin.php';
}
