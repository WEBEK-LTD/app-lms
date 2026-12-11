<?php
/**
 * Herbier: the shop, its collections, tags and product search
 * (docs/GREENHOUSE.md §8).
 *
 * A small sky head: the two-tone title, the real count, and the listing's
 * own best seller standing as a cut-out; a mini Colour Bloom of the listing
 * (turnable) with its colour families as chips. A glass bar under the
 * header (search, Filter, order, the Index | Panes switch remembered per
 * visitor); on phones the filters open as a sheet. The listing as the
 * home's Index rows, or as glass panes.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

yf_hb_get_header();

global $wp_query;
$hb_total = (int) $wp_query->found_posts;
$hb_view  = yf_hb_view();
$hb_term  = is_tax() ? get_queried_object() : null;
$hb_q     = is_search() ? get_search_query( false ) : '';

// The listing's products (this page), and the whole set the head speaks for.
$hb_ids = array();
while ( have_posts() ) {
	the_post();
	$hb_ids[] = get_the_ID();
}
rewind_posts();
$hb_rows = yf_hb_rows_by_ids( $hb_ids );
if ( $hb_term instanceof WP_Term ) {
	$hb_tid = (int) $hb_term->term_id;
	$hb_set = array_values(
		array_filter(
			yf_hb_rows_sorted( 'best' ),
			function ( $r ) use ( $hb_tid ) {
				return in_array( $hb_tid, $r['cats'], true );
			}
		)
	);
} elseif ( '' !== $hb_q ) {
	$hb_set = $hb_rows;
} else {
	$hb_set = yf_hb_rows_sorted( 'best' );
}

// The best seller of the set, standing in the head (a clean cut-out first).
$hb_star = yf_hb_star( $hb_set );

// Its colour families, with their counts.
$hb_fams = array();
$hb_lab  = yf_hb_family_labels();
foreach ( $hb_set as $hb_r ) {
	if ( isset( $hb_lab[ $hb_r['f'] ] ) ) {
		$hb_fams[ $hb_r['f'] ] = ( $hb_fams[ $hb_r['f'] ] ?? 0 ) + 1;
	}
}
arsort( $hb_fams );

if ( '' !== $hb_q ) {
	/* translators: %s: search terms */
	$hb_title = sprintf( __( 'Looking for {%s}', 'yalla-flora' ), $hb_q );
	$hb_lead  = '';
} elseif ( $hb_term instanceof WP_Term ) {
	$hb_title = yf_hb_two_tone( html_entity_decode( yf_hb_term_name( $hb_term ), ENT_QUOTES, 'UTF-8' ) );
	$hb_lead  = wp_strip_all_tags( term_description( $hb_term ) );
} else {
	$hb_title = __( 'The whole {greenhouse.}', 'yalla-flora' );
	$hb_lead  = __( 'Every gift of the shop, by name or as glass panes. Turn the bloom to choose by colour.', 'yalla-flora' );
}
/* translators: %s: number of products */
$hb_kick = sprintf( _n( '%s gift', '%s gifts', $hb_total, 'yalla-flora' ), number_format_i18n( $hb_total ) );
if ( $hb_fams ) {
	/* translators: %s: number of colour families */
	$hb_kick .= ' · ' . sprintf( _n( '%s colour family', '%s colour families', count( $hb_fams ), 'yalla-flora' ), number_format_i18n( count( $hb_fams ) ) );
}

$hb_hue   = yf_hb_hue_param();
$hb_fam   = yf_hb_family_param();
$hb_cats  = function_exists( 'yf_shop_category_chips' ) ? yf_shop_category_chips() : array();
$hb_grp   = function_exists( 'yf_shop_filter_groups' ) ? yf_shop_filter_groups() : array();
unset( $hb_grp['colour'] );
$hb_act   = function_exists( 'yf_shop_active_filters' ) ? yf_shop_active_filters() : array();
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
	<header class="hb-shead" data-hb-bloom data-shop="<?php echo esc_url( yf_hb_shop_url( array( 'colour' => null, 'hue' => null ) ) ); ?>">
		<div class="hb-wrap hb-shead__in">
			<div class="hb-shead__t">
				<?php if ( function_exists( 'yf_breadcrumbs' ) ) : ?>
					<div class="hb-crumbs hb-m"><?php yf_breadcrumbs(); ?></div>
				<?php endif; ?>
				<p class="hb-kick"><?php echo esc_html( $hb_kick ); ?></p>
				<h1 class="hb-h2 hb-shead__h"><?php echo yf_hb_title( $hb_title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
				<?php if ( '' !== $hb_lead ) : ?>
					<p class="hb-lead"><?php echo esc_html( $hb_lead ); ?></p>
				<?php endif; ?>
			</div>
			<?php if ( $hb_star ) : ?>
				<a class="hb-shead__star" href="<?php echo esc_url( $hb_star['u'] ); ?>">
					<span class="hb-shead__petals" aria-hidden="true"><?php echo str_repeat( '<i></i>', 7 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static markup. ?></span>
					<span class="hb-shead__img"><?php echo yf_hb_cut_img( $hb_star['id'], 'lg', array( 'loading' => 'eager', 'alt' => $hb_star['n'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
					<span class="hb-shead__tag hb-glass"><span class="hb-m"><?php echo $hb_star['b'] ? esc_html( sprintf( /* translators: %d: rank */ __( 'Best seller · %d', 'yalla-flora' ), $hb_star['b'] ) ) : esc_html__( 'No.', 'yalla-flora' ) . ' ' . esc_html( yf_hb_no( $hb_star['no'] ) ); ?></span><b><?php echo esc_html( $hb_star['n'] ); ?></b><span class="hb-m"><?php echo esc_html( $hb_star['pt'] ); ?></span></span>
				</a>
			<?php endif; ?>
			<?php if ( count( $hb_set ) > 5 ) : ?>
				<div class="hb-shead__bloom">
					<?php echo yf_hb_bloom_html( $hb_set, $hb_star ? (int) $hb_star['id'] : 0, 'mini' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				</div>
			<?php endif; ?>
		</div>
		<?php if ( $hb_fams ) : ?>
			<div class="hb-wrap">
				<nav class="hb-chips hb-shead__fams" aria-label="<?php esc_attr_e( 'Colour families', 'yalla-flora' ); ?>">
					<?php foreach ( $hb_fams as $hb_k => $hb_n ) : ?>
						<a class="hb-chip-f" href="<?php echo esc_url( yf_hb_shop_url( array( 'colour' => $hb_fam === $hb_k ? null : $hb_k, 'hue' => null ) ) ); ?>" data-hb-fam="<?php echo esc_attr( $hb_k ); ?>"<?php echo $hb_fam === $hb_k ? ' aria-current="true"' : ''; ?>><i style="background:<?php echo esc_attr( $hb_lab[ $hb_k ][1] ); ?>" aria-hidden="true"></i><?php echo esc_html( $hb_lab[ $hb_k ][0] ); ?><sup class="hb-mono"><?php echo esc_html( number_format_i18n( $hb_n ) ); ?></sup></a>
					<?php endforeach; ?>
				</nav>
			</div>
		<?php endif; ?>
	</header>

	<div class="hb-sbar-wrap">
		<div class="hb-wrap">
			<div class="hb-sbar hb-glass" data-hb-bar>
				<form class="hb-sbar__s" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
					<?php echo yf_hb_icon( 'search', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<label class="hb-vh" for="hb-shop-s"><?php esc_html_e( 'Search the shop', 'yalla-flora' ); ?></label>
					<input id="hb-shop-s" type="search" name="s" value="<?php echo esc_attr( $hb_q ); ?>" placeholder="<?php esc_attr_e( 'A flower, a colour, a name…', 'yalla-flora' ); ?>">
					<input type="hidden" name="post_type" value="product">
				</form>
				<p class="hb-sbar__count hb-m" aria-live="polite">
					<?php
					if ( 'index' === $hb_view || $hb_total <= $hb_per ) {
						/* translators: %s: number of products */
						echo esc_html( sprintf( _n( '%s gift', '%s gifts', $hb_total, 'yalla-flora' ), number_format_i18n( $hb_total ) ) );
					} else {
						/* translators: 1: first, 2: last, 3: total */
						echo esc_html( sprintf( __( '%1$s–%2$s of %3$s', 'yalla-flora' ), number_format_i18n( $hb_from ), number_format_i18n( $hb_to ), number_format_i18n( $hb_total ) ) );
					}
					?>
				</p>
				<div class="hb-sbar__tools">
					<?php if ( true ) : ?>
						<button type="button" class="hb-pill hb-sbar__filter" data-yf-open="hb-refine" aria-controls="hb-refine" aria-haspopup="dialog"><?php echo yf_hb_icon( 'tune', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'Filter', 'yalla-flora' ); ?></span><?php echo $hb_act ? '<sup class="hb-mono">' . (int) count( $hb_act ) . '</sup>' : ''; ?></button>
					<?php endif; ?>
					<form class="hb-sort" method="get" action="<?php echo esc_url( yf_hb_shop_url( array( 'orderby' => null ) ) ); ?>">
						<label class="hb-vh" for="hb-orderby"><?php esc_html_e( 'Order', 'yalla-flora' ); ?></label>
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
						<noscript><button type="submit" class="hb-pill"><?php esc_html_e( 'Sort', 'yalla-flora' ); ?></button></noscript>
					</form>
					<div class="hb-views" role="group" aria-label="<?php esc_attr_e( 'View', 'yalla-flora' ); ?>">
						<a class="hb-tab<?php echo 'index' === $hb_view ? ' is-on' : ''; ?>" href="<?php echo esc_url( yf_hb_shop_url( array( 'view' => 'index' ) ) ); ?>" data-hb-view="index"<?php echo 'index' === $hb_view ? ' aria-current="true"' : ''; ?>><?php esc_html_e( 'Index', 'yalla-flora' ); ?></a>
						<a class="hb-tab<?php echo 'index' !== $hb_view ? ' is-on' : ''; ?>" href="<?php echo esc_url( yf_hb_shop_url( array( 'view' => 'panes' ) ) ); ?>" data-hb-view="panes"<?php echo 'index' !== $hb_view ? ' aria-current="true"' : ''; ?>><?php esc_html_e( 'Panes', 'yalla-flora' ); ?></a>
					</div>
				</div>
			</div>
		</div>
	</div>

	<div class="hb-wrap">
		<?php if ( $hb_cats ) : ?>
			<nav class="hb-chips hb-shop__cats" aria-label="<?php esc_attr_e( 'Collections', 'yalla-flora' ); ?>">
				<?php foreach ( $hb_cats as $hb_c ) : ?>
					<a class="hb-tab<?php echo $hb_c[2] ? ' is-on' : ''; ?>" href="<?php echo esc_url( $hb_c[1] ); ?>"<?php echo $hb_c[2] ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $hb_c[0] ); ?></a>
				<?php endforeach; ?>
			</nav>
		<?php endif; ?>

		<?php if ( $hb_act || null !== $hb_hue || '' !== $hb_fam ) : ?>
			<ul class="hb-active">
				<?php foreach ( $hb_act as $hb_a ) : ?>
					<li><a href="<?php echo esc_url( $hb_a[1] ); ?>"><?php echo esc_html( $hb_a[0] ); ?> <span aria-hidden="true">×</span><span class="hb-vh"><?php esc_html_e( 'Remove', 'yalla-flora' ); ?></span></a></li>
				<?php endforeach; ?>
				<?php if ( '' !== $hb_fam && isset( $hb_lab[ $hb_fam ] ) ) : ?>
					<li><a href="<?php echo esc_url( yf_hb_shop_url( array( 'colour' => null ) ) ); ?>"><i class="hb-hue-dot" style="--c:<?php echo esc_attr( $hb_lab[ $hb_fam ][1] ); ?>"></i><?php echo esc_html( $hb_lab[ $hb_fam ][0] ); ?> <span aria-hidden="true">×</span><span class="hb-vh"><?php esc_html_e( 'Remove', 'yalla-flora' ); ?></span></a></li>
				<?php endif; ?>
				<?php if ( null !== $hb_hue ) : ?>
					<?php $hb_hk = $hb_hue < 0 ? 'white' : yf_hb_family_of( $hb_hue ); ?>
					<li><a href="<?php echo esc_url( yf_hb_shop_url( array( 'hue' => null ) ) ); ?>"><i class="hb-hue-dot" style="--c:<?php echo esc_attr( $hb_hue < 0 ? '#e8e4dc' : 'hsl(' . (int) $hb_hue . ' 70% 50%)' ); ?>"></i><?php echo esc_html( isset( $hb_lab[ $hb_hk ] ) ? $hb_lab[ $hb_hk ][0] : '' ); ?> <span aria-hidden="true">×</span></a></li>
				<?php endif; ?>
			</ul>
		<?php endif; ?>

		<div class="hb-results" id="hb-results" data-hb-results>
			<?php
			do_action( 'woocommerce_before_shop_loop' );
			if ( $hb_rows ) {
				if ( 'index' === $hb_view ) {
					echo '<ol class="hb-ix__rows hb-ix__rows--shop" data-hb-ix-rows>';
					foreach ( $hb_rows as $hb_r ) {
						echo yf_hb_index_row_html( $hb_r ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
					}
					echo '</ol>';
				} else {
					echo '<ul class="hb-panes">';
					foreach ( $hb_rows as $hb_k => $hb_r ) {
						echo yf_hb_pane_html( $hb_r, $hb_k ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
					}
					echo '</ul>';
					yf_hb_part( 'shop/pagination' );
				}
			} else {
				yf_hb_part( 'shop/empty' );
			}
			?>
		</div>
	</div>
	<?php if ( 'index' === $hb_view ) : ?>
		<div class="hb-ix__float" data-hb-float aria-hidden="true"><span class="hb-ix__float-img"></span><span class="hb-ix__stamp"></span></div>
	<?php endif; ?>
	<?php echo yf_hb_rows_print(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON, escaped for a script tag. ?>

	<?php if ( true ) : ?>
		<div class="hb-refine" id="hb-refine" role="dialog" aria-modal="true" aria-labelledby="hb-refine-t" data-yf-layer hidden>
			<div class="hb-refine__scrim" data-yf-close></div>
			<div class="hb-refine__panel">
				<div class="hb-refine__top">
					<h2 class="hb-refine__h" id="hb-refine-t"><?php esc_html_e( 'Filter', 'yalla-flora' ); ?></h2>
					<button type="button" class="hb-pill hb-glass" data-yf-close><?php esc_html_e( 'Close', 'yalla-flora' ); ?><?php echo yf_hb_icon( 'close', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
				</div>
				<section class="hb-refine__group hb-refine__group--view">
					<h3 class="hb-kick"><?php esc_html_e( 'View', 'yalla-flora' ); ?></h3>
					<ul>
						<li><a class="hb-tab<?php echo 'index' === $hb_view ? ' is-on' : ''; ?>" href="<?php echo esc_url( yf_hb_shop_url( array( 'view' => 'index' ) ) ); ?>" data-hb-view="index"><?php esc_html_e( 'Index', 'yalla-flora' ); ?></a></li>
						<li><a class="hb-tab<?php echo 'index' !== $hb_view ? ' is-on' : ''; ?>" href="<?php echo esc_url( yf_hb_shop_url( array( 'view' => 'panes' ) ) ); ?>" data-hb-view="panes"><?php esc_html_e( 'Panes', 'yalla-flora' ); ?></a></li>
					</ul>
				</section>
				<section class="hb-refine__group hb-refine__group--order">
					<h3 class="hb-kick"><?php esc_html_e( 'Order', 'yalla-flora' ); ?></h3>
					<ul>
						<?php foreach ( $hb_sorts as $hb_k => $hb_l ) : ?>
							<li><a class="hb-tab<?php echo $hb_sort === $hb_k ? ' is-on' : ''; ?>" href="<?php echo esc_url( yf_hb_shop_url( array( 'orderby' => $hb_k ) ) ); ?>"<?php echo $hb_sort === $hb_k ? ' aria-current="true"' : ''; ?>><?php echo esc_html( $hb_l ); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</section>
				<?php foreach ( $hb_grp as $hb_group ) : ?>
					<section class="hb-refine__group">
						<h3 class="hb-kick"><?php echo esc_html( $hb_group['title'] ); ?></h3>
						<ul>
							<?php foreach ( (array) $hb_group['options'] as $hb_o ) : ?>
								<li><a class="hb-tab<?php echo ! empty( $hb_o['on'] ) ? ' is-on' : ''; ?>" href="<?php echo esc_url( $hb_o['url'] ); ?>"<?php echo ! empty( $hb_o['on'] ) ? ' aria-current="true"' : ''; ?>><?php echo esc_html( $hb_o['label'] ); ?></a></li>
							<?php endforeach; ?>
						</ul>
					</section>
				<?php endforeach; ?>
				<?php if ( $hb_act && function_exists( 'yf_shop_clear_url' ) ) : ?>
					<a class="hb-btn" href="<?php echo esc_url( yf_shop_clear_url() ); ?>"><?php esc_html_e( 'Clear every filter', 'yalla-flora' ); ?><span class="hb-btn__arrow" aria-hidden="true"><?php echo yf_hb_icon( 'close', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></a>
				<?php endif; ?>
			</div>
		</div>
	<?php endif; ?>
</div>
<?php
yf_hb_get_footer();
