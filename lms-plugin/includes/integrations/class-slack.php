<?php
/**
 * Settings › Integrations › Slack: posts the chosen events to a channel through
 * an incoming webhook (https://hooks.slack.com/services/…; the webhook decides
 * the channel). Body: { text, blocks } with Slack's mrkdwn escaping.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Slack {

	const URL = 'integrations.slack.channel';

	/** Slack's mrkdwn escaping: &, < and >. */
	public static function esc( $text ) {
		return str_replace( array( '&', '<', '>' ), array( '&amp;', '&lt;', '&gt;' ), (string) $text );
	}

	/** Only Slack's own webhook addresses are used. */
	public static function valid_url( $url ) {
		$p = wp_parse_url( (string) $url );
		return is_array( $p ) && 'https' === strtolower( (string) ( $p['scheme'] ?? '' ) ) && in_array( strtolower( (string) ( $p['host'] ?? '' ) ), array( 'hooks.slack.com', 'hooks.slack-gov.com' ), true ) && 0 === strpos( (string) ( $p['path'] ?? '' ), '/services/' );
	}

	/**
	 * The message body for one event.
	 *
	 * @param array $e title, detail, url, label.
	 * @return array
	 */
	public static function body( array $e ) {
		$title = self::esc( $e['title'] );
		$line  = ! empty( $e['url'] ) ? '<' . esc_url_raw( $e['url'] ) . '|' . $title . '>' : $title;
		$text  = '*' . self::esc( $e['label'] ) . '* · ' . $line . ( '' !== (string) ( $e['detail'] ?? '' ) ? "\n" . self::esc( $e['detail'] ) : '' );
		return array(
			'text'   => wp_strip_all_tags( $e['label'] . ': ' . $e['title'] ),
			'blocks' => array(
				array(
					'type' => 'section',
					'text' => array(
						'type' => 'mrkdwn',
						'text' => $text,
					),
				),
			),
		);
	}

	public static function ready() {
		$s = yalla_lms()->settings();
		return $s->enabled( 'integrations.slack.enabled' ) && self::valid_url( trim( (string) $s->get( self::URL, '' ) ) );
	}

	/**
	 * Posts one event.
	 *
	 * @param array $e Event (Services::event()).
	 * @return true|WP_Error
	 */
	public static function post( array $e ) {
		$url = trim( (string) yalla_lms()->settings()->get( self::URL, '' ) );
		if ( ! self::valid_url( $url ) ) {
			return new WP_Error( 'slack_url', __( 'Paste a Slack incoming webhook URL (https://hooks.slack.com/services/…).', 'yalla-lms' ) );
		}
		$r = wp_remote_post(
			$url,
			array(
				'timeout' => 10,
				'headers' => array( 'Content-Type' => 'application/json; charset=utf-8' ),
				'body'    => wp_json_encode( self::body( $e ) ),
			)
		);
		if ( is_wp_error( $r ) ) {
			return new WP_Error( 'slack_http', __( 'Could not reach Slack.', 'yalla-lms' ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $r );
		/* translators: 1: HTTP status 2: Slack's answer */
		return 200 === $code ? true : new WP_Error( 'slack_api', sprintf( __( 'Slack answered %1$d: %2$s', 'yalla-lms' ), $code, sanitize_text_field( (string) wp_remote_retrieve_body( $r ) ) ) );
	}
}
