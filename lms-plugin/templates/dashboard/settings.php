<?php
/**
 * Account settings: profile, password, devices.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Dashboard;

defined( 'ABSPATH' ) || exit;

$phone   = Dashboard::phone_info( $user->ID );
$devices = yalla_lms()->protection() ? yalla_lms()->protection()->devices() : null;
$rows    = $devices ? $devices->active( $user->ID ) : array();
$current = wp_get_session_token() ? hash( 'sha256', wp_get_session_token() ) : '';
$no_pass = (bool) get_user_meta( $user->ID, 'yalla_no_password', true );
?>
<div class="yd-head"><h1><?php esc_html_e( 'Settings', 'yalla-lms' ); ?></h1></div>
<div class="yd-settings">
<form class="yd-panel yd-form" data-yd-form="profile">
	<h2><?php esc_html_e( 'Profile', 'yalla-lms' ); ?></h2>
	<div class="yd-two-f">
	<label><span><?php esc_html_e( 'First name', 'yalla-lms' ); ?></span><input name="first_name" value="<?php echo esc_attr( $user->first_name ); ?>" required autocomplete="given-name"></label>
	<label><span><?php esc_html_e( 'Last name', 'yalla-lms' ); ?></span><input name="last_name" value="<?php echo esc_attr( $user->last_name ); ?>" autocomplete="family-name"></label>
	</div>
	<label><span><?php esc_html_e( 'Email', 'yalla-lms' ); ?></span><input type="email" name="email" value="<?php echo esc_attr( is_email( $user->user_email ) ? $user->user_email : '' ); ?>" autocomplete="email"></label>
	<label><span><?php esc_html_e( 'Mobile number', 'yalla-lms' ); ?></span><input value="<?php echo esc_attr( $phone['phone'] ? $phone['phone'] : '—' ); ?>" disabled><small><?php echo $phone['phone'] ? ( $phone['verified'] ? esc_html__( 'Verified on WhatsApp. To change it, contact the academy.', 'yalla-lms' ) : esc_html__( 'Not verified yet.', 'yalla-lms' ) ) : esc_html__( 'No number on your account.', 'yalla-lms' ); ?></small></label>
	<label><span><?php esc_html_e( 'About you', 'yalla-lms' ); ?> <em><?php esc_html_e( 'optional', 'yalla-lms' ); ?></em></span><textarea name="bio" rows="3"><?php echo esc_textarea( $user->description ); ?></textarea></label>
	<div class="yd-form-act"><button class="yl-lbtn pri" type="submit"><?php esc_html_e( 'Save profile', 'yalla-lms' ); ?></button><span class="yd-msg" role="status"></span></div>
</form>

<form class="yd-panel yd-form" data-yd-form="password">
	<h2><?php echo $no_pass ? esc_html__( 'Set a password', 'yalla-lms' ) : esc_html__( 'Password', 'yalla-lms' ); ?></h2>
	<p class="yd-note"><?php esc_html_e( 'You can always sign in with a code instead. A password lets you sign in without waiting for one.', 'yalla-lms' ); ?></p>
	<?php
	if ( ! $no_pass ) :
		?>
		<label><span><?php esc_html_e( 'Current password', 'yalla-lms' ); ?></span><input type="password" name="current" autocomplete="current-password"></label><?php endif; ?>
	<label><span><?php esc_html_e( 'New password', 'yalla-lms' ); ?></span><input type="password" name="password" minlength="8" required autocomplete="new-password"><small><?php esc_html_e( 'At least 8 characters.', 'yalla-lms' ); ?></small></label>
	<div class="yd-form-act"><button class="yl-lbtn pri" type="submit"><?php esc_html_e( 'Change password', 'yalla-lms' ); ?></button><span class="yd-msg" role="status"></span></div>
</form>

<section class="yd-panel">
	<h2><?php esc_html_e( 'Devices', 'yalla-lms' ); ?></h2>
	<?php
	if ( $devices && $devices->limit() ) :
		?>
		<p class="yd-note"><?php echo esc_html( sprintf( /* translators: %d: limit */ _n( 'Your account can be signed in on %d device at a time.', 'Your account can be signed in on %d devices at a time.', $devices->limit(), 'yalla-lms' ), $devices->limit() ) ); ?></p><?php endif; ?>
	<?php
	if ( ! $rows ) :
		?>
		<p class="yd-empty"><?php esc_html_e( 'No devices recorded.', 'yalla-lms' ); ?></p><?php endif; ?>
	<?php
	foreach ( $rows as $r ) :
		$this_one = hash_equals( (string) $r['token_hash'], $current );
		?>
	<div class="yd-dev"><span class="yd-dev-ic"><?php UI::e_icon( preg_match( '/iPhone|Android|iPad/', $r['label'] ) ? 'smartphone' : 'laptop', 18 ); ?></span>
	<span class="t"><b><?php echo esc_html( $r['label'] ); ?></b><small><?php echo esc_html( trim( implode( ' · ', array_filter( array( $r['city'], $r['country'] ) ) ) . ' · ' . sprintf( /* translators: %s: time */ __( 'active %s ago', 'yalla-lms' ), human_time_diff( strtotime( $r['last_seen'] . ' UTC' ) ) ), ' ·' ) ); ?></small></span>
		<?php
		if ( $this_one ) :
			?>
			<em class="yd-pill ok"><?php esc_html_e( 'This device', 'yalla-lms' ); ?></em>
			<?php
else :
	?>
			<button class="yl-lbtn" type="button" data-yd-signout="<?php echo (int) $r['id']; ?>"><?php esc_html_e( 'Sign out', 'yalla-lms' ); ?></button><?php endif; ?></div>
	<?php endforeach; ?>
</section>
</div>
