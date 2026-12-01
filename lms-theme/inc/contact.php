<?php
/**
 * The Contact page's own form: name, WhatsApp or phone, email and message,
 * emailed to the address in Customizer › Yalla theme › Contact details. A
 * form plugin's shortcode set in the Customizer replaces it.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Where the messages go.
 *
 * @return string
 */
function yalla_theme_contact_to() {
	$to = sanitize_email( (string) get_theme_mod( 'yalla_email', '' ) );
	return $to ? $to : (string) get_option( 'admin_email' );
}

/**
 * Prints the form, or the result of the last send.
 */
function yalla_theme_contact_form() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display only: the result of the redirect after a send.
	$state = isset( $_GET['yl_contact'] ) ? sanitize_key( wp_unslash( $_GET['yl_contact'] ) ) : '';
	if ( 'sent' === $state ) {
		echo '<div class="yl-note is-ok" role="status" id="yl-contact-form">' . yalla_theme_icon( 'check', 18 ) . '<p>' . esc_html__( 'Thank you. Your message was sent and we will reply soon.', 'yalla' ) . '</p></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
		return;
	}
	$errors = array(
		'missing' => __( 'Please write your name, a message, and an email or a phone number.', 'yalla' ),
		'email'   => __( 'That email address doesn’t look right.', 'yalla' ),
		'failed'  => __( 'The message could not be sent. Please try again, or reach us another way above.', 'yalla' ),
		'wait'    => __( 'Please wait a minute before sending another message.', 'yalla' ),
	);
	$id     = 'yl-contact-form';
	echo '<form class="yl-cform" id="' . esc_attr( $id ) . '" method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">';
	if ( isset( $errors[ $state ] ) ) {
		echo '<div class="yl-note is-err" role="alert">' . yalla_theme_icon( 'info', 18 ) . '<p>' . esc_html( $errors[ $state ] ) . '</p></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	}
	echo '<input type="hidden" name="action" value="yalla_contact">';
	echo '<input type="hidden" name="page" value="' . (int) get_queried_object_id() . '">';
	wp_nonce_field( 'yalla_contact', '_yl_contact' );
	$fields = array(
		array( 'name', __( 'Your name', 'yalla' ), 'text', 'name', true ),
		array( 'phone', __( 'WhatsApp or phone', 'yalla' ), 'tel', 'tel', false ),
		array( 'email', __( 'Email', 'yalla' ), 'email', 'email', false ),
	);
	echo '<div class="yl-cform-row">';
	foreach ( $fields as $f ) {
		echo '<p><label for="yl-c-' . esc_attr( $f[0] ) . '">' . esc_html( $f[1] ) . '</label><input class="yl-field" id="yl-c-' . esc_attr( $f[0] ) . '" type="' . esc_attr( $f[2] ) . '" name="yl_' . esc_attr( $f[0] ) . '" autocomplete="' . esc_attr( $f[3] ) . '"' . ( $f[4] ? ' required' : '' ) . ( 'tel' === $f[2] || 'email' === $f[2] ? ' dir="ltr"' : '' ) . '></p>';
	}
	echo '</div>';
	echo '<p><label for="yl-c-message">' . esc_html__( 'Message', 'yalla' ) . '</label><textarea class="yl-field" id="yl-c-message" name="yl_message" rows="5" required></textarea></p>';
	// Left empty by people; bots fill it in.
	echo '<p class="yl-hp" aria-hidden="true"><label for="yl-c-site">' . esc_html__( 'Leave this empty', 'yalla' ) . '</label><input id="yl-c-site" type="text" name="yl_site" tabindex="-1" autocomplete="off"></p>';
	echo '<p class="yl-mut yl-sm">' . esc_html__( 'Give us an email or a phone number so we can reply.', 'yalla' ) . '</p>';
	echo '<button class="yl-btn is-cta" type="submit">' . esc_html__( 'Send message', 'yalla' ) . yalla_theme_icon( 'send', 16, 'yl-flip' ) . '</button>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	echo '</form>';
}

/**
 * Handles a send, then goes back to the Contact page with the result.
 */
function yalla_theme_contact_post() {
	$page = isset( $_POST['page'] ) ? absint( $_POST['page'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked below; the page id only decides where to go back to.
	$back = $page && 'publish' === get_post_status( $page ) ? (string) get_permalink( $page ) : yalla_theme_template_url( 'page-templates/contact.php' );
	$back = $back ? $back : home_url( '/' );
	$go   = function ( $state ) use ( $back ) {
		wp_safe_redirect( add_query_arg( 'yl_contact', $state, $back ) . '#yl-contact-form' );
		exit;
	};
	if ( ! isset( $_POST['_yl_contact'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['_yl_contact'] ) ), 'yalla_contact' ) ) {
		$go( 'failed' );
	}
	$get     = function ( $k ) {
		return isset( $_POST[ $k ] ) ? sanitize_text_field( wp_unslash( $_POST[ $k ] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- verified above.
	};
	$name    = $get( 'yl_name' );
	$phone   = $get( 'yl_phone' );
	$email   = $get( 'yl_email' );
	$message = isset( $_POST['yl_message'] ) ? sanitize_textarea_field( wp_unslash( $_POST['yl_message'] ) ) : '';
	if ( '' !== $get( 'yl_site' ) ) {
		$go( 'sent' ); // A bot: pretend it worked.
	}
	if ( '' === $name || '' === trim( $message ) || ( '' === $email && '' === $phone ) ) {
		$go( 'missing' );
	}
	if ( '' !== $email && ! is_email( $email ) ) {
		$go( 'email' );
	}
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$key = 'yalla_contact_' . md5( $ip );
	if ( get_transient( $key ) ) {
		$go( 'wait' );
	}
	$lines = array(
		/* translators: %s: visitor's name */
		sprintf( __( 'Name: %s', 'yalla' ), $name ),
	);
	if ( $phone ) {
		/* translators: %s: phone number */
		$lines[] = sprintf( __( 'WhatsApp or phone: %s', 'yalla' ), $phone );
	}
	if ( $email ) {
		/* translators: %s: email address */
		$lines[] = sprintf( __( 'Email: %s', 'yalla' ), $email );
	}
	/* translators: %s: page address */
	$lines[] = sprintf( __( 'Sent from: %s', 'yalla' ), $back );
	$headers = $email ? array( 'Reply-To: ' . str_replace( array( "\r", "\n", '"' ), '', $name ) . ' <' . $email . '>' ) : array();
	/* translators: 1: site name, 2: visitor's name */
	$subject = sprintf( __( '[%1$s] Message from %2$s', 'yalla' ), wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ), $name );
	$sent    = wp_mail( yalla_theme_contact_to(), $subject, implode( "\n", $lines ) . "\n\n" . $message, $headers );
	if ( ! $sent ) {
		$go( 'failed' );
	}
	set_transient( $key, 1, MINUTE_IN_SECONDS );
	$go( 'sent' );
}
add_action( 'admin_post_yalla_contact', 'yalla_theme_contact_post' );
add_action( 'admin_post_nopriv_yalla_contact', 'yalla_theme_contact_post' );
