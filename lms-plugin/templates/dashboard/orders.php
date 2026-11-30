<?php
/**
 * Order history (WooCommerce orders, or the built-in checkout's).
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\Courses\Dashboard;
use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

$orders = Dashboard::orders( $user->ID );
?>
<div class="yd-head"><h1><?php esc_html_e( 'Order history', 'yalla-lms' ); ?></h1></div>
<?php if ( ! $orders ) : ?>
<div class="yd-blank"><b><?php esc_html_e( 'No orders yet', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'Your purchases and their invoices show here.', 'yalla-lms' ); ?></p><a class="yl-lbtn pri" href="<?php echo esc_url( get_post_type_archive_link( Post_Types::COURSE ) ); ?>"><?php esc_html_e( 'Explore courses', 'yalla-lms' ); ?></a></div>
<?php else : ?>
<div class="yd-panel"><table class="yd-tbl"><thead><tr><th><?php esc_html_e( 'Order', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Date', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Total', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th></tr></thead><tbody>
	<?php foreach ( $orders as $o ) : ?>
		<?php if ( is_object( $o ) && method_exists( $o, 'get_order_number' ) ) : ?>
	<tr><td><a href="<?php echo esc_url( $o->get_view_order_url() ); ?>"><b>#<?php echo esc_html( $o->get_order_number() ); ?></b></a><small>
			<?php
			echo esc_html(
				implode(
					', ',
					array_map(
						function ( $i ) {
							return $i->get_name();
						},
						$o->get_items()
					)
				)
			);
			?>
						</small></td>
	<td><?php echo esc_html( $o->get_date_created() ? $o->get_date_created()->date_i18n( 'j M Y' ) : '' ); ?></td>
	<td class="num"><?php echo wp_kses_post( $o->get_formatted_order_total() ); ?></td>
	<td><span class="yd-pill <?php echo in_array( $o->get_status(), array( 'completed', 'processing' ), true ) ? 'ok' : 'w'; ?>"><?php echo esc_html( wc_get_order_status_name( $o->get_status() ) ); ?></span></td></tr>
			<?php
	else :
		$o = (array) $o;
		?>
	<tr><td><b>#<?php echo esc_html( $o['number'] ?? '' ); ?></b><small><?php echo esc_html( $o['items'] ?? '' ); ?></small></td><td><?php echo esc_html( $o['date'] ?? '' ); ?></td><td class="num"><?php echo esc_html( $o['total'] ?? '' ); ?></td><td><span class="yd-pill"><?php echo esc_html( $o['status'] ?? '' ); ?></span></td></tr>
	<?php endif; ?>
<?php endforeach; ?>
</tbody></table></div>
<?php endif; ?>
