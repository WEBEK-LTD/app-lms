<?php
/**
 * The exam request form. The question blocks are repeated by the script
 * (a <template> clone); without it one question is sent.
 *
 * @var array  $a       Attributes (title).
 * @var int    $exam    Exam the questions are for (0 = a new exam).
 * @var array  $cats    Exam categories: id => name.
 * @var array  $types   Question types: type => label.
 * @var string $sent    Message code after sending.
 * @var bool   $preview Editor preview for a guest.
 * @var string $action  Form address.
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\Requests;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

$yx_id    = $a['_uid'];
$yx_title = isset( $a['title'] ) && '' !== (string) $a['title'] ? (string) $a['title'] : ( $exam ? sprintf( /* translators: %s: exam */ __( 'Suggest questions for %s', 'yalla-exams' ), get_the_title( $exam ) ) : __( 'Request an exam', 'yalla-exams' ) );
$yx_msgs  = array(
	'sent'     => array( 'ok', __( 'Thanks! Your request was sent. The team will look at it soon.', 'yalla-exams' ) ),
	'approved' => array( 'ok', __( 'Thanks! Your request was approved.', 'yalla-exams' ) ),
	'empty'    => array( 'bad', __( 'Give the exam a title and write at least one question.', 'yalla-exams' ) ),
	'many'     => array( 'bad', __( 'You sent several requests in a short time. Try again in a while.', 'yalla-exams' ) ),
	'nonce'    => array( 'bad', __( 'The page was open too long. Try again.', 'yalla-exams' ) ),
	'off'      => array( 'bad', __( 'Requests are paused on this site right now.', 'yalla-exams' ) ),
	'error'    => array( 'bad', __( 'That didn’t work. Try again.', 'yalla-exams' ) ),
);

/**
 * One question block.
 *
 * @param string $n Index ('__i__' in the template).
 */
$yx_block = function ( $n ) use ( $types, $yx_id ) {
	$base = 'q[' . $n . ']';
	$fid  = $yx_id . '-q' . $n;
	?>
	<li class="yxf-rq" data-yx-rq>
		<div class="yxf-rq-hd">
			<b class="yxf-rq-n"><?php esc_html_e( 'Question', 'yalla-exams' ); ?> <span data-yx-rq-num><?php echo esc_html( is_numeric( $n ) ? (string) ( (int) $n + 1 ) : '' ); ?></span></b>
			<select class="yxf-input yxf-input-sm" name="<?php echo esc_attr( $base . '[type]' ); ?>" aria-label="<?php esc_attr_e( 'Question type', 'yalla-exams' ); ?>" data-yx-rq-type>
				<?php foreach ( $types as $k => $l ) : ?>
				<option value="<?php echo esc_attr( $k ); ?>"><?php echo esc_html( $l ); ?></option>
				<?php endforeach; ?>
			</select>
			<button type="button" class="yxf-ibtn" data-yx-rq-del aria-label="<?php esc_attr_e( 'Remove this question', 'yalla-exams' ); ?>" hidden><?php UI::e_icon( 'trash-2', 17 ); ?></button>
		</div>
		<label class="yxf-lbl" for="<?php echo esc_attr( $fid . '-t' ); ?>"><?php esc_html_e( 'Question', 'yalla-exams' ); ?></label>
		<textarea class="yxf-input" id="<?php echo esc_attr( $fid . '-t' ); ?>" name="<?php echo esc_attr( $base . '[text]' ); ?>" rows="2" maxlength="2000"></textarea>

		<fieldset class="yxf-rq-part" data-for="single multiple">
			<legend class="yxf-lbl"><?php esc_html_e( 'Answers (tick the correct ones)', 'yalla-exams' ); ?></legend>
			<?php for ( $i = 0; $i < 4; $i++ ) : ?>
			<div class="yxf-rq-ans">
				<label class="yxf-check"><input type="checkbox" name="<?php echo esc_attr( $base . '[right][]' ); ?>" value="<?php echo (int) $i; ?>"><span class="screen-reader-text"><?php echo esc_html( sprintf( /* translators: %d: answer number */ __( 'Answer %d is correct', 'yalla-exams' ), $i + 1 ) ); ?></span></label>
				<input class="yxf-input" type="text" name="<?php echo esc_attr( $base . '[answers][]' ); ?>" maxlength="500" placeholder="<?php echo esc_attr( sprintf( /* translators: %d: answer number */ __( 'Answer %d', 'yalla-exams' ), $i + 1 ) ); ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %d: answer number */ __( 'Answer %d', 'yalla-exams' ), $i + 1 ) ); ?>">
			</div>
			<?php endfor; ?>
		</fieldset>
		<fieldset class="yxf-rq-part" data-for="true_false">
			<legend class="yxf-lbl"><?php esc_html_e( 'Correct answer', 'yalla-exams' ); ?></legend>
			<div class="yxf-seg">
				<label><input type="radio" name="<?php echo esc_attr( $base . '[tf]' ); ?>" value="true" checked><span><?php esc_html_e( 'True', 'yalla-exams' ); ?></span></label>
				<label><input type="radio" name="<?php echo esc_attr( $base . '[tf]' ); ?>" value="false"><span><?php esc_html_e( 'False', 'yalla-exams' ); ?></span></label>
			</div>
		</fieldset>
		<div class="yxf-rq-part" data-for="short_text">
			<label class="yxf-lbl" for="<?php echo esc_attr( $fid . '-acc' ); ?>"><?php esc_html_e( 'Accepted answers, one per line', 'yalla-exams' ); ?></label>
			<textarea class="yxf-input" id="<?php echo esc_attr( $fid . '-acc' ); ?>" name="<?php echo esc_attr( $base . '[accepted]' ); ?>" rows="2"></textarea>
		</div>
	</li>
	<?php
};
?>
<form class="yxf-req" method="post" action="<?php echo esc_url( $action ); ?>" data-yx-req data-max="<?php echo (int) Requests::MAX_Q; ?>">
	<?php echo View::head( $yx_title, $exam ? __( 'Write your questions with their correct answers. The team checks them before they’re added.', 'yalla-exams' ) : __( 'Describe the exam and write its questions. The team checks it before it’s published.', 'yalla-exams' ), 'clipboard-list' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
	<?php if ( isset( $yx_msgs[ $sent ] ) ) : ?>
	<p class="yxf-note is-<?php echo esc_attr( $yx_msgs[ $sent ][0] ); ?>" role="<?php echo 'ok' === $yx_msgs[ $sent ][0] ? 'status' : 'alert'; ?>"><?php UI::e_icon( 'ok' === $yx_msgs[ $sent ][0] ? 'circle-check' : 'triangle-alert', 17 ); ?><span><?php echo esc_html( $yx_msgs[ $sent ][1] ); ?></span></p>
	<?php endif; ?>
	<input type="hidden" name="action" value="<?php echo esc_attr( Requests::ACTION ); ?>">
	<input type="hidden" name="exam" value="<?php echo (int) $exam; ?>">
	<?php wp_nonce_field( Requests::ACTION, '_yxnonce', true ); ?>

	<?php if ( ! $exam ) : ?>
	<div class="yxf-grid2">
		<div>
			<label class="yxf-lbl" for="<?php echo esc_attr( $yx_id . '-title' ); ?>"><?php esc_html_e( 'Exam title', 'yalla-exams' ); ?> <span class="yxf-req-star" aria-hidden="true">*</span></label>
			<input class="yxf-input" id="<?php echo esc_attr( $yx_id . '-title' ); ?>" type="text" name="title" maxlength="200" required>
		</div>
		<?php if ( $cats ) : ?>
		<div>
			<label class="yxf-lbl" for="<?php echo esc_attr( $yx_id . '-cat' ); ?>"><?php esc_html_e( 'Category', 'yalla-exams' ); ?></label>
			<select class="yxf-input" id="<?php echo esc_attr( $yx_id . '-cat' ); ?>" name="category">
				<option value="0"><?php esc_html_e( 'None', 'yalla-exams' ); ?></option>
				<?php foreach ( $cats as $cid => $cn ) : ?>
				<option value="<?php echo (int) $cid; ?>"><?php echo esc_html( $cn ); ?></option>
				<?php endforeach; ?>
			</select>
		</div>
		<?php endif; ?>
	</div>
	<label class="yxf-lbl" for="<?php echo esc_attr( $yx_id . '-desc' ); ?>"><?php esc_html_e( 'Description', 'yalla-exams' ); ?></label>
	<textarea class="yxf-input" id="<?php echo esc_attr( $yx_id . '-desc' ); ?>" name="description" rows="3" maxlength="5000"></textarea>
	<?php endif; ?>

	<h3 class="yxf-h3"><?php esc_html_e( 'Questions', 'yalla-exams' ); ?></h3>
	<ol class="yxf-rqs" data-yx-rqs><?php $yx_block( '0' ); ?></ol>
	<template data-yx-rq-tpl><?php $yx_block( '__i__' ); ?></template>
	<button type="button" class="yxf-btn yxf-btn-ghost" data-yx-rq-add hidden><?php UI::e_icon( 'plus', 17 ); ?><span><?php esc_html_e( 'Add a question', 'yalla-exams' ); ?></span></button>

	<div class="yxf-actions">
		<button type="submit" class="yxf-btn yxf-btn-pri"<?php echo $preview || ! empty( $a['_edit'] ) ? ' disabled' : ''; ?>><?php UI::e_icon( 'arrow-right', 17, 'yxf-flip' ); ?><span><?php esc_html_e( 'Send request', 'yalla-exams' ); ?></span></button>
	</div>
</form>
