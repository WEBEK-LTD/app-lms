<?php
/**
 * Majorelle shop, categories, tags and product search. A category opens
 * like a landing page: its name set large, its story, its photograph in an
 * arch, the number of pieces; then the filters and sorting, the grid with a
 * pause in the middle (the delivery promise), and "load more".
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 8.6.0
 */

defined( 'ABSPATH' ) || exit;

get_header( 'shop' );

$mj_head  = yf_shop_archive_head();
$mj_term  = is_product_taxonomy() ? get_queried_object() : null;
$mj_total = (int) wc_get_loop_prop( 'total' );
$mj_paged = max( 1, (int) get_query_var( 'paged' ) );
$mj_img   = '';
if ( $mj_term instanceof WP_Term ) {
	$mj_img = yf_mj_img( 'cat:' . $mj_term->slug, 'yf-arch', array( 'alt' => '', 'loading' => 'eager', 'fetchpriority' => 'high', 'sizes' => '(min-width: 900px) 30vw, 70vw' ) );
} elseif ( ! is_search() ) {
	$mj_ids = yf_mj_product_ids( 'best', 1 );
	$mj_img = $mj_ids ? yf_mj_img( (int) get_post_thumbnail_id( $mj_ids[0] ), 'yf-arch', array( 'alt' => '', 'loading' => 'eager', 'sizes' => '(min-width: 900px) 30vw, 70vw' ) ) : '';
}
$mj_lead  = trim( wp_strip_all_tags( (string) $mj_head['text'] ) );
$mj_title = (string) $mj_head['title'];
if ( false === strpos( $mj_title, '{' ) && preg_match( '/^(.*\s)(\S+)$/u', $mj_title, $mj_m ) ) {
	$mj_title = $mj_m[1] . '{' . $mj_m[2] . '}';
}

do_action( 'woocommerce_before_main_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
?>
<div class="mj-shop">
	<header class="mj-shophead<?php echo '' !== $mj_img ? ' has-image' : ''; ?>">
		<div class="mj-wrap mj-shophead__in">
			<div class="mj-shophead__text">
				<?php yf_shop_breadcrumbs(); ?>
				<p class="mj-eyebrow"><span><?php echo esc_html( $mj_head['eyebrow'] ); ?></span><?php if ( $mj_total ) : ?><span class="mj-eyebrow__rule" aria-hidden="true"></span><span class="mj-shophead__count"><?php echo esc_html( sprintf( /* translators: %s: number of products */ _n( '%s piece', '%s pieces', $mj_total, 'yalla-flora' ), yf_num( $mj_total ) ) ); ?></span><?php endif; ?></p>
				<h1 class="mj-display mj-shophead__title" data-mj-split><?php echo yf_accent( $mj_title, 'mj-em' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent(). ?></h1>
				<?php if ( '' !== $mj_lead && 1 === $mj_paged ) : ?>
					<p class="mj-lead mj-shophead__lead"><?php echo esc_html( $mj_lead ); ?></p>
				<?php endif; ?>
			</div>
			<?php if ( '' !== $mj_img ) : ?>
				<figure class="mj-shophead__media">
					<?php echo yf_mj_ornament( 'arch', 'mj-shophead__arch' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
					<span class="mj-obj mj-obj--arch" data-mj-reveal><?php echo $mj_img; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image(). ?></span>
				</figure>
			<?php endif; ?>
		</div>
	</header>

	<div class="mj-wrap mj-shop__body">
		<?php
		do_action( 'woocommerce_shop_loop_header' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
		yf_part( 'product/filters' );

		if ( woocommerce_product_loop() ) {
			do_action( 'woocommerce_before_shop_loop' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
			woocommerce_product_loop_start();
			$mj_n = 0;
			if ( wc_get_loop_prop( 'total' ) ) {
				while ( have_posts() ) {
					the_post();
					do_action( 'woocommerce_shop_loop' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
					wc_get_template_part( 'content', 'product' );
					++$mj_n;
					// A pause in the grid, once, on the first page: the promise of the shop.
					if ( 8 === $mj_n && 1 === $mj_paged && $mj_total > 12 ) {
						$mj_promise = function_exists( 'yf_layout_promise_text' ) ? trim( wp_strip_all_tags( yf_layout_promise_text() ) ) : '';
						echo '<li class="mj-interlude" aria-hidden="' . ( '' === $mj_promise ? 'true' : 'false' ) . '"><div class="mj-interlude__in">' . yf_mj_ornament( 'khatam', 'mj-interlude__orn' ) . '<p class="mj-interlude__t">' . yf_accent( __( 'Tied by hand on the {day} it leaves', 'yalla-flora' ), 'mj-em' ) . '</p>' . ( '' !== $mj_promise ? '<p class="mj-interlude__p">' . esc_html( $mj_promise ) . '</p>' : '' ) . '</div></li>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped.
					}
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
get_footer( 'shop' );
