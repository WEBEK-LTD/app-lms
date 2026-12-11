<?php
/**
 * Herbier section: the sun sale (docs/GREENHOUSE.md §6.8).
 *
 * The live sale from Marketing (the flash campaign): its name, its discount
 * and its end, a dashed arc the sun travels from the sale's start to its
 * end (it sets at the end time), huge digits counting down, and the sale's
 * products floating as glass chips. With no running sale the section is
 * not drawn: an offer is never invented.
 *
 * @package YallaFlora
 *
 * @var array $args { s: section, ctx: context }
 */

defined( 'ABSPATH' ) || exit;

$sale = yf_hb_sale();
if ( ! $sale || $sale['end'] <= time() ) {
	return;
}
$now  = yf_hb_now()->getTimestamp();
$left = max( 0, $sale['end'] - $now );
$f    = $sale['start'] && $sale['end'] > $sale['start'] ? max( 0, min( 1, ( $now - $sale['start'] ) / ( $sale['end'] - $sale['start'] ) ) ) : 0.5;
$days = intdiv( $left, DAY_IN_SECONDS );
if ( $days >= 1 ) {
	$parts = array( $days, intdiv( $left % DAY_IN_SECONDS, HOUR_IN_SECONDS ), intdiv( $left % HOUR_IN_SECONDS, 60 ) );
	$units = __( 'Days · hours · minutes left', 'yalla-flora' );
} else {
	$parts = array( intdiv( $left, HOUR_IN_SECONDS ), intdiv( $left % HOUR_IN_SECONDS, 60 ), $left % 60 );
	$units = __( 'Hours · minutes · seconds left', 'yalla-flora' );
}
$end_day = wp_date( 'Y-m-d', $sale['end'] ) === wp_date( 'Y-m-d', $now );
/* translators: %s: when the sale ends, like "19:30" or "Thu 17 Dec" */
$until   = sprintf( __( 'until %s', 'yalla-flora' ), $end_day ? wp_date( 'H:i', $sale['end'] ) : yf_hb_date_short( $sale['end'] ) );
$name    = '' !== $sale['name'] ? $sale['name'] : __( 'The offer', 'yalla-flora' );
// The sun keeps to the arc's upper part: from 135° (start) to 45° (end), so it never meets the digits.
$ang     = deg2rad( 135 - 90 * $f );
$trail   = ( 180 - rad2deg( $ang ) ) / 180;
$chips   = array(
	array( 76, 15 ),
	array( 79, 46 ),
	array( 3, 81 ),
	array( 80, 78 ),
	array( 24, 88 ),
	array( 58, 6 ),
);
?>
<div class="hb-ss" data-hb-sale data-hb-start="<?php echo (int) $sale['start']; ?>" data-hb-end="<?php echo (int) $sale['end']; ?>" data-hb-now="<?php echo (int) $now; ?>">
	<div class="hb-wrap hb-ss__in">
		<header class="hb-ss__t">
			<?php /* translators: %s: number of products in the sale */ ?>
			<p class="hb-kick"><?php echo esc_html( sprintf( _n( 'Offer · %s gift', 'Offer · %s gifts', count( $sale['rows'] ), 'yalla-flora' ), number_format_i18n( count( $sale['rows'] ) ) ) ); ?></p>
			<h2 class="hb-h2 hb-ss__h">
				<?php echo esc_html( $name ); ?><br>
				<bdi class="hb-it" dir="ltr"><?php echo esc_html( $sale['off'] ); ?></bdi> <?php echo esc_html( $until ); ?>
			</h2>
			<?php if ( '' !== $sale['text'] ) : ?>
				<p class="hb-lead"><?php echo esc_html( $sale['text'] ); ?></p>
			<?php endif; ?>
		</header>

		<div class="hb-ss__sky" aria-hidden="true">
			<div class="hb-ss__orbit">
				<svg class="hb-ss__arc" viewBox="0 0 1000 1000" focusable="false">
					<circle cx="500" cy="500" r="498" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 9" stroke-opacity=".35"/>
					<path class="hb-ss__trail" d="M2 500A498 498 0 0 1 998 500" pathLength="100" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="<?php echo esc_attr( round( $trail * 100, 2 ) ); ?> 100" data-hb-sale-trail/>
				</svg>
				<i class="hb-ss__sun" data-hb-sale-sun style="--x:<?php echo esc_attr( round( 50 + 50 * cos( $ang ), 2 ) ); ?>%;--y:<?php echo esc_attr( round( 50 - 50 * sin( $ang ), 2 ) ); ?>%"></i>
			</div>
		</div>

		<p class="hb-ss__big" data-hb-sale-digits aria-hidden="true">
			<?php
			foreach ( $parts as $k => $v ) {
				if ( $k ) {
					echo '<span class="hb-ss__colon">:</span>';
				}
				echo '<span class="hb-ss__d" data-d="' . (int) $k . '">' . esc_html( str_pad( (string) $v, 2, '0', STR_PAD_LEFT ) ) . '</span>';
			}
			?>
		</p>
		<?php /* translators: 1: units like "Hours · minutes · seconds left" */ ?>
		<p class="hb-ss__lab hb-m"><span data-hb-sale-units data-day="<?php esc_attr_e( 'Days · hours · minutes left', 'yalla-flora' ); ?>" data-hour="<?php esc_attr_e( 'Hours · minutes · seconds left', 'yalla-flora' ); ?>"><?php echo esc_html( $units ); ?></span> · <?php esc_html_e( 'prices return by themselves at the end', 'yalla-flora' ); ?></p>
		<p class="hb-vh" data-hb-sale-sr><?php echo esc_html( sprintf( /* translators: %s: time left */ __( 'Time left: %s', 'yalla-flora' ), yf_hb_dur( $left ) ) ); ?></p>

		<ul class="hb-ss__chips">
			<?php foreach ( $sale['rows'] as $k => $r ) : ?>
				<li class="hb-ss__chip" style="--cx:<?php echo (int) $chips[ $k % 6 ][0]; ?>%;--cy:<?php echo (int) $chips[ $k % 6 ][1]; ?>%;--k:<?php echo (int) $k; ?>">
					<a class="hb-chip hb-glass" href="<?php echo esc_url( $r['u'] ); ?>">
						<span class="hb-chip__img"><?php echo yf_hb_cut_img( $r['id'], 'sm', array( 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
						<span class="hb-chip__t"><b><?php echo esc_html( $r['n'] ); ?></b><span class="hb-chip__p"><?php if ( '' !== $r['rt'] ) : ?><s><?php echo esc_html( $r['rt'] ); ?></s> <?php endif; ?><span><?php echo esc_html( $r['pt'] ); ?></span></span></span>
					</a>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
</div>
