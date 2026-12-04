<?php
/**
 * The general settings (one option, yalla_exams_settings, flat keys) and
 * the reader for an exam's settings.
 *
 *     Settings::get( 'default_question_type' );   // General setting, or its default.
 *     Settings::enabled( 'allow_html_in_answers' );
 *     Settings::exam( $exam_id );                 // Every setting of an exam.
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

use WP_Error;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Settings {

	const OPTION = 'yalla_exams_settings';

	/** Shown in place of a saved secret. */
	const MASK = '••••••••';

	/**
	 * Settings Yalla LMS reads too (its own key): with Yalla LMS they are read
	 * from there and saved to both, so the two screens agree.
	 */
	const LMS_SHARED = array(
		'verify_identity_by_whatsapp_before_proctored_exams' => 'exams.verify_identity_by_whatsapp_before_proctored_exams',
	);

	/** @var array|null */
	private static $stored = null;

	/** @var array<int,array> */
	private static $exams = array();

	/** Saved values (without defaults). */
	public static function stored() {
		if ( null === self::$stored ) {
			$v            = get_option( self::OPTION, array() );
			self::$stored = is_array( $v ) ? $v : array();
		}
		return self::$stored;
	}

	/**
	 * A general setting: saved value, else the registry default, else $fallback.
	 *
	 * @param string $key      Our key (see includes/settings/general/).
	 * @param mixed  $fallback For keys the registry doesn't know.
	 * @return mixed
	 */
	public static function get( $key, $fallback = null ) {
		$key = (string) $key;
		if ( isset( self::LMS_SHARED[ $key ] ) && Lms::active() ) {
			$v = Lms::setting( self::LMS_SHARED[ $key ], null );
		} else {
			$s = self::stored();
			if ( array_key_exists( $key, $s ) ) {
				$v = $s[ $key ];
			} else {
				$f = Registry::general_field( $key );
				$v = $f ? $f['default'] : $fallback;
			}
		}
		/**
		 * A general setting's value.
		 *
		 * @param mixed  $v   Value.
		 * @param string $key Key.
		 */
		return apply_filters( 'yalla_exams_setting', $v, $key );
	}

	public static function enabled( $key ) {
		return (bool) self::get( $key, false );
	}

	/** Is $option ticked in a checks setting? */
	public static function has( $key, $option ) {
		return in_array( (string) $option, array_map( 'strval', (array) self::get( $key, array() ) ), true );
	}

	/** Every general setting with its value (secrets included: server side only). */
	public static function all() {
		$out = array();
		foreach ( Registry::general_fields() as $k => $f ) {
			$out[ $k ] = self::get( $k, $f['default'] );
		}
		return $out;
	}

	/** Values for the settings screen: secrets masked. */
	public static function for_screen() {
		$out = self::all();
		foreach ( Registry::general_fields() as $k => $f ) {
			if ( ! empty( $f['secret'] ) ) {
				$out[ $k ] = '' !== (string) $out[ $k ] ? self::MASK : '';
			}
		}
		return $out;
	}

	/**
	 * Saves general settings. Keys the registry doesn't know are ignored; a
	 * secret sent back masked (or empty, when $keep_empty_secrets) keeps its value.
	 *
	 * @param array $in Key => value.
	 * @return true|WP_Error
	 */
	public static function save( array $in ) {
		$fields = Registry::general_fields();
		$stored = self::stored();
		$lms    = array();
		foreach ( $in as $k => $v ) {
			if ( ! isset( $fields[ $k ] ) || 'note' === $fields[ $k ]['type'] ) {
				continue;
			}
			if ( ! empty( $fields[ $k ]['secret'] ) && self::MASK === (string) $v ) {
				continue;
			}
			$clean = Sanitizer::field( $fields[ $k ], $v );
			if ( is_wp_error( $clean ) ) {
				$clean->add_data( array( 'field' => $k ) );
				return $clean;
			}
			$stored[ $k ] = $clean;
			if ( isset( self::LMS_SHARED[ $k ] ) ) {
				$lms[ self::LMS_SHARED[ $k ] ] = $clean;
			}
		}
		/**
		 * General settings about to be saved.
		 *
		 * @param array $stored Every saved value.
		 * @param array $in     What was sent.
		 */
		$stored = apply_filters( 'yalla_exams_save_general_settings', $stored, $in );
		if ( is_wp_error( $stored ) ) {
			return $stored;
		}
		update_option( self::OPTION, $stored, true );
		self::$stored = null;
		if ( $lms ) {
			Lms::update_settings( $lms );
		}
		/**
		 * General settings were saved.
		 *
		 * @param array $stored Every saved value.
		 */
		do_action( 'yalla_exams_general_settings_saved', $stored );
		return true;
	}

	/** Forgets what was read (after another request may have changed it). */
	public static function reset() {
		self::$stored = null;
		self::$exams  = array();
	}

	/** A stored label value in the site's language (values such as 'Site time zone'). */
	public static function t( $text ) {
		return is_string( $text ) ? translate( $text, 'yalla-exams' ) : $text; // phpcs:ignore WordPress.WP.I18n.LowLevelTranslationFunction,WordPress.WP.I18n.NonSingularStringLiteralText -- option labels from the registry, written with __() there.
	}

	/* -------------------------------------------------------------- exams */

	/** Every setting of an exam (defaults with what was saved over them). */
	public static function exam( $exam_id ) {
		$exam_id = (int) $exam_id;
		if ( ! isset( self::$exams[ $exam_id ] ) ) {
			/**
			 * An exam's settings, as read.
			 *
			 * @param array $s       Settings.
			 * @param int   $exam_id Exam.
			 */
			self::$exams[ $exam_id ] = apply_filters( 'yalla_exams_exam_settings_values', Exam::settings( $exam_id ), $exam_id );
		}
		return self::$exams[ $exam_id ];
	}

	/** One setting of an exam. */
	public static function exam_value( $exam_id, $key, $fallback = null ) {
		$s = self::exam( $exam_id );
		return array_key_exists( $key, $s ) ? $s[ $key ] : $fallback;
	}

	/** Forgets an exam's cached settings (after a save). */
	public static function flush( $exam_id = 0 ) {
		if ( $exam_id ) {
			unset( self::$exams[ (int) $exam_id ] );
		} else {
			self::$exams = array();
		}
	}

	/**
	 * The site's starting point for new exams (Settings › General), on top of
	 * the registry defaults: key => value.
	 */
	public static function new_exam_defaults() {
		$v = self::get( 'new_exam_defaults', array() );
		/**
		 * Starting values of new exams.
		 *
		 * @param array $v Key => value.
		 */
		return (array) apply_filters( 'yalla_exams_new_exam_defaults', is_array( $v ) ? $v : array() );
	}
}
