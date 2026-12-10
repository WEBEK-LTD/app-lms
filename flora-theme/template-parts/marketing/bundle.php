<?php
/**
 * Product page: "Better together" — the bouquet and its extras as a set.
 *
 * @package YallaFlora
 *
 * @var array $args offer, products (WC_Product[], the bouquet first).
 */

defined( 'ABSPATH' ) || exit;

$yf_o     = $args['offer'];
$yf_list  = (array) $args['products'];
$yf_total = 0.0;
foreach ( $yf_list as $yf_p ) {
	$yf_total += (float) wc_get_price_to_display( $yf_p );
}
$yf_off = 0.0;
if ( $yf_o['amount'] > 0 ) {
	$yf_off = 'fixed' === $yf_o['discount'] ? min( yf_marketing_from_base( $yf_o['amount'] ), $yf_total ) : $yf_total * $yf_o['amount'] / 100;
}
$yf_hid  = 'yf-bundle-' . esc_attr( $yf_o['id'] );
$yf_main = $yf_list[0];
?>
<section class="yf-mk-bundle" aria-labelledby="<?php echo esc_attr( $yf_hid ); ?>">
	<header class="yf-mk-bundle__head">
		<p class="yf-eyebrow"><?php esc_html_e( 'Better together', 'yalla-flora' ); ?></p>
		<h2 class="yf-h3" id="<?php echo esc_attr( $yf_hid ); ?>"><?php echo yf_accent( yf_offer_label( $yf_o ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent escapes. ?></h2>
		<?php $yf_sum = yf_pick( $yf_o['text'] ); ?>
		<?php if ( '' !== trim( $yf_sum ) ) : ?>
			<p class="yf-mk-bundle__lead"><?php echo esc_html( $yf_sum ); ?></p>
		<?php endif; ?>
	</header>
	<ol class="yf-mk-bundle__items" role="list">
		<?php foreach ( $yf_list as $yf_i => $yf_p ) : ?>
			<li class="yf-mk-bundle__item">
				<?php if ( $yf_i ) : ?>
					<span class="yf-mk-bundle__plus" aria-hidden="true">+</span>
				<?php endif; ?>
				<span class="yf-mk-bundle__img"><?php echo wp_kses_post( $yf_p->get_image( 'woocommerce_thumbnail', array( 'alt' => $yf_p->get_name(), 'loading' => 'lazy' ) ) ); ?></span>
				<span class="yf-mk-bundle__t">
					<small><?php echo $yf_i ? esc_html__( 'With', 'yalla-flora' ) : esc_html__( 'This bouquet', 'yalla-flora' ); ?></small>
					<?php if ( $yf_i && $yf_p->is_visible() ) : ?>
						<a href="<?php echo esc_url( $yf_p->get_permalink() ); ?>"><?php echo esc_html( $yf_p->get_name() ); ?></a>
					<?php else : ?>
						<b><?php echo esc_html( $yf_p->get_name() ); ?></b>
					<?php endif; ?>
					<span class="yf-price"><?php echo wp_kses_post( yf_marketing_cart_money( wc_get_price_to_display( $yf_p ) ) ); ?></span>
				</span>
			</li>
		<?php endforeach; ?>
	</ol>
	<div class="yf-mk-bundle__sum">
		<?php if ( $yf_off > 0 ) : ?>
			<?php echo yf_marketing_seal( __( 'Better together', 'yalla-flora' ), yf_marketing_discount_text( $yf_o['discount'], $yf_o['amount'] ), 'pollen' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php endif; ?>
		<p class="yf-price yf-mk-bundle__total">
			<span class="yf-mk-bundle__k"><?php esc_html_e( 'Together', 'yalla-flora' ); ?></span>
			<?php if ( $yf_off > 0 ) : ?>
				<del><?php echo wp_kses_post( yf_marketing_cart_money( $yf_total ) ); ?></del>
				<ins><?php echo wp_kses_post( yf_marketing_cart_money( $yf_total - $yf_off ) ); ?></ins>
			<?php else : ?>
				<ins><?php echo wp_kses_post( yf_marketing_cart_money( $yf_total ) ); ?></ins>
			<?php endif; ?>
		</p>
		<form method="post" action="<?php echo esc_url( get_permalink( $yf_main->get_id() ) ); ?>" class="yf-mk-bundle__form">
			<input type="hidden" name="yf_mk_bundle" value="<?php echo esc_attr( $yf_o['id'] ); ?>">
			<input type="hidden" name="yf_mk_bundle_main" value="<?php echo esc_attr( $yf_main->get_id() ); ?>">
			<?php wp_nonce_field( 'yf_mk_bundle', 'yf_mk_bundle_nonce', false ); ?>
			<button class="yf-btn yf-btn--dark" type="submit"><?php esc_html_e( 'Add the set to my basket', 'yalla-flora' ); ?></button>
		</form>
		<?php if ( $yf_off > 0 ) : ?>
			<p class="yf-mk-bundle__note"><?php esc_html_e( 'The saving applies while every piece is in your basket.', 'yalla-flora' ); ?></p>
		<?php endif; ?>
	</div>
</section>
