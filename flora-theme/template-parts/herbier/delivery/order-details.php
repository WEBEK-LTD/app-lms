<?php
/**
 * Herbier: the delivery of an order (receipt, My Account › Order) as a
 * record, with the card shown as it will be written.
 *
 * @package YallaFlora
 *
 * @var array $args order (WC_Order), details (key => {label, value, url?}).
 */

defined( 'ABSPATH' ) || exit;

$hb_details = (array) $args['details'];
$hb_card    = isset( $hb_details['card'] ) ? $hb_details['card'] : null;
unset( $hb_details['card'] );
$hb_order = isset( $args['order'] ) ? $args['order'] : null;
$hb_to    = $hb_order instanceof WC_Order ? trim( (string) $hb_order->get_shipping_first_name() ) : '';
$hb_date  = $hb_order instanceof WC_Order ? (string) $hb_order->get_meta( '_yallapp_delivery_date' ) : '';
$hb_from  = $hb_order instanceof WC_Order ? trim( (string) $hb_order->get_billing_first_name() ) : '';
$hb_anon  = $hb_order instanceof WC_Order && (bool) $hb_order->get_meta( '_yallapp_gift_anonymous' );
?>
<section class="hb-dlv" aria-labelledby="hb-dlv-t">
	<h2 class="hb-label" id="hb-dlv-t"><span class="hb-mono">§</span> <?php esc_html_e( 'The delivery', 'yalla-flora' ); ?></h2>
	<table class="hb-record">
		<tbody>
			<?php foreach ( $hb_details as $hb_d ) : ?>
				<tr>
					<th scope="row"><?php echo esc_html( $hb_d['label'] ); ?></th>
					<td>
						<?php if ( isset( $hb_d['url'] ) ) : ?>
							<a href="<?php echo esc_url( $hb_d['url'] ); ?>" target="_blank" rel="noopener nofollow"><?php esc_html_e( 'Open the map', 'yalla-flora' ); ?></a>
						<?php else : ?>
							<?php echo nl2br( esc_html( $hb_d['value'] ) ); ?>
						<?php endif; ?>
					</td>
				</tr>
			<?php endforeach; ?>
		</tbody>
	</table>
	<?php if ( $hb_card ) : ?>
		<figure class="hb-card">
			<div class="hb-card__sheet">
				<div class="hb-card__page hb-card__page--l">
					<p class="hb-card__mark"><?php echo esc_html( yf_hb_shop_name() ); ?></p>
					<dl class="hb-card__meta">
						<div><dt><?php esc_html_e( 'For', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( '' !== $hb_to ? $hb_to : '—' ); ?></dd></div>
						<div><dt><?php esc_html_e( 'Day', 'yalla-flora' ); ?></dt><dd class="hb-mono"><?php echo esc_html( '' !== $hb_date && function_exists( 'yf_delivery_date_label' ) ? yf_delivery_date_label( $hb_date, false ) : '—' ); ?></dd></div>
					</dl>
					<span class="hb-card__ticks" aria-hidden="true"></span>
				</div>
				<div class="hb-card__page hb-card__page--r">
					<p class="hb-card__text" dir="auto"><?php echo esc_html( $hb_card['value'] ); ?></p>
					<p class="hb-card__sign" dir="auto"><?php echo esc_html( $hb_anon ? __( 'A secret admirer', 'yalla-flora' ) : $hb_from ); ?></p>
				</div>
			</div>
			<figcaption class="hb-card__cap"><span class="hb-mono">Fig.</span> <?php echo esc_html( $hb_card['label'] ); ?></figcaption>
		</figure>
	<?php endif; ?>
</section>
