<?php
/**
 * Newsletter list: table {prefix}yf_subscribers (consent recorded, double
 * opt-in), the form (yf_newsletter_form()), the AJAX / no-JS handler with
 * nonce, honeypot and rate limit, confirmation and unsubscribe links, and
 * WordPress's personal data export and erase tools.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_LAYOUT_DB_VERSION = '2';

/**
 * The subscribers table name.
 *
 * @return string
 */
function yf_layout_nl_table() {
	global $wpdb;
	return $wpdb->prefix . 'yf_subscribers';
}

/**
 * Creates or updates the table.
 */
function yf_layout_nl_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$table   = yf_layout_nl_table();
	$charset = $wpdb->get_charset_collate();
	dbDelta(
		"CREATE TABLE {$table} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			email varchar(190) NOT NULL,
			first_name varchar(100) NOT NULL DEFAULT '',
			last_name varchar(100) NOT NULL DEFAULT '',
			status varchar(20) NOT NULL DEFAULT 'pending',
			lang varchar(10) NOT NULL DEFAULT '',
			source varchar(40) NOT NULL DEFAULT '',
			consent tinyint(1) NOT NULL DEFAULT 0,
			consent_text text NULL,
			double_optin tinyint(1) NOT NULL DEFAULT 0,
			token varchar(64) NOT NULL DEFAULT '',
			ip_hash varchar(64) NOT NULL DEFAULT '',
			created_at datetime NOT NULL,
			confirmed_at datetime NULL,
			updated_at datetime NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY email (email),
			KEY status (status),
			KEY token (token)
		) {$charset};"
	);
	update_option( 'yf_db_version_layout', YF_LAYOUT_DB_VERSION, false );
}
add_action( 'after_switch_theme', 'yf_layout_nl_install' );

/**
 * Installs the table when its version changed (theme updates).
 */
function yf_layout_nl_maybe_install() {
	if ( YF_LAYOUT_DB_VERSION !== get_option( 'yf_db_version_layout' ) ) {
		yf_layout_nl_install();
	}
}
add_action( 'admin_init', 'yf_layout_nl_maybe_install' );

/**
 * The consent sentence shown beside the checkbox (also stored with each
 * subscription).
 *
 * @return string Plain text.
 */
function yf_layout_nl_consent_text() {
	/* translators: %s: shop name. */
	return sprintf( __( 'I would like to receive emails from %s. I can unsubscribe at any time.', 'yalla-flora' ), yf_layout_shop_name() );
}

/**
 * The newsletter form.
 *
 * @param array $args {
 *     @type string $title  Heading (supports {accent}); '' for none.
 *     @type string $text   Paragraph.
 *     @type string $source Where it is (footer, section, popup…), stored with the address.
 *     @type string $layout band | inline | stack.
 *     @type string $button Button label.
 *     @type string $class  Extra class.
 * }
 * @return string
 */
function yf_newsletter_form( $args = array() ) {
	static $n = 0;
	++$n;
	$a       = wp_parse_args(
		(array) $args,
		array(
			'title'  => '',
			'text'   => '',
			'source' => 'form',
			'layout' => 'inline',
			'button' => __( 'Subscribe', 'yalla-flora' ),
			'class'  => '',
		)
	);
	$id      = 'yf-nl-' . $n;
	$privacy = function_exists( 'get_privacy_policy_url' ) ? get_privacy_policy_url() : '';

	ob_start();
	?>
	<form id="<?php echo 1 === $n ? 'yf-newsletter' : esc_attr( $id . '-form' ); ?>" class="yf-nl yf-nl--<?php echo esc_attr( $a['layout'] ); ?><?php echo $a['class'] ? ' ' . esc_attr( $a['class'] ) : ''; ?>" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yf-newsletter novalidate>
		<?php if ( '' !== $a['title'] || '' !== $a['text'] ) : ?>
			<div class="yf-nl__intro">
				<?php if ( '' !== $a['title'] ) : ?>
					<h2 class="yf-nl__title yf-h2"><?php echo yf_accent( $a['title'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent(). ?></h2>
				<?php endif; ?>
				<?php if ( '' !== $a['text'] ) : ?>
					<p class="yf-nl__text"><?php echo esc_html( $a['text'] ); ?></p>
				<?php endif; ?>
			</div>
		<?php endif; ?>
		<div class="yf-nl__body">
			<input type="hidden" name="action" value="yf_layout_subscribe">
			<input type="hidden" name="_yf_nl" value="<?php echo esc_attr( wp_create_nonce( 'yf_layout_nl' ) ); ?>">
			<input type="hidden" name="source" value="<?php echo esc_attr( sanitize_key( $a['source'] ) ); ?>">
			<input type="hidden" name="lang" value="<?php echo esc_attr( yf_lang() ); ?>">
			<input type="hidden" name="back" value="<?php echo esc_attr( yf_layout_current_url() ); ?>">
			<div class="yf-nl__row">
				<label class="screen-reader-text" for="<?php echo esc_attr( $id ); ?>"><?php esc_html_e( 'Email address', 'yalla-flora' ); ?></label>
				<input class="yf-input yf-nl__email" id="<?php echo esc_attr( $id ); ?>" type="email" name="email" required autocomplete="email" inputmode="email" dir="ltr" placeholder="<?php esc_attr_e( 'Your email address', 'yalla-flora' ); ?>">
				<button class="yf-btn yf-btn--primary yf-nl__btn" type="submit"><?php echo esc_html( $a['button'] ); ?></button>
			</div>
			<div class="yf-hp" aria-hidden="true"><label><?php esc_html_e( 'Leave this field empty', 'yalla-flora' ); ?><input type="text" name="yf_website" value="" tabindex="-1" autocomplete="off"></label></div>
			<label class="yf-check yf-nl__consent">
				<input type="checkbox" name="consent" value="1" required>
				<span><?php echo esc_html( yf_layout_nl_consent_text() ); ?><?php if ( $privacy ) : ?> <a href="<?php echo esc_url( $privacy ); ?>"><?php esc_html_e( 'Privacy policy', 'yalla-flora' ); ?></a><?php endif; ?></span>
			</label>
			<p class="yf-nl__msg" role="status" aria-live="polite" data-yf-nl-msg></p>
		</div>
	</form>
	<?php
	return (string) ob_get_clean();
}

/**
 * The current address (for the no-JS redirect back).
 *
 * @return string
 */
function yf_layout_current_url() {
	$uri = isset( $_SERVER['REQUEST_URI'] ) ? esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '/';
	return remove_query_arg( array( 'yf_nl' ), home_url( $uri ) );
}

/**
 * Visitor messages by result code.
 *
 * @param string $code Code.
 * @return string
 */
function yf_layout_nl_message( $code ) {
	$m = array(
		'pending'      => __( 'Almost there: we have sent you an email to confirm your address.', 'yalla-flora' ),
		'active'       => __( 'Thank you. You will hear from us when the next flowers come into season.', 'yalla-flora' ),
		'already'      => __( 'This address is already on our list. Thank you.', 'yalla-flora' ),
		'confirmed'    => __( 'Your address is confirmed. Thank you for joining us.', 'yalla-flora' ),
		'unsubscribed' => __( 'You have been unsubscribed. We will not write again.', 'yalla-flora' ),
		'invalid'      => __( 'Please enter a valid email address.', 'yalla-flora' ),
		'consent'      => __( 'Please tick the box to agree to receive our emails.', 'yalla-flora' ),
		'limit'        => __( 'Too many attempts. Please try again in a little while.', 'yalla-flora' ),
		'expired'      => __( 'This page has expired. Please reload it and try again.', 'yalla-flora' ),
		'error'        => __( 'Something went wrong. Please try again.', 'yalla-flora' ),
	);
	return isset( $m[ $code ] ) ? $m[ $code ] : '';
}

/**
 * Subscribes an address. Also usable by other modules (popups, checkout).
 *
 * @param string $email   Email.
 * @param array  $args    { @type string $lang, @type string $source, @type bool $consent }.
 * @return string Result code: pending | active | already | invalid | consent | error.
 */
function yf_layout_nl_subscribe( $email, $args = array() ) {
	global $wpdb;
	$a     = wp_parse_args(
		(array) $args,
		array(
			'lang'    => yf_lang(),
			'source'  => 'form',
			'consent' => false,
			'double'  => null,
		)
	);
	$email = strtolower( sanitize_email( (string) $email ) );
	if ( ! is_email( $email ) ) {
		return 'invalid';
	}
	if ( ! $a['consent'] ) {
		return 'consent';
	}
	yf_layout_nl_maybe_install();
	$table  = yf_layout_nl_table();
	$double = null === $a['double'] ? yf_on( 'footer.nl_double' ) : (bool) $a['double'];
	$lang   = isset( yf_all_langs()[ $a['lang'] ] ) ? $a['lang'] : yf_default_lang();
	$now    = current_time( 'mysql', true );
	$row    = $wpdb->get_row( $wpdb->prepare( "SELECT id, status, token FROM {$table} WHERE email = %s", $email ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	if ( $row && 'active' === $row->status ) {
		return 'already';
	}
	$status = $double ? 'pending' : 'active';
	$token  = $row && $row->token ? $row->token : wp_generate_password( 40, false, false );
	$data   = array(
		'email'        => $email,
		'status'       => $status,
		'lang'         => $lang,
		'source'       => substr( sanitize_key( $a['source'] ), 0, 40 ),
		'consent'      => 1,
		'consent_text' => yf_layout_nl_consent_text(),
		'double_optin' => $double ? 1 : 0,
		'token'        => $token,
		'ip_hash'      => hash_hmac( 'sha256', yf_ip(), wp_salt( 'auth' ) ),
		'updated_at'   => $now,
		'confirmed_at' => $double ? null : $now,
	);
	if ( $row ) {
		$ok = false !== $wpdb->update( $table, $data, array( 'id' => (int) $row->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	} else {
		$data['created_at'] = $now;
		$ok                 = false !== $wpdb->insert( $table, $data ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}
	if ( ! $ok ) {
		return 'error';
	}
	if ( $double ) {
		yf_layout_nl_send_confirm( $email, $token, $lang );
	}
	/**
	 * A visitor subscribed to the newsletter.
	 *
	 * @param string $email  Email.
	 * @param string $lang   Language.
	 * @param string $status pending (waiting for the confirmation click) | active.
	 * @param string $source Where the form was.
	 */
	do_action( 'yf_newsletter_subscribed', $email, $lang, $status, $data['source'] );
	return $status;
}

/**
 * Sends the confirmation email (through the mail module when present).
 *
 * @param string $email Email.
 * @param string $token Token.
 * @param string $lang  Language.
 */
function yf_layout_nl_send_confirm( $email, $token, $lang ) {
	$link = add_query_arg( 'yf_nl_confirm', rawurlencode( $token ), home_url( '/' ) );
	if ( function_exists( 'yf_url' ) ) {
		$link = yf_url( $link, $lang );
	}
	$vars = array(
		'link' => $link,
		'site' => yf_layout_shop_name(),
	);
	if ( function_exists( 'yf_mail' ) && false !== yf_mail( $email, 'newsletter_confirm', $vars, $lang ) ) {
		return;
	}
	/* translators: %s: shop name. */
	$subject = sprintf( __( 'Please confirm your subscription to %s', 'yalla-flora' ), $vars['site'] );
	/* translators: 1: shop name, 2: confirmation link. */
	$body = sprintf( __( "Hello,\n\nPlease confirm that you would like to receive emails from %1\$s by opening this link:\n\n%2\$s\n\nIf you did not ask for this, you can ignore this email.", 'yalla-flora' ), $vars['site'], $link );
	wp_mail( $email, $subject, $body );
}

/**
 * The confirmation email for the mail module's template list.
 *
 * @param array $templates Templates.
 * @return array
 */
function yf_layout_nl_mail_template( $templates ) {
	if ( isset( $templates['newsletter_confirm'] ) ) {
		return $templates; // The mail module ships its own, richer version.
	}
	$templates['newsletter_confirm'] = array(
		'title'   => __( 'Newsletter: confirm your address', 'yalla-flora' ),
		'vars'    => array( 'link', 'site' ),
		'subject' => array(
			'en' => 'Please confirm your subscription to {site}',
			'fr' => 'Merci de confirmer votre inscription à {site}',
			'ar' => 'يرجى تأكيد اشتراككم في {site}',
		),
		'body'    => array(
			'en' => "Hello,\n\nPlease confirm that you would like to receive our letters: what is in season, new bouquets and a few stories from the atelier.\n\n{link}\n\nIf you did not ask for this, simply ignore this email.\n\n{site}",
			'fr' => "Bonjour,\n\nMerci de confirmer que vous souhaitez recevoir nos lettres : les fleurs de saison, les nouveaux bouquets et quelques histoires de l’atelier.\n\n{link}\n\nSi vous n’êtes pas à l’origine de cette demande, ignorez simplement cet e-mail.\n\n{site}",
			'ar' => "مرحبًا،\n\nيرجى تأكيد رغبتكم في تلقي رسائلنا: زهور الموسم والباقات الجديدة وبعض الحكايات من المشغل.\n\n{link}\n\nإذا لم تطلبوا ذلك، يمكنكم تجاهل هذه الرسالة.\n\n{site}",
		),
	);
	return $templates;
}
add_filter( 'yf_mail_templates', 'yf_layout_nl_mail_template', 20 );

/**
 * The form handler: AJAX (JSON) and plain POST (redirect back).
 */
function yf_layout_nl_handle() {
	$ajax = wp_doing_ajax();
	// phpcs:disable WordPress.Security.NonceVerification.Missing -- verified below.
	$nonce = isset( $_POST['_yf_nl'] ) ? sanitize_text_field( wp_unslash( $_POST['_yf_nl'] ) ) : '';
	$hp    = isset( $_POST['yf_website'] ) ? trim( sanitize_text_field( wp_unslash( $_POST['yf_website'] ) ) ) : '';
	$email = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
	$lang  = isset( $_POST['lang'] ) ? sanitize_key( wp_unslash( $_POST['lang'] ) ) : yf_lang();
	$src   = isset( $_POST['source'] ) ? sanitize_key( wp_unslash( $_POST['source'] ) ) : 'form';
	$cons  = ! empty( $_POST['consent'] );
	$back  = isset( $_POST['back'] ) ? esc_url_raw( wp_unslash( $_POST['back'] ) ) : home_url( '/' );
	// phpcs:enable

	if ( ! wp_verify_nonce( $nonce, 'yf_layout_nl' ) ) {
		$code = 'expired';
	} elseif ( '' !== $hp ) {
		$code = yf_on( 'footer.nl_double' ) ? 'pending' : 'active'; // Bots get a polite answer and nothing is stored.
	} elseif ( ! yf_rate_ok( 'nl:' . yf_ip(), 6, HOUR_IN_SECONDS ) || ( is_email( $email ) && ! yf_rate_ok( 'nl-mail:' . strtolower( $email ), 3, DAY_IN_SECONDS ) ) ) {
		$code = 'limit';
	} else {
		$code = yf_layout_nl_subscribe(
			$email,
			array(
				'lang'    => $lang,
				'source'  => $src,
				'consent' => $cons,
			)
		);
	}
	$ok = in_array( $code, array( 'pending', 'active', 'already' ), true );
	if ( $ajax ) {
		wp_send_json(
			array(
				'ok'      => $ok,
				'code'    => $code,
				'message' => yf_layout_nl_message( $code ),
			),
			$ok ? 200 : 400
		);
	}
	wp_safe_redirect( add_query_arg( 'yf_nl', $code, $back ) . '#yf-newsletter' );
	exit;
}
add_action( 'wp_ajax_yf_layout_subscribe', 'yf_layout_nl_handle' );
add_action( 'wp_ajax_nopriv_yf_layout_subscribe', 'yf_layout_nl_handle' );
add_action( 'admin_post_yf_layout_subscribe', 'yf_layout_nl_handle' );
add_action( 'admin_post_nopriv_yf_layout_subscribe', 'yf_layout_nl_handle' );

/**
 * Confirmation and unsubscribe links (?yf_nl_confirm= / ?yf_nl_unsub=).
 */
function yf_layout_nl_links() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- the secret token is the proof.
	$confirm = isset( $_GET['yf_nl_confirm'] ) ? sanitize_text_field( wp_unslash( $_GET['yf_nl_confirm'] ) ) : '';
	$unsub   = isset( $_GET['yf_nl_unsub'] ) ? sanitize_text_field( wp_unslash( $_GET['yf_nl_unsub'] ) ) : '';
	// phpcs:enable
	$token = '' !== $confirm ? $confirm : $unsub;
	if ( '' === $token ) {
		return;
	}
	global $wpdb;
	$code  = 'error';
	$table = yf_layout_nl_table();
	if ( preg_match( '/^[A-Za-z0-9]{20,64}$/', $token ) ) {
		$row = $wpdb->get_row( $wpdb->prepare( "SELECT id, email, lang, status, source FROM {$table} WHERE token = %s", $token ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
		if ( $row ) {
			$now = current_time( 'mysql', true );
			if ( '' !== $confirm ) {
				if ( 'active' !== $row->status ) {
					$wpdb->update( $table, array( 'status' => 'active', 'confirmed_at' => $now, 'updated_at' => $now ), array( 'id' => (int) $row->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
					/** This action is documented in inc/modules/layout/newsletter.php */
					do_action( 'yf_newsletter_subscribed', $row->email, $row->lang, 'active', $row->source );
				}
				$code = 'confirmed';
			} else {
				if ( function_exists( 'yf_mail_unsub_url' ) ) { // The page that asks first: mail scanners open every link.
					wp_safe_redirect( yf_url( yf_mail_unsub_url( $row->email ), $row->lang ) );
					exit;
				}
				$wpdb->update( $table, array( 'status' => 'unsubscribed', 'updated_at' => $now ), array( 'id' => (int) $row->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				/**
				 * A subscriber left the list.
				 *
				 * @param string $email Email.
				 */
				do_action( 'yf_newsletter_unsubscribed', $row->email );
				$code = 'unsubscribed';
			}
		}
	}
	wp_safe_redirect( add_query_arg( 'yf_nl', $code, home_url( '/' ) ) );
	exit;
}
add_action( 'template_redirect', 'yf_layout_nl_links', 1 );

/**
 * The unsubscribe link of an address (for the mail module's footers).
 *
 * @param string $email Email.
 * @return string '' when not subscribed.
 */
function yf_newsletter_unsubscribe_url( $email ) {
	global $wpdb;
	$table = yf_layout_nl_table();
	$token = $wpdb->get_var( $wpdb->prepare( "SELECT token FROM {$table} WHERE email = %s", strtolower( (string) $email ) ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	return $token ? add_query_arg( 'yf_nl_unsub', rawurlencode( $token ), home_url( '/' ) ) : '';
}

/**
 * A short message after the confirmation / unsubscribe links (and after a
 * no-JS subscription), shown as a toast.
 */
function yf_layout_nl_flash() {
	$code = isset( $_GET['yf_nl'] ) ? sanitize_key( wp_unslash( $_GET['yf_nl'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display only.
	$msg  = yf_layout_nl_message( $code );
	if ( '' !== $msg ) {
		echo '<div class="yf-toast is-on" role="status" data-yf-toast>' . esc_html( $msg ) . '</div>';
	}
}
add_action( 'wp_footer', 'yf_layout_nl_flash', 6 );

/*
 * Personal data: Tools › Export / Erase Personal Data.
 */

/**
 * Registers the exporter.
 *
 * @param array $exporters Exporters.
 * @return array
 */
function yf_layout_nl_exporters( $exporters ) {
	$exporters['yalla-flora-newsletter'] = array(
		'exporter_friendly_name' => __( 'Newsletter subscription', 'yalla-flora' ),
		'callback'               => 'yf_layout_nl_export_data',
	);
	return $exporters;
}
add_filter( 'wp_privacy_personal_data_exporters', 'yf_layout_nl_exporters' );

/**
 * Exports a subscriber's data.
 *
 * @param string $email Email.
 * @return array
 */
function yf_layout_nl_export_data( $email ) {
	global $wpdb;
	$table = yf_layout_nl_table();
	$row   = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$table} WHERE email = %s", strtolower( $email ) ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
	$data  = array();
	if ( $row ) {
		$data[] = array(
			'group_id'    => 'yf-newsletter',
			'group_label' => __( 'Newsletter', 'yalla-flora' ),
			'item_id'     => 'yf-newsletter-' . (int) $row->id,
			'data'        => array(
				array( 'name' => __( 'Email', 'yalla-flora' ), 'value' => $row->email ),
				array( 'name' => __( 'Name', 'yalla-flora' ), 'value' => trim( $row->first_name . ' ' . $row->last_name ) ),
				array( 'name' => __( 'Status', 'yalla-flora' ), 'value' => $row->status ),
				array( 'name' => __( 'Language', 'yalla-flora' ), 'value' => $row->lang ),
				array( 'name' => __( 'Consent', 'yalla-flora' ), 'value' => (string) $row->consent_text ),
				array( 'name' => __( 'Subscribed on', 'yalla-flora' ), 'value' => $row->created_at ),
			),
		);
	}
	return array(
		'data' => $data,
		'done' => true,
	);
}

/**
 * Registers the eraser.
 *
 * @param array $erasers Erasers.
 * @return array
 */
function yf_layout_nl_erasers( $erasers ) {
	$erasers['yalla-flora-newsletter'] = array(
		'eraser_friendly_name' => __( 'Newsletter subscription', 'yalla-flora' ),
		'callback'             => 'yf_layout_nl_erase_data',
	);
	return $erasers;
}
add_filter( 'wp_privacy_personal_data_erasers', 'yf_layout_nl_erasers' );

/**
 * Erases a subscriber.
 *
 * @param string $email Email.
 * @return array
 */
function yf_layout_nl_erase_data( $email ) {
	global $wpdb;
	$n = (int) $wpdb->delete( yf_layout_nl_table(), array( 'email' => strtolower( $email ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	return array(
		'items_removed'  => $n > 0,
		'items_retained' => false,
		'messages'       => array(),
		'done'           => true,
	);
}

/**
 * Subscribers from other modules' forms (the sections newsletter fires
 * do_action( 'yf_newsletter_subscribe', $email, $lang, $source )). Those
 * forms carry no consent box of their own, so the address always waits
 * for the confirmation email (double opt-in) whatever the footer setting.
 * Nonce, honeypot and rate limits are the calling form's job.
 *
 * @param string $email  Email.
 * @param string $lang   Language code.
 * @param string $source Where the form was.
 */
function yf_layout_nl_on_subscribe( $email, $lang = '', $source = 'section' ) {
	if ( ! yf_rate_ok( 'nl-mail:' . strtolower( sanitize_email( (string) $email ) ), 3, DAY_IN_SECONDS ) ) {
		return;
	}
	yf_layout_nl_subscribe(
		$email,
		array(
			'lang'    => $lang ? sanitize_key( (string) $lang ) : yf_lang(),
			'source'  => $source ? (string) $source : 'section',
			'consent' => true,
			'double'  => true,
		)
	);
}
add_action( 'yf_newsletter_subscribe', 'yf_layout_nl_on_subscribe', 10, 3 );
