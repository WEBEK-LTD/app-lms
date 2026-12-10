<?php
/**
 * Coupon tickets with a copy button (and "Apply" in the cart).
 *
 * @package YallaFlora
 *
 * @var array $args label, tickets (code, big, what, cond), context (product|cart).
 */

defined( 'ABSPATH' ) || exit;

if ( empty( $args['tickets'] ) ) {
	return;
}
$yf_cart = 'cart' === ( $args['context'] ?? '' );
?>
<div class="yf-mk-coupons yf-mk-coupons--<?php echo esc_attr( $yf_cart ? 'cart' : 'product' ); ?>">
	<p class="yf-eyebrow"><?php echo esc_html( $args['label'] ); ?></p>
	<ul class="yf-mk-tickets" role="list">
		<?php foreach ( (array) $args['tickets'] as $yf_t ) : ?>
			<li class="yf-mk-ticket">
				<span class="yf-mk-ticket__big"><?php echo esc_html( $yf_t['big'] ); ?></span>
				<span class="yf-mk-ticket__body">
					<b><?php echo esc_html( $yf_t['what'] ); ?></b>
					<?php if ( '' !== $yf_t['cond'] ) : ?>
						<small><?php echo esc_html( $yf_t['cond'] ); ?></small>
					<?php endif; ?>
				</span>
				<span class="yf-mk-ticket__code">
					<code><?php echo esc_html( strtoupper( $yf_t['code'] ) ); ?></code>
					<button type="button" class="yf-btn yf-btn--link yf-btn--sm" data-yf-copy="<?php echo esc_attr( strtoupper( $yf_t['code'] ) ); ?>"><?php esc_html_e( 'Copy code', 'yalla-flora' ); ?></button>
					<?php if ( $yf_cart ) : ?>
						<button type="button" class="yf-btn yf-btn--ghost yf-btn--sm" data-yf-apply="<?php echo esc_attr( $yf_t['code'] ); ?>" hidden><?php esc_html_e( 'Apply', 'yalla-flora' ); ?></button>
					<?php endif; ?>
				</span>
			</li>
		<?php endforeach; ?>
	</ul>
	<p class="yf-mk-sr" role="status" aria-live="polite" data-yf-copy-status></p>
</div>
