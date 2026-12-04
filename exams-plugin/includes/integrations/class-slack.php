<?php
/**
 * Slack: posts a result to the conversation an exam chose.
 *
 * Two ways in, both set in Settings › Integrations › Slack:
 * - a bot token (xoxb-…), pasted or got with "Add to Slack" (OAuth v2 with
 *   the app's client ID and secret): chat.postMessage to the exam's
 *   conversation, chosen from conversations.list;
 * - an incoming webhook address (https://hooks.slack.com/services/…), which
 *   decides the channel itself. With Yalla LMS, its Slack webhook is used
 *   when ours is empty (unless Yalla LMS already posts exam results there).
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use WP_Error;
use YallaExams\Core\Rest;
use YallaExams\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Slack {

	const API    = 'https://slack.com/api/';
	const SCOPES = 'chat:write,chat:write.public,channels:read,groups:read';

	/** Slack's mrkdwn escaping. */
	public static function esc( $text ) {
		return str_replace( array( '&', '<', '>' ), array( '&amp;', '&lt;', '&gt;' ), (string) $text );
	}

	/** Only Slack's own webhook addresses. */
	public static function valid_webhook( $url ) {
		$p = wp_parse_url( (string) $url );
		return is_array( $p ) && 'https' === strtolower( (string) ( $p['scheme'] ?? '' ) ) && in_array( strtolower( (string) ( $p['host'] ?? '' ) ), array( 'hooks.slack.com', 'hooks.slack-gov.com' ), true ) && 0 === strpos( (string) ( $p['path'] ?? '' ), '/services/' );
	}

	public static function token() {
		$t = trim( (string) Settings::get( 'slack_token', '' ) );
		return 0 === strpos( $t, 'xox' ) ? $t : '';
	}

	/** Our webhook, else Yalla LMS's when it doesn't post exam results itself. */
	public static function webhook() {
		$own = trim( (string) Settings::get( 'slack_webhook', '' ) );
		if ( self::valid_webhook( $own ) ) {
			return $own;
		}
		if ( Lms_Bridge::posts_exam_results( 'slack' ) ) {
			return '';
		}
		$lms = Lms_Bridge::credential( 'slack_webhook' );
		return self::valid_webhook( $lms ) ? $lms : '';
	}

	public static function ready() {
		return '' !== self::token() || '' !== self::webhook();
	}

	/**
	 * The message for one result.
	 *
	 * @param array $r Result::of().
	 * @return array
	 */
	public static function message( array $r ) {
		/* translators: 1: taker 2: percent 3: exam */
		$title = sprintf( __( '%1$s scored %2$s%% in “%3$s”', 'yalla-exams' ), '' !== $r['name'] ? $r['name'] : __( 'A guest', 'yalla-exams' ), $r['percent'] + 0, $r['exam'] );
		$state = $r['passed'] ? __( 'Passed', 'yalla-exams' ) : __( 'Not passed', 'yalla-exams' );
		/* translators: 1: score 2: maximum */
		$detail = sprintf( __( 'Score %1$s of %2$s', 'yalla-exams' ), $r['score'] + 0, $r['max'] + 0 ) . ' · ' . $state;
		$line   = ! empty( $r['url'] ) ? '<' . esc_url_raw( $r['url'] ) . '|' . self::esc( $title ) . '>' : self::esc( $title );
		return array(
			'text'   => wp_strip_all_tags( $title . ' · ' . $state ),
			'blocks' => array(
				array(
					'type' => 'section',
					'text' => array(
						'type' => 'mrkdwn',
						'text' => '*' . self::esc( __( 'Exam result', 'yalla-exams' ) ) . '* · ' . $line . "\n" . self::esc( $detail ),
					),
				),
			),
		);
	}

	/**
	 * Posts a message.
	 *
	 * @param array  $msg          Body (text, blocks).
	 * @param string $conversation Channel id (bot token only).
	 * @return true|WP_Error
	 */
	public static function post( array $msg, $conversation = '' ) {
		$token = self::token();
		$conv  = preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $conversation );
		if ( '' !== $token && '' !== $conv ) {
			$res = Http::json(
				'Slack',
				'POST',
				self::API . 'chat.postMessage',
				array(
					'headers' => array( 'Authorization' => 'Bearer ' . $token ),
					'json'    => array_merge( $msg, array( 'channel' => $conv ) ),
				)
			);
			return self::ok( $res );
		}
		$hook = self::webhook();
		if ( '' === $hook ) {
			return new WP_Error( 'yalla_exams_slack', __( 'Choose a Slack conversation on the exam, or add an incoming webhook in Exam settings › Integrations.', 'yalla-exams' ) );
		}
		$r = wp_remote_post(
			$hook,
			array(
				'timeout' => 10,
				'headers' => array( 'Content-Type' => 'application/json; charset=utf-8' ),
				'body'    => wp_json_encode( $msg ),
			)
		);
		if ( is_wp_error( $r ) ) {
			return new WP_Error( 'yalla_exams_slack', __( 'Could not reach Slack.', 'yalla-exams' ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $r );
		/* translators: %d: HTTP status */
		return 200 === $code ? true : new WP_Error( 'yalla_exams_slack', sprintf( __( 'Slack answered %d.', 'yalla-exams' ), $code ) );
	}

	/** Slack answers 200 with ok:false on errors. */
	private static function ok( $res ) {
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		if ( empty( $res['ok'] ) ) {
			/* translators: %s: Slack's error code */
			return new WP_Error( 'yalla_exams_slack', sprintf( __( 'Slack said: %s', 'yalla-exams' ), sanitize_key( (string) ( $res['error'] ?? 'error' ) ) ) );
		}
		return true;
	}

	/**
	 * Channels the bot can post to: id => #name.
	 *
	 * @return array|WP_Error
	 */
	public static function conversations() {
		$token = self::token();
		if ( '' === $token ) {
			return new WP_Error( 'yalla_exams_slack', __( 'Connect Slack (or paste a bot token) in Exam settings › Integrations to choose a conversation.', 'yalla-exams' ) );
		}
		$out    = array();
		$cursor = '';
		for ( $page = 0; $page < 5; $page++ ) {
			$res = Http::json(
				'Slack',
				'GET',
				add_query_arg(
					array_filter(
						array(
							'types'            => 'public_channel,private_channel',
							'exclude_archived' => 'true',
							'limit'            => 200,
							'cursor'           => $cursor,
						)
					),
					self::API . 'conversations.list'
				),
				array( 'headers' => array( 'Authorization' => 'Bearer ' . $token ) )
			);
			$ok  = self::ok( $res );
			if ( is_wp_error( $ok ) ) {
				return $ok;
			}
			foreach ( (array) ( $res['channels'] ?? array() ) as $c ) {
				if ( is_array( $c ) && isset( $c['id'] ) ) {
					$out[ (string) $c['id'] ] = '#' . sanitize_text_field( (string) ( $c['name'] ?? $c['id'] ) );
				}
			}
			$cursor = (string) ( $res['response_metadata']['next_cursor'] ?? '' );
			if ( '' === $cursor ) {
				break;
			}
		}
		asort( $out );
		return $out;
	}

	/* ---------------------------------------------------------------- OAuth */

	public static function redirect_uri() {
		return Rest::url( 'pay/connect/slack' );
	}

	/**
	 * "Add to Slack" address with a one-time state, or '' without a client ID.
	 *
	 * @param int $user_id Admin.
	 * @return string
	 */
	public static function connect_url( $user_id ) {
		$id = trim( (string) Settings::get( 'slack_client_id', '' ) );
		if ( '' === $id || '' === trim( (string) Settings::get( 'slack_secret', '' ) ) ) {
			return '';
		}
		$state = wp_generate_password( 32, false, false );
		set_transient( 'yalla_exams_slack_state_' . $state, (int) $user_id, 15 * MINUTE_IN_SECONDS );
		return add_query_arg(
			array(
				'client_id'    => rawurlencode( $id ),
				'scope'        => rawurlencode( self::SCOPES ),
				'redirect_uri' => rawurlencode( self::redirect_uri() ),
				'state'        => $state,
			),
			'https://slack.com/oauth/v2/authorize'
		);
	}

	/** Takes the one-time state back: the admin who started, or 0. */
	public static function take_state( $state ) {
		$state = preg_replace( '/[^A-Za-z0-9]/', '', (string) $state );
		if ( '' === $state ) {
			return 0;
		}
		$uid = (int) get_transient( 'yalla_exams_slack_state_' . $state );
		delete_transient( 'yalla_exams_slack_state_' . $state );
		return $uid;
	}

	/**
	 * Exchanges the code for a bot token and keeps it.
	 *
	 * @param string $code Code.
	 * @return true|WP_Error
	 */
	public static function finish( $code ) {
		$res = Http::json(
			'Slack',
			'POST',
			self::API . 'oauth.v2.access',
			array(
				'form' => array(
					'client_id'     => trim( (string) Settings::get( 'slack_client_id', '' ) ),
					'client_secret' => trim( (string) Settings::get( 'slack_secret', '' ) ),
					'code'          => (string) $code,
					'redirect_uri'  => self::redirect_uri(),
				),
			)
		);
		$ok  = self::ok( $res );
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		if ( empty( $res['access_token'] ) ) {
			return new WP_Error( 'yalla_exams_slack', __( 'Slack didn’t give a bot token.', 'yalla-exams' ) );
		}
		$saved = Settings::save( array( 'slack_token' => (string) $res['access_token'] ) );
		if ( is_wp_error( $saved ) ) {
			return $saved;
		}
		update_option( 'yalla_exams_slack_team', sanitize_text_field( (string) ( $res['team']['name'] ?? '' ) ), false );
		return true;
	}
}
