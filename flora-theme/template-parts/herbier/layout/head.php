<?php
/**
 * Herbier: the document head and the site header.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="profile" href="https://gmpg.org/xfn/11">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="yf-skip hb-skip" href="#hb-main"><?php esc_html_e( 'Skip to content', 'yalla-flora' ); ?></a>
<?php if ( yf_on( 'herbier.grid' ) ) : ?>
<div class="hb-grid-lines" aria-hidden="true"><div class="hb-wrap"><?php echo str_repeat( '<i></i>', 12 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static markup. ?></div></div>
<?php endif; ?>
<?php
/** This action is documented in header.php */
do_action( 'yf_before_header' );
yf_hb_part( 'layout/header' );
?>
<main id="hb-main" class="hb-main" tabindex="-1">
