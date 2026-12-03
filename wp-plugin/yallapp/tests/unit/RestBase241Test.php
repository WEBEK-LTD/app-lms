<?php
/**
 * 241 The license check reports where the app reaches the plugin: rest_url( 'yallapp/v1' ), which
 * is the `?rest_route=` form under plain permalinks.
 *
 * @package Yallapp
 */

namespace {

	if ( ! function_exists( 'rest_url' ) ) {
		/**
		 * WordPress's rest_url(), with the permalink structure from a global.
		 *
		 * @param string $path REST path.
		 * @return string
		 */
		function rest_url( $path = '' ) {
			$path = '/' . ltrim( (string) $path, '/' );
			return empty( $GLOBALS['yallapp_test_plain_permalinks'] )
				? 'https://academy.test/wp-json' . $path
				: 'https://academy.test/?rest_route=' . $path;
		}
	}

	use PHPUnit\Framework\TestCase;
	use Yallapp\License\License_Client;

	class RestBase241Test extends TestCase {

		protected function tearDown(): void {
			unset( $GLOBALS['yallapp_test_plain_permalinks'] );
		}

		public function test_the_rest_base_follows_the_permalinks() {
			$this->assertSame( 'https://academy.test/wp-json/yallapp/v1', License_Client::rest_base() );
			$GLOBALS['yallapp_test_plain_permalinks'] = true;
			$this->assertSame( 'https://academy.test/?rest_route=/yallapp/v1', License_Client::rest_base() );
		}
	}
}
