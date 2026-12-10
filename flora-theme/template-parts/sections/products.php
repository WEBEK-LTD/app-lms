<?php
/**
 * Section: bouquets — products by query, as a grid (4 columns, 2 on phones)
 * or a row that scrolls, under an editorial heading with "View all".
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s = $args['s'];
if ( ! function_exists( 'wc_get_products' ) ) {
	echo yf_sec_note( __( 'Activate WooCommerce to show bouquets here.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
$ids = yf_sections_product_ids( $s, 'q' );
if ( ! $ids ) {
	echo yf_sec_note( __( 'No products match this choice yet.', 'yalla-flora' ), $args['ctx'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	return;
}
$layout = 'carousel' === $s['layout'] ? 'carousel' : 'grid';
$cols   = '3' === (string) $s['columns'] ? 3 : 4;

// "View all": the chosen category or tag, else the shop.
$all = yf_sec_shop_url();
if ( 'category' === $s['q_source'] && '' !== $s['q_cat'] ) {
	$term = yf_sections_term( $s['q_cat'], 'product_cat' );
} elseif ( 'tag' === $s['q_source'] && '' !== $s['q_tag'] ) {
	$term = yf_sections_term( $s['q_tag'], 'product_tag' );
}
if ( ! empty( $term ) ) {
	$link = get_term_link( $term );
	$all  = is_wp_error( $link ) ? $all : $link;
}
$label = wp_strip_all_tags( str_replace( array( '{', '}' ), '', $s['title'] ) );
$html  = yf_sections_products_html(
	$ids,
	array(
		'layout'  => $layout,
		'columns' => $cols,
		'label'   => $label,
	)
);
if ( '' === $html ) {
	return;
}

echo yf_sec_open( $args, 'yf-s-products yf-s-products--' . $layout ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap"<?php echo 'carousel' === $layout ? ' data-yf-carousel' : ''; ?>>
	<div class="yf-s-products__top">
		<?php echo yf_sec_head( $args, array( 'link_fallback' => $all ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php if ( 'carousel' === $layout ) : ?>
			<div class="yf-s-nav">
				<button type="button" class="yf-icon-btn yf-s-nav__btn" data-yf-prev aria-label="<?php esc_attr_e( 'Previous bouquets', 'yalla-flora' ); ?>"><svg class="yf-flip" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg></button>
				<button type="button" class="yf-icon-btn yf-s-nav__btn" data-yf-next aria-label="<?php esc_attr_e( 'More bouquets', 'yalla-flora' ); ?>"><svg class="yf-flip" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg></button>
			</div>
		<?php endif; ?>
	</div>
	<?php echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- product cards, escaped by the shop module. ?>
</div>
</section>
