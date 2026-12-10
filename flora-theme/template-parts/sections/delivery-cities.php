<?php
/**
 * Section: delivery areas — the promise and the address checker on one
 * side, the places with their prices on the other, set like a price list
 * with dotted leaders.
 *
 * @package YallaFlora
 * @var array $args id, s, ctx, uid, def.
 */

defined( 'ABSPATH' ) || exit;

$s      = $args['s'];
$places = array();
if ( 'manual' !== $s['level'] ) {
	$places = yf_sections_delivery_places( 'cities' === $s['level'] ? 'cities' : 'areas' );
}
if ( ! $places ) {
	foreach ( (array) $s['places'] as $p ) {
		if ( '' === trim( $p['name'] ) ) {
			continue;
		}
		$places[] = array(
			'name'      => $p['name'],
			'price'     => is_numeric( $p['price'] ) ? (float) $p['price'] : null,
			'from'      => false,
			'same_day'  => false,
			'areas'     => 0,
			'free_over' => 0,
		);
	}
}
$places  = array_slice( $places, 0, max( 1, (int) $s['limit'] ) );
$promise = function_exists( 'yf_delivery_promise' ) ? trim( wp_strip_all_tags( (string) yf_delivery_promise() ) ) : '';
$checker = $s['checker'] && shortcode_exists( 'yf_delivery_checker' ) ? do_shortcode( '[yf_delivery_checker]' ) : '';
$wa      = yf_sections_whatsapp_url();

echo yf_sec_open( $args, 'yf-s-deliv' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
?>
<div class="yf-wrap yf-s-deliv__grid">
	<div class="yf-s-deliv__intro">
		<?php echo yf_sec_eyebrow( $s['eyebrow'], $s['no'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php echo yf_sec_title( $s['title'], $args['uid'] . '-h', 'h2', 'yf-h2' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		<?php if ( '' !== trim( $s['lead'] ) ) : ?>
			<p class="yf-lead"><?php echo esc_html( $s['lead'] ); ?></p>
		<?php endif; ?>
		<?php if ( '' !== $promise ) : ?>
			<p class="yf-s-deliv__promise"><?php echo yf_sec_icon( 'clock', 22 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php echo esc_html( $promise ); ?></span></p>
		<?php endif; ?>
		<?php if ( '' !== trim( $checker ) ) : ?>
			<div class="yf-s-deliv__checker"><?php echo $checker; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the delivery module's shortcode. ?></div>
		<?php endif; ?>
		<?php echo yf_sec_art( 'delivery', 'yf-s-deliv__art' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
	<div class="yf-s-deliv__list">
		<?php if ( $places ) : ?>
			<ul class="yf-s-deliv__places" role="list">
				<?php foreach ( $places as $i => $p ) : ?>
					<li class="yf-s-deliv__place"<?php echo yf_sec_reveal( $i % 6 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
						<span class="yf-s-deliv__name">
							<?php echo esc_html( $p['name'] ); ?>
							<?php if ( $p['same_day'] ) : ?>
								<small class="yf-s-deliv__tag"><?php esc_html_e( 'same day', 'yalla-flora' ); ?></small>
							<?php endif; ?>
						</span>
						<span class="yf-s-deliv__dots" aria-hidden="true"></span>
						<?php if ( $s['prices'] && null !== $p['price'] ) : ?>
							<span class="yf-s-deliv__price">
								<?php
								if ( $p['price'] <= 0 ) {
									esc_html_e( 'Free', 'yalla-flora' );
								} elseif ( $p['from'] ) {
									/* translators: %s: lowest delivery price */
									echo wp_kses_post( sprintf( __( 'from %s', 'yalla-flora' ), yf_sec_money( $p['price'] ) ) );
								} else {
									echo wp_kses_post( yf_sec_money( $p['price'] ) );
								}
								?>
							</span>
						<?php endif; ?>
					</li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>
		<?php if ( '' !== trim( $s['note'] ) ) : ?>
			<p class="yf-s-deliv__note"><?php echo esc_html( $s['note'] ); ?></p>
		<?php endif; ?>
		<?php echo yf_sec_btn( $s['btn'], $s['btn_url'], $wa, 'ghost', 'yf-s-deliv__btn' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	</div>
</div>
</section>
