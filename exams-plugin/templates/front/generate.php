<?php
/**
 * Build your exam: categories, number of questions, time.
 *
 * @var array  $a      Attributes (title, by, id).
 * @var array  $cats   id, name, count.
 * @var int[]  $times  Minutes (0 = no limit).
 * @var int    $max    Most questions.
 * @var int[]  $counts Number choices.
 * @var string $style  Colour variables (sanitised hex colours).
 * @var string $error  Message after a failed try.
 * @var string $action Form address.
 * @var int    $tpl    Exam whose settings are used (0 = site defaults).
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\Generate;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

$yx_id    = $a['_uid'];
$yx_title = isset( $a['title'] ) && '' !== (string) $a['title'] ? (string) $a['title'] : __( 'Build your own exam', 'yalla-exams' );
$yx_def   = in_array( 10, $counts, true ) ? 10 : (int) end( $counts );
?>
<form class="yxf-gen" method="post" action="<?php echo esc_url( $action ); ?>"<?php echo '' !== $style ? ' style="' . esc_attr( $style ) . '"' : ''; ?> data-yx-gen>
	<?php echo View::head( $yx_title, __( 'Pick the topics, how many questions and the time. Questions are drawn at random.', 'yalla-exams' ), 'sparkles' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
	<?php if ( '' !== $error ) : ?>
	<p class="yxf-note is-bad" role="alert"><?php UI::e_icon( 'triangle-alert', 17 ); ?><span><?php echo esc_html( $error ); ?></span></p>
	<?php endif; ?>
	<input type="hidden" name="action" value="<?php echo esc_attr( Generate::ACTION ); ?>">
	<input type="hidden" name="by" value="<?php echo esc_attr( isset( $a['by'] ) && 'exam' === $a['by'] ? 'exam' : 'category' ); ?>">
	<input type="hidden" name="ids" value="<?php echo esc_attr( implode( ',', View::ids( $a['id'] ?? '' ) ) ); ?>">
	<?php wp_nonce_field( Generate::ACTION, '_yxnonce', true ); ?>

	<fieldset class="yxf-gen-step">
		<legend><span class="yxf-step-n" aria-hidden="true">1</span><?php esc_html_e( 'Topics', 'yalla-exams' ); ?></legend>
		<div class="yxf-gen-tools">
			<button type="button" class="yxf-link" data-yx-check-all="<?php echo esc_attr( $yx_id . '-cats' ); ?>" hidden><?php esc_html_e( 'Select all', 'yalla-exams' ); ?></button>
		</div>
		<ul class="yxf-pickgrid" id="<?php echo esc_attr( $yx_id . '-cats' ); ?>">
			<?php foreach ( $cats as $c ) : ?>
			<li><label class="yxf-pick"><input type="checkbox" name="cats[]" value="<?php echo (int) $c['id']; ?>"><span class="yxf-pick-box" aria-hidden="true"><?php UI::e_icon( 'check', 15 ); ?></span><span class="yxf-pick-t"><b><?php echo esc_html( $c['name'] ); ?></b><small><?php echo esc_html( sprintf( /* translators: %d: number of questions */ _n( '%d question', '%d questions', $c['count'], 'yalla-exams' ), $c['count'] ) ); ?></small></span></label></li>
			<?php endforeach; ?>
		</ul>
	</fieldset>

	<div class="yxf-gen-row">
		<fieldset class="yxf-gen-step">
			<legend><span class="yxf-step-n" aria-hidden="true">2</span><?php esc_html_e( 'Questions', 'yalla-exams' ); ?></legend>
			<div class="yxf-seg" role="radiogroup" aria-label="<?php esc_attr_e( 'Number of questions', 'yalla-exams' ); ?>">
				<?php foreach ( $counts as $n ) : ?>
				<label><input type="radio" name="count" value="<?php echo (int) $n; ?>" <?php checked( $yx_def, $n ); ?>><span><?php echo esc_html( (string) $n ); ?></span></label>
				<?php endforeach; ?>
			</div>
		</fieldset>
		<fieldset class="yxf-gen-step">
			<legend><span class="yxf-step-n" aria-hidden="true">3</span><?php esc_html_e( 'Time', 'yalla-exams' ); ?></legend>
			<div class="yxf-seg" role="radiogroup" aria-label="<?php esc_attr_e( 'Time', 'yalla-exams' ); ?>">
				<?php foreach ( $times as $i => $m ) : ?>
				<label><input type="radio" name="time" value="<?php echo (int) $m; ?>" <?php checked( 0, $i ); ?>><span><?php echo $m ? esc_html( sprintf( /* translators: %d: minutes */ __( '%d min', 'yalla-exams' ), $m ) ) : esc_html__( 'No limit', 'yalla-exams' ); ?></span></label>
				<?php endforeach; ?>
			</div>
		</fieldset>
	</div>

	<div class="yxf-gen-go">
		<button type="submit" class="yxf-btn yxf-btn-pri yxf-btn-lg"<?php echo ! empty( $a['_edit'] ) ? ' disabled' : ''; ?>><?php UI::e_icon( 'play', 18 ); ?><span><?php esc_html_e( 'Start my exam', 'yalla-exams' ); ?></span></button>
		<p class="yxf-sub"><?php esc_html_e( 'Your exam opens right away.', 'yalla-exams' ); ?></p>
	</div>
</form>
