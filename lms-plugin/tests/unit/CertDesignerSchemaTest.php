<?php
/**
 * Certificate designer: template validation (class-schema.php), the v1 → v2
 * conversion (class-migrate.php) and the language versions of ready designs
 * (Store::localize()).
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use Yalla\CertDesigner\Migrate;
use Yalla\CertDesigner\Schema;
use Yalla\CertDesigner\Store;

require_once YALLA_LMS_DIR . 'includes/cert-designer/class-schema.php';
require_once YALLA_LMS_DIR . 'includes/cert-designer/class-migrate.php';
require_once YALLA_LMS_DIR . 'includes/cert-designer/class-store.php';

final class CertDesignerSchemaTest extends TestCase {

	/** Checks without WordPress: attachment 7 is an image, 9 is not; one bundled asset. */
	private function args() {
		return array(
			'is_image'     => function ( $id ) {
				return 7 === (int) $id;
			},
			'asset_exists' => function ( $f ) {
				return 'rosette.svg' === $f;
			},
			'icon_exists'  => function ( $n ) {
				return in_array( $n, array( 'trophy', 'workspace_premium' ), true );
			},
			'fonts'        => array( 'inter', 'playfair', 'amiri', 'cairo' ),
		);
	}

	public function test_empty_input_gives_a_complete_template() {
		$t = Schema::clean( null, $this->args() );
		$this->assertSame( 2, $t['v'] );
		$this->assertSame( 'a4', $t['size'] );
		$this->assertSame( 'landscape', $t['orient'] );
		$this->assertSame( '#FFFFFF', $t['bg']['color'] );
		$this->assertSame( 'none', $t['frame']['style'] );
		$this->assertSame( array( 'head', 'body' ), array_keys( $t['fonts'] ) );
		$this->assertSame( array(), $t['elements'] );
		$this->assertNull( $t['design'] );
	}

	public function test_unknown_keys_and_types_are_dropped() {
		$t = Schema::clean(
			array(
				'name'     => 'X',
				'evil'     => '<script>',
				'id'       => 'injected',
				'bg'       => array(
					'color' => '#abc',
					'onload' => 'x',
				),
				'elements' => array(
					array(
						'type'    => 'iframe',
						'src'     => 'https://example.com',
					),
					array(
						'type'    => 'rect',
						'id'      => 'r1',
						'onclick' => 'alert(1)',
						'style'   => 'background:url(x)',
					),
				),
			),
			$this->args()
		);
		$this->assertArrayNotHasKey( 'evil', $t );
		$this->assertArrayNotHasKey( 'id', $t );
		$this->assertArrayNotHasKey( 'onload', $t['bg'] );
		$this->assertSame( '#AABBCC', $t['bg']['color'] );
		$this->assertCount( 1, $t['elements'] );
		$this->assertSame( 'rect', $t['elements'][0]['type'] );
		$this->assertArrayNotHasKey( 'onclick', $t['elements'][0] );
		$this->assertArrayNotHasKey( 'style', $t['elements'][0] );
	}

	public function test_numbers_are_clamped_and_rounded() {
		$t = Schema::clean(
			array(
				'frame'    => array(
					'width' => 999,
					'inset' => -5,
				),
				'bg'       => array( 'pattern_opacity' => '250' ),
				'elements' => array(
					array(
						'type'    => 'text',
						'x'       => 1e9,
						'y'       => 'NaN',
						'w'       => -4,
						'h'       => 12.34567,
						'rot'     => 540,
						'opacity' => 300,
						'size'    => 99,
						'weight'  => 900,
						'line'    => 5,
						'spacing' => '1e5',
						'z'       => -3,
					),
				),
			),
			$this->args()
		);
		$e = $t['elements'][0];
		$this->assertSame( 40.0, $t['frame']['width'] );
		$this->assertSame( 0.0, $t['frame']['inset'] );
		$this->assertSame( 100, $t['bg']['pattern_opacity'] );
		$this->assertSame( 200.0, $e['x'] );
		$this->assertSame( 0, $e['y'] );
		$this->assertSame( 0.2, $e['w'] );
		$this->assertSame( 12.35, $e['h'] );
		$this->assertEquals( 180, $e['rot'] );
		$this->assertSame( 100, $e['opacity'] );
		$this->assertSame( 20.0, $e['size'] );
		$this->assertSame( 400, $e['weight'] );
		$this->assertSame( 70, $e['line'] );
		$this->assertSame( 800, $e['spacing'] );
		$this->assertSame( 0, $e['z'] );
	}

	public function test_rotation_is_normalised() {
		$rot = function ( $r ) {
			$t = Schema::clean( array( 'elements' => array( array( 'type' => 'line', 'rot' => $r ) ) ), $this->args() );
			return $t['elements'][0]['rot'];
		};
		$this->assertEquals( -90, $rot( 270 ) );
		$this->assertEquals( 90, $rot( -270 ) );
		$this->assertEquals( 15.5, $rot( 15.5 ) );
		$this->assertEquals( 0, $rot( 720 ) );
	}

	public function test_colours_must_be_hex() {
		$this->assertSame( '#112233', Schema::color( '#123', '#000000' ) );
		$this->assertSame( '#ABCDEF', Schema::color( '#abcdef', '#000000' ) );
		$this->assertSame( '#000000', Schema::color( 'red', '#000000' ) );
		$this->assertSame( '#000000', Schema::color( '#12345g', '#000000' ) );
		$this->assertSame( '#000000', Schema::color( 'url(javascript:x)', '#000000' ) );
		$this->assertSame( '#000000', Schema::color( array( '#fff' ), '#000000' ) );
		$this->assertSame( '', Schema::color( '', '#000000', true ) );
		$this->assertSame( '#000000', Schema::color( '', '#000000' ) );
		$t = Schema::clean(
			array(
				'elements' => array(
					array(
						'type'   => 'rect',
						'fill'   => 'transparent',
						'stroke' => 'expression(alert(1))',
					),
				),
			),
			$this->args()
		);
		$this->assertSame( '', $t['elements'][0]['fill'] );
		$this->assertSame( '', $t['elements'][0]['stroke'] );
	}

	public function test_texts_are_plain() {
		$t = Schema::clean(
			array(
				'name'     => "<b>Gold</b>\n<script>alert(1)</script> cert",
				'elements' => array(
					array(
						'type' => 'text',
						'text' => "Line one <img src=x onerror=alert(1)>\nسطر {student_name}\x07",
					),
					array(
						'type' => 'seal',
						'text' => '<a href="javascript:x">{site_name}</a> · VERIFIED',
					),
				),
			),
			$this->args()
		);
		$this->assertSame( 'Gold cert', $t['name'] );
		$this->assertSame( "Line one \nسطر {student_name}", $t['elements'][0]['text'] );
		$this->assertSame( '{site_name} · VERIFIED', $t['elements'][1]['text'] );
		$this->assertSame( 'A < B', Schema::text( 'A < B', 50 ) );
		$this->assertSame( 80, mb_strlen( Schema::clean( array( 'name' => str_repeat( 'ب', 200 ) ), $this->args() )['name'] ) );
	}

	public function test_attachments_must_be_images() {
		$t = Schema::clean(
			array(
				'bg'       => array(
					'image' => 9,
					'asset' => '../../wp-config.php',
				),
				'elements' => array(
					array(
						'type'       => 'image',
						'attachment' => 7,
						'asset'      => 'rosette.svg',
					),
					array(
						'type'       => 'image',
						'attachment' => '9',
						'asset'      => 'missing.svg',
					),
					array(
						'type'       => 'signature',
						'attachment' => -7,
					),
				),
			),
			$this->args()
		);
		$this->assertSame( 0, $t['bg']['image'] );
		$this->assertSame( '', $t['bg']['asset'] );
		$this->assertSame( 7, $t['elements'][0]['attachment'] );
		$this->assertSame( 'rosette.svg', $t['elements'][0]['asset'] );
		$this->assertSame( 0, $t['elements'][1]['attachment'] );
		$this->assertSame( '', $t['elements'][1]['asset'] );
		$this->assertSame( 0, $t['elements'][2]['attachment'] );
	}

	public function test_fonts_icons_and_lists_are_whitelisted() {
		$t = Schema::clean(
			array(
				'size'     => 'a3',
				'orient'   => 'diagonal',
				'fonts'    => array(
					'head' => 'comic-sans',
					'body' => 'amiri',
				),
				'bg'       => array( 'pattern' => 'plaid' ),
				'frame'    => array( 'style' => 'ornate' ),
				'design'   => '../etc',
				'elements' => array(
					array(
						'type'  => 'text',
						'font'  => 'Arial',
						'align' => 'justify',
						'dir'   => 'rtl',
					),
					array(
						'type' => 'icon',
						'name' => 'trophy',
					),
					array(
						'type' => 'icon',
						'name' => '<svg>',
					),
					array(
						'type'  => 'seal',
						'style' => 12,
					),
					array(
						'type'  => 'line',
						'style' => 'double',
					),
				),
			),
			$this->args()
		);
		$this->assertSame( 'a4', $t['size'] );
		$this->assertSame( 'landscape', $t['orient'] );
		$this->assertSame( 'playfair', $t['fonts']['head'] );
		$this->assertSame( 'amiri', $t['fonts']['body'] );
		$this->assertSame( 'none', $t['bg']['pattern'] );
		$this->assertSame( 'ornate', $t['frame']['style'] );
		$this->assertNull( $t['design'] );
		$this->assertSame( 'amiri', $t['elements'][0]['font'] );
		$this->assertSame( 'center', $t['elements'][0]['align'] );
		$this->assertSame( 'rtl', $t['elements'][0]['dir'] );
		$this->assertSame( 'trophy', $t['elements'][1]['name'] );
		$this->assertSame( 'workspace_premium', $t['elements'][2]['name'] );
		$this->assertSame( 6, $t['elements'][3]['style'] );
		$this->assertSame( 'solid', $t['elements'][4]['style'] );
	}

	public function test_element_ids_are_safe_and_unique() {
		$t = Schema::clean(
			array(
				'elements' => array(
					array(
						'type' => 'rect',
						'id'   => 'a"><b',
					),
					array(
						'type' => 'rect',
						'id'   => 'same',
					),
					array(
						'type' => 'rect',
						'id'   => 'same',
					),
				),
			),
			$this->args()
		);
		$ids = array_column( $t['elements'], 'id' );
		$this->assertSame( 'e0', $ids[0] );
		$this->assertSame( 'same', $ids[1] );
		$this->assertSame( 'same_2', $ids[2] );
	}

	public function test_too_many_elements_are_cut() {
		$els = array_fill( 0, 260, array( 'type' => 'line' ) );
		$t   = Schema::clean( array( 'elements' => $els ), $this->args() );
		$this->assertCount( Schema::MAX_ELEMENTS, $t['elements'] );
	}

	public function test_template_ids() {
		$this->assertSame( 't_ab12c', Schema::id( 't_ab12c' ) );
		$this->assertSame( '12', Schema::id( 12 ) );
		$this->assertSame( '', Schema::id( '0' ) );
		$this->assertSame( '', Schema::id( 't_AB' ) );
		$this->assertSame( '', Schema::id( '../1' ) );
		$this->assertSame( '', Schema::id( array( 1 ) ) );
		$this->assertSame( 'classic', Schema::slug( 'classic' ) );
		$this->assertSame( '', Schema::slug( 'Classic/../x' ) );
	}

	public function test_v1_templates_convert() {
		$v1 = array(
			'name'     => 'Old',
			'size'     => 'letter',
			'orient'   => 'portrait',
			'bg'       => '#fafaf5',
			'bg_image' => 7,
			'elements' => array(
				array(
					'id'      => 'n',
					'type'    => 'text',
					'text'    => 'Hi {student_name} {qr}',
					'font'    => 'Schibsted Grotesk',
					'align'   => 'start',
					'opacity' => 0.5,
					'x'       => 10,
					'y'       => 10,
					'w'       => 50,
					'h'       => 10,
				),
				array(
					'id'    => 'a',
					'type'  => 'text',
					'text'  => 'شهادة',
					'font'  => 'IBM Plex Sans Arabic',
					'align' => 'start',
				),
				array(
					'id'    => 'v',
					'type'  => 'text',
					'text'  => '{code}',
					'align' => 'end',
				),
				array(
					'id'     => 'l',
					'type'   => 'image',
					'src'    => 'logo',
					'w'      => 20,
					'h'      => 10,
					'radius' => 50,
				),
				array(
					'id'    => 'm',
					'type'  => 'image',
					'src'   => 'media',
					'media' => 7,
				),
				array(
					'id'   => 's',
					'type' => 'signature',
				),
				array(
					'id'     => 'r',
					'type'   => 'rect',
					'stroke' => '#aa0000',
					'sw'     => 0.5,
					'fill'   => '',
				),
				array(
					'id'     => 'ln',
					'type'   => 'line',
					'stroke' => '#333333',
					'sw'     => 0.1,
				),
				array(
					'id'   => 'q',
					'type' => 'qr',
				),
				array(
					'id'   => 'x',
					'type' => 'video',
				),
			),
		);
		$t  = Schema::clean( Migrate::convert( $v1, true, 7 ), $this->args() );
		$by = array_column( $t['elements'], null, 'id' );
		$this->assertSame( 'letter', $t['size'] );
		$this->assertSame( 'portrait', $t['orient'] );
		$this->assertSame( '#FAFAF5', $t['bg']['color'] );
		$this->assertSame( 7, $t['bg']['image'] );
		$this->assertCount( 9, $t['elements'] );
		$this->assertSame( 'Hi {student_name} {verify_url}', $by['n']['text'] );
		$this->assertSame( 'inter', $by['n']['font'] );
		$this->assertSame( 'left', $by['n']['align'] );
		$this->assertSame( 50, $by['n']['opacity'] );
		$this->assertSame( 'right', $by['a']['align'] );
		$this->assertSame( 'left', $by['v']['align'], 'Variables only: the site direction (RTL here) decides.' );
		$this->assertSame( 'logo', $by['l']['type'] );
		// 50% of the box's shorter side, in canvas widths: min(20, 10 × 279.4 / 215.9) × 0.5.
		$this->assertEqualsWithDelta( 6.47, $by['l']['radius'], 0.01 );
		$this->assertSame( 'image', $by['m']['type'] );
		$this->assertSame( 7, $by['m']['attachment'] );
		$this->assertSame( 'signature', $by['s']['type'] );
		$this->assertSame( 7, $by['s']['attachment'] );
		$this->assertFalse( $by['s']['rule'] );
		$this->assertSame( '#AA0000', $by['r']['stroke'] );
		$this->assertSame( 0.5, $by['r']['stroke_w'] );
		$this->assertSame( '', $by['r']['fill'] );
		$this->assertSame( '#333333', $by['ln']['color'] );
		$this->assertSame( 'qr', $by['q']['type'] );
		$this->assertSame( '', $by['q']['bg'] );
	}

	public function test_design_language_versions() {
		$raw = array(
			'name'     => 'D',
			'elements' => array(
				array(
					'id'    => 'head',
					'type'  => 'text',
					'text'  => 'Certificate',
					'x'     => 10,
					'w'     => 30,
					'align' => 'left',
					'rot'   => 5,
				),
				array(
					'id'   => 'sig',
					'type' => 'signature',
					'role' => 'Instructor',
					'x'    => 0,
					'w'    => 20,
				),
			),
			'i18n'     => array(
				'ar' => array(
					'head'    => array(
						'text' => 'شهادة',
						'type' => 'image',
						'font' => 'amiri',
					),
					'sig'     => array( 'role' => 'المدرّب' ),
					'_mirror' => true,
				),
			),
		);
		$en = Store::localize( $raw, 'en' );
		$this->assertSame( 'Certificate', $en['elements'][0]['text'] );
		$this->assertArrayNotHasKey( 'i18n', $en );
		$ar = Schema::clean( Store::localize( $raw, 'ar' ), $this->args() );
		$this->assertSame( 'شهادة', $ar['elements'][0]['text'] );
		$this->assertSame( 'text', $ar['elements'][0]['type'], 'An override cannot change the type.' );
		$this->assertSame( 'amiri', $ar['elements'][0]['font'] );
		$this->assertSame( 60.0, $ar['elements'][0]['x'] );
		$this->assertSame( 'right', $ar['elements'][0]['align'] );
		$this->assertEquals( -5, $ar['elements'][0]['rot'] );
		$this->assertSame( 'المدرّب', $ar['elements'][1]['role'] );
		$this->assertEquals( 80, $ar['elements'][1]['x'] );
	}
}
