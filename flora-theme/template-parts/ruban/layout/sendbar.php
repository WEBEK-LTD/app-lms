<?php
/**
 * Ruban: the send bar on phones (docs/RUBAN.md §7). An ink pill that shows
 * the visitor's answers and how many gifts can make it; it opens the
 * sentence. Hidden on the checkout.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_st   = yf_rb_state();
$rb_chip = yf_rb_chip_words( $rb_st );
$rb_n    = (int) $rb_st['count'];
?>
<div class="rb-sendbar" data-rb-sendbar>
	<button type="button" class="rb-sendbar__b" data-rb-chip aria-haspopup="dialog">
		<span class="rb-sendbar__ic"><?php yf_e_icon( 'redeem', 20 ); ?></span>
		<span class="rb-sendbar__t">
			<small data-rb-bar-who><?php echo esc_html( '' !== $rb_chip['name'] ? sprintf( /* translators: %s: first name */ __( 'For %s', 'yalla-flora' ), $rb_chip['name'] ) . ' ' . $rb_chip['rest'] : __( 'Who are the flowers for?', 'yalla-flora' ) ); ?></small>
			<b data-rb-bar-n><?php echo esc_html( sprintf( 1 === $rb_n ? /* translators: %s: number of gifts */ __( '%s gift can make it', 'yalla-flora' ) : /* translators: %s: number of gifts */ __( '%s gifts can make it', 'yalla-flora' ), yf_num( $rb_n ) ) ); ?></b>
		</span>
		<span class="rb-sendbar__go"><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 22 ); ?></span>
	</button>
</div>
