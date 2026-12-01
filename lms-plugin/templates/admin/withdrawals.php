<?php
/**
 * Yalla Admin › Withdrawals: instructors' payout requests (approve, reject
 * with a note, mark paid with a reference) and their balances.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Payments\Marketplace;
use YallaLMS\Payments\Currency;

defined( 'ABSPATH' ) || exit;

$status = isset( $_GET['status'] ) ? sanitize_key( $_GET['status'] ) : 'pending'; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a list filter.
$status = in_array( $status, array_merge( Marketplace::STATUSES, array( 'all', 'balances' ) ), true ) ? $status : 'pending';
$counts = Marketplace::counts();
$names  = Marketplace::status_names();
$tone   = array(
	'pending'  => 'w',
	'approved' => 'brand',
	'rejected' => 'b',
	'paid'     => 'ok',
);
$tabs   = array(
	'pending'  => $names['pending'],
	'approved' => $names['approved'],
	'paid'     => $names['paid'],
	'rejected' => $names['rejected'],
	'all'      => __( 'All', 'yalla-lms' ),
	'balances' => __( 'Balances', 'yalla-lms' ),
);
$form   = function ( $w, $to, $label, $css, $field = '', $placeholder = '' ) use ( $status ) {
	?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="yl-inline" style="gap:6px;flex-wrap:nowrap">
		<input type="hidden" name="action" value="yalla_withdrawal_status"><input type="hidden" name="id" value="<?php echo esc_attr( (string) $w['id'] ); ?>"><input type="hidden" name="to" value="<?php echo esc_attr( $to ); ?>"><input type="hidden" name="back" value="<?php echo esc_attr( $status ); ?>"><?php wp_nonce_field( 'yalla_withdrawal_status' ); ?>
		<?php if ( $field ) : ?>
		<input class="yl-field" style="min-width:150px" name="<?php echo esc_attr( $field ); ?>" required placeholder="<?php echo esc_attr( $placeholder ); ?>" aria-label="<?php echo esc_attr( $placeholder ); ?>">
		<?php endif; ?>
		<button class="yl-btn <?php echo esc_attr( $css ); ?>" type="submit"><?php echo esc_html( $label ); ?></button>
	</form>
	<?php
};
?>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Marketplace', 'yalla-lms' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Withdrawals', 'yalla-lms' ); ?></h1></div>
<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => 'general' ) ) ); ?>"><?php UI::e_icon( 'settings', 15 ); ?><?php esc_html_e( 'Marketplace settings', 'yalla-lms' ); ?></a></div>
</div>

<?php if ( ! Marketplace::enabled() ) : ?>
<div class="yl-alert w"><?php UI::e_icon( 'info', 17 ); ?><div><?php esc_html_e( 'The marketplace is off (Settings › General › Enable Marketplace). Requests made before stay here.', 'yalla-lms' ); ?></div></div>
<?php elseif ( '' === (string) yalla_lms()->settings()->get( 'general.instructor_commission_rate', '' ) ) : ?>
<div class="yl-alert w"><?php UI::e_icon( 'info', 17 ); ?><div><?php esc_html_e( 'No site-wide commission rate is set, so instructors without their own rate earn nothing. Set it in Settings › General › Marketplace.', 'yalla-lms' ); ?></div></div>
<?php endif; ?>

<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Withdrawals', 'yalla-lms' ); ?>">
	<?php foreach ( $tabs as $k => $label ) : ?>
	<a class="<?php echo $k === $status ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'withdrawals', array( 'status' => $k ) ) ); ?>"><?php echo esc_html( $label ); ?>
		<?php
		if ( isset( $counts[ $k ] ) ) :
			?>
		<span><?php echo esc_html( (string) $counts[ $k ] ); ?></span><?php endif; ?></a>
	<?php endforeach; ?>
</nav>
</div>

<div class="yl-tile yl-card">
<?php
if ( 'balances' === $status ) :
	$ids = Marketplace::earners();
	if ( ! $ids ) :
		?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'wallet', 24 ); ?></span><b><?php esc_html_e( 'No earnings yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Instructors earn when an order with their courses is paid.', 'yalla-lms' ); ?></div>
	<?php else : ?>
	<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Instructor', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Earned', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'On hold', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Requested', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Paid out', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Available', 'yalla-lms' ); ?></th><th></th></tr></thead><tbody>
		<?php
		foreach ( $ids as $uid ) :
			$u = get_userdata( $uid );
			$b = Marketplace::balance( $uid );
			?>
	<tr>
	<td><a href="<?php echo esc_url( Yalla_Admin::url( 'instructors', array( 'user' => $uid ) ) ); ?>"><b><?php echo esc_html( $u ? $u->display_name : '#' . $uid ); ?></b></a></td>
	<td class="num r"><bdi><?php echo esc_html( Currency::format( $b['earned'] ) ); ?></bdi></td>
	<td class="num r"><bdi><?php echo esc_html( Currency::format( $b['pending'] ) ); ?></bdi></td>
	<td class="num r"><bdi><?php echo esc_html( Currency::format( $b['requested'] ) ); ?></bdi></td>
	<td class="num r"><bdi><?php echo esc_html( Currency::format( $b['paid'] ) ); ?></bdi></td>
	<td class="num r"><b><bdi><?php echo esc_html( Currency::format( $b['available'] ) ); ?></bdi></b></td>
	<td class="yl-actions"><a class="yl-btn ghost" href="<?php echo esc_url( wp_nonce_url( add_query_arg( 'user', $uid, admin_url( 'admin-post.php?action=yalla_earnings_csv' ) ), 'yalla_earnings_csv' ) ); ?>"><?php UI::e_icon( 'download', 15 ); ?><?php esc_html_e( 'Statement', 'yalla-lms' ); ?></a></td>
	</tr>
		<?php endforeach; ?>
	</tbody></table></div>
		<?php
	endif;
else :
	$rows = Marketplace::withdrawals( 0, 'all' === $status ? '' : $status, Yalla_Admin::per_page() * 5 );
	if ( ! $rows ) :
		?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'wallet', 24 ); ?></span><b><?php esc_html_e( 'No requests here', 'yalla-lms' ); ?></b><?php esc_html_e( 'Instructors request withdrawals from the Earnings tab of their dashboard.', 'yalla-lms' ); ?></div>
	<?php else : ?>
	<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Instructor', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Amount', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Pay to', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th><th></th></tr></thead><tbody>
		<?php
		foreach ( $rows as $w ) :
			$u       = get_userdata( (int) $w['user_id'] );
			$details = json_decode( (string) $w['details'], true );
			$avail   = Marketplace::balance( (int) $w['user_id'] )['available'];
			?>
	<tr>
	<td><a href="<?php echo esc_url( Yalla_Admin::url( 'instructors', array( 'user' => (int) $w['user_id'] ) ) ); ?>"><b><?php echo esc_html( $u ? $u->display_name : '#' . $w['user_id'] ); ?></b></a><div class="yl-mut" style="font-size:13px"><bdi><?php echo esc_html( wp_date( 'j M Y, H:i', strtotime( $w['created_at'] . ' UTC' ) ) ); ?></bdi></div></td>
	<td class="num r"><b><bdi><?php echo esc_html( Currency::format( (float) $w['amount'], $w['currency'] ) ); ?></bdi></b>
			<?php if ( $avail < 0 && in_array( $w['status'], array( 'pending', 'approved' ), true ) ) : ?>
		<div class="yl-mut" style="font-size:12.5px"><?php esc_html_e( 'A refund came in after this request: the balance is below 0.', 'yalla-lms' ); ?></div>
		<?php endif; ?>
	</td>
	<td class="yl-wrap"><b><?php echo esc_html( Marketplace::method_label( $w['method'] ) ); ?></b>
			<?php foreach ( Marketplace::details_text( $w['method'], is_array( $details ) ? $details : array() ) as $line ) : ?>
		<div class="yl-mut" style="font-size:13px" dir="auto"><?php echo esc_html( $line ); ?></div>
		<?php endforeach; ?>
	</td>
	<td><span class="yl-tag <?php echo esc_attr( $tone[ $w['status'] ] ); ?>"><?php echo esc_html( $names[ $w['status'] ] ); ?></span>
			<?php if ( '' !== $w['reference'] ) : ?>
		<div class="yl-mut" style="font-size:13px"><?php /* translators: %s: reference */ echo esc_html( sprintf( __( 'Reference: %s', 'yalla-lms' ), $w['reference'] ) ); ?></div>
		<?php endif; ?>
			<?php if ( '' !== (string) $w['note'] ) : ?>
		<div class="yl-mut" style="font-size:13px"><?php echo esc_html( $w['note'] ); ?></div>
		<?php endif; ?>
	</td>
	<td class="yl-actions">
			<?php if ( in_array( $w['status'], array( 'pending', 'approved' ), true ) ) : ?>
		<div style="display:grid;gap:6px;justify-items:end">
				<?php
				if ( 'pending' === $w['status'] ) {
					$form( $w, 'approved', __( 'Approve', 'yalla-lms' ), '' );
				}
				$form( $w, 'paid', __( 'Mark as paid', 'yalla-lms' ), 'pri', 'reference', __( 'Payment reference', 'yalla-lms' ) );
				$form( $w, 'rejected', __( 'Reject', 'yalla-lms' ), 'ghost', 'note', __( 'Reason for the instructor', 'yalla-lms' ) );
				?>
		</div>
		<?php endif; ?>
	</td>
	</tr>
		<?php endforeach; ?>
	</tbody></table></div>
		<?php
	endif;
endif;
?>
</div>
