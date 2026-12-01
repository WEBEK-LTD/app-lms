<?php
/**
 * Content helpers: tables of contents, heading anchors, FAQ items, related
 * posts and share links.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Anchor id for a heading text.
 *
 * @param string $text Heading.
 * @param int    $i    Position (fallback for non-Latin text).
 * @return string
 */
function yalla_theme_anchor( $text, $i ) {
	$slug = sanitize_title( $text );
	if ( '' === $slug || preg_match( '/%[0-9a-f]{2}/i', $slug ) ) {
		$slug = 'section';
	}
	return substr( $slug, 0, 60 ) . '-' . ( (int) $i + 1 );
}

/**
 * Level-2 headings of a post (from its blocks, or its HTML for the classic editor).
 *
 * @param int $post_id Post.
 * @return array<int,array{id:string,text:string}>
 */
function yalla_theme_toc( $post_id ) {
	$content = (string) get_post_field( 'post_content', $post_id );
	$out     = array();
	if ( ! function_exists( 'parse_blocks' ) || ! class_exists( 'WP_HTML_Tag_Processor' ) ) {
		return $out;
	}
	$i = 0;
	foreach ( yalla_theme_flat_blocks( parse_blocks( $content ) ) as $b ) {
		if ( 'core/heading' === $b['blockName'] && ( empty( $b['attrs']['level'] ) || 2 === (int) $b['attrs']['level'] ) ) {
			$text  = trim( wp_strip_all_tags( (string) $b['innerHTML'] ) );
			$out[] = array(
				'id'   => yalla_theme_anchor( $text, $i ),
				'text' => $text,
			);
			++$i;
		}
	}
	return $out;
}

/**
 * Blocks flattened (inner blocks included), in document order.
 *
 * @param array $blocks Blocks.
 * @return array
 */
function yalla_theme_flat_blocks( array $blocks ) {
	$out = array();
	foreach ( $blocks as $b ) {
		$out[] = $b;
		if ( ! empty( $b['innerBlocks'] ) ) {
			$out = array_merge( $out, yalla_theme_flat_blocks( $b['innerBlocks'] ) );
		}
	}
	return $out;
}

/**
 * Adds the TOC anchors to level-2 heading blocks as they render.
 *
 * @param string $html  Block HTML.
 * @param array  $block Block.
 * @return string
 */
function yalla_theme_heading_ids( $html, $block ) {
	static $i = 0, $post = 0;
	if ( 'core/heading' !== $block['blockName'] || ! is_singular() || ! in_the_loop() || ! class_exists( 'WP_HTML_Tag_Processor' ) ) {
		return $html;
	}
	if ( get_the_ID() !== $post ) {
		$post = get_the_ID();
		$i    = 0;
	}
	if ( ! empty( $block['attrs']['level'] ) && 2 !== (int) $block['attrs']['level'] ) {
		return $html;
	}
	$p = new WP_HTML_Tag_Processor( $html );
	if ( $p->next_tag( 'h2' ) && ! $p->get_attribute( 'id' ) ) {
		$p->set_attribute( 'id', yalla_theme_anchor( trim( wp_strip_all_tags( (string) $block['innerHTML'] ) ), $i ) );
		$html = $p->get_updated_html();
	}
	++$i;
	return $html;
}
add_filter( 'render_block', 'yalla_theme_heading_ids', 10, 2 );

/**
 * FAQ items from a page's Details blocks, grouped under its level-2 headings.
 *
 * @param int $page_id Page.
 * @return array<int,array{title:string,items:array<int,array{q:string,a:string}>}>
 */
function yalla_theme_faq_groups( $page_id ) {
	if ( 'builder' === get_post_meta( (int) $page_id, '_elementor_edit_mode', true ) ) {
		$groups = yalla_theme_elementor_faq_groups( $page_id );
		if ( $groups ) {
			return $groups;
		}
	}
	$groups = array();
	$cur    = -1;
	foreach ( yalla_theme_flat_blocks( parse_blocks( (string) get_post_field( 'post_content', $page_id ) ) ) as $b ) {
		if ( 'core/heading' === $b['blockName'] && ( empty( $b['attrs']['level'] ) || 2 === (int) $b['attrs']['level'] ) ) {
			$groups[] = array(
				'title' => trim( wp_strip_all_tags( (string) $b['innerHTML'] ) ),
				'items' => array(),
			);
			$cur      = count( $groups ) - 1;
		}
		if ( 'core/details' === $b['blockName'] ) {
			$q = '';
			if ( preg_match( '#<summary[^>]*>(.*?)</summary>#s', (string) $b['innerHTML'], $m ) ) {
				$q = trim( wp_strip_all_tags( $m[1] ) );
			}
			$answer = '';
			foreach ( $b['innerBlocks'] as $ib ) {
				$answer .= render_block( $ib );
			}
			if ( -1 === $cur ) {
				$groups[] = array(
					'title' => '',
					'items' => array(),
				);
				$cur      = 0;
			}
			$groups[ $cur ]['items'][] = array(
				'q' => $q,
				'a' => $answer,
			);
		}
	}
	return array_values(
		array_filter(
			$groups,
			function ( $g ) {
				return (bool) $g['items'];
			}
		)
	);
}

/**
 * Related posts: same category first.
 *
 * @param int $post_id Post.
 * @param int $limit   How many.
 * @return int[]
 */
function yalla_theme_related_posts( $post_id, $limit = 3 ) {
	$cats = wp_get_post_categories( $post_id );
	$ids  = get_posts(
		array(
			'post_type'           => 'post',
			'posts_per_page'      => $limit,
			'post__not_in'        => array( $post_id ),
			'category__in'        => $cats,
			'fields'              => 'ids',
			'no_found_rows'       => true,
			'ignore_sticky_posts' => true,
		)
	);
	if ( count( $ids ) < $limit ) {
		$more = get_posts(
			array(
				'post_type'           => 'post',
				'posts_per_page'      => $limit - count( $ids ),
				'post__not_in'        => array_merge( array( $post_id ), $ids ),
				'fields'              => 'ids',
				'no_found_rows'       => true,
				'ignore_sticky_posts' => true,
			)
		);
		$ids  = array_merge( $ids, $more );
	}
	return array_map( 'intval', $ids );
}

/**
 * Share links (no third-party scripts): WhatsApp, X, LinkedIn, email, copy.
 *
 * @param int $post_id Post.
 */
function yalla_theme_share( $post_id ) {
	$url   = rawurlencode( get_permalink( $post_id ) );
	$title = rawurlencode( wp_strip_all_tags( get_the_title( $post_id ) ) );
	$links = array(
		array( 'chat', __( 'WhatsApp', 'yalla' ), 'https://wa.me/?text=' . $title . '%20' . $url ),
		array( 'share', __( 'LinkedIn', 'yalla' ), 'https://www.linkedin.com/sharing/share-offsite/?url=' . $url ),
		array( 'mail', __( 'Email', 'yalla' ), 'mailto:?subject=' . $title . '&body=' . $url ),
	);
	echo '<div class="yl-share">';
	foreach ( $links as $l ) {
		echo '<a class="yl-chip" href="' . esc_url( $l[2] ) . '" target="_blank" rel="noopener noreferrer">' . yalla_theme_icon( $l[0], 15 ) . '<span>' . esc_html( $l[1] ) . '</span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	}
	echo '<button class="yl-chip" type="button" data-yl-copy="' . esc_url( get_permalink( $post_id ) ) . '">' . yalla_theme_icon( 'link', 15 ) . '<span>' . esc_html__( 'Copy link', 'yalla' ) . '</span></button>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	echo '</div>';
}
