<?php
/**
 * Yalla Editor (in the Yalla theme): values from the editor are cleaned to
 * what each setting allows, and nothing a value holds can break out of the
 * CSS it is written into.
 *
 * @package YallaLMS
 */

// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals, Universal.Files.SeparateFunctionsFromOO -- test doubles.

use PHPUnit\Framework\TestCase;

if ( ! function_exists( '__' ) ) {
	function __( $s ) {
		return $s;
	}
}
if ( ! function_exists( 'current_user_can' ) ) {
	function current_user_can() {
		return false;
	}
}

final class YallaEditorCssTest extends TestCase {

	public static function setUpBeforeClass(): void {
		require_once __DIR__ . '/theme-stubs.php';
		$dir = yalla_test_theme_dir();
		if ( '' === $dir || ! is_readable( $dir . 'yalla-editor/inc/controls.php' ) ) {
			return;
		}
		if ( ! function_exists( 'yalla_editor_clean_size' ) ) {
			require_once $dir . 'yalla-editor/inc/controls.php';
		}
	}

	protected function setUp(): void {
		if ( ! function_exists( 'yalla_editor_clean_size' ) ) {
			$this->markTestSkipped( 'The Yalla theme is not next to the plugin.' );
		}
	}

	public function test_sizes_keep_a_number_and_an_allowed_unit_only() {
		$this->assertSame( '10px', yalla_editor_clean_size( '10', array( 'px', 'em' ) ) );
		$this->assertSame( '-2.5rem', yalla_editor_clean_size( '-2.5REM ', array( 'px', 'rem' ) ) );
		$this->assertSame( '1.4', yalla_editor_clean_size( 1.4, array( '', 'px' ) ) );
		$this->assertSame( '', yalla_editor_clean_size( '5em', array( 'px' ) ) );
		$this->assertSame( '', yalla_editor_clean_size( '10px;color:red', array( 'px' ) ) );
		$this->assertSame( '', yalla_editor_clean_size( '10px}body{', array( 'px' ) ) );
		$this->assertSame( '', yalla_editor_clean_size( array( '10' ), array( 'px' ) ) );
	}

	public function test_colours_are_hex_rgb_transparent_or_a_global_colour() {
		$this->assertSame( '#ffffff', yalla_editor_clean_color( ' #FFFFFF ' ) );
		$this->assertSame( 'rgba(0,0,0,.5)', yalla_editor_clean_color( 'rgba(0, 0, 0, .5)' ) );
		$this->assertSame( 'g:primary', yalla_editor_clean_color( 'g:primary' ) );
		$this->assertSame( 'var(--ye-g-primary)', yalla_editor_color_css( 'g:primary' ) );
		foreach ( array( 'red;}', 'url(x)', 'expression(alert(1))', '#ff', 'g:a;b', 'rgb(1,2,3);x:y' ) as $bad ) {
			$this->assertSame( '', yalla_editor_clean_color( $bad ), $bad );
		}
	}

	public function test_choices_and_numbers_stay_within_their_options() {
		$select = array(
			'type'    => 'select',
			'options' => array(
				'row'    => 'Row',
				'column' => 'Column',
			),
		);
		$this->assertSame( 'row', yalla_editor_clean_value( $select, 'row' ) );
		$this->assertSame( '', yalla_editor_clean_value( $select, 'row;color:red' ) );
		$num = array(
			'type' => 'number',
			'min'  => 1,
			'max'  => 6,
		);
		$this->assertSame( '6', yalla_editor_clean_value( $num, '40' ) );
		$this->assertSame( '1', yalla_editor_clean_value( $num, '-3' ) );
		$this->assertSame( '', yalla_editor_clean_value( $num, '3px' ) );
		$this->assertSame( 'yes', yalla_editor_clean_value( array( 'type' => 'switch' ), '1' ) );
		$this->assertSame( '', yalla_editor_clean_value( array( 'type' => 'switch' ), 'no' ) );
	}

	public function test_sides_are_numbers_with_an_allowed_unit() {
		$dims = array(
			'type'  => 'dims',
			'units' => array( 'px', '%' ),
		);
		$this->assertSame(
			array(
				't' => '10',
				'b' => '0',
				'u' => 'px',
			),
			yalla_editor_clean_value(
				$dims,
				array(
					't' => '10',
					'e' => '5;x',
					'b' => 0,
					'u' => 'vh',
				)
			)
		);
		$this->assertSame( array(), yalla_editor_clean_value( $dims, 'all' ) );
	}

	public function test_sides_are_written_as_logical_properties() {
		$this->assertSame(
			'padding-block-start:10px;padding-inline-end:0;',
			yalla_editor_dims_css(
				'padding',
				array(
					't' => '10',
					'e' => '0',
					'u' => 'px',
				)
			)
		);
		$this->assertSame(
			'border-start-start-radius:50%;',
			yalla_editor_dims_css(
				'border-radius',
				array(
					't' => '50',
					'u' => '%',
				)
			)
		);
	}

	public function test_settings_show_only_when_their_condition_holds() {
		$c = array( 'show_if' => array( 'layout' => array( 'grid' ) ) );
		$this->assertTrue( yalla_editor_applies( $c, array( 'layout' => 'grid' ) ) );
		$this->assertFalse( yalla_editor_applies( $c, array( 'layout' => 'flex' ) ) );
		$this->assertFalse( yalla_editor_applies( $c, array() ) );
		$this->assertTrue( yalla_editor_applies( array( 'show_if' => array( 'img' => array( 'set' ) ) ), array( 'img' => array( 'url' => 'x' ) ) ) );
	}

	public function test_tablet_and_mobile_values_go_in_their_media_queries() {
		$controls = array(
			'gap'   => array(
				'type'       => 'slider',
				'responsive' => true,
				'css'        => array( '{{SELF}} > .in' => 'gap:{{V}}' ),
			),
			'w'     => array(
				'type' => 'select',
				'css'  => array( '{{SELF}}' => 'width:{{V}}' ),
				'map'  => array( 'full' => 'width:100%;max-width:none' ),
			),
			'pad'   => array(
				'type'       => 'dims',
				'responsive' => true,
				'prop'       => 'padding',
			),
			'color' => array(
				'type'    => 'color',
				'css'     => array( '{{SELF}}' => 'color:{{V}}' ),
				'show_if' => array( 'w' => array( 'custom' ) ),
			),
		);
		$s        = array(
			'gap'      => '20px',
			'gap__m'   => '8px',
			'w'        => 'full',
			'pad__t'   => array(
				't' => '4',
				'u' => 'px',
			),
			'color'    => '#000',
		);
		$css      = yalla_editor_css_text( yalla_editor_element_css( $controls, $s, '.ye-el.ye-el-a1' ) );
		$this->assertSame(
			'.ye-el.ye-el-a1 > .in{gap:20px;}.ye-el.ye-el-a1{width:100%;max-width:none;}'
			. '@media (max-width:1024px){.ye-el.ye-el-a1{padding-block-start:4px;}}'
			. '@media (max-width:767px){.ye-el.ye-el-a1 > .in{gap:8px;}}',
			$css
		);
	}

	public function test_nothing_can_close_the_style_element() {
		$rules = array(
			'' => array( '.a' => 'content:"</STYLE><script>x</script>"' ),
		);
		$css   = yalla_editor_css_text( $rules );
		$this->assertStringNotContainsString( '<', $css );
		$this->assertSame( '.a{content:"\\3C /STYLE>\\3C script>x\\3C /script>"}', $css );
		$joined = array(
			'' => array( '.a' => 'content:"</</stylestyle></</</STYLEstylestyle>"' ),
		);
		$this->assertStringNotContainsStringIgnoringCase( '</style', yalla_editor_css_text( $joined ), 'Pieces cannot join into a closing tag.' );
	}
}
