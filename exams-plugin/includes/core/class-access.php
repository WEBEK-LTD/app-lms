<?php
/**
 * Who may do what with exams.
 *
 * Capabilities:
 * - manage_yalla_exams: everything (settings, every exam, every result).
 * - edit_yalla_exams:   use the exam screens; build their own exams.
 * - The yl_exam post type maps its post capabilities to *_yl_exams
 *   (edit_yl_exams, edit_others_yl_exams, publish_yl_exams…).
 *
 * With Yalla LMS: manage_yalla_lms counts as manage_yalla_exams,
 * teach_yalla_lms as edit_yalla_exams and *_yl_courses as *_yl_exams; an exam
 * inside a course is managed by that course's team.
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Access {

	/** Role labels used by the role settings. */
	const ROLE_MAP = array(
		'Administrator' => 'administrator',
		'Editor'        => 'editor',
		'Instructor'    => 'yalla_instructor',
		'Author'        => 'author',
	);

	/** @var array<int,int[]>|null Question id => exam ids. */
	private static $usage = null;

	public function register() {
		add_filter( 'map_meta_cap', array( $this, 'map' ), 10, 4 );
		add_filter( 'user_has_cap', array( $this, 'lms_caps' ), 10, 4 );
		add_action( 'yalla_exams_saved', array( __CLASS__, 'flush_usage' ) );
	}

	/**
	 * The yl_exam post capabilities.
	 *
	 * @param bool $others Also the ones over other people's exams.
	 * @return string[]
	 */
	public static function caps( $others = true ) {
		$own = array( 'edit_yl_exams', 'publish_yl_exams', 'delete_yl_exams', 'edit_published_yl_exams', 'delete_published_yl_exams', 'read_private_yl_exams' );
		return $others ? array_merge( $own, array( 'edit_others_yl_exams', 'delete_others_yl_exams', 'edit_private_yl_exams', 'delete_private_yl_exams' ) ) : $own;
	}

	/**
	 * With Yalla LMS, its capabilities give this plugin's.
	 *
	 * @param bool[]   $allcaps Capabilities the user has.
	 * @param string[] $caps    Capabilities asked for.
	 * @return bool[]
	 */
	public function lms_caps( $allcaps, $caps, $args, $user ) {
		unset( $args, $user );
		if ( ! Lms::active() ) {
			return $allcaps;
		}
		foreach ( (array) $caps as $cap ) {
			if ( ! empty( $allcaps[ $cap ] ) ) {
				continue;
			}
			if ( 'manage_yalla_exams' === $cap && ! empty( $allcaps['manage_yalla_lms'] ) ) {
				$allcaps[ $cap ] = true;
			} elseif ( 'edit_yalla_exams' === $cap && ( ! empty( $allcaps['teach_yalla_lms'] ) || ! empty( $allcaps['manage_yalla_lms'] ) ) ) {
				$allcaps[ $cap ] = true;
			} elseif ( false !== strpos( $cap, '_yl_exams' ) ) {
				$course = str_replace( '_yl_exams', '_yl_courses', $cap );
				if ( ! empty( $allcaps[ $course ] ) ) {
					$allcaps[ $cap ] = true;
				}
			}
		}
		return $allcaps;
	}

	/** The course an exam belongs to: its curriculum, or the course it was created for. */
	public static function course_of( $exam_id ) {
		$c = Lms::course_of( (int) $exam_id );
		return $c ? $c : (int) get_post_meta( (int) $exam_id, '_yl_course_id', true );
	}

	/**
	 * Exams in a course are managed by the course team (Yalla LMS); exams
	 * outside a course by their author. Admins manage everything.
	 *
	 * @param string[] $caps    Primitive capabilities.
	 * @param string   $cap     Asked capability.
	 * @param int      $user_id User.
	 * @param array    $args    Post id first.
	 * @return string[]
	 */
	public function map( $caps, $cap, $user_id, $args ) {
		if ( ! in_array( $cap, array( 'edit_post', 'delete_post' ), true ) || empty( $args[0] ) ) {
			return $caps;
		}
		$post = get_post( (int) $args[0] );
		if ( ! $post || Exam::TYPE !== $post->post_type || user_can( $user_id, 'edit_others_yl_exams' ) ) {
			return $caps;
		}
		$course = self::course_of( $post->ID );
		if ( ! $course || ! Lms::active() ) {
			return $caps;
		}
		if ( user_can( $user_id, 'edit_yalla_exams' ) && Lms::can_edit_course( $course, $user_id ) ) {
			return array( 'delete_post' === $cap ? 'delete_yl_exams' : 'edit_yl_exams' );
		}
		return array( 'do_not_allow' );
	}

	public static function can_manage( $exam_id, $user_id = 0 ) {
		$user_id = $user_id ? (int) $user_id : get_current_user_id();
		return $exam_id && Exam::TYPE === get_post_type( (int) $exam_id ) && user_can( $user_id, 'edit_yalla_exams' ) && user_can( $user_id, 'edit_post', (int) $exam_id );
	}

	/** Exam ids a user manages; null means every exam. */
	public static function exam_ids_for( $user_id ) {
		if ( user_can( $user_id, 'edit_others_yl_exams' ) ) {
			return null;
		}
		$all = get_posts(
			array(
				'post_type'      => Exam::TYPE,
				'post_status'    => array( 'publish', 'draft', 'pending', 'private' ),
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'no_found_rows'  => true,
			)
		);
		return array_values(
			array_filter(
				array_map( 'intval', $all ),
				function ( $id ) use ( $user_id ) {
					return self::can_manage( $id, $user_id );
				}
			)
		);
	}

	/**
	 * Exams whose results a user sees: every exam for admins and for the
	 * roles named in Settings › Roles that see all results.
	 *
	 * @return int[]|null
	 */
	public static function result_scope( $user_id ) {
		$u = get_userdata( $user_id );
		if ( $u && ! user_can( $u, 'manage_yalla_exams' ) ) {
			foreach ( (array) Settings::get( 'roles_that_see_all_results', array( 'Administrator' ) ) as $label ) {
				if ( isset( self::ROLE_MAP[ $label ] ) && in_array( self::ROLE_MAP[ $label ], (array) $u->roles, true ) ) {
					return null;
				}
			}
		}
		return self::exam_ids_for( $user_id );
	}

	public static function can_see_results( $exam_id, $user_id = 0 ) {
		$user_id = $user_id ? (int) $user_id : get_current_user_id();
		$scope   = self::result_scope( $user_id );
		return null === $scope ? user_can( $user_id, 'edit_yalla_exams' ) : in_array( (int) $exam_id, $scope, true );
	}

	/** Settings › Roles that can create exams. */
	public static function can_create( $user_id = 0 ) {
		$u = get_userdata( $user_id ? (int) $user_id : get_current_user_id() );
		if ( ! $u || ! user_can( $u, 'edit_yalla_exams' ) ) {
			return false;
		}
		if ( user_can( $u, 'manage_options' ) ) {
			return true;
		}
		foreach ( (array) Settings::get( 'roles_that_can_create_exams', array( 'Administrator', 'Instructor' ) ) as $label ) {
			if ( isset( self::ROLE_MAP[ $label ] ) && in_array( self::ROLE_MAP[ $label ], (array) $u->roles, true ) ) {
				return true;
			}
		}
		return false;
	}

	/** Can the current user change the general settings? */
	public static function can_configure() {
		return current_user_can( 'manage_yalla_exams' ) || current_user_can( 'manage_options' );
	}

	/* ------------------------------------------------------- question usage */

	public static function flush_usage() {
		self::$usage = null;
	}

	/** @return int[] Exam ids whose fixed questions include this one. */
	public static function exams_using( $question_id ) {
		if ( null === self::$usage ) {
			global $wpdb;
			self::$usage = array();
			$rows        = $wpdb->get_results( $wpdb->prepare( "SELECT m.post_id, m.meta_value FROM {$wpdb->postmeta} m JOIN {$wpdb->posts} p ON p.ID = m.post_id WHERE m.meta_key = %s AND p.post_status <> 'trash'", Exam::LIST_META ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			foreach ( (array) $rows as $r ) {
				$items = maybe_unserialize( $r['meta_value'] );
				foreach ( is_array( $items ) ? $items : array() as $it ) {
					if ( ! empty( $it['q'] ) ) {
						self::$usage[ (int) $it['q'] ][] = (int) $r['post_id'];
					}
				}
			}
		}
		return isset( self::$usage[ (int) $question_id ] ) ? array_values( array_unique( self::$usage[ (int) $question_id ] ) ) : array();
	}

	/** Question ids used in the exams a user manages. */
	public static function question_ids_for( $user_id ) {
		$ids = array();
		foreach ( (array) self::exam_ids_for( $user_id ) as $exam_id ) {
			foreach ( Exam::items( $exam_id ) as $it ) {
				if ( ! empty( $it['q'] ) ) {
					$ids[] = (int) $it['q'];
				}
			}
		}
		return array_values( array_unique( $ids ) );
	}
}
