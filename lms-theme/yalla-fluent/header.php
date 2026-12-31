<?php
/**
 * Fluent: the header. Same arguments as the theme's header.php: 'head' names a part in template-parts/head/.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_args = isset( $args ) && is_array( $args ) ? $args : array();
$yalla_head = isset( $yalla_args['head'] ) ? sanitize_key( $yalla_args['head'] ) : '';
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="yl-skip" href="#main"><?php esc_html_e( 'Skip to content', 'yalla' ); ?></a>
<div class="yl-site fl-site"<?php echo ! empty( $yalla_args['course'] ) ? ' data-yl-course="' . (int) $yalla_args['course'] . '"' : ''; ?>>
<?php
if ( yalla_fl_opt( 'bar_on' ) ) {
	yalla_fl_marquee(
		array_map(
			function ( $r ) {
				return '<span>' . yalla_fl_icon( $r[0], 18 ) . '<bdi>' . esc_html( $r[1] ) . '</bdi></span>';
			},
			yalla_fl_rows( 'bar_lines', 2 )
		),
		'fl-bar'
	);
}
?>
<header class="fl-hdr" data-fl-header>
	<div class="fl-wrap fl-hdr-in">
		<?php yalla_theme_logo(); ?>
		<nav class="fl-nav" aria-label="<?php esc_attr_e( 'Main', 'yalla' ); ?>"><?php yalla_theme_primary_menu(); ?></nav>
		<?php yalla_theme_header_actions(); ?>
		<?php echo yalla_fl_btn( yalla_fl_opt( 'head_btn' ), yalla_fl_url( 'head_btn_url', 'test' ), 'pri is-sm fl-hdr-btn', '' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<button class="yl-act is-icon fl-burger" type="button" aria-controls="yl-drawer" aria-expanded="false" data-yl-drawer-toggle>
			<?php yalla_fl_e_icon( 'menu' ); ?><span class="screen-reader-text"><?php esc_html_e( 'Menu', 'yalla' ); ?></span>
		</button>
	</div>
</header>
<?php if ( $yalla_head ) : ?>
<div class="yl-top fl-top fl-top--<?php echo esc_attr( $yalla_head ); ?>">
	<?php get_template_part( 'template-parts/head/' . $yalla_head, null, $yalla_args ); ?>
</div>
<?php endif; ?>
<div class="yl-drawer" id="yl-drawer" hidden>
	<div class="yl-drawer-in">
		<div class="yl-drawer-hd">
			<?php yalla_theme_logo( 'footer' ); ?>
			<button class="yl-act is-icon" type="button" data-yl-drawer-toggle aria-controls="yl-drawer"><?php yalla_fl_e_icon( 'close' ); ?><span class="screen-reader-text"><?php esc_html_e( 'Close menu', 'yalla' ); ?></span></button>
		</div>
		<?php get_search_form(); ?>
		<nav aria-label="<?php esc_attr_e( 'Main', 'yalla' ); ?>"><?php yalla_theme_primary_menu( 'drawer' ); ?></nav>
		<?php echo yalla_fl_btn( yalla_fl_opt( 'head_btn' ), yalla_fl_url( 'head_btn_url', 'test' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php yalla_theme_header_actions( 'drawer' ); ?>
	</div>
</div>
<main id="main" class="yl-main" tabindex="-1">
