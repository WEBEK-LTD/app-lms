<?php
/**
 * Flora Admin › Emails: Sending (SMTP), Design, Templates, Automations, Log.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the Emails screen.
 */
function yf_mail_admin_view() {
	yf_admin_view(
		'mail',
		array(
			'title' => __( 'Emails', 'yalla-flora' ),
			'icon'  => 'mail',
			'group' => 'site',
			'order' => 44,
			'intro' => __( 'How your shop sends email, how it looks, what it says in each language, and a log of everything sent.', 'yalla-flora' ),
			'tabs'  => array(
				'sending'     => array(
					'title'  => __( 'Sending', 'yalla-flora' ),
					'icon'   => 'radio',
					'render' => 'yf_mail_screen_sending',
				),
				'design'      => array(
					'title'    => __( 'Design', 'yalla-flora' ),
					'icon'     => 'palette',
					'sections' => yf_mail_design_sections(),
				),
				'templates'   => array(
					'title'  => __( 'Templates', 'yalla-flora' ),
					'icon'   => 'file-text',
					'render' => 'yf_mail_screen_templates',
				),
				'automations' => array(
					'title'    => __( 'Automations', 'yalla-flora' ),
					'icon'     => 'clock',
					'sections' => yf_mail_automation_sections(),
				),
				'log'         => array(
					'title'  => __( 'Log', 'yalla-flora' ),
					'icon'   => 'history',
					'render' => 'yf_mail_screen_log',
				),
			),
		)
	);
}
add_action( 'yf_admin_views', 'yf_mail_admin_view' );

/**
 * Design tab fields.
 *
 * @return array
 */
function yf_mail_design_sections() {
	return array(
		array(
			'title'  => __( 'Layout', 'yalla-flora' ),
			'desc'   => __( 'Used for the theme’s emails and, if you keep it on, for every WooCommerce email (order confirmations, invoices, password resets).', 'yalla-flora' ),
			'fields' => array(
				array(
					'key'     => 'mail.layout',
					'type'    => 'seg',
					'label'   => __( 'Layout', 'yalla-flora' ),
					'options' => array(
						'atelier' => __( 'Atelier', 'yalla-flora' ),
						'classic' => __( 'Classic', 'yalla-flora' ),
						'minimal' => __( 'Minimal', 'yalla-flora' ),
					),
					'desc'    => __( 'Atelier: ivory paper, serif heading, arched photo. Classic: white card with a coloured edge. Minimal: plain and quiet.', 'yalla-flora' ),
				),
				array( 'key' => 'mail.brand', 'type' => 'color', 'label' => __( 'Brand colour', 'yalla-flora' ), 'desc' => __( 'Buttons, links and accents.', 'yalla-flora' ) ),
				array( 'key' => 'mail.logo', 'type' => 'image', 'label' => __( 'Logo', 'yalla-flora' ), 'desc' => __( 'Empty uses the site logo. A PNG about 300px wide looks sharp.', 'yalla-flora' ) ),
				array( 'key' => 'mail.header_image', 'type' => 'image', 'label' => __( 'Header photo', 'yalla-flora' ), 'desc' => __( 'Atelier shows it in an arch; Classic across the top. A portrait bouquet photo works best.', 'yalla-flora' ) ),
				array( 'key' => 'mail.wc_wrap', 'type' => 'toggle', 'label' => __( 'Use this design for WooCommerce emails', 'yalla-flora' ), 'desc' => __( 'Order details, delivery date and gift message stay as WooCommerce and the delivery module print them.', 'yalla-flora' ) ),
			),
		),
		array(
			'title'  => __( 'Footer', 'yalla-flora' ),
			'fields' => array(
				array( 'key' => 'mail.footer', 'type' => 'i18n_area', 'label' => __( 'Footer text', 'yalla-flora' ), 'rows' => 3 ),
				array( 'key' => 'mail.address', 'type' => 'i18n_area', 'label' => __( 'Address', 'yalla-flora' ), 'desc' => __( 'Empty uses the shop address from General.', 'yalla-flora' ), 'rows' => 3 ),
				array( 'key' => 'mail.social', 'type' => 'toggle', 'label' => __( 'Social links', 'yalla-flora' ), 'desc' => __( 'The networks filled in General › Social links, as quiet text links.', 'yalla-flora' ) ),
			),
		),
		array(
			'title'  => __( 'Preview', 'yalla-flora' ),
			'desc'   => __( 'Save to refresh the preview.', 'yalla-flora' ),
			'fields' => array(
				array(
					'type'   => 'html',
					'key'    => 'mail.preview',
					'label'  => __( 'Welcome email', 'yalla-flora' ),
					'wide'   => true,
					'render' => 'yf_mail_design_preview',
				),
			),
		),
	);
}

/**
 * The preview iframe of the design tab.
 */
function yf_mail_design_preview() {
	$tpl = isset( yf_mail_templates()['welcome'] ) ? 'welcome' : (string) array_key_first( yf_mail_templates() );
	echo '<div class="yfm-langs" role="group" aria-label="' . esc_attr__( 'Language', 'yalla-flora' ) . '">';
	foreach ( yf_langs() as $code => $l ) {
		echo '<a class="yl-btn ghost" target="yfm-design-preview" href="' . esc_url( yf_mail_preview_url( $tpl, $code ) ) . '">' . esc_html( $l['native'] ) . '</a>';
	}
	echo '</div><iframe class="yfm-frame" name="yfm-design-preview" title="' . esc_attr__( 'Email preview', 'yalla-flora' ) . '" src="' . esc_url( yf_mail_preview_url( $tpl, yf_default_lang() ) ) . '"></iframe>';
}

/**
 * Automations tab fields.
 *
 * @return array
 */
function yf_mail_automation_sections() {
	return array(
		array(
			'title'  => __( 'New-order email to the shop', 'yalla-flora' ),
			'fields' => array(
				array( 'key' => 'mail.admin_date_subject', 'type' => 'toggle', 'label' => __( 'Delivery date in the subject', 'yalla-flora' ), 'desc' => __( '“[Kech Flora]: New order #1042 — deliver 14 February · 14:00–17:00”, so the workshop can sort its inbox.', 'yalla-flora' ) ),
				array( 'key' => 'mail.admin_recipients', 'type' => 'text', 'label' => __( 'Also send to', 'yalla-flora' ), 'desc' => __( 'Other addresses, separated by commas (the workshop, the courier desk).', 'yalla-flora' ), 'placeholder' => 'atelier@example.com, delivery@example.com' ),
			),
		),
		array(
			'title'  => __( 'Order emails', 'yalla-flora' ),
			'fields' => array(
				array( 'key' => 'mail.delivered_photo', 'type' => 'toggle', 'label' => __( 'Delivered, with a photo', 'yalla-flora' ), 'desc' => __( 'Adds a “Delivery photo” box to the order screen; tick “Email this photo” to send it to the sender.', 'yalla-flora' ) ),
				array( 'key' => 'mail.on_the_way', 'type' => 'toggle', 'label' => __( 'Tell the recipient the flowers are on the way', 'yalla-flora' ), 'desc' => __( 'Only when the sender gave the recipient’s email. Sent with the order action, or when the order goes “Out for delivery”. Anonymous gifts stay anonymous.', 'yalla-flora' ) ),
				array( 'key' => 'mail.review', 'type' => 'toggle', 'label' => __( 'Ask for a review', 'yalla-flora' ), 'desc' => __( 'Once, after the order is completed.', 'yalla-flora' ) ),
				array( 'key' => 'mail.review_days', 'type' => 'number', 'label' => __( 'Days after completion', 'yalla-flora' ), 'min' => 1, 'max' => 30, 'step' => 1, 'unit' => __( 'days', 'yalla-flora' ) ),
			),
		),
		array(
			'title'  => __( 'Baskets left at checkout', 'yalla-flora' ),
			'desc'   => __( 'Keeps the basket of a guest who typed their email at checkout and sends one reminder if no order follows. Mention it in your privacy policy.', 'yalla-flora' ),
			'fields' => array(
				array( 'key' => 'mail.cart', 'type' => 'toggle', 'label' => __( 'Send one reminder', 'yalla-flora' ) ),
				array( 'key' => 'mail.cart_hours', 'type' => 'number', 'label' => __( 'Send after', 'yalla-flora' ), 'min' => 1, 'max' => 72, 'step' => 1, 'unit' => __( 'hours', 'yalla-flora' ) ),
			),
		),
		array(
			'title'  => __( 'Log', 'yalla-flora' ),
			'fields' => array(
				array( 'key' => 'mail.log_all', 'type' => 'toggle', 'label' => __( 'Log WordPress’s own emails too', 'yalla-flora' ), 'desc' => __( 'Password resets, comment notices… Theme and WooCommerce emails are always logged.', 'yalla-flora' ) ),
				array( 'key' => 'mail.log_days', 'type' => 'number', 'label' => __( 'Keep the log for', 'yalla-flora' ), 'min' => 1, 'max' => 730, 'step' => 1, 'unit' => __( 'days', 'yalla-flora' ) ),
			),
		),
	);
}

/**
 * Admin assets on the Emails screen.
 *
 * @param string $view View.
 */
function yf_mail_admin_assets( $view ) {
	if ( 'mail' !== $view ) {
		return;
	}
	wp_enqueue_style( 'yf-admin-mail', yf_asset( 'css/admin-mail.css' ), array( 'yf-admin' ), YF_VERSION );
	wp_enqueue_script( 'yf-admin-mail', yf_asset( 'js/admin-mail.js' ), array( 'yf-admin' ), YF_VERSION, true );
	wp_localize_script(
		'yf-admin-mail',
		'yfMail',
		array(
			'ajax'    => admin_url( 'admin-ajax.php' ),
			'nonce'   => wp_create_nonce( 'yf_mail_preview' ),
			'presets' => yf_mail_smtp_presets(),
		)
	);
}
add_action( 'yf_admin_assets', 'yf_mail_admin_assets' );

/**
 * Common SMTP providers (host, port, encryption).
 *
 * @return array<string,array{0:string,1:string,2:int,3:string}>
 */
function yf_mail_smtp_presets() {
	return array(
		'gmail'    => array( 'Gmail / Google Workspace', 'smtp.gmail.com', 587, 'tls' ),
		'outlook'  => array( 'Microsoft 365 / Outlook', 'smtp.office365.com', 587, 'tls' ),
		'zoho'     => array( 'Zoho Mail', 'smtp.zoho.eu', 465, 'ssl' ),
		'brevo'    => array( 'Brevo', 'smtp-relay.brevo.com', 587, 'tls' ),
		'mailgun'  => array( 'Mailgun (EU)', 'smtp.eu.mailgun.org', 587, 'tls' ),
		'sendgrid' => array( 'SendGrid', 'smtp.sendgrid.net', 587, 'tls' ),
		'ovh'      => array( 'OVHcloud', 'ssl0.ovh.net', 465, 'ssl' ),
		'hostinger'=> array( 'Hostinger', 'smtp.hostinger.com', 465, 'ssl' ),
	);
}

/**
 * Sending tab.
 */
function yf_mail_screen_sending() {
	$result  = get_transient( 'yf_mail_test_' . get_current_user_id() );
	$mailer  = (string) yf_opt( 'mail.mailer', 'php' );
	$has_pw  = yf_mail_has_secret( 'smtp_pass' );
	$enc     = (string) yf_opt( 'mail.smtp_enc', 'tls' );
	$openssl = function_exists( 'openssl_encrypt' );
	if ( $result ) {
		delete_transient( 'yf_mail_test_' . get_current_user_id() );
	}
	?>
	<?php if ( is_array( $result ) ) : ?>
		<div class="yl-tile yl-card yfm-result">
			<div class="yl-alert <?php echo $result['ok'] ? 'ok' : 'b'; ?>" role="status">
				<?php yf_ui_e_icon( $result['ok'] ? 'circle-check' : 'triangle-alert', 18 ); ?>
				<span>
					<?php
					if ( $result['ok'] ) {
						/* translators: %s: email address */
						echo esc_html( sprintf( __( 'Test email handed over for %s. Check the inbox (and the spam folder).', 'yalla-flora' ), $result['to'] ) );
					} else {
						echo '<b>' . esc_html__( 'The test email was not sent.', 'yalla-flora' ) . '</b> ' . esc_html( $result['error'] );
					}
					?>
				</span>
			</div>
			<?php if ( '' !== $result['log'] ) : ?>
				<details <?php echo $result['ok'] ? '' : 'open'; ?>>
					<summary><?php esc_html_e( 'Full conversation with the mail server', 'yalla-flora' ); ?></summary>
					<pre class="yfm-pre"><?php echo esc_html( $result['log'] ); ?></pre>
				</details>
			<?php elseif ( 'php' === $mailer ) : ?>
				<p class="yl-mut"><?php esc_html_e( 'PHP mail() gives no details. If emails don’t arrive, switch to SMTP with your mailbox’s settings.', 'yalla-flora' ); ?></p>
			<?php endif; ?>
		</div>
	<?php endif; ?>

	<form class="yl-tile yl-form yf-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yfm-smtp autocomplete="off">
		<input type="hidden" name="action" value="yf_mail_smtp_save">
		<?php wp_nonce_field( 'yf_mail_smtp' ); ?>
		<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'How emails leave your site', 'yalla-flora' ); ?></h2><div class="sd"><?php esc_html_e( 'SMTP with your shop’s mailbox is the most reliable: messages arrive in the inbox, not in spam.', 'yalla-flora' ); ?></div></div>
		<div class="yl-f" data-k="mailer smtp php">
			<div class="lb"><b><?php esc_html_e( 'Send with', 'yalla-flora' ); ?></b></div>
			<div class="yl-seg" role="radiogroup" aria-label="<?php esc_attr_e( 'Send with', 'yalla-flora' ); ?>">
				<label><input type="radio" name="mailer" value="php" <?php checked( 'php', $mailer ); ?> data-yfm-mailer><span><?php esc_html_e( 'PHP mail (server)', 'yalla-flora' ); ?></span></label>
				<label><input type="radio" name="mailer" value="smtp" <?php checked( 'smtp', $mailer ); ?> data-yfm-mailer><span><?php esc_html_e( 'SMTP', 'yalla-flora' ); ?></span></label>
			</div>
		</div>
		<div data-yfm-smtp-fields <?php echo 'smtp' === $mailer ? '' : 'hidden'; ?>>
			<div class="yl-f" data-k="preset provider">
				<div class="lb"><b><?php esc_html_e( 'Provider', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Fills in the server and port. You can still change them.', 'yalla-flora' ); ?></span></div>
				<select class="yl-field" data-yfm-preset aria-label="<?php esc_attr_e( 'Provider', 'yalla-flora' ); ?>">
					<option value=""><?php esc_html_e( 'Other / my host', 'yalla-flora' ); ?></option>
					<?php foreach ( yf_mail_smtp_presets() as $k => $p ) : ?>
						<option value="<?php echo esc_attr( $k ); ?>"><?php echo esc_html( $p[0] ); ?></option>
					<?php endforeach; ?>
				</select>
			</div>
			<div class="yl-f" data-k="host server"><div class="lb"><b><?php esc_html_e( 'SMTP server', 'yalla-flora' ); ?></b></div><input class="yl-field mono" name="smtp_host" value="<?php echo esc_attr( (string) yf_opt( 'mail.smtp_host', '' ) ); ?>" placeholder="smtp.example.com" data-yfm-host></div>
			<div class="yl-f" data-k="port"><div class="lb"><b><?php esc_html_e( 'Port', 'yalla-flora' ); ?></b><span><?php esc_html_e( '587 with TLS, 465 with SSL, 25 without.', 'yalla-flora' ); ?></span></div><input class="yl-field mono" type="number" min="1" max="65535" name="smtp_port" value="<?php echo esc_attr( (string) yf_opt( 'mail.smtp_port', 587 ) ); ?>" data-yfm-port></div>
			<div class="yl-f" data-k="encryption ssl tls">
				<div class="lb"><b><?php esc_html_e( 'Encryption', 'yalla-flora' ); ?></b></div>
				<div class="yl-seg" role="radiogroup" aria-label="<?php esc_attr_e( 'Encryption', 'yalla-flora' ); ?>">
					<?php foreach ( array( 'none' => __( 'None', 'yalla-flora' ), 'ssl' => 'SSL', 'tls' => 'TLS' ) as $v => $l ) : ?>
						<label><input type="radio" name="smtp_enc" value="<?php echo esc_attr( $v ); ?>" <?php checked( $v, $enc ); ?> data-yfm-enc><span><?php echo esc_html( $l ); ?></span></label>
					<?php endforeach; ?>
				</div>
			</div>
			<div class="yl-f" data-k="authentication"><div class="lb"><b><?php esc_html_e( 'Authentication', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Almost every server needs a username and password.', 'yalla-flora' ); ?></span></div><input type="hidden" name="smtp_auth" value="0"><input class="yl-tg" type="checkbox" role="switch" name="smtp_auth" value="1" <?php checked( yf_on( 'mail.smtp_auth' ) ); ?> aria-label="<?php esc_attr_e( 'Authentication', 'yalla-flora' ); ?>"></div>
			<div class="yl-f" data-k="username"><div class="lb"><b><?php esc_html_e( 'Username', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Usually the full email address.', 'yalla-flora' ); ?></span></div><input class="yl-field" name="smtp_user" value="<?php echo esc_attr( (string) yf_opt( 'mail.smtp_user', '' ) ); ?>" autocomplete="off"></div>
			<div class="yl-f" data-k="password">
				<div class="lb"><b><?php esc_html_e( 'Password', 'yalla-flora' ); ?></b><span>
					<?php
					echo $has_pw ? esc_html__( 'A password is saved. Leave empty to keep it.', 'yalla-flora' ) : esc_html__( 'For Gmail and Microsoft 365, use an app password.', 'yalla-flora' );
					echo ' ' . ( $openssl ? esc_html__( 'Stored encrypted.', 'yalla-flora' ) : esc_html__( 'OpenSSL is missing on this server: the password is stored encoded, not encrypted.', 'yalla-flora' ) );
					?>
				</span></div>
				<div class="yfm-pw">
					<input class="yl-field" type="password" name="smtp_pass" value="" autocomplete="new-password" placeholder="<?php echo $has_pw ? esc_attr__( 'Saved — type to replace', 'yalla-flora' ) : ''; ?>">
					<?php if ( $has_pw ) : ?>
						<label class="yfm-check"><input type="checkbox" name="smtp_pass_clear" value="1"> <?php esc_html_e( 'Remove the saved password', 'yalla-flora' ); ?></label>
					<?php endif; ?>
				</div>
			</div>
		</div>
		<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Sender', 'yalla-flora' ); ?></h2></div>
		<div class="yl-f" data-k="from name"><div class="lb"><b><?php esc_html_e( 'From name', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Empty uses the shop name.', 'yalla-flora' ); ?></span></div><input class="yl-field" name="from_name" value="<?php echo esc_attr( (string) yf_opt( 'mail.from_name', '' ) ); ?>" placeholder="<?php echo esc_attr( yf_mail_site_name() ); ?>"></div>
		<div class="yl-f" data-k="from email"><div class="lb"><b><?php esc_html_e( 'From email', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Use an address of your own domain, the one your SMTP account may send from.', 'yalla-flora' ); ?></span></div><input class="yl-field" type="email" name="from_email" value="<?php echo esc_attr( (string) yf_opt( 'mail.from_email', '' ) ); ?>" placeholder="hello@example.com"></div>
		<div class="yl-f" data-k="force from"><div class="lb"><b><?php esc_html_e( 'Force this sender', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Also replaces the sender set by WooCommerce and plugins (recommended with SMTP).', 'yalla-flora' ); ?></span></div><input type="hidden" name="force_from" value="0"><input class="yl-tg" type="checkbox" role="switch" name="force_from" value="1" <?php checked( yf_on( 'mail.force_from' ) ); ?> aria-label="<?php esc_attr_e( 'Force this sender', 'yalla-flora' ); ?>"></div>
		<div class="yl-f" data-k="reply to"><div class="lb"><b><?php esc_html_e( 'Reply-to', 'yalla-flora' ); ?></b><span><?php esc_html_e( 'Where customers’ replies go. Empty: the sender.', 'yalla-flora' ); ?></span></div><input class="yl-field" type="email" name="reply_to" value="<?php echo esc_attr( (string) yf_opt( 'mail.reply_to', '' ) ); ?>"></div>
		<div class="yl-savebar"><span class="note"><?php esc_html_e( 'Save, then send a test below.', 'yalla-flora' ); ?></span><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save changes', 'yalla-flora' ); ?></button></div>
	</form>

	<form class="yl-tile yl-card" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="yf_mail_smtp_test">
		<?php wp_nonce_field( 'yf_mail_smtp_test' ); ?>
		<h2 class="yl-h2"><?php esc_html_e( 'Send a test', 'yalla-flora' ); ?></h2>
		<p class="yl-mut"><?php esc_html_e( 'Sends a short email in your shop’s design with the saved settings, and shows the full answer of the mail server if it fails.', 'yalla-flora' ); ?></p>
		<div class="yl-inline">
			<input class="yl-field" type="email" name="to" required value="<?php echo esc_attr( wp_get_current_user()->user_email ); ?>" aria-label="<?php esc_attr_e( 'Send the test to', 'yalla-flora' ); ?>">
			<button class="yl-btn brand" type="submit"><?php yf_ui_e_icon( 'mail', 16 ); ?><?php esc_html_e( 'Send test email', 'yalla-flora' ); ?></button>
		</div>
	</form>
	<?php
}

/**
 * Saves the Sending tab.
 */
function yf_mail_smtp_save() {
	check_admin_referer( 'yf_mail_smtp' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change these settings.', 'yalla-flora' ) );
	}
	$p   = wp_unslash( $_POST ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each value sanitised below.
	$enc = isset( $p['smtp_enc'] ) ? (string) $p['smtp_enc'] : 'tls';
	yf_set_opts(
		array(
			'mail.mailer'     => isset( $p['mailer'] ) && 'smtp' === $p['mailer'] ? 'smtp' : 'php',
			'mail.smtp_host'  => isset( $p['smtp_host'] ) ? preg_replace( '/[^A-Za-z0-9.\-:\[\]]/', '', (string) $p['smtp_host'] ) : '',
			'mail.smtp_port'  => isset( $p['smtp_port'] ) ? max( 1, min( 65535, (int) $p['smtp_port'] ) ) : 587,
			'mail.smtp_enc'   => in_array( $enc, array( 'none', 'ssl', 'tls' ), true ) ? $enc : 'tls',
			'mail.smtp_auth'  => ! empty( $p['smtp_auth'] ),
			'mail.smtp_user'  => isset( $p['smtp_user'] ) ? sanitize_text_field( (string) $p['smtp_user'] ) : '',
			'mail.from_name'  => isset( $p['from_name'] ) ? sanitize_text_field( (string) $p['from_name'] ) : '',
			'mail.from_email' => isset( $p['from_email'] ) ? sanitize_email( (string) $p['from_email'] ) : '',
			'mail.force_from' => ! empty( $p['force_from'] ),
			'mail.reply_to'   => isset( $p['reply_to'] ) ? sanitize_email( (string) $p['reply_to'] ) : '',
		)
	);
	if ( ! empty( $p['smtp_pass_clear'] ) ) {
		yf_mail_set_secret( 'smtp_pass', '' );
	} elseif ( isset( $p['smtp_pass'] ) && '' !== (string) $p['smtp_pass'] ) {
		// Passwords are kept as typed (no text sanitising), minus control characters.
		yf_mail_set_secret( 'smtp_pass', preg_replace( '/[\x00-\x1F\x7F]/', '', (string) $p['smtp_pass'] ) );
	}
	yf_admin_flash( 'ok', __( 'Sending settings saved.', 'yalla-flora' ) );
	wp_safe_redirect( yf_admin_url( 'mail', array( 'tab' => 'sending' ) ) );
	exit;
}
add_action( 'admin_post_yf_mail_smtp_save', 'yf_mail_smtp_save' );

/**
 * Sends the SMTP test.
 */
function yf_mail_smtp_test() {
	check_admin_referer( 'yf_mail_smtp_test' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to do this.', 'yalla-flora' ) );
	}
	$to = isset( $_POST['to'] ) ? sanitize_email( wp_unslash( $_POST['to'] ) ) : '';
	if ( ! is_email( $to ) ) {
		yf_admin_flash( 'b', __( 'Enter a valid email address for the test.', 'yalla-flora' ) );
	} else {
		$r       = yf_mail_test_send( $to );
		$r['to'] = $to;
		set_transient( 'yf_mail_test_' . get_current_user_id(), $r, 5 * MINUTE_IN_SECONDS );
	}
	wp_safe_redirect( yf_admin_url( 'mail', array( 'tab' => 'sending' ) ) );
	exit;
}
add_action( 'admin_post_yf_mail_smtp_test', 'yf_mail_smtp_test' );
