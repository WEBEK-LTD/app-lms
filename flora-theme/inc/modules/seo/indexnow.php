<?php
/**
 * IndexNow: when a product, page or post is published, changed or removed,
 * its addresses in every language go at once to IndexNow (Bing, Yandex,
 * Seznam, Naver, Yep). The key file is served at /{key}.txt. Google takes
 * no pings: it reads the sitemap listed in robots.txt.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/** @var string[] Addresses to send at the end of the request. */
$GLOBALS['yf_seo_indexnow_queue'] = array();

/**
 * The IndexNow key (made on first use).
 *
 * @return string
 */
function yf_seo_indexnow_key() {
	$key = (string) get_option( 'yf_seo_indexnow_key' );
	if ( ! preg_match( '/^[A-Za-z0-9-]{8,128}$/', $key ) ) {
		$key = wp_generate_password( 32, false, false );
		update_option( 'yf_seo_indexnow_key', $key, true );
	}
	return $key;
}

/**
 * Makes a new key (the old file stops answering).
 *
 * @return string
 */
function yf_seo_indexnow_new_key() {
	delete_option( 'yf_seo_indexnow_key' );
	return yf_seo_indexnow_key();
}

/**
 * Serves /{key}.txt.
 */
function yf_seo_indexnow_key_file() {
	if ( is_admin() || ! isset( $_SERVER['REQUEST_URI'] ) ) {
		return;
	}
	$key = (string) get_option( 'yf_seo_indexnow_key' );
	if ( '' === $key || '/' . $key . '.txt' !== yf_seo_request_path() ) {
		return;
	}
	status_header( 200 );
	header( 'Content-Type: text/plain; charset=UTF-8' );
	header( 'X-Robots-Tag: noindex', true );
	echo esc_html( $key );
	exit;
}

/**
 * Keeps a short log (50 most recent).
 *
 * @param string $what Address or note.
 * @param string $code Answer.
 */
function yf_seo_indexnow_log( $what, $code ) {
	$log = get_option( 'yf_seo_indexnow_log', array() );
	$log = is_array( $log ) ? $log : array();
	array_unshift(
		$log,
		array(
			'url'  => (string) $what,
			'code' => (string) $code,
			'time' => time(),
		)
	);
	update_option( 'yf_seo_indexnow_log', array_slice( $log, 0, 50 ), false );
}

/**
 * Sends addresses now.
 *
 * @param string[] $urls Addresses.
 * @return string Answer code or error ('' when nothing was sent).
 */
function yf_seo_indexnow_submit( array $urls ) {
	$host = (string) wp_parse_url( home_url(), PHP_URL_HOST );
	$urls = array_values(
		array_unique(
			array_filter(
				array_map( 'esc_url_raw', $urls ),
				function ( $u ) use ( $host ) {
					return '' !== $u && (string) wp_parse_url( $u, PHP_URL_HOST ) === $host;
				}
			)
		)
	);
	// Search engines can't reach a local or development site: don't ping them.
	$local = in_array( wp_get_environment_type(), array( 'local', 'development' ), true ) || in_array( $host, array( 'localhost', '127.0.0.1', '::1' ), true ) || (bool) preg_match( '/\.(test|local|localhost|invalid|example)$/', $host );
	if ( ! $urls || ! yf_seo_public() || $local ) {
		return '';
	}
	$key  = yf_seo_indexnow_key();
	$resp = wp_remote_post(
		'https://api.indexnow.org/indexnow',
		array(
			'timeout' => 8,
			'headers' => array( 'Content-Type' => 'application/json; charset=utf-8' ),
			'body'    => wp_json_encode(
				array(
					'host'        => $host,
					'key'         => $key,
					'keyLocation' => yf_seo_lang_url( home_url( '/' . $key . '.txt' ), yf_default_lang() ),
					'urlList'     => array_slice( $urls, 0, 10000 ),
				)
			),
		)
	);
	$code = is_wp_error( $resp ) ? $resp->get_error_message() : (string) wp_remote_retrieve_response_code( $resp );
	foreach ( array_slice( $urls, 0, 10 ) as $u ) {
		yf_seo_indexnow_log( $u, $code );
	}
	if ( count( $urls ) > 10 ) {
		/* translators: %d: number of addresses */
		yf_seo_indexnow_log( sprintf( __( '%d more addresses', 'yalla-flora' ), count( $urls ) - 10 ), $code );
	}
	return $code;
}

/**
 * Queues a post that was published, changed or removed.
 *
 * @param string  $new_status New status.
 * @param string  $old_status Old status.
 * @param WP_Post $post       Post.
 */
function yf_seo_indexnow_queue( $new_status, $old_status, $post ) {
	if ( ! $post instanceof WP_Post || wp_is_post_revision( $post ) || wp_is_post_autosave( $post ) ) {
		return;
	}
	if ( 'publish' !== $new_status && 'publish' !== $old_status ) {
		return;
	}
	if ( ! in_array( $post->post_type, array_keys( yf_seo_sitemap_types() ), true ) || in_array( (int) $post->ID, yf_seo_private_pages(), true ) || '' !== $post->post_password ) {
		return;
	}
	foreach ( yf_seo_langs() as $lang ) {
		if ( yf_seo_translated( $post, $lang ) && ! yf_seo_obj_flag( $post, 'noindex', $lang ) ) {
			$GLOBALS['yf_seo_indexnow_queue'][] = yf_seo_post_url( $post, $lang );
		}
	}
}

/**
 * Sends the queue once, after the page was sent to the browser.
 */
function yf_seo_indexnow_flush() {
	$urls = array_values( array_unique( array_filter( $GLOBALS['yf_seo_indexnow_queue'] ) ) );
	if ( ! $urls ) {
		return;
	}
	$GLOBALS['yf_seo_indexnow_queue'] = array();
	// The block editor saves twice: send an address once a minute at most.
	$fresh = array();
	foreach ( $urls as $u ) {
		$k = 'yf_seo_in_' . md5( $u );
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
	yf_seo_indexnow_submit( $fresh );
}

add_action(
	'after_setup_theme',
	function () {
		if ( ! yf_seo_on() || ! yf_opt( 'seo.indexnow', true ) ) {
			return;
		}
		add_action( 'wp_loaded', 'yf_seo_indexnow_key_file', 1 );
		add_action( 'transition_post_status', 'yf_seo_indexnow_queue', 20, 3 );
		add_action( 'shutdown', 'yf_seo_indexnow_flush' );
	},
	20
);
