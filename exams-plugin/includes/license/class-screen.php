<?php
/**
 * The activation screen's actions: activate with a code (or the Yalla LMS
 * code already on the site), connect with a Yallapp account, check now,
 * release the code from this site.
 *
 * Without an active licence the editing screens show the activation card;
 * published exams keep working (Gate::can_take()).
 *
 * @package YallaExams
 */

namespace YallaExams\License;

use YallaExams\Core\Admin;

defined( 'ABSPATH' ) || exit;

final class Screen {

	/** Shows the "Connect with my Yallapp account" button (filter yalla_exams_show_connect). */
	public static function show_connect() {
		return (bool) apply_filters( 'yalla_exams_show_connect', (bool) apply_filters( 'yalla_lms_show_connect', false ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- Yalla LMS's switch, shared.
	}

	public function register() {
		add_action( 'admin_post_yalla_exams_activate', array( $this, 'handle_activate' ) );
		add_action( 'admin_post_yalla_exams_deactivate', array( $this, 'handle_deactivate' ) );
		add_action( 'admin_post_yalla_exams_check', array( $this, 'handle_check' ) );
		add_action( 'admin_init', array( $this, 'maybe_claim' ) );
	}

	private function guard( $action ) {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Only an administrator can do this.', 'yalla-exams' ), 403 );
		}
		check_admin_referer( $action );
	}

	private function back( $msg ) {
		Admin::flash( $msg );
		wp_safe_redirect( Admin::url( 'exams-license' ) );
		exit;
	}

	public function handle_activate() {
		$this->guard( 'yalla_exams_activate' );
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- checked in guard().
		$use_lms = ! empty( $_POST['use_lms'] );
		$code    = $use_lms ? Client::lms_key() : ( isset( $_POST['code'] ) ? sanitize_text_field( wp_unslash( $_POST['code'] ) ) : '' );
		// phpcs:enable
		set_transient( 'yalla_exams_offer_key_' . get_current_user_id(), Client::normalize_key( $code ), HOUR_IN_SECONDS );
		$r = yalla_exams()->license()->activate( $code );
		$this->back( is_wp_error( $r ) ? array( 'b', $r->get_error_message() ) : array( 'ok', __( 'Yalla Exams is active on this site.', 'yalla-exams' ) ) );
	}

	public function handle_deactivate() {
		$this->guard( 'yalla_exams_deactivate' );
		$r = yalla_exams()->license()->deactivate();
		$this->back( is_wp_error( $r ) ? array( 'b', $r->get_error_message() ) : array( 'ok', __( 'The code was released from this site.', 'yalla-exams' ) ) );
	}

	public function handle_check() {
		$this->guard( 'yalla_exams_check' );
		yalla_exams()->license()->check();
		$this->back( array( 'ok', __( 'Checked with Yallapp.', 'yalla-exams' ) ) );
	}

	/** Back from Yallapp's connect page with a one-time grant. */
	public function maybe_claim() {
		// phpcs:disable WordPress.Security.NonceVerification -- the state check in claim() protects this.
		if ( ! isset( $_GET['yallapp_grant'], $_GET['state'], $_GET['view'] ) || 'exams-license' !== $_GET['view'] || ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$r = yalla_exams()->license()->claim( sanitize_text_field( wp_unslash( $_GET['yallapp_grant'] ) ), sanitize_text_field( wp_unslash( $_GET['state'] ) ) );
		// phpcs:enable
		$this->back( is_wp_error( $r ) ? array( 'b', $r->get_error_message() ) : array( 'ok', __( 'Yalla Exams is active on this site.', 'yalla-exams' ) ) );
	}
}
