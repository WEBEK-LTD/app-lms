<?php
/**
 * Search form.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_id   = wp_unique_id( 'yl-s-' );
$yalla_type = isset( $args['post_type'] ) ? sanitize_key( $args['post_type'] ) : '';
$yalla_ph   = isset( $args['placeholder'] ) ? (string) $args['placeholder'] : __( 'Search courses, lessons and articles', 'yalla' );
$yalla_url  = isset( $args['action'] ) ? (string) $args['action'] : home_url( '/' );
?>
<form role="search" method="get" class="yl-search" action="<?php echo esc_url( $yalla_url ); ?>">
	<label class="screen-reader-text" for="<?php echo esc_attr( $yalla_id ); ?>"><?php esc_html_e( 'Search for:', 'yalla' ); ?></label>
	<?php yalla_theme_e_icon( 'search', 18, 'yl-search-i' ); ?>
	<input type="search" id="<?php echo esc_attr( $yalla_id ); ?>" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php echo esc_attr( $yalla_ph ); ?>">
	<?php echo yalla_theme_action_fields( $yalla_url, array( 's', 'post_type' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<?php if ( $yalla_type ) : ?>
	<input type="hidden" name="post_type" value="<?php echo esc_attr( $yalla_type ); ?>">
	<?php endif; ?>
	<button type="submit" class="yl-btn is-cta is-sm"><?php esc_html_e( 'Search', 'yalla' ); ?></button>
</form>
