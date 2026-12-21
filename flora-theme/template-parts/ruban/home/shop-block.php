<?php
/**
 * Ruban: the "All N gifts" block (docs/RUBAN.md §6.14–6.15): title, chips
 * with real counts, the sort, leaf cards and the pull tab. Drawn by
 * yf_rb_shop_block(); the script (assets/ruban/js/rb-shop.js) filters,
 * sorts and pulls more over yalla-flora/v1/rb/products.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_res  = (array) ( $args['res'] ?? array() );
$rb_a    = (array) ( $args['args'] ?? array() );
$rb_id   = sanitize_key( (string) ( $rb_a['id'] ?? 'shop' ) );
$rb_tag  = in_array( $rb_a['title_tag'] ?? 'h2', array( 'h1', 'h2' ), true ) ? $rb_a['title_tag'] : 'h2';
$rb_all  = (int) $rb_res['all'];
$rb_anch = ! empty( $rb_a['anchors'] );
$rb_per  = yf_rb_pull_size();
$rb_sort = array(
	'soonest'    => __( 'Arrives soonest', 'yalla-flora' ),
	'best'       => __( 'Best sellers', 'yalla-flora' ),
	'price'      => __( 'Price, low to high', 'yalla-flora' ),
	'price-desc' => __( 'Price, high to low', 'yalla-flora' ),
	'new'        => __( 'Newest', 'yalla-flora' ),
);
/* translators: %s: number of gifts */
$rb_title = sprintf( _n( 'All {%s} gift', 'All {%s} gifts', $rb_all, 'yalla-flora' ), yf_num( $rb_all ) );
?>
<div class="rb-shopb" data-rb-shop data-first="<?php echo (int) ( $rb_a['first'] ?? 10 ); ?>" data-per="<?php echo (int) $rb_per; ?>" data-zone="<?php echo esc_attr( (string) ( $rb_a['zone'] ?? '' ) ); ?>">
	<div class="rb-shopb__top">
		<<?php echo esc_html( $rb_tag ); ?> class="rb-h2 rb-shopb__t" id="<?php echo esc_attr( $rb_id ); ?>-t" data-rb-shop-t><?php echo yf_rb_two_tone( $rb_title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></<?php echo esc_html( $rb_tag ); ?>>
		<label class="rb-sort">
			<span class="rb-sort__k"><?php esc_html_e( 'Sort:', 'yalla-flora' ); ?></span>
			<select data-rb-shop-sort aria-label="<?php esc_attr_e( 'Sort the gifts', 'yalla-flora' ); ?>">
				<?php foreach ( $rb_sort as $rb_k => $rb_l ) : ?>
					<option value="<?php echo esc_attr( $rb_k ); ?>"<?php selected( 'soonest', $rb_k ); ?>><?php echo esc_html( $rb_l ); ?></option>
				<?php endforeach; ?>
			</select>
			<?php yf_e_icon( 'expand_more', 20 ); ?>
		</label>
	</div>
	<div class="rb-chips" role="group" aria-label="<?php esc_attr_e( 'Show', 'yalla-flora' ); ?>" data-rb-chips>
		<?php foreach ( (array) $rb_res['chips'] as $rb_c ) : ?>
			<button type="button" class="rb-chipf<?php echo 'today' === $rb_c['k'] ? ' is-today' : ''; ?>" data-k="<?php echo esc_attr( $rb_c['k'] ); ?>" aria-pressed="<?php echo 'all' === $rb_c['k'] ? 'true' : 'false'; ?>">
				<?php if ( 'today' === $rb_c['k'] ) : ?>
					<?php yf_e_icon( 'bolt', 17 ); ?>
				<?php endif; ?>
				<span><?php echo esc_html( $rb_c['label'] ); ?></span><sup data-n><?php echo esc_html( yf_num( (int) $rb_c['count'] ) ); ?></sup>
			</button>
		<?php endforeach; ?>
		<?php if ( ! empty( $rb_res['colours'] ) ) : ?>
			<button type="button" class="rb-chipf rb-chipf--col" data-rb-colours-toggle aria-expanded="false" aria-controls="<?php echo esc_attr( $rb_id ); ?>-colours"><?php yf_e_icon( 'palette', 17 ); ?><span><?php esc_html_e( 'Colour', 'yalla-flora' ); ?></span></button>
		<?php endif; ?>
	</div>
	<?php if ( ! empty( $rb_res['colours'] ) ) : ?>
		<div class="rb-cols" id="<?php echo esc_attr( $rb_id ); ?>-colours" role="group" aria-label="<?php esc_attr_e( 'Colour', 'yalla-flora' ); ?>" hidden data-rb-colours>
			<?php foreach ( (array) $rb_res['colours'] as $rb_c ) : ?>
				<button type="button" class="rb-col" data-k="col:<?php echo esc_attr( $rb_c['k'] ); ?>" aria-pressed="false" style="<?php echo esc_attr( '--sw:' . $rb_c['swatch'] ); ?>"><i aria-hidden="true"></i><span><?php echo esc_html( $rb_c['label'] ); ?></span><sup><?php echo esc_html( yf_num( (int) $rb_c['count'] ) ); ?></sup></button>
			<?php endforeach; ?>
		</div>
	<?php endif; ?>
	<?php if ( $rb_anch ) : ?>
		<span class="rb-anchor rb-anchor--shop1" data-rb-anchor="main:50" aria-hidden="true"></span>
	<?php endif; ?>
	<div class="rb-grid" data-rb-grid aria-live="polite" aria-busy="false">
		<?php foreach ( (array) $rb_res['products'] as $rb_k => $rb_p ) : ?>
			<?php echo yf_rb_card_html( $rb_p, array( 'lazy' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php endforeach; ?>
	</div>
	<p class="rb-grid__none" data-rb-none hidden><?php esc_html_e( 'No gift matches these choices. Try another one.', 'yalla-flora' ); ?></p>
	<div class="rb-more" data-rb-more<?php echo $rb_res['more'] ? '' : ' hidden'; ?>>
		<?php if ( $rb_anch ) : ?>
			<span class="rb-anchor rb-anchor--shop2" data-rb-anchor="main:56" aria-hidden="true"></span>
		<?php endif; ?>
		<button type="button" class="rb-pull" data-rb-pull<?php echo $rb_anch ? ' data-rb-anchor="main:59" data-rb-at="0.5,0.04"' : ''; ?>>
			<?php yf_e_icon( 'expand_more', 28 ); ?>
			<span data-rb-pull-t><?php echo esc_html( sprintf( /* translators: %s: number of gifts */ _n( 'Pull for %s more', 'Pull for %s more', $rb_per, 'yalla-flora' ), yf_num( $rb_per ) ) ); ?></span>
		</button>
		<p class="rb-more__s" data-rb-shown><?php echo esc_html( sprintf( /* translators: 1: gifts shown, 2: all gifts */ _n( 'Showing %1$s of %2$s', 'Showing %1$s of %2$s', (int) $rb_res['total'], 'yalla-flora' ), yf_num( (int) $rb_res['shown'] ), yf_num( (int) $rb_res['total'] ) ) ); ?></p>
		<div class="rb-prog" role="progressbar" aria-valuemin="0" aria-valuemax="<?php echo (int) $rb_res['total']; ?>" aria-valuenow="<?php echo (int) $rb_res['shown']; ?>" aria-label="<?php esc_attr_e( 'Gifts shown', 'yalla-flora' ); ?>" data-rb-prog><i style="<?php echo esc_attr( 'inline-size:' . ( $rb_res['total'] ? round( 100 * $rb_res['shown'] / $rb_res['total'], 1 ) : 0 ) . '%' ); ?>"></i></div>
	</div>
</div>
