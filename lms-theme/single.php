<?php
/**
 * Single post: centred head with the cover image, contents on the side,
 * share links, author and related reading.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
$yalla_id   = get_the_ID();
$yalla_blog = (int) get_option( 'page_for_posts' );
$yalla_cat  = get_the_category();
$yalla_cr   = array();
if ( $yalla_blog ) {
	$yalla_cr[] = array( get_the_title( $yalla_blog ), get_permalink( $yalla_blog ) );
}
if ( $yalla_cat ) {
	$yalla_cr[] = array( $yalla_cat[0]->name, get_category_link( $yalla_cat[0] ) );
}
$yalla_cr[] = array( get_the_title(), '' );
get_header(
	null,
	array(
		'head'   => 'post',
		'crumbs' => $yalla_cr,
	)
);
$yalla_toc = yalla_theme_toc( $yalla_id );
$yalla_au  = (int) get_post_field( 'post_author', $yalla_id );
?>
<div class="yl-wrap yl-article<?php echo has_post_thumbnail() ? ' has-cover' : ''; ?>">
	<aside class="yl-article-toc">
		<?php if ( count( $yalla_toc ) > 1 ) : ?>
		<nav aria-labelledby="yl-toc-h">
			<p class="yl-eb" id="yl-toc-h"><?php esc_html_e( 'In this article', 'yalla' ); ?></p>
			<ol>
				<?php foreach ( $yalla_toc as $yalla_t ) : ?>
				<li><a href="#<?php echo esc_attr( $yalla_t['id'] ); ?>"><?php echo esc_html( $yalla_t['text'] ); ?></a></li>
				<?php endforeach; ?>
			</ol>
		</nav>
		<?php endif; ?>
	</aside>
	<article id="post-<?php the_ID(); ?>" <?php post_class( 'yl-article-main' ); ?>>
		<div class="yl-prose yl-entry">
			<?php
			the_content();
			wp_link_pages(
				array(
					'before' => '<nav class="yl-pager">',
					'after'  => '</nav>',
				)
			);
			?>
		</div>
		<?php
		$yalla_tags = get_the_tags();
		if ( $yalla_tags ) :
			?>
		<ul class="yl-tags">
			<?php foreach ( $yalla_tags as $yalla_t ) : ?>
			<li><a class="yl-chip" href="<?php echo esc_url( get_tag_link( $yalla_t ) ); ?>"><?php echo esc_html( $yalla_t->name ); ?></a></li>
			<?php endforeach; ?>
		</ul>
		<?php endif; ?>
		<div class="yl-sharebar yl-card"><b><?php esc_html_e( 'Share this article', 'yalla' ); ?></b><?php yalla_theme_share( $yalla_id ); ?></div>
		<?php if ( get_the_author_meta( 'display_name', $yalla_au ) ) : ?>
		<div class="yl-author yl-card">
			<?php echo yalla_theme_person_photo( $yalla_au, 'yl-author-img', 'thumbnail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<div class="yl-grow">
				<p class="yl-eb"><?php esc_html_e( 'About the author', 'yalla' ); ?></p>
				<h2 class="yl-h4"><?php echo esc_html( get_the_author_meta( 'display_name', $yalla_au ) ); ?></h2>
				<?php if ( get_the_author_meta( 'description', $yalla_au ) ) : ?>
				<p class="yl-mut"><?php echo esc_html( get_the_author_meta( 'description', $yalla_au ) ); ?></p>
				<?php endif; ?>
			</div>
			<?php echo yalla_theme_button( __( 'All articles', 'yalla' ), get_author_posts_url( $yalla_au ), 'is-line is-sm' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</div>
		<?php endif; ?>
		<?php
		if ( comments_open() || get_comments_number() ) {
			comments_template();
		}
		?>
	</article>
	<aside class="yl-article-share" aria-label="<?php esc_attr_e( 'Share', 'yalla' ); ?>">
		<p class="yl-eb"><?php esc_html_e( 'Share', 'yalla' ); ?></p>
		<?php yalla_theme_share( $yalla_id ); ?>
	</aside>
</div>
<?php
$yalla_rel = yalla_theme_related_posts( $yalla_id, 3 );
if ( $yalla_rel ) :
	?>
<section class="yl-sec yl-wrap" aria-labelledby="yl-h-rel">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => 'yl-h-rel',
			'eyebrow' => __( 'Keep reading', 'yalla' ),
			'title'   => __( 'More from {the journal.}', 'yalla' ),
			'actions' => $yalla_blog ? yalla_theme_button( __( 'Back to the journal', 'yalla' ), get_permalink( $yalla_blog ), 'is-line is-sm' ) : '',
		)
	);
	?>
	<div class="yl-grid g3">
		<?php
		foreach ( $yalla_rel as $yalla_r ) {
			get_template_part( 'template-parts/cards/post', null, array( 'id' => $yalla_r ) );
		}
		?>
	</div>
</section>
	<?php
endif;
get_footer();
