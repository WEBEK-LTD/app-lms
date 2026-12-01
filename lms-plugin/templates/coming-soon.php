<?php
/**
 * Shown to visitors until Yalla LMS is activated, and during maintenance mode ($yl_message).
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title><?php echo esc_html( get_bloginfo( 'name' ) ); ?></title>
<style>
:root{--bg:#f6f6f3;--ink:#0b0b0c;--mut:#6b6b70}
@media (prefers-color-scheme:dark){:root{--bg:#09090b;--ink:#f5f5f4;--mut:#a1a1aa}}
*{box-sizing:border-box}html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;display:grid;place-items:center;padding:24px;text-align:center}
h1{font-size:clamp(32px,6vw,56px);letter-spacing:-.04em;line-height:1.05;margin:0 0 14px}
p{color:var(--mut);margin:0 auto;max-width:44ch}
</style>
</head>
<body>
<main>
<h1><?php echo esc_html( get_bloginfo( 'name' ) ); ?></h1>
<p><?php echo isset( $yl_message ) ? esc_html( $yl_message ) : esc_html__( 'Our new learning platform is almost ready. Please check back soon.', 'yalla-lms' ); ?></p>
</main>
</body>
</html>
