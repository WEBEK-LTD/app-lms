<?php
/**
 * The signed-in person's paid exams ([yalla_exams_paid]).
 *
 * @var array  $a      Attributes.
 * @var array  $orders Orders (Models\Order rows).
 * @var string $title  Heading.
 * @package YallaExams
 */

use YallaExams\Frontend\Charts;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

$yx_status = array(
	'pending'   => array( __( 'Waiting for payment', 'yalla-exams' ), 'warn' ),
	'paid'      => array( __( 'Paid', 'yalla-exams' ), 'ok' ),
	'used'      => array( __( 'Used', 'yalla-exams' ), 'mut' ),
	'refunded'  => array( __( 'Refunded', 'yalla-exams' ), 'mut' ),
	'failed'    => array( __( 'Failed', 'yalla-exams' ), 'bad' ),
	'cancelled' => array( __( 'Cancelled', 'yalla-exams' ), 'mut' ),
);
$yx_terms  = array(
	'lifetime' => __( 'Any time', 'yalla-exams' ),
	'onetime'  => __( 'One attempt', 'yalla-exams' ),
	'period'   => __( 'For a period', 'yalla-exams' ),
	'count'    => __( 'Set number of attempts', 'yalla-exams' ),
);
echo View::head( $title ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
if ( ! $orders ) {
	echo View::blank( __( 'No paid exams yet', 'yalla-exams' ), __( 'Exams you buy show here.', 'yalla-exams' ), 'receipt' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
	return;
}
?>
<div class="yxf-tbl-wrap"><table class="yxf-tbl yxf-stack">
	<thead><tr><th scope="col"><?php esc_html_e( 'Exam', 'yalla-exams' ); ?></th><th scope="col"><?php esc_html_e( 'Date', 'yalla-exams' ); ?></th><th scope="col" class="num"><?php esc_html_e( 'Amount', 'yalla-exams' ); ?></th><th scope="col"><?php esc_html_e( 'Access', 'yalla-exams' ); ?></th><th scope="col"><?php esc_html_e( 'Status', 'yalla-exams' ); ?></th><th scope="col"><span class="yxf-sr"><?php esc_html_e( 'Actions', 'yalla-exams' ); ?></span></th></tr></thead>
	<tbody>
	<?php
	foreach ( $orders as $o ) :
		$yx_st  = $yx_status[ $o['status'] ] ?? array( $o['status'], 'mut' );
		$yx_acc = $yx_terms[ $o['terms'] ] ?? $o['terms'];
		if ( 'period' === $o['terms'] && ! empty( $o['period_end'] ) ) {
			/* translators: %s: date */
			$yx_acc = sprintf( __( 'Until %s', 'yalla-exams' ), View::date( $o['period_end'] ) );
		} elseif ( 'count' === $o['terms'] && null !== $o['remaining'] ) {
			/* translators: %d: attempts left */
			$yx_acc = sprintf( _n( '%d attempt left', '%d attempts left', (int) $o['remaining'], 'yalla-exams' ), (int) $o['remaining'] );
		}
		$yx_ok = 'publish' === get_post_status( (int) $o['exam_id'] );
		?>
		<tr><th scope="row" data-label="<?php esc_attr_e( 'Exam', 'yalla-exams' ); ?>"><?php echo $yx_ok ? '<a href="' . esc_url( get_permalink( (int) $o['exam_id'] ) ) . '">' . esc_html( get_the_title( (int) $o['exam_id'] ) ) . '</a>' : esc_html__( 'Exam no longer available', 'yalla-exams' ); ?></th>
		<td data-label="<?php esc_attr_e( 'Date', 'yalla-exams' ); ?>"><?php echo esc_html( View::date( $o['created_at'] ) ); ?></td>
		<td class="num" data-label="<?php esc_attr_e( 'Amount', 'yalla-exams' ); ?>"><?php echo esc_html( Charts::num( $o['amount'], 2 ) . ' ' . $o['currency'] ); ?></td>
		<td data-label="<?php esc_attr_e( 'Access', 'yalla-exams' ); ?>"><?php echo esc_html( $yx_acc ); ?></td>
		<td data-label="<?php esc_attr_e( 'Status', 'yalla-exams' ); ?>"><span class="yxf-pill is-<?php echo esc_attr( $yx_st[1] ); ?>"><?php echo esc_html( $yx_st[0] ); ?></span></td>
		<td class="act" data-label=""><?php echo $yx_ok && 'paid' === $o['status'] ? '<a class="yxf-btn yxf-btn-sm" href="' . esc_url( get_permalink( (int) $o['exam_id'] ) ) . '">' . esc_html__( 'Take the exam', 'yalla-exams' ) . '</a>' : ''; ?></td></tr>
	<?php endforeach; ?>
	</tbody>
</table></div>
