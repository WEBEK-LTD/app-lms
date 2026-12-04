<?php
/**
 * Results to automation tools: a webhook (Zapier, Make, n8n or any address)
 * and a Google Sheets row.
 *
 * Webhook: POST JSON { event, sent_at, site, data } with the header
 * X-Yalla-Event, and, when a signing secret is set, X-Yalla-Signature:
 * "t=<unix time>,v1=<hex HMAC-SHA256 of '<t>.<body>' with the secret>", so the
 * receiver can check that the request came from this site and is fresh.
 *
 * Sheets: one row per result in the exam's spreadsheet (shared with the
 * service account's email as an editor), a header row first.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use WP_Error;
use YallaExams\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Automation {

	const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';

	/** Fields a webhook can carry: key => label. */
	public static function webhook_fields() {
		return array(
			'name'      => __( 'Name', 'yalla-exams' ),
			'email'     => __( 'Email', 'yalla-exams' ),
			'phone'     => __( 'Phone', 'yalla-exams' ),
			'exam'      => __( 'Exam', 'yalla-exams' ),
			'score'     => __( 'Score and percent', 'yalla-exams' ),
			'passed'    => __( 'Passed', 'yalla-exams' ),
			'answers'   => __( 'Right and wrong answers', 'yalla-exams' ),
			'time'      => __( 'Time taken', 'yalla-exams' ),
			'fields'    => __( 'Information form answers', 'yalla-exams' ),
			'course'    => __( 'Course', 'yalla-exams' ),
			'date'      => __( 'Date', 'yalla-exams' ),
			'ip'        => __( 'IP address', 'yalla-exams' ),
			'result_id' => __( 'Result ID', 'yalla-exams' ),
		);
	}

	/* -------------------------------------------------------------- webhook */

	/** Our address, else Yalla LMS's when it doesn't post exam results itself. */
	public static function webhook_url() {
		$own = trim( (string) Settings::get( 'zapier_webhook', '' ) );
		if ( '' !== $own ) {
			return Http::public_url( $own ) ? $own : '';
		}
		if ( Lms_Bridge::posts_exam_results( 'webhook' ) ) {
			return '';
		}
		$lms = Lms_Bridge::credential( 'zapier_webhook' );
		return Http::public_url( $lms ) ? $lms : '';
	}

	/**
	 * The data part of the webhook body, with only the chosen fields.
	 *
	 * @param array $r    Result::of().
	 * @param array $keep Field keys (webhook_fields()); empty = all.
	 * @return array
	 */
	public static function webhook_data( array $r, array $keep ) {
		$all  = array(
			'name'      => array( 'name' => $r['name'] ),
			'email'     => array( 'email' => $r['email'] ),
			'phone'     => array( 'phone' => $r['phone'] ),
			'exam'      => array(
				'exam' => array(
					'id'    => $r['exam_id'],
					'title' => $r['exam'],
					'url'   => $r['url'],
				),
			),
			'score'     => array(
				'score'   => $r['score'],
				'max'     => $r['max'],
				'percent' => $r['percent'],
			),
			'passed'    => array( 'passed' => $r['passed'] ),
			'answers'   => array(
				'questions' => $r['questions'],
				'correct'   => $r['correct'],
				'wrong'     => $r['wrong'],
			),
			'time'      => array( 'time_spent' => $r['time'] ),
			'fields'    => array( 'fields' => (object) $r['fields'] ),
			'course'    => array( 'course' => $r['course'] ),
			'date'      => array( 'finished_at' => gmdate( 'c', strtotime( $r['date'] . ' UTC' ) ) ),
			'ip'        => array( 'ip' => $r['ip'] ),
			'result_id' => array( 'result_id' => $r['attempt_id'] ),
		);
		$keep = $keep ? $keep : array_keys( $all );
		$out  = array( 'user_id' => $r['user_id'] );
		foreach ( $all as $k => $part ) {
			if ( in_array( $k, $keep, true ) ) {
				$out = array_merge( $out, $part );
			}
		}
		return $out;
	}

	/**
	 * The signature header value.
	 *
	 * @param string $body   Raw body.
	 * @param string $secret Secret.
	 * @param int    $t      Unix time.
	 * @return string
	 */
	public static function signature( $body, $secret, $t ) {
		return 't=' . (int) $t . ',v1=' . hash_hmac( 'sha256', (int) $t . '.' . $body, (string) $secret );
	}

	/**
	 * Posts one event.
	 *
	 * @param string $event Event name (exam.result, exam.paid, test).
	 * @param array  $data  Data.
	 * @return true|WP_Error
	 */
	public static function send_webhook( $event, array $data ) {
		$url = self::webhook_url();
		if ( '' === $url ) {
			return new WP_Error( 'yalla_exams_webhook', __( 'Add a public https webhook address in Exam settings › Integrations › Zapier and webhooks.', 'yalla-exams' ) );
		}
		$now  = time();
		$body = wp_json_encode(
			array(
				'event'   => (string) $event,
				'sent_at' => gmdate( 'c', $now ),
				'site'    => home_url( '/' ),
				'data'    => $data,
			)
		);
		$head = array(
			'Content-Type'  => 'application/json; charset=utf-8',
			'X-Yalla-Event' => (string) $event,
		);
		$sec  = trim( (string) Settings::get( 'webhook_signing_secret', '' ) );
		if ( '' !== $sec ) {
			$head['X-Yalla-Signature'] = self::signature( $body, $sec, $now );
		}
		$r = wp_safe_remote_post(
			$url,
			array(
				'timeout'     => 10,
				'redirection' => 0,
				'headers'     => $head,
				'body'        => $body,
			)
		);
		if ( is_wp_error( $r ) ) {
			return new WP_Error( 'yalla_exams_webhook', __( 'Could not reach the webhook address.', 'yalla-exams' ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $r );
		/* translators: %d: HTTP status */
		return $code >= 200 && $code < 300 ? true : new WP_Error( 'yalla_exams_webhook', sprintf( __( 'The webhook answered %d.', 'yalla-exams' ), $code ) );
	}

	/* --------------------------------------------------------------- sheets */

	/** The service account key: ours, else Yalla LMS's. */
	public static function sheets_key() {
		return Lms_Bridge::credential( 'google_service_account' );
	}

	public static function sheets_ready() {
		return '' !== Google::account_email( self::sheets_key() );
	}

	/** The A1 range of a sheet ('Sheet name'!A1). */
	public static function range( $sheet ) {
		$sheet = trim( (string) $sheet );
		$sheet = '' === $sheet ? 'Sheet1' : $sheet;
		return "'" . str_replace( "'", "''", $sheet ) . "'!A1";
	}

	/** Text that starts like a formula stays text. */
	public static function cell( $c ) {
		$c = is_bool( $c ) ? ( $c ? 'yes' : 'no' ) : (string) $c;
		return '' !== $c && in_array( $c[0], array( '=', '+', '-', '@' ), true ) && ! is_numeric( $c ) ? "'" . $c : $c;
	}

	/**
	 * Header and row for one result.
	 *
	 * @param array $r      Result::of().
	 * @param array $fields Information-form labels to add as columns (empty = every answer given).
	 * @return array{0:array,1:array}
	 */
	public static function sheet_row( array $r, array $fields ) {
		$fields = $fields ? $fields : array_keys( $r['fields'] );
		$head   = array( __( 'Date', 'yalla-exams' ), __( 'Exam', 'yalla-exams' ), __( 'Name', 'yalla-exams' ), __( 'Email', 'yalla-exams' ), __( 'Phone', 'yalla-exams' ), __( 'Score', 'yalla-exams' ), __( 'Maximum', 'yalla-exams' ), __( 'Percent', 'yalla-exams' ), __( 'Passed', 'yalla-exams' ), __( 'Right answers', 'yalla-exams' ), __( 'Wrong answers', 'yalla-exams' ), __( 'Seconds', 'yalla-exams' ) );
		$row    = array( wp_date( 'Y-m-d H:i', strtotime( $r['date'] . ' UTC' ) ), $r['exam'], $r['name'], $r['email'], $r['phone'], $r['score'], $r['max'], $r['percent'], $r['passed'] ? __( 'Yes', 'yalla-exams' ) : __( 'No', 'yalla-exams' ), $r['correct'], $r['wrong'], $r['time'] );
		foreach ( $fields as $label ) {
			$head[] = (string) $label;
			$row[]  = isset( $r['fields'][ $label ] ) ? (string) $r['fields'][ $label ] : '';
		}
		return array( array_map( array( __CLASS__, 'cell' ), $head ), array_map( array( __CLASS__, 'cell' ), $row ) );
	}

	/**
	 * Appends rows to a sheet.
	 *
	 * @param string $spreadsheet Spreadsheet ID or address.
	 * @param string $sheet       Sheet name.
	 * @param array  $rows        Rows.
	 * @return true|WP_Error
	 */
	public static function append( $spreadsheet, $sheet, array $rows ) {
		$id = Google::spreadsheet_id( $spreadsheet );
		if ( '' === $id ) {
			return new WP_Error( 'yalla_exams_sheets', __( 'Paste the spreadsheet ID or its address on the exam.', 'yalla-exams' ) );
		}
		$token = Lms_Bridge::google_token( self::sheets_key(), self::SHEETS_SCOPE );
		if ( is_wp_error( $token ) ) {
			return $token;
		}
		$url = 'https://sheets.googleapis.com/v4/spreadsheets/' . rawurlencode( $id ) . '/values/' . rawurlencode( self::range( $sheet ) ) . ':append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS';
		$res = Http::json(
			'Google Sheets',
			'POST',
			$url,
			array(
				'headers' => array( 'Authorization' => 'Bearer ' . $token ),
				'json'    => array( 'values' => $rows ),
			)
		);
		return is_wp_error( $res ) ? $res : true;
	}

	/**
	 * One result to the exam's sheet (with the header row the first time).
	 *
	 * @param array $r Result.
	 * @param array $s Exam settings.
	 * @return true|WP_Error
	 */
	public static function sheet_result( array $r, array $s ) {
		$cols = array();
		foreach ( (array) ( $s['exam_google_sheet_custom_fields'] ?? array() ) as $c ) {
			$c = is_array( $c ) ? (string) ( $c['label'] ?? '' ) : (string) $c;
			if ( '' !== $c ) {
				$cols[] = $c;
			}
		}
		list( $head, $row ) = self::sheet_row( $r, $cols );
		$sheet              = (string) ( $s['exam_sheet_name'] ?? '' );
		$mark               = 'yalla_exams_sheet_head_' . md5( Google::spreadsheet_id( $s['exam_spreadsheet_id'] ?? '' ) . '|' . $sheet . '|' . implode( '|', $head ) );
		$rows               = get_option( $mark ) ? array( $row ) : array( $head, $row );
		$res                = self::append( (string) ( $s['exam_spreadsheet_id'] ?? '' ), $sheet, $rows );
		if ( true === $res && count( $rows ) > 1 ) {
			update_option( $mark, 1, false );
		}
		return $res;
	}
}
