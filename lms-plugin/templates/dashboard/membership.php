<?php
/**
 * Membership: the student's plans (status, expiry, renew), the courses they
 * include, and the plans on sale.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\Payments\Memberships;
use YallaLMS\Payments\Currency;
use YallaLMS\Courses\Enrolments;

defined( 'ABSPATH' ) || exit;

$mine  = Memberships::of_user( $user->ID );
$plans = Memberships::plans();
$names = array(
	'active'    => __( 'Active', 'yalla-lms' ),
	'on_hold'   => __( 'On hold', 'yalla-lms' ),
	'expired'   => __( 'Ended', 'yalla-lms' ),
	'cancelled' => __( 'Cancelled', 'yalla-lms' ),
);
$have  = array();
$msg   = isset( $_GET['yl_msg'] ) ? sanitize_key( $_GET['yl_msg'] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a message after a redirect.
?>
<div class="yd-head"><h1><?php esc_html_e( 'Membership', 'yalla-lms' ); ?></h1></div>
<?php if ( 'renew_off' === $msg ) : ?>
<div class="yd-panel yd-alert yd-money-msg b" role="status"><p><?php esc_html_e( 'This plan can’t be renewed online right now. Contact the academy.', 'yalla-lms' ); ?></p></div>
<?php endif; ?>

<?php
foreach ( $mine as $m ) :
	$plan = Memberships::plan( (int) $m['plan_id'] );
	if ( ! $plan ) {
		continue;
	}
	$have[] = (int) $plan['id'];
	$active = Memberships::is_active( $m );
	$status = $active ? 'active' : ( 'active' === $m['status'] ? 'expired' : $m['status'] );
	$ends   = $m['expires_at'] ? strtotime( $m['expires_at'] . ' UTC' ) : 0;
	$renew  = $m['renewal_order_id'] && function_exists( 'wc_get_order' ) ? wc_get_order( (int) $m['renewal_order_id'] ) : null;
	$sub    = (int) $m['subscription_id'] && function_exists( 'wcs_get_subscription' ) ? wcs_get_subscription( (int) $m['subscription_id'] ) : null;
	?>
<section class="yd-panel" style="margin-bottom:18px">
	<div class="yd-sec-hd" style="flex-wrap:wrap;gap:10px"><h2 style="margin:0"><?php echo esc_html( $plan['title'] ); ?></h2><span class="yd-pill <?php echo esc_attr( $active ? 'ok' : 'b' ); ?>"><?php echo esc_html( $names[ $status ] ); ?></span></div>
	<p class="yd-note">
	<?php
	echo esc_html( Memberships::scope_label( $plan ) ) . ' · ';
	if ( ! $ends ) {
		esc_html_e( 'Lifetime access', 'yalla-lms' );
	} elseif ( $active ) {
		/* translators: %s: date */
		echo esc_html( sprintf( $sub ? __( 'Renews automatically. Paid until %s', 'yalla-lms' ) : __( 'Ends on %s', 'yalla-lms' ), wp_date( get_option( 'date_format' ), $ends ) ) );
	} else {
		/* translators: %s: date */
		echo esc_html( sprintf( __( 'Ended on %s', 'yalla-lms' ), wp_date( get_option( 'date_format' ), $ends ) ) );
	}
	?>
	</p>
	<div class="yd-form-act" style="flex-wrap:wrap">
	<?php if ( $sub && is_callable( array( $sub, 'get_view_order_url' ) ) ) : ?>
		<a class="yl-lbtn" href="<?php echo esc_url( $sub->get_view_order_url() ); ?>"><?php esc_html_e( 'Manage subscription', 'yalla-lms' ); ?></a>
	<?php elseif ( $ends && Memberships::product_on_sale( $plan ) ) : ?>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_membership_renew"><input type="hidden" name="id" value="<?php echo esc_attr( (string) $m['id'] ); ?>"><?php wp_nonce_field( 'yalla_membership_renew' ); ?>
		<button class="yl-lbtn pri" type="submit"><?php echo $renew && $renew->has_status( array( 'pending', 'failed' ) ) ? esc_html__( 'Pay the renewal', 'yalla-lms' ) : esc_html__( 'Renew', 'yalla-lms' ); ?></button></form>
		<span class="yd-msg"><?php /* translators: 1: price 2: period */ echo esc_html( sprintf( __( '%1$s for %2$s more', 'yalla-lms' ), Currency::format( (float) Memberships::price( $plan ) ), Memberships::period_label( $plan ) ) ); ?></span>
	<?php endif; ?>
	</div>
	<?php
	if ( $active && 'courses' === $plan['scope'] ) :
		?>
	<ul style="margin:14px 0 0;padding:0;list-style:none;display:grid;gap:8px">
		<?php foreach ( $plan['courses'] as $cid ) : ?>
		<li><a href="<?php echo esc_url( get_permalink( (int) $cid ) ); ?>"><?php echo esc_html( get_the_title( (int) $cid ) ); ?></a> <?php echo Enrolments::is_enrolled( $user->ID, (int) $cid ) ? '<span class="yd-pill ok">' . esc_html__( 'Joined', 'yalla-lms' ) . '</span>' : ''; ?></li>
		<?php endforeach; ?>
	</ul>
	<?php elseif ( $active ) : ?>
	<p class="yd-note" style="margin-top:12px"><?php esc_html_e( 'Open any included course and choose “Start with your membership”.', 'yalla-lms' ); ?> <a href="<?php echo esc_url( get_post_type_archive_link( \YallaLMS\Courses\Post_Types::COURSE ) ); ?>"><?php esc_html_e( 'Browse courses', 'yalla-lms' ); ?></a></p>
	<?php endif; ?>
</section>
<?php endforeach; ?>

<?php
$offer = array();
foreach ( $plans as $p ) {
	if ( ! in_array( (int) $p['id'], $have, true ) && Memberships::join_url( $p ) ) {
		$offer[] = $p;
	}
}
if ( $offer ) :
	?>
<section class="yd-sec">
<div class="yd-sec-hd"><h2><?php echo $mine ? esc_html__( 'Other plans', 'yalla-lms' ) : esc_html__( 'Plans', 'yalla-lms' ); ?></h2></div>
<div class="yd-plans">
	<?php foreach ( $offer as $p ) : ?>
<div class="yd-panel yd-plan">
	<h3><?php echo esc_html( $p['title'] ); ?></h3>
	<span class="yd-price"><bdi><?php echo esc_html( Currency::format( (float) Memberships::price( $p ) ) ); ?></bdi></span>
	<p><?php echo esc_html( Memberships::period_label( $p ) . ' · ' . Memberships::scope_label( $p ) ); ?></p>
		<?php if ( '' !== trim( $p['description'] ) ) : ?>
	<p><?php echo esc_html( $p['description'] ); ?></p>
		<?php endif; ?>
	<a class="yl-lbtn pri" href="<?php echo esc_url( Memberships::join_url( $p ) ); ?>"><?php esc_html_e( 'Join', 'yalla-lms' ); ?></a>
</div>
	<?php endforeach; ?>
</div>
</section>
<?php elseif ( ! $mine ) : ?>
<div class="yd-blank"><b><?php esc_html_e( 'No membership plans yet', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'When the academy offers a membership, you can join it here.', 'yalla-lms' ); ?></p></div>
<?php endif; ?>
