<?php
/**
 * Exam module: post type, URLs, course curriculum hooks, the player API
 * and the [yalla_exam] shortcode.
 *
 * URLs: /exams/{slug}/ on its own, /courses/{course}/exam/{slug}/ inside a
 * course. Results: the same URL with ?result={token}.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Exams;

use WP_Error;
use WP_REST_Request;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Enrolments;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Exams {

	const NS = 'yalla-lms/v1';

	public function register() {
		add_action( 'init', array( Exam::class, 'register_type' ), 5 );
		add_action( 'init', array( $this, 'rewrites' ), 6 );
		add_filter( 'query_vars', array( $this, 'query_vars' ) );
		add_filter( 'post_type_link', array( $this, 'link' ), 10, 2 );
		add_filter( 'template_include', array( $this, 'template' ), 55 );
		add_filter( 'yalla_lms_curriculum_item', array( $this, 'curriculum_item' ), 10, 3 );
		add_filter( 'yalla_lms_item_drip', array( $this, 'drip' ), 10, 3 );
		add_filter( 'yalla_lms_certificate_facts', array( $this, 'certificate_facts' ), 10, 2 );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_shortcode( 'yalla_exam', array( $this, 'shortcode' ) );
		( new Exam_Builder_Rest() )->register();
		( new Exam_Admin() )->register();
	}

	public function rewrites() {
		$base = Post_Types::course_base();
		add_rewrite_rule( '^' . $base . '/([^/]+)/exam/([^/]+)/?$', 'index.php?post_type=' . Exam::TYPE . '&name=$matches[2]&yl_item_course=$matches[1]', 'top' );
	}

	public function query_vars( $v ) {
		$v[] = 'yl_item_course';
		return $v;
	}

	/** Exam URL inside its course (when it's in one). */
	public function link( $link, $post ) {
		if ( Exam::TYPE !== $post->post_type ) {
			return $link;
		}
		$course = Curriculum::course_of( 'exam', $post->ID );
		if ( ! $course ) {
			return $link;
		}
		return home_url( user_trailingslashit( Post_Types::course_base() . '/' . get_post_field( 'post_name', $course ) . '/exam/' . $post->post_name ) );
	}

	public static function result_url( array $a ) {
		return add_query_arg( 'result', $a['token'], get_permalink( $a['exam_id'] ) );
	}

	public function template( $template ) {
		if ( is_singular( Exam::TYPE ) ) {
			return YALLA_LMS_DIR . 'templates/exam/page.php';
		}
		return $template;
	}

	/* ----------------------------------------------------- course integration */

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
		$item['title']     = $p->post_title;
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
		foreach ( Curriculum::items( (int) $row['course_id'] ) as $i ) {
			if ( 'exam' === $i['type'] ) {
				$g = Attempts::final_grade( (int) $row['user_id'], (int) $i['id'] );
				if ( null !== $g ) {
					$grades[] = $g;
				}
			}
		}
		if ( $grades ) {
			$avg                                       = round( array_sum( $grades ) / count( $grades ) );
			$facts[ __( 'Final grade', 'yalla-lms' ) ] = $avg . '%' . ( $avg >= 90 ? ' · ' . __( 'Distinction', 'yalla-lms' ) : '' );
		}
		return $facts;
	}

	/* ------------------------------------------------------------ shortcode */

	public function shortcode( $atts ) {
		$id = isset( $atts['id'] ) ? (int) $atts['id'] : 0;
		if ( Exam::TYPE !== get_post_type( $id ) ) {
			return '';
		}
		$s   = Exam::settings( $id );
		$tot = Exam::totals( $id );
		return '<div class="yl-exam-card"><b>' . esc_html( get_the_title( $id ) ) . '</b><span>' . esc_html( sprintf( /* translators: 1: questions 2: pass mark */ __( '%1$d questions · pass mark %2$d%%', 'yalla-lms' ), $tot['questions'], $s['pass_mark'] ) . ( $s['time_limit'] ? ' · ' . sprintf( /* translators: %d: minutes */ __( '%d min', 'yalla-lms' ), $s['time_limit'] ) : '' ) ) . '</span><a class="yl-btn" href="' . esc_url( get_permalink( $id ) ) . '">' . esc_html__( 'Open exam', 'yalla-lms' ) . '</a></div>';
	}

	/* ------------------------------------------------------------ player API */

	/** The attempt behind a request, checked against the current user. */
	private static function attempt_from( WP_REST_Request $r ) {
		$a = Attempts::by_token( (string) $r->get_param( 'token' ) );
		if ( ! $a || ( $a['user_id'] && get_current_user_id() !== $a['user_id'] ) ) {
			return new WP_Error( 'not_found', __( 'This attempt isn’t available. Reload the page.', 'yalla-lms' ), array( 'status' => 404 ) );
		}
		return $a;
	}

	/** Everything the player needs for an attempt. */
	public static function state( array $a ) {
		$a     = Attempts::expire_if_needed( $a );
		$s     = Exam::settings( $a['exam_id'] );
		$qs    = Questions::many( wp_list_pluck( $a['questions'], 'id' ) );
		$items = array();
		$n     = 0;
		foreach ( $a['questions'] as $r ) {
			if ( ! isset( $qs[ $r['id'] ] ) ) {
				continue;
			}
			$q = $qs[ $r['id'] ];
			if ( isset( $r['points'] ) ) {
				$q['points'] = (float) $r['points'];
			}
			$p           = Question_Types::for_player( $q, $r['order'] ?? '' );
			$p['num']    = 'info' === $q['type'] ? null : ++$n;
			$resp        = $a['responses'][ $r['id'] ] ?? array();
			$p['v']      = $resp['v'] ?? null;
			$p['flag']   = ! empty( $resp['flag'] );
			$p['note_v'] = $resp['note'] ?? '';
			if ( 'file_upload' === $q['type'] && ! empty( $p['v'] ) ) {
				$p['v_name'] = get_the_title( (int) $p['v'] );
			}
			$items[] = $p;
		}
		$total = 0;
		foreach ( $qs as $q ) {
			$total += Question_Types::scored( $q ) ? $q['points'] : 0;
		}
		return array(
			'token'      => $a['token'],
			'status'     => $a['status'],
			'left'       => Attempts::seconds_left( $a ),
			'violations' => $a['violations'],
			'attempt'    => $a['attempt'],
			'result'     => 'in_progress' === $a['status'] ? '' : self::result_url( $a ),
			'questions'  => $items,
			'exam'       => array(
				'id'             => $a['exam_id'],
				'title'          => get_the_title( $a['exam_id'] ),
				'per_page'       => (int) $s['per_page'],
				'allow_back'     => (bool) $s['allow_back'],
				'nav_map'        => (bool) $s['nav_map'],
				'mark_review'    => (bool) $s['mark_review'],
				'show_hints'     => (bool) $s['show_hints'],
				'show_points'    => (bool) $s['show_points'],
				'show_type'      => (bool) $s['show_type'],
				'instant'        => (bool) $s['instant_feedback'],
				'finish_early'   => (bool) $s['finish_early'],
				'clear'          => (bool) $s['clear_button'],
				'full_screen'    => (bool) $s['full_screen'],
				'max_violations' => (int) $s['max_violations'],
				'time_mode'      => $s['time_mode'],
				'question_time'  => (int) $s['question_time'],
				'pass_mark'      => (int) $s['pass_mark'],
				'negative'       => (int) $s['negative'],
				'max_attempts'   => (int) $s['max_attempts'],
				'total'          => round( $total, 2 ),
			),
		);
	}

	public function routes() {
		$any = '__return_true';
		register_rest_route(
			self::NS,
			'/exam/start',
			array(
				'methods'             => 'POST',
				'permission_callback' => $any,
				'callback'            => function ( WP_REST_Request $r ) {
					$exam   = (int) $r->get_param( 'exam' );
					$course = Curriculum::course_of( 'exam', $exam );
					$guest  = array();
					if ( ! is_user_logged_in() ) {
						$g     = (array) $r->get_param( 'guest' );
						$guest = array(
							'name'  => sanitize_text_field( (string) ( $g['name'] ?? '' ) ),
							'email' => sanitize_email( (string) ( $g['email'] ?? '' ) ),
							'phone' => sanitize_text_field( (string) ( $g['phone'] ?? '' ) ),
						);
						$s = Exam::settings( $exam );
						if ( ( $s['ask_name'] && '' === $guest['name'] ) || ( $s['ask_email'] && ! is_email( $guest['email'] ) ) ) {
							return new WP_Error( 'guest', __( 'Enter your name and a valid email to start.', 'yalla-lms' ), array( 'status' => 400 ) );
						}
					}
					if ( ! yalla_lms()->gate()->can_write() ) {
						return new WP_Error( 'closed', __( 'Exams are closed right now.', 'yalla-lms' ), array( 'status' => 403 ) );
					}
					$a = Attempts::start( get_current_user_id(), $exam, $course, (string) $r->get_param( 'password' ), $guest );
					if ( is_wp_error( $a ) ) {
						$a->add_data( array( 'status' => 403 ) );
						return $a;
					}
					return self::state( $a );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/exam/state',
			array(
				'methods'             => 'GET',
				'permission_callback' => $any,
				'callback'            => function ( WP_REST_Request $r ) {
					$a = self::attempt_from( $r );
					return is_wp_error( $a ) ? $a : self::state( $a );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/exam/save',
			array(
				'methods'             => 'POST',
				'permission_callback' => $any,
				'callback'            => function ( WP_REST_Request $r ) {
					$a = self::attempt_from( $r );
					if ( is_wp_error( $a ) ) {
						return $a;
					}
					$a = Attempts::save( $a, (array) $r->get_param( 'answers' ) );
					if ( is_wp_error( $a ) ) {
						$a->add_data( array( 'status' => 409 ) );
						return $a;
					}
					return array(
						'saved' => time(),
						'left'  => Attempts::seconds_left( $a ),
					);
				},
			)
		);
		register_rest_route(
			self::NS,
			'/exam/check',
			array(
				'methods'             => 'POST',
				'permission_callback' => $any,
				'callback'            => function ( WP_REST_Request $r ) {
					$a = self::attempt_from( $r );
					if ( is_wp_error( $a ) ) {
						return $a;
					}
					$a = Attempts::save( $a, (array) $r->get_param( 'answers' ) );
					if ( is_wp_error( $a ) ) {
						return $a;
					}
					$res = Attempts::check( $a, (int) $r->get_param( 'question' ) );
					if ( is_wp_error( $res ) ) {
						$res->add_data( array( 'status' => 400 ) );
					}
					return $res;
				},
			)
		);
		register_rest_route(
			self::NS,
			'/exam/violation',
			array(
				'methods'             => 'POST',
				'permission_callback' => $any,
				'callback'            => function ( WP_REST_Request $r ) {
					$a = self::attempt_from( $r );
					if ( is_wp_error( $a ) || 'in_progress' !== $a['status'] ) {
						return is_wp_error( $a ) ? $a : array(
							'violations' => $a['violations'],
							'result'     => self::result_url( $a ),
						);
					}
					$a = Attempts::violation( $a );
					return array(
						'violations' => $a['violations'],
						'result'     => 'in_progress' === $a['status'] ? '' : self::result_url( $a ),
					);
				},
			)
		);
		register_rest_route(
			self::NS,
			'/exam/finish',
			array(
				'methods'             => 'POST',
				'permission_callback' => $any,
				'callback'            => function ( WP_REST_Request $r ) {
					$a = self::attempt_from( $r );
					if ( is_wp_error( $a ) ) {
						return $a;
					}
					if ( $r->get_param( 'answers' ) ) {
						$saved = Attempts::save( $a, (array) $r->get_param( 'answers' ) );
						$a     = is_wp_error( $saved ) ? $a : $saved;
					}
					$done = Attempts::finish( $a, $r->get_param( 'timeout' ) ? 'timeout' : 'submit' );
					if ( is_wp_error( $done ) ) {
						$done->add_data( array( 'status' => 400 ) );
						return $done;
					}
					return array( 'result' => self::result_url( $done ) );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/exam/upload',
			array(
				'methods'             => 'POST',
				'permission_callback' => $any,
				'callback'            => array( $this, 'upload' ),
			)
		);
	}

	/** File-upload questions: one protected file per question. */
	public function upload( WP_REST_Request $r ) {
		$a = self::attempt_from( $r );
		if ( is_wp_error( $a ) || 'in_progress' !== $a['status'] ) {
			return is_wp_error( $a ) ? $a : new WP_Error( 'closed', __( 'This attempt has ended.', 'yalla-lms' ), array( 'status' => 409 ) );
		}
		$q = Questions::get( (int) $r->get_param( 'question' ) );
		if ( ! $q || 'file_upload' !== $q['type'] || ! in_array( (int) $q['id'], array_map( 'intval', wp_list_pluck( $a['questions'], 'id' ) ), true ) ) {
			return new WP_Error( 'question', __( 'This question doesn’t take files.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$files = $r->get_file_params();
		if ( empty( $files['file'] ) ) {
			return new WP_Error( 'no_file', __( 'Choose a file to upload.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$f   = $files['file'];
		$ext = strtolower( pathinfo( (string) $f['name'], PATHINFO_EXTENSION ) );
		if ( ! in_array( $ext, $q['settings']['file_types'], true ) || empty( wp_check_filetype_and_ext( $f['tmp_name'], $f['name'] )['ext'] ) ) {
			/* translators: %s: types */
			return new WP_Error( 'type', sprintf( __( 'Use one of these file types: %s.', 'yalla-lms' ), strtoupper( implode( ', ', $q['settings']['file_types'] ) ) ), array( 'status' => 400 ) );
		}
		if ( (int) $f['size'] > (int) $q['settings']['max_mb'] * MB_IN_BYTES ) {
			/* translators: %d: MB */
			return new WP_Error( 'size', sprintf( __( 'That file is larger than %d MB.', 'yalla-lms' ), $q['settings']['max_mb'] ), array( 'status' => 400 ) );
		}
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		$_FILES['file'] = $f; // phpcs:ignore WordPress.Security.NonceVerification
		$id             = media_handle_upload( 'file', 0, array( 'post_author' => get_current_user_id() ), array( 'test_form' => false ) );
		if ( is_wp_error( $id ) ) {
			$id->add_data( array( 'status' => 400 ) );
			return $id;
		}
		update_post_meta( $id, '_yl_submission_file', get_current_user_id() ? get_current_user_id() : -1 );
		update_post_meta( $id, '_yl_submission_course', (int) $a['course_id'] );
		update_post_meta( $id, '_yl_exam_attempt', (int) $a['id'] );
		\YallaLMS\Protection\Vault::protect( $id );
		Attempts::save( $a, array( $q['id'] => array( 'v' => $id ) ) );
		return array(
			'id'   => $id,
			'name' => get_the_title( $id ),
		);
	}

	/* ------------------------------------------------------------ results */

	/** What the result page shows for an attempt. */
	public static function result_view( array $a ) {
		$s       = Exam::settings( $a['exam_id'] );
		$qs      = Questions::many( wp_list_pluck( $a['questions'], 'id' ) );
		$passed  = (int) $a['passed'];
		$message = $passed ? $s['pass_message'] : $s['fail_message'];
		foreach ( $s['intervals'] as $iv ) {
			if ( (float) $a['percent'] >= $iv['min'] && (float) $a['percent'] <= $iv['max'] && '' !== $iv['message'] ) {
				$message = $iv['message'];
			}
		}
		$review = 'after' === $s['review'] || ( 'passed' === $s['review'] && $passed ) || ( 'closed' === $s['review'] && Exam::is_closed( $a['exam_id'] ) );
		if ( 'pending' === $a['status'] ) {
			$review = false;
		}
		$rows  = array();
		$n     = 0;
		$stats = array(
			'correct' => 0,
			'wrong'   => 0,
			'skipped' => 0,
			'pending' => 0,
		);
		foreach ( $a['questions'] as $r ) {
			$q = $qs[ $r['id'] ] ?? null;
			if ( ! $q || 'info' === $q['type'] ) {
				continue;
			}
			$resp = $a['responses'][ $r['id'] ] ?? array();
			$ans  = Question_Types::answered( $q, $resp['v'] ?? null );
			if ( ! empty( $resp['pending'] ) ) {
				++$stats['pending'];
			} elseif ( ! $ans ) {
				++$stats['skipped'];
			} elseif ( ! empty( $resp['correct'] ) ) {
				++$stats['correct'];
			} else {
				++$stats['wrong'];
			}
			$rows[] = array(
				'num'         => ++$n,
				'title'       => wp_strip_all_tags( $q['content'] ) ? wp_trim_words( wp_strip_all_tags( preg_replace( '/\{blank_\d+\}/', '____', $q['content'] ) ), 40 ) : $q['title'],
				'type'        => Question_Types::label( $q ),
				'answer'      => Question_Types::response_text( $q, $resp['v'] ?? null ),
				'correct_txt' => $s['review_correct'] ? Question_Types::correct_text( $q ) : '',
				'correct'     => $resp['correct'] ?? null,
				'pending'     => ! empty( $resp['pending'] ),
				'score'       => (float) ( $resp['score'] ?? 0 ),
				'max'         => (float) ( $resp['max'] ?? $q['points'] ),
				'explanation' => $s['show_explanations'] ? $q['settings']['explanation'] : '',
				'feedback'    => $resp['feedback'] ?? '',
				'scored'      => Question_Types::scored( $q ),
			);
		}
		$left = null;
		if ( $a['user_id'] && $s['max_attempts'] ) {
			$used = count(
				array_filter(
					Attempts::of( $a['user_id'], $a['exam_id'] ),
					function ( $x ) {
						return 'in_progress' !== $x['status'];
					}
				)
			);
			$left = max( 0, $s['max_attempts'] - $used );
		}
		return array(
			'passed'  => $passed,
			'pending' => 'pending' === $a['status'],
			'percent' => (float) $a['percent'],
			'score'   => (float) $a['score'],
			'max'     => (float) $a['max_score'],
			'pass'    => (int) $s['pass_mark'],
			'message' => $message,
			'review'  => $review,
			'rows'    => $rows,
			'stats'   => $stats,
			'show_as' => $s['show_score_as'],
			'retake'  => $s['retake_button'] && ( null === $left || $left > 0 ) && ! ( $s['only_if_failed'] && $passed ) && ! is_wp_error( Exam::open( $a['exam_id'] ) ),
			'left'    => $left,
			'time'    => $a['time_spent'],
			'reason'  => (string) $a['note'],
		);
	}
}
