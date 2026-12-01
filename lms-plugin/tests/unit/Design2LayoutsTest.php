<?php
/**
 * Settings › Design (corners, instructor list layouts), › Yalla Admin (menu
 * group order, promo notices, SEO to fix) and lesson comments: pure logic.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Core\Design;
use YallaLMS\Courses\Profiles;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Admin\Cleanup;
use YallaLMS\Admin\Seo_Check;

final class Design2LayoutsTest extends TestCase {

	public function test_corner_styles_match_the_theme_scale() {
		$this->assertSame( '0.35', Design::corner_k( 'Sharp' ) );
		$this->assertSame( '1', Design::corner_k( 'Soft' ) );
		$this->assertSame( '1.25', Design::corner_k( 'Round' ) );
		$this->assertSame( '1', Design::corner_k( 'nonsense' ) );
	}

	public function test_instructor_list_layout_names() {
		$map = array(
			'portrait'            => 'portrait',
			'cover'               => 'cover',
			'minimal'             => 'minimal',
			'portrait horizontal' => 'portrait-h',
			'minimal horizontal'  => 'minimal-h',
		);
		$this->assertSame( 'portrait-h', Profiles::layout_key( 'Portrait Horizontal', $map ) );
		$this->assertSame( 'minimal-h', Profiles::layout_key( 'minimal-h', $map ) );
		$this->assertSame( 'minimal-h', Profiles::layout_key( 'minimal_horizontal', $map ) );
		$this->assertSame( 'cover', Profiles::layout_key( ' Cover ', $map ) );
		$this->assertSame( 'portrait', Profiles::layout_key( 'grid', $map ) );
	}

	public function test_menu_groups_follow_the_saved_order() {
		$nav = array(
			''         => array( 'dash' ),
			'Learning' => array( 'courses' ),
			'People'   => array( 'students' ),
			'Store'    => array( 'orders' ),
			'Site'     => array( 'pages' ),
			'System'   => array( 'settings' ),
		);
		$out = Yalla_Admin::order_groups( $nav, array( 'People', 'Learning', 'Dashboard and Reports', 'System', 'Site', 'Store' ) );
		$this->assertSame( array( 'People', 'Learning', '', 'System', 'Site', 'Store' ), array_keys( $out ) );
		$this->assertSame( array( 'students' ), $out['People'] );
		// Unknown or missing names: the rest keep their place.
		$out = Yalla_Admin::order_groups( $nav, array( 'Store', 'Nope' ) );
		$this->assertSame( array( 'Store', '', 'Learning', 'People', 'Site', 'System' ), array_keys( $out ) );
		$this->assertSame( array_keys( $nav ), array_keys( Yalla_Admin::order_groups( $nav, array() ) ) );
	}

	public function test_only_other_plugins_notices_are_hidden() {
		$root = '/var/www/';
		$own  = '/var/www/wp-content/plugins/yalla-lms/';
		$this->assertTrue( Cleanup::keep_notice( '/var/www/wp-admin/includes/update.php', $root, $own ) );
		$this->assertTrue( Cleanup::keep_notice( '/var/www/wp-includes/functions.php', $root, $own ) );
		$this->assertTrue( Cleanup::keep_notice( '/var/www/wp-content/plugins/yalla-lms/includes/x.php', $root, $own ) );
		$this->assertTrue( Cleanup::keep_notice( '', $root, $own ) );
		$this->assertFalse( Cleanup::keep_notice( '/var/www/wp-content/plugins/some-seo/admin/promo.php', $root, $own ) );
		$this->assertFalse( Cleanup::keep_notice( '/var/www/wp-content/themes/other/functions.php', $root, $own ) );
		$this->assertTrue( Cleanup::keep_notice( 'C:\\site\\wp-admin\\x.php', 'C:\\site', $own ) );
	}

	public function test_seo_problems() {
		$long = str_repeat( 'A clear description of the course. ', 4 );
		$rows = array(
			array( 'id' => 1, 'type' => 'course', 'title' => 'Design Basics', 'desc' => $long, 'image' => true, 'noindex' => false ),
			array( 'id' => 2, 'type' => 'course', 'title' => 'design basics ', 'desc' => '', 'image' => false, 'noindex' => false ),
			array( 'id' => 3, 'type' => 'lesson', 'title' => 'Intro', 'desc' => 'Too short', 'image' => true, 'noindex' => true ),
			array( 'id' => 4, 'type' => 'lesson', 'title' => 'Fine', 'desc' => $long, 'image' => true, 'noindex' => false ),
		);
		$out  = Seo_Check::analyse( $rows, 70 );
		$by   = array();
		foreach ( $out as $o ) {
			$by[ $o['row']['id'] ] = $o['problems'];
		}
		$this->assertSame( array( 3, 2, 1 ), array_keys( $by ) ); // noindex first, then the most problems.
		$this->assertSame( array( 'duplicate' ), $by[1] );
		$this->assertSame( array( 'no_desc', 'no_image', 'duplicate' ), $by[2] );
		$this->assertSame( array( 'short_desc', 'noindex' ), $by[3] );
		$this->assertArrayNotHasKey( 4, $by );
	}
}
