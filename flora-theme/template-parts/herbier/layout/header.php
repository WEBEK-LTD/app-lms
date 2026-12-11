<?php
/**
 * Herbier: the sun-clock header. The wordmark to the start, the sun-clock
 * in a glass pill in the centre (the sun on its arc, the shop's time and
 * the same-day cut-off), and the pills and the bag to the end. It turns to
 * glass after 40 px of scroll (assets/js/herbier.js).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;
?>
<header class="hb-hdr" role="banner" data-hb-header data-yf-fx-header>
	<div class="hb-hdr__in">
		<a class="hb-logo-link" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home"><?php echo yf_hb_wordmark(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></a>
		<?php echo yf_hb_sunclock_html( 'header' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php echo yf_hb_tools(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>
</header>
