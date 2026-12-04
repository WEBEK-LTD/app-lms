<?php
/**
 * What a finished attempt leads to beyond its score: the score-range
 * (interval) messages by percent, points or keyword, personality keywords
 * and their messages, conditional results, and coupons.
 *
 * Conditions (exam setting "conditions"):
 *
 *     [ {
 *         "id": "c1", "join": "and" | "or",
 *         "rules": [ { "question": 12, "op": "==", "value": "a3" } ],
 *         "by": "" | "keyword" | "category" | "score" | "points",
 *         "key": "A" | category id, "cmp": ">=", "number": 3,
 *         "message": "…", "redirect": "https://…", "delay": 5, "file": 0
 *     } ]
 *
 * Operators: == != > >= < <= contains not_contains input (answered at all).
 *
 * Package WP3 (player and grading) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Grading;

use YallaExams\Models\Attempt;
use YallaExams\Models\Question;

defined( 'ABSPATH' ) || exit;

final class Outcome {

	const OPS = array( '==', '!=', '>', '>=', '<', '<=', 'contains', 'not_contains', 'input' );

	/** Meta: coupon => attempt id, for the coupons already given. */
	const COUPONS_USED = '_yl_exam_coupons_used';

	/* ------------------------------------------------------------ keywords */

	/**
	 * Keyword totals of an attempt: how often each was picked, or, with
	 * Results › Apply points to keywords, the points of the answers picked.
	 *
	 * @param array $a  Attempt.
	 * @param array $qs Questions by id.
	 * @param array $s  Exam settings.
	 * @return array<string,float> Highest first.
	 */
	public static function keywords( array $a, array $qs, array $s ) {
		$points = ! empty( $s['exam_apply_points_to_keywords'] );
		$out    = array();
		foreach ( $a['questions'] as $r ) {
			$q = $qs[ $r['id'] ] ?? null;
			if ( ! $q || ! in_array( $q['type'], array( 'single', 'multiple', 'dropdown' ), true ) ) {
				continue;
			}
			$v = $a['responses'][ $r['id'] ]['v'] ?? null;
			if ( null === $v ) {
				continue;
			}
			$picked = array_map( 'strval', (array) $v );
			foreach ( $q['answers'] as $ans ) {
				$k = Exam_Math::keyword( $ans['keyword'] ?? '' );
				if ( '' === $k || ! in_array( (string) $ans['id'], $picked, true ) ) {
					continue;
				}
				$w         = $points ? ( null !== ( $ans['points'] ?? null ) ? (float) $ans['points'] : 1.0 ) : 1.0;
				$out[ $k ] = ( $out[ $k ] ?? 0 ) + $w;
			}
		}
		uksort(
			$out,
			function ( $x, $y ) use ( $out ) {
				return $out[ $x ] === $out[ $y ] ? strcmp( $x, $y ) : ( $out[ $y ] > $out[ $x ] ? 1 : -1 );
			}
		);
		return $out;
	}

	/** The keywords tied for the top. */
	public static function top( array $tally ) {
		if ( ! $tally ) {
			return array();
		}
		$max = reset( $tally );
		return array_keys(
			array_filter(
				$tally,
				function ( $n ) use ( $max ) {
					return abs( $n - $max ) < 1e-9;
				}
			)
		);
	}

	/**
	 * Results › Assign a message to each keyword: the messages of the top keyword(s).
	 *
	 * @return array [ { keyword, message } ]
	 */
	public static function keyword_messages( array $tally, array $s ) {
		if ( empty( $s['top_keywords_on'] ) || ! $tally ) {
			return array();
		}
		$map = array();
		foreach ( (array) ( $s['exam_assign_keywords'] ?? array() ) as $k => $row ) {
			if ( is_array( $row ) ) {
				$kw  = Exam_Math::keyword( $row['keyword'] ?? ( $row['key'] ?? '' ) );
				$msg = (string) ( $row['message'] ?? ( $row['text'] ?? '' ) );
			} else {
				$kw  = Exam_Math::keyword( $k );
				$msg = (string) $row;
			}
			if ( '' !== $kw && '' !== trim( $msg ) ) {
				$map[ $kw ] = $msg;
			}
		}
		$tops = self::top( $tally );
		if ( count( $tops ) > 1 && empty( $s['show_interval_messages_for_equal_keywords'] ) ) {
			$tops = array( $tops[0] );
		}
		$out = array();
		foreach ( $tops as $k ) {
			if ( isset( $map[ $k ] ) ) {
				$out[] = array(
					'keyword' => $k,
					'message' => $map[ $k ],
				);
			}
		}
		return $out;
	}

	/* ------------------------------------------------------------ intervals */

	/**
	 * The score-range rows that apply (Results › Messages by score range).
	 *
	 * By percent or by points: the last row whose range holds the result. By
	 * keywords: the row of the top keyword; when keywords tie, every tied row
	 * (Show interval messages for equal keywords) or none, and the "equal
	 * keywords" text is shown instead.
	 *
	 * @param array $a     Attempt (percent, score).
	 * @param array $s     Exam settings.
	 * @param array $tally Keyword totals.
	 * @return array{rows:array,equal:bool}
	 */
	public static function intervals( array $a, array $s, array $tally ) {
		$by   = (string) ( $s['exam_display_score_by'] ?? 'by_percentage' );
		$rows = array_values(
			array_filter(
				(array) ( $s['intervals'] ?? array() ),
				function ( $r ) {
					return is_array( $r );
				}
			)
		);
		$out  = array(
			'rows'  => array(),
			'equal' => false,
		);
		if ( isset( $s['exam_show_interval_message'] ) && ! $s['exam_show_interval_message'] ) {
			return $out;
		}
		$tops = self::top( $tally );
		if ( 'by_keywords' === $by ) {
			if ( count( $tops ) > 1 ) {
				$out['equal'] = true;
				if ( empty( $s['show_interval_messages_for_equal_keywords'] ) ) {
					return $out;
				}
			}
			foreach ( $rows as $r ) {
				if ( '' !== (string) ( $r['keyword'] ?? '' ) && in_array( (string) $r['keyword'], $tops, true ) ) {
					$out['rows'][] = $r;
				}
			}
			return $out;
		}
		$value = 'by_points' === $by ? (float) $a['score'] : (float) $a['percent'];
		$hit   = null;
		foreach ( $rows as $r ) {
			if ( '' !== (string) ( $r['keyword'] ?? '' ) ) {
				continue;
			}
			if ( $value >= (float) $r['min'] && $value <= (float) $r['max'] ) {
				$hit = $r;
			}
		}
		// A keyword row still wins for the top keyword (personality exams scored by percent).
		if ( $tops ) {
			foreach ( $rows as $r ) {
				if ( (string) ( $r['keyword'] ?? '' ) === (string) $tops[0] ) {
					$hit = $r;
					break;
				}
			}
		}
		if ( $hit ) {
			$out['rows'][] = $hit;
		}
		return $out;
	}

	/* ----------------------------------------------------------- conditions */

	/** Conditions as saved: cleaned. */
	public static function clean_conditions( $in ) {
		if ( is_string( $in ) ) {
			$in = json_decode( wp_unslash( $in ), true );
		}
		$out = array();
		foreach ( (array) $in as $n => $c ) {
			if ( ! is_array( $c ) ) {
				continue;
			}
			$rules = array();
			foreach ( (array) ( $c['rules'] ?? array() ) as $r ) {
				if ( ! is_array( $r ) || empty( $r['question'] ) ) {
					continue;
				}
				$rules[] = array(
					'question' => absint( $r['question'] ),
					'op'       => in_array( $r['op'] ?? '', self::OPS, true ) ? $r['op'] : '==',
					'value'    => sanitize_text_field( is_scalar( $r['value'] ?? '' ) ? (string) $r['value'] : '' ),
				);
			}
			$out[] = array(
				'id'       => sanitize_key( (string) ( $c['id'] ?? '' ) ) ? sanitize_key( (string) $c['id'] ) : 'c' . ( $n + 1 ),
				'title'    => sanitize_text_field( (string) ( $c['title'] ?? '' ) ),
				'join'     => 'or' === ( $c['join'] ?? '' ) ? 'or' : 'and',
				'rules'    => $rules,
				'by'       => in_array( $c['by'] ?? '', array( 'keyword', 'category', 'score', 'points' ), true ) ? $c['by'] : '',
				'key'      => sanitize_text_field( (string) ( $c['key'] ?? '' ) ),
				'cmp'      => in_array( $c['cmp'] ?? '', array( '==', '!=', '>', '>=', '<', '<=' ), true ) ? $c['cmp'] : '>=',
				'number'   => (float) ( $c['number'] ?? 0 ),
				'message'  => wp_kses_post( (string) ( $c['message'] ?? '' ) ),
				'email'    => wp_kses_post( (string) ( $c['email'] ?? '' ) ),
				'file'     => absint( $c['file'] ?? 0 ),
				'redirect' => esc_url_raw( (string) ( $c['redirect'] ?? '' ), array( 'http', 'https' ) ),
				'delay'    => max( 0, min( 600, (int) ( $c['delay'] ?? 0 ) ) ),
				'products' => array_values( array_filter( array_map( 'absint', (array) ( $c['products'] ?? array() ) ) ) ),
			);
		}
		return array_slice( $out, 0, 100 );
	}

	/** Compares two values with an operator. */
	private static function cmp( $given, $op, $want ) {
		if ( in_array( $op, array( '>', '>=', '<', '<=' ), true ) ) {
			if ( ! is_numeric( $given ) || ! is_numeric( $want ) ) {
				return false;
			}
			$g = (float) $given;
			$w = (float) $want;
			return '>' === $op ? $g > $w : ( '>=' === $op ? $g >= $w : ( '<' === $op ? $g < $w : $g <= $w ) );
		}
		$g = mb_strtolower( trim( (string) $given ) );
		$w = mb_strtolower( trim( (string) $want ) );
		switch ( $op ) {
			case '!=':
				return $g !== $w;
			case 'contains':
				return '' !== $w && false !== mb_strpos( $g, $w );
			case 'not_contains':
				return '' === $w || false === mb_strpos( $g, $w );
			default:
				return $g === $w;
		}
	}

	/** Does one rule hold for an attempt? */
	private static function rule( array $r, array $a, array $qs ) {
		$q = $qs[ $r['question'] ] ?? null;
		if ( ! $q ) {
			return false;
		}
		$v = $a['responses'][ $r['question'] ]['v'] ?? null;
		if ( 'input' === $r['op'] ) {
			return Question_Types::answered( $q, $v );
		}
		if ( is_array( $v ) ) {
			// Choices picked: "==" an answer means it was picked; "!=" means it wasn't.
			$picked = array_map( 'strval', array_values( $v ) );
			if ( '==' === $r['op'] ) {
				return in_array( (string) $r['value'], $picked, true );
			}
			if ( '!=' === $r['op'] ) {
				return ! in_array( (string) $r['value'], $picked, true );
			}
			$v = implode( ' ', $v );
		}
		// A rule may name an answer by its id or by its text.
		if ( in_array( $q['type'], array( 'single', 'dropdown' ), true ) && in_array( $r['op'], array( '==', '!=' ), true ) ) {
			foreach ( $q['answers'] as $ans ) {
				if ( (string) $ans['id'] === (string) $v && mb_strtolower( wp_strip_all_tags( (string) $ans['text'] ) ) === mb_strtolower( trim( (string) $r['value'] ) ) ) {
					return '==' === $r['op'];
				}
			}
		}
		return self::cmp( $v, $r['op'], $r['value'] );
	}

	/**
	 * Conditional results that hold for an attempt: the first, or every one
	 * (Results › Show every matching condition).
	 *
	 * @param array $a     Attempt.
	 * @param array $s     Exam settings.
	 * @param array $tally Keyword totals.
	 * @param array $cats  Results by category [ { id, name, percent, score } ].
	 * @return array Conditions.
	 */
	public static function conditions( array $a, array $s, array $tally, array $cats = array() ) {
		$list = self::clean_conditions( $s['conditions'] ?? array() );
		if ( ! $list ) {
			return array();
		}
		$ids = array();
		foreach ( $list as $c ) {
			foreach ( $c['rules'] as $r ) {
				$ids[] = $r['question'];
			}
		}
		$qs     = Question::many( array_unique( $ids ) );
		$points = 'points' === ( $s['condition_calculation_type'] ?? 'default' );
		$out    = array();
		foreach ( $list as $c ) {
			$ok = 'and' === $c['join'];
			foreach ( $c['rules'] as $r ) {
				$hit = self::rule( $r, $a, $qs );
				$ok  = 'and' === $c['join'] ? ( $ok && $hit ) : ( $ok || $hit );
			}
			if ( ! $c['rules'] ) {
				$ok = '' !== $c['by'];
			}
			if ( $ok && '' !== $c['by'] ) {
				$v = null;
				if ( 'keyword' === $c['by'] ) {
					$v = (float) ( $tally[ Exam_Math::keyword( $c['key'] ) ] ?? 0 );
				} elseif ( 'category' === $c['by'] ) {
					foreach ( $cats as $cat ) {
						if ( (string) ( $cat['id'] ?? '' ) === (string) $c['key'] || (string) $cat['name'] === (string) $c['key'] ) {
							$v = $points ? (float) $cat['score'] : (float) $cat['percent'];
						}
					}
				} elseif ( 'points' === $c['by'] || ( 'score' === $c['by'] && $points ) ) {
					$v = (float) $a['score'];
				} else {
					$v = (float) $a['percent'];
				}
				$ok = null !== $v && self::cmp( $v, $c['cmp'], $c['number'] );
			}
			if ( $ok ) {
				$out[] = $c;
				if ( empty( $s['condition_show_all_results'] ) ) {
					break;
				}
			}
		}
		return $out;
	}

	/* --------------------------------------------------------------- coupons */

	/** The coupons of an exam, in order. */
	public static function coupon_list( array $s ) {
		$out = array();
		foreach ( (array) ( $s['coupons_array'] ?? array() ) as $row ) {
			$c = is_array( $row ) ? (string) ( $row['code'] ?? ( $row['coupon'] ?? reset( $row ) ) ) : (string) $row;
			$c = trim( sanitize_text_field( $c ) );
			if ( '' !== $c ) {
				$out[] = $c;
			}
		}
		return array_values( array_unique( $out ) );
	}

	/**
	 * Gives the attempt the next unused coupon (Results › Exam coupons). Once per attempt.
	 *
	 * @return string The coupon, or ''.
	 */
	public static function give_coupon( array $a, array $s ) {
		if ( empty( $s['coupon_on'] ) ) {
			return '';
		}
		$x = Attempt::extra( $a );
		if ( ! empty( $x['coupon'] ) ) {
			return (string) $x['coupon'];
		}
		$used = get_post_meta( (int) $a['exam_id'], self::COUPONS_USED, true );
		$used = is_array( $used ) ? $used : array();
		foreach ( self::coupon_list( $s ) as $c ) {
			if ( ! isset( $used[ $c ] ) ) {
				$used[ $c ] = (int) $a['id'];
				update_post_meta( (int) $a['exam_id'], self::COUPONS_USED, $used );
				Attempt::set_extra( (int) $a['id'], array( 'coupon' => $c ) );
				return $c;
			}
		}
		return '';
	}
}
