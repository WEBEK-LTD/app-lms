<?php
/**
 * Yalla SEO: the pure parts (text matching, keywords, alt text, durations,
 * word counts, verification codes, analytics IDs, redirects, robots.txt).
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Seo\Analytics;
use YallaLMS\Seo\Auto;
use YallaLMS\Seo\Head;
use YallaLMS\Seo\Index_Now;
use YallaLMS\Seo\Meta;
use YallaLMS\Seo\Redirects;
use YallaLMS\Seo\Robots;
use YallaLMS\Seo\Schema;

if ( ! function_exists( 'wp_strip_all_tags' ) ) {
	function wp_strip_all_tags( $text ) {
		return trim( strip_tags( (string) $text ) );
	}
}
if ( ! function_exists( 'strip_shortcodes' ) ) {
	function strip_shortcodes( $text ) {
		return preg_replace( '/\[[^\]]*\]/', '', (string) $text );
	}
}
if ( ! function_exists( 'wp_parse_url' ) ) {
	function wp_parse_url( $url, $component = -1 ) {
		return parse_url( (string) $url, $component ); // phpcs:ignore WordPress.WP.AlternativeFunctions.parse_url_parse_url -- test stub.
	}
}
if ( ! function_exists( 'home_url' ) ) {
	function home_url( $path = '' ) {
		return 'https://example.com' . $path;
	}
}

final class SeoTest extends TestCase {

	public function test_arabic_text_is_unified() {
		$this->assertSame( Auto::norm( 'تعلّم البرمجة' ), Auto::norm( 'تعلم البرمجه' ) );
		$this->assertSame( 'اكاديميه', Auto::norm( 'أكاديمية' ) );
		$this->assertSame( 'course for beginners', Auto::norm( '<b>Course</b> — for beginners!' ) );
	}

	public function test_stems() {
		$this->assertSame( 'course', Auto::stem( 'courses' ) );
		$this->assertSame( 'category', Auto::stem( 'categories' ) );
		$this->assertSame( 'class', Auto::stem( 'class' ) );
		$this->assertSame( 'برمجه', Auto::stem( 'البرمجه' ) );
		$this->assertSame( 'تطبيق', Auto::stem( 'والتطبيق' ) );
	}

	public function test_keyword_score() {
		$doc = array(
			'title'  => ' ' . Auto::norm( 'Build your first app' ) . ' ',
			'body'   => ' ' . Auto::norm( 'This course shows how to build your first app and publish it.' ) . ' ',
			'slug'   => ' first app ',
			'tTitle' => Auto::tokens( Auto::norm( 'Build your first app' ) ),
			'tBody'  => Auto::tokens( Auto::norm( 'This course shows how to build your first app and publish it.' ) ),
			'tSlug'  => Auto::tokens( 'first app' ),
		);
		$this->assertGreaterThan( 12, Auto::score( 'first app', $doc ) );
		$this->assertSame( 0, Auto::score( 'photography course', $doc ) );
		$this->assertTrue( Auto::in_title( 'build an app', $doc ) );
		$this->assertFalse( Auto::in_title( 'publish', $doc ) );
	}

	public function test_alt_text_from_file_names() {
		$this->assertSame( 'Student laptop desk', Auto::alt_from_file( '/up/student-laptop-desk-1024x640.jpg' ) );
		$this->assertSame( '', Auto::alt_from_file( 'IMG_20240101_123456.jpg' ) );
		$this->assertSame( '', Auto::alt_from_file( 'a1b2c3d4e5f6.png' ) );
		$this->assertSame( 'OSCE practice room', Auto::alt_from_file( 'OSCE_practice_room.webp' ) );
	}

	public function test_keyword_titles() {
		$this->assertSame( 'How to Publish an App?', Auto::kw_title( 'how to publish an app' ) );
		$this->assertSame( 'كيف تنشر تطبيقك', Auto::kw_title( 'كيف تنشر تطبيقك' ) );
		$this->assertSame( 'SEO for Beginners', Auto::kw_title( 'SEO for beginners' ) );
	}

	public function test_lines() {
		$this->assertSame( array( 'one', 'Two words' ), Auto::lines( "one\n  Two   words \n\nONE" ) );
	}

	public function test_durations_and_words() {
		$this->assertSame( 'PT1H30M', Schema::duration( 90 ) );
		$this->assertSame( 'PT2H', Schema::duration( 120 ) );
		$this->assertSame( 'PT45M', Schema::duration( 45 ) );
		$this->assertSame( 'PT0M', Schema::duration( 0 ) );
		$this->assertSame( 5, Schema::word_count( '<p>Learn to <b>build</b> apps today</p>' ) );
		$this->assertSame( 3, Schema::word_count( 'تعلم بناء التطبيقات' ) );
	}

	public function test_prune_drops_empty_values() {
		$this->assertSame(
			array(
				'a' => 1,
				'c' => array( 'd' => 'x' ),
			),
			Schema::prune(
				array(
					'a' => 1,
					'b' => '',
					'c' => array(
						'd' => 'x',
						'e' => null,
						'f' => array(),
					),
				)
			)
		);
	}

	public function test_verification_codes() {
		$this->assertSame( 'abc123XYZ_-', Head::verify_code( 'abc123XYZ_-' ) );
		$this->assertSame( 'abc123', Head::verify_code( '<meta name="google-site-verification" content="abc123" />' ) );
		$this->assertSame( '', Head::verify_code( '"><script>' ) );
		$this->assertSame( '', Head::verify_code( '' ) );
	}

	public function test_analytics_ids() {
		$this->assertSame( 'G-ABC123XYZ', Analytics::id( 'ga4', ' g-abc123xyz ' ) );
		$this->assertSame( '', Analytics::id( 'ga4', 'UA-1234-1' ) );
		$this->assertSame( 'GTM-AB12CD', Analytics::id( 'gtm', 'gtm-ab12cd' ) );
		$this->assertSame( '12345678', Analytics::id( 'yandex_metrica', '12345678' ) );
		$this->assertSame( '', Analytics::id( 'clarity', 'x";alert(1)//' ) );
	}

	public function test_template_variables_from_other_plugins() {
		$this->assertSame( '%title% %sep% %sitename%', Meta::convert_vars( '%%title%% %%sep%% %%sitename%%' ) );
		$this->assertSame( '%title% %tagline% %year%', Meta::convert_vars( '%title% %sitedesc% %currentyear%' ) );
	}

	public function test_cut_keeps_whole_words() {
		$this->assertSame( 'Learn to build…', Meta::cut( 'Learn to build apps', 16 ) );
		$this->assertSame( 'Short', Meta::cut( 'Short', 10 ) );
	}

	public function test_redirect_paths() {
		$this->assertSame( '/old-page/', Redirects::norm( 'https://example.com/Old-Page?x=1' ) );
		$this->assertSame( '/', Redirects::norm( '/' ) );
		$this->assertSame( '/courses/*', Redirects::norm( '/courses/*' ) );
		$this->assertSame( '/دورة/', Redirects::norm( '/%D8%AF%D9%88%D8%B1%D8%A9' ) );
	}

	public function test_wildcard_targets_keep_the_host() {
		$this->assertTrue( Redirects::star_safe( '/new/' ) );
		$this->assertTrue( Redirects::star_safe( 'https://example.org/new/' ) );
		$this->assertFalse( Redirects::star_safe( 'https://' ) );
		$this->assertFalse( Redirects::star_safe( 'https://example.org' ) );
		$this->assertFalse( Redirects::star_safe( '//' ) );
		$this->assertFalse( Redirects::star_safe( '/\\' ) );
		$this->assertFalse( Redirects::star_safe( 'https://user@' ) );
		$this->assertSame( '/new/a/b/', Redirects::carry( '/new/', 'a/b/' ) );
		$this->assertSame( 'https://example.org/new/evil.com/', Redirects::carry( 'https://example.org/new/', '//evil.com/' ) );
		$this->assertSame( 'https://', Redirects::carry( 'https://', 'evil.com/' ) );
		$this->assertSame( 'https://example.org', Redirects::carry( 'https://example.org', '.evil.com/' ) );
	}

	public function test_wildcard_target_never_lets_the_request_pick_the_host() {
		// On this site and on another site with its host fixed, the rest of the request is carried over.
		$this->assertSame( '/new/a/b/', Redirects::carry( '/new/', 'a/b/' ) );
		$this->assertSame( 'https://example.com/new/a/', Redirects::carry( 'https://example.com/new/', 'a/' ) );
		$this->assertSame( 'https://example.com/a/', Redirects::carry( 'https://example.com/', '/a/' ) );
		// A target that ends before its host is complete keeps only what the administrator typed.
		$this->assertSame( 'https://', Redirects::carry( 'https://', 'evil.example/' ) );
		$this->assertSame( 'http://example.com', Redirects::carry( 'http://example.com', '.evil.example/' ) );
		$this->assertSame( 'example', Redirects::carry( 'example', '.evil.example/' ) );
		$this->assertSame( '//', Redirects::carry( '//', 'evil.example/' ) );
	}

	public function test_baidu_push_is_https_only() {
		$url = Index_Now::baidu_url( ' Abc12345token ' );
		$this->assertStringStartsWith( 'https://data.zz.baidu.com/urls?site=', $url );
		$this->assertStringEndsWith( '&token=Abc12345token', $url );
		$this->assertStringNotContainsString( 'http://', $url );
		// No push (and nothing sent) without a token in Baidu's format.
		$this->assertSame( '', Index_Now::baidu_url( '' ) );
		$this->assertSame( '', Index_Now::baidu_url( 'short' ) );
		$this->assertSame( '', Index_Now::baidu_url( 'abc12345&x=1' ) );
	}

	public function test_robots_blocking_everything() {
		$this->assertTrue( Robots::blocks_all( "User-agent: *\nDisallow: /\n" ) );
		$this->assertFalse( Robots::blocks_all( "User-agent: *\nDisallow: /wp-admin/\n\nUser-agent: GPTBot\nDisallow: /\n" ) );
		$this->assertContains( 'GPTBot', Robots::training_bots() );
		$this->assertNotContains( 'OAI-SearchBot', Robots::training_bots() );
	}
}
