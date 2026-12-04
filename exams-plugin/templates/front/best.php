<?php
/**
 * Best score on an exam ([yalla_exam_best_score]).
 *
 * @var array      $a     Attributes.
 * @var int        $exam  Exam.
 * @var array|null $best  Best attempt.
 * @var string     $mode  percent | points.
 * @var int        $pass  Pass mark.
 * @var string     $msg   Message (passed / not passed yet).
 * @var string     $title Heading.
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\Charts;

defined( 'ABSPATH' ) || exit;

$yx_pct = $best ? (float) $best['percent'] : 0;
?>
<div class="yxf-best<?php echo $best && (int) $best['passed'] ? ' is-ok' : ''; ?>">
	<div class="yxf-best-top">
		<div>
			<p class="yxf-eyebrow"><?php echo esc_html( $title ); ?></p>
			<h2 class="yxf-h"><a href="<?php echo esc_url( get_permalink( $exam ) ); ?>"><?php echo esc_html( get_the_title( $exam ) ); ?></a></h2>
		</div>
		<b class="yxf-best-v">
		<?php
		if ( ! $best ) {
			echo '—';
		} else {
			echo esc_html( 'points' === $mode ? Charts::num( $best['score'], 2 ) . ' / ' . Charts::num( $best['max_score'], 2 ) : Charts::num( $yx_pct ) . '%' );
		}
		?>
		</b>
	</div>
	<?php echo Charts::meter( $yx_pct, $best && (int) $best['passed'] ? 'ok' : 'b', __( 'Best score', 'yalla-exams' ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
	<p class="yxf-sub"><?php UI::e_icon( $best && (int) $best['passed'] ? 'circle-check' : 'flag', 16 ); ?>
	<?php
	if ( ! $best ) {
		esc_html_e( 'You haven’t taken this exam yet.', 'yalla-exams' );
	} elseif ( (int) $best['passed'] ) {
		esc_html_e( 'You passed this exam.', 'yalla-exams' );
	} else {
		/* translators: %d: pass mark */
		echo esc_html( sprintf( __( 'Not passed yet. The pass mark is %d%%.', 'yalla-exams' ), $pass ) );
	}
	?>
	</p>
	<?php if ( '' !== trim( wp_strip_all_tags( $msg ) ) ) : ?>
	<div class="yxf-msg"><?php echo wp_kses_post( wpautop( $msg ) ); ?></div>
	<?php endif; ?>
</div>
