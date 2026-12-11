<?php
/**
 * Addresses: the language prefix on every internal link (home_url), yf_url(),
 * translated slugs in links and in incoming requests, and yf_lang_urls().
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/* ------------------------------------------------------------- addresses */

/**
 * The language links are being built for (the request's, unless code asks
 * for another one with yf_i18n_with_lang()).
 *
 * @param string|null $push Push a language; false pops.
 * @return string
 */
function yf_i18n_link_lang( $push = null ) {
	static $stack = array();
	if ( false === $push ) {
		array_pop( $stack );
	} elseif ( null !== $push ) {
		$stack[] = (string) $push;
	}
	return $stack ? (string) end( $stack ) : yf_lang();
}

/**
 * Runs a callback while links are built in another language.
 *
 * @param string   $lang Language.
 * @param callable $fn   Callback.
 * @return mixed The callback's result.
 */
function yf_i18n_with_lang( $lang, callable $fn ) {
	yf_i18n_link_lang( $lang );
	try {
		return $fn();
	} finally {
		yf_i18n_link_lang( false );
	}
}

/**
 * Are links built in a language now? On the front end, and while code writes
 * in a customer's language (emails sent from wp-admin).
 *
 * @return bool
 */
function yf_i18n_links_live() {
	return yf_i18n_scope() || ( function_exists( 'yf_i18n_switched' ) && yf_i18n_switched() );
}

/**
 * Paths that never get a language prefix.
 *
 * @param string $path Path given to home_url().
 * @return bool
 */
function yf_i18n_skip_path( $path ) {
	$p    = ltrim( (string) $path, '/' );
	$skip = '' !== $p && (bool) preg_match( '#^(?:wp-json|wc-api|wp-admin|wp-content|wp-includes|wp-login\.php|wp-cron\.php|xmlrpc\.php|wp-sitemap|robots\.txt|favicon\.ico|[^?]*sitemap[^/?]*\.(?:xml|xsl)|\?(?:.*&)?(?:rest_route|wc-api|sitemap)=)#i', $p );
	/**
	 * Filters whether a home_url() path stays without language prefix.
	 *
	 * @param bool   $skip True to leave the address alone.
	 * @param string $path The path.
	 */
	return (bool) apply_filters( 'yf_i18n_skip_path', $skip, $path );
}

/**
 * Removes the language from an address of this site.
 *
 * @param string $url Address.
 * @return string
 */
function yf_i18n_strip( $url ) {
	$url = (string) $url;
	if ( false !== strpos( $url, 'lang=' ) ) {
		$url = remove_query_arg( 'lang', $url );
	}
	if ( ! yf_i18n_pretty() ) {
		return $url;
	}
	return yf_i18n_rebuild_path(
		$url,
		function ( $rest ) {
			if ( preg_match( '#^/([a-z]{2})(/.*|)$#i', $rest, $m ) && in_array( strtolower( $m[1] ), yf_i18n_prefixed_codes(), true ) ) {
				return '' === $m[2] ? '/' : $m[2];
			}
			return $rest;
		}
	);
}

/**
 * Adds a language to an address of this site that has none.
 *
 * @param string $url  Address.
 * @param string $lang Language.
 * @return string
 */
function yf_i18n_add_prefix( $url, $lang ) {
	if ( $lang === yf_default_lang() ) {
		return $url;
	}
	if ( ! yf_i18n_pretty() ) {
		return add_query_arg( 'lang', $lang, $url );
	}
	return yf_i18n_rebuild_path(
		$url,
		function ( $rest ) use ( $lang ) {
			if ( preg_match( '#^/([a-z]{2})(?:/|$)#i', $rest, $m ) && in_array( strtolower( $m[1] ), yf_i18n_prefixed_codes(), true ) ) {
				return $rest; // Already has a language.
			}
			return '/' . $lang . $rest;
		}
	);
}

/**
 * Rewrites the part of an address's path after the home folder.
 *
 * @param string   $url Address (absolute, protocol-relative or root-relative).
 * @param callable $fn  fn( string $rest ): string, $rest is '' or starts with '/'.
 * @return string
 */
function yf_i18n_rebuild_path( $url, callable $fn ) {
	$parts = wp_parse_url( $url );
	if ( ! is_array( $parts ) ) {
		return $url;
	}
	if ( ! empty( $parts['host'] ) && strtolower( $parts['host'] ) !== yf_i18n_home_host() ) {
		return $url;
	}
	if ( empty( $parts['host'] ) && ( '' === $url || '/' !== $url[0] ) ) {
		return $url; // Relative to the current page: leave it.
	}
	$path = isset( $parts['path'] ) ? $parts['path'] : '';
	$hp   = yf_i18n_home_path();
	if ( '' !== $hp && 0 !== strpos( $path . '/', $hp . '/' ) ) {
		return $url;
	}
	$rest    = (string) substr( $path, strlen( $hp ) );
	$newrest = $fn( $rest );
	if ( $newrest === $rest ) {
		return $url;
	}
	$out = '';
	if ( ! empty( $parts['host'] ) ) {
		$out  = ! empty( $parts['scheme'] ) ? $parts['scheme'] . '://' : '//';
		$out .= ! empty( $parts['user'] ) ? $parts['user'] . ( isset( $parts['pass'] ) ? ':' . $parts['pass'] : '' ) . '@' : '';
		$out .= $parts['host'] . ( ! empty( $parts['port'] ) ? ':' . $parts['port'] : '' );
	}
	$out .= $hp . $newrest;
	if ( isset( $parts['query'] ) ) {
		$out .= '?' . $parts['query'];
	}
	if ( isset( $parts['fragment'] ) ) {
		$out .= '#' . $parts['fragment'];
	}
	return $out;
}

/**
 * The same address in another language (adds, swaps or removes the prefix).
 * Slugs are kept; use yf_lang_urls() for the current page with translated slugs.
 *
 * @param string      $url  Address on this site.
 * @param string|null $lang Language; current when null.
 * @return string
 */
function yf_url( $url, $lang = null ) {
	$lang = null === $lang ? yf_lang() : (string) $lang;
	if ( ! in_array( $lang, yf_i18n_codes(), true ) ) {
		$lang = yf_default_lang();
	}
	return yf_i18n_add_prefix( yf_i18n_strip( (string) $url ), $lang );
}

/**
 * home_url(): adds the language of the links being built.
 *
 * @param string      $url     Address.
 * @param string      $path    Path asked for.
 * @param string|null $scheme  Scheme asked for.
 * @param int|null    $blog_id Site.
 * @return string
 */
function yf_i18n_filter_home_url( $url, $path, $scheme, $blog_id ) {
	if ( 'rest' === $scheme || ! yf_i18n_links_live() ) {
		return $url;
	}
	$lang = yf_i18n_link_lang();
	if ( $lang === yf_default_lang() || ( $blog_id && is_multisite() && (int) $blog_id !== get_current_blog_id() ) || yf_i18n_skip_path( $path ) ) {
		return $url;
	}
	return yf_i18n_add_prefix( $url, $lang );
}
add_filter( 'home_url', 'yf_i18n_filter_home_url', 10, 4 );

/* --------------------------------------------------------- translated slugs */

/**
 * Map of translated slug => original slug for a language (posts and terms).
 *
 * @param string $lang Language.
 * @return array<string,string>
 */
function yf_i18n_slug_map( $lang ) {
	static $cache = array();
	if ( isset( $cache[ $lang ] ) ) {
		return $cache[ $lang ];
	}
	$key = 'yf_i18n_slugs_' . $lang;
	$map = get_transient( $key );
	if ( ! is_array( $map ) ) {
		global $wpdb;
		$map  = array();
		$mk   = '_yf_tr_' . $lang . '_slug';
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT m.meta_value AS tr, p.post_name AS orig FROM {$wpdb->postmeta} m INNER JOIN {$wpdb->posts} p ON p.ID = m.post_id WHERE m.meta_key = %s AND m.meta_value <> '' AND p.post_status IN ('publish','private') ORDER BY p.ID ASC", $mk ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( (array) $rows as $r ) {
			$tr = strtolower( (string) $r->tr );
			if ( '' !== $r->orig && $tr !== $r->orig && ! isset( $map[ $tr ] ) ) {
				$map[ $tr ] = (string) $r->orig;
			}
		}
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT m.meta_value AS tr, t.slug AS orig FROM {$wpdb->termmeta} m INNER JOIN {$wpdb->terms} t ON t.term_id = m.term_id WHERE m.meta_key = %s AND m.meta_value <> '' ORDER BY t.term_id ASC", $mk ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( (array) $rows as $r ) {
			$tr = strtolower( (string) $r->tr );
			if ( '' !== $r->orig && $tr !== $r->orig && ! isset( $map[ $tr ] ) ) {
				$map[ $tr ] = (string) $r->orig;
			}
		}
		set_transient( $key, $map, 12 * HOUR_IN_SECONDS );
	}
	$cache[ $lang ] = $map;
	return $map;
}

/**
 * Forgets the slug maps (after a translation or a slug changes).
 */
function yf_i18n_flush_slugs() {
	foreach ( array_keys( yf_all_langs() ) as $code ) {
		delete_transient( 'yf_i18n_slugs_' . $code );
	}
}

/**
 * Flushes the slug maps when an original slug changes or an object goes away.
 *
 * @param int     $post_id Post.
 * @param WP_Post $after   After.
 * @param WP_Post $before  Before.
 */
function yf_i18n_post_updated( $post_id, $after, $before ) {
	if ( $after->post_name !== $before->post_name || $after->post_status !== $before->post_status ) {
		yf_i18n_flush_slugs();
	}
}
add_action( 'post_updated', 'yf_i18n_post_updated', 10, 3 );
add_action( 'deleted_post', 'yf_i18n_flush_slugs' );
add_action( 'edited_term', 'yf_i18n_flush_slugs' );
add_action( 'delete_term', 'yf_i18n_flush_slugs' );

/**
 * While WordPress parses the request, turn translated slugs back into the
 * original ones (the address is put back right after, in parse_request).
 *
 * @param bool $do Parse the request.
 * @return bool
 */
function yf_i18n_do_parse_request( $do ) {
	if ( ! $do || ! yf_i18n_scope() || ! yf_i18n_pretty() || yf_lang() === yf_default_lang() ) {
		return $do;
	}
	$map = yf_i18n_slug_map( yf_lang() );
	if ( ! $map ) {
		return $do;
	}
	$uri  = yf_i18n_request_uri();
	$qpos = strpos( $uri, '?' );
	$path = false === $qpos ? $uri : substr( $uri, 0, $qpos );
	$segs = explode( '/', $path );
	$hit  = false;
	foreach ( $segs as $i => $seg ) {
		$k = strtolower( $seg );
		if ( '' !== $k && isset( $map[ $k ] ) ) {
			$segs[ $i ] = $map[ $k ];
			$hit        = true;
		}
	}
	if ( $hit ) {
		$GLOBALS['yf_i18n_real_uri'] = $_SERVER['REQUEST_URI']; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized,WordPress.Security.ValidatedSanitizedInput.InputNotValidated -- stored to be put back unchanged.
		$_SERVER['REQUEST_URI']      = implode( '/', $segs ) . ( false === $qpos ? '' : substr( $uri, $qpos ) );
		// Servers that pass PATH_INFO (PHP's own server, some FastCGI set-ups)
		// have WordPress read the path from there instead: translate it too.
		if ( ! empty( $_SERVER['PATH_INFO'] ) ) {
			$GLOBALS['yf_i18n_real_pathinfo'] = $_SERVER['PATH_INFO']; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized,WordPress.Security.ValidatedSanitizedInput.InputNotValidated -- stored to be put back unchanged.
			$pi                               = explode( '/', (string) $_SERVER['PATH_INFO'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized,WordPress.Security.ValidatedSanitizedInput.InputNotValidated -- only mapped through the slug table.
			foreach ( $pi as $i => $seg ) {
				$k = strtolower( rawurlencode( rawurldecode( $seg ) ) );
				if ( '' !== $seg && ( isset( $map[ strtolower( $seg ) ] ) || isset( $map[ $k ] ) ) ) {
					$pi[ $i ] = isset( $map[ strtolower( $seg ) ] ) ? $map[ strtolower( $seg ) ] : $map[ $k ];
				}
			}
			$_SERVER['PATH_INFO'] = implode( '/', $pi );
		}
	}
	return $do;
}
add_filter( 'do_parse_request', 'yf_i18n_do_parse_request', 1 );

/**
 * Puts the real address back once the request is parsed.
 */
function yf_i18n_parse_request_done() {
	if ( isset( $GLOBALS['yf_i18n_real_uri'] ) ) {
		$_SERVER['REQUEST_URI'] = $GLOBALS['yf_i18n_real_uri'];
		unset( $GLOBALS['yf_i18n_real_uri'] );
	}
	if ( isset( $GLOBALS['yf_i18n_real_pathinfo'] ) ) {
		$_SERVER['PATH_INFO'] = $GLOBALS['yf_i18n_real_pathinfo'];
		unset( $GLOBALS['yf_i18n_real_pathinfo'] );
	}
}
add_action( 'parse_request', 'yf_i18n_parse_request_done', 0 );

/**
 * A post's or term's slug in a language ('' when not translated).
 *
 * @param string $kind post|term.
 * @param int    $id   Object id.
 * @param string $lang Language.
 * @return string
 */
function yf_i18n_slug( $kind, $id, $lang ) {
	if ( $lang === yf_default_lang() ) {
		return '';
	}
	$k = '_yf_tr_' . $lang . '_slug';
	return (string) ( 'term' === $kind ? get_term_meta( (int) $id, $k, true ) : get_post_meta( (int) $id, $k, true ) );
}

/**
 * Replaces one path segment (the last one equal to $from) of an address.
 *
 * @param string $url  Address.
 * @param string $from Original slug.
 * @param string $to   Translated slug.
 * @return string
 */
function yf_i18n_swap_segment( $url, $from, $to ) {
	if ( '' === (string) $from || '' === (string) $to || $from === $to ) {
		return $url;
	}
	return yf_i18n_rebuild_path(
		$url,
		function ( $rest ) use ( $from, $to ) {
			$segs = explode( '/', $rest );
			for ( $i = count( $segs ) - 1; $i >= 0; $i-- ) {
				if ( strtolower( $segs[ $i ] ) === strtolower( $from ) ) {
					$segs[ $i ] = $to;
					break;
				}
			}
			return implode( '/', $segs );
		}
	);
}

/**
 * Translated slug in post and product links.
 *
 * @param string      $link      Link.
 * @param WP_Post|int $post      Post.
 * @param bool        $leavename Placeholder kept.
 * @return string
 */
function yf_i18n_filter_post_link( $link, $post, $leavename = false ) {
	if ( $leavename || ! yf_i18n_pretty() || ! yf_i18n_links_live() ) {
		return $link;
	}
	$lang = yf_i18n_link_lang();
	$post = get_post( $post );
	if ( ! $post || $lang === yf_default_lang() ) {
		return $link;
	}
	return yf_i18n_swap_segment( $link, $post->post_name, yf_i18n_slug( 'post', $post->ID, $lang ) );
}
add_filter( 'post_link', 'yf_i18n_filter_post_link', 10, 3 );
add_filter( 'post_type_link', 'yf_i18n_filter_post_link', 10, 3 );

/**
 * Translated slugs (the page's and its parents') in page links.
 *
 * @param string $link    Link.
 * @param int    $post_id Page.
 * @param bool   $sample  Sample permalink.
 * @return string
 */
function yf_i18n_filter_page_link( $link, $post_id, $sample = false ) {
	if ( $sample || ! yf_i18n_pretty() || ! yf_i18n_links_live() ) {
		return $link;
	}
	$lang = yf_i18n_link_lang();
	if ( $lang === yf_default_lang() ) {
		return $link;
	}
	foreach ( array_merge( array( (int) $post_id ), get_post_ancestors( (int) $post_id ) ) as $pid ) {
		$p = get_post( $pid );
		if ( $p ) {
			$link = yf_i18n_swap_segment( $link, $p->post_name, yf_i18n_slug( 'post', $pid, $lang ) );
		}
	}
	return $link;
}
add_filter( 'page_link', 'yf_i18n_filter_page_link', 10, 3 );

/**
 * Translated slugs in term links (the term's and its parents').
 *
 * @param string  $link     Link.
 * @param WP_Term $term     Term.
 * @param string  $taxonomy Taxonomy.
 * @return string
 */
function yf_i18n_filter_term_link( $link, $term, $taxonomy ) {
	if ( ! yf_i18n_pretty() || ! yf_i18n_links_live() ) {
		return $link;
	}
	$lang = yf_i18n_link_lang();
	if ( $lang === yf_default_lang() || ! $term instanceof WP_Term ) {
		return $link;
	}
	$ids = array_merge( array( $term->term_id ), get_ancestors( $term->term_id, $taxonomy, 'taxonomy' ) );
	foreach ( $ids as $tid ) {
		$tr = yf_i18n_slug( 'term', $tid, $lang );
		if ( '' === $tr ) {
			continue;
		}
		$orig = (int) $tid === (int) $term->term_id ? $term->slug : (string) get_term_field( 'slug', $tid, $taxonomy, 'raw' );
		$link = yf_i18n_swap_segment( $link, $orig, $tr );
	}
	return $link;
}
add_filter( 'term_link', 'yf_i18n_filter_term_link', 10, 3 );

/**
 * The shop archive link uses the shop page's translated slug.
 *
 * @param string $link      Link.
 * @param string $post_type Post type.
 * @return string
 */
function yf_i18n_filter_archive_link( $link, $post_type ) {
	if ( 'product' !== $post_type || ! function_exists( 'wc_get_page_id' ) || ! yf_i18n_pretty() || ! yf_i18n_links_live() ) {
		return $link;
	}
	$lang = yf_i18n_link_lang();
	$shop = wc_get_page_id( 'shop' );
	if ( $lang === yf_default_lang() || $shop <= 0 ) {
		return $link;
	}
	$p = get_post( $shop );
	return $p ? yf_i18n_swap_segment( $link, $p->post_name, yf_i18n_slug( 'post', $shop, $lang ) ) : $link;
}
add_filter( 'post_type_archive_link', 'yf_i18n_filter_archive_link', 10, 2 );

/* -------------------------------------------------------- the current page */

/**
 * The address of the current request (real, with its language).
 *
 * @return string
 */
function yf_i18n_current_url() {
	$host = isset( $_SERVER['HTTP_HOST'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_HOST'] ) ) : (string) wp_parse_url( yf_i18n_home(), PHP_URL_HOST );
	$uri  = isset( $GLOBALS['yf_i18n_real_uri'] ) ? (string) $GLOBALS['yf_i18n_real_uri'] : yf_i18n_request_uri();
	return ( is_ssl() ? 'https://' : 'http://' ) . $host . $uri;
}

/**
 * Query arguments that never travel to another language's address.
 *
 * @return string[]
 */
function yf_i18n_junk_args() {
	return array( 'lang', 'add-to-cart', 'added-to-cart', 'removed_item', 'undo_item', '_wpnonce', 'wc-ajax', 'currency', 'customize_changeset_uuid', 'preview_nonce' );
}

/**
 * code => address of the current page in every language (for hreflang and the
 * switcher). Singular pages, terms and the shop use the translated slugs.
 *
 * @param array $args 'query' (bool, default true): keep the current query string.
 * @return array<string,string>
 */
function yf_lang_urls( $args = array() ) {
	$args = wp_parse_args( $args, array( 'query' => true ) );
	$ck   = $args['query'] ? 'q' : 'n';
	static $cache = array();
	if ( isset( $cache[ $ck ] ) && did_action( 'wp' ) ) {
		return $cache[ $ck ];
	}
	$current = yf_i18n_current_url();
	$query   = array();
	if ( $args['query'] ) {
		$qs = (string) wp_parse_url( $current, PHP_URL_QUERY );
		if ( '' !== $qs ) {
			parse_str( $qs, $query );
			$query = array_diff_key( $query, array_flip( yf_i18n_junk_args() ) );
		}
	}
	$base = (string) strtok( $current, '?' );
	$out  = array();
	foreach ( yf_i18n_codes() as $code ) {
		$url = did_action( 'wp' ) ? yf_i18n_with_lang( $code, 'yf_i18n_page_link_now' ) : '';
		if ( '' === $url ) {
			$url = yf_url( $base, $code );
		}
		$out[ $code ] = $query ? add_query_arg( urlencode_deep( $query ), $url ) : $url;
	}
	/**
	 * Filters the addresses of the current page per language.
	 *
	 * @param array $out code => url.
	 */
	$out = (array) apply_filters( 'yf_lang_urls', $out );
	if ( did_action( 'wp' ) ) {
		$cache[ $ck ] = $out;
	}
	return $out;
}

/**
 * The current page's address, built with the link language in effect ('' when unknown).
 *
 * @return string
 */
function yf_i18n_page_link_now() {
	global $wp_rewrite;
	$url = '';
	$obj = function_exists( 'yf_i18n_original_object' ) ? yf_i18n_original_object() : get_queried_object();
	if ( is_front_page() ) {
		$url = home_url( '/' );
	} elseif ( function_exists( 'is_shop' ) && is_shop() ) {
		$url = get_post_type_archive_link( 'product' );
	} elseif ( is_singular() && $obj instanceof WP_Post ) {
		$url = get_permalink( $obj );
		if ( function_exists( 'is_wc_endpoint_url' ) && is_wc_endpoint_url() && function_exists( 'wc_get_endpoint_url' ) ) {
			$ep = WC()->query->get_current_endpoint();
			if ( $ep ) {
				$url = wc_get_endpoint_url( $ep, (string) get_query_var( $ep ), $url );
			}
		}
	} elseif ( ( is_category() || is_tag() || is_tax() ) && $obj instanceof WP_Term ) {
		$url = get_term_link( $obj );
	} elseif ( is_post_type_archive() ) {
		$pt  = get_query_var( 'post_type' );
		$url = get_post_type_archive_link( is_array( $pt ) ? reset( $pt ) : $pt );
	} elseif ( is_home() ) {
		$pfp = (int) get_option( 'page_for_posts' );
		$url = $pfp ? get_permalink( $pfp ) : home_url( '/' );
	} elseif ( is_search() ) {
		$url = home_url( '/' );
	}
	if ( is_wp_error( $url ) || ! $url ) {
		return '';
	}
	$paged = (int) get_query_var( 'paged' );
	if ( $paged > 1 && ! is_singular() ) {
		$url = yf_i18n_pretty() && $wp_rewrite instanceof WP_Rewrite
			? user_trailingslashit( trailingslashit( strtok( $url, '?' ) ) . $wp_rewrite->pagination_base . '/' . $paged, 'paged' )
			: add_query_arg( 'paged', $paged, $url );
	}
	return (string) $url;
}
