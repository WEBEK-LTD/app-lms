<?php
/**
 * Ruban: the checkout (docs/RUBAN.md §8, "Checkout").
 *
 * The form, its fields and its script stay the delivery module's
 * (woocommerce/checkout/form-checkout.php, template-parts/delivery/checkout/*,
 * assets/js/checkout.js): Ruban only wraps them. The step rail becomes the
 * segments of one ribbon, each tied as you reach it; a ribbon runs down the
 * gutter beside the steps. The send intent has already filled the
 * recipient, the area, the day and time, and the card.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 9.4.0
 *
 * @var WC_Checkout $checkout Checkout.
 */

defined( 'ABSPATH' ) || exit;

$rb_runs = yf_on( 'ruban.ribbon' ) ? wp_json_encode( array( 'co' => array( 'notch' => 'both' ) ) ) : '';
?>
<div class="rb-co" data-rb-co data-rb-ribbon-root<?php echo '' !== $rb_runs ? ' data-rb-runs="' . esc_attr( $rb_runs ) . '"' : ''; ?>>
	<span class="rb-anchor rb-co__a1" data-rb-anchor="co:1" aria-hidden="true"></span>
	<span class="rb-anchor rb-co__a4" data-rb-anchor="co:2" aria-hidden="true"></span>
	<span class="rb-anchor rb-co__a2" data-rb-anchor="co:3" aria-hidden="true"></span>
	<span class="rb-anchor rb-co__a5" data-rb-anchor="co:4" aria-hidden="true"></span>
	<span class="rb-anchor rb-co__a3" data-rb-anchor="co:5" aria-hidden="true"></span>
	<?php require YF_DIR . 'woocommerce/checkout/form-checkout.php'; ?>
</div>
