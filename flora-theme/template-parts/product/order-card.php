<?php
/**
 * An order as a card: number, status, the bouquets' photos, delivery day and
 * slot, recipient, total and the order's actions.
 *
 * $args: order (WC_Order).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_o = isset( $args['order'] ) ? $args['order'] : null;
if ( ! $yf_o instanceof WC_Order ) {
	return;
}
$yf_d     = yf_account_order_delivery( $yf_o );
$yf_items = $yf_o->get_items();
$yf_names = array();
$yf_thumb = array();
foreach ( $yf_items as $yf_item ) {
	$yf_names[] = $yf_item->get_name();
	$yf_prod    = $yf_item->get_product();
	if ( $yf_prod && count( $yf_thumb ) < 3 ) {
		$yf_thumb[] = $yf_prod->get_image( 'woocommerce_gallery_thumbnail', array( 'alt' => '' ) );
	}
}
$yf_count   = $yf_o->get_item_count() - $yf_o->get_item_count_refunded();
$yf_status  = $yf_o->get_status();
$yf_actions = wc_get_account_orders_actions( $yf_o );
?>
<article class="yf-order yf-order--<?php echo esc_attr( $yf_status ); ?>">
	<div class="yf-order__head">
		<p class="yf-order__no">
			<a href="<?php echo esc_url( $yf_o->get_view_order_url() ); ?>">
				<?php
				/* translators: %s: order number */
				echo esc_html( sprintf( __( 'Order No. %s', 'yalla-flora' ), $yf_o->get_order_number() ) );
				?>
			</a>
			<?php if ( $yf_o->get_date_created() ) : ?>
				<time class="yf-order__date" datetime="<?php echo esc_attr( $yf_o->get_date_created()->date( 'c' ) ); ?>"><?php echo esc_html( wc_format_datetime( $yf_o->get_date_created() ) ); ?></time>
			<?php endif; ?>
		</p>
		<span class="yf-pill yf-order__status yf-order__status--<?php echo esc_attr( $yf_status ); ?>"><?php echo esc_html( wc_get_order_status_name( $yf_status ) ); ?></span>
	</div>
	<div class="yf-order__body">
		<?php if ( $yf_thumb ) : ?>
			<div class="yf-order__thumbs" aria-hidden="true">
				<?php
				foreach ( $yf_thumb as $yf_t ) {
					echo '<span>' . $yf_t . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup.
				}
				?>
			</div>
		<?php endif; ?>
		<div class="yf-order__what">
			<p class="yf-order__items"><?php echo esc_html( implode( ', ', array_slice( $yf_names, 0, 3 ) ) . ( count( $yf_names ) > 3 ? '…' : '' ) ); ?></p>
			<dl class="yf-order__facts">
				<?php if ( '' !== $yf_d['date'] ) : ?>
					<div><dt><?php esc_html_e( 'Delivery', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( $yf_d['date'] . ( '' !== $yf_d['slot'] ? ' · ' . $yf_d['slot'] : '' ) ); ?></dd></div>
				<?php endif; ?>
				<?php if ( '' !== $yf_d['recipient'] ) : ?>
					<div><dt><?php esc_html_e( 'For', 'yalla-flora' ); ?></dt><dd><?php echo esc_html( $yf_d['recipient'] . ( '' !== $yf_d['zone'] ? ', ' . $yf_d['zone'] : '' ) ); ?></dd></div>
				<?php endif; ?>
				<div>
					<dt><?php esc_html_e( 'Total', 'yalla-flora' ); ?></dt>
					<dd class="yf-price">
						<?php
						echo wp_kses_post( $yf_o->get_formatted_order_total() );
						/* translators: %s: number of items */
						echo ' <span class="yf-order__n">' . esc_html( sprintf( _n( '%s item', '%s items', $yf_count, 'yalla-flora' ), yf_num( $yf_count ) ) ) . '</span>';
						?>
					</dd>
				</div>
			</dl>
		</div>
	</div>
	<?php if ( $yf_actions ) : ?>
		<div class="yf-order__actions">
			<?php
			foreach ( $yf_actions as $yf_key => $yf_action ) {
				$yf_cls = 'view' === $yf_key ? 'yf-btn yf-btn--ghost yf-btn--sm' : 'yf-btn yf-btn--link';
				/* translators: 1: action (View, Pay…), 2: order number */
				$yf_aria = empty( $yf_action['aria-label'] ) ? sprintf( __( '%1$s order No. %2$s', 'yalla-flora' ), $yf_action['name'], $yf_o->get_order_number() ) : $yf_action['aria-label'];
				echo '<a href="' . esc_url( $yf_action['url'] ) . '" class="woocommerce-button button ' . esc_attr( $yf_key ) . ' ' . esc_attr( $yf_cls ) . '" aria-label="' . esc_attr( $yf_aria ) . '">' . esc_html( $yf_action['name'] ) . '</a>';
			}
			?>
		</div>
	<?php endif; ?>
</article>
