<?php
/**
 * Yalla LMS bridge: runs only while Yalla LMS is active. Puts exams inside
 * courses (curriculum items, drip, addresses, progress, certificates), keeps
 * Yalla LMS's old exam REST addresses answering, and points Yalla LMS's
 * exam settings tab to this plugin's settings.
 *
 * Every call into Yalla LMS goes through Core\Lms or this class, so a
 * change there is fixed in one place.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms;

use WP_REST_Request;
use YallaExams\Core\Admin;
use YallaExams\Core\Lms;
use YallaExams\Core\Rest;
use YallaExams\Grading\Attempts;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Bridge {

	/** Yalla LMS's old REST paths => ours. */
	const OLD_ROUTES = array(
		'/yalla-lms/v1/exam/'                 => '/yalla-exams/v1/player/',
		'/yalla-lms/v1/builder/exams'         => '/yalla-exams/v1/builder/exams',
		'/yalla-lms/v1/builder/questions'     => '/yalla-exams/v1/builder/questions',
		'/yalla-lms/v1/builder/question-cats' => '/yalla-exams/v1/builder/question-cats',
	);

	public function register() {
		add_action( 'init', array( $this, 'rewrites' ), 6 );
		add_filter( 'query_vars', array( $this, 'query_vars' ) );
		add_filter( 'yalla_exams_permalink', array( $this, 'link' ), 10, 2 );
		add_filter( 'yalla_lms_curriculum_item', array( $this, 'curriculum_item' ), 10, 3 );
		add_filter( 'yalla_lms_item_drip', array( $this, 'drip' ), 10, 3 );
		add_filter( 'yalla_lms_certificate_facts', array( $this, 'certificate_facts' ), 10, 2 );
		add_filter( 'yalla_exams_can_start', array( $this, 'can_start' ), 10, 4 );
		add_action( 'yalla_exams_started', array( $this, 'started' ) );
		add_action( 'yalla_exams_result', array( $this, 'result' ), 1 );
		add_filter( 'yalla_lms_settings_schema', array( $this, 'settings_note' ), 20 );
		add_filter( 'rest_pre_dispatch', array( $this, 'old_routes' ), 10, 3 );
		// Yalla LMS's daily clean-up also sweeps old attempts and spent codes.
		add_action( 'yalla_lms_cleanup', array( $this, 'cleanup' ) );
		add_filter( 'yalla_exams_question_content', array( $this, 'question_content' ), 5 );
	}

	/** Code written for Yalla LMS's exams filtered question text as yalla_lms_question_content. */
	public function question_content( $content ) {
		return apply_filters( 'yalla_lms_question_content', $content ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- Yalla LMS's own hook name, kept for old code.
	}

	/* ------------------------------------------------------------ addresses */

	public function rewrites() {
		if ( ! class_exists( '\\YallaLMS\\Courses\\Post_Types' ) ) {
			return;
		}
		$base = \YallaLMS\Courses\Post_Types::course_base();
		add_rewrite_rule( '^' . $base . '/([^/]+)/' . \YallaLMS\Courses\Post_Types::segment( 'exam' ) . '/([^/]+)/?$', 'index.php?post_type=' . Exam::TYPE . '&name=$matches[2]&yl_item_course=$matches[1]', 'top' );
	}

	public function query_vars( $v ) {
		$v[] = 'yl_item_course';
		return $v;
	}

	/** An exam inside a course: /courses/{course}/exam/{slug}/. */
	public function link( $link, $post ) {
		if ( ! class_exists( '\\YallaLMS\\Courses\\Post_Types' ) || ! \YallaLMS\Courses\Post_Types::pretty_links() ) {
			return $link;
		}
		$course = Lms::course_of( $post->ID );
		if ( ! $course ) {
			return $link;
		}
		return home_url( user_trailingslashit( \YallaLMS\Courses\Post_Types::course_base() . '/' . get_post_field( 'post_name', $course ) . '/' . \YallaLMS\Courses\Post_Types::segment( 'exam' ) . '/' . $post->post_name ) );
	}

	/* ----------------------------------------------------- course curriculum */

	public function curriculum_item( $item, $type, $id ) {
		if ( 'exam' !== $type ) {
			return $item;
		}
		$p = get_post( $id );
		if ( ! $p || Exam::TYPE !== $p->post_type || 'trash' === $p->post_status ) {
			return null;
		}
		$s                 = Exam::settings( $id );
		$tot               = Exam::totals( $id );
		$item['title']     = Lms::title( $p );
		$item['status']    = $p->post_status;
		$item['url']       = get_permalink( $p );
		$item['questions'] = $tot['questions'];
		$item['time']      = (int) $s['time_limit'];
		$item['runtime']   = 0;
		return $item;
	}

	public function drip( $drip, $type, $id ) {
		if ( 'exam' !== $type ) {
			return $drip;
		}
		$s = Exam::settings( $id );
		return array(
			'drip_days'  => $s['drip_days'],
			'drip_date'  => $s['drip_date'],
			'drip_after' => $s['drip_after'],
		);
	}

	/** Adds "Final grade" to certificates of courses with exams. */
	public function certificate_facts( $facts, $row ) {
		$grades = array();
		foreach ( Lms::curriculum_items( (int) $row['course_id'] ) as $i ) {
			if ( 'exam' === $i['type'] ) {
				$g = Attempts::final_grade( (int) $row['user_id'], (int) $i['id'] );
				if ( null !== $g ) {
					$grades[] = $g;
				}
			}
		}
		if ( $grades ) {
			$avg = round( array_sum( $grades ) / count( $grades ) );
			$facts[ __( 'Final grade', 'yalla-exams' ) ] = $avg . '%' . ( $avg >= 90 ? ' · ' . __( 'Distinction', 'yalla-exams' ) : '' );
		}
		return $facts;
	}

	/* -------------------------------------------------------------- progress */

	/** Enrolment, drip and prerequisites of the course the exam is taken in. */
	public function can_start( $ok, $user_id, $exam_id, $course_id ) {
		if ( is_wp_error( $ok ) || ! $course_id || ! class_exists( '\\YallaLMS\\Courses\\Learning' ) ) {
			return $ok;
		}
		return \YallaLMS\Courses\Learning::can_open( (int) $user_id, (int) $course_id, 'exam', (int) $exam_id );
	}

	public function started( $a ) {
		if ( ! empty( $a['course_id'] ) && ! empty( $a['user_id'] ) && class_exists( '\\YallaLMS\\Courses\\Enrolments' ) ) {
			\YallaLMS\Courses\Enrolments::touch( (int) $a['user_id'], (int) $a['course_id'], 'exam', (int) $a['exam_id'] );
		}
	}

	/** A passed exam (or any finished one, when passing isn't required) completes its course item. */
	public function result( $a ) {
		if ( empty( $a['course_id'] ) || empty( $a['user_id'] ) || ! class_exists( '\\YallaLMS\\Courses\\Enrolments' ) ) {
			return;
		}
		$s = Exam::settings( (int) $a['exam_id'] );
		if ( (int) $a['passed'] || empty( $s['pass_required'] ) ) {
			\YallaLMS\Courses\Enrolments::complete_item( (int) $a['user_id'], (int) $a['course_id'], 'exam', (int) $a['exam_id'] );
		}
	}

	public function cleanup() {
		do_action( 'yalla_exams_cleanup' ); // phpcs:ignore WordPress.NamingConventions.ValidHookName -- this plugin's own clean-up event.
	}

	/* -------------------------------------------------------------- settings */

	/**
	 * Yalla LMS › Settings › Exams: a note at the top saying these settings are
	 * edited in Yalla Exams now. Only a note is added (no field is removed), so
	 * Yalla LMS's stored defaults don't change.
	 */
	public function settings_note( $schema ) {
		foreach ( $schema as $i => $tab ) {
			if ( is_array( $tab ) && 'exams' === ( $tab['id'] ?? '' ) && isset( $tab['sections'] ) && is_array( $tab['sections'] ) ) {
				array_unshift(
					$schema[ $i ]['sections'],
					array(
						'title'  => __( 'Yalla Exams', 'yalla-exams' ),
						'desc'   => '',
						'fields' => array(
							array(
								'type'  => 'note',
								'key'   => 'exams.moved_to_yalla_exams',
								'label' => __( 'Exam settings moved', 'yalla-exams' ),
								'desc'  => __( 'Yalla Exams is active, so exams use the settings in Exams › Exam settings in this menu. What is saved on this tab is not used while Yalla Exams is active.', 'yalla-exams' ),
							),
						),
					)
				);
			}
		}
		return $schema;
	}

	/* ------------------------------------------------------- old REST paths */

	/**
	 * Requests to Yalla LMS's old exam addresses (a cached page, an app) are
	 * answered by this plugin's routes, with the same permission checks.
	 *
	 * @param mixed           $result  Response so far.
	 * @param \WP_REST_Server $server  Server.
	 * @param WP_REST_Request $request Request.
	 * @return mixed
	 */
	public function old_routes( $result, $server, $request ) {
		if ( null !== $result || ! $request instanceof WP_REST_Request ) {
			return $result;
		}
		$route = (string) $request->get_route();
		foreach ( self::OLD_ROUTES as $old => $new ) {
			if ( 0 === strpos( $route, $old ) ) {
				$to = new WP_REST_Request( $request->get_method(), $new . substr( $route, strlen( $old ) ) );
				$to->set_headers( $request->get_headers() );
				$to->set_query_params( (array) $request->get_query_params() );
				$to->set_body_params( (array) $request->get_body_params() );
				$to->set_file_params( (array) $request->get_file_params() );
				$to->set_body( (string) $request->get_body() );
				return rest_do_request( $to );
			}
		}
		return $result;
	}

	/** Where Yalla LMS's admin should send people for exam settings. */
	public static function settings_url() {
		return Admin::url( 'exams-settings' );
	}

	/** This plugin's REST base, for code written against Yalla LMS's. */
	public static function rest_base() {
		return rest_url( Rest::NS . '/' );
	}
}
