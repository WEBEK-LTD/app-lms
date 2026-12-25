<?php
/**
 * Flora Admin › Dashboard: today at a glance for a florist — orders,
 * sales, the deliveries due today and tomorrow, and what needs doing.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'yf_admin_views',
	function () {
		yf_admin_view(
			'dashboard',
			array(
				'title'  => __( 'Dashboard', 'yalla-flora' ),
				'icon'   => 'layout-dashboard',
				'group'  => '',
				'order'  => 0,
				'cap'    => 'edit_theme_options',
				'render' => 'yf_admin_dashboard',
			)
		);
	}
);

/**
 * Orders whose delivery date is a given day.
 *
 * @param string $ymd Date Y-m-d.
 * @return WC_Order[]
 */
function yf_orders_for_day( $ymd ) {
	if ( ! yf_wc() ) {
		return array();
	}
	return wc_get_orders(
		array(
			'limit'      => 50,
			'status'     => array( 'wc-processing', 'wc-on-hold', 'wc-pending', 'wc-completed' ),
			'meta_key'   => '_yallapp_delivery_date', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			'meta_value' => $ymd, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			'orderby'    => 'date',
			'order'      => 'ASC',
		)
	);
}

/**
 * Sales total and order count since a time.
 *
 * @param int $since Unix time.
 * @return array{0:float,1:int}
 */
function yf_sales_since( $since ) {
	if ( ! yf_wc() ) {
		return array( 0.0, 0 );
	}
	$orders = wc_get_orders(
		array(
			'limit'        => -1,
			'status'       => array( 'wc-processing', 'wc-completed', 'wc-on-hold' ),
			'date_created' => '>=' . (int) $since,
			'return'       => 'objects',
		)
	);
	$sum = 0.0;
	foreach ( $orders as $o ) {
		$sum += (float) $o->get_total();
	}
	return array( $sum, count( $orders ) );
}

/**
 * Draws the dashboard.
 */
function yf_admin_dashboard() {
	$now   = yf_now();
	$today = $now->setTime( 0, 0 );
	list( $day_sum, $day_n )   = yf_sales_since( $today->getTimestamp() );
	list( $week_sum, $week_n ) = yf_sales_since( $today->modify( '-6 days' )->getTimestamp() );
	$due_today    = yf_orders_for_day( $today->format( 'Y-m-d' ) );
	$due_tomorrow = yf_orders_for_day( $today->modify( '+1 day' )->format( 'Y-m-d' ) );
	$money        = function ( $v ) {
		return yf_wc() ? wp_strip_all_tags( wc_price( $v ) ) : number_format_i18n( $v, 2 );
	};
	$tiles = array(
		array( 'shopping-bag', __( 'Orders today', 'yalla-flora' ), number_format_i18n( $day_n ), $money( $day_sum ) ),
		array( 'chart-line', __( 'Last 7 days', 'yalla-flora' ), $money( $week_sum ), sprintf( /* translators: %s: number of orders */ _n( '%s order', '%s orders', $week_n, 'yalla-flora' ), number_format_i18n( $week_n ) ) ),
		array( 'clock', __( 'Deliveries today', 'yalla-flora' ), number_format_i18n( count( $due_today ) ), __( 'Booked for today', 'yalla-flora' ) ),
		array( 'calendar-days', __( 'Deliveries tomorrow', 'yalla-flora' ), number_format_i18n( count( $due_tomorrow ) ), __( 'Prepare the bouquets tonight', 'yalla-flora' ) ),
	);
	?>
	<div class="yl-kpi">
		<?php foreach ( $tiles as $t ) : ?>
			<div class="yl-tile">
				<div class="k"><span><?php echo esc_html( $t[1] ); ?></span><?php yf_ui_e_icon( $t[0], 18 ); ?></div>
				<b><?php echo esc_html( $t[2] ); ?></b>
				<small><?php echo esc_html( $t[3] ); ?></small>
			</div>
		<?php endforeach; ?>
	</div>
	<div class="yl-grid2 yf-even">
		<?php
		foreach ( array(
			array( __( 'To deliver today', 'yalla-flora' ), $due_today ),
			array( __( 'To deliver tomorrow', 'yalla-flora' ), $due_tomorrow ),
		) as $block ) :
			?>
			<div class="yl-tile yl-card">
				<h2 class="yl-h2"><?php echo esc_html( $block[0] ); ?></h2>
				<?php if ( ! $block[1] ) : ?>
					<p class="yl-mut"><?php esc_html_e( 'Nothing booked yet.', 'yalla-flora' ); ?></p>
				<?php else : ?>
					<div class="yl-tbl-wrap"><table class="yl-tbl">
						<thead><tr><th><?php echo esc_html_x( 'Order', 'a customer’s order', 'yalla-flora' ); ?></th><th><?php esc_html_e( 'Time', 'yalla-flora' ); ?></th><th><?php esc_html_e( 'Recipient', 'yalla-flora' ); ?></th><th><?php esc_html_e( 'Area', 'yalla-flora' ); ?></th></tr></thead>
						<tbody>
						<?php
						foreach ( $block[1] as $o ) :
							$rec = (array) $o->get_meta( '_yallapp_recipient' );
							?>
							<tr>
								<td><a href="<?php echo esc_url( $o->get_edit_order_url() ); ?>">#<?php echo esc_html( $o->get_order_number() ); ?></a></td>
								<td><?php echo esc_html( (string) $o->get_meta( '_yallapp_delivery_slot_label' ) ); ?></td>
								<td><?php echo esc_html( trim( ( $rec['name'] ?? '' ) . ' ' . ( $rec['phone'] ?? '' ) ) ); ?></td>
								<td><?php echo esc_html( (string) $o->get_meta( '_yf_zone_label' ) ); ?></td>
							</tr>
						<?php endforeach; ?>
						</tbody>
					</table></div>
				<?php endif; ?>
			</div>
		<?php endforeach; ?>
	</div>
	<div class="yl-tile yl-card">
		<h2 class="yl-h2"><?php esc_html_e( 'Set up your shop', 'yalla-flora' ); ?></h2>
		<ul class="yf-checklist">
			<?php
			$checks = array(
				array( yf_wc(), __( 'WooCommerce is active', 'yalla-flora' ), admin_url( 'plugin-install.php?s=woocommerce&tab=search&type=term' ) ),
				array( function_exists( 'yalla_theme_licensed' ) && yalla_theme_licensed(), __( 'Theme activated with your Yallapp code', 'yalla-flora' ), admin_url( 'themes.php?page=' . YALLA_THEME_LIC_PAGE ) ),
				array( (bool) yf_data( 'zones', array() ), __( 'Delivery zones and prices', 'yalla-flora' ), yf_admin_url( 'delivery' ) ),
				array( '' !== (string) yf_opt( 'mail.smtp_host', '' ), __( 'Email sending (SMTP)', 'yalla-flora' ), yf_admin_url( 'mail' ) ),
				array( function_exists( 'yf_auth_whatsapp_ready' ) ? yf_auth_whatsapp_ready() : '' !== (string) yf_opt( 'auth.waabek_key', '' ), __( 'WhatsApp sign-in (Waabek key)', 'yalla-flora' ), yf_admin_url( 'auth' ) ),
				array( (bool) get_option( 'yf_demo_imported' ), __( 'Demo content imported', 'yalla-flora' ), yf_admin_url( 'demo' ) ),
			);
			foreach ( $checks as $c ) :
				?>
				<li class="<?php echo $c[0] ? 'ok' : ''; ?>"><?php yf_ui_e_icon( $c[0] ? 'circle-check' : 'circle-dot', 17 ); ?><a href="<?php echo esc_url( $c[2] ); ?>"><?php echo esc_html( $c[1] ); ?></a></li>
			<?php endforeach; ?>
		</ul>
	</div>
	<?php
}
