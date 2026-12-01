<?php
/**
 * Front page: testimonials from approved course reviews. $args (from the
 * Elementor widget) can set the texts, how many reviews and the lowest rating.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a       = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'count'   => 3,
		'min'     => 4,
		'eyebrow' => yalla_theme_copy( 'testimonials_eyebrow' ),
		'title'   => yalla_theme_copy( 'testimonials_title' ),
		'hid'     => 'yl-h-quotes',
	)
);
$yalla_reviews = yalla_theme_reviews( max( 1, (int) $yalla_a['count'] ), max( 1, min( 5, (int) $yalla_a['min'] ) ) );
if ( ! $yalla_reviews ) {
	return;
}
?>
<section class="yl-sec yl-wrap yl-home-quotes" aria-labelledby="<?php echo esc_attr( $yalla_a['hid'] ); ?>">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => $yalla_a['hid'],
			'eyebrow' => $yalla_a['eyebrow'],
			'title'   => $yalla_a['title'],
		)
	);
	?>
	<div class="yl-grid g3">
		<?php
		foreach ( $yalla_reviews as $yalla_r ) {
			get_template_part( 'template-parts/cards/review', null, array( 'review' => $yalla_r ) );
		}
		?>
	</div>
</section>
