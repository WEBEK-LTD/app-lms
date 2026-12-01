<?php
/**
 * Yalla Admin › Notifications: the signed-in instructor's or admin's notifications.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;
?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'New students, questions, submissions and answers to grade in your courses', 'yalla-lms' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Notifications', 'yalla-lms' ); ?></h1></div></div>
<?php if ( ! \YallaLMS\Notifications\Center::onsite_on() ) : ?>
<div class="yl-alert w"><?php UI::e_icon( 'triangle-alert', 17 ); ?><span><?php esc_html_e( 'On-site notifications are off in Settings › Notifications.', 'yalla-lms' ); ?></span></div>
<?php endif; ?>
<div class="yl-tile yl-card">
<?php
UI::template(
	'notifications/list',
	array(
		'page_url' => Yalla_Admin::url( 'notifications' ),
		'btn'      => 'yl-btn',
	)
);
?>
</div>
