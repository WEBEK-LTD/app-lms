<?php
/**
 * Shop, product categories and tags.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package Yalla
 * @version 8.6.0
 */

defined( 'ABSPATH' ) || exit;

$yalla_shop = (int) wc_get_page_id( 'shop' );
$yalla_term = is_product_taxonomy() ? get_queried_object() : null;
$yalla_cats = get_terms(
	array(
		'taxonomy'   => 'product_cat',
		'hide_empty' => true,
		'parent'     => 0,
		'number'     => 8,
	)
);
$yalla_cats = is_wp_error( $yalla_cats ) ? array() : $yalla_cats;
$yalla_all  = wc_get_page_permalink( 'shop' );
$yalla_pill = '';
if ( $yalla_cats ) {
	$yalla_pill = '<nav class="yl-pills" aria-label="' . esc_attr__( 'Product categories', 'yalla' ) . '"><a href="' . esc_url( $yalla_all ) . '"' . ( $yalla_term ? '' : ' class="on" aria-current="page"' ) . '>' . esc_html__( 'All', 'yalla' ) . '</a>';
	foreach ( $yalla_cats as $yalla_c ) {
		$yalla_on    = $yalla_term && (int) $yalla_term->term_id === (int) $yalla_c->term_id;
		$yalla_pill .= '<a href="' . esc_url( get_term_link( $yalla_c ) ) . '"' . ( $yalla_on ? ' class="on" aria-current="page"' : '' ) . '>' . esc_html( $yalla_c->name ) . ' <small>' . (int) $yalla_c->count . '</small></a>';
	}
	$yalla_pill .= '</nav>';
}
ob_start();
get_search_form(
	array(
		'post_type'   => 'product',
		'placeholder' => __( 'Search the shop', 'yalla' ),
	)
);
$yalla_search = ob_get_clean();
$yalla_crumbs = array( array( get_the_title( $yalla_shop ), $yalla_term ? $yalla_all : '' ) );
if ( $yalla_term ) {
	$yalla_crumbs[] = array( $yalla_term->name, '' );
}
get_header(
	'shop',
	array(
		'head'    => 'page',
		'crumbs'  => $yalla_crumbs,
		'eyebrow' => get_bloginfo( 'name' ),
		'title'   => $yalla_term ? $yalla_term->name : ( get_theme_mod( 'yalla_shop_title', '' ) ? get_theme_mod( 'yalla_shop_title', '' ) : woocommerce_page_title( false ) ),
		'lead'    => $yalla_term && $yalla_term->description ? wp_strip_all_tags( $yalla_term->description ) : ( has_excerpt( $yalla_shop ) ? get_the_excerpt( $yalla_shop ) : '' ),
		'aside'   => $yalla_search,
		'below'   => $yalla_pill,
	)
);
?>
<div class="yl-wrap yl-shop">
	<?php
	/** This action is documented in WooCommerce's archive-product.php */
	do_action( 'woocommerce_before_main_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.

	if ( woocommerce_product_loop() ) {
		echo '<div class="yl-shop-bar">';
		do_action( 'woocommerce_before_shop_loop' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
		echo '</div>';
		woocommerce_product_loop_start();
		if ( wc_get_loop_prop( 'total' ) ) {
			while ( have_posts() ) {
				the_post();
				do_action( 'woocommerce_shop_loop' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				wc_get_template_part( 'content', 'product' );
			}
		}
		woocommerce_product_loop_end();
		do_action( 'woocommerce_after_shop_loop' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
	} else {
		do_action( 'woocommerce_no_products_found' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
	}
	do_action( 'woocommerce_after_main_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
	?>
	<ul class="yl-perks">
		<li class="yl-card"><span class="yl-ib"><?php yalla_theme_e_icon( 'truck', 18 ); ?></span><span><b><?php esc_html_e( 'Delivery', 'yalla' ); ?></b><span class="yl-mut yl-sm"><?php esc_html_e( 'To your door, tracked', 'yalla' ); ?></span></span></li>
		<li class="yl-card"><span class="yl-ib"><?php yalla_theme_e_icon( 'wallet', 18 ); ?></span><span><b><?php esc_html_e( 'Pay your way', 'yalla' ); ?></b><span class="yl-mut yl-sm"><?php esc_html_e( 'Cards, wallets and more', 'yalla' ); ?></span></span></li>
		<li class="yl-card"><span class="yl-ib"><?php yalla_theme_e_icon( 'school', 18 ); ?></span><span><b><?php esc_html_e( 'Courses and kits together', 'yalla' ); ?></b><span class="yl-mut yl-sm"><?php esc_html_e( 'One cart, one checkout', 'yalla' ); ?></span></span></li>
		<li class="yl-card"><span class="yl-ib"><?php yalla_theme_e_icon( 'refresh', 18 ); ?></span><span><b><?php esc_html_e( 'Easy returns', 'yalla' ); ?></b><span class="yl-mut yl-sm"><?php esc_html_e( 'On unopened products', 'yalla' ); ?></span></span></li>
	</ul>
</div>
<?php
get_footer( 'shop' );
