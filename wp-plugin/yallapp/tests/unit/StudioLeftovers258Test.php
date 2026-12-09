<?php
/**
 * The Studio review's leftovers: the sign-in's Create account page only on this site and
 * never one to buy, pay or order (in English, Arabic or Turkish, or a page by its number),
 * per language when the site has one in each; and every LMS adapter's course summary with
 * the short line under its name (its excerpt), as Tutor LMS's.
 *
 * @package Yallapp
 */

use PHPUnit\Framework\TestCase;
use Yallapp\Lms\Base_Adapter;
use Yallapp\Pages\Studio_Screens;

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
class StudioLeftovers258Test extends TestCase {

	/**
	 * The band sign-in as served for this site, with these fields.
	 *
	 * @param array  $extra Fields.
	 * @param string $site  The site's address.
	 * @return array
	 */
	private function band( array $extra, $site = 'https://academy.test' ) {
		$screens = Studio_Screens::of_status( array( 'screens' => array( 'sign_in' => array_merge( array( 'style' => 'band' ), $extra ) ) ), $site );
		return $screens['sign_in'];
	}

	public function test_create_account_only_on_this_site() {
		$this->assertSame( 'https://academy.test/student-registration/', $this->band( array( 'register_url' => 'https://academy.test/student-registration/' ) )['register_url'] );
		$this->assertSame( 'https://www.academy.test/join/', $this->band( array( 'register_url' => 'https://www.academy.test/join/' ) )['register_url'] );
		$this->assertArrayNotHasKey( 'register_url', $this->band( array( 'register_url' => 'https://evil.example/register/' ) ) );
		$this->assertArrayNotHasKey( 'register_url', $this->band( array( 'register_url' => 'https://academy.test.evil.example/register/' ) ) );
		$this->assertArrayNotHasKey( 'register_url', $this->band( array( 'register_url' => 'https://academy.test/join/' ), '' ) );
	}

	public function test_create_account_never_a_page_to_buy_or_pay() {
		$selling = array(
			'https://academy.test/checkout/',
			'https://academy.test/?page_id=12',
			'https://academy.test/?p=12',
			'https://academy.test/?add-to-cart=3',
			'https://academy.test/ar/' . rawurlencode( 'السلة' ) . '/',
			'https://academy.test/ar/' . rawurlencode( 'إتمام-الطلب' ) . '/',
			'https://academy.test/tr/sepetim/',
			'https://academy.test/tr/' . rawurlencode( 'ödeme' ) . '/',
			'https://academy.test/tr/satin-al/',
			'https://academy.test/c%61rt%zz/',
			'https://academy.test/' . rawurlencode( rawurlencode( 'السلة' ) ) . '/',
		);
		foreach ( $selling as $url ) {
			$this->assertTrue( Studio_Screens::selling_url( $url ), $url );
			$this->assertArrayNotHasKey( 'register_url', $this->band( array( 'register_url' => $url ) ), $url );
		}
		$fine = array(
			'https://academy.test/student-registration/',
			'https://academy.test/ar/' . rawurlencode( 'تسجيل-الطلاب' ) . '/',
			'https://academy.test/tr/ogrenci-kaydi/',
			'https://academy.test/ar/dashboard/free_lectures/',
			'https://academy.test/about%zz/',
			'https://academy.test/join/?lang=ar',
		);
		foreach ( $fine as $url ) {
			$this->assertFalse( Studio_Screens::selling_url( $url ), $url );
		}
	}

	public function test_create_account_per_language_each_checked() {
		$look = $this->band(
			array(
				'register_url'  => 'https://academy.test/student-registration/',
				'register_urls' => array(
					'en'  => 'https://academy.test/student-registration/',
					'ar'  => 'https://academy.test/ar/student-registration/',
					'tr'  => 'https://elsewhere.test/kayit/',
					'x y' => 'https://academy.test/x/',
				),
			)
		);
		$this->assertSame(
			array(
				'en' => 'https://academy.test/student-registration/',
				'ar' => 'https://academy.test/ar/student-registration/',
			),
			$look['register_urls']
		);
		// Without the page itself, none per language either.
		$this->assertArrayNotHasKey( 'register_urls', $this->band( array( 'register_urls' => array( 'ar' => 'https://academy.test/ar/join/' ) ) ) );
	}

	public function test_every_adapter_sends_the_short_line() {
		$post               = new WP_Post();
		$post->post_excerpt = '<p>Onsite · 1.5 days</p>';
		$this->assertSame( 'Onsite · 1.5 days', Base_Adapter::summary_line( $post ) );
		$post->post_excerpt = str_repeat( 'long ', 30 );
		$this->assertNull( Base_Adapter::summary_line( $post ) );
		$post->post_excerpt  = 'Onsite';
		$post->post_password = 'secret';
		$this->assertNull( Base_Adapter::summary_line( $post ) );
		foreach ( array( 'learndash', 'learnpress', 'lifterlms', 'masteriyo', 'masterstudy', 'sensei' ) as $lms ) {
			// phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
			$source = file_get_contents( dirname( __DIR__, 2 ) . "/includes/lms/class-{$lms}-adapter.php" );
			$this->assertStringContainsString( "'categories'   => ", $source, $lms );
			$this->assertStringContainsString( "'subtitle'     => self::summary_line( \$post )", $source, $lms );
		}
	}
}
