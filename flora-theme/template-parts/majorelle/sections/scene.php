<?php
/**
 * Stage section "scene" (LIGHT-STAGE §6.7): the title and intro, the
 * product scene, and its basket button with the price.
 * The product: the section's own, else Design › Majorelle › Product of the
 * scene, else the best seller of the week.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

$s   = $args['s'];
$uid = $args['uid'];
$pid = absint( $s['product'] ?? 0 );
if ( ! $pid && is_string( $s['product'] ?? null ) ) {
	$pid = yf_mj_post_id( 'product', (string) $s['product'] );
}
$pid = $pid ? $pid : absint( yf_opt( 'mj.scene', 0 ) );
if ( ! $pid ) {
	$r   = yf_mj_ranks( 'week' );
	$pid = $r['rows'] ? (int) $r['rows'][0]['id'] : 0;
}
$d = $pid ? yf_mj_pdata( $pid ) : null;
if ( ! $d ) {
	return;
}
$note = array_slice( $d['cats'], 0, 2 );
if ( $d['today'] ) {
	$note[] = __( 'Same-day', 'yalla-flora' );
}
?>
<div class="mj-wrap mj-scenesec">
	<div class="mj-scenesec__text">
		<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<div class="mj-scenesec__buy">
			<?php
			/* translators: %s: price */
			echo yf_mj_add( $d, 'mj-btn', sprintf( __( 'Add to basket · %s', 'yalla-flora' ), $d['price'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			?>
			<p class="mj-mono mj-scenesec__note"><a href="<?php echo esc_url( $d['link'] ); ?>"><?php echo esc_html( $d['name'] ); ?></a><?php echo $note ? ' · ' . esc_html( implode( ' · ', $note ) ) : ''; ?></p>
		</div>
	</div>
	<?php yf_part( 'majorelle/product/scene', array( 'd' => $d ) ); ?>
</div>
