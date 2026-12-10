<?php
/**
 * Herbier: the shop, its categories, tags and product search.
 *
 * A catalogue head (the family's name, its count, its description), the
 * colour strip, the families as a numbered row, the refine panel, the
 * view switch (plates | index, remembered per visitor) and the listing.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

yf_hb_get_header();

global $wp_query;
$hb_total = (int) $wp_query->found_posts;
$hb_view  = yf_hb_view();
$hb_term  = is_tax() ? get_queried_object() : null;
$hb_head  = function_exists( 'yf_shop_archive_head' ) ? yf_shop_archive_head() : array();
$hb_title = '';
$hb_lead  = '';
if ( is_search() ) {
	/* translators: %s: search terms */
	$hb_title = yf_hb_title( sprintf( __( 'Specimens for {%s}', 'yalla-flora' ), get_search_query( false ) ) );
} elseif ( $hb_term instanceof WP_Term ) {
	$hb_title = esc_html( $hb_term->name );
	$hb_lead  = wp_strip_all_tags( term_description( $hb_term ) );
} else {
	$hb_title = yf_hb_title( __( 'The {herbarium}', 'yalla-flora' ) );
	$hb_lead  = __( 'Every bouquet of the shop, numbered and filed: open a plate to see its stems, its colours and when it can be at the door.', 'yalla-flora' );
}
$hb_hue  = yf_hb_hue_param();
$hb_cats = function_exists( 'yf_shop_category_chips' ) ? yf_shop_category_chips() : array();
$hb_grp  = function_exists( 'yf_shop_filter_groups' ) ? yf_shop_filter_groups() : array();
unset( $hb_grp['colour'] );
$hb_act  = function_exists( 'yf_shop_active_filters' ) ? yf_shop_active_filters() : array();
$hb_paged = max( 1, (int) get_query_var( 'paged' ) );
$hb_per   = (int) $wp_query->get( 'posts_per_page' );
$hb_from  = $hb_total ? ( $hb_paged - 1 ) * $hb_per + 1 : 0;
$hb_to    = min( $hb_total, $hb_paged * $hb_per );
$hb_sorts = (array) apply_filters( // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
	'woocommerce_catalog_orderby',
	array(
		'menu_order' => __( 'Catalogue order', 'yalla-flora' ),
		'popularity' => __( 'Most sent', 'yalla-flora' ),
		'date'       => __( 'Newest', 'yalla-flora' ),
		'price'      => __( 'Price, low to high', 'yalla-flora' ),
		'price-desc' => __( 'Price, high to low', 'yalla-flora' ),
	)
);
unset( $hb_sorts['rating'] );
// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only.
$hb_sort = isset( $_GET['orderby'] ) ? sanitize_key( wp_unslash( $_GET['orderby'] ) ) : 'menu_order';
?>
<div class="hb-shop" data-hb-shop>
	<header class="hb-title hb-title--shop">
		<div class="hb-wrap hb-title__in">
			<div class="hb-title__ref">
				<?php if ( function_exists( 'yf_breadcrumbs' ) ) : ?>
					<div class="hb-crumbs"><?php yf_breadcrumbs(); ?></div>
				<?php endif; ?>
				<p class="hb-label"><span class="hb-mono"><?php echo esc_html( yf_hb_no( $hb_total ) ); ?></span> <?php echo esc_html( _n( 'specimen', 'specimens', $hb_total, 'yalla-flora' ) ); ?></p>
			</div>
			<h1 class="hb-title__h"><?php echo $hb_title; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?></h1>
			<?php if ( '' !== $hb_lead ) : ?>
				<p class="hb-title__lead"><?php echo esc_html( $hb_lead ); ?></p>
			<?php endif; ?>
		</div>
	</header>

	<div class="hb-wrap">
		<?php echo yf_hb_strip_html( array( 'context' => 'shop' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>

		<?php if ( $hb_cats ) : ?>
			<nav class="hb-fams" aria-label="<?php esc_attr_e( 'Families', 'yalla-flora' ); ?>">
				<ol>
					<?php foreach ( $hb_cats as $hb_k => $hb_c ) : ?>
						<li><a href="<?php echo esc_url( $hb_c[1] ); ?>"<?php echo $hb_c[2] ? ' aria-current="page"' : ''; ?>><span class="hb-mono"><?php echo esc_html( str_pad( (string) $hb_k, 2, '0', STR_PAD_LEFT ) ); ?></span><?php echo esc_html( $hb_c[0] ); ?></a></li>
					<?php endforeach; ?>
				</ol>
			</nav>
		<?php endif; ?>

		<div class="hb-bar" data-hb-bar>
			<p class="hb-bar__count hb-mono" aria-live="polite">
				<?php
				if ( 'index' === $hb_view || $hb_total <= $hb_per ) {
					/* translators: %s: number of products */
					echo esc_html( sprintf( _n( '%s specimen', '%s specimens', $hb_total, 'yalla-flora' ), yf_hb_no( $hb_total ) ) );
				} else {
					/* translators: 1: first, 2: last, 3: total */
					echo esc_html( sprintf( __( '%1$s–%2$s of %3$s', 'yalla-flora' ), yf_hb_no( $hb_from ), yf_hb_no( $hb_to ), yf_hb_no( $hb_total ) ) );
				}
				?>
			</p>
			<div class="hb-bar__tools">
				<?php if ( $hb_grp ) : ?>
					<button type="button" class="hb-btn hb-btn--line" data-yf-open="hb-refine" aria-controls="hb-refine" aria-haspopup="dialog"><?php echo yf_hb_icon( 'filter', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'Refine', 'yalla-flora' ); ?></span><?php echo $hb_act ? '<span class="hb-mono">(' . (int) count( $hb_act ) . ')</span>' : ''; ?></button>
				<?php endif; ?>
				<form class="hb-sort" method="get" action="<?php echo esc_url( yf_hb_shop_url( array( 'orderby' => null ) ) ); ?>">
					<label class="screen-reader-text" for="hb-orderby"><?php esc_html_e( 'Order', 'yalla-flora' ); ?></label>
					<select id="hb-orderby" name="orderby" data-hb-autosubmit>
						<?php foreach ( $hb_sorts as $hb_k => $hb_l ) : ?>
							<option value="<?php echo esc_attr( $hb_k ); ?>" <?php selected( $hb_sort, $hb_k ); ?>><?php echo esc_html( $hb_l ); ?></option>
						<?php endforeach; ?>
					</select>
					<?php
					// phpcs:disable WordPress.Security.NonceVerification.Recommended -- carry the read-only filters.
					foreach ( $_GET as $hb_k => $hb_v ) {
						if ( 'orderby' === $hb_k || 'paged' === $hb_k || is_array( $hb_v ) ) {
							continue;
						}
						echo '<input type="hidden" name="' . esc_attr( sanitize_key( $hb_k ) ) . '" value="' . esc_attr( sanitize_text_field( wp_unslash( $hb_v ) ) ) . '">';
					}
					// phpcs:enable
					?>
					<noscript><button type="submit" class="hb-btn hb-btn--line"><?php esc_html_e( 'Sort', 'yalla-flora' ); ?></button></noscript>
				</form>
				<div class="hb-views" role="group" aria-label="<?php esc_attr_e( 'View', 'yalla-flora' ); ?>">
					<a href="<?php echo esc_url( yf_hb_shop_url( array( 'view' => 'plates' ) ) ); ?>" data-hb-view="plates"<?php echo 'plates' === $hb_view ? ' aria-current="true"' : ''; ?>><?php echo yf_hb_icon( 'grid', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'Plates', 'yalla-flora' ); ?></span></a>
					<a href="<?php echo esc_url( yf_hb_shop_url( array( 'view' => 'index' ) ) ); ?>" data-hb-view="index"<?php echo 'index' === $hb_view ? ' aria-current="true"' : ''; ?>><?php echo yf_hb_icon( 'list', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'Index', 'yalla-flora' ); ?></span></a>
				</div>
			</div>
		</div>

		<?php $hb_fam = yf_hb_family_param(); ?>
		<?php if ( $hb_act || null !== $hb_hue || '' !== $hb_fam ) : ?>
			<ul class="hb-active">
				<?php foreach ( $hb_act as $hb_a ) : ?>
					<li><a href="<?php echo esc_url( $hb_a[1] ); ?>"><?php echo esc_html( $hb_a[0] ); ?> <span aria-hidden="true">×</span><span class="screen-reader-text"><?php esc_html_e( 'Remove', 'yalla-flora' ); ?></span></a></li>
				<?php endforeach; ?>
				<?php if ( '' !== $hb_fam ) : ?>
					<li><a href="<?php echo esc_url( yf_hb_shop_url( array( 'colour' => null ) ) ); ?>"><?php echo esc_html( yf_hb_families()[ $hb_fam ] ); ?> <span aria-hidden="true">×</span><span class="screen-reader-text"><?php esc_html_e( 'Remove', 'yalla-flora' ); ?></span></a></li>
				<?php endif; ?>
				<?php if ( null !== $hb_hue ) : ?>
					<li><a href="<?php echo esc_url( yf_hb_shop_url( array( 'hue' => null ) ) ); ?>"><i class="hb-hue-dot" style="--c:<?php echo esc_attr( $hb_hue < 0 ? '#e8e4dc' : 'hsl(' . (int) $hb_hue . ' 70% 50%)' ); ?>"></i><?php echo esc_html( $hb_hue < 0 ? yf_hb_families()['white'] : yf_hb_families()[ yf_hb_family_of( $hb_hue ) ] ); ?> <span aria-hidden="true">×</span></a></li>
				<?php endif; ?>
			</ul>
		<?php endif; ?>

		<div class="hb-results" id="hb-results" data-hb-results>
			<?php
			do_action( 'woocommerce_before_shop_loop' );
			if ( have_posts() ) {
				$hb_products = array();
				while ( have_posts() ) {
					the_post();
					$hb_p = wc_get_product( get_the_ID() );
					if ( $hb_p ) {
						$hb_products[] = $hb_p;
					}
				}
				if ( 'index' === $hb_view ) {
					echo yf_hb_index_table( $hb_products ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				} else {
					echo yf_hb_plates( $hb_products, array( 'layout' => 'grid' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				}
				if ( 'index' !== $hb_view ) {
					yf_hb_part( 'shop/pagination' );
				}
			} else {
				yf_hb_part( 'shop/empty' );
			}
			?>
		</div>
	</div>

	<?php if ( $hb_grp ) : ?>
		<div class="hb-refine" id="hb-refine" role="dialog" aria-modal="true" aria-labelledby="hb-refine-t" data-yf-layer hidden>
			<div class="hb-refine__scrim" data-yf-close></div>
			<div class="hb-refine__panel">
				<div class="hb-refine__top">
					<h2 class="hb-label" id="hb-refine-t"><?php esc_html_e( 'Refine', 'yalla-flora' ); ?></h2>
					<button type="button" class="hb-tool" data-yf-close><?php echo yf_hb_icon( 'close', 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span class="hb-tool__t"><?php esc_html_e( 'Close', 'yalla-flora' ); ?></span></button>
				</div>
				<?php
				$hb_g = 0;
				foreach ( $hb_grp as $hb_id => $hb_group ) :
					++$hb_g;
					?>
					<section class="hb-refine__group">
						<h3><span class="hb-mono"><?php echo esc_html( str_pad( (string) $hb_g, 2, '0', STR_PAD_LEFT ) ); ?></span> <?php echo esc_html( $hb_group['title'] ); ?></h3>
						<ul>
							<?php foreach ( (array) $hb_group['options'] as $hb_o ) : ?>
								<li><a href="<?php echo esc_url( $hb_o['url'] ); ?>"<?php echo ! empty( $hb_o['on'] ) ? ' aria-current="true"' : ''; ?>><span class="hb-check" aria-hidden="true"></span><?php echo esc_html( $hb_o['label'] ); ?></a></li>
							<?php endforeach; ?>
						</ul>
					</section>
				<?php endforeach; ?>
				<?php if ( $hb_act && function_exists( 'yf_shop_clear_url' ) ) : ?>
					<a class="hb-btn hb-btn--line" href="<?php echo esc_url( yf_shop_clear_url() ); ?>"><?php esc_html_e( 'Clear every filter', 'yalla-flora' ); ?></a>
				<?php endif; ?>
			</div>
		</div>
	<?php endif; ?>
</div>
<?php
yf_hb_get_footer();
