<?php
/**
 * Course card (expects $c from Dashboard::course_cards()).
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Certificates;

defined( 'ABSPATH' ) || exit;

$done = 'completed' === $c['status'];
?>
<article class="yd-card">
<a class="yd-card-img" href="<?php echo esc_url( $done ? $c['url'] : $c['resume'] ); ?>"<?php echo $c['image'] ? ' style="background-image:url(' . esc_url( $c['image'] ) . ')"' : ''; ?>><?php echo $c['image'] ? '' : '<span>' . esc_html( mb_strtoupper( mb_substr( $c['title'], 0, 1 ) ) ) . '</span>'; ?></a>
<div class="yd-card-in">
	<h3><a href="<?php echo esc_url( $c['url'] ); ?>"><?php echo esc_html( $c['title'] ); ?></a></h3>
	<p>
	<?php
	if ( $done ) {
		esc_html_e( 'Completed', 'yalla-lms' );
	} elseif ( $c['next'] ) {
		/* translators: %s: next item */
		echo esc_html( sprintf( __( 'Next: %s', 'yalla-lms' ), $c['next']['title'] ) );
	} else {
		esc_html_e( 'All items done', 'yalla-lms' );
	}
	?>
	</p>
	<div class="yd-card-prog"><i class="yl-bar"><i style="width:<?php echo (int) $c['progress']; ?>%"></i></i><b><?php echo (int) $c['progress']; ?>%</b></div>
	<?php
	$grade = \YallaLMS\Courses\Gradebook::grade( get_current_user_id(), (int) $c['id'] );
	if ( null !== $grade['final'] && '' !== $grade['letter'] ) :
		?>
	<p class="yd-card-grade"><?php echo esc_html( sprintf( /* translators: 1: letter grade 2: percent */ __( 'Grade: %1$s · %2$s%%', 'yalla-lms' ), $grade['letter'], number_format( (float) $grade['final'], 0 ) ) ); ?></p>
	<?php endif; ?>
	<?php
	if ( $done ) :
		$cert = Certificates::of( get_current_user_id(), $c['id'] ); if ( $cert ) :
			?>
	<a class="yd-card-link" href="<?php echo esc_url( Certificates::url( $cert['code'] ) ); ?>"><?php UI::e_icon( 'award', 15 ); ?><?php esc_html_e( 'Certificate', 'yalla-lms' ); ?></a>
			<?php
	endif;
endif;
	?>
</div>
</article>
