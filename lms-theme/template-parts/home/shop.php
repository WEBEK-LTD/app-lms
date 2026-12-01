<?php
/**
 * Front page: products from the WooCommerce shop. $args (from the Elementor
 * widget) can set the texts, how many products, their order and a category.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'wc_get_products' ) ) {
	return;
}
$yalla_a     = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'count'    => 4,
		'orderby'  => 'popularity',
		'category' => '',
		'eyebrow'  => yalla_theme_copy( 'shop_eyebrow' ),
		'title'    => yalla_theme_copy( 'shop_title' ),
		'lead'     => yalla_theme_copy( 'shop_lead' ),
		'button'   => __( 'Visit the shop', 'yalla' ),
		'hid'      => 'yl-h-shop',
	)
);
$yalla_query = array(
	'status'     => 'publish',
	'limit'      => max( 1, min( 12, (int) $yalla_a['count'] ) ),
	'visibility' => 'catalog',
	'orderby'    => in_array( $yalla_a['orderby'], array( 'popularity', 'date', 'rating', 'price' ), true ) ? $yalla_a['orderby'] : 'popularity',
	'order'      => 'price' === $yalla_a['orderby'] ? 'ASC' : 'DESC',
);
if ( $yalla_a['category'] ) {
	$yalla_query['category'] = array( sanitize_title( $yalla_a['category'] ) );
}
$yalla_products = wc_get_products( $yalla_query );
if ( ! $yalla_products ) {
	return;
}
?>
<section class="yl-sec yl-wrap yl-home-shop" aria-labelledby="<?php echo esc_attr( $yalla_a['hid'] ); ?>">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => $yalla_a['hid'],
			'eyebrow' => $yalla_a['eyebrow'],
			'title'   => $yalla_a['title'],
			'lead'    => $yalla_a['lead'],
			'actions' => $yalla_a['button'] ? yalla_theme_button( $yalla_a['button'], wc_get_page_permalink( 'shop' ), 'is-soft is-sm', 'arrow-right' ) : '',
		)
	);
	?>
	<div class="yl-grid g4">
		<?php foreach ( $yalla_products as $yalla_p ) : ?>
		<article class="yl-prod yl-card">
			<?php yalla_theme_media( $yalla_p->get_id(), 'yalla-square', 'yl-prod-media', $yalla_p->is_on_sale() ? '<span class="yl-tag is-brand">' . esc_html__( 'Sale', 'yalla' ) . '</span>' : '' ); ?>
			<div class="yl-prod-body">
				<h3 class="yl-prod-t"><a class="yl-stretch" href="<?php echo esc_url( $yalla_p->get_permalink() ); ?>"><?php echo esc_html( $yalla_p->get_name() ); ?></a></h3>
				<p class="yl-row yl-between"><span class="yl-mut yl-sm"><?php echo esc_html( wp_trim_words( wp_strip_all_tags( $yalla_p->get_short_description() ), 5 ) ); ?></span><b class="yl-prod-price"><?php echo wp_kses_post( $yalla_p->get_price_html() ); ?></b></p>
			</div>
		</article>
		<?php endforeach; ?>
	</div>
</section>
