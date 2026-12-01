<?php
/**
 * Dashboard › Notifications: every notification, and the browser opt-in.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Dashboard;
use YallaLMS\Notifications\Bell;

defined( 'ABSPATH' ) || exit;
?>
<div class="yd-head"><h1><?php esc_html_e( 'Notifications', 'yalla-lms' ); ?></h1></div>
<?php if ( \YallaLMS\Notifications\Web_Push::on() ) : ?>
<section class="yd-panel" style="margin-bottom:16px">
	<h2><?php esc_html_e( 'Browser notifications', 'yalla-lms' ); ?></h2>
	<p class="yd-hint"><?php esc_html_e( 'Get these notifications from your browser, even when this site is closed. Your browser asks for permission once; you can turn them off here at any time.', 'yalla-lms' ); ?></p>
	<?php echo Bell::push_button(); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in push_button(). ?>
</section>
<?php endif; ?>
<section class="yd-panel">
<?php
UI::template(
	'notifications/list',
	array(
		'page_url' => Dashboard::url( 'notifications' ),
		'btn'      => 'yl-lbtn',
	)
);
?>
</section>
