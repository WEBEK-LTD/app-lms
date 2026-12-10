<?php
/**
 * Flora Admin › Sign-in: methods, WhatsApp (Waabek), test, log.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the Sign-in screen.
 */
function yf_auth_admin_view() {
	$numbers = array( '' => __( 'The account’s default number', 'yalla-flora' ) );
	foreach ( (array) yf_auth_waabek_instances() as $i ) {
		$label = '' !== $i['name'] ? $i['name'] : $i['id'];
		if ( '' !== $i['phone'] ) {
			$label .= ' (' . $i['phone'] . ')';
		}
		if ( '' !== $i['status'] && ! in_array( $i['status'], array( 'connected', 'active', 'open' ), true ) ) {
			$label .= ' · ' . $i['status'];
		}
		$numbers[ $i['id'] ] = $label;
	}
	$saved = (string) yf_opt( 'auth.instance', '' );
	if ( '' !== $saved && ! isset( $numbers[ $saved ] ) ) {
		$numbers[ $saved ] = $saved;
	}
	$countries = array();
	foreach ( yf_auth_countries() as $c ) {
		$countries[ $c[0] ] = $c[1] . ' (+' . $c[2] . ')';
	}
	$key_note = defined( 'YF_WAABEK_KEY' ) && YF_WAABEK_KEY ? __( 'Set in wp-config.php (YF_WAABEK_KEY); the field below is ignored.', 'yalla-flora' ) : __( 'From waabek.com › API keys, with the “otp” permission. Stored encrypted; never shown again.', 'yalla-flora' );

	yf_admin_view(
		'auth',
		array(
			'title' => __( 'Sign-in', 'yalla-flora' ),
			'icon'  => 'key-round',
			'group' => 'site',
			'order' => 42,
			'intro' => __( 'How customers sign in and create an account: a code on WhatsApp, or their email.', 'yalla-flora' ),
			'tabs'  => array(
				'methods'  => array(
					'title'    => __( 'Methods', 'yalla-flora' ),
					'icon'     => 'list-checks',
					'sections' => array(
						array(
							'title'  => __( 'Ways to sign in', 'yalla-flora' ),
							'desc'   => __( 'Customers choose between the WhatsApp and Email tabs. WhatsApp needs a Waabek key (WhatsApp tab).', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'auth.whatsapp', 'type' => 'toggle', 'label' => __( 'WhatsApp code', 'yalla-flora' ), 'desc' => __( 'A 6-digit code sent on WhatsApp. No password; the account opens itself the first time.', 'yalla-flora' ) ),
								array( 'key' => 'auth.email_password', 'type' => 'toggle', 'label' => __( 'Email and password', 'yalla-flora' ), 'desc' => __( 'WooCommerce’s login, registration and lost-password forms.', 'yalla-flora' ) ),
								array( 'key' => 'auth.email_code', 'type' => 'toggle', 'label' => __( 'Email one-time code', 'yalla-flora' ), 'desc' => __( 'A 6-digit code by email, for customers who forget passwords.', 'yalla-flora' ) ),
								array( 'key' => 'auth.email_magic', 'type' => 'toggle', 'label' => __( 'Add a one-tap link to email codes', 'yalla-flora' ), 'desc' => __( 'Existing customers can sign in by tapping the button in the email.', 'yalla-flora' ) ),
								array(
									'key'     => 'auth.first',
									'type'    => 'seg',
									'label'   => __( 'Tab shown first', 'yalla-flora' ),
									'options' => array(
										'whatsapp' => __( 'WhatsApp', 'yalla-flora' ),
										'email'    => __( 'Email', 'yalla-flora' ),
									),
								),
							),
						),
						array(
							'title'  => __( 'New accounts', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'auth.signup', 'type' => 'toggle', 'label' => __( 'Allow sign-up', 'yalla-flora' ), 'desc' => __( 'Off: only existing customers can sign in (guests can still order at checkout).', 'yalla-flora' ) ),
								array( 'key' => 'auth.phone_required', 'type' => 'toggle', 'label' => __( 'Ask a phone number at email sign-up', 'yalla-flora' ), 'desc' => __( 'WhatsApp sign-ups always have one.', 'yalla-flora' ) ),
								array( 'key' => 'auth.terms', 'type' => 'page', 'label' => __( 'Terms page', 'yalla-flora' ), 'desc' => __( 'When set, new customers tick “I accept the terms”.', 'yalla-flora' ) ),
							),
						),
						array(
							'title'  => __( 'After signing in', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'     => 'auth.redirect',
									'type'    => 'select',
									'label'   => __( 'Go to', 'yalla-flora' ),
									'options' => array(
										'back'    => __( 'Back to the page they were on', 'yalla-flora' ),
										'account' => __( 'My Account', 'yalla-flora' ),
										'shop'    => __( 'The shop', 'yalla-flora' ),
										'home'    => __( 'Home page', 'yalla-flora' ),
										'custom'  => __( 'Another address', 'yalla-flora' ),
									),
								),
								array( 'key' => 'auth.redirect_url', 'type' => 'url', 'label' => __( 'Other address', 'yalla-flora' ), 'desc' => __( 'Used with “Another address”. Must be on this site.', 'yalla-flora' ) ),
							),
						),
					),
				),
				'whatsapp' => array(
					'title'    => __( 'WhatsApp', 'yalla-flora' ),
					'icon'     => 'message-circle',
					'sections' => array(
						array(
							'title'  => __( 'Waabek', 'yalla-flora' ),
							'desc'   => __( 'Waabek sends the codes from your shop’s WhatsApp number and checks them. Codes have 6 digits, last 10 minutes and allow 5 tries.', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'auth.waabek_key', 'type' => 'secret', 'label' => __( 'API key', 'yalla-flora' ), 'desc' => $key_note ),
								array( 'key' => 'auth.instance', 'type' => 'select', 'label' => __( 'Sending number', 'yalla-flora' ), 'options' => $numbers, 'desc' => __( 'Your connected WhatsApp numbers in Waabek. The list refreshes when you save the key, or on the Test tab.', 'yalla-flora' ) ),
								array( 'key' => 'auth.instance_manual', 'type' => 'text', 'label' => __( 'Number id (manual)', 'yalla-flora' ), 'mono' => true, 'desc' => __( 'Only if your number is not in the list: paste its id from Waabek. Wins over the list.', 'yalla-flora' ) ),
								array( 'key' => 'auth.brand', 'type' => 'text', 'label' => __( 'Name in the message', 'yalla-flora' ), 'desc' => __( 'Shown at the top of the WhatsApp code (40 characters). Empty uses the shop name.', 'yalla-flora' ), 'placeholder' => function_exists( 'yf_mail_site_name' ) ? yf_mail_site_name() : get_bloginfo( 'name' ) ),
								array( 'key' => 'auth.country', 'type' => 'select', 'label' => __( 'Default country', 'yalla-flora' ), 'options' => $countries, 'desc' => __( 'Pre-selected in the phone field. Customers can pick another.', 'yalla-flora' ) ),
							),
						),
					),
				),
				'test'     => array(
					'title'  => __( 'Test', 'yalla-flora' ),
					'icon'   => 'smartphone',
					'render' => 'yf_auth_screen_test',
				),
				'log'      => array(
					'title'  => __( 'Log', 'yalla-flora' ),
					'icon'   => 'history',
					'render' => 'yf_auth_screen_log',
				),
			),
		)
	);
}
add_action( 'yf_admin_views', 'yf_auth_admin_view' );

/**
 * Refreshes the number list after the WhatsApp tab is saved.
 *
 * @param string $view View.
 * @param string $tab  Tab.
 */
function yf_auth_admin_saved( $view, $tab ) {
	if ( 'auth' !== $view || 'whatsapp' !== $tab || '' === yf_auth_waabek_key() ) {
		return;
	}
	$r = yf_auth_waabek_instances( true );
	if ( is_wp_error( $r ) ) {
		/* translators: %s: reason */
		yf_admin_flash( 'b', sprintf( __( 'Saved, but Waabek did not answer: %s', 'yalla-flora' ), $r->get_error_message() ) );
	}
}
add_action( 'yf_admin_saved', 'yf_auth_admin_saved', 10, 2 );

/**
 * Test tab: key status, numbers, test code.
 */
function yf_auth_screen_test() {
	$key     = '' !== yf_auth_waabek_key();
	$numbers = (array) yf_auth_waabek_instances();
	$pending = get_transient( 'yf_auth_test_' . get_current_user_id() );
	$cur     = yf_auth_waabek_instance();
	?>
	<div class="yl-tile yl-card">
		<h2 class="yl-h2"><?php esc_html_e( 'Connection', 'yalla-flora' ); ?></h2>
		<div class="yl-alert <?php echo $key ? 'ok' : 'w'; ?>" style="align-items:center">
			<?php yf_ui_e_icon( $key ? 'circle-check' : 'triangle-alert', 18 ); ?>
			<span style="flex:1"><?php echo $key ? esc_html__( 'A Waabek API key is saved.', 'yalla-flora' ) : esc_html__( 'No Waabek API key yet: the WhatsApp tab stays hidden from customers.', 'yalla-flora' ); ?></span>
			<?php if ( ! $key ) : ?>
				<a class="yl-btn" href="<?php echo esc_url( yf_admin_url( 'auth', array( 'tab' => 'whatsapp' ) ) ); ?>"><?php esc_html_e( 'Add the key', 'yalla-flora' ); ?></a>
			<?php endif; ?>
		</div>
		<?php if ( $key ) : ?>
			<div class="yf-list" style="margin-top:12px">
				<?php if ( ! $numbers ) : ?>
					<p class="yl-mut"><?php esc_html_e( 'No numbers loaded yet. Refresh to ask Waabek.', 'yalla-flora' ); ?></p>
				<?php endif; ?>
				<?php foreach ( $numbers as $i ) : ?>
					<?php $ok = in_array( $i['status'], array( 'connected', 'active', 'open', '' ), true ); ?>
					<div class="yf-item">
						<?php yf_ui_e_icon( 'phone', 18 ); ?>
						<div class="t"><b><?php echo esc_html( '' !== $i['name'] ? $i['name'] : $i['id'] ); ?></b><span dir="ltr"><?php echo esc_html( $i['phone'] ); ?></span></div>
						<?php if ( $i['id'] === $cur || ( '' === $cur && $i['default'] ) ) : ?>
							<span class="yf-pill ok"><?php esc_html_e( 'Sends the codes', 'yalla-flora' ); ?></span>
						<?php endif; ?>
						<span class="yf-pill <?php echo $ok ? 'ok' : 'w'; ?>"><?php echo esc_html( '' !== $i['status'] ? $i['status'] : __( 'unknown', 'yalla-flora' ) ); ?></span>
					</div>
				<?php endforeach; ?>
			</div>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin-top:12px">
				<input type="hidden" name="action" value="yf_auth_numbers">
				<?php wp_nonce_field( 'yf_auth_numbers' ); ?>
				<button class="yl-btn" type="submit"><?php yf_ui_e_icon( 'refresh-cw', 16 ); ?><?php esc_html_e( 'Refresh numbers', 'yalla-flora' ); ?></button>
			</form>
		<?php endif; ?>
	</div>

	<?php if ( $key ) : ?>
		<form class="yl-tile yl-card" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="yf_auth_test">
			<?php wp_nonce_field( 'yf_auth_test' ); ?>
			<h2 class="yl-h2"><?php esc_html_e( 'Send a test code', 'yalla-flora' ); ?></h2>
			<p class="yl-mut"><?php esc_html_e( 'Sends a real code on WhatsApp to your phone, exactly as a customer receives it. Then type it below to check the whole loop.', 'yalla-flora' ); ?></p>
			<div class="yl-inline">
				<select class="yl-field" name="country" aria-label="<?php esc_attr_e( 'Country', 'yalla-flora' ); ?>">
					<?php foreach ( yf_auth_countries() as $c ) : ?>
						<option value="<?php echo esc_attr( $c[0] ); ?>" <?php selected( $c[0], yf_auth_default_country() ); ?>><?php echo esc_html( $c[1] . ' (+' . $c[2] . ')' ); ?></option>
					<?php endforeach; ?>
				</select>
				<input class="yl-field" type="tel" name="phone" required placeholder="6 12 34 56 78" aria-label="<?php esc_attr_e( 'WhatsApp number', 'yalla-flora' ); ?>" dir="ltr">
				<button class="yl-btn brand" type="submit"><?php yf_ui_e_icon( 'message-circle', 16 ); ?><?php esc_html_e( 'Send test code', 'yalla-flora' ); ?></button>
			</div>
		</form>
		<?php if ( is_array( $pending ) ) : ?>
			<form class="yl-tile yl-card" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="yf_auth_test_verify">
				<?php wp_nonce_field( 'yf_auth_test_verify' ); ?>
				<h2 class="yl-h2"><?php esc_html_e( 'Check the code', 'yalla-flora' ); ?></h2>
				<p class="yl-mut">
					<?php
					/* translators: %s: masked phone */
					echo esc_html( sprintf( __( 'Type the code received at %s.', 'yalla-flora' ), $pending['to'] ) );
					?>
				</p>
				<div class="yl-inline">
					<input class="yl-field mono" name="code" inputmode="numeric" maxlength="12" required aria-label="<?php esc_attr_e( 'Code', 'yalla-flora' ); ?>" dir="ltr">
					<button class="yl-btn" type="submit"><?php esc_html_e( 'Check', 'yalla-flora' ); ?></button>
				</div>
			</form>
		<?php endif; ?>
	<?php endif; ?>
	<?php
}

/**
 * Refreshes the number list.
 */
function yf_auth_numbers() {
	check_admin_referer( 'yf_auth_numbers' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to do this.', 'yalla-flora' ) );
	}
	$r = yf_auth_waabek_instances( true );
	if ( is_wp_error( $r ) ) {
		yf_admin_flash( 'b', $r->get_error_message() );
	} else {
		/* translators: %d: count */
		yf_admin_flash( 'ok', sprintf( _n( '%d WhatsApp number found.', '%d WhatsApp numbers found.', count( $r ), 'yalla-flora' ), count( $r ) ) );
	}
	wp_safe_redirect( yf_admin_url( 'auth', array( 'tab' => 'test' ) ) );
	exit;
}
add_action( 'admin_post_yf_auth_numbers', 'yf_auth_numbers' );

/**
 * Sends a test code.
 */
function yf_auth_test() {
	check_admin_referer( 'yf_auth_test' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to do this.', 'yalla-flora' ) );
	}
	$country = isset( $_POST['country'] ) ? strtoupper( sanitize_key( wp_unslash( $_POST['country'] ) ) ) : '';
	$phone   = yf_phone( isset( $_POST['phone'] ) ? sanitize_text_field( wp_unslash( $_POST['phone'] ) ) : '', yf_auth_dial( $country ) );
	if ( '' === $phone ) {
		yf_admin_flash( 'b', __( 'This number doesn’t look complete.', 'yalla-flora' ) );
	} else {
		$r = yf_auth_waabek_send( $phone, 'verification' );
		if ( $r['ok'] ) {
			set_transient(
				'yf_auth_test_' . get_current_user_id(),
				array(
					'otp' => $r['otp_id'],
					'to'  => yf_auth_mask_phone( $phone ),
				),
				YF_AUTH_TTL
			);
			yf_auth_log( 'sent', 'whatsapp', $phone, true, __( 'Test code from Flora Admin.', 'yalla-flora' ) );
			yf_admin_flash( 'ok', __( 'Code sent. Check WhatsApp on that phone, then type the code below.', 'yalla-flora' ) );
		} else {
			$why = yf_auth_waabek_explain( $r['status'], $r['code'] );
			yf_auth_log( 'failed', 'whatsapp', $phone, false, $why );
			/* translators: %s: reason */
			yf_admin_flash( 'b', sprintf( __( 'Not sent: %s', 'yalla-flora' ), $why ) );
		}
	}
	wp_safe_redirect( yf_admin_url( 'auth', array( 'tab' => 'test' ) ) );
	exit;
}
add_action( 'admin_post_yf_auth_test', 'yf_auth_test' );

/**
 * Checks the test code.
 */
function yf_auth_test_verify() {
	check_admin_referer( 'yf_auth_test_verify' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to do this.', 'yalla-flora' ) );
	}
	$p    = get_transient( 'yf_auth_test_' . get_current_user_id() );
	$code = yf_auth_digits( isset( $_POST['code'] ) ? sanitize_text_field( wp_unslash( $_POST['code'] ) ) : '' );
	if ( ! is_array( $p ) ) {
		yf_admin_flash( 'b', __( 'The test code has expired. Send a new one.', 'yalla-flora' ) );
	} else {
		$r = yf_auth_waabek_verify( $p['otp'], $code );
		if ( $r['valid'] ) {
			delete_transient( 'yf_auth_test_' . get_current_user_id() );
			yf_admin_flash( 'ok', __( 'The code is right. WhatsApp sign-in works end to end.', 'yalla-flora' ) );
		} elseif ( 'error' === $r['reason'] ) {
			yf_admin_flash( 'b', yf_auth_waabek_explain( $r['status'], $r['code'] ) );
		} else {
			$why = array(
				'invalid'  => __( 'Waabek says this code is wrong.', 'yalla-flora' ),
				'expired'  => __( 'The code has expired.', 'yalla-flora' ),
				'too_many' => __( 'Too many wrong tries for this code.', 'yalla-flora' ),
				'used'     => __( 'This code was already used.', 'yalla-flora' ),
			);
			yf_admin_flash( 'b', isset( $why[ $r['reason'] ] ) ? $why[ $r['reason'] ] : $why['invalid'] );
		}
	}
	wp_safe_redirect( yf_admin_url( 'auth', array( 'tab' => 'test' ) ) );
	exit;
}
add_action( 'admin_post_yf_auth_test_verify', 'yf_auth_test_verify' );

/**
 * Log tab: the last 100 code attempts (no codes are stored).
 */
function yf_auth_screen_log() {
	$log    = get_option( 'yf_auth_log', array() );
	$log    = is_array( $log ) ? $log : array();
	$events = array(
		'sent'     => array( __( 'Code sent', 'yalla-flora' ), 'ok' ),
		'verified' => array( __( 'Signed in', 'yalla-flora' ), 'ok' ),
		'created'  => array( __( 'Account created', 'yalla-flora' ), 'ok' ),
		'failed'   => array( __( 'Failed', 'yalla-flora' ), 'b' ),
		'blocked'  => array( __( 'Blocked', 'yalla-flora' ), 'w' ),
	);
	?>
	<div class="yl-tile yl-card">
		<div class="yf-toolbar">
			<h2 class="yl-h2" style="margin:0"><?php esc_html_e( 'Last 100 attempts', 'yalla-flora' ); ?></h2>
			<span class="yl-grow"></span>
			<?php if ( $log ) : ?>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="yf_auth_log_clear">
					<?php wp_nonce_field( 'yf_auth_log_clear' ); ?>
					<button class="yl-btn ghost danger" type="submit" data-yl-confirm="<?php esc_attr_e( 'Clear the sign-in log?', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'trash-2', 16 ); ?><?php esc_html_e( 'Clear', 'yalla-flora' ); ?></button>
				</form>
			<?php endif; ?>
		</div>
		<?php if ( ! $log ) : ?>
			<div class="yl-empty yl-empty-lg"><div class="yl-empty-ic"><?php yf_ui_e_icon( 'history', 24 ); ?></div><b><?php esc_html_e( 'Nothing yet', 'yalla-flora' ); ?></b><?php esc_html_e( 'Each code sent, checked or refused appears here, with the reason in plain words. Codes themselves are never stored.', 'yalla-flora' ); ?></div>
		<?php else : ?>
			<div class="yl-tbl-wrap">
				<table class="yl-tbl">
					<thead><tr>
						<th><?php esc_html_e( 'When', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'How', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'Who', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'What happened', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'Why', 'yalla-flora' ); ?></th>
						<th><?php esc_html_e( 'Connection', 'yalla-flora' ); ?></th>
					</tr></thead>
					<tbody>
					<?php foreach ( $log as $e ) : ?>
						<?php $ev = isset( $events[ $e['ev'] ] ) ? $events[ $e['ev'] ] : array( $e['ev'], '' ); ?>
						<tr>
							<td class="num"><?php echo esc_html( wp_date( 'j M, H:i', (int) $e['t'] ) ); ?></td>
							<td><?php echo 'whatsapp' === $e['ch'] ? esc_html__( 'WhatsApp', 'yalla-flora' ) : esc_html__( 'Email', 'yalla-flora' ); ?></td>
							<td dir="ltr"><?php echo esc_html( $e['to'] ); ?></td>
							<td><span class="yf-pill <?php echo esc_attr( $ev[1] ); ?>"><?php echo esc_html( $ev[0] ); ?></span></td>
							<td class="yl-wrap"><?php echo esc_html( $e['r'] ); ?></td>
							<td class="num yl-mut"><?php echo esc_html( $e['ip'] ); ?></td>
						</tr>
					<?php endforeach; ?>
					</tbody>
				</table>
			</div>
		<?php endif; ?>
	</div>
	<?php
}

/**
 * Clears the sign-in log.
 */
function yf_auth_log_clear() {
	check_admin_referer( 'yf_auth_log_clear' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to do this.', 'yalla-flora' ) );
	}
	delete_option( 'yf_auth_log' );
	yf_admin_flash( 'ok', __( 'Sign-in log cleared.', 'yalla-flora' ) );
	wp_safe_redirect( yf_admin_url( 'auth', array( 'tab' => 'log' ) ) );
	exit;
}
add_action( 'admin_post_yf_auth_log_clear', 'yf_auth_log_clear' );
