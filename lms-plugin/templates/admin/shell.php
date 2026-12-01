<?php
/**
 * Yalla Admin frame: sidebar, top bar and the current view.
 *
 * @var \YallaLMS\Admin\Yalla_Admin       $admin
 * @var \YallaLMS\Core\Settings           $settings
 * @var \YallaLMS\License\License_Client  $license
 * @var string $state
 * @var string $theme
 * @var string $view
 * @var array|null $flash
 * @var array $nav
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

$current_tab = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
$cur_view    = isset( $_GET['view'] ) ? sanitize_key( $_GET['view'] ) : 'dashboard'; // phpcs:ignore WordPress.Security.NonceVerification
$user        = wp_get_current_user();
?>
<div class="yl-root" data-view="<?php echo esc_attr( $view ); ?>" data-yl-theme="<?php echo esc_attr( $theme ); ?>" dir="<?php echo is_rtl() ? 'rtl' : 'ltr'; ?>">
<aside class="yl-side" id="yl-side" aria-label="<?php esc_attr_e( 'Yalla Admin menu', 'yalla-lms' ); ?>">
	<?php $yl_logo = \YallaLMS\Core\Design::logo_img( 'yl-brand-logo' ); // Settings › Design › Brand Logo, else the Site Logo. ?>
	<div class="yl-brand<?php echo $yl_logo ? ' has-logo' : ''; ?>">
	<?php
	if ( $yl_logo ) {
		echo $yl_logo; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in Design::logo_img().
	} else {
		echo '<img src="' . esc_url( UI::asset( 'img/yalla-icon.svg' ) ) . '" alt="">';
	}
	?>
	<div><b><?php echo esc_html( get_bloginfo( 'name' ) ); ?></b><span><?php esc_html_e( 'Yalla LMS · Admin', 'yalla-lms' ); ?></span></div></div>
	<?php
	$yl_groups = array(
		'Learning' => __( 'Learning', 'yalla-lms' ),
		'People'   => __( 'People', 'yalla-lms' ),
		'Store'    => __( 'Store', 'yalla-lms' ),
		'Site'     => __( 'Site', 'yalla-lms' ),
		'System'   => __( 'System', 'yalla-lms' ),
	);
	?>
	<?php $yl_first = true; ?>
	<?php foreach ( $nav as $group => $items ) : ?>
		<?php
		if ( '' === $group && ! $yl_first ) {
			$group = __( 'Dashboard and Reports', 'yalla-lms' ); // Moved down in Settings › Yalla Admin › Menu Groups: it gets a heading.
		}
		$yl_first = false;
		if ( $group ) :
			?>
			<h6><?php echo esc_html( $yl_groups[ $group ] ?? $group ); ?></h6><?php endif; ?>
		<?php
		foreach ( $items as $it ) :
			$href = isset( $it[4] ) ? $it[4] : Yalla_Admin::url( $it[0] );
			$tab  = (string) wp_parse_url( $href, PHP_URL_QUERY );
			parse_str( $tab, $q );
			$on = ( $it[0] === $cur_view && ( empty( $q['tab'] ) ? ( 'settings' !== $it[0] || ! in_array( $current_tab, array( 'protection', 'login', 'yallapp' ), true ) ) : $q['tab'] === $current_tab ) );
			if ( 'settings' === $it[0] && 'Settings' === $it[2] && 'settings' === $cur_view && '' === $current_tab ) {
				$on = true;
			}
			?>
	<a href="<?php echo esc_url( $href ); ?>" class="<?php echo $on ? 'on' : ''; ?>"<?php echo $on ? ' aria-current="page"' : ''; ?>><?php UI::e_icon( $it[1], 17 ); ?><?php echo esc_html( $it[2] ); ?>
			<?php
			if ( ! $it[3] && ! isset( $it[4] ) ) :
				?>
		<span class="soon"><?php esc_html_e( 'Soon', 'yalla-lms' ); ?></span><?php endif; ?></a>
		<?php endforeach; ?>
	<?php endforeach; ?>
	<?php if ( $settings->enabled( 'admin.keep_classic_wordpress_reachable' ) && current_user_can( 'manage_options' ) ) : ?>
	<a href="<?php echo esc_url( admin_url( 'index.php?classic=1' ) ); ?>"><?php UI::e_icon( 'external-link', 17 ); ?><?php esc_html_e( 'Classic WordPress', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<div class="foot">
	<?php
	$dot  = in_array( $state, array( 'active' ), true ) ? '' : ( 'grace' === $state ? 'w' : 'b' );
	$text = array(
		'active'    => __( 'Activated with Yallapp', 'yalla-lms' ),
		'grace'     => __( 'Can’t reach Yallapp — still working', 'yalla-lms' ),
		'expired'   => __( 'Yallapp plan ended — read-only', 'yalla-lms' ),
		'suspended' => __( 'Yallapp account paused — read-only', 'yalla-lms' ),
	);
	?>
	<i class="yl-dot <?php echo esc_attr( $dot ); ?>"></i><span><?php echo esc_html( isset( $text[ $state ] ) ? $text[ $state ] : '' ); ?></span>
	</div>
</aside>
<div class="yl-col">
	<header class="yl-top">
	<button class="yl-btn ghost yl-menu-btn" type="button" data-yl-menu aria-controls="yl-side" aria-expanded="false" aria-label="<?php esc_attr_e( 'Menu', 'yalla-lms' ); ?>"><?php UI::e_icon( 'list', 18 ); ?></button>
	<?php if ( current_user_can( 'manage_options' ) ) : // Settings open to administrators only. ?>
	<label class="yl-cmd" for="yl-cmd"><?php UI::e_icon( 'search', 16 ); ?><input id="yl-cmd" type="search" placeholder="<?php esc_attr_e( 'Search settings…', 'yalla-lms' ); ?>" data-yl-search></label>
	<?php endif; ?>
	<span class="yl-grow"></span>
	<a class="yl-btn ghost" href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 15 ); ?><span class="yl-hide-sm"><?php esc_html_e( 'View site', 'yalla-lms' ); ?></span></a>
	<?php \YallaLMS\Notifications\Bell::e_html( 'yl-btn ghost', 17 ); ?>
	<button class="yl-btn ghost" type="button" data-yl-theme-toggle aria-label="<?php esc_attr_e( 'Switch light or dark', 'yalla-lms' ); ?>"><?php UI::e_icon( 'sun', 17, 'yl-ic-sun' ); ?><?php UI::e_icon( 'moon', 17, 'yl-ic-moon' ); ?></button>
	<a class="yl-btn ghost" href="<?php echo esc_url( wp_logout_url( wp_login_url() ) ); ?>" aria-label="<?php esc_attr_e( 'Log out', 'yalla-lms' ); ?>"><?php UI::e_icon( 'log-out', 17 ); ?></a>
	<?php
	$yl_n  = trim( $user->first_name . ' ' . $user->last_name );
	$yl_n  = '' !== $yl_n ? $yl_n : $user->display_name;
	$yl_w  = preg_split( '/\s+/u', $yl_n );
	$yl_in = mb_strtoupper( mb_substr( $yl_w[0], 0, 1 ) . ( isset( $yl_w[1] ) ? mb_substr( $yl_w[1], 0, 1 ) : '' ) );
	?>
	<span class="yl-av" title="<?php echo esc_attr( $yl_n ); ?>"><?php echo esc_html( $yl_in ); ?></span>
	</header>
	<main class="yl-main">
	<?php if ( in_array( $state, array( 'expired', 'suspended' ), true ) ) : ?>
	<div class="yl-banner b" role="alert"><?php UI::e_icon( 'triangle-alert', 18 ); ?><span><?php esc_html_e( 'Your Yallapp plan has ended. Students keep the courses they bought, but nothing new can be published, sold or changed until you renew it in your Yallapp dashboard.', 'yalla-lms' ); ?></span></div>
	<?php elseif ( 'grace' === $state ) : ?>
	<div class="yl-banner w" role="status"><?php UI::e_icon( 'triangle-alert', 18 ); ?><span><?php esc_html_e( 'Yalla LMS can’t reach Yallapp to confirm your plan. Everything keeps working for 72 hours while it retries.', 'yalla-lms' ); ?></span></div>
	<?php endif; ?>
	<?php if ( ! \YallaLMS\Courses\Post_Types::pretty_links() && current_user_can( 'manage_options' ) ) : ?>
	<div class="yl-banner w" role="status"><?php UI::e_icon( 'triangle-alert', 18 ); ?><span style="flex:1"><?php esc_html_e( 'Your site uses Plain links (Settings › Permalinks). Courses still work, but links look like ?yl_lesson=… and some servers and caches handle them badly. Switch to Post name links for clean course addresses.', 'yalla-lms' ); ?></span><a class="yl-btn" style="flex:none" href="<?php echo esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=yalla_pretty_links' ), 'yalla_pretty_links' ) ); ?>"><?php esc_html_e( 'Use Post name links', 'yalla-lms' ); ?></a></div>
	<?php endif; ?>
	<?php if ( $flash ) : ?>
	<div class="yl-alert <?php echo esc_attr( $flash[0] ); ?>" role="status"><?php UI::e_icon( 'b' === $flash[0] ? 'triangle-alert' : 'circle-check', 17 ); ?><span><?php echo esc_html( $flash[1] ); ?></span></div>
	<?php endif; ?>
	<?php UI::template( 'admin/' . $view, compact( 'settings', 'license', 'state' ) ); ?>
	</main>
</div>
</div>
