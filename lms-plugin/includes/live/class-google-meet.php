<?php
/**
 * Google Meet for live classes, through the connected Google account's
 * Calendar (Settings › Zoom & Meet › Google Meet).
 *
 * "Create the Meet meeting for me" adds an event to the account's primary
 * calendar with conferenceData.createRequest (hangoutsMeet) and keeps the Meet
 * link; changing the class updates the event; deleting the class deletes it.
 * Classes with a pasted Meet link don't touch Google at all.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Live;

use WP_Error;
use YallaLMS\Integrations\Google_Auth;

defined( 'ABSPATH' ) || exit;

final class Google_Meet {

	const EVENTS = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';

	public static function connected() {
		return Google_Auth::connected() && Google_Auth::has_scope( 'calendar' );
	}

	/**
	 * The Calendar event body for a class.
	 *
	 * @param array  $s          title, starts_at (Unix), duration (minutes), timezone, agenda.
	 * @param string $request_id createRequest id; '' to leave the conference alone (updates).
	 * @return array
	 */
	public static function event_body( array $s, $request_id = '' ) {
		$start = (int) $s['starts_at'];
		$body  = array(
			'summary'     => (string) $s['title'],
			'description' => (string) ( $s['agenda'] ?? '' ),
			'start'       => array(
				'dateTime' => gmdate( 'Y-m-d\TH:i:s\Z', $start ),
				'timeZone' => (string) $s['timezone'],
			),
			'end'         => array(
				'dateTime' => gmdate( 'Y-m-d\TH:i:s\Z', $start + (int) $s['duration'] * 60 ),
				'timeZone' => (string) $s['timezone'],
			),
		);
		if ( '' !== $request_id ) {
			$body['conferenceData'] = array(
				'createRequest' => array(
					'requestId'             => $request_id,
					'conferenceSolutionKey' => array( 'type' => 'hangoutsMeet' ),
				),
			);
		}
		return $body;
	}

	/**
	 * The Meet link of a Calendar event, or ''.
	 *
	 * @param array $event Calendar event.
	 * @return string
	 */
	public static function link_of( array $event ) {
		foreach ( (array) ( $event['conferenceData']['entryPoints'] ?? array() ) as $ep ) {
			if ( 'video' === ( $ep['entryPointType'] ?? '' ) && ! empty( $ep['uri'] ) ) {
				return (string) $ep['uri'];
			}
		}
		return ! empty( $event['hangoutLink'] ) ? (string) $event['hangoutLink'] : '';
	}

	/**
	 * Creates the event and its Meet link.
	 *
	 * @param array $s Class (see event_body()).
	 * @return array{id: string, join_url: string}|WP_Error
	 */
	public static function create( array $s ) {
		$res = Google_Auth::api( 'POST', self::EVENTS . '?conferenceDataVersion=1&sendUpdates=none', self::event_body( $s, 'yl-' . wp_generate_password( 16, false ) ) );
		if ( is_wp_error( $res ) ) {
			return self::fail( $res );
		}
		$link = self::link_of( $res );
		if ( '' === $link && ! empty( $res['id'] ) ) {
			// The Meet room can take a moment: read the event once more.
			$again = Google_Auth::api( 'GET', self::EVENTS . '/' . rawurlencode( (string) $res['id'] ) );
			$link  = is_wp_error( $again ) ? '' : self::link_of( $again );
		}
		if ( empty( $res['id'] ) || '' === $link ) {
			return new WP_Error( 'meet_link', __( 'Google made the calendar event but no Meet link. Check that Google Meet is on for the connected account, or paste a Meet link.', 'yalla-lms' ) );
		}
		return array(
			'id'       => (string) $res['id'],
			'join_url' => $link,
		);
	}

	/**
	 * Updates the title and time of an event.
	 *
	 * @return array|WP_Error The event.
	 */
	public static function update( $event_id, array $s ) {
		$res = Google_Auth::api( 'PATCH', self::EVENTS . '/' . rawurlencode( (string) $event_id ) . '?conferenceDataVersion=1&sendUpdates=none', self::event_body( $s ) );
		return is_wp_error( $res ) ? self::fail( $res ) : $res;
	}

	/** Deletes an event (gone already counts as done). */
	public static function delete( $event_id ) {
		$res = Google_Auth::api( 'DELETE', self::EVENTS . '/' . rawurlencode( (string) $event_id ) . '?sendUpdates=none' );
		return ! is_wp_error( $res ) || in_array( (int) ( $res->get_error_data()['status'] ?? 0 ), array( 404, 410 ), true );
	}

	/** Google's error with the code the live module turns into 502. */
	private static function fail( WP_Error $e ) {
		$data = (array) $e->get_error_data();
		/* translators: %s: Google's message */
		return new WP_Error( 'zoom_google', sprintf( __( 'Google Calendar refused the meeting: %s', 'yalla-lms' ), $e->get_error_message() ), array_merge( $data, array( 'field' => 'provider' ) ) );
	}
}
