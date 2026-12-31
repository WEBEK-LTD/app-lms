<?php
/**
 * Fluent: the plans.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_plans = array();
for ( $yalla_i = 1; $yalla_i <= 3; $yalla_i++ ) {
	if ( '' !== trim( (string) yalla_fl_opt( "plan{$yalla_i}_name" ) ) ) {
		$yalla_plans[] = $yalla_i;
	}
}
if ( ! $yalla_plans ) {
	return;
}
$yalla_best = (int) yalla_fl_opt( 'plan_best' );
?>
<section class="fl-sec fl-plans" id="fl-plans">
	<div class="fl-wrap">
		<?php
		if ( empty( $args['plain'] ) ) {
			yalla_fl_head( 'plans', '<p class="fl-aside">' . esc_html( yalla_fl_opt( 'plans_lead' ) ) . '</p>' );
		}
		?>
		<div class="fl-plans-g">
			<?php foreach ( $yalla_plans as $yalla_k => $yalla_i ) : ?>
			<article class="fl-plan fl-rv d<?php echo (int) $yalla_k; ?><?php echo $yalla_best === $yalla_i ? ' is-best' : ''; ?>">
				<p class="fl-plan-t"><?php yalla_fl_e_icon( (string) yalla_fl_opt( "plan{$yalla_i}_icon" ), 34 ); ?><?php echo $yalla_best === $yalla_i && yalla_fl_opt( 'plan_best_txt' ) ? '<span>' . esc_html( yalla_fl_opt( 'plan_best_txt' ) ) . '</span>' : ''; ?></p>
				<h3><?php echo esc_html( yalla_fl_opt( "plan{$yalla_i}_name" ) ); ?></h3>
				<p><?php echo esc_html( yalla_fl_opt( "plan{$yalla_i}_text" ) ); ?></p>
				<p class="fl-plan-p"><bdi><?php echo esc_html( yalla_fl_opt( "plan{$yalla_i}_price" ) ); ?></bdi> <small><?php echo esc_html( yalla_fl_opt( "plan{$yalla_i}_per" ) ); ?></small></p>
				<ul>
					<?php foreach ( yalla_fl_rows( "plan{$yalla_i}_list" ) as $yalla_r ) : ?>
					<li><?php yalla_fl_e_icon( 'check', 20 ); ?><?php echo esc_html( $yalla_r[0] ); ?></li>
					<?php endforeach; ?>
				</ul>
				<?php echo yalla_fl_btn( yalla_fl_opt( "plan{$yalla_i}_btn" ), yalla_fl_url( "plan{$yalla_i}_url", 'courses' ), $yalla_best === $yalla_i ? 'white' : 'line', '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
