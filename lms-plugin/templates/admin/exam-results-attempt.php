<?php
/**
 * One exam attempt: every answer with the correct one, points, and manual
 * grading for essays, long answers and file uploads.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Exams\Exam;
use YallaLMS\Exams\Exams;
use YallaLMS\Exams\Attempts;
use YallaLMS\Exams\Exam_Admin;
use YallaLMS\Exams\Exam_Extras;

defined( 'ABSPATH' ) || exit;

$aid = isset( $_GET['attempt'] ) ? absint( $_GET['attempt'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification -- read-only.
$a   = $aid ? Attempts::get( $aid ) : null;
if ( ! $a || ! Exam_Admin::can_see_results( $a['exam_id'] ) ) :
	?>
<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'bar-chart', 26 ); ?></span><b><?php esc_html_e( 'This attempt isn’t available', 'yalla-lms' ); ?></b><?php esc_html_e( 'It may have been deleted, or it belongs to an exam you don’t manage.', 'yalla-lms' ); ?>
<div style="margin-top:14px"><a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'results' ) ); ?>"><?php esc_html_e( 'Back to results', 'yalla-lms' ); ?></a></div></div>
	<?php
	return;
endif;

$s       = Exam::settings( $a['exam_id'] );
$p       = Exam_Admin::person( $a );
$rows    = Exam_Admin::answers( $a );
$can     = Exam_Admin::can_manage( $a['exam_id'] ) && in_array( $a['status'], array( 'pending', 'graded' ), true );
$write   = yalla_lms()->gate()->can_write();
$labels  = Exam_Admin::status_labels();
$fin     = in_array( $a['status'], array( 'graded', 'pending' ), true );
$vault   = yalla_lms()->protection() ? yalla_lms()->protection()->vault() : null;
$fmt     = get_option( 'date_format' ) . ' · ' . get_option( 'time_format' );
$manual  = array_filter(
	$rows,
	function ( $r ) {
		return $r['manual'] && $r['scored'];
	}
);
$rv      = $fin ? Exams::result_view( $a ) : null;
$show    = function ( $item ) {
	return Exam_Admin::detail_on( $item );
};
$reasons = array(
	'timeout'    => __( 'Submitted when time ran out.', 'yalla-lms' ),
	'violations' => __( 'Submitted after leaving the exam window too many times.', 'yalla-lms' ),
	'discarded'  => __( 'Left unfinished and discarded (Settings › Exams › Store unfinished attempts is off). It still counts as an attempt.', 'yalla-lms' ),
);
$yalla_x = Exam_Admin::extras( $a );
?>
<div class="yl-hd yr-hd">
<div><a class="yr-crumb" href="<?php echo esc_url( Yalla_Admin::url( 'results', array( 'exam' => $a['exam_id'] ) ) ); ?>"><?php UI::e_icon( 'arrow-left', 15 ); ?><?php echo esc_html( get_the_title( $a['exam_id'] ) ); ?></a>
	<h1 class="yl-h1"><?php echo esc_html( $p['name'] ); ?></h1></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<?php if ( $fin ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Exams::result_url( $a ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'eye', 15 ); ?><?php esc_html_e( 'Student’s result page', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<?php if ( current_user_can( 'manage_yalla_lms' ) && $write ) : ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin:0">
		<input type="hidden" name="action" value="yalla_exam_attempt_delete"><input type="hidden" name="attempt" value="<?php echo (int) $a['id']; ?>"><?php wp_nonce_field( 'yalla_exam_attempt_delete' ); ?>
		<button class="yl-btn ghost danger" type="submit" data-yl-confirm="<?php esc_attr_e( 'Delete this attempt for good? The student’s answers and score are removed.', 'yalla-lms' ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Delete', 'yalla-lms' ); ?></button>
	</form>
	<?php endif; ?>
</div>
</div>

<form class="yr-att" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_exam_grade"><input type="hidden" name="attempt" value="<?php echo (int) $a['id']; ?>"><?php wp_nonce_field( 'yalla_exam_grade' ); ?>
<div class="yl-tile yr-ans">
	<?php if ( ! $rows && ! empty( Exam_Extras::extra( $a )['moved_from'] ) ) : ?>
	<div class="yl-empty yl-empty-lg"><?php esc_html_e( 'This result was moved from Tutor LMS, so each answer isn’t shown here.', 'yalla-lms' ); ?></div>
	<?php elseif ( ! $rows ) : ?>
	<div class="yl-empty yl-empty-lg"><?php esc_html_e( 'This attempt has no questions.', 'yalla-lms' ); ?></div>
	<?php endif; ?>
	<?php
	foreach ( $rows as $r ) :
		$q     = $r['q'];
		$state = $r['pending'] ? 'w' : ( ! $r['scored'] ? '' : ( $r['is_right'] ? 'ok' : ( $r['answered'] ? 'b' : '' ) ) );
		$text  = in_array( $q['type'], array( 'fill_blanks', 'fill_dropdown' ), true ) ? preg_replace( '/\{blank_\d+\}/', '____', $q['content'] ) : $q['content'];
		?>
	<div class="yr-a" id="q-<?php echo (int) $r['id']; ?>">
		<div class="yr-a-hd">
		<span class="yr-a-n <?php echo esc_attr( $state ); ?>"><?php echo (int) $r['num']; ?></span>
		<div class="yr-a-q"><div class="qt"><?php echo wp_kses_post( $text ); ?></div>
			<div class="meta"><?php echo esc_html( $r['type'] ); ?>
			<?php
			if ( $r['flag'] ) :
				?>
				· <?php esc_html_e( 'marked for review', 'yalla-lms' ); ?><?php endif; ?>
			<?php
			if ( $r['pending'] ) :
				?>
				· <span style="color:var(--warn)"><?php esc_html_e( 'waiting for grading', 'yalla-lms' ); ?></span>
				<?php
			elseif ( $r['graded'] ) :
				?>
				· <?php esc_html_e( 'graded by hand', 'yalla-lms' ); ?><?php endif; ?></div></div>
		<?php if ( $r['scored'] ) : ?>
		<span class="yr-a-pts"><?php echo $r['pending'] ? '—' : esc_html( $r['score'] + 0 ); ?> <span>/ <?php echo esc_html( $r['max'] + 0 ); ?></span></span>
		<?php endif; ?>
		</div>
		<div class="yr-a-body">
		<?php if ( in_array( $q['type'], array( 'essay', 'long_text' ), true ) ) : ?>
			<?php if ( '' !== trim( $r['answer'] ) ) : ?>
			<div class="yr-essay"><?php echo esc_html( $r['answer'] ); ?></div>
			<div class="yl-mut" style="font-size:12.5px"><?php echo esc_html( sprintf( /* translators: %d: words */ _n( '%d word', '%d words', str_word_count( wp_strip_all_tags( $r['answer'] ) ), 'yalla-lms' ), str_word_count( wp_strip_all_tags( $r['answer'] ) ) ) ); ?></div>
			<?php else : ?>
			<div class="yl-mut"><?php esc_html_e( 'No answer.', 'yalla-lms' ); ?></div>
			<?php endif; ?>
		<?php elseif ( 'file_upload' === $q['type'] ) : ?>
			<?php if ( $r['file'] && get_post( $r['file'] ) ) : ?>
			<a class="yr-file" href="<?php echo esc_url( $vault ? $vault->signed( $r['file'], 'download' ) : wp_get_attachment_url( $r['file'] ) ); ?>"><?php UI::e_icon( 'file', 16 ); ?><?php echo esc_html( get_the_title( $r['file'] ) ); ?><span class="yl-mut"><?php esc_html_e( 'Download', 'yalla-lms' ); ?></span></a>
			<?php else : ?>
			<div class="yl-mut"><?php esc_html_e( 'No file uploaded.', 'yalla-lms' ); ?></div>
			<?php endif; ?>
		<?php else : ?>
		<dl class="yr-kv">
			<dt><?php esc_html_e( 'Answer', 'yalla-lms' ); ?></dt><dd><?php echo '' !== $r['answer'] ? esc_html( $r['answer'] ) : '<span class="yl-faint">' . esc_html__( 'Skipped', 'yalla-lms' ) . '</span>'; ?></dd>
			<?php if ( '' !== $r['correct'] && $r['scored'] ) : ?>
			<dt><?php esc_html_e( 'Correct answer', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( $r['correct'] ); ?></dd>
			<?php endif; ?>
		</dl>
		<?php endif; ?>
		<?php if ( '' !== $r['note'] ) : ?>
		<dl class="yr-kv"><dt><?php esc_html_e( 'Student’s note', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( $r['note'] ); ?></dd></dl>
		<?php endif; ?>
		<?php if ( $r['manual'] && $r['scored'] && $can ) : ?>
		<div class="yr-grade">
			<label><?php echo esc_html( sprintf( /* translators: %s: max points */ __( 'Points (0 to %s)', 'yalla-lms' ), $r['max'] + 0 ) ); ?>
			<input class="yl-field" type="number" name="g[<?php echo (int) $r['id']; ?>][score]" min="0" max="<?php echo esc_attr( $r['max'] + 0 ); ?>" step="0.25" value="<?php echo $r['pending'] ? '' : esc_attr( $r['score'] + 0 ); ?>"<?php echo $write ? '' : ' disabled'; ?>></label>
			<label><?php esc_html_e( 'Feedback for the student', 'yalla-lms' ); ?>
			<textarea class="yl-field" name="g[<?php echo (int) $r['id']; ?>][feedback]" rows="2"<?php echo $write ? '' : ' disabled'; ?>><?php echo esc_textarea( $r['feedback'] ); ?></textarea></label>
		</div>
		<?php elseif ( '' !== $r['feedback'] ) : ?>
		<dl class="yr-kv"><dt><?php esc_html_e( 'Feedback', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( $r['feedback'] ); ?></dd></dl>
		<?php endif; ?>
		</div>
	</div>
	<?php endforeach; ?>
	<?php if ( $manual && $can ) : ?>
	<div class="yr-gradebar"><span class="note"><?php echo 'pending' === $a['status'] ? esc_html__( 'When every answer has points, the result is final and the student is emailed.', 'yalla-lms' ) : esc_html__( 'Changing points updates the score straight away.', 'yalla-lms' ); ?></span>
	<button class="yl-btn pri" type="submit"<?php echo $write ? '' : ' disabled'; ?>><?php echo 'pending' === $a['status'] ? esc_html__( 'Save grades', 'yalla-lms' ) : esc_html__( 'Update grades', 'yalla-lms' ); ?></button></div>
	<?php endif; ?>
</div>

<aside class="yr-side">
	<div class="yl-tile yr-score">
	<?php
	if ( 'graded' === $a['status'] ) :
		?>
		<span class="yl-tag <?php echo (int) $a['passed'] ? 'ok' : 'b'; ?>"><?php echo (int) $a['passed'] ? esc_html__( 'Passed', 'yalla-lms' ) : esc_html__( 'Failed', 'yalla-lms' ); ?></span>
		<?php
	else :
		?>
		<span class="yl-tag <?php echo 'pending' === $a['status'] ? 'w' : ''; ?>"><?php echo esc_html( $labels[ $a['status'] ] ?? $a['status'] ); ?></span><?php endif; ?>
	<?php if ( $show( 'score_and_points' ) ) : ?>
	<b class="big"><?php echo 'graded' === $a['status'] ? esc_html( ( (float) $a['percent'] + 0 ) . '%' ) : '—'; ?></b>
	<span class="yl-mut"><?php echo $fin ? esc_html( sprintf( /* translators: 1: score 2: max 3: pass mark */ __( '%1$s of %2$s points · pass mark %3$d%%', 'yalla-lms' ), 'graded' === $a['status'] ? (float) $a['score'] + 0 : '—', (float) $a['max_score'] + 0, $s['pass_mark'] ) ) : esc_html__( 'Not finished', 'yalla-lms' ); ?></span>
	<?php endif; ?>
	<?php if ( isset( $reasons[ (string) $a['note'] ] ) ) : ?>
	<div class="yl-alert w" style="margin:14px 0 0"><?php UI::e_icon( 'triangle-alert', 16 ); ?><span><?php echo esc_html( $reasons[ $a['note'] ] ); ?></span></div>
	<?php endif; ?>
	<dl class="yl-dl">
		<?php if ( $show( 'name' ) ) : ?>
		<dt><?php esc_html_e( 'Student', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( $p['name'] ); ?></dd>
		<?php endif; ?>
		<?php if ( $show( 'user_id' ) && $a['user_id'] ) : ?>
		<dt><?php esc_html_e( 'User ID', 'yalla-lms' ); ?></dt><dd><?php echo (int) $a['user_id']; ?></dd>
		<?php endif; ?>
		<?php if ( $show( 'email' ) && $p['email'] ) : ?>
		<dt><?php esc_html_e( 'Email', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( $p['email'] ); ?></dd>
		<?php endif; ?>
		<?php if ( $show( 'phone' ) && $p['phone'] ) : ?>
		<dt><?php esc_html_e( 'Phone', 'yalla-lms' ); ?></dt><dd dir="ltr"><?php echo esc_html( $p['phone'] ); ?></dd>
		<?php endif; ?>
		<dt><?php esc_html_e( 'Attempt', 'yalla-lms' ); ?></dt><dd><?php echo (int) $a['attempt']; ?><?php echo $s['max_attempts'] ? esc_html( ' / ' . $s['max_attempts'] ) : ''; ?></dd>
		<?php if ( $a['course_id'] ) : ?>
		<dt><?php esc_html_e( 'Course', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( get_the_title( $a['course_id'] ) ); ?></dd>
		<?php endif; ?>
		<?php if ( $show( 'start_date' ) ) : ?>
		<dt><?php esc_html_e( 'Started', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( Exam_Admin::when( $a['started_at'], $fmt ) ); ?></dd>
			<?php if ( $a['finished_at'] ) : ?>
		<dt><?php esc_html_e( 'Finished', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( Exam_Admin::when( $a['finished_at'], $fmt ) ); ?></dd>
			<?php endif; ?>
		<?php endif; ?>
		<?php if ( $show( 'duration' ) ) : ?>
		<dt><?php esc_html_e( 'Time taken', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( Exam_Admin::duration( $a['time_spent'] ) ); ?></dd>
		<?php endif; ?>
		<dt><?php esc_html_e( 'Window leaves', 'yalla-lms' ); ?></dt><dd><?php echo (int) $a['violations']; ?></dd>
		<?php if ( $show( 'unique_code' ) && ! empty( $a['code'] ) ) : ?>
		<dt><?php esc_html_e( 'Unique code', 'yalla-lms' ); ?></dt><dd><code data-yl-code><?php echo esc_html( $a['code'] ); ?></code></dd>
		<?php endif; ?>
		<?php if ( $show( 'rating' ) && null !== $a['rating'] ) : ?>
		<dt><?php esc_html_e( 'Rating', 'yalla-lms' ); ?></dt><dd data-yl-rating><?php echo esc_html( str_repeat( '★', (int) $a['rating'] ) . str_repeat( '☆', 5 - (int) $a['rating'] ) . ' ' . (int) $a['rating'] . '/5' ); ?><?php echo '' !== (string) $a['rating_note'] ? '<div class="yl-mut" dir="auto" style="font-size:13px;margin-top:4px">' . esc_html( $a['rating_note'] ) . '</div>' : ''; ?></dd>
		<?php endif; ?>
		<?php if ( ! empty( $yalla_x['access']['type'] ) ) : ?>
		<dt><?php esc_html_e( 'Opened with', 'yalla-lms' ); ?></dt><dd><?php echo 'code' === $yalla_x['access']['type'] ? esc_html( sprintf( /* translators: %s: access code */ __( 'Access code %s', 'yalla-lms' ), $yalla_x['access']['code'] ?? '' ) ) : esc_html__( 'The exam password', 'yalla-lms' ); ?></dd>
		<?php endif; ?>
		<?php foreach ( $yalla_x['fields'] as $yalla_l => $yalla_v ) : ?>
		<dt><?php echo esc_html( $yalla_l ); ?></dt><dd dir="auto"><?php echo '' !== (string) $yalla_v ? esc_html( $yalla_v ) : '—'; ?></dd>
		<?php endforeach; ?>
		<?php if ( $show( 'user_ip' ) && current_user_can( 'manage_yalla_lms' ) && ! empty( $a['ip'] ) ) : ?>
		<dt><?php esc_html_e( 'IP address', 'yalla-lms' ); ?></dt><dd><code><?php echo esc_html( $a['ip'] ); ?></code></dd>
		<?php endif; ?>
		<?php if ( $show( 'keywords' ) && $rv && $rv['keywords'] ) : ?>
		<dt><?php esc_html_e( 'Keywords', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( Exam_Admin::keyword_text( $a ) ); ?></dd>
		<?php endif; ?>
		<?php
		$yalla_cert = $show( 'certificate' ) ? Exams::certificate_of( $a ) : null;
		if ( $yalla_cert ) :
			?>
		<dt><?php esc_html_e( 'Certificate', 'yalla-lms' ); ?></dt><dd><a href="<?php echo esc_url( \YallaLMS\Courses\Certificates::url( $yalla_cert['code'] ) ); ?>" target="_blank" rel="noopener"><?php echo esc_html( $yalla_cert['code'] ); ?></a></dd>
		<?php endif; ?>
	</dl>
	<?php if ( $show( 'results_by_category' ) && $rv && count( $rv['categories'] ) > 1 ) : ?>
	<div class="yr-cats">
		<b><?php esc_html_e( 'Results by category', 'yalla-lms' ); ?></b>
		<?php foreach ( $rv['categories'] as $yalla_c ) : ?>
		<div class="yr-cat"><span><?php echo esc_html( $yalla_c['name'] ); ?></span><em><?php echo esc_html( ( $yalla_c['score'] + 0 ) . ' / ' . ( $yalla_c['max'] + 0 ) . ' · ' . $yalla_c['percent'] . '%' ); ?></em><i style="--w:<?php echo (int) $yalla_c['percent']; ?>%"></i></div>
		<?php endforeach; ?>
	</div>
	<?php endif; ?>
	</div>
	<?php if ( $show( 'admin_note' ) && $can && ! isset( $reasons[ (string) $a['note'] ] ) ) : ?>
	<div class="yl-tile yl-card">
	<label class="yl-lab2" for="yr-note"><?php esc_html_e( 'Note on this attempt', 'yalla-lms' ); ?></label>
	<textarea id="yr-note" class="yl-field" name="note" rows="3" placeholder="<?php esc_attr_e( 'Only staff see this.', 'yalla-lms' ); ?>"<?php echo $write ? '' : ' disabled'; ?>><?php echo esc_textarea( (string) $a['note'] ); ?></textarea>
		<?php if ( ! $manual ) : ?>
	<button class="yl-btn wide" type="submit" style="margin-top:10px"<?php echo $write ? '' : ' disabled'; ?>><?php esc_html_e( 'Save note', 'yalla-lms' ); ?></button>
	<?php endif; ?>
	</div>
	<?php endif; ?>
</aside>
</form>
