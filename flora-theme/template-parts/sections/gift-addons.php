<?php
/**
 * Section: little extras — a strip of add-ons (chocolates, vases,
 * balloons) as small round-shouldered items with a quick "Add" button.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s = $args['s'];
if ( ! function_exists( 'wc_get_product' ) ) {
	echo yf_sec_note( __( 'Activate WooCommerce to show extras here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
$term = '' !== $s['cat'] ? yf_sections_term( $s['cat'], 'product_cat' ) : null;
if ( ! $term ) {
	/* translators: %s: category slug */
	echo yf_sec_note( sprintf( __( 'Choose the category of your extras (there is no “%s” category yet).', 'yalla-flora' ), $s['cat'] ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
$ids = yf_sections_query_products(
	array(
		'source' => 'category',
		'cat'    => $term->slug,
		'limit'  => (int) $s['limit'],
	)
);
if ( ! $ids ) {
	echo yf_sec_note( __( 'This category has no products yet.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
$link = get_term_link( $term );
$all  = is_wp_error( $link ) ? yf_sec_shop_url() : $link;

echo yf_sec_open( $args, 'yf-s-extras' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap yf-s-extras__grid" data-yf-carousel>
	<div class="yf-s-extras__intro">
		<?php echo yf_sec_head( $args, array( 'link_fallback' => $all ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<div class="yf-s-nav">
			<button type="button" class="yf-icon-btn yf-s-nav__btn" data-yf-prev aria-label="<?php esc_attr_e( 'Previous extras', 'yalla-flora' ); ?>"><svg class="yf-flip" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg></button>
			<button type="button" class="yf-icon-btn yf-s-nav__btn" data-yf-next aria-label="<?php esc_attr_e( 'More extras', 'yalla-flora' ); ?>"><svg class="yf-flip" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg></button>
		</div>
	</div>
	<ul class="yf-s-track yf-s-extras__track" data-yf-track role="list" tabindex="0" aria-label="<?php echo esc_attr( $term->name ); ?>">
		<?php foreach ( $ids as $i => $pid ) : ?>
			<?php
			$product = wc_get_product( $pid );
			if ( ! $product || ! $product->is_visible() ) {
				continue;
			}
			$url = get_permalink( $product->get_id() );
			$img = $product->get_image_id() ? array(
				'id'  => $product->get_image_id(),
				'url' => '',
				'alt' => $product->get_name(),
			) : array();
			?>
			<li class="yf-s-extras__item"<?php echo yf_sec_reveal( $i % 6 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
				<a class="yf-s-extras__media" href="<?php echo esc_url( $url ); ?>" tabindex="-1" aria-hidden="true">
					<?php
					echo yf_sec_img( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
						$img,
						array(
							'size'  => 'yf-card',
							'sizes' => '(min-width: 1024px) 180px, 40vw',
							'w'     => 640,
							'h'     => 800,
							'alt'   => '',
							'art'   => 'vase',
						)
					);
					?>
				</a>
				<div class="yf-s-extras__meta">
					<h3 class="yf-s-extras__name"><a href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( $product->get_name() ); ?></a></h3>
					<span class="yf-price yf-s-extras__price"><?php echo wp_kses_post( $product->get_price_html() ); ?></span>
				</div>
				<?php if ( $s['add'] && $product->is_purchasable() && $product->is_in_stock() && $product->is_type( 'simple' ) ) : ?>
					<a class="yf-s-extras__add add_to_cart_button ajax_add_to_cart" href="<?php echo esc_url( $product->add_to_cart_url() ); ?>" data-quantity="1" data-product_id="<?php echo (int) $product->get_id(); ?>" data-product_sku="<?php echo esc_attr( $product->get_sku() ); ?>" rel="nofollow" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'Add “%s” to your basket', 'yalla-flora' ), $product->get_name() ) ); ?>">
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>
						<span><?php esc_html_e( 'Add', 'yalla-flora' ); ?></span>
					</a>
				<?php endif; ?>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
</section>
