<?php
/**
 * Settings fields of integrations that the generated registry files don't
 * have (or have with a type that doesn't fit), through yalla_exams_exam_settings
 * and yalla_exams_general_settings. Only WP6 keys.
 *
 * Lists that come from a service (Mailchimp lists, Slack conversations…) are
 * selects without fixed options: any id is kept, and the screens fill the
 * choices from Services::cached(). Their field says which source in "remote".
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

defined( 'ABSPATH' ) || exit;

final class Fields {

	/**
	 * yalla_exams_exam_settings.
	 *
	 * @param array $f key => field.
	 * @return array
	 */
	public static function exam( $f ) {
		$base = array(
			'tab'   => 'integrations',
			'owner' => 'WP6',
		);
		// Pickers filled from the services.
		foreach ( Services::sources() as $source => $key ) {
			if ( isset( $f[ $key ] ) ) {
				$f[ $key ]['type']   = 'select';
				$f[ $key ]['remote'] = $source;
				unset( $f[ $key ]['options'] );
			}
		}
		$f['tags_interval_on']        = array_merge(
			(array) ( $f['tags_interval_on'] ?? array() ),
			$base,
			array(
				'label'   => __( 'Tag by score range', 'yalla-exams' ),
				'group'   => 'Mailchimp',
				'show_if' => array( 'mailchimp_on' => true ),
			)
		);
		$f['mailchimp_interval_tags'] = $base + array(
			'type'    => 'list',
			'default' => array(),
			'group'   => 'Mailchimp',
			'label'   => __( 'Tags by score range', 'yalla-exams' ),
			'help'    => __( 'Tags for takers whose score falls in the range, separated by commas. With no rows, the result message ranges name the tag.', 'yalla-exams' ),
			'fields'  => array(
				'min' => 'number',
				'max' => 'number',
				'tag' => 'text',
			),
			'show_if' => array( 'tags_interval_on' => true ),
		);
		$f['exam_double_optin']       = array_merge(
			(array) ( $f['exam_double_optin'] ?? array() ),
			$base,
			array(
				'label'   => __( 'Ask takers to confirm (double opt-in)', 'yalla-exams' ),
				'group'   => 'Mailchimp',
				'show_if' => array( 'mailchimp_on' => true ),
			)
		);
		// One double opt-in setting is enough; the importer's other one is still read.
		unset( $f['double_opt_in_on'] );
		$f['exam_sheet_name']                 = $base + array(
			'type'    => 'text',
			'default' => '',
			'group'   => 'Google Sheets',
			'label'   => __( 'Sheet (tab) name', 'yalla-exams' ),
			'help'    => __( 'Empty uses the first sheet.', 'yalla-exams' ),
			'show_if' => array( 'google_sheets_on' => true ),
		);
		$f['exam_spreadsheet_id']             = array_merge( (array) ( $f['exam_spreadsheet_id'] ?? array() ), array( 'help' => __( 'The spreadsheet’s address or ID. Share it with the service account’s email as an editor.', 'yalla-exams' ) ) );
		$f['exam_google_sheet_custom_fields'] = array_merge(
			(array) ( $f['exam_google_sheet_custom_fields'] ?? array() ),
			$base,
			array(
				'type'    => 'checks',
				'default' => array(),
				'group'   => 'Google Sheets',
				'label'   => __( 'Columns', 'yalla-exams' ),
				'options' => Automation::webhook_fields(),
				'help'    => __( 'None ticked sends them all.', 'yalla-exams' ),
			)
		);
		// Points by score range: rows of from, to, points, and whether they are taken away.
		foreach ( array(
			'gamipress' => 'GamiPress',
			'mycred'    => 'myCred',
		) as $p => $name ) {
			$k                = Points::keys( $p );
			$f[ $k['range'] ] = $base + array(
				'type'    => 'list',
				'default' => array(),
				'group'   => $name,
				/* translators: %s: GamiPress or myCred */
				'label'   => sprintf( __( '%s points by score range', 'yalla-exams' ), $name ),
				'fields'  => array(
					'min'    => 'number',
					'max'    => 'number',
					'points' => 'number',
					'deduct' => 'toggle',
				),
				'show_if' => array( $k['range_on'] => true ),
				'addon'   => $p,
			);
			$f[ $k['wrong'] ] = array_merge(
				(array) ( $f[ $k['wrong'] ] ?? array() ),
				array(
					'min'  => -100000,
					'help' => __( 'Below 0 takes points away.', 'yalla-exams' ),
				)
			);
			foreach ( array( 'type', 'answer_type' ) as $t ) {
				if ( isset( $f[ $k[ $t ] ] ) ) {
					$f[ $k[ $t ] ]['type']   = 'select';
					$f[ $k[ $t ] ]['remote'] = $p . '_types';
					unset( $f[ $k[ $t ] ]['options'] );
				}
			}
		}
		return $f;
	}

	/**
	 * yalla_exams_general_settings.
	 *
	 * @param array $f key => field.
	 * @return array
	 */
	public static function general( $f ) {
		$base = array(
			'tab'   => 'integrations',
			'owner' => 'WP6',
		);
		// Replaced: Google by a service account (no user sign-in to keep alive); Mailchimp needs the key only.
		unset( $f['google_client_id'], $f['google_secret'], $f['google_token'], $f['mailchimp_username'] );
		$f['slack_webhook']          = $base + array(
			'type'    => 'secret',
			'secret'  => true,
			'default' => '',
			'group'   => 'Slack',
			'label'   => __( 'Incoming webhook', 'yalla-exams' ),
			'help'    => __( 'Or connect the Slack app above to pick a channel per exam.', 'yalla-exams' ),
		);
		$f['google_service_account'] = $base + array(
			'type'    => 'secret',
			'secret'  => true,
			'default' => '',
			'group'   => 'Google Sheets',
			'label'   => __( 'Service account key (JSON)', 'yalla-exams' ),
			'help'    => __( 'Make a service account in Google Cloud, turn on the Sheets API, and paste its JSON key.', 'yalla-exams' ),
		);
		$f['zapier_webhook']         = array_merge(
			(array) ( $f['zapier_webhook'] ?? array() ),
			$base,
			array(
				'group' => __( 'Zapier and webhooks', 'yalla-exams' ),
				'label' => __( 'Webhook address', 'yalla-exams' ),
			)
		);
		$f['zapier_fields']          = $base + array(
			'type'    => 'checks',
			'default' => array(),
			'group'   => __( 'Zapier and webhooks', 'yalla-exams' ),
			'label'   => __( 'What it sends', 'yalla-exams' ),
			'options' => Automation::webhook_fields(),
			'help'    => __( 'None ticked sends them all.', 'yalla-exams' ),
		);
		$f['webhook_signing_secret'] = $base + array(
			'type'    => 'secret',
			'secret'  => true,
			'default' => '',
			'group'   => __( 'Zapier and webhooks', 'yalla-exams' ),
			'label'   => __( 'Signing secret', 'yalla-exams' ),
			'help'    => __( 'Optional. Each request then carries X-Yalla-Signature: t=time,v1=HMAC-SHA256 of “time.body”.', 'yalla-exams' ),
		);
		$f['captcha_provider']       = $base + array(
			'type'    => 'select',
			'default' => 'recaptcha_v2',
			'group'   => __( 'Bot check', 'yalla-exams' ),
			'label'   => __( 'Service', 'yalla-exams' ),
			'options' => array(
				'recaptcha_v2' => __( 'reCAPTCHA v2', 'yalla-exams' ),
				'recaptcha_v3' => __( 'reCAPTCHA v3', 'yalla-exams' ),
				'turnstile'    => __( 'Turnstile', 'yalla-exams' ),
			),
		);
		foreach ( array( 'recaptcha_site_key', 'recaptcha_secret_key', 'recaptcha_language', 'recaptcha_theme' ) as $k ) {
			if ( isset( $f[ $k ] ) ) {
				$f[ $k ]['group']   = __( 'Bot check', 'yalla-exams' );
				$f[ $k ]['show_if'] = in_array( $k, array( 'recaptcha_language', 'recaptcha_theme' ), true ) ? array( 'captcha_provider' => 'recaptcha_v2' ) : array( 'captcha_provider' => array( 'recaptcha_v2', 'recaptcha_v3' ) );
			}
		}
		$f['recaptcha_score']      = $base + array(
			'type'    => 'number',
			'default' => 0.5,
			'min'     => 0.1,
			'max'     => 0.9,
			'step'    => 0.1,
			'group'   => __( 'Bot check', 'yalla-exams' ),
			'label'   => __( 'Lowest score that passes', 'yalla-exams' ),
			'help'    => __( 'reCAPTCHA v3 scores visitors from 0 (bot) to 1 (person).', 'yalla-exams' ),
			'show_if' => array( 'captcha_provider' => 'recaptcha_v3' ),
		);
		$f['turnstile_site_key']   = $base + array(
			'type'    => 'text',
			'default' => '',
			'group'   => __( 'Bot check', 'yalla-exams' ),
			'label'   => __( 'Turnstile site key', 'yalla-exams' ),
			'show_if' => array( 'captcha_provider' => 'turnstile' ),
		);
		$f['turnstile_secret_key'] = $base + array(
			'type'    => 'secret',
			'secret'  => true,
			'default' => '',
			'group'   => __( 'Bot check', 'yalla-exams' ),
			'label'   => __( 'Turnstile secret key', 'yalla-exams' ),
			'show_if' => array( 'captcha_provider' => 'turnstile' ),
		);
		foreach ( array( 'slack_secret', 'slack_token', 'aweber_client_secret', 'mad_mimi_api_key', 'campaign_monitor_api_key', 'active_campaign_api_key', 'mailchimp_api_key', 'getresponse_api_key', 'convertkit_api_key', 'klaviyo_api_key', 'mailer_lite_api_key', 'brevo_api_key', 'razorpay_key_secret', 'stripe_secret_key', 'recaptcha_secret_key' ) as $k ) {
			if ( isset( $f[ $k ] ) ) {
				$f[ $k ]['type']   = 'secret';
				$f[ $k ]['secret'] = true;
			}
		}
		return $f;
	}

	/**
	 * yalla_exams_save_settings: list pickers keep any id the service gave;
	 * a select of known ids would drop new ones.
	 *
	 * @param array|\WP_Error $s       Settings.
	 * @param int             $exam_id Exam.
	 * @param array           $in      What was sent.
	 * @return array|\WP_Error
	 */
	public static function on_save( $s, $exam_id, $in ) {
		if ( is_wp_error( $s ) ) {
			return $s;
		}
		if ( isset( $in['exam_spreadsheet_id'] ) ) {
			$id = Google::spreadsheet_id( (string) $in['exam_spreadsheet_id'] );
			if ( '' !== trim( (string) $in['exam_spreadsheet_id'] ) && '' === $id ) {
				return new \WP_Error( 'exam_spreadsheet_id', __( 'That isn’t a Google Sheets address or ID.', 'yalla-exams' ), array( 'field' => 'exam_spreadsheet_id' ) );
			}
			$s['exam_spreadsheet_id'] = $id;
		}
		return $s;
	}
}
