<?php
/**
 * Exam extras: per-attempt unique codes, end-of-exam ratings, access codes,
 * custom information-form fields, button texts, answer sounds, the
 * "store unfinished attempts" rule, the exam embed and how open and close
 * times are shown.
 *
 * Storage (added to the attempts table by maybe_upgrade()):
 * code (unique code), rating (1–5), rating_note, extra (JSON: fields, access),
 * last_seen (last activity, for discarding idle attempts).
 *
 * @package YallaExams
 */

namespace YallaExams\Player;

use YallaExams\Grading\Attempts;
use YallaExams\Models\Exam;
use YallaExams\Models\Review;
use YallaExams\Grading\Exam_Math;
use YallaExams\Core\Hooks;
use YallaExams\Models\Attempt;
use YallaExams\Core\Lms;
use YallaExams\Core\Rest;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;

use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

final class Extras {

	const CODE_USES = '_yl_exam_code_uses';

	/** Prefix of the meta that marks a one-time password as used (one row per password). */
	const OTP_USED = '_yl_exam_otp_';

	/** Settings › Button texts: row name => standard text. */
	public static function button_defaults() {
		return array(
			'Start'           => __( 'Start exam', 'yalla-exams' ),
			'Resume'          => __( 'Resume exam', 'yalla-exams' ),
			'Next'            => __( 'Next question', 'yalla-exams' ),
			'Previous'        => __( 'Previous', 'yalla-exams' ),
			'Finish'          => __( 'Finish exam', 'yalla-exams' ),
			'Check answer'    => __( 'Check answer', 'yalla-exams' ),
			'See result'      => __( 'See my result', 'yalla-exams' ),
			'Review'          => __( 'Review answers', 'yalla-exams' ),
			'Restart'         => __( 'Retake', 'yalla-exams' ),
			'Continue course' => __( 'Continue course', 'yalla-exams' ),
			'Clear'           => __( 'Clear', 'yalla-exams' ),
			'Exit'            => __( 'Exit', 'yalla-exams' ),
			'Load more'       => __( 'Load more', 'yalla-exams' ),
			'Send feedback'   => __( 'Send rating', 'yalla-exams' ),
			'Sign in'         => __( 'Sign in', 'yalla-exams' ),
			'Next exam'       => __( 'Next exam', 'yalla-exams' ),
			'Save'            => __( 'Save and continue later', 'yalla-exams' ),
		);
	}

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'yalla_exams_cleanup', array( __CLASS__, 'sweep' ) );
		add_action( 'yalla_exams_sweep', array( __CLASS__, 'sweep' ) );
		// On init: scheduling reads the cron schedules, whose WooCommerce names can't be translated earlier.
		add_action( 'init', array( __CLASS__, 'schedule' ) );
	}

	public static function schedule() {
		if ( ! wp_next_scheduled( 'yalla_exams_sweep' ) ) {
			wp_schedule_event( time() + 900, 'hourly', 'yalla_exams_sweep' );
		}
	}

	/* --------------------------------------------------------------- storage */

	private static function t() {
		return Attempt::table();
	}

	/* ----------------------------------------------------------- unique code */

	/**
	 * A per-attempt verification code like "K7QF-29TX" (no 0/O, 1/I).
	 *
	 * @return string
	 */
	public static function new_code() {
		return Attempt::new_code();
	}

	/** Normalises a typed code: upper case, the dash in place. */
	public static function clean_code( $code ) {
		$c = strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', (string) $code ) );
		return 8 === strlen( $c ) ? substr( $c, 0, 4 ) . '-' . substr( $c, 4 ) : $c;
	}

	/** The attempt's extra data (fields, access). */
	public static function extra( array $a ) {
		$x = isset( $a['extra'] ) ? json_decode( (string) $a['extra'], true ) : null;
		return is_array( $x ) ? $x : array();
	}

	/* -------------------------------------------------------- button texts */

	/** Which column of Button texts the current language uses: 1 English, 2 Arabic, 3 Turkish. */
	public static function text_column() {
		$l = function_exists( 'determine_locale' ) ? determine_locale() : get_locale();
		if ( 0 === strpos( (string) $l, 'ar' ) ) {
			return 2;
		}
		return 0 === strpos( (string) $l, 'tr' ) ? 3 : 1;
	}

	/**
	 * A button's text: Settings › Button texts for the student's language, or the standard text.
	 *
	 * @param string $row Row name (Start, Next…).
	 * @return string
	 */
	public static function button( $row ) {
		$def = self::button_defaults();
		$col = self::text_column();
		foreach ( (array) Settings::get( 'button_texts', array() ) as $r ) {
			$r = array_values( (array) $r );
			if ( isset( $r[0] ) && (string) $r[0] === (string) $row && isset( $r[ $col ] ) && '' !== trim( (string) $r[ $col ] ) ) {
				return trim( (string) $r[ $col ] );
			}
		}
		return isset( $def[ $row ] ) ? $def[ $row ] : (string) $row;
	}

	/** Exam › Custom texts for buttons: row name => exam setting. */
	const EXAM_TEXTS = array(
		'Start'         => 'custom_texts_start_button',
		'Next'          => 'custom_texts_next_button',
		'Previous'      => 'custom_texts_prev_button',
		'Clear'         => 'custom_texts_clear_button',
		'Finish'        => 'custom_texts_finish_button',
		'See result'    => 'custom_texts_see_results_button',
		'Restart'       => 'custom_texts_restart_button',
		'Send feedback' => 'custom_texts_send_feedback_button',
		'Load more'     => 'custom_texts_load_more_button',
		'Exit'          => 'custom_texts_exit_button',
		'Check answer'  => 'custom_texts_check_button',
		'Sign in'       => 'custom_texts_login_button',
		'Save'          => 'custom_texts_save_button',
		'Resume'        => 'custom_texts_resume_button',
	);

	/**
	 * A button's text on one exam: its own text (when the exam turns custom
	 * texts on and the text isn't the stock English one), else Settings › Button texts.
	 */
	public static function button_for( $exam_id, $row ) {
		$s   = Exam::settings( (int) $exam_id );
		$key = self::EXAM_TEXTS[ $row ] ?? '';
		if ( $key && ! empty( $s['custom_texts_for_buttons_on'] ) ) {
			$t   = trim( (string) ( $s[ $key ] ?? '' ) );
			$std = \YallaExams\Core\Registry::exam_field( $key );
			if ( '' !== $t && ( ! $std || (string) ( $std['default'] ?? '' ) !== $t ) ) {
				return $t;
			}
		}
		return self::button( $row );
	}

	/** The standard text shown as a placeholder in the settings table. */
	public static function button_default( $row, $col = 1 ) {
		$def = self::button_defaults();
		unset( $col );
		return isset( $def[ $row ] ) ? $def[ $row ] : '';
	}

	/* --------------------------------------------------------------- sounds */

	public static function default_sound_url( $key ) {
		return UI::asset( false !== strpos( (string) $key, 'wrong' ) ? 'sounds/wrong.wav' : 'sounds/right.wav' );
	}

	/** Settings › Answer sounds: the two addresses ('' for none). */
	public static function sounds() {
		$out = array();
		foreach ( array(
			'right' => 'answer_sounds_right',
			'wrong' => 'answer_sounds_wrong',
		) as $k => $key ) {
			$id        = (int) Settings::get( $key, 0 );
			$url       = $id > 0 ? (string) wp_get_attachment_url( $id ) : '';
			$out[ $k ] = -1 === $id ? '' : ( '' !== $url ? $url : self::default_sound_url( $key ) );
		}
		return $out;
	}

	/* ----------------------------------------------- store unfinished attempts */

	public static function store_unfinished() {
		return (bool) Settings::get( 'store_unfinished_attempts', true );
	}

	/** Hours without activity before an unfinished attempt is discarded (store unfinished off). */
	public static function idle_hours() {
		return max( 1, min( 720, (int) Settings::get( 'discard_unfinished_after', 24 ) ) );
	}

	/** Is an attempt in progress and idle past the limit? Only when unfinished attempts aren't stored. */
	public static function is_idle( array $a, $now = null ) {
		if ( 'in_progress' !== $a['status'] || self::store_unfinished() || ! empty( self::extra( $a )['paused'] ) ) {
			return false;
		}
		$last = ! empty( $a['last_seen'] ) ? $a['last_seen'] : $a['started_at'];
		return Exam_Math::idle( strtotime( $last . ' UTC' ), null === $now ? time() : (int) $now, self::idle_hours() );
	}

	/**
	 * Discards an abandoned attempt's answers but keeps a short record, so it
	 * still counts toward the attempt limit (no free retakes).
	 */
	public static function lighten( array $a ) {
		global $wpdb;
		if ( self::store_unfinished() ) {
			return $a;
		}
		$files = get_posts(
			array(
				'post_type'      => 'attachment',
				'post_status'    => 'any',
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'meta_key'       => '_yl_exam_attempt', // phpcs:ignore WordPress.DB.SlowDBQuery
				'meta_value'     => (int) $a['id'], // phpcs:ignore WordPress.DB.SlowDBQuery
			)
		);
		foreach ( $files as $f ) {
			wp_delete_attachment( (int) $f, true );
		}
		$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			self::t(),
			array(
				'questions' => '[]',
				'responses' => '{}',
				'note'      => 'discarded',
			),
			array( 'id' => (int) $a['id'] )
		);
		return Attempts::get( (int) $a['id'] );
	}

	/** Hourly: discards idle unfinished attempts when they aren't stored. */
	public static function sweep() {
		global $wpdb;
		if ( self::store_unfinished() ) {
			return 0;
		}
		$before = gmdate( 'Y-m-d H:i:s', time() - self::idle_hours() * HOUR_IN_SECONDS );
		$ids    = $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . self::t() . " WHERE status = 'in_progress' AND COALESCE(last_seen, started_at) < %s LIMIT 500", $before ) ); // phpcs:ignore WordPress.DB
		$n      = 0;
		foreach ( (array) $ids as $id ) {
			$a = Attempts::get( (int) $id );
			if ( $a ) {
				Attempts::expire_if_needed( $a );
				++$n;
			}
		}
		return $n;
	}

	/* --------------------------------------------------------- access codes */

	/** An exam's access codes: [ { code, uses } ] (uses 0 = unlimited). */
	public static function codes( $exam_id ) {
		$out = array();
		foreach ( (array) ( Exam::settings( $exam_id )['access_codes'] ?? array() ) as $c ) {
			if ( is_array( $c ) && '' !== (string) ( $c['code'] ?? '' ) ) {
				$out[] = array(
					'code' => (string) $c['code'],
					'uses' => max( 0, (int) ( $c['uses'] ?? 0 ) ),
				);
			}
		}
		return $out;
	}

	/** Clean access-code rows for saving. */
	public static function clean_codes( $rows ) {
		$out  = array();
		$seen = array();
		foreach ( (array) $rows as $r ) {
			if ( ! is_array( $r ) ) {
				continue;
			}
			$c = strtoupper( preg_replace( '/[^A-Za-z0-9_-]/', '', (string) ( $r['code'] ?? '' ) ) );
			$c = substr( $c, 0, 40 );
			if ( '' === $c || isset( $seen[ $c ] ) ) {
				continue;
			}
			$seen[ $c ] = true;
			$out[]      = array(
				'code' => $c,
				'uses' => max( 0, min( 100000, (int) ( $r['uses'] ?? 0 ) ) ),
			);
		}
		return $out;
	}

	/** Who used each code: code => [ taker keys ]. */
	public static function code_uses( $exam_id ) {
		$u = get_post_meta( (int) $exam_id, self::CODE_USES, true );
		return is_array( $u ) ? $u : array();
	}

	/** Is the exam locked by a password, one-time passwords or access codes? */
	public static function locked( $exam_id ) {
		return '' !== (string) Exam::settings( $exam_id )['password'] || (bool) self::codes( $exam_id ) || (bool) self::otps( $exam_id );
	}

	/**
	 * Limitations › Password › One-time passwords (the builder's "generated_passwords"):
	 * each opens the exam once. Only read when the exam uses generated passwords.
	 *
	 * @return string[]
	 */
	public static function otps( $exam_id ) {
		$s = Exam::settings( $exam_id );
		if ( 'generated_password' !== ( $s['exam_generate_password'] ?? 'general' ) ) {
			return array();
		}
		$out = array();
		foreach ( (array) ( $s['generated_passwords'] ?? array() ) as $p ) {
			$p = is_array( $p ) ? (string) ( $p['code'] ?? '' ) : (string) $p;
			if ( '' !== $p ) {
				$out[] = $p;
			}
		}
		return $out;
	}

	/** Who used a one-time password ('' = still free). */
	public static function otp_user( $exam_id, $pass ) {
		return (string) get_post_meta( (int) $exam_id, self::OTP_USED . md5( (string) $pass ), true );
	}

	/**
	 * Uses up a one-time password. The unique meta row makes a second taker
	 * with the same password fail even when both start at once.
	 *
	 * @return bool False when it was already used.
	 */
	public static function take_otp( $exam_id, $pass, $who ) {
		return (bool) add_post_meta( (int) $exam_id, self::OTP_USED . md5( (string) $pass ), '' !== (string) $who ? (string) $who : 'guest', true );
	}

	/** A one-time password whose attempt could not be saved works again. */
	public static function give_back_otp( $exam_id, $pass ) {
		delete_post_meta( (int) $exam_id, self::OTP_USED . md5( (string) $pass ) );
	}

	/**
	 * Checks what a student typed against the exam password and access codes.
	 *
	 * @param int    $exam_id Exam.
	 * @param string $given   Typed text.
	 * @param string $who     Taker key (user id or guest email), so a student's retakes reuse their code.
	 * @return array|WP_Error [] when the exam isn't locked; { type: password } or { type: code, code }.
	 */
	public static function access( $exam_id, $given, $who = '' ) {
		if ( ! self::locked( $exam_id ) ) {
			return array();
		}
		$given = trim( (string) $given );
		$s     = Exam::settings( $exam_id );
		// Limitations › Password: one password, or only the generated one-time passwords.
		$pass = 'generated_password' === ( $s['exam_generate_password'] ?? 'general' ) ? '' : (string) $s['password'];
		if ( '' !== $pass && '' !== $given && hash_equals( $pass, $given ) ) {
			return array( 'type' => 'password' );
		}
		foreach ( self::otps( $exam_id ) as $p ) {
			if ( '' !== $given && hash_equals( $p, $given ) ) {
				if ( '' !== self::otp_user( $exam_id, $p ) ) {
					return new WP_Error( 'otp_used', __( 'That password has already been used.', 'yalla-exams' ) );
				}
				return array(
					'type' => 'otp',
					'code' => $p,
				);
			}
		}
		$up = strtoupper( $given );
		foreach ( self::codes( $exam_id ) as $c ) {
			if ( '' !== $up && hash_equals( $c['code'], $up ) ) {
				$used = self::code_uses( $exam_id )[ $c['code'] ] ?? array();
				if ( $c['uses'] && count( $used ) >= $c['uses'] && ! in_array( (string) $who, array_map( 'strval', $used ), true ) ) {
					return new WP_Error( 'code_used', __( 'That access code has been used up.', 'yalla-exams' ) );
				}
				return array(
					'type' => 'code',
					'code' => $c['code'],
				);
			}
		}
		$ask   = trim( (string) Settings::get( 'text_enter_password', '' ) );
		$wrong = trim( (string) Settings::get( 'text_wrong_password', '' ) );
		return new WP_Error(
			'password',
			'' === $given ? ( '' !== $ask ? $ask : __( 'Enter the exam password or your access code.', 'yalla-exams' ) ) : ( '' !== $wrong ? $wrong : __( 'That password or access code isn’t right.', 'yalla-exams' ) ),
			array( 'html' => '' === $given ? (string) ( $s['password_message'] ?? '' ) : '' )
		);
	}

	/** Records that a taker used an access code. */
	public static function use_code( $exam_id, $code, $who ) {
		$u = self::code_uses( $exam_id );
		if ( ! isset( $u[ $code ] ) ) {
			$u[ $code ] = array();
		}
		if ( ! in_array( (string) $who, array_map( 'strval', $u[ $code ] ), true ) ) {
			$u[ $code ][] = (string) $who;
		}
		update_post_meta( (int) $exam_id, self::CODE_USES, $u );
	}

	/**
	 * Export › Coupon: the access code an attempt used, else the WooCommerce
	 * coupon(s) of the order that gave access to the exam's course.
	 */
	public static function coupon( array $a ) {
		$x = self::extra( $a );
		if ( ! empty( $x['access']['code'] ) && 'code' === ( $x['access']['type'] ?? '' ) ) {
			return (string) $x['access']['code'];
		}
		if ( ! $a['user_id'] || ! $a['course_id'] || ! function_exists( 'wc_get_order' ) ) {
			return '';
		}
		$e     = Lms::enrolment( (int) $a['user_id'], (int) $a['course_id'] );
		$order = $e && ! empty( $e['order_id'] ) ? wc_get_order( (int) $e['order_id'] ) : null;
		return $order ? implode( ', ', array_map( 'strtoupper', (array) $order->get_coupon_codes() ) ) : '';
	}

	/** Export › Password: whether the attempt was opened with the exam password. */
	public static function used_password( array $a ) {
		$x = self::extra( $a );
		return isset( $x['access']['type'] ) && in_array( $x['access']['type'], array( 'password', 'otp' ), true );
	}

	/* -------------------------------------------------------- custom fields */

	/** The exam's own information-form fields: [ { id, label, type, required, options[] } ]. */
	public static function fields( $exam_id ) {
		return self::clean_field_defs( Exam::settings( $exam_id )['custom_fields'] ?? array() );
	}

	/** Field types the information form shows (Library › Custom fields; "file" and "hidden" are not asked for). */
	const FIELD_TYPES = array( 'text', 'textarea', 'email', 'tel', 'url', 'number', 'date', 'select', 'radio', 'checkbox', 'country' );

	/**
	 * Cleans the exam's information-form fields. A saved field (id f<ID>, from
	 * Library › Custom fields) takes its real type, choices, placeholder and
	 * description from the library, so an email field stays an email field.
	 *
	 * @param array $rows Rows as saved.
	 * @return array [ { id, label, type, required, options[], placeholder, help } ]
	 */
	public static function clean_field_defs( $rows ) {
		$out = array();
		$ids = array();
		foreach ( (array) $rows as $r ) {
			if ( ! is_array( $r ) ) {
				continue;
			}
			$label = sanitize_text_field( (string) ( $r['label'] ?? '' ) );
			$id    = sanitize_key( (string) ( $r['id'] ?? '' ) );
			$lib   = preg_match( '/^f(\d+)$/', $id, $m ) && class_exists( '\\YallaExams\\Models\\Field' ) ? \YallaExams\Models\Field::get( (int) $m[1] ) : null;
			$lib   = is_array( $lib ) && 'draft' !== ( $lib['status'] ?? '' ) ? $lib : null;
			if ( '' === $label && $lib ) {
				$label = sanitize_text_field( (string) $lib['name'] );
			}
			if ( '' === $label ) {
				continue;
			}
			$id = '' !== $id && ! isset( $ids[ $id ] ) ? $id : 'f' . substr( md5( $label . count( $out ) ), 0, 8 );
			$ty = (string) ( $r['type'] ?? '' );
			// The builder lists some library types under a plainer one (an email field as "text"): the library knows better.
			if ( $lib && in_array( $lib['type'], self::FIELD_TYPES, true ) ) {
				$ty = $lib['type'];
			} elseif ( $lib && in_array( $lib['type'], array( 'file', 'hidden' ), true ) ) {
				continue;
			}
			$ty  = in_array( $ty, self::FIELD_TYPES, true ) ? $ty : 'text';
			$op  = array();
			$raw = $r['options'] ?? ( $lib['options'] ?? array() );
			if ( in_array( $ty, array( 'select', 'radio', 'checkbox' ), true ) ) {
				$raw = is_array( $raw ) ? $raw : preg_split( '/[\r\n,]+/', (string) $raw );
				if ( ! $raw && $lib ) {
					$raw = (array) $lib['options'];
				}
				$op = array_slice( array_values( array_unique( array_filter( array_map( 'sanitize_text_field', array_map( 'trim', array_map( 'strval', (array) $raw ) ) ), 'strlen' ) ) ), 0, 100 );
				if ( ! $op ) {
					$ty = 'text';
				}
			}
			$ids[ $id ] = true;
			$out[]      = array(
				'id'          => $id,
				'label'       => $label,
				'type'        => $ty,
				'required'    => ! empty( $r['required'] ),
				'options'     => $op,
				'placeholder' => sanitize_text_field( (string) ( $r['placeholder'] ?? ( $lib['placeholder'] ?? '' ) ) ),
				'help'        => sanitize_text_field( (string) ( $r['help'] ?? ( $lib['description'] ?? '' ) ) ),
			);
		}
		return array_slice( $out, 0, 20 );
	}

	/**
	 * Checks the values a student typed into the custom fields.
	 *
	 * @return array|WP_Error label => value.
	 */
	public static function field_values( $exam_id, $input ) {
		$input = is_array( $input ) ? $input : array();
		$out   = array();
		foreach ( self::fields( $exam_id ) as $f ) {
			$raw = $input[ $f['id'] ] ?? '';
			$bad = '';
			if ( 'checkbox' === $f['type'] ) {
				// Several choices: each one has to be offered.
				$picked = array_values( array_filter( array_map( 'sanitize_text_field', array_map( 'strval', array_filter( (array) $raw, 'is_scalar' ) ) ), 'strlen' ) );
				$bad    = array_diff( $picked, $f['options'] ) ? 'choice' : '';
				$v      = implode( ', ', $picked );
			} else {
				$v = is_scalar( $raw ) ? (string) $raw : '';
				$v = 'textarea' === $f['type'] ? sanitize_textarea_field( $v ) : sanitize_text_field( $v );
			}
			$v = mb_substr( trim( $v ), 0, 1000 );
			if ( '' !== $v && ! $bad ) {
				switch ( $f['type'] ) {
					case 'number':
						$bad = is_numeric( $v ) ? '' : 'number';
						break;
					case 'date':
						$bad = preg_match( '/^\d{4}-\d{2}-\d{2}$/', $v ) ? '' : 'date';
						break;
					case 'email':
						$bad = is_email( $v ) ? '' : 'email';
						break;
					case 'url':
						$bad = wp_http_validate_url( $v ) ? '' : 'url';
						break;
					case 'tel':
						$bad = preg_match( '/^[0-9+()\s.-]{4,30}$/', $v ) ? '' : 'tel';
						break;
					case 'select':
					case 'radio':
						$bad = in_array( $v, $f['options'], true ) ? '' : 'choice';
						break;
				}
			}
			$msgs = array(
				/* translators: %s: field label */
				'number' => __( '“%s” has to be a number.', 'yalla-exams' ),
				/* translators: %s: field label */
				'date'   => __( '“%s” has to be a date.', 'yalla-exams' ),
				/* translators: %s: field label */
				'email'  => __( '“%s” has to be an email address.', 'yalla-exams' ),
				/* translators: %s: field label */
				'url'    => __( '“%s” has to be a web address.', 'yalla-exams' ),
				/* translators: %s: field label */
				'tel'    => __( '“%s” has to be a phone number.', 'yalla-exams' ),
				/* translators: %s: field label */
				'choice' => __( 'Choose an option for “%s”.', 'yalla-exams' ),
			);
			if ( $bad ) {
				return new WP_Error( 'fields', sprintf( $msgs[ $bad ], $f['label'] ) );
			}
			if ( '' === $v && $f['required'] ) {
				/* translators: %s: field label */
				return new WP_Error( 'fields', sprintf( __( 'Fill in “%s” to start.', 'yalla-exams' ), $f['label'] ) );
			}
			$out[ $f['label'] ] = $v;
		}
		return $out;
	}

	/* ---------------------------------------------------------------- ratings */

	/** Average rating of an exam: { average, count }. */
	public static function rating_summary( $exam_id ) {
		global $wpdb;
		$r = $wpdb->get_row( $wpdb->prepare( 'SELECT AVG(rating) a, COUNT(rating) n FROM ' . self::t() . ' WHERE exam_id = %d AND rating IS NOT NULL', $exam_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		return array(
			'average' => $r && (int) $r['n'] ? round( (float) $r['a'], 1 ) : null,
			'count'   => $r ? (int) $r['n'] : 0,
		);
	}

	/** Average percent of graded attempts on an exam, or null. */
	public static function average_score( $exam_id ) {
		global $wpdb;
		$v = $wpdb->get_var( $wpdb->prepare( 'SELECT AVG(percent) FROM ' . self::t() . " WHERE exam_id = %d AND status = 'graded'", $exam_id ) ); // phpcs:ignore WordPress.DB
		return null === $v ? null : round( (float) $v, 1 );
	}

	/* ------------------------------------------------------------ dates */

	/**
	 * An exam open/close time for students. Settings › Start and end dates use:
	 * the site's time zone (named), or the student's own (the browser converts it).
	 *
	 * @param string $local Stored time, site time zone, "Y-m-d H:i".
	 * @return string HTML.
	 */
	public static function when_html( $local ) {
		$ts = self::instant( $local );
		if ( ! $ts ) {
			return '';
		}
		$tz   = wp_timezone();
		$text = wp_date( 'D j M Y, H:i', $ts, $tz ) . ' (' . self::zone_name( $ts ) . ')';
		$mode = 'Student’s time zone' === (string) Settings::get( 'start_and_end_dates_use', 'Site time zone' ) ? 'student' : 'site';
		return '<time class="yx-when" datetime="' . esc_attr( gmdate( 'c', $ts ) ) . '" data-yl-when="' . esc_attr( $mode ) . '">' . esc_html( $text ) . '</time>';
	}

	/** The real moment of a stored site-time value. */
	public static function instant( $local ) {
		if ( ! $local ) {
			return 0;
		}
		try {
			$d = new \DateTimeImmutable( str_replace( 'T', ' ', (string) $local ), wp_timezone() );
			return $d->getTimestamp();
		} catch ( \Exception $e ) {
			return 0;
		}
	}

	/** The site's time zone, named: "Africa/Cairo (EET)" or "UTC+3". */
	public static function zone_name( $ts ) {
		$tz   = wp_timezone();
		$name = $tz->getName();
		if ( 'UTC' === $name || '+00:00' === $name ) {
			return 'UTC';
		}
		if ( preg_match( '/^[+-]\d{2}:\d{2}$/', $name ) ) {
			return 'UTC' . $name;
		}
		$abbr = wp_date( 'T', $ts, $tz );
		return str_replace( '_', ' ', $name ) . ( $abbr && ! preg_match( '/^[+-]/', $abbr ) ? ' ' . $abbr : '' );
	}

	/* ---------------------------------------------------------------- REST */

	public function routes() {
		register_rest_route(
			Rest::NS,
			'/player/rate',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'rate' ),
			)
		);
		register_rest_route(
			Rest::NS,
			'/player/reviews',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'more_reviews' ),
				'args'                => array(
					'exam'   => array( 'sanitize_callback' => 'absint' ),
					'offset' => array( 'sanitize_callback' => 'absint' ),
				),
			)
		);
	}

	/** End-of-exam rating: 1–5 stars and an optional comment, once per attempt. */
	public function rate( WP_REST_Request $r ) {
		global $wpdb;
		$a = Attempts::by_token( (string) $r->get_param( 'token' ) );
		if ( ! $a || ( $a['user_id'] && get_current_user_id() !== (int) $a['user_id'] ) ) {
			return new WP_Error( 'not_found', __( 'This attempt isn’t available. Reload the page.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		$s = Exam::settings( $a['exam_id'] );
		if ( empty( $s['rating'] ) || 'in_progress' === $a['status'] ) {
			return new WP_Error( 'off', __( 'This exam doesn’t take ratings.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		if ( null !== $a['rating'] && '' !== (string) $a['rating'] ) {
			return new WP_Error( 'done', __( 'You already rated this exam.', 'yalla-exams' ), array( 'status' => 409 ) );
		}
		$stars = (int) $r->get_param( 'stars' );
		if ( $stars < 1 || $stars > 5 ) {
			return new WP_Error( 'stars', __( 'Choose from 1 to 5 stars.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		$note = ! empty( $s['review_comment_field'] ) || ! empty( $s['rate_comments_on'] ) ? mb_substr( sanitize_textarea_field( (string) $r->get_param( 'comment' ) ), 0, 2000 ) : '';
		if ( ! empty( $s['make_review_required'] ) && ( ! empty( $s['review_comment_field'] ) || ! empty( $s['rate_comments_on'] ) ) && '' === trim( $note ) ) {
			return new WP_Error( 'comment', __( 'Write a few words about the exam.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		// Results › Anonymous: always, or when the taker chooses it.
		$anon = ! empty( $s['make_responses_anonymous'] ) || ! empty( $a['anonymous'] ) || ( ! empty( $s['user_choosing_anonymous_assessment_on'] ) && $r->get_param( 'anonymous' ) );
		Review::add( (int) $a['exam_id'], (int) $a['id'], (int) $a['user_id'], $stars, $note, $anon );
		$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			self::t(),
			array(
				'rating'      => $stars,
				'rating_note' => $note,
			),
			array( 'id' => (int) $a['id'] )
		);
		/**
		 * Fires when a student rates an exam.
		 *
		 * @param array $a     Attempt.
		 * @param int   $stars 1–5.
		 */
		Hooks::fire( 'rated', $a, $stars );
		$thanks = (string) $s['review_thank_you_message'];
		return array(
			'stars'   => $stars,
			'comment' => $note,
			'thanks'  => '' !== trim( wp_strip_all_tags( $thanks ) ) ? wp_kses_post( $thanks ) : esc_html__( 'Thank you for your rating.', 'yalla-exams' ),
			'summary' => ! empty( $s['exam_show_rate_after_rate'] ) ? self::rating_summary( (int) $a['exam_id'] ) : null,
			'reviews' => ! empty( $s['rate_comments_on'] ) ? self::reviews( (int) $a['exam_id'], 5, 0 ) : array(),
		);
	}

	/**
	 * Published reviews for the result page, without the names of anonymous ones.
	 *
	 * @return array [ { name, stars, text, date } ]
	 */
	public static function reviews( $exam_id, $limit = 5, $offset = 0 ) {
		$out = array();
		foreach ( Review::of_exam( (int) $exam_id, max( 1, min( 50, (int) $limit ) ), max( 0, (int) $offset ) ) as $rv ) {
			$u     = ! $rv['anonymous'] && $rv['user_id'] ? get_userdata( (int) $rv['user_id'] ) : null;
			$out[] = array(
				'name'  => $u ? $u->display_name : __( 'Anonymous', 'yalla-exams' ),
				'stars' => (int) $rv['stars'],
				'text'  => (string) $rv['review'],
				'date'  => wp_date( get_option( 'date_format' ), strtotime( $rv['created_at'] . ' UTC' ) ),
			);
		}
		return $out;
	}

	/** GET player/reviews: more reviews (Results › All reviews, Load more). */
	public function more_reviews( WP_REST_Request $r ) {
		$exam = (int) $r->get_param( 'exam' );
		$s    = Exam::TYPE === get_post_type( $exam ) && 'publish' === get_post_status( $exam ) ? Exam::settings( $exam ) : null;
		if ( ! $s || empty( $s['rating'] ) || empty( $s['rate_comments_on'] ) ) {
			return new WP_Error( 'off', __( 'This exam doesn’t show reviews.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		$list = self::reviews( $exam, 5, (int) $r->get_param( 'offset' ) );
		return array(
			'reviews' => $list,
			'more'    => 5 === count( $list ),
		);
	}

	/* ---------------------------------------------------------------- embed */

	/**
	 * [yalla_exam id="…"]: the exam itself, inside the lesson or page (the exam page in a frame).
	 * Settings › Scroll to exam on start moves the page to it on start.
	 */
	public static function embed( $id, array $args = array() ) {
		$src           = add_query_arg( array_merge( array( 'yl_embed' => '1' ), array_map( 'rawurlencode', array_filter( $args, 'strlen' ) ) ), get_permalink( $id ) );
		$box           = 'yl-exam-embed-' . (int) $id . '-' . wp_rand( 100, 999 );
		$out           = '<div class="yl-exam-embed" id="' . esc_attr( $box ) . '" style="margin:1.5em 0"><iframe src="' . esc_url( $src ) . '" title="' . esc_attr( get_the_title( $id ) ) . '" loading="lazy" allow="fullscreen" allowfullscreen style="display:block;width:100%;min-height:560px;border:0;border-radius:16px" data-yl-exam-frame data-scroll="' . ( Settings::get( 'scroll_to_exam_on_start', true ) ? '1' : '0' ) . '"></iframe></div>';
		static $script = false;
		if ( ! $script ) {
			$script = true;
			// Sizes the frame to the exam, on start brings it into view, and passes on
			// the exam's yalla-exams:finished event to this page.
			$out .= "<script>(function(){if(window.ylExamEmbed)return;window.ylExamEmbed=1;window.addEventListener('message',function(e){if(e.origin!==window.location.origin||!e.data||e.data.yl!=='exam')return;document.querySelectorAll('iframe[data-yl-exam-frame]').forEach(function(f){if(f.contentWindow!==e.source)return;if(e.data.h){var h=Math.max(420,Math.min(20000,parseInt(e.data.h,10)||0));if(Math.abs(f.offsetHeight-h)>4)f.style.height=h+'px';}if(e.data.started&&f.getAttribute('data-scroll')==='1'){f.scrollIntoView({behavior:'smooth',block:'start'});f.setAttribute('data-started','1');}if(e.data.event==='yalla-exams:finished'&&e.data.detail&&typeof e.data.detail==='object'){var d=e.data.detail;document.dispatchEvent(new CustomEvent('yalla-exams:finished',{detail:{exam:+d.exam||0,attempt:+d.attempt||0,passed:typeof d.passed==='boolean'?d.passed:null,score:typeof d.score==='number'?d.score:null,frame:f}}));}});});})();</script>";
		}
		return $out;
	}
}
