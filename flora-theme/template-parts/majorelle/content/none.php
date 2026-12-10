<?php
/**
 * Majorelle: nothing found.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="mj-none">
	<?php echo yf_mj_ornament( 'khatam', 'mj-none__orn' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
	<h2 class="mj-h3"><?php echo yf_accent( __( 'Nothing {here} yet', 'yalla-flora' ), 'mj-em' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped. ?></h2>
	<p class="mj-lead"><?php esc_html_e( 'Try other words, or look through the shop.', 'yalla-flora' ); ?></p>
	<?php echo yf_layout_search_form( array( 'id' => 'mj-none-s', 'class' => 'mj-searchform mj-searchform--small' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
</div>
