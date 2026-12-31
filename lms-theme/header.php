<?php
/**
 * Site header. Templates pass a page head through get_header( null, $args ):
 * 'head' names a part in template-parts/head/, the rest goes to that part.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

// The Yalla Academy look has its own header.
if ( function_exists( 'yalla_ac_active' ) && yalla_ac_active() && is_readable( YALLA_AC_DIR . '/header.php' ) ) {
	require YALLA_AC_DIR . '/header.php';
	return;
}
// So does Fluent.
if ( function_exists( 'yalla_fl_active' ) && yalla_fl_active() ) {
	require YALLA_FL_DIR . '/header.php';
	return;
}

$yalla_args  = isset( $args ) && is_array( $args ) ? $args : array();
$yalla_head  = isset( $yalla_args['head'] ) ? sanitize_key( $yalla_args['head'] ) : '';
$yalla_media = isset( $yalla_args['media'] ) ? (int) $yalla_args['media'] : 0;
$yalla_class = 'yl-top' . ( $yalla_head ? ' yl-top--' . $yalla_head : ' yl-top--bare' ) . ( $yalla_media ? ' has-media' : '' );
$yalla_noir  = 'noir' === yalla_theme_base_style();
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
<div class="yl-site"<?php echo ! empty( $yalla_args['course'] ) ? ' data-yl-course="' . (int) $yalla_args['course'] . '"' : ''; ?>>
<div class="<?php echo esc_attr( $yalla_class ); ?>">
	<?php if ( $yalla_media && $yalla_noir ) : ?>
	<div class="yl-top-media" aria-hidden="true">
		<?php
		$yalla_img = has_post_thumbnail( $yalla_media ) ? get_post_thumbnail_id( $yalla_media ) : ( wp_attachment_is_image( $yalla_media ) ? $yalla_media : 0 );
		if ( $yalla_img ) {
			echo wp_get_attachment_image(
				$yalla_img,
				'yalla-wide',
				false,
				array(
					'alt'           => '',
					'loading'       => 'eager',
					'fetchpriority' => 'high',
				)
			);
		}
		?>
		<span class="yl-scrim"></span>
	</div>
	<?php endif; ?>
	<div class="yl-hdr-slot">
	<header class="yl-hdr" data-yl-header>
		<?php yalla_theme_logo(); ?>
		<nav class="yl-nav" aria-label="<?php esc_attr_e( 'Main', 'yalla' ); ?>">
			<?php yalla_theme_primary_menu(); ?>
		</nav>
		<?php yalla_theme_header_actions(); ?>
		<button class="yl-act is-icon yl-burger" type="button" aria-controls="yl-drawer" aria-expanded="false" data-yl-drawer-toggle>
			<?php yalla_theme_e_icon( 'menu', 20 ); ?><span class="screen-reader-text"><?php esc_html_e( 'Menu', 'yalla' ); ?></span>
		</button>
	</header>
	</div>
	<?php
	if ( $yalla_head ) {
		get_template_part( 'template-parts/head/' . $yalla_head, null, $yalla_args );
	}
	?>
</div>
<div class="yl-drawer" id="yl-drawer" hidden>
	<div class="yl-drawer-in">
		<div class="yl-drawer-hd">
			<?php yalla_theme_logo( 'footer' ); ?>
			<button class="yl-act is-icon" type="button" data-yl-drawer-toggle aria-controls="yl-drawer"><?php yalla_theme_e_icon( 'close', 20 ); ?><span class="screen-reader-text"><?php esc_html_e( 'Close menu', 'yalla' ); ?></span></button>
		</div>
		<?php get_search_form(); ?>
		<nav aria-label="<?php esc_attr_e( 'Main', 'yalla' ); ?>"><?php yalla_theme_primary_menu( 'drawer' ); ?></nav>
		<?php yalla_theme_header_actions( 'drawer' ); ?>
	</div>
</div>
<main id="main" class="yl-main" tabindex="-1">
