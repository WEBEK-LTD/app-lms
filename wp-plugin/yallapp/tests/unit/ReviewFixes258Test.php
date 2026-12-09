<?php
/**
 * 258 Review fixes: a course behind a password keeps its excerpt out of the app, and the
 * pages' own fonts (Appearance.page_fonts) reach it, checked as the look's fonts are.
 *
 * @package Yallapp
 */

use PHPUnit\Framework\TestCase;
use Yallapp\Lms\Tutor_Adapter;
use Yallapp\Pages\Pages;

if ( ! class_exists( 'WP_Post' ) ) {
	// phpcs:ignore Generic.Files.OneObjectStructurePerFile.MultipleFound
	final class WP_Post {
		/**
		 * Excerpt.
		 *
		 * @var string
		 */
		public $post_excerpt = '';
		/**
		 * Password.
		 *
		 * @var string
		 */
		public $post_password = '';
	}
}

// phpcs:ignore Generic.Files.OneObjectStructurePerFile.MultipleFound
class ReviewFixes258Test extends TestCase {

	/**
	 * The line under a course's name for a course with this excerpt and password.
	 *
	 * @param string $excerpt  Excerpt.
	 * @param string $password Password.
	 * @return string|null
	 */
	private function line( $excerpt, $password ) {
		$post                = new WP_Post();
		$post->post_excerpt  = $excerpt;
		$post->post_password = $password;
		$method              = new ReflectionMethod( Tutor_Adapter::class, 'short_line' );
		$method->setAccessible( true );
		return $method->invoke( null, $post );
	}

	/**
	 * The pages' fonts as served.
	 *
	 * @param mixed $raw Stored.
	 * @return array
	 */
	private function page_fonts( $raw ) {
		$method = new ReflectionMethod( Pages::class, 'page_fonts' );
		$method->setAccessible( true );
		return $method->invoke( null, $raw );
	}

	public function test_a_password_protected_course_has_no_line() {
		$this->assertSame( 'Onsite · 3 weeks', $this->line( 'Onsite · 3 weeks', '' ) );
		$this->assertNull( $this->line( 'Onsite · 3 weeks', 'secret' ) );
	}

	public function test_serves_the_pages_fonts_well_formed_only() {
		$file  = array(
			'url'    => 'https://yallapp.test/fonts/amiri-400.ttf',
			'weight' => 400,
		);
		$fonts = $this->page_fonts(
			array(
				array(
					'family' => 'Amiri',
					'files'  => array( $file ),
				),
				array(
					'family' => 'Bad<name>',
					'files'  => array( $file ),
				),
				array(
					'family' => 'Lora',
					'files'  => array(
						array(
							'url'    => 'http://plain.test/lora.ttf',
							'weight' => 400,
						),
					),
				),
			)
		);
		$this->assertSame(
			array(
				array(
					'family' => 'Amiri',
					'files'  => array( $file ),
				),
			),
			$fonts
		);
		$this->assertSame( array(), $this->page_fonts( 'Amiri' ) );
		$this->assertSame( array(), $this->page_fonts( array_fill( 0, 5, array( 'family' => 'Amiri', 'files' => array( $file ) ) ) ) );
	}
}
