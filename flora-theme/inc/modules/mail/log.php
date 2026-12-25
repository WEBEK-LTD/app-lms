<?php
/**
 * Email log: every email the site sends (theme templates, WooCommerce
 * emails and, if switched on, WordPress's own), with its status and error.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Log table name.
 *
 * @return string
 */
function yf_mail_log_table() {
	global $wpdb;
	return $wpdb->prefix . 'yf_mail_log';
}

/**
 * Last mail error seen in this request (for the SMTP test).
 *
 * @param string|null $set New value.
 * @return string
 */
function yf_mail_last_error( $set = null ) {
	static $err = '';
	if ( null !== $set ) {
		$err = (string) $set;
	}
	return $err;
}

/**
 * Writes a log row.
 *
 * @param array $row to, subject, status, error, template, lang, object_id, data.
 */
function yf_mail_log_write( array $row ) {
	global $wpdb;
	if ( get_option( 'yf_db_version_mail' ) !== YF_MAIL_DB_VERSION ) {
		return;
	}
	$to = isset( $row['to'] ) ? $row['to'] : '';
	$to = is_array( $to ) ? implode( ', ', $to ) : (string) $to;
	$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
		yf_mail_log_table(),
		array(
			'sent_at'   => current_time( 'mysql', true ),
			'to_email'  => mb_substr( sanitize_text_field( $to ), 0, 320 ),
			'template'  => mb_substr( sanitize_text_field( isset( $row['template'] ) ? (string) $row['template'] : 'wordpress' ), 0, 64 ),
			'lang'      => mb_substr( sanitize_key( isset( $row['lang'] ) ? (string) $row['lang'] : '' ), 0, 8 ),
			'subject'   => mb_substr( wp_strip_all_tags( isset( $row['subject'] ) ? (string) $row['subject'] : '' ), 0, 255 ),
			'status'    => 'sent' === ( $row['status'] ?? '' ) ? 'sent' : 'failed',
			'error'     => isset( $row['error'] ) ? mb_substr( wp_strip_all_tags( (string) $row['error'] ), 0, 2000 ) : '',
			'object_id' => isset( $row['object_id'] ) ? absint( $row['object_id'] ) : 0,
			'data'      => ! empty( $row['data'] ) ? wp_json_encode( $row['data'] ) : null,
		),
		array( '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%d', '%s' )
	);
}

/**
 * Logs from the context of the email being sent.
 *
 * @param array  $mail   wp_mail data (to, subject).
 * @param string $status sent|failed.
 * @param string $error  Error.
 */
function yf_mail_log_from_context( array $mail, $status, $error = '' ) {
	$ctx = yf_mail_context();
	if ( ! $ctx && ! yf_on( 'mail.log_all' ) ) {
		return;
	}
	if ( $ctx && isset( $ctx['log'] ) && ! $ctx['log'] ) {
		return; // The sender keeps its own record (campaigns).
	}
	yf_mail_log_write(
		array(
			'to'        => isset( $mail['to'] ) ? $mail['to'] : '',
			'subject'   => isset( $mail['subject'] ) ? $mail['subject'] : '',
			'status'    => $status,
			'error'     => $error,
			'template'  => $ctx ? $ctx['template'] : 'wordpress',
			'lang'      => $ctx && isset( $ctx['lang'] ) ? $ctx['lang'] : '',
			'object_id' => $ctx && isset( $ctx['object_id'] ) ? $ctx['object_id'] : 0,
			'data'      => $ctx && ! empty( $ctx['vars'] ) ? array( 'vars' => $ctx['vars'] ) : null,
		)
	);
}

/**
 * A sent email.
 *
 * @param array $mail Mail data.
 */
function yf_mail_on_succeeded( $mail ) {
	yf_mail_log_from_context( (array) $mail, 'sent' );
}
add_action( 'wp_mail_succeeded', 'yf_mail_on_succeeded' );

/**
 * A failed email.
 *
 * @param WP_Error $error Error (data holds the mail).
 */
function yf_mail_on_failed( $error ) {
	if ( ! is_wp_error( $error ) ) {
		return;
	}
	$msg = $error->get_error_message();
	yf_mail_last_error( $msg );
	$data = (array) $error->get_error_data();
	yf_mail_log_from_context( $data, 'failed', $msg );
}
add_action( 'wp_mail_failed', 'yf_mail_on_failed' );

/**
 * Daily purge of old rows (Emails › Automations › keep the log for N days).
 */
function yf_mail_log_purge() {
	global $wpdb;
	$days = max( 1, (int) yf_opt( 'mail.log_days', 90 ) );
	$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . yf_mail_log_table() . ' WHERE sent_at < %s', gmdate( 'Y-m-d H:i:s', time() - $days * DAY_IN_SECONDS ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.NotPrepared
}
add_action( 'yf_mail_daily', 'yf_mail_log_purge' );

/**
 * A readable name for a log row's template.
 *
 * @param string $template Template id, "wc:<email id>" or "wordpress".
 * @return string
 */
function yf_mail_log_label( $template ) {
	if ( 'wordpress' === $template ) {
		return __( 'WordPress', 'yalla-flora' );
	}
	if ( 'smtp_test' === $template ) {
		return __( 'Sending test', 'yalla-flora' );
	}
	if ( 'campaign' === $template ) {
		return __( 'Campaign (test)', 'yalla-flora' );
	}
	if ( 0 === strpos( $template, 'wc:' ) ) {
		$id = substr( $template, 3 );
		if ( function_exists( 'WC' ) && WC()->mailer() ) {
			foreach ( WC()->mailer()->get_emails() as $email ) {
				if ( $email->id === $id ) {
					/* translators: %s: WooCommerce email title */
					return sprintf( __( 'WooCommerce: %s', 'yalla-flora' ), $email->get_title() );
				}
			}
		}
		/* translators: %s: WooCommerce email id */
		return sprintf( __( 'WooCommerce: %s', 'yalla-flora' ), $id );
	}
	$all = yf_mail_templates();
	return isset( $all[ $template ] ) ? $all[ $template ]['title'] : $template;
}
