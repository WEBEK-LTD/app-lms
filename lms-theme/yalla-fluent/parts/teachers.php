<?php
/**
 * Fluent, front page: the teachers.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ids = array_slice( yalla_theme_instructor_ids(), 0, 10 );
if ( ! $yalla_ids ) {
	return;
}
?>
<section class="fl-sec fl-teachers">
	<div class="fl-wrap">
		<?php yalla_fl_head( 'teachers', yalla_fl_btn( yalla_fl_opt( 'teachers_btn' ), yalla_fl_url( '', 'teachers' ), 'line' ) ); ?>
		<div class="fl-slider fl-rv d1" id="fl-t-slider" data-fl-slider tabindex="0" role="region" aria-label="<?php esc_attr_e( 'Teachers', 'yalla' ); ?>">
			<?php array_map( 'yalla_fl_teacher', $yalla_ids ); ?>
		</div>
	</div>
</section>
