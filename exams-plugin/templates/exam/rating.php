<?php
/**
 * Result page: rate the exam (1–5 stars, a comment, anonymously if allowed),
 * then the thank-you text, the average and the latest reviews.
 *
 * Variables: $exam_id, $s (settings), $result (attempt), $rated (stars or null).
 *
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Player\Extras;

defined( 'ABSPATH' ) || exit;

$yalla_title   = trim( (string) $s['exam_rate_form_title'] );
$yalla_comment = ! empty( $s['review_comment_field'] ) || ! empty( $s['rate_comments_on'] );
$yalla_ph      = trim( (string) $s['review_placeholder_text'] );
$yalla_reviews = ! empty( $s['rate_comments_on'] ) ? Extras::reviews( $exam_id, 5, 0 ) : array();
$yalla_sum     = Extras::rating_summary( $exam_id );
?>
<section class="yx-blk yx-panel yx-rate" data-yx-block="rating" data-yx-rate="<?php echo esc_attr( $result['token'] ); ?>" data-exam="<?php echo (int) $exam_id; ?>" data-rest="<?php echo esc_attr( esc_url_raw( rest_url( 'yalla-exams/v1/player/' ) ) ); ?>" data-nonce="<?php echo esc_attr( wp_create_nonce( 'wp_rest' ) ); ?>"
	data-t="
	<?php
	echo esc_attr(
		wp_json_encode(
			array(
				'failed' => __( 'We couldn’t reach the site. Check your connection and try again.', 'yalla-exams' ),
				'more'   => Extras::button_for( $exam_id, 'Load more' ),
				'none'   => YallaExams\Player\Config::text( 'text_no_more_reviews', __( 'No more reviews.', 'yalla-exams' ) ),
				'avg'    => __( 'Average rating', 'yalla-exams' ),
				'anon'   => __( 'Anonymous', 'yalla-exams' ),
				'copied' => __( 'Copied', 'yalla-exams' ),
			)
		)
	);
	?>
	">
	<?php echo '' !== wp_strip_all_tags( $yalla_title ) ? '<div class="yx-rate-h">' . wp_kses_post( $yalla_title ) . '</div>' : '<h2>' . esc_html__( 'How was this exam?', 'yalla-exams' ) . '</h2>'; ?>
	<?php if ( null !== $rated && '' !== (string) $rated ) : ?>
	<p class="yx-mut" data-yx-rated><?php echo esc_html( sprintf( /* translators: %d: stars */ __( 'Thanks. You rated it %d out of 5.', 'yalla-exams' ), $rated ) ); ?></p>
		<?php if ( ! empty( $s['exam_show_rate_after_rate'] ) && null !== $yalla_sum['average'] ) : ?>
	<p class="yx-avg-rate"><?php UI::e_icon( 'star-fill', 16 ); ?><b><?php echo esc_html( number_format_i18n( $yalla_sum['average'], 1 ) ); ?></b><span><?php echo esc_html( sprintf( /* translators: %d: ratings */ _n( '%d rating', '%d ratings', $yalla_sum['count'], 'yalla-exams' ), $yalla_sum['count'] ) ); ?></span></p>
		<?php endif; ?>
	<?php else : ?>
	<form class="yx-rate-form">
	<fieldset class="yx-stars" aria-label="<?php esc_attr_e( 'Your rating', 'yalla-exams' ); ?>">
		<legend class="yx-sr"><?php esc_html_e( 'Your rating', 'yalla-exams' ); ?></legend>
		<?php for ( $yalla_s = 1; $yalla_s <= 5; $yalla_s++ ) : ?>
		<label><input type="radio" name="stars" value="<?php echo (int) $yalla_s; ?>" required><span aria-hidden="true"><?php UI::e_icon( 'star', 26, 'off' ); ?><?php UI::e_icon( 'star-fill', 26, 'on' ); ?></span><i class="yx-sr"><?php echo esc_html( sprintf( /* translators: %d: stars */ _n( '%d star', '%d stars', $yalla_s, 'yalla-exams' ), $yalla_s ) ); ?></i></label>
		<?php endfor; ?>
	</fieldset>
		<?php if ( $yalla_comment ) : ?>
	<textarea name="comment" rows="3" maxlength="2000" dir="auto"<?php echo ! empty( $s['make_review_required'] ) ? ' required' : ''; ?> placeholder="<?php echo esc_attr( '' !== $yalla_ph ? $yalla_ph : __( 'Anything you’d like to tell the instructor?', 'yalla-exams' ) . ( empty( $s['make_review_required'] ) ? ' ' . __( '(optional)', 'yalla-exams' ) : '' ) ); ?>" aria-label="<?php esc_attr_e( 'Comment', 'yalla-exams' ); ?>"></textarea>
	<?php endif; ?>
		<?php if ( ! empty( $s['user_choosing_anonymous_assessment_on'] ) && empty( $s['make_responses_anonymous'] ) ) : ?>
	<label class="yx-agree"><input type="checkbox" name="anonymous" value="1"> <span><?php esc_html_e( 'Post my review without my name', 'yalla-exams' ); ?></span></label>
	<?php endif; ?>
	<p class="yx-err" role="alert" hidden></p>
	<button class="yl-lbtn pri" type="submit"><?php echo esc_html( Extras::button_for( $exam_id, 'Send feedback' ) ); ?></button>
	</form>
	<div class="yx-rate-done" data-yx-rate-done role="status" aria-live="polite" hidden></div>
	<?php endif; ?>
	<?php if ( ! empty( $s['rate_comments_on'] ) ) : ?>
	<div class="yx-reviews" data-yx-reviews<?php echo null === $rated || '' === (string) $rated ? ' hidden' : ''; ?>>
		<?php foreach ( $yalla_reviews as $yalla_rv ) : ?>
		<article class="yx-review"><div><b><?php echo esc_html( $yalla_rv['name'] ); ?></b><span class="yx-stars-s" role="img" aria-label="<?php echo esc_attr( sprintf( /* translators: %d: stars */ __( '%d of 5', 'yalla-exams' ), $yalla_rv['stars'] ) ); ?>"><?php echo str_repeat( UI::icon( 'star-fill', 14 ), $yalla_rv['stars'] ) . str_repeat( UI::icon( 'star', 14 ), 5 - $yalla_rv['stars'] ); // phpcs:ignore WordPress.Security.EscapeOutput -- static icons. ?></span><time><?php echo esc_html( $yalla_rv['date'] ); ?></time></div><?php echo '' !== $yalla_rv['text'] ? '<p>' . esc_html( $yalla_rv['text'] ) . '</p>' : ''; ?></article>
		<?php endforeach; ?>
		<?php if ( ! empty( $s['make_all_review_link'] ) && 5 === count( $yalla_reviews ) ) : ?>
		<button type="button" class="yl-lbtn ghost" data-yx-more-reviews data-offset="5"><?php echo esc_html( Extras::button_for( $exam_id, 'Load more' ) ); ?></button>
		<?php endif; ?>
	</div>
	<?php endif; ?>
</section>
