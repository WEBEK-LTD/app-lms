<?php
/**
 * Ruban: a story (docs/RUBAN.md §8, "Journal and posts"). The kicker, a
 * two-tone serif title, the photograph in a leaf tied with a bow, and the
 * reading column in Instrument Sans at 18px; tags, sharing, more stories
 * and the notes readers left.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();
	if ( function_exists( 'yf_layout_has_builder' ) && yf_layout_has_builder( get_the_ID() ) ) {
		echo '<div class="yf-built-content">';
		the_content();
		echo '</div>';
		continue;
	}
	$rb_url   = get_permalink();
	$rb_title = wp_strip_all_tags( get_the_title() );
	$rb_cat   = get_the_category();
	$rb_min   = yf_rb_pg_read_minutes( get_the_ID() );
	?>
	<article id="post-<?php the_ID(); ?>" <?php post_class( 'rb-pg rb-story' ); ?>>
		<header class="rb-story__head">
			<?php echo yf_rb_pg_crumbs(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the SEO module's markup. ?>
			<?php echo yf_rb_pg_kick( $rb_cat ? $rb_cat[0]->name : __( 'The journal', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<h1 class="rb-h1 rb-pg__t"><?php echo yf_rb_pg_title( $rb_title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
			<?php if ( has_excerpt() ) : ?>
				<p class="rb-pg__lead"><?php echo esc_html( wp_strip_all_tags( get_the_excerpt() ) ); ?></p>
			<?php endif; ?>
			<p class="rb-story__m">
				<time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time>
				<span aria-hidden="true">·</span>
				<span><?php echo esc_html( sprintf( /* translators: %s: minutes */ _n( '%s min read', '%s min read', $rb_min, 'yalla-flora' ), yf_num( $rb_min ) ) ); ?></span>
			</p>
		</header>
		<?php if ( has_post_thumbnail() ) : ?>
			<figure class="rb-story__fig">
				<span class="rb-story__leaf"><?php the_post_thumbnail( 'large', array( 'loading' => 'eager', 'fetchpriority' => 'high', 'alt' => '' ) ); ?></span>
				<span class="rb-story__bow" data-rb-bow="150" data-rb-rotate="8" aria-hidden="true"></span>
				<?php if ( get_the_post_thumbnail_caption() ) : ?>
					<figcaption><?php echo esc_html( get_the_post_thumbnail_caption() ); ?></figcaption>
				<?php endif; ?>
			</figure>
		<?php endif; ?>
		<div class="rb-prose rb-story__body">
			<?php
			the_content();
			wp_link_pages(
				array(
					'before' => '<nav class="rb-pager"><span>' . esc_html__( 'Pages:', 'yalla-flora' ) . '</span>',
					'after'  => '</nav>',
				)
			);
			?>
		</div>
		<footer class="rb-story__foot">
			<?php
			$rb_tags = get_the_tags();
			if ( $rb_tags ) :
				?>
				<ul class="rb-post__tags" aria-label="<?php esc_attr_e( 'Tags', 'yalla-flora' ); ?>">
					<?php foreach ( $rb_tags as $rb_t ) : ?>
						<li><a href="<?php echo esc_url( get_tag_link( $rb_t ) ); ?>"><?php echo esc_html( $rb_t->name ); ?></a></li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
			<div class="rb-share">
				<span class="rb-share__k"><?php esc_html_e( 'Share this story', 'yalla-flora' ); ?></span>
				<a class="rb-ib" href="<?php echo esc_url( 'https://wa.me/?text=' . rawurlencode( $rb_title . ' ' . $rb_url ) ); ?>" target="_blank" rel="noopener" aria-label="WhatsApp"><?php yf_e_icon( 'social-whatsapp', 18 ); ?></a>
				<a class="rb-ib" href="<?php echo esc_url( 'https://www.facebook.com/sharer/sharer.php?u=' . rawurlencode( $rb_url ) ); ?>" target="_blank" rel="noopener" aria-label="Facebook"><?php yf_e_icon( 'social-facebook', 18 ); ?></a>
				<button type="button" class="rb-ib" data-yf-copy="<?php echo esc_url( $rb_url ); ?>" data-yf-copied="<?php esc_attr_e( 'Link copied', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Copy the link', 'yalla-flora' ); ?>"><?php yf_e_icon( 'link', 18 ); ?></button>
			</div>
		</footer>
		<?php
		$rb_rel = function_exists( 'yf_layout_related_posts' ) ? yf_layout_related_posts( get_the_ID(), 3 ) : array();
		if ( $rb_rel ) :
			?>
			<section class="rb-pg__sec" aria-labelledby="rb-rel-t">
				<?php echo yf_rb_pg_kick( __( 'Keep reading', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				<h2 class="rb-h2" id="rb-rel-t"><?php echo yf_rb_two_tone( __( 'More from the {journal}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
				<div class="rb-posts rb-posts--3">
					<?php
					foreach ( $rb_rel as $rb_k => $rb_rp ) {
						yf_part(
							'ruban/pages/post-card',
							array(
								'post' => $rb_rp,
								'k'    => $rb_k,
							)
						);
					}
					?>
				</div>
			</section>
		<?php endif; ?>
		<?php
		if ( comments_open() || get_comments_number() ) {
			comments_template( '/template-parts/ruban/pages/comments.php' );
		}
		?>
	</article>
	<?php
endwhile;

get_footer();
