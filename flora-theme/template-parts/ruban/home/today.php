<?php
/**
 * Ruban, home: what can reach the recipient on the chosen day (docs/
 * RUBAN.md §6.6–6.7): the kicker, the two-tone title, the cutoff countdown
 * and the rail of leaf cards.
 *
 * @package YallaFlora
 *
 * @var array $args state (yf_rb_state(), optional).
 */

defined( 'ABSPATH' ) || exit;

$rb_st   = isset( $args['state'] ) && is_array( $args['state'] ) ? $args['state'] : yf_rb_state();
$rb_res  = $rb_st['res'];
$rb_n    = (int) $rb_st['count'];
$rb_prod = (array) ( $rb_res['products'] ?? array() );
$rb_area = '' !== $rb_st['area'] ? $rb_st['area'] : $rb_st['city'];
$rb_dw   = '' !== $rb_st['date'] ? yf_rb_day_word( $rb_st['date'] ) : __( 'today', 'yalla-flora' );
$rb_open = ! empty( $rb_res['date']['open'] );
// Title of the rail.
if ( ! $rb_open || ! $rb_n ) {
	/* translators: 1: area or city, 2: day word */
	$rb_title = sprintf( __( 'Nothing can reach %1$s {%2$s}', 'yalla-flora' ), $rb_area, $rb_dw );
} elseif ( '' !== $rb_st['intent']['name'] ) {
	/* translators: 1: number, 2: first name, 3: day word */
	$rb_title = sprintf( _n( '%1$s can reach %2$s {%3$s}', '%1$s can reach %2$s {%3$s}', $rb_n, 'yalla-flora' ), yf_num( $rb_n ), $rb_st['intent']['name'], $rb_dw );
} else {
	/* translators: 1: number, 2: day word, 3: area or city */
	$rb_title = sprintf( _n( '%1$s can arrive {%2$s} in %3$s', '%1$s can arrive {%2$s} in %3$s', $rb_n, 'yalla-flora' ), yf_num( $rb_n ), $rb_dw, $rb_area );
}
$rb_kick   = array_filter(
	array(
		/* translators: %s: day ("Today", "Tomorrow", "Tuesday 22 December") */
		$rb_open ? sprintf( __( 'Arrives %s', 'yalla-flora' ), yf_rb_day_in_text( (string) ( $rb_res['date']['date'] ?? '' ), (string) ( $rb_res['date']['label'] ?? '' ) ) ) : '',
		$rb_area,
		$rb_st['slot'] ? (string) $rb_st['slot']['label'] : '',
	)
);
?>
<?php if ( $rb_st['on'] ) : ?>
	<section class="rb-today" id="today" aria-labelledby="rb-today-t" data-rb-today>
		<div class="rb-sh">
			<div>
				<p class="rb-kick" data-rb-today-k><i aria-hidden="true"></i><span><?php echo esc_html( implode( ' · ', $rb_kick ) ); ?></span></p>
				<h2 class="rb-h2" id="rb-today-t" data-rb-today-t data-rb-anchor="main:6" data-rb-at="0,0.55" data-rb-dx="-44"><?php echo yf_rb_two_tone( $rb_title ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			</div>
			<div class="rb-cd">
				<div class="rb-cd__box" data-rb-cd<?php echo $rb_st['cutoff'] ? '' : ' hidden'; ?>><small><?php esc_html_e( 'Same-day orders close in', 'yalla-flora' ); ?></small><span class="rb-cd__n" data-rb-cd-n data-rb-cutoff="<?php echo (int) $rb_st['cutoff']; ?>"><bdi>00:00:00</bdi></span></div>
				<button type="button" class="rb-arr" data-rb-rail-prev aria-label="<?php esc_attr_e( 'Previous', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_forward' : 'arrow_back', 22 ); ?></button>
				<button type="button" class="rb-arr rb-arr--ink" data-rb-rail-next aria-label="<?php esc_attr_e( 'Next', 'yalla-flora' ); ?>"><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 22 ); ?></button>
			</div>
		</div>
		<div class="rb-rail" data-rb-rail tabindex="0" aria-label="<?php esc_attr_e( 'Gifts that can arrive', 'yalla-flora' ); ?>">
			<?php foreach ( $rb_prod as $rb_k => $rb_p ) : ?>
				<?php echo yf_rb_card_html( $rb_p, array( 'lazy' => $rb_k > 4 ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<?php endforeach; ?>
		</div>
		<p class="rb-today__next" data-rb-next<?php echo empty( $rb_res['next_open'] ) ? ' hidden' : ''; ?>>
			<?php
			if ( ! empty( $rb_res['next_open'] ) ) {
				/* translators: %s: day */
				echo esc_html( sprintf( __( 'The next day we can deliver: %s.', 'yalla-flora' ), (string) $rb_res['next_open']['label'] ) );
			}
			?>
		</p>
		<span class="rb-anchor rb-anchor--gut1" data-rb-anchor="main:5" aria-hidden="true"></span><span class="rb-anchor rb-anchor--gut2" data-rb-anchor="main:7" aria-hidden="true"></span><span class="rb-anchor rb-anchor--gut3" data-rb-anchor="main:8" aria-hidden="true"></span>
	</section>
<?php endif; ?>
