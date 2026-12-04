<?php
/**
 * The exam player: the exam page, its REST API (yalla-exams/v1/player/…)
 * and the [yalla_exam] shortcode.
 *
 * URLs: /exams/{slug}/ on its own (inside a course the Yalla LMS bridge makes
 * it /courses/{course}/exam/{slug}/). Results: the same URL with ?result={token}.
 *
 * Package WP3 (player and grading) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Player;

use YallaExams\Grading\Attempts;
use YallaExams\Models\Exam;
use YallaExams\Core\Access;
use YallaExams\Core\Rest;
use YallaExams\Core\UI;
use YallaExams\Grading\Exam_Math;
use YallaExams\Core\Lms;
use YallaExams\Models\Question;
use YallaExams\Grading\Question_Types;
use YallaExams\Core\Settings;

use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

final class Player {

	/** REST namespace and base of the player routes: yalla-exams/v1/player/… */
	const NS   = Rest::NS;
	const BASE = 'player/';

	public function register() {
		add_filter( 'post_type_link', array( $this, 'link' ), 10, 2 );
		add_filter( 'template_include', array( $this, 'template' ), 55 );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_shortcode( 'yalla_exam', array( Shortcodes::class, 'exam' ) );
		add_action( 'yalla_exams_cleanup', array( Attempts::class, 'delete_old' ) );
		add_action( 'yalla_exams_cleanup', array( __CLASS__, 'forget' ) );
		add_filter( 'yalla_exams_icons', array( __CLASS__, 'icons' ) );
		// Exam › Report questions off: the report route answers no.
		add_filter( 'rest_pre_dispatch', array( __CLASS__, 'report_gate' ), 10, 3 );
		( new Extras() )->register();
		( new Settings_Ext() )->register();
		( new Gates() )->register();
		( new Shortcodes() )->register();
		( new Printout() )->register();
	}

	/**
	 * An exam's address: /exams/{slug}/ on its own; a package (the Yalla LMS
	 * bridge: /courses/{course}/exam/{slug}/) may change it.
	 *
	 * @param string   $link Address.
	 * @param \WP_Post $post Post.
	 * @return string
	 */
	public function link( $link, $post ) {
		if ( Exam::TYPE !== $post->post_type ) {
			return $link;
		}
		/**
		 * Filters an exam's address.
		 *
		 * @param string   $link Address.
		 * @param \WP_Post $post The exam.
		 */
		return (string) apply_filters( 'yalla_exams_permalink', $link, $post );
	}

	public static function result_url( array $a ) {
		return add_query_arg( 'result', $a['token'], get_permalink( $a['exam_id'] ) );
	}

	/** The exam page: the theme's yalla-exams/exam/page.php, or this plugin's. */
	public function template( $template ) {
		if ( is_singular( Exam::TYPE ) ) {
			return UI::locate( 'exam/page' );
		}
		return $template;
	}

	/* ------------------------------------------------------------ shortcode */

	/** [yalla_exam]: see Shortcodes::exam(). */
	public function shortcode( $atts ) {
		return Shortcodes::exam( (array) $atts );
	}

	/** Icons the player adds to the set (Material Symbols Rounded). */
	public static function icons( $set ) {
		$more = include __DIR__ . '/icons.php';
		return array_merge( is_array( $more ) ? $more : array(), (array) $set );
	}

	/** Exam › Report questions: the report route only for exams that allow it. */
	public static function report_gate( $result, $server, $request ) {
		unset( $server );
		if ( null !== $result || '/' . self::NS . '/player/report' !== $request->get_route() ) {
			return $result;
		}
		$a = Attempts::by_token( (string) $request->get_param( 'token' ) );
		if ( $a && empty( Exam::settings( $a['exam_id'] )['questions_reporting_on'] ) ) {
			return new WP_Error( 'off', __( 'This exam doesn’t take question reports.', 'yalla-exams' ), array( 'status' => 403 ) );
		}
		return $result;
	}

	/** Results › Don't store the data: attempts kept only to show their result, then deleted after a day. */
	public static function forget() {
		global $wpdb;
		$ids = $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . \YallaExams\Models\Attempt::table() . " WHERE status <> 'in_progress' AND extra LIKE %s AND finished_at < %s LIMIT 500", '%' . $wpdb->esc_like( '"nostore":1' ) . '%', gmdate( 'Y-m-d H:i:s', time() - DAY_IN_SECONDS ) ) ); // phpcs:ignore WordPress.DB
		foreach ( (array) $ids as $id ) {
			$a = Attempts::get( (int) $id );
			if ( $a ) {
				Attempts::delete( $a );
			}
		}
	}

	/* ------------------------------------------------------------ player API */

	/**
	 * The attempt behind a request, checked against the current user and, with
	 * Settings › One open attempt per student, against the tab that holds it.
	 */
	private static function attempt_from( WP_REST_Request $r, $check_seat = true ) {
		$a = Attempts::by_token( (string) $r->get_param( 'token' ) );
		if ( ! $a || ( $a['user_id'] && get_current_user_id() !== $a['user_id'] ) ) {
			return new WP_Error( 'not_found', __( 'This attempt isn’t available. Reload the page.', 'yalla-exams' ), array( 'status' => 404 ) );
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
		return (bool) Settings::enabled( 'one_open_attempt_per_student' );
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
		return new WP_Error( 'moved', __( 'This exam is open in another tab or on another device. Continue there, or take it over here.', 'yalla-exams' ), array( 'status' => 409 ) );
	}

	/* --------------------------------------------- identity by WhatsApp */

	/** Settings › Verify identity by WhatsApp before proctored exams. */
	public static function needs_identity( $exam_id ) {
		return (bool) Settings::enabled( 'verify_identity_by_whatsapp_before_proctored_exams' ) && Exam::proctored( $exam_id ) && Lms::auth();
	}

	/** The number a code goes to: the account's WhatsApp number, or the one a guest typed. */
	private static function identity_phone( WP_REST_Request $r ) {
		$cc = (string) Lms::setting( 'login.default_country_code' );
		if ( is_user_logged_in() ) {
			$p = preg_replace( '/\D/', '', (string) get_user_meta( get_current_user_id(), Lms::PHONE_META, true ) );
			return '' !== $p ? Lms::phone( '+' . $p, $cc ) : '';
		}
		$g = (array) $r->get_param( 'guest' );
		return Lms::phone( (string) ( $g['phone'] ?? '' ), $cc );
	}

	/** Sends the identity code on WhatsApp. */
	public function verify_send( WP_REST_Request $r ) {
		$exam = (int) $r->get_param( 'exam' );
		if ( Exam::TYPE !== get_post_type( $exam ) || ! self::needs_identity( $exam ) ) {
			return new WP_Error( 'not_needed', __( 'This exam doesn’t need a code.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		$ok = Attempts::can_start( get_current_user_id(), $exam, Lms::course_of( $exam ) );
		if ( is_wp_error( $ok ) ) {
			self::http( $ok, 403 );
			return $ok;
		}
		$phone = self::identity_phone( $r );
		if ( '' === $phone ) {
			return is_user_logged_in()
				? new WP_Error( 'no_phone', __( 'Add your WhatsApp number to your account before you take this exam.', 'yalla-exams' ), array( 'status' => 400 ) )
				: new WP_Error( 'no_phone', __( 'Enter your WhatsApp number to get a code.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		$sent = Lms::auth()->request_code( 'phone', '+' . $phone, 'exam' );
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
			return new WP_Error( 'verify', __( 'Enter the code we sent you on WhatsApp.', 'yalla-exams' ), array( 'status' => 403 ) );
		}
		$v = Lms::auth()->verify_code( $challenge, $code );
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
			return new WP_Error( 'verify', __( 'That code was sent to another number. Ask for a new one.', 'yalla-exams' ), array( 'status' => 403 ) );
		}
		return true;
	}

	/** Everything the player needs for an attempt. */
	public static function state( array $a ) {
		$a     = Attempts::expire_if_needed( $a );
		$s     = Exam::settings( $a['exam_id'] );
		$qs    = Question::many( wp_list_pluck( $a['questions'], 'id' ) );
		$items = array();
		$n     = 0;
		$x     = \YallaExams\Models\Attempt::extra( $a );
		$cats  = array();
		foreach ( Question::categories() as $c ) {
			$cats[ (int) $c['id'] ] = $c;
		}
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
			$cat         = $cats[ (int) $q['category_id'] ] ?? null;
			$p['cat']    = $cat ? $cat['path'] : '';
			$p['cat_d']  = $cat ? wp_strip_all_tags( (string) $cat['description'] ) : '';
			$p['tags']   = \YallaExams\Models\Tag::of_question( $q );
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
				'cfg'            => Config::player( (int) $a['exam_id'] ),
			),
			'training'   => ! empty( $x['training'] ),
		);
	}

	/**
	 * Gives an error its HTTP status and keeps what it carries (the question to
	 * go back to, a checkout address…). A status already set wins.
	 *
	 * @param \WP_Error $e      Error.
	 * @param int       $status HTTP status.
	 * @return \WP_Error
	 */
	public static function http( \WP_Error $e, $status ) {
		$data = $e->get_error_data();
		$data = is_array( $data ) ? $data : ( null === $data ? array() : array( 'detail' => $data ) );
		$e->add_data( $data + array( 'status' => (int) $status ) );
		return $e;
	}

	/**
	 * What a start request may ask for besides the exam: a training run, the
	 * categories picked, the chain, URL parameters (each only where the exam allows it).
	 */
	private static function start_options( WP_REST_Request $r, $exam_id ) {
		$s    = Exam::settings( $exam_id );
		$opts = array(
			'training'     => (bool) $r->get_param( 'training' ),
			'training_ids' => array_slice( array_map( 'absint', (array) $r->get_param( 'training_ids' ) ), 0, 500 ),
			'chain'        => absint( $r->get_param( 'chain' ) ),
			'url_params'   => is_array( $r->get_param( 'url_params' ) ) ? $r->get_param( 'url_params' ) : array(),
		);
		// Category ids, and -1 for the questions in no category.
		$cats = array_slice(
			array_values(
				array_filter(
					array_map( 'intval', (array) $r->get_param( 'cats' ) ),
					function ( $c ) {
						return $c > 0 || -1 === $c;
					}
				)
			),
			0,
			200
		);
		if ( $cats && ( ! empty( $s['selective_count_on'] ) || $r->get_param( 'selective' ) ) ) {
			$opts['cats'] = $cats;
		}
		return $opts;
	}

	/**
	 * Exam › Information form after the exam: the taker's details and the
	 * exam's own fields, checked and stored with the attempt.
	 *
	 * @return array|WP_Error The attempt.
	 */
	private static function info_after( array $a, WP_REST_Request $r ) {
		$s = Exam::settings( $a['exam_id'] );
		if ( ! $a['user_id'] || ! empty( $s['exam_allow_collecting_logged_in_users_data'] ) ) {
			$g     = (array) $r->get_param( 'guest' );
			$guest = array(
				'name'  => sanitize_text_field( (string) ( $g['name'] ?? '' ) ),
				'email' => sanitize_email( (string) ( $g['email'] ?? '' ) ),
				'phone' => sanitize_text_field( (string) ( $g['phone'] ?? '' ) ),
			);
			if ( ! $a['user_id'] && ( ( $s['ask_name'] && '' === $guest['name'] ) || ( $s['ask_email'] && ! is_email( $guest['email'] ) ) ) ) {
				return new WP_Error( 'guest', __( 'Enter your name and a valid email to see your result.', 'yalla-exams' ), array( 'status' => 400 ) );
			}
			if ( array_filter( $guest ) ) {
				\YallaExams\Models\Attempt::update( (int) $a['id'], array( 'guest' => $guest ) );
				$a['guest'] = $guest;
			}
		}
		$values = Extras::field_values( $a['exam_id'], (array) $r->get_param( 'fields' ) );
		if ( is_wp_error( $values ) ) {
			self::http( $values, 400 );
			return $values;
		}
		if ( $values ) {
			\YallaExams\Models\Attempt::set_extra( (int) $a['id'], array( 'fields' => (object) $values ) );
		}
		return Attempts::get( $a['id'] );
	}

	public function routes() {
		$any = '__return_true';
		register_rest_route(
			self::NS,
			'/player/start',
			array(
				'methods'             => 'POST',
				'permission_callback' => $any,
				'callback'            => function ( WP_REST_Request $r ) {
					$exam   = (int) $r->get_param( 'exam' );
					$course = Lms::course_of( $exam );
					$guest  = array();
					if ( ! is_user_logged_in() ) {
						$g     = (array) $r->get_param( 'guest' );
						$guest = array(
							'name'  => sanitize_text_field( (string) ( $g['name'] ?? '' ) ),
							'email' => sanitize_email( (string) ( $g['email'] ?? '' ) ),
							'phone' => sanitize_text_field( (string) ( $g['phone'] ?? '' ) ),
						);
						$s = Exam::settings( $exam );
						if ( 'after' !== $s['exam_information_form'] && ( ( $s['ask_name'] && '' === $guest['name'] ) || ( $s['ask_email'] && ! is_email( $guest['email'] ) ) ) ) {
							return new WP_Error( 'guest', __( 'Enter your name and a valid email to start.', 'yalla-exams' ), array( 'status' => 400 ) );
						}
					}
					if ( ! yalla_exams()->gate()->can_take() ) {
						return new WP_Error( 'closed', __( 'Exams are closed right now.', 'yalla-exams' ), array( 'status' => 403 ) );
					}
					$open = is_user_logged_in() ? Attempts::open_attempt( get_current_user_id(), $exam ) : null;
					// Settings › Login › reCAPTCHA / Turnstile: guests, and exams with an information form, pass the bot check first.
					if ( ( ! $open || 'in_progress' !== $open['status'] ) && Lms::captcha_needed( $exam ) ) {
						$human = Lms::captcha_check( (string) $r->get_param( 'captcha' ), (string) $r->get_param( 'human' ) );
						if ( is_wp_error( $human ) ) {
							return $human;
						}
					}
					if ( ( ! $open || 'in_progress' !== $open['status'] ) && self::needs_identity( $exam ) ) {
						$ok = Attempts::can_start( get_current_user_id(), $exam, $course, (string) $r->get_param( 'password' ) );
						$ok = is_wp_error( $ok ) ? $ok : self::verify_identity( $r );
						if ( is_wp_error( $ok ) ) {
							self::http( $ok, 403 );
							return $ok;
						}
					}
					$a = Attempts::start( get_current_user_id(), $exam, $course, (string) $r->get_param( 'password' ), $guest, (array) $r->get_param( 'fields' ), self::start_options( $r, $exam ) );
					if ( is_wp_error( $a ) ) {
						self::http( $a, 403 );
						return $a;
					}
					self::claim_seat( $a, (string) $r->get_param( 'seat' ) );
					return self::state( $a );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/player/state',
			array(
				'methods'             => 'GET',
				'permission_callback' => $any,
				'callback'            => function ( WP_REST_Request $r ) {
					$claim = (bool) $r->get_param( 'claim' );
					$a     = self::attempt_from( $r, ! $claim );
					if ( ! is_wp_error( $a ) && $claim ) {
						self::claim_seat( $a, (string) $r->get_param( 'seat' ) );
					}
					return is_wp_error( $a ) ? $a : self::state( Attempts::resume( $a ) );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/player/save',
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
						self::http( $a, 409 );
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
			'/player/check',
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
						self::http( $res, 400 );
					}
					return $res;
				},
			)
		);
		register_rest_route(
			self::NS,
			'/player/violation',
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
			'/player/finish',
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
					// Exam › Information form after the exam: the details come with the answers.
					if ( 'after' === $s['exam_information_form'] ) {
						$info = self::info_after( $a, $r );
						if ( is_wp_error( $info ) ) {
							return $info;
						}
						$a = $info;
					}
					// Exam › Finish after one wrong answer: the rest stay unanswered.
					if ( $r->get_param( 'stop' ) && ! empty( $s['exam_finish_after_wrong_answer'] ) ) {
						$a['early_stop'] = true;
					}
					$done = Attempts::finish( $a, $timeout ? 'timeout' : 'submit' );
					if ( is_wp_error( $done ) ) {
						self::http( $done, 400 );
						return $done;
					}
					// What the page's yalla-exams:finished event tells (popups and the like);
					// no score while the result waits (pending grading, or a pay-after exam).
					$shown = 'graded' === $done['status'] && ! apply_filters( 'yalla_exams_result_locked', false, $done );
					return array(
						'result'   => self::result_url( $done ),
						'finished' => array(
							'exam'    => (int) $done['exam_id'],
							'attempt' => (int) $done['id'],
							'passed'  => $shown ? (bool) $done['passed'] : null,
							'score'   => $shown ? round( (float) $done['percent'], 2 ) : null,
						),
					);
				},
			)
		);
		register_rest_route(
			self::NS,
			'/player/pause',
			array(
				'methods'             => 'POST',
				'permission_callback' => 'is_user_logged_in',
				'callback'            => function ( WP_REST_Request $r ) {
					$a = self::attempt_from( $r );
					if ( is_wp_error( $a ) ) {
						return $a;
					}
					if ( $r->get_param( 'answers' ) ) {
						$saved = Attempts::save( $a, (array) $r->get_param( 'answers' ) );
						$a     = is_wp_error( $saved ) ? $a : $saved;
					}
					$p = Attempts::pause( $a );
					if ( is_wp_error( $p ) ) {
						self::http( $p, 400 );
						return $p;
					}
					Tracking::record( $p, 'pause' );
					return array(
						'paused' => true,
						'url'    => get_permalink( $a['exam_id'] ),
					);
				},
			)
		);
		register_rest_route(
			self::NS,
			'/player/event',
			array(
				'methods'             => 'POST',
				'permission_callback' => $any,
				'callback'            => function ( WP_REST_Request $r ) {
					$a = self::attempt_from( $r, false );
					if ( is_wp_error( $a ) ) {
						return $a;
					}
					return array( 'ok' => Tracking::record( $a, (string) $r->get_param( 'type' ), (string) $r->get_param( 'value' ) ) );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/player/verify',
			array(
				'methods'             => 'POST',
				'permission_callback' => $any,
				'callback'            => array( $this, 'verify_send' ),
			)
		);
		register_rest_route(
			self::NS,
			'/player/upload',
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
			return is_wp_error( $a ) ? $a : new WP_Error( 'closed', __( 'This attempt has ended.', 'yalla-exams' ), array( 'status' => 409 ) );
		}
		$q = Question::get( (int) $r->get_param( 'question' ) );
		if ( ! $q || 'file_upload' !== $q['type'] || ! in_array( (int) $q['id'], array_map( 'intval', wp_list_pluck( $a['questions'], 'id' ) ), true ) ) {
			return new WP_Error( 'question', __( 'This question doesn’t take files.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		$files = $r->get_file_params();
		if ( empty( $files['file'] ) ) {
			return new WP_Error( 'no_file', __( 'Choose a file to upload.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		$f   = $files['file'];
		$ext = strtolower( pathinfo( (string) $f['name'], PATHINFO_EXTENSION ) );
		if ( ! in_array( $ext, $q['settings']['file_types'], true ) || empty( wp_check_filetype_and_ext( $f['tmp_name'], $f['name'] )['ext'] ) ) {
			/* translators: %s: types */
			return new WP_Error( 'type', sprintf( __( 'Use one of these file types: %s.', 'yalla-exams' ), strtoupper( implode( ', ', $q['settings']['file_types'] ) ) ), array( 'status' => 400 ) );
		}
		$max = min( (int) $q['settings']['max_mb'], max( 1, (int) floor( wp_max_upload_size() / MB_IN_BYTES ) ) );
		if ( (int) $f['size'] > $max * MB_IN_BYTES ) {
			/* translators: %d: MB */
			return new WP_Error( 'size', sprintf( __( 'That file is larger than %d MB.', 'yalla-exams' ), $max ), array( 'status' => 400 ) );
		}
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		$_FILES['file'] = $f; // phpcs:ignore WordPress.Security.NonceVerification
		$id             = media_handle_upload( 'file', 0, array( 'post_author' => get_current_user_id() ), array( 'test_form' => false ) );
		if ( is_wp_error( $id ) ) {
			self::http( $id, 400 );
			return $id;
		}
		update_post_meta( $id, '_yl_submission_file', get_current_user_id() ? get_current_user_id() : -1 );
		update_post_meta( $id, '_yl_submission_course', (int) $a['course_id'] );
		update_post_meta( $id, '_yl_exam_attempt', (int) $a['id'] );
		Lms::protect_file( $id );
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
		$qs      = Question::many( wp_list_pluck( $a['questions'], 'id' ) );
		$passed  = (int) $a['passed'];
		$pending = 'pending' === $a['status'];
		$review  = 'after' === $s['review'] || ( 'passed' === $s['review'] && $passed ) || ( 'closed' === $s['review'] && Exam::is_closed( $a['exam_id'] ) );
		if ( $pending ) {
			$review = false;
		}
		$names = array();
		foreach ( Question::categories() as $c ) {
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
			if ( ! $q ) {
				continue;
			}
			// Info banners: their text on the result page, unless the exam hides it.
			if ( 'info' === $q['type'] ) {
				if ( empty( $s['hide_banner_questions_on_result_page'] ) && '' !== trim( wp_strip_all_tags( $q['content'] ) ) ) {
					$rows[] = array(
						'qid'   => (int) $q['id'],
						'num'   => null,
						'info'  => true,
						'title' => wp_trim_words( wp_strip_all_tags( $q['content'] ), 60 ),
					);
				}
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
					'cat'   => $names[ (int) $q['category_id'] ] ?? __( 'Uncategorised', 'yalla-exams' ),
					'score' => (float) ( $resp['score'] ?? 0 ),
					'max'   => (float) ( $resp['max'] ?? $q['points'] ),
				);
			}
			$rows[] = array(
				'qid'         => (int) $q['id'],
				'info'        => false,
				'num'         => ++$n,
				'title'       => wp_strip_all_tags( $q['content'] ) ? wp_trim_words( wp_strip_all_tags( preg_replace( '/\{blank_\d+\}/', '____', $q['content'] ) ), 40 ) : $q['title'],
				'type'        => Question_Types::label( $q ),
				'answer'      => Question_Types::response_text( $q, $resp['v'] ?? null ),
				'correct_txt' => $s['review_correct'] ? Question_Types::correct_text( $q ) : '',
				'correct'     => $resp['correct'] ?? null,
				'pending'     => ! empty( $resp['pending'] ),
				'score'       => (float) ( $resp['score'] ?? 0 ),
				'max'         => (float) ( $resp['max'] ?? $q['points'] ),
				'explanation' => $s['show_explanations'] && in_array( (string) ( $s['explanation_when'] ?? 'results' ), array( 'results', 'both' ), true ) ? $q['settings']['explanation'] : '',
				'right_msg'   => in_array( (string) ( $s['answers_right_wrong_texts'] ?? '' ), array( 'on_results_page', 'on_both' ), true ) ? (string) ( ! empty( $resp['correct'] ) ? $q['settings']['right_msg'] : $q['settings']['wrong_msg'] ) : '',
				'feedback'    => $resp['feedback'] ?? '',
				'scored'      => $scored,
			);
		}
		$left  = Gates::left( (int) $a['user_id'], (int) $a['exam_id'] );
		$tally = Exam_Math::tally( $keywords );
		$top   = $tally ? (string) array_keys( $tally )[0] : '';
		$view  = array(
			'final_msg'  => '',
			'pass_label' => 'point' === ( $s['pass_score_type'] ?? '' ) && (float) ( $s['pass_points'] ?? 0 ) > 0 ? ( (float) $s['pass_points'] + 0 ) . ' ' . __( 'points', 'yalla-exams' ) : (int) $s['pass_mark'] . '%',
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
			'retake'     => $s['retake_button'] && ( null === $left || $left > 0 ) && ! ( $s['only_if_failed'] && $passed ) && ! ( ! empty( $s['show_restart_button_on_fail'] ) && $passed ) && ! is_wp_error( Gates::schedule( $a['exam_id'] ) ),
			'left'       => $left,
			'time'       => $a['time_spent'],
			'reason'     => (string) $a['note'],
			'status'     => (string) $a['status'],
			'keywords'   => $tally,
			'keyword'    => $top,
			'categories' => Exam_Math::by_category( $cats ),
		);
		// Personality keywords: counted (or weighted by points) per the exam.
		$x     = \YallaExams\Models\Attempt::extra( $a );
		$tally = isset( $x['keywords'] ) && is_array( $x['keywords'] ) ? $x['keywords'] : \YallaExams\Grading\Outcome::keywords( $a, $qs, $s );
		if ( $tally ) {
			$view['keywords'] = $tally;
			$view['keyword']  = (string) array_keys( $tally )[0];
		}
		$view['ranges']        = array();
		$view['equal_msg']     = '';
		$view['kw_msgs']       = array();
		$view['conditions']    = array();
		$view['condition_msg'] = '';
		$view['coupon']        = (string) ( $x['coupon'] ?? '' );
		$view['track']         = (array) ( $x['track'] ?? array() );
		$view['training']      = ! empty( $x['training'] );
		$view['training_left'] = isset( $x['training_left'] ) ? count( (array) $x['training_left'] ) : null;
		if ( ! $pending && 'expired' !== $a['status'] ) {
			$vals = Vars::values( $a, $view );
			$fill = function ( $text ) use ( $vals ) {
				return Vars::fill( (string) $text, $vals );
			};
			// Results › Messages by score range: by percent, points or keywords; image, file and redirect per range.
			$iv = \YallaExams\Grading\Outcome::intervals( $a, $s, $tally );
			foreach ( $iv['rows'] as $row ) {
				$view['ranges'][] = array(
					'message'  => $fill( $row['message'] ?? '' ),
					'image'    => ! empty( $row['image'] ) ? (string) wp_get_attachment_image_url( (int) $row['image'], 'large' ) : '',
					'file'     => ! empty( $row['file'] ) ? (string) wp_get_attachment_url( (int) $row['file'] ) : '',
					'redirect' => (string) ( $row['redirect'] ?? '' ),
					'delay'    => (int) ( $row['delay'] ?? 0 ),
				);
			}
			if ( $iv['equal'] && '' !== trim( wp_strip_all_tags( (string) $s['equal_keywords_text'] ) ) ) {
				$view['equal_msg'] = $fill( $s['equal_keywords_text'] );
			}
			foreach ( \YallaExams\Grading\Outcome::keyword_messages( $tally, $s ) as $km ) {
				$view['kw_msgs'][] = array(
					'keyword' => $km['keyword'],
					'message' => $fill( $km['message'] ),
				);
			}
			// Conditional results.
			foreach ( \YallaExams\Grading\Outcome::conditions( $a, $s, $tally, $view['categories'] ) as $c ) {
				$view['conditions'][] = array(
					'message'  => $fill( $c['message'] ),
					'file'     => $c['file'] ? (string) wp_get_attachment_url( $c['file'] ) : '',
					'redirect' => $c['redirect'],
					'delay'    => $c['delay'],
				);
			}
			$view['condition_msg']            = implode( '', wp_list_pluck( $view['conditions'], 'message' ) );
			$view['range_msg']                = implode( '', wp_list_pluck( $view['ranges'], 'message' ) );
			$vals['interval_message']         = $view['range_msg'];
			$vals['condition_result_message'] = $view['condition_msg'];
			$base                             = $passed ? (string) $s['pass_message'] : (string) $s['fail_message'];
			$view['base_msg']                 = '' !== trim( $base ) ? $fill( $base ) : '';
			// Results › Final result text: shown with every result.
			$view['final_msg'] = '' !== trim( wp_strip_all_tags( (string) $s['exam_final_result_text'] ) ) ? Vars::fill( (string) $s['exam_final_result_text'], $vals ) : '';
			$view['message']   = '' !== $view['range_msg'] ? $view['range_msg'] : $view['base_msg'];
			$view['vars']      = $vals;
		}
		return $view;
	}

	/** The certificate a result earned (its course's), or null. */
	public static function certificate_of( array $a ) {
		if ( ! $a['user_id'] ) {
			return null;
		}
		// The exam's own certificate (Exam › Issue a certificate when passed) comes first.
		$own = Lms::certificate_of( (int) $a['user_id'], (int) $a['exam_id'] );
		if ( $own ) {
			return $own;
		}
		$course = $a['course_id'] ? (int) $a['course_id'] : Lms::course_of( (int) $a['exam_id'] );
		return $course ? Lms::certificate_of( (int) $a['user_id'], $course ) : null;
	}

	/** Who took an attempt, by first name. */
	public static function taker_name( array $a ) {
		$u = $a['user_id'] ? get_userdata( (int) $a['user_id'] ) : null;
		if ( $u ) {
			return trim( (string) $u->first_name ) ? (string) $u->first_name : (string) $u->display_name;
		}
		return (string) ( $a['guest']['name'] ?? '' );
	}
}
