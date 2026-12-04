<?php
/**
 * Everything this plugin asks of Yalla LMS, in one place, with what happens
 * when Yalla LMS is not there (or its licence gate is closed).
 *
 * No other file of this plugin may name a YallaLMS class: ask here, and add
 * a method here when a package needs more (WP1 owns this file).
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

defined( 'ABSPATH' ) || exit;

final class Lms {

	/** User meta with the WhatsApp number (Yalla LMS's key; this plugin uses the same one). */
	const PHONE_META = 'yalla_phone';

	/** @var bool|null */
	private static $active = null;

	/**
	 * Yalla LMS runs on this site and its gate is open (it loaded its courses).
	 * Decided once, at plugins_loaded (Yalla LMS boots at 10, this plugin at 20).
	 */
	public static function active() {
		if ( null === self::$active || ! did_action( 'plugins_loaded' ) ) {
			$on = function_exists( 'yalla_lms' ) && defined( 'YALLA_LMS_VERSION' ) && class_exists( '\\YallaLMS\\Courses\\Curriculum' );
			if ( $on ) {
				$gate = yalla_lms()->gate();
				$on   = $gate && method_exists( $gate, 'is_open' ) ? (bool) $gate->is_open() : true;
			}
			/**
			 * Whether this plugin works together with Yalla LMS.
			 *
			 * @param bool $on Yalla LMS runs and its gate is open.
			 */
			$on = (bool) apply_filters( 'yalla_exams_lms_active', $on );
			if ( ! did_action( 'plugins_loaded' ) ) {
				return $on;
			}
			self::$active = $on;
		}
		return self::$active;
	}

	/** Yalla LMS's plugin is loaded at all (also with its gate closed). */
	public static function installed() {
		return function_exists( 'yalla_lms' ) && defined( 'YALLA_LMS_VERSION' );
	}

	/**
	 * A Yalla LMS setting ("section.key"), or the fallback without Yalla LMS.
	 *
	 * @param string $key      Key, e.g. course.final_grade_calculation.
	 * @param mixed  $fallback Value without Yalla LMS.
	 * @return mixed
	 */
	public static function setting( $key, $fallback = null ) {
		if ( ! self::installed() ) {
			return $fallback;
		}
		return yalla_lms()->settings()->get( $key, $fallback );
	}

	/** The site's address without a language prefix (Yalla LMS's languages), else home_url(). */
	public static function site_home() {
		if ( self::installed() && is_callable( array( '\\YallaLMS\\I18n\\Languages', 'site_home' ) ) ) {
			return (string) \YallaLMS\I18n\Languages::site_home();
		}
		return untrailingslashit( home_url() );
	}

	/** Saves Yalla LMS settings ("section.key" => value), when it is loaded. */
	public static function update_settings( array $values ) {
		if ( self::installed() && $values ) {
			yalla_lms()->settings()->update( $values );
		}
	}

	/** Every saved Yalla LMS setting (raw option, no defaults). */
	public static function stored_settings() {
		$v = get_option( 'yalla_lms_settings', array() );
		return is_array( $v ) ? $v : array();
	}

	/** A Yalla LMS toggle. */
	public static function enabled( $key ) {
		return (bool) self::setting( $key, false );
	}

	/** Yalla LMS's label translation for a settings value (else the text). */
	public static function t( $text ) {
		return self::installed() && is_callable( array( '\\YallaLMS\\Core\\Settings', 't' ) ) ? \YallaLMS\Core\Settings::t( $text ) : (string) $text;
	}

	/* ---------------------------------------------------------------- courses */

	/** The course whose curriculum holds an exam (0 = none, or no Yalla LMS). */
	public static function course_of( $exam_id ) {
		return self::active() ? (int) \YallaLMS\Courses\Curriculum::course_of( 'exam', (int) $exam_id ) : 0;
	}

	/** A course's curriculum, topic by topic (empty without Yalla LMS). */
	public static function curriculum_tree( $course_id ) {
		return self::active() ? (array) \YallaLMS\Courses\Curriculum::tree( (int) $course_id ) : array();
	}

	/** A course's curriculum items (empty without Yalla LMS). */
	public static function curriculum_items( $course_id ) {
		return self::active() ? (array) \YallaLMS\Courses\Curriculum::items( (int) $course_id ) : array();
	}

	/** Clears Yalla LMS's curriculum cache after an exam changed. */
	public static function flush_curriculum() {
		if ( self::active() ) {
			\YallaLMS\Courses\Curriculum::flush();
		}
	}

	/** The curriculum row Yalla LMS shows for an exam (its course builder reads it). */
	public static function curriculum_item( $exam_id ) {
		$item = array(
			'type' => 'exam',
			'id'   => (int) $exam_id,
		);
		return self::active() ? apply_filters( 'yalla_lms_curriculum_item', $item, 'exam', (int) $exam_id ) : $item; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- Yalla LMS's filter.
	}

	/** May the current (or given) user edit this course? */
	public static function can_edit_course( $course_id, $user_id = 0 ) {
		return self::active() && \YallaLMS\Courses\Course::can_edit( (int) $course_id, (int) $user_id );
	}

	/** User ids of a course's team. */
	public static function course_team( $course_id ) {
		return self::active() ? (array) \YallaLMS\Courses\Course::team( (int) $course_id ) : array();
	}

	/** A student's enrolment row in a course, or null. */
	public static function enrolment( $user_id, $course_id ) {
		return self::active() ? \YallaLMS\Courses\Enrolments::get( (int) $user_id, (int) $course_id ) : null;
	}

	/** Course ids a user may edit, with these statuses: null = every course; empty without Yalla LMS. */
	public static function course_ids_for( $user_id, array $statuses ) {
		if ( ! self::active() ) {
			return array();
		}
		$ids = \YallaLMS\Courses\Course::ids_for( (int) $user_id, $statuses );
		return null === $ids ? null : array_map( 'intval', (array) $ids );
	}

	/** One setting of a course (null without Yalla LMS). */
	public static function course_setting( $course_id, $key ) {
		return self::active() ? \YallaLMS\Courses\Course::get( (int) $course_id, (string) $key ) : null;
	}

	/** Where a student continues a course (the course page without Yalla LMS's learning page). */
	public static function resume_url( $user_id, $course_id ) {
		if ( self::active() && is_callable( array( '\\YallaLMS\\Courses\\Learning', 'resume_url' ) ) ) {
			return (string) \YallaLMS\Courses\Learning::resume_url( (int) $user_id, (int) $course_id );
		}
		return (string) get_permalink( (int) $course_id );
	}

	/** The course post type (yl_course), '' without Yalla LMS. */
	public static function course_type() {
		return self::active() ? \YallaLMS\Courses\Post_Types::COURSE : '';
	}

	/** A post title in the visitor's language (Yalla LMS translations), else the title. */
	public static function title( $post ) {
		if ( self::active() && is_callable( array( '\\YallaLMS\\I18n\\Content', 'title' ) ) ) {
			return \YallaLMS\I18n\Content::title( $post );
		}
		return get_the_title( $post );
	}

	/* ------------------------------------------------------------ certificates */

	/**
	 * A person's certificate for a course or an exam: Yalla LMS's, else the one
	 * this plugin's certificates package keeps (filter yalla_exams_certificate_of).
	 *
	 * @return array|null Row with code, user_id, course_id, exam_id, issued_at…
	 */
	public static function certificate_of( $user_id, $course_or_exam_id ) {
		$row = self::active() ? \YallaLMS\Courses\Certificates::of( (int) $user_id, (int) $course_or_exam_id ) : null;
		/**
		 * A certificate for a person and a course or exam.
		 *
		 * @param array|null $row     Certificate (Yalla LMS's when it runs).
		 * @param int        $user_id Person.
		 * @param int        $id      Course or exam.
		 */
		return apply_filters( 'yalla_exams_certificate_of', $row, (int) $user_id, (int) $course_or_exam_id );
	}

	/** A certificate's public address. */
	public static function certificate_url( $code ) {
		$url = self::active() ? (string) \YallaLMS\Courses\Certificates::url( (string) $code ) : '';
		/**
		 * A certificate's address.
		 *
		 * @param string $url  Address (Yalla LMS's when it runs).
		 * @param string $code Certificate code.
		 */
		return (string) apply_filters( 'yalla_exams_certificate_url', $url, (string) $code );
	}

	/** Is a certificate row for an exam (not a course)? */
	public static function certificate_is_exam( $row ) {
		return ! empty( $row['exam_id'] ) || 'yl_exam' === get_post_type( (int) ( $row['course_id'] ?? 0 ) );
	}

	/** Certificate templates to pick from: key => label. */
	public static function certificate_templates() {
		$out = self::active() && is_callable( array( '\\YallaLMS\\Admin\\Certificates_Admin', 'templates' ) ) ? \YallaLMS\Admin\Certificates_Admin::templates() : array();
		/**
		 * Certificate templates an exam can use.
		 *
		 * @param array $out Templates.
		 */
		return apply_filters( 'yalla_exams_certificate_templates', $out );
	}

	/* --------------------------------------------------- people and security */

	/** A phone number in international digits (Yalla LMS's rules), else digits only. */
	public static function phone( $input, $country = '' ) {
		if ( self::installed() && is_callable( array( '\\YallaLMS\\Auth\\Phone', 'normalize' ) ) ) {
			return '' === (string) $country ? \YallaLMS\Auth\Phone::normalize( $input ) : \YallaLMS\Auth\Phone::normalize( $input, $country );
		}
		return preg_replace( '/\D/', '', (string) $input );
	}

	/** The visitor's address (Yalla LMS's proxy rules), else REMOTE_ADDR. */
	public static function ip() {
		if ( self::installed() && is_callable( array( '\\YallaLMS\\Protection\\Watermark', 'ip' ) ) ) {
			return (string) \YallaLMS\Protection\Watermark::ip();
		}
		$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
		return filter_var( $ip, FILTER_VALIDATE_IP ) ? $ip : '';
	}

	/** Keeps an uploaded file out of public reach (Yalla LMS's vault), when it runs. */
	public static function protect_file( $attachment_id ) {
		if ( self::active() && is_callable( array( '\\YallaLMS\\Protection\\Vault', 'protect' ) ) ) {
			\YallaLMS\Protection\Vault::protect( (int) $attachment_id );
		}
	}

	/** Yalla LMS's content protection, or null. */
	public static function protection() {
		return self::active() ? yalla_lms()->protection() : null;
	}

	/** Yalla LMS's sign-in codes (WhatsApp identity check), or null. */
	public static function auth() {
		return self::active() ? yalla_lms()->auth() : null;
	}

	/** Yalla LMS's WhatsApp sender, or null. */
	public static function waabek() {
		return self::active() ? yalla_lms()->waabek() : null;
	}

	/** Does starting this exam need the bot check (Yalla LMS › Settings › Login)? */
	public static function captcha_needed( $exam_id ) {
		$lms = self::lms_captcha() && \YallaLMS\Auth\Captcha::exam_needs_check( (int) $exam_id );
		/**
		 * Does this exam ask for a bot check? Yalla LMS answers when it has its
		 * own check set up; otherwise this plugin's Integrations module may.
		 *
		 * @param bool $needed  Needed so far.
		 * @param int  $exam_id Exam.
		 */
		return (bool) apply_filters( 'yalla_exams_captcha_needed', $lms, (int) $exam_id );
	}

	/** Loads the bot check's script (when captcha_needed()). */
	public static function captcha_enqueue() {
		if ( self::lms_captcha() ) {
			\YallaLMS\Auth\Captcha::instance()->enqueue();
			return;
		}
		/** Loads this plugin's own bot check script. */
		do_action( 'yalla_exams_captcha_enqueue' );
	}

	/** @return true|\WP_Error The bot check's answer. */
	public static function captcha_check( $token, $pass ) {
		if ( self::lms_captcha() ) {
			return \YallaLMS\Auth\Captcha::instance()->check( (string) $token, (string) $pass, 'exam' );
		}
		/**
		 * The bot check's answer when Yalla LMS has none of its own.
		 *
		 * @param true|\WP_Error $ok    Answer so far.
		 * @param string         $token Token from the page.
		 * @param string         $pass  Earlier "human pass", if any.
		 */
		return apply_filters( 'yalla_exams_captcha_check', true, (string) $token, (string) $pass );
	}

	/** Yalla LMS runs and has its own bot check set up. */
	private static function lms_captcha() {
		return self::active() && is_callable( array( '\\YallaLMS\\Auth\\Captcha', 'instance' ) ) && '' !== (string) \YallaLMS\Auth\Captcha::instance()->provider();
	}

	/* ------------------------------------------------------------------ admin */

	/** Yalla Admin's page slug ('yalla') when Yalla LMS runs. */
	public static function admin_slug() {
		return self::active() && class_exists( '\\YallaLMS\\Admin\\Yalla_Admin' ) ? \YallaLMS\Admin\Yalla_Admin::SLUG : '';
	}

	/** Yalla Admin's rows per page. */
	public static function per_page() {
		return self::active() && is_callable( array( '\\YallaLMS\\Admin\\Yalla_Admin', 'per_page' ) ) ? (int) \YallaLMS\Admin\Yalla_Admin::per_page() : 0;
	}

	/** Can this user open a Yalla Admin view (its team access)? */
	public static function can_open_view( $view ) {
		return self::active() && is_callable( array( '\\YallaLMS\\Admin\\Yalla_Admin', 'can_open' ) ) ? (bool) \YallaLMS\Admin\Yalla_Admin::can_open( $view ) : false;
	}

	/** Yalla LMS's code on this site is active right now (its licence, not this plugin's). */
	public static function licence_active() {
		if ( ! self::installed() || ! is_callable( array( yalla_lms(), 'license' ) ) ) {
			return false;
		}
		$l = yalla_lms()->license();
		return $l && method_exists( $l, 'is_active' ) && (bool) $l->is_active();
	}
}
