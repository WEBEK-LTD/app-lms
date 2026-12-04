<?php
/**
 * Questions of an exam or a question category ([yalla_exams_questions]).
 *
 * @var array  $a       Attributes.
 * @var array  $qs      Questions.
 * @var bool   $answers Show the answers.
 * @var bool   $correct Mark the correct ones.
 * @var string $title   Heading.
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\View;
use YallaExams\Grading\Question_Types;

defined( 'ABSPATH' ) || exit;

echo View::head( $title, sprintf( /* translators: %d: number of questions */ _n( '%d question', '%d questions', count( $qs ), 'yalla-exams' ), count( $qs ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
if ( ! $qs ) {
	echo View::blank( __( 'No questions to show', 'yalla-exams' ), '', 'list-checks' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
	return;
}
?>
<ol class="yxf-qlist">
<?php foreach ( $qs as $q ) : ?>
	<li>
		<div class="yxf-q-text"><?php echo wp_kses_post( '' !== trim( wp_strip_all_tags( $q['content'] ) ) ? $q['content'] : esc_html( $q['title'] ) ); ?></div>
		<?php
		if ( $answers ) :
			if ( in_array( $q['type'], array( 'single', 'multiple', 'dropdown' ), true ) && $q['answers'] ) :
				?>
		<ul class="yxf-q-ans">
				<?php foreach ( $q['answers'] as $ans ) : ?>
			<li class="<?php echo $correct && ! empty( $ans['correct'] ) ? 'is-right' : ''; ?>"><?php echo $correct && ! empty( $ans['correct'] ) ? UI::icon( 'circle-check', 16 ) . '<span class="yxf-sr">' . esc_html__( 'Correct answer:', 'yalla-exams' ) . ' </span>' : '<i aria-hidden="true"></i>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG. ?><span><?php echo esc_html( wp_strip_all_tags( (string) $ans['text'] ) ); ?></span></li>
				<?php endforeach; ?>
		</ul>
				<?php
			elseif ( $correct && '' !== Question_Types::correct_text( $q ) ) :
				?>
		<p class="yxf-q-key"><?php UI::e_icon( 'circle-check', 16 ); ?><span><?php esc_html_e( 'Answer:', 'yalla-exams' ); ?> <?php echo esc_html( Question_Types::correct_text( $q ) ); ?></span></p>
				<?php
			endif;
		endif;
		?>
	</li>
<?php endforeach; ?>
</ol>
