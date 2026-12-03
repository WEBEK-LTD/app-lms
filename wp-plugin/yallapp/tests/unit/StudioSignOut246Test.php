<?php
/**
 * 246 Studio's Sign out element (167) reaches the app with its action: the app asks
 * first, then signs the person out, and over the account screen it knows the element
 * is the account's own Sign out (one, at the account's end, not a second over it).
 * And every action Studio offers is one the plugin serves, so a new one is never
 * dropped silently again.
 *
 * @package Yallapp
 */

use PHPUnit\Framework\TestCase;
use Yallapp\Pages\Block_Resolver;
use Yallapp\Plugin;

class StudioSignOut246Test extends TestCase {

	/**
	 * A resolver without the WordPress plugin around it.
	 *
	 * @return Block_Resolver
	 */
	private function resolver() {
		$plugin = ( new ReflectionClass( Plugin::class ) )->newInstanceWithoutConstructor();
		return new Block_Resolver( $plugin );
	}

	public function test_serves_the_sign_out_action() {
		$this->assertSame( array( 'type' => 'sign_out' ), $this->resolver()->action( array( 'type' => 'sign_out' ) ) );
	}

	public function test_serves_the_account_page_sign_out_button_with_its_action() {
		$page  = $this->resolver()->studio(
			array(
				'screen' => 'account',
				'body'   => array(
					'id'       => 'root',
					'type'     => 'column',
					'children' => array(
						array(
							'id'         => 'out',
							'type'       => 'button',
							'name'       => 'Sign out',
							'text'       => 'Sign out',
							'action'     => array( 'type' => 'sign_out' ),
							'visibility' => 'signed_in',
						),
					),
				),
			),
			'android',
			0,
			'en'
		);
		$nodes = $page['body']['children'];
		$this->assertCount( 1, $nodes );
		$this->assertSame( array( 'type' => 'sign_out' ), $nodes[0]['action'] ?? null );
	}

	public function test_knows_every_action_studio_offers() {
		$types = dirname( __DIR__, 4 ) . '/platform/web/src/lib/pages/types.ts';
		if ( ! is_readable( $types ) ) {
			$this->markTestSkipped( 'The platform is not checked out next to the plugin.' );
		}
		$this->assertSame( 1, preg_match( '/export const ACTION_TYPES = \[([^\]]*)\]/', (string) file_get_contents( $types ), $m ) );
		preg_match_all( '/"([a-z_]+)"/', $m[1], $names );
		$this->assertNotEmpty( $names[1] );
		$source = (string) file_get_contents( dirname( __DIR__, 2 ) . '/includes/pages/class-block-resolver.php' );
		foreach ( $names[1] as $name ) {
			$this->assertStringContainsString( "'" . $name . "' === \$type", $source, "Studio's action \"$name\" is not served by the plugin." );
		}
	}

	public function test_still_drops_an_unknown_action() {
		$this->assertNull( $this->resolver()->action( array( 'type' => 'delete_everything' ) ) );
	}
}
