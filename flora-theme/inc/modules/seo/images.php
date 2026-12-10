<?php
/**
 * Image SEO: images without alt text take the product's (or post's) name in
 * the visitor's language; images uploaded to a product get it saved; the
 * thin attachment pages lead to the product, page or file they belong to.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Fills an empty alt with the name of what the image belongs to.
 *
 * @param array        $attr       Attributes.
 * @param WP_Post      $attachment Attachment.
 * @return array
 */
function yf_seo_image_alt( $attr, $attachment ) {
	if ( ! is_array( $attr ) || ( isset( $attr['alt'] ) && '' !== trim( (string) $attr['alt'] ) ) || is_admin() ) {
		return $attr;
	}
	if ( isset( $attr['role'] ) && 'presentation' === $attr['role'] ) {
		return $attr;
	}
	$owner = null;
	if ( $attachment instanceof WP_Post && $attachment->post_parent ) {
		$owner = get_post( $attachment->post_parent );
	}
	if ( ! $owner || ! is_post_type_viewable( $owner->post_type ) ) {
		global $product;
		if ( is_object( $product ) && method_exists( $product, 'get_id' ) ) {
			$owner = get_post( $product->get_id() );
		} elseif ( in_the_loop() ) {
			$owner = get_post();
		}
	}
	if ( $owner && is_post_type_viewable( $owner->post_type ) ) {
		$name = wp_strip_all_tags( yf_seo_post_text( $owner, 'title', yf_seo_lang() ) );
		if ( '' !== $name ) {
			$attr['alt'] = $name;
		}
	}
	return $attr;
}

/**
 * Saves an alt text on images uploaded to a product or post.
 *
 * @param int $id Attachment.
 */
function yf_seo_alt_on_upload( $id ) {
	if ( ! wp_attachment_is_image( $id ) || '' !== trim( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) ) ) {
		return;
	}
	$att   = get_post( $id );
	$owner = $att && $att->post_parent ? get_post( $att->post_parent ) : null;
	if ( $owner && in_array( $owner->post_type, array( 'product', 'post', 'page' ), true ) && '' !== trim( $owner->post_title ) && __( 'Auto Draft' ) !== $owner->post_title ) { // phpcs:ignore WordPress.WP.I18n.MissingArgDomain -- WordPress's own string.
		update_post_meta( $id, '_wp_attachment_image_alt', sanitize_text_field( $owner->post_title ) );
	}
}

/**
 * Attachment pages go to their product or page, else to the file.
 */
function yf_seo_attachment_redirect() {
	if ( ! is_attachment() || ! yf_opt( 'seo.attachment_redirect', true ) ) {
		return;
	}
	$att    = get_queried_object();
	$parent = $att instanceof WP_Post && $att->post_parent ? get_post( $att->post_parent ) : null;
	$url    = $parent && 'publish' === $parent->post_status && is_post_type_viewable( $parent->post_type ) ? get_permalink( $parent ) : wp_get_attachment_url( (int) get_queried_object_id() );
	if ( $url ) {
		wp_redirect( esc_url_raw( $url ), 301, 'Yalla Flora' ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- WordPress's own address (the file may sit on a media host).
		exit;
	}
}

add_action(
	'after_setup_theme',
	function () {
		if ( ! yf_seo_on() ) {
			return;
		}
		if ( yf_opt( 'seo.auto_alt', true ) ) {
			add_filter( 'wp_get_attachment_image_attributes', 'yf_seo_image_alt', 20, 2 );
			add_action( 'add_attachment', 'yf_seo_alt_on_upload' );
		}
		add_action( 'template_redirect', 'yf_seo_attachment_redirect', 1 );
	},
	20
);
