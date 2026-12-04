<?php
/**
 * Maps YallaExams\Sub\Class_Name to includes/sub/class-class-name.php.
 *
 * It also answers for Yalla LMS's own exam classes (YallaLMS\Exams\*) while
 * Yalla Exams runs: those names become aliases of the facades in
 * includes/lms/compat/, so the rest of Yalla LMS (gradebook, certificates,
 * the Yallapp app adapter, the student dashboard…) works on this plugin's
 * engine and its storage, never on Yalla LMS's old copy.
 *
 * @package YallaExams
 */

namespace YallaExams;

defined( 'ABSPATH' ) || exit;

final class Autoloader {

	/** Yalla LMS's exam namespace. */
	const LMS_EXAMS = 'YallaLMS\\Exams\\';

	public static function register() {
		spl_autoload_register( array( __CLASS__, 'load' ) );
		// First in line, so Yalla LMS's autoloader is never asked for its exam classes.
		spl_autoload_register( array( __CLASS__, 'alias_lms' ), true, true );
	}

	/**
	 * Loads a YallaExams class.
	 *
	 * @param string $class_name Class.
	 */
	public static function load( $class_name ) {
		if ( 0 !== strpos( $class_name, __NAMESPACE__ . '\\' ) ) {
			return;
		}
		$parts = explode( '\\', substr( $class_name, strlen( __NAMESPACE__ ) + 1 ) );
		$name  = array_pop( $parts );
		$dir   = $parts ? strtolower( implode( '/', $parts ) ) . '/' : '';
		$file  = YALLA_EXAMS_DIR . 'includes/' . $dir . 'class-' . strtolower( str_replace( '_', '-', $name ) ) . '.php';
		if ( is_readable( $file ) ) {
			require_once $file;
		}
	}

	/**
	 * YallaLMS\Exams\Exam (and the other exam classes Yalla LMS uses) as an alias of
	 * YallaExams\Lms\Compat\Exam. A name with no facade falls through to Yalla LMS.
	 *
	 * @param string $class_name Class.
	 */
	public static function alias_lms( $class_name ) {
		if ( 0 !== strpos( $class_name, self::LMS_EXAMS ) ) {
			return;
		}
		$short  = substr( $class_name, strlen( self::LMS_EXAMS ) );
		$facade = __NAMESPACE__ . '\\Lms\\Compat\\' . $short;
		if ( '' !== $short && false === strpos( $short, '\\' ) && class_exists( $facade ) ) {
			class_alias( $facade, $class_name );
		}
	}
}
