<?php
/**
 * Exam page: the frame around the start screen (exam/start.php), the player
 * (assets/js/player/player.js) and the result (exam/result.php).
 *
 * A theme overrides any of these with yalla-theme/yalla-exams/exam/{name}.php.
 *
 * @package YallaExams
 */

use YallaExams\Grading\Attempts;
use YallaExams\Core\Design;
use YallaExams\Models\Exam;
use YallaExams\Player\Config;
use YallaExams\Player\Extras;
use YallaExams\Player\Style;
use YallaExams\Core\Lms;
use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;

the_post();
$exam_id = get_the_ID();
$uid     = get_current_user_id();
$s       = Exam::settings( $exam_id );
$course  = Lms::course_of( $exam_id );
$brand   = Design::brand();
$mode    = Style::mode( $exam_id );
$mode    = '' !== $mode ? $mode : Design::mode();
// Inside a lesson or page through [yalla_exam]: no back link; the frame follows the exam's height.
$embed = ! empty( $_GET['yl_embed'] ); // phpcs:ignore WordPress.Security.NonceVerification
// Exam › Styles: the accent colour of this exam.
$brand = ! empty( $s['accent'] ) && sanitize_hex_color( $s['accent'] ) ? sanitize_hex_color( $s['accent'] ) : $brand;

// Which screen?
$token  = isset( $_GET['result'] ) ? sanitize_text_field( wp_unslash( $_GET['result'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
$result = $token ? Attempts::by_token( $token ) : null;
if ( $result && ( (int) $result['exam_id'] !== $exam_id || 'in_progress' === $result['status'] || ( $result['user_id'] && $result['user_id'] !== $uid && ! current_user_can( 'edit_post', $exam_id ) ) ) ) {
	$result = null;
}
$open = $uid ? Attempts::open_attempt( $uid, $exam_id ) : null;
if ( $open && 'in_progress' !== $open['status'] ) {
	$open = null;
}
$can = Attempts::can_start( $uid, $exam_id, $course );

$crumb = $course ? get_the_title( $course ) : get_bloginfo( 'name' );
$back  = $course ? get_permalink( $course ) : home_url( '/' );
$cfg   = Config::player( $exam_id );
Design::enqueue_fonts();
wp_enqueue_style( 'yalla-exams-learn', UI::asset( 'css/player/learn.css' ), array(), YALLA_EXAMS_VERSION );
wp_enqueue_style( 'yalla-exams-player', UI::asset( 'css/player/player.css' ), array( 'yalla-exams-learn' ), YALLA_EXAMS_VERSION );
if ( $result ) {
	wp_enqueue_script( 'yalla-exams-result', UI::asset( 'js/player/result.js' ), array(), YALLA_EXAMS_VERSION, true );
} else {
	wp_enqueue_script( 'yalla-exams-player', UI::asset( 'js/player/player.js' ), array(), YALLA_EXAMS_VERSION, true );
	wp_localize_script( 'yalla-exams-player', 'yallaExam', Config::script( $exam_id, $open, $can, $embed ) );
}
// Settings › Content Protection › Show On › Exams: the student's mark over the questions.
if ( is_user_logged_in() && Lms::protection() ) {
	Lms::protection()->activate( 'exam' );
}
$yalla_classes = array_merge( array( 'yl-learn-page', 'yl-exam-page' ), Style::classes( $exam_id ), $embed ? array( 'yx-embedded' ) : array(), $result ? array( 'yx-on-result' ) : array() );
?><!doctype html>
<html <?php language_attributes(); ?> data-yl-theme="<?php echo esc_attr( in_array( $mode, array( 'light', 'dark' ), true ) ? $mode : 'auto' ); ?>">
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<?php wp_head(); ?>
<?php Design::head(); ?>
<?php if ( $s['theme'] || '' !== Style::mode( $exam_id ) ) : ?>
<script>document.documentElement.setAttribute('data-yl-theme',<?php echo wp_json_encode( Style::mode( $exam_id ) ); ?>);</script>
<?php endif; ?>
<style id="yalla-exam-style">:root{--yl-brand:<?php echo esc_html( $brand ? $brand : '#3DDC97' ); ?>;--yl-brand-ink:<?php echo esc_html( Design::ink( $brand ? $brand : '#3DDC97' ) ); ?>}<?php echo 'narrow' === ( $s['width'] ?? '' ) ? '.yx-play,.yx-start,.yx-res{max-width:980px}' : ( 'wide' === ( $s['width'] ?? '' ) ? '.yx-play,.yx-start,.yx-res{max-width:none}' : '' ); ?><?php echo isset( $s['show_progress'] ) && ! $s['show_progress'] ? '.yx-progress{display:none!important}' : ''; ?><?php echo $cfg['timer_color'] && $cfg['timer_red'] ? '.yx-timer.low{color:' . esc_html( $cfg['timer_color'] ) . '}' : ''; ?><?php echo Style::css( $exam_id ); // phpcs:ignore WordPress.Security.EscapeOutput -- built from sanitised values; tags stripped. ?></style>
</head>
<body <?php body_class( implode( ' ', $yalla_classes ) ); ?><?php echo $cfg['rtl'] ? ' dir="rtl"' : ''; ?>>
<?php wp_body_open(); ?>
<a class="yx-skip" href="#yx-main"><?php esc_html_e( 'Skip to the exam', 'yalla-exams' ); ?></a>
<div class="yx" data-yx>
<header class="yx-top">
	<?php if ( ! $embed ) : ?>
	<a class="yl-lbtn yl-sq" href="<?php echo esc_url( $back ); ?>" aria-label="<?php esc_attr_e( 'Back', 'yalla-exams' ); ?>" data-yx-back><?php UI::e_icon( 'arrow-left', 18, 'yl-dir' ); ?></a>
	<?php endif; ?>
	<div class="yx-tt"><span><?php echo esc_html( $crumb ); ?></span><b><?php echo esc_html( isset( $_GET['yx_title'] ) && '' !== $_GET['yx_title'] ? sanitize_text_field( wp_unslash( $_GET['yx_title'] ) ) : get_the_title() ); // phpcs:ignore WordPress.Security.NonceVerification ?></b></div>
	<span class="yx-grow"></span>
	<div class="yx-live" data-yx-live hidden>
	<?php if ( $s['max_violations'] ) : ?>
		<span class="yx-proc"><?php UI::e_icon( 'shield-check', 16 ); ?><span><?php echo $s['full_screen'] ? esc_html__( 'Proctored · full screen', 'yalla-exams' ) : esc_html__( 'Proctored', 'yalla-exams' ); ?></span></span>
	<?php endif; ?>
	<span class="yx-counter" data-yx-counter hidden></span>
	<span class="yx-timer" data-yx-timer role="timer" hidden><?php UI::e_icon( 'timer', 19 ); ?><span class="yx-timer-msg" data-yx-timer-msg hidden></span><b>--:--</b></span>
	<span class="yx-sr" aria-live="polite" data-yx-timer-say></span>
	<?php if ( ! $result && $cfg['music'] ) : ?>
	<button class="yl-lbtn yl-sq" type="button" data-yx-music aria-pressed="false" aria-label="<?php esc_attr_e( 'Play background music', 'yalla-exams' ); ?>" title="<?php esc_attr_e( 'Play background music', 'yalla-exams' ); ?>"><?php UI::e_icon( 'music-off', 18 ); ?></button>
	<?php endif; ?>
	<?php if ( ! $result && $cfg['sounds'] && array_filter( Extras::sounds() ) ) : ?>
	<button class="yl-lbtn yl-sq" type="button" data-yx-mute aria-pressed="false" aria-label="<?php esc_attr_e( 'Mute answer sounds', 'yalla-exams' ); ?>" title="<?php esc_attr_e( 'Mute answer sounds', 'yalla-exams' ); ?>"><?php UI::e_icon( 'volume-2', 18 ); ?></button>
	<?php endif; ?>
	<?php if ( ! $result && $cfg['pause'] ) : ?>
	<button class="yl-lbtn" type="button" data-yx-pause><?php UI::e_icon( 'save', 17 ); ?><span><?php echo esc_html( $cfg['texts']['save'] ); ?></span></button>
	<?php endif; ?>
	<button class="yl-lbtn pri" type="button" data-yx-finish><?php echo esc_html( Extras::button_for( $exam_id, 'Finish' ) ); ?></button>
	</div>
	<i class="yx-progress" data-yx-progress hidden><i></i></i>
</header>
<?php
$yalla_vars = compact( 'exam_id', 'uid', 's', 'course', 'brand', 'result', 'open', 'can', 'embed', 'cfg' );
if ( $result ) {
	UI::template( 'exam/result', $yalla_vars );
} else {
	UI::template( 'exam/start', $yalla_vars );
	?>
<div class="yl-protect yx-protect" data-yl-protect="exam" style="--yl-brand:<?php echo esc_attr( $brand ? $brand : '#3DDC97' ); ?>"><main class="yx-play<?php echo $cfg['chat'] ? ' yx-chat' : ''; ?>" id="yx-main-play" data-yx-play hidden></main></div>
	<?php
}
?>
</div>
<?php wp_footer(); ?>
</body>
</html>
