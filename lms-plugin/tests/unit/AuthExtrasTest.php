<?php
/**
 * Bot-check choice and reCAPTCHA answers, consent list parsing and versions,
 * editable tables with fixed choices, PKCE.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Auth\Captcha;
use YallaLMS\Auth\Consents;
use YallaLMS\Auth\Jwt;
use YallaLMS\Auth\Social_Login;
use YallaLMS\Core\Settings;

if ( ! class_exists( 'WP_Error' ) ) {
	class WP_Error { // phpcs:ignore
		public $code;
		public function __construct( $code = '', $message = '', $data = '' ) { // phpcs:ignore
			$this->code = $code;
		}
		public function get_error_code() { // phpcs:ignore
			return $this->code;
		}
	}
}
if ( ! function_exists( '__' ) ) {
	function __( $t ) { // phpcs:ignore
		return $t;
	}
}
if ( ! function_exists( 'sanitize_key' ) ) {
	function sanitize_key( $k ) { // phpcs:ignore
		return preg_replace( '/[^a-z0-9_\-]/', '', strtolower( (string) $k ) );
	}
}
if ( ! function_exists( 'sanitize_text_field' ) ) {
	function sanitize_text_field( $t ) { // phpcs:ignore
		return trim( strip_tags( (string) $t ) );
	}
}

final class AuthExtrasTest extends TestCase {

	public function test_choose_provider() {
		$this->assertSame( '', Captcha::choose( false, false, 'reCAPTCHA' ) );
		$this->assertSame( 'recaptcha', Captcha::choose( true, false, 'Cloudflare Turnstile' ) );
		$this->assertSame( 'turnstile', Captcha::choose( false, true, 'reCAPTCHA' ) );
		$this->assertSame( 'recaptcha', Captcha::choose( true, true, 'reCAPTCHA' ) );
		$this->assertSame( 'turnstile', Captcha::choose( true, true, 'Cloudflare Turnstile' ) );
	}

	public function test_recaptcha_answers() {
		$this->assertTrue( Captcha::judge_recaptcha( array( 'success' => true ), false, 0.5, 'login' ) );
		$this->assertInstanceOf( WP_Error::class, Captcha::judge_recaptcha( array( 'success' => false ), false, 0.5, 'login' ) );
		$this->assertTrue( Captcha::judge_recaptcha( array( 'success' => true, 'score' => 0.7, 'action' => 'login' ), true, 0.5, 'login' ) );
		$this->assertInstanceOf( WP_Error::class, Captcha::judge_recaptcha( array( 'success' => true, 'score' => 0.3, 'action' => 'login' ), true, 0.5, 'login' ) );
		$this->assertInstanceOf( WP_Error::class, Captcha::judge_recaptcha( array( 'success' => true, 'score' => 0.9, 'action' => 'register' ), true, 0.5, 'login' ) );
		$this->assertInstanceOf( WP_Error::class, Captcha::judge_recaptcha( array( 'success' => true ), true, 0.5, 'login' ), 'v3 without a score' );
	}

	public function test_consent_rows() {
		$rows = Consents::rows(
			array(
				array( 'Terms of service', 'https://example.com/terms', 'Sign-up and checkout', 'Mandatory checkbox', 'On' ),
				array( 'Marketing on WhatsApp', 'javascript:alert(1)', 'Sign-up', 'Optional checkbox', 'Off' ),
				array( 'Exam rules', '', 'Checkout', 'Display text only', 'On' ),
				array( '', 'x', 'Sign-up', 'Optional checkbox', 'On' ),
			)
		);
		$this->assertCount( 3, $rows );
		$this->assertSame( 'required', $rows[0]['method'] );
		$this->assertSame( 'https://example.com/terms', $rows[0]['link'] );
		$this->assertSame( '', $rows[1]['link'], 'only http(s) or site links' );
		$this->assertSame( 'Off', $rows[1]['status'] );
		$this->assertSame( 'text', $rows[2]['method'] );
		$this->assertSame( Consents::id( 'terms of service ' ), $rows[0]['id'] );
		$this->assertTrue( Consents::shown_on( 'Sign-up and checkout', 'checkout' ) );
		$this->assertTrue( Consents::shown_on( 'Sign-up', 'signup' ) );
		$this->assertFalse( Consents::shown_on( 'Sign-up', 'checkout' ) );
	}

	public function test_consent_versions_go_up_on_change_only() {
		$rows = Consents::rows( array( array( 'Refunds', 'https://example.com/r', 'Checkout', 'Mandatory checkbox', 'On' ) ) );
		$v1   = Consents::next_versions( array(), $rows );
		$this->assertSame( 1, $v1[ $rows[0]['id'] ]['v'] );
		$this->assertSame( $v1, Consents::next_versions( $v1, $rows ) );
		$rows[0]['link'] = 'https://example.com/r2';
		$v2              = Consents::next_versions( $v1, $rows );
		$this->assertSame( 2, $v2[ $rows[0]['id'] ]['v'] );
	}

	public function test_consents_from_request() {
		$this->assertSame( array( 'c1', 'terms' ), Consents::from_request( array( 'consents' => array( 'c1' => 1, 'c2' => 0 ), 'agree' => 1 ) ) );
		$this->assertSame( array( 'c3' ), Consents::from_request( array( 'consents' => array( 'c3' ) ) ) );
	}

	public function test_table_with_choices() {
		$choices = array( null, null, array( 'Sign-up', 'Checkout' ), array( 'On', 'Off' ) );
		$out     = Settings::clean_rows(
			array(
				array( 'Refunds', '', 'Checkout', 'Off' ),
				array( 'Bad', '', 'Nowhere', 'Maybe' ),
				array( '', '', 'Checkout', 'On' ),
			),
			4,
			$choices
		);
		$this->assertSame( array( array( 'Refunds', '', 'Checkout', 'Off' ), array( 'Bad', '', 'Sign-up', 'On' ) ), $out );
	}

	public function test_pkce_s256() {
		// RFC 7636 appendix B.
		$this->assertSame( 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM', Social_Login::pkce_challenge( 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk' ) );
		$this->assertSame( 'abc', Jwt::b64url_decode( Jwt::b64url( 'abc' ) ) );
	}
}
