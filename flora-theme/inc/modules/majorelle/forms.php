<?php
/**
 * Majorelle: the table of contents of long texts, and the contact form.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Gives the h2/h3 of a text an id and builds the table of contents.
 *
 * @param string $html Text (already kses'd).
 * @param string $uid  Prefix for the ids.
 * @return array{0:string,1:string} Text, contents.
 */
function yf_mj_toc( $html, $uid ) {
	$items = array();
	$n     = 0;
	$html  = (string) preg_replace_callback(
		'#<(h2|h3|h4)([^>]*)>(.*?)</\1>#is',
		function ( $m ) use ( &$items, &$n, $uid ) {
			++$n;
			$text = trim( wp_strip_all_tags( $m[3] ) );
			$id   = preg_match( '/id="([^"]+)"/', $m[2], $x ) ? $x[1] : $uid . '-' . $n . '-' . sanitize_title( $text );
			$items[] = array( strtolower( $m[1] ), $id, $text );
			return '<' . $m[1] . ' id="' . esc_attr( $id ) . '">' . $m[3] . '</' . $m[1] . '>';
		},
		$html
	);
	// Only one level in the contents: the highest the text uses (policies start at h3).
	$levels = array_unique( wp_list_pluck( $items, 0 ) );
	sort( $levels );
	$level  = $levels ? $levels[0] : 'h2';
	$top    = array_values(
		array_filter(
			$items,
			function ( $i ) use ( $level ) {
				return $level === $i[0];
			}
		)
	);
	if ( count( $top ) < 2 ) {
		return array( $html, '' );
	}
	$toc = '<nav class="mj-toc" data-mj-toc aria-label="' . esc_attr__( 'On this page', 'yalla-flora' ) . '"><p class="mj-toc__t">' . esc_html__( 'On this page', 'yalla-flora' ) . '</p><ol>';
	foreach ( $top as $i ) {
		$toc .= '<li><a href="#' . esc_attr( $i[1] ) . '">' . esc_html( $i[2] ) . '</a></li>';
	}
	return array( $html, $toc . '</ol></nav>' );
}

/**
 * Handles the contact form: checks, sends to the shop's address, returns.
 */
function yf_mj_contact_submit() {
	$back = isset( $_POST['back'] ) ? esc_url_raw( wp_unslash( $_POST['back'] ) ) : home_url( '/' );
	$back = wp_validate_redirect( $back, home_url( '/' ) );
	$go   = function ( $state ) use ( $back ) {
		wp_safe_redirect( add_query_arg( 'mj_contact', $state, $back ) . '#mj-contact' );
		exit;
	};
	if ( ! isset( $_POST['_mjc'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['_mjc'] ) ), 'yf_mj_contact' ) ) {
		$go( 'bad' );
	}
	if ( ! empty( $_POST['website'] ) ) {
		$go( 'ok' ); // A robot filled the hidden field: pretend all went well.
	}
	if ( ! yf_rate_ok( 'mj_contact:' . yf_ip(), 4, 15 * MINUTE_IN_SECONDS ) ) {
		$go( 'wait' );
	}
	$name  = isset( $_POST['name'] ) ? sanitize_text_field( wp_unslash( $_POST['name'] ) ) : '';
	$email = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
	$phone = isset( $_POST['phone'] ) ? sanitize_text_field( wp_unslash( $_POST['phone'] ) ) : '';
	$msg   = isset( $_POST['message'] ) ? sanitize_textarea_field( wp_unslash( $_POST['message'] ) ) : '';
	if ( '' === $name || ! is_email( $email ) || '' === trim( $msg ) ) {
		$go( 'bad' );
	}
	$to = sanitize_email( (string) yf_opt( 'store.email', get_option( 'admin_email' ) ) );
	/* translators: %s: visitor's name */
	$subject = sprintf( __( 'A message from %s', 'yalla-flora' ), $name );
	$body    = $msg . "\n\n— " . $name . "\n" . $email . ( '' !== $phone ? "\n" . $phone : '' ) . "\n" . $back;
	wp_mail( $to, $subject, $body, array( 'Reply-To: ' . $name . ' <' . $email . '>' ) );
	/**
	 * After a contact message was sent.
	 *
	 * @param array $data name, email, phone, message.
	 */
	do_action( 'yf_mj_contact_sent', compact( 'name', 'email', 'phone', 'msg' ) );
	$go( 'ok' );
}
add_action( 'admin_post_yf_mj_contact', 'yf_mj_contact_submit' );
add_action( 'admin_post_nopriv_yf_mj_contact', 'yf_mj_contact_submit' );
