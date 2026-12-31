<?php
/**
 * Fluent, front page: one week with the school.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_steps = yalla_fl_rows( 'week_steps', 2 );
$yalla_plan  = array();
$yalla_times = array();
foreach ( yalla_fl_rows( 'week_plan', 5 ) as $yalla_r ) {
	$yalla_d = (int) $yalla_r[0];
	if ( $yalla_d < 1 || $yalla_d > 7 || '' === $yalla_r[1] ) {
		continue;
	}
	$yalla_times[ $yalla_r[1] ]            = $yalla_r[1];
	$yalla_plan[ $yalla_r[1] ][ $yalla_d ] = $yalla_r;
}
sort( $yalla_times );
$yalla_colors = array(
	'blue'   => 'c',
	'yellow' => 'y',
	'green'  => 'm',
	'black'  => 'k',
);
$yalla_i      = 0;
global $wp_locale;
?>
<section class="fl-sec fl-week">
	<div class="fl-wrap fl-week-g">
		<div>
			<p class="fl-eb fl-rv"><?php echo esc_html( yalla_fl_opt( 'week_eb' ) ); ?></p>
			<h2 class="fl-rv d1"><?php echo yalla_fl_hi( yalla_fl_opt( 'week_title' ), 'fl-yellow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			<p class="fl-lead fl-rv d2"><?php echo esc_html( yalla_fl_opt( 'week_lead' ) ); ?></p>
			<ol class="fl-steps" data-fl-steps>
				<?php foreach ( $yalla_steps as $yalla_n => $yalla_s ) : ?>
				<li<?php echo $yalla_n ? '' : ' class="on"'; ?>><span aria-hidden="true"><?php echo (int) $yalla_n + 1; ?></span><div><b><?php echo esc_html( $yalla_s[0] ); ?></b><p><?php echo esc_html( $yalla_s[1] ); ?></p></div></li>
				<?php endforeach; ?>
			</ol>
		</div>
		<?php if ( $yalla_plan ) : ?>
		<div class="fl-rv d2 fl-planner-w">
			<div class="fl-planner" data-fl-in>
				<p class="fl-planner-h"><b><?php echo esc_html( yalla_fl_opt( 'week_card' ) ); ?></b><span><?php esc_html_e( 'Your timetable', 'yalla' ); ?></span></p>
				<div class="fl-grid7" aria-hidden="true">
					<span class="tm"></span>
					<?php for ( $yalla_d = 1; $yalla_d <= 7; $yalla_d++ ) : ?>
					<span class="d"><?php echo esc_html( $wp_locale->get_weekday_abbrev( $wp_locale->get_weekday( $yalla_d % 7 ) ) ); ?></span>
					<?php endfor; ?>
					<?php foreach ( $yalla_times as $yalla_t ) : ?>
					<span class="tm" dir="ltr"><?php echo esc_html( $yalla_t ); ?></span>
						<?php for ( $yalla_d = 1; $yalla_d <= 7; $yalla_d++ ) : ?>
							<?php
							if ( isset( $yalla_plan[ $yalla_t ][ $yalla_d ] ) ) :
								$yalla_r = $yalla_plan[ $yalla_t ][ $yalla_d ];
								++$yalla_i;
								?>
					<span class="blk <?php echo esc_attr( isset( $yalla_colors[ $yalla_r[4] ] ) ? $yalla_colors[ $yalla_r[4] ] : 'c' ); ?>" style="transition-delay:<?php echo (float) ( 0.1 * $yalla_i ); ?>s"><?php yalla_fl_e_icon( $yalla_r[3], 18 ); ?><em><?php echo esc_html( $yalla_r[2] ); ?></em></span>
							<?php else : ?>
					<span class="cell"></span>
							<?php endif; ?>
						<?php endfor; ?>
					<?php endforeach; ?>
				</div>
				<ul class="screen-reader-text fl-planner-l">
					<?php foreach ( yalla_fl_rows( 'week_plan', 5 ) as $yalla_r ) : ?>
					<li><?php echo esc_html( $wp_locale->get_weekday( (int) $yalla_r[0] % 7 ) . ' ' . $yalla_r[1] . ': ' . $yalla_r[2] ); ?></li>
					<?php endforeach; ?>
				</ul>
				<div class="fl-daily">
					<p><b><?php echo esc_html( yalla_fl_opt( 'week_daily' ) ); ?></b><small><?php echo esc_html( yalla_fl_opt( 'week_done' ) ); ?></small></p>
					<span aria-hidden="true"><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i></i><i></i></span>
				</div>
			</div>
		</div>
		<?php endif; ?>
	</div>
</section>
