<?php
/**
 * Fluent: the levels, from A1 to C2.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_rows = yalla_fl_rows( 'levels_list', 5 );
if ( ! $yalla_rows ) {
	return;
}
$yalla_plain = ! empty( $args['plain'] );
?>
<section class="fl-sec fl-levels" id="fl-levels">
	<div class="fl-wrap">
		<?php
		if ( ! $yalla_plain ) {
			yalla_fl_head( 'levels', '<p class="fl-aside">' . esc_html( yalla_fl_opt( 'levels_lead' ) ) . '</p>' );
		}
		?>
		<ol class="fl-path" data-fl-path style="--n:<?php echo count( $yalla_rows ); ?>">
			<?php foreach ( $yalla_rows as $yalla_i => $yalla_r ) : ?>
			<li class="fl-stage">
				<div class="fl-stamp" dir="ltr"><b><?php echo esc_html( $yalla_r[0] ); ?></b><small dir="auto"><?php echo esc_html( $yalla_r[1] ); ?></small></div>
				<h3><?php echo esc_html( $yalla_r[2] ); ?></h3>
				<p><?php echo esc_html( $yalla_r[3] ); ?></p>
				<?php if ( $yalla_r[4] ) : ?>
				<span class="fl-wk"><?php echo esc_html( $yalla_r[4] ); ?></span>
				<?php endif; ?>
			</li>
			<?php endforeach; ?>
		</ol>
	</div>
</section>
