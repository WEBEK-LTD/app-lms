<?php
/**
 * Front page: popular courses (a scrolling row with arrows in Academy, a
 * four-column grid in Noir).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_noir = 'noir' === yalla_theme_style();
$yalla_ids  = yalla_theme_popular_courses( $yalla_noir ? 4 : 8 );
if ( ! $yalla_ids ) {
	return;
}
$yalla_actions = $yalla_noir
	? yalla_theme_button( __( 'All courses', 'yalla' ), yalla_theme_courses_url(), 'is-soft is-sm', 'arrow-right' )
	: '<div class="yl-row" data-yl-scroller-nav><button class="yl-arrbtn" type="button" data-yl-prev aria-label="' . esc_attr__( 'Previous courses', 'yalla' ) . '">' . yalla_theme_icon( 'arrow-left', 16, 'yl-flip' ) . '</button><button class="yl-arrbtn" type="button" data-yl-next aria-label="' . esc_attr__( 'Next courses', 'yalla' ) . '">' . yalla_theme_icon( 'arrow-right', 16, 'yl-flip' ) . '</button></div>';
?>
<section class="yl-sec yl-home-courses<?php echo $yalla_noir ? '' : ' yl-band'; ?>" aria-labelledby="yl-h-courses">
	<div class="yl-wrap">
		<?php
		yalla_theme_section_head(
			array(
				'id'      => 'yl-h-courses',
				'eyebrow' => yalla_theme_copy( 'courses_eyebrow' ),
				'title'   => yalla_theme_copy( 'courses_title' ),
				'actions' => $yalla_actions,
			)
		);
		?>
		<div class="<?php echo $yalla_noir ? 'yl-grid g4' : 'yl-scroller'; ?>" data-yl-scroller>
			<?php
			foreach ( $yalla_ids as $yalla_id ) {
				get_template_part(
					'template-parts/cards/course',
					null,
					array(
						'id'      => $yalla_id,
						'excerpt' => ! $yalla_noir,
					)
				);
			}
			?>
		</div>
	</div>
</section>
