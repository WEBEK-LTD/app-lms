<?php
/**
 * Settings › Course › Enable Lesson Comment: WordPress comments under each
 * lesson, apart from Q&A. Enrolled students (and the course team) read and
 * write them; a student's comment waits for the course team's approval in
 * Yalla Admin › Q&A › Lesson comments (or WordPress › Comments).
 *
 * REST: POST yalla-lms/v1/learn/comment { item, text }.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use WP_Error;
use WP_REST_Request;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

final class Lesson_Comments {

	/** Longest comment, in characters. */
	const MAX = 3000;

	public function register() {
		add_filter( 'comments_open', array( $this, 'open' ), 20, 2 );
		add_action( 'pre_comment_on_post', array( $this, 'guard_form' ) );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'yalla_lms_after_lesson', array( $this, 'render' ), 10, 3 );
		add_action( 'admin_post_yalla_lesson_comment', array( $this, 'handle_moderate' ) );
	}

	public static function on() {
		return yalla_lms()->settings()->enabled( 'course.enable_lesson_comment' );
	}

	/**
	 * May this person read and write comments on the lesson?
	 *
	 * @param int $user_id   User.
	 * @param int $course_id Course.
	 * @return bool
	 */
	public static function can_join( $user_id, $course_id ) {
		return $user_id && $course_id && ( Enrolments::is_enrolled( $user_id, $course_id ) || user_can( $user_id, 'edit_post', $course_id ) );
	}

	/**
	 * Comments on lessons are open only with the setting on.
	 *
	 * @param bool $open    Open.
	 * @param int  $post_id Post.
	 * @return bool
	 */
	public function open( $open, $post_id ) {
		if ( Post_Types::LESSON === get_post_type( $post_id ) ) {
			return self::on();
		}
		return $open;
	}

	/**
	 * The standard comment form (wp-comments-post.php) follows the same rules.
	 *
	 * @param int $post_id Post.
	 */
	public function guard_form( $post_id ) {
		if ( Post_Types::LESSON !== get_post_type( $post_id ) ) {
			return;
		}
		$course = (int) get_post_meta( $post_id, '_yl_course_id', true );
		if ( ! self::on() || ! self::can_join( get_current_user_id(), $course ) ) {
			wp_die( esc_html__( 'Only students enrolled in this course can comment on its lessons.', 'yalla-lms' ), 403 );
		}
	}

	/**
	 * Clean comment text, or a WP_Error.
	 *
	 * @param string $text Text.
	 * @return string|WP_Error
	 */
	public static function clean( $text ) {
		$text = trim( sanitize_textarea_field( (string) $text ) );
		if ( mb_strlen( $text ) < 2 ) {
			return new WP_Error( 'empty', __( 'Write a comment first.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		if ( mb_strlen( $text ) > self::MAX ) {
			/* translators: %d: characters */
			return new WP_Error( 'too_long', sprintf( __( 'Keep it under %d characters.', 'yalla-lms' ), self::MAX ), array( 'status' => 400 ) );
		}
		return $text;
	}

	public function routes() {
		register_rest_route(
			'yalla-lms/v1',
			'/learn/comment',
			array(
				'methods'             => 'POST',
				'permission_callback' => function () {
					return is_user_logged_in();
				},
				'callback'            => array( $this, 'post' ),
			)
		);
	}

	public function post( WP_REST_Request $r ) {
		$id     = (int) $r->get_param( 'item' );
		$uid    = get_current_user_id();
		$course = Post_Types::LESSON === get_post_type( $id ) ? (int) get_post_meta( $id, '_yl_course_id', true ) : 0;
		if ( ! self::on() || ! $course || 'publish' !== get_post_status( $id ) ) {
			return new WP_Error( 'off', __( 'Comments are closed on this lesson.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		if ( ! self::can_join( $uid, $course ) || is_wp_error( Learning::can_open( $uid, $course, 'lesson', $id ) ) ) {
			return new WP_Error( 'not_enrolled', __( 'Only students enrolled in this course can comment on its lessons.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$text = self::clean( $r->get_param( 'text' ) );
		if ( is_wp_error( $text ) ) {
			return $text;
		}
		$last = get_comments(
			array(
				'user_id' => $uid,
				'number'  => 1,
				'orderby' => 'comment_date_gmt',
				'status'  => 'all',
			)
		);
		if ( $last && strtotime( $last[0]->comment_date_gmt . ' UTC' ) > time() - 15 ) {
			return new WP_Error( 'flood', __( 'Wait a few seconds before you comment again.', 'yalla-lms' ), array( 'status' => 429 ) );
		}
		$u    = wp_get_current_user();
		$team = user_can( $uid, 'edit_post', $course );
		$cid  = wp_insert_comment(
			array(
				'comment_post_ID'      => $id,
				'comment_content'      => $text,
				'comment_type'         => 'comment',
				'user_id'              => $uid,
				'comment_author'       => Builder_Rest::user_name( $u ),
				'comment_author_email' => $u->user_email,
				'comment_approved'     => $team ? 1 : 0,
			)
		);
		if ( ! $cid ) {
			return new WP_Error( 'failed', __( 'Your comment couldn’t be saved. Try again.', 'yalla-lms' ), array( 'status' => 500 ) );
		}
		if ( ! $team ) {
			$this->tell_team( $course, $id, $u, $text );
		}
		return array(
			'ok'      => true,
			'message' => $team ? __( 'Comment posted.', 'yalla-lms' ) : __( 'Thanks! Your comment will appear after the course team approves it.', 'yalla-lms' ),
			'comment' => array(
				'author'      => Builder_Rest::user_name( $u ),
				'text'        => $text,
				'pending'     => ! $team,
				'pendingText' => __( 'Waiting for approval', 'yalla-lms' ),
			),
		);
	}

	/** Emails the course author that a comment waits for approval. */
	private function tell_team( $course, $lesson, \WP_User $u, $text ) {
		$author = get_userdata( (int) get_post_field( 'post_author', $course ) );
		if ( ! $author || ! is_email( $author->user_email ) ) {
			return;
		}
		\YallaLMS\Core\Mailer::send(
			$author->user_email,
			/* translators: %s: lesson title */
			sprintf( __( 'New comment to approve on “%s”', 'yalla-lms' ), get_the_title( $lesson ) ),
			/* translators: 1: student 2: comment 3: link */
			sprintf( __( "%1\$s wrote:\n“%2\$s”\n\nApprove or remove it here: %3\$s", 'yalla-lms' ), Builder_Rest::user_name( $u ), wp_trim_words( $text, 60 ), Yalla_Admin::url( 'qa', array( 'tab' => 'comments' ) ) )
		);
	}

	/**
	 * Approved comments, and the viewer's own ones still waiting.
	 *
	 * @param int $lesson  Lesson.
	 * @param int $user_id Viewer.
	 * @return \WP_Comment[]
	 */
	public static function visible( $lesson, $user_id ) {
		$approved = get_comments(
			array(
				'post_id' => $lesson,
				'type'    => 'comment',
				'status'  => 'approve',
				'orderby' => 'comment_date_gmt',
				'order'   => 'ASC',
				'number'  => 200,
			)
		);
		$mine     = $user_id ? get_comments(
			array(
				'post_id' => $lesson,
				'type'    => 'comment',
				'status'  => 'hold',
				'user_id' => $user_id,
			)
		) : array();
		$all      = array_merge( $approved, $mine );
		usort(
			$all,
			function ( $a, $b ) {
				return strcmp( $a->comment_date_gmt, $b->comment_date_gmt );
			}
		);
		return $all;
	}

	/**
	 * Under the lesson on the learning page.
	 *
	 * @param int    $item_id   Item.
	 * @param int    $course_id Course.
	 * @param string $type      Item type.
	 */
	public function render( $item_id, $course_id, $type ) {
		$uid = get_current_user_id();
		if ( 'lesson' !== $type || ! self::on() || ! self::can_join( $uid, $course_id ) || is_wp_error( Learning::can_open( $uid, $course_id, 'lesson', $item_id ) ) ) {
			return;
		}
		$team = Course::team( $course_id );
		$list = self::visible( $item_id, $uid );
		echo '<section class="yl-lcom" id="comments" data-yl-lcom data-item="' . (int) $item_id . '"><h2>' . esc_html__( 'Comments', 'yalla-lms' ) . '</h2><ol class="yl-lcom-list">';
		foreach ( $list as $c ) {
			$wait = '0' === (string) $c->comment_approved;
			echo '<li class="' . ( $wait ? 'pending' : '' ) . '"><div class="yl-lcom-by"><b>' . esc_html( $c->comment_author ) . '</b>';
			if ( in_array( (int) $c->user_id, $team, true ) || user_can( (int) $c->user_id, 'manage_options' ) ) {
				echo '<em>' . esc_html__( 'Instructor', 'yalla-lms' ) . '</em>';
			}
			if ( $wait ) {
				echo '<small>' . esc_html__( 'Waiting for approval', 'yalla-lms' ) . '</small>';
			}
			echo '<time datetime="' . esc_attr( mysql2date( 'c', $c->comment_date_gmt ) ) . '">' . esc_html( wp_date( get_option( 'date_format' ), strtotime( $c->comment_date_gmt . ' UTC' ) ) ) . '</time></div><p>' . nl2br( esc_html( $c->comment_content ) ) . '</p></li>';
		}
		echo '</ol>';
		if ( ! $list ) {
			echo '<p class="yl-lcom-empty">' . esc_html__( 'No comments yet. Share a thought about this lesson.', 'yalla-lms' ) . '</p>';
		}
		echo '<form class="yl-lcom-form" data-yl-lcom-form><label class="screen-reader-text" for="yl-lcom-t">' . esc_html__( 'Your comment', 'yalla-lms' ) . '</label><textarea id="yl-lcom-t" rows="3" maxlength="' . (int) self::MAX . '" placeholder="' . esc_attr__( 'Write a comment about this lesson', 'yalla-lms' ) . '"></textarea><div><button class="yl-lbtn pri" type="submit">' . esc_html__( 'Post comment', 'yalla-lms' ) . '</button><span class="yl-lcom-msg" role="status"></span></div></form></section>';
	}

	/* ------------------------------------------------------------ moderation */

	/**
	 * Lesson comments for courses a person manages (null scope: all).
	 *
	 * @param int[]|null $courses Course ids.
	 * @param string     $status  hold | approve | all.
	 * @return \WP_Comment[]
	 */
	public static function for_courses( $courses, $status = 'hold' ) {
		$args = array(
			'post_type' => Post_Types::LESSON,
			'type'      => 'comment',
			'status'    => $status,
			'number'    => 100,
			'orderby'   => 'comment_date_gmt',
			'order'     => 'DESC',
		);
		if ( null !== $courses ) {
			if ( ! $courses ) {
				return array();
			}
			$lessons = get_posts(
				array(
					'post_type'      => Post_Types::LESSON,
					'post_status'    => 'any',
					'posts_per_page' => -1,
					'fields'         => 'ids',
					'meta_query'     => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- the lessons of an instructor's courses.
						array(
							'key'     => '_yl_course_id',
							'value'   => array_map( 'intval', $courses ),
							'compare' => 'IN',
						),
					),
				)
			);
			if ( ! $lessons ) {
				return array();
			}
			$args['post__in'] = $lessons;
		}
		return get_comments( $args );
	}

	/** Approve, hide or delete a lesson comment (Yalla Admin › Q&A › Lesson comments). */
	public function handle_moderate() {
		check_admin_referer( 'yalla_lesson_comment' );
		$id     = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		$c      = get_comment( $id );
		$course = $c ? (int) get_post_meta( (int) $c->comment_post_ID, '_yl_course_id', true ) : 0;
		if ( ! $c || Post_Types::LESSON !== get_post_type( (int) $c->comment_post_ID ) || ! ( current_user_can( 'manage_options' ) || Course::can_edit( $course ) ) ) {
			wp_die( esc_html__( 'You can’t do this for that course.', 'yalla-lms' ), 403 );
		}
		$to = isset( $_POST['to'] ) ? sanitize_key( wp_unslash( $_POST['to'] ) ) : '';
		if ( 'trash' === $to ) {
			wp_trash_comment( $id );
		} else {
			wp_set_comment_status( $id, 'approve' === $to ? 'approve' : 'hold' );
		}
		wp_safe_redirect( Yalla_Admin::url( 'qa', array( 'tab' => 'comments' ) ) );
		exit;
	}
}
