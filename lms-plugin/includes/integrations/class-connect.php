<?php
/**
 * Boots Settings › Integrations (connected services, WordPress plugins) and the
 * Google account connection, and loads their settings-screen script.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Connect {

	public function register() {
		( new Services() )->register();
		( new Compat\Loader() )->register();
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ), 30 );
		add_filter( 'yalla_lms_settings_status', array( $this, 'status' ), 10, 2 );
	}

	/**
	 * Live status lines: Zoom & Meet › Connection, Integrations › Google Classroom.
	 *
	 * @param array $state Default state.
	 * @param array $f     Field.
	 * @return array
	 */
	public function status( $state, $f ) {
		$mine = Settings_Fields::status( (array) $f );
		return $mine ? $mine : $state;
	}

	public function assets() {
		// phpcs:ignore WordPress.Security.NonceVerification -- which screen this is.
		if ( ! isset( $_GET['page'], $_GET['view'] ) || 'yalla' !== $_GET['page'] || 'settings' !== $_GET['view'] || ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$s = yalla_lms()->settings();
		wp_enqueue_script( 'yalla-connect-admin', UI::asset( 'js/connect-admin.js' ), array(), YALLA_LMS_VERSION, true );
		wp_localize_script(
			'yalla-connect-admin',
			'yallaConnect',
			array(
				'rest'  => esc_url_raw( rest_url( 'yalla-lms/v1/' ) ),
				'nonce' => wp_create_nonce( 'wp_rest' ),
				// Load the lists at once when a key is saved (no key ever goes to the page).
				'ready' => array(
					'mailchimp'      => '' !== Mailchimp::dc( (string) $s->get( 'integrations.mailchimp.api_key', '' ) ),
					'activecampaign' => '' !== (string) $s->get( 'integrations.activecampaign.api_key', '' ) && '' !== ActiveCampaign::base( (string) $s->get( 'integrations.activecampaign.api_url', '' ) ),
				),
				'i18n'  => array(
					'loading' => __( 'Loading…', 'yalla-lms' ),
					'choose'  => __( '— Choose —', 'yalla-lms' ),
					'empty'   => __( 'Nothing found on the account.', 'yalla-lms' ),
					'failed'  => __( 'Could not load the list. Check the key and save first.', 'yalla-lms' ),
					'jsonOk'  => __( 'Looks right. Save to keep it.', 'yalla-lms' ),
					'jsonBad' => __( 'This isn’t a JSON file.', 'yalla-lms' ),
				),
			)
		);
	}
}
