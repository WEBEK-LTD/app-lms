<?php
/**
 * The delivery on the thank-you page and My Account › Order.
 *
 * @package YallaFlora
 *
 * @var array $args order (WC_Order), details (key => {label, value, url?}).
 */

defined( 'ABSPATH' ) || exit;

$details = (array) $args['details'];
$card    = isset( $details['card'] ) ? $details['card'] : null;
unset( $details['card'] );
?>
<section class="yf-dlv-order" aria-labelledby="yf-dlv-order-t">
	<h2 class="yf-h3 yf-dlv-order__title" id="yf-dlv-order-t"><?php echo wp_kses_post( yf_accent( __( 'The {delivery}', 'yalla-flora' ) ) ); ?></h2>
	<div class="yf-dlv-order__grid">
		<dl class="yf-dlv-order__list">
			<?php foreach ( $details as $d ) : ?>
				<div>
					<dt><?php echo esc_html( $d['label'] ); ?></dt>
					<dd>
						<?php if ( isset( $d['url'] ) ) : ?>
							<a href="<?php echo esc_url( $d['url'] ); ?>" target="_blank" rel="noopener nofollow"><?php esc_html_e( 'Open the map', 'yalla-flora' ); ?></a>
						<?php else : ?>
							<?php echo yf_delivery_detail_html( $d['value'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped line by line. ?>
						<?php endif; ?>
					</dd>
				</div>
			<?php endforeach; ?>
		</dl>
		<?php if ( $card ) : ?>
			<figure class="yf-dlv-order__card">
				<div class="yf-tag yf-cardw__tag">
					<p class="yf-cardw__text" dir="auto"><?php echo nl2br( esc_html( $card['value'] ) ); ?></p>
				</div>
				<figcaption class="yf-cardw__cap"><?php echo esc_html( $card['label'] ); ?></figcaption>
			</figure>
		<?php endif; ?>
	</div>
</section>
