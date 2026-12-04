<?php
/**
 * The settings registry: every per-exam setting and every general setting,
 * described once, so the screens, the sanitizer, the importer and the
 * other packages read the same list.
 *
 * A field:
 *
 *     'key' => array(
 *         'type'    => 'toggle',              // See Sanitizer::TYPES.
 *         'default' => false,
 *         'tab'     => 'settings',            // Filled in from the file it is in.
 *         'group'   => __( 'Timing', … ),     // Box on the screen.
 *         'label'   => __( '…', … ),
 *         'help'    => __( '…', … ),          // Optional.
 *         'options' => array( value => label ),// select, seg, checks, order.
 *         'show_if' => array( 'other_key' => value ), // Shown only when another field has a value.
 *         'min', 'max', 'step', 'unit',       // number.
 *         'fields'  => array( col => type ),  // list rows.
 *         'owner'   => 'WP3',                 // Package that implements the behaviour.
 *         'addon'   => 'flashcards',          // Feature it belongs to (optional).
 *         'core'    => true,                  // Read by the engine; default in Exam::core_defaults().
 *         'secret'  => true,                  // Never sent to the browser.
 *     )
 *
 * Packages add or change fields with the filters yalla_exams_exam_settings,
 * yalla_exams_general_settings, yalla_exams_exam_tabs and yalla_exams_general_tabs.
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Registry {

	/** @var array|null */
	private static $exam = null;

	/** @var array|null */
	private static $general = null;

	/** Per-exam tabs: id => label, icon, file. */
	public static function exam_tabs() {
		$tabs = array(
			'general'      => array( __( 'General', 'yalla-exams' ), 'file-text', 'general' ),
			'styles'       => array( __( 'Styles', 'yalla-exams' ), 'palette', 'styles' ),
			'settings'     => array( __( 'Settings', 'yalla-exams' ), 'sliders-horizontal', 'settings' ),
			'results'      => array( __( 'Results', 'yalla-exams' ), 'trophy', 'results' ),
			'limitations'  => array( __( 'Limitations', 'yalla-exams' ), 'lock', 'limitations' ),
			'user_data'    => array( __( 'User data', 'yalla-exams' ), 'user', 'user-data' ),
			'email'        => array( __( 'Email and certificate', 'yalla-exams' ), 'mail', 'email' ),
			'integrations' => array( __( 'Integrations', 'yalla-exams' ), 'plug', 'integrations' ),
		);
		/**
		 * Tabs of an exam's settings.
		 *
		 * @param array $tabs id => array( label, icon, file under includes/settings/exam/ ).
		 */
		return apply_filters( 'yalla_exams_exam_tabs', $tabs );
	}

	/** General settings tabs: id => label, icon, file. */
	public static function general_tabs() {
		$tabs = array(
			'general'          => array( __( 'General', 'yalla-exams' ), 'settings', 'general' ),
			'integrations'     => array( __( 'Integrations', 'yalla-exams' ), 'plug', 'integrations' ),
			'shortcodes'       => array( __( 'Shortcodes', 'yalla-exams' ), 'copy', 'shortcodes' ),
			'extra_shortcodes' => array( __( 'Extra shortcodes', 'yalla-exams' ), 'layers', 'extra-shortcodes' ),
			'variables'        => array( __( 'Message variables', 'yalla-exams' ), 'hash', 'variables' ),
			'texts'            => array( __( 'Texts', 'yalla-exams' ), 'type', 'texts' ),
			'fields_texts'     => array( __( 'Form texts', 'yalla-exams' ), 'text-cursor-input', 'fields-texts' ),
			'report'           => array( __( 'Result details', 'yalla-exams' ), 'list-checks', 'report' ),
			'export'           => array( __( 'Export', 'yalla-exams' ), 'download', 'export' ),
			'ordering'         => array( __( 'Ordering', 'yalla-exams' ), 'arrow-up-down', 'ordering' ),
		);
		/**
		 * Tabs of the general settings.
		 *
		 * @param array $tabs id => array( label, icon, file under includes/settings/general/ ).
		 */
		return apply_filters( 'yalla_exams_general_tabs', $tabs );
	}

	/** Every per-exam setting: key => field. */
	public static function exam_fields() {
		if ( null === self::$exam || ! did_action( 'init' ) ) {
			$core = Exam::core_defaults();
			$out  = self::load( 'exam', self::exam_tabs() );
			foreach ( $out as $k => $f ) {
				if ( array_key_exists( $k, $core ) ) {
					$out[ $k ]['default'] = $core[ $k ];
					$out[ $k ]['core']    = true;
				}
			}
			/**
			 * Every per-exam setting.
			 *
			 * @param array $out key => field (see Core\Registry).
			 */
			$out = self::normalize( (array) apply_filters( 'yalla_exams_exam_settings', $out ) );
			if ( ! did_action( 'init' ) ) {
				return $out;
			}
			self::$exam = $out;
		}
		return self::$exam;
	}

	/** Every general setting: key => field. */
	public static function general_fields() {
		if ( null === self::$general || ! did_action( 'init' ) ) {
			/**
			 * Every general setting.
			 *
			 * @param array $out key => field (see Core\Registry).
			 */
			$out = self::normalize( (array) apply_filters( 'yalla_exams_general_settings', self::load( 'general', self::general_tabs() ) ) );
			if ( ! did_action( 'init' ) ) {
				return $out;
			}
			self::$general = $out;
		}
		return self::$general;
	}

	/** One field, or null. */
	public static function exam_field( $key ) {
		$all = self::exam_fields();
		return isset( $all[ $key ] ) ? $all[ $key ] : null;
	}

	/** One field, or null. */
	public static function general_field( $key ) {
		$all = self::general_fields();
		return isset( $all[ $key ] ) ? $all[ $key ] : null;
	}

	/** Defaults of the registry's per-exam settings (core ones included). */
	public static function exam_defaults() {
		return wp_list_pluck( self::exam_fields(), 'default' );
	}

	/** Defaults of the general settings. */
	public static function general_defaults() {
		return wp_list_pluck( self::general_fields(), 'default' );
	}

	/** Fields of one tab, grouped: group label => key => field. */
	public static function grouped( array $fields, $tab ) {
		$out = array();
		foreach ( $fields as $k => $f ) {
			if ( $tab === $f['tab'] ) {
				$out[ (string) $f['group'] ][ $k ] = $f;
			}
		}
		return $out;
	}

	/**
	 * Fields as the browser may see them: no secret values, plain arrays.
	 *
	 * @param array $fields key => field.
	 * @return array
	 */
	public static function for_js( array $fields ) {
		$out = array();
		foreach ( $fields as $k => $f ) {
			if ( ! empty( $f['secret'] ) ) {
				$f['default'] = '';
			}
			$out[ $k ] = $f;
		}
		return $out;
	}

	/**
	 * Quiz Maker → our names, for the importer.
	 *
	 * @return array{exam:array,general:array,values:array}
	 */
	public static function qm_map() {
		static $map = null;
		if ( null === $map ) {
			$map = include YALLA_EXAMS_DIR . 'includes/settings/qm-map.php';
			/**
			 * The importer's setting names map.
			 *
			 * @param array $map exam, general and values.
			 */
			$map = (array) apply_filters( 'yalla_exams_qm_map', is_array( $map ) ? $map : array() );
		}
		return $map;
	}

	/** Forgets the lists (after a filter was added late). */
	public static function flush() {
		self::$exam    = null;
		self::$general = null;
	}

	/* ------------------------------------------------------------- loading */

	private static function load( $kind, array $tabs ) {
		$out = array();
		foreach ( $tabs as $id => $t ) {
			$file = YALLA_EXAMS_DIR . 'includes/settings/' . $kind . '/' . sanitize_file_name( (string) ( $t[2] ?? $id ) ) . '.php';
			if ( ! is_readable( $file ) ) {
				continue;
			}
			$rows = include $file;
			foreach ( is_array( $rows ) ? $rows : array() as $k => $f ) {
				$f['tab']  = $id;
				$out[ $k ] = $f;
			}
		}
		return $out;
	}

	private static function normalize( array $fields ) {
		$base = array(
			'type'    => 'text',
			'default' => '',
			'tab'     => 'general',
			'group'   => '',
			'label'   => '',
			'help'    => '',
			'options' => array(),
			'show_if' => array(),
			'owner'   => '',
		);
		foreach ( $fields as $k => $f ) {
			$fields[ $k ] = array_merge( $base, is_array( $f ) ? $f : array() );
			if ( '' === $fields[ $k ]['label'] ) {
				$fields[ $k ]['label'] = ucfirst( str_replace( '_', ' ', (string) $k ) );
			}
		}
		return $fields;
	}
}
