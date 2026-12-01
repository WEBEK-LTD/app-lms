<?php
/**
 * Instructor › Earnings (Settings › General › Enable Marketplace): balance,
 * payout details, withdrawal requests, the earnings history and the statement.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Payments\Marketplace;
use YallaLMS\Payments\Currency;

defined( 'ABSPATH' ) || exit;

$bal     = Marketplace::balance( $user->ID );
$methods = Marketplace::methods();
$pay     = Marketplace::payout( $user->ID );
$rows    = Marketplace::rows( $user->ID, 200 );
$reqs    = Marketplace::withdrawals( $user->ID, '', 50 );
$rate    = Marketplace::rate_for( $user->ID );
$min     = (float) yalla_lms()->settings()->get( 'general.minimum_withdrawal', 0 );
$hold    = (int) yalla_lms()->settings()->get( 'general.earnings_holding_period', 0 );
$names   = Marketplace::status_names();
$tone    = array(
	'pending'  => 'w',
	'approved' => '',
	'rejected' => 'b',
	'paid'     => 'ok',
);
// phpcs:disable WordPress.Security.NonceVerification.Recommended -- messages and a pre-filled amount after a redirect.
$msg     = isset( $_GET['yl_msg'] ) ? sanitize_key( $_GET['yl_msg'] ) : '';
$amount  = isset( $_GET['yl_amount'] ) ? (float) $_GET['yl_amount'] : (float) get_transient( 'yalla_withdraw_amount_' . $user->ID );
$confirm = ! empty( $_GET['yl_confirmed'] );
// phpcs:enable
$texts = array(
	'details_saved'   => array( 'ok', __( 'Payout details saved.', 'yalla-lms' ) ),
	'details_missing' => array( 'b', __( 'Fill in every required field for this method.', 'yalla-lms' ) ),
	'method'          => array( 'b', __( 'Choose one of the payout methods offered.', 'yalla-lms' ) ),
	'no_method'       => array( 'b', __( 'Save your payout details first.', 'yalla-lms' ) ),
	'not_positive'    => array( 'b', __( 'Enter an amount above 0.', 'yalla-lms' ) ),
	/* translators: %s: minimum amount */
	'below_minimum'   => array( 'b', sprintf( __( 'The smallest amount you can request is %s.', 'yalla-lms' ), Currency::format( $min ) ) ),
	/* translators: %s: available amount */
	'above_balance'   => array( 'b', sprintf( __( 'You can request up to %s, your available balance.', 'yalla-lms' ), Currency::format( max( 0, $bal['available'] ) ) ) ),
	'requested'       => array( 'ok', __( 'Request sent. You’ll hear on WhatsApp and by email when it is processed.', 'yalla-lms' ) ),
);
?>
<div class="yd-head yd-sec-hd"><h1><?php esc_html_e( 'Earnings', 'yalla-lms' ); ?></h1>
<a href="<?php echo esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=yalla_earnings_csv' ), 'yalla_earnings_csv' ) ); ?>"><?php UI::e_icon( 'download', 16 ); ?><?php esc_html_e( 'Download statement (CSV)', 'yalla-lms' ); ?></a></div>

<?php if ( isset( $texts[ $msg ] ) ) : ?>
<div class="yd-panel yd-alert yd-money-msg <?php echo esc_attr( $texts[ $msg ][0] ); ?>" role="status"><p><?php echo esc_html( $texts[ $msg ][1] ); ?></p></div>
<?php elseif ( $confirm && $amount > 0 ) : ?>
<div class="yd-panel yd-alert yd-money-msg ok" role="status"><p><?php esc_html_e( 'Thanks, that was you. Send the request again to finish.', 'yalla-lms' ); ?></p></div>
<?php endif; ?>

<?php if ( $rate <= 0 ) : ?>
<div class="yd-panel yd-alert yd-money-msg w" role="status"><p><?php esc_html_e( 'No commission rate is set for you yet, so sales don’t earn anything for now. The site administrator sets it.', 'yalla-lms' ); ?></p></div>
<?php endif; ?>

<section class="yd-stats yd-money">
<div><span><?php esc_html_e( 'Available', 'yalla-lms' ); ?></span><b><bdi><?php echo esc_html( Currency::format( $bal['available'] ) ); ?></bdi></b></div>
<div><span><?php esc_html_e( 'On hold', 'yalla-lms' ); ?></span><b><bdi><?php echo esc_html( Currency::format( $bal['pending'] ) ); ?></bdi></b></div>
<div><span><?php esc_html_e( 'Requested', 'yalla-lms' ); ?></span><b><bdi><?php echo esc_html( Currency::format( $bal['requested'] ) ); ?></bdi></b></div>
<div><span><?php esc_html_e( 'Paid out', 'yalla-lms' ); ?></span><b><bdi><?php echo esc_html( Currency::format( $bal['paid'] ) ); ?></bdi></b></div>
</section>
<p class="yd-note yd-money-note">
<?php
echo esc_html(
	sprintf(
		/* translators: 1: percent 2: days */
		__( 'You earn %1$s%% of each sale of your courses, after discounts and without tax. New earnings are on hold for %2$s days before you can withdraw them.', 'yalla-lms' ),
		rtrim( rtrim( number_format( $rate, 2, '.', '' ), '0' ), '.' ),
		(string) $hold
	)
);
?>
</p>

<div class="yd-two yd-money-two">
<form class="yd-panel yd-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<h2><?php esc_html_e( 'Payout details', 'yalla-lms' ); ?></h2>
	<input type="hidden" name="action" value="yalla_payout_details"><?php wp_nonce_field( 'yalla_payout_details' ); ?>
	<?php if ( ! $methods ) : ?>
	<p class="yd-note"><?php esc_html_e( 'The site hasn’t chosen any payout methods yet.', 'yalla-lms' ); ?></p>
	<?php else : ?>
	<label><span><?php esc_html_e( 'Method', 'yalla-lms' ); ?></span>
	<select name="method" data-yd-method>
		<?php foreach ( $methods as $id => $label ) : ?>
		<option value="<?php echo esc_attr( $id ); ?>" <?php selected( $pay['method'] ? $pay['method'] : key( $methods ), $id ); ?>><?php echo esc_html( $label ); ?></option>
		<?php endforeach; ?>
	</select></label>
		<?php
		foreach ( $methods as $id => $label ) :
			$saved = isset( $pay['all'][ $id ] ) && is_array( $pay['all'][ $id ] ) ? $pay['all'][ $id ] : array();
			$on    = ( $pay['method'] ? $pay['method'] : key( $methods ) ) === $id;
			?>
	<fieldset data-yd-method-fields="<?php echo esc_attr( $id ); ?>" style="border:0;padding:0;margin:0;display:grid;gap:14px"<?php echo $on ? '' : ' hidden disabled'; ?>>
			<?php foreach ( Marketplace::method_fields( $id ) as $k => $f ) : ?>
		<label><span><?php echo esc_html( $f[0] ); ?></span><input type="<?php echo esc_attr( $f[2] ); ?>" name="d[<?php echo esc_attr( $k ); ?>]" value="<?php echo esc_attr( isset( $saved[ $k ] ) ? $saved[ $k ] : '' ); ?>"<?php echo $f[1] ? ' required' : ''; ?> autocomplete="off" dir="auto"></label>
			<?php endforeach; ?>
	</fieldset>
		<?php endforeach; ?>
	<div class="yd-form-act"><button class="yl-lbtn" type="submit"><?php esc_html_e( 'Save details', 'yalla-lms' ); ?></button></div>
	<?php endif; ?>
</form>

<form class="yd-panel yd-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<h2><?php esc_html_e( 'Request a withdrawal', 'yalla-lms' ); ?></h2>
	<input type="hidden" name="action" value="yalla_withdraw"><?php wp_nonce_field( 'yalla_withdraw' ); ?>
	<?php if ( $pay['method'] ) : ?>
	<p class="yd-note">
		<?php
		/* translators: 1: method 2: details */
		echo esc_html( sprintf( __( 'Paid by %1$s: %2$s', 'yalla-lms' ), Marketplace::method_label( $pay['method'] ), implode( ' · ', Marketplace::details_text( $pay['method'], $pay['details'] ) ) ) );
		?>
	</p>
	<?php endif; ?>
	<label><span><?php esc_html_e( 'Amount', 'yalla-lms' ); ?>
		<em>
		<?php
		echo esc_html(
			$min > 0 && $bal['available'] < $min
				/* translators: %s: minimum amount */
				? sprintf( __( 'The smallest amount you can request is %s.', 'yalla-lms' ), Currency::format( $min ) )
				: ( $min > 0
				/* translators: 1: minimum 2: available */
				? sprintf( __( '%1$s to %2$s', 'yalla-lms' ), Currency::format( $min ), Currency::format( max( 0, $bal['available'] ) ) )
				/* translators: %s: available */
				: sprintf( __( 'up to %s', 'yalla-lms' ), Currency::format( max( 0, $bal['available'] ) ) ) )
		);
		?>
		</em></span>
	<input type="number" name="amount" step="0.01" min="<?php echo esc_attr( (string) ( $min > 0 ? $min : 0.01 ) ); ?>" max="<?php echo esc_attr( (string) max( 0, $bal['available'] ) ); ?>" value="<?php echo esc_attr( $amount > 0 ? (string) $amount : '' ); ?>" required inputmode="decimal" dir="ltr"></label>
	<?php
	$yl_auth = yalla_lms()->auth();
	if ( $yl_auth && ( ! is_callable( array( $yl_auth, 'asks_code_before' ) ) || $yl_auth->asks_code_before( 'Instructor withdrawals' ) ) ) :
		?>
	<small><?php esc_html_e( 'For your security we send you a code on WhatsApp (or by email) before the request goes out.', 'yalla-lms' ); ?></small>
	<?php endif; ?>
	<div class="yd-form-act"><button class="yl-lbtn pri" type="submit"<?php disabled( ! $pay['method'] || $bal['available'] <= 0 || ( $min > 0 && $bal['available'] < $min ) ); ?>><?php esc_html_e( 'Request withdrawal', 'yalla-lms' ); ?></button></div>
</form>
</div>

<?php if ( $reqs ) : ?>
<section class="yd-sec">
<div class="yd-sec-hd"><h2><?php esc_html_e( 'Withdrawal requests', 'yalla-lms' ); ?></h2></div>
<div class="yd-panel yd-scroll"><table class="yd-tbl"><thead><tr><th><?php esc_html_e( 'Date', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Method', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Amount', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th></tr></thead><tbody>
	<?php foreach ( $reqs as $w ) : ?>
	<tr>
	<td><bdi><?php echo esc_html( wp_date( 'j M Y', strtotime( $w['created_at'] . ' UTC' ) ) ); ?></bdi></td>
	<td><?php echo esc_html( Marketplace::method_label( $w['method'] ) ); ?></td>
	<td class="num"><bdi><?php echo esc_html( Currency::format( (float) $w['amount'], $w['currency'] ) ); ?></bdi></td>
	<td><span class="yd-pill <?php echo esc_attr( $tone[ $w['status'] ] ); ?>"><?php echo esc_html( $names[ $w['status'] ] ); ?></span>
		<?php if ( 'paid' === $w['status'] && '' !== $w['reference'] ) : ?>
		<small><?php /* translators: %s: payment reference */ echo esc_html( sprintf( __( 'Reference: %s', 'yalla-lms' ), $w['reference'] ) ); ?></small>
		<?php elseif ( 'rejected' === $w['status'] && '' !== (string) $w['note'] ) : ?>
		<small><?php echo esc_html( $w['note'] ); ?></small>
		<?php endif; ?>
	</td>
	</tr>
	<?php endforeach; ?>
</tbody></table></div>
</section>
<?php endif; ?>

<section class="yd-sec">
<div class="yd-sec-hd"><h2><?php esc_html_e( 'History', 'yalla-lms' ); ?></h2></div>
<?php if ( ! $rows ) : ?>
<div class="yd-blank"><b><?php esc_html_e( 'No earnings yet', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'Each sale of your courses shows here once the order is paid.', 'yalla-lms' ); ?></p></div>
<?php else : ?>
<div class="yd-panel yd-scroll"><table class="yd-tbl"><thead><tr><th><?php esc_html_e( 'Date', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Course', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Sale', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Earning', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Available from', 'yalla-lms' ); ?></th></tr></thead><tbody>
	<?php
	foreach ( $rows as $r ) :
		$sale  = 'sale' === $r['kind'];
		$avail = strtotime( $r['available_at'] . ' UTC' );
		?>
	<tr>
	<td><bdi><?php echo esc_html( wp_date( 'j M Y', strtotime( $r['created_at'] . ' UTC' ) ) ); ?></bdi><small>#<?php echo esc_html( (string) $r['order_id'] ); ?></small></td>
	<td><?php echo esc_html( get_the_title( (int) $r['course_id'] ) ); ?><small><?php echo $sale ? esc_html( sprintf( /* translators: 1: rate 2: share */ __( '%1$s%% rate · %2$s%% share', 'yalla-lms' ), (float) $r['rate'] + 0, round( (float) $r['share'], 2 ) + 0 ) ) : esc_html( $r['note'] ); ?></small></td>
	<td class="num"><bdi><?php echo $sale ? esc_html( Currency::format( (float) $r['base'], $r['currency'] ) ) : '—'; ?></bdi></td>
	<td class="num"><b><bdi><?php echo esc_html( Currency::format( (float) $r['amount'], $r['currency'] ) ); ?></bdi></b>
		<?php
		if ( ! $sale ) :
			?>
		<small><?php esc_html_e( 'Refund', 'yalla-lms' ); ?></small><?php endif; ?></td>
	<td>
		<?php
		if ( $avail > time() ) :
			?>
		<span class="yd-pill w"><bdi><?php echo esc_html( wp_date( 'j M Y', $avail ) ); ?></bdi></span>
			<?php
else :
	?>
		<span class="yd-pill ok"><?php esc_html_e( 'Available', 'yalla-lms' ); ?></span><?php endif; ?></td>
	</tr>
	<?php endforeach; ?>
</tbody></table></div>
<?php endif; ?>
</section>
<?php
// Shows the fields of the chosen payout method only.
wp_add_inline_script( 'yalla-dashboard', "(function(){var s=document.querySelector('[data-yd-method]');if(!s)return;s.addEventListener('change',function(){document.querySelectorAll('[data-yd-method-fields]').forEach(function(f){var on=f.getAttribute('data-yd-method-fields')===s.value;f.hidden=!on;f.disabled=!on;});});})();" );
