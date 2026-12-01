<?php
/**
 * Gradebook: each student's final grade in a course, from exam results and
 * graded assignments (Settings › Gradebook sets the weights and the letters).
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Gradebook;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Courses\Builder_Rest;

defined( 'ABSPATH' ) || exit;

$scope   = Course::ids_for( get_current_user_id(), array( 'publish', 'private', 'draft', 'pending', 'future' ) );
$courses = get_posts(
	array(
		'post_type'      => Post_Types::COURSE,
		'post_status'    => array( 'publish', 'private', 'draft', 'pending', 'future' ),
		'posts_per_page' => -1,
		'orderby'        => 'title',
		'order'          => 'ASC',
		'post__in'       => null === $scope ? array() : ( $scope ? $scope : array( 0 ) ),
	)
);
$cid     = isset( $_GET['course'] ) ? absint( $_GET['course'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification -- which course to show.
$ids     = wp_list_pluck( $courses, 'ID' );
if ( ! in_array( $cid, array_map( 'intval', $ids ), true ) ) {
	$cid = $ids ? (int) $ids[0] : 0;
}
$rows            = $cid ? Gradebook::course( $cid ) : array();
list( $we, $wa ) = Gradebook::weights();
$pct             = function ( $n ) {
	return null === $n ? '—' : number_format( (float) $n, 1 ) . '%';
};
?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: 1: exams weight 2: assignments weight */ __( 'Exams %1$s%% · Assignments %2$s%%', 'yalla-lms' ), number_format( $we, 0 ), number_format( $wa, 0 ) ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Gradebook', 'yalla-lms' ); ?></h1></div>
<?php if ( current_user_can( 'manage_options' ) ) : ?>
<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => 'gradebook' ) ) ); ?>"><?php UI::e_icon( 'settings', 16 ); ?><?php esc_html_e( 'Grade scale and weights', 'yalla-lms' ); ?></a>
<?php endif; ?>
</div>
<?php if ( ! $courses ) : ?>
<div class="yl-tile yl-card"><div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'trophy', 26 ); ?></span><b><?php esc_html_e( 'No courses yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Grades show here once a course has students.', 'yalla-lms' ); ?></div></div>
	<?php
	return;
endif;
?>
<form class="yl-tile yl-card" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:16px">
	<input type="hidden" name="page" value="<?php echo esc_attr( Yalla_Admin::SLUG ); ?>"><input type="hidden" name="view" value="gradebook">
	<label for="yl-gb-course" class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Course', 'yalla-lms' ); ?></label>
	<select id="yl-gb-course" class="yl-field" name="course" style="flex:1;min-width:0;max-width:480px">
		<?php foreach ( $courses as $c ) : ?>
		<option value="<?php echo (int) $c->ID; ?>" <?php selected( $cid, (int) $c->ID ); ?>><?php echo esc_html( get_the_title( $c ) ); ?></option>
		<?php endforeach; ?>
	</select>
	<button class="yl-btn" type="submit"><?php esc_html_e( 'Show', 'yalla-lms' ); ?></button>
</form>
<div class="yl-tile yl-card">
<?php if ( ! $rows ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'trophy', 26 ); ?></span><b><?php esc_html_e( 'No students in this course yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Grades show here once students take exams or hand in assignments.', 'yalla-lms' ); ?></div>
<?php else : ?>
<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Student', 'yalla-lms' ); ?></th><th class="num"><?php esc_html_e( 'Exams', 'yalla-lms' ); ?></th><th class="num"><?php esc_html_e( 'Assignments', 'yalla-lms' ); ?></th><th class="num"><?php esc_html_e( 'Final', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Grade', 'yalla-lms' ); ?></th></tr></thead>
	<tbody>
	<?php
	foreach ( $rows as $r ) :
		$n = Builder_Rest::user_name( $r['user'] );
		?>
	<tr>
	<td><span class="yl-person sm"><span class="yl-av"><?php echo esc_html( mb_strtoupper( mb_substr( $n, 0, 1 ) ) ); ?></span><span class="t"><b><?php echo esc_html( $n ); ?></b><span><?php echo 'completed' === $r['status'] ? esc_html__( 'Completed', 'yalla-lms' ) : esc_html( sprintf( /* translators: %d: percent */ __( '%d%% complete', 'yalla-lms' ), $r['progress'] ) ); ?></span></span></span></td>
	<td class="num"><?php echo esc_html( $pct( $r['exams'] ) ); ?><div class="yl-mut" style="font-size:12px"><?php echo esc_html( sprintf( /* translators: 1: done 2: total */ __( '%1$d of %2$d', 'yalla-lms' ), $r['exam_done'], $r['exam_count'] ) ); ?></div></td>
	<td class="num"><?php echo esc_html( $pct( $r['assignments'] ) ); ?><div class="yl-mut" style="font-size:12px"><?php echo esc_html( sprintf( /* translators: 1: done 2: total */ __( '%1$d of %2$d', 'yalla-lms' ), $r['assignment_done'], $r['assignment_count'] ) ); ?></div></td>
	<td class="num"><b><?php echo esc_html( $pct( $r['final'] ) ); ?></b></td>
	<td>
		<?php
		if ( '' !== $r['letter'] ) :
			?>
		<span class="yl-tag ok"><?php echo esc_html( $r['letter'] ); ?></span>
			<?php
			if ( '' !== $r['points'] ) :
				?>
		<span class="yl-mut" style="font-size:12.5px"><?php echo esc_html( $r['points'] ); ?></span><?php endif; ?>
			<?php
else :
	?>
<span class="yl-mut">—</span><?php endif; ?></td>
	</tr>
	<?php endforeach; ?>
	</tbody></table></div>
<?php endif; ?>
</div>
