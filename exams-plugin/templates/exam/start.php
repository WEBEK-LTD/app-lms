<?php
/**
 * Exam start screen: what the exam is, its rules, previous attempts and the
 * start form, or why it can't be started (exam/gate.php).
 *
 * Variables: $exam_id, $uid, $s (settings), $course, $open (attempt or null),
 * $can (true|WP_Error), $embed, $cfg (player config).
 *
 * @package YallaExams
 */

use YallaExams\Grading\Attempts;
use YallaExams\Models\Category;
use YallaExams\Player\Config;
use YallaExams\Player\Extras;
use YallaExams\Player\Gates;
use YallaExams\Player\Player;
use YallaExams\Player\Vars;
use YallaExams\Core\Lms;
use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;

$tot     = YallaExams\Models\Exam::totals( $exam_id );
$history = $uid ? array_values(
	array_filter(
		Attempts::of( $uid, $exam_id ),
		function ( $a ) {
			return 'in_progress' !== $a['status'];
		}
	)
) : array();
$timed   = 'question' === $s['time_mode'] ? (bool) $s['question_time'] : (bool) $s['time_limit'];
$paused  = $open && ! empty( YallaExams\Models\Attempt::extra( $open )['paused'] );
$blocked = is_wp_error( $can ) && ! $open;
$hide    = $blocked && ! empty( $can->get_error_data()['hide'] );
$bvars   = Config::before_vars( $exam_id );
$who     = 'after' !== $s['exam_information_form'] && ( ! $uid || ! empty( $s['exam_allow_collecting_logged_in_users_data'] ) || ! empty( $s['exam_show_information_form'] ) );
$me      = wp_get_current_user();
$auto    = ! empty( $s['exam_autofill_user_data'] ) && $uid;
$labels  = ! empty( $s['exam_display_fields_labels'] ) || 'disable' === $s['exam_information_form'];
$picks   = ( ! empty( $s['selective_count_on'] ) || ! empty( $_GET['yx_cats'] ) ) ? Config::question_categories( $exam_id ) : array(); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
$train   = ! empty( $_GET['yx_training'] ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
$notice  = Gates::notice( $uid, $exam_id );
$paid    = ! empty( $_GET['yalla_paid'] ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a notice only; the paywall decides.
$field   = function ( $key, $fallback ) {
	return Config::text( $key, $fallback );
};

if ( $hide ) :
	?>
<main class="yx-start yx-hidden-exam" id="yx-main" data-yx-start><p class="yx-sr"><?php echo esc_html( $can->get_error_message() ); ?></p></main>
	<?php
	return;
endif;
?>
<main class="yx-start" id="yx-main" data-yx-start>
	<?php
	if ( $paid ) :
		$yalla_wait = $blocked && 'payment_required' === $can->get_error_code();
		?>
	<p class="yx-paid<?php echo $yalla_wait ? ' wait' : ''; ?>" role="status"><?php UI::e_icon( $yalla_wait ? 'clock' : 'circle-check', 18 ); ?><span><?php echo $yalla_wait ? esc_html__( 'Payment received. We are confirming it; reload this page in a moment.', 'yalla-exams' ) : esc_html__( 'Payment received. You can start the exam now.', 'yalla-exams' ); ?></span></p>
	<?php endif; ?>
	<?php if ( has_post_thumbnail( $exam_id ) ) : ?>
	<figure class="yx-start-img"><?php echo get_the_post_thumbnail( $exam_id, 'large', array( 'alt' => '' ) ); ?></figure>
	<?php endif; ?>
	<span class="yx-eyebrow">
	<?php
	$yalla_eb = array( $course ? __( 'Course exam', 'yalla-exams' ) : __( 'Exam', 'yalla-exams' ) );
	if ( ! empty( $s['exam_show_category'] ) ) {
		foreach ( Category::of_exam( $exam_id ) as $yalla_t ) {
			$yalla_term = get_term( $yalla_t );
			if ( $yalla_term && ! is_wp_error( $yalla_term ) ) {
				$yalla_eb[] = $yalla_term->name;
			}
		}
	}
	if ( $s['max_attempts'] && $uid ) {
		/* translators: 1: attempt 2: max */
		$yalla_eb[] = sprintf( __( 'Attempt %1$d of %2$d', 'yalla-exams' ), min( Gates::limit( $uid, $s ), count( Gates::counted( $uid, $exam_id ) ) + 1 ), Gates::limit( $uid, $s ) );
	}
	if ( $train ) {
		$yalla_eb[] = __( 'Training', 'yalla-exams' );
	}
	echo esc_html( implode( ' · ', $yalla_eb ) );
	?>
	</span>
	<div class="yx-start-hd">
	<?php if ( ! empty( $s['show_title'] ) ) : ?>
	<h1<?php echo UI::lang_attr( get_the_title() ); // phpcs:ignore WordPress.Security.EscapeOutput -- a fixed attribute. ?>><?php the_title(); ?> <span><?php esc_html_e( '— are you ready?', 'yalla-exams' ); ?></span></h1>
	<?php else : ?>
	<h1 class="yx-sr"><?php the_title(); ?></h1>
	<?php endif; ?>
	<?php if ( $s['ends_at'] && ! $blocked ) : ?>
		<div class="yx-until"><span><?php esc_html_e( 'Available until', 'yalla-exams' ); ?></span><b><?php echo Extras::when_html( $s['ends_at'] ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?></b></div>
	<?php endif; ?>
	</div>
	<?php
	// Start page › Author, date made, average rating, how many passed.
	$yalla_meta = array();
	if ( ! empty( $s['exam_show_author'] ) ) {
		$yalla_meta[] = UI::icon( 'user', 15 ) . esc_html( get_the_author_meta( 'display_name', (int) get_post_field( 'post_author', $exam_id ) ) );
	}
	if ( ! empty( $s['exam_show_create_date'] ) ) {
		$yalla_d      = trim( (string) $s['exam_create_date'] );
		$yalla_meta[] = UI::icon( 'calendar', 15 ) . esc_html( '' !== $yalla_d && strtotime( $yalla_d ) ? wp_date( get_option( 'date_format' ), strtotime( $yalla_d ) ) : get_the_date( '', $exam_id ) );
	}
	if ( ! empty( $s['rate_avg_on'] ) ) {
		$yalla_r = Extras::rating_summary( $exam_id );
		if ( null !== $yalla_r['average'] ) {
			$yalla_meta[] = UI::icon( 'star-fill', 15 ) . esc_html( number_format_i18n( $yalla_r['average'], 1 ) . ' (' . $yalla_r['count'] . ')' );
		}
	}
	if ( ! empty( $s['pass_count_on'] ) ) {
		/* translators: %d: people */
		$yalla_meta[] = UI::icon( 'users', 15 ) . esc_html( sprintf( _n( '%d person passed', '%d people passed', Config::passed_count( $exam_id ), 'yalla-exams' ), Config::passed_count( $exam_id ) ) );
	}
	if ( $yalla_meta ) {
		echo '<p class="yx-meta">' . implode( '<span aria-hidden="true">·</span>', $yalla_meta ) . '</p>'; // phpcs:ignore WordPress.Security.EscapeOutput -- icons and escaped text.
	}
	if ( ! empty( $s['exam_show_category'] ) && ! empty( $s['category_description_on'] ) ) {
		foreach ( Category::of_exam( $exam_id ) as $yalla_t ) {
			$yalla_desc = term_description( $yalla_t );
			if ( $yalla_desc ) {
				echo '<div class="yx-lead yx-catdesc">' . wp_kses_post( $yalla_desc ) . '</div>';
			}
		}
	}
	if ( ! empty( $s['show_desc'] ) && get_the_content() ) :
		?>
	<div class="yx-lead"><?php the_content(); ?></div>
	<?php endif; ?>
	<?php if ( '' !== trim( wp_strip_all_tags( (string) $s['exam_timer_text'] ) ) && $timed && ! $blocked ) : ?>
	<div class="yx-lead yx-before"><?php echo wp_kses_post( Vars::fill( (string) $s['exam_timer_text'], $bvars ) ); ?></div>
	<?php endif; ?>

	<div class="yx-start-grid">
	<section class="yx-panel" aria-labelledby="yx-rules-h">
	<h2 id="yx-rules-h"><?php esc_html_e( 'Exam rules', 'yalla-exams' ); ?></h2>
	<div class="yx-facts">
	<div><?php UI::e_icon( 'list-checks', 18 ); ?><b><?php echo (int) $tot['questions']; ?></b><span><?php esc_html_e( 'Questions', 'yalla-exams' ); ?></span></div>
	<div><?php UI::e_icon( 'clock', 18 ); ?><b><?php echo 'question' === $s['time_mode'] ? ( $s['question_time'] ? esc_html( sprintf( /* translators: %d: seconds */ __( '%d s', 'yalla-exams' ), $s['question_time'] ) ) : '—' ) : ( $s['time_limit'] ? esc_html( sprintf( /* translators: %d: minutes */ __( '%d min', 'yalla-exams' ), $s['time_limit'] ) ) : '—' ); ?></b><span><?php echo 'question' === $s['time_mode'] ? esc_html__( 'Per question', 'yalla-exams' ) : esc_html__( 'Time limit', 'yalla-exams' ); ?></span></div>
	<div><?php UI::e_icon( 'award', 18 ); ?><b><?php echo 'point' === ( $s['pass_score_type'] ?? '' ) && (float) ( $s['pass_points'] ?? 0 ) > 0 ? esc_html( (float) $s['pass_points'] + 0 ) : esc_html( (int) $s['pass_mark'] . '%' ); ?></b><span><?php echo 'point' === ( $s['pass_score_type'] ?? '' ) && (float) ( $s['pass_points'] ?? 0 ) > 0 ? esc_html__( 'Points to pass', 'yalla-exams' ) : esc_html__( 'Pass mark', 'yalla-exams' ); ?></span></div>
	<div><?php UI::e_icon( 'rotate-ccw', 18 ); ?><b><?php echo Gates::limit( $uid, $s ) ? (int) Gates::limit( $uid, $s ) : '∞'; ?></b><span><?php esc_html_e( 'Attempts allowed', 'yalla-exams' ); ?></span></div>
	<?php if ( (float) ( $s['negative_points'] ?? 0 ) > 0 ) : ?>
	<div class="warn"><?php UI::e_icon( 'triangle-alert', 18 ); ?><b>−<?php echo esc_html( (float) $s['negative_points'] + 0 ); ?></b><span><?php esc_html_e( 'Points per wrong answer', 'yalla-exams' ); ?></span></div>
	<?php elseif ( $s['negative'] ) : ?>
	<div class="warn"><?php UI::e_icon( 'triangle-alert', 18 ); ?><b>−<?php echo (int) $s['negative']; ?>%</b><span><?php esc_html_e( 'Per wrong answer', 'yalla-exams' ); ?></span></div>
	<?php endif; ?>
	</div>
	<div class="yx-rules">
	<?php if ( $s['full_screen'] ) : ?>
		<div><?php UI::e_icon( 'maximize', 18 ); ?><p><b><?php esc_html_e( 'Full screen', 'yalla-exams' ); ?></b><?php esc_html_e( 'The exam opens in full screen.', 'yalla-exams' ); ?></p></div>
	<?php endif; ?>
	<?php if ( $s['max_violations'] ) : ?>
		<div><?php UI::e_icon( 'monitor-smartphone', 18 ); ?><p><b><?php esc_html_e( 'Don’t switch tabs or apps', 'yalla-exams' ); ?></b><?php /* translators: %d: violations */ echo esc_html( sprintf( __( 'Each switch is recorded. After %d the exam is submitted automatically.', 'yalla-exams' ), $s['max_violations'] ) ); ?></p></div>
	<?php endif; ?>
	<?php if ( $s['negative'] || (float) ( $s['negative_points'] ?? 0 ) > 0 ) : ?>
		<div><?php UI::e_icon( 'triangle-alert', 18 ); ?><p><b><?php esc_html_e( 'Negative marking', 'yalla-exams' ); ?></b><?php echo (float) ( $s['negative_points'] ?? 0 ) > 0 ? esc_html( sprintf( /* translators: %s: points */ __( 'A wrong answer removes %s points. Skipping costs nothing.', 'yalla-exams' ), (float) $s['negative_points'] + 0 ) ) : esc_html( sprintf( /* translators: %d: percent */ __( 'A wrong answer removes %d%% of its points. Skipping costs nothing.', 'yalla-exams' ), $s['negative'] ) ); ?></p></div>
	<?php endif; ?>
	<?php if ( $timed ) : ?>
		<div><?php UI::e_icon( 'clock', 18 ); ?><p><b><?php echo $cfg['pause'] ? esc_html__( 'You can pause and come back', 'yalla-exams' ) : esc_html__( 'The timer keeps running', 'yalla-exams' ); ?></b><?php echo $cfg['pause'] ? esc_html__( 'Use Save to stop the clock and continue later from where you left off.', 'yalla-exams' ) : esc_html__( 'Closing the browser doesn’t stop the clock. Answers are saved as you go.', 'yalla-exams' ); ?></p></div>
	<?php endif; ?>
	<?php if ( $s['mark_review'] && $s['allow_back'] ) : ?>
		<div><?php UI::e_icon( 'bookmark', 18 ); ?><p><b><?php esc_html_e( 'Review before you submit', 'yalla-exams' ); ?></b><?php esc_html_e( 'Mark questions for review and jump back from the question map.', 'yalla-exams' ); ?></p></div>
	<?php endif; ?>
	<?php if ( $s['shuffle_questions'] || $s['shuffle_answers'] ) : ?>
		<div><?php UI::e_icon( 'shuffle', 18 ); ?><p><b><?php esc_html_e( 'Shuffled for every student', 'yalla-exams' ); ?></b><?php echo esc_html( $s['shuffle_questions'] && $s['shuffle_answers'] ? __( 'Questions and options appear in a different order on each attempt.', 'yalla-exams' ) : ( $s['shuffle_questions'] ? __( 'Questions appear in a different order on each attempt.', 'yalla-exams' ) : __( 'Answer options appear in a different order on each attempt.', 'yalla-exams' ) ) ); ?></p></div>
	<?php endif; ?>
	<?php if ( ! empty( $s['exam_finish_after_wrong_answer'] ) ) : ?>
		<div><?php UI::e_icon( 'x', 18 ); ?><p><b><?php esc_html_e( 'One mistake ends it', 'yalla-exams' ); ?></b><?php esc_html_e( 'The exam finishes at the first wrong answer.', 'yalla-exams' ); ?></p></div>
	<?php endif; ?>
	<?php if ( ! $s['allow_back'] ) : ?>
		<div><?php UI::e_icon( 'arrow-right', 18, 'yl-dir' ); ?><p><b><?php esc_html_e( 'One way', 'yalla-exams' ); ?></b><?php esc_html_e( 'You can’t go back to a question once you move on.', 'yalla-exams' ); ?></p></div>
	<?php endif; ?>
	</div>
	</section>

	<aside class="yx-panel yx-go" aria-labelledby="yx-go-h">
	<?php if ( $history ) : ?>
	<h2 id="yx-go-h"><?php esc_html_e( 'Previous attempts', 'yalla-exams' ); ?></h2>
		<?php foreach ( array_slice( $history, 0, 4 ) as $h ) : ?>
		<div class="yx-prev"><span class="yx-ring <?php echo 'pending' === $h['status'] ? '' : ( (int) $h['passed'] ? 'ok' : 'b' ); ?>"><?php echo 'pending' === $h['status'] ? '…' : esc_html( round( (float) $h['percent'] ) . '%' ); ?></span>
		<div><b><?php echo esc_html( sprintf( /* translators: %d: attempt */ __( 'Attempt %d', 'yalla-exams' ), $h['attempt'] ) . ' · ' . ( 'pending' === $h['status'] ? __( 'In review', 'yalla-exams' ) : ( (int) $h['passed'] ? __( 'Passed', 'yalla-exams' ) : __( 'Not passed', 'yalla-exams' ) ) ) ); ?></b><small><?php echo esc_html( wp_date( 'D j M', strtotime( $h['started_at'] . ' UTC' ) ) . ' · ' . sprintf( /* translators: 1: minutes 2: seconds */ __( '%1$d min %2$d s', 'yalla-exams' ), intdiv( $h['time_spent'], 60 ), $h['time_spent'] % 60 ) ); ?></small></div>
		<a class="yx-chip" href="<?php echo esc_url( Player::result_url( $h ) ); ?>"><?php echo esc_html( Extras::button_for( $exam_id, 'See result' ) ); ?></a></div>
		<?php endforeach; ?>
	<?php elseif ( $open ) : ?>
	<h2 id="yx-go-h"><?php esc_html_e( 'Resume your attempt', 'yalla-exams' ); ?></h2>
	<?php else : ?>
	<h2 id="yx-go-h"><?php esc_html_e( 'Ready when you are', 'yalla-exams' ); ?></h2>
	<?php endif; ?>

	<?php if ( $blocked ) : ?>
		<?php
		UI::template(
			'exam/gate',
			array(
				'error'    => $can,
				'exam_id'  => $exam_id,
				'course'   => $course,
				'msg_vars' => $bvars,
			)
		);
		?>
	<?php else : ?>
		<?php $yalla_verify = ! $open && Player::needs_identity( $exam_id ); ?>
	<form class="yx-form" data-yx-start-form novalidate>
		<?php if ( ! $open && $who && ( ! $uid || $s['ask_name'] || $s['ask_email'] || $s['ask_phone'] ) ) : ?>
			<?php if ( '' !== trim( wp_strip_all_tags( (string) $s['exam_form_title'] ) ) && 'disable' !== $s['exam_information_form'] ) : ?>
			<div class="yx-form-title"><?php echo wp_kses_post( (string) $s['exam_form_title'] ); ?></div>
			<?php endif; ?>
			<?php
			$yalla_inputs = array(
				array( 'name', 'ask_name', 'text', 'name', $field( 'field_name_label', __( 'Your name', 'yalla-exams' ) ), $field( 'field_name_placeholder', '' ), $auto ? $me->display_name : '' ),
				array( 'email', 'ask_email', 'email', 'email', $field( 'field_email_label', __( 'Email', 'yalla-exams' ) ), $field( 'field_email_placeholder', '' ), $auto ? $me->user_email : '' ),
				array( 'phone', 'ask_phone', 'tel', 'tel', $yalla_verify ? __( 'WhatsApp number', 'yalla-exams' ) : $field( 'field_phone_label', __( 'Phone', 'yalla-exams' ) ), $field( 'field_phone_placeholder', '' ), '' ),
			);
			foreach ( $yalla_inputs as $yalla_in ) :
				if ( ! $s[ $yalla_in[1] ] && ! ( 'phone' === $yalla_in[0] && $yalla_verify ) ) {
					continue;
				}
				$yalla_req = 'phone' !== $yalla_in[0] || $yalla_verify;
				?>
				<label><span class="<?php echo $labels ? '' : 'yx-sr'; ?>"><?php echo esc_html( $yalla_in[4] ); ?></span><input type="<?php echo esc_attr( $yalla_in[2] ); ?>" name="<?php echo esc_attr( $yalla_in[0] ); ?>" autocomplete="<?php echo esc_attr( $yalla_in[3] ); ?>" placeholder="<?php echo esc_attr( '' !== $yalla_in[5] ? $yalla_in[5] : ( $labels ? '' : $yalla_in[4] ) ); ?>" value="<?php echo esc_attr( $yalla_in[6] ); ?>"<?php echo 'phone' === $yalla_in[0] ? ' dir="ltr"' : ''; ?><?php echo $yalla_req ? ' required' : ''; ?>></label>
			<?php endforeach; ?>
		<?php endif; ?>
		<?php if ( ! $open && 'after' !== $s['exam_information_form'] ) : ?>
			<?php UI::template( 'exam/fields', array( 'fields' => Extras::fields( $exam_id ) ) ); ?>
		<?php endif; ?>
		<?php if ( count( $picks ) > 1 && ! $open ) : // One topic only: nothing to choose. ?>
		<fieldset class="yx-cats-pick"><legend><?php esc_html_e( 'Choose the topics to be tested on', 'yalla-exams' ); ?></legend>
			<?php
			$yalla_most = Config::pick_counts( $s, $picks );
			foreach ( $picks as $yalla_cid => $yalla_cn ) :
				$yalla_n = (int) ( $yalla_most[ $yalla_cid ] ?? 0 );
				?>
			<label class="yx-agree"><input type="checkbox" name="cats[]" value="<?php echo (int) $yalla_cid; ?>" checked> <span><?php echo esc_html( $yalla_cn ); ?>
				<?php if ( $yalla_n > 0 ) : ?>
				<small class="yx-mut">
					<?php
					/* translators: %d: number of questions */
					echo esc_html( sprintf( _n( 'up to %d question', 'up to %d questions', $yalla_n, 'yalla-exams' ), $yalla_n ) );
					?>
				</small>
				<?php endif; ?>
			</span></label>
			<?php endforeach; ?>
		</fieldset>
		<?php endif; ?>
		<?php if ( Extras::locked( $exam_id ) && ! $open ) : ?>
			<?php if ( '' !== trim( wp_strip_all_tags( (string) $s['password_message'] ) ) ) : ?>
			<div class="yx-form-note"><?php echo wp_kses_post( (string) $s['password_message'] ); ?></div>
			<?php endif; ?>
			<label class="yx-pass"><span><?php echo esc_html( Config::text( 'text_enter_password', Extras::codes( $exam_id ) ? __( 'Exam password or access code', 'yalla-exams' ) : __( 'Exam password', 'yalla-exams' ) ) ); ?></span><span class="yx-passrow"><input type="password" name="password" required autocomplete="off" dir="ltr">
			<?php if ( ! empty( $s['password_visibility_on'] ) ) : ?>
				<button type="button" class="yl-lbtn yl-sq" data-yx-reveal aria-pressed="false" aria-label="<?php esc_attr_e( 'Show password', 'yalla-exams' ); ?>"><?php UI::e_icon( 'eye', 17 ); ?></button>
			<?php endif; ?>
			</span></label>
		<?php endif; ?>
		<?php if ( $yalla_verify ) : ?>
		<div class="yx-verify" data-yx-verify hidden><label><span><?php esc_html_e( 'Code from WhatsApp', 'yalla-exams' ); ?></span><input name="code" inputmode="numeric" autocomplete="one-time-code" dir="ltr" maxlength="8"></label><p class="yx-mut" data-yx-sent></p></div>
		<p class="yx-fine"><?php UI::e_icon( 'shield-check', 14 ); ?><?php echo $uid ? esc_html__( 'We’ll send a code to your WhatsApp number to confirm it’s you.', 'yalla-exams' ) : esc_html__( 'We’ll send a code to this WhatsApp number to confirm it’s you.', 'yalla-exams' ); ?></p>
		<?php endif; ?>
		<?php
		if ( ! $open && Lms::captcha_needed( $exam_id ) ) :
			Lms::captcha_enqueue();
			?>
		<div class="yl-captcha" data-yl-captcha></div>
		<?php endif; ?>
		<?php if ( ! $open ) : ?>
		<label class="yx-agree"><input type="checkbox" name="agree" required> <span><?php esc_html_e( 'I have read the rules and I’ll take this exam on my own, without notes or help.', 'yalla-exams' ); ?></span></label>
		<?php endif; ?>
		<p class="yx-err" role="alert" hidden></p>
		<button class="yl-lbtn pri lg yx-startbtn" type="submit"><span><?php echo $open ? esc_html( Extras::button_for( $exam_id, 'Resume' ) ) : esc_html( Extras::button_for( $exam_id, 'Start' ) ); ?></span> <?php UI::e_icon( 'arrow-right', 17, 'yl-dir' ); ?></button>
		<?php if ( '' !== $notice && ! $open ) : ?>
		<p class="yx-fine yx-left-n"><?php UI::e_icon( 'rotate-ccw', 14 ); ?><?php echo esc_html( $notice ); ?></p>
		<?php endif; ?>
		<?php
		$yalla_left = $open ? Attempts::seconds_left( $open ) : null;
		if ( $paused ) :
			$yalla_pl = (int) ( YallaExams\Models\Attempt::extra( $open )['paused_left'] ?? 0 );
			?>
		<p class="yx-fine"><?php UI::e_icon( 'pause', 14 ); ?><span><?php echo $yalla_pl ? esc_html( sprintf( /* translators: %s: time, like 12:30 */ __( 'Paused with %s left. The clock starts again when you continue.', 'yalla-exams' ), sprintf( '%d:%02d', intdiv( $yalla_pl, 60 ), $yalla_pl % 60 ) ) ) : esc_html__( 'Paused. Your answers so far are saved.', 'yalla-exams' ); ?></span></p>
		<?php elseif ( $open && null !== $yalla_left ) : ?>
		<p class="yx-fine yx-left"><?php UI::e_icon( 'clock', 14 ); ?><span>
			<?php
			echo wp_kses(
				sprintf(
					/* translators: %s: time left, like 12:30 */
					esc_html__( 'Time left: %s. The timer kept running while you were away.', 'yalla-exams' ),
					'<time dir="ltr" data-yx-left="' . (int) $yalla_left . '">' . esc_html( sprintf( '%d:%02d', intdiv( $yalla_left, 60 ), $yalla_left % 60 ) ) . '</time>'
				),
				array(
					'time' => array(
						'dir'          => true,
						'data-yx-left' => true,
					),
				)
			);
			?>
		</span></p>
		<?php elseif ( $open ) : ?>
		<p class="yx-fine"><?php UI::e_icon( 'shield-check', 14 ); ?><?php esc_html_e( 'Your answers so far are saved. Pick up where you left off.', 'yalla-exams' ); ?></p>
		<?php else : ?>
		<p class="yx-fine"><?php UI::e_icon( 'shield-check', 14 ); ?><?php echo $timed ? esc_html__( 'The timer starts as soon as you press Start.', 'yalla-exams' ) : esc_html__( 'Your answers are saved as you go.', 'yalla-exams' ); ?></p>
		<?php endif; ?>
	</form>
	<?php endif; ?>
	</aside>
	</div>
	<?php
	/**
	 * Below the start screen's main block: other packages add their own sections here
	 * (Results shows the exam's published reviews).
	 *
	 * @param int   $exam_id Exam.
	 * @param array $s       The exam's settings.
	 */
	do_action( 'yalla_exams_start_after', $exam_id, $s );
	?>
	<?php if ( ! empty( $s['allow_exporting_exams'] ) && YallaExams\Player\Printout::can_export( $exam_id ) ) : ?>
	<p class="yx-export"><a class="yl-lbtn ghost" href="<?php echo esc_url( add_query_arg( 'yx_export', '1', get_permalink( $exam_id ) ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'pdf', 17 ); ?><?php esc_html_e( 'Export the exam as PDF', 'yalla-exams' ); ?></a></p>
	<?php endif; ?>
	<?php if ( YallaExams\Core\Settings::enabled( 'powered_by_link' ) ) : ?>
	<p class="yx-powered"><?php esc_html_e( 'Exams by Yalla Exams', 'yalla-exams' ); ?></p>
	<?php endif; ?>
</main>
