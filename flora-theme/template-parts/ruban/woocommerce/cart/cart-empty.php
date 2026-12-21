<?php
/**
 * Ruban: the empty basket. A loose satin ribbon waits to be tied; the
 * sentence and the shop are one tap away.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 7.0.1
 */

defined( 'ABSPATH' ) || exit;

do_action( 'woocommerce_cart_is_empty' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
$rb_shop = wc_get_page_id( 'shop' ) > 0 ? apply_filters( 'woocommerce_return_to_shop_redirect', wc_get_page_permalink( 'shop' ) ) : ''; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
?>
<section class="rb-empty cart-empty">
	<span class="rb-loose" aria-hidden="true" data-rb-loose></span>
	<?php echo yf_rb_pg_kick( __( 'Your basket', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	<h1 class="rb-h1"><?php echo yf_rb_two_tone( __( 'Nothing to {tie} yet', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
	<p class="rb-empty__p"><?php esc_html_e( 'Tell us who the flowers are for and when, and we show what can arrive then.', 'yalla-flora' ); ?></p>
	<p class="rb-empty__go">
		<?php if ( yf_rb_state()['on'] ) : ?>
			<button type="button" class="rb-btn rb-btn--ink rb-btn--mag" data-rb-chip aria-haspopup="dialog"><span><?php esc_html_e( 'Who are the flowers for?', 'yalla-flora' ); ?></span><i><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></i></button>
		<?php endif; ?>
		<?php if ( '' !== $rb_shop ) : ?>
			<a class="rb-btn rb-btn--ghost" href="<?php echo esc_url( $rb_shop ); ?>"><?php esc_html_e( 'Browse every gift', 'yalla-flora' ); ?></a>
		<?php endif; ?>
	</p>
</section>
