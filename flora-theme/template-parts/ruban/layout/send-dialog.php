<?php
/**
 * Ruban: the send sentence in a dialog, on every page but the home (the
 * send chip and the send bar open it).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_st = yf_rb_state();
?>
<dialog class="rb-dlg" id="rb-send-dlg" aria-labelledby="rb-dlg-t" data-rb-dlg>
	<div class="rb-dlg__in">
		<p class="rb-kick" id="rb-dlg-t"><i aria-hidden="true"></i><?php esc_html_e( 'Send flowers', 'yalla-flora' ); ?></p>
		<?php echo yf_rb_sentence_html( array( 'tag' => 'p', 'id' => 'rb-sent-dlg', 'anchors' => false ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<div class="rb-dlg__ft">
			<a class="rb-btn rb-btn--ink" href="<?php echo esc_url( home_url( '/#today' ) ); ?>" data-rb-dlg-go><span data-rb-show><?php echo esc_html( sprintf( /* translators: %s: number of gifts */ _n( 'Show me the %s gift', 'Show me the %s gifts', (int) $rb_st['count'], 'yalla-flora' ), yf_num( (int) $rb_st['count'] ) ) ); ?></span><i><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></i></a>
			<button type="button" class="rb-btn rb-btn--ghost" data-rb-dlg-close><?php esc_html_e( 'Close', 'yalla-flora' ); ?></button>
		</div>
	</div>
</dialog>
