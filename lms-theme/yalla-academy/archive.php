<?php
/**
 * Archives (categories, tags, authors, dates).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

yalla_ac_header_mode( 'shell' );
get_header();

ob_start();
yalla_ac_part( 'template-parts/blog-cats' );
$yalla_ac_after = ob_get_clean();

yalla_ac_hero(
	array(
		'kicker' => yalla_ac_opt( 'blog_kicker' ),
		'title'  => wp_strip_all_tags( get_the_archive_title() ),
		'text'   => get_the_archive_description(),
		'after'  => ( is_category() || is_tag() ) ? $yalla_ac_after : '',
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
		<?php
		the_posts_pagination(
			array(
				'mid_size'  => 1,
				'prev_text' => yalla_ac_icon( 'arrow-l', 16 ) . '<span class="screen-reader-text">' . esc_html__( 'Previous', 'yalla' ) . '</span>',
				'next_text' => yalla_ac_icon( 'arrow', 16 ) . '<span class="screen-reader-text">' . esc_html__( 'Next', 'yalla' ) . '</span>',
				'class'     => 'yac-pagination',
			)
		);
		?>
	<?php else : ?>
		<p class="yac-empty"><?php esc_html_e( 'Nothing here yet.', 'yalla' ); ?></p>
	<?php endif; ?>
</section>
<?php
get_footer();
