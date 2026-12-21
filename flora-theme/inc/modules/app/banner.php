<?php
/**
 * The smart banner on phones (Flora Admin › App › Phone banner): Safari's
 * own banner through the apple-itunes-app meta when the App Store id is
 * set, and on Android a small bar the visitor can close. Like every popup
 * it never covers the first screen of a first visit: it appears once the
 * visitor has scrolled past it, or on a later page.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Should the banner be offered on this page?
 *
 * @return bool
 */
function yf_app_banner_here() {
	if ( ! yf_on( 'app.banner' ) || is_admin() || ( function_exists( 'yf_app_is_route' ) && yf_app_is_route() ) ) {
		return false;
	}
	if ( yf_wc() && ( ( function_exists( 'is_checkout' ) && is_checkout() ) || ( function_exists( 'is_cart' ) && is_cart() ) ) ) {
		return false;
	}
	/**
	 * Whether the app banner may show on this page.
	 *
	 * @param bool $show Show.
	 */
	return (bool) apply_filters( 'yf_app_banner_here', true );
}

/**
 * Safari's smart app banner.
 */
function yf_app_banner_meta() {
	$id = yf_app_ios_id();
	if ( '' === $id || ! yf_app_banner_here() ) {
		return;
	}
	echo '<meta name="apple-itunes-app" content="' . esc_attr( 'app-id=' . $id ) . '">' . "\n";
}
add_action( 'wp_head', 'yf_app_banner_meta', 2 );

/**
 * The Android bar (hidden until the script decides).
 */
function yf_app_banner_bar() {
	$links = yf_app_links();
	if ( ( ! isset( $links['android'] ) && ! isset( $links['appgallery'] ) ) || ! yf_app_banner_here() ) {
		return;
	}
	yf_app_enqueue();
	wp_enqueue_script( 'yf-app', YF_URI . 'assets/js/app.js', array(), YF_VERSION, true );
	$icon = (int) yf_opt( 'app.icon', 0 );
	$name = yf_app_name();
	?>
	<aside class="yf-app-bar" data-yf-app-bar hidden aria-label="<?php esc_attr_e( 'Our app', 'yalla-flora' ); ?>">
		<button type="button" class="yf-app-bar__x" data-yf-app-bar-close aria-label="<?php esc_attr_e( 'Close', 'yalla-flora' ); ?>"><?php yf_e_icon( 'close', 18 ); ?></button>
		<?php if ( $icon ) : ?>
			<?php echo wp_get_attachment_image( $icon, 'thumbnail', false, array( 'class' => 'yf-app-bar__icon', 'alt' => '', 'loading' => 'lazy' ) ); ?>
		<?php endif; ?>
		<p class="yf-app-bar__t"><b><?php echo esc_html( $name ); ?></b><span><?php esc_html_e( 'Our app for Android', 'yalla-flora' ); ?></span></p>
		<a class="yf-btn yf-btn--primary yf-app-bar__go" href="<?php echo esc_url( yf_app_url() ); ?>"><?php esc_html_e( 'Open', 'yalla-flora' ); ?></a>
	</aside>
	<?php
}
add_action( 'wp_footer', 'yf_app_banner_bar', 5 );
