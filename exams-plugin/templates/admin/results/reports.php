<?php
/**
 * Question reports: questions students reported from an exam ("Report this
 * question"), with resolve, dismiss and reopen, reasons and a trend.
 *
 * @package YallaExams
 */

use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Grading\Attempts;
use YallaExams\Models\Question;
use YallaExams\Results\Filters;
use YallaExams\Results\Question_Reports;
use YallaExams\Results\Results;
use YallaExams\Results\Screens;
use YallaExams\Stats\Charts;
use YallaExams\Stats\Stats;

defined( 'ABSPATH' ) || exit;

$f      = Filters::read();
$status = isset( $_GET['status'] ) ? sanitize_key( $_GET['status'] ) : 'open'; // phpcs:ignore WordPress.Security.NonceVerification -- read-only filter.
$labels = Question_Reports::status_labels();
$status = isset( $labels[ $status ] ) || 'all' === $status ? $status : 'open';
$scope  = Stats::exam_ids( $f );
$all    = Question_Reports::find( (int) $f['exam'], $scope, '', 1000 );
$rows   = array_values(
	array_filter(
		$all,
		function ( $r ) use ( $status ) {
			return 'all' === $status || $r['status'] === $status;
		}
	)
);
$counts = array_count_values( wp_list_pluck( $all, 'status' ) );
$qs     = Question::many( array_map( 'intval', wp_list_pluck( array_slice( $rows, 0, 200 ), 'question_id' ) ) );
$reason = Question_Reports::reasons();
$write  = yalla_exams()->gate()->can_write();
$keep   = Filters::args( $f );
$back   = Admin::url( 'exams-reports', $keep + ( 'open' !== $status ? array( 'status' => $status ) : array() ) );
?>
<div class="yr-hd">
<div><div class="sub"><?php esc_html_e( 'Reports', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Question reports', 'yalla-exams' ); ?></h1></div>
</div>
<?php
Screens::bar( 'exams-reports', array_intersect_key( $keep, array_flip( array( 'exam', 'course', 'cat', 'from', 'to', 'range' ) ) ), array( 'exams-reports' => (int) ( $counts['open'] ?? 0 ) ) );
Filters::form(
	'exams-reports',
	$f,
	array(
		'hidden' => 'open' !== $status ? array( 'status' => $status ) : array(),
		'search' => '',
		'dates'  => false,
	)
);
if ( ! $all ) :
	?>
<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'flag', 26 ); ?></span><b><?php esc_html_e( 'No question reports', 'yalla-exams' ); ?></b><?php esc_html_e( 'Turn on Exam › Advanced › Question reporting to let students report a question. Reports show up here.', 'yalla-exams' ); ?></div>
	<?php
	return;
endif;
$by_reason = array();
foreach ( $all as $r ) {
	$by_reason[ $r['reason'] ] = ( $by_reason[ $r['reason'] ] ?? 0 ) + 1;
}
arsort( $by_reason );
$days = Stats::reports_per_day( $f, 30 );
$pts  = array();
foreach ( $days as $d => $n ) {
	$lbl   = wp_date( 'M j', strtotime( $d . ' 12:00:00' ) );
	$pts[] = array(
		'label'  => $lbl,
		'values' => array( $n ),
		/* translators: 1: day 2: reports */
		'tip'    => sprintf( _n( '%1$s · %2$d report', '%1$s · %2$d reports', $n, 'yalla-exams' ), $lbl, $n ),
	);
}
?>
<div class="yr-grid2">
	<section class="yl-tile yr-card">
		<div class="yr-card-hd"><div><b class="yl-h2"><?php esc_html_e( 'Reports per day', 'yalla-exams' ); ?></b><span class="sub"><?php esc_html_e( 'Last 30 days', 'yalla-exams' ); ?></span></div></div>
		<?php
		// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
		echo Charts::columns(
			$pts,
			array(
				array(
					'name'  => __( 'Reports', 'yalla-exams' ),
					'class' => 'warn',
				),
			),
			array(
				'height' => 160,
				'ticks'  => 5,
				'title'  => __( 'Question reports per day', 'yalla-exams' ),
				'empty'  => __( 'No reports in the last 30 days.', 'yalla-exams' ),
			)
		);
		// phpcs:enable
		?>
	</section>
	<section class="yl-tile yr-card">
		<div class="yr-card-hd"><b class="yl-h2"><?php esc_html_e( 'Reasons', 'yalla-exams' ); ?></b></div>
		<?php
		$total = max( 1, count( $all ) );
		// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by Charts.
		echo Charts::bars(
			array_map(
				function ( $k, $n ) use ( $reason, $total ) {
					return array(
						'label' => $reason[ $k ] ?? $k,
						'value' => round( $n * 100 / $total ),
						/* translators: %s: number */
						'note'  => sprintf( _n( '%s report', '%s reports', $n, 'yalla-exams' ), number_format_i18n( $n ) ),
						'class' => 'ink',
					);
				},
				array_keys( $by_reason ),
				array_values( $by_reason )
			),
			array(
				'unit' => '%',
				'max'  => 100,
			)
		);
		// phpcs:enable
		?>
	</section>
</div>
<div class="yl-tile yr-list">
<div class="yr-tool">
	<span class="yr-pick" role="group" aria-label="<?php esc_attr_e( 'Status', 'yalla-exams' ); ?>">
		<?php foreach ( array_merge( $labels, array( 'all' => __( 'All', 'yalla-exams' ) ) ) as $k => $l ) : ?>
		<label><input type="radio" name="yr-rs" data-yr-go-radio="<?php echo esc_url( Admin::url( 'exams-reports', $keep + ( 'open' !== $k ? array( 'status' => $k ) : array() ) ) ); ?>" <?php checked( $status, $k ); ?>><span><?php echo esc_html( $l ); ?> <?php echo 'all' === $k ? esc_html( number_format_i18n( count( $all ) ) ) : esc_html( number_format_i18n( (int) ( $counts[ $k ] ?? 0 ) ) ); ?></span></label>
		<?php endforeach; ?>
	</span>
</div>
<?php if ( ! $rows ) : ?>
<div class="yl-empty"><span class="yl-empty-ic"><?php UI::e_icon( 'circle-check', 24 ); ?></span><b><?php esc_html_e( 'Nothing here', 'yalla-exams' ); ?></b><?php esc_html_e( 'No reports with this status.', 'yalla-exams' ); ?></div>
<?php else : ?>
<div class="yl-tbl-wrap"><table class="yl-tbl">
<thead><tr><th><?php esc_html_e( 'Question', 'yalla-exams' ); ?></th><?php echo $f['exam'] ? '' : '<th>' . esc_html__( 'Exam', 'yalla-exams' ) . '</th>'; ?><th><?php esc_html_e( 'Reason', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Student', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Sent', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-exams' ); ?></th><th><span class="screen-reader-text"><?php esc_html_e( 'Actions', 'yalla-exams' ); ?></span></th></tr></thead>
<tbody>
	<?php
	foreach ( array_slice( $rows, 0, 200 ) as $r ) :
		$q   = $qs[ (int) $r['question_id'] ] ?? null;
		$a   = Attempts::get( (int) $r['attempt_id'] );
		$p   = $a ? Results::person( $a ) : array( 'name' => '—' );
		$can = Access::can_manage( (int) $r['exam_id'] ) && $write;
		?>
<tr>
<td class="yr-wrap"><b style="font-weight:600" dir="auto"><?php echo esc_html( $q ? wp_trim_words( wp_strip_all_tags( '' !== (string) $q['title'] ? $q['title'] : $q['content'] ), 16 ) : '#' . $r['question_id'] ); ?></b>
		<?php if ( '' !== trim( (string) $r['body'] ) ) : ?>
	<div class="yl-mut" style="font-size:13px;margin-top:4px" dir="auto"><?php echo esc_html( $r['body'] ); ?></div>
	<?php endif; ?></td>
		<?php echo $f['exam'] ? '' : '<td>' . esc_html( get_the_title( (int) $r['exam_id'] ) ) . '</td>'; ?>
<td><?php echo esc_html( $reason[ $r['reason'] ] ?? $r['reason'] ); ?></td>
<td><?php echo esc_html( $p['name'] ); ?></td>
<td class="yl-mut yr-num"><?php echo esc_html( Results::when( $r['created_at'] ) ); ?></td>
<td><span class="yl-tag <?php echo 'open' === $r['status'] ? 'w' : ( 'resolved' === $r['status'] ? 'ok' : '' ); ?>"><?php echo esc_html( $labels[ $r['status'] ] ?? $r['status'] ); ?></span></td>
<td class="yl-actions">
		<?php if ( $a ) : ?>
	<a class="yl-btn ghost" href="<?php echo esc_url( Admin::url( 'results', array( 'attempt' => (int) $a['id'] ) ) . '#q-' . (int) $r['question_id'] ); ?>"><?php esc_html_e( 'Attempt', 'yalla-exams' ); ?></a>
	<?php endif; ?>
		<?php
		if ( $can ) :
			foreach ( 'open' === $r['status'] ? array(
				'resolved'  => __( 'Resolve', 'yalla-exams' ),
				'dismissed' => __( 'Dismiss', 'yalla-exams' ),
			) : array( 'open' => __( 'Reopen', 'yalla-exams' ) ) as $st => $btn ) :
				?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="display:inline"><input type="hidden" name="action" value="yalla_qreport_status"><input type="hidden" name="id" value="<?php echo (int) $r['id']; ?>"><input type="hidden" name="status" value="<?php echo esc_attr( $st ); ?>"><input type="hidden" name="back" value="<?php echo esc_url( $back ); ?>"><?php wp_nonce_field( 'yalla_qreport_status' ); ?><button class="yl-btn <?php echo 'resolved' === $st ? 'pri' : ''; ?>" type="submit"><?php echo esc_html( $btn ); ?></button></form>
				<?php
			endforeach;
		endif;
		?>
</td>
</tr>
	<?php endforeach; ?>
</tbody></table></div>
<?php endif; ?>
</div>
