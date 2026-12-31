<?php
/**
 * Fluent: the placement test, in short.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_url = yalla_fl_url( 'test_url', 'test' );
// No page for the full test yet: this part stands alone.
$yalla_url = home_url( '/#fl-test' ) === $yalla_url ? '' : $yalla_url;
?>
<section class="fl-sec fl-mist" id="fl-test">
	<div class="fl-wrap fl-two">
		<div class="fl-rv">
			<p class="fl-eb"><?php echo esc_html( yalla_fl_opt( 'test_eb' ) ); ?></p>
			<h2><?php echo yalla_fl_hi( yalla_fl_opt( 'test_title' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			<p class="fl-lead"><?php echo esc_html( yalla_fl_opt( 'test_lead' ) ); ?></p>
			<ul class="fl-ticks">
				<?php foreach ( yalla_fl_rows( 'test_ticks' ) as $yalla_r ) : ?>
				<li><?php yalla_fl_e_icon( 'check', 18 ); ?><?php echo esc_html( $yalla_r[0] ); ?></li>
				<?php endforeach; ?>
			</ul>
			<?php echo yalla_fl_btn( yalla_fl_opt( 'test_btn' ), $yalla_url, 'line' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</div>
		<div class="fl-rv d2"><?php yalla_fl_quiz( 'test_short', $yalla_url ); ?></div>
	</div>
</section>
