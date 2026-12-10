<?php
/**
 * The product scene (LIGHT-STAGE §6.7, and the product page in §7): one
 * product on its lit floor inside slowly turning orbit rings, its facts in
 * glass tags drawn in with lines — stems and price per stem (from the
 * name and the price), when it arrives (Delivery), and the colours read
 * from its photograph.
 *
 * @package YallaFlora
 * @var array $args d (yf_mj_pdata()), eager (bool), class.
 */

defined( 'ABSPATH' ) || exit;

$d = $args['d'];
if ( ! $d ) {
	return;
}
$sw     = array_slice( array_filter( (array) get_post_meta( $d['id'], '_yf_swatches', true ) ), 0, 4 );
$prom   = function_exists( 'yf_delivery_promise_data' ) ? yf_delivery_promise_data( $d['id'] ) : null;
$arrive = '';
$until  = 0;
if ( $prom ) {
	if ( 'today' === $prom['when'] ) {
		$arrive = __( 'Today', 'yalla-flora' );
		$until  = (int) ( $prom['deadline'] ?? 0 );
	} elseif ( 'tomorrow' === $prom['when'] ) {
		$arrive = __( 'Tomorrow', 'yalla-flora' );
	} else {
		$arrive = wp_strip_all_tags( $prom['text'] );
	}
}
$tags = array();
if ( $d['stems'] ) {
	/* translators: %d: number of stems */
	$tags[] = array( 'stems', __( 'Stems', 'yalla-flora' ), sprintf( _n( '%d stem', '%d stems', $d['stems'], 'yalla-flora' ), $d['stems'] ) );
	$tags[] = array( 'stem', __( 'Per stem', 'yalla-flora' ), $d['stem'] );
} else {
	$tags[] = array( 'stems', __( 'Price', 'yalla-flora' ), $d['price'] );
}
if ( '' !== $arrive ) {
	$tags[] = array( 'arrive', __( 'Arrives', 'yalla-flora' ), $arrive );
}
?>
<div class="mj-scene <?php echo esc_attr( $args['class'] ?? '' ); ?>" data-mj-scene style="<?php echo esc_attr( yf_mj_tint( $d['rgb'] ) ); ?>">
	<div class="mj-scene__orbits" aria-hidden="true"><i class="mj-orb mj-orb--1"></i><i class="mj-orb mj-orb--2"></i><i class="mj-orb mj-orb--3"></i></div>
	<svg class="mj-scene__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
		<path d="M50 34 L22 24" pathLength="1"/><path d="M52 40 L80 24" pathLength="1"/><path d="M50 64 L80 82" pathLength="1"/><path d="M47 52 L20 64" pathLength="1"/>
	</svg>
	<i class="mj-scene__dot mj-scene__dot--1" aria-hidden="true"></i><i class="mj-scene__dot mj-scene__dot--2" aria-hidden="true"></i>
	<div class="mj-scene__obj" data-att="<?php echo (int) $d['att']; ?>"><?php echo yf_mj_obj( $d, '', array( 'eager' => ! empty( $args['eager'] ), 'sizes' => '(min-width: 900px) 460px, 80vw' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
	<?php foreach ( $tags as $k => $t ) : ?>
		<p class="mj-tag mj-tag--<?php echo (int) $k + 1; ?> mj-glass">
			<span class="mj-mono"><?php echo esc_html( $t[1] ); ?></span>
			<b class="mj-num"<?php echo 'arrive' === $t[0] && $until ? ' data-mj-until="' . esc_attr( (string) ( $until * 1000 ) ) . '"' : ''; ?>><?php echo esc_html( $t[2] ); ?><?php echo 'arrive' === $t[0] && $until ? ' · <bdi dir="ltr" data-mj-left>' . esc_html( yf_mj_clock_left( $until ) ) . '</bdi>' : ''; ?></b>
		</p>
	<?php endforeach; ?>
	<?php if ( $sw ) : ?>
		<div class="mj-tag mj-tag--sw mj-glass">
			<span class="mj-mono"><?php esc_html_e( 'Colours read from the photo', 'yalla-flora' ); ?></span>
			<span class="mj-sw">
				<?php foreach ( $sw as $k => $hex ) : ?>
					<i style="--c:<?php echo esc_attr( (string) $hex ); ?>;--k:<?php echo (int) $k; ?>" title="<?php echo esc_attr( (string) $hex ); ?>"></i>
				<?php endforeach; ?>
			</span>
		</div>
	<?php endif; ?>
</div>
