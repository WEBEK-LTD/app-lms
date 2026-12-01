<?php
/**
 * Integrations: Mailchimp data centre and member id, ActiveCampaign API base,
 * Google Sheets range / spreadsheet id / row, Google Meet event body and link,
 * and the service-account JWT (RS256) Google checks.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Integrations\Mailchimp;
use YallaLMS\Integrations\ActiveCampaign;
use YallaLMS\Integrations\Google_Sheets;
use YallaLMS\Integrations\Google_Auth;
use YallaLMS\Live\Google_Meet;

final class ConnectServicesTest extends TestCase {

	public static function setUpBeforeClass(): void {
		require_once __DIR__ . '/theme-stubs.php';
	}

	public function test_mailchimp_data_centre_and_member_hash() {
		$this->assertSame( 'us21', Mailchimp::dc( str_repeat( '0123456789abcdef', 2 ) . '-us21' ) );
		$this->assertSame( '', Mailchimp::dc( 'no-dc-here-x' ) );
		$this->assertSame( '', Mailchimp::dc( 'abc' ) );
		$this->assertSame( md5( 'sara@example.com' ), Mailchimp::member_hash( ' Sara@Example.com ' ) );
		$b = Mailchimp::member_body( 'a@b.co', 'Sara', 'Adel', '+201098765432' );
		$this->assertSame( 'subscribed', $b['status_if_new'] );
		$this->assertSame( '+201098765432', $b['merge_fields']['PHONE'] );
		$this->assertArrayNotHasKey( 'PHONE', Mailchimp::member_body( 'a@b.co', 'S', 'A' )['merge_fields'] );
	}

	public function test_activecampaign_base() {
		$this->assertSame( 'https://acme.api-us1.com/api/3', ActiveCampaign::base( 'https://ACME.api-us1.com' ) );
		$this->assertSame( 'https://acme.api-us1.com/api/3', ActiveCampaign::base( 'https://acme.api-us1.com/api/3/' ) );
		$this->assertSame( '', ActiveCampaign::base( 'http://acme.api-us1.com' ) );
		$this->assertSame( '', ActiveCampaign::base( 'acme' ) );
	}

	public function test_sheets_helpers() {
		$this->assertSame( "'Sheet1'!A1", Google_Sheets::range( '' ) );
		$this->assertSame( "'Results ''A'''!A1", Google_Sheets::range( "Results 'A'" ) );
		$this->assertSame( '1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789', Google_Sheets::spreadsheet_id( 'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789/edit#gid=0' ) );
		$this->assertSame( '', Google_Sheets::spreadsheet_id( 'not an id' ) );
		$row = Google_Sheets::row(
			array(
				'label'         => 'Exam results',
				'student_name'  => '=HYPERLINK("x")',
				'student_email' => 'a@b.co',
				'course'        => 'Biology',
				'item'          => 'Final',
				'result'        => '-5',
				'url'           => 'https://x.test/',
			),
			'2026-12-01 10:00'
		);
		$this->assertSame( "'=HYPERLINK(\"x\")", $row[2], 'formulas stay text' );
		$this->assertSame( '-5', $row[6], 'numbers stay numbers' );
		$this->assertCount( 8, $row );
	}

	public function test_meet_event_body_and_link() {
		$b = Google_Meet::event_body(
			array(
				'title'     => 'Week 2',
				'starts_at' => 1796083200,
				'duration'  => 45,
				'timezone'  => 'Africa/Cairo',
				'agenda'    => 'Review',
			),
			'yl-req'
		);
		$this->assertSame( '2026-12-01T00:00:00Z', $b['start']['dateTime'] );
		$this->assertSame( '2026-12-01T00:45:00Z', $b['end']['dateTime'] );
		$this->assertSame( 'hangoutsMeet', $b['conferenceData']['createRequest']['conferenceSolutionKey']['type'] );
		$this->assertArrayNotHasKey( 'conferenceData', Google_Meet::event_body( array( 'title' => 'x', 'starts_at' => 1, 'duration' => 5, 'timezone' => 'UTC' ) ) );
		$this->assertSame( 'https://meet.google.com/aaa', Google_Meet::link_of( array( 'conferenceData' => array( 'entryPoints' => array( array( 'entryPointType' => 'phone', 'uri' => 'tel:1' ), array( 'entryPointType' => 'video', 'uri' => 'https://meet.google.com/aaa' ) ) ) ) ) );
		$this->assertSame( 'https://meet.google.com/bbb', Google_Meet::link_of( array( 'hangoutLink' => 'https://meet.google.com/bbb' ) ) );
	}

	public function test_service_account_jwt_rs256() {
		$k = openssl_pkey_new(
			array(
				'private_key_bits' => 2048,
				'private_key_type' => OPENSSL_KEYTYPE_RSA,
			)
		);
		openssl_pkey_export( $k, $pem );
		$jwt   = Google_Auth::service_assertion(
			array(
				'client_email'   => 'svc@p.iam.gserviceaccount.com',
				'private_key'    => $pem,
				'private_key_id' => 'kid1',
			),
			'https://www.googleapis.com/auth/spreadsheets',
			1796083200
		);
		$parts = explode( '.', $jwt );
		$this->assertCount( 3, $parts );
		$dec  = function ( $p ) {
			return base64_decode( strtr( $p, '-_', '+/' ) );
		};
		$head = json_decode( $dec( $parts[0] ), true );
		$body = json_decode( $dec( $parts[1] ), true );
		$this->assertSame( array( 'alg' => 'RS256', 'typ' => 'JWT', 'kid' => 'kid1' ), $head );
		$this->assertSame( 'https://oauth2.googleapis.com/token', $body['aud'] );
		$this->assertSame( 1796083200 + 3600, $body['exp'] );
		$pub = openssl_pkey_get_details( $k )['key'];
		$this->assertSame( 1, openssl_verify( $parts[0] . '.' . $parts[1], $dec( $parts[2] ), $pub, OPENSSL_ALGO_SHA256 ) );
		$this->assertSame( '', Google_Auth::service_assertion( array( 'client_email' => 'x' ), 's', 1 ) );
	}
}
