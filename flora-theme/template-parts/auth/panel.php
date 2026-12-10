<?php
/**
 * The sign-in panel: WhatsApp code or email (password, or a one-time code),
 * then the "nice to meet you" step for new customers.
 *
 * Used by woocommerce/myaccount/form-login.php and by the sign-in modal.
 * $args: id (unique prefix), context (page|modal), redirect (address to go back to).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_id      = isset( $args['id'] ) ? sanitize_html_class( $args['id'] ) : 'yf-auth';
$yf_ctx     = isset( $args['context'] ) && 'modal' === $args['context'] ? 'modal' : 'page';
$yf_back    = isset( $args['redirect'] ) ? (string) $args['redirect'] : '';
$yf_m       = yf_auth_methods();
$yf_wa      = $yf_m['whatsapp'];
$yf_mail    = $yf_m['email_password'] || $yf_m['email_code'];
$yf_signup  = yf_auth_signup_open();
$yf_wc      = yf_wc();
$yf_account = $yf_wc ? wc_get_page_permalink( 'myaccount' ) : wp_login_url();
$yf_terms   = (int) yf_opt( 'auth.terms', 0 );
$yf_first   = 'email' === yf_opt( 'auth.first', 'whatsapp' ) || ! $yf_wa ? 'mail' : 'wa';
$yf_mview   = $yf_m['email_password'] ? 'login' : 'otp';
// phpcs:disable WordPress.Security.NonceVerification.Missing,WordPress.Security.NonceVerification.Recommended -- only reading which form was just posted, to reopen it.
if ( ! empty( $_POST['login'] ) || ! empty( $_POST['register'] ) ) {
	$yf_first = 'mail';
	$yf_mview = ! empty( $_POST['register'] ) && $yf_signup ? 'register' : 'login';
} elseif ( isset( $_GET['action'] ) && 'register' === $_GET['action'] && $yf_signup ) {
	$yf_first = 'mail';
	$yf_mview = 'register';
}
$yf_expired = isset( $_GET['yf-auth'] ) && 'expired' === $_GET['yf-auth'];
$yf_user    = ! empty( $_POST['username'] ) ? sanitize_user( wp_unslash( $_POST['username'] ) ) : '';
$yf_remail  = ! empty( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
// phpcs:enable
$yf_country = yf_auth_default_country();
$yf_dial    = yf_auth_dial( $yf_country );
$yf_tagline = trim( (string) yf_opt_t( 'store.tagline', '' ) );
?>
<div class="yf-auth yf-auth--<?php echo esc_attr( $yf_ctx ); ?>" id="<?php echo esc_attr( $yf_id ); ?>" data-yf-auth data-first="<?php echo esc_attr( $yf_first ); ?>" data-redirect="<?php echo esc_url( $yf_back ); ?>">
	<script type="application/json" data-yf-auth-countries><?php echo yf_auth_countries_json(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON with </ escaped (JSON_HEX_TAG). ?></script>

	<div class="yf-auth__art" aria-hidden="true">
		<?php
		/**
		 * Filters the picture beside the sign-in forms ('' keeps the line drawing).
		 *
		 * @param string $html Markup, escaped by the callback.
		 */
		$yf_art = (string) apply_filters( 'yf_auth_art', '' );
		if ( '' !== $yf_art ) :
			echo $yf_art; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by the filter's callback.
		else :
			?>
		<div class="yf-auth__arch">
			<svg class="yf-auth__drawing" viewBox="0 0 240 320" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" focusable="false">
				<path d="M120 260c-1-38 3-74 15-106"/>
				<path d="M114 260c-9-33-25-61-47-83"/>
				<path d="M126 260c10-29 30-51 55-65"/>
				<path d="M118 228c-6-18-6-34 2-50"/>
				<path d="M124 204c10-7 22-7 31 0-9 7-21 7-31 0z"/>
				<path d="M95 216c-10-8-22-10-32-6 8 9 20 11 32 6z"/>
				<path d="M150 222c8-10 20-14 30-12-6 10-18 14-30 12z"/>
				<path d="M108 238c-8-4-16-3-22 2 7 5 15 5 22-2z"/>
				<path d="M135 152c-15 0-25-10-23-22 2-10 12-15 23-12 11-3 21 2 23 12 2 12-8 22-23 22z"/>
				<path d="M126 137c4-7 14-7 18 0"/>
				<path d="M121 145c7 5 21 5 28 0"/>
				<path d="M135 128c-6 4-6 12 0 16 6-4 6-12 0-16z"/>
				<path d="M67 176c-9 2-15-4-13-12 2-7 10-11 17-7 7 4 6 13-4 19z"/>
				<path d="M60 163c3 3 8 3 11 0"/>
				<circle cx="184" cy="190" r="6"/>
				<circle cx="172" cy="200" r="5"/>
				<circle cx="195" cy="180" r="4.5"/>
				<circle cx="120" cy="170" r="3.5"/>
				<path d="M96 312c-6-22-4-40 6-52h36c10 12 12 30 6 52z"/>
				<path d="M101 262c5-5 33-5 38 0"/>
			</svg>
		</div>
		<?php endif; ?>
		<p class="yf-auth__art-note"><?php echo esc_html( '' !== $yf_tagline ? $yf_tagline : __( 'Hand-tied each morning, delivered by hand.', 'yalla-flora' ) ); ?></p>
	</div>

	<div class="yf-auth__main">
		<div class="yf-auth__head">
			<p class="yf-eyebrow"><?php esc_html_e( 'Your account', 'yalla-flora' ); ?></p>
			<h2 class="yf-h2 yf-auth__title" id="<?php echo esc_attr( $yf_id ); ?>-title" tabindex="-1"><?php echo yf_accent( __( 'Welcome to the {atelier}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent(). ?></h2>
			<p class="yf-auth__lead"><?php esc_html_e( 'Follow your orders, keep your addresses and card messages, and send flowers again in two taps.', 'yalla-flora' ); ?></p>
		</div>

		<?php if ( $yf_expired ) : ?>
			<p class="yf-notice yf-notice--info" role="status"><?php esc_html_e( 'That sign-in link has expired or was already used. Ask for a new code below.', 'yalla-flora' ); ?></p>
		<?php endif; ?>

		<div class="yf-auth__msg" data-yf-msg role="status" aria-live="polite" hidden></div>

		<div class="yf-auth__start" data-yf-stage="start">
			<?php if ( $yf_wa && $yf_mail ) : ?>
				<div class="yf-auth__tabs" role="tablist" aria-label="<?php esc_attr_e( 'How to sign in', 'yalla-flora' ); ?>">
					<button type="button" role="tab" class="yf-auth__tab" id="<?php echo esc_attr( $yf_id ); ?>-tab-wa" aria-controls="<?php echo esc_attr( $yf_id ); ?>-pane-wa" aria-selected="<?php echo 'wa' === $yf_first ? 'true' : 'false'; ?>" tabindex="<?php echo 'wa' === $yf_first ? '0' : '-1'; ?>" data-yf-tab="wa"><?php esc_html_e( 'WhatsApp', 'yalla-flora' ); ?></button>
					<button type="button" role="tab" class="yf-auth__tab" id="<?php echo esc_attr( $yf_id ); ?>-tab-mail" aria-controls="<?php echo esc_attr( $yf_id ); ?>-pane-mail" aria-selected="<?php echo 'mail' === $yf_first ? 'true' : 'false'; ?>" tabindex="<?php echo 'mail' === $yf_first ? '0' : '-1'; ?>" data-yf-tab="mail"><?php esc_html_e( 'Email', 'yalla-flora' ); ?></button>
				</div>
			<?php endif; ?>

			<?php if ( $yf_wa ) : ?>
				<section class="yf-auth__pane" id="<?php echo esc_attr( $yf_id ); ?>-pane-wa" data-yf-pane="wa" <?php echo $yf_mail ? 'role="tabpanel" aria-labelledby="' . esc_attr( $yf_id ) . '-tab-wa"' : ''; ?> <?php echo 'wa' === $yf_first ? '' : 'hidden'; ?>>
					<form class="yf-auth__form" data-yf-form="wa-send" novalidate>
						<div class="yf-field">
							<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-phone"><?php esc_html_e( 'Your WhatsApp number', 'yalla-flora' ); ?></label>
							<div class="yf-auth__phone" data-yf-cc>
								<button type="button" class="yf-auth__cc" data-yf-cc-btn aria-haspopup="listbox" aria-expanded="false" aria-controls="<?php echo esc_attr( $yf_id ); ?>-cc-pop">
									<span class="yf-auth__flag" data-yf-cc-iso><?php echo esc_html( $yf_country ); ?></span>
									<span class="yf-auth__dial" data-yf-cc-dial dir="ltr">+<?php echo esc_html( $yf_dial ); ?></span>
									<?php yf_e_icon( 'chevron-down', 16, 'yf-auth__chev' ); ?>
									<span class="screen-reader-text" data-yf-cc-sr><?php esc_html_e( 'Country code', 'yalla-flora' ); ?></span>
								</button>
								<input class="yf-input yf-auth__tel" id="<?php echo esc_attr( $yf_id ); ?>-phone" type="tel" name="phone" inputmode="tel" autocomplete="tel-national" dir="ltr" required aria-required="true" placeholder="6 12 34 56 78">
								<div class="yf-auth__pop" id="<?php echo esc_attr( $yf_id ); ?>-cc-pop" data-yf-cc-pop hidden>
									<input class="yf-input yf-auth__search" type="search" data-yf-cc-search autocomplete="off" placeholder="<?php esc_attr_e( 'Search a country or code', 'yalla-flora' ); ?>" aria-label="<?php esc_attr_e( 'Search a country or code', 'yalla-flora' ); ?>" aria-controls="<?php echo esc_attr( $yf_id ); ?>-cc-list">
									<ul class="yf-auth__list" id="<?php echo esc_attr( $yf_id ); ?>-cc-list" role="listbox" data-yf-cc-list aria-label="<?php esc_attr_e( 'Countries', 'yalla-flora' ); ?>"></ul>
								</div>
							</div>
							<input type="hidden" name="country" value="<?php echo esc_attr( $yf_country ); ?>" data-yf-cc-value>
						</div>
						<div class="yf-auth__hp" aria-hidden="true"><label><?php esc_html_e( 'Leave this empty', 'yalla-flora' ); ?><input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
						<button type="submit" class="yf-btn yf-btn--primary yf-btn--block yf-btn--lg"><?php esc_html_e( 'Send my code on WhatsApp', 'yalla-flora' ); ?></button>
						<p class="yf-auth__fine"><?php esc_html_e( 'We send a 6-digit code on WhatsApp. No password to remember; new here, and we open your account as you sign in.', 'yalla-flora' ); ?></p>
					</form>
				</section>
			<?php endif; ?>

			<?php if ( $yf_mail ) : ?>
				<section class="yf-auth__pane" id="<?php echo esc_attr( $yf_id ); ?>-pane-mail" data-yf-pane="mail" <?php echo $yf_wa ? 'role="tabpanel" aria-labelledby="' . esc_attr( $yf_id ) . '-tab-mail"' : ''; ?> <?php echo 'mail' === $yf_first ? '' : 'hidden'; ?> data-yf-mview-current="<?php echo esc_attr( $yf_mview ); ?>">

					<?php if ( $yf_m['email_password'] ) : ?>
						<div class="yf-auth__view" data-yf-mview="login" <?php echo 'login' === $yf_mview ? '' : 'hidden'; ?>>
							<?php if ( $yf_wc ) : ?>
								<form class="woocommerce-form woocommerce-form-login login yf-auth__form" method="post" action="<?php echo esc_url( $yf_account ); ?>">
									<?php do_action( 'woocommerce_login_form_start' ); ?>
									<div class="yf-field">
										<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-user"><?php esc_html_e( 'Email or username', 'yalla-flora' ); ?></label>
										<input class="yf-input woocommerce-Input input-text" type="text" name="username" id="<?php echo esc_attr( $yf_id ); ?>-user" autocomplete="username" required aria-required="true" value="<?php echo esc_attr( $yf_user ); ?>">
									</div>
									<div class="yf-field">
										<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-pass"><?php esc_html_e( 'Password', 'yalla-flora' ); ?></label>
										<div class="yf-auth__pw">
											<input class="yf-input woocommerce-Input input-text" type="password" name="password" id="<?php echo esc_attr( $yf_id ); ?>-pass" autocomplete="current-password" required aria-required="true">
											<button type="button" class="yf-auth__eye" data-yf-eye aria-pressed="false" aria-controls="<?php echo esc_attr( $yf_id ); ?>-pass" aria-label="<?php esc_attr_e( 'Show password', 'yalla-flora' ); ?>"><?php yf_e_icon( 'eye', 20 ); ?></button>
										</div>
									</div>
									<?php do_action( 'woocommerce_login_form' ); ?>
									<div class="yf-auth__row">
										<label class="yf-check"><input name="rememberme" type="checkbox" value="forever" checked> <span><?php esc_html_e( 'Keep me signed in', 'yalla-flora' ); ?></span></label>
										<a class="yf-auth__link" href="<?php echo esc_url( wc_lostpassword_url() ); ?>"><?php esc_html_e( 'Forgot your password?', 'yalla-flora' ); ?></a>
									</div>
									<?php wp_nonce_field( 'woocommerce-login', 'woocommerce-login-nonce' ); ?>
									<input type="hidden" name="redirect" value="<?php echo esc_url( $yf_back ); ?>">
									<button type="submit" class="yf-btn yf-btn--primary yf-btn--block yf-btn--lg woocommerce-button woocommerce-form-login__submit" name="login" value="<?php esc_attr_e( 'Log in', 'yalla-flora' ); ?>"><?php esc_html_e( 'Sign in', 'yalla-flora' ); ?></button>
									<?php do_action( 'woocommerce_login_form_end' ); ?>
								</form>
							<?php else : ?>
								<form class="yf-auth__form" method="post" action="<?php echo esc_url( site_url( 'wp-login.php', 'login_post' ) ); ?>">
									<div class="yf-field">
										<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-user"><?php esc_html_e( 'Email or username', 'yalla-flora' ); ?></label>
										<input class="yf-input" type="text" name="log" id="<?php echo esc_attr( $yf_id ); ?>-user" autocomplete="username" required>
									</div>
									<div class="yf-field">
										<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-pass"><?php esc_html_e( 'Password', 'yalla-flora' ); ?></label>
										<div class="yf-auth__pw">
											<input class="yf-input" type="password" name="pwd" id="<?php echo esc_attr( $yf_id ); ?>-pass" autocomplete="current-password" required>
											<button type="button" class="yf-auth__eye" data-yf-eye aria-pressed="false" aria-controls="<?php echo esc_attr( $yf_id ); ?>-pass" aria-label="<?php esc_attr_e( 'Show password', 'yalla-flora' ); ?>"><?php yf_e_icon( 'eye', 20 ); ?></button>
										</div>
									</div>
									<div class="yf-auth__row">
										<label class="yf-check"><input name="rememberme" type="checkbox" value="forever" checked> <span><?php esc_html_e( 'Keep me signed in', 'yalla-flora' ); ?></span></label>
										<a class="yf-auth__link" href="<?php echo esc_url( wp_lostpassword_url() ); ?>"><?php esc_html_e( 'Forgot your password?', 'yalla-flora' ); ?></a>
									</div>
									<input type="hidden" name="redirect_to" value="<?php echo esc_url( yf_auth_redirect_url( $yf_back ) ); ?>">
									<button type="submit" class="yf-btn yf-btn--primary yf-btn--block yf-btn--lg"><?php esc_html_e( 'Sign in', 'yalla-flora' ); ?></button>
								</form>
							<?php endif; ?>
							<?php if ( $yf_m['email_code'] ) : ?>
								<button type="button" class="yf-auth__alt" data-yf-mview-go="otp"><?php esc_html_e( 'No password? Email me a sign-in code', 'yalla-flora' ); ?></button>
							<?php endif; ?>
							<?php if ( $yf_signup ) : ?>
								<p class="yf-auth__switch"><?php esc_html_e( 'New here?', 'yalla-flora' ); ?>
									<?php if ( $yf_wc ) : ?>
										<button type="button" class="yf-auth__link" data-yf-mview-go="register"><?php esc_html_e( 'Create an account', 'yalla-flora' ); ?></button>
									<?php else : ?>
										<a class="yf-auth__link" href="<?php echo esc_url( wp_registration_url() ); ?>"><?php esc_html_e( 'Create an account', 'yalla-flora' ); ?></a>
									<?php endif; ?>
								</p>
							<?php endif; ?>
						</div>
					<?php endif; ?>

					<?php if ( $yf_m['email_code'] ) : ?>
						<div class="yf-auth__view" data-yf-mview="otp" <?php echo 'otp' === $yf_mview ? '' : 'hidden'; ?>>
							<form class="yf-auth__form" data-yf-form="mail-send" novalidate>
								<div class="yf-field">
									<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-email"><?php esc_html_e( 'Your email', 'yalla-flora' ); ?></label>
									<input class="yf-input" id="<?php echo esc_attr( $yf_id ); ?>-email" type="email" name="email" autocomplete="email" inputmode="email" required aria-required="true">
								</div>
								<div class="yf-auth__hp" aria-hidden="true"><label><?php esc_html_e( 'Leave this empty', 'yalla-flora' ); ?><input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
								<button type="submit" class="yf-btn yf-btn--primary yf-btn--block yf-btn--lg"><?php esc_html_e( 'Email me a code', 'yalla-flora' ); ?></button>
								<p class="yf-auth__fine"><?php esc_html_e( 'A 6-digit code, valid 10 minutes. Nothing else lands in your inbox.', 'yalla-flora' ); ?></p>
							</form>
							<?php if ( $yf_m['email_password'] ) : ?>
								<button type="button" class="yf-auth__alt" data-yf-mview-go="login"><?php esc_html_e( 'Use my password instead', 'yalla-flora' ); ?></button>
							<?php endif; ?>
						</div>
					<?php endif; ?>

					<?php if ( $yf_signup && $yf_wc && $yf_m['email_password'] ) : ?>
						<div class="yf-auth__view" data-yf-mview="register" <?php echo 'register' === $yf_mview ? '' : 'hidden'; ?>>
							<form method="post" class="woocommerce-form woocommerce-form-register register yf-auth__form" action="<?php echo esc_url( $yf_account ); ?>" <?php do_action( 'woocommerce_register_form_tag' ); ?>>
								<?php do_action( 'woocommerce_register_form_start' ); ?>
								<?php if ( 'no' === get_option( 'woocommerce_registration_generate_username' ) ) : ?>
									<div class="yf-field">
										<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-reg-user"><?php esc_html_e( 'Username', 'yalla-flora' ); ?></label>
										<input type="text" class="yf-input woocommerce-Input input-text" name="username" id="<?php echo esc_attr( $yf_id ); ?>-reg-user" autocomplete="username" required aria-required="true" value="<?php echo esc_attr( $yf_user ); ?>">
									</div>
								<?php endif; ?>
								<div class="yf-field">
									<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-reg-email"><?php esc_html_e( 'Email', 'yalla-flora' ); ?></label>
									<input type="email" class="yf-input woocommerce-Input input-text" name="email" id="<?php echo esc_attr( $yf_id ); ?>-reg-email" autocomplete="email" required aria-required="true" value="<?php echo esc_attr( $yf_remail ); ?>">
								</div>
								<?php if ( 'no' === get_option( 'woocommerce_registration_generate_password' ) ) : ?>
									<div class="yf-field">
										<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-reg-pass"><?php esc_html_e( 'Choose a password', 'yalla-flora' ); ?></label>
										<div class="yf-auth__pw">
											<input type="password" class="yf-input woocommerce-Input input-text" name="password" id="<?php echo esc_attr( $yf_id ); ?>-reg-pass" autocomplete="new-password" required aria-required="true">
											<button type="button" class="yf-auth__eye" data-yf-eye aria-pressed="false" aria-controls="<?php echo esc_attr( $yf_id ); ?>-reg-pass" aria-label="<?php esc_attr_e( 'Show password', 'yalla-flora' ); ?>"><?php yf_e_icon( 'eye', 20 ); ?></button>
										</div>
									</div>
								<?php else : ?>
									<p class="yf-auth__fine"><?php esc_html_e( 'We’ll email you a link to choose your password.', 'yalla-flora' ); ?></p>
								<?php endif; ?>
								<?php do_action( 'woocommerce_register_form' ); ?>
								<?php if ( $yf_terms ) : ?>
									<p class="yf-auth__fine">
										<?php
										/* translators: %s: link to the terms page */
										printf( esc_html__( 'By creating an account you accept our %s.', 'yalla-flora' ), '<a href="' . esc_url( get_permalink( $yf_terms ) ) . '" target="_blank" rel="noopener">' . esc_html( get_the_title( $yf_terms ) ) . '</a>' );
										?>
									</p>
								<?php endif; ?>
								<?php wp_nonce_field( 'woocommerce-register', 'woocommerce-register-nonce' ); ?>
								<input type="hidden" name="redirect" value="<?php echo esc_url( $yf_back ); ?>">
								<button type="submit" class="yf-btn yf-btn--primary yf-btn--block yf-btn--lg woocommerce-Button woocommerce-button woocommerce-form-register__submit" name="register" value="<?php esc_attr_e( 'Register', 'yalla-flora' ); ?>"><?php esc_html_e( 'Create my account', 'yalla-flora' ); ?></button>
								<?php do_action( 'woocommerce_register_form_end' ); ?>
							</form>
							<p class="yf-auth__switch"><?php esc_html_e( 'Already with us?', 'yalla-flora' ); ?> <button type="button" class="yf-auth__link" data-yf-mview-go="login"><?php esc_html_e( 'Sign in', 'yalla-flora' ); ?></button></p>
						</div>
					<?php endif; ?>
				</section>
			<?php endif; ?>
		</div>

		<form class="yf-auth__form yf-auth__stage" data-yf-stage="code" data-yf-form="code" hidden novalidate>
			<p class="yf-auth__sent">
				<span data-yf-sent-label><?php esc_html_e( 'Code sent to', 'yalla-flora' ); ?></span>
				<b dir="ltr" data-yf-sent-to></b>
				<button type="button" class="yf-auth__link" data-yf-back><?php esc_html_e( 'Change', 'yalla-flora' ); ?></button>
			</p>
			<fieldset class="yf-auth__tag">
				<legend class="yf-auth__tag-label" data-yf-code-legend><?php esc_html_e( 'Type the 6-digit code', 'yalla-flora' ); ?></legend>
				<div class="yf-auth__digits" dir="ltr" data-yf-digits>
					<?php for ( $yf_i = 1; $yf_i <= 6; $yf_i++ ) : ?>
						<input class="yf-auth__digit" type="text" inputmode="numeric" maxlength="1" <?php echo 1 === $yf_i ? 'autocomplete="one-time-code"' : 'autocomplete="off"'; ?> aria-label="<?php echo esc_attr( sprintf( /* translators: 1: digit position, 2: total digits */ __( 'Digit %1$s of %2$s', 'yalla-flora' ), $yf_i, 6 ) ); ?>" data-yf-digit>
						<?php if ( 3 === $yf_i ) : ?>
							<span class="yf-auth__sep" aria-hidden="true"></span>
						<?php endif; ?>
					<?php endfor; ?>
				</div>
			</fieldset>
			<button type="submit" class="yf-btn yf-btn--primary yf-btn--block yf-btn--lg"><?php esc_html_e( 'Verify and sign in', 'yalla-flora' ); ?></button>
			<p class="yf-auth__resend">
				<button type="button" class="yf-auth__link" data-yf-resend disabled><?php esc_html_e( 'Send a new code', 'yalla-flora' ); ?></button>
				<span class="yf-auth__timer" data-yf-timer aria-live="off"></span>
			</p>
		</form>

		<form class="yf-auth__form yf-auth__stage" data-yf-stage="profile" data-yf-form="profile" hidden novalidate>
			<div class="yf-auth__hello">
				<p class="yf-eyebrow"><?php esc_html_e( 'Nice to meet you', 'yalla-flora' ); ?></p>
				<p class="yf-auth__lead"><?php esc_html_e( 'One last thing: your name, for the courier and the card.', 'yalla-flora' ); ?></p>
			</div>
			<div class="yf-field">
				<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-name"><?php esc_html_e( 'Your name', 'yalla-flora' ); ?></label>
				<input class="yf-input" id="<?php echo esc_attr( $yf_id ); ?>-name" name="name" autocomplete="name" required aria-required="true" maxlength="80">
			</div>
			<div class="yf-field" data-yf-need="email" hidden>
				<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-pemail"><?php esc_html_e( 'Email', 'yalla-flora' ); ?> <span class="yf-auth__opt"><?php esc_html_e( '(optional, for receipts)', 'yalla-flora' ); ?></span></label>
				<input class="yf-input" id="<?php echo esc_attr( $yf_id ); ?>-pemail" type="email" name="email" autocomplete="email" inputmode="email">
			</div>
			<div class="yf-field" data-yf-need="phone" hidden>
				<label class="yf-label" for="<?php echo esc_attr( $yf_id ); ?>-pphone"><?php esc_html_e( 'Phone', 'yalla-flora' ); ?></label>
				<input class="yf-input" id="<?php echo esc_attr( $yf_id ); ?>-pphone" type="tel" name="phone" autocomplete="tel" inputmode="tel" dir="ltr" placeholder="+<?php echo esc_attr( $yf_dial ); ?> 6 12 34 56 78">
				<input type="hidden" name="country" value="<?php echo esc_attr( $yf_country ); ?>">
			</div>
			<?php if ( $yf_terms ) : ?>
				<div class="yf-field" data-yf-need="terms">
					<label class="yf-check"><input type="checkbox" name="terms" value="1" required> <span>
						<?php
						/* translators: %s: link to the terms page */
						printf( esc_html__( 'I accept the %s.', 'yalla-flora' ), '<a href="' . esc_url( get_permalink( $yf_terms ) ) . '" target="_blank" rel="noopener">' . esc_html( get_the_title( $yf_terms ) ) . '</a>' );
						?>
					</span></label>
				</div>
			<?php endif; ?>
			<button type="submit" class="yf-btn yf-btn--primary yf-btn--block yf-btn--lg"><?php esc_html_e( 'Create my account', 'yalla-flora' ); ?></button>
		</form>
	</div>
</div>
