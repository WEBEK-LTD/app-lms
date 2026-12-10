<?php
/**
 * Site header: the header builder (Flora Admin › Header).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_state = yf_layout_header_state();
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
<a class="yf-skip" href="#yf-main"><?php esc_html_e( 'Skip to content', 'yalla-flora' ); ?></a>
<?php
/**
 * Before the site header.
 */
do_action( 'yf_before_header' );

yf_part( 'layout/header', array( 'state' => $yf_state ) );

/**
 * After the site header (the delivery promise strip is printed here).
 */
do_action( 'yf_after_header' );
?>
<main id="yf-main" class="yf-main" tabindex="-1">
