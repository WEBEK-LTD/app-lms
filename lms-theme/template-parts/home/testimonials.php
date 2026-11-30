<?php
/**
 * Front page: testimonials from approved course reviews.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_reviews = yalla_theme_reviews( 3 );
if ( ! $yalla_reviews ) {
	return;
}
?>
<section class="yl-sec yl-wrap yl-home-quotes" aria-labelledby="yl-h-quotes">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => 'yl-h-quotes',
			'eyebrow' => yalla_theme_copy( 'testimonials_eyebrow' ),
			'title'   => yalla_theme_copy( 'testimonials_title' ),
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
