<?php
/**
 * Code message template and email footer.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Auth\Auth_Service;
use YallaLMS\Core\Mailer;

if ( ! function_exists( 'esc_html' ) ) {
	function esc_html( $t ) { // phpcs:ignore
		return htmlspecialchars( (string) $t, ENT_QUOTES, 'UTF-8' );
	}
}

final class AuthMessagesTest extends TestCase {

	public function test_code_message_fills_placeholders() {
		$this->assertSame( '482913 is your Atelier code. 7 minutes.', Auth_Service::fill_code_message( '{code} is your {site} code. {minutes} minutes.', '482913', 'Atelier', 7 ) );
	}

	public function test_code_message_in_arabic_keeps_the_code() {
		$this->assertSame( 'رمزك 0042 لموقع أتيليه', Auth_Service::fill_code_message( 'رمزك {code} لموقع {site}', '0042', 'أتيليه', 10 ) );
	}

	public function test_code_message_without_placeholder_still_carries_the_code() {
		$this->assertSame( '123456 Your sign-in code for Atelier.', Auth_Service::fill_code_message( 'Your sign-in code for {site}.', '123456', 'Atelier', 10 ) );
	}

	public function test_plain_footer() {
		$this->assertSame( "Hello\n\n--\nYou get this from Atelier.\n", Mailer::append_footer( "Hello\n\n", 'You get this from Atelier.', false ) );
	}

	public function test_empty_footer_leaves_body() {
		$this->assertSame( 'Hello', Mailer::append_footer( 'Hello', '  ', false ) );
	}

	public function test_html_footer_is_escaped() {
		$out = Mailer::append_footer( '<p>Hi</p>', 'A & <b>B</b>', true );
		$this->assertStringStartsWith( '<p>Hi</p><p ', $out );
		$this->assertStringContainsString( 'A &amp; &lt;b&gt;B&lt;/b&gt;', $out );
	}
}
