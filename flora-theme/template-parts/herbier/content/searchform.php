<?php
/**
 * Herbier: the inline search form (search page, 404).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;
?>
<form role="search" method="get" class="hb-searchline" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="screen-reader-text" for="hb-sl-<?php echo esc_attr( wp_rand( 100, 999 ) ); ?>"><?php esc_html_e( 'Search for', 'yalla-flora' ); ?></label>
	<input type="search" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php esc_attr_e( 'Roses, lilies, a colour, an occasion…', 'yalla-flora' ); ?>">
	<button type="submit" class="hb-btn"><span><?php esc_html_e( 'Search', 'yalla-flora' ); ?></span><span class="hb-btn__arrow" aria-hidden="true">→</span></button>
</form>
