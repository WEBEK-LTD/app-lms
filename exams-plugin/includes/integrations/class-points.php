<?php
/**
 * Points for exam results in GamiPress and myCred.
 *
 * Per exam (Integrations tab), for each plugin:
 * - points by score range: rows of { min %, max %, points, award | deduct };
 * - points per answer: points for each right answer and for each wrong
 *   answer (a negative number takes points away), in their own point type;
 * - "only when passed".
 *
 * Also GamiPress events (finish / pass / fail any exam or a chosen exam) for
 * its achievements and ranks, and a myCred hook ("Yalla Exams") that gives
 * points for finishing and passing exams. Everything runs only while the
 * plugin is active; points are given once per attempt.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use YallaExams\Core\Settings;
use YallaExams\Models\Attempt;

defined( 'ABSPATH' ) || exit;

final class Points {

	const MARK = 'points_given';

	public function register() {
		add_action( 'yalla_exams_result', array( $this, 'on_result' ), 40 );
		if ( self::gamipress() ) {
			add_filter( 'gamipress_activity_triggers', array( $this, 'gp_triggers' ) );
			add_filter( 'gamipress_specific_activity_triggers', array( $this, 'gp_specific' ) );
			add_filter( 'gamipress_specific_activity_trigger_label', array( $this, 'gp_specific_labels' ) );
			add_filter( 'gamipress_trigger_get_user_id', array( $this, 'gp_user' ), 10, 3 );
			add_filter( 'gamipress_specific_trigger_get_id', array( $this, 'gp_specific_id' ), 10, 3 );
		}
		add_filter( 'mycred_setup_hooks', array( $this, 'mycred_hook' ), 10, 2 );
	}

	public static function gamipress() {
		return function_exists( 'gamipress_award_points_to_user' );
	}

	public static function mycred() {
		return function_exists( 'mycred_add' );
	}

	/** GamiPress point types: slug => name. */
	public static function gp_types() {
		$out = array();
		if ( function_exists( 'gamipress_get_points_types' ) ) {
			foreach ( (array) gamipress_get_points_types() as $slug => $t ) {
				$out[ (string) $slug ] = is_array( $t ) && ! empty( $t['plural_name'] ) ? (string) $t['plural_name'] : (string) $slug;
			}
		}
		return $out;
	}

	/** myCred point types: key => name. */
	public static function mc_types() {
		$out = array();
		if ( function_exists( 'mycred_get_types' ) ) {
			foreach ( (array) mycred_get_types() as $k => $n ) {
				$out[ (string) $k ] = wp_strip_all_tags( (string) $n );
			}
		}
		return $out;
	}

	/**
	 * What one result earns: a list of { points (signed), type, why }.
	 *
	 * @param string $p Prefix: gamipress | mycred.
	 * @param array  $s Exam settings.
	 * @param array  $r Result::of().
	 * @return array[]
	 */
	public static function plan( $p, array $s, array $r ) {
		$k = self::keys( $p );
		if ( ! empty( $s[ $k['pass'] ] ) && ! $r['passed'] ) {
			return array();
		}
		$out = array();
		if ( ! empty( $s[ $k['range_on'] ] ) ) {
			foreach ( Result::in_range( (array) ( $s[ $k['range'] ] ?? array() ), $r['percent'] ) as $row ) {
				$pts = abs( (float) ( $row['points'] ?? 0 ) );
				if ( $pts > 0 ) {
					$out[] = array(
						'points' => ! empty( $row['deduct'] ) || 'deduct' === ( $row['action'] ?? 'award' ) ? -$pts : $pts,
						'type'   => (string) ( $s[ $k['type'] ] ?? '' ),
						/* translators: 1: lowest percent 2: highest percent */
						'why'    => sprintf( __( 'Score between %1$s%% and %2$s%%', 'yalla-exams' ), (float) $row['min'] + 0, (float) $row['max'] + 0 ),
					);
				}
			}
		}
		if ( ! empty( $s[ $k['answer_on'] ] ) ) {
			$pts = (float) ( $s[ $k['right'] ] ?? 0 ) * $r['correct'] + (float) ( $s[ $k['wrong'] ] ?? 0 ) * $r['wrong'];
			if ( 0.0 !== (float) $pts ) {
				/* translators: 1: right answers 2: wrong answers */
				$why   = sprintf( __( '%1$d right and %2$d wrong answers', 'yalla-exams' ), $r['correct'], $r['wrong'] );
				$out[] = array(
					'points' => $pts,
					'type'   => (string) ( $s[ $k['answer_type'] ] ?? '' ),
					'why'    => $why,
				);
			}
		}
		return $out;
	}

	/** The per-exam keys of a plugin. */
	public static function keys( $p ) {
		if ( 'mycred' === $p ) {
			return array(
				'range_on'    => 'mycred_points_awards_deduct_on',
				'range'       => 'mycred_interval_points',
				'type'        => 'mycred_point_type',
				'pass'        => 'mycred_pass_score',
				'answer_on'   => 'mycred_points_per_answer',
				'right'       => 'mycred_points_for_each_correct_answer',
				'wrong'       => 'mycred_points_for_each_incorrect_answer',
				'answer_type' => 'mycred_point_type_each_answer',
			);
		}
		return array(
			'range_on'    => 'gamipress_points_awards_deduct_on',
			'range'       => 'gamipress_interval_points',
			'type'        => 'gamipress_point_type',
			'pass'        => 'gamipress_pass_score',
			'answer_on'   => 'points_per_answer_on',
			'right'       => 'exam_points_for_each_correct_answer',
			'wrong'       => 'exam_points_for_each_incorrect_answer',
			'answer_type' => 'gamipress_point_type_each_answer',
		);
	}

	/** yalla_exams_result: gives the points (once per attempt) and fires the GamiPress events. */
	public function on_result( $a ) {
		if ( ! is_array( $a ) || empty( $a['user_id'] ) || empty( $a['id'] ) ) {
			return;
		}
		$uid   = (int) $a['user_id'];
		$exam  = (int) $a['exam_id'];
		$extra = Attempt::extra( $a );
		if ( ! empty( $extra[ self::MARK ] ) ) {
			return;
		}
		$s    = Settings::exam( $exam );
		$r    = Result::of( $a );
		$done = false;
		if ( self::gamipress() ) {
			foreach ( self::plan( 'gamipress', $s, $r ) as $row ) {
				$type = '' !== $row['type'] ? $row['type'] : (string) key( self::gp_types() );
				$args = array(
					'reason'   => $row['why'],
					'log_type' => 'points_award',
				);
				if ( $row['points'] < 0 && function_exists( 'gamipress_deduct_points_to_user' ) ) {
					gamipress_deduct_points_to_user( $uid, (int) round( -$row['points'] ), $type, $args );
				} else {
					gamipress_award_points_to_user( $uid, (int) round( $row['points'] ), $type, $args );
				}
				$done = true;
			}
			do_action( 'yalla_exams_gp_finish', $uid, $exam, (int) $a['id'] ); // phpcs:ignore WordPress.NamingConventions.ValidHookName -- GamiPress trigger names.
			do_action( 'yalla_exams_gp_finish_specific', $uid, $exam, (int) $a['id'] );
			if ( $r['passed'] ) {
				do_action( 'yalla_exams_gp_pass', $uid, $exam, (int) $a['id'] );
				do_action( 'yalla_exams_gp_pass_specific', $uid, $exam, (int) $a['id'] );
			} else {
				do_action( 'yalla_exams_gp_fail', $uid, $exam, (int) $a['id'] );
				do_action( 'yalla_exams_gp_fail_specific', $uid, $exam, (int) $a['id'] );
			}
		}
		if ( self::mycred() ) {
			foreach ( self::plan( 'mycred', $s, $r ) as $row ) {
				$type = '' !== $row['type'] ? $row['type'] : ( defined( 'MYCRED_DEFAULT_TYPE_KEY' ) ? MYCRED_DEFAULT_TYPE_KEY : 'mycred_default' );
				/* translators: 1: why 2: exam */
				mycred_add( 'yalla_exams_points', $uid, $row['points'], sprintf( __( '%1$s in “%2$s”', 'yalla-exams' ), $row['why'], $r['exam'] ), $exam, array( 'ref_type' => 'post' ), $type );
				$done = true;
			}
			/**
			 * A result for the myCred hook (Yalla Exams): finish and pass points.
			 *
			 * @param int  $uid    User.
			 * @param int  $exam   Exam.
			 * @param bool $passed Passed.
			 */
			do_action( 'yalla_exams_mycred_result', $uid, $exam, $r['passed'] );
		}
		if ( $done || self::gamipress() || self::mycred() ) {
			Attempt::set_extra( (int) $a['id'], array( self::MARK => time() ) );
		}
	}

	/* ------------------------------------------------------------- GamiPress */

	public static function gp_list() {
		return array(
			'yalla_exams_gp_finish'          => __( 'Finish any exam', 'yalla-exams' ),
			'yalla_exams_gp_finish_specific' => __( 'Finish a specific exam', 'yalla-exams' ),
			'yalla_exams_gp_pass'            => __( 'Pass any exam', 'yalla-exams' ),
			'yalla_exams_gp_pass_specific'   => __( 'Pass a specific exam', 'yalla-exams' ),
			'yalla_exams_gp_fail'            => __( 'Fail any exam', 'yalla-exams' ),
			'yalla_exams_gp_fail_specific'   => __( 'Fail a specific exam', 'yalla-exams' ),
		);
	}

	public function gp_triggers( $triggers ) {
		$triggers[ __( 'Yalla Exams', 'yalla-exams' ) ] = self::gp_list();
		return $triggers;
	}

	public function gp_specific( $triggers ) {
		foreach ( array_keys( self::gp_list() ) as $t ) {
			if ( '_specific' === substr( $t, -9 ) ) {
				$triggers[ $t ] = array( 'yl_exam' );
			}
		}
		return $triggers;
	}

	public function gp_specific_labels( $labels ) {
		/* translators: %s: exam title */
		$labels['yalla_exams_gp_finish_specific'] = __( 'Finish the exam %s', 'yalla-exams' );
		/* translators: %s: exam title */
		$labels['yalla_exams_gp_pass_specific'] = __( 'Pass the exam %s', 'yalla-exams' );
		/* translators: %s: exam title */
		$labels['yalla_exams_gp_fail_specific'] = __( 'Fail the exam %s', 'yalla-exams' );
		return $labels;
	}

	public function gp_user( $user_id, $trigger, $args ) {
		return isset( self::gp_list()[ $trigger ] ) && isset( $args[0] ) ? (int) $args[0] : $user_id;
	}

	public function gp_specific_id( $specific_id, $trigger, $args ) {
		return isset( self::gp_list()[ $trigger ] ) && isset( $args[1] ) ? (int) $args[1] : $specific_id;
	}

	/* ---------------------------------------------------------------- myCred */

	public function mycred_hook( $installed, $point_type = '' ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the filter's arguments.
		if ( ! class_exists( '\\myCRED_Hook' ) ) {
			return $installed;
		}
		require_once __DIR__ . '/mycred/class-hook.php';
		$installed['yalla_exams'] = array(
			'title'       => __( 'Yalla Exams', 'yalla-exams' ),
			'description' => __( 'Points for finishing and for passing exams. Points per exam, by score range or per answer, are set on each exam.', 'yalla-exams' ),
			'callback'    => array( 'YallaExams\\Integrations\\Mycred\\Hook' ),
		);
		return $installed;
	}
}
