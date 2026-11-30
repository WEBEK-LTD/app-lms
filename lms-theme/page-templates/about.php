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
$yalla_n       = yalla_theme_numbers();
$yalla_courses = yalla_theme_courses_url();
$yalla_contact = yalla_theme_template_url( 'page-templates/contact.php' );
ob_start();
?>
<p class="yl-lead"><?php echo esc_html( has_excerpt() ? get_the_excerpt() : get_bloginfo( 'description' ) ); ?></p>
<div class="yl-row yl-hero-btns">
	<?php
	if ( $yalla_courses ) {
		echo yalla_theme_button( __( 'Explore courses', 'yalla' ), $yalla_courses, 'is-cta', 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
	}
	if ( $yalla_contact ) {
		echo yalla_theme_button( __( 'Get in touch', 'yalla' ), $yalla_contact, 'is-ghost' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
	}
	?>
</div>
<?php
$yalla_aside = ob_get_clean();
ob_start();
$yalla_imgs = array();
if ( has_post_thumbnail() ) {
	$yalla_imgs[] = get_post_thumbnail_id();
}
foreach ( get_attached_media( 'image', get_the_ID() ) as $yalla_att ) {
	if ( count( $yalla_imgs ) < 3 && ! in_array( $yalla_att->ID, $yalla_imgs, true ) ) {
		$yalla_imgs[] = $yalla_att->ID;
	}
}
?>
<div class="yl-mosaic">
	<?php for ( $yalla_i = 0; $yalla_i < 3; $yalla_i++ ) : ?>
	<div class="yl-media yl-mosaic-<?php echo (int) $yalla_i; ?><?php echo isset( $yalla_imgs[ $yalla_i ] ) ? '' : ' yl-tone t' . (int) ( $yalla_i + 1 ); ?>">
		<?php
		if ( isset( $yalla_imgs[ $yalla_i ] ) ) {
			echo wp_get_attachment_image( $yalla_imgs[ $yalla_i ], 0 === $yalla_i ? 'yalla-wide' : 'yalla-card', false, array( 'alt' => '' ) );
		}
		?>
	</div>
	<?php endfor; ?>
</div>
<?php
$yalla_below = ob_get_clean();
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
	<?php if ( $yalla_n['courses'] ) : ?>
	<section class="yl-sec" aria-labelledby="yl-h-num">
		<?php
		yalla_theme_section_head(
			array(
				'id'      => 'yl-h-num',
				'eyebrow' => __( 'In numbers', 'yalla' ),
				'title'   => __( 'The academy {today.}', 'yalla' ),
			)
		);
		?>
		<dl class="yl-numbers yl-panel-card">
			<?php foreach ( yalla_theme_hero_stats() as $yalla_s ) : ?>
			<div><dt><?php echo esc_html( $yalla_s[1] ); ?></dt><dd><?php echo esc_html( $yalla_s[0] ); ?></dd></div>
			<?php endforeach; ?>
			<?php if ( $yalla_n['instructors'] ) : ?>
			<div><dt><?php esc_html_e( 'Instructors', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( $yalla_n['instructors'] ) ); ?></dd></div>
			<?php endif; ?>
		</dl>
	</section>
	<?php endif; ?>
</div>
<?php get_template_part( 'template-parts/home/instructors' ); ?>
<?php
get_footer();
