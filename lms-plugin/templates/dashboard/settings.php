<?php
/**
 * Account settings. Sections follow Settings › Account Pages: personal info,
 * login and security, notifications, devices and activity, privacy and data,
 * delete account.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Auth\Account;
use YallaLMS\Auth\Phone;
use YallaLMS\Core\Installer;
use YallaLMS\Courses\Dashboard;

defined( 'ABSPATH' ) || exit;

$s       = yalla_lms()->settings();
$phone   = Dashboard::phone_info( $user->ID );
$devices = yalla_lms()->protection() ? yalla_lms()->protection()->devices() : null;
$rows    = $devices ? $devices->active( $user->ID ) : array();
$current = wp_get_session_token() ? hash( 'sha256', wp_get_session_token() ) : '';
$no_pass = (bool) get_user_meta( $user->ID, 'yalla_no_password', true );
$account = yalla_lms()->account();
$due     = Account::deletion_due( $user->ID );
$can_chg = $s->enabled( 'account.students_can_change_phone_and_email' );
$wa_on   = $s->enabled( 'notifications.whatsapp_notifications_waabek' ) && yalla_lms()->waabek() && yalla_lms()->waabek()->is_configured();
$form    = (array) $s->get( 'login.fields_on_the_sign_up_form', array() );
$staff   = user_can( $user, 'manage_options' ) || user_can( $user, 'teach_yalla_lms' ) || \YallaLMS\Admin\Access::is_team( $user );
$country = (string) $s->get( 'login.default_country_code', '+20 Egypt' );
$extras  = array(
	'country'    => array( __( 'Country', 'yalla-lms' ), 'yalla_country', 'Country' ),
	'city'       => array( __( 'City', 'yalla-lms' ), 'yalla_city', 'City' ),
	'birth_date' => array( __( 'Date of birth', 'yalla-lms' ), 'yalla_birth_date', 'Date of birth' ),
	'job_title'  => array( __( 'Job title', 'yalla-lms' ), 'yalla_job_title', 'Job title' ),
);
wp_localize_script(
	'yalla-dashboard',
	'yallaAccount',
	array(
		'i18n' => array(
			'sendCode'  => __( 'Send code', 'yalla-lms' ),
			'codeSent'  => __( 'We sent a code to', 'yalla-lms' ),
			'confirm'   => __( 'Confirm it’s you', 'yalla-lms' ),
			'sureMsg'   => __( 'Delete your account? This can’t be undone after the waiting period.', 'yalla-lms' ),
			'saved'     => __( 'Saved.', 'yalla-lms' ),
			'enterCode' => __( 'Enter the code from the message.', 'yalla-lms' ),
		),
	)
);
?>
<div class="yd-head"><h1><?php esc_html_e( 'Settings', 'yalla-lms' ); ?></h1></div>
<?php \YallaLMS\UI::template( 'dashboard/deletion-notice', array( 'user' => $user ) ); ?>
<div class="yd-settings">
<?php if ( Account::section( 'personal_info' ) ) : ?>
<form class="yd-panel yd-form" data-yd-form="profile">
	<h2><?php esc_html_e( 'Personal info', 'yalla-lms' ); ?></h2>
	<div class="yd-two-f">
	<label><span><?php esc_html_e( 'First name', 'yalla-lms' ); ?></span><input name="first_name" value="<?php echo esc_attr( $user->first_name ); ?>" required autocomplete="given-name"></label>
	<label><span><?php esc_html_e( 'Last name', 'yalla-lms' ); ?></span><input name="last_name" value="<?php echo esc_attr( $user->last_name ); ?>" autocomplete="family-name"></label>
	</div>
	<?php
	foreach ( $extras as $key => $x ) :
		$val = (string) get_user_meta( $user->ID, $x[1], true );
		if ( ! in_array( $x[2], $form, true ) && '' === $val ) {
			continue;
		}
		?>
	<label><span><?php echo esc_html( $x[0] ); ?> <em><?php esc_html_e( 'optional', 'yalla-lms' ); ?></em></span>
		<?php if ( 'country' === $key ) : ?>
		<select name="country"><option value=""><?php esc_html_e( 'Choose…', 'yalla-lms' ); ?></option>
			<?php
			foreach ( Phone::country_options() as $iso => $c ) {
				echo '<option value="' . esc_attr( $iso ) . '"' . selected( $iso, $val, false ) . '>' . esc_html( $c[1] ) . '</option>';
			}
			?>
		</select>
		<?php else : ?>
		<input name="<?php echo esc_attr( $key ); ?>" value="<?php echo esc_attr( $val ); ?>"<?php echo 'birth_date' === $key ? ' type="date" dir="ltr" max="' . esc_attr( gmdate( 'Y-m-d' ) ) . '"' : ''; ?>>
		<?php endif; ?>
	</label>
	<?php endforeach; ?>
	<label><span><?php esc_html_e( 'About you', 'yalla-lms' ); ?> <em><?php esc_html_e( 'optional', 'yalla-lms' ); ?></em></span><textarea name="bio" rows="3"><?php echo esc_textarea( $user->description ); ?></textarea></label>
	<div class="yd-form-act"><button class="yl-lbtn pri" type="submit"><?php esc_html_e( 'Save', 'yalla-lms' ); ?></button><span class="yd-msg" role="status"></span></div>
</form>
<?php endif; ?>

<?php if ( Account::section( 'login_and_security' ) ) : ?>
<section class="yd-panel yd-form yd-sec" id="security">
	<h2><?php esc_html_e( 'Sign-in and security', 'yalla-lms' ); ?></h2>
	<div class="yd-arow">
		<div class="t"><b><?php esc_html_e( 'Email', 'yalla-lms' ); ?></b><small dir="ltr" data-yd-value="email"><?php echo esc_html( is_email( $user->user_email ) ? $user->user_email : '—' ); ?></small></div>
		<?php if ( $can_chg ) : ?>
		<button class="yl-lbtn" type="button" data-yd-change="email"><?php echo is_email( $user->user_email ) ? esc_html__( 'Change', 'yalla-lms' ) : esc_html__( 'Add', 'yalla-lms' ); ?></button>
		<?php endif; ?>
	</div>
	<?php if ( $can_chg ) : ?>
	<form class="yd-change" data-yd-change-form="email" hidden novalidate>
		<label><span><?php esc_html_e( 'New email', 'yalla-lms' ); ?></span><input name="target" type="email" autocomplete="email" dir="ltr"></label>
		<label data-code hidden><span><?php esc_html_e( 'Code', 'yalla-lms' ); ?></span><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" dir="ltr"></label>
		<div class="yd-form-act"><button class="yl-lbtn pri" type="submit"><?php esc_html_e( 'Send code', 'yalla-lms' ); ?></button><span class="yd-msg" role="status"></span></div>
	</form>
	<?php endif; ?>
	<div class="yd-arow">
		<div class="t"><b><?php esc_html_e( 'Mobile number', 'yalla-lms' ); ?></b><small><span dir="ltr" data-yd-value="phone"><?php echo esc_html( $phone['phone'] ? $phone['phone'] : '—' ); ?></span>
		<?php
		if ( $phone['phone'] ) :
			?>
			· <?php echo $phone['verified'] ? esc_html__( 'verified', 'yalla-lms' ) : esc_html__( 'not verified yet', 'yalla-lms' ); ?><?php endif; ?></small></div>
		<?php if ( $can_chg ) : ?>
		<button class="yl-lbtn" type="button" data-yd-change="phone"><?php echo $phone['phone'] ? esc_html__( 'Change', 'yalla-lms' ) : esc_html__( 'Add', 'yalla-lms' ); ?></button>
		<?php endif; ?>
	</div>
	<?php if ( $can_chg ) : ?>
	<form class="yd-change" data-yd-change-form="phone" hidden novalidate>
		<label><span><?php esc_html_e( 'New mobile number', 'yalla-lms' ); ?></span><span class="yd-phone"><select name="cc" aria-label="<?php esc_attr_e( 'Country code', 'yalla-lms' ); ?>">
		<?php
		foreach ( Phone::country_options() as $iso => $c ) {
			echo '<option value="' . esc_attr( $c[0] ) . '"' . selected( $iso, Phone::default_iso( $country ), false ) . '>' . esc_html( $c[0] . ' ' . $c[1] ) . '</option>';
		}
		?>
		</select><input name="target" type="tel" inputmode="tel" autocomplete="tel-national" dir="ltr"></span><small><?php esc_html_e( 'We send a code to the new number on WhatsApp.', 'yalla-lms' ); ?></small></label>
		<label data-code hidden><span><?php esc_html_e( 'Code', 'yalla-lms' ); ?></span><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" dir="ltr"></label>
		<div class="yd-form-act"><button class="yl-lbtn pri" type="submit"><?php esc_html_e( 'Send code', 'yalla-lms' ); ?></button><span class="yd-msg" role="status"></span></div>
	</form>
	<?php endif; ?>
	<?php if ( ! $can_chg ) : ?>
	<p class="yd-hint"><?php esc_html_e( 'To change your email or number, contact the academy.', 'yalla-lms' ); ?></p>
	<?php endif; ?>
	<?php if ( $s->enabled( 'account.students_can_turn_on_two_step_login' ) && ! $staff ) : ?>
	<label class="yd-toggle"><input type="checkbox" data-yd-pref="two_step" <?php checked( (bool) get_user_meta( $user->ID, 'yalla_two_step', true ) ); ?>><span><b><?php esc_html_e( 'Two-step sign-in', 'yalla-lms' ); ?></b><small><?php esc_html_e( 'After your password, also ask for a code sent to your phone or email.', 'yalla-lms' ); ?></small></span></label>
	<?php endif; ?>
	<?php
	// Settings › Login › Social login: connect or disconnect Google, Facebook and Apple.
	$yl_social = new \YallaLMS\Auth\Social_Login( $s, yalla_lms()->auth() );
	$yl_srows  = $yl_social->account_rows( $user );
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display-only notice after the redirect.
	$yl_snote = isset( $_GET['yl_social'] ) ? \YallaLMS\Auth\Social_Login::message( sanitize_key( $_GET['yl_social'] ) ) : array( '', false );
	if ( $yl_srows ) :
		?>
	<h3 class="yd-sub"><?php esc_html_e( 'Connected accounts', 'yalla-lms' ); ?></h3>
		<?php if ( $yl_snote[0] ) : ?>
	<p class="yd-msg <?php echo $yl_snote[1] ? 'ok' : 'bad'; ?>" role="status"><?php echo esc_html( $yl_snote[0] ); ?></p>
		<?php endif; ?>
		<?php foreach ( $yl_srows as $yl_r ) : ?>
	<div class="yd-arow" data-yd-social-row="<?php echo esc_attr( $yl_r['p'] ); ?>">
		<div class="t"><b><?php echo esc_html( $yl_r['label'] ); ?></b><small dir="auto"><?php echo esc_html( $yl_r['linked'] ? ( $yl_r['email'] ? sprintf( /* translators: %s: email */ __( 'Connected as %s', 'yalla-lms' ), $yl_r['email'] ) : __( 'Connected', 'yalla-lms' ) ) : __( 'Not connected', 'yalla-lms' ) ); ?></small></div>
			<?php if ( $yl_r['linked'] ) : ?>
		<button class="yl-lbtn" type="button" data-yd-unlink="<?php echo esc_attr( $yl_r['p'] ); ?>"><?php esc_html_e( 'Disconnect', 'yalla-lms' ); ?></button>
		<?php elseif ( $yl_r['can'] ) : ?>
		<a class="yl-lbtn" href="<?php echo esc_url( $yl_r['url'] ); ?>"><?php esc_html_e( 'Connect', 'yalla-lms' ); ?></a>
		<?php endif; ?>
	</div>
		<?php endforeach; ?>
	<span class="yd-msg" role="status" data-yd-unlink-msg></span>
	<?php endif; ?>
</section>

<form class="yd-panel yd-form" data-yd-form="password">
	<h2><?php echo $no_pass ? esc_html__( 'Set a password', 'yalla-lms' ) : esc_html__( 'Password', 'yalla-lms' ); ?></h2>
	<p class="yd-hint"><?php esc_html_e( 'You can always sign in with a code instead. A password lets you sign in without waiting for one.', 'yalla-lms' ); ?></p>
	<?php
	if ( ! $no_pass ) :
		?>
		<label><span><?php esc_html_e( 'Current password', 'yalla-lms' ); ?></span><input type="password" name="current" autocomplete="current-password"></label><?php endif; ?>
	<label><span><?php esc_html_e( 'New password', 'yalla-lms' ); ?></span><input type="password" name="password" minlength="8" required autocomplete="new-password"><small><?php esc_html_e( 'At least 8 characters.', 'yalla-lms' ); ?></small></label>
	<div class="yd-form-act"><button class="yl-lbtn pri" type="submit"><?php esc_html_e( 'Change password', 'yalla-lms' ); ?></button><span class="yd-msg" role="status"></span></div>
</form>
<?php endif; ?>

<?php if ( Account::section( 'notifications_preferences' ) ) : ?>
<section class="yd-panel yd-form">
	<h2><?php esc_html_e( 'Notifications', 'yalla-lms' ); ?></h2>
	<p class="yd-hint"><?php esc_html_e( 'Updates about your courses: enrolments, results, grades, answers, announcements and certificates. Sign-in codes, account messages and live-class reminders are always sent.', 'yalla-lms' ); ?></p>
	<?php if ( $wa_on ) : ?>
	<label class="yd-toggle"><input type="checkbox" data-yd-pref="whatsapp" <?php checked( ! get_user_meta( $user->ID, Account::NO_WHATSAPP, true ) ); ?>><span><b><?php esc_html_e( 'WhatsApp messages', 'yalla-lms' ); ?></b><small><?php echo $phone['phone'] ? '<span dir="ltr">' . esc_html( $phone['phone'] ) . '</span>' : esc_html__( 'Add a mobile number to get them.', 'yalla-lms' ); ?></small></span></label>
	<?php endif; ?>
	<label class="yd-toggle"><input type="checkbox" data-yd-pref="email" <?php checked( ! get_user_meta( $user->ID, Account::NO_EMAIL, true ) ); ?>><span><b><?php esc_html_e( 'Emails', 'yalla-lms' ); ?></b><small dir="ltr"><?php echo esc_html( is_email( $user->user_email ) ? $user->user_email : __( 'Add an email to get them.', 'yalla-lms' ) ); ?></small></span></label>
	<?php if ( \YallaLMS\Notifications\Center::onsite_on() ) : ?>
	<label class="yd-toggle"><input type="checkbox" data-yd-pref="onsite" <?php checked( ! get_user_meta( $user->ID, Account::NO_ONSITE, true ) ); ?>><span><b><?php esc_html_e( 'On-site notifications', 'yalla-lms' ); ?></b><small><?php esc_html_e( 'The bell at the top of the site and your dashboard.', 'yalla-lms' ); ?></small></span></label>
	<?php endif; ?>
	<?php echo \YallaLMS\Notifications\Bell::push_button(); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in push_button(). ?>
	<span class="yd-msg" role="status"></span>
</section>
<?php endif; ?>

<?php if ( Account::section( 'devices_and_activity' ) && $s->enabled( 'account.show_signed_in_devices' ) ) : ?>
<section class="yd-panel">
	<h2><?php esc_html_e( 'Devices', 'yalla-lms' ); ?></h2>
	<?php
	if ( $devices && $devices->limit() ) :
		?>
		<p class="yd-hint"><?php echo esc_html( sprintf( /* translators: %d: limit */ _n( 'Your account can be signed in on %d device at a time.', 'Your account can be signed in on %d devices at a time.', $devices->limit(), 'yalla-lms' ), $devices->limit() ) ); ?></p><?php endif; ?>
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
	<?php
	global $wpdb;
	$days     = max( 1, (int) $s->get( 'account.keep_activity_history', 90 ) );
	$activity = (array) $wpdb->get_results( $wpdb->prepare( 'SELECT created_at, channel, ip FROM ' . Installer::table( 'auth_log' ) . " WHERE user_id = %d AND event = 'signed_in' AND created_at >= %s ORDER BY id DESC LIMIT 10", $user->ID, gmdate( 'Y-m-d H:i:s', time() - $days * DAY_IN_SECONDS ) ), ARRAY_A ); // phpcs:ignore WordPress.DB
	$how      = array(
		'code'     => __( 'with a code', 'yalla-lms' ),
		'password' => __( 'with a password', 'yalla-lms' ),
		'register' => __( 'new account', 'yalla-lms' ),
		'reset'    => __( 'after a password reset', 'yalla-lms' ),
		'wplogin'  => __( 'with a password and code', 'yalla-lms' ),
		'google'   => __( 'with Google', 'yalla-lms' ),
		'facebook' => __( 'with Facebook', 'yalla-lms' ),
		'apple'    => __( 'with Apple', 'yalla-lms' ),
	);
	if ( $activity ) :
		?>
	<h3 class="yd-sub"><?php echo esc_html( sprintf( /* translators: %d: days */ _n( 'Recent sign-ins (last %d day)', 'Recent sign-ins (last %d days)', $days, 'yalla-lms' ), $days ) ); ?></h3>
	<ul class="yd-activity">
		<?php foreach ( $activity as $a ) : ?>
		<li><span><?php echo esc_html( wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), strtotime( $a['created_at'] . ' UTC' ) ) ); ?></span><small><?php echo esc_html( trim( ( isset( $how[ $a['channel'] ] ) ? $how[ $a['channel'] ] : '' ) . ' · ' . $a['ip'], ' ·' ) ); ?></small></li>
		<?php endforeach; ?>
	</ul>
	<?php endif; ?>
</section>
<?php endif; ?>

<?php \YallaLMS\Courses\Profiles::account_panel( $user ); // Settings › Design › Layout: the public profile switch (students) or details (instructors). ?>

<?php if ( Account::section( 'privacy_and_data' ) ) : ?>
<section class="yd-panel">
	<h2><?php esc_html_e( 'Privacy and data', 'yalla-lms' ); ?></h2>
	<?php
	$consents = array_filter( (array) get_user_meta( $user->ID, 'yalla_consents', true ) );
	if ( $consents ) :
		$last = end( $consents );
		?>
	<p class="yd-hint"><?php echo esc_html( sprintf( /* translators: %s: date */ __( 'You accepted the terms and privacy policy on %s.', 'yalla-lms' ), wp_date( get_option( 'date_format' ), strtotime( $last['at'] . ' UTC' ) ) ) ); ?></p>
	<?php endif; ?>
	<?php if ( $s->enabled( 'account.marketing_messages_opt_out' ) ) : ?>
	<label class="yd-toggle"><input type="checkbox" data-yd-pref="marketing" <?php checked( Account::marketing_allowed( $user->ID ) ); ?>><span><b><?php esc_html_e( 'News and offers', 'yalla-lms' ); ?></b><small><?php esc_html_e( 'New courses, discounts and news by email and WhatsApp. Messages about your courses, codes and receipts are always sent.', 'yalla-lms' ); ?></small></span></label>
	<span class="yd-msg" role="status"></span>
	<?php endif; ?>
	<?php if ( $s->enabled( 'account.download_my_data' ) ) : ?>
	<p class="yd-hint"><?php esc_html_e( 'Download a file with your profile, courses, progress, results, certificates and orders.', 'yalla-lms' ); ?></p>
	<a class="yl-lbtn" href="<?php echo esc_url( Account::download_url() ); ?>" data-yd-download><?php UI::e_icon( 'download', 17 ); ?><?php esc_html_e( 'Download my data', 'yalla-lms' ); ?></a>
	<?php elseif ( ! $consents ) : ?>
	<p class="yd-hint"><?php esc_html_e( 'To get a copy of your data, contact the academy.', 'yalla-lms' ); ?></p>
	<?php endif; ?>
</section>
<?php endif; ?>

<?php if ( Account::section( 'delete_account' ) && ! $due ) : ?>
<section class="yd-panel yd-form" id="delete">
	<h2><?php esc_html_e( 'Delete account', 'yalla-lms' ); ?></h2>
	<?php
	$wait    = max( 0, (int) $s->get( 'account.waiting_period_before_deletion', 14 ) );
	$methods = $account ? $account->deletion_methods( $user ) : array();
	if ( $staff ) :
		?>
	<p class="yd-hint"><?php esc_html_e( 'Instructor and admin accounts are deleted by an administrator. Contact the academy.', 'yalla-lms' ); ?></p>
	<?php else : ?>
	<p class="yd-hint">
		<?php
		echo esc_html(
			$wait
				/* translators: %d: days */
				? sprintf( _n( 'Your courses, progress, results and certificates are removed. The account is deleted %d day after you confirm; until then you can sign in and keep it.', 'Your courses, progress, results and certificates are removed. The account is deleted %d days after you confirm; until then you can sign in and keep it.', $wait, 'yalla-lms' ), $wait )
				: __( 'Your courses, progress, results and certificates are removed at once. This can’t be undone.', 'yalla-lms' )
		);
		?>
	</p>
	<form class="yd-form" data-yd-delete novalidate>
		<?php if ( count( $methods ) > 1 ) : ?>
		<div class="yd-seg" role="radiogroup" aria-label="<?php esc_attr_e( 'Confirm with', 'yalla-lms' ); ?>">
			<?php
			$labels = array(
				'password' => __( 'Password', 'yalla-lms' ),
				'phone'    => __( 'WhatsApp code', 'yalla-lms' ),
				'email'    => __( 'Email code', 'yalla-lms' ),
			);
			foreach ( $methods as $i => $m ) :
				?>
			<label><input type="radio" name="method" value="<?php echo esc_attr( $m ); ?>" <?php checked( 0 === $i ); ?>><span><?php echo esc_html( $labels[ $m ] ); ?></span></label>
			<?php endforeach; ?>
		</div>
		<?php elseif ( $methods ) : ?>
		<input type="hidden" name="method" value="<?php echo esc_attr( $methods[0] ); ?>">
		<?php endif; ?>
		<label data-for="password"><span><?php esc_html_e( 'Your password', 'yalla-lms' ); ?></span><input type="password" name="password" autocomplete="current-password"></label>
		<div data-for="code" hidden>
			<button class="yl-lbtn" type="button" data-yd-delete-code><?php esc_html_e( 'Send code', 'yalla-lms' ); ?></button>
			<label hidden data-code><span><?php esc_html_e( 'Code', 'yalla-lms' ); ?></span><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" dir="ltr"></label>
		</div>
		<div class="yd-form-act"><button class="yl-lbtn danger" type="submit"><?php esc_html_e( 'Delete my account', 'yalla-lms' ); ?></button><span class="yd-msg" role="status"></span></div>
	</form>
	<?php endif; ?>
</section>
<?php endif; ?>
</div>
