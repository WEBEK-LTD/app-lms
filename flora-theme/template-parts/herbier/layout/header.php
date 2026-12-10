<?php
/**
 * Herbier: the site header. A thin instrument strip (the living clock,
 * the count of specimens, languages and currency) above the masthead
 * (the shop's name set to the start, the numbered index, the tools).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$hb_count = yf_hb_specimen_count();
$hb_cur   = function_exists( 'yf_currency_switcher' ) ? yf_layout_capture( 'yf_currency_switcher', array( 'style' => 'minimal' ) ) : '';
?>
<div class="hb-strip" data-hb-strip>
	<div class="hb-wrap hb-strip__in">
		<?php echo yf_hb_clock_html( 'header' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( $hb_count ) : ?>
			<a class="hb-strip__count" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>">
				<span class="hb-mono"><?php echo esc_html( yf_hb_no( $hb_count ) ); ?></span>
				<span><?php echo esc_html( _n( 'specimen in the herbarium', 'specimens in the herbarium', $hb_count, 'yalla-flora' ) ); ?></span>
			</a>
		<?php endif; ?>
		<div class="hb-strip__end">
			<?php echo yf_hb_langs(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<?php if ( '' !== trim( (string) $hb_cur ) ) : ?>
				<div class="hb-cur"><?php echo $hb_cur; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the currency module. ?></div>
			<?php endif; ?>
		</div>
	</div>
</div>
<header class="hb-header" role="banner" data-hb-header>
	<div class="hb-wrap hb-header__in">
		<a class="hb-mark" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home">
			<span class="hb-mark__name"><?php echo esc_html( yf_hb_shop_name() ); ?></span>
			<span class="hb-mark__sub hb-mono"><?php esc_html_e( 'Herbier', 'yalla-flora' ); ?></span>
		</a>
		<nav class="hb-nav" aria-label="<?php esc_attr_e( 'Main menu', 'yalla-flora' ); ?>" data-hb-nav>
			<?php echo yf_hb_nav(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		</nav>
		<?php echo yf_hb_tools(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</div>
	<div class="hb-header__rule" aria-hidden="true"><i data-hb-progress></i></div>
</header>
