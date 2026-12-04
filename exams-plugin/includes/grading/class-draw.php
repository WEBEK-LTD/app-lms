<?php
/**
 * Which questions an attempt gets, after the exam's own list: the question
 * bank (a number of questions, in all or per category), the categories a
 * taker picked (category-selective start), training runs (only the questions
 * not yet mastered) and grouping by category.
 *
 * Package WP3 (player and grading) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Grading;

use YallaExams\Models\Exam;
use YallaExams\Models\Question;

defined( 'ABSPATH' ) || exit;

final class Draw {

	/** User meta: questions still to master in a training run, per exam. */
	const TRAINING = '_yalla_exam_training_';

	/**
	 * Counts per category from a setting: { cat: n } or [ { category, count } ].
	 *
	 * @return array<int,int>
	 */
	public static function counts( $in ) {
		if ( is_string( $in ) ) {
			$in = json_decode( $in, true );
		}
		$out = array();
		foreach ( (array) $in as $k => $v ) {
			if ( is_array( $v ) ) {
				$cat = (int) ( $v['category'] ?? ( $v['cat'] ?? ( $v['id'] ?? 0 ) ) );
				$n   = (int) ( $v['count'] ?? ( $v['n'] ?? 0 ) );
			} else {
				$cat = (int) $k;
				$n   = (int) $v;
			}
			if ( $cat > 0 && $n > 0 ) {
				$out[ $cat ] = $n;
			}
		}
		return $out;
	}

	/**
	 * Keeps at most $counts[ picked ] random rows of each picked category
	 * (its subcategories count with it), in their order.
	 *
	 * @param array $rows   Rows.
	 * @param array $qs     Questions by id.
	 * @param array $of     Category id => the picked category it belongs to (0 => -1).
	 * @param array $counts Picked category => most rows.
	 * @return array
	 */
	private static function per_picked( array $rows, array $qs, array $of, array $counts ) {
		$by = array();
		foreach ( $rows as $i => $r ) {
			$cat          = (int) ( $qs[ $r['id'] ]['category_id'] ?? 0 );
			$key          = 0 === $cat ? -1 : (int) ( $of[ $cat ] ?? $cat );
			$by[ $key ][] = $i;
		}
		$keep = array();
		foreach ( $by as $key => $idx ) {
			$sel = isset( $counts[ $key ] ) ? (array) array_rand( array_flip( $idx ), min( count( $idx ), $counts[ $key ] ) ) : $idx;
			foreach ( $sel as $i ) {
				$keep[ $i ] = true;
			}
		}
		return array_values( array_intersect_key( $rows, $keep ) );
	}

	/** Keeps $n random rows, in their order. */
	private static function pick( array $rows, $n ) {
		if ( $n <= 0 || $n >= count( $rows ) ) {
			return $rows;
		}
		$keys = array_rand( $rows, $n );
		$keys = (array) $keys;
		sort( $keys );
		$out = array();
		foreach ( $keys as $k ) {
			$out[] = $rows[ $k ];
		}
		return $out;
	}

	/** Keeps, per category, the given number of random rows (others stay whole). */
	private static function per_category( array $rows, array $qs, array $counts, $only = false ) {
		$by = array();
		foreach ( $rows as $i => $r ) {
			$by[ (int) ( $qs[ $r['id'] ]['category_id'] ?? 0 ) ][] = $i;
		}
		$keep = array();
		foreach ( $by as $cat => $idx ) {
			if ( isset( $counts[ $cat ] ) ) {
				$sel = (array) array_rand( array_flip( $idx ), min( count( $idx ), $counts[ $cat ] ) );
			} else {
				$sel = $only ? array() : $idx;
			}
			foreach ( $sel as $i ) {
				$keep[ $i ] = true;
			}
		}
		$out = array();
		foreach ( $rows as $i => $r ) {
			if ( isset( $keep[ $i ] ) ) {
				$out[] = $r;
			}
		}
		return $out;
	}

	/**
	 * The questions of a new attempt.
	 *
	 * @param int   $exam_id Exam.
	 * @param array $opts    { cats: int[], training: bool, training_ids: int[], user: int }.
	 * @return array Rows { id, points?, order }.
	 */
	public static function questions( $exam_id, array $opts = array() ) {
		$s    = Exam::settings( $exam_id );
		$rows = Exam::draw( $exam_id );
		if ( ! $rows ) {
			return $rows;
		}
		$qs = Question::many( wp_list_pluck( $rows, 'id' ) );

		// Settings › Question bank.
		if ( ! empty( $s['question_bank_on'] ) ) {
			if ( 'by_category' === ( $s['exam_question_bank_type'] ?? 'general' ) ) {
				$counts = self::counts( $s['exam_questions_bank_cat_count'] ?? array() );
				if ( $counts ) {
					$rows = self::per_category( $rows, $qs, $counts );
				}
			} else {
				$rows = self::pick( $rows, (int) ( $s['exam_questions_count'] ?? 0 ) );
			}
		}

		// Category-selective start: only the categories the taker picked.
		$cats = array_values( array_filter( array_map( 'intval', (array) ( $opts['cats'] ?? array() ) ) ) );
		if ( $cats ) {
			// A picked category brings its subcategories; -1 = the questions in no category.
			$of = array();
			foreach ( $cats as $c ) {
				if ( $c < 0 ) {
					$of[0] = 0;
					continue;
				}
				foreach ( Question::category_tree_ids( $c ) as $sub ) {
					$of[ (int) $sub ] = $c;
				}
			}
			$rows = array_values(
				array_filter(
					$rows,
					function ( $r ) use ( $qs, $of ) {
						return isset( $of[ (int) ( $qs[ $r['id'] ]['category_id'] ?? 0 ) ] );
					}
				)
			);
			if ( ! empty( $s['selective_count_on'] ) ) {
				$type = is_array( $s['exam_selective_count_type'] ?? '' ) ? (string) reset( $s['exam_selective_count_type'] ) : (string) ( $s['exam_selective_count_type'] ?? 'general' );
				$each = self::counts( $s['exam_selective_count_cat_count'] ?? array() );
				$most = max( 0, (int) ( $s['exam_selective_count_general_question_count'] ?? 0 ) );
				// The count of each picked category (Set for each category), or the same for every one.
				$counts = array();
				foreach ( $cats as $c ) {
					$n = 'per_category' === $type ? (int) ( $each[ $c ] ?? 0 ) : $most;
					if ( $n > 0 ) {
						$counts[ $c ] = $n;
					}
				}
				if ( $counts ) {
					$rows = self::per_picked( $rows, $qs, $of, $counts );
				}
			}
		}

		// Training: the questions not mastered yet (all of them once everything is right).
		if ( ! empty( $opts['training'] ) ) {
			$left = self::training_left( $exam_id, (int) ( $opts['user'] ?? 0 ), (array) ( $opts['training_ids'] ?? array() ) );
			if ( $left ) {
				$only = array_values(
					array_filter(
						$rows,
						function ( $r ) use ( $left ) {
							return in_array( (int) $r['id'], $left, true );
						}
					)
				);
				$rows = $only ? $only : $rows;
			}
		}

		// Settings › Group questions by category.
		if ( ! empty( $s['questions_ordering_by_cat_on'] ) ) {
			$seen = array();
			foreach ( $rows as $r ) {
				$c = (int) ( $qs[ $r['id'] ]['category_id'] ?? 0 );
				if ( ! isset( $seen[ $c ] ) ) {
					$seen[ $c ] = count( $seen );
				}
			}
			$i = 0;
			foreach ( $rows as &$r ) {
				$r['_k'] = $seen[ (int) ( $qs[ $r['id'] ]['category_id'] ?? 0 ) ] * 10000 + $i++;
			}
			unset( $r );
			usort(
				$rows,
				function ( $x, $y ) {
					return $x['_k'] - $y['_k'];
				}
			);
			foreach ( $rows as &$r ) {
				unset( $r['_k'] );
			}
			unset( $r );
		}
		return array_values( $rows );
	}

	/** Question ids a training run still has to master (empty: every question). */
	public static function training_left( $exam_id, $user_id, array $from_browser = array() ) {
		if ( $user_id ) {
			$ids = get_user_meta( (int) $user_id, self::TRAINING . (int) $exam_id, true );
			return array_values( array_filter( array_map( 'intval', is_array( $ids ) ? $ids : array() ) ) );
		}
		return array_values( array_filter( array_map( 'intval', $from_browser ) ) );
	}

	/**
	 * After a training attempt: remembers the wrong and skipped questions.
	 *
	 * @return int[] What is left (empty: all mastered, the next run starts over).
	 */
	public static function training_done( array $a ) {
		$left = array();
		foreach ( $a['questions'] as $r ) {
			$resp = $a['responses'][ $r['id'] ] ?? array();
			if ( isset( $resp['correct'] ) && false === $resp['correct'] ) {
				$left[] = (int) $r['id'];
			} elseif ( ! isset( $resp['v'] ) || null === $resp['v'] ) {
				$left[] = (int) $r['id'];
			}
		}
		if ( $a['user_id'] ) {
			if ( $left ) {
				update_user_meta( (int) $a['user_id'], self::TRAINING . (int) $a['exam_id'], $left );
			} else {
				delete_user_meta( (int) $a['user_id'], self::TRAINING . (int) $a['exam_id'] );
			}
		}
		return $left;
	}
}
