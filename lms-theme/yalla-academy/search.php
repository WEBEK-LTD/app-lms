<?php
/**
 * Search results.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

yalla_ac_header_mode( 'shell' );
get_header();

ob_start();
get_search_form();
$yalla_ac_form = ob_get_clean();

global $wp_query;
yalla_ac_hero(
	array(
		'kicker' => __( 'SEARCH', 'yalla' ),
		/* translators: %s: query */
		'title'  => sprintf( /* translators: %s: search words */ __( 'Results for “%s”', 'yalla' ), get_search_query() ),
		'text'   => sprintf( /* translators: %s: number of results */ _n( '%s result', '%s results', (int) $wp_query->found_posts, 'yalla' ), number_format_i18n( (int) $wp_query->found_posts ) ),
		'extra'  => $yalla_ac_form,
		'crumbs' => false,
		'class'  => 'yac-hero-page--blog',
	)
);
?>
<section class="wrap yac-blog">
	<?php if ( have_posts() ) : ?>
		<div class="yac-grid3">
			<?php
			while ( have_posts() ) {
				the_post();
				yalla_ac_part( 'template-parts/post-card' );
			}
			?>
		</div>
		<?php the_posts_pagination( array( 'class' => 'yac-pagination' ) ); ?>
	<?php else : ?>
		<p class="yac-empty"><?php esc_html_e( 'No articles matched your search. Try a different word.', 'yalla' ); ?></p>
	<?php endif; ?>
</section>
<?php
get_footer();
