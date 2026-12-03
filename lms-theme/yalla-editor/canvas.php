<?php
/**
 * Template Name: Yalla Editor canvas (no header or footer)
 * Template Post Type: page, post
 *
 * Only the page built with Yalla Editor: no site header, footer or title.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class( 'ye-canvas' ); ?>>
<?php
wp_body_open();
while ( have_posts() ) {
	the_post();
	the_content();
}
wp_footer();
?>
</body>
</html>
