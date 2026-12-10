<?php
/**
 * Cart and mini cart: how far the basket is from a free gift, free delivery
 * or the next saving, and the gifts already earned.
 *
 * @package YallaFlora
 *
 * @var array $args items (kind, id, pct, need, text, done, mode, choose), context (cart|mini).
 */

defined( 'ABSPATH' ) || exit;

if ( empty( $args['items'] ) ) {
	return;
}
$yf_mini = 'mini' === $args['context'];
?>
<div class="yf-mk-progress yf-mk-progress--<?php echo esc_attr( $yf_mini ? 'mini' : 'cart' ); ?>" aria-live="polite">
	<?php foreach ( (array) $args['items'] as $yf_i ) : ?>
		<?php $yf_pct = (int) round( 100 * max( 0, min( 1, (float) $yf_i['pct'] ) ) ); ?>
		<div class="yf-mk-goal yf-mk-goal--<?php echo esc_attr( $yf_i['kind'] ); ?><?php echo $yf_i['done'] ? ' is-done' : ''; ?>">
			<p class="yf-mk-goal__text"><?php echo esc_html( $yf_i['text'] ); ?></p>
			<?php if ( ! $yf_i['done'] ) : ?>
				<span class="yf-mk-goal__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="<?php echo esc_attr( $yf_pct ); ?>" aria-label="<?php echo esc_attr( $yf_i['text'] ); ?>"><span style="inline-size:<?php echo esc_attr( $yf_pct ); ?>%"></span></span>
			<?php endif; ?>
			<?php if ( ! empty( $yf_i['choose'] ) ) : ?>
				<?php if ( $yf_mini ) : ?>
					<a class="yf-btn yf-btn--link yf-btn--sm" href="<?php echo esc_url( wc_get_cart_url() ); ?>"><?php esc_html_e( 'Choose it in your basket', 'yalla-flora' ); ?></a>
				<?php else : ?>
					<ul class="yf-mk-choose" role="list">
						<?php foreach ( $yf_i['choose'] as $yf_g ) : ?>
							<li class="yf-mk-choose__item">
								<span class="yf-mk-choose__img"><?php echo wp_kses_post( $yf_g->get_image( 'thumbnail', array( 'alt' => $yf_g->get_name(), 'loading' => 'lazy' ) ) ); ?></span>
								<span class="yf-mk-choose__t"><b><?php echo esc_html( $yf_g->get_name() ); ?></b><small><?php esc_html_e( 'Free', 'yalla-flora' ); ?></small></span>
								<a class="yf-btn yf-btn--ghost yf-btn--sm" href="<?php echo esc_url( yf_gift_pick_url( $yf_i['id'], $yf_g->get_id() ) ); ?>">
									<?php echo 'choose' === ( $yf_i['mode'] ?? '' ) ? esc_html__( 'Choose', 'yalla-flora' ) : esc_html__( 'Add it back', 'yalla-flora' ); ?>
									<span class="yf-mk-sr"><?php echo esc_html( $yf_g->get_name() ); ?></span>
								</a>
							</li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>
			<?php endif; ?>
		</div>
	<?php endforeach; ?>
</div>
