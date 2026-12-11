<?php
/**
 * Stage section "catalogue" (LIGHT-STAGE §6.9), also the shop page's body:
 * every published product. A glass filter bar that sticks (every category
 * with its count, price bands, colour families, sort), three views (grid,
 * index, colour), tinted cards, and "Show more" with a ring that fills and
 * that also loads by itself as you scroll. Filtering asks the REST
 * catalogue (inc/modules/majorelle/rest.php) and re-orders the cards with
 * FLIP; without script, the chips are links to the shop's own pages.
 *
 * @package YallaFlora
 * @var array $args s, uid, ctx (shop: array( cat => term ID )).
 */

defined( 'ABSPATH' ) || exit;

$s     = $args['s'];
$uid   = $args['uid'];
$cat   = absint( $s['cat'] ?? 0 );
$tag   = absint( $s['tag'] ?? 0 );
$q     = trim( (string) ( $s['s'] ?? '' ) );
$f     = array(
	'cat'    => $cat,
	'tag'    => $tag,
	's'      => $q,
	'colour' => isset( $_GET['mj_colour'] ) ? sanitize_key( wp_unslash( $_GET['mj_colour'] ) ) : '', // phpcs:ignore WordPress.Security.NonceVerification -- a public filter.
	'sale'   => isset( $_GET['mj_sale'] ) ? 1 : 0, // phpcs:ignore WordPress.Security.NonceVerification
	'price'  => '',
	'sort'   => 'best',
);
$ids   = yf_mj_catalogue_ids( $f );
$all   = count( yf_mj_all_ids() );
$total = count( $ids );
$per   = max( 4, min( 48, (int) ( $s['per_page'] ?? 12 ) ) );
$cats  = yf_mj_cats();
$shop  = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );

// Price bands from the catalogue's own prices (quartiles, rounded).
$bands = array();
global $wpdb;
$prices = ! yf_wc() ? array() : array_map( 'floatval', (array) $wpdb->get_col( "SELECT l.min_price FROM {$wpdb->prefix}wc_product_meta_lookup l INNER JOIN {$wpdb->posts} p ON p.ID = l.product_id WHERE p.post_type = 'product' AND p.post_status = 'publish' AND l.min_price > 0 ORDER BY l.min_price" ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
if ( count( $prices ) >= 8 ) {
	$cuts = array();
	foreach ( array( 0.25, 0.5, 0.75 ) as $quart ) {
		$v      = $prices[ (int) floor( $quart * ( count( $prices ) - 1 ) ) ];
		$r      = $v >= 1000 ? 100 : 50;
		$cuts[] = (int) ( round( $v / $r ) * $r );
	}
	$cuts = array_values( array_unique( $cuts ) );
	$prev = '';
	foreach ( $cuts as $c ) {
		/* translators: %s: price */
		$bands[ $prev . '-' . $c ] = '' === $prev ? sprintf( __( 'Under %s', 'yalla-flora' ), yf_mj_money( $c ) ) : yf_mj_money( (float) $prev ) . ' – ' . yf_mj_money( $c );
		$prev                      = (string) $c;
	}
	/* translators: %s: price */
	$bands[ $prev . '-' ] = sprintf( __( 'Over %s', 'yalla-flora' ), yf_mj_money( (float) $prev ) );
}
$groups = array();
foreach ( yf_mj_spectrum() as $t ) {
	if ( ! isset( $groups[ $t['group'] ] ) ) {
		$groups[ $t['group'] ] = array( $t['rgb'], 0 );
	}
	++$groups[ $t['group'] ][1];
}
$names = yf_img_hue_groups();
$sorts = array(
	'best'       => __( 'Best sellers', 'yalla-flora' ),
	'new'        => __( 'Newest', 'yalla-flora' ),
	'price'      => __( 'Price, low to high', 'yalla-flora' ),
	'price-desc' => __( 'Price, high to low', 'yalla-flora' ),
);
$today = yf_mj_term( 'same-day-delivery' );
$clock = yf_mj_clock();
$views = '<div class="mj-seg mj-glass" role="radiogroup" aria-label="' . esc_attr__( 'View', 'yalla-flora' ) . '">'
	. '<button type="button" role="radio" aria-checked="true" data-mj-view="grid">' . esc_html__( 'Grid', 'yalla-flora' ) . '</button>'
	. '<button type="button" role="radio" aria-checked="false" data-mj-view="index">' . esc_html__( 'Index', 'yalla-flora' ) . '</button>'
	. '<button type="button" role="radio" aria-checked="false" data-mj-view="colour">' . esc_html__( 'Colour', 'yalla-flora' ) . '</button></div>';
?>
<div class="mj-cat" data-mj-catalogue data-auto="<?php echo empty( $s['auto'] ) ? 'click' : 'scroll'; ?>" data-per="<?php echo (int) $per; ?>" data-total="<?php echo (int) $total; ?>" data-cat="<?php echo (int) $cat; ?>" data-tag="<?php echo (int) $tag; ?>" data-s="<?php echo esc_attr( $q ); ?>" data-colour="<?php echo esc_attr( $f['colour'] ); ?>" data-sale="<?php echo (int) $f['sale']; ?>" data-endpoint="<?php echo esc_url( rest_url( 'yf-mj/v1/catalogue' ) ); ?>" data-lang="<?php echo esc_attr( function_exists( 'yf_lang' ) ? yf_lang() : '' ); ?>">
	<?php if ( empty( $s['no_head'] ) ) : ?>
		<div class="mj-wrap"><?php echo yf_mj_head( $s, $uid, array( 'aside' => $views ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
	<?php endif; ?>
	<div class="mj-filters" data-mj-filters>
		<div class="mj-wrap">
			<div class="mj-filters__bar mj-glass">
				<label class="mj-fsearch"><span class="mj-sr"><?php esc_html_e( 'Search the shop', 'yalla-flora' ); ?></span><?php echo yf_icon( 'search', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?><input type="search" data-mj-f-s value="<?php echo esc_attr( $q ); ?>" placeholder="<?php echo esc_attr( sprintf( /* translators: %d: number of products */ __( 'Search %d gifts', 'yalla-flora' ), $all ) ); ?>" autocomplete="off"></label>
				<button type="button" class="mj-ftoggle" data-mj-ftoggle aria-expanded="false" aria-controls="<?php echo esc_attr( $uid ); ?>-tools"><?php echo yf_icon( 'filter', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?><span><?php esc_html_e( 'Filter', 'yalla-flora' ); ?></span><b class="mj-num" data-mj-fcount hidden>0</b></button>
				<div class="mj-filters__chips" role="group" aria-label="<?php esc_attr_e( 'Collections', 'yalla-flora' ); ?>">
					<a class="mj-fchip<?php echo $cat ? '' : ' is-on'; ?>" href="<?php echo esc_url( $shop ); ?>" data-mj-f-cat="0" aria-pressed="<?php echo $cat ? 'false' : 'true'; ?>"><?php esc_html_e( 'All', 'yalla-flora' ); ?> <sup class="mj-num"><?php echo (int) $all; ?></sup></a>
					<?php foreach ( $cats as $c ) : ?>
						<a class="mj-fchip<?php echo $cat === $c['term_id'] ? ' is-on' : ''; ?>" href="<?php echo esc_url( $c['link'] ); ?>" data-mj-f-cat="<?php echo (int) $c['term_id']; ?>" aria-pressed="<?php echo $cat === $c['term_id'] ? 'true' : 'false'; ?>"><?php echo esc_html( $c['name'] ); ?> <sup class="mj-num"><?php echo (int) $c['count']; ?></sup></a>
					<?php endforeach; ?>
				</div>
				<div class="mj-filters__tools" id="<?php echo esc_attr( $uid ); ?>-tools">
					<?php if ( $bands ) : ?>
						<label class="mj-fsel"><span class="mj-sr"><?php esc_html_e( 'Price', 'yalla-flora' ); ?></span>
							<select data-mj-f-price>
								<option value=""><?php esc_html_e( 'Price', 'yalla-flora' ); ?></option>
								<?php foreach ( $bands as $v => $l ) : ?>
									<option value="<?php echo esc_attr( $v ); ?>"><?php echo esc_html( $l ); ?></option>
								<?php endforeach; ?>
							</select>
						</label>
					<?php endif; ?>
					<?php if ( $groups ) : ?>
						<div class="mj-fcol" role="group" aria-label="<?php esc_attr_e( 'Colour', 'yalla-flora' ); ?>">
							<span class="mj-fcol__k" aria-hidden="true"><?php esc_html_e( 'Colour', 'yalla-flora' ); ?></span>
							<?php foreach ( $names as $g => $label ) : ?>
								<?php
								if ( empty( $groups[ $g ] ) ) {
									continue;
								}
								?>
								<button type="button" class="mj-fdot" style="--c:<?php echo esc_attr( $groups[ $g ][0] ); ?>" data-mj-f-colour="<?php echo esc_attr( $g ); ?>" aria-pressed="<?php echo $f['colour'] === $g ? 'true' : 'false'; ?>" title="<?php echo esc_attr( $label . ' · ' . $groups[ $g ][1] ); ?>"><span class="mj-sr"><?php echo esc_html( $label . ' · ' . $groups[ $g ][1] ); ?></span></button>
							<?php endforeach; ?>
						</div>
					<?php endif; ?>
					<label class="mj-fsel"><span class="mj-sr"><?php esc_html_e( 'Sort', 'yalla-flora' ); ?></span>
						<select data-mj-f-sort>
							<?php foreach ( $sorts as $v => $l ) : ?>
								<option value="<?php echo esc_attr( $v ); ?>">
									<?php
									/* translators: %s: sort order */
									echo esc_html( sprintf( __( 'Sort · %s', 'yalla-flora' ), $l ) );
									?>
								</option>
							<?php endforeach; ?>
						</select>
					</label>
				</div>
			</div>
		</div>
	</div>
	<div class="mj-wrap">
			<div class="mj-filters__line mj-mono">
				<span data-mj-showing>
					<?php
					/* translators: 1: products shown, 2: products matching */
					echo esc_html( sprintf( __( 'Showing %1$s of %2$s', 'yalla-flora' ), min( $per, $total ), $total ) );
					?>
				</span>
				<?php if ( $today && $today->count && $clock['cutoff'] ) : ?>
					<span>
						<?php
						/* translators: 1: number of products, 2: cut-off time */
						echo esc_html( sprintf( __( 'Same-day available on %1$d · order before %2$s', 'yalla-flora' ), (int) $today->count, $clock['cutoff'] ) );
						?>
					</span>
				<?php endif; ?>
			</div>
	</div>
	<div class="mj-wrap">
		<ul class="mj-grid mj-cat__grid" data-mj-grid data-yf-grid aria-live="polite" aria-busy="false">
			<?php foreach ( array_slice( $ids, 0, $per ) as $k => $id ) : ?>
				<?php $p = wc_get_product( $id ); ?>
				<?php if ( $p ) : ?>
					<li data-id="<?php echo (int) $id; ?>"><?php yf_part( 'majorelle/product/card', array( 'product' => $p, 'lazy' => $k > 3, 'show_quick_add' => true ) ); ?></li>
				<?php endif; ?>
			<?php endforeach; ?>
		</ul>
		<p class="mj-cat__empty" data-mj-empty hidden><?php esc_html_e( 'Nothing matches these filters. Try fewer.', 'yalla-flora' ); ?></p>
		<div class="mj-more"<?php echo $total > $per ? '' : ' hidden'; ?> data-mj-more-wrap>
			<button type="button" class="mj-more__btn" data-mj-more>
				<span><?php esc_html_e( 'Show more gifts', 'yalla-flora' ); ?></span>
				<svg class="mj-more__ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="17" pathLength="100" style="stroke-dashoffset:<?php echo esc_attr( (string) round( 100 - 100 * min( $per, $total ) / max( 1, $total ) ) ); ?>" data-mj-more-ring/></svg>
			</button>
			<p class="mj-mono mj-more__note" data-mj-more-note>
				<?php
				/* translators: 1: shown, 2: total, 3: left */
				echo esc_html( sprintf( __( '%1$d of %2$d · %3$d more · loads by itself as you scroll', 'yalla-flora' ), min( $per, $total ), $total, max( 0, $total - $per ) ) );
				?>
			</p>
			<?php if ( $total > $per ) : ?>
				<noscript><a class="mj-btn" href="<?php echo esc_url( $shop ); ?>"><?php esc_html_e( 'See the whole shop', 'yalla-flora' ); ?></a></noscript>
			<?php endif; ?>
		</div>
	</div>
</div>
