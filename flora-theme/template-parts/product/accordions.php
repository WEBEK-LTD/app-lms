<?php
/**
 * Product accordions: description, what's inside, care guide, delivery &
 * returns, and tabs added by plugins. Native <details>, the first open.
 *
 * $args: product.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_p = isset( $args['product'] ) ? $args['product'] : null;
if ( ! $yf_p instanceof WC_Product ) {
	return;
}
$yf_items = yf_shop_accordion_items( $yf_p );
if ( ! $yf_items ) {
	return;
}
$yf_first = true;
?>
<div class="yf-accs">
	<?php foreach ( $yf_items as $yf_key => $yf_item ) : ?>
		<details class="yf-acc yf-acc--<?php echo esc_attr( $yf_key ); ?>"<?php echo $yf_first ? ' open' : ''; ?>>
			<summary class="yf-acc__sum">
				<span><?php echo esc_html( $yf_item[0] ); ?></span>
				<span class="yf-acc__icon" aria-hidden="true"></span>
			</summary>
			<div class="yf-acc__body">
				<?php echo wp_kses_post( $yf_item[1] ); ?>
			</div>
		</details>
		<?php $yf_first = false; ?>
	<?php endforeach; ?>
</div>
