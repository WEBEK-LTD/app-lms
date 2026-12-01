<?php
/**
 * Settings › Integrations › Google Sheets: adds a row for each chosen event with
 * the Sheets API (spreadsheets.values.append), signed in as a service account
 * (Google_Auth::service_token, JWT RS256). Share the spreadsheet with the
 * service account's email as an editor.
 *
 * Row: date and time (site time zone), event, student, email, course, item,
 * result, link.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Google_Sheets {

	const SCOPE = 'https://www.googleapis.com/auth/spreadsheets';

	/**
	 * The A1 range of a sheet: 'Sheet name'!A1 (quotes doubled inside the name).
	 *
	 * @param string $sheet Sheet (tab) name; Sheet1 when empty.
	 * @return string
	 */
	public static function range( $sheet ) {
		$sheet = trim( (string) $sheet );
		$sheet = '' === $sheet ? 'Sheet1' : $sheet;
		return "'" . str_replace( "'", "''", $sheet ) . "'!A1";
	}

	/** A spreadsheet ID, also from a pasted spreadsheet address. */
	public static function spreadsheet_id( $value ) {
		$value = trim( (string) $value );
		if ( preg_match( '#/spreadsheets/d/([A-Za-z0-9_-]+)#', $value, $m ) ) {
			return $m[1];
		}
		return preg_match( '/^[A-Za-z0-9_-]{20,}$/', $value ) ? $value : '';
	}

	/**
	 * The row for one event.
	 *
	 * @param array  $e    Event (Services::event()).
	 * @param string $when Date and time text.
	 * @return array
	 */
	public static function row( array $e, $when ) {
		$cells = array( $when, $e['label'], $e['student_name'], $e['student_email'], $e['course'], $e['item'], $e['result'], $e['url'] );
		// Text that starts like a formula stays text.
		return array_map(
			function ( $c ) {
				$c = (string) $c;
				return '' !== $c && in_array( $c[0], array( '=', '+', '-', '@' ), true ) && ! is_numeric( $c ) ? "'" . $c : $c;
			},
			$cells
		);
	}

	public static function ready() {
		$s = yalla_lms()->settings();
		return $s->enabled( 'integrations.google_sheets.enabled' ) && '' !== (string) $s->get( 'integrations.google_sheets.service_account_json', '' ) && '' !== self::spreadsheet_id( $s->get( 'integrations.google_sheets.spreadsheet_id', '' ) );
	}

	/**
	 * Adds one row.
	 *
	 * @param array $e Event.
	 * @return true|WP_Error
	 */
	public static function append( array $e ) {
		$s     = yalla_lms()->settings();
		$id    = self::spreadsheet_id( $s->get( 'integrations.google_sheets.spreadsheet_id', '' ) );
		$token = Google_Auth::service_token( (string) $s->get( 'integrations.google_sheets.service_account_json', '' ), self::SCOPE );
		if ( is_wp_error( $token ) ) {
			return $token;
		}
		if ( '' === $id ) {
			return new WP_Error( 'sheets_id', __( 'Paste the spreadsheet ID or its address.', 'yalla-lms' ) );
		}
		$url = 'https://sheets.googleapis.com/v4/spreadsheets/' . rawurlencode( $id ) . '/values/' . rawurlencode( self::range( (string) $s->get( 'integrations.google_sheets.sheet_name', '' ) ) ) . ':append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS';
		$res = Google_Auth::call( 'POST', $url, $token, array( 'values' => array( self::row( $e, wp_date( 'Y-m-d H:i' ) ) ) ) );
		return is_wp_error( $res ) ? $res : true;
	}
}
