<?php
/**
 * Sign-in / sign-up card. Every step is a panel; assets/js/auth.js switches them.
 *
 * @var array                   $config
 * @var \YallaLMS\Core\Settings $settings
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
$terms   = get_privacy_policy_url();
$country = $config['country'];
$devices = yalla_lms()->protection() ? yalla_lms()->protection()->devices() : null;
$notice  = $devices ? $devices->eviction_notice() : '';
?>
<div class="yl-card" data-yl-auth>
<div class="yl-tabs2" role="tablist">
	<button type="button" role="tab" class="on" data-tab="signin"><?php esc_html_e( 'Sign in', 'yalla-lms' ); ?></button>
	<?php
	if ( $config['registration'] ) :
		?>
		<button type="button" role="tab" data-tab="register"><?php esc_html_e( 'Create account', 'yalla-lms' ); ?></button><?php endif; ?>
</div>

<div class="yl-msg" role="alert"<?php echo $notice ? ' data-keep' : ' hidden'; ?>><?php echo esc_html( $notice ); ?></div>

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
	<div class="yl-phone"><input class="cc" name="cc" value="<?php echo esc_attr( $country ); ?>" aria-label="<?php esc_attr_e( 'Country code', 'yalla-lms' ); ?>" inputmode="tel" autocomplete="tel-country-code"><input id="yl-phone" name="phone" type="tel" autocomplete="tel-national" inputmode="tel" placeholder="10 1234 5678"></div>
	</div>
	<div class="yl-fld" data-show="password">
	<label for="yl-pass"><?php esc_html_e( 'Password', 'yalla-lms' ); ?></label>
	<input id="yl-pass" name="password" type="password" autocomplete="current-password">
	<button type="button" class="yl-link" data-goto="reset"><?php esc_html_e( 'Forgot password? Get a code instead', 'yalla-lms' ); ?></button>
	</div>
	<p class="yl-hint" data-show="code" data-hint></p>
	<?php if ( $config['remember'] ) : ?>
	<label class="yl-check"><input type="checkbox" name="remember" value="1" checked> <?php esc_html_e( 'Keep me signed in', 'yalla-lms' ); ?></label>
	<?php endif; ?>
	<button class="yl-primary" type="submit" data-submit><?php esc_html_e( 'Continue', 'yalla-lms' ); ?></button>
	<?php
	if ( $config['registration'] ) :
		?>
		<p class="yl-hint" data-show="code"><?php esc_html_e( 'New here? Enter your number or email — if you don’t have an account yet, we’ll create one after the code.', 'yalla-lms' ); ?></p><?php endif; ?>
</form>

<!-- Step 2: code -->
<form class="yl-step" data-step="code" hidden novalidate>
	<h2 class="yl-h"><?php esc_html_e( 'Enter your code', 'yalla-lms' ); ?></h2>
	<p class="yl-hint"><span data-sent-label></span> <b data-sent-to></b>. <button type="button" class="yl-link" data-goto="start"><?php esc_html_e( 'Change', 'yalla-lms' ); ?></button></p>
	<div class="yl-otp" data-otp>
	<?php
	for ( $i = 0; $i < 6; $i++ ) :
		?>
		<input inputmode="numeric" autocomplete="<?php echo 0 === $i ? 'one-time-code' : 'off'; ?>" maxlength="<?php echo 0 === $i ? 6 : 1; ?>" aria-label="<?php /* translators: %d digit */ echo esc_attr( sprintf( __( 'Digit %d', 'yalla-lms' ), $i + 1 ) ); ?>"><?php endfor; ?>
	</div>
	<div class="yl-row"><span class="yl-hint" data-timer></span><button type="button" class="yl-link" data-resend hidden><?php esc_html_e( 'Resend code', 'yalla-lms' ); ?></button></div>
	<button class="yl-primary" type="submit"><?php esc_html_e( 'Verify and sign in', 'yalla-lms' ); ?></button>
	<div class="yl-fallback" data-fallback hidden>
	<p><b><?php esc_html_e( 'WhatsApp didn’t deliver.', 'yalla-lms' ); ?></b> <?php esc_html_e( 'We can email the code to', 'yalla-lms' ); ?> <span data-fallback-to></span>.</p>
	<button type="button" class="yl-secondary" data-email-fallback><?php esc_html_e( 'Email me the code instead', 'yalla-lms' ); ?></button>
	</div>
</form>

<!-- Step 3: new account details -->
<form class="yl-step" data-step="profile" hidden novalidate>
	<span class="yl-ok"><?php UI::e_icon( 'circle-check', 16 ); ?><span data-verified></span></span>
	<h2 class="yl-h"><?php esc_html_e( 'Welcome! Tell us your name', 'yalla-lms' ); ?></h2>
	<div class="yl-two">
	<div class="yl-fld"><label for="yl-first"><?php esc_html_e( 'First name', 'yalla-lms' ); ?></label><input id="yl-first" name="first_name" autocomplete="given-name" <?php echo in_array( 'Full name', $req, true ) ? 'required' : ''; ?>></div>
	<div class="yl-fld"><label for="yl-last"><?php esc_html_e( 'Last name', 'yalla-lms' ); ?></label><input id="yl-last" name="last_name" autocomplete="family-name"></div>
	</div>
	<?php if ( in_array( 'Email', $fields, true ) ) : ?>
	<div class="yl-fld" data-profile="email"><label for="yl-pemail"><?php esc_html_e( 'Email address', 'yalla-lms' ); ?><?php echo in_array( 'Email', $req, true ) ? '' : ' <span class="yl-opt">' . esc_html__( '(optional)', 'yalla-lms' ) . '</span>'; ?></label><input id="yl-pemail" name="email" type="email" autocomplete="email"></div>
	<?php endif; ?>
	<?php if ( in_array( 'Phone', $fields, true ) ) : ?>
	<div class="yl-fld" data-profile="phone"><label for="yl-pphone"><?php esc_html_e( 'Mobile number', 'yalla-lms' ); ?></label><input id="yl-pphone" name="phone" type="tel" autocomplete="tel" placeholder="<?php echo esc_attr( $country ); ?> …"></div>
	<?php endif; ?>
	<?php if ( in_array( 'Password', $fields, true ) ) : ?>
	<div class="yl-fld"><label for="yl-ppass"><?php esc_html_e( 'Password', 'yalla-lms' ); ?> <span class="yl-opt"><?php esc_html_e( '(optional — you can always sign in with a code)', 'yalla-lms' ); ?></span></label><input id="yl-ppass" name="password" type="password" autocomplete="new-password" minlength="8"></div>
	<?php endif; ?>
	<label class="yl-check"><input type="checkbox" name="agree" value="1" required> 
	<?php
	if ( $terms ) :
		?>
		<?php /* translators: %s: privacy policy link */ printf( esc_html__( 'I agree to the terms and the %s.', 'yalla-lms' ), '<a href="' . esc_url( $terms ) . '" target="_blank" rel="noopener">' . esc_html__( 'privacy policy', 'yalla-lms' ) . '</a>' ); ?>
		<?php
else :
	?>
		<?php esc_html_e( 'I agree to the terms and privacy policy.', 'yalla-lms' ); ?><?php endif; ?></label>
	<button class="yl-primary" type="submit"><?php esc_html_e( 'Create my account', 'yalla-lms' ); ?></button>
</form>

<!-- Reset password -->
<form class="yl-step" data-step="newpass" hidden novalidate>
	<h2 class="yl-h"><?php esc_html_e( 'Choose a new password', 'yalla-lms' ); ?></h2>
	<div class="yl-fld"><label for="yl-np"><?php esc_html_e( 'New password', 'yalla-lms' ); ?></label><input id="yl-np" name="new_password" type="password" autocomplete="new-password" minlength="8" required></div>
	<button class="yl-primary" type="submit"><?php esc_html_e( 'Save and sign in', 'yalla-lms' ); ?></button>
</form>

<p class="yl-foot"><?php esc_html_e( 'Codes are single-use and expire after 10 minutes.', 'yalla-lms' ); ?></p>
</div>
