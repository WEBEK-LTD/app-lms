<?php
/**
 * Majorelle shop, categories, occasions and product search (LIGHT-STAGE
 * §6.9, §7): a small stage opens the page — the kicker with the real count,
 * the bold / hairline title, the story, and the best product of the page
 * standing on its lit floor — then the catalogue: every matching product,
 * filters without reload (REST), three views, more on scroll.
 *
 * The first cards are drawn here, so the page is complete without script.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 8.6.0
 */

defined( 'ABSPATH' ) || exit;

get_header( 'shop' );

$mj_head  = yf_shop_archive_head();
$mj_term  = is_product_taxonomy() ? get_queried_object() : null;
$mj_cat   = $mj_term instanceof WP_Term && 'product_cat' === $mj_term->taxonomy ? (int) $mj_term->term_id : 0;
$mj_tag   = $mj_term instanceof WP_Term && 'product_tag' === $mj_term->taxonomy ? (int) $mj_term->term_id : 0;
$mj_q     = is_search() ? (string) get_search_query( false ) : '';
$mj_ids   = yf_mj_catalogue_ids(
	array(
		'cat' => $mj_cat,
		'tag' => $mj_tag,
		's'   => $mj_q,
	)
);
$mj_total = count( $mj_ids );
$mj_lead  = trim( wp_strip_all_tags( (string) $mj_head['text'] ) );
$mj_title = (string) $mj_head['title'];
if ( false === strpos( $mj_title, '{' ) && preg_match( '/^(.*\S)\s+(\S+)$/u', $mj_title, $mj_m ) ) {
	$mj_title = $mj_m[1] . ' {' . $mj_m[2] . '}';
}
// The hero object: the best seller with a cut-out. On a category, the best
// seller that belongs to that category first of all (its main category), so
// categories that share best sellers still each get their own bouquet.
$mj_lead_d = null;
$mj_pool   = array();
foreach ( array_slice( $mj_ids, 0, $mj_cat ? 24 : 8 ) as $mj_id ) {
	$mj_d = yf_mj_pdata( $mj_id );
	if ( $mj_d && $mj_d['cut'] ) {
		$mj_pool[] = $mj_d;
	}
}
if ( $mj_cat && $mj_pool ) {
	$mj_own = array();
	foreach ( $mj_pool as $mj_d ) {
		$mj_cats = wc_get_product_cat_ids( $mj_d['id'] );
		if ( $mj_cats && $mj_cat === (int) end( $mj_cats ) ) {
			$mj_own[] = $mj_d;
		}
	}
	$mj_pick   = $mj_own ? $mj_own : array_slice( $mj_pool, 0, 6 );
	$mj_lead_d = $mj_own ? $mj_own[0] : $mj_pick[ $mj_cat % count( $mj_pick ) ];
} elseif ( $mj_pool ) {
	$mj_lead_d = $mj_pool[0];
}

do_action( 'woocommerce_before_main_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
?>
<div class="mj-shop">
	<header class="mj-shophead"<?php echo $mj_lead_d ? ' style="' . esc_attr( yf_mj_tint( $mj_lead_d['rgb'] ) ) . '"' : ''; ?>>
		<div class="mj-wrap mj-shophead__in">
			<div class="mj-shophead__text">
				<?php yf_shop_breadcrumbs(); ?>
				<p class="mj-kick">
					<?php
					echo esc_html( $mj_head['eyebrow'] );
					if ( $mj_total ) {
						/* translators: %s: number of products */
						echo ' · ' . esc_html( sprintf( _n( '%s gift', '%s gifts', $mj_total, 'yalla-flora' ), $mj_total ) );
					}
					?>
				</p>
				<h1 class="mj-h1 mj-shophead__title" data-mj-split><?php echo yf_mj_title( $mj_title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
				<?php if ( '' !== $mj_lead ) : ?>
					<p class="mj-lead mj-shophead__lead"><?php echo esc_html( $mj_lead ); ?></p>
				<?php endif; ?>
			</div>
			<?php if ( $mj_lead_d ) : ?>
				<figure class="mj-shophead__stage" aria-hidden="true">
					<i class="mj-shophead__glow"></i>
					<?php echo yf_mj_obj( $mj_lead_d, 'mj-shophead__obj', array( 'alt' => '', 'eager' => true, 'sizes' => '(min-width: 900px) 360px, 60vw' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
					<svg class="mj-shophead__floor" viewBox="0 0 400 60" preserveAspectRatio="none"><ellipse cx="200" cy="30" rx="196" ry="26"/><ellipse cx="200" cy="30" rx="140" ry="18"/></svg>
				</figure>
			<?php endif; ?>
		</div>
	</header>
	<?php do_action( 'woocommerce_shop_loop_header' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	<?php
	if ( $mj_total || $mj_q ) {
		echo yf_mj_get_section( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- template markup.
			array(
				'type'     => 'catalogue',
				'cat'      => $mj_cat,
				'tag'      => $mj_tag,
				's'        => $mj_q,
				'auto'     => true,
				'no_head'  => true,
				'per_page' => 12,
			)
		);
	} else {
		echo '<div class="mj-wrap mj-shop__none">';
		do_action( 'woocommerce_no_products_found' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
		echo '</div>';
	}
	?>
</div>
<?php
do_action( 'woocommerce_after_main_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
get_footer( 'shop' );
