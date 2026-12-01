<?php
/**
 * Reviews, wishlist, Q&A and announcements.
 *
 * Reviews are comments of type yl_review on the course (rating in meta).
 * Q&A lives in its own table. Announcements are a post type tied to a course.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use WP_Error;
use WP_REST_Request;
use YallaLMS\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Community {

	const NS           = 'yalla-lms/v1';
	const REVIEW       = 'yl_review';
	const ANNOUNCEMENT = 'yl_announcement';
	const WISHLIST     = '_yl_wishlist';

	public function register() {
		add_action( 'init', array( $this, 'post_type' ) );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'transition_comment_status', array( $this, 'review_status' ), 10, 3 );
		// Reviews never appear as normal comments.
		add_filter( 'comments_clauses', array( $this, 'hide_reviews' ), 10, 2 );
	}

	public function post_type() {
		register_post_type(
			self::ANNOUNCEMENT,
			array(
				'labels'          => array(
					'name'          => __( 'Announcements', 'yalla-lms' ),
					'singular_name' => __( 'Announcement', 'yalla-lms' ),
				),
				'public'          => false,
				'show_ui'         => false,
				'show_in_rest'    => false,
				'supports'        => array( 'title', 'editor', 'author' ),
				'capability_type' => array( 'yl_course', 'yl_courses' ),
				'map_meta_cap'    => true,
			)
		);
	}

	/* ------------------------------------------------------------------ reviews */

	public static function review_of( $user_id, $course_id ) {
		$c = get_comments(
			array(
				'post_id' => $course_id,
				'user_id' => $user_id,
				'type'    => self::REVIEW,
				'status'  => 'all',
				'number'  => 1,
			)
		);
		return $c ? $c[0] : null;
	}

	/** @return array{avg:float,count:int,dist:int[]} */
	public static function rating( $course_id ) {
		$cached = get_post_meta( $course_id, '_yl_rating', true );
		if ( is_array( $cached ) ) {
			return $cached;
		}
		return self::recount( $course_id );
	}

	public static function recount( $course_id ) {
		$reviews = get_comments(
			array(
				'post_id' => $course_id,
				'type'    => self::REVIEW,
				'status'  => 'approve',
			)
		);
		$dist    = array(
			5 => 0,
			4 => 0,
			3 => 0,
			2 => 0,
			1 => 0,
		);
		$sum     = 0;
		foreach ( $reviews as $r ) {
			$n = max( 1, min( 5, (int) get_comment_meta( $r->comment_ID, 'rating', true ) ) );
			++$dist[ $n ];
			$sum += $n;
		}
		$out = array(
			'avg'   => $reviews ? round( $sum / count( $reviews ), 1 ) : 0,
			'count' => count( $reviews ),
			'dist'  => $dist,
		);
		update_post_meta( $course_id, '_yl_rating', $out );
		update_post_meta( $course_id, '_yl_rating_avg', $out['avg'] );
		return $out;
	}

	/** @return array|WP_Error */
	public static function save_review( $user_id, $course_id, $rating, $text ) {
		if ( ! Enrolments::is_enrolled( $user_id, $course_id ) ) {
			return new WP_Error( 'not_enrolled', __( 'Only students in the course can review it.', 'yalla-lms' ) );
		}
		$rating = (int) $rating;
		if ( $rating < 1 || $rating > 5 ) {
			return new WP_Error( 'rating', __( 'Choose 1 to 5 stars.', 'yalla-lms' ) );
		}
		$text     = sanitize_textarea_field( (string) $text );
		$moderate = yalla_lms()->settings()->enabled( 'course.publish_course_review_on_admin_s_approval' ) && ! user_can( $user_id, 'manage_yalla_lms' );
		$u        = get_userdata( $user_id );
		$have     = self::review_of( $user_id, $course_id );
		$data     = array(
			'comment_post_ID'      => $course_id,
			'comment_content'      => $text,
			'comment_type'         => self::REVIEW,
			'user_id'              => $user_id,
			'comment_author'       => Builder_Rest::user_name( $u ),
			'comment_author_email' => $u->user_email,
			'comment_approved'     => $moderate ? 0 : 1,
		);
		if ( $have ) {
			$data['comment_ID'] = $have->comment_ID;
			wp_update_comment( $data );
			$id = (int) $have->comment_ID;
		} else {
			$id = (int) wp_insert_comment( $data );
		}
		update_comment_meta( $id, 'rating', $rating );
		self::recount( $course_id );
		do_action( 'yalla_lms_review_saved', $id, $course_id, $user_id );
		return array(
			'id'      => $id,
			'pending' => $moderate,
		);
	}

	public function review_status( $new_status, $old_status, $comment ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundBeforeLastUsed -- the transition_comment_status hook's arguments.
		if ( self::REVIEW === $comment->comment_type ) {
			self::recount( (int) $comment->comment_post_ID );
		}
	}

	public function hide_reviews( $clauses, $query ) {
		if ( empty( $query->query_vars['type'] ) && empty( $query->query_vars['type__in'] ) ) {
			global $wpdb;
			$clauses['where'] .= $wpdb->prepare( " AND {$wpdb->comments}.comment_type != %s", self::REVIEW );
		}
		return $clauses;
	}

	/* ----------------------------------------------------------------- wishlist */

	public static function wishlist( $user_id ) {
		$w = get_user_meta( $user_id, self::WISHLIST, true );
		return is_array( $w ) ? array_values( array_filter( array_map( 'intval', $w ) ) ) : array();
	}

	public static function toggle_wish( $user_id, $course_id ) {
		$w  = self::wishlist( $user_id );
		$on = ! in_array( (int) $course_id, $w, true );
		$w  = $on ? array_merge( $w, array( (int) $course_id ) ) : array_values( array_diff( $w, array( (int) $course_id ) ) );
		update_user_meta( $user_id, self::WISHLIST, $w );
		return $on;
	}

	/* ---------------------------------------------------------------------- Q&A */

	private static function qa_t() {
		return Installer::table( 'qa' );
	}

	public static function can_see_qa( $user_id, $course_id ) {
		return $user_id && ( Enrolments::is_enrolled( $user_id, $course_id ) || Course::can_edit( $course_id, $user_id ) || user_can( $user_id, 'manage_yalla_lms' ) );
	}

	/** Threads (newest first) with replies, optionally for one lesson. */
	public static function threads( $course_id, $item_id = 0, $user_id = 0, $status = '' ) {
		global $wpdb;
		$where = $wpdb->prepare( 'parent_id = 0 AND course_id = %d', $course_id );
		if ( $item_id ) {
			$where .= $wpdb->prepare( ' AND item_id = %d', $item_id );
		}
		if ( $user_id ) {
			$where .= $wpdb->prepare( ' AND user_id = %d', $user_id );
		}
		if ( $status ) {
			$where .= $wpdb->prepare( ' AND status = %s', $status );
		}
		$rows = (array) $wpdb->get_results( 'SELECT * FROM ' . self::qa_t() . " WHERE {$where} ORDER BY id DESC LIMIT 100", ARRAY_A ); // phpcs:ignore WordPress.DB
		if ( ! $rows ) {
			return array();
		}
		$ids     = implode( ',', array_map( 'intval', wp_list_pluck( $rows, 'id' ) ) );
		$replies = (array) $wpdb->get_results( 'SELECT * FROM ' . self::qa_t() . " WHERE parent_id IN ({$ids}) ORDER BY id ASC", ARRAY_A ); // phpcs:ignore WordPress.DB
		$team    = Course::team( $course_id );
		$fmt     = function ( $r ) use ( $team ) {
			$u = get_userdata( (int) $r['user_id'] );
			return array(
				'id'         => (int) $r['id'],
				'body'       => $r['body'],
				'user'       => $u ? Builder_Rest::user_name( $u ) : __( 'Deleted user', 'yalla-lms' ),
				'instructor' => in_array( (int) $r['user_id'], $team, true ) || user_can( (int) $r['user_id'], 'manage_yalla_lms' ),
				'mine'       => get_current_user_id() === (int) $r['user_id'],
				/* translators: %s: time span */
				'ago'        => sprintf( __( '%s ago', 'yalla-lms' ), human_time_diff( strtotime( $r['created_at'] . ' UTC' ) ) ),
				'item'       => (int) $r['item_id'],
				'status'     => $r['status'],
			);
		};
		$out     = array();
		foreach ( $rows as $r ) {
			$t            = $fmt( $r );
			$t['replies'] = array();
			foreach ( $replies as $rep ) {
				if ( (int) $rep['parent_id'] === (int) $r['id'] ) {
					$t['replies'][] = $fmt( $rep );
				}
			}
			$t['item_title'] = $r['item_id'] ? get_the_title( (int) $r['item_id'] ) : '';
			$out[]           = $t;
		}
		return $out;
	}

	/** @return int|WP_Error New row id. */
	public static function post_qa( $user_id, $course_id, $body, $item_id = 0, $parent_id = 0 ) {
		global $wpdb;
		$body = sanitize_textarea_field( (string) $body );
		if ( mb_strlen( trim( $body ) ) < 3 ) {
			return new WP_Error( 'empty', __( 'Write a little more.', 'yalla-lms' ) );
		}
		if ( ! Course::get( $course_id, 'qa' ) || ! \YallaLMS\Core\Design::feature( 'q_and_a' ) ) {
			return new WP_Error( 'off', __( 'Q&A is turned off for this course.', 'yalla-lms' ) );
		}
		if ( $parent_id ) {
			$parent = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::qa_t() . ' WHERE id = %d AND parent_id = 0', $parent_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
			if ( ! $parent || (int) $parent['course_id'] !== (int) $course_id ) {
				return new WP_Error( 'not_found', __( 'That question no longer exists.', 'yalla-lms' ) );
			}
		}
		$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery -- the plugin's own Q&A table.
			self::qa_t(),
			array(
				'course_id'  => $course_id,
				'item_id'    => (int) $item_id,
				'parent_id'  => (int) $parent_id,
				'user_id'    => $user_id,
				'body'       => $body,
				'status'     => 'open',
				'created_at' => gmdate( 'Y-m-d H:i:s' ),
			)
		); // phpcs:ignore WordPress.DB
		$id = (int) $wpdb->insert_id;
		// A reply from the course team answers the question.
		if ( $parent_id && ( Course::can_edit( $course_id, $user_id ) || user_can( $user_id, 'manage_yalla_lms' ) ) ) {
			$wpdb->update( self::qa_t(), array( 'status' => 'answered' ), array( 'id' => $parent_id ) ); // phpcs:ignore WordPress.DB
			self::notify_answer( (int) $parent_id, $course_id );
		}
		do_action( 'yalla_lms_qa_posted', $id, $course_id, $parent_id );
		return $id;
	}

	private static function notify_answer( $question_id, $course_id ) {
		global $wpdb;
		$q = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::qa_t() . ' WHERE id = %d', $question_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$u = $q ? get_userdata( (int) $q['user_id'] ) : null;
		if ( $u && is_email( $u->user_email ) && get_current_user_id() !== (int) $u->ID && \YallaLMS\Core\Emails::on( 'student_emails_question_answered', $u->ID ) ) {
			/* translators: %s: course */
			\YallaLMS\Core\Mailer::send( $u->user_email, sprintf( __( 'Your question in “%s” was answered', 'yalla-lms' ), get_the_title( $course_id ) ), /* translators: 1: question 2: link */ sprintf( __( "Your question:\n“%1\$s”\n\nhas a new answer. Read it here: %2\$s", 'yalla-lms' ), wp_trim_words( $q['body'], 30 ), $q['item_id'] ? get_permalink( (int) $q['item_id'] ) : get_permalink( $course_id ) ) );
		}
	}

	public static function unanswered_count( $course_ids = null ) {
		global $wpdb;
		$where = "parent_id = 0 AND status = 'open'";
		if ( null !== $course_ids ) {
			$where .= ' AND course_id IN (' . ( $course_ids ? implode( ',', array_map( 'intval', $course_ids ) ) : '0' ) . ')';
		}
		return (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . self::qa_t() . " WHERE {$where}" ); // phpcs:ignore WordPress.DB
	}

	/* ------------------------------------------------------------ announcements */

	/** @return int|WP_Error */
	/**
	 * Publishes an announcement.
	 *
	 * @param int    $course_id Course.
	 * @param string $title     Title.
	 * @param string $body      Message.
	 * @param bool   $notify    Email the course's students.
	 * @param bool   $promo     Promotional (news or an offer): skipped for students who turned off news and offers.
	 * @return int|WP_Error
	 */
	public static function announce( $course_id, $title, $body, $notify = true, $promo = false ) {
		$title = sanitize_text_field( (string) $title );
		if ( '' === $title ) {
			return new WP_Error( 'title', __( 'Give the announcement a title.', 'yalla-lms' ) );
		}
		$id = wp_insert_post(
			array(
				'post_type'    => self::ANNOUNCEMENT,
				'post_status'  => 'publish',
				'post_title'   => $title,
				'post_content' => wp_kses_post( (string) $body ),
				'post_author'  => get_current_user_id(),
				'post_parent'  => (int) $course_id,
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			return $id;
		}
		if ( $promo ) {
			update_post_meta( $id, '_yl_promotional', 1 );
		}
		if ( $notify ) {
			self::notify_announcement( $id );
		}
		do_action( 'yalla_lms_announcement_published', $id, $course_id, (bool) $notify );
		return $id;
	}

	private static function notify_announcement( $id ) {
		global $wpdb;
		$p      = get_post( $id );
		$course = (int) $p->post_parent;
		$users  = $wpdb->get_col( $wpdb->prepare( 'SELECT user_id FROM ' . Installer::table( 'enrolments' ) . " WHERE course_id = %d AND status IN ('active','completed')", $course ) ); // phpcs:ignore WordPress.DB
		foreach ( (array) $users as $uid ) {
			$u = get_userdata( (int) $uid );
			// Settings › Account Pages › Marketing Messages Opt-out: promotional announcements respect it.
			if ( $u && get_post_meta( $id, '_yl_promotional', true ) && ! \YallaLMS\Auth\Account::marketing_allowed( $u->ID ) ) {
				continue;
			}
			if ( $u && is_email( $u->user_email ) && \YallaLMS\Core\Emails::on( 'student_emails_new_announcement', $u->ID ) ) {
				/* translators: 1: course 2: title */
				\YallaLMS\Core\Mailer::send( $u->user_email, sprintf( __( '%1$s: %2$s', 'yalla-lms' ), get_the_title( $course ), $p->post_title ), wp_strip_all_tags( $p->post_content ) . "\n\n" . get_permalink( $course ) );
			}
		}
	}

	public static function announcements( $course_ids, $limit = 10 ) {
		if ( ! $course_ids ) {
			return array();
		}
		return get_posts(
			array(
				'post_type'       => self::ANNOUNCEMENT,
				'post_parent__in' => array_map( 'intval', (array) $course_ids ),
				'posts_per_page'  => $limit,
				'orderby'         => 'date',
				'order'           => 'DESC',
			)
		);
	}

	/* --------------------------------------------------------------------- REST */

	public function routes() {
		$in = function () {
			return is_user_logged_in();
		};
		register_rest_route(
			self::NS,
			'/community/review',
			array(
				'methods'             => 'POST',
				'permission_callback' => $in,
				'callback'            => function ( WP_REST_Request $r ) {
					$res = self::save_review( get_current_user_id(), (int) $r->get_param( 'course' ), $r->get_param( 'rating' ), (string) $r->get_param( 'text' ) );
					if ( is_wp_error( $res ) ) {
						$res->add_data( array( 'status' => 400 ) );
					}
					return $res;
				},
			)
		);
		register_rest_route(
			self::NS,
			'/community/wish',
			array(
				'methods'             => 'POST',
				'permission_callback' => $in,
				'callback'            => function ( WP_REST_Request $r ) {
					$c = (int) $r->get_param( 'course' );
					return Course::is_course( $c ) ? array( 'on' => self::toggle_wish( get_current_user_id(), $c ) ) : new WP_Error( 'not_found', __( 'Course not found.', 'yalla-lms' ), array( 'status' => 404 ) );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/community/qa',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $in,
					'callback'            => function ( WP_REST_Request $r ) {
						$c = (int) $r->get_param( 'course' );
						if ( ! self::can_see_qa( get_current_user_id(), $c ) ) {
							return new WP_Error( 'forbidden', __( 'Enrol to see the questions.', 'yalla-lms' ), array( 'status' => 403 ) );
						}
						return self::threads( $c, (int) $r->get_param( 'item' ) );
					},
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $in,
					'callback'            => function ( WP_REST_Request $r ) {
						$c = (int) $r->get_param( 'course' );
						if ( ! self::can_see_qa( get_current_user_id(), $c ) ) {
							return new WP_Error( 'forbidden', __( 'Enrol to ask questions.', 'yalla-lms' ), array( 'status' => 403 ) );
						}
						$id = self::post_qa( get_current_user_id(), $c, (string) $r->get_param( 'body' ), (int) $r->get_param( 'item' ), (int) $r->get_param( 'parent' ) );
						if ( is_wp_error( $id ) ) {
							$id->add_data( array( 'status' => 400 ) );
							return $id;
						}
						return self::threads( $c, (int) $r->get_param( 'item' ) );
					},
				),
			)
		);
	}
}
