<?php
/**
 * Section "zones": the delivery areas, prices and times, read live from the
 * delivery settings (Flora Admin › Delivery). Marrakech's quarters are
 * listed one by one; the other cities in a ledger.
 *
 * @package YallaFlora
 * @var array $args s, uid.
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'yf_delivery_zones_public' ) ) {
	return;
}
$s     = $args['s'];
$uid   = $args['uid'];
$tree  = yf_delivery_zones_public();
$big   = array(); // Cities with quarters.
$flat  = array(); // Cities without.
foreach ( $tree as $country ) {
	foreach ( (array) ( $country['children'] ?? array() ) as $city ) {
		if ( ! empty( $city['children'] ) ) {
			$big[] = $city;
		} else {
			$flat[] = $city;
		}
	}
	if ( empty( $country['children'] ) ) {
		$flat[] = $country;
	}
}
if ( ! $big && ! $flat ) {
	return;
}
$cutoff = (string) yf_opt( 'delivery.cutoff', '' );
$when   = function ( $z ) use ( $cutoff ) {
	if ( ! empty( $z['sameDay'] ) ) {
		/* translators: %s: time, e.g. 15:00 */
		return '' !== $cutoff ? sprintf( __( 'Today, ordered before %s', 'yalla-flora' ), $cutoff ) : __( 'Same day', 'yalla-flora' );
	}
	return ! empty( $z['nextDay'] ) ? __( 'Next day', 'yalla-flora' ) : __( 'On the day you choose', 'yalla-flora' );
};
?>
<div class="mj-wrap mj-zones">
	<?php echo yf_mj_head( $s, $uid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<?php foreach ( $big as $ci => $city ) : ?>
		<?php if ( 1 === $ci ) : ?>
			<div class="mj-zones__more">
		<?php endif; ?>
		<div class="mj-zones__city<?php echo $ci ? ' mj-zones__city--small' : ''; ?>">
			<div class="mj-zones__cityhead">
				<h3 class="<?php echo $ci ? 'mj-h3' : 'mj-h2'; ?> mj-zones__name"><?php echo esc_html( $city['name'] ); ?></h3>
				<?php if ( ! empty( $city['freeText'] ) ) : ?>
					<p class="mj-zones__free"><?php echo esc_html( sprintf( /* translators: %s: amount */ __( 'Free delivery from %s', 'yalla-flora' ), wp_strip_all_tags( $city['freeText'] ) ) ); ?></p>
				<?php endif; ?>
			</div>
			<ul class="mj-zones__areas">
				<?php foreach ( $city['children'] as $a ) : ?>
					<li class="mj-zones__area">
						<span class="mj-zones__aname"><?php echo esc_html( $a['name'] ); ?></span>
						<span class="mj-zones__when<?php echo ! empty( $a['sameDay'] ) ? ' is-today' : ''; ?>"><?php echo esc_html( $when( $a ) ); ?></span>
						<span class="mj-zones__price"><?php echo esc_html( wp_strip_all_tags( (string) ( $a['priceText'] ?? '' ) ) ); ?></span>
					</li>
				<?php endforeach; ?>
			</ul>
		</div>
	<?php endforeach; ?>
	<?php if ( count( $big ) > 1 ) : ?>
		</div>
	<?php endif; ?>
	<?php if ( $flat ) : ?>
		<div class="mj-zones__city mj-zones__city--flat">
			<div class="mj-zones__cityhead"><h3 class="mj-h3 mj-zones__name"><?php esc_html_e( 'Elsewhere in Morocco', 'yalla-flora' ); ?></h3></div>
			<ul class="mj-zones__areas">
				<?php foreach ( $flat as $c ) : ?>
					<li class="mj-zones__area">
						<span class="mj-zones__aname"><?php echo esc_html( $c['name'] ); ?></span>
						<span class="mj-zones__when"><?php echo esc_html( $when( $c ) ); ?></span>
						<span class="mj-zones__price"><?php echo esc_html( wp_strip_all_tags( (string) ( $c['priceText'] ?? '' ) ) ); ?></span>
					</li>
				<?php endforeach; ?>
			</ul>
		</div>
	<?php endif; ?>
</div>
