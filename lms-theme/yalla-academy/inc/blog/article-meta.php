<?php
/**
 * "ADA Article" editor panel: post meta + editor script.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Meta fields used by the article panel.
 *
 * @return array<string, array>
 */
function yalla_ac_article_meta_fields() {
	return array(
		'_yac_seo_title'    => array( 'type' => 'string' ),
		'_yac_meta_desc'    => array( 'type' => 'string' ),
		'_yac_focus_kw'     => array( 'type' => 'string' ),
		'_yac_canonical'    => array( 'type' => 'string' ),
		'_yac_noindex'      => array( 'type' => 'string' ),
		'_yac_schema_type'  => array( 'type' => 'string' ),
		'_yac_social_title' => array( 'type' => 'string' ),
		'_yac_social_desc'  => array( 'type' => 'string' ),
		'_yac_social_image' => array( 'type' => 'integer' ),
		'_yac_toc'          => array( 'type' => 'string' ),
		'_yac_updated'      => array( 'type' => 'string' ),
		'_yac_progress'     => array( 'type' => 'string' ),
		'_yac_promo'        => array( 'type' => 'string' ),
		'_yac_primary_cat'  => array( 'type' => 'integer' ),
		'_yac_related'      => array(
			'type'         => 'array',
			'show_in_rest' => array(
				'schema' => array(
					'type'  => 'array',
					'items' => array( 'type' => 'integer' ),
				),
			),
		),
	);
}

add_action(
	'init',
	function () {
		foreach ( array( 'post', 'page' ) as $type ) {
			foreach ( yalla_ac_article_meta_fields() as $key => $def ) {
				register_post_meta(
					$type,
					$key,
					array(
						'type'              => $def['type'],
						'single'            => true,
						'show_in_rest'      => isset( $def['show_in_rest'] ) ? $def['show_in_rest'] : true,
						'default'           => 'array' === $def['type'] ? array() : ( 'integer' === $def['type'] ? 0 : '' ),
						'auth_callback'     => function ( $allowed, $meta_key, $post_id ) {
							return current_user_can( 'edit_post', $post_id );
						},
						'sanitize_callback' => function ( $value, $meta_key ) {
							return yalla_ac_article_meta_sanitize( $value, $meta_key );
						},
					)
				);
			}
		}
	}
);

/**
 * Clean one article meta value (REST saves from the editor panel, and any update_post_meta() on these keys).
 *
 * @param mixed  $value Raw value.
 * @param string $key   Meta key.
 * @return mixed
 */
function yalla_ac_article_meta_sanitize( $value, $key ) {
	switch ( $key ) {
		case '_yac_social_image':
		case '_yac_primary_cat':
			return absint( $value );
		case '_yac_related':
			return array_values( array_unique( array_filter( array_map( 'absint', (array) $value ) ) ) );
		case '_yac_canonical':
			return esc_url_raw( trim( (string) $value ), array( 'http', 'https' ) );
		case '_yac_noindex':
		case '_yac_toc':
		case '_yac_updated':
		case '_yac_progress':
			$value = is_bool( $value ) ? ( $value ? '1' : '0' ) : trim( (string) $value );
			return in_array( $value, array( '1', '0', '' ), true ) ? $value : '';
		case '_yac_schema_type':
			return in_array( $value, array( 'BlogPosting', 'Article', 'MedicalWebPage', 'HowTo', 'NewsArticle' ), true ) ? $value : '';
		case '_yac_promo':
			return in_array( $value, array( 'promo1', 'promo2', 'none' ), true ) ? $value : '';
		case '_yac_meta_desc':
		case '_yac_social_desc':
			return trim( preg_replace( '/\s+/', ' ', sanitize_textarea_field( (string) $value ) ) );
		default:
			return trim( sanitize_text_field( (string) $value ) );
	}
}

add_action(
	'enqueue_block_editor_assets',
	function () {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		if ( ! $screen || ! in_array( $screen->post_type, array( 'post', 'page' ), true ) ) {
			return;
		}
		$deps   = array( 'wp-plugins', 'wp-element', 'wp-components', 'wp-data', 'wp-core-data', 'wp-i18n', 'wp-block-editor', 'wp-blocks', 'wp-url' );
		$deps[] = wp_script_is( 'wp-editor', 'registered' ) ? 'wp-editor' : 'wp-edit-post';
		if ( wp_script_is( 'wp-edit-post', 'registered' ) ) {
			$deps[] = 'wp-edit-post';
		}
		wp_enqueue_script( 'yac-article-panel', YALLA_AC_URI . '/assets/admin/article-panel.js', array_unique( $deps ), yalla_ac_asset_ver( 'assets/admin/article-panel.js' ), true );
		wp_enqueue_style( 'yac-article-panel', YALLA_AC_URI . '/assets/admin/article-panel.css', array(), yalla_ac_asset_ver( 'assets/admin/article-panel.css' ) );

		$cats = get_categories( array( 'hide_empty' => false ) );
		wp_localize_script(
			'yac-article-panel',
			'YAC_PANEL',
			array(
				'siteName'   => get_bloginfo( 'name' ),
				'homeUrl'    => home_url( '/' ),
				'host'       => wp_parse_url( home_url(), PHP_URL_HOST ),
				'logo'       => YALLA_AC_URI . '/assets/img/emblem.png',
				// Yalla SEO (Yalla LMS) reads this panel's values, so it needs no notice.
				'seoPlugin'  => yalla_ac_seo_plugin_active() && 'Yalla SEO' !== yalla_ac_seo_plugin_name() ? yalla_ac_seo_plugin_name() : '',
				'categories' => array_map(
					function ( $c ) {
						return array(
							'value' => $c->term_id,
							'label' => $c->name,
						);
					},
					$cats
				),
				'promos'     => array(
					array(
						'value' => 'promo1',
						'label' => yalla_ac_opt( 'promo1_title' ),
					),
					array(
						'value' => 'promo2',
						'label' => yalla_ac_opt( 'promo2_title' ),
					),
					array(
						'value' => 'none',
						'label' => __( 'None', 'yalla' ),
					),
				),
				'postType'   => $screen->post_type,
			)
		);
	}
);
