<?php
/**
 * Certificate codes that can't be guessed, and the public lookup of a code.
 *
 * Every code ends with a random part of 12 characters (60 bits, Crockford
 * base32 from random_bytes): the admin's format ({year}, {number}…) is only
 * the readable start. A public page, PDF or verify form finds a certificate
 * only by its whole code, and each visitor (by IP) has a limit: a code that
 * is unknown and a request over the limit get the same "not found".
 *
 * Certificates issued before this keep their row: on the first request after
 * the update their code gets the random part and the old code is kept in
 * legacy_code. Old codes open their certificate again only while an
 * administrator allows it (option yalla_cert_legacy_codes, off by default).
 *
 * The certificates table ({prefix}yalla_certificates) is shared by Yalla LMS
 * and Yalla Exams.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner;

defined( 'ABSPATH' ) || exit;

final class Codes {

	/** Crockford base32: no I, L, O, U. */
	const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

	/** Length of the random part. */
	const SECRET = 12;

	/** Longest readable start (the code column holds 40 characters). */
	const PREFIX_MAX = 27;

	/** Done once per site: weak codes got their random part. */
	const MIGRATED = 'yalla_cert_codes_v2';

	/** How many certificates got new codes, and when (for the admin notice). */
	const REPORT = 'yalla_cert_codes_report';

	/** Old codes still open their certificate (an administrator's choice; off by default). */
	const LEGACY = 'yalla_cert_legacy_codes';

	/** The notice was closed. */
	const SEEN = 'yalla_cert_codes_notice_seen';

	/** Visitor limits per window: lookups of unknown codes, and all lookups. */
	const WINDOW  = 600;
	const MISSES  = 20;
	const LOOKUPS = 120;

	public static function register() {
		add_action( 'init', array( __CLASS__, 'maybe_migrate' ), 5 );
		add_action( 'admin_post_yalla_cert_legacy', array( __CLASS__, 'handle_legacy' ) );
		add_action( 'admin_post_yalla_cert_notice', array( __CLASS__, 'handle_seen' ) );
		add_action( 'admin_notices', array( __CLASS__, 'admin_notice' ) );
	}

	/** The shared certificates table. */
	public static function table() {
		global $wpdb;
		return $wpdb->prefix . 'yalla_certificates';
	}

	/* ------------------------------------------------------------ making */

	/**
	 * A random part: 12 characters of Crockford base32 from random_bytes (60 bits).
	 *
	 * @param int $len Length.
	 * @return string
	 */
	public static function secret( $len = self::SECRET ) {
		$len   = max( self::SECRET, (int) $len );
		$bytes = random_bytes( $len );
		$out   = '';
		for ( $i = 0; $i < $len; $i++ ) {
			// 256 is a multiple of 32: every character is equally likely.
			$out .= self::ALPHABET[ ord( $bytes[ $i ] ) & 31 ];
		}
		return $out;
	}

	/**
	 * A new code: the readable start from the admin's format, then the random part.
	 *
	 * @param string $readable Code from the format (may be '').
	 * @return string
	 */
	public static function make( $readable ) {
		$readable = trim( (string) preg_replace( '/-+/', '-', self::clean( $readable ) ), '-' );
		$readable = rtrim( substr( $readable, 0, self::PREFIX_MAX ), '-' );
		return ( '' !== $readable ? $readable . '-' : '' ) . self::secret();
	}

	/**
	 * A code as typed, tidied: capitals, digits, letters and dashes only.
	 *
	 * @param string $code Code.
	 * @return string
	 */
	public static function clean( $code ) {
		return substr( strtoupper( (string) preg_replace( '/[^A-Za-z0-9-]/', '', (string) $code ) ), 0, 64 );
	}

	/**
	 * Whether a code ends with a random part (and so can be shown publicly).
	 *
	 * @param string $code Code.
	 * @return bool
	 */
	public static function is_strong( $code ) {
		return (bool) preg_match( '/(^|-)[0-9A-HJKMNP-TV-Z]{' . self::SECRET . ',}$/', self::clean( $code ) );
	}

	/* ---------------------------------------------------------- the limit */

	/** The visitor's address (REMOTE_ADDR; filter yalla_cert_client_ip behind a trusted proxy). */
	public static function ip() {
		$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
		/**
		 * The visitor's address for the certificate lookup limit.
		 *
		 * @param string $ip REMOTE_ADDR.
		 */
		return (string) apply_filters( 'yalla_cert_client_ip', $ip );
	}

	/** Limits: misses, lookups, window (seconds). */
	private static function limits() {
		/**
		 * Public certificate lookups allowed per visitor.
		 *
		 * @param array $limits misses (unknown codes), lookups (all), window (seconds).
		 */
		$l = (array) apply_filters(
			'yalla_cert_lookup_limits',
			array(
				'misses'  => self::MISSES,
				'lookups' => self::LOOKUPS,
				'window'  => self::WINDOW,
			)
		);
		return array(
			'misses'  => max( 1, (int) ( $l['misses'] ?? self::MISSES ) ),
			'lookups' => max( 1, (int) ( $l['lookups'] ?? self::LOOKUPS ) ),
			'window'  => max( 60, (int) ( $l['window'] ?? self::WINDOW ) ),
		);
	}

	private static function counter( $kind, $window ) {
		return 'yalla_cert_rl_' . $kind . '_' . substr( hash( 'sha256', self::ip() . '|' . (int) floor( time() / $window ) . '|' . wp_salt( 'nonce' ) ), 0, 20 );
	}

	/** Whether this visitor is over the limit right now. */
	public static function limited() {
		$l = self::limits();
		return (int) get_transient( self::counter( 'm', $l['window'] ) ) >= $l['misses']
			|| (int) get_transient( self::counter( 'a', $l['window'] ) ) >= $l['lookups'];
	}

	private static function count( $found ) {
		$l = self::limits();
		foreach ( $found ? array( 'a' ) : array( 'a', 'm' ) as $kind ) {
			$k = self::counter( $kind, $l['window'] );
			set_transient( $k, (int) get_transient( $k ) + 1, $l['window'] );
		}
	}

	/* -------------------------------------------------------- the lookup */

	/**
	 * A public lookup of a code: the certificate row, or null. Unknown codes, codes
	 * without a random part and visitors over the limit all get null.
	 *
	 * With old codes allowed, an old code finds its certificate and 'moved' is set on
	 * the row (its new code is in 'code').
	 *
	 * @param string   $code Code as typed.
	 * @param callable $find Finds a row by its whole code (the plugin's own lookup).
	 * @return array|null
	 */
	public static function find( $code, callable $find ) {
		$code = self::clean( $code );
		if ( '' === $code || self::limited() ) {
			return null;
		}
		$row = self::is_strong( $code ) ? call_user_func( $find, $code ) : null;
		if ( ! is_array( $row ) && self::legacy_allowed() ) {
			$row = self::by_legacy( $code );
			if ( is_array( $row ) ) {
				$row['moved'] = true;
			}
		}
		$row = is_array( $row ) ? $row : null;
		self::count( null !== $row );
		return $row;
	}

	/** Whether old codes still open their certificate. */
	public static function legacy_allowed() {
		return (bool) get_option( self::LEGACY, false );
	}

	/**
	 * The certificate an old code belonged to.
	 *
	 * @param string $code Old code.
	 * @return array|null
	 */
	public static function by_legacy( $code ) {
		global $wpdb;
		$code = self::clean( $code );
		if ( '' === $code || ! self::has_legacy_column() ) {
			return null;
		}
		$row = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::table() . ' WHERE legacy_code = %s', $code ), ARRAY_A ); // phpcs:ignore WordPress.DB
		return is_array( $row ) ? $row : null;
	}

	/* ----------------------------------------------------------- upgrade */

	private static function has_legacy_column() {
		global $wpdb;
		static $has = null;
		if ( null === $has ) {
			$has = (bool) $wpdb->get_var( $wpdb->prepare( 'SHOW COLUMNS FROM ' . self::table() . ' LIKE %s', 'legacy_code' ) ); // phpcs:ignore WordPress.DB
		}
		return $has;
	}

	/** Once per site: certificates without a random part get one (init). */
	public static function maybe_migrate() {
		if ( get_option( self::MIGRATED ) ) {
			return;
		}
		if ( get_transient( 'yalla_cert_codes_lock' ) ) {
			return;
		}
		set_transient( 'yalla_cert_codes_lock', 1, 5 * MINUTE_IN_SECONDS );
		$n = self::migrate();
		if ( null !== $n ) {
			update_option( self::MIGRATED, time(), true );
			if ( $n > 0 ) {
				update_option(
					self::REPORT,
					array(
						'count' => $n,
						'at'    => time(),
					),
					false
				);
			}
		}
		delete_transient( 'yalla_cert_codes_lock' );
	}

	/**
	 * Gives every certificate without a random part a new code and keeps the old one.
	 *
	 * @return int|null How many changed; null when the table isn't there yet.
	 */
	public static function migrate() {
		global $wpdb;
		$t = self::table();
		if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $t ) ) ) !== $t ) { // phpcs:ignore WordPress.DB
			return null;
		}
		if ( ! self::has_legacy_column() ) {
			$wpdb->query( 'ALTER TABLE ' . $t . " ADD COLUMN legacy_code varchar(40) NOT NULL DEFAULT '', ADD KEY legacy_code (legacy_code)" ); // phpcs:ignore WordPress.DB
			if ( ! (bool) $wpdb->get_var( $wpdb->prepare( 'SHOW COLUMNS FROM ' . $t . ' LIKE %s', 'legacy_code' ) ) ) { // phpcs:ignore WordPress.DB
				return null;
			}
		}
		$n    = 0;
		$last = 0;
		do {
			$rows  = (array) $wpdb->get_results( $wpdb->prepare( 'SELECT id, code FROM ' . $t . ' WHERE id > %d ORDER BY id LIMIT 500', $last ), ARRAY_A ); // phpcs:ignore WordPress.DB
			$batch = count( $rows );
			foreach ( $rows as $r ) {
				$last = (int) $r['id'];
				if ( self::is_strong( $r['code'] ) ) {
					continue;
				}
				for ( $i = 0; $i < 3; $i++ ) {
					$ok = $wpdb->update( // phpcs:ignore WordPress.DB
						$t,
						array(
							'code'        => self::make( $r['code'] ),
							'legacy_code' => substr( self::clean( $r['code'] ), 0, 40 ),
						),
						array( 'id' => $last )
					);
					if ( false !== $ok ) {
						++$n;
						break;
					}
				}
			}
		} while ( 500 === $batch );
		if ( $n ) {
			/**
			 * Certificates got new codes (their old code is in legacy_code).
			 *
			 * @param int $n How many.
			 */
			do_action( 'yalla_cert_codes_migrated', $n );
		}
		return $n;
	}

	/* ------------------------------------------------------------- admin */

	/** Whether the current user may decide about old codes. */
	public static function can_manage() {
		$host = Module::host();
		return current_user_can( 'manage_options' ) || ( $host && $host->can_design() );
	}

	/**
	 * The admin notice about new codes ('' when there is nothing to say).
	 *
	 * @return string
	 */
	public static function notice_html() {
		$report = get_option( self::REPORT );
		if ( ! is_array( $report ) || empty( $report['count'] ) || ! self::can_manage() ) {
			return '';
		}
		$legacy = self::legacy_allowed();
		if ( ! $legacy && get_option( self::SEEN ) ) {
			return '';
		}
		$form = function ( $action, $value, $label, $primary = false ) {
			return '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="display:inline">'
				. '<input type="hidden" name="action" value="' . esc_attr( $action ) . '"><input type="hidden" name="value" value="' . esc_attr( $value ) . '">'
				. wp_nonce_field( $action, '_wpnonce', true, false )
				. '<button type="submit" class="button' . ( $primary ? ' button-primary' : '' ) . '">' . esc_html( $label ) . '</button></form> ';
		};
		if ( $legacy ) {
			$text = sprintf(
				/* translators: %s: number of certificates */
				_n( 'Old certificate codes still open %s certificate. Old codes can be guessed, so anyone could list who holds a certificate. Turn this off once the new codes have reached your students.', 'Old certificate codes still open %s certificates. Old codes can be guessed, so anyone could list who holds a certificate. Turn this off once the new codes have reached your students.', (int) $report['count'], 'yalla-cert' ),
				number_format_i18n( (int) $report['count'] )
			);
			$buttons = $form( 'yalla_cert_legacy', '0', __( 'Turn off old codes', 'yalla-cert' ), true );
		} else {
			$text = sprintf(
				/* translators: %s: number of certificates */
				_n( '%s certificate got a new code with a random part, so certificate codes can’t be guessed any more. Its old code and link no longer open it. The student’s certificate page and PDF show the new code.', '%s certificates got new codes with a random part, so certificate codes can’t be guessed any more. Their old codes and links no longer open them. Each student’s certificate page and PDF show the new code.', (int) $report['count'], 'yalla-cert' ),
				number_format_i18n( (int) $report['count'] )
			);
			$buttons = $form( 'yalla_cert_notice', '1', __( 'OK', 'yalla-cert' ), true ) . $form( 'yalla_cert_legacy', '1', __( 'Let old codes keep working for now', 'yalla-cert' ) );
		}
		return '<div class="notice notice-warning yl-alert" role="status" style="display:block;padding:12px 14px;margin:0 0 16px"><p style="margin:0 0 10px">' . esc_html( $text ) . '</p><div>' . $buttons . '</div></div>';
	}

	/** On ordinary WordPress screens (Yalla's own screens print it themselves). */
	public static function admin_notice() {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		if ( $screen && in_array( $screen->id, array( 'dashboard', 'plugins' ), true ) ) {
			echo self::notice_html(); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above.
		}
	}

	public static function handle_legacy() {
		check_admin_referer( 'yalla_cert_legacy' );
		if ( ! self::can_manage() ) {
			wp_die( esc_html__( 'You can’t change this.', 'yalla-cert' ), 403 );
		}
		$on = ! empty( $_POST['value'] ); // phpcs:ignore WordPress.Security.NonceVerification -- checked above.
		update_option( self::LEGACY, $on ? 1 : 0, true );
		if ( ! $on ) {
			update_option( self::SEEN, 1, false );
		}
		wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url() );
		exit;
	}

	public static function handle_seen() {
		check_admin_referer( 'yalla_cert_notice' );
		if ( ! self::can_manage() ) {
			wp_die( esc_html__( 'You can’t change this.', 'yalla-cert' ), 403 );
		}
		update_option( self::SEEN, 1, false );
		wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url() );
		exit;
	}
}
