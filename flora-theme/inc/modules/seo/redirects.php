<?php
/**
 * Redirects and the 404 log.
 *
 * Redirects live in {prefix}yf_redirects (source, target, code 301/302/307/
 * 410, regex, hits, last hit). Exact sources are found through a small
 * autoloaded map of hashes, so ordinary pages run no query at all; a row is
 * read only when the address matches. Regex sources are matched against the
 * path ("^/old-shop/(.*)$" → "/shop/$1").
 *
 * When a published product, page or post (or a category) changes its
 * address, in any language, a 301 from the old address is added; earlier
 * redirects to the old address are pointed to the new one (no chains), and
 * a redirect that would now loop is removed. Automatic redirects only fire
 * when nothing lives at the old address any more.
 *
 * Missing addresses are counted in {prefix}yf_404 (one row per address),
 * to be redirected from Flora Admin › SEO › 404 log.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Redirect codes.
 *
 * @return array<int,string>
 */
function yf_seo_redirect_codes() {
	return array(
		301 => __( '301 Moved permanently', 'yalla-flora' ),
		302 => __( '302 Found (temporary)', 'yalla-flora' ),
		307 => __( '307 Temporary redirect', 'yalla-flora' ),
		410 => __( '410 Gone (deleted on purpose)', 'yalla-flora' ),
	);
}

/**
 * Table names.
 *
 * @param string $which redirects | 404.
 * @return string
 */
function yf_seo_table( $which ) {
	global $wpdb;
	return $wpdb->prefix . ( '404' === $which ? 'yf_404' : 'yf_redirects' );
}

/**
 * Creates or updates the tables.
 */
function yf_seo_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$cs = $wpdb->get_charset_collate();
	$r  = yf_seo_table( 'redirects' );
	$n  = yf_seo_table( '404' );
	dbDelta(
		"CREATE TABLE {$r} (
id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
source varchar(500) NOT NULL,
target text NOT NULL,
code smallint(3) unsigned NOT NULL DEFAULT 301,
is_regex tinyint(1) NOT NULL DEFAULT 0,
is_auto tinyint(1) NOT NULL DEFAULT 0,
hits bigint(20) unsigned NOT NULL DEFAULT 0,
last_hit datetime NULL DEFAULT NULL,
created datetime NOT NULL,
PRIMARY KEY  (id),
KEY source (source(191))
) {$cs};"
	);
	dbDelta(
		"CREATE TABLE {$n} (
id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
path_hash char(32) NOT NULL,
path varchar(500) NOT NULL,
hits bigint(20) unsigned NOT NULL DEFAULT 1,
first_seen datetime NOT NULL,
last_seen datetime NOT NULL,
referrer varchar(500) NOT NULL DEFAULT '',
agent varchar(255) NOT NULL DEFAULT '',
PRIMARY KEY  (id),
UNIQUE KEY path_hash (path_hash),
KEY last_seen (last_seen),
KEY hits (hits)
) {$cs};"
	);
	update_option( 'yf_db_version_seo', YF_SEO_DB, true );
	yf_seo_redirect_rebuild_map();
}
add_action( 'after_switch_theme', 'yf_seo_install' );

/**
 * Installs the tables once per version.
 */
function yf_seo_maybe_install() {
	if ( YF_SEO_DB !== get_option( 'yf_db_version_seo' ) ) {
		yf_seo_install();
	}
}
add_action( 'init', 'yf_seo_maybe_install', 5 );

/* --------------------------------------------------------------- matching */

/**
 * Normalises an address or path for matching: relative to the site,
 * decoded, lower case, no trailing slash; the query kept when asked.
 *
 * @param string $url        Address or path.
 * @param bool   $keep_query Keep "?a=b".
 * @return string
 */
function yf_seo_redirect_norm( $url, $keep_query = true ) {
	$url  = trim( (string) $url );
	$path = (string) wp_parse_url( $url, PHP_URL_PATH );
	$qs   = $keep_query ? (string) wp_parse_url( $url, PHP_URL_QUERY ) : '';
	$home = rtrim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );
	$path = rawurldecode( $path );
	if ( '' !== $home && 0 === strpos( $path, $home . '/' ) ) {
		$path = substr( $path, strlen( $home ) );
	} elseif ( $path === $home ) {
		$path = '/';
	}
	$path = '/' . trim( mb_strtolower( $path ), '/' );
	return '' !== $qs ? $path . '?' . mb_strtolower( rawurldecode( $qs ) ) : $path;
}

/**
 * Short hash of a normalised source (the map key).
 *
 * @param string $norm Normalised source.
 * @return string
 */
function yf_seo_redirect_hash( $norm ) {
	return substr( md5( (string) $norm ), 0, 12 );
}

/**
 * Rebuilds the autoloaded lookup map.
 */
function yf_seo_redirect_rebuild_map() {
	global $wpdb;
	$t    = yf_seo_table( 'redirects' );
	$rows = $wpdb->get_results( "SELECT id, source, is_regex FROM {$t} ORDER BY id ASC" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	$map  = array(
		'x' => array(),
		'r' => array(),
	);
	foreach ( (array) $rows as $r ) {
		if ( (int) $r->is_regex ) {
			$map['r'][] = array( (int) $r->id, (string) $r->source );
		} else {
			$map['x'][ yf_seo_redirect_hash( $r->source ) ] = (int) $r->id;
		}
	}
	update_option( 'yf_seo_redirect_map', $map, true );
}

/**
 * The lookup map.
 *
 * @return array{x:array<string,int>,r:array}
 */
function yf_seo_redirect_map() {
	$m = get_option( 'yf_seo_redirect_map', array() );
	return is_array( $m ) && isset( $m['x'], $m['r'] ) ? $m : array(
		'x' => array(),
		'r' => array(),
	);
}

/**
 * Is a regex usable?
 *
 * @param string $pattern Pattern (without delimiters).
 * @return bool
 */
function yf_seo_regex_ok( $pattern ) {
	if ( '' === (string) $pattern || strlen( (string) $pattern ) > 400 ) {
		return false;
	}
	set_error_handler( '__return_true' ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_set_error_handler -- checking a pattern.
	$ok = false !== preg_match( yf_seo_regex_wrap( $pattern ), '' );
	restore_error_handler();
	return $ok;
}

/**
 * A pattern with delimiters and flags.
 *
 * @param string $pattern Pattern.
 * @return string
 */
function yf_seo_regex_wrap( $pattern ) {
	return '#' . str_replace( '#', '\#', (string) $pattern ) . '#iu';
}

/**
 * The redirect for a request.
 *
 * @param string $uri Request URI (path and query).
 * @return array|null [ row, target ].
 */
function yf_seo_redirect_match( $uri ) {
	global $wpdb;
	$map = yf_seo_redirect_map();
	if ( ! $map['x'] && ! $map['r'] ) {
		return null;
	}
	$t     = yf_seo_table( 'redirects' );
	$plain = yf_seo_redirect_norm( $uri, false );
	$full  = yf_seo_redirect_norm( $uri, true );
	foreach ( array_unique( array( $full, $plain ) ) as $key ) {
		$h = yf_seo_redirect_hash( $key );
		if ( isset( $map['x'][ $h ] ) ) {
			$row = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$t} WHERE id = %d", (int) $map['x'][ $h ] ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
			if ( $row && $row->source === $key ) {
				return array( $row, (string) $row->target );
			}
		}
	}
	if ( $map['r'] ) {
		$path = rawurldecode( (string) wp_parse_url( $uri, PHP_URL_PATH ) );
		$home = rtrim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );
		if ( '' !== $home && 0 === strpos( $path, $home . '/' ) ) {
			$path = substr( $path, strlen( $home ) );
		}
		foreach ( $map['r'] as $r ) {
			$re = yf_seo_regex_wrap( $r[1] );
			if ( @preg_match( $re, $path ) ) { // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- checked on save; never break a page for a bad pattern.
				$row = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$t} WHERE id = %d", (int) $r[0] ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
				if ( $row ) {
					$to = '' !== (string) $row->target ? (string) @preg_replace( $re, (string) $row->target, $path ) : ''; // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
					return array( $row, $to );
				}
			}
		}
	}
	return null;
}

/**
 * Sends the visitor on when the address has a redirect.
 */
function yf_seo_redirect_apply() {
	if ( is_admin() || ! isset( $_SERVER['REQUEST_URI'] ) || is_preview() ) {
		return;
	}
	$uri = (string) wp_unslash( $_SERVER['REQUEST_URI'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- matched, never printed.
	$hit = yf_seo_redirect_match( $uri );
	if ( ! $hit ) {
		return;
	}
	list( $row, $to ) = $hit;
	if ( (int) $row->is_auto && ! is_404() ) {
		return; // Something lives at the old address again.
	}
	global $wpdb;
	$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_seo_table( 'redirects' ) . ' SET hits = hits + 1, last_hit = %s WHERE id = %d', current_time( 'mysql', true ), (int) $row->id ) ); // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared,WordPress.DB.DirectDatabaseQuery
	$code = (int) $row->code;
	if ( 410 === $code ) {
		status_header( 410 );
		nocache_headers();
		header( 'X-Robots-Tag: noindex', true );
		$GLOBALS['wp_query']->set_404();
		$tpl = get_404_template();
		status_header( 410 );
		if ( $tpl ) {
			include $tpl;
		} else {
			echo '<!doctype html><title>410</title><p>' . esc_html__( 'This page is gone.', 'yalla-flora' ) . '</p>';
		}
		exit;
	}
	$url = 0 === strpos( $to, '/' ) && 0 !== strpos( $to, '//' ) ? home_url( $to ) : $to;
	if ( '' === $url || ! preg_match( '#^https?://#i', $url ) ) {
		return;
	}
	$qs = (string) wp_parse_url( $uri, PHP_URL_QUERY );
	if ( '' !== $qs && false === strpos( $url, '?' ) && false === strpos( (string) $row->source, '?' ) ) {
		$url .= '?' . $qs; // Campaign tags travel with the visitor.
	}
	if ( yf_seo_redirect_norm( $url ) === yf_seo_redirect_norm( $uri ) && (string) wp_parse_url( $url, PHP_URL_HOST ) === (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) {
		return; // Never loop.
	}
	wp_redirect( esc_url_raw( $url ), in_array( $code, array( 301, 302, 307, 308 ), true ) ? $code : 301, 'Yalla Flora' ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- targets are set by administrators and may be other sites.
	exit;
}

/* ------------------------------------------------------------------ CRUD */

/**
 * Adds a redirect, or updates the one with the same source.
 *
 * @param string $source Source address or path (or regex).
 * @param string $target Target address or path ('' for 410).
 * @param int    $code   301 | 302 | 307 | 410.
 * @param array  $args   regex (bool), auto (bool), id (int: the row to update).
 * @return int|WP_Error Row ID.
 */
function yf_seo_redirect_add( $source, $target, $code = 301, $args = array() ) {
	global $wpdb;
	$a     = wp_parse_args(
		(array) $args,
		array(
			'regex' => false,
			'auto'  => false,
			'id'    => 0,
		)
	);
	$t     = yf_seo_table( 'redirects' );
	$code  = array_key_exists( (int) $code, yf_seo_redirect_codes() ) ? (int) $code : 301;
	$regex = (bool) $a['regex'];
	$src   = $regex ? trim( (string) $source ) : yf_seo_redirect_norm( $source );
	$to    = 410 === $code ? '' : trim( (string) $target );
	if ( '' === $src ) {
		return new WP_Error( 'yf_seo_source', __( 'Enter the old address.', 'yalla-flora' ) );
	}
	if ( $regex && ! yf_seo_regex_ok( $src ) ) {
		return new WP_Error( 'yf_seo_regex', __( 'This regular expression is not valid.', 'yalla-flora' ) );
	}
	if ( 410 !== $code && '' === $to ) {
		return new WP_Error( 'yf_seo_target', __( 'Enter the new address.', 'yalla-flora' ) );
	}
	if ( '' !== $to ) {
		if ( preg_match( '#^https?://#i', $to ) ) {
			$to = esc_url_raw( $to, array( 'http', 'https' ) );
		} else {
			$to = '/' . ltrim( (string) preg_replace( '/[\s<>"\'\\\\]+/', '', $to ), '/' );
		}
		if ( '' === $to ) {
			return new WP_Error( 'yf_seo_target', __( 'The new address is not valid.', 'yalla-flora' ) );
		}
	}
	$local_to = '' !== $to && ( 0 === strpos( $to, '/' ) || (string) wp_parse_url( $to, PHP_URL_HOST ) === (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
	if ( ! $regex && $local_to && yf_seo_redirect_norm( $to ) === $src ) {
		return new WP_Error( 'yf_seo_loop', __( 'The old and the new address are the same.', 'yalla-flora' ) );
	}
	$existing = (int) $a['id'] ? (int) $a['id'] : (int) $wpdb->get_var( $wpdb->prepare( "SELECT id FROM {$t} WHERE source = %s AND is_regex = %d LIMIT 1", $src, $regex ? 1 : 0 ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	if ( $existing && $a['auto'] ) {
		$was_auto = (int) $wpdb->get_var( $wpdb->prepare( "SELECT is_auto FROM {$t} WHERE id = %d", $existing ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
		if ( ! $was_auto ) {
			return $existing; // Never replace a redirect set by hand.
		}
	}
	$data = array(
		'source'   => $src,
		'target'   => $to,
		'code'     => $code,
		'is_regex' => $regex ? 1 : 0,
		'is_auto'  => $a['auto'] ? 1 : 0,
	);
	if ( $existing ) {
		$wpdb->update( $t, $data, array( 'id' => $existing ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$id = $existing;
	} else {
		$data['created'] = current_time( 'mysql', true );
		$wpdb->insert( $t, $data ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$id = (int) $wpdb->insert_id;
	}
	if ( ! $regex && $local_to ) {
		$to_norm = yf_seo_redirect_norm( $to );
		// A redirect away from the new address would loop: drop it.
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$t} WHERE source = %s AND is_regex = 0 AND id <> %d", $to_norm, $id ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
		// Redirects to the old address now go straight to the new one (no chains).
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT id, target FROM {$t} WHERE is_regex = 0 AND id <> %d AND target <> ''", $id ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
		foreach ( (array) $rows as $r ) {
			$rt = (string) $r->target;
			if ( ( 0 === strpos( $rt, '/' ) || (string) wp_parse_url( $rt, PHP_URL_HOST ) === (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) && yf_seo_redirect_norm( $rt ) === $src ) {
				$wpdb->update( $t, array( 'target' => $to ), array( 'id' => (int) $r->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			}
		}
	}
	if ( ! $regex ) {
		$wpdb->delete( yf_seo_table( '404' ), array( 'path_hash' => md5( strtok( $src, '?' ) ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}
	yf_seo_redirect_rebuild_map();
	return $id;
}

/**
 * Deletes redirects.
 *
 * @param int[] $ids IDs.
 * @return int Deleted.
 */
function yf_seo_redirect_delete( array $ids ) {
	global $wpdb;
	$ids = array_filter( array_map( 'absint', $ids ) );
	if ( ! $ids ) {
		return 0;
	}
	$n = (int) $wpdb->query( 'DELETE FROM ' . yf_seo_table( 'redirects' ) . ' WHERE id IN (' . implode( ',', $ids ) . ')' ); // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared,WordPress.DB.DirectDatabaseQuery -- integers.
	yf_seo_redirect_rebuild_map();
	return $n;
}

/**
 * Redirects that lead to another redirect (A → B → C), as A's IDs.
 *
 * @return int
 */
function yf_seo_redirect_chains() {
	global $wpdb;
	$t = yf_seo_table( 'redirects' );
	return (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$t} a INNER JOIN {$t} b ON b.is_regex = 0 AND b.source <> a.source AND (a.target = b.source OR a.target = CONCAT(b.source, '/')) WHERE a.is_regex = 0 AND a.code <> 410" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
}

/**
 * Shortens chains: A → B → C becomes A → C.
 *
 * @return int Redirects changed.
 */
function yf_seo_redirect_fix_chains() {
	global $wpdb;
	$t    = yf_seo_table( 'redirects' );
	$rows = $wpdb->get_results( "SELECT id, source, target, code FROM {$t} WHERE is_regex = 0" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	$by   = array();
	foreach ( (array) $rows as $r ) {
		$by[ $r->source ] = $r;
	}
	$changed = 0;
	foreach ( (array) $rows as $r ) {
		if ( 410 === (int) $r->code || '' === (string) $r->target ) {
			continue;
		}
		$to   = (string) $r->target;
		$seen = array( $r->source => true );
		for ( $hop = 0; $hop < 10; $hop++ ) {
			if ( 0 !== strpos( $to, '/' ) && (string) wp_parse_url( $to, PHP_URL_HOST ) !== (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) {
				break;
			}
			$n = yf_seo_redirect_norm( $to );
			if ( ! isset( $by[ $n ] ) || isset( $seen[ $n ] ) || 410 === (int) $by[ $n ]->code ) {
				break;
			}
			$seen[ $n ] = true;
			$to         = (string) $by[ $n ]->target;
		}
		if ( $to !== (string) $r->target ) {
			$wpdb->update( $t, array( 'target' => $to ), array( 'id' => (int) $r->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			++$changed;
		}
	}
	return $changed;
}

/* -------------------------------------------------- automatic redirects */

/** @var array<string,string> Old addresses captured before a change, keyed "kind:id:lang". */
$GLOBALS['yf_seo_old_urls'] = array();

/**
 * Adds automatic redirects between two sets of addresses.
 *
 * @param array<string,string> $old lang => old address.
 * @param array<string,string> $new lang => new address.
 */
function yf_seo_auto_redirects( array $old, array $new ) {
	foreach ( $old as $lang => $u ) {
		$n = $new[ $lang ] ?? '';
		if ( '' !== $u && '' !== $n && yf_seo_redirect_norm( $u ) !== yf_seo_redirect_norm( $n ) && '/' !== yf_seo_redirect_norm( $u ) ) {
			yf_seo_redirect_add( $u, (string) wp_parse_url( $n, PHP_URL_PATH ), 301, array( 'auto' => true ) );
		}
	}
}

/**
 * Addresses of a post in every language.
 *
 * @param WP_Post $post Post (its fields as they are or were).
 * @return array<string,string>
 */
function yf_seo_post_urls( $post ) {
	$out = array();
	foreach ( yf_seo_langs() as $l ) {
		$out[ $l ] = yf_seo_post_url( $post, $l );
	}
	return $out;
}

/**
 * A published post changed its slug or parent.
 *
 * @param int     $id     Post.
 * @param WP_Post $after  After.
 * @param WP_Post $before Before.
 */
function yf_seo_slug_changed( $id, $after, $before ) {
	if ( ! yf_opt( 'seo.auto_redirect', true ) || 'publish' !== $before->post_status || 'publish' !== $after->post_status ) {
		return;
	}
	if ( wp_is_post_revision( $id ) || ! is_post_type_viewable( $after->post_type ) || 'attachment' === $after->post_type ) {
		return;
	}
	if ( $before->post_name === $after->post_name && (int) $before->post_parent === (int) $after->post_parent ) {
		return;
	}
	yf_seo_auto_redirects( yf_seo_post_urls( $before ), yf_seo_post_urls( $after ) );
}

/**
 * Before a translated slug changes: remember the address in that language.
 *
 * @param mixed  $a       Meta ID (update) or object ID (add).
 * @param int    $post_id Post (update) or meta key (add).
 * @param string $key     Meta key (update) or value (add).
 */
function yf_seo_tr_slug_before( $a, $post_id, $key = '' ) {
	if ( 'add_post_meta' === current_action() ) {
		$key     = (string) $post_id;
		$post_id = (int) $a;
	}
	if ( ! yf_opt( 'seo.auto_redirect', true ) || ! preg_match( '/^_yf_tr_([a-z]{2})_slug$/', (string) $key, $m ) ) {
		return;
	}
	$post = get_post( (int) $post_id );
	if ( $post && 'publish' === $post->post_status && is_post_type_viewable( $post->post_type ) ) {
		$GLOBALS['yf_seo_old_urls'][ 'p:' . $post->ID . ':' . $m[1] ] = yf_seo_post_url( $post, $m[1] );
	}
}

/**
 * After a translated slug changed: redirect the old address.
 *
 * @param int    $meta_id Meta ID.
 * @param int    $post_id Post.
 * @param string $key     Meta key.
 */
function yf_seo_tr_slug_after( $meta_id, $post_id, $key ) {
	if ( ! preg_match( '/^_yf_tr_([a-z]{2})_slug$/', (string) $key, $m ) ) {
		return;
	}
	$k = 'p:' . (int) $post_id . ':' . $m[1];
	if ( empty( $GLOBALS['yf_seo_old_urls'][ $k ] ) ) {
		return;
	}
	$old = $GLOBALS['yf_seo_old_urls'][ $k ];
	unset( $GLOBALS['yf_seo_old_urls'][ $k ] );
	wp_cache_delete( (int) $post_id, 'post_meta' );
	yf_seo_auto_redirects( array( $m[1] => $old ), array( $m[1] => yf_seo_post_url( (int) $post_id, $m[1] ) ) );
}

/**
 * Before a term is saved: remember its addresses.
 *
 * @param int    $term_id  Term.
 * @param string $taxonomy Taxonomy.
 */
function yf_seo_term_before( $term_id, $taxonomy ) {
	if ( ! yf_opt( 'seo.auto_redirect', true ) || ! is_taxonomy_viewable( $taxonomy ) ) {
		return;
	}
	$term = get_term( (int) $term_id, $taxonomy );
	if ( $term instanceof WP_Term ) {
		foreach ( yf_seo_langs() as $l ) {
			$GLOBALS['yf_seo_old_urls'][ 't:' . $term->term_id . ':' . $l ] = yf_seo_term_url( $term, $l );
		}
	}
}

/**
 * After a term was saved: redirect addresses that changed.
 *
 * @param int    $term_id  Term.
 * @param int    $tt_id    Term taxonomy ID.
 * @param string $taxonomy Taxonomy.
 */
function yf_seo_term_after( $term_id, $tt_id, $taxonomy ) {
	$old = array();
	foreach ( yf_seo_langs() as $l ) {
		$k = 't:' . (int) $term_id . ':' . $l;
		if ( ! empty( $GLOBALS['yf_seo_old_urls'][ $k ] ) ) {
			$old[ $l ] = $GLOBALS['yf_seo_old_urls'][ $k ];
			unset( $GLOBALS['yf_seo_old_urls'][ $k ] );
		}
	}
	if ( ! $old ) {
		return;
	}
	clean_term_cache( (int) $term_id, $taxonomy );
	$term = get_term( (int) $term_id, $taxonomy );
	if ( ! $term instanceof WP_Term ) {
		return;
	}
	$new = array();
	foreach ( array_keys( $old ) as $l ) {
		$new[ $l ] = yf_seo_term_url( $term, $l );
	}
	yf_seo_auto_redirects( $old, $new );
}

/* ---------------------------------------------------------------- 404 log */

/**
 * Records a missing address.
 */
function yf_seo_log_404() {
	if ( ! is_404() || ! yf_opt( 'seo.log_404', true ) || ! isset( $_SERVER['REQUEST_URI'] ) ) {
		return;
	}
	$path = yf_seo_redirect_norm( wp_unslash( $_SERVER['REQUEST_URI'] ), false ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- normalised, stored escaped.
	if ( strlen( $path ) > 400 || preg_match( '#\.(php\d?|js|css|map|png|jpe?g|gif|ico|webp|avif|svg|woff2?|ttf|eot|env|ini|log|bak|sql|zip|gz|tar|rar|asp|aspx|cgi|yml|yaml|git)$#', $path ) || preg_match( '#^/(wp-|xmlrpc|\.well-known|cgi-bin|vendor/|\.)#', $path ) ) {
		return;
	}
	global $wpdb;
	$now = current_time( 'mysql', true );
	$ref = isset( $_SERVER['HTTP_REFERER'] ) ? substr( esc_url_raw( wp_unslash( $_SERVER['HTTP_REFERER'] ) ), 0, 500 ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
	$ua  = isset( $_SERVER['HTTP_USER_AGENT'] ) ? substr( sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ), 0, 255 ) : '';
	$t   = yf_seo_table( '404' );
	$wpdb->query( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$wpdb->prepare(
			"INSERT INTO {$t} (path_hash, path, hits, first_seen, last_seen, referrer, agent) VALUES (%s, %s, 1, %s, %s, %s, %s)
			ON DUPLICATE KEY UPDATE hits = hits + 1, last_seen = VALUES(last_seen), referrer = IF(VALUES(referrer) <> '', VALUES(referrer), referrer), agent = VALUES(agent)", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			md5( $path ),
			$path,
			$now,
			$now,
			$ref,
			$ua
		)
	);
}

/**
 * Daily housekeeping: the 404 log keeps 90 days and 5,000 addresses.
 */
function yf_seo_daily() {
	global $wpdb;
	$t = yf_seo_table( '404' );
	$wpdb->query( $wpdb->prepare( "DELETE FROM {$t} WHERE last_seen < %s", gmdate( 'Y-m-d H:i:s', time() - 90 * DAY_IN_SECONDS ) ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	$cut = $wpdb->get_var( "SELECT last_seen FROM {$t} ORDER BY last_seen DESC LIMIT 4999, 1" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	if ( $cut ) {
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$t} WHERE last_seen < %s", $cut ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	}
}
add_action( 'yf_seo_daily', 'yf_seo_daily' );

/**
 * Schedules the housekeeping.
 */
function yf_seo_schedule() {
	if ( ! wp_next_scheduled( 'yf_seo_daily' ) ) {
		wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', 'yf_seo_daily' );
	}
}
add_action( 'init', 'yf_seo_schedule', 20 );

/**
 * Hooks. Redirects and the 404 log keep working beside another SEO plugin:
 * they hold the shop's old addresses.
 */
function yf_seo_redirect_hooks() {
	if ( ! yf_opt( 'seo.enabled', true ) ) {
		return;
	}
	add_action( 'template_redirect', 'yf_seo_redirect_apply', 0 );
	add_action( 'template_redirect', 'yf_seo_log_404', 99 );
	add_action( 'post_updated', 'yf_seo_slug_changed', 10, 3 );
	add_action( 'update_postmeta', 'yf_seo_tr_slug_before', 10, 3 );
	add_action( 'add_post_meta', 'yf_seo_tr_slug_before', 10, 3 );
	add_action( 'updated_postmeta', 'yf_seo_tr_slug_after', 10, 3 );
	add_action( 'added_post_meta', 'yf_seo_tr_slug_after', 10, 3 );
	add_action( 'edit_terms', 'yf_seo_term_before', 10, 2 );
	add_action( 'edited_term', 'yf_seo_term_after', 10, 3 );
}
add_action( 'after_setup_theme', 'yf_seo_redirect_hooks', 20 );
