<?php
/**
 * A pending account deletion: the date and "Keep my account". Shown on the
 * dashboard home and on Settings.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\Auth\Account;

defined( 'ABSPATH' ) || exit;

$yl_due = Account::deletion_due( $user->ID );
if ( ! $yl_due ) {
	return;
}
?>
<div class="yd-panel yd-alert" role="status">
	<p><b><?php echo esc_html( sprintf( /* translators: %s: date */ __( 'Your account will be deleted on %s.', 'yalla-lms' ), wp_date( get_option( 'date_format' ), $yl_due ) ) ); ?></b> <?php esc_html_e( 'Changed your mind? Keep it and nothing is lost.', 'yalla-lms' ); ?></p>
	<button class="yl-lbtn pri" type="button" data-yd-cancel-delete><?php esc_html_e( 'Keep my account', 'yalla-lms' ); ?></button> <span class="yd-msg" role="status"></span>
</div>
