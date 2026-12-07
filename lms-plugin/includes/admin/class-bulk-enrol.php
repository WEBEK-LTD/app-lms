<?php
/**
 * Yalla Admin › Students › Enrol students: an administrator adds many students to one
 * or more courses at once, or removes them, from a search, a pasted list of emails or
 * phone numbers, or a CSV file. The page sends the list in small batches
 * (assets/js/bulk-enrol.js); each batch answers with one line per person for the report.
 *
 * Removing ends the access and keeps the progress, so enrolling the student again
 * brings it back (Enrolments::cancel()).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

use YallaLMS\Auth\Phone;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

final class Bulk_Enrol {

	const NONCE = 'yalla_lms_bulk_enrol';

	/** People in one batch. */
	const BATCH = 50;

	/** Courses in one change. */
	const MAX_COURSES = 50;

	public function register() {
		add_action( 'wp_ajax_yalla_lms_enrol_people', array( $this, 'people' ) );
		add_action( 'wp_ajax_yalla_lms_enrol_run', array( $this, 'run' ) );
	}

	/** Who may enrol and remove students in bulk: administrators (it gives courses for free). */
	public static function allowed() {
		/**
		 * Whether the current user may enrol and remove students in bulk.
		 *
		 * @param bool $allowed Default: administrators.
		 */
		return (bool) apply_filters( 'yalla_lms_can_bulk_enrol', current_user_can( 'manage_options' ) );
	}

	/** The courses to choose from: every course but those in the bin, newest first. */
	public static function courses() {
		$ids = get_posts(
			array(
				'post_type'        => Post_Types::COURSE,
				'post_status'      => array( 'publish', 'private', 'draft', 'pending', 'future' ),
				'numberposts'      => 2000, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_numberposts -- every course, once, for the picker.
				'orderby'          => 'date',
				'order'            => 'DESC',
				'fields'           => 'ids',
				'suppress_filters' => true,
			)
		);
		$out = array();
		foreach ( $ids as $id ) {
			$out[] = array(
				'id'     => (int) $id,
				'title'  => html_entity_decode( get_the_title( $id ), ENT_QUOTES, 'UTF-8' ),
				'status' => get_post_status( $id ),
			);
		}
		return $out;
	}

	private static function guard() {
		if ( ! self::allowed() ) {
			wp_send_json_error( array( 'message' => __( 'You can’t enrol students.', 'yalla-lms' ) ), 403 );
		}
		check_ajax_referer( self::NONCE );
	}

	/** One person for the page: id, name, email, phone. */
	private static function card( \WP_User $u ) {
		$phone = (string) get_user_meta( $u->ID, Phone::META, true );
		return array(
			'id'    => (int) $u->ID,
			'name'  => '' !== trim( $u->display_name ) ? $u->display_name : $u->user_login,
			'email' => is_email( $u->user_email ) ? $u->user_email : '',
			'phone' => '' !== $phone ? Phone::display( $phone ) : '',
		);
	}

	/** Search for students by name, email or phone (the "Find students" box). */
	public function people() {
		self::guard();
		$q = isset( $_GET['q'] ) ? sanitize_text_field( wp_unslash( $_GET['q'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- guard() checked it.
		if ( mb_strlen( $q ) < 2 ) {
			wp_send_json_success( array( 'people' => array() ) );
		}
		$found  = get_users(
			array(
				'search'         => '*' . $q . '*',
				'search_columns' => array( 'user_login', 'user_email', 'display_name' ),
				'number'         => 20,
				'fields'         => 'all',
			)
		);
		$digits = preg_replace( '/\D+/', '', $q );
		if ( strlen( $digits ) >= 4 ) {
			$found = array_merge(
				$found,
				get_users(
					array(
						'meta_query' => array( // phpcs:ignore WordPress.DB.SlowDBQuery
							array(
								'key'     => Phone::META,
								'value'   => $digits,
								'compare' => 'LIKE',
							),
						),
						'number'     => 20,
					)
				)
			);
		}
		$out = array();
		foreach ( $found as $u ) {
			$out[ $u->ID ] = self::card( $u );
		}
		wp_send_json_success( array( 'people' => array_slice( array_values( $out ), 0, 20 ) ) );
	}

	/**
	 * One batch: enrol or remove these people in these courses.
	 *
	 * POST: mode (enrol | remove), courses (ids), people (JSON: [{id} | {email, phone, name}]),
	 * create (1: make an account for an unknown email), notify (1: tell the students).
	 */
	public function run() {
		self::guard();
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- guard() checked it.
		if ( ! yalla_lms()->gate()->can_write() ) {
			wp_send_json_error( array( 'message' => __( 'Your Yallapp plan has ended, so enrolments can’t be changed until you renew it.', 'yalla-lms' ) ), 403 );
		}
		$mode    = isset( $_POST['mode'] ) && 'remove' === $_POST['mode'] ? 'remove' : 'enrol';
		$courses = array_values( array_unique( array_filter( array_map( 'absint', (array) ( $_POST['courses'] ?? array() ) ) ) ) );
		$courses = array_values( array_filter( $courses, array( Course::class, 'is_course' ) ) );
		$people  = json_decode( isset( $_POST['people'] ) ? (string) wp_unslash( $_POST['people'] ) : '[]', true ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each field is cleaned in person().
		$create  = 'enrol' === $mode && ! empty( $_POST['create'] );
		$notify  = ! empty( $_POST['notify'] );
		// phpcs:enable
		if ( ! $courses ) {
			wp_send_json_error( array( 'message' => __( 'Choose at least one course.', 'yalla-lms' ) ), 400 );
		}
		if ( count( $courses ) > self::MAX_COURSES ) {
			/* translators: %d: number of courses */
			wp_send_json_error( array( 'message' => sprintf( __( 'Choose up to %d courses at a time.', 'yalla-lms' ), self::MAX_COURSES ) ), 400 );
		}
		if ( ! is_array( $people ) || ! $people || count( $people ) > self::BATCH ) {
			wp_send_json_error( array( 'message' => __( 'The list could not be read.', 'yalla-lms' ) ), 400 );
		}
		$rows = Enrolments::as_bulk(
			function () use ( $people, $courses, $mode, $create ) {
				$rows = array();
				foreach ( $people as $p ) {
					$rows[] = self::one( is_array( $p ) ? $p : array(), $courses, $mode, $create );
				}
				return $rows;
			},
			$notify
		);
		wp_send_json_success( array( 'rows' => $rows ) );
	}

	/**
	 * Enrols or removes one person, finding (or making) the account first.
	 *
	 * @param array  $p       id, or email / phone / name.
	 * @param int[]  $courses Course ids.
	 * @param string $mode    enrol | remove.
	 * @param bool   $create  Make an account for an unknown email.
	 * @return array{label:string,user:int,person:string,courses:array<int,string>}
	 */
	public static function one( array $p, array $courses, $mode, $create ) {
		list( $user, $person, $label ) = self::person( $p, $create );
		$row                           = array(
			'label'   => $label,
			'user'    => $user ? (int) $user->ID : 0,
			'person'  => $person,
			'courses' => array(),
		);
		if ( ! $user ) {
			return $row;
		}
		foreach ( $courses as $cid ) {
			$was = Enrolments::is_enrolled( $user->ID, $cid );
			if ( 'remove' === $mode ) {
				if ( $was ) {
					Enrolments::cancel( $user->ID, $cid );
				}
				$row['courses'][ $cid ] = $was ? 'removed' : 'not_enrolled';
				continue;
			}
			if ( $was ) {
				$row['courses'][ $cid ] = 'already';
				continue;
			}
			$done                   = Enrolments::enrol( $user->ID, $cid, 'manual', 0, true );
			$row['courses'][ $cid ] = is_wp_error( $done ) ? 'failed' : 'enrolled';
		}
		return $row;
	}

	/**
	 * The account for one line of the list.
	 *
	 * @param array $p      id, or email / phone / name.
	 * @param bool  $create Make an account for an unknown email.
	 * @return array{0:\WP_User|null,1:string,2:string} The user, what happened (found | created |
	 *               not_found | invalid | failed) and a label for the report.
	 */
	public static function person( array $p, $create ) {
		$id    = absint( $p['id'] ?? 0 );
		$email = sanitize_email( (string) ( $p['email'] ?? '' ) );
		$raw   = sanitize_text_field( (string) ( $p['phone'] ?? '' ) );
		$name  = trim( sanitize_text_field( (string) ( $p['name'] ?? '' ) ) );
		$phone = '' !== $raw ? Phone::normalize( $raw, (string) yalla_lms()->settings()->get( 'login.default_country_code', '+20 Egypt' ) ) : '';
		$label = implode( ' · ', array_filter( array( $name, '' !== $email ? $email : sanitize_text_field( (string) ( $p['email'] ?? '' ) ), $raw ) ) );
		if ( $id ) {
			$u = get_userdata( $id );
			return $u ? array( $u, 'found', self::card( $u )['name'] ) : array( null, 'not_found', '#' . $id );
		}
		if ( '' !== $email && is_email( $email ) ) {
			$u = get_user_by( 'email', $email );
			if ( $u ) {
				return array( $u, 'found', $label );
			}
		}
		if ( '' !== $phone ) {
			$u = Phone::user_by_phone( $phone );
			if ( $u ) {
				return array( $u, 'found', $label );
			}
		}
		$bad_email = '' !== trim( (string) ( $p['email'] ?? '' ) ) && ! is_email( $email );
		if ( $bad_email || ( '' === $email && '' !== $raw && '' === $phone ) || ( '' === $email && '' === $raw ) ) {
			return array( null, 'invalid', '' !== $label ? $label : '—' );
		}
		if ( ! $create || '' === $email ) {
			return array( null, 'not_found', $label );
		}
		$u = self::make( $email, $name, $phone );
		return $u ? array( $u, 'created', $label ) : array( null, 'failed', $label );
	}

	/**
	 * A new student account. The student gets WordPress's email with a link to set a password.
	 *
	 * @param string $email Email.
	 * @param string $name  Full name (may be empty).
	 * @param string $phone Phone digits (may be empty); saved only when no other account uses it.
	 * @return \WP_User|null
	 */
	private static function make( $email, $name, $phone ) {
		$parts = preg_split( '/\s+/u', $name, 2 );
		$first = (string) ( $parts[0] ?? '' );
		$last  = (string) ( $parts[1] ?? '' );
		$base  = sanitize_user( strtok( $email, '@' ), true );
		$base  = '' !== $base ? $base : 'student';
		$login = $base;
		$i     = 1;
		while ( username_exists( $login ) ) {
			$login = $base . ( ++$i );
		}
		$uid = wp_insert_user(
			array(
				'user_login'   => $login,
				'user_email'   => $email,
				'user_pass'    => wp_generate_password( 24, true, true ),
				'first_name'   => $first,
				'last_name'    => $last,
				'display_name' => '' !== $name ? $name : $login,
				'role'         => get_option( 'default_role', 'subscriber' ),
			)
		);
		if ( is_wp_error( $uid ) ) {
			return null;
		}
		update_user_meta( $uid, 'yalla_no_password', 1 ); // Settings offers "Set a password" without asking for a current one.
		if ( '' !== $phone && ! Phone::user_by_phone( $phone ) ) {
			update_user_meta( $uid, Phone::META, $phone );
		}
		wp_new_user_notification( $uid, null, 'user' ); // A link to set a password.
		/**
		 * Fires when an administrator's bulk enrolment made a student account.
		 *
		 * @param int $uid New user.
		 */
		do_action( 'yalla_lms_bulk_account_created', (int) $uid );
		$u = get_userdata( $uid );
		return $u ? $u : null;
	}
}
