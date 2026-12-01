<?php
/**
 * Journal helpers: article content with heading anchors, flags, related posts.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Render the current article's content, adding stable ids to H2/H3 and returning a table of contents.
 *
 * @return array{html:string,toc:array}
 */
function yalla_ac_article_content() {
	$html = apply_filters( 'the_content', get_the_content() ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WordPress's own filter.
	$html = str_replace( ']]>', ']]&gt;', $html );
	$toc  = array();
	$used = array();

	$html = preg_replace_callback(
		'#<h([23])([^>]*)>(.*?)</h\1>#is',
		function ( $m ) use ( &$toc, &$used ) {
			$level = (int) $m[1];
			$attrs = $m[2];
			$text  = trim( wp_strip_all_tags( $m[3] ) );
			if ( '' === $text ) {
				return $m[0];
			}
			if ( preg_match( '/\sid=["\']([^"\']+)["\']/', $attrs, $idm ) ) {
				$id = $idm[1];
			} else {
				$base = sanitize_title( $text );
				$base = $base ? $base : 'section';
				$id   = $base;
				$n    = 2;
				while ( isset( $used[ $id ] ) ) {
					$id = $base . '-' . $n;
					++$n;
				}
				$attrs .= ' id="' . esc_attr( $id ) . '"';
			}
			$used[ $id ] = true;
			if ( 2 === $level || ( 3 === $level && apply_filters( 'yalla_ac_toc_include_h3', false ) ) ) {
				$toc[] = array(
					'id'    => $id,
					'text'  => $text,
					'level' => $level,
				);
			}
			return '<h' . $level . $attrs . '>' . $m[3] . '</h' . $level . '>';
		},
		$html
	);

	return array(
		'html' => $html,
		'toc'  => $toc,
	);
}

/**
 * Read an on/off article setting (meta stored as "1"/"0", empty = default).
 *
 * @param int    $post_id Post ID.
 * @param string $key     toc|updated|progress.
 * @param bool   $fallback Default.
 * @return bool
 */
function yalla_ac_article_flag( $post_id, $key, $fallback = true ) {
	$v = get_post_meta( $post_id, '_yac_' . $key, true );
	if ( '' === $v || null === $v ) {
		return $fallback;
	}
	return (bool) (int) $v;
}

/**
 * Related articles: hand-picked first, then same category.
 *
 * @param int $post_id Post ID.
 * @param int $count   How many.
 * @return WP_Post[]
 */
function yalla_ac_related_posts( $post_id, $count = 3 ) {
	$picked = get_post_meta( $post_id, '_yac_related', true );
	$picked = is_array( $picked ) ? array_filter( array_map( 'absint', $picked ) ) : array();
	$posts  = array();
	if ( $picked ) {
		$posts = get_posts(
			array(
				'post__in'            => $picked,
				'orderby'             => 'post__in',
				'posts_per_page'      => $count,
				'ignore_sticky_posts' => true,
			)
		);
	}
	if ( count( $posts ) < $count ) {
		$cat     = yalla_ac_primary_category( $post_id );
		$exclude = array_merge( array( $post_id ), wp_list_pluck( $posts, 'ID' ) );
		$more    = get_posts(
			array(
				'posts_per_page'      => $count - count( $posts ),
				'post__not_in'        => $exclude,
				'category__in'        => $cat ? array( $cat->term_id ) : array(),
				'ignore_sticky_posts' => true,
				'no_found_rows'       => true,
			)
		);
		$posts   = array_merge( $posts, $more );
	}
	return $posts;
}
