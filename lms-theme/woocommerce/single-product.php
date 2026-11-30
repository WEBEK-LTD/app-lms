<?php
/**
 * Single product page.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package Yalla
 * @version 1.6.4
 */

defined( 'ABSPATH' ) || exit;

$yalla_pid    = get_queried_object_id();
$yalla_cats   = wc_get_product_terms( $yalla_pid, 'product_cat', array( 'number' => 1 ) );
$yalla_crumbs = array( array( get_the_title( wc_get_page_id( 'shop' ) ), wc_get_page_permalink( 'shop' ) ) );
if ( $yalla_cats ) {
	$yalla_crumbs[] = array( $yalla_cats[0]->name, get_term_link( $yalla_cats[0] ) );
}
$yalla_crumbs[] = array( get_the_title( $yalla_pid ), '' );
get_header(
	'shop',
	array(
		'head'   => 'crumbs',
		'crumbs' => $yalla_crumbs,
		'share'  => get_permalink( $yalla_pid ),
	)
);
?>
<div class="yl-wrap yl-product">
	<?php
	do_action( 'woocommerce_before_main_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
	while ( have_posts() ) {
		the_post();
		wc_get_template_part( 'content', 'single-product' );
	}
	do_action( 'woocommerce_after_main_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
	?>
</div>
<?php
get_footer( 'shop' );
