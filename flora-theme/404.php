<?php
/**
 * Page not found: a rose drawing, a search, and the main categories.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();
$yf_cats = yf_layout_popular_cats( 4 );
?>
<section class="yf-404">
	<div class="yf-wrap yf-404__in">
		<div class="yf-404__art" aria-hidden="true">
			<?php echo yf_botanical( 'rose', array( 'opacity' => .9 ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<span class="yf-404__no">404</span>
		</div>
		<div class="yf-404__text">
			<p class="yf-eyebrow"><?php esc_html_e( 'Page not found', 'yalla-flora' ); ?></p>
			<h1 class="yf-display"><?php echo yf_accent( __( 'This stem has {wandered off}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></h1>
			<p class="yf-lead"><?php esc_html_e( 'The page you were looking for has moved or is no longer here. Search for a flower, or start again from the shop.', 'yalla-flora' ); ?></p>
			<?php echo yf_layout_search_form( array( 'class' => 'yf-searchform--band' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<p class="yf-404__actions">
				<?php if ( yf_wc() && function_exists( 'wc_get_page_permalink' ) ) : ?>
					<a class="yf-btn yf-btn--primary" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php esc_html_e( 'Visit the shop', 'yalla-flora' ); ?></a>
				<?php endif; ?>
				<a class="yf-btn yf-btn--ghost" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Back to the home page', 'yalla-flora' ); ?></a>
			</p>
		</div>
	</div>
</section>
<?php if ( $yf_cats ) : ?>
	<section class="yf-section yf-section--paper2" aria-labelledby="yf-404-cats">
		<div class="yf-wrap">
			<div class="yf-head">
				<p class="yf-eyebrow"><?php esc_html_e( 'Perhaps you were looking for', 'yalla-flora' ); ?></p>
				<h2 class="yf-h2" id="yf-404-cats"><?php echo yf_accent( __( 'Our most loved {flowers}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></h2>
			</div>
			<ul class="yf-cats">
				<?php
				foreach ( $yf_cats as $yf_t ) :
					$yf_thumb = (int) get_term_meta( $yf_t->term_id, 'thumbnail_id', true );
					?>
					<li class="yf-cat" data-yf-reveal>
						<a href="<?php echo esc_url( get_term_link( $yf_t ) ); ?>">
							<span class="yf-arch yf-cat__img">
								<?php
								if ( $yf_thumb ) {
									echo wp_get_attachment_image( $yf_thumb, 'yf-arch', false, array( 'loading' => 'lazy', 'sizes' => '(min-width: 900px) 22vw, 45vw', 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
								} else {
									echo yf_botanical( 'peony', array( 'opacity' => .3 ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
								}
								?>
							</span>
							<span class="yf-cat__name"><?php echo esc_html( $yf_t->name ); ?></span>
						</a>
					</li>
				<?php endforeach; ?>
			</ul>
		</div>
	</section>
<?php endif; ?>
<?php
get_footer();
