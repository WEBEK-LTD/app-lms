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
		add_action( 'yalla_lms_cleanup', array( Attempts::class, 'delete_old' ) );
		( new Exam_Builder_Rest() )->register();
		( new Exam_Admin() )->register();
		( new Exam_Extras() )->register();
	}

	public function rewrites() {
		$base = Post_Types::course_base();
		add_rewrite_rule( '^' . $base . '/([^/]+)/' . Post_Types::segment( 'exam' ) . '/([^/]+)/?$', 'index.php?post_type=' . Exam::TYPE . '&name=$matches[2]&yl_item_course=$matches[1]', 'top' );
	}

	public function query_vars( $v ) {
		$v[] = 'yl_item_course';
		return $v;
	}

	/** Exam URL inside its course (when it's in one). */
	public function link( $link, $post ) {
		if ( Exam::TYPE !== $post->post_type || ! Post_Types::pretty_links() ) {
			return $link;
		}
		$course = Curriculum::course_of( 'exam', $post->ID );
		if ( ! $course ) {
			return $link;
		}
		return home_url( user_trailingslashit( Post_Types::course_base() . '/' . get_post_field( 'post_name', $course ) . '/' . Post_Types::segment( 'exam' ) . '/' . $post->post_name ) );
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
		$item['title']     = \YallaLMS\I18n\Content::title( $p );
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
		// The exam itself, unless display="card" asks for the link card.
		if ( ! isset( $atts['display'] ) || 'card' !== $atts['display'] ) {
			return Exam_Extras::embed( $id );
		}
		$s   = Exam::settings( $id );
		$tot = Exam::totals( $id );
		return '<div class="yl-exam-card"><b>' . esc_html( get_the_title( $id ) ) . '</b><span>' . esc_html( sprintf( /* translators: 1: questions 2: pass mark */ __( '%1$d questions · pass mark %2$d%%', 'yalla-lms' ), $tot['questions'], $s['pass_mark'] ) . ( $s['time_limit'] ? ' · ' . sprintf( /* translators: %d: minutes */ __( '%d min', 'yalla-lms' ), $s['time_limit'] ) : '' ) ) . '</span><a class="yl-btn" href="' . esc_url( get_permalink( $id ) ) . '">' . esc_html__( 'Open exam', 'yalla-lms' ) . '</a></div>';
	}

	/* ------------------------------------------------------------ player API */

	/**
	 * The attempt behind a request, checked against the current user and, with
	 * Settings › Exams › One open attempt per student, against the tab that holds it.
	 */
	private static function attempt_from( WP_REST_Request $r, $check_seat = true ) {
		$a = Attempts::by_token( (string) $r->get_param( 'token' ) );
		if ( ! $a || ( $a['user_id'] && get_current_user_id() !== $a['user_id'] ) ) {
			return new WP_Error( 'not_found', __( 'This attempt isn’t available. Reload the page.', 'yalla-lms' ), array( 'status' => 404 ) );
		}
		if ( $check_seat && 'in_progress' === $a['status'] ) {
			$ok = self::seat_ok( $a, (string) $r->get_param( 'seat' ) );
			if ( is_wp_error( $ok ) ) {
				return $ok;
			}
		}
		return $a;
	}

	/* ------------------------------------------------- one open attempt */

	const SEAT = 'yalla_exam_seat_';

	private static function seats_on() {
		return (bool) yalla_lms()->settings()->enabled( 'exams.one_open_attempt_per_student' );
	}

	/** The tab (seat) that now holds an attempt: the last one to open it. */
	public static function claim_seat( array $a, $seat ) {
		if ( self::seats_on() && preg_match( '/^[a-zA-Z0-9]{16,40}$/', (string) $seat ) ) {
			set_transient( self::SEAT . (int) $a['id'], (string) $seat, DAY_IN_SECONDS );
		}
	}

	/** @return true|WP_Error */
	private static function seat_ok( array $a, $seat ) {
		if ( ! self::seats_on() ) {
			return true;
		}
		$held = (string) get_transient( self::SEAT . (int) $a['id'] );
		if ( '' === $held ) {
			self::claim_seat( $a, $seat );
			return true;
		}
		if ( '' !== (string) $seat && hash_equals( $held, (string) $seat ) ) {
			return true;
		}
		return new WP_Error( 'moved', __( 'This exam is open in another tab or on another device. Continue there, or take it over here.', 'yalla-lms' ), array( 'status' => 409 ) );
	}

	/* --------------------------------------------- identity by WhatsApp */

	/** Settings › Exams › Verify identity by WhatsApp before proctored exams. */
	public static function needs_identity( $exam_id ) {
		return (bool) yalla_lms()->settings()->enabled( 'exams.verify_identity_by_whatsapp_before_proctored_exams' ) && Exam::proctored( $exam_id ) && yalla_lms()->auth();
	}

	/** The number a code goes to: the account's WhatsApp number, or the one a guest typed. */
	private static function identity_phone( WP_REST_Request $r ) {
		$cc = (string) yalla_lms()->settings()->get( 'login.default_country_code' );
		if ( is_user_logged_in() ) {
			$p = preg_replace( '/\D/', '', (string) get_user_meta( get_current_user_id(), \YallaLMS\Auth\Phone::META, true ) );
			return '' !== $p ? \YallaLMS\Auth\Phone::normalize( '+' . $p, $cc ) : '';
		}
		$g = (array) $r->get_param( 'guest' );
		return \YallaLMS\Auth\Phone::normalize( (string) ( $g['phone'] ?? '' ), $cc );
	}

	/** Sends the identity code on WhatsApp. */
	public function verify_send( WP_REST_Request $r ) {
		$exam = (int) $r->get_param( 'exam' );
		if ( Exam::TYPE !== get_post_type( $exam ) || ! self::needs_identity( $exam ) ) {
			return new WP_Error( 'not_needed', __( 'This exam doesn’t need a code.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$ok = Attempts::can_start( get_current_user_id(), $exam, Curriculum::course_of( 'exam', $exam ) );
		if ( is_wp_error( $ok ) ) {
			$ok->add_data( array( 'status' => 403 ) );
			return $ok;
		}
		$phone = self::identity_phone( $r );
		if ( '' === $phone ) {
			return is_user_logged_in()
				? new WP_Error( 'no_phone', __( 'Add your WhatsApp number to your account before you take this exam.', 'yalla-lms' ), array( 'status' => 400 ) )
				: new WP_Error( 'no_phone', __( 'Enter your WhatsApp number to get a code.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$sent = yalla_lms()->auth()->request_code( 'phone', '+' . $phone, 'exam' );
		if ( is_wp_error( $sent ) ) {
			return $sent;
		}
		return array(
			'challenge' => $sent['challenge'],
			'sent_to'   => $sent['sent_to'],
			'resend_in' => $sent['resend_in'],
		);
	}

	/** @return true|WP_Error */
	private static function verify_identity( WP_REST_Request $r ) {
		$challenge = (string) $r->get_param( 'challenge' );
		$code      = (string) $r->get_param( 'code' );
		if ( '' === $challenge || '' === trim( $code ) ) {
			return new WP_Error( 'verify', __( 'Enter the code we sent you on WhatsApp.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$v = yalla_lms()->auth()->verify_code( $challenge, $code );
		if ( is_wp_error( $v ) ) {
			return new WP_Error(
				'verify',
				$v->get_error_message(),
				array(
					'status' => 403,
					'reason' => $v->get_error_code(),
				)
			);
		}
		$phone = self::identity_phone( $r );
		if ( 'exam' !== $v['purpose'] || 'phone' !== $v['channel'] || '' === $phone || $phone !== $v['target'] ) {
			return new WP_Error( 'verify', __( 'That code was sent to another number. Ask for a new one.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		return true;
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
		foreach ( $a['questions'] as $r ) {
			if ( isset( $qs[ $r['id'] ] ) && Question_Types::scored( $qs[ $r['id'] ] ) ) {
				$total += isset( $r['points'] ) ? (float) $r['points'] : (float) $qs[ $r['id'] ]['points'];
			}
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
				'feedback_time'  => (int) $s['feedback_time'],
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
					$open = is_user_logged_in() ? Attempts::open_attempt( get_current_user_id(), $exam ) : null;
					// Settings › Login › reCAPTCHA / Turnstile: guests, and exams with an information form, pass the bot check first.
					if ( ( ! $open || 'in_progress' !== $open['status'] ) && \YallaLMS\Auth\Captcha::exam_needs_check( $exam ) ) {
						$human = \YallaLMS\Auth\Captcha::instance()->check( (string) $r->get_param( 'captcha' ), (string) $r->get_param( 'human' ), 'exam' );
						if ( is_wp_error( $human ) ) {
							return $human;
						}
					}
					if ( ( ! $open || 'in_progress' !== $open['status'] ) && self::needs_identity( $exam ) ) {
						$ok = Attempts::can_start( get_current_user_id(), $exam, $course, (string) $r->get_param( 'password' ) );
						$ok = is_wp_error( $ok ) ? $ok : self::verify_identity( $r );
						if ( is_wp_error( $ok ) ) {
							$ok->add_data( array( 'status' => 403 ) );
							return $ok;
						}
					}
					$a = Attempts::start( get_current_user_id(), $exam, $course, (string) $r->get_param( 'password' ), $guest, (array) $r->get_param( 'fields' ) );
					if ( is_wp_error( $a ) ) {
						$a->add_data( array( 'status' => 403 ) );
						return $a;
					}
					self::claim_seat( $a, (string) $r->get_param( 'seat' ) );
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
					$claim = (bool) $r->get_param( 'claim' );
					$a     = self::attempt_from( $r, ! $claim );
					if ( ! is_wp_error( $a ) && $claim ) {
						self::claim_seat( $a, (string) $r->get_param( 'seat' ) );
					}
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
					// "Time is up" from the browser counts only once a timed attempt's clock has run out
					// (or on a per-question timer). "End with no score" applies then too.
					$s       = Exam::settings( $a['exam_id'] );
					$left    = Attempts::seconds_left( $a );
					$timeout = $r->get_param( 'timeout' ) && null !== $left && ( $left <= 5 || 'question' === $s['time_mode'] );
					if ( $timeout && 'abandon' === $s['when_time_ends'] && 'in_progress' === $a['status'] ) {
						return array( 'result' => self::result_url( Attempts::abandon( $a, 'expired' ) ) );
					}
					$done = Attempts::finish( $a, $timeout ? 'timeout' : 'submit' );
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
			'/exam/verify',
			array(
				'methods'             => 'POST',
				'permission_callback' => $any,
				'callback'            => array( $this, 'verify_send' ),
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
		$max = min( (int) $q['settings']['max_mb'], max( 1, (int) floor( wp_max_upload_size() / MB_IN_BYTES ) ) );
		if ( (int) $f['size'] > $max * MB_IN_BYTES ) {
			/* translators: %d: MB */
			return new WP_Error( 'size', sprintf( __( 'That file is larger than %d MB.', 'yalla-lms' ), $max ), array( 'status' => 400 ) );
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
		$pending = 'pending' === $a['status'];
		$review  = 'after' === $s['review'] || ( 'passed' === $s['review'] && $passed ) || ( 'closed' === $s['review'] && Exam::is_closed( $a['exam_id'] ) );
		if ( $pending ) {
			$review = false;
		}
		$names = array();
		foreach ( Questions::categories() as $c ) {
			$names[ $c['id'] ] = $c['path'];
		}
		$rows     = array();
		$n        = 0;
		$keywords = array();
		$cats     = array();
		$stats    = array(
			'correct' => 0,
			'wrong'   => 0,
			'partial' => 0,
			'skipped' => 0,
			'pending' => 0,
		);
		foreach ( $a['questions'] as $r ) {
			$q = $qs[ $r['id'] ] ?? null;
			if ( ! $q || 'info' === $q['type'] ) {
				continue;
			}
			$resp     = $a['responses'][ $r['id'] ] ?? array();
			$ans      = Question_Types::answered( $q, $resp['v'] ?? null );
			$scored   = Question_Types::scored( $q );
			$keywords = array_merge( $keywords, Question_Types::keywords( $q, $resp['v'] ?? null ) );
			// Surveys (ratings, "no effect on score") are neither right nor wrong.
			if ( ! $scored ) {
				$stats['survey'] = ( $stats['survey'] ?? 0 ) + 1;
			} elseif ( ! empty( $resp['pending'] ) ) {
				++$stats['pending'];
			} elseif ( ! $ans ) {
				++$stats['skipped'];
			} elseif ( ! empty( $resp['correct'] ) ) {
				++$stats['correct'];
			} elseif ( (float) ( $resp['score'] ?? 0 ) > 0 ) {
				++$stats['partial'];
			} else {
				++$stats['wrong'];
			}
			if ( $scored && empty( $resp['pending'] ) ) {
				$cats[] = array(
					'cat'   => $names[ (int) $q['category_id'] ] ?? __( 'Uncategorised', 'yalla-lms' ),
					'score' => (float) ( $resp['score'] ?? 0 ),
					'max'   => (float) ( $resp['max'] ?? $q['points'] ),
				);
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
				'scored'      => $scored,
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
		$tally = Exam_Math::tally( $keywords );
		$top   = $tally ? (string) array_keys( $tally )[0] : '';
		$view  = array(
			'code'       => (string) ( $a['code'] ?? '' ),
			'rating'     => $a['rating'] ?? null,
			'rating_on'  => ! empty( $s['rating'] ),
			'discarded'  => 'discarded' === (string) $a['note'],
			'base_msg'   => '',
			'range_msg'  => '',
			'passed'     => $passed,
			'pending'    => $pending,
			'percent'    => (float) $a['percent'],
			'score'      => (float) $a['score'],
			'max'        => (float) $a['max_score'],
			'pass'       => (int) $s['pass_mark'],
			'message'    => '',
			'review'     => $review,
			'rows'       => $rows,
			'stats'      => $stats,
			'show_as'    => $s['show_score_as'],
			'retake'     => $s['retake_button'] && ( null === $left || $left > 0 ) && ! ( $s['only_if_failed'] && $passed ) && ! is_wp_error( Exam::open( $a['exam_id'] ) ),
			'left'       => $left,
			'time'       => $a['time_spent'],
			'reason'     => (string) $a['note'],
			'status'     => (string) $a['status'],
			'keywords'   => $tally,
			'keyword'    => $top,
			'categories' => Exam_Math::by_category( $cats ),
		);
		if ( ! $pending && 'expired' !== $a['status'] ) {
			$view['message'] = self::fill_message( Exam_Math::message( $a['percent'], $passed, $s['pass_message'], $s['fail_message'], (array) $s['intervals'], $top ), $a, $view );
			// Settings › Exams › Result page order shows the two kinds apart: a score-range message
			// replaces the pass or fail message, as the builder says.
			$view['range_msg'] = self::fill_message( Exam_Math::interval_message( $a['percent'], (array) $s['intervals'], $top ), $a, $view );
			$view['base_msg']  = '' === $view['range_msg'] ? $view['message'] : '';
		}
		return $view;
	}

	/** The certificate a result earned (its course's), or null. */
	public static function certificate_of( array $a ) {
		if ( ! $a['user_id'] ) {
			return null;
		}
		// The exam's own certificate (Exam › Issue a certificate when passed) comes first.
		$own = \YallaLMS\Courses\Certificates::of( (int) $a['user_id'], (int) $a['exam_id'] );
		if ( $own ) {
			return $own;
		}
		$course = $a['course_id'] ? (int) $a['course_id'] : Curriculum::course_of( 'exam', (int) $a['exam_id'] );
		return $course ? \YallaLMS\Courses\Certificates::of( (int) $a['user_id'], $course ) : null;
	}

	/** Who took an attempt, by first name. */
	public static function taker_name( array $a ) {
		$u = $a['user_id'] ? get_userdata( (int) $a['user_id'] ) : null;
		if ( $u ) {
			return trim( (string) $u->first_name ) ? (string) $u->first_name : (string) $u->display_name;
		}
		return (string) ( $a['guest']['name'] ?? '' );
	}

	/** Settings › Exams › Message variables: {score}, {user_name}… in result messages. */
	private static function fill_message( $text, array $a, array $view ) {
		if ( false === strpos( (string) $text, '{' ) ) {
			return $text;
		}
		$cert = self::certificate_of( $a );
		$cats = array();
		foreach ( $view['categories'] as $c ) {
			$cats[] = $c['name'] . ': ' . $c['percent'] . '%';
		}
		$t = (int) $a['time_spent'];
		return Exam_Math::fill(
			$text,
			array(
				'user_name'           => self::taker_name( $a ),
				'score'               => round( (float) $a['percent'] ) . '%',
				'points'              => ( (float) $a['score'] + 0 ) . ' / ' . ( (float) $a['max_score'] + 0 ),
				'pass_score'          => $view['pass'] . '%',
				'correct_count'       => $view['stats']['correct'],
				'question_count'      => count( $view['rows'] ),
				'time_taken'          => sprintf( '%d:%02d', intdiv( $t, 60 ), $t % 60 ),
				'certificate_link'    => $cert ? \YallaLMS\Courses\Certificates::url( $cert['code'] ) : '',
				'results_by_category' => implode( ' · ', $cats ),
				'keyword'             => $view['keyword'],
			)
		);
	}
}
