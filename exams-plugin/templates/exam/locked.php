<?php
/**
 * Result page while the result is locked (Payments › pay after the exam):
 * the attempt is saved, and paying shows the result.
 *
 * Variables: $exam_id, $s (settings), $result (attempt).
 *
 * @package YallaExams
 */

use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;

$yalla_pay  = '';
$yalla_line = __( 'Your answers are saved. Pay for this exam to see your result.', 'yalla-exams' );
if ( class_exists( '\YallaExams\Payments\Paywall' ) ) {
	$yalla_pay  = \YallaExams\Payments\Paywall::checkout_url( $exam_id, (int) $result['id'] );
	$yalla_line = \YallaExams\Payments\Paywall::price_line( $exam_id, true );
}
/**
 * Where the "pay to see your result" button goes.
 *
 * @param string $url    Checkout address ('' = none).
 * @param array  $result The attempt.
 */
$yalla_pay = (string) apply_filters( 'yalla_exams_result_pay_url', $yalla_pay, $result );
?>
<main class="yx-res yx-locked" id="yx-main">
	<section class="yx-res-hero solo">
		<div class="yx-res-main">
			<span class="yx-tag w"><?php UI::e_icon( 'lock', 15 ); ?><?php esc_html_e( 'Result locked', 'yalla-exams' ); ?></span>
			<h1><?php esc_html_e( 'Your result is ready', 'yalla-exams' ); ?></h1>
			<p class="yx-res-msg"><?php echo esc_html( $yalla_line ); ?></p>
			<div class="yx-res-act">
				<?php if ( '' !== $yalla_pay ) : ?>
				<a class="yl-lbtn pri lg" href="<?php echo esc_url( $yalla_pay ); ?>" data-yx-pay><?php UI::e_icon( 'credit-card', 18 ); ?><?php esc_html_e( 'Pay to see your result', 'yalla-exams' ); ?></a>
				<?php endif; ?>
				<a class="yl-lbtn lg" href="<?php echo esc_url( get_permalink( $exam_id ) ); ?>"><?php UI::e_icon( 'arrow-left', 18, 'yl-dir' ); ?><?php esc_html_e( 'Back to the exam', 'yalla-exams' ); ?></a>
			</div>
		</div>
	</section>
</main>
