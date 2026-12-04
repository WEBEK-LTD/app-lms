<?php
/**
 * Activity tracking: what the exam player recorded while students took an
 * exam (leaving the window, coming back, copying, pasting, hints, pauses),
 * with totals by kind and a list per event.
 *
 * @package YallaExams
 */

use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Grading\Attempts;
use YallaExams\Player\Tracking;
use YallaExams\Results\Filters;
use YallaExams\Results\Question_Reports;
use YallaExams\Results\Results;
use YallaExams\Results\Screens;
use YallaExams\Stats\Charts;
use YallaExams\Stats\Stats;

defined( 'ABSPATH' ) || exit;

global $wpdb;
$f     = Filters::read();
$type  = isset( $_GET['type'] ) ? sanitize_key( $_GET['type'] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- read-only filter.
$paged = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1; // phpcs:ignore WordPress.Security.NonceVerification -- read-only.
$names = array(
	'tab_change' => array( 'external-link', __( 'Left the exam window', 'yalla-exams' ) ),
	'tab_back'   => array( 'arrow-left', __( 'Came back', 'yalla-exams' ) ),
	'violation'  => array( 'triangle-alert', __( 'Rule broken', 'yalla-exams' ) ),
	'copy'       => array( 'copy', __( 'Copied text', 'yalla-exams' ) ),
	'paste'      => array( 'clipboard-list', __( 'Pasted text', 'yalla-exams' ) ),
	'hint'       => array( 'lightbulb', __( 'Opened a hint', 'yalla-exams' ) ),
	'pause'      => array( 'pause', __( 'Paused', 'yalla-exams' ) ),
	'resume'     => array( 'play', __( 'Resumed', 'yalla-exams' ) ),
);
$type  = isset( $names[ $type ] ) ? $type : '';
$keep  = Filters::args( $f );
$exams = Stats::exam_ids( $f );
$t     = class_exists( Tracking::class ) ? Tracking::table() : '';
$where = array( '1=1' );
$vals  = array();
if ( null !== $exams ) {
	$where[] = 'exam_id IN (' . ( $exams ? implode( ',', array_map( 'intval', $exams ) ) : '0' ) . ')';
}
$off = Stats::offset();
foreach ( array(
	'from' => '>=',
	'to'   => '<',
) as $k => $op ) {
	if ( ! empty( $f[ $k ] ) ) {
		$where[] = 'at ' . $op . ' %s';
		$vals[]  = gmdate( 'Y-m-d H:i:s', strtotime( $f[ $k ] . ' 00:00:00 UTC' ) - $off + ( 'to' === $k ? DAY_IN_SECONDS : 0 ) );
	}
}
if ( $f['user'] ) {
	$where[] = 'user_id = %d';
	$vals[]  = (int) $f['user'];
}
$w      = implode( ' AND ', $where );
$prep   = function ( $sql, $v ) use ( $wpdb ) {
	return $v ? $wpdb->prepare( $sql, $v ) : $sql; // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- built from placeholders above.
};
$totals = array();
$people = 0;
if ( '' !== $t ) {
	foreach ( (array) $wpdb->get_results( $prep( "SELECT type, COUNT(*) n, COUNT(DISTINCT attempt_id) a FROM {$t} WHERE {$w} GROUP BY type", $vals ), ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB
		$totals[ $r['type'] ] = array( (int) $r['n'], (int) $r['a'] );
	}
	$people = (int) $wpdb->get_var( $prep( "SELECT COUNT(DISTINCT attempt_id) FROM {$t} WHERE {$w}", $vals ) ); // phpcs:ignore WordPress.DB
}
$per   = Admin::per_page();
$wt    = $w . ( $type ? $wpdb->prepare( ' AND type = %s', $type ) : '' );
$total = '' !== $t ? (int) $wpdb->get_var( $prep( "SELECT COUNT(*) FROM {$t} WHERE {$wt}", $vals ) ) : 0; // phpcs:ignore WordPress.DB
$rows  = '' !== $t ? (array) $wpdb->get_results( $prep( "SELECT * FROM {$t} WHERE {$wt} ORDER BY id DESC LIMIT " . (int) $per . ' OFFSET ' . (int) ( ( $paged - 1 ) * $per ), $vals ), ARRAY_A ) : array(); // phpcs:ignore WordPress.DB
?>
<div class="yr-hd">
<div><div class="sub"><?php esc_html_e( 'Reports', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Activity tracking', 'yalla-exams' ); ?></h1></div>
</div>
<?php
Screens::bar( 'exams-tracking', array_intersect_key( $keep, array_flip( array( 'exam', 'course', 'cat', 'from', 'to', 'range' ) ) ), array( 'exams-reports' => array_sum( Question_Reports::open_counts( $f['exams'] ) ) ) );
Filters::form(
	'exams-tracking',
	$f,
	array(
		'hidden' => $type ? array( 'type' => $type ) : array(),
		'search' => '',
	)
);
if ( ! $totals ) :
	?>
<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'eye', 26 ); ?></span><b><?php esc_html_e( 'No activity recorded', 'yalla-exams' ); ?></b><?php esc_html_e( 'Turn on Exam › Proctoring › Track what students do to record leaving the window, copying, pasting and hints during an exam.', 'yalla-exams' ); ?></div>
	<?php
	return;
endif;
?>
<div class="yr-grid2">
<section class="yl-tile yr-card">
	<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'What happened', 'yalla-exams' ); ?></b><span class="sub"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( 'in %s attempt', 'in %s attempts', $people, 'yalla-exams' ), number_format_i18n( $people ) ) ); ?></span></div></div>
	<?php
	$bars = array();
	$max  = 1;
	foreach ( $totals as $n ) {
		$max = max( $max, $n[0] );
	}
	foreach ( $names as $k => $nm ) {
		if ( empty( $totals[ $k ] ) ) {
			continue;
		}
		$bars[] = array(
			'label' => $nm[1],
			'value' => $totals[ $k ][0],
			/* translators: %s: number */
			'note'  => sprintf( _n( 'in %s attempt', 'in %s attempts', $totals[ $k ][1], 'yalla-exams' ), number_format_i18n( $totals[ $k ][1] ) ),
			'class' => in_array( $k, array( 'violation', 'tab_change', 'paste' ), true ) ? 'warn' : 'ink',
			'href'  => Admin::url( 'exams-tracking', $keep + array( 'type' => $k ) ),
		);
	}
	echo Charts::bars( $bars, array( 'max' => $max ) ); // phpcs:ignore WordPress.Security.EscapeOutput,WordPress.Arrays.ArrayDeclarationSpacing -- built and escaped by Charts.
	?>
</section>
<section class="yl-tile yr-card">
	<div class="yr-card-hd"><b class="yl-h2"><?php esc_html_e( 'At a glance', 'yalla-exams' ); ?></b></div>
	<div class="yr-kpi" style="grid-template-columns:1fr 1fr;margin:0">
		<div class="yl-tile" style="box-shadow:none;background:var(--chip)"><span class="k"><?php esc_html_e( 'Window leaves', 'yalla-exams' ); ?></span><b><?php echo esc_html( number_format_i18n( $totals['tab_change'][0] ?? 0 ) ); ?></b></div>
		<div class="yl-tile" style="box-shadow:none;background:var(--chip)"><span class="k"><?php esc_html_e( 'Pastes', 'yalla-exams' ); ?></span><b><?php echo esc_html( number_format_i18n( $totals['paste'][0] ?? 0 ) ); ?></b></div>
		<div class="yl-tile" style="box-shadow:none;background:var(--chip)"><span class="k"><?php esc_html_e( 'Hints', 'yalla-exams' ); ?></span><b><?php echo esc_html( number_format_i18n( $totals['hint'][0] ?? 0 ) ); ?></b></div>
		<div class="yl-tile" style="box-shadow:none;background:var(--chip)"><span class="k"><?php esc_html_e( 'Rules broken', 'yalla-exams' ); ?></span><b><?php echo esc_html( number_format_i18n( $totals['violation'][0] ?? 0 ) ); ?></b></div>
	</div>
</section>
</div>
<div class="yl-tile yr-list">
<div class="yr-tool">
	<span class="count"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s event', '%s events', $total, 'yalla-exams' ), number_format_i18n( $total ) ) ); ?></span>
	<span class="yl-grow"></span>
	<label class="yl-mut" style="font-size:13.5px;display:inline-flex;gap:8px;align-items:center"><?php esc_html_e( 'Show', 'yalla-exams' ); ?>
	<select class="yl-field" style="width:auto;height:36px" data-yr-go>
		<option value="<?php echo esc_url( Admin::url( 'exams-tracking', $keep ) ); ?>"><?php esc_html_e( 'Every kind', 'yalla-exams' ); ?></option>
		<?php foreach ( $names as $k => $nm ) : ?>
		<option value="<?php echo esc_url( Admin::url( 'exams-tracking', $keep + array( 'type' => $k ) ) ); ?>" <?php selected( $type, $k ); ?>><?php echo esc_html( $nm[1] ); ?></option>
		<?php endforeach; ?>
	</select></label>
</div>
<div class="yl-tbl-wrap"><table class="yl-tbl">
<thead><tr><th><?php esc_html_e( 'When', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Student', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Exam', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'What', 'yalla-exams' ); ?></th><th><span class="screen-reader-text"><?php esc_html_e( 'Actions', 'yalla-exams' ); ?></span></th></tr></thead>
<tbody>
<?php
$cache = array();
foreach ( $rows as $r ) :
	$aid = (int) $r['attempt_id'];
	if ( ! isset( $cache[ $aid ] ) ) {
		$cache[ $aid ] = Attempts::get( $aid );
	}
	$a   = $cache[ $aid ];
	$p   = $a ? Results::person( $a ) : array(
		'name'  => '—',
		'email' => '',
	);
	$nm  = $names[ $r['type'] ] ?? array( 'info', $r['type'] );
	$val = 'tab_back' === $r['type'] ? sprintf( /* translators: %s: duration */ __( 'away for %s', 'yalla-exams' ), Results::duration( (int) $r['value'] ) ) : (string) $r['value'];
	?>
<tr>
<td class="yl-mut yr-num"><?php echo esc_html( Results::when( $r['at'], 'M j, H:i:s' ) ); ?></td>
<td><span class="yr-person"><span class="yl-av"><?php echo esc_html( Results::initials( $p['name'] ) ); ?></span><span class="t"><b><?php echo esc_html( $p['name'] ); ?></b><span><?php echo esc_html( $p['email'] ); ?></span></span></span></td>
<td class="yr-wrap"><?php echo esc_html( get_the_title( (int) $r['exam_id'] ) ); ?></td>
<td><span style="display:inline-flex;gap:8px;align-items:center"><?php UI::e_icon( $nm[0], 15 ); ?><?php echo esc_html( $nm[1] ); ?></span><?php echo '' !== $val ? '<div class="yl-mut" style="font-size:12.5px" dir="auto">' . esc_html( $val ) . '</div>' : ''; ?></td>
<td class="yl-actions">
	<?php
	if ( $a ) :
		?>
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'results', array( 'attempt' => $aid ) ) ); ?>"><?php esc_html_e( 'Attempt', 'yalla-exams' ); ?></a><?php endif; ?></td>
</tr>
<?php endforeach; ?>
</tbody></table></div>
<?php
Filters::pager(
	$total,
	$per,
	$paged,
	function ( $n ) use ( $keep, $type ) {
		return Admin::url(
			'exams-tracking',
			$keep + array_filter(
				array(
					'type' => $type,
					'p'    => $n > 1 ? $n : null,
				)
			)
		);
	}
);
?>
</div>
