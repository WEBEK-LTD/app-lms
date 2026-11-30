<?php
/**
 * Zoom: the "Create a meeting" body from our settings, and reading Zoom's
 * meeting, recording and error responses.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Live\Zoom;

final class ZoomTest extends TestCase {

	public function test_meeting_body_is_a_scheduled_meeting_in_utc() {
		$body = Zoom::meeting_body(
			array(
				'title'     => 'Week 1 review',
				'starts_at' => gmmktime( 16, 0, 0, 12, 1, 2026 ),
				'duration'  => 45,
				'timezone'  => 'Africa/Cairo',
				'agenda'    => 'Cell membranes',
			),
			array(
				'join_before_host'      => false,
				'host_video_on'         => true,
				'participants_video_on' => false,
				'mute_on_entry'         => true,
				'waiting_room'          => true,
				'record_to_cloud'       => true,
			)
		);
		$this->assertSame( 2, $body['type'] );
		$this->assertSame( 'Week 1 review', $body['topic'] );
		$this->assertSame( '2026-12-01T16:00:00Z', $body['start_time'] );
		$this->assertSame( 45, $body['duration'] );
		$this->assertSame( 'Africa/Cairo', $body['timezone'] );
		$this->assertSame( 'Cell membranes', $body['agenda'] );
		$this->assertSame(
			array(
				'join_before_host'  => false,
				'host_video'        => true,
				'participant_video' => false,
				'mute_upon_entry'   => true,
				'waiting_room'      => true,
				'auto_recording'    => 'cloud',
			),
			$body['settings']
		);
	}

	public function test_meeting_body_limits() {
		$body = Zoom::meeting_body(
			array(
				'title'     => str_repeat( 'a', 260 ),
				'starts_at' => 0,
				'duration'  => 0,
				'timezone'  => 'Not/AZone',
			),
			array()
		);
		$this->assertSame( 200, strlen( $body['topic'] ) );
		$this->assertSame( 1, $body['duration'] );
		$this->assertSame( 'UTC', $body['timezone'] );
		$this->assertSame( 'none', $body['settings']['auto_recording'] );
		$this->assertArrayNotHasKey( 'agenda', $body );
	}

	public function test_reads_the_create_meeting_response() {
		$res = array(
			'uuid'      => 'aDYlohsHRtCd4ii1uC2+hA==',
			'id'        => 85746065432,
			'join_url'  => 'https://zoom.us/j/85746065432?pwd=abc',
			'start_url' => 'https://zoom.us/s/85746065432?zak=secret',
			'password'  => '7Kw2Xq',
		);
		$this->assertSame(
			array(
				'id'       => '85746065432',
				'join_url' => 'https://zoom.us/j/85746065432?pwd=abc',
				'password' => '7Kw2Xq',
			),
			Zoom::meeting_from( $res )
		);
		// The host's start link is never kept.
		$this->assertArrayNotHasKey( 'start_url', Zoom::meeting_from( $res ) );
		$this->assertNull( Zoom::meeting_from( array( 'id' => 1 ) ) );
		$this->assertNull( Zoom::meeting_from( array( 'id' => 1, 'join_url' => 'http://zoom.us/j/1' ) ) );
		$this->assertNull( Zoom::meeting_from( array( 'id' => 1, 'join_url' => 'javascript:alert(1)' ) ) );
	}

	public function test_reads_the_recording() {
		$this->assertSame( 'https://zoom.us/rec/share/abc', Zoom::recording_from( array( 'share_url' => 'https://zoom.us/rec/share/abc', 'recording_files' => array() ) ) );
		$this->assertSame(
			'https://zoom.us/rec/play/mp4',
			Zoom::recording_from(
				array(
					'recording_files' => array(
						array( 'file_type' => 'M4A', 'play_url' => 'https://zoom.us/rec/play/audio' ),
						array( 'file_type' => 'MP4', 'play_url' => 'https://zoom.us/rec/play/mp4' ),
					),
				)
			)
		);
		$this->assertSame( '', Zoom::recording_from( array() ) );
		$this->assertSame( '', Zoom::recording_from( array( 'share_url' => 'http://insecure' ) ) );
	}

	public function test_error_text_has_no_more_than_zooms_message() {
		$this->assertSame( 'Zoom 401: Invalid access token.', Zoom::error_text( 401, array( 'code' => 124, 'message' => 'Invalid access token.' ) ) );
		$this->assertSame( 'Zoom 400: Invalid client_id or client_secret', Zoom::error_text( 400, array( 'reason' => 'Invalid client_id or client_secret', 'error' => 'invalid_client' ) ) );
		$this->assertSame( 'Zoom 500', Zoom::error_text( 500, array() ) );
	}
}
