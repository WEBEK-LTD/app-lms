<?php
/**
 * Student dashboard frame: top bar, side menu, current section.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Dashboard;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Builder_Rest;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Courses\Learning;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

$user  = wp_get_current_user();
$tab   = Dashboard::tab();
$s     = yalla_lms()->settings();
$brand = sanitize_hex_color( (string) $s->get( 'design.brand_color', '#3DDC97' ) );
$theme = (string) $s->get( 'design.default_theme', 'Dark' );
$site  = get_bloginfo( 'name' );
$logo  = \YallaLMS\Core\Design::logo_img( 'yd-logo-img' ); // Settings › Design › Brand Logo, else the Site Logo.
$name  = Builder_Rest::user_name( $user );
$teach = user_can( $user, 'teach_yalla_lms' );
$count = count( Enrolments::courses_of( $user->ID ) );
$roles = array( __( 'Student', 'yalla-lms' ) );
if ( $teach ) {
	$roles[] = __( 'Instructor', 'yalla-lms' );
}
$menu     = array(
	'' => array(
		array( 'home', 'layout-dashboard', __( 'Dashboard', 'yalla-lms' ) ),
		array( 'courses', 'book-open', __( 'Enrolled courses', 'yalla-lms' ), $count ),
		array( 'wishlist', 'heart', __( 'Wishlist', 'yalla-lms' ) ),
		array( 'reviews', 'star', __( 'Reviews', 'yalla-lms' ) ),
		array( 'assignments', 'notebook-pen', __( 'Assignments', 'yalla-lms' ) ),
		array( 'exams', 'clipboard-check', __( 'Exam attempts', 'yalla-lms' ) ),
		array( 'orders', 'receipt', __( 'Order history', 'yalla-lms' ) ),
		array( 'membership', 'repeat', __( 'Membership', 'yalla-lms' ) ),
		array( 'qa', 'messages-square', __( 'Questions & answers', 'yalla-lms' ) ),
		array( 'calendar', 'calendar', __( 'Calendar', 'yalla-lms' ) ),
		array( 'certificates', 'award', __( 'Certificates', 'yalla-lms' ) ),
		array( 'notifications', 'bell', __( 'Notifications', 'yalla-lms' ), \YallaLMS\Notifications\Center::onsite_on() ? \YallaLMS\Notifications\Store::unread( $user->ID ) : 0 ),
	),
);
$menu[''] = array_values(
	array_filter(
		$menu[''],
		function ( $it ) {
			return Dashboard::tab_on( $it[0] );
		}
	)
);
foreach ( Dashboard::extra_tabs() as $extra_key => $extra ) {
	$menu[''][] = array( $extra_key, $extra['icon'], $extra['label'] );
}
if ( $teach && class_exists( Yalla_Admin::class ) ) {
	$menu[ __( 'Instructor', 'yalla-lms' ) ] = array(
		array( Yalla_Admin::url( 'courses' ), 'graduation-cap', __( 'My courses', 'yalla-lms' ) ),
		array( Yalla_Admin::url( 'assignments' ), 'notebook-pen', __( 'Grade assignments', 'yalla-lms' ) ),
		array( Yalla_Admin::url( 'announcements' ), 'megaphone', __( 'Announcements', 'yalla-lms' ) ),
		array( Yalla_Admin::url( 'qa' ), 'messages-square', __( 'Student questions', 'yalla-lms' ) ),
	);
	if ( Dashboard::tab_on( 'earnings' ) ) {
		$menu[ __( 'Instructor', 'yalla-lms' ) ][] = array( 'earnings', 'wallet', __( 'Earnings', 'yalla-lms' ) );
	}
}
$menu[ __( 'Account', 'yalla-lms' ) ] = array(
	array( 'settings', 'settings', __( 'Settings', 'yalla-lms' ) ),
	array( wp_logout_url( home_url( '/' ) ), 'log-out', __( 'Sign out', 'yalla-lms' ) ),
);
$initials                             = function ( $n ) {
	$w = preg_split( '/\s+/u', trim( $n ) );
	return mb_strtoupper( mb_substr( $w[0], 0, 1 ) . ( isset( $w[1] ) ? "\u{200C}" . mb_substr( $w[1], 0, 1 ) : '' ) );
};
Learning::assets();
wp_enqueue_style( 'yalla-dashboard', UI::asset( 'css/dashboard.css' ), array( 'yalla-learn' ), YALLA_LMS_VERSION );
wp_enqueue_script( 'yalla-dashboard', UI::asset( 'js/dashboard.js' ), array( 'yalla-learn' ), YALLA_LMS_VERSION, true );
$yl_framed = \YallaLMS\Core\Design::open( 'dashboard', 'yl-learn-page yl-dash-page' );
if ( ! $yl_framed ) :
	?><!doctype html>
<html <?php language_attributes(); ?> data-yl-theme="<?php echo esc_attr( 'Light' === $theme ? 'light' : ( 'Auto' === $theme ? 'auto' : 'dark' ) ); ?>">
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
	<?php wp_head(); ?>
</head>
<body <?php body_class( 'yl-learn-page yl-dash-page' ); ?>>
	<?php
	wp_body_open();
endif;
?>
<div class="yd">
<header class="yd-top">
	<button class="yd-menu-btn" type="button" data-yd-menu aria-label="<?php esc_attr_e( 'Menu', 'yalla-lms' ); ?>"><?php UI::e_icon( 'list', 20 ); ?></button>
	<a class="yd-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>"><span class="yd-logo">
	<?php
	if ( $logo ) :
		echo $logo; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in Design::logo_img().
else :
	?>
		<?php echo esc_html( mb_strtoupper( mb_substr( $site, 0, 1 ) ) ); ?><?php endif; ?></span><b><?php echo esc_html( $site ); ?></b></a>
	<nav class="yd-nav"><a href="<?php echo esc_url( get_post_type_archive_link( Post_Types::COURSE ) ); ?>"><?php esc_html_e( 'Courses', 'yalla-lms' ); ?></a></nav>
	<span class="yd-grow"></span>
	<?php \YallaLMS\Notifications\Bell::e_html( 'yd-mode yd-bell', 19 ); ?>
	<?php \YallaLMS\Core\Design::switch_button( 'yd-mode' ); ?>
	<a class="yd-me" href="<?php echo esc_url( Dashboard::url( 'settings' ) ); ?>" aria-label="<?php esc_attr_e( 'Settings', 'yalla-lms' ); ?>"><?php echo esc_html( $initials( $name ) ); ?></a>
</header>
<div class="yd-body">
	<aside class="yd-side" id="yd-side">
	<div class="yd-user"><span class="yd-av"><?php echo esc_html( $initials( $name ) ); ?></span><div><b><?php echo esc_html( $name ); ?></b><span><?php echo esc_html( implode( ' · ', $roles ) ); ?></span></div></div>
	<?php foreach ( $menu as $group => $items ) : ?>
		<?php
		if ( $group ) :
			?>
			<h6><?php echo esc_html( $group ); ?></h6><?php endif; ?>
		<?php
		foreach ( $items as $it ) :
			$is_url = false !== strpos( $it[0], '/' );
			$on     = ! $is_url && $it[0] === $tab;
			?>
	<a class="<?php echo $on ? 'on' : ''; ?>" href="<?php echo esc_url( $is_url ? $it[0] : Dashboard::url( $it[0] ) ); ?>"<?php echo $on ? ' aria-current="page"' : ''; ?>><?php UI::e_icon( $it[1], 19 ); ?><span><?php echo esc_html( $it[2] ); ?></span>
			<?php
			if ( ! empty( $it[3] ) ) :
				?>
			<em<?php echo 'notifications' === $it[0] ? ' data-yl-bell-total' : ''; ?>><?php echo (int) $it[3]; ?></em><?php endif; ?></a>
	<?php endforeach; ?>
	<?php endforeach; ?>
	</aside>
	<main class="yd-main" id="yd-main">
	<?php
	/**
	 * Before the dashboard section: notices such as the profile reminder.
	 *
	 * @param string  $tab  Section.
	 * @param WP_User $user Student.
	 */
	do_action( 'yalla_lms_dashboard_before', $tab, $user );
	$extras = Dashboard::extra_tabs();
	if ( isset( $extras[ $tab ] ) ) {
		echo '<div class="yd-head"><h1>' . esc_html( $extras[ $tab ]['label'] ) . '</h1></div><section class="yd-extra">';
		call_user_func( $extras[ $tab ]['render'] );
		echo '</section>';
	} else {
		$file = YALLA_LMS_DIR . 'templates/dashboard/' . $tab . '.php';
		if ( file_exists( $file ) ) {
			include $file;
		}
	}
	?>
	</main>
</div>
</div>
<?php
if ( $yl_framed ) :
	\YallaLMS\Core\Design::close( 'dashboard' );
else :
	wp_footer();
	?>
</body>
</html>
<?php endif; ?>
