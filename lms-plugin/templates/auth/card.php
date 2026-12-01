<?php
/**
 * Sign-in / sign-up card. Every step is a panel; assets/js/auth.js switches them.
 *
 * @var array                   $config
 * @var \YallaLMS\Core\Settings $settings
 * @var array                   $args     tab (register), as (instructor).
 *
 * @package YallaLMS
 */

use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

$m       = $config['methods'];
$email   = $m['email_password'] || $m['email_code'];
$phone   = $m['phone_password'] || $m['phone_code'];
$fields  = (array) $config['fields'];
$req     = (array) $config['required'];
$country = $config['country'];
$verify  = (array) $config['verify'];
$yl_ccs  = function ( $name, $id ) use ( $country ) {
	$def = \YallaLMS\Auth\Phone::default_iso( $country );
	echo '<span class="cc-wrap"><span class="cc-show" aria-hidden="true" data-cc-show></span><select class="cc" name="' . esc_attr( $name ) . '" id="' . esc_attr( $id ) . '" aria-label="' . esc_attr__( 'Country code', 'yalla-lms' ) . '" autocomplete="tel-country-code">';
	foreach ( \YallaLMS\Auth\Phone::country_options() as $iso => $c ) {
		echo '<option value="' . esc_attr( $c[0] ) . '" data-iso="' . esc_attr( $iso ) . '"' . selected( $iso, $def, false ) . '>' . esc_html( $c[0] . '  ' . $c[1] ) . '</option>';
	}
	echo '</select></span>';
};
$me      = wp_get_current_user();
$confirm = $me->exists() && yalla_lms()->auth() ? yalla_lms()->auth()->own_target( $me ) : array( '', '' );
$devices = yalla_lms()->protection() ? yalla_lms()->protection()->devices() : null;
$notice  = $devices ? $devices->eviction_notice() : '';
$args    = isset( $args ) ? (array) $args : array();
$teach   = isset( $args['as'] ) && 'instructor' === $args['as'];
$social  = new \YallaLMS\Auth\Social_Login( $settings, yalla_lms()->auth() );
$yl_red  = isset( $_GET['redirect_to'] ) ? wp_validate_redirect( esc_url_raw( wp_unslash( $_GET['redirect_to'] ) ), '' ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- display only.
$buttons = $social->buttons(
	array(
		'redirect_to' => $yl_red,
		'as'          => $teach ? 'instructor' : '',
	)
);
$cap     = isset( $config['captcha'] ) ? (array) $config['captcha'] : array();
$cap_box = ! empty( $cap['provider'] ) && 'v3' !== $cap['version'] ? '<div class="yl-captcha" data-yl-captcha></div>' : '';
?>
<div class="yl-card" data-yl-auth<?php echo $teach ? ' data-as="instructor"' : ''; ?><?php echo ! empty( $args['tab'] ) ? ' data-open="' . esc_attr( $args['tab'] ) . '"' : ''; ?>>
<?php if ( $teach ) : ?>
<p class="yl-teach"><?php UI::e_icon( 'graduation-cap', 17 ); ?><span><?php esc_html_e( 'Create your account and apply to teach in one step.', 'yalla-lms' ); ?></span></p>
<?php endif; ?>
<div class="yl-tabs2" role="tablist">
	<button type="button" role="tab" class="on" data-tab="signin"><?php esc_html_e( 'Sign in', 'yalla-lms' ); ?></button>
	<?php
	if ( $config['registration'] ) :
		?>
		<button type="button" role="tab" data-tab="register"><?php esc_html_e( 'Create account', 'yalla-lms' ); ?></button><?php endif; ?>
</div>

<div class="yl-msg" role="alert"<?php echo $notice ? ' data-keep' : ' hidden'; ?>><?php echo esc_html( $notice ); ?></div>
<?php echo $buttons; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in Social_Login::buttons(). ?>

<!-- Step 1: identify -->
<form class="yl-step" data-step="start" novalidate>
	<?php if ( $email && $phone ) : ?>
	<div class="yl-lbl"><?php esc_html_e( 'Sign in with', 'yalla-lms' ); ?></div>
	<div class="yl-switch" data-switch="channel">
	<button type="button" data-v="email"><?php UI::e_icon( 'mail', 17 ); ?><?php esc_html_e( 'Email', 'yalla-lms' ); ?></button>
	<button type="button" data-v="phone"><?php UI::e_icon( 'phone', 17 ); ?><?php esc_html_e( 'Phone', 'yalla-lms' ); ?></button>
	</div>
	<?php endif; ?>
	<div class="yl-switch" data-switch="kind">
	<button type="button" data-v="password"><?php UI::e_icon( 'key-round', 17 ); ?><?php esc_html_e( 'Password', 'yalla-lms' ); ?></button>
	<button type="button" data-v="code"><?php UI::e_icon( 'message-circle', 17 ); ?><span data-code-label><?php esc_html_e( 'Code', 'yalla-lms' ); ?></span></button>
	</div>

	<div class="yl-fld" data-show="email">
	<label for="yl-email"><?php esc_html_e( 'Email address', 'yalla-lms' ); ?></label>
	<input id="yl-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="name@example.com">
	</div>
	<div class="yl-fld" data-show="phone">
	<label for="yl-phone"><?php esc_html_e( 'Mobile number', 'yalla-lms' ); ?></label>
	<div class="yl-phone"><?php $yl_ccs( 'cc', 'yl-cc' ); ?><input id="yl-phone" name="phone" type="tel" autocomplete="tel-national" inputmode="tel" placeholder="10 1234 5678" dir="ltr"></div>
	</div>
	<div class="yl-fld" data-show="password">
	<label for="yl-pass"><?php esc_html_e( 'Password', 'yalla-lms' ); ?></label>
	<input id="yl-pass" name="password" type="password" autocomplete="current-password">
	<button type="button" class="yl-link" data-goto="reset"><?php echo empty( $config['resetByCode'] ) ? esc_html__( 'Forgot password?', 'yalla-lms' ) : esc_html__( 'Forgot password? Get a code instead', 'yalla-lms' ); ?></button>
	</div>
	<p class="yl-hint" data-show="code" data-hint></p>
	<?php if ( $config['remember'] ) : ?>
	<label class="yl-check"><input type="checkbox" name="remember" value="1" checked> <?php esc_html_e( 'Keep me signed in', 'yalla-lms' ); ?></label>
	<?php endif; ?>
	<?php echo $cap_box; // phpcs:ignore WordPress.Security.EscapeOutput -- static markup. ?>
	<button class="yl-primary" type="submit" data-submit><?php esc_html_e( 'Continue', 'yalla-lms' ); ?></button>
	<?php
	if ( $config['registration'] ) :
		?>
		<p class="yl-hint" data-new-hint><?php esc_html_e( 'New here? Enter your number or email — if you don’t have an account yet, we’ll create one after the code.', 'yalla-lms' ); ?></p><?php endif; ?>
</form>

<!-- Step 2: code -->
<form class="yl-step" data-step="code" hidden novalidate>
	<h2 class="yl-h"><?php esc_html_e( 'Enter your code', 'yalla-lms' ); ?></h2>
	<p class="yl-hint"><span data-sent-label></span> <b data-sent-to></b>. <button type="button" class="yl-link" data-goto="start"><?php esc_html_e( 'Change', 'yalla-lms' ); ?></button></p>
	<div class="yl-otp" data-otp>
	<?php
	for ( $i = 0; $i < 8; $i++ ) :
		?>
		<input inputmode="numeric" autocomplete="<?php echo 0 === $i ? 'one-time-code' : 'off'; ?>" maxlength="<?php echo 0 === $i ? 8 : 1; ?>"<?php echo $i >= 6 ? ' hidden' : ''; ?> aria-label="<?php /* translators: %d digit */ echo esc_attr( sprintf( __( 'Digit %d', 'yalla-lms' ), $i + 1 ) ); ?>"><?php endfor; ?>
	</div>
	<div class="yl-row"><span class="yl-hint" data-timer></span><button type="button" class="yl-link" data-resend hidden><?php esc_html_e( 'Resend code', 'yalla-lms' ); ?></button></div>
	<button class="yl-primary" type="submit" data-verify-label><?php esc_html_e( 'Verify and sign in', 'yalla-lms' ); ?></button>
	<div class="yl-fallback" data-fallback hidden>
	<p><b><?php esc_html_e( 'WhatsApp didn’t deliver.', 'yalla-lms' ); ?></b> <?php esc_html_e( 'We can email the code to', 'yalla-lms' ); ?> <span data-fallback-to></span>.</p>
	<button type="button" class="yl-secondary" data-email-fallback><?php esc_html_e( 'Email me the code instead', 'yalla-lms' ); ?></button>
	</div>
</form>

<!-- Step 3: new account details -->
<form class="yl-step" data-step="profile" hidden novalidate>
	<span class="yl-ok" data-verified-chip><?php UI::e_icon( 'circle-check', 16 ); ?><span data-verified></span></span>
	<h2 class="yl-h"><?php esc_html_e( 'Welcome! Tell us your name', 'yalla-lms' ); ?></h2>
	<?php
	$yl_opt = function ( $label ) use ( $req ) {
		return in_array( $label, $req, true ) ? '' : ' <span class="yl-opt">' . esc_html__( '(optional)', 'yalla-lms' ) . '</span>';
	};
	?>
	<?php if ( in_array( 'Full name', $fields, true ) || in_array( 'Full name', $req, true ) ) : ?>
	<div class="yl-two">
	<div class="yl-fld"><label for="yl-first"><?php esc_html_e( 'First name', 'yalla-lms' ); ?></label><input id="yl-first" name="first_name" autocomplete="given-name" <?php echo in_array( 'Full name', $req, true ) ? 'required' : ''; ?>></div>
	<div class="yl-fld"><label for="yl-last"><?php esc_html_e( 'Last name', 'yalla-lms' ); ?></label><input id="yl-last" name="last_name" autocomplete="family-name"></div>
	</div>
	<?php endif; ?>
	<?php if ( in_array( 'Email', $fields, true ) || in_array( 'Email', $req, true ) || in_array( 'email', $verify, true ) ) : ?>
	<div class="yl-fld" data-profile="email"><label for="yl-pemail"><?php esc_html_e( 'Email address', 'yalla-lms' ); ?><?php echo in_array( 'email', $verify, true ) ? '' : $yl_opt( 'Email' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?></label><input id="yl-pemail" name="email" type="email" autocomplete="email" inputmode="email"></div>
	<?php endif; ?>
	<?php if ( in_array( 'Phone', $fields, true ) || in_array( 'Phone', $req, true ) || in_array( 'phone', $verify, true ) ) : ?>
	<div class="yl-fld" data-profile="phone"><label for="yl-pphone"><?php esc_html_e( 'Mobile number', 'yalla-lms' ); ?><?php echo in_array( 'phone', $verify, true ) ? '' : $yl_opt( 'Phone' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?></label><div class="yl-phone"><?php $yl_ccs( 'pcc', 'yl-pcc' ); ?><input id="yl-pphone" name="phone" type="tel" autocomplete="tel-national" inputmode="tel" placeholder="10 1234 5678" dir="ltr"></div></div>
	<?php endif; ?>
	<?php if ( in_array( 'Country', $fields, true ) ) : ?>
	<div class="yl-fld"><label for="yl-country"><?php esc_html_e( 'Country', 'yalla-lms' ); ?><?php echo $yl_opt( 'Country' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?></label><select id="yl-country" name="country" class="yl-select" autocomplete="country">
		<option value=""><?php esc_html_e( 'Choose…', 'yalla-lms' ); ?></option>
		<?php
		$yl_names = array();
		foreach ( \YallaLMS\Auth\Phone::country_options() as $yl_iso => $yl_c ) {
			$yl_names[ $yl_iso ] = $yl_c[1];
		}
		foreach ( $yl_names as $yl_iso => $yl_name ) {
			echo '<option value="' . esc_attr( $yl_iso ) . '"' . selected( $yl_iso, \YallaLMS\Auth\Phone::default_iso( $country ), false ) . '>' . esc_html( $yl_name ) . '</option>';
		}
		?>
	</select></div>
	<?php endif; ?>
	<?php if ( in_array( 'City', $fields, true ) ) : ?>
	<div class="yl-fld"><label for="yl-city"><?php esc_html_e( 'City', 'yalla-lms' ); ?><?php echo $yl_opt( 'City' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?></label><input id="yl-city" name="city" autocomplete="address-level2"></div>
	<?php endif; ?>
	<?php if ( in_array( 'Date of birth', $fields, true ) ) : ?>
	<div class="yl-fld"><label for="yl-dob"><?php esc_html_e( 'Date of birth', 'yalla-lms' ); ?> <span class="yl-opt"><?php esc_html_e( '(optional)', 'yalla-lms' ); ?></span></label><input id="yl-dob" name="birth_date" type="date" autocomplete="bday" max="<?php echo esc_attr( gmdate( 'Y-m-d' ) ); ?>" dir="ltr"></div>
	<?php endif; ?>
	<?php if ( in_array( 'Job title', $fields, true ) ) : ?>
	<div class="yl-fld"><label for="yl-job"><?php esc_html_e( 'Job title', 'yalla-lms' ); ?> <span class="yl-opt"><?php esc_html_e( '(optional)', 'yalla-lms' ); ?></span></label><input id="yl-job" name="job_title" autocomplete="organization-title"></div>
	<?php endif; ?>
	<?php if ( in_array( 'Password', $fields, true ) ) : ?>
	<div class="yl-fld"><label for="yl-ppass"><?php esc_html_e( 'Password', 'yalla-lms' ); ?>
		<?php
		if ( ! in_array( 'Password', $req, true ) ) :
			?>
		<span class="yl-opt"><?php esc_html_e( '(optional — you can always sign in with a code)', 'yalla-lms' ); ?></span><?php endif; ?></label><input id="yl-ppass" name="password" type="password" autocomplete="new-password" minlength="8"></div>
	<?php endif; ?>
	<?php if ( $teach ) : ?>
	<div class="yl-fld"><label for="yl-note"><?php esc_html_e( 'What would you like to teach?', 'yalla-lms' ); ?> <span class="yl-opt"><?php esc_html_e( '(optional)', 'yalla-lms' ); ?></span></label><textarea id="yl-note" name="note" rows="3" class="yl-ta"></textarea></div>
	<?php endif; ?>
	<?php echo \YallaLMS\Auth\Consents::render( 'signup' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in Consents::render(). ?>
	<?php echo $cap_box; // phpcs:ignore WordPress.Security.EscapeOutput -- static markup. ?>
	<button class="yl-primary" type="submit"><?php echo $teach ? esc_html__( 'Create my account and apply', 'yalla-lms' ) : esc_html__( 'Create my account', 'yalla-lms' ); ?></button>
</form>

<!-- New account from Google, Facebook or Apple: the sign-up consents first -->
<form class="yl-step" data-step="social" hidden novalidate>
	<span class="yl-ok"><?php UI::e_icon( 'circle-check', 16 ); ?><span data-social-who></span></span>
	<h2 class="yl-h"><?php esc_html_e( 'One last step', 'yalla-lms' ); ?></h2>
	<p class="yl-hint"><?php esc_html_e( 'We’ll create your account with these details.', 'yalla-lms' ); ?></p>
	<?php echo \YallaLMS\Auth\Consents::render( 'signup' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in Consents::render(). ?>
	<button class="yl-primary" type="submit"><?php esc_html_e( 'Create my account', 'yalla-lms' ); ?></button>
</form>

<!-- Signed in: confirm it's you before checkout, a proctored exam or changing your phone or email -->
<form class="yl-step" data-step="confirm" hidden novalidate>
	<h2 class="yl-h"><?php esc_html_e( 'Confirm it’s you', 'yalla-lms' ); ?></h2>
	<?php if ( $confirm[0] ) : ?>
	<p class="yl-hint"><?php echo esc_html( 'phone' === $confirm[0] ? __( 'For your security, we’ll send a code on WhatsApp to', 'yalla-lms' ) : __( 'For your security, we’ll email a code to', 'yalla-lms' ) ); ?> <b dir="ltr"><?php echo esc_html( UI::mask_target( $confirm[1] ) ); ?></b>.</p>
	<button class="yl-primary" type="submit"><?php esc_html_e( 'Send code', 'yalla-lms' ); ?></button>
	<?php else : ?>
	<p class="yl-hint"><?php esc_html_e( 'Your account has no phone number or email to send a code to. Contact the academy.', 'yalla-lms' ); ?></p>
	<?php endif; ?>
</form>

<!-- Reset password -->
<form class="yl-step" data-step="newpass" hidden novalidate>
	<h2 class="yl-h"><?php esc_html_e( 'Choose a new password', 'yalla-lms' ); ?></h2>
	<div class="yl-fld"><label for="yl-np"><?php esc_html_e( 'New password', 'yalla-lms' ); ?></label><input id="yl-np" name="new_password" type="password" autocomplete="new-password" minlength="8" required></div>
	<button class="yl-primary" type="submit"><?php esc_html_e( 'Save and sign in', 'yalla-lms' ); ?></button>
</form>

<p class="yl-foot"><?php echo esc_html( sprintf( /* translators: %d: minutes */ _n( 'Codes are single-use and expire after %d minute.', 'Codes are single-use and expire after %d minutes.', (int) $config['minutes'], 'yalla-lms' ), (int) $config['minutes'] ) ); ?></p>
</div>
