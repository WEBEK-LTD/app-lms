<?php
/**
 * Yalla Editor (in the Yalla theme) on a real WordPress site:
 *
 * - a picture from the media library keeps its address only for someone who
 *   may see the file (a Contributor gets nothing for a file on someone
 *   else's private or draft post);
 * - a layout that Yalla Editor's own save did not write (an import, a copy,
 *   a direct change) is cleaned again before it is shown, and its CSS is
 *   made again from the cleaned layout;
 * - the protected-file shortcodes show a file in a draft only to someone
 *   who may edit that file.
 *
 * YALLA_LMS_WP_LOAD=/path/to/wordpress/wp-load.php vendor/bin/phpunit -c phpunit-contract.xml.dist
 *
 * Skipped without that site, or when the Yalla theme is not active there.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;

final class YallaEditorSecurityTest extends TestCase {

	/**
	 * What the tests made (removed afterwards).
	 *
	 * @var array
	 */
	private static $f = array();

	public static function setUpBeforeClass(): void {
		if ( ! defined( 'YALLA_LMS_CONTRACT_WP' ) || ! function_exists( 'yalla_editor_clean_media' ) ) {
			return;
		}
		$suffix = wp_generate_password( 6, false );
		$admins = get_users(
			array(
				'role'   => 'administrator',
				'number' => 1,
				'fields' => 'ID',
			)
		);

		self::$f['admin']   = (int) $admins[0];
		self::$f['contrib'] = (int) wp_insert_user(
			array(
				'user_login' => 'ye_contrib_' . $suffix,
				'user_pass'  => wp_generate_password( 24 ),
				'user_email' => 'ye_contrib_' . $suffix . '@example.invalid',
				'role'       => 'contributor',
			)
		);
		wp_set_current_user( self::$f['admin'] );
		self::$f['private'] = (int) wp_insert_post(
			array(
				'post_type'   => 'page',
				'post_status' => 'private',
				'post_title'  => 'Course materials',
			)
		);
		self::$f['public']  = (int) wp_insert_post(
			array(
				'post_type'   => 'page',
				'post_status' => 'publish',
				'post_title'  => 'Public page',
			)
		);
		self::$f['secret']  = self::attachment( self::$f['private'], 'secret.png' );
		self::$f['open']    = self::attachment( self::$f['public'], 'open.png' );
		self::$f['page']    = (int) wp_insert_post(
			array(
				'post_type'   => 'page',
				'post_status' => 'publish',
				'post_title'  => 'Imported page',
			)
		);
		self::$f['draft']   = (int) wp_insert_post(
			array(
				'post_type'   => 'post',
				'post_status' => 'draft',
				'post_title'  => 'A Contributor draft',
				'post_author' => self::$f['contrib'],
			)
		);
	}

	private static function attachment( $parent, $name ) {
		return (int) wp_insert_attachment(
			array(
				'post_title'     => $name,
				'post_mime_type' => 'image/png',
				'post_status'    => 'inherit',
				'guid'           => 'https://example.invalid/' . $name,
			),
			'2026/12/' . $name,
			$parent
		);
	}

	public static function tearDownAfterClass(): void {
		if ( ! self::$f ) {
			return;
		}
		wp_set_current_user( self::$f['admin'] );
		foreach ( array( 'secret', 'open' ) as $a ) {
			wp_delete_attachment( self::$f[ $a ], true );
		}
		foreach ( array( 'private', 'public', 'page', 'draft' ) as $p ) {
			wp_delete_post( self::$f[ $p ], true );
		}
		require_once ABSPATH . 'wp-admin/includes/user.php';
		wp_delete_user( self::$f['contrib'] );
		wp_set_current_user( 0 );
	}

	protected function setUp(): void {
		if ( ! self::$f ) {
			$this->markTestSkipped( 'Needs a WordPress site with the Yalla theme active (YALLA_LMS_WP_LOAD).' );
		}
	}

	private function image_page( $id ) {
		return array(
			'els' => array(
				array(
					't' => 'c',
					'c' => array(
						array(
							't' => 'w',
							'w' => 'image',
							's' => array( 'image' => array( 'id' => $id ) ),
						),
					),
				),
			),
		);
	}

	public function test_a_contributor_gets_no_address_for_a_file_they_may_not_see() {
		wp_set_current_user( self::$f['contrib'] );
		$this->assertSame( array(), yalla_editor_clean_media( array( 'id' => self::$f['secret'] ) ) );
		$this->assertSame( array(), yalla_editor_clean_media( array( 'id' => self::$f['secret'], 'url' => 'https://example.invalid/guess.png' ) ), 'A file they may not see is dropped, not swapped for a typed address.' );

		$clean = yalla_editor_clean_data( $this->image_page( self::$f['secret'] ) );
		$this->assertStringNotContainsString( 'secret.png', (string) wp_json_encode( $clean ) );

		$open = yalla_editor_clean_media( array( 'id' => self::$f['open'] ) );
		$this->assertSame( self::$f['open'], $open['id'], 'A file on a public post stays.' );
		$this->assertStringContainsString( 'open.png', $open['url'] );
	}

	public function test_someone_who_may_see_the_file_keeps_it() {
		wp_set_current_user( self::$f['admin'] );
		$m = yalla_editor_clean_media( array( 'id' => self::$f['secret'] ) );
		$this->assertSame( self::$f['secret'], $m['id'] );
		$this->assertStringContainsString( 'secret.png', $m['url'] );
	}

	public function test_a_layout_written_outside_the_editor_is_cleaned_before_it_is_shown() {
		$id   = self::$f['page'];
		$data = array(
			'v'    => 1,
			'els'  => array(
				array(
					'id' => 'aa1',
					't'  => 'c',
					's'  => array(),
					'c'  => array(
						array(
							'id' => 'bb1',
							't'  => 'w',
							'w'  => 'html',
							's'  => array( 'code' => '<p>kept</p><script>alert(1)</script>' ),
						),
						array(
							'id' => 'bb2',
							't'  => 'w',
							'w'  => 'text',
							's'  => array( 'editor' => '<p>words</p><img src="x" onerror="alert(2)">' ),
						),
					),
				),
			),
			'page' => array( 'layout' => 'full' ),
		);
		// As an import or a copy would write it: straight into the meta, with a made-up seal.
		update_post_meta( $id, '_yalla_editor', '1' );
		update_post_meta( $id, '_yalla_editor_data', wp_slash( wp_json_encode( $data ) ) );
		update_post_meta( $id, '_yalla_editor_css', '</style><script>alert(3)</script>' );
		update_post_meta( $id, '_yalla_editor_sig', 'u:' . str_repeat( 'a', 64 ) );

		// Even for someone who may add any markup.
		wp_set_current_user( self::$f['admin'] );
		$this->assertSame( '', yalla_editor_trust( $id ) );
		$html = yalla_editor_content_for( $id );
		$this->assertStringContainsString( 'kept', $html );
		$this->assertStringContainsString( 'words', $html );
		$this->assertStringNotContainsString( '<script', $html );
		$this->assertStringNotContainsString( 'onerror', $html );

		$css = yalla_editor_output_css( $id );
		$this->assertStringNotContainsString( '<', $css );
		$this->assertStringNotContainsString( 'alert(3)', $css, 'The CSS is made again from the layout, not taken as stored.' );

		$boot = yalla_editor_output_data( $id );
		$this->assertStringNotContainsString( '<script', (string) wp_json_encode( $boot ), 'The editor opens it cleaned too.' );

		// Saved through Yalla Editor by someone who may add any markup: shown as saved.
		if ( current_user_can( 'unfiltered_html' ) ) {
			$saved = yalla_editor_save( $id, $data );
			$this->assertIsArray( $saved );
			$this->assertSame( 'u', yalla_editor_trust( $id ) );
			$this->assertStringContainsString( '<script>alert(1)</script>', yalla_editor_content_for( $id ) );

			// Changed afterwards outside the editor: no longer trusted.
			update_post_meta( $id, '_yalla_editor_css', 'body{}' );
			$this->assertSame( '', yalla_editor_trust( $id ) );
			$this->assertStringNotContainsString( '<script', yalla_editor_content_for( $id ) );
		}
	}

	public function test_a_draft_shows_another_persons_protected_file_only_to_someone_who_may_edit_it() {
		if ( ! class_exists( '\YallaLMS\Protection\Protection' ) ) {
			$this->markTestSkipped( 'Yalla LMS is not active.' );
		}
		global $post;
		$was  = $post;
		$post = get_post( self::$f['draft'] ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the draft being previewed; restored below.

		wp_set_current_user( self::$f['contrib'] );
		$this->assertFalse( \YallaLMS\Protection\Protection::may_embed( self::$f['secret'] ) );
		$protection = yalla_lms()->protection();
		if ( $protection ) {
			$this->assertSame( '', $protection->shortcode_image( array( 'id' => self::$f['secret'] ) ) );
			$this->assertSame( '', $protection->shortcode_pdf( array( 'id' => self::$f['secret'] ) ) );
		}

		wp_set_current_user( self::$f['admin'] );
		$this->assertTrue( \YallaLMS\Protection\Protection::may_embed( self::$f['secret'] ) );

		$post = get_post( self::$f['public'] ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
		wp_set_current_user( self::$f['contrib'] );
		$this->assertTrue( \YallaLMS\Protection\Protection::may_embed( self::$f['secret'] ), 'A published post was approved by someone allowed to publish.' );

		$post = $was; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
	}
}
