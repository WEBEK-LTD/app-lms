<?php
/**
 * Email campaigns: the builder's HTML (escaping, light markup, merge tags),
 * the HTML-code cleaning, link signatures and the click allowlist, and every
 * ready-made template (renders, balanced tags, a preheader and an
 * unsubscribe link).
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Marketing\Email_Builder;
use YallaLMS\Marketing\Signer;
use YallaLMS\Marketing\Templates;
use YallaLMS\Marketing\Tracking;

if ( ! function_exists( '__' ) ) {
	function __( $t ) { // phpcs:ignore
		return $t;
	}
}
if ( ! defined( 'DAY_IN_SECONDS' ) ) {
	define( 'DAY_IN_SECONDS', 86400 );
}

final class CampaignsTest extends TestCase {

	/**
	 * Renders blocks with a fixed look.
	 *
	 * @param array $blocks Blocks.
	 * @param bool  $rtl    Right to left.
	 * @return string
	 */
	private function render( array $blocks, $rtl = false ) {
		return Email_Builder::render(
			Email_Builder::clean_blocks( $blocks ),
			Email_Builder::clean_style( array( 'brand' => '#0b8a5a' ) ),
			array(
				'subject'   => 'Hello',
				'preheader' => 'A short line',
				'site'      => 'Academy',
				'rtl'       => $rtl,
			)
		);
	}

	/**
	 * Tags that open but never close, or close without opening (comments,
	 * Outlook's conditional parts and void tags left out).
	 *
	 * @param string $html HTML.
	 * @return string[] Problems.
	 */
	private function unbalanced( $html ) {
		$html  = preg_replace( '/<!--.*?-->/s', '', $html );
		$html  = preg_replace( '/<!doctype[^>]*>/i', '', $html );
		$void  = array( 'br', 'img', 'meta', 'hr', 'input', 'link', 'col', 'source', 'wbr', 'area', 'base' );
		$stack = array();
		$bad   = array();
		preg_match_all( '#<(/?)([a-zA-Z][a-zA-Z0-9:]*)\b[^>]*?(/?)>#', $html, $m, PREG_SET_ORDER );
		foreach ( $m as $t ) {
			$name = strtolower( $t[2] );
			if ( in_array( $name, $void, true ) || '/' === $t[3] ) {
				continue;
			}
			if ( '' === $t[1] ) {
				$stack[] = $name;
				continue;
			}
			$top = array_pop( $stack );
			if ( $top !== $name ) {
				$bad[] = 'closing ' . $name . ' while ' . $top . ' is open';
				break;
			}
		}
		foreach ( $stack as $open ) {
			$bad[] = 'unclosed ' . $open;
		}
		return $bad;
	}

	public function test_text_is_escaped_and_markup_is_light() {
		$html = Email_Builder::markup( "Hi <script>x</script> **bold** and *it*\n\n[site](https://example.com/a?b=1&c=2) [bad](javascript:alert(1))" );
		$this->assertStringNotContainsString( '<script>', $html );
		$this->assertStringContainsString( '&lt;script&gt;', $html );
		$this->assertStringContainsString( '<strong>bold</strong>', $html );
		$this->assertStringContainsString( '<em>it</em>', $html );
		$this->assertStringContainsString( 'href="https://example.com/a?b=1&amp;c=2"', $html );
		$this->assertStringNotContainsString( 'javascript:', $html );
		$this->assertSame( 2, substr_count( $html, '<p ' ) );
	}

	public function test_blocks_are_cleaned() {
		$b = Email_Builder::clean_blocks(
			array(
				array(
					'type'  => 'button',
					'label' => 'Go',
					'url'   => 'javascript:alert(1)',
					'color' => 'red;background:url(x)',
				),
				array( 'type' => 'script' ),
				'nope',
				array(
					'type'   => 'quote',
					'text'   => 'Good',
					'rating' => 9,
				),
			)
		);
		$this->assertCount( 2, $b );
		$this->assertSame( '', $b[0]['url'] );
		$this->assertSame( '', $b[0]['color'] );
		$this->assertSame( 5, $b[1]['rating'] );
	}

	public function test_render_escapes_and_has_footer() {
		$html = $this->render(
			array(
				array(
					'type' => 'heading',
					'text' => '<img src=x onerror=alert(1)>',
				),
				array(
					'type'  => 'button',
					'label' => 'Join "now"',
					'url'   => 'https://example.com/?a=1&b=2',
				),
			)
		);
		$this->assertStringNotContainsString( '<img src=x', $html );
		$this->assertStringContainsString( 'Join &quot;now&quot;', $html );
		$this->assertStringContainsString( 'href="{unsubscribe_url}"', $html );
		$this->assertStringContainsString( 'A short line', $html );
		$this->assertStringContainsString( 'v:roundrect', $html );
		$this->assertSame( array(), $this->unbalanced( $html ) );
	}

	public function test_right_to_left() {
		$html = $this->render(
			array(
				array(
					'type' => 'text',
					'text' => 'مرحبا',
				),
			),
			true
		);
		$this->assertStringContainsString( 'dir="rtl"', $html );
		$this->assertStringContainsString( 'text-align:right', $html );
	}

	public function test_merge_tags() {
		$vars = array(
			'first_name'      => '<b>Sam</b>',
			'site_url'        => 'https://example.com/',
			'unsubscribe_url' => 'https://example.com/?yl_mail=unsub&c=1&u=2&s=abc',
		);
		$html = Email_Builder::merge( '<p>Hi {first_name}</p><a href="{unsubscribe_url}">x</a> {unknown}', $vars );
		$this->assertStringContainsString( 'Hi &lt;b&gt;Sam&lt;/b&gt;', $html );
		$this->assertStringContainsString( 'href="https://example.com/?yl_mail=unsub&amp;c=1&amp;u=2&amp;s=abc"', $html );
		$this->assertStringContainsString( '{unknown}', $html );
		$this->assertSame( 'Hi <b>Sam</b>', Email_Builder::merge( 'Hi {first_name}', $vars, true ) );
	}

	public function test_html_mode_is_cleaned() {
		$html = Email_Builder::from_html(
			'<html><body><p onclick="x()">Hi</p><script>alert(1)</script><a href="javascript:alert(1)">a</a><iframe src="https://evil.example"></iframe><form><input></form></body></html>',
			array( 'preheader' => 'Pre' )
		);
		$this->assertStringNotContainsString( 'onclick', $html );
		$this->assertStringNotContainsString( '<script', $html );
		$this->assertStringNotContainsString( 'javascript:', $html );
		$this->assertStringNotContainsString( '<iframe', $html );
		$this->assertStringNotContainsString( '<form', $html );
		$this->assertStringContainsString( '{unsubscribe_url}', $html );
		$this->assertStringContainsString( 'Pre', $html );
		// Code that places the unsubscribe link itself gets no second footer.
		$own = Email_Builder::from_html( '<body><a href="{unsubscribe_url}">Leave</a></body>' );
		$this->assertSame( 1, substr_count( $own, '{unsubscribe_url}' ) );
	}

	public function test_signatures() {
		$key = str_repeat( 'k', 40 );
		$sig = Signer::sign( 'click|5|9|https://example.com/', $key );
		$this->assertSame( 32, strlen( $sig ) );
		$this->assertTrue( Signer::verify( 'click|5|9|https://example.com/', $sig, $key ) );
		$this->assertFalse( Signer::verify( 'click|5|10|https://example.com/', $sig, $key ) );
		$this->assertFalse( Signer::verify( 'click|5|9|https://evil.example/', $sig, $key ) );
		$this->assertFalse( Signer::verify( 'click|5|9|https://example.com/', 'short', $key ) );
		$this->assertFalse( Signer::verify( 'click|5|9|https://example.com/', null, $key ) );
		$this->assertSame( 'https://example.com/?a=1&b=2', Signer::unb64( Signer::b64( 'https://example.com/?a=1&b=2' ) ) );
		$this->assertSame( 'click|5|9|x', Tracking::payload( 'click', '5', 9, 'x' ) );
	}

	public function test_click_allowlist_and_link_rewrite() {
		$html    = '<a href="https://example.com/course/">c</a><a href="https://example.com/?a=1&amp;b=2">q</a><a href="mailto:x@example.com">m</a><a href="https://example.com/unsub">u</a>';
		$allowed = Email_Builder::links( $html );
		$this->assertSame( array( 'https://example.com/course/', 'https://example.com/?a=1&b=2', 'https://example.com/unsub' ), $allowed );
		$this->assertTrue( Tracking::link_allowed( 'https://example.com/course/', $allowed ) );
		$this->assertFalse( Tracking::link_allowed( 'https://evil.example/', $allowed ) );
		$this->assertFalse( Tracking::link_allowed( 'javascript:alert(1)', array( 'javascript:alert(1)' ) ) );
		$this->assertFalse( Tracking::link_allowed( '', $allowed ) );
		$out = Email_Builder::track_links(
			$html,
			function ( $u ) {
				return 'https://site.example/t?l=' . rawurlencode( $u );
			},
			array( 'https://example.com/unsub' )
		);
		$this->assertStringContainsString( 'href="https://site.example/t?l=https%3A%2F%2Fexample.com%2Fcourse%2F"', $out );
		$this->assertStringContainsString( 'href="mailto:x@example.com"', $out );
		$this->assertStringContainsString( 'href="https://example.com/unsub"', $out );
	}

	public function test_every_template_renders_well() {
		$this->assertGreaterThanOrEqual( 10, count( Templates::KEYS ) );
		$this->assertSame( Templates::KEYS, array_keys( Templates::catalog() ) );
		foreach ( array( false, true ) as $rtl ) {
			foreach ( Templates::KEYS as $key ) {
				$sub  = Templates::subject( $key );
				$html = Email_Builder::render(
					Templates::blocks( $key ),
					Email_Builder::clean_style( array() ),
					array(
						'subject'   => $sub['subject'],
						'preheader' => $sub['preheader'],
						'site'      => 'Academy',
						'rtl'       => $rtl,
					)
				);
				$this->assertNotEmpty( Templates::blocks( $key ), $key );
				$this->assertSame( array(), $this->unbalanced( $html ), $key );
				$this->assertStringContainsString( 'href="{unsubscribe_url}"', $html, $key );
				$this->assertStringContainsString( 'display:none', $html, $key );
				$this->assertStringContainsString( Email_Builder::text( $sub['preheader'] ), $html, $key );
				$this->assertStringContainsString( 'max-width:600px', $html, $key );
				$this->assertStringNotContainsString( 'gradient', $html, $key );
				$doc = new DOMDocument();
				$this->assertTrue( @$doc->loadHTML( '<?xml encoding="utf-8"?>' . $html ), $key ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- HTML5 tags warn in libxml.
				$this->assertGreaterThan( 0, $doc->getElementsByTagName( 'table' )->length, $key );
			}
		}
	}

	/** Active content can't come back after one pass, or slip in without a space before on…. */
	public function test_strip_active_has_no_bypass() {
		$cases = array(
			'<img/onerror=alert(1) src=x>',
			'<scr<script>ipt>alert(1)</scr</script>ipt>',
			'<a href="x"onclick="y">t</a>',
			'<svg><script>1</script></svg>',
			'<p onmouseover = "x">a</p>',
			'<a href="JaVaScRiPt:alert(1)">a</a>',
			'<iframe src="//x"></iframe>',
		);
		foreach ( $cases as $html ) {
			$out = \YallaLMS\Marketing\Email_Builder::strip_active( $html );
			$this->assertDoesNotMatchRegularExpression( '#<\s*(script|iframe|svg)\b#i', $out, $html );
			$this->assertDoesNotMatchRegularExpression( '#[\s/"\']on[a-z]+\s*=#i', $out, $html );
			$this->assertStringNotContainsStringIgnoringCase( 'javascript:', $out, $html );
		}
		$this->assertSame( '<div style="color:red" data-on="1">ok</div>', \YallaLMS\Marketing\Email_Builder::strip_active( '<div style="color:red" data-on="1">ok</div>' ) );
	}
}
