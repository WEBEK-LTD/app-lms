<?php
/**
 * Shop filters: category chips, the filter bar (a bottom sheet on phones),
 * the result count, sorting and the active filters. Plain links: every
 * choice is a WooCommerce query, no AJAX.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_chips  = yf_shop_category_chips();
$yf_groups = yf_shop_filter_groups();
$yf_active = yf_shop_active_filters();
$yf_total  = (int) wc_get_loop_prop( 'total' );

// Sorting, as WooCommerce's catalog ordering.
$yf_sorts = array(
	'menu_order' => __( 'Our selection', 'yalla-flora' ),
	'popularity' => __( 'Most loved', 'yalla-flora' ),
	'rating'     => __( 'Best rated', 'yalla-flora' ),
	'date'       => __( 'Newest', 'yalla-flora' ),
	'price'      => __( 'Price: low to high', 'yalla-flora' ),
	'price-desc' => __( 'Price: high to low', 'yalla-flora' ),
);
if ( ! wc_review_ratings_enabled() ) {
	unset( $yf_sorts['rating'] );
}
if ( is_search() ) {
	$yf_sorts = array_merge( array( 'relevance' => __( 'Relevance', 'yalla-flora' ) ), $yf_sorts );
	unset( $yf_sorts['menu_order'] );
}
$yf_sorts       = apply_filters( 'woocommerce_catalog_orderby', $yf_sorts ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
$yf_default     = is_search() ? 'relevance' : apply_filters( 'woocommerce_default_catalog_orderby', get_option( 'woocommerce_default_catalog_orderby', 'menu_order' ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
$yf_orderby     = '' !== yf_shop_param( 'orderby' ) ? wc_clean( yf_shop_param( 'orderby' ) ) : $yf_default;
$yf_on_count    = count( $yf_active );
$yf_has_filters = false;
foreach ( $yf_groups as $yf_g ) {
	if ( ! empty( $yf_g['options'] ) ) {
		$yf_has_filters = true;
		break;
	}
}
?>
<div class="yf-shopbar">
	<?php if ( count( $yf_chips ) > 1 ) : ?>
		<nav class="yf-catchips" aria-label="<?php esc_attr_e( 'Collections', 'yalla-flora' ); ?>">
			<ul class="yf-catchips__list">
				<?php foreach ( $yf_chips as $yf_c ) : ?>
					<li><a class="yf-chip<?php echo $yf_c[2] ? ' is-on' : ''; ?>" href="<?php echo esc_url( $yf_c[1] ); ?>"<?php echo $yf_c[2] ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $yf_c[0] ); ?></a></li>
				<?php endforeach; ?>
			</ul>
		</nav>
	<?php endif; ?>

	<div class="yf-toolbar">
		<?php if ( $yf_has_filters ) : ?>
			<button type="button" class="yf-toolbar__open" data-yf-sheet-open="yf-filters" aria-controls="yf-filters" aria-expanded="false">
				<?php yf_e_icon( 'filter', 18 ); ?>
				<span><?php esc_html_e( 'Filter', 'yalla-flora' ); ?></span>
				<?php if ( $yf_on_count ) : ?>
					<span class="yf-toolbar__badge"><?php echo esc_html( yf_num( $yf_on_count ) ); ?></span>
				<?php endif; ?>
			</button>

			<div class="yf-filters" id="yf-filters" data-yf-sheet>
				<div class="yf-filters__scrim" data-yf-sheet-close></div>
				<div class="yf-filters__panel" role="dialog" aria-modal="true" aria-labelledby="yf-filters-title">
					<div class="yf-filters__head">
						<h2 class="yf-filters__title" id="yf-filters-title"><?php esc_html_e( 'Filter the bouquets', 'yalla-flora' ); ?></h2>
						<button type="button" class="yf-icon-btn" data-yf-sheet-close aria-label="<?php esc_attr_e( 'Close', 'yalla-flora' ); ?>"><?php yf_e_icon( 'close', 20 ); ?></button>
					</div>
					<div class="yf-filters__groups">
						<?php
						foreach ( $yf_groups as $yf_gid => $yf_g ) :
							if ( empty( $yf_g['options'] ) ) {
								continue;
							}
							$yf_g_on = count( wp_list_filter( $yf_g['options'], array( 'on' => true ) ) );
							?>
							<details class="yf-fgroup yf-fgroup--<?php echo esc_attr( $yf_gid ); ?>" data-yf-fgroup>
								<summary class="yf-fgroup__sum">
									<span><?php echo esc_html( $yf_g['title'] ); ?></span>
									<?php if ( $yf_g_on ) : ?>
										<span class="yf-fgroup__n"><?php echo esc_html( yf_num( $yf_g_on ) ); ?></span>
									<?php endif; ?>
									<?php yf_e_icon( 'chevron-down', 18, 'yf-fgroup__chev' ); ?>
								</summary>
								<ul class="yf-fgroup__opts">
									<?php foreach ( $yf_g['options'] as $yf_o ) : ?>
										<li>
											<a class="yf-chip<?php echo ! empty( $yf_o['on'] ) ? ' is-on' : ''; ?>" href="<?php echo esc_url( $yf_o['url'] ); ?>" rel="nofollow"<?php echo ! empty( $yf_o['on'] ) ? ' aria-current="true"' : ''; ?>>
												<?php if ( ! empty( $yf_o['swatch'] ) ) : ?>
													<span class="yf-chip__dot" style="background:<?php echo esc_attr( $yf_o['swatch'] ); ?>" aria-hidden="true"></span>
												<?php endif; ?>
												<?php echo esc_html( $yf_o['label'] ); ?>
											</a>
										</li>
									<?php endforeach; ?>
								</ul>
							</details>
						<?php endforeach; ?>
					</div>
					<div class="yf-filters__foot">
						<?php if ( $yf_on_count ) : ?>
							<a class="yf-btn yf-btn--link" href="<?php echo esc_url( yf_shop_clear_url() ); ?>"><?php esc_html_e( 'Clear all', 'yalla-flora' ); ?></a>
						<?php endif; ?>
						<button type="button" class="yf-btn yf-btn--primary" data-yf-sheet-close>
							<?php
							/* translators: %s: number of products */
							echo esc_html( sprintf( _n( 'Show %s bouquet', 'Show %s bouquets', $yf_total, 'yalla-flora' ), yf_num( $yf_total ) ) );
							?>
						</button>
					</div>
				</div>
			</div>
		<?php endif; ?>

		<p class="yf-toolbar__count woocommerce-result-count" role="status">
			<?php
			/* translators: %s: number of products */
			echo esc_html( sprintf( _n( '%s bouquet', '%s bouquets', $yf_total, 'yalla-flora' ), yf_num( $yf_total ) ) );
			?>
		</p>

		<?php if ( $yf_total > 1 && $yf_sorts ) : ?>
			<form class="yf-sort woocommerce-ordering" method="get" action="<?php echo esc_url( yf_shop_archive_base() ); ?>">
				<label class="yf-sort__label" for="yf-orderby"><?php esc_html_e( 'Sort', 'yalla-flora' ); ?></label>
				<select name="orderby" id="yf-orderby" class="yf-sort__select orderby" data-yf-autosubmit>
					<?php foreach ( $yf_sorts as $yf_k => $yf_label ) : ?>
						<option value="<?php echo esc_attr( $yf_k ); ?>" <?php selected( $yf_orderby, $yf_k ); ?>><?php echo esc_html( $yf_label ); ?></option>
					<?php endforeach; ?>
				</select>
				<?php
				foreach ( yf_shop_filter_params() as $yf_k ) {
					if ( 'orderby' === $yf_k ) {
						continue;
					}
					$yf_v = 's' === $yf_k && is_search() ? get_search_query( false ) : yf_shop_param( $yf_k );
					if ( 'post_type' === $yf_k && is_search() ) {
						$yf_v = 'product';
					}
					if ( 'product_tag' === $yf_k && '' === $yf_v && is_product_tag() && get_queried_object() instanceof WP_Term ) {
						$yf_v = get_queried_object()->slug; // Tag pages sort the whole shop filtered by the tag.
					}
					if ( '' !== $yf_v ) {
						echo '<input type="hidden" name="' . esc_attr( $yf_k ) . '" value="' . esc_attr( $yf_v ) . '">';
					}
				}
				?>
				<noscript><button type="submit" class="yf-btn yf-btn--sm"><?php esc_html_e( 'Sort', 'yalla-flora' ); ?></button></noscript>
			</form>
		<?php endif; ?>
	</div>

	<?php if ( $yf_active ) : ?>
		<div class="yf-active" aria-label="<?php esc_attr_e( 'Active filters', 'yalla-flora' ); ?>" role="group">
			<?php foreach ( $yf_active as $yf_a ) : ?>
				<a class="yf-chip is-on yf-active__chip" href="<?php echo esc_url( $yf_a[1] ); ?>" rel="nofollow">
					<span><?php echo esc_html( $yf_a[0] ); ?></span>
					<?php yf_e_icon( 'close', 14 ); ?>
					<span class="screen-reader-text"><?php esc_html_e( 'Remove this filter', 'yalla-flora' ); ?></span>
				</a>
			<?php endforeach; ?>
			<a class="yf-active__clear" href="<?php echo esc_url( yf_shop_clear_url() ); ?>"><?php esc_html_e( 'Clear all', 'yalla-flora' ); ?></a>
		</div>
	<?php endif; ?>
</div>
