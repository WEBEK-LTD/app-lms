<?php
/**
 * Stage section "addons" (LIGHT-STAGE §6.10): the gift add-ons (Design ›
 * Majorelle › Gift add-ons category) on a curved shelf. "+" puts one in the
 * basket: it flies along a dotted arc into the basket pill, which bumps.
 * Under the shelf, the free-gift meter of Marketing › Gifts, from the
 * basket's real total.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s    = $args['s'];
$uid  = $args['uid'];
$term = yf_mj_term( (string) ( $s['cat'] ?? yf_opt( 'mj.addons', 'add-to-gifts' ) ) );
if ( ! $term ) {
	return;
}
$items = array();
foreach ( yf_mj_cat_ids( $term->term_id, 12 ) as $pid ) {
	$d = yf_mj_pdata( $pid );
	if ( $d && ( $d['cut'] || $d['att'] ) ) {
		$items[] = $d;
	}
}
if ( count( $items ) < 3 ) {
	return;
}
// Eight at most on the arc (LIGHT-STAGE §6.10); the rest behind "More extras".
$more  = max( 0, (int) $term->count - 8 );
$items = array_slice( $items, 0, 8 );
$meter = yf_mj_gift_meter();
$n     = count( $items );
$cart  = ( function_exists( 'WC' ) && WC()->cart ) ? WC()->cart : null;
?>
<div class="mj-addons" data-mj-addons>
	<div class="mj-wrap mj-addons__head">
		<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php $mj_cnt = $cart ? (int) $cart->get_cart_contents_count() : 0; ?>
		<p class="mj-pill mj-glass<?php echo $mj_cnt ? '' : ' is-empty'; ?>" data-mj-bagpill aria-hidden="true">
			<span class="mj-mono"><?php esc_html_e( 'Basket', 'yalla-flora' ); ?></span>
			<b class="mj-num" data-mj-bag-total><?php echo esc_html( yf_mj_money( $cart ? (float) $cart->get_subtotal() + (float) $cart->get_subtotal_tax() : 0 ) ); ?></b>
			<i class="mj-num" data-mj-bag-count><?php echo esc_html( (string) ( $cart ? (int) $cart->get_cart_contents_count() : 0 ) ); ?></i>
		</p>
	</div>
	<svg class="mj-addons__arc" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 36 Q50 -8 100 36" pathLength="1"/></svg>
	<ul class="mj-shelf" data-mj-rail-drag style="--n:<?php echo (int) $n; ?>">
		<?php foreach ( $items as $k => $d ) : ?>
			<?php $t = $n > 1 ? ( $k / ( $n - 1 ) ) * 2 - 1 : 0; ?>
			<li class="mj-shelf__item" style="--t:<?php echo esc_attr( (string) round( $t, 3 ) ); ?>;--k:<?php echo (int) $k; ?>">
				<a class="mj-shelf__obj" href="<?php echo esc_url( $d['link'] ); ?>" tabindex="-1" aria-hidden="true" draggable="false"><?php echo yf_mj_obj( $d, '', array( 'alt' => '', 'small' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
				<h3 class="mj-shelf__name"><a href="<?php echo esc_url( $d['link'] ); ?>" draggable="false"><?php echo esc_html( $d['name'] ); ?></a></h3>
				<p class="mj-mono mj-num mj-shelf__price"><?php echo esc_html( $d['price'] ); ?></p>
				<?php echo yf_mj_add( $d, 'mj-round mj-shelf__add' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</li>
		<?php endforeach; ?>
	</ul>
	<?php if ( $more ) : ?>
		<p class="mj-addons__more"><a class="mj-chip" href="<?php echo esc_url( (string) get_term_link( $term ) ); ?>"><?php esc_html_e( 'More extras', 'yalla-flora' ); ?> <span class="mj-num"><?php echo esc_html( '+' . $more ); ?></span></a></p>
	<?php endif; ?>
	<?php if ( $meter ) : ?>
		<div class="mj-wrap">
			<div class="mj-meter mj-glass" data-mj-meter data-min="<?php echo esc_attr( (string) $meter['min'] ); ?>" data-total="<?php echo esc_attr( (string) $meter['total'] ); ?>" data-gift="<?php echo esc_attr( $meter['gift'] ); ?>">
				<span class="mj-mono mj-rose"><?php esc_html_e( 'Free gift', 'yalla-flora' ); ?></span>
				<span class="mj-meter__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="<?php echo (int) round( $meter['pct'] * 100 ); ?>" aria-label="<?php esc_attr_e( 'Progress to the free gift', 'yalla-flora' ); ?>"><i style="--p:<?php echo esc_attr( (string) round( $meter['pct'], 3 ) ); ?>" data-mj-meter-fill></i></span>
				<span class="mj-meter__t" data-mj-meter-text>
					<?php
					if ( $meter['pct'] >= 1 ) {
						/* translators: %s: gift name */
						echo esc_html( sprintf( __( '%s is on us with this order.', 'yalla-flora' ), $meter['gift'] ) );
					} else {
						/* translators: 1: amount left, 2: gift name */
						echo esc_html( sprintf( __( 'Add %1$s more and %2$s is on us.', 'yalla-flora' ), yf_mj_money( max( 0, $meter['min'] - $meter['total'] ) ), $meter['gift'] ) );
					}
					?>
				</span>
			</div>
		</div>
	<?php endif; ?>
</div>
