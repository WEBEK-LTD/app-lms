<?php
/**
 * The search overlay with live bouquet suggestions (WooCommerce Store API).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$cats = yf_layout_popular_cats( 6 );
?>
<div class="yf-search" id="yf-search" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Search', 'yalla-flora' ); ?>" data-yf-layer hidden>
	<div class="yf-search__panel yf-grain" data-yf-suggest-scope>
		<div class="yf-wrap yf-search__in">
			<div class="yf-search__top">
				<p class="yf-eyebrow"><?php esc_html_e( 'Search the atelier', 'yalla-flora' ); ?></p>
				<button type="button" class="yf-icon-btn" data-yf-close aria-label="<?php esc_attr_e( 'Close the search', 'yalla-flora' ); ?>"><?php yf_e_icon( 'f-close-line', 22 ); ?></button>
			</div>
			<?php echo yf_layout_search_form( array( 'id' => 'yf-so', 'class' => 'yf-searchform--big', 'suggest' => yf_wc() ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<div class="yf-suggest" id="yf-so-list" role="listbox" aria-label="<?php esc_attr_e( 'Suggestions', 'yalla-flora' ); ?>" data-yf-suggest hidden></div>
			<?php if ( $cats ) : ?>
				<div class="yf-search__popular" data-yf-suggest-idle>
					<p class="yf-eyebrow"><?php esc_html_e( 'Often looked for', 'yalla-flora' ); ?></p>
					<ul class="yf-chips">
						<?php foreach ( $cats as $t ) : ?>
							<li><a class="yf-chip" href="<?php echo esc_url( get_term_link( $t ) ); ?>"><?php echo esc_html( $t->name ); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
			<?php endif; ?>
		</div>
	</div>
</div>
