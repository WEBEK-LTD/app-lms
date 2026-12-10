<?php
/**
 * Product edit screen: a "Flora" tab with the stems line, what's inside, the
 * care guide (in every language) and the card ribbon.
 *
 * Meta: _yf_stems, _yf_inside, _yf_care, _yf_ribbon; translations in
 * _yf_tr_<lang>_stems|inside|care (see yf_shop_meta_t()).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Text fields of the tab.
 *
 * @return array field => [ label, type, description ].
 */
function yf_shop_admin_fields() {
	return array(
		'stems'  => array( __( 'Stems line', 'yalla-flora' ), 'text', __( 'One short line under the name, e.g. “15 garden roses, eucalyptus, kraft wrap”. Empty: the Stems attribute or the first line of the short description.', 'yalla-flora' ) ),
		'inside' => array( __( 'What’s inside', 'yalla-flora' ), 'textarea', __( 'One flower or item per line. Empty: the product attributes.', 'yalla-flora' ) ),
		'care'   => array( __( 'Care guide', 'yalla-flora' ), 'textarea', __( 'Empty: the default care guide (Flora Admin › Shop).', 'yalla-flora' ) ),
	);
}

/**
 * The tab.
 *
 * @param array $tabs Tabs.
 * @return array
 */
function yf_shop_admin_tab( $tabs ) {
	$tabs['yf_flora'] = array(
		'label'    => __( 'Flora', 'yalla-flora' ),
		'target'   => 'yf_flora_data',
		'class'    => array(),
		'priority' => 65,
	);
	return $tabs;
}
add_filter( 'woocommerce_product_data_tabs', 'yf_shop_admin_tab' );

/**
 * The tab's panel.
 */
function yf_shop_admin_panel() {
	global $post;
	$id    = $post ? (int) $post->ID : 0;
	$langs = yf_langs();
	$main  = yf_default_lang();
	echo '<div id="yf_flora_data" class="panel woocommerce_options_panel hidden">';
	echo '<div class="options_group">';
	woocommerce_wp_select(
		array(
			'id'          => '_yf_ribbon',
			'label'       => __( 'Card ribbon', 'yalla-flora' ),
			'value'       => (string) get_post_meta( $id, '_yf_ribbon', true ),
			'options'     => array(
				''       => __( 'Automatic (sale, new)', 'yalla-flora' ),
				'gift'   => __( 'Gift idea', 'yalla-flora' ),
				'best'   => __( 'Bestseller', 'yalla-flora' ),
				'season' => __( 'In season', 'yalla-flora' ),
				'none'   => __( 'No “New” ribbon', 'yalla-flora' ),
			),
			'desc_tip'    => true,
			'description' => __( 'The small label on the corner of the product card.', 'yalla-flora' ),
		)
	);
	echo '</div>';
	foreach ( yf_shop_admin_fields() as $field => $def ) {
		echo '<div class="options_group">';
		foreach ( $langs as $code => $lang ) {
			$key   = $code === $main ? '_yf_' . $field : '_yf_tr_' . $code . '_' . $field;
			$label = count( $langs ) > 1 ? $def[0] . ' (' . $lang['native'] . ')' : $def[0];
			$args  = array(
				'id'                => $key,
				'label'             => $label,
				'value'             => (string) get_post_meta( $id, $key, true ),
				'desc_tip'          => true,
				'description'       => $def[2],
				'custom_attributes' => array( 'dir' => $lang['dir'] ),
			);
			if ( 'textarea' === $def[1] ) {
				$args['rows'] = 4;
				woocommerce_wp_textarea_input( $args );
			} else {
				woocommerce_wp_text_input( $args );
			}
		}
		echo '</div>';
	}
	echo '</div>';
}
add_action( 'woocommerce_product_data_panels', 'yf_shop_admin_panel' );

/**
 * Saves the tab (WooCommerce checked the nonce and the capability).
 *
 * @param WC_Product $product Product.
 */
function yf_shop_admin_save( $product ) {
	// phpcs:disable WordPress.Security.NonceVerification.Missing -- WooCommerce's product save checks the nonce.
	$ribbon = isset( $_POST['_yf_ribbon'] ) ? sanitize_key( wp_unslash( $_POST['_yf_ribbon'] ) ) : '';
	$product->update_meta_data( '_yf_ribbon', in_array( $ribbon, array( 'gift', 'best', 'season', 'none' ), true ) ? $ribbon : '' );
	$main = yf_default_lang();
	foreach ( yf_shop_admin_fields() as $field => $def ) {
		foreach ( array_keys( yf_langs() ) as $code ) {
			$key = $code === $main ? '_yf_' . $field : '_yf_tr_' . $code . '_' . $field;
			if ( ! isset( $_POST[ $key ] ) ) {
				continue;
			}
			$val = 'textarea' === $def[1] ? sanitize_textarea_field( wp_unslash( $_POST[ $key ] ) ) : sanitize_text_field( wp_unslash( $_POST[ $key ] ) );
			if ( '' === $val ) {
				$product->delete_meta_data( $key );
			} else {
				$product->update_meta_data( $key, $val );
			}
		}
	}
	// phpcs:enable
}
add_action( 'woocommerce_admin_process_product_object', 'yf_shop_admin_save' );
