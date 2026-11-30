<?php
/**
 * Front page: products from the WooCommerce shop.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'wc_get_products' ) ) {
	return;
}
$yalla_products = wc_get_products(
	array(
		'status'     => 'publish',
		'limit'      => 4,
		'visibility' => 'catalog',
		'orderby'    => 'popularity',
	)
);
if ( ! $yalla_products ) {
	return;
}
?>
<section class="yl-sec yl-wrap yl-home-shop" aria-labelledby="yl-h-shop">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => 'yl-h-shop',
			'eyebrow' => yalla_theme_copy( 'shop_eyebrow' ),
			'title'   => yalla_theme_copy( 'shop_title' ),
			'lead'    => yalla_theme_copy( 'shop_lead' ),
			'actions' => yalla_theme_button( __( 'Visit the shop', 'yalla' ), wc_get_page_permalink( 'shop' ), 'is-soft is-sm', 'arrow-right' ),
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
