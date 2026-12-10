<?php
/**
 * Herbier: the search layer. Live suggestions come from theme.js (the
 * same Store API search as every template); the layer is Herbier's.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$hb_cats = function_exists( 'yf_layout_popular_cats' ) ? yf_layout_popular_cats( 8 ) : array();
?>
<div class="hb-search" id="hb-search" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Search', 'yalla-flora' ); ?>" data-yf-layer hidden>
	<div class="hb-search__in hb-wrap" data-yf-suggest-scope>
		<div class="hb-search__top">
			<p class="hb-label"><?php esc_html_e( 'Search the herbarium', 'yalla-flora' ); ?></p>
			<button type="button" class="hb-tool" data-yf-close><?php echo yf_hb_icon( 'close', 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span class="hb-tool__t"><?php esc_html_e( 'Close', 'yalla-flora' ); ?></span></button>
		</div>
		<form role="search" method="get" class="hb-search__form" action="<?php echo esc_url( home_url( '/' ) ); ?>">
			<label class="screen-reader-text" for="hb-s"><?php esc_html_e( 'Search for', 'yalla-flora' ); ?></label>
			<input type="search" id="hb-s" name="s" class="hb-search__input" placeholder="<?php esc_attr_e( 'Roses, lilies, a colour, an occasion…', 'yalla-flora' ); ?>" autocomplete="off" data-yf-suggest-input aria-controls="hb-s-list" aria-autocomplete="list">
			<?php if ( yf_wc() ) : ?>
				<input type="hidden" name="post_type" value="product">
			<?php endif; ?>
			<button type="submit" class="hb-search__go"><?php esc_html_e( 'Search', 'yalla-flora' ); ?> →</button>
		</form>
		<div class="hb-search__list yf-suggest" id="hb-s-list" role="listbox" aria-label="<?php esc_attr_e( 'Suggestions', 'yalla-flora' ); ?>" data-yf-suggest hidden></div>
		<?php if ( $hb_cats ) : ?>
			<div class="hb-search__idle" data-yf-suggest-idle>
				<p class="hb-label"><?php esc_html_e( 'Often looked for', 'yalla-flora' ); ?></p>
				<ol class="hb-search__cats">
					<?php foreach ( $hb_cats as $hb_k => $hb_t ) : ?>
						<li><a href="<?php echo esc_url( get_term_link( $hb_t ) ); ?>"><span class="hb-mono"><?php echo esc_html( str_pad( (string) ( $hb_k + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span> <?php echo esc_html( $hb_t->name ); ?> <span class="hb-mono hb-dim"><?php echo esc_html( (string) $hb_t->count ); ?></span></a></li>
					<?php endforeach; ?>
				</ol>
			</div>
		<?php endif; ?>
	</div>
</div>
