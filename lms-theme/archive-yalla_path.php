<?php
/**
 * All learning paths.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

get_header(
	null,
	array(
		'head'    => 'page',
		'crumbs'  => array( array( __( 'Learning paths', 'yalla' ), '' ) ),
		'eyebrow' => __( 'Learning paths', 'yalla' ),
		'title'   => __( 'One goal. {Clear steps.}', 'yalla' ),
		'lead'    => __( 'Curated sequences of courses with one final exam and one certificate.', 'yalla' ),
	)
);
?>
<div class="yl-wrap yl-sec-sm">
	<?php if ( have_posts() ) : ?>
	<div class="yl-grid g3">
		<?php
		while ( have_posts() ) {
			the_post();
			get_template_part( 'template-parts/cards/path', null, array( 'id' => get_the_ID() ) );
		}
		?>
	</div>
		<?php yalla_theme_pagination(); ?>
	<?php else : ?>
		<?php get_template_part( 'template-parts/empty' ); ?>
	<?php endif; ?>
</div>
<?php
get_footer();
