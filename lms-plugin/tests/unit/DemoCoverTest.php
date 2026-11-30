<?php
/**
 * Demo images: composition math, mirroring, palette and initials.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Demo\Cover;

final class DemoCoverTest extends TestCase {

	public function test_four_variants_cycle_by_seed() {
		$seen = array();
		for ( $i = 0; $i < 8; $i++ ) {
			$l      = Cover::layout( $i, 1600, 1000 );
			$seen[] = $l['variant'];
			$this->assertSame( $l, Cover::layout( $i, 1600, 1000 ), 'the same seed gives the same picture' );
		}
		$this->assertSame( array( 0, 1, 2, 3, 0, 1, 2, 3 ), $seen );
		$this->assertSame( 3, Cover::layout( -3, 1600, 1000 )['variant'] );
	}

	public function test_every_layout_has_at_most_two_shapes_and_a_contrasting_initial() {
		$light = array( 'paper', 'sand' );
		for ( $i = 0; $i < 4; $i++ ) {
			$l = Cover::layout( $i, 1600, 1000 );
			$this->assertGreaterThanOrEqual( 1, count( $l['shapes'] ) );
			$this->assertLessThanOrEqual( 2, count( $l['shapes'] ) );
			// Light backgrounds take a dark letter and the other way round.
			$this->assertSame( in_array( $l['bg'], $light, true ), 'ink' === $l['initial']['role'] );
			foreach ( $l['shapes'] as $s ) {
				$this->assertNotSame( $l['bg'], $s['role'], 'a shape never disappears into its background' );
			}
		}
	}

	public function test_the_initial_fits_inside_the_canvas() {
		foreach ( array( array( 1600, 1000 ), array( 720, 480 ), array( 1000, 1200 ) ) as $size ) {
			for ( $i = 0; $i < 4; $i++ ) {
				$in = Cover::layout( $i, $size[0], $size[1] )['initial'];
				$this->assertGreaterThan( 0, $in['margin'] );
				$this->assertLessThan( $size[1], $in['baseline'] );
				$this->assertGreaterThan( $in['size'], $in['baseline'], 'the letter does not leave the top edge' );
				$this->assertEqualsWithDelta( $size[1] * 0.24, $in['size'], 1 );
			}
		}
	}

	public function test_shapes_scale_with_the_canvas() {
		$a = Cover::layout( 0, 1600, 1000 );
		$b = Cover::layout( 0, 800, 500 );
		$this->assertEqualsWithDelta( $a['shapes'][0]['r'] / 2, $b['shapes'][0]['r'], 1 );
		$this->assertEqualsWithDelta( $a['shapes'][0]['cx'] / 2, $b['shapes'][0]['cx'], 1 );
	}

	public function test_rtl_mirrors_shapes_and_moves_the_initial() {
		for ( $i = 0; $i < 4; $i++ ) {
			$ltr = Cover::layout( $i, 1600, 1000 );
			$rtl = Cover::layout( $i, 1600, 1000, true );
			$this->assertSame( 'start', $ltr['initial']['align'] );
			$this->assertSame( 'end', $rtl['initial']['align'] );
			foreach ( $ltr['shapes'] as $n => $s ) {
				$m = $rtl['shapes'][ $n ];
				if ( 'circle' === $s['type'] ) {
					$this->assertSame( 1600 - $s['cx'], $m['cx'] );
					$this->assertSame( $s['cy'], $m['cy'] );
				} else {
					$this->assertSame( 1600 - $s['x'] - $s['w'], $m['x'] );
					$this->assertSame( $s['w'], $m['w'] );
				}
			}
			$this->assertSame( $ltr, Cover::mirror( $rtl, 1600 ), 'mirroring twice gives the original' );
		}
	}

	public function test_portrait_centres_the_initials() {
		$p = Cover::portrait_layout( 5, 1000, 1200 );
		$this->assertSame( 'center', $p['initial']['align'] );
		$this->assertSame( 500, $p['shapes'][0]['cx'] );
		$this->assertNotSame( $p['bg'], $p['shapes'][0]['role'] );
		$this->assertLessThan( 1200, $p['initial']['baseline'] );
	}

	public function test_palette_and_colours() {
		$p = Cover::palette( '#3DDC97' );
		$this->assertSame( '#3ddc97', $p['brand'] );
		$this->assertSame( array( 'paper', 'sand', 'deep', 'ink', 'brand', 'on_brand' ), array_keys( $p ) );
		// A light brand takes dark letters, a dark one light letters.
		$this->assertSame( Cover::NEUTRALS['ink'], $p['on_brand'] );
		$this->assertSame( Cover::NEUTRALS['paper'], Cover::palette( '#173a33' )['on_brand'] );
		$this->assertSame( Cover::NEUTRALS['paper'], Cover::palette( '#c2561c' )['on_brand'] );
		$this->assertSame( 1.0, Cover::luminance( '#ffffff' ) );
		$this->assertSame( 0.0, Cover::luminance( '#000000' ) );
		$this->assertSame( '#c2561c', Cover::palette( 'red' )['brand'] );
		$this->assertSame( '#c2561c', Cover::palette( '' )['brand'] );
		$this->assertSame( array( 194, 86, 28 ), Cover::rgb( '#c2561c' ) );
		$this->assertSame( array( 255, 255, 255 ), Cover::rgb( 'fff' ) );
		$this->assertSame( array( 0, 0, 0 ), Cover::rgb( 'nope' ) );
	}

	public function test_initials() {
		$this->assertSame( 'R', Cover::initial( 'Reading a Room' ) );
		$this->assertSame( 'G', Cover::initial( 'the guide' ) );
		$this->assertSame( 'ق', Cover::initial( 'قراءة الغرفة' ) );
		$this->assertSame( 'ض', Cover::initial( 'الضوء واللون في البيت' ) );
		$this->assertSame( 'ت', Cover::initial( 'تصوير المساحات' ) );
		$this->assertSame( 'A', Cover::initial( '  apple' ) );
		$this->assertSame( '', Cover::initial( '2026' ) );
		$this->assertSame( array( 'L', 'H' ), Cover::initials( 'Leen Haddad' ) );
		$this->assertSame( array( 'ل', 'ح' ), Cover::initials( 'لين حداد' ) );
		$this->assertSame( array( 'S' ), Cover::initials( 'sami' ) );
	}
}
