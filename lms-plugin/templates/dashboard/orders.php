<?php
/**
 * Order history: the student's WooCommerce orders that contain courses
 * (yalla_lms_user_orders, the same list the Yallapp app shows). Each opens
 * WooCommerce's own order page, with its invoice and payment details.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

/** This filter is documented in includes/courses/class-dashboard.php */
$orders = (array) apply_filters( 'yalla_lms_user_orders', array(), $user->ID );
$good   = array( 'completed', 'processing' );
$warn   = array( 'pending', 'on_hold' );
?>
<div class="yd-head"><h1><?php esc_html_e( 'Order history', 'yalla-lms' ); ?></h1></div>
<?php if ( ! $orders ) : ?>
<div class="yd-blank"><b><?php esc_html_e( 'No orders yet', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'Your course purchases and their invoices show here.', 'yalla-lms' ); ?></p><a class="yl-lbtn pri" href="<?php echo esc_url( get_post_type_archive_link( Post_Types::COURSE ) ); ?>"><?php esc_html_e( 'Explore courses', 'yalla-lms' ); ?></a></div>
<?php else : ?>
<div class="yd-panel"><table class="yd-tbl"><thead><tr><th><?php esc_html_e( 'Order', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Date', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Total', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th></tr></thead><tbody>
	<?php
	foreach ( $orders as $o ) :
		$o     = (array) $o;
		$names = array();
		foreach ( isset( $o['items'] ) ? (array) $o['items'] : array() as $it ) {
			$names[] = isset( $it['name'] ) ? (string) $it['name'] : '';
		}
		$st   = isset( $o['status'] ) ? (string) $o['status'] : '';
		$when = isset( $o['created_at'] ) ? strtotime( (string) $o['created_at'] ) : 0;
		$url  = isset( $o['view_url'] ) ? (string) $o['view_url'] : '';
		?>
	<tr>
	<td>
		<?php if ( $url ) : ?>
		<a href="<?php echo esc_url( $url ); ?>"><b>#<?php echo esc_html( isset( $o['number'] ) ? $o['number'] : '' ); ?></b></a>
		<?php else : ?>
		<b>#<?php echo esc_html( isset( $o['number'] ) ? $o['number'] : '' ); ?></b>
		<?php endif; ?>
		<small><?php echo esc_html( implode( ', ', array_filter( $names ) ) ); ?></small>
	</td>
	<td><bdi><?php echo esc_html( $when ? wp_date( 'j M Y', $when ) : '' ); ?></bdi></td>
	<td class="num"><bdi><?php echo esc_html( isset( $o['total'] ) ? $o['total'] : '' ); ?></bdi>
		<?php if ( ! empty( $o['refunded_total'] ) ) : ?>
		<small><?php /* translators: %s: amount */ echo esc_html( sprintf( __( 'Refunded %s', 'yalla-lms' ), $o['refunded_total'] ) ); ?></small>
		<?php endif; ?>
	</td>
	<td><span class="yd-pill <?php echo esc_attr( in_array( $st, $good, true ) ? 'ok' : ( in_array( $st, $warn, true ) ? 'w' : '' ) ); ?>"><?php echo esc_html( isset( $o['status_label'] ) ? $o['status_label'] : $st ); ?></span></td>
	</tr>
	<?php endforeach; ?>
</tbody></table></div>
<?php endif; ?>
