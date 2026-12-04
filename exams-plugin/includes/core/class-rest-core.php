<?php
/**
 * REST routes of the core (sub-path core/):
 *
 * - GET  core/settings            General settings with their registry (secrets masked). manage_yalla_exams.
 * - POST core/settings            Saves general settings { values: { key: value } }. manage_yalla_exams.
 * - GET  core/exam-settings       The per-exam registry: tabs and fields. edit_yalla_exams.
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

final class Rest_Core {

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	public function routes() {
		register_rest_route(
			Rest::NS,
			'/core/settings',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => array( $this, 'can_configure' ),
					'callback'            => array( $this, 'get_settings' ),
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => array( $this, 'can_configure' ),
					'callback'            => array( $this, 'save_settings' ),
				),
			)
		);
		register_rest_route(
			Rest::NS,
			'/core/exam-settings',
			array(
				'methods'             => 'GET',
				'permission_callback' => Rest::can( 'edit_yalla_exams' ),
				'callback'            => array( $this, 'exam_registry' ),
			)
		);
	}

	public function can_configure() {
		return Access::can_configure() ? true : Rest::denied();
	}

	public function get_settings() {
		return rest_ensure_response(
			array(
				'tabs'   => Registry::general_tabs(),
				'fields' => Registry::for_js( Registry::general_fields() ),
				'values' => Settings::for_screen(),
			)
		);
	}

	public function save_settings( WP_REST_Request $r ) {
		$w = Rest::writable();
		if ( is_wp_error( $w ) ) {
			return $w;
		}
		$values = $r->get_param( 'values' );
		$res    = Settings::save( is_array( $values ) ? $values : array() );
		if ( is_wp_error( $res ) ) {
			return Rest::error( $res, 400 );
		}
		return $this->get_settings();
	}

	public function exam_registry() {
		return rest_ensure_response(
			array(
				'tabs'   => Registry::exam_tabs(),
				'fields' => Registry::for_js( Registry::exam_fields() ),
			)
		);
	}
}
