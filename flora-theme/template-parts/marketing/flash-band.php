<?php
/**
 * The flash sale band: an editorial heading, a wax seal, the countdown and a
 * grid of the campaign's bouquets.
 *
 * @package YallaFlora
 *
 * @var array $args campaign, mode (live|soon), products (ids), heading, text, eyebrow, columns, style.
 */

defined( 'ABSPATH' ) || exit;

$yf_c     = $args['campaign'];
$yf_style = $args['style'];
$yf_sec   = array(
	'wine'  => 'yf-section--wine',
	'blush' => 'yf-section--blush',
	'moss'  => 'yf-section--moss',
	'paper' => 'yf-section--paper2',
);
$yf_hid   = 'yf-flash-' . $yf_c['id'];
$yf_off   = 'price' === $yf_c['discount'] ? __( 'Sale', 'yalla-flora' ) : yf_marketing_discount_text( $yf_c['discount'], $yf_c['amount'] );
$yf_ids   = array_map( 'intval', (array) $args['products'] );
?>
<section class="yf-section <?php echo esc_attr( $yf_sec[ $yf_style ] ?? '' ); ?> yf-mk-band yf-mk-band--<?php echo esc_attr( $yf_style ); ?>" aria-labelledby="<?php echo esc_attr( $yf_hid ); ?>" data-yf-flash="<?php echo esc_attr( $yf_c['id'] ); ?>">
	<div class="yf-wrap">
		<header class="yf-mk-band__head">
			<div class="yf-mk-band__intro">
				<p class="yf-eyebrow"><?php echo esc_html( $args['eyebrow'] ); ?></p>
				<h2 class="yf-h2 yf-mk-band__h" id="<?php echo esc_attr( $yf_hid ); ?>"><?php echo yf_accent( $args['heading'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent escapes. ?></h2>
				<?php if ( '' !== trim( (string) $args['text'] ) ) : ?>
					<p class="yf-lead yf-mk-band__lead"><?php echo esc_html( $args['text'] ); ?></p>
				<?php endif; ?>
			</div>
			<div class="yf-mk-band__aside">
				<?php echo yf_marketing_seal( yf_marketing_t( $yf_c['badge'], __( 'Flash sale', 'yalla-flora' ) ), $yf_off, 'wine' === $yf_style || 'moss' === $yf_style ? 'pollen' : 'rose' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				<div class="yf-mk-band__time">
					<?php
					if ( 'soon' === $args['mode'] ) {
						yf_part(
							'marketing/countdown',
							array(
								'end'   => $yf_c['start_ts'],
								'size'  => 'lg',
								'label' => __( 'Opens in', 'yalla-flora' ),
								'done'  => __( 'Open now — refresh to see the bouquets', 'yalla-flora' ),
							)
						);
					} elseif ( $yf_c['end_ts'] ) {
						yf_part(
							'marketing/countdown',
							array(
								'end'   => $yf_c['end_ts'],
								'size'  => 'lg',
								'label' => __( 'Ends in', 'yalla-flora' ),
							)
						);
					}
					?>
					<?php if ( 'live' === $args['mode'] && $yf_c['limit'] && null !== $yf_c['remaining'] && ! empty( $yf_c['meter'] ) ) : ?>
						<p class="yf-mk-band__left">
							<?php
							/* translators: 1: units left, 2: units in the sale */
							echo esc_html( sprintf( __( '%1$s of %2$s left at this price', 'yalla-flora' ), yf_num( $yf_c['remaining'] ), yf_num( $yf_c['limit'] ) ) );
							?>
						</p>
					<?php endif; ?>
				</div>
			</div>
		</header>
		<?php if ( $yf_ids ) : ?>
			<div class="yf-mk-band__grid">
				<?php
				if ( function_exists( 'yf_product_grid' ) ) {
					echo yf_product_grid( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the shop module's escaped grid.
						$yf_ids,
						array(
							'columns' => (int) $args['columns'],
							'context' => 'flash',
						)
					);
				} else {
					?>
					<ul class="yf-mk-grid" role="list" style="--yf-mk-cols:<?php echo esc_attr( (int) $args['columns'] ); ?>">
						<?php
						foreach ( $yf_ids as $yf_id ) :
							$yf_p = wc_get_product( $yf_id );
							if ( ! $yf_p || ! $yf_p->is_visible() ) {
								continue;
							}
							?>
							<li class="yf-mk-grid__item">
								<a href="<?php echo esc_url( $yf_p->get_permalink() ); ?>" class="yf-mk-grid__link">
									<span class="yf-mk-grid__img"><?php echo wp_kses_post( $yf_p->get_image( 'yf-card', array( 'alt' => $yf_p->get_name(), 'loading' => 'lazy' ) ) ); ?></span>
									<span class="yf-mk-grid__name"><?php echo esc_html( $yf_p->get_name() ); ?></span>
								</a>
								<span class="yf-price"><?php echo wp_kses_post( $yf_p->get_price_html() ); ?></span>
							</li>
						<?php endforeach; ?>
					</ul>
					<?php
				}
				?>
			</div>
		<?php endif; ?>
	</div>
</section>
