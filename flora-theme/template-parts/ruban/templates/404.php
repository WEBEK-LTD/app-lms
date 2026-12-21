<?php
/**
 * Ruban: page not found (docs/RUBAN.md §8, "404"). "404" in serif, a loose
 * ribbon end that flutters, a search pill, and the way back.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<div class="rb-pg rb-404">
	<div class="rb-404__art" aria-hidden="true">
		<span class="rb-glow rb-glow--a"></span>
		<span class="rb-404__no">404</span>
		<span class="rb-loose rb-404__loose" data-rb-loose></span>
	</div>
	<div class="rb-404__text">
		<?php echo yf_rb_pg_kick( __( 'Page not found', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<h1 class="rb-h1"><?php echo yf_rb_two_tone( __( 'This ribbon came {undone}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
		<p class="rb-pg__lead"><?php esc_html_e( 'The page you were looking for has moved or is no longer here. Search for a flower, or start again from the sentence.', 'yalla-flora' ); ?></p>
		<form class="rb-pill" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
			<label class="screen-reader-text" for="rb-404-q"><?php esc_html_e( 'Search the shop', 'yalla-flora' ); ?></label>
			<?php yf_e_icon( 'search', 22 ); ?>
			<input id="rb-404-q" type="search" name="s" placeholder="<?php esc_attr_e( 'Roses, a vase, chocolates…', 'yalla-flora' ); ?>">
			<?php if ( yf_wc() ) : ?><input type="hidden" name="post_type" value="product"><?php endif; ?>
			<button type="submit" class="rb-ib rb-ib--ink" aria-label="<?php esc_attr_e( 'Search', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></button>
		</form>
		<p class="rb-404__go">
			<a class="rb-btn rb-btn--ink rb-btn--mag" href="<?php echo esc_url( home_url( '/' ) ); ?>"><span><?php esc_html_e( 'Back to the home page', 'yalla-flora' ); ?></span><i><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></i></a>
			<?php if ( yf_wc() ) : ?>
				<a class="rb-btn rb-btn--ghost" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php esc_html_e( 'Browse every gift', 'yalla-flora' ); ?></a>
			<?php endif; ?>
		</p>
	</div>
</div>
<?php
get_footer();
