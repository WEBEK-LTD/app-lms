<?php
/**
 * "Check delivery to your area": city and neighbourhood selects, then the
 * price and the earliest delivery (assets/js/checkout.js, REST
 * yalla-flora/v1/delivery/quote).
 *
 * @package YallaFlora
 *
 * @var array $args title (string), compact (bool).
 */

defined( 'ABSPATH' ) || exit;

$title = isset( $args['title'] ) ? (string) $args['title'] : '';
$uid   = wp_unique_id( 'yf-chk-' );
?>
<div class="yf-dlv-checker<?php echo ! empty( $args['compact'] ) ? ' yf-dlv-checker--compact' : ''; ?>" data-yf-checker>
	<?php if ( empty( $args['compact'] ) ) : ?>
		<p class="yf-eyebrow"><?php echo esc_html( '' !== $title ? $title : __( 'Delivery', 'yalla-flora' ) ); ?></p>
		<p class="yf-h4 yf-dlv-checker__title"><?php echo wp_kses_post( yf_accent( __( 'Check delivery to {your} area', 'yalla-flora' ) ) ); ?></p>
	<?php endif; ?>
	<div class="yf-dlv-checker__row">
		<?php
		$levels = array(
			0 => __( 'Country', 'yalla-flora' ),
			1 => __( 'City', 'yalla-flora' ),
			2 => __( 'Neighbourhood', 'yalla-flora' ),
		);
		foreach ( $levels as $depth => $label ) :
			?>
			<p class="yf-field yf-dlv-checker__f" data-yf-chk-level="<?php echo (int) $depth; ?>" hidden>
				<label class="yf-label" for="<?php echo esc_attr( $uid . '-' . $depth ); ?>"><?php echo esc_html( $label ); ?></label>
				<select class="yf-select" id="<?php echo esc_attr( $uid . '-' . $depth ); ?>" data-yf-chk-select="<?php echo (int) $depth; ?>"></select>
			</p>
		<?php endforeach; ?>
	</div>
	<div class="yf-dlv-checker__out" data-yf-checker-out aria-live="polite"></div>
	<noscript><p class="yf-dlv-checker__out"><?php esc_html_e( 'The delivery price for your area is shown at checkout.', 'yalla-flora' ); ?></p></noscript>
</div>
