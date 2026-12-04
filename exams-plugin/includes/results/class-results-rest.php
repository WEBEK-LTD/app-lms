<?php
/**
 * REST routes of the reporting screens (yalla-exams/v1/results/…):
 * saved views, read and unread, staff notes, test and repeat emails, and
 * review moderation. Every route checks the person's rights; every change
 * also checks the licence.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Results;

use YallaExams\Core\Access;
use YallaExams\Core\Rest;
use YallaExams\Mail\Result_Mail;
use YallaExams\Models\Attempt;
use YallaExams\Models\Review;

use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

final class Results_Rest {

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	public function routes() {
		$staff = Rest::can( 'edit_yalla_exams' );
		register_rest_route(
			Rest::NS,
			'/results/views',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $staff,
					'callback'            => function () {
						return Saved_Views::all( get_current_user_id() );
					},
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $staff,
					'callback'            => function ( WP_REST_Request $r ) {
						$name = trim( (string) $r->get_param( 'name' ) );
						if ( '' === $name ) {
							return new WP_Error( 'name', __( 'Give the view a name.', 'yalla-exams' ), array( 'status' => 400 ) );
						}
						$q = $r->get_param( 'query' );
						return Saved_Views::add( get_current_user_id(), $name, (string) $r->get_param( 'screen' ), is_array( $q ) ? $q : array() );
					},
				),
			)
		);
		register_rest_route(
			Rest::NS,
			'/results/views/(?P<id>[a-z0-9]+)',
			array(
				'methods'             => 'DELETE',
				'permission_callback' => $staff,
				'callback'            => function ( WP_REST_Request $r ) {
					return Saved_Views::remove( get_current_user_id(), (string) $r['id'] );
				},
			)
		);
		register_rest_route(
			Rest::NS,
			'/results/read',
			array(
				'methods'             => 'POST',
				'permission_callback' => $staff,
				'callback'            => array( $this, 'read' ),
			)
		);
		register_rest_route(
			Rest::NS,
			'/results/note',
			array(
				'methods'             => 'POST',
				'permission_callback' => $staff,
				'callback'            => array( $this, 'note' ),
			)
		);
		register_rest_route(
			Rest::NS,
			'/results/test-email',
			array(
				'methods'             => 'POST',
				'permission_callback' => Rest::can_manage_exam( 'exam' ),
				'callback'            => array( $this, 'test_email' ),
			)
		);
		register_rest_route(
			Rest::NS,
			'/results/resend',
			array(
				'methods'             => 'POST',
				'permission_callback' => $staff,
				'callback'            => array( $this, 'resend' ),
			)
		);
		register_rest_route(
			Rest::NS,
			'/results/reviews/(?P<id>[ar]\d+)',
			array(
				'methods'             => 'POST',
				'permission_callback' => $staff,
				'callback'            => array( $this, 'review' ),
			)
		);
	}

	/** An attempt the current person may see, or an error. */
	private static function attempt( $id ) {
		$a = Attempt::get( (int) $id );
		if ( ! $a || ! Access::can_see_results( $a['exam_id'] ) ) {
			return new WP_Error( 'not_found', __( 'This attempt isn’t available.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		return $a;
	}

	public function read( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$ids  = array_slice( array_filter( array_map( 'absint', (array) $r->get_param( 'ids' ) ) ), 0, 500 );
		$read = (bool) $r->get_param( 'read' );
		$done = 0;
		foreach ( $ids as $id ) {
			$a = self::attempt( $id );
			if ( ! is_wp_error( $a ) ) {
				Attempt::mark_read( $id, $read );
				++$done;
			}
		}
		return array( 'done' => $done );
	}

	public function note( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$a = self::attempt( $r->get_param( 'id' ) );
		if ( is_wp_error( $a ) ) {
			return $a;
		}
		if ( ! Access::can_manage( $a['exam_id'] ) ) {
			return Rest::denied();
		}
		$note = mb_substr( sanitize_textarea_field( (string) $r->get_param( 'note' ) ), 0, 5000 );
		Attempt::set_extra(
			$a['id'],
			array(
				'admin_note'    => $note,
				'admin_note_by' => get_current_user_id(),
				'admin_note_at' => gmdate( 'Y-m-d H:i:s' ),
			)
		);
		return array(
			'ok'   => true,
			'note' => $note,
		);
	}

	public function test_email( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$to = sanitize_email( (string) $r->get_param( 'to' ) );
		if ( ! is_email( $to ) ) {
			return new WP_Error( 'email', __( 'Enter a valid email address for the test.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		$res = Result_Mail::test( (int) $r->get_param( 'exam' ), $to, (string) $r->get_param( 'which' ) );
		if ( is_wp_error( $res ) ) {
			return Rest::error( $res, 400 );
		}
		return array(
			/* translators: %s: email address */
			'message' => sprintf( __( 'Test email sent to %s.', 'yalla-exams' ), $to ),
		);
	}

	public function resend( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$a = self::attempt( $r->get_param( 'id' ) );
		if ( is_wp_error( $a ) ) {
			return $a;
		}
		if ( 'graded' !== $a['status'] ) {
			return new WP_Error( 'status', __( 'Only a graded result can be emailed.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		$who  = 'admin' === $r->get_param( 'who' ) ? 'admin' : 'student';
		$sent = Result_Mail::resend( $a, $who );
		if ( ! $sent ) {
			return new WP_Error( 'mail', __( 'The email couldn’t be sent. Check the address and the site’s email setup.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		return array( 'message' => __( 'Email sent.', 'yalla-exams' ) );
	}

	public function review( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$res = Reviews::act( (string) $r['id'], (string) $r->get_param( 'do' ) );
		return is_wp_error( $res ) ? Rest::error( $res, 400 ) : $res;
	}
}
