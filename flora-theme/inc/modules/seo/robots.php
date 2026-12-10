<?php
/**
 * The virtual robots.txt: keeps crawlers out of wp-admin, the cart,
 * checkout and account pages (every language), add-to-cart links, search
 * results and filtered or sorted shop listings; lists the sitemap; can turn
 * away crawlers that collect pages for model training. Extra lines, or a
 * whole custom file, come from Flora Admin › SEO › Robots.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Crawlers that collect pages for model training (blocking them does not change search results).
 *
 * @return string[]
 */
function yf_seo_training_bots() {
	return array( 'GPTBot', 'CCBot', 'Google-Extended', 'Applebot-Extended', 'ClaudeBot', 'anthropic-ai', 'Bytespider', 'meta-externalagent', 'cohere-training-data-crawler', 'Diffbot', 'Omgilibot' );
}

/**
 * The robots.txt the module writes.
 *
 * @return string
 */
function yf_seo_robots_default() {
	$lines = array( 'User-agent: *', 'Disallow: /wp-admin/', 'Allow: /wp-admin/admin-ajax.php' );
	$paths = array();
	foreach ( yf_seo_private_pages() as $id ) {
		foreach ( yf_seo_langs() as $lang ) {
			$p = (string) wp_parse_url( yf_seo_post_url( $id, $lang ), PHP_URL_PATH );
			if ( '' !== $p && '/' !== $p ) {
				$paths[] = $p;
			}
		}
	}
	foreach ( array_unique( $paths ) as $p ) {
		$lines[] = 'Disallow: ' . $p;
	}
	if ( yf_wc() ) {
		$lines[] = 'Disallow: /*?add-to-cart=';
		$lines[] = 'Disallow: /*&add-to-cart=';
		$lines[] = 'Disallow: /*?remove_item=';
		$lines[] = 'Disallow: /*?wc-ajax=';
	}
	$lines[] = 'Disallow: /?s=';
	$lines[] = 'Disallow: /*?s=';
	$lines[] = 'Disallow: /search/';
	$lines[] = 'Disallow: /*?replytocom=';
	if ( yf_opt( 'seo.robots_filters', true ) ) {
		foreach ( array( 'orderby', 'min_price', 'max_price', 'rating_filter', 'filter_', 'query_type_' ) as $arg ) {
			$lines[] = 'Disallow: /*?' . $arg;
			$lines[] = 'Disallow: /*&' . $arg;
		}
	}
	$extra = trim( wp_strip_all_tags( (string) yf_opt( 'seo.robots_extra', '' ) ) );
	if ( '' !== $extra ) {
		$lines[] = '';
		$lines[] = $extra;
	}
	$out = implode( "\n", $lines ) . "\n";
	if ( yf_opt( 'seo.robots_training', false ) ) {
		$out .= "\n# Crawlers that collect pages for model training. Search engines and assistants stay welcome.\n";
		foreach ( yf_seo_training_bots() as $bot ) {
			$out .= "User-agent: {$bot}\nDisallow: /\n\n";
		}
	}
	if ( yf_opt( 'seo.sitemap', true ) ) {
		$out = rtrim( $out ) . "\n\nSitemap: " . esc_url_raw( home_url( '/sitemap_index.xml' ) ) . "\n";
	}
	return $out;
}

/**
 * The robots.txt as served.
 *
 * @return string
 */
function yf_seo_robots_text() {
	if ( yf_opt( 'seo.robots_override', false ) && '' !== trim( (string) yf_opt( 'seo.robots_custom', '' ) ) ) {
		$out = trim( wp_strip_all_tags( (string) yf_opt( 'seo.robots_custom', '' ) ) ) . "\n";
	} else {
		$out = yf_seo_robots_default();
	}
	/**
	 * The robots.txt text.
	 *
	 * @param string $out Text.
	 */
	return (string) apply_filters( 'yf_seo_robots_txt', $out );
}

/**
 * robots.txt filter.
 *
 * @param string $output    WordPress's text.
 * @param bool   $is_public Whether the site is public.
 * @return string
 */
function yf_seo_robots_txt( $output, $is_public ) {
	if ( ! $is_public ) {
		return $output; // "Discourage search engines" stays in charge.
	}
	return yf_seo_robots_text();
}

/**
 * Is there a real robots.txt file that hides the virtual one?
 *
 * @return bool
 */
function yf_seo_robots_file_exists() {
	return file_exists( ABSPATH . 'robots.txt' );
}

add_action(
	'after_setup_theme',
	function () {
		if ( yf_seo_on() ) {
			add_filter( 'robots_txt', 'yf_seo_robots_txt', 99, 2 );
		}
	},
	20
);
