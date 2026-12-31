<?php
/**
 * Front page: popular courses (a scrolling row with arrows in Academy, a
 * four-column grid in Noir). $args (from the Elementor widget) can set the
 * texts, the layout ('scroller' or 'grid'), the columns and the course ids.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_noir = 'noir' === yalla_theme_base_style();
$yalla_a    = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'layout'  => '',
		'ids'     => null,
		'columns' => 4,
		'band'    => ! $yalla_noir,
		'excerpt' => ! $yalla_noir,
		'eyebrow' => yalla_theme_copy( 'courses_eyebrow' ),
		'title'   => yalla_theme_copy( 'courses_title' ),
		'button'  => __( 'All courses', 'yalla' ),
		'hid'     => 'yl-h-courses',
	)
);
$yalla_grid = 'grid' === $yalla_a['layout'] || ( 'scroller' !== $yalla_a['layout'] && $yalla_noir );
$yalla_ids  = is_array( $yalla_a['ids'] ) ? $yalla_a['ids'] : yalla_theme_popular_courses( $yalla_noir ? 4 : 8 );
if ( ! $yalla_ids ) {
	return;
}
yalla_theme_prime_courses( $yalla_ids );
$yalla_cols    = (int) min( 4, max( 2, (int) $yalla_a['columns'] ) );
$yalla_all     = yalla_theme_courses_url();
$yalla_actions = $yalla_grid
	? ( $yalla_a['button'] && $yalla_all ? yalla_theme_button( $yalla_a['button'], $yalla_all, 'is-soft is-sm', 'arrow-right' ) : '' )
	: '<div class="yl-row" data-yl-scroller-nav><button class="yl-arrbtn" type="button" data-yl-prev aria-label="' . esc_attr__( 'Previous courses', 'yalla' ) . '">' . yalla_theme_icon( 'arrow-left', 16, 'yl-flip' ) . '</button><button class="yl-arrbtn" type="button" data-yl-next aria-label="' . esc_attr__( 'Next courses', 'yalla' ) . '">' . yalla_theme_icon( 'arrow-right', 16, 'yl-flip' ) . '</button></div>';
?>
<section class="yl-sec yl-home-courses<?php echo $yalla_a['band'] ? ' yl-band' : ''; ?>" aria-labelledby="<?php echo esc_attr( $yalla_a['hid'] ); ?>">
	<div class="yl-wrap">
		<?php
		yalla_theme_section_head(
			array(
				'id'      => $yalla_a['hid'],
				'eyebrow' => $yalla_a['eyebrow'],
				'title'   => $yalla_a['title'],
				'actions' => $yalla_actions,
			)
		);
		?>
		<div class="<?php echo $yalla_grid ? 'yl-grid g' . (int) $yalla_cols : 'yl-scroller'; ?>" data-yl-scroller>
			<?php
			foreach ( $yalla_ids as $yalla_id ) {
				get_template_part(
					'template-parts/cards/course',
					null,
					array(
						'id'      => (int) $yalla_id,
						'excerpt' => (bool) $yalla_a['excerpt'],
					)
				);
			}
			?>
		</div>
	</div>
</section>
