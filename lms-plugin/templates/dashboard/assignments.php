<?php
/**
 * The student's assignment submissions.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\Courses\Dashboard;
use YallaLMS\Courses\Lesson;

defined( 'ABSPATH' ) || exit;

$rows = Dashboard::my_submissions( $user->ID, 100 );
?>
<div class="yd-head"><h1><?php esc_html_e( 'Assignments', 'yalla-lms' ); ?></h1></div>
<?php if ( ! $rows ) : ?>
<div class="yd-blank"><b><?php esc_html_e( 'No submissions yet', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'Assignments you submit, and their grades, show here.', 'yalla-lms' ); ?></p></div>
<?php else : ?>
<div class="yd-panel"><table class="yd-tbl"><thead><tr><th><?php esc_html_e( 'Assignment', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Submitted', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Points', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Result', 'yalla-lms' ); ?></th></tr></thead><tbody>
	<?php
	foreach ( $rows as $r ) :
		$a = Lesson::assignment( (int) $r['assignment_id'] );
		?>
	<tr><td><a href="<?php echo esc_url( get_permalink( (int) $r['assignment_id'] ) ); ?>"><b><?php echo esc_html( get_the_title( (int) $r['assignment_id'] ) ); ?></b></a><small><?php echo esc_html( get_the_title( (int) $r['course_id'] ) . ' · ' . sprintf( /* translators: %d: attempt */ __( 'attempt %d', 'yalla-lms' ), $r['attempt'] ) ); ?></small></td>
	<td><?php echo esc_html( wp_date( 'j M Y', strtotime( $r['submitted_at'] . ' UTC' ) ) ); ?></td>
	<td class="num"><?php echo 'graded' === $r['status'] ? esc_html( ( $r['points'] + 0 ) . ' / ' . $a['total_points'] ) : '—'; ?></td>
	<td>
		<?php
		if ( 'graded' !== $r['status'] ) :
			?>
		<span class="yd-pill w"><?php esc_html_e( 'Waiting for grading', 'yalla-lms' ); ?></span>
			<?php
elseif ( (int) $r['passed'] ) :
	?>
		<span class="yd-pill ok"><?php esc_html_e( 'Passed', 'yalla-lms' ); ?></span>
		<?php
else :
	?>
	<span class="yd-pill b"><?php esc_html_e( 'Not passed', 'yalla-lms' ); ?></span><?php endif; ?></td></tr>
<?php endforeach; ?>
</tbody></table></div>
<?php endif; ?>
