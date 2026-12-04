<?php
/**
 * What this package reuses from Yalla LMS's own integrations, in one place.
 *
 * With Yalla LMS active its connected services (Settings › Integrations) are
 * reused: an empty key here falls back to the key saved there, the marketing
 * opt-out is Yalla LMS's, and the Google service-account sign-in is its own.
 * When Yalla LMS already posts exam results to the same place (its Slack
 * webhook, its webhook address, its spreadsheet), this package doesn't post
 * them a second time.
 *
 * Every call into Yalla LMS here goes through Core\Lms or is guarded with
 * class_exists()/is_callable(), so nothing breaks without it.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use YallaExams\Core\Lms;
use YallaExams\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Lms_Bridge {

	/** Our general key => Yalla LMS's key it falls back to. */
	const FALLBACK = array(
		'mailchimp_api_key'       => 'integrations.mailchimp.api_key',
		'active_campaign_url'     => 'integrations.activecampaign.api_url',
		'active_campaign_api_key' => 'integrations.activecampaign.api_key',
		'slack_webhook'           => 'integrations.slack.channel',
		'google_service_account'  => 'integrations.google_sheets.service_account_json',
		'zapier_webhook'          => 'integrations.zapier_and_webhooks.webhook_url',
	);

	/** Is Yalla LMS running? */
	public static function active() {
		return Lms::active();
	}

	/**
	 * A credential: ours when set, else Yalla LMS's (when it runs). Server side only.
	 *
	 * @param string $key Our general key.
	 * @return string
	 */
	public static function credential( $key ) {
		$v = trim( (string) Settings::get( $key, '' ) );
		if ( '' !== $v || ! isset( self::FALLBACK[ $key ] ) || ! self::active() ) {
			return $v;
		}
		return trim( (string) Lms::setting( self::FALLBACK[ $key ], '' ) );
	}

	/** Does the credential come from Yalla LMS (ours is empty)? */
	public static function borrowed( $key ) {
		return '' === trim( (string) Settings::get( $key, '' ) ) && '' !== self::credential( $key );
	}

	/**
	 * May this person get marketing email? Yalla LMS's "no marketing" choice
	 * when it runs, else the same user mark.
	 *
	 * @param int $user_id User (0 = guest: their own form answer decides).
	 * @return bool
	 */
	public static function marketing_allowed( $user_id ) {
		if ( ! $user_id ) {
			return true;
		}
		if ( self::active() && is_callable( array( '\\YallaLMS\\Integrations\\Services', 'marketing_allowed' ) ) ) {
			return (bool) \YallaLMS\Integrations\Services::marketing_allowed( (int) $user_id );
		}
		return ! get_user_meta( (int) $user_id, 'yalla_no_marketing', true );
	}

	/**
	 * Does Yalla LMS already post exam results to the same destination?
	 *
	 * @param string $what slack | sheets | webhook.
	 * @return bool
	 */
	public static function posts_exam_results( $what ) {
		if ( ! self::active() ) {
			return false;
		}
		$label = 'Exam results'; // Yalla LMS's stored option name (Services::EVENTS).
		switch ( $what ) {
			case 'slack':
				return Lms::enabled( 'integrations.slack.enabled' ) && in_array( $label, (array) Lms::setting( 'integrations.slack.events', array() ), true );
			case 'sheets':
				return Lms::enabled( 'integrations.google_sheets.enabled' ) && in_array( $label, (array) Lms::setting( 'integrations.google_sheets.events', array() ), true );
			case 'webhook':
				return Lms::enabled( 'integrations.zapier_and_webhooks.enabled' ) && '' !== trim( (string) Lms::setting( 'integrations.zapier_and_webhooks.webhook_url', '' ) );
		}
		return false;
	}

	/**
	 * A Google access token for a service account: Yalla LMS's signer when it
	 * runs (it caches tokens), else ours.
	 *
	 * @param string $json  Service account key (JSON).
	 * @param string $scope Scope.
	 * @return string|\WP_Error
	 */
	public static function google_token( $json, $scope ) {
		if ( self::active() && is_callable( array( '\\YallaLMS\\Integrations\\Google_Auth', 'service_token' ) ) ) {
			return \YallaLMS\Integrations\Google_Auth::service_token( (string) $json, (string) $scope );
		}
		return Google::service_token( (string) $json, (string) $scope );
	}

	/** The shop currency: Yalla LMS's (WooCommerce or its own), or ''. */
	public static function currency() {
		if ( self::active() && is_callable( array( '\\YallaLMS\\Payments\\Currency', 'code' ) ) ) {
			return (string) \YallaLMS\Payments\Currency::code();
		}
		return '';
	}

	/**
	 * An amount in the shop's format, through Yalla LMS when it runs, or ''.
	 *
	 * @param float  $amount   Amount.
	 * @param string $currency ISO code.
	 * @return string
	 */
	public static function money( $amount, $currency ) {
		if ( self::active() && is_callable( array( '\\YallaLMS\\Payments\\Currency', 'format' ) ) ) {
			return (string) \YallaLMS\Payments\Currency::format( (float) $amount, (string) $currency );
		}
		return '';
	}
}
