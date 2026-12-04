<?php
/**
 * REST conventions and the shared permission helpers.
 *
 * Namespace yalla-exams/v1. Each package registers under its own sub-path:
 * builder/… (WP2), player/… (WP3), results/… (WP4), front/… (WP5), pay/… (WP6),
 * core/… (WP1: settings, licence, import).
 *
 * Every route has a permission_callback from here (or its own check of the
 * same strength), and every write that changes the site goes through
 * Rest::writable() so it stops when the licence ends. Browser calls send the
 * wp_rest nonce in X-WP-Nonce.
 *
 *     register_rest_route( Rest::NS, '/results/attempts', array(
 *         'methods'             => 'GET',
 *         'permission_callback' => Rest::can( 'edit_yalla_exams' ),
 *         'callback'            => …,
 *     ) );
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

final class Rest {

	const NS = 'yalla-exams/v1';

	/** Sub-paths and the package that owns each. */
	const PATHS = array(
		'core'    => 'WP1',
		'builder' => 'WP2',
		'player'  => 'WP3',
		'results' => 'WP4',
		'front'   => 'WP5',
		'pay'     => 'WP6',
	);

	/** Full URL of a route, e.g. Rest::url( 'player/' ). */
	public static function url( $path = '' ) {
		return rest_url( self::NS . '/' . ltrim( (string) $path, '/' ) );
	}

	/**
	 * Permission callback: the user has a capability.
	 *
	 * @param string $cap Capability (manage_yalla_exams, edit_yalla_exams…).
	 * @return callable
	 */
	public static function can( $cap ) {
		return function () use ( $cap ) {
			return current_user_can( $cap ) ? true : self::denied();
		};
	}

	/** Permission callback: may manage the exam in the route's {id} (or ?exam=). */
	public static function can_manage_exam( $param = 'id' ) {
		return function ( WP_REST_Request $r ) use ( $param ) {
			$id = (int) $r->get_param( $param );
			return Access::can_manage( $id ) ? true : self::denied();
		};
	}

	/** Permission callback: may see the results of the exam in {id} (or ?exam=). */
	public static function can_see_results( $param = 'exam' ) {
		return function ( WP_REST_Request $r ) use ( $param ) {
			$id = (int) $r->get_param( $param );
			return ( $id ? Access::can_see_results( $id ) : current_user_can( 'edit_yalla_exams' ) ) ? true : self::denied();
		};
	}

	/** Permission callback: anyone signed in. */
	public static function signed_in() {
		return function () {
			return is_user_logged_in() ? true : new WP_Error( 'sign_in', __( 'Sign in first.', 'yalla-exams' ), array( 'status' => 401 ) );
		};
	}

	/** Permission callback for public routes (they check the attempt token or what they serve themselves). */
	public static function open() {
		return '__return_true';
	}

	/** @return true|WP_Error The licence allows changes (Rest::writable() in every write). */
	public static function writable() {
		return yalla_exams()->gate()->can_write() ? true : new WP_Error( 'read_only', __( 'Your Yallapp plan for Yalla Exams isn’t active, so exams can’t be changed. Published exams keep working. Activate or renew it from your Yallapp dashboard.', 'yalla-exams' ), array( 'status' => 403 ) );
	}

	/** A 403 error. */
	public static function denied() {
		return new WP_Error( 'forbidden', __( 'You can’t do that.', 'yalla-exams' ), array( 'status' => rest_authorization_required_code() ) );
	}

	/**
	 * A WP_Error with an HTTP status.
	 *
	 * @param WP_Error $e      Error.
	 * @param int      $status Status.
	 * @return WP_Error
	 */
	public static function error( WP_Error $e, $status = 400 ) {
		$data           = (array) $e->get_error_data();
		$data['status'] = $status;
		$e->add_data( $data );
		return $e;
	}
}
