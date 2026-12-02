<?php
/**
 * Device limit and shared-account alerts.
 *
 * Each sign-in session is a device row (keyed by the hash of WordPress's
 * session token, the same "verifier" core uses). A long-lived browser cookie
 * recognises the same browser signing in again, so it does not count twice.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Protection;

use WP_User;
use YallaLMS\Core\Installer;
use YallaLMS\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Devices {

	const COOKIE = 'yalla_device';

	/** @var Settings */
	private $settings;

	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	public function register() {
		add_action( 'set_logged_in_cookie', array( $this, 'on_cookie' ), 10, 6 );
		add_filter( 'yalla_lms_can_sign_in', array( $this, 'can_sign_in' ), 10, 2 );
		add_filter( 'wp_authenticate_user', array( $this, 'classic_login_check' ), 99 );
		add_action( 'init', array( $this, 'touch' ), 20 );
		add_action( 'clear_auth_cookie', array( $this, 'on_logout' ) );
		// A new password ends every session (WordPress only invalidates the cookies): the device list follows.
		add_action( 'wp_set_password', array( $this, 'on_password_set' ), 10, 2 );
		add_action( 'profile_update', array( $this, 'on_profile_update' ), 10, 2 );
	}

	/**
	 * Ends every session and clears the device list. A browser that signs in
	 * again right after (the one that changed the password) is recorded anew.
	 *
	 * @param int $user_id User.
	 */
	public function forget_all( $user_id ) {
		global $wpdb;
		$user_id = (int) $user_id;
		if ( ! $user_id ) {
			return;
		}
		\WP_Session_Tokens::get_instance( $user_id )->destroy_all();
		$wpdb->delete( Installer::table( 'devices' ), array( 'user_id' => $user_id ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * After wp_set_password() (password reset, dashboard password change).
	 *
	 * @param string $password Unused.
	 * @param int    $user_id  User.
	 */
	public function on_password_set( $password, $user_id ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundBeforeLastUsed -- the wp_set_password action's arguments.
		$this->forget_all( $user_id );
	}

	/**
	 * After wp_update_user() with a new password (profile screens).
	 *
	 * @param int     $user_id  User.
	 * @param WP_User $old_user The user before the update.
	 */
	public function on_profile_update( $user_id, $old_user ) {
		$now = get_userdata( (int) $user_id );
		if ( $now && $old_user instanceof WP_User && $old_user->user_pass !== $now->user_pass ) {
			$this->forget_all( $user_id );
		}
	}

	/** Students only: admins and instructors are never limited. */
	private function limited( $user ) {
		$user = $user instanceof WP_User ? $user : get_userdata( (int) $user );
		if ( ! $user || user_can( $user, 'manage_options' ) || user_can( $user, 'teach_yalla_lms' ) || \YallaLMS\Admin\Access::is_team( $user ) ) {
			return false;
		}
		return (bool) apply_filters( 'yalla_lms_device_limit_applies', $this->limit() > 0, $user );
	}

	public function limit() {
		return max( 0, (int) $this->settings->get( 'protection.active_devices_per_student', 2 ) );
	}

	private function block_mode() {
		return 'Block the new sign-in' === $this->settings->get( 'protection.when_a_student_signs_in_on_one_device_too_many' );
	}

	/** This browser's key (cookie), created on first sign-in. */
	private function browser_key( $create = false ) {
		$raw = isset( $_COOKIE[ self::COOKIE ] ) ? sanitize_text_field( wp_unslash( $_COOKIE[ self::COOKIE ] ) ) : '';
		if ( ! preg_match( '/^[A-Za-z0-9]{32}$/', $raw ) ) {
			if ( ! $create ) {
				return '';
			}
			$raw = wp_generate_password( 32, false );
			if ( ! headers_sent() ) {
				setcookie( self::COOKIE, $raw, time() + YEAR_IN_SECONDS, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
			}
			$_COOKIE[ self::COOKIE ] = $raw;
		}
		return hash( 'sha256', $raw );
	}

	/* -------------------------------------------------------------- queries */

	/** Active device rows; rows whose session ended are removed. */
	public function active( $user_id ) {
		global $wpdb;
		$t    = Installer::table( 'devices' );
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$t} WHERE user_id = %d ORDER BY last_seen ASC", $user_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$live = $this->sessions( $user_id );
		$out  = array();
		foreach ( (array) $rows as $r ) {
			if ( isset( $live[ $r['token_hash'] ] ) ) {
				$out[] = $r;
			} else {
				$wpdb->delete( $t, array( 'id' => $r['id'] ) ); // phpcs:ignore WordPress.DB
			}
		}
		return $out;
	}

	/** WordPress sessions keyed by verifier, expired ones dropped. */
	private function sessions( $user_id ) {
		$all = get_user_meta( $user_id, 'session_tokens', true );
		$out = array();
		foreach ( is_array( $all ) ? $all : array() as $verifier => $s ) {
			if ( isset( $s['expiration'] ) && $s['expiration'] >= time() ) {
				$out[ $verifier ] = $s;
			}
		}
		return $out;
	}

	/** Ends one device's session and removes its row. */
	public function sign_out( $user_id, $row_id, $why = 'removed' ) {
		global $wpdb;
		$t   = Installer::table( 'devices' );
		$row = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$t} WHERE id = %d AND user_id = %d", $row_id, $user_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		if ( ! $row ) {
			return false;
		}
		$all = get_user_meta( $user_id, 'session_tokens', true );
		if ( is_array( $all ) && isset( $all[ $row['token_hash'] ] ) ) {
			unset( $all[ $row['token_hash'] ] );
			update_user_meta( $user_id, 'session_tokens', $all );
		}
		$wpdb->delete( $t, array( 'id' => $row_id ) ); // phpcs:ignore WordPress.DB
		if ( $row['device_key'] ) {
			// Lets the sign-in page explain why that browser was signed out.
			set_transient( 'yalla_evicted_' . substr( $row['device_key'], 0, 32 ), $why, DAY_IN_SECONDS );
		}
		do_action( 'yalla_lms_device_signed_out', $user_id, $row, $why );
		return true;
	}

	/** Admin action: sign the student out everywhere. */
	public function reset( $user_id ) {
		foreach ( $this->active( $user_id ) as $r ) {
			$this->sign_out( $user_id, (int) $r['id'], 'reset' );
		}
		\WP_Session_Tokens::get_instance( $user_id )->destroy_all();
	}

	/* ---------------------------------------------------------------- hooks */

	/**
	 * Refuses a new sign-in when the limit is reached and "Block" is chosen.
	 * The same browser signing in again is always allowed.
	 */
	public function can_sign_in( $allowed, $user ) {
		if ( is_wp_error( $allowed ) || ! $this->block_mode() || ! $this->limited( $user ) ) {
			return $allowed;
		}
		$key    = $this->browser_key();
		$active = $this->active( $user->ID );
		foreach ( $active as $r ) {
			if ( $key && hash_equals( $r['device_key'], $key ) ) {
				return $allowed;
			}
		}
		if ( count( $active ) >= $this->limit() ) {
			$this->note_pressure( $user, 'blocked' );
			return new \WP_Error(
				'device_limit',
				sprintf(
					/* translators: %d: number of devices */
					_n( 'Your account is already signed in on %d device. Sign out there first, or ask the academy to reset your devices.', 'Your account is already signed in on %d devices. Sign out on one of them first, or ask the academy to reset your devices.', $this->limit(), 'yalla-lms' ),
					$this->limit()
				),
				array( 'status' => 403 )
			);
		}
		return $allowed;
	}

	/** Same rule for the classic wp-login.php form. */
	public function classic_login_check( $user ) {
		if ( $user instanceof WP_User ) {
			$r = $this->can_sign_in( true, $user );
			if ( is_wp_error( $r ) ) {
				return $r;
			}
		}
		return $user;
	}

	/** Records the device as the auth cookie is set, then applies the limit. */
	public function on_cookie( $cookie, $expire, $expiration, $user_id, $scheme, $token ) {
		if ( ! $token ) {
			return;
		}
		$this->record( (int) $user_id, hash( 'sha256', $token ) );
	}

	private function record( $user_id, $verifier ) {
		global $wpdb;
		$t   = Installer::table( 'devices' );
		$key = $this->browser_key( true );
		$now = gmdate( 'Y-m-d H:i:s' );
		$ua  = isset( $_SERVER['HTTP_USER_AGENT'] ) ? substr( sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ), 0, 255 ) : '';

		// Same browser signing in again: replace its old row (and old session).
		$old = $wpdb->get_results( $wpdb->prepare( "SELECT id, token_hash FROM {$t} WHERE user_id = %d AND device_key = %s", $user_id, $key ), ARRAY_A ); // phpcs:ignore WordPress.DB
		foreach ( (array) $old as $o ) {
			if ( $o['token_hash'] !== $verifier ) {
				$wpdb->delete( $t, array( 'id' => $o['id'] ) ); // phpcs:ignore WordPress.DB
			}
		}
		$wpdb->replace( // phpcs:ignore WordPress.DB
			$t,
			array(
				'user_id'    => $user_id,
				'token_hash' => $verifier,
				'device_key' => $key,
				'user_agent' => $ua,
				'label'      => self::label( $ua ),
				'ip'         => Watermark::ip(),
				'city'       => isset( $_SERVER['HTTP_CF_IPCITY'] ) ? substr( sanitize_text_field( wp_unslash( $_SERVER['HTTP_CF_IPCITY'] ) ), 0, 80 ) : '',
				'country'    => isset( $_SERVER['HTTP_CF_IPCOUNTRY'] ) ? substr( sanitize_text_field( wp_unslash( $_SERVER['HTTP_CF_IPCOUNTRY'] ) ), 0, 2 ) : '',
				'created_at' => $now,
				'last_seen'  => $now,
			)
		);
		$this->note_ip( $user_id );

		if ( ! $this->limited( $user_id ) ) {
			return;
		}
		// Over the limit: sign out the oldest devices (the new one is kept).
		$active = $this->active( $user_id );
		$extra  = count( $active ) - $this->limit();
		foreach ( $active as $r ) {
			if ( $extra <= 0 ) {
				break;
			}
			if ( $r['token_hash'] === $verifier ) {
				continue;
			}
			$this->sign_out( $user_id, (int) $r['id'], 'limit' );
			--$extra;
		}
		if ( count( $active ) > $this->limit() ) {
			$this->note_pressure( get_userdata( $user_id ), 'evicted' );
		}
	}

	/** Keeps last_seen fresh (at most every 5 minutes). */
	public function touch() {
		if ( ! is_user_logged_in() || wp_doing_ajax() ) {
			return;
		}
		$token = wp_get_session_token();
		if ( ! $token ) {
			return;
		}
		$verifier = hash( 'sha256', $token );
		$last     = get_user_meta( get_current_user_id(), '_yalla_seen', true );
		if ( is_array( $last ) && $last[0] === $verifier && $last[1] > time() - 300 ) {
			return;
		}
		global $wpdb;
		$t  = Installer::table( 'devices' );
		$ok = $wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- the plugin's own devices table, read fresh on every check.
			$t,
			array(
				'last_seen' => gmdate( 'Y-m-d H:i:s' ),
				'ip'        => Watermark::ip(),
			),
			array( 'token_hash' => $verifier )
		); // phpcs:ignore WordPress.DB
		if ( ! $ok ) {
			// A session from before the plugin was active: count it now.
			$exists = $wpdb->get_var( $wpdb->prepare( "SELECT id FROM {$t} WHERE token_hash = %s", $verifier ) ); // phpcs:ignore WordPress.DB
			if ( ! $exists ) {
				$this->record( get_current_user_id(), $verifier );
			}
		}
		update_user_meta( get_current_user_id(), '_yalla_seen', array( $verifier, time() ) );
	}

	public function on_logout() {
		$token = wp_get_session_token();
		if ( $token ) {
			global $wpdb;
			$wpdb->delete( Installer::table( 'devices' ), array( 'token_hash' => hash( 'sha256', $token ) ) ); // phpcs:ignore WordPress.DB
		}
	}

	/** Message for a browser that was signed out because of the limit. */
	public function eviction_notice() {
		$key = $this->browser_key();
		if ( ! $key ) {
			return '';
		}
		$why = get_transient( 'yalla_evicted_' . substr( $key, 0, 32 ) );
		if ( ! $why ) {
			return '';
		}
		delete_transient( 'yalla_evicted_' . substr( $key, 0, 32 ) );
		return in_array( $why, array( 'reset', 'admin' ), true )
			? __( 'You were signed out by the academy. Sign in again to continue.', 'yalla-lms' )
			: __( 'You were signed out because your account was used on another device.', 'yalla-lms' );
	}

	/* ------------------------------------------------------ sharing alerts */

	/** Counts distinct networks a student signs in from in 24 hours. */
	private function note_ip( $user_id ) {
		$ip          = Watermark::ip();
		$net         = preg_replace( '/\.\d+$/', '', $ip ); // same /24 counts once.
		$k           = 'yalla_nets_' . $user_id;
		$set         = get_transient( $k );
		$set         = is_array( $set ) ? $set : array();
		$set[ $net ] = time();
		set_transient( $k, $set, DAY_IN_SECONDS );
		if ( count( $set ) >= (int) apply_filters( 'yalla_lms_shared_networks', 4 ) ) {
			$this->alert( get_userdata( $user_id ), 'networks', count( $set ) );
		}
	}

	/** Counts sign-outs or refusals caused by the limit in 24 hours. */
	private function note_pressure( $user, $kind ) {
		if ( ! $user ) {
			return;
		}
		$k = 'yalla_press_' . $user->ID;
		$n = (int) get_transient( $k ) + 1;
		set_transient( $k, $n, DAY_IN_SECONDS );
		if ( $n >= (int) apply_filters( 'yalla_lms_shared_pressure', 3 ) ) {
			$this->alert( $user, $kind, $n );
		}
	}

	/** Why an account looks shared, in the current language. */
	private static function why_text( $kind, $count ) {
		return 'networks' === $kind
			/* translators: %d: count */
			? sprintf( __( 'signed in from %d different networks in 24 hours', 'yalla-lms' ), $count )
			/* translators: %d: count */
			: sprintf( __( 'hit the device limit %d times in 24 hours', 'yalla-lms' ), $count );
	}

	/** Logs a possible shared account and emails the admin (once a day per student). */
	private function alert( $user, $kind, $count ) {
		if ( ! $user || ! $this->settings->enabled( 'protection.alert_me_about_shared_accounts' ) ) {
			return;
		}
		$once = 'yalla_shared_alerted_' . $user->ID;
		if ( get_transient( $once ) ) {
			return;
		}
		set_transient( $once, 1, DAY_IN_SECONDS );
		$why = self::why_text( $kind, $count );

		global $wpdb;
		$wpdb->insert( // phpcs:ignore WordPress.DB
			Installer::table( 'auth_log' ),
			array(
				'created_at'     => gmdate( 'Y-m-d H:i:s' ),
				'event'          => 'shared_account',
				'channel'        => $kind,
				'target_masked'  => '',
				'user_id'        => $user->ID,
				'ip'             => Watermark::ip(),
				'ok'             => 0,
				'http_status'    => 0,
				'provider_error' => '',
				'explanation'    => $why,
			)
		);
		do_action( 'yalla_lms_shared_account_suspected', $user, $kind, $count );
		$to = get_option( 'admin_email' );
		if ( is_email( $to ) ) {
			// In the admin's language, not the student's.
			\YallaLMS\Core\Emails::as_recipient(
				$to,
				function () use ( $to, $user, $kind, $count ) {
					return \YallaLMS\Core\Mailer::send(
						$to,
						/* translators: %s: student name */
						sprintf( __( 'Possible shared account: %s', 'yalla-lms' ), $user->display_name ),
						/* translators: 1: student, 2: reason, 3: link */
						sprintf( __( "%1\$s %2\$s.\n\nThis can mean the account is being shared. You can review the student's devices and reset them from Yalla Admin:\n%3\$s", 'yalla-lms' ), $user->display_name, self::why_text( $kind, $count ), admin_url( 'admin.php?page=yalla&view=students&user=' . $user->ID ) )
					);
				}
			);
		}
	}

	/** "Chrome on Windows" style label. */
	public static function label( $ua ) {
		$b = 'Browser';
		foreach ( array(
			'Edg/'           => 'Edge',
			'OPR/'           => 'Opera',
			'SamsungBrowser' => 'Samsung Internet',
			'Chrome/'        => 'Chrome',
			'Firefox/'       => 'Firefox',
			'Safari/'        => 'Safari',
			'YallaApp'       => 'Yallapp',
		) as $needle => $name ) {
			if ( false !== strpos( $ua, $needle ) ) {
				$b = $name;
				break;
			}
		}
		$o = '';
		foreach ( array(
			'iPhone'   => 'iPhone',
			'iPad'     => 'iPad',
			'Android'  => 'Android',
			'Windows'  => 'Windows',
			'Mac OS X' => 'Mac',
			'Linux'    => 'Linux',
		) as $needle => $name ) {
			if ( false !== strpos( $ua, $needle ) ) {
				$o = $name;
				break;
			}
		}
		/* translators: 1: browser, 2: system */
		return $o ? sprintf( __( '%1$s on %2$s', 'yalla-lms' ), $b, $o ) : $b;
	}
}
