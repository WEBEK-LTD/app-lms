<?php
/**
 * Majorelle journal story: a large title over the photograph, the text at
 * reading width with a drop cap (or the post's own sections), then two
 * more stories.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();
	if ( 'post' !== get_post_type() && yf_layout_has_builder( get_the_ID() ) ) {
		echo '<div class="yf-built-content">';
		the_content();
		echo '</div>';
		continue;
	}
	$mj_sections = yf_mj_page_sections( get_the_ID() );
	$mj_cats     = get_the_category();
	?>
	<article id="post-<?php the_ID(); ?>" <?php post_class( 'mj-story-post' ); ?>>
		<header class="mj-wrap mj-story-post__head">
			<?php echo yf_layout_breadcrumbs(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the SEO module. ?>
			<p class="mj-post__meta">
				<?php if ( $mj_cats ) : ?>
					<span><?php echo esc_html( $mj_cats[0]->name ); ?></span>
				<?php endif; ?>
				<time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time>
				<span><?php echo esc_html( sprintf( /* translators: %d: minutes */ _n( '%d min read', '%d min read', (int) yf_layout_reading_time(), 'yalla-flora' ), (int) yf_layout_reading_time() ) ); ?></span>
			</p>
			<h1 class="mj-h1 mj-story-post__title" data-mj-split><?php echo yf_layout_title_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent(). ?></h1>
			<?php if ( has_excerpt() ) : ?>
				<p class="mj-lead mj-story-post__lead"><?php echo esc_html( wp_strip_all_tags( get_the_excerpt() ) ); ?></p>
			<?php endif; ?>
		</header>
		<?php if ( has_post_thumbnail() ) : ?>
			<figure class="mj-wrap mj-story-post__media">
				<span class="mj-obj" data-mj-reveal><?php the_post_thumbnail( 'large', array( 'loading' => 'eager', 'fetchpriority' => 'high', 'sizes' => '(min-width: 1200px) 1100px, 94vw' ) ); ?></span>
			</figure>
		<?php endif; ?>
		<?php if ( $mj_sections ) : ?>
			<?php yf_mj_sections( $mj_sections ); ?>
		<?php else : ?>
			<div class="mj-wrap mj-wrap--narrow mj-body mj-story-post__body">
				<?php
				the_content();
				wp_link_pages();
				?>
			</div>
		<?php endif; ?>
		<footer class="mj-wrap mj-wrap--narrow mj-story-post__foot">
			<div class="mj-rule"><?php echo yf_mj_ornament( 'star' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></div>
			<?php the_tags( '<p class="mj-story-post__tags">', ' · ', '</p>' ); ?>
		</footer>
	</article>
	<?php
	$mj_more = get_posts(
		array(
			'numberposts'      => 2,
			'post__not_in'     => array( get_the_ID() ),
			'suppress_filters' => false,
		)
	);
	if ( $mj_more ) :
		?>
		<section class="mj-s mj-tone--ivory" aria-labelledby="mj-more-t">
			<div class="mj-wrap">
				<header class="mj-head"><div class="mj-head__main"><p class="mj-eyebrow"><span><?php esc_html_e( 'The journal', 'yalla-flora' ); ?></span></p><h2 class="mj-h2" id="mj-more-t"><?php echo yf_accent( __( 'Read {next}', 'yalla-flora' ), 'mj-em' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped. ?></h2></div></header>
				<div class="mj-journal__more">
					<?php foreach ( $mj_more as $mj_p ) : ?>
						<?php yf_part( 'majorelle/content/post-card', array( 'post' => $mj_p ) ); ?>
					<?php endforeach; ?>
				</div>
			</div>
		</section>
		<?php
	endif;
	if ( comments_open() || get_comments_number() ) {
		echo '<div class="mj-wrap mj-wrap--narrow mj-comments">';
		comments_template();
		echo '</div>';
	}
endwhile;

get_footer();
