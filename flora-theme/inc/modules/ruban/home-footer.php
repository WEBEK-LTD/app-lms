<?php
/**
 * Ruban: the footer (docs/RUBAN.md §6 item 20). Light, as every Ruban
 * surface: paper fading to lilac, ink text and the apricot italic. The
 * ribbon ends in a bow at its top centre; under it the site's name is
 * drawn huge with its second word in apricot italic, then the newsletter,
 * WhatsApp, the menu columns, the language and currency switchers, the
 * payment methods the shop really takes, and the copyright.
 *
 * The part is template-parts/ruban/layout/footer.php (it replaces
 * Atelier's through yf_part_slug); the newsletter band Atelier draws above
 * its footer is folded into this one.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The newsletter sits inside Ruban's footer, not in a band above it.
 *
 * @param bool $show Show the band.
 * @return bool
 */
function yf_rb_footer_no_band( $show ) {
	return false;
}
add_filter( 'yf_footer_newsletter', 'yf_rb_footer_no_band', 20 );

/**
 * Is the newsletter on for this page (the setting Atelier's band follows)?
 *
 * @return bool
 */
function yf_rb_footer_newsletter_on() {
	return yf_on( 'footer.newsletter' ) && ! ( function_exists( 'yf_layout_is_wc_page' ) && yf_layout_is_wc_page() );
}

/**
 * The ways to pay the shop takes, as the shared footer shows them
 * (yf_payment_marks(): card marks for a card gateway such as Stripe, cash
 * on delivery only while it is on, other gateways by their titles).
 *
 * @return array<int,array{0:string,1:string}> [ key, label ].
 */
function yf_rb_footer_payments() {
	return function_exists( 'yf_payment_marks' ) ? yf_payment_marks() : array();
}

/**
 * The site's name for the footer: first word upright, the rest in apricot
 * italic ("Kech *Flora*"). One word stays upright.
 *
 * @return string Safe HTML.
 */
function yf_rb_footer_name() {
	$name  = trim( (string) ( function_exists( 'yf_layout_shop_name' ) ? yf_layout_shop_name() : get_bloginfo( 'name' ) ) );
	$parts = preg_split( '/\s+/u', $name, 2 );
	if ( count( $parts ) < 2 ) {
		return esc_html( $name );
	}
	return esc_html( $parts[0] ) . ' <i>' . esc_html( $parts[1] ) . '</i>';
}

/**
 * The footer's styles, on every Ruban page.
 */
function yf_rb_footer_assets() {
	wp_enqueue_style( 'yf-rb-footer', YF_URI . 'assets/ruban/css/rb-footer.css', array( 'yf-rb' ), YF_VERSION );
}
add_action( 'wp_enqueue_scripts', 'yf_rb_footer_assets', 30 );
