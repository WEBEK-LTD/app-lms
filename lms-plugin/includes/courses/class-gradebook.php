<?php
/**
 * Gradebook: one final grade per student and course, built from exam results
 * and graded assignments with the weights and the letter scale in
 * Settings › Gradebook.
 *
 * - Exams: each exam's final grade (Settings › Course › Final Grade Calculation,
 *   or the exam's own rule). Exams not taken yet are left out.
 * - Assignments: the latest graded submission's points out of the total. Assignments
 *   not graded yet are left out.
 * - Final: the weighted mean of the two averages. When a course has only one kind,
 *   that kind is the whole grade.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use YallaLMS\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Gradebook {

	/** The scale shipped in schema.json: letter, from %, to %, grade points. */
	const SCALE = array(
		array( 'A+', '95', '100', '4.0' ),
		array( 'A', '90', '94', '3.7' ),
		array( 'B', '80', '89', '3.0' ),
		array( 'C', '70', '79', '2.0' ),
		array( 'D', '60', '69', '1.0' ),
		array( 'F', '0', '59', '0' ),
	);

	public function register() {
		add_filter( 'yalla_lms_certificate_facts', array( $this, 'certificate_fact' ), 20, 2 );
	}

	/* ------------------------------------------------------------- pure parts */

	/**
	 * A clean scale from stored rows: valid rows only, highest first.
	 *
	 * @param mixed $rows Rows of [ letter, from, to, points ].
	 * @return array<int,array{letter:string,from:float,to:float,points:string}>
	 */
	public static function clean_scale( $rows ) {
		$out = array();
		foreach ( is_array( $rows ) ? $rows : array() as $r ) {
			$r = array_values( (array) $r );
			if ( count( $r ) < 3 || '' === trim( (string) $r[0] ) || ! is_numeric( $r[1] ) || ! is_numeric( $r[2] ) ) {
				continue;
			}
			$out[] = array(
				'letter' => trim( (string) $r[0] ),
				'from'   => (float) $r[1],
				'to'     => (float) $r[2],
				'points' => isset( $r[3] ) ? trim( (string) $r[3] ) : '',
			);
		}
		usort(
			$out,
			function ( $a, $b ) {
				return $b['from'] <=> $a['from'];
			}
		);
		return $out;
	}

	/**
	 * The scale row for a percentage: the highest row whose "from" it reaches
	 * (so 89.5 is a B on a 80–89 / 90–94 scale), or null.
	 *
	 * @param float $percent Grade.
	 * @param array $scale   From clean_scale().
	 * @return array|null
	 */
	public static function letter( $percent, array $scale ) {
		foreach ( $scale as $row ) {
			if ( (float) $percent >= $row['from'] ) {
				return $row;
			}
		}
		return $scale ? end( $scale ) : null;
	}

	/**
	 * A weight such as "60 %", "60" or "0.6" as a number from 0 to 100.
	 *
	 * @param mixed $text Setting value.
	 * @return float
	 */
	public static function weight( $text ) {
		$n = (float) preg_replace( '/[^0-9.]/', '', (string) $text );
		if ( $n > 0 && $n <= 1 && false !== strpos( (string) $text, '.' ) ) {
			$n *= 100;
		}
		return max( 0.0, min( 100.0, $n ) );
	}

	/**
	 * The final percentage from the two averages (null = nothing of that kind).
	 *
	 * @param float|null $exams       Exams average.
	 * @param float|null $assignments Assignments average.
	 * @param float      $w_exams     Exams weight.
	 * @param float      $w_assign    Assignments weight.
	 * @return float|null
	 */
	public static function combine( $exams, $assignments, $w_exams, $w_assign ) {
		if ( null === $exams && null === $assignments ) {
			return null;
		}
		if ( null === $assignments ) {
			return round( (float) $exams, 2 );
		}
		if ( null === $exams ) {
			return round( (float) $assignments, 2 );
		}
		$total = $w_exams + $w_assign;
		if ( $total <= 0 ) {
			return round( ( $exams + $assignments ) / 2, 2 );
		}
		return round( ( $exams * $w_exams + $assignments * $w_assign ) / $total, 2 );
	}

	/** Mean of a list of numbers, or null. */
	private static function mean( array $n ) {
		return $n ? round( array_sum( $n ) / count( $n ), 2 ) : null;
	}

	/* ---------------------------------------------------------------- reading */

	/** The site's scale (Settings › Gradebook › Grade Scale). */
	public static function scale() {
		$rows  = yalla_lms()->settings()->get( 'gradebook.grade_scale', self::SCALE );
		$scale = self::clean_scale( $rows );
		return $scale ? $scale : self::clean_scale( self::SCALE );
	}

	/** Weights: [ exams, assignments ]. */
	public static function weights() {
		$s = yalla_lms()->settings();
		return array( self::weight( $s->get( 'gradebook.weights_a', '60' ) ), self::weight( $s->get( 'gradebook.weights_b', '40' ) ) );
	}

	/**
	 * One student's grade in one course.
	 *
	 * @param int $user_id   Student.
	 * @param int $course_id Course.
	 * @return array{exams:?float,assignments:?float,final:?float,letter:string,points:string,exam_count:int,exam_done:int,assignment_count:int,assignment_done:int}
	 */
	public static function grade( $user_id, $course_id ) {
		global $wpdb;
		$exams  = array();
		$assign = array();
		$counts = array(
			'exam'       => 0,
			'assignment' => 0,
		);
		foreach ( Curriculum::items( $course_id ) as $item ) {
			if ( 'exam' === $item['type'] ) {
				++$counts['exam'];
				$g = class_exists( '\YallaLMS\Exams\Attempts' ) ? \YallaLMS\Exams\Attempts::final_grade( $user_id, (int) $item['id'] ) : null;
				if ( null !== $g ) {
					$exams[] = (float) $g;
				}
			} elseif ( 'assignment' === $item['type'] ) {
				++$counts['assignment'];
				$sub = $wpdb->get_row( $wpdb->prepare( 'SELECT points FROM ' . Installer::table( 'submissions' ) . " WHERE user_id = %d AND assignment_id = %d AND status = 'graded' ORDER BY attempt DESC, id DESC LIMIT 1", $user_id, (int) $item['id'] ), ARRAY_A ); // phpcs:ignore WordPress.DB
				$tot = max( 1, (int) Lesson::assignment( (int) $item['id'] )['total_points'] );
				if ( $sub ) {
					$assign[] = min( 100.0, (float) $sub['points'] * 100 / $tot );
				}
			}
		}
		list( $we, $wa ) = self::weights();
		$e               = self::mean( $exams );
		$a               = self::mean( $assign );
		$final           = self::combine( $e, $a, $we, $wa );
		$letter          = null !== $final ? self::letter( $final, self::scale() ) : null;
		return array(
			'exams'            => $e,
			'assignments'      => $a,
			'final'            => $final,
			'letter'           => $letter ? $letter['letter'] : '',
			'points'           => $letter ? $letter['points'] : '',
			'exam_count'       => $counts['exam'],
			'exam_done'        => count( $exams ),
			'assignment_count' => $counts['assignment'],
			'assignment_done'  => count( $assign ),
		);
	}

	/**
	 * Every student of a course with their grade, best first.
	 *
	 * @param int $course_id Course.
	 * @return array
	 */
	public static function course( $course_id ) {
		global $wpdb;
		$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT user_id, status, progress FROM ' . Installer::table( 'enrolments' ) . " WHERE course_id = %d AND status IN ('active','completed')", $course_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$out  = array();
		foreach ( (array) $rows as $r ) {
			$u = get_userdata( (int) $r['user_id'] );
			if ( ! $u ) {
				continue;
			}
			$out[] = array_merge(
				self::grade( (int) $r['user_id'], $course_id ),
				array(
					'user'     => $u,
					'status'   => $r['status'],
					'progress' => (int) $r['progress'],
				)
			);
		}
		usort(
			$out,
			function ( $a, $b ) {
				return ( null === $b['final'] ? -1 : $b['final'] ) <=> ( null === $a['final'] ? -1 : $a['final'] );
			}
		);
		return $out;
	}

	/**
	 * Certificates: the final grade is the gradebook's (exams and assignments,
	 * weighted, with its letter), in place of the exams-only average.
	 *
	 * @param array $facts Label => value.
	 * @param array $row   Certificate.
	 * @return array
	 */
	public function certificate_fact( $facts, $row ) {
		$g = self::grade( (int) $row['user_id'], (int) $row['course_id'] );
		if ( null !== $g['final'] && '' !== $g['letter'] ) {
			/* translators: 1: letter grade 2: percent */
			$facts[ __( 'Final grade', 'yalla-lms' ) ] = sprintf( __( '%1$s · %2$s%%', 'yalla-lms' ), $g['letter'], number_format( (float) $g['final'], 0 ) );
		}
		return $facts;
	}
}
