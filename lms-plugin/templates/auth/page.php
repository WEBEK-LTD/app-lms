<?php
/**
 * Full-screen sign-in layout, set in Settings › Login & Registration › Sign-in Page Look:
 * the image (else the page's featured image, else a plain brand-colour panel), the layout
 * (image beside the form, behind it, or the form alone), the side, the darkening over the
 * image, the headline and text, the image on phones, and light or dark colours.
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

$s          = yalla_lms()->settings();
$brand      = sanitize_hex_color( (string) $s->get( 'design.brand_color', '#3DDC97' ) );
$theme      = (string) $s->get( 'design.default_theme', 'Dark' );
$look       = (string) $s->get( 'login.page_theme', 'Follow the design settings' );
$theme      = in_array( $look, array( 'Light', 'Dark' ), true ) ? $look : $theme;
$img        = (int) $s->get( 'login.page_image', 0 ) ? wp_get_attachment_image_url( (int) $s->get( 'login.page_image', 0 ), 'full' ) : '';
$img        = $img ? $img : get_the_post_thumbnail_url( get_queried_object_id(), 'full' );
$yl_layouts = array(
	'Image beside the form' => 'beside',
	'Image behind the form' => 'behind',
	'Form only'             => 'form',
);
$yl_layout  = isset( $yl_layouts[ (string) $s->get( 'login.page_layout', '' ) ] ) ? $yl_layouts[ (string) $s->get( 'login.page_layout', '' ) ] : 'beside';
$yl_shades  = array(
	'Light'  => '.42',
	'Medium' => '.6',
	'Strong' => '.78',
);
$yl_shade   = isset( $yl_shades[ (string) $s->get( 'login.page_image_shade', '' ) ] ) ? $yl_shades[ (string) $s->get( 'login.page_image_shade', '' ) ] : '.6';
$yl_classes = array( 'yl-auth', 'is-' . $yl_layout, 'End' === (string) $s->get( 'login.page_image_side', 'Start' ) ? 'is-end' : 'is-start', $img ? 'has-img' : 'no-img' );
if ( $s->enabled( 'login.page_image_on_phones' ) ) {
	$yl_classes[] = 'img-phones';
}
$yl_head = trim( (string) $s->get( 'login.page_headline', '' ) );
$yl_sub  = trim( (string) $s->get( 'login.page_subtitle', '' ) );
$logo    = \YallaLMS\Core\Design::logo_url( true ); // Settings › Design › Brand Logo (the art panel is dark), else the Site Logo.
yalla_lms()->login_page()->assets();
?><!doctype html>
<html <?php language_attributes(); ?> data-yl-theme="<?php echo esc_attr( 'Light' === $theme ? 'light' : ( 'Auto' === $theme ? 'auto' : 'dark' ) ); ?>">
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<?php wp_head(); ?>
<?php \YallaLMS\Core\Design::head(); ?>
</head>
<body <?php body_class( 'yl-auth-page' ); ?>>
<?php wp_body_open(); ?>
<div class="<?php echo esc_attr( implode( ' ', $yl_classes ) ); ?>" style="--yl-shade:<?php echo esc_attr( $yl_shade ); ?>">
<?php if ( 'form' !== $yl_layout ) : ?>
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
	<h1 dir="auto"><?php echo esc_html( '' !== $yl_head ? $yl_head : __( 'Pick up exactly where you stopped.', 'yalla-lms' ) ); ?></h1>
	<p dir="auto"><?php echo esc_html( '' !== $yl_sub ? $yl_sub : ( get_bloginfo( 'description' ) ? get_bloginfo( 'description' ) : __( 'Your courses, exams and certificates — on the web and in the app.', 'yalla-lms' ) ) ); ?></p>
	</div>
</aside>
<?php endif; ?>
<main class="yl-auth-side">
	<a class="yl-auth-back" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php echo is_rtl() ? '→' : '←'; ?> <?php echo esc_html( wp_parse_url( home_url(), PHP_URL_HOST ) ); ?></a>
	<?php $yl_mlogo = \YallaLMS\Core\Design::logo_img( 'yl-auth-mlogo-img', get_bloginfo( 'name' ) ); ?>
	<?php if ( $yl_mlogo ) : // Phones: the art panel (with the logo) is hidden, so the logo sits above the card. ?>
	<a class="yl-auth-mlogo" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php echo $yl_mlogo; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in Design::logo_img(). ?></a>
	<?php endif; ?>
	<?php yalla_lms()->login_page()->render_card(); ?>
</main>
</div>
<?php wp_footer(); ?>
</body>
</html>
