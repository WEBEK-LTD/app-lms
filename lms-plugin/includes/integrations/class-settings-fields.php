<?php
/**
 * Settings screen pieces for the connected services and Google: the fields of
 * a service card (secret, text, a list loaded from the service, ticks, a JSON
 * key file), the JSON upload-or-paste field, and the live status lines
 * (Zoom & Meet › Connection, Integrations › Google Classroom).
 *
 * Secrets never reach the page: keys are masked, JSON files are summarised
 * (service account email or OAuth client id only).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

use YallaLMS\UI;
use YallaLMS\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Settings_Fields {

	/** Hidden forms the status buttons submit (added to the settings screen). */
	const ACTIONS = array( 'yalla_google_disconnect', 'yalla_classroom_import', 'yalla_service_test' );

	/**
	 * What a saved JSON file is, without its secrets.
	 *
	 * @param string $json Saved JSON.
	 * @return string
	 */
	public static function json_summary( $json ) {
		$d = json_decode( (string) $json, true );
		if ( ! is_array( $d ) ) {
			return '';
		}
		if ( ! empty( $d['client_email'] ) ) {
			/* translators: %s: service account email */
			return sprintf( __( 'Saved: service account %s', 'yalla-lms' ), sanitize_email( $d['client_email'] ) );
		}
		$c = isset( $d['web'] ) ? $d['web'] : ( isset( $d['installed'] ) ? $d['installed'] : $d );
		if ( ! empty( $c['client_id'] ) ) {
			/* translators: %s: OAuth client id */
			return sprintf( __( 'Saved: OAuth client %s', 'yalla-lms' ), sanitize_text_field( (string) $c['client_id'] ) );
		}
		return __( 'Saved.', 'yalla-lms' );
	}

	/**
	 * Upload-or-paste box for a JSON key file.
	 *
	 * @param string $key   Setting key.
	 * @param string $value Saved JSON.
	 * @param string $name  Input name.
	 * @param string $label Accessible label.
	 * @return string
	 */
	public static function json_input( $key, $value, $name, $label ) {
		$saved = '' !== (string) $value;
		$id    = 'yl-' . str_replace( '.', '-', $key );
		$out   = '<div class="yl-json" data-yl-json style="display:grid;gap:8px;min-width:0">';
		if ( $saved ) {
			$out .= '<div class="yl-alert ok" style="margin:0">' . UI::icon( 'circle-check', 16 ) . '<span style="overflow-wrap:anywhere">' . esc_html( self::json_summary( $value ) ) . '</span></div>';
		}
		$out .= '<textarea class="yl-field mono" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" rows="3" spellcheck="false" autocomplete="off" aria-label="' . esc_attr( $label ) . '" placeholder="' . esc_attr( $saved ? __( 'Paste a new file to replace it, or leave empty to keep it', 'yalla-lms' ) : __( 'Paste the JSON file here, or upload it', 'yalla-lms' ) ) . '"></textarea>';
		$out .= '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label class="yl-btn" style="cursor:pointer">' . UI::icon( 'upload', 16 ) . '<span>' . esc_html__( 'Upload credentials file', 'yalla-lms' ) . '</span><input type="file" accept=".json,application/json" data-yl-json-file hidden></label>';
		if ( $saved ) {
			$out .= '<label class="yl-mut" style="font-size:13px;display:inline-flex;gap:6px;align-items:center"><input type="checkbox" name="' . esc_attr( 's[' . $key . '__remove]' ) . '" value="1">' . esc_html__( 'Remove the saved file', 'yalla-lms' ) . '</label>';
		}
		$out .= '<span class="yl-mut" data-yl-json-msg style="font-size:13px" role="status"></span></div></div>';
		return $out;
	}

	/**
	 * A top-level JSON field.
	 *
	 * @param array  $f     Field.
	 * @param string $label Label HTML (escaped).
	 * @param string $value Saved JSON.
	 * @param string $name  Input name.
	 * @return string
	 */
	public static function json_field( array $f, $label, $value, $name ) {
		return '<div class="yl-f" data-k="' . esc_attr( $f['label'] . ' ' . $f['desc'] ) . '">' . $label . self::json_input( $f['key'], $value, $name, $f['label'] ) . '</div>';
	}

	/**
	 * One field of a service card.
	 *
	 * @param array  $gf    Field (key, label, type, options, source).
	 * @param mixed  $value Saved value.
	 * @param string $name  Input name.
	 * @return string
	 */
	public static function gateway_field( array $gf, $value, $name ) {
		$type = isset( $gf['type'] ) ? $gf['type'] : 'secret';
		$lab  = esc_html( Settings::t( $gf['label'] ) );
		switch ( $type ) {
			case 'text':
				return '<label>' . $lab . '<input class="yl-field" autocomplete="off" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $value ) . '"></label>';
			case 'remote':
				$v = (string) $value;
				return '<label>' . $lab . '<span style="display:flex;gap:8px;min-width:0"><select class="yl-field" name="' . esc_attr( $name ) . '" data-yl-remote="' . esc_attr( $gf['source'] ) . '" data-value="' . esc_attr( $v ) . '" style="flex:1;min-width:0"><option value="' . esc_attr( $v ) . '">' . esc_html( '' !== $v ? $v : __( '— Save the API key, then load the list —', 'yalla-lms' ) ) . '</option></select><button class="yl-btn" type="button" data-yl-remote-load aria-label="' . esc_attr__( 'Load the list', 'yalla-lms' ) . '">' . UI::icon( 'refresh-cw', 16 ) . '</button></span><span class="yl-mut" data-yl-remote-msg style="font-size:12.5px" role="status"></span></label>';
			case 'checks':
				$out = '<div><span class="yl-mut" style="font-size:13px">' . $lab . '</span><div class="yl-chips" style="margin-top:6px">';
				foreach ( (array) $gf['options'] as $o ) {
					$out .= '<label><input type="checkbox" name="' . esc_attr( $name ) . '[]" value="' . esc_attr( $o ) . '" ' . checked( in_array( $o, (array) $value, true ), true, false ) . '>' . esc_html( Settings::t( $o ) ) . '</label>';
				}
				return $out . '<input type="hidden" name="' . esc_attr( $name ) . '[]" value=""></div></div>';
			case 'json':
				return '<div><span class="yl-mut" style="font-size:13px">' . $lab . '</span>' . self::json_input( $gf['key'], (string) $value, $name, Settings::t( $gf['label'] ) ) . '</div>';
		}
		return '<label>' . $lab . '<input class="yl-field mono" autocomplete="off" name="' . esc_attr( $name ) . '" value="' . esc_attr( Settings::mask( (string) $value ) ) . '"></label>';
	}

	/**
	 * The foot of a service card: its last result and a "Send a test" button.
	 *
	 * @param array $gw Card.
	 * @return string
	 */
	public static function gateway_foot( array $gw ) {
		$map = array(
			'integrations.mailchimp'      => 'mailchimp',
			'integrations.activecampaign' => 'activecampaign',
			'integrations.slack'          => 'slack',
			'integrations.google_sheets'  => 'sheets',
		);
		if ( ! isset( $map[ $gw['key'] ] ) ) {
			return '';
		}
		$last = Services::last( $map[ $gw['key'] ] );
		$out  = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12.5px">';
		if ( $last ) {
			/* translators: 1: time ago 2: what was sent */
			$text = $last['ok'] ? sprintf( __( 'Last sent %1$s ago: %2$s', 'yalla-lms' ), human_time_diff( (int) $last['at'] ), $last['what'] ) : sprintf( /* translators: 1: time ago 2: error */ __( 'Failed %1$s ago: %2$s', 'yalla-lms' ), human_time_diff( (int) $last['at'] ), $last['error'] );
			$out .= '<span class="' . ( $last['ok'] ? 'yl-mut' : 'yl-bad' ) . '" style="flex:1;min-width:0;overflow-wrap:anywhere">' . esc_html( $text ) . '</span>';
		} else {
			$out .= '<span class="yl-mut" style="flex:1">' . esc_html__( 'Nothing sent yet.', 'yalla-lms' ) . '</span>';
		}
		if ( current_user_can( 'manage_options' ) ) {
			$out .= '<button class="yl-btn" type="submit" form="yl-act-yalla_service_test" name="service" value="' . esc_attr( 'sheets' === $map[ $gw['key'] ] ? 'google_sheets' : $map[ $gw['key'] ] ) . '">' . esc_html__( 'Test the connection', 'yalla-lms' ) . '</button>';
		}
		return $out . '</div>';
	}

	/**
	 * Live status of the fields this module owns, or null.
	 *
	 * @param array $f Field.
	 * @return array|null [ kind, text, action, button ]
	 */
	public static function status( array $f ) {
		$key = isset( $f['key'] ) ? $f['key'] : '';
		if ( 'live.connection' === $key ) {
			if ( ! Google_Auth::client() ) {
				/* translators: %s: redirect address */
				return array( 'w', sprintf( __( 'Not connected. Upload the credentials file, then connect a Google account. Redirect address for the OAuth client: %s', 'yalla-lms' ), Google_Auth::redirect_uri() ), '', '' );
			}
			$a = Google_Auth::account();
			if ( ! $a ) {
				/* translators: %s: redirect address */
				return array( 'w', sprintf( __( 'Credentials saved. Add this redirect address to the OAuth client in Google Cloud, then connect: %s', 'yalla-lms' ), Google_Auth::redirect_uri() ), '', '' );
			}
			/* translators: %s: Google account email */
			return array( 'ok', sprintf( __( 'Connected as %s. “Create the Meet meeting for me” adds events with Meet links to its primary calendar.', 'yalla-lms' ), '' !== $a['email'] ? $a['email'] : __( 'a Google account', 'yalla-lms' ) ), 'yalla_google_disconnect', __( 'Disconnect', 'yalla-lms' ) );
		}
		if ( 'integrations.google_classroom' === $key ) {
			if ( ! yalla_lms()->settings()->get( 'integrations.enable_compatibility_google_classroom_import', false ) ) {
				return array( 'w', __( 'Off. Turn on “Google Classroom import” above and save.', 'yalla-lms' ), '', '' );
			}
			if ( ! Google_Auth::connected() ) {
				return array( 'w', __( 'Connect a Google account in Settings › Zoom & Meet › Google Meet first.', 'yalla-lms' ), '', '' );
			}
			if ( ! Google_Auth::has_scope( 'classroom.courses' ) ) {
				return array( 'w', __( 'The connected Google account hasn’t allowed Classroom yet. Connect it again.', 'yalla-lms' ), '', '' );
			}
			$last = get_option( Compat\Classroom::LAST );
			$text = is_array( $last )
				/* translators: 1: number of classes 2: time ago */
				? sprintf( __( 'Ready. Last import: %1$d new draft courses, %2$s ago.', 'yalla-lms' ), (int) $last['made'], human_time_diff( (int) $last['at'] ) )
				: __( 'Ready. Each class becomes a draft course with its topics; classes imported before are skipped.', 'yalla-lms' );
			return array( 'ok', $text, 'yalla_classroom_import', __( 'Import classes now', 'yalla-lms' ) );
		}
		return null;
	}

	/**
	 * Extra buttons on a status line (links, not forms).
	 *
	 * @param array $f Field.
	 * @return string
	 */
	public static function status_extra( array $f ) {
		$key = isset( $f['key'] ) ? $f['key'] : '';
		if ( ! current_user_can( 'manage_options' ) ) {
			return '';
		}
		$need = ( 'live.connection' === $key && Google_Auth::client() )
			|| ( 'integrations.google_classroom' === $key && yalla_lms()->settings()->get( 'integrations.enable_compatibility_google_classroom_import', false ) && Google_Auth::client() && ! Google_Auth::has_scope( 'classroom.courses' ) );
		if ( ! $need ) {
			return '';
		}
		$url = Google_Auth::connect_url( get_current_user_id() );
		return '' === $url ? '' : '<a class="yl-btn" href="' . esc_url( $url ) . '">' . esc_html( Google_Auth::account() ? __( 'Connect again', 'yalla-lms' ) : __( 'Connect Google account', 'yalla-lms' ) ) . '</a>';
	}
}
