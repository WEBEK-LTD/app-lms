<?php
/**
 * Lesson and assignment settings.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

defined( 'ABSPATH' ) || exit;

final class Lesson {

	const META            = '_yl_lesson';
	const ASSIGNMENT_META = '_yl_assignment';

	public static function defaults() {
		return array(
			'video'       => array(),
			'attachments' => array(),   // Exercise files (attachment ids).
			'preview'     => false,     // Guests can watch without enrolling.
			// Content drip (used according to the course's drip type).
			'drip_days'   => 0,         // Available N days after enrolment.
			'drip_date'   => '',        // Unlock date (site time, Y-m-d H:i).
			'drip_after'  => array(),   // Items to finish first: [ "lesson:12", "exam:4" ].
		);
	}

	public static function settings( $id ) {
		$saved = get_post_meta( $id, self::META, true );
		$s     = array_merge( self::defaults(), is_array( $saved ) ? $saved : array() );
		if ( ! is_array( $s['video'] ) ) {
			$s['video'] = array();
		}
		return $s;
	}

	public static function save_settings( $id, array $input ) {
		$s = self::settings( $id );
		if ( isset( $input['video'] ) ) {
			$s['video'] = Video::sanitize( (array) $input['video'] );
		}
		if ( isset( $input['attachments'] ) ) {
			$s['attachments'] = array_values( array_filter( array_map( 'absint', (array) $input['attachments'] ) ) );
		}
		if ( isset( $input['preview'] ) ) {
			$s['preview'] = (bool) $input['preview'];
		}
		$s = array_merge( $s, self::drip_input( $input, $s ) );
		update_post_meta( $id, self::META, $s );
		// Flat flag so themes can list free lessons with a meta query.
		if ( $s['preview'] ) {
			update_post_meta( $id, '_yl_preview', 1 );
		} else {
			delete_post_meta( $id, '_yl_preview' );
		}
		return $s;
	}

	/** Drip fields shared by lessons and assignments. */
	public static function drip_input( array $input, array $s ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the same signature as the other kinds' inputs.
		$out = array();
		if ( isset( $input['drip_days'] ) ) {
			$out['drip_days'] = max( 0, (int) $input['drip_days'] );
		}
		if ( isset( $input['drip_date'] ) ) {
			$t                = strtotime( str_replace( 'T', ' ', (string) $input['drip_date'] ) );
			$out['drip_date'] = $t ? gmdate( 'Y-m-d H:i', $t ) : '';
		}
		if ( isset( $input['drip_after'] ) ) {
			$out['drip_after'] = array_values(
				array_filter(
					array_map(
						function ( $k ) {
							return preg_match( '/^(lesson|exam|assignment):\d+$/', (string) $k ) ? (string) $k : '';
						},
						(array) $input['drip_after']
					)
				)
			);
		}
		return $out;
	}

	/* -------------------------------------------------------------- assignments */

	public static function assignment_defaults() {
		return array(
			'attachments'         => array(),
			'time_value'          => 0,          // 0 = no time limit.
			'time_unit'           => 'days',     // weeks | days | hours.
			'deadline_from_start' => false,  // Deadline counts from when the student opens it.
			'total_points'        => 10,
			'pass_points'         => 5,
			'upload_limit'        => 1,          // Files per submission; 0 = no uploads (text only).
			'max_file_mb'         => 20,
			'resubmit'            => false,
			'resubmit_max'        => 1,
			'drip_days'           => 0,
			'drip_date'           => '',
			'drip_after'          => array(),
		);
	}

	public static function assignment( $id ) {
		$saved = get_post_meta( $id, self::ASSIGNMENT_META, true );
		return array_merge( self::assignment_defaults(), is_array( $saved ) ? $saved : array() );
	}

	/** @return array|\WP_Error */
	public static function save_assignment( $id, array $input ) {
		$s = self::assignment( $id );
		foreach ( array( 'time_value', 'total_points', 'pass_points', 'upload_limit', 'max_file_mb', 'resubmit_max' ) as $k ) {
			if ( isset( $input[ $k ] ) ) {
				$s[ $k ] = max( 0, (int) $input[ $k ] );
			}
		}
		if ( isset( $input['time_unit'] ) ) {
			$s['time_unit'] = in_array( $input['time_unit'], array( 'weeks', 'days', 'hours' ), true ) ? $input['time_unit'] : 'days';
		}
		foreach ( array( 'deadline_from_start', 'resubmit' ) as $k ) {
			if ( isset( $input[ $k ] ) ) {
				$s[ $k ] = (bool) $input[ $k ];
			}
		}
		if ( isset( $input['attachments'] ) ) {
			$s['attachments'] = array_values( array_filter( array_map( 'absint', (array) $input['attachments'] ) ) );
		}
		$s                 = array_merge( $s, self::drip_input( $input, $s ) );
		$s['resubmit_max'] = max( 1, min( 20, $s['resubmit_max'] ) );
		if ( $s['total_points'] < 1 ) {
			return new \WP_Error( 'total_points', __( 'Total points has to be at least 1.', 'yalla-lms' ), array( 'field' => 'total_points' ) );
		}
		if ( $s['pass_points'] > $s['total_points'] ) {
			return new \WP_Error( 'pass_points', __( 'Minimum pass points can’t be more than the total points.', 'yalla-lms' ), array( 'field' => 'pass_points' ) );
		}
		update_post_meta( $id, self::ASSIGNMENT_META, $s );
		return $s;
	}
}
