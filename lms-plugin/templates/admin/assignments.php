<?php
/**
 * Assignment grading: queue of submissions and the grading panel.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Courses\Assignments;
use YallaLMS\Courses\Builder_Rest;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Lesson;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
$tab = isset( $_GET['status'] ) ? sanitize_key( $_GET['status'] ) : 'submitted';
$sid = isset( $_GET['sub'] ) ? absint( $_GET['sub'] ) : 0;
// phpcs:enable
$scope = Course::ids_for( get_current_user_id(), array( 'publish', 'draft', 'pending', 'future', 'private' ) );
$fmt   = get_option( 'date_format' ) . ' · ' . get_option( 'time_format' );
$name  = function ( $uid ) {
	$u = get_userdata( (int) $uid );
	return $u ? Builder_Rest::user_name( $u ) : __( 'Deleted user', 'yalla-lms' );
};

if ( $sid ) :
	$row = Assignments::get( $sid );
	if ( ! $row || ! Assignments::can_grade( (int) $row['course_id'] ) ) {
		echo '<div class="yl-tile yl-card yl-empty"><b>' . esc_html__( 'Submission not found', 'yalla-lms' ) . '</b></div>';
		return;
	}
	$s     = Lesson::assignment( (int) $row['assignment_id'] );
	$u     = get_userdata( (int) $row['user_id'] );
	$files = Assignments::files_of( $row );
	$d     = Assignments::deadline( (int) $row['user_id'], (int) $row['assignment_id'], $row );
	$late  = $d && $row['submitted_at'] && strtotime( $row['submitted_at'] . ' UTC' ) > $d;
	?>
<div class="yl-hd">
<div><a class="yl-mut" style="font-size:14px" href="<?php echo esc_url( Yalla_Admin::url( 'assignments' ) ); ?>">← <?php esc_html_e( 'Assignments', 'yalla-lms' ); ?></a>
	<h1 class="yl-h1"><?php echo esc_html( get_the_title( (int) $row['assignment_id'] ) ); ?></h1></div>
</div>
<div class="yl-grid2 yl-grade">
<div class="yl-tile yl-card">
	<div class="yl-person" style="margin-bottom:16px"><span class="yl-av lg"><?php echo esc_html( mb_strtoupper( mb_substr( $name( $row['user_id'] ), 0, 1 ) ) ); ?></span>
	<div class="t"><b><?php echo esc_html( $name( $row['user_id'] ) ); ?></b><span><?php echo esc_html( get_the_title( (int) $row['course_id'] ) . ' · ' . sprintf( /* translators: %d: attempt */ __( 'Attempt %d', 'yalla-lms' ), $row['attempt'] ) ); ?></span></div>
	<?php
	if ( $late ) :
		?>
		<span class="yl-tag w"><?php esc_html_e( 'Late', 'yalla-lms' ); ?></span><?php endif; ?>
	</div>
	<div class="yl-h2" style="margin-bottom:10px"><?php esc_html_e( 'Answer', 'yalla-lms' ); ?></div>
	<div class="yl-answer"><?php echo $row['answer'] ? wp_kses_post( $row['answer'] ) : '<span class="yl-mut">' . esc_html__( 'No written answer.', 'yalla-lms' ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
	<?php if ( $files ) : ?>
	<div class="yl-h2" style="margin:20px 0 10px"><?php esc_html_e( 'Files', 'yalla-lms' ); ?></div>
		<?php foreach ( $files as $f ) : ?>
	<a class="yl-li" href="<?php echo esc_url( yalla_lms()->protection()->vault()->signed( $f, 'download' ) ); ?>"><span class="yl-tag"><?php UI::e_icon( 'file', 14 ); ?></span><div class="t"><b><?php echo esc_html( get_the_title( $f ) ); ?></b><span><?php esc_html_e( 'Download', 'yalla-lms' ); ?></span></div></a>
	<?php endforeach; ?>
	<?php endif; ?>
	<p class="yl-mut" style="font-size:13px;margin-top:16px"><?php echo esc_html( sprintf( /* translators: %s: date */ __( 'Submitted %s', 'yalla-lms' ), $row['submitted_at'] ? wp_date( $fmt, strtotime( $row['submitted_at'] . ' UTC' ) ) : '—' ) ); ?></p>
</div>
<form class="yl-tile yl-card" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_grade"><input type="hidden" name="sub" value="<?php echo (int) $row['id']; ?>"><?php wp_nonce_field( 'yalla_grade' ); ?>
	<div class="yl-h2" style="margin-bottom:14px"><?php esc_html_e( 'Grade', 'yalla-lms' ); ?></div>
	<label class="yl-lab2" for="yl-pts"><?php echo esc_html( sprintf( /* translators: 1: total 2: pass */ __( 'Points (out of %1$d, %2$d to pass)', 'yalla-lms' ), $s['total_points'], $s['pass_points'] ) ); ?></label>
	<input id="yl-pts" class="yl-field" type="number" name="points" min="0" max="<?php echo (int) $s['total_points']; ?>" step="0.5" required value="<?php echo esc_attr( null !== $row['points'] ? $row['points'] + 0 : '' ); ?>">
	<label class="yl-lab2" for="yl-fb" style="margin-top:14px"><?php esc_html_e( 'Feedback for the student', 'yalla-lms' ); ?></label>
	<textarea id="yl-fb" class="yl-field" name="feedback" rows="7"><?php echo esc_textarea( (string) $row['feedback'] ); ?></textarea>
	<button class="yl-btn pri" type="submit" style="margin-top:16px;width:100%"><?php echo 'graded' === $row['status'] ? esc_html__( 'Update grade', 'yalla-lms' ) : esc_html__( 'Save grade', 'yalla-lms' ); ?></button>
	<?php
	if ( 'graded' === $row['status'] ) :
		?>
		<p class="yl-mut" style="font-size:13px;margin:10px 0 0"><?php echo esc_html( sprintf( /* translators: 1: grader 2: date */ __( 'Graded by %1$s, %2$s', 'yalla-lms' ), $name( $row['graded_by'] ), wp_date( $fmt, strtotime( $row['graded_at'] . ' UTC' ) ) ) ); ?></p><?php endif; ?>
</form>
</div>
	<?php
	return;
endif;

$rows   = Assignments::query(
	array(
		'status'  => $tab,
		'courses' => $scope,
	)
);
$counts = array(
	'submitted' => count(
		Assignments::query(
			array(
				'status'  => 'submitted',
				'courses' => $scope,
			)
		)
	),
	'graded'    => count(
		Assignments::query(
			array(
				'status'  => 'graded',
				'courses' => $scope,
			)
		)
	),
);
?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: %d: count */ _n( '%d waiting for grading', '%d waiting for grading', $counts['submitted'], 'yalla-lms' ), $counts['submitted'] ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Assignments', 'yalla-lms' ); ?></h1></div></div>
<div class="yl-tabsbar"><nav class="yl-ptabs">
<?php
foreach ( array(
	'submitted' => __( 'To grade', 'yalla-lms' ),
	'graded'    => __( 'Graded', 'yalla-lms' ),
	'all'       => __( 'All', 'yalla-lms' ),
) as $k => $label ) :
	?>
	<a class="<?php echo $k === $tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'assignments', array( 'status' => $k ) ) ); ?>"><?php echo esc_html( $label ); ?>
	<?php
	if ( isset( $counts[ $k ] ) ) :
		?>
		<span><?php echo (int) $counts[ $k ]; ?></span><?php endif; ?></a>
<?php endforeach; ?>
</nav></div>
<div class="yl-tile yl-card">
<?php if ( ! $rows ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'notebook-pen', 26 ); ?></span><b><?php echo 'submitted' === $tab ? esc_html__( 'Nothing to grade', 'yalla-lms' ) : esc_html__( 'No submissions yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Submissions show here as soon as students send them.', 'yalla-lms' ); ?></div>
<?php else : ?>
<div class="yl-tbl-wrap"><table class="yl-tbl">
	<thead><tr><th><?php esc_html_e( 'Student', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Assignment', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Submitted', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Result', 'yalla-lms' ); ?></th><th></th></tr></thead>
	<tbody>
	<?php
	foreach ( $rows as $r ) :
			$s = Lesson::assignment( (int) $r['assignment_id'] );
		?>
	<tr>
	<td><span class="yl-person sm"><span class="yl-av"><?php echo esc_html( mb_strtoupper( mb_substr( $name( $r['user_id'] ), 0, 1 ) ) ); ?></span><span class="t"><b><?php echo esc_html( $name( $r['user_id'] ) ); ?></b><span><?php echo esc_html( sprintf( /* translators: %d: attempt */ __( 'Attempt %d', 'yalla-lms' ), $r['attempt'] ) ); ?></span></span></span></td>
	<td><b style="font-weight:600"><?php echo esc_html( get_the_title( (int) $r['assignment_id'] ) ); ?></b><div class="yl-mut" style="font-size:12.5px"><?php echo esc_html( get_the_title( (int) $r['course_id'] ) ); ?></div></td>
	<td><?php echo $r['submitted_at'] ? esc_html( sprintf( /* translators: %s: time */ __( '%s ago', 'yalla-lms' ), human_time_diff( strtotime( $r['submitted_at'] . ' UTC' ) ) ) ) : '—'; ?></td>
	<td>
		<?php
		if ( 'graded' === $r['status'] ) :
			?>
		<span class="yl-tag <?php echo (int) $r['passed'] ? 'ok' : 'b'; ?>"><?php echo esc_html( ( $r['points'] + 0 ) . ' / ' . $s['total_points'] ); ?></span>
			<?php
else :
	?>
		<span class="yl-tag w"><?php esc_html_e( 'To grade', 'yalla-lms' ); ?></span><?php endif; ?></td>
	<td class="yl-actions"><a class="yl-btn <?php echo 'submitted' === $r['status'] ? 'pri' : 'ghost'; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'assignments', array( 'sub' => $r['id'] ) ) ); ?>"><?php echo 'submitted' === $r['status'] ? esc_html__( 'Grade', 'yalla-lms' ) : esc_html__( 'View', 'yalla-lms' ); ?></a></td>
	</tr>
	<?php endforeach; ?>
	</tbody></table></div>
<?php endif; ?>
</div>
