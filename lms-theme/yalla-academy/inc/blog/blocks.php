<?php
/**
 * ADA blocks: Key takeaways and FAQ (with FAQPage schema).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

add_filter(
	'block_categories_all',
	function ( $cats ) {
		array_unshift(
			$cats,
			array(
				'slug'  => 'yac',
				'title' => __( 'ADA', 'yalla' ),
			)
		);
		return $cats;
	}
);

add_action(
	'init',
	function () {
		wp_register_script(
			'yac-blocks',
			YALLA_AC_URI . '/assets/admin/blocks.js',
			array( 'wp-blocks', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-i18n' ),
			yalla_ac_asset_ver( 'assets/admin/blocks.js' ),
			true
		);

		register_block_type(
			'yac/key-takeaways',
			array(
				'api_version'     => 2,
				'editor_script'   => 'yac-blocks',
				'attributes'      => array(
					'title' => array(
						'type'    => 'string',
						'default' => 'Key takeaways',
					),
					'items' => array(
						'type'    => 'array',
						'default' => array( '' ),
						'items'   => array( 'type' => 'string' ),
					),
				),
				'render_callback' => 'yalla_ac_render_takeaways',
			)
		);

		register_block_type(
			'yac/faq',
			array(
				'api_version'     => 2,
				'editor_script'   => 'yac-blocks',
				'attributes'      => array(
					'title' => array(
						'type'    => 'string',
						'default' => 'Frequently asked questions',
					),
					'items' => array(
						'type'    => 'array',
						'default' => array(
							array(
								'q' => '',
								'a' => '',
							),
						),
						'items'   => array( 'type' => 'object' ),
					),
				),
				'render_callback' => 'yalla_ac_render_faq',
			)
		);
	}
);

/**
 * Key takeaways box.
 *
 * @param array $atts Attributes.
 * @return string
 */
function yalla_ac_render_takeaways( $atts ) {
	$items = array_filter( array_map( 'trim', (array) ( $atts['items'] ?? array() ) ) );
	if ( ! $items ) {
		return '';
	}
	/* The untouched default title follows the site language. */
	$title = ( ! isset( $atts['title'] ) || 'Key takeaways' === $atts['title'] ) ? __( 'Key takeaways', 'yalla' ) : $atts['title'];
	$out   = '<aside class="yac-takeaways" aria-label="' . esc_attr( $title ) . '">';
	$out  .= '<p class="yac-takeaways__title">' . yalla_ac_icon( 'spark', 18 ) . esc_html( $title ) . '</p><ul>';
	foreach ( $items as $item ) {
		$out .= '<li>' . yalla_ac_icon( 'check', 20 ) . '<span>' . wp_kses_post( $item ) . '</span></li>';
	}
	return $out . '</ul></aside>';
}

/**
 * FAQ accordion (native details/summary, no JS needed) and collect items for schema.
 *
 * @param array $atts Attributes.
 * @return string
 */
function yalla_ac_render_faq( $atts ) {
	$items = array_filter(
		(array) ( $atts['items'] ?? array() ),
		function ( $i ) {
			return is_array( $i ) && ! empty( $i['q'] ) && ! empty( $i['a'] );
		}
	);
	if ( ! $items ) {
		return '';
	}
	$GLOBALS['yalla_ac_faq_items'] = array_merge( $GLOBALS['yalla_ac_faq_items'] ?? array(), array_values( $items ) );

	$out = '<section class="yac-faq">';
	if ( ! empty( $atts['title'] ) ) {
		/* The untouched default title follows the site language. */
		$title = 'Frequently asked questions' === $atts['title'] ? __( 'Frequently asked questions', 'yalla' ) : $atts['title'];
		$out  .= '<h2>' . esc_html( $title ) . '</h2>';
	}
	foreach ( array_values( $items ) as $i => $item ) {
		$out .= '<details class="yac-faq__item"' . ( 0 === $i ? ' open' : '' ) . '><summary>' . esc_html( $item['q'] ) . '<span class="yac-faq__sign" aria-hidden="true"></span></summary><div class="yac-faq__a">' . wpautop( wp_kses_post( $item['a'] ) ) . '</div></details>';
	}
	return $out . '</section>';
}
