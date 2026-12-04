<?php
/**
 * Certificate designer: drawing (render/class-path.php, render/class-layout.php)
 * and the PDF writer (pdf/), including OpenType shaping. The shaping cases
 * were made with HarfBuzz and the bundled fonts at default features.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use Yalla\CertDesigner\Pdf\Text;
use Yalla\CertDesigner\Pdf\Ttf;
use Yalla\CertDesigner\Pdf\Writer;
use Yalla\CertDesigner\Render\Layout;
use Yalla\CertDesigner\Render\Path;

if ( ! function_exists( 'absint' ) ) {
	function absint( $n ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
		return abs( (int) $n );
	}
}
if ( ! function_exists( 'esc_html' ) ) {
	function esc_html( $t ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
		return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' );
	}
}
if ( ! function_exists( 'esc_attr' ) ) {
	function esc_attr( $t ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
		return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' );
	}
}
if ( ! function_exists( 'esc_url' ) ) {
	function esc_url( $url ) { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals -- test double.
		return preg_match( '#^https?://#i', (string) $url ) ? htmlspecialchars( (string) $url, ENT_QUOTES, 'UTF-8' ) : '';
	}
}
foreach ( array( 'render/class-path', 'render/class-html', 'render/class-svg', 'render/class-layout', 'fonts/class-fonts', 'icons/class-icons', 'qr/class-qr', 'pdf/class-ttf', 'pdf/class-otl', 'pdf/class-text', 'pdf/class-pdf', 'pdf/class-writer' ) as $cd_file ) {
	require_once YALLA_LMS_DIR . 'includes/cert-designer/' . $cd_file . '.php';
}

final class CertDesignerRenderTest extends TestCase {

	const FONTS = YALLA_LMS_DIR . 'includes/cert-designer/fonts/';

	/* ---------------------------------------------------------------- paths */

	public function test_svg_path_data_is_read_into_absolute_lines_and_curves() {
		$this->assertSame( 'M0 0L10 0L10 10L0 10Z', Path::svg( 'M0 0h10v10H0z' )->d() );
		$this->assertSame( 'M5 5L15 5L15 15Z', Path::svg( 'm5 5 10 0 0 10z' )->d() );
		$this->assertSame( 'M0 0C0 -5.52 4.48 -10 10 -10C15.52 -10 20 -5.52 20 0', Path::svg( 'M0 0a10 10 0 0 1 20 0' )->d() );
		$this->assertSame( Path::svg( 'M0 0h10v10H0z' )->d(), Path::rect( 0, 0, 10, 10 )->d() );
	}

	public function test_paths_transform_and_write_pdf_operators() {
		$this->assertSame( '21 41 m 61 81 l', Path::svg( 'M10 20 L30 40' )->transform( array( 2, 0, 0, 2, 1, 1 ) )->pdf() );
		$this->assertSame( array( 2, 0, 0, 2, 0, 50 ), Path::fit( array( 0, 0, 100, 50 ), 0, 0, 200, 200 ) );
		$this->assertSame( '0', Path::n( -0.001 ) );
		$this->assertSame( '1.5', Path::n( 1.5 ) );
	}

	/* --------------------------------------------------------------- layout */

	public function test_page_sizes_in_points() {
		$this->assertSame( array( 841.89, 595.28 ), Layout::page( array( 'size' => 'a4', 'orient' => 'landscape' ) ) );
		$this->assertSame( array( 595.28, 841.89 ), Layout::page( array( 'size' => 'a4', 'orient' => 'portrait' ) ) );
		$this->assertSame( array( 792, 612 ), Layout::page( array( 'size' => 'letter', 'orient' => 'landscape' ) ) );
		$this->assertSame( array( 612, 792 ), Layout::page( array( 'size' => 'letter', 'orient' => 'portrait' ) ) );
	}

	public function test_variables_fill_known_names_and_keep_unknown_ones() {
		$this->assertSame( 'Hi Sara  {nope}', Layout::fill( 'Hi {student_name} {grade} {nope}', array( 'student_name' => 'Sara' ) ) );
		$this->assertSame( '<b>', Layout::fill( '{student_name}', array( 'student_name' => '<b>' ) ), 'escaping is the drawing step\'s job' );
	}

	public function test_helpers() {
		$this->assertTrue( Layout::arabic( 'CD test شهادة' ) );
		$this->assertFalse( Layout::arabic( 'CD test' ) );
		$this->assertTrue( Layout::dark( '#111111' ) );
		$this->assertFalse( Layout::dark( '#FFFFFF' ) );
		$this->assertFalse( Layout::dark( 'nope' ) );
	}

	private function design( $slug ) {
		return json_decode( (string) file_get_contents( YALLA_LMS_DIR . 'includes/cert-designer/designs/' . $slug . '.json' ), true );
	}

	private function vars() {
		return array(
			'student_name' => 'CD test Sara Adel',
			'course_title' => 'CD test course',
			'code'         => 'CD-TEST-1',
			'date'         => '4 December 2026',
			'verify_url'   => 'https://example.com/certificate/CD-TEST-1/',
		);
	}

	public function test_every_ready_design_builds_and_writes_a_pdf() {
		$files = glob( YALLA_LMS_DIR . 'includes/cert-designer/designs/*.json' );
		$this->assertNotEmpty( $files );
		foreach ( $files as $f ) {
			$t = Layout::normalize( json_decode( (string) file_get_contents( $f ), true ) );
			$l = Layout::build(
				$t,
				$this->vars(),
				function () {
					return null;
				}
			);
			$this->assertSame( Layout::page( $t ), array( $l['w'], $l['h'] ), basename( $f ) );
			$this->assertNotEmpty( $l['els'], basename( $f ) );
			$pdf = Writer::render( $l, 'CD test' );
			$this->assertStringStartsWith( '%PDF-1.', $pdf, basename( $f ) );
			$this->assertStringEndsWith( '%%EOF', $pdf, basename( $f ) );
			$this->assertStringContainsString( '/MediaBox [0 0 ' . Path::n( $l['w'] ) . ' ' . Path::n( $l['h'] ) . ']', $pdf, basename( $f ) );
			$this->assertStringContainsString( '/FontFile2', $pdf, basename( $f ) );
			$this->assertStringContainsString( '/ToUnicode', $pdf, basename( $f ) );
		}
	}

	public function test_hidden_elements_are_left_out() {
		$t = Layout::normalize( $this->design( 'classic' ) );
		$n = count( Layout::build( $t, $this->vars(), '__return_null_cd' )['els'] );
		foreach ( $t['elements'] as $i => $e ) {
			if ( 'text' === $e['type'] ) {
				$t['elements'][ $i ]['hidden'] = true;
				break;
			}
		}
		$this->assertCount( $n - 1, Layout::build( $t, $this->vars(), '__return_null_cd' )['els'] );
		$this->assertCount( $n, Layout::build( $t, $this->vars(), '__return_null_cd', array( 'with_hidden' => true ) )['els'] );
	}

	public function test_the_qr_code_encodes_the_verify_address() {
		$t = Layout::normalize( $this->design( 'scholar' ) );
		$l = Layout::build( $t, $this->vars(), '__return_null_cd' );
		$qr = array_values(
			array_filter(
				$l['els'],
				function ( $e ) {
					return 'qr' === $e['type'];
				}
			)
		);
		$this->assertNotEmpty( $qr );
		$q    = \Yalla\CertDesigner\Qr\Qr::encode( 'https://example.com/certificate/CD-TEST-1/' );
		$runs = count( $q->runs() );
		$segs = 0;
		foreach ( $qr[0]['items'] as $it ) {
			if ( isset( $it['d'] ) && '#FFFFFF' !== ( $it['fill'] ?? '' ) ) {
				$segs = max( $segs, substr_count( $it['d']->d(), 'Z' ) );
			}
		}
		$this->assertSame( $runs, $segs );
	}

	public function test_arabic_text_in_the_pdf_maps_back_to_its_letters() {
		$t = Layout::normalize( Layout::localize( $this->design( 'naskh' ), 'ar' ) );
		$l = Layout::build( $t, array( 'student_name' => 'سارة عادل' ) + $this->vars(), '__return_null_cd' );
		$pdf = '';
		preg_match_all( '/stream\r?\n(.*?)\r?\nendstream/s', Writer::render( $l, 'CD test' ), $m );
		foreach ( $m[1] as $raw ) {
			$pdf .= (string) @gzuncompress( $raw ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- not every stream is compressed.
		}
		// The ToUnicode map lists the glyphs of the shaped name (seen, alef, reh, teh marbuta).
		$this->assertMatchesRegularExpression( '/<[0-9A-F]{4}> <0633>/', $pdf );
		$this->assertMatchesRegularExpression( '/<[0-9A-F]{4}> <0629>/', $pdf );
	}

	public function test_html_escapes_every_value() {
		$t    = Layout::normalize( $this->design( 'classic' ) );
		$evil = '<img src=x onerror=alert(1)>"\'';
		$l    = Layout::build( $t, array( 'student_name' => $evil ) + $this->vars(), '__return_null_cd' );
		$html = \Yalla\CertDesigner\Render\Html::render(
			$l,
			array(
				'id'    => 'a" onclick="x',
				'label' => $evil,
			)
		);
		$this->assertStringNotContainsString( '<img src=x', $html );
		$this->assertStringNotContainsString( '" onclick="', $html );
		$this->assertStringContainsString( '&lt;img src=x onerror=alert(1)&gt;&quot;&#039;', $html );
		$this->assertStringNotContainsString( '<script', $html );
	}

	/* -------------------------------------------------------------- shaping */

	/** Font, text, right to left, then HarfBuzz's glyphs in visual order: [ glyph, advance, x offset, y offset ] in font units. */
	public static function shaped() {
		return array(
			array( 'Amiri-Regular.ttf', 'مُحَمَّدٌ', true, array( array( 92, 0, -17, 0 ), array( 1678, 471, 0, 0 ), array( 1439, 0, 90, 51 ), array( 97, 0, -110, 0 ), array( 4487, 216, 0, 0 ), array( 94, 0, -149, 0 ), array( 2906, 195, 0, 0 ), array( 95, 0, -156, 0 ), array( 2904, 319, 0, 0 ) ) ),
			array( 'Amiri-Regular.ttf', 'شهادة إتمام', true, array( array( 85, 452, 0, 0 ), array( 1543, 229, 0, 0 ), array( 2963, 173, 0, 0 ), array( 2948, 265, 0, 0 ), array( 53, 217, 0, 0 ), array( 1, 292, 0, 0 ), array( 57, 369, 0, 0 ), array( 63, 450, 0, 0 ), array( 1543, 229, 0, 0 ), array( 4829, 460, 0, 0 ), array( 3911, 344, 0, 0 ) ) ),
			array( 'NotoNaskhArabic-Regular.ttf', 'لا إله إلا الله', true, array( array( 81, 452, 0, 0 ), array( 68, 245, 0, 0 ), array( 70, 212, 0, 0 ), array( 8, 238, 0, 0 ), array( 3, 221, 0, 0 ), array( 10, 300, 0, 0 ), array( 71, 218, 0, 0 ), array( 332, 0, 66, -48 ), array( 8, 238, 0, 0 ), array( 3, 221, 0, 0 ), array( 81, 452, 0, 0 ), array( 70, 212, 0, 0 ), array( 332, 0, 66, -48 ), array( 8, 238, 0, 0 ), array( 3, 221, 0, 0 ), array( 10, 300, 0, 0 ), array( 71, 218, 0, 0 ) ) ),
			array( 'Cairo-Bold.ttf', 'سارة عادل', true, array( array( 397, 699, 0, 0 ), array( 319, 496, 0, 0 ), array( 266, 337, 0, 0 ), array( 360, 578, 0, 0 ), array( 651, 218, 0, 0 ), array( 429, 627, 0, 0 ), array( 325, 323, 0, 0 ), array( 266, 337, 0, 0 ), array( 336, 909, 0, 0 ) ) ),
			array( 'IBMPlexSansArabic-Regular.ttf', 'أكاديمية يلا', true, array( array( 1078, 564, 0, 0 ), array( 409, 253, 0, 0 ), array( 3, 236, 0, 0 ), array( 935, 476, 0, 0 ), array( 336, 310, 0, 0 ), array( 916, 524, 0, 0 ), array( 409, 253, 0, 0 ), array( 642, 468, 0, 0 ), array( 293, 270, 0, 0 ), array( 856, 332, 0, 0 ), array( 297, 364, 140, 0 ) ) ),
			array( 'Inter-Bold.ttf', 'office AVATAR', false, array( array( 790, 1256, 0, 0 ), array( 647, 730, 0, 0 ), array( 647, 832, 0, 0 ), array( 689, 555, 0, 0 ), array( 586, 1205, 0, 0 ), array( 614, 1220, 0, 0 ), array( 1747, 485, 0, 0 ), array( 2, 1367, 0, 0 ), array( 456, 1367, 0, 0 ), array( 2, 1347, 0, 0 ), array( 411, 1185, 0, 0 ), array( 2, 1529, 0, 0 ), array( 384, 1345, 0, 0 ) ) ),
			array( 'PlayfairDisplay-Regular.ttf', 'ffi fl Toyota', false, array( array( 385, 942, 0, 0 ), array( 633, 249, 0, 0 ), array( 388, 621, 0, 0 ), array( 633, 225, 0, 0 ), array( 140, 578, 0, 0 ), array( 294, 539, 0, 0 ), array( 366, 495, 0, 0 ), array( 294, 548, 0, 0 ), array( 334, 354, 0, 0 ), array( 190, 498, 0, 0 ) ) ),
		);
	}

	public function test_shaping_matches_harfbuzz() {
		foreach ( self::shaped() as $c ) {
			$font  = Ttf::load( self::FONTS . $c[0] );
			$items = Text::shape( Text::points( $c[1] ), array( $font ) );
			$k     = $font->units / 1000;
			$mine  = array();
			foreach ( $items as $it ) {
				$mine[] = array( $it['g'], (int) round( $it['a'] * $k ), (int) round( ( $it['dx'] ?? 0 ) * $k ), (int) round( ( $it['dy'] ?? 0 ) * $k ) );
			}
			$this->assertSame( $c[3], $c[2] ? array_reverse( $mine ) : $mine, $c[0] . ' ' . $c[1] );
		}
	}

	public function test_letter_spacing_turns_ligatures_off() {
		$font = Ttf::load( self::FONTS . 'PlayfairDisplay-Regular.ttf' );
		$this->assertCount( 1, Text::shape( Text::points( 'ffi' ), array( $font ) ) );
		$this->assertCount( 3, Text::shape( Text::points( 'ffi' ), array( $font ), false ) );
	}

	public function test_fallback_font_draws_what_the_first_one_lacks() {
		$inter = Ttf::load( self::FONTS . 'Inter-Regular.ttf' );
		$naskh = Ttf::load( self::FONTS . 'NotoNaskhArabic-Regular.ttf' );
		$items = Text::shape( Text::points( 'CD سارة' ), array( $inter, $naskh ) );
		$this->assertSame( 0, $items[0]['f'] );
		$this->assertSame( 1, end( $items )['f'] );
		$this->assertTrue( Text::rtl( 'سارة CD' ) );
		$this->assertFalse( Text::rtl( 'CD سارة' ) );
	}

	public function test_subset_keeps_only_used_glyphs() {
		$font = Ttf::load( self::FONTS . 'Amiri-Regular.ttf' );
		$sub  = $font->subset( array( 0, $font->glyph( 0x0633 ) ) );
		$this->assertLessThan( strlen( (string) file_get_contents( self::FONTS . 'Amiri-Regular.ttf' ) ) / 5, strlen( $sub ) );
		$tags = array();
		$n    = unpack( 'n', substr( $sub, 4, 2 ) )[1];
		for ( $i = 0; $i < $n; $i++ ) {
			$tags[] = substr( $sub, 12 + 16 * $i, 4 );
		}
		foreach ( array( 'glyf', 'head', 'hhea', 'hmtx', 'loca', 'maxp' ) as $tag ) {
			$this->assertContains( $tag, $tags );
		}
		$this->assertNotContains( 'GSUB', $tags, 'shaping tables stay out of the embedded font' );
	}
}

/** Asset callback for the tests: no pictures. */
function __return_null_cd() { // phpcs:ignore Universal.Files.SeparateFunctionsFromOO, WordPress.NamingConventions.PrefixAllGlobals, WordPress.NamingConventions.ValidFunctionName -- test double.
	return null;
}
