<?php
/**
 * 404 head.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="yl-wrap yl-phead yl-404">
	<p class="yl-eb is-hi"><?php esc_html_e( 'Error 404 · Page not found', 'yalla' ); ?></p>
	<p class="yl-404-n" aria-hidden="true">4<span>0</span>4</p>
	<h1 class="yl-h2"><?php echo yalla_theme_accent( __( 'This page hasn’t been {built yet.}', 'yalla' ), 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h1>
	<p class="yl-lead"><?php esc_html_e( 'The page you’re looking for has moved or never existed. Try a search, or start from one of the links below.', 'yalla' ); ?></p>
	<div class="yl-bigsearch"><?php get_search_form(); ?></div>
</div>
