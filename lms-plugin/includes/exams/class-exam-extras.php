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
 * @package YallaLMS
 */

namespace YallaLMS\Exams;

use WP_Error;
use WP_REST_Request;
use YallaLMS\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Exam_Extras {

	const DB_OPTION  = 'yalla_lms_exam_extras_db';
	const DB_VERSION = 1;
	const CODE_USES  = '_yl_exam_code_uses';

	/** Settings › Exams › Button texts: row name => standard text. */
	public static function button_defaults() {
		return array(
			'Start'           => __( 'Start exam', 'yalla-lms' ),
			'Resume'          => __( 'Resume exam', 'yalla-lms' ),
			'Next'            => __( 'Next question', 'yalla-lms' ),
			'Previous'        => __( 'Previous', 'yalla-lms' ),
			'Finish'          => __( 'Finish exam', 'yalla-lms' ),
			'Check answer'    => __( 'Check answer', 'yalla-lms' ),
			'See result'      => __( 'Review', 'yalla-lms' ),
			'Review'          => __( 'Review answers', 'yalla-lms' ),
			'Restart'         => __( 'Retake', 'yalla-lms' ),
			'Continue course' => __( 'Continue course', 'yalla-lms' ),
		);
	}

	public function register() {
		self::maybe_upgrade();
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'yalla_lms_cleanup', array( __CLASS__, 'sweep' ) );
		add_action( 'yalla_lms_exam_sweep', array( __CLASS__, 'sweep' ) );
		// On init: scheduling reads the cron schedules, whose WooCommerce names can't be translated earlier.
		add_action( 'init', array( __CLASS__, 'schedule' ) );
		( new Question_Reports() )->register();
	}

	public static function schedule() {
		if ( ! wp_next_scheduled( 'yalla_lms_exam_sweep' ) ) {
			wp_schedule_event( time() + 900, 'hourly', 'yalla_lms_exam_sweep' );
		}
	}

	/* --------------------------------------------------------------- storage */

	private static function t() {
		return Installer::table( 'attempts' );
	}

	/** Adds this module's columns and tables once (and after a reinstall). */
	public static function maybe_upgrade() {
		if ( (int) get_option( self::DB_OPTION ) >= self::DB_VERSION ) {
			return;
		}
		global $wpdb;
		$t = self::t();
		// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.PreparedSQL.NotPrepared, WordPress.DB.DirectDatabaseQuerySchemaChange -- the plugin's own tables.
		if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $t ) ) !== $t ) {
			return; // The installer hasn't run yet.
		}
		$cols = $wpdb->get_col( "SHOW COLUMNS FROM {$t}" );
		$add  = array(
			'code'        => 'varchar(20) NOT NULL DEFAULT \'\'',
			'rating'      => 'tinyint(1) unsigned NULL',
			'rating_note' => 'text NULL',
			'extra'       => 'longtext NULL',
			'last_seen'   => 'datetime NULL',
		);
		foreach ( $add as $c => $def ) {
			if ( ! in_array( $c, (array) $cols, true ) ) {
				$wpdb->query( "ALTER TABLE {$t} ADD COLUMN {$c} {$def}" );
			}
		}
		if ( ! $wpdb->get_var( "SHOW INDEX FROM {$t} WHERE Key_name = 'code'" ) ) {
			$wpdb->query( "ALTER TABLE {$t} ADD KEY code (code)" );
		}
		$ct    = Installer::table( 'certificates' );
		$ccols = (array) $wpdb->get_col( "SHOW COLUMNS FROM {$ct}" );
		foreach ( array(
			'exam_id'    => 'bigint(20) unsigned NOT NULL DEFAULT 0',
			'attempt_id' => 'bigint(20) unsigned NOT NULL DEFAULT 0',
			'percent'    => 'decimal(6,2) NULL',
		) as $c => $def ) {
			if ( $ccols && ! in_array( $c, $ccols, true ) ) {
				$wpdb->query( "ALTER TABLE {$ct} ADD COLUMN {$c} {$def}" );
			}
		}
		// Unique codes for attempts made before this version.
		foreach ( (array) $wpdb->get_col( "SELECT id FROM {$t} WHERE code = '' LIMIT 5000" ) as $id ) {
			$wpdb->update( $t, array( 'code' => self::new_code() ), array( 'id' => (int) $id ) );
		}
		// phpcs:enable
		Question_Reports::create_table();
		update_option( self::DB_OPTION, self::DB_VERSION, false );
	}

	/* ----------------------------------------------------------- unique code */

	/**
	 * A per-attempt verification code like "K7QF-29TX" (no 0/O, 1/I).
	 *
	 * @return string
	 */
	public static function new_code() {
		global $wpdb;
		$abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
		for ( $i = 0; $i < 6; $i++ ) {
			$c = '';
			for ( $j = 0; $j < 8; $j++ ) {
				$c .= $abc[ wp_rand( 0, strlen( $abc ) - 1 ) ];
			}
			$c = substr( $c, 0, 4 ) . '-' . substr( $c, 4 );
			if ( ! $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . self::t() . ' WHERE code = %s', $c ) ) ) { // phpcs:ignore WordPress.DB
				return $c;
			}
		}
		return $c;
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
	 * A button's text: Settings › Exams › Button texts for the student's language, or the standard text.
	 *
	 * @param string $row Row name (Start, Next…).
	 * @return string
	 */
	public static function button( $row ) {
		$def = self::button_defaults();
		$col = self::text_column();
		foreach ( (array) yalla_lms()->settings()->get( 'exams.button_texts', array() ) as $r ) {
			$r = array_values( (array) $r );
			if ( isset( $r[0] ) && (string) $r[0] === (string) $row && isset( $r[ $col ] ) && '' !== trim( (string) $r[ $col ] ) ) {
				return trim( (string) $r[ $col ] );
			}
		}
		return isset( $def[ $row ] ) ? $def[ $row ] : (string) $row;
	}

	/** The standard text shown as a placeholder in the settings table. */
	public static function button_default( $row, $col = 1 ) {
		$def = self::button_defaults();
		unset( $col );
		return isset( $def[ $row ] ) ? $def[ $row ] : '';
	}

	/* --------------------------------------------------------------- sounds */

	public static function default_sound_url( $key ) {
		return \YallaLMS\UI::asset( false !== strpos( (string) $key, 'wrong' ) ? 'sounds/wrong.wav' : 'sounds/right.wav' );
	}

	/** Settings › Exams › Answer sounds: the two addresses ('' for none). */
	public static function sounds() {
		$out = array();
		foreach ( array(
			'right' => 'exams.answer_sounds_right',
			'wrong' => 'exams.answer_sounds_wrong',
		) as $k => $key ) {
			$id        = (int) yalla_lms()->settings()->get( $key, 0 );
			$url       = $id > 0 ? (string) wp_get_attachment_url( $id ) : '';
			$out[ $k ] = -1 === $id ? '' : ( '' !== $url ? $url : self::default_sound_url( $key ) );
		}
		return $out;
	}

	/* ----------------------------------------------- store unfinished attempts */

	public static function store_unfinished() {
		return (bool) yalla_lms()->settings()->get( 'exams.store_unfinished_attempts', true );
	}

	/** Hours without activity before an unfinished attempt is discarded (store unfinished off). */
	public static function idle_hours() {
		return max( 1, min( 720, (int) yalla_lms()->settings()->get( 'exams.discard_unfinished_after', 24 ) ) );
	}

	/** Is an attempt in progress and idle past the limit? Only when unfinished attempts aren't stored. */
	public static function is_idle( array $a, $now = null ) {
		if ( 'in_progress' !== $a['status'] || self::store_unfinished() ) {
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

	/** Is the exam locked by a password or access codes? */
	public static function locked( $exam_id ) {
		return '' !== (string) Exam::settings( $exam_id )['password'] || (bool) self::codes( $exam_id );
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
		$pass  = (string) Exam::settings( $exam_id )['password'];
		if ( '' !== $pass && '' !== $given && hash_equals( $pass, $given ) ) {
			return array( 'type' => 'password' );
		}
		$up = strtoupper( $given );
		foreach ( self::codes( $exam_id ) as $c ) {
			if ( '' !== $up && hash_equals( $c['code'], $up ) ) {
				$used = self::code_uses( $exam_id )[ $c['code'] ] ?? array();
				if ( $c['uses'] && count( $used ) >= $c['uses'] && ! in_array( (string) $who, array_map( 'strval', $used ), true ) ) {
					return new WP_Error( 'code_used', __( 'That access code has been used up.', 'yalla-lms' ) );
				}
				return array(
					'type' => 'code',
					'code' => $c['code'],
				);
			}
		}
		return new WP_Error( 'password', '' === $given ? __( 'Enter the exam password or your access code.', 'yalla-lms' ) : __( 'That password or access code isn’t right.', 'yalla-lms' ) );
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
		if ( ! empty( $x['access']['code'] ) ) {
			return (string) $x['access']['code'];
		}
		if ( ! $a['user_id'] || ! $a['course_id'] || ! function_exists( 'wc_get_order' ) ) {
			return '';
		}
		$e     = \YallaLMS\Courses\Enrolments::get( (int) $a['user_id'], (int) $a['course_id'] );
		$order = $e && ! empty( $e['order_id'] ) ? wc_get_order( (int) $e['order_id'] ) : null;
		return $order ? implode( ', ', array_map( 'strtoupper', (array) $order->get_coupon_codes() ) ) : '';
	}

	/** Export › Password: whether the attempt was opened with the exam password. */
	public static function used_password( array $a ) {
		$x = self::extra( $a );
		return isset( $x['access']['type'] ) && 'password' === $x['access']['type'];
	}

	/* -------------------------------------------------------- custom fields */

	/** The exam's own information-form fields: [ { id, label, type, required, options[] } ]. */
	public static function fields( $exam_id ) {
		return self::clean_field_defs( Exam::settings( $exam_id )['custom_fields'] ?? array() );
	}

	public static function clean_field_defs( $rows ) {
		$out = array();
		$ids = array();
		foreach ( (array) $rows as $r ) {
			if ( ! is_array( $r ) ) {
				continue;
			}
			$label = sanitize_text_field( (string) ( $r['label'] ?? '' ) );
			if ( '' === $label ) {
				continue;
			}
			$id = sanitize_key( (string) ( $r['id'] ?? '' ) );
			$id = '' !== $id && ! isset( $ids[ $id ] ) ? $id : 'f' . substr( md5( $label . count( $out ) ), 0, 8 );
			$ty = in_array( $r['type'] ?? '', array( 'text', 'number', 'date', 'select', 'textarea' ), true ) ? $r['type'] : 'text';
			$op = array();
			if ( 'select' === $ty ) {
				$raw = is_array( $r['options'] ?? null ) ? $r['options'] : preg_split( '/[\r\n,]+/', (string) ( $r['options'] ?? '' ) );
				$op  = array_values( array_filter( array_map( 'sanitize_text_field', array_map( 'trim', (array) $raw ) ), 'strlen' ) );
			}
			$ids[ $id ] = true;
			$out[]      = array(
				'id'       => $id,
				'label'    => $label,
				'type'     => $ty,
				'required' => ! empty( $r['required'] ),
				'options'  => $op,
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
			$v = isset( $input[ $f['id'] ] ) && is_scalar( $input[ $f['id'] ] ) ? (string) $input[ $f['id'] ] : '';
			$v = 'textarea' === $f['type'] ? sanitize_textarea_field( $v ) : sanitize_text_field( $v );
			$v = mb_substr( trim( $v ), 0, 1000 );
			if ( '' !== $v && 'number' === $f['type'] && ! is_numeric( $v ) ) {
				/* translators: %s: field label */
				return new WP_Error( 'fields', sprintf( __( '“%s” has to be a number.', 'yalla-lms' ), $f['label'] ) );
			}
			if ( '' !== $v && 'date' === $f['type'] && ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $v ) ) {
				/* translators: %s: field label */
				return new WP_Error( 'fields', sprintf( __( '“%s” has to be a date.', 'yalla-lms' ), $f['label'] ) );
			}
			if ( '' !== $v && 'select' === $f['type'] && ! in_array( $v, $f['options'], true ) ) {
				/* translators: %s: field label */
				return new WP_Error( 'fields', sprintf( __( 'Choose an option for “%s”.', 'yalla-lms' ), $f['label'] ) );
			}
			if ( '' === $v && $f['required'] ) {
				/* translators: %s: field label */
				return new WP_Error( 'fields', sprintf( __( 'Fill in “%s” to start.', 'yalla-lms' ), $f['label'] ) );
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
	 * An exam open/close time for students. Settings › Exams › Start and end dates use:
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
		$mode = 'Student’s time zone' === (string) yalla_lms()->settings()->get( 'exams.start_and_end_dates_use', 'Site time zone' ) ? 'student' : 'site';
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
			'yalla-lms/v1',
			'/exam/rate',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'rate' ),
			)
		);
	}

	/** End-of-exam rating: 1–5 stars and an optional comment, once per attempt. */
	public function rate( WP_REST_Request $r ) {
		global $wpdb;
		$a = Attempts::by_token( (string) $r->get_param( 'token' ) );
		if ( ! $a || ( $a['user_id'] && get_current_user_id() !== (int) $a['user_id'] ) ) {
			return new WP_Error( 'not_found', __( 'This attempt isn’t available. Reload the page.', 'yalla-lms' ), array( 'status' => 404 ) );
		}
		if ( empty( Exam::settings( $a['exam_id'] )['rating'] ) || 'in_progress' === $a['status'] ) {
			return new WP_Error( 'off', __( 'This exam doesn’t take ratings.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		if ( null !== $a['rating'] && '' !== (string) $a['rating'] ) {
			return new WP_Error( 'done', __( 'You already rated this exam.', 'yalla-lms' ), array( 'status' => 409 ) );
		}
		$stars = (int) $r->get_param( 'stars' );
		if ( $stars < 1 || $stars > 5 ) {
			return new WP_Error( 'stars', __( 'Choose from 1 to 5 stars.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$note = mb_substr( sanitize_textarea_field( (string) $r->get_param( 'comment' ) ), 0, 2000 );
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
		do_action( 'yalla_lms_exam_rated', $a, $stars );
		return array(
			'stars'   => $stars,
			'comment' => $note,
			'summary' => self::rating_summary( (int) $a['exam_id'] ),
		);
	}

	/* ---------------------------------------------------------------- embed */

	/**
	 * [yalla_exam id="…"]: the exam itself, inside the lesson or page (the exam page in a frame).
	 * Settings › Exams › Scroll to exam on start moves the page to it on start.
	 */
	public static function embed( $id ) {
		$src           = add_query_arg( 'yl_embed', '1', get_permalink( $id ) );
		$box           = 'yl-exam-embed-' . (int) $id . '-' . wp_rand( 100, 999 );
		$out           = '<div class="yl-exam-embed" id="' . esc_attr( $box ) . '" style="margin:1.5em 0"><iframe src="' . esc_url( $src ) . '" title="' . esc_attr( get_the_title( $id ) ) . '" loading="lazy" allow="fullscreen" allowfullscreen style="display:block;width:100%;min-height:560px;border:0;border-radius:16px" data-yl-exam-frame data-scroll="' . ( yalla_lms()->settings()->get( 'exams.scroll_to_exam_on_start', true ) ? '1' : '0' ) . '"></iframe></div>';
		static $script = false;
		if ( ! $script ) {
			$script = true;
			// Sizes the frame to the exam and, on start, brings it into view and focuses it.
			$out .= "<script>(function(){if(window.ylExamEmbed)return;window.ylExamEmbed=1;window.addEventListener('message',function(e){if(e.origin!==window.location.origin||!e.data||e.data.yl!=='exam')return;document.querySelectorAll('iframe[data-yl-exam-frame]').forEach(function(f){if(f.contentWindow!==e.source)return;if(e.data.h){var h=Math.max(420,Math.min(20000,parseInt(e.data.h,10)||0));if(Math.abs(f.offsetHeight-h)>4)f.style.height=h+'px';}if(e.data.started&&f.getAttribute('data-scroll')==='1'){f.scrollIntoView({behavior:'smooth',block:'start'});f.setAttribute('data-started','1');}});});})();</script>";
		}
		return $out;
	}
}
