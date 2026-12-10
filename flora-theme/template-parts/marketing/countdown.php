<?php
/**
 * A countdown (.yf-countdown with data-end); marketing.js keeps it ticking.
 *
 * @package YallaFlora
 *
 * @var array $args end (Unix time), size (sm|lg), label, done (text once over).
 */

defined( 'ABSPATH' ) || exit;

$yf_end = isset( $args['end'] ) ? (int) $args['end'] : 0;
if ( ! $yf_end ) {
	return;
}
$yf_left  = max( 0, $yf_end - time() );
$yf_units = array(
	'd' => array( (int) floor( $yf_left / DAY_IN_SECONDS ), _x( 'd', 'countdown unit: days', 'yalla-flora' ) ),
	'h' => array( (int) floor( ( $yf_left % DAY_IN_SECONDS ) / HOUR_IN_SECONDS ), _x( 'h', 'countdown unit: hours', 'yalla-flora' ) ),
	'm' => array( (int) floor( ( $yf_left % HOUR_IN_SECONDS ) / MINUTE_IN_SECONDS ), _x( 'min', 'countdown unit: minutes', 'yalla-flora' ) ),
	's' => array( $yf_left % MINUTE_IN_SECONDS, _x( 's', 'countdown unit: seconds', 'yalla-flora' ) ),
);
$yf_size  = isset( $args['size'] ) && 'sm' === $args['size'] ? 'sm' : 'lg';
$yf_label = isset( $args['label'] ) ? (string) $args['label'] : __( 'Ends in', 'yalla-flora' );
$yf_done  = isset( $args['done'] ) ? (string) $args['done'] : __( 'This offer has ended', 'yalla-flora' );
/* translators: %s: date and time */
$yf_aria = trim( $yf_label . ' ' . sprintf( __( '(until %s)', 'yalla-flora' ), yf_marketing_date( $yf_end ) ) );
?>
<div class="yf-countdown yf-mk-cd yf-mk-cd--<?php echo esc_attr( $yf_size ); ?><?php echo $yf_left ? '' : ' is-ended'; ?>" data-end="<?php echo esc_attr( yf_marketing_iso( $yf_end ) ); ?>" role="timer" aria-label="<?php echo esc_attr( $yf_aria ); ?>">
	<?php if ( '' !== $yf_label ) : ?>
		<span class="yf-mk-cd__label"><?php echo esc_html( $yf_label ); ?></span>
	<?php endif; ?>
	<span class="yf-mk-cd__units" aria-hidden="true"<?php echo $yf_left ? '' : ' hidden'; ?>>
		<?php foreach ( $yf_units as $yf_k => $yf_u ) : ?>
			<span class="yf-mk-cd__u<?php echo ( 'd' === $yf_k && ! $yf_u[0] ) ? ' is-zero' : ''; ?>" data-u="<?php echo esc_attr( $yf_k ); ?>"><b><?php echo esc_html( str_pad( (string) $yf_u[0], 2, '0', STR_PAD_LEFT ) ); ?></b><small><?php echo esc_html( $yf_u[1] ); ?></small></span>
		<?php endforeach; ?>
	</span>
	<span class="yf-mk-cd__done"<?php echo $yf_left ? ' hidden' : ''; ?>><?php echo esc_html( $yf_done ); ?></span>
</div>
