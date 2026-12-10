<?php
/**
 * Majorelle search overlay: one large line to type in, live suggestions
 * from the shop, and the categories people look for, with their photos.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$cats = function_exists( 'yf_layout_popular_cats' ) ? yf_layout_popular_cats( 5 ) : array();
?>
<div class="yf-search mj-search" id="yf-search" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Search', 'yalla-flora' ); ?>" data-yf-layer hidden>
	<div class="mj-search__panel" data-yf-suggest-scope>
		<div class="mj-wrap mj-search__in">
			<div class="mj-search__top">
				<p class="mj-eyebrow"><span><?php esc_html_e( 'Search the maison', 'yalla-flora' ); ?></span></p>
				<button type="button" class="mj-tool mj-close" data-yf-close aria-label="<?php esc_attr_e( 'Close the search', 'yalla-flora' ); ?>"><?php yf_e_icon( 'f-close-line', 22 ); ?></button>
			</div>
			<?php echo yf_layout_search_form( array( 'id' => 'yf-so', 'class' => 'mj-searchform', 'suggest' => yf_wc() ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<div class="yf-suggest mj-suggest" id="yf-so-list" role="listbox" aria-label="<?php esc_attr_e( 'Suggestions', 'yalla-flora' ); ?>" data-yf-suggest hidden></div>
			<?php if ( $cats ) : ?>
				<div class="mj-search__popular" data-yf-suggest-idle>
					<p class="mj-eyebrow"><span><?php esc_html_e( 'Often looked for', 'yalla-flora' ); ?></span></p>
					<ul class="mj-search__cats">
						<?php foreach ( $cats as $t ) : ?>
							<?php $img = yf_mj_img( 'cat:' . $t->slug, 'yf-card', array( 'alt' => '', 'sizes' => '180px' ) ); ?>
							<li><a href="<?php echo esc_url( get_term_link( $t ) ); ?>"><span class="mj-obj mj-obj--arch"><?php echo $img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span><span class="mj-search__cat"><?php echo esc_html( $t->name ); ?></span></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
			<?php endif; ?>
		</div>
	</div>
</div>
