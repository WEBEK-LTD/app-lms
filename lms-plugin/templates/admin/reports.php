<?php
/**
 * Reports: enrolments, completions, revenue, top courses, exam pass rates
 * and active students for a date range, with a CSV export.
 *
 * @var \YallaLMS\Core\Settings $settings
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Admin\Reports;
use YallaLMS\Admin\Dashboard_Data as D;

defined( 'ABSPATH' ) || exit;

$range   = Reports::request_range();
$r       = Reports::data( $range, get_current_user_id() );
$k       = $r['kpi'];
$presets = array(
	'7'   => __( '7 days', 'yalla-lms' ),
	'30'  => __( '30 days', 'yalla-lms' ),
	'90'  => __( '90 days', 'yalla-lms' ),
	'365' => __( '12 months', 'yalla-lms' ),
);
$label   = function ( $day ) use ( $r ) {
	$t = strtotime( $day . ' 12:00:00 UTC' );
	return 'month' === $r['unit'] ? wp_date( 'M Y', $t, new DateTimeZone( 'UTC' ) ) : wp_date( 'j M', $t, new DateTimeZone( 'UTC' ) );
};
$delta   = function ( $d ) {
	if ( null === $d ) {
		return;
	}
	echo '<span class="yl-delta ' . ( $d >= 0 ? 'up' : 'down' ) . '">' . esc_html( ( $d >= 0 ? '+' : '' ) . $d . '%' ) . '</span>';
};
$export  = wp_nonce_url(
	add_query_arg(
		array(
			'action' => 'yalla_reports_export',
			'range'  => $range['preset'],
			'from'   => $range['from'],
			'to'     => $range['to'],
		),
		admin_url( 'admin-post.php' )
	),
	'yalla_reports_export'
);
$e_ser   = $r['series']['enrolments'];
$c_ser   = $r['series']['completions'];
$keys    = array_keys( $e_ser );
$n       = count( $keys );
$tick_at = $n > 1 ? array_unique( array( 0, (int) round( ( $n - 1 ) / 4 ), (int) round( ( $n - 1 ) / 2 ), (int) round( 3 * ( $n - 1 ) / 4 ), $n - 1 ) ) : array( 0 );
$from_ts = strtotime( $range['from'] . ' 12:00:00 UTC' );
$to_ts   = strtotime( $range['to'] . ' 12:00:00 UTC' );
?>
<div class="yl-hd">
<div>
	<div class="yl-mut" style="font-size:14px">
	<?php
	echo esc_html( wp_date( 'j M Y', $from_ts, new DateTimeZone( 'UTC' ) ) . ' – ' . wp_date( 'j M Y', $to_ts, new DateTimeZone( 'UTC' ) ) );
	if ( $r['scoped'] ) {
		echo ' · ' . esc_html__( 'Your courses', 'yalla-lms' );
	}
	?>
	</div>
	<h1 class="yl-h1"><?php esc_html_e( 'Reports', 'yalla-lms' ); ?></h1>
</div>
<a class="yl-btn" href="<?php echo esc_url( $export ); ?>"><?php UI::e_icon( 'download', 15 ); ?><?php esc_html_e( 'Export CSV', 'yalla-lms' ); ?></a>
</div>

<div class="yl-tabsbar yl-rep-tools">
	<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Date range', 'yalla-lms' ); ?>">
	<?php foreach ( $presets as $pk => $pl ) : ?>
	<a class="<?php echo (string) $pk === $range['preset'] ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'reports', array( 'range' => $pk ) ) ); ?>"<?php echo (string) $pk === $range['preset'] ? ' aria-current="true"' : ''; ?>><?php echo esc_html( $pl ); ?></a>
	<?php endforeach; ?>
	</nav>
	<form class="yl-inline yl-rep-custom" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
	<input type="hidden" name="page" value="yalla"><input type="hidden" name="view" value="reports"><input type="hidden" name="range" value="custom">
	<span class="yl-mut" style="font-size:13.5px"><?php esc_html_e( 'Custom', 'yalla-lms' ); ?></span>
	<input class="yl-field" type="date" name="from" value="<?php echo esc_attr( $range['from'] ); ?>" max="<?php echo esc_attr( wp_date( 'Y-m-d' ) ); ?>" aria-label="<?php esc_attr_e( 'From', 'yalla-lms' ); ?>">
	<span class="yl-mut">–</span>
	<input class="yl-field" type="date" name="to" value="<?php echo esc_attr( $range['to'] ); ?>" max="<?php echo esc_attr( wp_date( 'Y-m-d' ) ); ?>" aria-label="<?php esc_attr_e( 'To', 'yalla-lms' ); ?>">
	<button class="yl-btn<?php echo 'custom' === $range['preset'] ? ' pri' : ''; ?>" type="submit"><?php esc_html_e( 'Apply', 'yalla-lms' ); ?></button>
	</form>
</div>

<div class="yl-kpi">
<div class="yl-tile"><div class="k"><?php esc_html_e( 'Course revenue', 'yalla-lms' ); ?><?php $delta( $k['revenue_delta'] ); ?></div>
	<?php if ( null === $k['revenue'] ) : ?>
	<b>—</b><small><?php esc_html_e( 'Needs WooCommerce', 'yalla-lms' ); ?></small>
	<?php else : ?>
	<b><?php echo esc_html( D::money( $k['revenue'] ) ); ?></b><small><?php /* translators: %d: orders */ echo esc_html( sprintf( _n( '%d order with courses', '%d orders with courses', (int) $k['orders'], 'yalla-lms' ), (int) $k['orders'] ) ); ?></small>
	<?php endif; ?>
</div>
<div class="yl-tile"><div class="k"><?php esc_html_e( 'New enrolments', 'yalla-lms' ); ?><?php $delta( $k['enrolments_delta'] ); ?></div><b><?php echo esc_html( number_format( $k['enrolments'] ) ); ?></b><small><?php esc_html_e( 'Free and paid', 'yalla-lms' ); ?></small></div>
<div class="yl-tile"><div class="k"><?php esc_html_e( 'Completions', 'yalla-lms' ); ?><?php $delta( $k['completions_delta'] ); ?></div><b><?php echo esc_html( number_format( $k['completions'] ) ); ?></b><small><?php esc_html_e( 'Courses finished in the range', 'yalla-lms' ); ?></small></div>
<div class="yl-tile"><div class="k"><?php esc_html_e( 'Active students', 'yalla-lms' ); ?><?php $delta( $k['active_delta'] ); ?></div><b><?php echo esc_html( number_format( $k['active'] ) ); ?></b><small><?php esc_html_e( 'Enrolled or studied in the range', 'yalla-lms' ); ?></small></div>
<div class="yl-tile"><div class="k"><?php esc_html_e( 'Exam pass rate', 'yalla-lms' ); ?>
	<?php
	if ( null !== $k['pass_rate'] && null !== $k['pass_rate_prev'] ) {
		$pp = round( $k['pass_rate'] - $k['pass_rate_prev'] );
		echo '<span class="yl-delta ' . ( $pp >= 0 ? 'up' : 'down' ) . '">' . esc_html( ( $pp >= 0 ? '+' : '' ) . $pp . ' pt' ) . '</span>';
	}
	?>
	</div>
	<b><?php echo null === $k['pass_rate'] ? '—' : esc_html( rtrim( rtrim( number_format( $k['pass_rate'], 1 ), '0' ), '.' ) . '%' ); ?></b><small><?php /* translators: %d: attempts */ echo esc_html( sprintf( _n( '%d graded attempt', '%d graded attempts', $k['attempts'], 'yalla-lms' ), $k['attempts'] ) ); ?></small></div>
</div>

<div class="yl-grid2 yl-rep-charts">
<div class="yl-tile yl-card">
	<div class="yl-h2"><?php esc_html_e( 'Enrolments and completions', 'yalla-lms' ); ?>
	<span class="yl-legend"><i class="sw brand"></i><?php esc_html_e( 'Enrolments', 'yalla-lms' ); ?><i class="sw line"></i><?php esc_html_e( 'Completions', 'yalla-lms' ); ?></span></div>
	<div class="yl-chart">
	<?php
	$max = max( 1, max( array_merge( array( 0 ), array_values( $e_ser ), array_values( $c_ser ) ) ) );
	if ( array_sum( $e_ser ) + array_sum( $c_ser ) > 0 ) :
		$bw = 600 / max( 1, $n );
		?>
	<svg viewBox="0 0 600 220" preserveAspectRatio="none" role="img" aria-label="<?php esc_attr_e( 'Enrolments and completions', 'yalla-lms' ); ?>">
	<g stroke="var(--line)" stroke-width="1"><line x1="0" y1="55" x2="600" y2="55"/><line x1="0" y1="110" x2="600" y2="110"/><line x1="0" y1="165" x2="600" y2="165"/><line x1="0" y1="219.5" x2="600" y2="219.5"/></g>
		<?php
		$i = 0;
		foreach ( $e_ser as $day => $val ) :
			$h = $val ? max( 2, ( $val / $max ) * 188 ) : 0;
			?>
	<rect x="<?php echo esc_attr( round( $i * $bw + $bw * 0.18, 2 ) ); ?>" y="<?php echo esc_attr( round( 220 - $h, 2 ) ); ?>" width="<?php echo esc_attr( round( $bw * 0.64, 2 ) ); ?>" height="<?php echo esc_attr( round( $h, 2 ) ); ?>" rx="2" fill="var(--brand)"><title><?php echo esc_html( $label( $day ) . ': ' . (int) $val ); ?></title></rect>
			<?php
			++$i;
		endforeach;
		$pts = array();
		$i   = 0;
		foreach ( $c_ser as $val ) {
			$pts[] = round( $i * $bw + $bw / 2, 1 ) . ',' . round( 220 - ( $val / $max ) * 188, 1 );
			++$i;
		}
		?>
	<polyline points="<?php echo esc_attr( implode( ' ', $pts ) ); ?>" fill="none" stroke="var(--ink-2)" stroke-width="2" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>
	</svg>
	<?php else : ?>
	<div class="yl-empty" style="padding-top:90px"><b><?php esc_html_e( 'No enrolments in this range', 'yalla-lms' ); ?></b><?php esc_html_e( 'Try a longer range.', 'yalla-lms' ); ?></div>
	<?php endif; ?>
	</div>
	<div class="yl-axis yl-mut">
	<?php
	foreach ( $tick_at as $ti ) :
		?>
		<span><?php echo esc_html( isset( $keys[ $ti ] ) ? $label( $keys[ $ti ] ) : '' ); ?></span><?php endforeach; ?></div>
</div>

<div class="yl-tile yl-card">
	<div class="yl-h2"><?php esc_html_e( 'Revenue', 'yalla-lms' ); ?><span class="yl-mut" style="font-size:13px;font-weight:500"><?php esc_html_e( 'Paid orders that include courses', 'yalla-lms' ); ?></span></div>
	<?php if ( ! $r['store'] ) : ?>
	<div class="yl-empty yl-rep-none"><span class="yl-empty-ic"><?php UI::e_icon( 'shopping-bag', 24 ); ?></span><b><?php esc_html_e( 'Revenue comes from WooCommerce', 'yalla-lms' ); ?></b><?php esc_html_e( 'Yalla LMS sells courses through WooCommerce. Activate it and course sales appear here.', 'yalla-lms' ); ?>
		<?php if ( current_user_can( 'install_plugins' ) ) : ?>
		<div style="margin-top:14px"><a class="yl-btn" href="<?php echo esc_url( admin_url( 'plugin-install.php?s=woocommerce&tab=search&type=term' ) ); ?>"><?php esc_html_e( 'Get WooCommerce', 'yalla-lms' ); ?></a></div>
		<?php endif; ?>
	</div>
	<?php else : ?>
	<div class="yl-chart">
		<?php
		$rs   = $r['series']['revenue'];
		$line = D::path( $rs );
		if ( max( array_merge( array( 0 ), array_values( $rs ) ) ) > 0 && $line ) :
			?>
	<svg viewBox="0 0 600 220" preserveAspectRatio="none" role="img" aria-label="<?php esc_attr_e( 'Revenue', 'yalla-lms' ); ?>">
	<g stroke="var(--line)" stroke-width="1"><line x1="0" y1="55" x2="600" y2="55"/><line x1="0" y1="110" x2="600" y2="110"/><line x1="0" y1="165" x2="600" y2="165"/></g>
	<polygon points="0,220 <?php echo esc_attr( $line ); ?> 600,220" fill="var(--brand-soft)"/>
	<polyline points="<?php echo esc_attr( $line ); ?>" fill="none" stroke="var(--brand)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
	</svg>
		<?php else : ?>
	<div class="yl-empty" style="padding-top:90px"><b><?php esc_html_e( 'No course sales in this range', 'yalla-lms' ); ?></b><?php esc_html_e( 'Completed and processing orders count.', 'yalla-lms' ); ?></div>
		<?php endif; ?>
	</div>
	<div class="yl-axis yl-mut">
		<?php
		foreach ( $tick_at as $ti ) :
			?>
		<span><?php echo esc_html( isset( $keys[ $ti ] ) ? $label( $keys[ $ti ] ) : '' ); ?></span><?php endforeach; ?></div>
	<?php endif; ?>
</div>
</div>

<div class="yl-grid2 yl-rep-lists">
<div class="yl-tile yl-card">
	<div class="yl-h2"><?php esc_html_e( 'Top courses', 'yalla-lms' ); ?><a href="<?php echo esc_url( Yalla_Admin::url( 'courses' ) ); ?>"><?php esc_html_e( 'All courses', 'yalla-lms' ); ?></a></div>
	<?php if ( ! $r['courses'] ) : ?>
	<div class="yl-empty"><b><?php esc_html_e( 'No course activity in this range', 'yalla-lms' ); ?></b><?php esc_html_e( 'Courses appear here once students enrol.', 'yalla-lms' ); ?></div>
	<?php else : ?>
	<div class="yl-tbl-wrap">
	<table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Course', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Enrolments', 'yalla-lms' ); ?></th><th class="r"><?php esc_html_e( 'Completed', 'yalla-lms' ); ?></th>
		<?php
		if ( $r['store'] ) :
			?>
		<th class="r"><?php esc_html_e( 'Revenue', 'yalla-lms' ); ?></th><?php endif; ?><th class="r"><?php esc_html_e( 'Rating', 'yalla-lms' ); ?></th></tr></thead>
	<tbody>
		<?php foreach ( $r['courses'] as $c ) : ?>
	<tr>
	<td class="yl-wrap"><a href="<?php echo esc_url( Yalla_Admin::url( 'course', array( 'id' => $c['id'] ) ) ); ?>"><b><?php echo esc_html( $c['title'] ); ?></b></a></td>
	<td class="num r"><?php echo esc_html( number_format( $c['enrolments'] ) ); ?></td>
	<td class="num r"><?php echo esc_html( number_format( $c['completions'] ) ); ?></td>
			<?php if ( $r['store'] ) : ?>
	<td class="num r"><?php echo esc_html( D::money( (float) $c['revenue'] ) ); ?></td>
	<?php endif; ?>
	<td class="num r"><?php echo $c['reviews'] ? esc_html( number_format( $c['rating'], 1 ) ) . ' <span class="yl-mut">(' . esc_html( number_format( $c['reviews'] ) ) . ')</span>' : '<span class="yl-mut">—</span>'; ?></td>
	</tr>
		<?php endforeach; ?>
	</tbody>
	</table>
	</div>
	<?php endif; ?>
</div>

<div class="yl-tile yl-card">
	<div class="yl-h2"><?php esc_html_e( 'Exam pass rates', 'yalla-lms' ); ?><a href="<?php echo esc_url( Yalla_Admin::url( 'results' ) ); ?>"><?php esc_html_e( 'Exam results', 'yalla-lms' ); ?></a></div>
	<?php if ( ! $r['exams'] ) : ?>
	<div class="yl-empty"><b><?php esc_html_e( 'No graded attempts in this range', 'yalla-lms' ); ?></b><?php esc_html_e( 'Attempts count once they are graded.', 'yalla-lms' ); ?></div>
	<?php else : ?>
		<?php
		foreach ( $r['exams'] as $e ) :
			$tone = null === $e['rate'] ? '' : ( $e['rate'] >= 70 ? 'ok' : ( $e['rate'] >= 50 ? 'w' : 'b' ) );
			?>
	<div class="yl-li yl-rate">
	<div class="t"><b><?php echo esc_html( $e['title'] ); ?></b><span><?php echo esc_html( sprintf( /* translators: 1: passed 2: attempts */ __( '%1$d of %2$d passed', 'yalla-lms' ), $e['passed'], $e['attempts'] ) ); ?></span></div>
	<span class="yl-meter <?php echo esc_attr( $tone ); ?>" aria-hidden="true"><i style="width:<?php echo esc_attr( (string) (int) $e['rate'] ); ?>%"></i></span>
	<b><?php echo esc_html( rtrim( rtrim( number_format( (float) $e['rate'], 1 ), '0' ), '.' ) . '%' ); ?></b>
	</div>
		<?php endforeach; ?>
	<?php endif; ?>
</div>
</div>
<?php
/**
 * After the reports (the marketplace adds instructor earnings).
 *
 * @param array $r     Report data.
 * @param array $range Date range.
 */
do_action( 'yalla_lms_admin_reports_after', $r, $range );
