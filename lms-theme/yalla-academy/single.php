<?php
/**
 * Single article (and generic single fallback).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( 'post' !== get_post_type() ) {
	yalla_ac_part( 'page' );
	return;
}

yalla_ac_header_mode( 'shell' );
get_header();

while ( have_posts() ) :
	the_post();
	$yalla_ac_id      = get_the_ID();
	$yalla_ac_article = yalla_ac_article_content();
	$yalla_ac_cat     = yalla_ac_primary_category();
	$yalla_ac_show    = function ( $key, $fallback = true ) use ( $yalla_ac_id ) {
		return yalla_ac_article_flag( $yalla_ac_id, $key, $fallback );
	};

	if ( $yalla_ac_show( 'progress' ) ) {
		echo '<div class="yac-progress" aria-hidden="true"><span></span></div>';
	}

	ob_start();
	?>
	<div class="yac-meta yac-meta--light">
		<?php if ( $yalla_ac_cat ) : ?>
			<a class="yac-tag yac-tag--white" href="<?php echo esc_url( get_category_link( $yalla_ac_cat ) ); ?>"><?php echo esc_html( $yalla_ac_cat->name ); ?></a>
		<?php endif; ?>
		<span class="yac-tag yac-tag--outline"><?php echo esc_html( sprintf( /* translators: %d: minutes */ __( '%d min read', 'yalla' ), yalla_ac_reading_time() ) ); ?></span>
	</div>
	<?php
	$yalla_ac_before_title = ob_get_clean();

	ob_start();
	?>
	<div class="yac-byline">
		<?php echo get_avatar( get_the_author_meta( 'ID' ), 44, '', '', array( 'class' => 'yac-byline__avatar' ) ); ?>
		<span>
			<strong><?php the_author(); ?></strong>
			<?php esc_html_e( 'Published', 'yalla' ); ?> <time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time>
			<?php if ( $yalla_ac_show( 'updated' ) && get_the_modified_time( 'U' ) > get_the_time( 'U' ) + DAY_IN_SECONDS ) : ?>
				· <?php esc_html_e( 'Updated', 'yalla' ); ?> <time datetime="<?php echo esc_attr( get_the_modified_date( 'c' ) ); ?>"><?php echo esc_html( get_the_modified_date() ); ?></time>
			<?php endif; ?>
		</span>
	</div>
	<?php
	$yalla_ac_byline = ob_get_clean();
	?>
	<section class="yac-hero-page yac-hero-page--article<?php echo has_post_thumbnail() ? '' : ' yac-hero-page--nocover'; ?> wrap">
		<?php yalla_ac_breadcrumbs(); ?>
		<?php echo $yalla_ac_before_title; // phpcs:ignore WordPress.Security.EscapeOutput ?>
		<h1 class="yac-hero-page__title"><?php the_title(); ?></h1>
		<?php if ( has_excerpt() ) : ?>
			<p class="yac-hero-page__text"><?php echo esc_html( get_the_excerpt() ); ?></p>
		<?php endif; ?>
		<?php echo $yalla_ac_byline; // phpcs:ignore WordPress.Security.EscapeOutput ?>
	</section>
	<?php yalla_ac_shell_close(); ?>

	<?php if ( has_post_thumbnail() ) : ?>
		<figure class="wrap yac-article-cover">
			<?php
			the_post_thumbnail(
				'yac-wide',
				array(
					'loading'       => 'eager',
					'fetchpriority' => 'high',
				)
			);
			?>
			<?php if ( get_the_post_thumbnail_caption() ) : ?>
				<figcaption><?php the_post_thumbnail_caption(); ?></figcaption>
			<?php endif; ?>
		</figure>
	<?php endif; ?>

	<div class="wrap yac-article">
		<aside class="yac-article__toc">
			<?php if ( $yalla_ac_show( 'toc' ) && count( $yalla_ac_article['toc'] ) > 1 ) : ?>
				<p class="yac-article__label"><?php esc_html_e( 'On this page', 'yalla' ); ?></p>
				<nav class="yac-toc" aria-label="<?php esc_attr_e( 'Table of contents', 'yalla' ); ?>">
					<ol>
						<?php foreach ( $yalla_ac_article['toc'] as $yalla_ac_h ) : ?>
							<li class="yac-toc__l<?php echo (int) $yalla_ac_h['level']; ?>"><a href="#<?php echo esc_attr( $yalla_ac_h['id'] ); ?>"><?php echo esc_html( $yalla_ac_h['text'] ); ?></a></li>
						<?php endforeach; ?>
					</ol>
				</nav>
			<?php endif; ?>
			<?php yalla_ac_part( 'template-parts/article-promo' ); ?>
		</aside>

		<article id="post-<?php the_ID(); ?>" <?php post_class( 'yac-prose entry-content' ); ?>>
			<?php
			echo $yalla_ac_article['html']; // phpcs:ignore WordPress.Security.EscapeOutput -- filtered post content.
			wp_link_pages();

			$yalla_ac_tags = get_the_tags();
			if ( $yalla_ac_tags ) {
				echo '<div class="yac-article__tags">';
				foreach ( $yalla_ac_tags as $yalla_ac_tag ) {
					echo '<a class="yac-tag yac-tag--soft" href="' . esc_url( get_tag_link( $yalla_ac_tag ) ) . '" rel="tag">#' . esc_html( $yalla_ac_tag->name ) . '</a>';
				}
				echo '</div>';
			}
			?>
			<div class="yac-authorbox">
				<?php echo get_avatar( get_the_author_meta( 'ID' ), 60 ); ?>
				<div>
					<p class="yac-authorbox__name"><?php the_author(); ?></p>
					<?php if ( get_the_author_meta( 'description' ) ) : ?>
						<p><?php echo esc_html( get_the_author_meta( 'description' ) ); ?></p>
					<?php endif; ?>
				</div>
			</div>
			<?php
			if ( comments_open() || get_comments_number() ) {
				comments_template();
			}
			?>
		</article>

		<aside class="yac-article__share" aria-label="<?php esc_attr_e( 'Share this article', 'yalla' ); ?>">
			<?php yalla_ac_part( 'template-parts/share' ); ?>
		</aside>
	</div>

	<?php
	$yalla_ac_related = yalla_ac_related_posts( $yalla_ac_id, 3 );
	if ( $yalla_ac_related ) :
		?>
		<section class="yac-related">
			<div class="wrap">
				<div class="yac-sechead">
					<h2 class="yac-h2"><?php esc_html_e( 'Keep reading.', 'yalla' ); ?></h2>
					<?php $yalla_ac_blog = (int) get_option( 'page_for_posts' ); ?>
					<a class="yac-link" href="<?php echo esc_url( $yalla_ac_blog ? get_permalink( $yalla_ac_blog ) : home_url( '/' ) ); ?>"><?php esc_html_e( 'All articles', 'yalla' ); ?> <?php echo yalla_ac_icon( 'arrow', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
				</div>
				<div class="yac-grid3">
					<?php
					foreach ( $yalla_ac_related as $yalla_ac_rp ) {
						yalla_ac_part( 'template-parts/post-card', null, array( 'post' => $yalla_ac_rp ) );
					}
					?>
				</div>
			</div>
		</section>
		<?php
	endif;
endwhile;

get_footer();
