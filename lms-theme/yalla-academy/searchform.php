<?php
/**
 * Search form (pill).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;
$yalla_ac_sid = wp_unique_id( 'yac-s-' );
?>
<form role="search" method="get" class="yac-search" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label for="<?php echo esc_attr( $yalla_ac_sid ); ?>" class="screen-reader-text"><?php esc_html_e( 'Search articles', 'yalla' ); ?></label>
	<?php echo yalla_ac_icon( 'search', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
	<input id="<?php echo esc_attr( $yalla_ac_sid ); ?>" type="search" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php esc_attr_e( 'Search articles', 'yalla' ); ?>">
	<input type="hidden" name="post_type" value="post">
	<button type="submit"><?php esc_html_e( 'Search', 'yalla' ); ?></button>
</form>
