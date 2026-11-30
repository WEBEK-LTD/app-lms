<?php
/**
 * Nothing found.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="yl-empty yl-card">
	<?php yalla_theme_e_icon( 'search', 28 ); ?>
	<h2 class="yl-h4"><?php esc_html_e( 'Nothing here yet', 'yalla' ); ?></h2>
	<p class="yl-mut"><?php esc_html_e( 'Try a search, or start from the course catalogue.', 'yalla' ); ?></p>
	<?php get_search_form(); ?>
</div>
