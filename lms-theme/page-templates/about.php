<?php
/**
 * Template Name: About
 *
 * Intro with images, the page content (story, values — see the Yalla block
 * patterns), the academy in numbers, the team and a closing call to action.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
$yalla_courses = yalla_theme_courses_url();
$yalla_contact = yalla_theme_template_url( 'page-templates/contact.php' );
$yalla_aside   = yalla_theme_head_aside(
	has_excerpt() ? get_the_excerpt() : get_bloginfo( 'description' ),
	array(
		array( __( 'Explore courses', 'yalla' ), $yalla_courses, 'is-cta', 'arrow' ),
		array( __( 'Get in touch', 'yalla' ), $yalla_contact, 'is-ghost', '' ),
	)
);
$yalla_imgs    = array();
if ( has_post_thumbnail() ) {
	$yalla_imgs[] = get_post_thumbnail_id();
}
foreach ( get_attached_media( 'image', get_the_ID() ) as $yalla_att ) {
	if ( count( $yalla_imgs ) < 3 && ! in_array( $yalla_att->ID, $yalla_imgs, true ) ) {
		$yalla_imgs[] = $yalla_att->ID;
	}
}
$yalla_below = yalla_theme_mosaic( $yalla_imgs );
get_header(
	null,
	array(
		'head'    => 'page',
		'crumbs'  => array( array( get_the_title(), '' ) ),
		'eyebrow' => __( 'About us', 'yalla' ),
		'title'   => get_theme_mod( 'yalla_about_title', '' ) ? get_theme_mod( 'yalla_about_title', '' ) : get_the_title(),
		'aside'   => $yalla_aside,
		'below'   => $yalla_below,
	)
);
?>
<div class="yl-wrap">
	<?php if ( get_the_content() ) : ?>
	<div class="yl-sec yl-prose yl-entry yl-about-content"><?php the_content(); ?></div>
	<?php endif; ?>
</div>
<?php get_template_part( 'template-parts/page/numbers' ); ?>
<?php get_template_part( 'template-parts/home/instructors' ); ?>
<?php
get_footer();
