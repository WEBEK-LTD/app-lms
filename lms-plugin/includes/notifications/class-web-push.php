<?php
/**
 * Settings › Notifications › Browser Push Notifications: standard Web Push
 * (RFC 8030 / 8291 / 8292) without a third-party service.
 *
 * - VAPID keys are made once (P-256) and kept in an option; the private key is
 *   sealed with the site's salts and never leaves the server.
 * - The service worker is served from the site root: /?yalla-sw=1 (scope "/").
 * - Students turn notifications on with a button in their dashboard; the browser
 *   subscription is saved per person (Store::subscribe).
 * - Each on-site notification is also pushed to that person's browsers, encrypted
 *   with aes128gcm (Push_Crypto) and signed with a VAPID JWT (ES256).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Notifications;

use YallaLMS\Protection\Secret_Box;

defined( 'ABSPATH' ) || exit;

final class Web_Push {

	const KEYS  = 'yalla_lms_vapid';
	const QUERY = 'yalla-sw';
	const HOOK  = 'yalla_lms_web_push';

	/** Push services browsers use; other hosts are refused (no requests to arbitrary addresses). */
	const HOSTS = array( 'fcm.googleapis.com', 'updates.push.services.mozilla.com', 'push.services.mozilla.com', 'web.push.apple.com', 'notify.windows.com' );

	/** Sends made in this request before the rest go to WP-Cron. */
	const INLINE = 5;

	/** @var int */
	private static $inline = 0;

	public function register() {
		add_action( 'init', array( $this, 'service_worker' ), 1 );
		add_action( self::HOOK, array( __CLASS__, 'send_queued' ) );
	}

	public static function on() {
		return (bool) yalla_lms()->settings()->enabled( 'notifications.browser_push_notifications' ) && function_exists( 'openssl_pkey_derive' );
	}

	/**
	 * The VAPID keys, made on first use.
	 *
	 * @return array{public: string, private: string}
	 */
	public static function keys() {
		$k = get_option( self::KEYS );
		if ( is_array( $k ) && ! empty( $k['public'] ) && ! empty( $k['private'] ) ) {
			$pem = Secret_Box::open( $k['private'] );
			if ( '' !== $pem ) {
				return array(
					'public'  => $k['public'],
					'private' => $pem,
				);
			}
		}
		$new = Push_Crypto::new_keys();
		if ( '' === $new['private'] ) {
			return array(
				'public'  => '',
				'private' => '',
			);
		}
		update_option(
			self::KEYS,
			array(
				'public'  => $new['public'],
				'private' => Secret_Box::seal( $new['private'], 20 * YEAR_IN_SECONDS ),
				'created' => time(),
			),
			false
		);
		return $new;
	}

	public static function public_key() {
		return self::keys()['public'];
	}

	public static function sw_url() {
		return add_query_arg( self::QUERY, '1', home_url( '/' ) );
	}

	/** Whether a subscription endpoint belongs to a known push service. */
	public static function allowed_endpoint( $url ) {
		$p = wp_parse_url( (string) $url );
		if ( empty( $p['host'] ) || 'https' !== ( $p['scheme'] ?? '' ) ) {
			return false;
		}
		$host = strtolower( $p['host'] );
		/**
		 * Filters the push service hosts subscriptions may point to.
		 *
		 * @param string[] $hosts Hosts; a sub-domain of one matches too.
		 */
		foreach ( (array) apply_filters( 'yalla_lms_push_hosts', self::HOSTS ) as $h ) {
			$h = strtolower( (string) $h );
			if ( $host === $h || substr( $host, -strlen( '.' . $h ) ) === '.' . $h ) {
				return true;
			}
		}
		return false;
	}

	/** The service worker script, at the site root so its scope is the whole site. */
	public function service_worker() {
		if ( ! isset( $_GET[ self::QUERY ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			return;
		}
		nocache_headers();
		header( 'Content-Type: application/javascript; charset=utf-8' );
		header( 'Service-Worker-Allowed: /' );
		header( 'X-Content-Type-Options: nosniff' );
		echo file_get_contents( YALLA_LMS_DIR . 'assets/js/push-sw.js' ); // phpcs:ignore WordPress.Security.EscapeOutput,WordPress.WP.AlternativeFunctions -- static script file.
		exit;
	}

	/**
	 * Pushes one stored notification to its person's browsers (inline for the first
	 * few in a request, the rest through WP-Cron).
	 *
	 * @param int $notification_id Row of Store.
	 */
	public static function queue( $notification_id ) {
		if ( ++self::$inline <= self::INLINE ) {
			self::send_queued( $notification_id );
			return;
		}
		wp_schedule_single_event( time(), self::HOOK, array( (int) $notification_id ) );
	}

	/** Cron and inline: sends one notification. */
	public static function send_queued( $notification_id ) {
		global $wpdb;
		$r = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . Store::table() . ' WHERE id = %d', $notification_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		if ( ! $r || ! self::on() ) {
			return 0;
		}
		$icon = get_site_icon_url( 192 );
		return self::send_to_user(
			(int) $r['user_id'],
			array(
				'title' => (string) $r['title'],
				'body'  => mb_substr( (string) $r['body'], 0, 300 ),
				'url'   => (string) $r['url'],
				'tag'   => 'yl-' . (int) $r['id'],
				'icon'  => $icon ? $icon : '',
				'dir'   => is_rtl() ? 'rtl' : 'ltr',
			)
		);
	}

	/**
	 * Sends a message to every browser a person turned notifications on in.
	 *
	 * @param int   $user_id Person.
	 * @param array $message title, body, url, tag, icon, dir.
	 * @return int Browsers that accepted it.
	 */
	public static function send_to_user( $user_id, array $message ) {
		$subs = Store::subscriptions( $user_id );
		if ( ! $subs ) {
			return 0;
		}
		$keys = self::keys();
		if ( '' === $keys['private'] ) {
			return 0;
		}
		$payload = (string) wp_json_encode( $message, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
		/**
		 * Filters the VAPID contact (mailto: or https:) push services can reach the site owner at.
		 *
		 * @param string $subject Contact.
		 */
		$subject = (string) apply_filters( 'yalla_lms_vapid_subject', is_email( get_option( 'admin_email' ) ) ? 'mailto:' . get_option( 'admin_email' ) : home_url( '/' ) );
		$sent    = 0;
		foreach ( $subs as $s ) {
			if ( ! self::allowed_endpoint( $s['endpoint'] ) ) {
				Store::sub_delete( (int) $s['id'] );
				continue;
			}
			$body = Push_Crypto::encrypt( $payload, $s['p256dh'], $s['auth'] );
			$jwt  = Push_Crypto::vapid_jwt( $s['endpoint'], $subject, $keys['private'], time() );
			if ( null === $body || '' === $jwt ) {
				Store::sub_done( (int) $s['id'], false );
				continue;
			}
			$res  = wp_remote_post(
				$s['endpoint'],
				array(
					'timeout' => 6,
					'headers' => array(
						'Content-Type'     => 'application/octet-stream',
						'Content-Encoding' => 'aes128gcm',
						'TTL'              => '86400',
						'Urgency'          => 'normal',
						'Authorization'    => 'vapid t=' . $jwt . ', k=' . $keys['public'],
					),
					'body'    => $body,
				)
			);
			$code = is_wp_error( $res ) ? 0 : (int) wp_remote_retrieve_response_code( $res );
			if ( $code >= 200 && $code < 300 ) {
				++$sent;
				Store::sub_done( (int) $s['id'], true );
			} elseif ( in_array( $code, array( 404, 410 ), true ) ) {
				// The browser unsubscribed or the subscription expired.
				Store::sub_delete( (int) $s['id'] );
			} else {
				Store::sub_done( (int) $s['id'], false );
			}
		}
		return $sent;
	}
}
