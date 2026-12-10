<?php
/**
 * A small secret store for passwords and API keys kept in the database
 * (SMTP password, Waabek key). Values are encrypted with AES-256-GCM under a
 * key derived from AUTH_KEY when OpenSSL is available; otherwise they are only
 * encoded, so a database dump does not show them at a glance.
 *
 * If AUTH_KEY changes, saved secrets can no longer be read and must be typed
 * again.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The 32-byte key.
 *
 * @return string Binary key.
 */
function yf_mail_crypto_key() {
	$base = defined( 'AUTH_KEY' ) && AUTH_KEY ? AUTH_KEY : wp_salt( 'auth' );
	return hash( 'sha256', 'yalla-flora-secret|' . $base, true );
}

/**
 * Is this value already in the stored (encrypted or encoded) form?
 *
 * @param string $value Value.
 * @return bool
 */
function yf_mail_is_encrypted( $value ) {
	$value = (string) $value;
	return 0 === strpos( $value, 'yfenc1:' ) || 0 === strpos( $value, 'yfb64:' );
}

/**
 * Encrypts a secret for storage.
 *
 * @param string $plain Secret.
 * @return string Stored form ('' for an empty secret).
 */
function yf_mail_encrypt( $plain ) {
	$plain = (string) $plain;
	if ( '' === $plain || yf_mail_is_encrypted( $plain ) ) {
		return $plain;
	}
	if ( function_exists( 'openssl_encrypt' ) ) {
		try {
			$iv  = random_bytes( 12 );
			$tag = '';
			$c   = openssl_encrypt( $plain, 'aes-256-gcm', yf_mail_crypto_key(), OPENSSL_RAW_DATA, $iv, $tag );
			if ( false !== $c && 16 === strlen( $tag ) ) {
				return 'yfenc1:' . base64_encode( $iv . $tag . $c ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode
			}
		} catch ( Exception $e ) { // phpcs:ignore Generic.CodeAnalysis.EmptyStatement.DetectedCatch
			// Fall through to the encoded form.
		}
	}
	return 'yfb64:' . base64_encode( $plain ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode
}

/**
 * Reads a stored secret.
 *
 * @param string $stored Stored form (plain values pass through).
 * @return string Secret, or '' when it cannot be read.
 */
function yf_mail_decrypt( $stored ) {
	$stored = (string) $stored;
	if ( 0 === strpos( $stored, 'yfb64:' ) ) {
		$p = base64_decode( substr( $stored, 6 ), true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode
		return false === $p ? '' : $p;
	}
	if ( 0 === strpos( $stored, 'yfenc1:' ) ) {
		$raw = base64_decode( substr( $stored, 7 ), true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode
		if ( false === $raw || strlen( $raw ) < 29 || ! function_exists( 'openssl_decrypt' ) ) {
			return '';
		}
		$p = openssl_decrypt( substr( $raw, 28 ), 'aes-256-gcm', yf_mail_crypto_key(), OPENSSL_RAW_DATA, substr( $raw, 0, 12 ), substr( $raw, 12, 16 ) );
		return false === $p ? '' : $p;
	}
	return $stored;
}

/**
 * A stored secret of the mail module (option "yf_mail_secrets", not autoloaded).
 *
 * @param string $name Secret name, e.g. "smtp_pass".
 * @return string Plain secret.
 */
function yf_mail_secret( $name ) {
	$all = get_option( 'yf_mail_secrets', array() );
	return is_array( $all ) && isset( $all[ $name ] ) ? yf_mail_decrypt( $all[ $name ] ) : '';
}

/**
 * Saves (or, with '', removes) a secret of the mail module.
 *
 * @param string $name  Secret name.
 * @param string $plain Plain secret.
 */
function yf_mail_set_secret( $name, $plain ) {
	$all = get_option( 'yf_mail_secrets', array() );
	$all = is_array( $all ) ? $all : array();
	if ( '' === (string) $plain ) {
		unset( $all[ $name ] );
	} else {
		$all[ $name ] = yf_mail_encrypt( $plain );
	}
	update_option( 'yf_mail_secrets', $all, false );
}

/**
 * Has a secret been saved?
 *
 * @param string $name Secret name.
 * @return bool
 */
function yf_mail_has_secret( $name ) {
	$all = get_option( 'yf_mail_secrets', array() );
	return is_array( $all ) && ! empty( $all[ $name ] );
}
