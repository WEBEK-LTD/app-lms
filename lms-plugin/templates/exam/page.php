<?php
/**
 * Exam page: start screen, the player (assets/js/exam.js) and the result.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Exams\Exam;
use YallaLMS\Exams\Exams;
use YallaLMS\Exams\Attempts;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Certificates;
use YallaLMS\Courses\Learning;
use YallaLMS\Courses\Builder_Rest;

defined( 'ABSPATH' ) || exit;

the_post();
$exam_id = get_the_ID();
$uid     = get_current_user_id();
$user    = wp_get_current_user();
$s       = Exam::settings( $exam_id );
$tot     = Exam::totals( $exam_id );
$course  = Curriculum::course_of( 'exam', $exam_id );
$set     = yalla_lms()->settings();
$brand   = sanitize_hex_color( (string) $set->get( 'design.brand_color', '#3DDC97' ) );
$theme   = (string) $set->get( 'design.default_theme', 'Dark' );
$site    = get_bloginfo( 'name' );
$fmt     = get_option( 'date_format' ) . ' · ' . get_option( 'time_format' );

// Exam › Styles: accent colour and theme of this exam.
$brand = ! empty( $s['accent'] ) && sanitize_hex_color( $s['accent'] ) ? sanitize_hex_color( $s['accent'] ) : $brand;
$theme = ! empty( $s['theme'] ) ? ucfirst( (string) $s['theme'] ) : $theme;

// Which screen?
$token  = isset( $_GET['result'] ) ? sanitize_text_field( wp_unslash( $_GET['result'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
$result = $token ? Attempts::by_token( $token ) : null;
if ( $result && ( (int) $result['exam_id'] !== $exam_id || ( $result['user_id'] && $result['user_id'] !== $uid && ! current_user_can( 'edit_post', $exam_id ) ) ) ) {
	$result = null;
}
$open = $uid ? Attempts::open_attempt( $uid, $exam_id ) : null;
if ( $open && 'in_progress' !== $open['status'] ) {
	$open = null;
}
$can     = Attempts::can_start( $uid, $exam_id, $course );
$history = $uid ? array_values(
	array_filter(
		Attempts::of( $uid, $exam_id ),
		function ( $a ) {
			return 'in_progress' !== $a['status'];
		}
	)
) : array();
$topic   = '';
if ( $course ) {
	foreach ( Curriculum::tree( $course ) as $i => $t ) {
		foreach ( $t['items'] as $it ) {
			if ( 'exam' === $it['type'] && (int) $it['id'] === $exam_id ) {
				/* translators: %d: topic number */
				$topic = sprintf( __( 'Topic %d', 'yalla-lms' ), $i + 1 );
			}
		}
	}
}
$crumb = $course ? get_the_title( $course ) . ( $topic ? ' · ' . $topic : '' ) : $site;
$back  = $course ? get_permalink( $course ) : home_url( '/' );
\YallaLMS\Core\Design::enqueue_fonts();
wp_enqueue_style( 'yalla-learn', UI::asset( 'css/learn.css' ), array(), YALLA_LMS_VERSION );
wp_enqueue_style( 'yalla-exam', UI::asset( 'css/exam.css' ), array( 'yalla-learn' ), YALLA_LMS_VERSION );
if ( ! $result ) {
	$yalla_exam_icons = array();
	foreach ( array( 'bookmark', 'bookmark-fill', 'star-fill', 'lightbulb', 'arrow-left', 'arrow-right', 'check', 'x', 'upload', 'grip-vertical', 'chevron-up', 'chevron-down', 'star', 'triangle-alert', 'file', 'trash-2', 'info', 'clock', 'circle-check', 'sentiment-1', 'sentiment-2', 'sentiment-3', 'sentiment-4', 'sentiment-5' ) as $yalla_icon ) {
		$yalla_exam_icons[ $yalla_icon ] = UI::icon( $yalla_icon, 18 );
	}
	wp_enqueue_script( 'yalla-exam', UI::asset( 'js/exam.js' ), array(), YALLA_LMS_VERSION, true );
	wp_localize_script(
		'yalla-exam',
		'yallaExam',
		array(
			'rest'     => esc_url_raw( rest_url( 'yalla-lms/v1/exam/' ) ),
			'nonce'    => wp_create_nonce( 'wp_rest' ),
			'exam'     => $exam_id,
			'resume'   => $open ? $open['token'] : '',
			'full'     => (bool) $s['full_screen'],
			'auto'     => ! $s['start_page'] && '' === (string) $s['password'] && $uid && ! is_wp_error( $can ) && ! $s['full_screen'] && ( $open || ! Exams::needs_identity( $exam_id ) ),
			'lazy'     => (bool) $set->enabled( 'exams.lazy_load_question_images' ),
			'noCopy'   => (bool) $set->enabled( 'exams.block_copy_paste_and_right_click' ),
			'remember' => ! $uid && (bool) $set->enabled( 'exams.show_information_form_once_per_email' ),
			'icons'    => $yalla_exam_icons,
			'i18n'     => array(
				'question'    => __( 'Question', 'yalla-lms' ),
				'of'          => __( 'of', 'yalla-lms' ),
				'points'      => __( 'points', 'yalla-lms' ),
				'point'       => __( 'point', 'yalla-lms' ),
				'next'        => __( 'Next question', 'yalla-lms' ),
				'prev'        => __( 'Previous', 'yalla-lms' ),
				'finish'      => __( 'Finish exam', 'yalla-lms' ),
				'clear'       => __( 'Clear', 'yalla-lms' ),
				'review'      => __( 'Mark for review', 'yalla-lms' ),
				'reviewed'    => __( 'Marked for review', 'yalla-lms' ),
				'hint'        => __( 'Show hint', 'yalla-lms' ),
				'saved'       => __( 'Saved', 'yalla-lms' ),
				'savedNow'    => __( 'Saved just now', 'yalla-lms' ),
				'multi'       => __( 'Select all that apply.', 'yalla-lms' ),
				/* translators: %d: maximum choices */
				'multiMax'    => __( 'Select up to %d.', 'yalla-lms' ),
				'saving'      => __( 'Saving…', 'yalla-lms' ),
				'offline'     => __( 'Not saved yet. We’ll keep trying.', 'yalla-lms' ),
				'questions'   => __( 'Questions', 'yalla-lms' ),
				/* translators: 1: answered 2: total */
				'answeredOf'  => __( '%1$d / %2$d answered', 'yalla-lms' ),
				'answeredL'   => __( 'Answered', 'yalla-lms' ),
				'current'     => __( 'Current', 'yalla-lms' ),
				'forReview'   => __( 'For review', 'yalla-lms' ),
				'notAnswered' => __( 'Not answered', 'yalla-lms' ),
				'total'       => __( 'Total marks', 'yalla-lms' ),
				'pass'        => __( 'Pass mark', 'yalla-lms' ),
				/* translators: 1: number 2: total */
				'attemptOf'   => __( '%1$d of %2$d', 'yalla-lms' ),
				'attempt'     => __( 'Attempt', 'yalla-lms' ),
				'negative'    => __( 'Negative marking', 'yalla-lms' ),
				'confirm'     => __( 'Finish the exam now? You can’t change your answers afterwards.', 'yalla-lms' ),
				/* translators: %d: number of questions */
				'unanswered'  => __( 'You have %d unanswered questions. Finish anyway?', 'yalla-lms' ),
				'yes'         => __( 'Finish exam', 'yalla-lms' ),
				'keep'        => __( 'Keep working', 'yalla-lms' ),
				'timeUp'      => __( 'Time is up. Submitting your answers…', 'yalla-lms' ),
				/* translators: %d: violations allowed */
				'left'        => __( 'You left the exam window. After %d violations the exam is submitted automatically.', 'yalla-lms' ),
				'type'        => __( 'Type your answer', 'yalla-lms' ),
				/* translators: 1: characters typed 2: limit */
				'chars'       => __( '%1$d / %2$d characters', 'yalla-lms' ),
				/* translators: 1: words typed 2: limit */
				'words'       => __( '%1$d / %2$d words', 'yalla-lms' ),
				/* translators: %d: words */
				'wordsMin'    => __( '%d words', 'yalla-lms' ),
				'pick'        => __( 'Choose…', 'yalla-lms' ),
				'dragHint'    => __( 'Drag to reorder, or use the arrows.', 'yalla-lms' ),
				'up'          => __( 'Move up', 'yalla-lms' ),
				'down'        => __( 'Move down', 'yalla-lms' ),
				'upload'      => __( 'Choose a file', 'yalla-lms' ),
				'uploading'   => __( 'Uploading…', 'yalla-lms' ),
				'note'        => __( 'Explain your answer (optional)', 'yalla-lms' ),
				'check'       => __( 'Check answer', 'yalla-lms' ),
				'correct'     => __( 'Correct', 'yalla-lms' ),
				'wrong'       => __( 'Not quite', 'yalla-lms' ),
				'correctIs'   => __( 'Correct answer:', 'yalla-lms' ),
				'network'     => __( 'We couldn’t reach the site. Check your connection and try again.', 'yalla-lms' ),
				'true'        => __( 'True', 'yalla-lms' ),
				'false'       => __( 'False', 'yalla-lms' ),
				'required'    => __( 'Required', 'yalla-lms' ),
				'info'        => __( 'Information', 'yalla-lms' ),
				'copyOff'     => __( 'Copying, pasting and right-click are turned off during this exam.', 'yalla-lms' ),
				'moved'       => __( 'This exam is open in another tab or on another device. Continue there, or take it over here.', 'yalla-lms' ),
				'takeOver'    => __( 'Continue here', 'yalla-lms' ),
				/* translators: %s: masked phone number */
				'codeSent'    => __( 'We sent a code to %s on WhatsApp.', 'yalla-lms' ),
				/* translators: %s: name or email */
				'asGuest'     => __( 'Taking the exam as %s.', 'yalla-lms' ),
				'notYou'      => __( 'Not you?', 'yalla-lms' ),
				/* translators: %d: fewest choices */
				'multiMin'    => __( 'Select at least %d.', 'yalla-lms' ),
				/* translators: 1: fewest choices 2: most choices */
				'multiRange'  => __( 'Select %1$d to %2$d.', 'yalla-lms' ),
			),
		)
	);
}
// Settings › Content Protection › Show On › Exams: the student's mark over the questions.
if ( is_user_logged_in() && yalla_lms()->protection() ) {
	yalla_lms()->protection()->activate( 'exam' );
}
?><!doctype html>
<html <?php language_attributes(); ?> data-yl-theme="<?php echo esc_attr( 'Light' === $theme ? 'light' : ( 'Auto' === $theme ? 'auto' : 'dark' ) ); ?>">
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<?php wp_head(); ?>
<?php \YallaLMS\Core\Design::head(); ?>
<style>:root{--yl-brand:<?php echo esc_html( $brand ? $brand : '#3DDC97' ); ?>}<?php echo 'narrow' === ( $s['width'] ?? '' ) ? '.yx-play,.yx-start{max-width:980px}' : ( 'wide' === ( $s['width'] ?? '' ) ? '.yx-play,.yx-start{max-width:none}' : '' ); ?><?php echo isset( $s['show_progress'] ) && ! $s['show_progress'] ? '.yx-progress{display:none!important}' : ''; ?></style>
</head>
<body <?php body_class( 'yl-learn-page yl-exam-page' ); ?>>
<?php wp_body_open(); ?>
<div class="yx" data-yx>
<header class="yx-top">
	<a class="yl-lbtn yl-sq" href="<?php echo esc_url( $back ); ?>" aria-label="<?php esc_attr_e( 'Back', 'yalla-lms' ); ?>" data-yx-back><?php UI::e_icon( 'arrow-left', 18 ); ?></a>
	<div class="yx-tt"><span><?php echo esc_html( $crumb ); ?></span><b><?php the_title(); ?></b></div>
	<span class="yx-grow"></span>
	<div class="yx-live" data-yx-live hidden>
	<?php
	if ( $s['max_violations'] ) :
		?>
		<span class="yx-proc"><?php UI::e_icon( 'shield-check', 16 ); ?><?php echo $s['full_screen'] ? esc_html__( 'Proctored · full screen', 'yalla-lms' ) : esc_html__( 'Proctored', 'yalla-lms' ); ?></span><?php endif; ?>
	<span class="yx-timer" data-yx-timer hidden><?php UI::e_icon( 'timer', 19 ); ?><b>--:--</b></span>
	<button class="yl-lbtn pri" type="button" data-yx-finish><?php esc_html_e( 'Finish exam', 'yalla-lms' ); ?></button>
	</div>
	<i class="yx-progress" data-yx-progress hidden><i></i></i>
</header>

<?php
if ( $result ) :
	$rv   = Exams::result_view( $result );
	$name = Exams::taker_name( $result );
	$cert = Exams::certificate_of( $result );
	$pct  = round( $rv['percent'] );
	$head = $rv['pending'] ? __( 'Submitted. Some answers are waiting for review.', 'yalla-lms' ) : ( $rv['passed'] ? ( $pct >= 90 ? sprintf( /* translators: %s: name */ __( 'Excellent work, %s.', 'yalla-lms' ), $name ) : sprintf( /* translators: %s: name */ __( 'Well done, %s.', 'yalla-lms' ), $name ) ) : sprintf( /* translators: %s: name */ __( 'Not this time, %s.', 'yalla-lms' ), $name ) );
	// Leaderboard: Settings › Exams › Leaderboards (how many, grouped by, which score).
	// A hidden score hides the leaderboard too.
	$lb_n  = 'hidden' === $rv['show_as'] ? 0 : max( 0, (int) $set->get( 'exams.users_shown', 10 ) );
	$board = array();
	$rank  = 0;
	if ( $lb_n ) {
		global $wpdb;
		$lb_rows = (array) $wpdb->get_results( $wpdb->prepare( 'SELECT id, user_id, guest, percent, time_spent FROM ' . \YallaLMS\Core\Installer::table( 'attempts' ) . " WHERE exam_id = %d AND status = 'graded' ORDER BY id DESC LIMIT 5000", $exam_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		foreach ( $lb_rows as &$lb_r ) {
			$lb_g             = json_decode( (string) $lb_r['guest'], true );
			$lb_u             = (int) $lb_r['user_id'] ? get_userdata( (int) $lb_r['user_id'] ) : null;
			$lb_r['email']    = $lb_u ? $lb_u->user_email : (string) ( $lb_g['email'] ?? '' );
			$lb_r['the_name'] = $lb_u ? Builder_Rest::user_name( $lb_u ) : (string) ( $lb_g['name'] ?? '' );
		}
		unset( $lb_r );
		$lb_names = array_column( $lb_rows, 'the_name', 'id' );
		$board    = \YallaLMS\Exams\Exam_Math::leaderboard(
			$lb_rows,
			array(
				'Email'       => 'email',
				'No grouping' => 'none',
			)[ (string) $set->get( 'exams.group_users_by', 'User' ) ] ?? 'user',
			array(
				'Average' => 'average',
				'First'   => 'first',
			)[ (string) $set->get( 'exams.score_used', 'Best' ) ] ?? 'best'
		);
		foreach ( $board as $i => $b ) {
			if ( in_array( (int) $result['id'], $b['ids'], true ) ) {
				$rank = $i + 1;
			}
		}
	}
	$top = $rank && count( $board ) > 3 ? (int) ceil( $rank * 100 / count( $board ) ) : 0;
	?>
<main class="yx-res">
	<section class="yx-res-hero<?php echo $rv['passed'] ? ' pass' : ( $rv['pending'] ? ' wait' : ' fail' ); ?>"
	<?php
	$hero = get_the_post_thumbnail_url( $exam_id, 'full' ) ? get_the_post_thumbnail_url( $exam_id, 'full' ) : ( $course ? get_the_post_thumbnail_url( $course, 'full' ) : '' );
	echo $hero ? ' style="--img:url(' . esc_url( $hero ) . ')"' : '';
	?>
	>
	<div class="yx-res-main">
	<span class="yx-tag <?php echo $rv['pending'] ? 'w' : ( $rv['passed'] ? 'ok' : 'b' ); ?>"><?php UI::e_icon( $rv['pending'] ? 'clock' : ( $rv['passed'] ? 'circle-check' : 'x' ), 15 ); ?><?php echo $rv['pending'] ? esc_html__( 'Awaiting review', 'yalla-lms' ) : ( $rv['passed'] ? esc_html__( 'Passed', 'yalla-lms' ) . ( $top && $top <= 30 ? ' · ' . sprintf( /* translators: %d: percent */ esc_html__( 'top %d%%', 'yalla-lms' ), (int) $top ) : '' ) : esc_html__( 'Not passed', 'yalla-lms' ) ); ?></span>
	<?php if ( 'hidden' !== $rv['show_as'] && ! $rv['pending'] ) : ?>
	<div class="yx-big">
		<?php
		if ( 'points' === $rv['show_as'] ) :
			?>
			<?php echo esc_html( ( $rv['score'] + 0 ) ); ?><small>/<?php echo esc_html( $rv['max'] + 0 ); ?></small>
			<?php
else :
	?>
		<?php echo esc_html( $pct ); ?><small>%</small>
		<?php
		if ( 'both' === $rv['show_as'] ) :
			?>
			<em class="yx-big-pts"><?php echo esc_html( sprintf( /* translators: 1: score 2: max */ __( '%1$s of %2$s points', 'yalla-lms' ), $rv['score'] + 0, $rv['max'] + 0 ) ); ?></em><?php endif; ?>
		<?php endif; ?></div>
	<?php endif; ?>
	<h1><?php echo esc_html( $head ); ?></h1>
	<?php
	if ( $rv['message'] ) :
		?>
		<div class="yx-res-msg"><?php echo wp_kses_post( wpautop( make_clickable( esc_html( $rv['message'] ) ) ) ); ?></div>
		<?php
	elseif ( $rv['pending'] ) :
		?>
		<p class="yx-res-msg"><?php esc_html_e( 'Your instructor will grade the written answers. You’ll get an email when your final result is ready.', 'yalla-lms' ); ?></p>
		<?php
	elseif ( ! $rv['passed'] && 'expired' !== $rv['status'] ) :
		?>
		<p class="yx-res-msg"><?php /* translators: %d: pass mark */ echo esc_html( sprintf( __( 'You need %d%% to pass. Review your answers and try again.', 'yalla-lms' ), $rv['pass'] ) ); ?></p><?php endif; ?>
	<?php
	if ( $rv['keywords'] ) :
		?>
		<div class="yx-kw"><span><?php esc_html_e( 'Your result', 'yalla-lms' ); ?></span><b><?php echo esc_html( $rv['keyword'] ); ?></b>
		<?php foreach ( $rv['keywords'] as $yalla_k => $yalla_n ) : ?>
			<i><?php echo esc_html( $yalla_k . ' ×' . $yalla_n ); ?></i>
		<?php endforeach; ?></div>
		<?php
	endif;
	if ( 'expired' === $rv['status'] ) :
		?>
		<p class="yx-res-note"><?php esc_html_e( 'Time ran out before you submitted, so this attempt has no score.', 'yalla-lms' ); ?></p>
		<?php
	elseif ( 'timeout' === $rv['reason'] ) :
		?>
		<p class="yx-res-note"><?php esc_html_e( 'Time ran out, so your answers were submitted automatically.', 'yalla-lms' ); ?></p>
		<?php
elseif ( 'violations' === $rv['reason'] ) :
	?>
		<p class="yx-res-note"><?php esc_html_e( 'The exam was submitted automatically after leaving the exam window too many times.', 'yalla-lms' ); ?></p><?php endif; ?>
	<div class="yx-res-act">
	<?php
	if ( $rv['review'] && $rv['rows'] ) :
		?>
			<a class="yl-lbtn pri lg" href="#review"><?php UI::e_icon( 'eye', 17 ); ?><?php esc_html_e( 'Review answers', 'yalla-lms' ); ?></a><?php endif; ?>
	<?php
	if ( $rv['retake'] && ! $rv['pending'] ) :
		?>
			<a class="yl-lbtn lg" href="<?php echo esc_url( get_permalink( $exam_id ) ); ?>"><?php UI::e_icon( 'rotate-ccw', 17 ); ?><?php echo null !== $rv['left'] ? esc_html( sprintf( /* translators: %d: attempts left */ __( 'Retake (%d left)', 'yalla-lms' ), $rv['left'] ) ) : esc_html__( 'Retake', 'yalla-lms' ); ?></a><?php endif; ?>
	<?php
	if ( $course ) :
		?>
			<a class="yl-lbtn lg" href="<?php echo esc_url( $uid ? Learning::resume_url( $uid, $course ) : get_permalink( $course ) ); ?>"><?php esc_html_e( 'Continue course', 'yalla-lms' ); ?> <?php UI::e_icon( 'arrow-right', 17, 'yl-dir' ); ?></a><?php endif; ?>
	</div>
	</div>
	<?php if ( $cert ) : ?>
	<aside class="yx-cert">
	<div class="yx-cert-hd"><b><?php esc_html_e( 'Certificate earned', 'yalla-lms' ); ?></b><?php UI::e_icon( 'award', 20 ); ?></div>
	<a class="yx-cert-card" href="<?php echo esc_url( Certificates::url( $cert['code'] ) ); ?>"><span><?php esc_html_e( 'Certificate of completion', 'yalla-lms' ); ?></span><b><?php echo esc_html( $cert['name'] ); ?></b><small><?php echo esc_html( get_the_title( (int) $cert['course_id'] ) ); ?></small><em><?php echo esc_html( 'ID ' . $cert['code'] . ' · ' . wp_date( 'M j, Y', strtotime( $cert['issued_at'] . ' UTC' ) ) ); ?></em></a>
	<a class="yl-lbtn pri" href="<?php echo esc_url( Certificates::url( $cert['code'] ) ); ?>"><?php UI::e_icon( 'download', 16 ); ?><?php esc_html_e( 'View and download', 'yalla-lms' ); ?></a>
	</aside>
	<?php endif; ?>
	</section>

	<section class="yx-stats">
	<?php if ( 'hidden' !== $rv['show_as'] ) : ?>
	<div><span><?php esc_html_e( 'Marks', 'yalla-lms' ); ?></span><b><?php echo $rv['pending'] ? '—' : esc_html( ( $rv['score'] + 0 ) . ' / ' . ( $rv['max'] + 0 ) ); ?></b></div>
	<?php endif; ?>
	<div><span><?php esc_html_e( 'Correct', 'yalla-lms' ); ?></span><b class="ok"><?php echo (int) $rv['stats']['correct']; ?></b></div>
	<?php if ( $rv['stats']['partial'] ) : ?>
	<div><span><?php esc_html_e( 'Partly correct', 'yalla-lms' ); ?></span><b><?php echo (int) $rv['stats']['partial']; ?></b></div>
	<?php endif; ?>
	<div><span><?php esc_html_e( 'Incorrect', 'yalla-lms' ); ?></span><b class="bad"><?php echo (int) $rv['stats']['wrong']; ?></b></div>
	<div><span><?php echo $rv['stats']['pending'] ? esc_html__( 'In review', 'yalla-lms' ) : esc_html__( 'Skipped', 'yalla-lms' ); ?></span><b><?php echo (int) ( $rv['stats']['pending'] ? $rv['stats']['pending'] : $rv['stats']['skipped'] ); ?></b></div>
	<div><span><?php esc_html_e( 'Time taken', 'yalla-lms' ); ?></span><b><?php echo esc_html( sprintf( '%d:%02d', intdiv( $rv['time'], 60 ), $rv['time'] % 60 ) ); ?></b></div>
	</section>

	<div class="yx-res-grid">
	<section class="yx-panel" id="review">
	<h2><?php esc_html_e( 'Answer review', 'yalla-lms' ); ?></h2>
	<?php if ( ! $rv['review'] ) : ?>
	<p class="yx-mut"><?php echo $rv['pending'] ? esc_html__( 'Your answers can be reviewed once grading is finished.', 'yalla-lms' ) : esc_html__( 'Answers for this exam aren’t shown.', 'yalla-lms' ); ?></p>
		<?php
	else :
		foreach ( $rv['rows'] as $row ) :
			$part = $row['scored'] && ! $row['pending'] && ! $row['correct'] && $row['score'] > 0;
			$st   = $row['pending'] || $part ? 'w' : ( ! $row['scored'] ? '' : ( $row['correct'] ? 'ok' : 'b' ) );
			?>
	<article class="yx-rev">
		<div class="yx-rev-hd"><span class="yx-tag <?php echo esc_attr( $st ); ?>"><?php echo $row['pending'] ? esc_html__( 'Awaiting review', 'yalla-lms' ) : ( ! $row['scored'] ? esc_html__( 'Survey', 'yalla-lms' ) : ( $row['correct'] ? esc_html__( 'Correct', 'yalla-lms' ) : ( $part ? esc_html__( 'Partly correct', 'yalla-lms' ) : '' ) . ( $part ? '' : ( '' === $row['answer'] ? esc_html__( 'Skipped', 'yalla-lms' ) : esc_html__( 'Incorrect', 'yalla-lms' ) ) ) ) ); ?></span>
		<span class="yx-mut"><?php echo esc_html( sprintf( /* translators: %d: number */ __( 'Question %d', 'yalla-lms' ), $row['num'] ) . ' · ' . $row['type'] . ( $row['scored'] && ! $row['pending'] ? ' · ' . sprintf( /* translators: 1: score 2: max */ __( '%1$s of %2$s', 'yalla-lms' ), $row['score'] + 0, $row['max'] + 0 ) : '' ) ); ?></span></div>
		<h3><?php echo esc_html( $row['title'] ); ?></h3>
					<?php
					if ( '' !== $row['answer'] ) :
						?>
						<div class="yx-ans <?php echo $row['pending'] || ! $row['scored'] ? '' : ( $row['correct'] ? 'ok' : 'b' ); ?>"><?php UI::e_icon( $row['correct'] || ! $row['scored'] ? 'check' : ( $row['pending'] ? 'clock' : 'x' ), 16 ); ?><span><?php echo esc_html( $row['answer'] ); ?></span><em><?php esc_html_e( 'Your answer', 'yalla-lms' ); ?></em></div><?php endif; ?>
			<?php
			if ( ! $row['correct'] && ! $row['pending'] && $row['scored'] && '' !== $row['correct_txt'] ) :
				?>
				<div class="yx-ans ok"><?php UI::e_icon( 'check', 16 ); ?><span><?php echo esc_html( $row['correct_txt'] ); ?></span><em><?php esc_html_e( 'Correct answer', 'yalla-lms' ); ?></em></div><?php endif; ?>
			<?php
			if ( $row['feedback'] ) :
				?>
				<div class="yx-expl"><?php UI::e_icon( 'messages-square', 16 ); ?><span><?php echo esc_html( $row['feedback'] ); ?></span></div><?php endif; ?>
			<?php
			if ( $row['explanation'] ) :
				?>
				<div class="yx-expl"><?php UI::e_icon( 'info', 16 ); ?><span><?php echo wp_kses_post( $row['explanation'] ); ?></span></div><?php endif; ?>
			<?php
			if ( $row['pending'] ) :
				?>
				<p class="yx-mut"><?php esc_html_e( 'Your instructor will grade this answer. You’ll get an email when it’s done.', 'yalla-lms' ); ?></p><?php endif; ?>
	</article>
			<?php
	endforeach;
endif;
	?>
	</section>
	<?php
	$yalla_cats = ! $rv['pending'] && count( $rv['categories'] ) > 1 ? $rv['categories'] : array();
	if ( $board || $yalla_cats ) :
		?>
	<div class="yx-res-side">
		<?php if ( $yalla_cats ) : ?>
	<section class="yx-panel yx-cats">
	<h2><?php esc_html_e( 'Results by category', 'yalla-lms' ); ?></h2>
			<?php foreach ( $yalla_cats as $yalla_c ) : ?>
		<div class="yx-cat"><span><?php echo esc_html( $yalla_c['name'] ); ?></span><b><?php echo esc_html( $yalla_c['percent'] . '%' ); ?></b><i style="--w:<?php echo (int) $yalla_c['percent']; ?>%"></i></div>
			<?php endforeach; ?>
	</section>
		<?php endif; ?>
		<?php if ( $board ) : ?>
	<aside class="yx-panel yx-board">
	<h2><?php esc_html_e( 'Leaderboard', 'yalla-lms' ); ?></h2>
			<?php
			$shown = array_slice( $board, 0, $lb_n, true );
			if ( $rank > $lb_n ) {
				$shown[ $rank - 1 ] = $board[ $rank - 1 ];
			}
			foreach ( $shown as $i => $b ) :
				$me   = in_array( (int) $result['id'], $b['ids'], true );
				$nm   = (string) ( $lb_names[ $b['ids'][0] ] ?? '' );
				$nm   = '' !== trim( $nm ) ? $nm : __( 'Guest', 'yalla-lms' );
				$w    = preg_split( '/\s+/u', trim( $nm ) );
				$disp = $me ? __( 'You', 'yalla-lms' ) : $w[0] . ( isset( $w[1] ) ? ' ' . mb_substr( $w[1], 0, 1 ) . '.' : '' );
				?>
	<div class="yx-lb<?php echo $me ? ' me' : ''; ?>"><span class="n"><?php echo (int) $i + 1; ?></span><span class="av"><?php echo esc_html( mb_strtoupper( mb_substr( $w[0], 0, 1 ) . ( isset( $w[1] ) ? mb_substr( $w[1], 0, 1 ) : '' ) ) ); ?></span><b><?php echo esc_html( $disp ); ?></b><em><?php echo esc_html( round( $b['percent'] ) . '%' ); ?></em></div>
			<?php endforeach; ?>
	</aside>
		<?php endif; ?>
	</div>
	<?php endif; ?>
	</div>
</main>

<?php else : ?>
	<?php $yalla_timed = 'question' === $s['time_mode'] ? (bool) $s['question_time'] : (bool) $s['time_limit']; ?>
<main class="yx-start" data-yx-start>
	<span class="yx-eyebrow"><?php echo esc_html( ( $course ? __( 'Course exam', 'yalla-lms' ) : __( 'Exam', 'yalla-lms' ) ) . ( $s['max_attempts'] && $uid ? ' · ' . sprintf( /* translators: 1: attempt 2: max */ __( 'Attempt %1$d of %2$d', 'yalla-lms' ), min( $s['max_attempts'], count( $history ) + 1 ), $s['max_attempts'] ) : '' ) ); ?></span>
	<div class="yx-start-hd">
	<h1><?php the_title(); ?> <span><?php esc_html_e( '— are you ready?', 'yalla-lms' ); ?></span></h1>
	<?php
	if ( $s['ends_at'] ) :
		?>
		<div class="yx-until"><span><?php esc_html_e( 'Available until', 'yalla-lms' ); ?></span><b><?php echo esc_html( wp_date( 'D j M, H:i', strtotime( $s['ends_at'] ) - (int) ( get_option( 'gmt_offset' ) * HOUR_IN_SECONDS ) ) ); ?></b></div><?php endif; ?>
	</div>
	<?php
	if ( get_the_content() ) :
		?>
		<div class="yx-lead"><?php the_content(); ?></div><?php endif; ?>

	<div class="yx-start-grid">
	<section class="yx-panel">
	<h2><?php esc_html_e( 'Exam rules', 'yalla-lms' ); ?></h2>
	<div class="yx-facts">
	<div><?php UI::e_icon( 'list-checks', 18 ); ?><b><?php echo (int) $tot['questions']; ?></b><span><?php esc_html_e( 'Questions', 'yalla-lms' ); ?></span></div>
	<div><?php UI::e_icon( 'clock', 18 ); ?><b><?php echo 'question' === $s['time_mode'] ? ( $s['question_time'] ? esc_html( sprintf( /* translators: %d: seconds */ __( '%d s', 'yalla-lms' ), $s['question_time'] ) ) : '—' ) : ( $s['time_limit'] ? esc_html( sprintf( /* translators: %d: minutes */ __( '%d min', 'yalla-lms' ), $s['time_limit'] ) ) : '—' ); ?></b><span><?php echo 'question' === $s['time_mode'] ? esc_html__( 'Per question', 'yalla-lms' ) : esc_html__( 'Time limit', 'yalla-lms' ); ?></span></div>
	<div><?php UI::e_icon( 'award', 18 ); ?><b><?php echo (int) $s['pass_mark']; ?>%</b><span><?php esc_html_e( 'Pass mark', 'yalla-lms' ); ?></span></div>
	<div><?php UI::e_icon( 'rotate-ccw', 18 ); ?><b><?php echo $s['max_attempts'] ? (int) $s['max_attempts'] : '∞'; ?></b><span><?php esc_html_e( 'Attempts allowed', 'yalla-lms' ); ?></span></div>
	<?php
	if ( $s['negative'] ) :
		?>
			<div class="warn"><?php UI::e_icon( 'triangle-alert', 18 ); ?><b>−<?php echo (int) $s['negative']; ?>%</b><span><?php esc_html_e( 'Per wrong answer', 'yalla-lms' ); ?></span></div><?php endif; ?>
	</div>
	<div class="yx-rules">
	<?php
	if ( $s['full_screen'] ) :
		?>
			<div><?php UI::e_icon( 'maximize', 18 ); ?><p><b><?php esc_html_e( 'Full screen', 'yalla-lms' ); ?></b><?php esc_html_e( 'The exam opens in full screen.', 'yalla-lms' ); ?></p></div><?php endif; ?>
	<?php
	if ( $s['max_violations'] ) :
		?>
			<div><?php UI::e_icon( 'monitor-smartphone', 18 ); ?><p><b><?php esc_html_e( 'Don’t switch tabs or apps', 'yalla-lms' ); ?></b><?php /* translators: %d: violations */ echo esc_html( sprintf( __( 'Each switch is recorded. After %d the exam is submitted automatically.', 'yalla-lms' ), $s['max_violations'] ) ); ?></p></div><?php endif; ?>
	<?php
	if ( $s['negative'] ) :
		?>
			<div><?php UI::e_icon( 'triangle-alert', 18 ); ?><p><b><?php esc_html_e( 'Negative marking', 'yalla-lms' ); ?></b><?php /* translators: %d: percent */ echo esc_html( sprintf( __( 'A wrong answer removes %d%% of its points. Skipping costs nothing.', 'yalla-lms' ), $s['negative'] ) ); ?></p></div><?php endif; ?>
	<?php
	if ( $yalla_timed ) :
		?>
			<div><?php UI::e_icon( 'clock', 18 ); ?><p><b><?php esc_html_e( 'The timer keeps running', 'yalla-lms' ); ?></b><?php esc_html_e( 'Closing the browser doesn’t stop the clock. Answers are saved as you go.', 'yalla-lms' ); ?></p></div><?php endif; ?>
	<?php
	if ( $s['mark_review'] && $s['allow_back'] ) :
		?>
			<div><?php UI::e_icon( 'bookmark', 18 ); ?><p><b><?php esc_html_e( 'Review before you submit', 'yalla-lms' ); ?></b><?php esc_html_e( 'Mark questions for review and jump back from the question map.', 'yalla-lms' ); ?></p></div><?php endif; ?>
	<?php
	if ( $s['shuffle_questions'] || $s['shuffle_answers'] ) :
		?>
			<div><?php UI::e_icon( 'shuffle', 18 ); ?><p><b><?php esc_html_e( 'Shuffled for every student', 'yalla-lms' ); ?></b><?php esc_html_e( 'Questions and options appear in a different order on each attempt.', 'yalla-lms' ); ?></p></div><?php endif; ?>
	<?php
	if ( ! $s['allow_back'] ) :
		?>
			<div><?php UI::e_icon( 'arrow-right', 18 ); ?><p><b><?php esc_html_e( 'One way', 'yalla-lms' ); ?></b><?php esc_html_e( 'You can’t go back to a question once you move on.', 'yalla-lms' ); ?></p></div><?php endif; ?>
	</div>
	</section>

	<aside class="yx-panel yx-go">
	<?php if ( $history ) : ?>
	<h2><?php esc_html_e( 'Previous attempts', 'yalla-lms' ); ?></h2>
		<?php foreach ( array_slice( $history, 0, 4 ) as $h ) : ?>
		<div class="yx-prev"><span class="yx-ring <?php echo 'pending' === $h['status'] ? '' : ( (int) $h['passed'] ? 'ok' : 'b' ); ?>"><?php echo 'pending' === $h['status'] ? '…' : esc_html( round( (float) $h['percent'] ) . '%' ); ?></span>
		<div><b><?php echo esc_html( sprintf( /* translators: %d: attempt */ __( 'Attempt %d', 'yalla-lms' ), $h['attempt'] ) . ' · ' . ( 'pending' === $h['status'] ? __( 'In review', 'yalla-lms' ) : ( (int) $h['passed'] ? __( 'Passed', 'yalla-lms' ) : __( 'Not passed', 'yalla-lms' ) ) ) ); ?></b><small><?php echo esc_html( wp_date( 'D j M', strtotime( $h['started_at'] . ' UTC' ) ) . ' · ' . sprintf( /* translators: 1: minutes 2: seconds */ __( '%1$d min %2$d s', 'yalla-lms' ), intdiv( $h['time_spent'], 60 ), $h['time_spent'] % 60 ) ); ?></small></div>
		<a class="yx-chip" href="<?php echo esc_url( Exams::result_url( $h ) ); ?>"><?php esc_html_e( 'Review', 'yalla-lms' ); ?></a></div>
	<?php endforeach; ?>
	<?php else : ?>
	<h2><?php esc_html_e( 'Ready when you are', 'yalla-lms' ); ?></h2>
	<?php endif; ?>

	<?php if ( is_wp_error( $can ) && ! $open ) : ?>
	<div class="yx-block"><?php UI::e_icon( 'lock', 20 ); ?><p><?php echo esc_html( $can->get_error_message() ); ?></p>
		<?php
		if ( 'sign_in' === $can->get_error_code() ) :
			?>
			<a class="yl-lbtn pri" href="<?php echo esc_url( wp_login_url( get_permalink() ) ); ?>"><?php esc_html_e( 'Sign in', 'yalla-lms' ); ?></a>
			<?php
		elseif ( 'not_enrolled' === $can->get_error_code() && $course ) :
			?>
			<a class="yl-lbtn pri" href="<?php echo esc_url( get_permalink( $course ) ); ?>"><?php esc_html_e( 'Go to the course', 'yalla-lms' ); ?></a><?php endif; ?></div>
	<?php else : ?>
		<?php $yalla_verify = ! $open && Exams::needs_identity( $exam_id ); ?>
	<form class="yx-form" data-yx-start-form>
		<?php if ( ! $uid ) : ?>
			<?php
			if ( $s['ask_name'] ) :
				?>
				<label><span><?php esc_html_e( 'Your name', 'yalla-lms' ); ?></span><input name="name" required autocomplete="name"></label><?php endif; ?>
			<?php
			if ( $s['ask_email'] ) :
				?>
				<label><span><?php esc_html_e( 'Email', 'yalla-lms' ); ?></span><input type="email" name="email" required autocomplete="email"></label><?php endif; ?>
			<?php
			if ( $s['ask_phone'] || $yalla_verify ) :
				?>
				<label><span><?php echo $yalla_verify ? esc_html__( 'WhatsApp number', 'yalla-lms' ) : esc_html__( 'Phone', 'yalla-lms' ); ?></span><input type="tel" name="phone" autocomplete="tel" dir="ltr"<?php echo $yalla_verify ? ' required' : ''; ?>></label><?php endif; ?>
		<?php endif; ?>
		<?php
		if ( '' !== (string) $s['password'] && ! $open ) :
			?>
			<label><span><?php esc_html_e( 'Exam password', 'yalla-lms' ); ?></span><input type="password" name="password" required autocomplete="off"></label><?php endif; ?>
		<?php if ( $yalla_verify ) : ?>
		<div class="yx-verify" data-yx-verify hidden><label><span><?php esc_html_e( 'Code from WhatsApp', 'yalla-lms' ); ?></span><input name="code" inputmode="numeric" autocomplete="one-time-code" dir="ltr" maxlength="8"></label><p class="yx-mut" data-yx-sent></p></div>
		<p class="yx-fine"><?php UI::e_icon( 'shield-check', 14 ); ?><?php echo $uid ? esc_html__( 'We’ll send a code to your WhatsApp number to confirm it’s you.', 'yalla-lms' ) : esc_html__( 'We’ll send a code to this WhatsApp number to confirm it’s you.', 'yalla-lms' ); ?></p>
		<?php endif; ?>
		<label class="yx-agree"><input type="checkbox" name="agree" required> <span><?php esc_html_e( 'I have read the rules and I’ll take this exam on my own, without notes or help.', 'yalla-lms' ); ?></span></label>
		<p class="yx-err" role="alert" hidden></p>
		<button class="yl-lbtn pri lg yx-startbtn" type="submit"><?php echo $open ? esc_html__( 'Resume exam', 'yalla-lms' ) : esc_html__( 'Start exam', 'yalla-lms' ); ?> <?php UI::e_icon( 'arrow-right', 17, 'yl-dir' ); ?></button>
		<p class="yx-fine"><?php UI::e_icon( 'shield-check', 14 ); ?><?php echo $yalla_timed ? esc_html__( 'The timer starts as soon as you press Start.', 'yalla-lms' ) : esc_html__( 'Your answers are saved as you go.', 'yalla-lms' ); ?></p>
	</form>
	<?php endif; ?>
	</aside>
	</div>
</main>
<div class="yl-protect yx-protect" data-yl-protect="exam" style="--yl-brand:<?php echo esc_attr( $brand ? $brand : '#3DDC97' ); ?>"><main class="yx-play" data-yx-play hidden></main></div>
<?php endif; ?>
</div>
<?php wp_footer(); ?>
</body>
</html>
