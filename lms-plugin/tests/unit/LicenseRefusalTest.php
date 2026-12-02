<?php
/**
 * Only Yallapp's own answer closes a site. Every refusal without Yallapp's
 * JSON "code" (an HTML 404 from a proxy or CDN, an empty 404, a JSON 404
 * without "code", and any other non-2xx without one) is Yallapp being away:
 * an active licence stays active, in Yalla LMS and in the Yalla theme. Each
 * case goes through the real check() with only the HTTP call stubbed.
 *
 * @package YallaLMS
 */

// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals, Universal.Files.SeparateFunctionsFromOO -- test doubles of WordPress functions.

use PHPUnit\Framework\TestCase;
use YallaLMS\License\License_Client;

final class LicenseRefusalTest extends TestCase {

	const KEY = 'YLMS-AB12-CD34-EF56';

	public static function setUpBeforeClass(): void {
		$GLOBALS['yalla_test_options']  = array();
		$GLOBALS['yalla_test_response'] = null;
		if ( ! class_exists( 'WP_Error' ) ) {
			eval( 'class WP_Error { public $code; public function __construct( $code = "", $message = "", $data = "" ) { $this->code = $code; } public function get_error_code() { return $this->code; } }' ); // phpcs:ignore Squiz.PHP.Eval.Discouraged -- a test double only when WordPress's is absent.
		}
		$stubs = array(
			'is_wp_error'                     => 'return $a[0] instanceof WP_Error;',
			'__'                              => 'return $a[0];',
			'sanitize_key'                    => 'return preg_replace( "/[^a-z0-9_\\-]/", "", strtolower( (string) $a[0] ) );',
			'sanitize_text_field'             => 'return trim( strip_tags( (string) $a[0] ) );',
			'untrailingslashit'               => 'return rtrim( (string) $a[0], "/\\\\" );',
			'home_url'                        => 'return "https://academy.example.com" . ( isset( $a[0] ) ? $a[0] : "" );',
			'get_bloginfo'                    => 'return "6.7";',
			'wp_json_encode'                  => 'return json_encode( $a[0] );',
			'do_action'                       => 'return null;',
			'delete_transient'                => 'return true;',
			'get_option'                      => '$o = $GLOBALS["yalla_test_options"]; if ( array_key_exists( $a[0], $o ) ) { return $o[ $a[0] ]; } return "stylesheet" === $a[0] ? "yalla" : ( isset( $a[1] ) ? $a[1] : false );',
			'update_option'                   => '$GLOBALS["yalla_test_options"][ $a[0] ] = $a[1]; return true;',
			'wp_remote_request'               => 'return $GLOBALS["yalla_test_response"];',
			'wp_remote_retrieve_response_code' => 'return $a[0]["response"]["code"];',
			'wp_remote_retrieve_body'         => 'return $a[0]["body"];',
		);
		foreach ( $stubs as $name => $body ) {
			if ( ! function_exists( $name ) ) {
				eval( "function $name( ...\$a ) { $body }" ); // phpcs:ignore Squiz.PHP.Eval.Discouraged -- test doubles of WordPress functions.
			}
		}
		if ( ! defined( 'YALLA_THEME_VERSION' ) ) {
			define( 'YALLA_THEME_VERSION', '0.0.0-test' );
		}
		foreach ( array( 'lms-theme', 'yalla-theme' ) as $folder ) {
			$dir = dirname( YALLA_LMS_DIR ) . '/' . $folder . '/';
			if ( is_readable( $dir . 'inc/license.php' ) ) {
				require_once __DIR__ . '/theme-stubs.php';
				if ( ! function_exists( 'yalla_theme_lic_classify' ) ) {
					require_once $dir . 'inc/license.php';
				}
				break;
			}
		}
	}

	/**
	 * Every refusal that doesn't carry Yallapp's own JSON "code".
	 *
	 * @return array<string, array{int, string}>
	 */
	public static function refusals_without_a_code(): array {
		$html = '<!doctype html><html><head><title>404 Not Found</title></head><body><h1>Not Found</h1><hr>LiteSpeed</body></html>';
		$out  = array(
			'HTML 404'              => array( 404, $html ),
			'empty 404'             => array( 404, '' ),
			'JSON 404 without code' => array( 404, '{"message":"Not Found"}' ),
			'JSON 404 null code'    => array( 404, '{"code":null,"error":"not_found"}' ),
			'JSON 404 list'         => array( 404, '["license_not_found"]' ),
		);
		foreach ( array( 301, 302, 400, 401, 403, 405, 408, 409, 410, 418, 422, 429, 451, 500, 502, 503, 504 ) as $status ) {
			$out[ "HTML $status" ]              = array( $status, $html );
			$out[ "empty $status" ]             = array( $status, '' );
			$out[ "JSON $status without code" ] = array( $status, '{"error":"Forbidden"}' );
		}
		return $out;
	}

	private function answer( $status, $body ) {
		$GLOBALS['yalla_test_response'] = array(
			'response' => array( 'code' => $status ),
			'body'     => $body,
		);
	}

	private function active( $option, array $extra = array() ) {
		$GLOBALS['yalla_test_options'][ $option ] = array_merge(
			array(
				'status'     => 'active',
				'products'   => array( 'yalla_lms', 'yalla_theme' ),
				'source'     => 'purchase',
				'site_url'   => home_url( '/' ),
				'checked_at' => time() - 3600,
			),
			$extra
		);
	}

	private function plugin(): License_Client {
		$GLOBALS['yalla_test_options'] = array( License_Client::KEY_OPTION => self::KEY );
		$this->active( License_Client::OPTION );
		return ( new ReflectionClass( License_Client::class ) )->newInstanceWithoutConstructor();
	}

	/**
	 * Yalla LMS: an active licence stays active through each refusal without a code.
	 *
	 * @dataProvider refusals_without_a_code
	 */
	public function test_plugin_keeps_an_active_licence( int $status, string $body ) {
		$client = $this->plugin();
		$this->answer( $status, $body );
		$result = $client->check();
		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertNotContains( $result->get_error_code(), array( 'license_not_found', 'license_in_use', 'license_not_for_site' ) );
		$this->assertSame( 'active', $client->status()['status'] );
	}

	/**
	 * The Yalla theme: an active licence stays licensed and the site stays open through each refusal without a code.
	 *
	 * @dataProvider refusals_without_a_code
	 */
	public function test_theme_keeps_an_active_licence_and_the_site_open( int $status, string $body ) {
		$this->theme();
		$GLOBALS['yalla_test_options'] = array( YALLA_THEME_LIC_KEY => self::KEY );
		$this->active( YALLA_THEME_LIC_STATUS );
		$this->answer( $status, $body );
		$result = yalla_theme_lic_check();
		$this->assertInstanceOf( WP_Error::class, $result );
		$this->assertSame( 'transient', yalla_theme_lic_classify( $result ) );
		$this->assertSame( 'active', yalla_theme_lic_status()['status'] );
		$this->assertContains( yalla_theme_lic_state(), array( 'active', 'grace' ) );
		$this->assertTrue( yalla_theme_lic_site_open() );
	}

	/** Yallapp's own answer still closes: a 404 or 403 naming the refusal is explicit on both sides. */
	public function test_a_named_refusal_is_still_explicit() {
		$call = new ReflectionMethod( License_Client::class, 'call' );
		$call->setAccessible( true );
		$client = $this->plugin();
		foreach ( array(
			array( 404, 'license_not_found' ),
			array( 403, 'license_not_for_site' ),
			array( 403, 'license_in_use' ),
		) as list( $status, $code ) ) {
			$this->answer( $status, wp_json_encode( array( 'code' => $code, 'message' => 'No.' ) ) );
			$this->assertSame( $code, $call->invoke( $client, 'POST', '/licenses/check' )->get_error_code() );
			if ( function_exists( 'yalla_theme_lic_call' ) ) {
				$this->assertSame( 'explicit', yalla_theme_lic_classify( yalla_theme_lic_call( 'POST', '/licenses/check' ) ), "$status $code" );
			}
		}
	}

	private function theme() {
		if ( ! function_exists( 'yalla_theme_lic_check' ) ) {
			$this->markTestSkipped( 'The Yalla theme is not next to the plugin.' );
		}
	}
}
