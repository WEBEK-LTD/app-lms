<?php
/**
 * BuddyPress groups: each course gets a private BuddyPress group (made the first
 * time someone enrols, owned by the course author). Students join it when they
 * enrol and leave it when their access ends, so they can talk to classmates.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

defined( 'ABSPATH' ) || exit;

final class Buddypress {

	const META = '_yl_bp_group';

	public function register() {
		add_action( 'yalla_lms_enrolled', array( $this, 'join' ), 40, 2 );
		add_action( 'yalla_lms_enrolment_cancelled', array( $this, 'leave' ), 40, 2 );
		add_action( 'yalla_lms_enrolment_expired', array( $this, 'leave' ), 40, 2 );
	}

	public static function active() {
		return function_exists( 'groups_create_group' ) && function_exists( 'bp_is_active' ) && bp_is_active( 'groups' );
	}

	/** The course's group id, made when missing. */
	public static function group_of( $course_id ) {
		$gid = (int) get_post_meta( (int) $course_id, self::META, true );
		if ( $gid && function_exists( 'groups_get_group' ) ) {
			$g = groups_get_group( $gid );
			if ( $g && ! empty( $g->id ) ) {
				return $gid;
			}
		}
		$post = get_post( (int) $course_id );
		if ( ! $post ) {
			return 0;
		}
		$gid = (int) groups_create_group(
			array(
				'creator_id'   => (int) $post->post_author,
				'name'         => $post->post_title,
				'description'  => wp_trim_words( wp_strip_all_tags( $post->post_content ), 40 ),
				'slug'         => sanitize_title( $post->post_name . '-group' ),
				'status'       => 'private',
				'enable_forum' => 0,
			)
		);
		if ( $gid ) {
			update_post_meta( (int) $course_id, self::META, $gid );
		}
		return $gid;
	}

	public function join( $user_id, $course_id ) {
		if ( ! self::active() ) {
			return;
		}
		$gid = self::group_of( $course_id );
		if ( $gid && function_exists( 'groups_is_user_member' ) && ! groups_is_user_member( (int) $user_id, $gid ) ) {
			groups_join_group( $gid, (int) $user_id );
		}
	}

	public function leave( $user_id, $course_id ) {
		$gid = (int) get_post_meta( (int) $course_id, self::META, true );
		if ( $gid && self::active() && function_exists( 'groups_leave_group' ) ) {
			groups_leave_group( $gid, (int) $user_id );
		}
	}
}
