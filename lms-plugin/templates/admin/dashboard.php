<?php
/**
 * Yalla Admin home.
 *
 * @var \YallaLMS\Core\Settings          $settings
 * @var \YallaLMS\License\License_Client $license
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Dashboard_Data as D;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

$rev      = D::revenue();
$students = D::new_students();
$codes    = D::codes_today();
$attn     = D::attention( $settings, $license );
$orders   = D::recent_orders();
$w        = function ( $k ) use ( $settings ) {
	return $settings->enabled( 'admin.widgets_' . $k );
};
$series   = $rev ? $rev['daily'] : $students['daily'];
$line     = D::path( $series );
?>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( wp_date( 'l, j F' ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Dashboard', 'yalla-lms' ); ?></h1></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => 'protection' ) ) ); ?>"><?php UI::e_icon( 'shield-check', 15 ); ?><?php esc_html_e( 'Content protection', 'yalla-lms' ); ?></a>
	<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => 'login' ) ) ); ?>"><?php UI::e_icon( 'key-round', 15 ); ?><?php esc_html_e( 'Login & OTP', 'yalla-lms' ); ?></a>
</div>
</div>

<div class="yl-kpi">
<?php if ( $w( 'revenue' ) ) : ?>
<div class="yl-tile"><div class="k"><?php esc_html_e( 'Revenue · 30 days', 'yalla-lms' ); ?>
	<?php
	$d = $rev ? D::delta( $rev['total'], $rev['prev'] ) : null; if ( null !== $d ) :
		?>
	<span style="color:var(<?php echo $d >= 0 ? '--ok' : '--bad'; ?>);font-weight:700;font-size:12px"><?php echo esc_html( ( $d >= 0 ? '+' : '' ) . $d . '%' ); ?></span><?php endif; ?></div>
		<?php
		if ( $rev ) :
			?>
			<b><?php echo esc_html( D::money( $rev['total'] ) ); ?></b><small><?php /* translators: %d: orders */ echo esc_html( sprintf( _n( '%d order', '%d orders', $rev['count'], 'yalla-lms' ), $rev['count'] ) ); ?></small>
			<?php
	else :
		?>
		<b>—</b><small><?php esc_html_e( 'Shows after your first sale', 'yalla-lms' ); ?></small><?php endif; ?></div>
<?php endif; ?>
<?php if ( $w( 'new_enrolments' ) ) : ?>
<div class="yl-tile"><div class="k"><?php esc_html_e( 'New students · 30 days', 'yalla-lms' ); ?>
	<?php
	$d = D::delta( $students['count'], $students['prev'] ); if ( null !== $d ) :
		?>
	<span style="color:var(<?php echo $d >= 0 ? '--ok' : '--bad'; ?>);font-weight:700;font-size:12px"><?php echo esc_html( ( $d >= 0 ? '+' : '' ) . $d . '%' ); ?></span><?php endif; ?></div><b><?php echo esc_html( number_format_i18n( $students['count'] ) ); ?></b><small><?php /* translators: %s: total accounts */ echo esc_html( sprintf( __( '%s accounts in total', 'yalla-lms' ), number_format_i18n( $students['total'] ) ) ); ?></small></div>
<?php endif; ?>
<?php if ( $w( 'whatsapp_codes_and_app_users' ) ) : ?>
<div class="yl-tile"><div class="k"><?php esc_html_e( 'Sign-in codes · 24 h', 'yalla-lms' ); ?></div><b><?php echo esc_html( number_format_i18n( $codes['sent'] ) ); ?></b><small><?php echo null === $codes['delivered'] ? esc_html__( 'No codes sent yet', 'yalla-lms' ) : esc_html( sprintf( /* translators: %s: percent */ __( '%s%% delivered', 'yalla-lms' ), $codes['delivered'] ) ); ?></small></div>
<?php endif; ?>
<?php if ( $w( 'exam_pass_rate' ) ) : ?>
<div class="yl-tile"><div class="k"><?php esc_html_e( 'Exam pass rate', 'yalla-lms' ); ?></div><b>—</b><small><?php esc_html_e( 'Shows after your first exam', 'yalla-lms' ); ?></small></div>
<?php endif; ?>
<?php if ( $w( 'waiting_for_grading' ) ) : ?>
<div class="yl-tile"><div class="k"><?php esc_html_e( 'Waiting for grading', 'yalla-lms' ); ?></div><b>0</b><small><?php esc_html_e( 'Essays and assignments', 'yalla-lms' ); ?></small></div>
<?php endif; ?>
</div>

<div class="yl-grid2">
<?php if ( $w( 'revenue_and_enrolments_chart' ) ) : ?>
<div class="yl-tile yl-card"><div class="yl-h2"><?php echo $rev ? esc_html__( 'Revenue', 'yalla-lms' ) : esc_html__( 'New students', 'yalla-lms' ); ?><span class="yl-mut" style="font-size:13px;font-weight:500"><?php esc_html_e( 'Last 30 days', 'yalla-lms' ); ?></span></div>
	<div class="yl-chart">
		<?php if ( max( array_merge( array( 0 ), array_values( $series ) ) ) > 0 && $line ) : ?>
	<svg viewBox="0 0 600 220" preserveAspectRatio="none" role="img" aria-label="<?php esc_attr_e( 'Last 30 days', 'yalla-lms' ); ?>">
	<g stroke="var(--line)" stroke-width="1"><line x1="0" y1="55" x2="600" y2="55"/><line x1="0" y1="110" x2="600" y2="110"/><line x1="0" y1="165" x2="600" y2="165"/></g>
	<polygon points="0,220 <?php echo esc_attr( $line ); ?> 600,220" fill="var(--brand-soft)"/>
	<polyline points="<?php echo esc_attr( $line ); ?>" fill="none" stroke="var(--brand)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
	</svg>
	<?php else : ?>
	<div class="yl-empty" style="padding-top:90px"><b><?php esc_html_e( 'Nothing to chart yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'The line appears as students sign up and buy.', 'yalla-lms' ); ?></div>
	<?php endif; ?>
	</div>
	<div style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px" class="yl-mut">
	<?php
	$keys = array_keys( $series ); foreach ( array( 0, 7, 14, 21, 29 ) as $i ) :
		?>
		<span><?php echo esc_html( isset( $keys[ $i ] ) ? wp_date( 'j M', strtotime( $keys[ $i ] ) ) : '' ); ?></span><?php endforeach; ?></div>
</div>
<?php endif; ?>
<?php if ( $w( 'needs_your_attention' ) ) : ?>
<div class="yl-tile yl-card"><div class="yl-h2"><?php esc_html_e( 'Needs your attention', 'yalla-lms' ); ?></div>
		<?php if ( ! $attn ) : ?>
	<div class="yl-alert ok"><?php UI::e_icon( 'circle-check', 17 ); ?><div><b><?php esc_html_e( 'All clear', 'yalla-lms' ); ?></b><div class="yl-mut"><?php esc_html_e( 'Nothing needs you right now.', 'yalla-lms' ); ?></div></div></div>
	<?php endif; ?>
		<?php foreach ( $attn as $a ) : ?>
	<a class="yl-alert <?php echo esc_attr( $a[0] ); ?>" href="<?php echo esc_url( $a[4] ); ?>"><?php UI::e_icon( $a[1], 17 ); ?><div><b><?php echo esc_html( $a[2] ); ?></b><div class="yl-mut"><?php echo esc_html( $a[3] ); ?></div></div></a>
	<?php endforeach; ?>
</div>
<?php endif; ?>
</div>

<div class="yl-grid3">
<?php if ( $w( 'recent_orders' ) ) : ?>
<div class="yl-tile yl-card"><div class="yl-h2"><?php esc_html_e( 'Recent orders', 'yalla-lms' ); ?>
	<?php
	if ( null !== $orders ) :
		?>
	<a href="<?php echo esc_url( admin_url( 'admin.php?page=wc-orders' ) ); ?>"><?php esc_html_e( 'All orders', 'yalla-lms' ); ?></a><?php endif; ?></div>
		<?php if ( empty( $orders ) ) : ?>
	<div class="yl-empty"><b><?php esc_html_e( 'No orders yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Orders appear here as soon as someone buys.', 'yalla-lms' ); ?></div>
			<?php
	else :
		foreach ( $orders as $o ) :
			?>
	<div class="yl-li"><div class="t"><b>#<?php echo esc_html( $o->get_order_number() . ' · ' . $o->get_formatted_billing_full_name() ); ?></b><span><?php echo esc_html( $o->get_payment_method_title() ); ?></span></div><b><?php echo esc_html( D::money( $o->get_total() ) ); ?></b><span class="yl-tag <?php echo in_array( $o->get_status(), array( 'completed', 'processing' ), true ) ? 'ok' : 'w'; ?>"><?php echo esc_html( wc_get_order_status_name( $o->get_status() ) ); ?></span></div>
			<?php
	endforeach;
endif;
	?>
</div>
<?php endif; ?>
<?php if ( $w( 'top_courses' ) ) : ?>
<div class="yl-tile yl-card"><div class="yl-h2"><?php esc_html_e( 'Top courses this month', 'yalla-lms' ); ?></div>
	<div class="yl-empty"><b><?php esc_html_e( 'No courses yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Your best-selling courses will show here.', 'yalla-lms' ); ?></div>
</div>
<?php endif; ?>
<?php if ( $w( 'today_live_classes_deadlines' ) ) : ?>
<div class="yl-tile yl-card"><div class="yl-h2"><?php esc_html_e( 'Today', 'yalla-lms' ); ?></div>
	<div class="yl-li"><span class="yl-tag brand"><?php UI::e_icon( 'message-circle', 13 ); ?></span><div class="t"><b><?php /* translators: %d codes */ echo esc_html( sprintf( __( '%d sign-in codes sent', 'yalla-lms' ), $codes['sent'] ) ); ?></b><span><?php /* translators: %d people */ echo esc_html( sprintf( __( '%d people signed in with a code', 'yalla-lms' ), $codes['signed_in'] ) ); ?></span></div></div>
	<div class="yl-empty" style="padding:18px 10px"><?php esc_html_e( 'Live classes and deadlines will appear here.', 'yalla-lms' ); ?></div>
</div>
<?php endif; ?>
</div>
