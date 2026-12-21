<?php
/**
 * Ruban home: "All N gifts" and the pull tab (docs/RUBAN.md §6.14–6.15).
 * The page ribbon comes down the right gutter and ends in the tab.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$rb_html = function_exists( 'yf_rb_shop_block' ) ? yf_rb_shop_block( array( 'id' => 'shop' ) ) : '';
if ( '' === $rb_html ) {
	return;
}
?>
<section class="rb-sec rb-shop" id="shop" aria-labelledby="shop-t">
	<div class="rb-sec__in">
		<span class="rb-anchor rb-anchor--shop0" data-rb-anchor="main:46" aria-hidden="true"></span>
		<?php echo $rb_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the part. ?>
	</div>
</section>
