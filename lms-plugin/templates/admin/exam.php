<?php
/**
 * Exam builder host. assets/js/exam-builder.js draws the builder from the
 * exam payload printed here.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Exams\Exam_Admin;
use YallaLMS\Exams\Exam_Builder_Rest;
use YallaLMS\Courses\Course;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only.
$exam_id  = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0;
$from     = isset( $_GET['from'] ) ? absint( $_GET['from'] ) : 0;
$open_tab = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : '';
// phpcs:enable

if ( ! Exam_Admin::can_manage( $exam_id ) ) :
	?>
<div class="yl-main-pad ye-missing">
	<div class="yl-tile yl-card yl-empty yl-empty-lg">
	<span class="yl-empty-ic"><?php UI::e_icon( 'clipboard-check', 26 ); ?></span>
	<b><?php esc_html_e( 'This exam isn’t available', 'yalla-lms' ); ?></b>
	<?php esc_html_e( 'It may have been deleted, or it belongs to a course you don’t teach.', 'yalla-lms' ); ?>
	<div style="margin-top:14px"><a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'exams' ) ); ?>"><?php esc_html_e( 'Back to exams', 'yalla-lms' ); ?></a></div>
	</div>
</div>
	<?php
	return;
endif;

$payload = Exam_Builder_Rest::exam_payload( $exam_id );
$course  = (int) $payload['course'];
$back    = $from && Course::can_edit( $from ) ? Yalla_Admin::url(
	'course',
	array(
		'id'   => $from,
		'step' => 'curriculum',
	)
) : Yalla_Admin::url( 'exams' );
$boot    = Exam_Admin::boot(
	array(
		'mode'        => 'exam',
		'exam'        => $payload,
		'back'        => $back,
		'backLabel'   => $from ? __( 'Back to the course', 'yalla-lms' ) : __( 'Back to exams', 'yalla-lms' ),
		'results'     => Yalla_Admin::url( 'results', array( 'exam' => $exam_id ) ),
		'courseName'  => $course ? get_the_title( $course ) : '',
		'courseUrl'   => $course && Course::can_edit( $course ) ? Yalla_Admin::url(
			'course',
			array(
				'id'   => $course,
				'step' => 'curriculum',
			)
		) : '',
		'tab'         => $open_tab,
		'finalGrade'  => (string) yalla_lms()->settings()->get( 'course.final_grade_calculation', 'Highest Grade' ),
		'certificate' => $course ? (string) Course::get( $course, 'certificate' ) : '',
	)
);
?>
<div id="yl-exam-builder" class="yl-builder ye" aria-busy="true"><div class="yb-loading"><?php esc_html_e( 'Loading…', 'yalla-lms' ); ?></div></div>
<?php wp_add_inline_script( 'yalla-exam-builder', 'window.yallaExamBuilder = ' . wp_json_encode( $boot, JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before' ); ?>
