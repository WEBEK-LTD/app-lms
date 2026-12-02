<?php
/**
 * Journal (blog index).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

yalla_ac_header_mode( 'shell' );
get_header();

$yalla_ac_paged    = max( 1, (int) get_query_var( 'paged' ) );
$yalla_ac_featured = null;
if ( 1 === $yalla_ac_paged && have_posts() ) {
	$yalla_ac_sticky = get_option( 'sticky_posts' );
	if ( $yalla_ac_sticky ) {
		$yalla_ac_featured = get_post( $yalla_ac_sticky[0] );
	} else {
		the_post();
		$yalla_ac_featured = get_post();
	}
}

ob_start();
get_search_form();
$yalla_ac_search = ob_get_clean();

ob_start();
yalla_ac_part( 'template-parts/blog-cats' );
if ( $yalla_ac_featured ) {
	yalla_ac_part( 'template-parts/post-featured', null, array( 'post' => $yalla_ac_featured ) );
}
$yalla_ac_after = ob_get_clean();

yalla_ac_hero(
	array(
		'kicker'    => yalla_ac_opt( 'blog_kicker' ),
		'title'     => is_home() && ! is_front_page() ? yalla_ac_opt( 'blog_title' ) : yalla_ac_opt( 'blog_title' ),
		'highlight' => yalla_ac_opt( 'blog_highlight' ),
		'crumbs'    => false,
		'extra'     => $yalla_ac_search,
		'after'     => $yalla_ac_after,
		'class'     => 'yac-hero-page--blog' . ( $yalla_ac_featured ? ' has-featured' : '' ),
	)
);
?>
<section class="wrap yac-blog<?php echo $yalla_ac_featured ? ' yac-blog--after-featured' : ''; ?>">
	<div class="yac-sechead">
		<h2 class="yac-h2"><?php esc_html_e( 'Latest articles', 'yalla' ); ?></h2>
		<span class="yac-muted"><?php echo esc_html( sprintf( /* translators: %s: number of articles */ _n( '%s article', '%s articles', (int) wp_count_posts()->publish, 'yalla' ), number_format_i18n( (int) wp_count_posts()->publish ) ) ); ?></span>
	</div>
	<?php
	$yalla_ac_i = 0;
	if ( have_posts() ) :
		echo '<div class="yac-grid3">';
		while ( have_posts() ) :
			the_post();
			if ( $yalla_ac_featured && get_the_ID() === $yalla_ac_featured->ID ) {
				continue;
			}
			yalla_ac_part( 'template-parts/post-card' );
			++$yalla_ac_i;
			if ( 3 === $yalla_ac_i ) {
				echo '</div>';
				yalla_ac_part( 'template-parts/newsletter' );
				echo '<div class="yac-grid3">';
			}
		endwhile;
		echo '</div>';
	else :
		echo '<p class="yac-empty">' . esc_html__( 'No articles yet.', 'yalla' ) . '</p>';
	endif;

	the_posts_pagination(
		array(
			'mid_size'  => 1,
			'prev_text' => yalla_ac_icon( 'arrow-l', 16 ) . '<span class="screen-reader-text">' . esc_html__( 'Previous', 'yalla' ) . '</span>',
			'next_text' => yalla_ac_icon( 'arrow', 16 ) . '<span class="screen-reader-text">' . esc_html__( 'Next', 'yalla' ) . '</span>',
			'class'     => 'yac-pagination',
		)
	);
	?>
</section>
<?php
get_footer();
