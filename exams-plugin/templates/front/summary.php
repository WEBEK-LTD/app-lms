<?php
/**
 * How people answered each question of an exam, or one question
 * ([yalla_exam_summary], [yalla_question_summary], Statistics widget).
 *
 * @var array  $a       Attributes.
 * @var array  $rows    Data::question_summary() rows.
 * @var int    $exam    Exam (0 for one question).
 * @var bool   $correct Mark the correct answers.
 * @var string $title   Heading.
 * @var int    $total   Results counted.
 * @package YallaExams
 */

use YallaExams\Frontend\Charts;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

echo View::head( $title, sprintf( /* translators: %d: number of results */ _n( 'From %d result', 'From %d results', $total, 'yalla-exams' ), $total ), 'bar-chart' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
if ( ! $rows ) {
	echo View::blank( __( 'No questions to show', 'yalla-exams' ), '', 'bar-chart' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
	return;
}
?>
<ol class="yxf-qsum">
<?php
foreach ( $rows as $i => $r ) :
	$yx_rated = $r['right'] + $r['wrong'];
	?>
	<li class="yxf-qs">
		<div class="yxf-qs-hd">
			<span class="yxf-qs-n" aria-hidden="true"><?php echo esc_html( (string) ( $i + 1 ) ); ?></span>
			<div><h3 class="yxf-h3"><?php echo esc_html( '' !== $r['content'] ? wp_trim_words( $r['content'], 40, '…' ) : $r['title'] ); ?></h3>
			<p class="yxf-sub"><?php echo esc_html( $r['label'] ); ?> · <?php echo esc_html( sprintf( /* translators: %d: number of answers */ _n( '%d answer', '%d answers', $r['answered'], 'yalla-exams' ), $r['answered'] ) ); ?></p></div>
		</div>
		<div class="yxf-qs-b">
			<?php
			if ( $r['total'] ) {
				$yx_parts = array();
				if ( $correct ) {
					$yx_parts[] = array( __( 'Right', 'yalla-exams' ), $r['right'], 'ok' );
					$yx_parts[] = array( __( 'Wrong', 'yalla-exams' ), $r['wrong'], 'bad' );
					if ( $r['pending'] ) {
						$yx_parts[] = array( __( 'Waiting for grading', 'yalla-exams' ), $r['pending'], 'warn' );
					}
				} else {
					$yx_parts[] = array( __( 'Answered', 'yalla-exams' ), $r['answered'], 'b' );
				}
				$yx_parts[] = array( __( 'Skipped', 'yalla-exams' ), $r['skipped'], 'mut' );
				// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				echo Charts::donut(
					$yx_parts,
					array(
						'title'  => __( 'Answers', 'yalla-exams' ),
						'center' => $correct && $yx_rated ? Charts::num( $r['right'] / $r['total'] * 100, 0 ) . '%' : (string) $r['answered'],
						'sub'    => $correct && $yx_rated ? __( 'right', 'yalla-exams' ) : __( 'answers', 'yalla-exams' ),
					)
				);
				// phpcs:enable WordPress.Security.EscapeOutput.OutputNotEscaped
			}
			if ( $r['options'] ) {
				$yx_rows = array();
				foreach ( $r['options'] as $o ) {
					$yx_rows[] = array( $o['text'], $o['count'], $correct ? (bool) $o['correct'] : null );
				}
				echo Charts::answer_bars( $yx_rows, max( 1, $r['answered'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
			} elseif ( $r['texts'] ) {
				echo '<div class="yxf-texts"><p class="yxf-eyebrow">' . esc_html__( 'Common answers', 'yalla-exams' ) . '</p><ul>';
				foreach ( $r['texts'] as $t ) {
					echo '<li><span>' . esc_html( $t['text'] ) . '</span><b>' . esc_html( (string) $t['count'] ) . '</b></li>';
				}
				echo '</ul></div>';
			} elseif ( ! $r['total'] ) {
				echo '<p class="yxf-sub">' . esc_html__( 'No answers yet.', 'yalla-exams' ) . '</p>';
			}
			?>
		</div>
	</li>
<?php endforeach; ?>
</ol>
