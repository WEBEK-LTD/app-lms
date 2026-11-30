<?php
/**
 * Fallback listing.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

get_header(
	null,
	array(
		'head'  => 'page',
		'title' => is_archive() ? wp_strip_all_tags( get_the_archive_title() ) : get_bloginfo( 'name' ),
		'lead'  => is_archive() ? wp_strip_all_tags( get_the_archive_description() ) : get_bloginfo( 'description' ),
		'size'  => 'md',
	)
);
?>
<div class="yl-wrap yl-sec-sm">
	<?php if ( have_posts() ) : ?>
	<div class="yl-grid g3">
		<?php
		while ( have_posts() ) {
			the_post();
			get_template_part( 'template-parts/cards/post', null, array( 'id' => get_the_ID() ) );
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
