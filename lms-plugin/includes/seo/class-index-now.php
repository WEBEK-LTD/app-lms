<?php
/**
 * Yalla SEO instant indexing: when a page is published, changed or removed,
 * its address goes at once to IndexNow (Bing, Yandex, Seznam, Naver, Yep;
 * Yahoo and DuckDuckGo read Bing's index) and, with a token, to Baidu. The
 * IndexNow key file is served at /{key}.txt. A short log keeps what was sent.
 *
 * Google takes no pings: it reads the sitemap (listed in robots.txt) and the
 * address in Google Search Console.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Index_Now {

	/** @var string[] Addresses to send at the end of the request. */
	private static $queue = array();

	public function register() {
		add_action( 'parse_request', array( $this, 'key_file' ), 0 );
		add_action( 'transition_post_status', array( $this, 'queue' ), 10, 3 );
		add_action( 'shutdown', array( $this, 'flush' ) );
	}

	/** @return string The IndexNow key (made on first use). */
	public static function key() {
		$key = (string) get_option( Seo::KEY );
		if ( ! preg_match( '/^[A-Za-z0-9-]{8,128}$/', $key ) ) {
			$key = wp_generate_password( 32, false, false );
			update_option( Seo::KEY, $key, true );
		}
		return $key;
	}

	/** Makes a new key (the old file stops answering). */
	public static function new_key() {
		delete_option( Seo::KEY );
		return self::key();
	}

	/**
	 * Baidu's push address for a token, always over HTTPS; '' when the token is not one.
	 *
	 * @param string $token Baidu token (Settings › Yalla SEO).
	 * @return string
	 */
	public static function baidu_url( $token ) {
		$token = trim( (string) $token );
		if ( ! preg_match( '/^[A-Za-z0-9]{8,64}$/', $token ) ) {
			return '';
		}
		return 'https://data.zz.baidu.com/urls?site=' . rawurlencode( home_url() ) . '&token=' . rawurlencode( $token );
	}

	/** Serves /{key}.txt. */
	public function key_file() {
		$key = (string) get_option( Seo::KEY );
		if ( '' === $key ) {
			return;
		}
		$path = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ), PHP_URL_PATH ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$home = rtrim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );
		if ( $home . '/' . $key . '.txt' === $path ) {
			status_header( 200 );
			header( 'Content-Type: text/plain; charset=UTF-8' );
			header( 'X-Robots-Tag: noindex' );
			echo esc_html( $key );
			exit;
		}
	}

	/**
	 * Adds a line to the log (60 most recent).
	 *
	 * @param string $what   Address or note.
	 * @param string $engine Engine.
	 * @param string $code   Answer.
	 */
	public static function log( $what, $engine, $code ) {
		$log = get_option( Seo::LOG, array() );
		$log = is_array( $log ) ? $log : array();
		array_unshift(
			$log,
			array(
				'url'    => (string) $what,
				'engine' => (string) $engine,
				'code'   => (string) $code,
				'time'   => time(),
			)
		);
		update_option( Seo::LOG, array_slice( $log, 0, 60 ), false );
	}

	/**
	 * Sends addresses now.
	 *
	 * @param string[] $urls Addresses.
	 * @return array<string, string> Engine => answer.
	 */
	public static function submit( array $urls ) {
		$urls = array_values( array_unique( array_filter( array_map( 'esc_url_raw', $urls ) ) ) );
		if ( ! $urls || ! Seo::site_public() ) {
			return array();
		}
		$out  = array();
		$host = (string) wp_parse_url( home_url(), PHP_URL_HOST );
		if ( Seo::opt( 'indexnow' ) ) {
			$key             = self::key();
			$resp            = wp_remote_post(
				'https://api.indexnow.org/indexnow',
				array(
					'timeout' => 8,
					'headers' => array( 'Content-Type' => 'application/json; charset=utf-8' ),
					'body'    => wp_json_encode(
						array(
							'host'        => $host,
							'key'         => $key,
							'keyLocation' => home_url( '/' . $key . '.txt' ),
							'urlList'     => array_slice( $urls, 0, 10000 ),
						)
					),
				)
			);
			$code            = is_wp_error( $resp ) ? $resp->get_error_message() : (string) wp_remote_retrieve_response_code( $resp );
			$out['IndexNow'] = $code;
			foreach ( array_slice( $urls, 0, 20 ) as $u ) {
				self::log( $u, 'IndexNow', $code );
			}
			if ( count( $urls ) > 20 ) {
				/* translators: %d: number of addresses */
				self::log( sprintf( __( '%d more addresses', 'yalla-lms' ), count( $urls ) - 20 ), 'IndexNow', $code );
			}
		}
		$baidu = self::baidu_url( (string) Seo::opt( 'baidu_token' ) );
		if ( '' !== $baidu ) {
			// HTTPS only: a connection that fails is logged as failed, and the token is never sent in clear.
			$resp         = wp_remote_post(
				$baidu,
				array(
					'timeout' => 8,
					'headers' => array( 'Content-Type' => 'text/plain' ),
					'body'    => implode( "\n", array_slice( $urls, 0, 2000 ) ),
				)
			);
			$code         = is_wp_error( $resp ) ? $resp->get_error_message() : (string) wp_remote_retrieve_response_code( $resp );
			$out['Baidu'] = $code;
			/* translators: %d: number of addresses */
			self::log( sprintf( _n( '%d address', '%d addresses', count( $urls ), 'yalla-lms' ), count( $urls ) ), 'Baidu', $code );
		}
		return $out;
	}

	/**
	 * Queues a page that was published, changed or removed.
	 *
	 * @param string   $new_status New status.
	 * @param string   $old_status Old status.
	 * @param \WP_Post $post Post.
	 */
	public function queue( $new_status, $old_status, $post ) {
		$new = $new_status;
		$old = $old_status;
		if ( 'publish' === $new || 'publish' === $old ) {
			delete_transient( 'yalla_lms_seo_llms' );
		}
		if ( wp_is_post_revision( $post ) || wp_is_post_autosave( $post ) || ! Seo::opt( 'indexnow' ) ) {
			return;
		}
		if ( ! in_array( $post->post_type, Seo::post_types(), true ) || '1' === Meta::get( $post->ID, 'noindex', true ) ) {
			return;
		}
		$send = ( 'publish' === $new && 'publish' !== $old && Seo::opt( 'indexnow_publish' ) )
			|| ( 'publish' === $new && 'publish' === $old && Seo::opt( 'indexnow_update' ) )
			|| ( 'publish' === $old && 'publish' !== $new && Seo::opt( 'indexnow_delete' ) );
		if ( $send ) {
			$url = get_permalink( $post );
			if ( $url ) {
				self::$queue[] = (string) $url;
			}
		}
	}

	/** Sends the queue once, after the page was sent to the browser. */
	public function flush() {
		if ( ! self::$queue ) {
			return;
		}
		$urls        = array_values( array_unique( self::$queue ) );
		self::$queue = array();
		// Several saves of one page within a minute (the block editor saves twice) send it once.
		$fresh = array();
		foreach ( $urls as $u ) {
			$k = 'yalla_lms_seo_in_' . md5( $u );
			if ( ! get_transient( $k ) ) {
				set_transient( $k, 1, MINUTE_IN_SECONDS );
				$fresh[] = $u;
			}
		}
		if ( ! $fresh ) {
			return;
		}
		if ( function_exists( 'fastcgi_finish_request' ) ) {
			fastcgi_finish_request();
		}
		self::submit( $fresh );
	}

	/**
	 * Addresses sent in the last days.
	 *
	 * @param int $days Days.
	 * @return int
	 */
	public static function sent_since( $days = 7 ) {
		$n = 0;
		foreach ( (array) get_option( Seo::LOG, array() ) as $row ) {
			if ( isset( $row['time'], $row['engine'] ) && 'IndexNow' === $row['engine'] && (int) $row['time'] > time() - $days * DAY_IN_SECONDS ) {
				++$n;
			}
		}
		return $n;
	}
}
