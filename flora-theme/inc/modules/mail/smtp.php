<?php
/**
 * Sending: PHP mail() or an SMTP server, the sender name and address,
 * reply-to, and the test send with the full SMTP conversation (credentials
 * removed).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * SMTP debug capture for the test send.
 *
 * @param string $cmd  start | add | stop | on | get.
 * @param string $text Text to add.
 * @return string|bool Transcript, or whether the capture is on for "on".
 */
function yf_mail_debug( $cmd = 'get', $text = '' ) {
	static $on = false, $buf = '';
	switch ( $cmd ) {
		case 'start':
			$on  = true;
			$buf = '';
			break;
		case 'add':
			if ( $on ) {
				$buf .= $text;
			}
			break;
		case 'stop':
			$on = false;
			break;
		case 'on':
			return $on;
	}
	return $buf;
}

/**
 * Configures PHPMailer.
 *
 * @param PHPMailer\PHPMailer\PHPMailer $phpmailer Mailer.
 */
function yf_mail_phpmailer( $phpmailer ) {
	if ( 'smtp' === yf_opt( 'mail.mailer', 'php' ) && '' !== trim( (string) yf_opt( 'mail.smtp_host', '' ) ) ) {
		$enc = (string) yf_opt( 'mail.smtp_enc', 'tls' );
		$phpmailer->isSMTP();
		$phpmailer->Host        = trim( (string) yf_opt( 'mail.smtp_host', '' ) ); // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		$phpmailer->Port        = (int) yf_opt( 'mail.smtp_port', 587 ); // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		$phpmailer->SMTPSecure  = in_array( $enc, array( 'ssl', 'tls' ), true ) ? $enc : ''; // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		$phpmailer->SMTPAutoTLS = 'none' !== $enc; // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		$phpmailer->Timeout     = 20; // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		if ( yf_on( 'mail.smtp_auth' ) ) {
			$phpmailer->SMTPAuth = true; // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
			$phpmailer->Username = (string) yf_opt( 'mail.smtp_user', '' ); // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
			$phpmailer->Password = yf_mail_secret( 'smtp_pass' ); // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		} else {
			$phpmailer->SMTPAuth = false; // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		}
	}
	$reply = sanitize_email( (string) yf_opt( 'mail.reply_to', '' ) );
	if ( is_email( $reply ) && ! $phpmailer->getReplyToAddresses() ) {
		$phpmailer->addReplyTo( $reply );
	}
	if ( yf_mail_debug( 'on' ) ) {
		$phpmailer->SMTPDebug   = 3; // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		$phpmailer->Debugoutput = function ( $str ) { // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
			yf_mail_debug( 'add', rtrim( (string) $str ) . "\n" );
		};
	}
}
add_action( 'phpmailer_init', 'yf_mail_phpmailer', 10 );

/**
 * Is the address WordPress's own default sender (wordpress@domain)?
 *
 * @param string $email Address.
 * @return bool
 */
function yf_mail_is_wp_default_from( $email ) {
	return 0 === strpos( strtolower( (string) $email ), 'wordpress@' );
}

/**
 * Sender address.
 *
 * @param string $from Current.
 * @return string
 */
function yf_mail_from( $from ) {
	$mine = sanitize_email( (string) yf_opt( 'mail.from_email', '' ) );
	if ( is_email( $mine ) && ( yf_on( 'mail.force_from' ) || yf_mail_is_wp_default_from( $from ) ) ) {
		return $mine;
	}
	return $from;
}
add_filter( 'wp_mail_from', 'yf_mail_from', 99 );

/**
 * Sender name.
 *
 * @param string $name Current.
 * @return string
 */
function yf_mail_from_name( $name ) {
	$mine = trim( (string) yf_opt( 'mail.from_name', '' ) );
	if ( '' === $mine ) {
		$mine = yf_mail_site_name();
	}
	if ( yf_on( 'mail.force_from' ) || 'WordPress' === $name || '' === trim( (string) $name ) ) {
		return $mine;
	}
	return $name;
}
add_filter( 'wp_mail_from_name', 'yf_mail_from_name', 99 );

/**
 * Removes the SMTP username and password from a debug transcript.
 *
 * @param string $text Transcript.
 * @return string
 */
function yf_mail_redact( $text ) {
	$user  = (string) yf_opt( 'mail.smtp_user', '' );
	$pass  = yf_mail_secret( 'smtp_pass' );
	$hide  = array();
	$label = '[' . __( 'hidden', 'yalla-flora' ) . ']';
	foreach ( array( $pass, $user ) as $s ) {
		if ( '' !== $s ) {
			$hide[] = $s;
			$hide[] = base64_encode( $s ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode
		}
	}
	if ( '' !== $pass ) {
		$hide[] = base64_encode( "\0" . $user . "\0" . $pass ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode
		$hide[] = base64_encode( $user . "\0" . $pass ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode
	}
	usort(
		$hide,
		function ( $a, $b ) {
			return strlen( $b ) - strlen( $a );
		}
	);
	foreach ( $hide as $h ) {
		$text = str_replace( $h, $label, $text );
	}
	// Any base64 line the client sends right after AUTH (LOGIN/PLAIN/XOAUTH2).
	$lines = explode( "\n", $text );
	$after = 0;
	foreach ( $lines as $i => $line ) {
		if ( preg_match( '/CLIENT -> SERVER:\s*AUTH\s+(\S+)(\s+\S+)?/i', $line, $m ) ) {
			if ( ! empty( $m[2] ) ) {
				$lines[ $i ] = preg_replace( '/(AUTH\s+\S+)\s+\S+/i', '$1 ' . $label, $line );
			}
			$after = 2;
			continue;
		}
		if ( $after > 0 && false !== strpos( $line, 'CLIENT -> SERVER:' ) ) {
			$lines[ $i ] = preg_replace( '/CLIENT -> SERVER:.*/', 'CLIENT -> SERVER: ' . $label, $line );
			--$after;
		}
	}
	return implode( "\n", $lines );
}

/**
 * Sends a test email and returns what happened.
 *
 * @param string $to Address.
 * @return array{ok:bool,error:string,log:string}
 */
function yf_mail_test_send( $to ) {
	$lang = yf_lang();
	$d    = yf_mail_design( $lang );
	$html = yf_mail_open(
		array(
			'lang'      => $lang,
			'title'     => __( 'Test email', 'yalla-flora' ),
			'preheader' => __( 'Your shop can send emails.', 'yalla-flora' ),
			'heading'   => yf_mail_accent( esc_html__( 'Your emails are {ready}', 'yalla-flora' ), $d ),
		)
	) . '<p style="margin:0 0 16px;">' . esc_html__( 'This test was sent from Flora Admin › Emails. If you can read it, order confirmations, sign-in codes and delivery notices will reach your customers the same way.', 'yalla-flora' ) . '</p>'
		. '<p style="margin:0 0 16px;">' . esc_html(
			sprintf(
				/* translators: 1: PHP mail or SMTP host, 2: date and time */
				__( 'Sent with %1$s on %2$s.', 'yalla-flora' ),
				'smtp' === yf_opt( 'mail.mailer', 'php' ) ? (string) yf_opt( 'mail.smtp_host', '' ) : __( 'the server’s PHP mail', 'yalla-flora' ),
				wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ) )
			)
		) . '</p>'
		. yf_mail_close( array( 'lang' => $lang ) );

	yf_mail_last_error( '' );
	yf_mail_debug( 'start' );
	yf_mail_context(
		array(
			'template' => 'smtp_test',
			'lang'     => $lang,
		)
	);
	$ok = wp_mail( $to, __( 'Test email from your flower shop', 'yalla-flora' ), $html, array( 'Content-Type: text/html; charset=UTF-8' ) );
	yf_mail_context( null );
	$log = (string) yf_mail_debug( 'stop' );
	return array(
		'ok'    => (bool) $ok,
		'error' => $ok ? '' : ( '' !== yf_mail_last_error() ? yf_mail_last_error() : __( 'WordPress could not send the email (no error was given).', 'yalla-flora' ) ),
		'log'   => yf_mail_redact( $log ),
	);
}
