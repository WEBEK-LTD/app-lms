<?php
/**
 * The student's exam attempts, with links to each result page.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\Exams\Exam;
use YallaLMS\Exams\Exams;
use YallaLMS\Exams\Exam_Admin;

defined( 'ABSPATH' ) || exit;

$yl_rows   = Exam_Admin::find(
	array(
		'user'  => $user->ID,
		'group' => 'any',
		'limit' => 200,
	)
)['rows'];
$yl_rows   = array_values(
	array_filter(
		$yl_rows,
		function ( $a ) {
			return Exam::TYPE === get_post_type( $a['exam_id'] ) && 'trash' !== get_post_status( $a['exam_id'] );
		}
	)
);
$yl_graded = array_filter(
	$yl_rows,
	function ( $a ) {
		return 'graded' === $a['status'];
	}
);
$yl_passed = array_filter(
	$yl_graded,
	function ( $a ) {
		return (int) $a['passed'];
	}
);
$yl_exams  = array_unique( wp_list_pluck( $yl_rows, 'exam_id' ) );
?>
<div class="yd-head"><h1><?php esc_html_e( 'Exam attempts', 'yalla-lms' ); ?></h1></div>
<?php if ( ! $yl_rows ) : ?>
<div class="yd-blank"><b><?php esc_html_e( 'No exams yet', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'Exams you take, and your results, show here.', 'yalla-lms' ); ?></p></div>
<?php else : ?>
<p style="margin:-6px 0 18px;color:var(--mut)">
	<?php
	echo esc_html(
		implode(
			' · ',
			array(
				/* translators: %d: number of exams */
				sprintf( _n( '%d exam', '%d exams', count( $yl_exams ), 'yalla-lms' ), count( $yl_exams ) ),
				/* translators: %d: number of attempts */
				sprintf( _n( '%d attempt', '%d attempts', count( $yl_rows ), 'yalla-lms' ), count( $yl_rows ) ),
				/* translators: %d: number of passed attempts */
				sprintf( _n( '%d passed', '%d passed', count( $yl_passed ), 'yalla-lms' ), count( $yl_passed ) ),
			)
		)
	);
	?>
</p>
<div class="yd-panel"><div style="overflow-x:auto;width:0;min-width:100%"><table class="yd-tbl" style="min-width:480px"><thead><tr><th><?php esc_html_e( 'Exam', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Score', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Result', 'yalla-lms' ); ?></th><th></th></tr></thead><tbody>
	<?php
	foreach ( $yl_rows as $a ) :
		$yl_s   = Exam::settings( $a['exam_id'] );
		$yl_hid = 'hidden' === $yl_s['show_score_as'];
		$yl_sub = array();
		if ( $a['course_id'] ) {
			$yl_sub[] = get_the_title( $a['course_id'] );
		}
		/* translators: %d: attempt number */
		$yl_sub[] = sprintf( __( 'attempt %d', 'yalla-lms' ), $a['attempt'] );
		$yl_sub[] = wp_date( 'j M Y', strtotime( ( $a['finished_at'] ? $a['finished_at'] : $a['started_at'] ) . ' UTC' ) );
		?>
	<tr><td><a href="<?php echo esc_url( get_permalink( $a['exam_id'] ) ); ?>"><b><?php echo esc_html( get_the_title( $a['exam_id'] ) ); ?></b></a><small><?php echo esc_html( implode( ' · ', $yl_sub ) ); ?></small></td>
	<td>
		<?php
		if ( 'graded' === $a['status'] && ! $yl_hid ) {
			echo esc_html( 'points' === $yl_s['show_score_as'] ? ( (float) $a['score'] + 0 ) . ' / ' . ( (float) $a['max_score'] + 0 ) : ( (float) $a['percent'] + 0 ) . '%' );
		} else {
			echo '—';
		}
		?>
	</td>
	<td>
		<?php
		if ( 'in_progress' === $a['status'] ) :
			?>
		<span class="yd-pill"><?php esc_html_e( 'In progress', 'yalla-lms' ); ?></span>
			<?php
		elseif ( 'pending' === $a['status'] ) :
			?>
		<span class="yd-pill w"><?php esc_html_e( 'Waiting for grading', 'yalla-lms' ); ?></span>
			<?php
		elseif ( 'graded' === $a['status'] ) :
			?>
		<span class="yd-pill <?php echo (int) $a['passed'] ? 'ok' : 'b'; ?>"><?php echo (int) $a['passed'] ? esc_html__( 'Passed', 'yalla-lms' ) : esc_html__( 'Not passed', 'yalla-lms' ); ?></span>
			<?php
		else :
			?>
		<span class="yd-pill"><?php echo 'expired' === $a['status'] ? esc_html__( 'Time ran out', 'yalla-lms' ) : esc_html__( 'Not finished', 'yalla-lms' ); ?></span>
		<?php endif; ?>
	</td>
	<td style="text-align:end">
		<?php
		if ( 'in_progress' === $a['status'] ) :
			?>
		<a class="yl-lbtn" href="<?php echo esc_url( get_permalink( $a['exam_id'] ) ); ?>"><?php esc_html_e( 'Continue', 'yalla-lms' ); ?></a>
			<?php
		elseif ( in_array( $a['status'], array( 'graded', 'pending' ), true ) ) :
			?>
		<a class="yl-lbtn" href="<?php echo esc_url( Exams::result_url( $a ) ); ?>"><?php esc_html_e( 'View result', 'yalla-lms' ); ?></a>
		<?php endif; ?>
	</td></tr>
	<?php endforeach; ?>
</tbody></table></div></div>
<?php endif; ?>
