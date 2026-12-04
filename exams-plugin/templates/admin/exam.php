<?php
/**
 * Exam builder host. assets/js/builder/builder.js draws the builder from the
 * exam payload printed here.
 *
 * @package YallaExams
 */

use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Admin\Builder;
use YallaExams\Admin\Builder_Rest;
use YallaExams\Core\Lms;
use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only.
$exam_id  = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0;
$from     = isset( $_GET['from'] ) ? absint( $_GET['from'] ) : 0;
$open_tab = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : '';
// phpcs:enable

if ( ! Access::can_manage( $exam_id ) ) :
	?>
<div class="yl-main-pad ye-missing">
	<div class="yl-tile yl-card yl-empty yl-empty-lg">
	<span class="yl-empty-ic"><?php UI::e_icon( 'clipboard-check', 26 ); ?></span>
	<b><?php esc_html_e( 'This exam isn’t available', 'yalla-exams' ); ?></b>
	<?php esc_html_e( 'It may have been deleted, or it belongs to a course you don’t teach.', 'yalla-exams' ); ?>
	<div style="margin-top:14px"><a class="yl-btn" href="<?php echo esc_url( Admin::url( 'exams' ) ); ?>"><?php esc_html_e( 'Back to exams', 'yalla-exams' ); ?></a></div>
	</div>
</div>
	<?php
	return;
endif;

$payload = Builder_Rest::exam_payload( $exam_id );
$course  = (int) $payload['course'];
$back    = $from && Lms::can_edit_course( $from ) ? Admin::url(
	'course',
	array(
		'id'   => $from,
		'step' => 'curriculum',
	)
) : Admin::url( 'exams' );
$boot    = Builder::boot(
	array(
		'mode'        => 'exam',
		'exam'        => $payload,
		'back'        => $back,
		'backLabel'   => $from ? __( 'Back to the course', 'yalla-exams' ) : __( 'Back to exams', 'yalla-exams' ),
		'results'     => Admin::url( 'results', array( 'exam' => $exam_id ) ),
		'courseName'  => $course ? get_the_title( $course ) : '',
		'courseUrl'   => $course && Lms::can_edit_course( $course ) ? Admin::url(
			'course',
			array(
				'id'   => $course,
				'step' => 'curriculum',
			)
		) : '',
		'tab'         => $open_tab,
		'finalGrade'  => (string) Lms::setting( 'course.final_grade_calculation', 'Highest Grade' ),
		'certificate' => $course ? (string) Lms::course_setting( $course, 'certificate' ) : '',
	)
);
?>
<div id="yl-exam-builder" class="yl-builder ye" aria-busy="true"><div class="yb-loading"><?php esc_html_e( 'Loading…', 'yalla-exams' ); ?></div></div>
<?php Builder::print_boot( $boot ); ?>
