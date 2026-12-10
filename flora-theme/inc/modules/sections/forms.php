<?php
/**
 * The newsletter form of the newsletter section: the layout module's form
 * (yf_newsletter_form()) when it exists; otherwise a small form handled
 * here, which fires `yf_newsletter_subscribe` and, when nothing listens,
 * keeps the address in the option "yf_sections_subscribers" (not autoloaded).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The newsletter form markup.
 *
 * @param array $opt button (label), placeholder, note, uid.
 * @return string
 */
function yf_sections_newsletter_form( array $opt ) {
	$opt = wp_parse_args(
		$opt,
		array(
			'button'      => __( 'Subscribe', 'yalla-flora' ),
			'placeholder' => __( 'Your email address', 'yalla-flora' ),
			'note'        => '',
			'uid'         => 'yf-nl',
		)
	);
	if ( function_exists( 'yf_newsletter_form' ) ) {
		ob_start();
		$ret  = yf_newsletter_form(
			array(
				'button'      => $opt['button'],
				'placeholder' => $opt['placeholder'],
				'context'     => 'section',
			)
		);
		$html = (string) ob_get_clean();
		return is_string( $ret ) && '' !== $ret ? $ret : $html;
	}
	$state = isset( $_GET['yf_nl'] ) ? sanitize_key( wp_unslash( $_GET['yf_nl'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- display only.
	$out   = '<form class="yf-s-nl__form" method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">';
	$out  .= '<input type="hidden" name="action" value="yf_sections_newsletter">';
	$out  .= '<input type="hidden" name="lang" value="' . esc_attr( yf_lang() ) . '">';
	$out  .= wp_nonce_field( 'yf_sections_newsletter', '_yfnl', true, false );
	$out  .= '<div class="yf-s-nl__hp" aria-hidden="true"><label>' . esc_html__( 'Leave empty', 'yalla-flora' ) . '<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>';
	$out  .= '<label class="screen-reader-text" for="' . esc_attr( $opt['uid'] ) . '-email">' . esc_html__( 'Email address', 'yalla-flora' ) . '</label>';
	$out  .= '<div class="yf-s-nl__row"><input class="yf-input yf-s-nl__input" type="email" id="' . esc_attr( $opt['uid'] ) . '-email" name="email" required autocomplete="email" inputmode="email" placeholder="' . esc_attr( $opt['placeholder'] ) . '">';
	$out  .= '<button class="yf-btn yf-btn--primary yf-s-nl__btn" type="submit">' . esc_html( $opt['button'] ) . '</button></div>';
	if ( 'ok' === $state ) {
		$out .= '<p class="yf-notice yf-notice--success yf-s-nl__msg" role="status">' . esc_html__( 'Thank you. Your first letter arrives with the next season.', 'yalla-flora' ) . '</p>';
	} elseif ( 'bad' === $state ) {
		$out .= '<p class="yf-notice yf-notice--error yf-s-nl__msg" role="alert">' . esc_html__( 'That email address doesn’t look right. Please try again.', 'yalla-flora' ) . '</p>';
	} elseif ( 'wait' === $state ) {
		$out .= '<p class="yf-notice yf-notice--error yf-s-nl__msg" role="alert">' . esc_html__( 'Too many tries. Please wait a few minutes.', 'yalla-flora' ) . '</p>';
	}
	return $out . '</form>';
}

/**
 * Handles the fallback newsletter form.
 */
function yf_sections_newsletter_submit() {
	$back = wp_get_referer();
	$back = $back ? remove_query_arg( 'yf_nl', $back ) : home_url( '/' );
	$done = function ( $state ) use ( $back ) {
		wp_safe_redirect( add_query_arg( 'yf_nl', $state, $back ) . '#yf-nl' );
		exit;
	};
	if ( ! isset( $_POST['_yfnl'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['_yfnl'] ) ), 'yf_sections_newsletter' ) ) {
		$done( 'bad' );
	}
	if ( ! empty( $_POST['website'] ) ) {
		$done( 'ok' ); // A robot filled the hidden field: pretend it worked.
	}
	if ( ! yf_rate_ok( 'nl:' . yf_ip(), 5, 10 * MINUTE_IN_SECONDS ) ) {
		$done( 'wait' );
	}
	$email = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
	if ( ! is_email( $email ) ) {
		$done( 'bad' );
	}
	$lang = isset( $_POST['lang'] ) ? sanitize_key( wp_unslash( $_POST['lang'] ) ) : yf_default_lang();
	$lang = isset( yf_all_langs()[ $lang ] ) ? $lang : yf_default_lang();
	if ( has_action( 'yf_newsletter_subscribe' ) ) {
		/**
		 * A visitor subscribed to the newsletter.
		 *
		 * @param string $email  Email.
		 * @param string $lang   Language code.
		 * @param string $source Where: "section".
		 */
		do_action( 'yf_newsletter_subscribe', $email, $lang, 'section' );
	} else {
		$list = get_option( 'yf_sections_subscribers', array() );
		$list = is_array( $list ) ? $list : array();
		if ( ! isset( $list[ strtolower( $email ) ] ) && count( $list ) < 20000 ) {
			$list[ strtolower( $email ) ] = array(
				'lang' => $lang,
				'at'   => time(),
			);
			update_option( 'yf_sections_subscribers', $list, false );
		}
	}
	$done( 'ok' );
}
add_action( 'admin_post_nopriv_yf_sections_newsletter', 'yf_sections_newsletter_submit' );
add_action( 'admin_post_yf_sections_newsletter', 'yf_sections_newsletter_submit' );
