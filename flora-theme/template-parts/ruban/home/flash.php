<?php
/**
 * Ruban: the flash band and the offers (docs/RUBAN.md §6.11–6.12). A satin
 * band crosses the page at −4.5° with the sale running along it; below,
 * the sale's heading, a flip-digit countdown and its products with berry
 * rosettes; then the offers as paper cards with a satin sash. All from
 * Marketing; nothing shows without it.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_f = function_exists( 'yf_rb_flash_data' ) ? yf_rb_flash_data() : null;
if ( ! $rb_f ) {
	return;
}
$rb_sale = $rb_f['sale'];
$rb_band = $rb_f['band'];
?>
<section class="rb-sec rb-flash<?php echo $rb_sale ? '' : ' is-offers-only'; ?>" id="offers" aria-labelledby="rb-flash-t" data-rb-flash>
	<span class="rb-glow rb-flash__glow" aria-hidden="true"></span>
	<span class="rb-anchor rb-flash__a0" data-rb-anchor="main:30" aria-hidden="true"></span>
	<?php if ( $rb_band ) : ?>
		<span class="rb-anchor rb-flash__a1" data-rb-anchor="main:31" aria-hidden="true"></span>
		<span class="rb-anchor rb-flash__a2" data-rb-anchor="main:32" aria-hidden="true"></span>
		<span class="rb-anchor rb-flash__a3" data-rb-anchor="main:33" aria-hidden="true"></span>
		<div class="rb-fband" aria-hidden="true" data-rb-band data-rb-ignore><?php // The ribbon passes behind this opaque band (its box turns 4.5°, so the check is told). ?>
			<div class="rb-fband__mq">
				<?php for ( $rb_k = 0; $rb_k < 2; $rb_k++ ) : ?>
					<span class="rb-fband__run">
						<?php for ( $rb_r = 0; $rb_r < 3; $rb_r++ ) : ?>
							<?php foreach ( $rb_band as $rb_j => $rb_w ) : ?>
								<?php if ( 0 === $rb_j ) : ?>
									<em><?php echo esc_html( $rb_w ); ?></em>
								<?php else : ?>
									<span><?php echo esc_html( $rb_w ); ?></span>
								<?php endif; ?>
							<?php endforeach; ?>
						<?php endfor; ?>
					</span>
				<?php endfor; ?>
			</div>
		</div>
		<p class="screen-reader-text" data-rb-ignore><?php echo esc_html( implode( ' · ', $rb_band ) ); ?></p>
	<?php endif; ?>
	<div class="rb-flash__in">
		<?php if ( $rb_sale ) : ?>
			<div class="rb-fl">
				<p class="rb-kick rb-kick--berry"><?php yf_e_icon( 'local_florist', 18 ); ?><span><?php echo esc_html( implode( ' · ', array_filter( array( __( 'Flash sale', 'yalla-flora' ), $rb_sale['name'] ) ) ) ); ?></span></p>
				<h2 class="rb-h2 rb-fl__h" id="rb-flash-t"><?php echo yf_rb_two_tone( '' !== $rb_sale['heading'] ? $rb_sale['heading'] : $rb_sale['name'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
				<?php if ( '' !== $rb_sale['text'] ) : ?>
					<p class="rb-fl__p"><?php echo esc_html( $rb_sale['text'] ); ?></p>
				<?php endif; ?>
				<?php if ( $rb_sale['end'] ) : ?>
					<div class="rb-clock" data-rb-clock="<?php echo (int) $rb_sale['end']; ?>" role="timer" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: end date and time */ __( 'Ends %s', 'yalla-flora' ), wp_date( __( 'D j M, H:i', 'yalla-flora' ), $rb_sale['end'] ) ) ); ?>">
						<?php
						$rb_left = max( 0, $rb_sale['end'] - time() );
						$rb_u    = array(
							'd' => array( (int) floor( $rb_left / DAY_IN_SECONDS ), _x( 'days', 'sale clock', 'yalla-flora' ) ),
							'h' => array( (int) floor( $rb_left % DAY_IN_SECONDS / HOUR_IN_SECONDS ), _x( 'hours', 'sale clock', 'yalla-flora' ) ),
							'm' => array( (int) floor( $rb_left % HOUR_IN_SECONDS / MINUTE_IN_SECONDS ), _x( 'min', 'sale clock', 'yalla-flora' ) ),
							's' => array( (int) ( $rb_left % MINUTE_IN_SECONDS ), _x( 'sec', 'sale clock', 'yalla-flora' ) ),
						);
						foreach ( $rb_u as $rb_k => $rb_v ) :
							?>
							<div class="rb-flip<?php echo 's' === $rb_k ? ' is-s' : ''; ?>" data-rb-flip="<?php echo esc_attr( $rb_k ); ?>"><b><span data-rb-flip-n><?php echo esc_html( str_pad( (string) $rb_v[0], 2, '0', STR_PAD_LEFT ) ); ?></span></b><small><?php echo esc_html( $rb_v[1] ); ?></small></div>
						<?php endforeach; ?>
					</div>
				<?php endif; ?>
			</div>
			<?php if ( $rb_sale['products'] ) : ?>
				<div class="rb-frow">
					<?php foreach ( array_slice( $rb_sale['products'], 0, 4 ) as $rb_pid ) : ?>
						<div class="rb-frow__it">
							<?php echo yf_rb_card_html( yf_rb_flash_item( $rb_pid ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
							<?php if ( '' !== $rb_sale['badge'] ) : ?>
								<?php echo yf_rb_rosette( $rb_sale['badge'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
							<?php endif; ?>
						</div>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>
		<?php else : ?>
			<h2 class="screen-reader-text" id="rb-flash-t"><?php esc_html_e( 'Offers', 'yalla-flora' ); ?></h2>
		<?php endif; ?>
		<?php if ( $rb_f['offers'] ) : ?>
			<ul class="rb-offs">
				<?php foreach ( $rb_f['offers'] as $rb_o ) : ?>
					<li class="rb-off rb-off--<?php echo esc_attr( $rb_o['kind'] ); ?>">
						<span class="rb-off__sash" aria-hidden="true"></span>
						<span class="rb-off__ic" aria-hidden="true"><?php yf_e_icon( $rb_o['icon'], 21 ); ?></span>
						<b class="rb-off__t"><?php echo esc_html( $rb_o['title'] ); ?></b>
						<?php if ( '' !== $rb_o['text'] ) : ?>
							<p class="rb-off__p"><?php echo esc_html( $rb_o['text'] ); ?></p>
						<?php endif; ?>
						<?php if ( '' !== $rb_o['code'] ) : ?>
							<span class="rb-off__cp"><span class="screen-reader-text"><?php esc_html_e( 'Code:', 'yalla-flora' ); ?> </span><bdi><?php echo esc_html( $rb_o['code'] ); ?></bdi></span>
						<?php endif; ?>
					</li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>
	</div>
	<span class="rb-anchor rb-flash__a9" data-rb-anchor="main:39" aria-hidden="true"></span>
</section>
