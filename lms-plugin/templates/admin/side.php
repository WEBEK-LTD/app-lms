<?php
/**
 * Yalla Admin side menu. Shared by the Yalla Admin frame and the WordPress
 * screens that open inside it (WP_Frame).
 *
 * @var \YallaLMS\Core\Settings $settings
 * @var string     $state Licence state.
 * @var array      $nav   Yalla_Admin::nav().
 * @var array|null $frame On a WordPress screen: { on: href of the Yalla item for this screen, wp: other WordPress menus }.
 * @var array      $wp_menu In Yalla Admin: the other WordPress menus (WP_Frame::wordpress_menu()).
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

$current_tab = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
$cur_view    = isset( $_GET['view'] ) ? sanitize_key( $_GET['view'] ) : 'dashboard'; // phpcs:ignore WordPress.Security.NonceVerification
?>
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
			if ( $frame ) {
				$on = $frame['on'] === $href; // A WordPress screen: the Yalla item that opens it.
			} else {
				$on = ( $it[0] === $cur_view && ( empty( $q['tab'] ) ? ( 'settings' !== $it[0] || ! in_array( $current_tab, array( 'protection', 'login', 'yallapp' ), true ) ) : $q['tab'] === $current_tab ) );
				if ( 'settings' === $it[0] && 'Settings' === $it[2] && 'settings' === $cur_view && '' === $current_tab ) {
					$on = true;
				}
			}
			?>
	<a href="<?php echo esc_url( $href ); ?>" class="<?php echo $on ? 'on' : ''; ?>"<?php echo $on ? ' aria-current="page"' : ''; ?>><?php UI::e_icon( $it[1], 17 ); ?><?php echo esc_html( $it[2] ); ?>
			<?php
			if ( ! $it[3] && ! isset( $it[4] ) ) :
				?>
		<span class="soon"><?php esc_html_e( 'Soon', 'yalla-lms' ); ?></span><?php endif; ?></a>
		<?php endforeach; ?>
	<?php endforeach; ?>
	<?php
	// Other WordPress menus (core screens and other plugins, such as Yallapp): on WordPress screens and in Yalla Admin.
	$yl_wp_items = $frame ? (array) $frame['wp'] : ( isset( $wp_menu ) ? (array) $wp_menu : array() );
	?>
	<?php if ( $yl_wp_items ) : ?>
		<h6><?php esc_html_e( 'WordPress', 'yalla-lms' ); ?></h6>
		<?php foreach ( $yl_wp_items as $wp_item ) : ?>
	<a href="<?php echo esc_url( $wp_item['href'] ); ?>" class="<?php echo $wp_item['on'] ? 'on' : ''; ?>"<?php echo $wp_item['on'] && ! $wp_item['subs'] ? ' aria-current="page"' : ''; ?>><?php UI::e_icon( $wp_item['icon'], 17 ); ?><?php echo esc_html( $wp_item['title'] ); ?><?php echo $wp_item['count'] ? '<span class="c">' . (int) $wp_item['count'] . '</span>' : ''; ?></a>
			<?php if ( $wp_item['subs'] ) : ?>
	<div class="yl-side-sub">
				<?php foreach ( $wp_item['subs'] as $wp_sub ) : ?>
		<a href="<?php echo esc_url( $wp_sub['href'] ); ?>" class="<?php echo $wp_sub['on'] ? 'on' : ''; ?>"<?php echo $wp_sub['on'] ? ' aria-current="page"' : ''; ?>><?php echo esc_html( $wp_sub['title'] ); ?></a>
				<?php endforeach; ?>
	</div>
			<?php endif; ?>
		<?php endforeach; ?>
	<?php endif; ?>
	<?php if ( $frame ) : ?>
	<a href="<?php echo esc_url( Yalla_Admin::url() ); ?>"><?php UI::e_icon( 'arrow-left', 17, 'yl-flip' ); ?><?php esc_html_e( 'Back to Yalla Admin', 'yalla-lms' ); ?></a>
	<a href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 17 ); ?><?php esc_html_e( 'View site', 'yalla-lms' ); ?></a>
	<a href="<?php echo esc_url( wp_logout_url( wp_login_url() ) ); ?>"><?php UI::e_icon( 'log-out', 17 ); ?><?php esc_html_e( 'Log out', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<?php if ( $frame ? $frame['classic'] : ( $settings->enabled( 'admin.keep_classic_wordpress_reachable' ) && current_user_can( 'manage_options' ) ) ) : ?>
	<a href="<?php echo esc_url( wp_nonce_url( admin_url( 'index.php?classic=1' ), \YallaLMS\Admin\WP_Frame::CLASSIC_NONCE ) ); ?>"><?php UI::e_icon( 'external-link', 17 ); ?><?php esc_html_e( 'Classic WordPress', 'yalla-lms' ); ?></a>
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
