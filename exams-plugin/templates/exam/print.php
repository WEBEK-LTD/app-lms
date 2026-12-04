<?php
/**
 * Printable page, saved as PDF with the browser's print dialog: a result
 * (Results › Download the result as PDF) or the exam's questions (Settings ›
 * Export the exam as PDF). No PDF service is used; every script and Arabic
 * print as on screen.
 *
 * @package YallaExams
 */

use YallaExams\Core\Design;
use YallaExams\Core\UI;
use YallaExams\Models\Exam;
use YallaExams\Models\Question;
use YallaExams\Player\Player;

defined( 'ABSPATH' ) || exit;

$yalla_p    = (array) get_query_var( 'yx_print' );
$yalla_mode = (string) ( $yalla_p['mode'] ?? 'result' );
$exam_id    = (int) get_queried_object_id();
$yalla_a    = $yalla_p['attempt'] ?? null;
$yalla_rv   = $yalla_a ? Player::result_view( $yalla_a ) : null;
$yalla_bf   = Design::brand();
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title><?php echo esc_html( get_the_title( $exam_id ) . ( $yalla_a ? ' · ' . Player::taker_name( $yalla_a ) : '' ) ); ?></title>
<?php Design::enqueue_fonts(); ?>
<?php wp_print_styles(); ?>
<style>
@page{size:A4;margin:16mm 14mm}
:root{--ink:#121417;--mut:#5b6470;--line:#e3e6ea;--ok:#15803d;--bad:#b91c1c;--w:#a16207;--brand:<?php echo esc_html( $yalla_bf ); ?>}
*{box-sizing:border-box}
body{margin:0;background:#fff;color:var(--ink);font:14px/1.55 var(--yl-font,system-ui,-apple-system,"Segoe UI",sans-serif)}
html[lang^=ar] body{font-family:var(--yl-font-ar,Tahoma,sans-serif)}
.pg{max-width:780px;margin:0 auto;padding:28px 20px}
.bar{display:flex;gap:10px;justify-content:flex-end;margin-bottom:18px}
.bar button{font:inherit;border:1px solid var(--line);background:#fff;border-radius:10px;padding:9px 16px;cursor:pointer;display:inline-flex;gap:8px;align-items:center}
.bar button.pri{background:var(--ink);color:#fff;border-color:var(--ink)}
header{border-bottom:2px solid var(--ink);padding-bottom:14px;margin-bottom:18px}
header small{color:var(--mut);display:block}
h1{font-size:24px;margin:4px 0 0;letter-spacing:-.01em}
.score{display:flex;gap:18px;align-items:flex-end;margin:16px 0;flex-wrap:wrap}
.score>b{font-size:44px;line-height:1;font-variant-numeric:tabular-nums}
.meta b{color:var(--ink,#111);font-family:ui-monospace,Menlo,monospace;letter-spacing:.04em}
.tag{display:inline-block;border:1px solid currentColor;border-radius:999px;padding:3px 10px;font-weight:600;font-size:12px}
.tag.ok{color:var(--ok)}.tag.b{color:var(--bad)}.tag.w{color:var(--w)}
dl{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 18px}
dl div{border:1px solid var(--line);border-radius:10px;padding:8px 10px}
dt{color:var(--mut);font-size:11px}dd{margin:0;font-weight:700;font-variant-numeric:tabular-nums}
.msg{border-inline-start:3px solid var(--brand);padding:6px 12px;margin:0 0 16px}
article{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 10px;break-inside:avoid}
article h3{font-size:14px;margin:4px 0 8px}
.meta{color:var(--mut);font-size:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ans{display:flex;gap:8px;margin-top:4px}.ans em{color:var(--mut);font-style:normal;font-size:12px;margin-inline-start:auto}
.ans.ok{color:var(--ok)}.ans.b{color:var(--bad)}
.ex{color:var(--mut);font-size:13px;margin-top:6px}
ol.opts{margin:6px 0 0;padding-inline-start:22px}ol.opts li{margin:2px 0}
.blank{display:inline-block;min-width:90px;border-bottom:1px solid var(--ink)}
.lines{border-bottom:1px solid var(--line);height:26px}
footer{margin-top:22px;color:var(--mut);font-size:11px;display:flex;justify-content:space-between;gap:12px}
svg{width:16px;height:16px;vertical-align:-3px}
@media print{.bar{display:none}.pg{padding:0;max-width:none}}
</style>
</head>
<body>
<div class="pg">
	<div class="bar"><button type="button" onclick="history.length>1?history.back():window.close()"><?php esc_html_e( 'Back', 'yalla-exams' ); ?></button><button type="button" class="pri" onclick="window.print()"><?php UI::e_icon( 'print', 16 ); ?><?php esc_html_e( 'Print or save as PDF', 'yalla-exams' ); ?></button></div>
	<header>
		<small><?php echo esc_html( get_bloginfo( 'name' ) ); ?></small>
		<h1><?php echo esc_html( get_the_title( $exam_id ) ); ?></h1>
		<?php if ( $yalla_a ) : ?>
		<small><?php echo esc_html( Player::taker_name( $yalla_a ) . ' · ' . wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), strtotime( (string) $yalla_a['finished_at'] . ' UTC' ) ) ); ?></small>
		<?php endif; ?>
	</header>
<?php if ( 'result' === $yalla_mode && $yalla_rv ) : ?>
	<div class="score">
		<?php if ( 'hidden' !== $yalla_rv['show_as'] ) : ?>
		<b dir="ltr"><?php echo 'points' === $yalla_rv['show_as'] ? esc_html( ( $yalla_rv['score'] + 0 ) . ' / ' . ( $yalla_rv['max'] + 0 ) ) : esc_html( round( $yalla_rv['percent'] ) . '%' ); ?></b>
		<?php endif; ?>
		<span class="tag <?php echo $yalla_rv['pending'] ? 'w' : ( $yalla_rv['passed'] ? 'ok' : 'b' ); ?>"><?php echo $yalla_rv['pending'] ? esc_html__( 'Awaiting review', 'yalla-exams' ) : ( $yalla_rv['passed'] ? esc_html__( 'Passed', 'yalla-exams' ) : esc_html__( 'Not passed', 'yalla-exams' ) ); ?></span>
		<?php if ( '' !== $yalla_rv['code'] ) : ?>
		<span class="meta"><?php esc_html_e( 'Result code', 'yalla-exams' ); ?> <b dir="ltr"><?php echo esc_html( $yalla_rv['code'] ); ?></b></span>
		<?php endif; ?>
	</div>
	<dl>
		<div><dt><?php esc_html_e( 'Marks', 'yalla-exams' ); ?></dt><dd dir="ltr"><?php echo esc_html( ( $yalla_rv['score'] + 0 ) . ' / ' . ( $yalla_rv['max'] + 0 ) ); ?></dd></div>
		<div><dt><?php esc_html_e( 'Correct', 'yalla-exams' ); ?></dt><dd><?php echo (int) $yalla_rv['stats']['correct']; ?></dd></div>
		<div><dt><?php esc_html_e( 'Incorrect', 'yalla-exams' ); ?></dt><dd><?php echo (int) $yalla_rv['stats']['wrong']; ?></dd></div>
		<div><dt><?php esc_html_e( 'Time taken', 'yalla-exams' ); ?></dt><dd dir="ltr"><?php echo esc_html( sprintf( '%d:%02d', intdiv( $yalla_rv['time'], 60 ), $yalla_rv['time'] % 60 ) ); ?></dd></div>
	</dl>
	<?php if ( $yalla_rv['message'] ) : ?>
	<div class="msg"><?php echo wp_kses_post( wpautop( $yalla_rv['message'] ) ); ?></div>
	<?php endif; ?>
	<?php if ( $yalla_rv['review'] ) : ?>
		<?php
		foreach ( $yalla_rv['rows'] as $yalla_row ) :
			if ( ! empty( $yalla_row['info'] ) ) {
				continue;
			}
			?>
	<article>
		<div class="meta"><b><?php echo esc_html( sprintf( /* translators: %d: number */ __( 'Question %d', 'yalla-exams' ), $yalla_row['num'] ) ); ?></b><span><?php echo esc_html( $yalla_row['type'] ); ?></span>
			<?php
			if ( $yalla_row['scored'] && ! $yalla_row['pending'] ) :
				?>
			<span dir="ltr"><?php echo esc_html( ( $yalla_row['score'] + 0 ) . ' / ' . ( $yalla_row['max'] + 0 ) ); ?></span><?php endif; ?></div>
		<h3><?php echo esc_html( $yalla_row['title'] ); ?></h3>
		<div class="ans <?php echo $yalla_row['pending'] || ! $yalla_row['scored'] ? '' : ( $yalla_row['correct'] ? 'ok' : 'b' ); ?>"><?php UI::e_icon( $yalla_row['pending'] || ! $yalla_row['scored'] ? 'info' : ( $yalla_row['correct'] ? 'check' : 'x' ), 16 ); ?><span><?php echo '' !== $yalla_row['answer'] ? esc_html( $yalla_row['answer'] ) : esc_html__( 'Not answered', 'yalla-exams' ); ?></span><em><?php esc_html_e( 'Your answer', 'yalla-exams' ); ?></em></div>
			<?php if ( ! $yalla_row['correct'] && $yalla_row['scored'] && '' !== $yalla_row['correct_txt'] ) : ?>
		<div class="ans ok"><?php UI::e_icon( 'check', 16 ); ?><span><?php echo esc_html( $yalla_row['correct_txt'] ); ?></span><em><?php esc_html_e( 'Correct answer', 'yalla-exams' ); ?></em></div>
			<?php endif; ?>
			<?php if ( $yalla_row['explanation'] ) : ?>
		<div class="ex"><?php echo wp_kses_post( $yalla_row['explanation'] ); ?></div>
			<?php endif; ?>
	</article>
		<?php endforeach; ?>
	<?php endif; ?>
<?php else : ?>
	<?php
	$yalla_items = Exam::items( $exam_id );
	$yalla_ids   = array();
	foreach ( $yalla_items as $yalla_it ) {
		if ( ! empty( $yalla_it['q'] ) ) {
			$yalla_ids[] = (int) $yalla_it['q'];
		}
	}
	$yalla_qs = Question::many( $yalla_ids );
	$yalla_n  = 0;
	foreach ( $yalla_ids as $yalla_id ) :
		$yalla_q = $yalla_qs[ $yalla_id ] ?? null;
		if ( ! $yalla_q || 'publish' !== $yalla_q['status'] ) {
			continue;
		}
		?>
	<article>
		<div class="meta"><b><?php echo 'info' === $yalla_q['type'] ? esc_html__( 'Information', 'yalla-exams' ) : esc_html( sprintf( /* translators: %d: number */ __( 'Question %d', 'yalla-exams' ), ++$yalla_n ) ); ?></b><span><?php echo esc_html( YallaExams\Grading\Question_Types::label( $yalla_q ) ); ?></span></div>
		<h3><?php echo wp_kses_post( preg_replace( '/\{blank_\d+\}/', '<span class="blank"></span>', (string) $yalla_q['content'] ) ); ?></h3>
		<?php if ( in_array( $yalla_q['type'], array( 'single', 'multiple', 'dropdown' ), true ) ) : ?>
		<ol class="opts" type="A">
			<?php foreach ( $yalla_q['answers'] as $yalla_ans ) : ?>
			<li><?php echo wp_kses_post( $yalla_ans['text'] ); ?></li>
			<?php endforeach; ?>
		</ol>
		<?php elseif ( 'true_false' === $yalla_q['type'] ) : ?>
		<ol class="opts" type="A"><li><?php esc_html_e( 'True', 'yalla-exams' ); ?></li><li><?php esc_html_e( 'False', 'yalla-exams' ); ?></li></ol>
		<?php elseif ( in_array( $yalla_q['type'], array( 'short_text', 'long_text', 'essay', 'number', 'date' ), true ) ) : ?>
		<div class="lines"></div><?php echo in_array( $yalla_q['type'], array( 'long_text', 'essay' ), true ) ? '<div class="lines"></div><div class="lines"></div>' : ''; ?>
		<?php endif; ?>
	</article>
	<?php endforeach; ?>
<?php endif; ?>
	<footer><span><?php echo esc_html( home_url( '/' ) ); ?></span><span dir="ltr"><?php echo esc_html( wp_date( get_option( 'date_format' ) ) ); ?></span></footer>
</div>
<script>window.addEventListener('load',function(){setTimeout(function(){window.print();},350);});</script>
</body>
</html>
