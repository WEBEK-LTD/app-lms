<?php
/**
 * Journal (posts page) and post archives: a featured story in the head,
 * category pills, the grid and the newsletter.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_blog  = (int) get_option( 'page_for_posts' );
$yalla_paged = max( 1, (int) get_query_var( 'paged' ) );
$yalla_arch  = is_archive();
$yalla_title = $yalla_arch ? wp_strip_all_tags( get_the_archive_title() ) : ( $yalla_blog ? get_the_title( $yalla_blog ) : __( 'Journal', 'yalla' ) );
$yalla_lead  = $yalla_arch ? wp_strip_all_tags( get_the_archive_description() ) : ( $yalla_blog && has_excerpt( $yalla_blog ) ? get_the_excerpt( $yalla_blog ) : __( 'Essays, guides and notes from the people who teach here.', 'yalla' ) );
$yalla_feat  = 0;
if ( ! $yalla_arch && 1 === $yalla_paged ) {
	$yalla_sticky = array_map( 'intval', (array) get_option( 'sticky_posts' ) );
	$yalla_feat   = $yalla_sticky ? $yalla_sticky[0] : 0;
	if ( ! $yalla_feat && have_posts() ) {
		$yalla_feat = (int) $GLOBALS['wp_query']->posts[0]->ID;
	}
}
get_header(
	null,
	array(
		'head'     => 'blog',
		'title'    => $yalla_title,
		'lead'     => $yalla_lead,
		'featured' => $yalla_feat,
		'eyebrow'  => $yalla_arch ? __( 'Journal', 'yalla' ) : get_bloginfo( 'name' ),
	)
);
$yalla_cats = get_categories(
	array(
		'hide_empty' => true,
		'number'     => 8,
		'orderby'    => 'count',
		'order'      => 'DESC',
	)
);
$yalla_all  = $yalla_blog ? get_permalink( $yalla_blog ) : home_url( '/' );
?>
<div class="yl-wrap yl-sec-sm yl-journal">
	<div class="yl-bar-row">
		<?php if ( count( $yalla_cats ) > 1 ) : ?>
		<nav class="yl-pills is-light" aria-label="<?php esc_attr_e( 'Categories', 'yalla' ); ?>">
			<a href="<?php echo esc_url( $yalla_all ); ?>"<?php echo is_category() ? '' : ' class="on" aria-current="page"'; ?>><?php esc_html_e( 'All', 'yalla' ); ?></a>
			<?php foreach ( $yalla_cats as $yalla_c ) : ?>
			<a href="<?php echo esc_url( get_category_link( $yalla_c ) ); ?>"<?php echo is_category( $yalla_c->term_id ) ? ' class="on" aria-current="page"' : ''; ?>><?php echo esc_html( $yalla_c->name ); ?> <small><?php echo esc_html( yalla_theme_num( $yalla_c->count ) ); ?></small></a>
			<?php endforeach; ?>
		</nav>
		<?php endif; ?>
		<?php get_search_form( array( 'placeholder' => __( 'Search articles', 'yalla' ) ) ); ?>
	</div>
	<?php if ( have_posts() ) : ?>
	<div class="yl-grid g3">
		<?php
		while ( have_posts() ) {
			the_post();
			if ( get_the_ID() === $yalla_feat ) {
				continue;
			}
			get_template_part( 'template-parts/cards/post', null, array( 'id' => get_the_ID() ) );
		}
		?>
	</div>
		<?php yalla_theme_pagination(); ?>
	<?php else : ?>
		<?php get_template_part( 'template-parts/empty' ); ?>
	<?php endif; ?>
	<?php get_template_part( 'template-parts/home/newsletter' ); ?>
</div>
<?php
get_footer();
