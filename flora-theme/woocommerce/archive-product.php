<?php
/**
 * Shop, product categories, tags and product search: an editorial header
 * (the category in the display serif, its description, its photo in an
 * arch), chip filters and the grid.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 8.6.0
 */

defined( 'ABSPATH' ) || exit;

get_header( 'shop' );

$yf_head  = yf_shop_archive_head();
$yf_full  = (bool) yf_opt( 'shop.archive_header', true );
$yf_img   = $yf_full && $yf_head['image'] ? wp_get_attachment_image(
	$yf_head['image'],
	'yf-arch',
	false,
	array(
		'class'         => 'yf-shophead__img',
		'alt'           => '',
		'loading'       => 'eager',
		'fetchpriority' => 'high',
		'sizes'         => '(min-width: 960px) 34vw, 70vw',
	)
) : '';
$yf_total = (int) wc_get_loop_prop( 'total' );
$yf_paged = max( 1, (int) get_query_var( 'paged' ) );

do_action( 'woocommerce_before_main_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
?>
<div class="yf-shop">
	<header class="yf-shophead<?php echo $yf_img ? ' has-image' : ''; ?><?php echo $yf_full ? '' : ' is-compact'; ?>">
		<div class="yf-wrap yf-shophead__in">
			<div class="yf-shophead__text">
				<?php yf_shop_breadcrumbs(); ?>
				<p class="yf-eyebrow">
					<?php echo esc_html( $yf_head['eyebrow'] ); ?>
					<?php if ( $yf_total ) : ?>
						<span class="yf-shophead__count">
							<?php
							/* translators: %s: number of products */
							echo esc_html( sprintf( _n( '%s bouquet', '%s bouquets', $yf_total, 'yalla-flora' ), yf_num( $yf_total ) ) );
							?>
						</span>
					<?php endif; ?>
				</p>
				<h1 class="yf-display yf-shophead__title"><?php echo yf_accent( $yf_head['title'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent() escapes. ?></h1>
				<?php if ( $yf_full && '' !== trim( wp_strip_all_tags( $yf_head['text'] ) ) && 1 === $yf_paged ) : ?>
					<div class="yf-lead yf-shophead__lead"><?php echo wp_kses_post( $yf_head['text'] ); ?></div>
				<?php endif; ?>
			</div>
			<?php if ( $yf_img ) : ?>
				<figure class="yf-shophead__media">
					<span class="yf-arch"><?php echo $yf_img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span>
				</figure>
			<?php elseif ( $yf_full ) : ?>
				<?php echo wp_kses( yf_shop_botanical( is_search() ? 'eucalyptus' : 'peony', 'yf-shophead__art' ), yf_shop_kses_svg() ); ?>
			<?php endif; ?>
		</div>
	</header>

	<div class="yf-wrap yf-shop__body">
		<?php
		do_action( 'woocommerce_shop_loop_header' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
		do_action( 'woocommerce_archive_description' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.

		yf_part( 'product/filters' );

		if ( woocommerce_product_loop() ) {
			do_action( 'woocommerce_before_shop_loop' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.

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
		?>
	</div>
</div>
<?php
do_action( 'woocommerce_after_main_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
do_action( 'woocommerce_sidebar' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.

get_footer( 'shop' );
