<?php
/**
 * Herbier: the inline search form (search page, 404).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;
$hb_sid = 'hb-sl-' . wp_rand( 100, 999 );
?>
<form role="search" method="get" class="hb-searchline" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="screen-reader-text" for="<?php echo esc_attr( $hb_sid ); ?>"><?php esc_html_e( 'Search for', 'yalla-flora' ); ?></label>
	<input type="search" id="<?php echo esc_attr( $hb_sid ); ?>" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php esc_attr_e( 'Roses, lilies, a colour, an occasion…', 'yalla-flora' ); ?>">
	<button type="submit" class="hb-btn"><span><?php esc_html_e( 'Search', 'yalla-flora' ); ?></span><span class="hb-btn__arrow" aria-hidden="true"><?php echo yf_hb_icon( 'arrow_forward', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></button>
</form>
