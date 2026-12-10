<?php
/**
 * A journal story: header, photo, text at reading width with a drop cap,
 * tags, sharing, related stories and comments.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$built = yf_layout_has_builder( get_the_ID() );
$url   = get_permalink();
$title = wp_strip_all_tags( get_the_title() );
?>
<article id="post-<?php the_ID(); ?>" <?php post_class( 'yf-story' ); ?>>
	<header class="yf-story__head yf-wrap yf-wrap--narrow">
		<?php echo yf_layout_breadcrumbs(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php echo yf_layout_post_eyebrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<h1 class="yf-story__title yf-display"><?php echo yf_layout_title_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent(). ?></h1>
		<?php if ( has_excerpt() ) : ?>
			<p class="yf-lead yf-story__lead"><?php echo esc_html( wp_strip_all_tags( get_the_excerpt() ) ); ?></p>
		<?php endif; ?>
		<?php echo yf_layout_post_meta( null, true ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</header>

	<?php if ( has_post_thumbnail() && ! $built ) : ?>
		<figure class="yf-story__media yf-wrap">
			<?php
			the_post_thumbnail(
				'yf-wide',
				array(
					'loading'       => 'eager',
					'fetchpriority' => 'high',
					'sizes'         => '(min-width: 1320px) 1240px, 94vw',
				)
			);
			$cap = get_the_post_thumbnail_caption();
			if ( $cap ) {
				echo '<figcaption>' . esc_html( $cap ) . '</figcaption>';
			}
			?>
		</figure>
	<?php endif; ?>

	<div class="<?php echo $built ? 'yf-built-content' : 'yf-prose yf-prose--story yf-wrap yf-wrap--narrow'; ?>">
		<?php
		the_content();
		wp_link_pages(
			array(
				'before' => '<nav class="yf-pager yf-pager--inline" aria-label="' . esc_attr__( 'Pages of this story', 'yalla-flora' ) . '"><span>' . esc_html__( 'Pages:', 'yalla-flora' ) . '</span>',
				'after'  => '</nav>',
			)
		);
		?>
	</div>

	<footer class="yf-story__foot yf-wrap yf-wrap--narrow">
		<?php echo yf_stem(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php
		$tags = get_the_tags();
		if ( $tags ) :
			?>
			<ul class="yf-chips" aria-label="<?php esc_attr_e( 'Tags', 'yalla-flora' ); ?>">
				<?php foreach ( $tags as $t ) : ?>
					<li><a class="yf-chip" href="<?php echo esc_url( get_tag_link( $t ) ); ?>"><?php echo esc_html( $t->name ); ?></a></li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>
		<div class="yf-share">
			<span class="yf-eyebrow"><?php esc_html_e( 'Share this story', 'yalla-flora' ); ?></span>
			<a class="yf-icon-btn" href="<?php echo esc_url( 'https://wa.me/?text=' . rawurlencode( $title . ' ' . $url ) ); ?>" target="_blank" rel="noopener" aria-label="WhatsApp"><?php yf_e_icon( 'social-whatsapp', 18 ); ?></a>
			<a class="yf-icon-btn" href="<?php echo esc_url( 'https://www.facebook.com/sharer/sharer.php?u=' . rawurlencode( $url ) ); ?>" target="_blank" rel="noopener" aria-label="Facebook"><?php yf_e_icon( 'social-facebook', 18 ); ?></a>
			<a class="yf-icon-btn" href="<?php echo esc_url( 'https://pinterest.com/pin/create/button/?url=' . rawurlencode( $url ) . '&description=' . rawurlencode( $title ) ); ?>" target="_blank" rel="noopener" aria-label="Pinterest"><?php yf_e_icon( 'social-pinterest', 18 ); ?></a>
			<button type="button" class="yf-icon-btn" data-yf-copy="<?php echo esc_url( $url ); ?>" data-yf-copied="<?php esc_attr_e( 'Link copied', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Copy the link', 'yalla-flora' ); ?>"><?php yf_e_icon( 'link', 18 ); ?></button>
		</div>
	</footer>
</article>

<?php
$related = yf_layout_related_posts( get_the_ID(), 3 );
if ( $related ) :
	?>
	<section class="yf-section yf-section--paper2 yf-related" aria-labelledby="yf-related-title">
		<div class="yf-wrap">
			<div class="yf-head">
				<p class="yf-eyebrow"><span class="yf-eyebrow__no"><?php esc_html_e( 'Keep reading', 'yalla-flora' ); ?></span></p>
				<h2 class="yf-h2" id="yf-related-title"><?php echo yf_accent( __( 'More from the {journal}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></h2>
			</div>
			<div class="yf-posts yf-posts--3">
				<?php
				foreach ( $related as $rp ) {
					yf_part( 'content/card', array( 'post' => $rp ) );
				}
				?>
			</div>
		</div>
	</section>
<?php endif; ?>

<?php
if ( comments_open() || get_comments_number() ) {
	comments_template();
}
