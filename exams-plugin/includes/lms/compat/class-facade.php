<?php
/**
 * Base of the facades that stand in for Yalla LMS's exam classes
 * (YallaLMS\Exams\*) while Yalla Exams runs. A static call goes to the first
 * class in TARGETS that has the method.
 *
 * @package YallaExams
 */

namespace YallaExams\Lms\Compat;

defined( 'ABSPATH' ) || exit;

abstract class Facade {

	/** @var string[] Classes that answer, in order. */
	const TARGETS = array();

	/**
	 * Forwards a static call.
	 *
	 * @param string $name Method.
	 * @param array  $args Arguments.
	 * @return mixed
	 */
	public static function __callStatic( $name, $args ) {
		foreach ( static::TARGETS as $class_name ) {
			if ( is_callable( array( $class_name, $name ) ) ) {
				return call_user_func_array( array( $class_name, $name ), $args );
			}
		}
		_doing_it_wrong( esc_html( static::class . '::' . $name ), esc_html__( 'This method isn’t part of Yalla Exams.', 'yalla-exams' ), '1.0.0' );
		return null;
	}

	/** Registers the package a Yalla LMS caller asked for (it is already registered). */
	public function register() {}
}
