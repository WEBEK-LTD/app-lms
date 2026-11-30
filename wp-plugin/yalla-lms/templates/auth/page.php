<?php
/**
 * Full-screen sign-in layout. The image on the left is the sign-in page's
 * featured image (Pages › Sign in › Featured image).
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

$s     = yalla_lms()->settings();
$brand = sanitize_hex_color( (string) $s->get( 'design.brand_color', '#3DDC97' ) );
$theme = (string) $s->get( 'design.default_theme', 'Dark' );
$img   = get_the_post_thumbnail_url( get_queried_object_id(), 'full' );
$logo  = get_theme_mod( 'custom_logo' ) ? wp_get_attachment_image_url( get_theme_mod( 'custom_logo' ), 'medium' ) : '';
yalla_lms()->login_page()->assets();
?><!doctype html>
<html <?php language_attributes(); ?> data-yl-theme="<?php echo esc_attr( 'Light' === $theme ? 'light' : ( 'Auto' === $theme ? 'auto' : 'dark' ) ); ?>">
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<?php wp_head(); ?>
<style>:root{--yl-brand:<?php echo esc_html( $brand ? $brand : '#3DDC97' ); ?>}</style>
</head>
<body <?php body_class( 'yl-auth-page' ); ?>>
<?php wp_body_open(); ?>
<div class="yl-auth">
<aside class="yl-auth-art"<?php echo $img ? ' style="--yl-art:url(' . esc_url( $img ) . ')"' : ''; ?>>
	<a class="yl-auth-logo" href="<?php echo esc_url( home_url( '/' ) ); ?>">
	<?php
	if ( $logo ) :
		?>
		<img src="<?php echo esc_url( $logo ); ?>" alt="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>">
		<?php
else :
	?>
		<span class="m"><?php echo esc_html( mb_substr( get_bloginfo( 'name' ), 0, 1 ) ); ?></span><?php echo esc_html( get_bloginfo( 'name' ) ); ?><?php endif; ?>
	</a>
	<div class="yl-auth-quote">
	<h1><?php esc_html_e( 'Pick up exactly where you stopped.', 'yalla-lms' ); ?></h1>
	<p><?php echo esc_html( get_bloginfo( 'description' ) ? get_bloginfo( 'description' ) : __( 'Your courses, exams and certificates — on the web and in the app.', 'yalla-lms' ) ); ?></p>
	</div>
</aside>
<main class="yl-auth-side">
	<a class="yl-auth-back" href="<?php echo esc_url( home_url( '/' ) ); ?>">← <?php echo esc_html( wp_parse_url( home_url(), PHP_URL_HOST ) ); ?></a>
	<?php yalla_lms()->login_page()->render_card(); ?>
</main>
</div>
<?php wp_footer(); ?>
</body>
</html>
