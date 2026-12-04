<?php
/**
 * One exam attempt: every answer with the correct one, points, and manual
 * grading for essays, long answers and file uploads.
 *
 * @package YallaExams
 */

use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Grading\Attempts;
use YallaExams\Models\Exam;
use YallaExams\Core\Lms;
use YallaExams\Player\Player;
use YallaExams\Models\Attempt;
use YallaExams\Player\Tracking;
use YallaExams\Results\Export;
use YallaExams\Results\Results;
use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;

$aid = isset( $_GET['attempt'] ) ? absint( $_GET['attempt'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification -- read-only.
$a   = $aid ? Attempts::get( $aid ) : null;
if ( ! $a || ! Access::can_see_results( $a['exam_id'] ) ) :
	?>
<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'bar-chart', 26 ); ?></span><b><?php esc_html_e( 'This attempt isn’t available', 'yalla-exams' ); ?></b><?php esc_html_e( 'It may have been deleted, or it belongs to an exam you don’t manage.', 'yalla-exams' ); ?>
<div style="margin-top:14px"><a class="yl-btn" href="<?php echo esc_url( Admin::url( 'results' ) ); ?>"><?php esc_html_e( 'Back to results', 'yalla-exams' ); ?></a></div></div>
	<?php
	return;
endif;

$s       = Exam::settings( $a['exam_id'] );
$p       = Results::person( $a );
$rows    = Results::answers( $a );
$can     = Access::can_manage( $a['exam_id'] ) && in_array( $a['status'], array( 'pending', 'graded' ), true );
$write   = yalla_exams()->gate()->can_write();
$labels  = Results::status_labels();
$fin     = in_array( $a['status'], array( 'graded', 'pending' ), true );
$vault   = Lms::protection() ? Lms::protection()->vault() : null;
$fmt     = get_option( 'date_format' ) . ' · ' . get_option( 'time_format' );
$manual  = array_filter(
	$rows,
	function ( $r ) {
		return $r['manual'] && $r['scored'];
	}
);
$rv      = $fin ? Player::result_view( $a ) : null;
$show    = function ( $item ) {
	return Results::detail_on( $item );
};
$reasons = array(
	'timeout'    => __( 'Submitted when time ran out.', 'yalla-exams' ),
	'violations' => __( 'Submitted after leaving the exam window too many times.', 'yalla-exams' ),
	'discarded'  => __( 'Left unfinished and discarded (Settings › Exams › Store unfinished attempts is off). It still counts as an attempt.', 'yalla-exams' ),
);
$yalla_x = Results::extras( $a );
// Opening a finished result marks it as read.
if ( $fin && empty( $a['is_read'] ) && $write ) {
	Attempt::mark_read( $a['id'], true );
}
$yalla_note   = Results::admin_note( $a );
$yalla_events = class_exists( Tracking::class ) ? Tracking::of( $a['id'] ) : array();
?>
<div class="yl-hd yr-hd">
<div><a class="yr-crumb" href="<?php echo esc_url( Admin::url( 'results', array( 'exam' => $a['exam_id'] ) ) ); ?>"><?php UI::e_icon( 'arrow-left', 15 ); ?><?php echo esc_html( get_the_title( $a['exam_id'] ) ); ?></a>
	<h1 class="yl-h1"><?php echo esc_html( $p['name'] ); ?></h1></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<?php if ( $fin ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Player::result_url( $a ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'eye', 15 ); ?><?php esc_html_e( 'Student’s result page', 'yalla-exams' ); ?></a>
	<a class="yl-btn" href="<?php echo esc_url( Export::pdf_url( $a ) ); ?>"><?php UI::e_icon( 'download', 15 ); ?><?php esc_html_e( 'PDF', 'yalla-exams' ); ?></a>
	<span class="yr-menu">
		<button class="yl-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="<?php esc_attr_e( 'More actions', 'yalla-exams' ); ?>"><?php UI::e_icon( 'ellipsis', 16 ); ?></button>
		<span class="yr-pop" role="menu">
			<?php if ( 'graded' === $a['status'] && $write ) : ?>
			<button type="button" role="menuitem" data-yr-resend="student" data-id="<?php echo (int) $a['id']; ?>"><?php UI::e_icon( 'mail', 16 ); ?><?php esc_html_e( 'Email the result to the student', 'yalla-exams' ); ?></button>
			<button type="button" role="menuitem" data-yr-resend="admin" data-id="<?php echo (int) $a['id']; ?>"><?php UI::e_icon( 'mail', 16 ); ?><?php esc_html_e( 'Email the result to staff', 'yalla-exams' ); ?></button>
			<?php endif; ?>
			<?php if ( $write ) : ?>
			<button type="button" role="menuitem" data-yr-unread="<?php echo (int) $a['id']; ?>" data-back="<?php echo esc_url( Admin::url( 'results', array( 'exam' => $a['exam_id'] ) ) ); ?>"><?php UI::e_icon( 'eye-off', 16 ); ?><?php esc_html_e( 'Mark as unread', 'yalla-exams' ); ?></button>
			<?php endif; ?>
			<a role="menuitem" href="<?php echo esc_url( Export::pdf_url( $a, true ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'file-text', 16 ); ?><?php esc_html_e( 'Open the PDF', 'yalla-exams' ); ?></a>
		</span>
	</span>
	<?php endif; ?>
	<?php if ( current_user_can( 'manage_yalla_lms' ) && $write ) : ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin:0">
		<input type="hidden" name="action" value="yalla_exam_attempt_delete"><input type="hidden" name="attempt" value="<?php echo (int) $a['id']; ?>"><?php wp_nonce_field( 'yalla_exam_attempt_delete' ); ?>
		<button class="yl-btn ghost danger" type="submit" data-yl-confirm="<?php esc_attr_e( 'Delete this attempt for good? The student’s answers and score are removed.', 'yalla-exams' ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?><?php esc_html_e( 'Delete', 'yalla-exams' ); ?></button>
	</form>
	<?php endif; ?>
</div>
</div>

<form class="yr-att" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_exam_grade"><input type="hidden" name="attempt" value="<?php echo (int) $a['id']; ?>"><?php wp_nonce_field( 'yalla_exam_grade' ); ?>
<div class="yl-tile yr-ans">
	<?php if ( ! $rows ) : ?>
	<div class="yl-empty yl-empty-lg"><?php esc_html_e( 'This attempt has no questions.', 'yalla-exams' ); ?></div>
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
				· <?php esc_html_e( 'marked for review', 'yalla-exams' ); ?><?php endif; ?>
			<?php
			if ( $r['pending'] ) :
				?>
				· <span style="color:var(--warn)"><?php esc_html_e( 'waiting for grading', 'yalla-exams' ); ?></span>
				<?php
			elseif ( $r['graded'] ) :
				?>
				· <?php esc_html_e( 'graded by hand', 'yalla-exams' ); ?><?php endif; ?></div></div>
		<?php if ( $r['scored'] ) : ?>
		<span class="yr-a-pts"><?php echo $r['pending'] ? '—' : esc_html( $r['score'] + 0 ); ?> <span>/ <?php echo esc_html( $r['max'] + 0 ); ?></span></span>
		<?php endif; ?>
		</div>
		<div class="yr-a-body">
		<?php if ( in_array( $q['type'], array( 'essay', 'long_text' ), true ) ) : ?>
			<?php if ( '' !== trim( $r['answer'] ) ) : ?>
			<div class="yr-essay"><?php echo esc_html( $r['answer'] ); ?></div>
			<div class="yl-mut" style="font-size:12.5px"><?php echo esc_html( sprintf( /* translators: %d: words */ _n( '%d word', '%d words', str_word_count( wp_strip_all_tags( $r['answer'] ) ), 'yalla-exams' ), str_word_count( wp_strip_all_tags( $r['answer'] ) ) ) ); ?></div>
			<?php else : ?>
			<div class="yl-mut"><?php esc_html_e( 'No answer.', 'yalla-exams' ); ?></div>
			<?php endif; ?>
		<?php elseif ( 'file_upload' === $q['type'] ) : ?>
			<?php if ( $r['file'] && get_post( $r['file'] ) ) : ?>
			<a class="yr-file" href="<?php echo esc_url( $vault ? $vault->signed( $r['file'], 'download' ) : wp_get_attachment_url( $r['file'] ) ); ?>"><?php UI::e_icon( 'file', 16 ); ?><?php echo esc_html( get_the_title( $r['file'] ) ); ?><span class="yl-mut"><?php esc_html_e( 'Download', 'yalla-exams' ); ?></span></a>
			<?php else : ?>
			<div class="yl-mut"><?php esc_html_e( 'No file uploaded.', 'yalla-exams' ); ?></div>
			<?php endif; ?>
		<?php else : ?>
		<dl class="yr-kv">
			<dt><?php esc_html_e( 'Answer', 'yalla-exams' ); ?></dt><dd><?php echo '' !== $r['answer'] ? esc_html( $r['answer'] ) : '<span class="yl-faint">' . esc_html__( 'Skipped', 'yalla-exams' ) . '</span>'; ?></dd>
			<?php if ( '' !== $r['correct'] && $r['scored'] ) : ?>
			<dt><?php esc_html_e( 'Correct answer', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( $r['correct'] ); ?></dd>
			<?php endif; ?>
		</dl>
		<?php endif; ?>
		<?php if ( '' !== $r['note'] ) : ?>
		<dl class="yr-kv"><dt><?php esc_html_e( 'Student’s note', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( $r['note'] ); ?></dd></dl>
		<?php endif; ?>
		<?php if ( $r['manual'] && $r['scored'] && $can ) : ?>
		<div class="yr-grade">
			<label><?php echo esc_html( sprintf( /* translators: %s: max points */ __( 'Points (0 to %s)', 'yalla-exams' ), $r['max'] + 0 ) ); ?>
			<input class="yl-field" type="number" name="g[<?php echo (int) $r['id']; ?>][score]" min="0" max="<?php echo esc_attr( $r['max'] + 0 ); ?>" step="0.25" value="<?php echo $r['pending'] ? '' : esc_attr( $r['score'] + 0 ); ?>"<?php echo $write ? '' : ' disabled'; ?>></label>
			<label><?php esc_html_e( 'Feedback for the student', 'yalla-exams' ); ?>
			<textarea class="yl-field" name="g[<?php echo (int) $r['id']; ?>][feedback]" rows="2"<?php echo $write ? '' : ' disabled'; ?>><?php echo esc_textarea( $r['feedback'] ); ?></textarea></label>
		</div>
		<?php elseif ( '' !== $r['feedback'] ) : ?>
		<dl class="yr-kv"><dt><?php esc_html_e( 'Feedback', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( $r['feedback'] ); ?></dd></dl>
		<?php endif; ?>
		</div>
	</div>
	<?php endforeach; ?>
	<?php if ( $manual && $can ) : ?>
	<div class="yr-gradebar"><span class="note"><?php echo 'pending' === $a['status'] ? esc_html__( 'When every answer has points, the result is final and the student is emailed.', 'yalla-exams' ) : esc_html__( 'Changing points updates the score straight away.', 'yalla-exams' ); ?></span>
	<button class="yl-btn pri" type="submit"<?php echo $write ? '' : ' disabled'; ?>><?php echo 'pending' === $a['status'] ? esc_html__( 'Save grades', 'yalla-exams' ) : esc_html__( 'Update grades', 'yalla-exams' ); ?></button></div>
	<?php endif; ?>
</div>

<aside class="yr-side">
	<div class="yl-tile yr-score">
	<?php
	if ( 'graded' === $a['status'] ) :
		?>
		<span class="yl-tag <?php echo (int) $a['passed'] ? 'ok' : 'b'; ?>"><?php echo (int) $a['passed'] ? esc_html__( 'Passed', 'yalla-exams' ) : esc_html__( 'Failed', 'yalla-exams' ); ?></span>
		<?php
	else :
		?>
		<span class="yl-tag <?php echo 'pending' === $a['status'] ? 'w' : ''; ?>"><?php echo esc_html( $labels[ $a['status'] ] ?? $a['status'] ); ?></span><?php endif; ?>
	<?php if ( $show( 'score_and_points' ) ) : ?>
	<b class="big"><?php echo 'graded' === $a['status'] ? esc_html( ( (float) $a['percent'] + 0 ) . '%' ) : '—'; ?></b>
	<span class="yl-mut"><?php echo $fin ? esc_html( sprintf( /* translators: 1: score 2: max 3: pass mark */ __( '%1$s of %2$s points · pass mark %3$d%%', 'yalla-exams' ), 'graded' === $a['status'] ? (float) $a['score'] + 0 : '—', (float) $a['max_score'] + 0, $s['pass_mark'] ) ) : esc_html__( 'Not finished', 'yalla-exams' ); ?></span>
	<?php endif; ?>
	<?php if ( isset( $reasons[ (string) $a['note'] ] ) ) : ?>
	<div class="yl-alert w" style="margin:14px 0 0"><?php UI::e_icon( 'triangle-alert', 16 ); ?><span><?php echo esc_html( $reasons[ $a['note'] ] ); ?></span></div>
	<?php endif; ?>
	<dl class="yl-dl">
		<?php if ( $show( 'name' ) ) : ?>
		<dt><?php esc_html_e( 'Student', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( $p['name'] ); ?></dd>
		<?php endif; ?>
		<?php if ( $show( 'user_id' ) && $a['user_id'] ) : ?>
		<dt><?php esc_html_e( 'User ID', 'yalla-exams' ); ?></dt><dd><?php echo (int) $a['user_id']; ?></dd>
		<?php endif; ?>
		<?php if ( $show( 'email' ) && $p['email'] ) : ?>
		<dt><?php esc_html_e( 'Email', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( $p['email'] ); ?></dd>
		<?php endif; ?>
		<?php if ( $show( 'phone' ) && $p['phone'] ) : ?>
		<dt><?php esc_html_e( 'Phone', 'yalla-exams' ); ?></dt><dd dir="ltr"><?php echo esc_html( $p['phone'] ); ?></dd>
		<?php endif; ?>
		<dt><?php esc_html_e( 'Attempt', 'yalla-exams' ); ?></dt><dd><?php echo (int) $a['attempt']; ?><?php echo $s['max_attempts'] ? esc_html( ' / ' . $s['max_attempts'] ) : ''; ?></dd>
		<?php if ( $a['course_id'] ) : ?>
		<dt><?php esc_html_e( 'Course', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( get_the_title( $a['course_id'] ) ); ?></dd>
		<?php endif; ?>
		<?php if ( $show( 'start_date' ) ) : ?>
		<dt><?php esc_html_e( 'Started', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( Results::when( $a['started_at'], $fmt ) ); ?></dd>
			<?php if ( $a['finished_at'] ) : ?>
		<dt><?php esc_html_e( 'Finished', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( Results::when( $a['finished_at'], $fmt ) ); ?></dd>
			<?php endif; ?>
		<?php endif; ?>
		<?php if ( $show( 'duration' ) ) : ?>
		<dt><?php esc_html_e( 'Time taken', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( Results::duration( $a['time_spent'] ) ); ?></dd>
		<?php endif; ?>
		<dt><?php esc_html_e( 'Window leaves', 'yalla-exams' ); ?></dt><dd><?php echo (int) $a['violations']; ?></dd>
		<?php if ( $show( 'unique_code' ) && ! empty( $a['code'] ) ) : ?>
		<dt><?php esc_html_e( 'Unique code', 'yalla-exams' ); ?></dt><dd><code data-yl-code><?php echo esc_html( $a['code'] ); ?></code></dd>
		<?php endif; ?>
		<?php if ( $show( 'rating' ) && null !== $a['rating'] ) : ?>
		<dt><?php esc_html_e( 'Rating', 'yalla-exams' ); ?></dt><dd data-yl-rating><?php echo esc_html( str_repeat( '★', (int) $a['rating'] ) . str_repeat( '☆', 5 - (int) $a['rating'] ) . ' ' . (int) $a['rating'] . '/5' ); ?><?php echo '' !== (string) $a['rating_note'] ? '<div class="yl-mut" dir="auto" style="font-size:13px;margin-top:4px">' . esc_html( $a['rating_note'] ) . '</div>' : ''; ?></dd>
		<?php endif; ?>
		<?php if ( ! empty( $yalla_x['access']['type'] ) ) : ?>
		<dt><?php esc_html_e( 'Opened with', 'yalla-exams' ); ?></dt><dd><?php echo 'code' === $yalla_x['access']['type'] ? esc_html( sprintf( /* translators: %s: access code */ __( 'Access code %s', 'yalla-exams' ), $yalla_x['access']['code'] ?? '' ) ) : esc_html__( 'The exam password', 'yalla-exams' ); ?></dd>
		<?php endif; ?>
		<?php foreach ( $yalla_x['fields'] as $yalla_l => $yalla_v ) : ?>
		<dt><?php echo esc_html( $yalla_l ); ?></dt><dd dir="auto"><?php echo '' !== (string) $yalla_v ? esc_html( $yalla_v ) : '—'; ?></dd>
		<?php endforeach; ?>
		<?php if ( $show( 'user_ip' ) && current_user_can( 'manage_yalla_lms' ) && ! empty( $a['ip'] ) ) : ?>
		<dt><?php esc_html_e( 'IP address', 'yalla-exams' ); ?></dt><dd><code><?php echo esc_html( $a['ip'] ); ?></code></dd>
		<?php endif; ?>
		<?php if ( $show( 'keywords' ) && $rv && $rv['keywords'] ) : ?>
		<dt><?php esc_html_e( 'Keywords', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( Results::keyword_text( $a ) ); ?></dd>
		<?php endif; ?>
		<?php
		$yalla_cert = $show( 'certificate' ) ? Player::certificate_of( $a ) : null;
		if ( $yalla_cert ) :
			?>
		<dt><?php esc_html_e( 'Certificate', 'yalla-exams' ); ?></dt><dd><a href="<?php echo esc_url( Lms::certificate_url( $yalla_cert['code'] ) ); ?>" target="_blank" rel="noopener"><?php echo esc_html( $yalla_cert['code'] ); ?></a></dd>
		<?php endif; ?>
	</dl>
	<?php if ( $show( 'results_by_category' ) && $rv && count( $rv['categories'] ) > 1 ) : ?>
	<div class="yr-cats">
		<b><?php esc_html_e( 'Results by category', 'yalla-exams' ); ?></b>
		<?php foreach ( $rv['categories'] as $yalla_c ) : ?>
		<div class="yr-cat"><span><?php echo esc_html( $yalla_c['name'] ); ?></span><em><?php echo esc_html( ( $yalla_c['score'] + 0 ) . ' / ' . ( $yalla_c['max'] + 0 ) . ' · ' . $yalla_c['percent'] . '%' ); ?></em><i style="--w:<?php echo (int) $yalla_c['percent']; ?>%"></i></div>
		<?php endforeach; ?>
	</div>
	<?php endif; ?>
	</div>
	<?php if ( $show( 'admin_note' ) && Access::can_manage( $a['exam_id'] ) ) : ?>
	<div class="yl-tile yl-card yr-note-box">
	<label class="yl-lab2" for="yr-note"><?php esc_html_e( 'Staff note', 'yalla-exams' ); ?></label>
	<textarea id="yr-note" class="yl-field" name="note" rows="3" maxlength="5000" placeholder="<?php esc_attr_e( 'Only staff see this.', 'yalla-exams' ); ?>" data-yr-note="<?php echo (int) $a['id']; ?>"<?php echo $write ? '' : ' disabled'; ?>><?php echo esc_textarea( $yalla_note ); ?></textarea>
	<div class="yr-saved" aria-live="polite">
		<?php
		$yalla_nx = Attempt::extra( $a );
		if ( '' !== $yalla_note && ! empty( $yalla_nx['admin_note_at'] ) ) {
			$yalla_nu = get_userdata( (int) ( $yalla_nx['admin_note_by'] ?? 0 ) );
			/* translators: 1: person 2: date */
			echo esc_html( sprintf( __( 'Saved by %1$s, %2$s', 'yalla-exams' ), $yalla_nu ? UI::user_name( $yalla_nu ) : '—', Results::when( $yalla_nx['admin_note_at'] ) ) );
		}
		?>
	</div>
		<?php if ( ! $manual || ! $can ) : ?>
	<button class="yl-btn wide" type="submit" data-yr-note-save style="margin-top:6px"<?php echo $write ? '' : ' disabled'; ?>><?php esc_html_e( 'Save note', 'yalla-exams' ); ?></button>
	<?php endif; ?>
	</div>
	<?php endif; ?>
	<?php if ( $yalla_events ) : ?>
	<div class="yl-tile yl-card">
	<div class="yr-card-hd"><b class="yl-h2" style="font-size:16px"><?php esc_html_e( 'Activity during the exam', 'yalla-exams' ); ?></b></div>
	<ul class="yr-events">
		<?php
		$yalla_ev_names = array(
			'tab_change' => array( 'external-link', __( 'Left the exam window', 'yalla-exams' ) ),
			'tab_back'   => array( 'arrow-left', __( 'Came back', 'yalla-exams' ) ),
			'hint'       => array( 'lightbulb', __( 'Opened a hint', 'yalla-exams' ) ),
			'copy'       => array( 'copy', __( 'Copied text', 'yalla-exams' ) ),
			'paste'      => array( 'clipboard-list', __( 'Pasted text', 'yalla-exams' ) ),
			'violation'  => array( 'triangle-alert', __( 'Rule broken', 'yalla-exams' ) ),
			'resume'     => array( 'play', __( 'Resumed', 'yalla-exams' ) ),
			'pause'      => array( 'pause', __( 'Paused', 'yalla-exams' ) ),
		);
		foreach ( array_slice( $yalla_events, 0, 60 ) as $yalla_ev ) :
			$yalla_en     = $yalla_ev_names[ $yalla_ev['type'] ] ?? array( 'info', $yalla_ev['type'] );
			$yalla_ev_val = 'tab_back' === $yalla_ev['type'] ? sprintf( /* translators: %s: duration */ __( 'after %s', 'yalla-exams' ), Results::duration( (int) $yalla_ev['value'] ) ) : (string) $yalla_ev['value'];
			?>
		<li><span class="ic"><?php UI::e_icon( $yalla_en[0], 15 ); ?></span><span><?php echo esc_html( $yalla_en[1] ); ?><?php echo '' !== $yalla_ev_val ? '<span class="yl-mut"> · ' . esc_html( $yalla_ev_val ) . '</span>' : ''; ?></span><time><?php echo esc_html( Results::when( $yalla_ev['at'], 'H:i:s' ) ); ?></time></li>
		<?php endforeach; ?>
	</ul>
	</div>
	<?php endif; ?>
</aside>
</form>
