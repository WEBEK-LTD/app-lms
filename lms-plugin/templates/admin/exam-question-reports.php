<?php
/**
 * Exam Results › Reports: questions students reported from the exam player
 * ("Report this question"), per exam, with resolve, dismiss and reopen.
 *
 * @var int        $exam_id Exam (0 = every exam in scope).
 * @var array|null $scope   Exams the viewer may see.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Exams\Attempts;
use YallaLMS\Exams\Exam_Admin;
use YallaLMS\Exams\Questions;
use YallaLMS\Exams\Question_Reports;

defined( 'ABSPATH' ) || exit;

$yl_status = isset( $_GET['status'] ) ? sanitize_key( $_GET['status'] ) : 'open'; // phpcs:ignore WordPress.Security.NonceVerification -- read-only filter.
$yl_labels = Question_Reports::status_labels();
$yl_status = isset( $yl_labels[ $yl_status ] ) || 'all' === $yl_status ? $yl_status : 'open';
$yl_rows   = Question_Reports::find( (int) $exam_id, $scope, 'all' === $yl_status ? '' : $yl_status );
$yl_qs     = Questions::many( array_map( 'intval', wp_list_pluck( $yl_rows, 'question_id' ) ) );
$yl_reason = Question_Reports::reasons();
$yl_write  = yalla_lms()->gate()->can_write();
$yl_link   = function ( $st ) use ( $exam_id ) {
	return Yalla_Admin::url(
		'results',
		array_filter(
			array(
				'exam'   => $exam_id ? (int) $exam_id : null,
				'tab'    => 'reports',
				'status' => $st,
			)
		)
	);
};
?>
<div class="yl-tile yl-card" data-yl-reports>
	<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
		<?php foreach ( array_merge( $yl_labels, array( 'all' => __( 'All', 'yalla-lms' ) ) ) as $yl_k => $yl_l ) : ?>
		<a class="yl-btn <?php echo $yl_k === $yl_status ? 'pri' : 'ghost'; ?>" href="<?php echo esc_url( $yl_link( $yl_k ) ); ?>"><?php echo esc_html( $yl_l ); ?></a>
		<?php endforeach; ?>
	</div>
	<?php if ( ! $yl_rows ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'flag', 24 ); ?></span><b><?php esc_html_e( 'No reports here', 'yalla-lms' ); ?></b><?php esc_html_e( 'Students can report a question from the exam with “Report this question”. Reports show here and reach you on WhatsApp and by email.', 'yalla-lms' ); ?></div>
	<?php else : ?>
	<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Question', 'yalla-lms' ); ?></th><?php echo $exam_id ? '' : '<th>' . esc_html__( 'Exam', 'yalla-lms' ) . '</th>'; ?><th><?php esc_html_e( 'Reason', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Student', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Sent', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Status', 'yalla-lms' ); ?></th><th></th></tr></thead>
	<tbody>
		<?php
		foreach ( $yl_rows as $yl_r ) :
			$yl_q   = $yl_qs[ (int) $yl_r['question_id'] ] ?? null;
			$yl_a   = Attempts::get( (int) $yl_r['attempt_id'] );
			$yl_p   = $yl_a ? Exam_Admin::person( $yl_a ) : array( 'name' => '—' );
			$yl_can = Exam_Admin::can_manage( (int) $yl_r['exam_id'] ) && $yl_write;
			?>
	<tr data-report="<?php echo (int) $yl_r['id']; ?>">
	<td class="yl-wrap"><b style="font-weight:600"><?php echo esc_html( $yl_q ? wp_trim_words( wp_strip_all_tags( '' !== (string) $yl_q['title'] ? $yl_q['title'] : $yl_q['content'] ), 16 ) : '#' . $yl_r['question_id'] ); ?></b>
			<?php if ( '' !== trim( (string) $yl_r['body'] ) ) : ?>
		<div class="yl-mut" style="font-size:13px;margin-top:4px" dir="auto"><?php echo esc_html( $yl_r['body'] ); ?></div>
		<?php endif; ?></td>
			<?php echo $exam_id ? '' : '<td>' . esc_html( get_the_title( (int) $yl_r['exam_id'] ) ) . '</td>'; ?>
	<td><?php echo esc_html( $yl_reason[ $yl_r['reason'] ] ?? $yl_r['reason'] ); ?></td>
	<td><?php echo esc_html( $yl_p['name'] ); ?></td>
	<td class="yl-mut"><?php echo esc_html( Exam_Admin::when( $yl_r['created_at'] ) ); ?></td>
	<td><span class="yl-tag <?php echo 'open' === $yl_r['status'] ? 'w' : ( 'resolved' === $yl_r['status'] ? 'ok' : '' ); ?>"><?php echo esc_html( $yl_labels[ $yl_r['status'] ] ?? $yl_r['status'] ); ?></span></td>
	<td class="yl-actions"><div class="yl-row-acts">
			<?php if ( $yl_a ) : ?>
		<a class="yl-btn ghost" href="<?php echo esc_url( Yalla_Admin::url( 'results', array( 'attempt' => (int) $yl_a['id'] ) ) . '#q-' . (int) $yl_r['question_id'] ); ?>"><?php esc_html_e( 'Attempt', 'yalla-lms' ); ?></a>
		<?php endif; ?>
			<?php
			if ( $yl_can ) :
				foreach ( 'open' === $yl_r['status'] ? array(
					'resolved'  => __( 'Resolve', 'yalla-lms' ),
					'dismissed' => __( 'Dismiss', 'yalla-lms' ),
				) : array( 'open' => __( 'Reopen', 'yalla-lms' ) ) as $yl_st => $yl_btn ) :
					?>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_qreport_status"><input type="hidden" name="id" value="<?php echo (int) $yl_r['id']; ?>"><input type="hidden" name="status" value="<?php echo esc_attr( $yl_st ); ?>"><?php wp_nonce_field( 'yalla_qreport_status' ); ?><button class="yl-btn <?php echo 'resolved' === $yl_st ? 'pri' : ''; ?>" type="submit" data-act="<?php echo esc_attr( $yl_st ); ?>"><?php echo esc_html( $yl_btn ); ?></button></form>
					<?php
				endforeach;
			endif;
			?>
	</div></td>
	</tr>
		<?php endforeach; ?>
	</tbody></table></div>
	<?php endif; ?>
</div>
