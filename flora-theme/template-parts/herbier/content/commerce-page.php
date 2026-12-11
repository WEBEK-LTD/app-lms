<?php
/**
 * Herbier: the basket, checkout and account pages in Herbier's frame.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$hb_step = '';
if ( is_cart() ) {
	$hb_step = __( 'The basket', 'yalla-flora' );
} elseif ( is_checkout() && function_exists( 'is_order_received_page' ) && is_order_received_page() ) {
	$hb_step = __( 'Received', 'yalla-flora' );
} elseif ( is_checkout() ) {
	$hb_step = __( 'Checkout', 'yalla-flora' );
} else {
	$hb_step = __( 'Your account', 'yalla-flora' );
}
$hb_title = get_the_title();
if ( is_checkout() && function_exists( 'is_order_received_page' ) && is_order_received_page() ) {
	$hb_title = __( 'Order received', 'yalla-flora' );
}
yf_hb_title_band(
	array(
		'eyebrow' => $hb_step,
		'title'   => yf_hb_title( yf_hb_two_tone( $hb_title ) ),
	)
);
?>
<div class="hb-wrap hb-commerce">
	<?php the_content(); ?>
</div>
