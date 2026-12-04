<?php
/**
 * Statistics of exam results: overview numbers, activity per day, results
 * per exam, per question, per answer, per question category, keywords,
 * score ranges (intervals) and leaderboards.
 *
 * Every function takes the same filter array:
 *   exams  int[]|null  Exams the viewer may see (null = every exam).
 *   exam   int         One exam (0 = all in scope).
 *   cat    int         Exam category (yl_exam_cat term).
 *   course int         Course.
 *   from   string      Y-m-d (site time), inclusive.
 *   to     string      Y-m-d (site time), inclusive.
 *
 * Package WP4 (statistics) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Stats;

use YallaExams\Core\Installer;
use YallaExams\Core\Settings;
use YallaExams\Grading\Question_Types;
use YallaExams\Models\Attempt;
use YallaExams\Models\Exam;
use YallaExams\Models\Question;
use YallaExams\Results\Results;

defined( 'ABSPATH' ) || exit;

final class Stats {

	/** Site time offset in seconds. */
	public static function offset() {
		return (int) round( (float) get_option( 'gmt_offset' ) * HOUR_IN_SECONDS );
	}

	/**
	 * WHERE for the attempts table.
	 *
	 * @param array  $f     Filters.
	 * @param string $alias Table alias with a dot, or ''.
	 * @param string $date  Column the dates filter on.
	 * @return array{0:string,1:array}
	 */
	public static function where( array $f, $alias = '', $date = 'started_at' ) {
		$w     = array( '1=1' );
		$vals  = array();
		$exams = self::exam_ids( $f );
		if ( null !== $exams ) {
			$w[] = $alias . 'exam_id IN (' . ( $exams ? implode( ',', array_map( 'intval', $exams ) ) : '0' ) . ')';
		}
		if ( ! empty( $f['course'] ) ) {
			$w[]    = $alias . 'course_id = %d';
			$vals[] = (int) $f['course'];
		}
		if ( ! empty( $f['user'] ) ) {
			$w[]    = $alias . 'user_id = %d';
			$vals[] = (int) $f['user'];
		}
		$off = self::offset();
		foreach ( array(
			'from' => '>=',
			'to'   => '<',
		) as $k => $op ) {
			if ( ! empty( $f[ $k ] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $f[ $k ] ) ) {
				$ts     = strtotime( $f[ $k ] . ' 00:00:00 UTC' ) - $off + ( 'to' === $k ? DAY_IN_SECONDS : 0 );
				$w[]    = $alias . $date . ' ' . $op . ' %s';
				$vals[] = gmdate( 'Y-m-d H:i:s', $ts );
			}
		}
		return array( implode( ' AND ', $w ), $vals );
	}

	/**
	 * The exams the filters cover, or null for every exam.
	 *
	 * @param array $f Filters.
	 * @return int[]|null
	 */
	public static function exam_ids( array $f ) {
		$ids = isset( $f['exams'] ) && null !== $f['exams'] ? array_map( 'intval', (array) $f['exams'] ) : null;
		if ( ! empty( $f['exam'] ) ) {
			$one = (int) $f['exam'];
			$ids = null === $ids || in_array( $one, $ids, true ) ? array( $one ) : array();
		}
		if ( ! empty( $f['cat'] ) ) {
			$in  = get_posts(
				array(
					'post_type'      => Exam::TYPE,
					'post_status'    => 'any',
					'posts_per_page' => -1,
					'fields'         => 'ids',
					'no_found_rows'  => true,
					'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery
						array(
							'taxonomy' => 'yl_exam_cat',
							'terms'    => (int) $f['cat'],
						),
					),
				)
			);
			$in  = array_map( 'intval', $in );
			$ids = null === $ids ? $in : array_values( array_intersect( $ids, $in ) );
		}
		return $ids;
	}

	private static function prep( $sql, array $vals ) {
		global $wpdb;
		return $vals ? $wpdb->prepare( $sql, $vals ) : $sql; // phpcs:ignore WordPress.DB
	}

	/* -------------------------------------------------------------- overview */

	/**
	 * Headline numbers.
	 *
	 * @param array $f Filters.
	 * @return array
	 */
	public static function overview( array $f ) {
		global $wpdb;
		$t                = Attempt::table();
		list( $w, $vals ) = self::where( $f );
		$row              = $wpdb->get_row( self::prep( "SELECT COUNT(*) attempts, SUM(status IN ('graded','pending')) finished, SUM(status = 'graded') graded, SUM(status = 'pending') pending, SUM(status IN ('abandoned','expired')) unfinished, SUM(status = 'in_progress') open_n, SUM(status = 'graded' AND passed = 1) passed, AVG(CASE WHEN status = 'graded' THEN percent END) average, AVG(CASE WHEN status IN ('graded','pending') AND time_spent > 0 THEN time_spent END) avg_time, COUNT(DISTINCT CASE WHEN user_id > 0 THEN user_id END) users, SUM(user_id = 0) guests, SUM(status IN ('graded','pending') AND is_read = 0) unread FROM {$t} WHERE {$w}", $vals ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$pcts             = array_map( 'floatval', (array) $wpdb->get_col( self::prep( "SELECT percent FROM {$t} WHERE {$w} AND status = 'graded' ORDER BY percent LIMIT 20000", $vals ) ) ); // phpcs:ignore WordPress.DB
		$n                = count( $pcts );
		$median           = $n ? ( $n % 2 ? $pcts[ intdiv( $n, 2 ) ] : ( $pcts[ $n / 2 - 1 ] + $pcts[ $n / 2 ] ) / 2 ) : null;
		$buckets          = array_fill( 0, 10, array( 0, 0 ) );
		foreach ( (array) $wpdb->get_results( self::prep( "SELECT LEAST(9, FLOOR(percent / 10)) b, passed, COUNT(*) n FROM {$t} WHERE {$w} AND status = 'graded' GROUP BY b, passed", $vals ), ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB
			$b = max( 0, min( 9, (int) $r['b'] ) );
			$buckets[ $b ][ (int) $r['passed'] ? 0 : 1 ] += (int) $r['n'];
		}
		$graded = (int) ( $row['graded'] ?? 0 );
		return array(
			'attempts'   => (int) ( $row['attempts'] ?? 0 ),
			'finished'   => (int) ( $row['finished'] ?? 0 ),
			'graded'     => $graded,
			'pending'    => (int) ( $row['pending'] ?? 0 ),
			'unfinished' => (int) ( $row['unfinished'] ?? 0 ),
			'open'       => (int) ( $row['open_n'] ?? 0 ),
			'passed'     => (int) ( $row['passed'] ?? 0 ),
			'failed'     => $graded - (int) ( $row['passed'] ?? 0 ),
			'average'    => null !== ( $row['average'] ?? null ) ? round( (float) $row['average'], 1 ) : null,
			'median'     => null !== $median ? round( $median, 1 ) : null,
			'best'       => $n ? max( $pcts ) : null,
			'lowest'     => $n ? min( $pcts ) : null,
			'pass_rate'  => $graded ? (int) round( (int) $row['passed'] * 100 / $graded ) : null,
			'time'       => null !== ( $row['avg_time'] ?? null ) ? (int) round( (float) $row['avg_time'] ) : null,
			'users'      => (int) ( $row['users'] ?? 0 ),
			'guests'     => (int) ( $row['guests'] ?? 0 ),
			'unread'     => (int) ( $row['unread'] ?? 0 ),
			'buckets'    => $buckets,
		);
	}

	/**
	 * Finished attempts and passes per day (site time).
	 *
	 * @param array $f    Filters (from/to set the range; else the last $days days).
	 * @param int   $days Days when no range is given.
	 * @return array day (Y-m-d) => array( finished, passed, average )
	 */
	public static function per_day( array $f, $days = 30 ) {
		global $wpdb;
		$to   = ! empty( $f['to'] ) ? $f['to'] : wp_date( 'Y-m-d' );
		$from = ! empty( $f['from'] ) ? $f['from'] : wp_date( 'Y-m-d', strtotime( $to . ' 12:00 UTC' ) - ( $days - 1 ) * DAY_IN_SECONDS );
		if ( strtotime( $from ) > strtotime( $to ) ) {
			list( $from, $to ) = array( $to, $from );
		}
		// At most two years of days.
		if ( ( strtotime( $to ) - strtotime( $from ) ) / DAY_IN_SECONDS > 731 ) {
			$from = gmdate( 'Y-m-d', strtotime( $to ) - 731 * DAY_IN_SECONDS );
		}
		$f['from']        = $from;
		$f['to']          = $to;
		list( $w, $vals ) = self::where( $f, '', 'finished_at' );
		$off              = self::offset();
		$rows             = $wpdb->get_results( self::prep( 'SELECT DATE(DATE_ADD(finished_at, INTERVAL ' . $off . " SECOND)) d, COUNT(*) n, SUM(status = 'graded' AND passed = 1) p, AVG(CASE WHEN status = 'graded' THEN percent END) a FROM " . Attempt::table() . " WHERE {$w} AND status IN ('graded','pending') AND finished_at IS NOT NULL GROUP BY d", $vals ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$by               = array();
		foreach ( (array) $rows as $r ) {
			$by[ $r['d'] ] = $r;
		}
		$out = array();
		for ( $ts = strtotime( $from . ' 12:00 UTC' ), $end = strtotime( $to . ' 12:00 UTC' ); $ts <= $end; $ts += DAY_IN_SECONDS ) {
			$d         = gmdate( 'Y-m-d', $ts );
			$out[ $d ] = array(
				'finished' => (int) ( $by[ $d ]['n'] ?? 0 ),
				'passed'   => (int) ( $by[ $d ]['p'] ?? 0 ),
				'average'  => isset( $by[ $d ]['a'] ) && null !== $by[ $d ]['a'] ? round( (float) $by[ $d ]['a'], 1 ) : null,
			);
		}
		return $out;
	}

	/**
	 * Finished attempts per weekday and hour (site time), for the activity heat map.
	 *
	 * @param array $f Filters.
	 * @return int[][] [weekday 0 = Sunday][hour] => count
	 */
	public static function per_hour( array $f ) {
		global $wpdb;
		list( $w, $vals ) = self::where( $f, '', 'finished_at' );
		$off              = self::offset();
		$grid             = array_fill( 0, 7, array_fill( 0, 24, 0 ) );
		$rows             = $wpdb->get_results( self::prep( 'SELECT DAYOFWEEK(DATE_ADD(finished_at, INTERVAL ' . $off . ' SECOND)) wd, HOUR(DATE_ADD(finished_at, INTERVAL ' . $off . ' SECOND)) h, COUNT(*) n FROM ' . Attempt::table() . " WHERE {$w} AND status IN ('graded','pending') AND finished_at IS NOT NULL GROUP BY wd, h", $vals ), ARRAY_A ); // phpcs:ignore WordPress.DB
		foreach ( (array) $rows as $r ) {
			$grid[ max( 0, (int) $r['wd'] - 1 ) ][ (int) $r['h'] ] = (int) $r['n'];
		}
		return $grid;
	}

	/**
	 * Numbers per exam (results list, global statistics).
	 *
	 * @param array  $f     Filters.
	 * @param string $order attempts | average | pass_rate | last | title.
	 * @return array[] exam rows.
	 */
	public static function per_exam( array $f, $order = 'attempts' ) {
		global $wpdb;
		list( $w, $vals ) = self::where( $f );
		$rows             = (array) $wpdb->get_results( self::prep( "SELECT exam_id, COUNT(*) attempts, SUM(status IN ('graded','pending')) finished, SUM(status = 'graded') graded, SUM(status = 'pending') pending, SUM(status IN ('abandoned','expired')) unfinished, SUM(status = 'in_progress') open_n, SUM(status = 'graded' AND passed = 1) passed, AVG(CASE WHEN status = 'graded' THEN percent END) average, AVG(CASE WHEN status IN ('graded','pending') AND time_spent > 0 THEN time_spent END) avg_time, SUM(status IN ('graded','pending') AND is_read = 0) unread, MAX(COALESCE(finished_at, started_at)) last_at, COUNT(DISTINCT CASE WHEN user_id > 0 THEN user_id END) users FROM " . Attempt::table() . " WHERE {$w} GROUP BY exam_id", $vals ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$out              = array();
		foreach ( $rows as $r ) {
			$p = get_post( (int) $r['exam_id'] );
			if ( ! $p || Exam::TYPE !== $p->post_type ) {
				continue;
			}
			$g     = (int) $r['graded'];
			$out[] = array(
				'id'         => (int) $r['exam_id'],
				'title'      => $p->post_title,
				'status'     => $p->post_status,
				'attempts'   => (int) $r['attempts'],
				'finished'   => (int) $r['finished'],
				'graded'     => $g,
				'pending'    => (int) $r['pending'],
				'unfinished' => (int) $r['unfinished'],
				'open'       => (int) $r['open_n'],
				'passed'     => (int) $r['passed'],
				'average'    => null !== $r['average'] ? round( (float) $r['average'], 1 ) : null,
				'pass_rate'  => $g ? (int) round( (int) $r['passed'] * 100 / $g ) : null,
				'time'       => null !== $r['avg_time'] ? (int) round( (float) $r['avg_time'] ) : null,
				'unread'     => (int) $r['unread'],
				'users'      => (int) $r['users'],
				'last'       => (string) $r['last_at'],
			);
		}
		usort(
			$out,
			function ( $a, $b ) use ( $order ) {
				switch ( $order ) {
					case 'title':
						return strcasecmp( $a['title'], $b['title'] );
					case 'average':
					case 'pass_rate':
						return (float) $b[ $order ] <=> (float) $a[ $order ];
					case 'last':
						return strcmp( $b['last'], $a['last'] );
					default:
						$c = $b['finished'] <=> $a['finished'];
						return 0 !== $c ? $c : $b['attempts'] <=> $a['attempts'];
				}
			}
		);
		return $out;
	}

	/* ------------------------------------------------------------- questions */

	/** WHERE for the answers index joined to attempts (x = answers, a = attempts). */
	private static function answers_where( array $f ) {
		list( $w, $vals ) = self::where( $f, 'a.' );
		return array( $w . " AND a.status IN ('graded','pending')", $vals );
	}

	/**
	 * How each question did. Hardest first.
	 *
	 * @param array $f Filters.
	 * @return array[]
	 */
	public static function questions( array $f ) {
		global $wpdb;
		Indexer::catch_up( 300 );
		list( $w, $vals ) = self::answers_where( $f );
		$rows             = (array) $wpdb->get_results( self::prep( 'SELECT x.question_id, COUNT(*) seen, SUM(x.answered) answered, SUM(x.correct = 1) right_n, SUM(x.correct = 0 AND x.answered = 1) wrong_n, SUM(x.correct IS NULL AND x.max_score > 0) pending_n, SUM(x.score) score, SUM(x.max_score) max_score FROM ' . Indexer::t() . ' x JOIN ' . Attempt::table() . " a ON a.id = x.attempt_id WHERE {$w} GROUP BY x.question_id", $vals ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$qs               = Question::many( array_map( 'intval', wp_list_pluck( $rows, 'question_id' ) ) );
		$names            = self::category_names();
		$out              = array();
		foreach ( $rows as $r ) {
			$q = $qs[ (int) $r['question_id'] ] ?? null;
			if ( ! $q ) {
				continue;
			}
			$seen   = (int) $r['seen'];
			$judged = $seen - (int) $r['pending_n'];
			$scored = Question_Types::scored( $q );
			$out[]  = array(
				'id'       => (int) $q['id'],
				'title'    => '' !== trim( (string) $q['title'] ) ? $q['title'] : wp_trim_words( wp_strip_all_tags( $q['content'] ), 14, '…' ),
				'type'     => Question_Types::label( $q ),
				'type_key' => $q['type'],
				'scored'   => $scored,
				'category' => $names[ (int) $q['category_id'] ] ?? '',
				'seen'     => $seen,
				'answered' => (int) $r['answered'],
				'skipped'  => $seen - (int) $r['answered'],
				'right'    => (int) $r['right_n'],
				'wrong'    => (int) $r['wrong_n'],
				'pending'  => (int) $r['pending_n'],
				'rate'     => $scored && $judged > 0 ? (int) round( (int) $r['right_n'] * 100 / $judged ) : null,
				'avg'      => (float) $r['max_score'] > 0 ? (int) round( max( 0, (float) $r['score'] ) * 100 / (float) $r['max_score'] ) : null,
			);
		}
		usort(
			$out,
			function ( $a, $b ) {
				$x = null === $a['rate'] ? 101 : $a['rate'];
				$y = null === $b['rate'] ? 101 : $b['rate'];
				return $x === $y ? $b['seen'] - $a['seen'] : $x - $y;
			}
		);
		return $out;
	}

	/**
	 * How the answers of one question spread.
	 *
	 * @param int   $qid Question.
	 * @param array $f   Filters.
	 * @return array{question:array|null,rows:array,total:int,kind:string}
	 */
	public static function answers( $qid, array $f ) {
		global $wpdb;
		$q = Question::get( (int) $qid );
		if ( ! $q ) {
			return array(
				'question' => null,
				'rows'     => array(),
				'total'    => 0,
				'kind'     => '',
			);
		}
		list( $w, $vals ) = self::answers_where( $f );
		$vals[]           = (int) $qid;
		$values           = (array) $wpdb->get_results( self::prep( 'SELECT x.value, x.answered, x.correct FROM ' . Indexer::t() . ' x JOIN ' . Attempt::table() . " a ON a.id = x.attempt_id WHERE {$w} AND x.question_id = %d LIMIT 20000", $vals ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$total            = count( $values );
		$rows             = array();
		$skipped          = 0;
		$choice           = in_array( $q['type'], array( 'single', 'multiple', 'dropdown' ), true );
		if ( $choice ) {
			foreach ( $q['answers'] as $ans ) {
				$rows[ (string) $ans['id'] ] = array(
					'label'   => wp_strip_all_tags( (string) $ans['text'] ),
					'count'   => 0,
					'correct' => ! empty( $ans['correct'] ),
				);
			}
		} elseif ( 'true_false' === $q['type'] ) {
			$ok   = (string) ( $q['settings']['correct'] ?? 'true' );
			$rows = array(
				'true'  => array(
					'label'   => __( 'True', 'yalla-exams' ),
					'count'   => 0,
					'correct' => 'true' === $ok,
				),
				'false' => array(
					'label'   => __( 'False', 'yalla-exams' ),
					'count'   => 0,
					'correct' => 'false' === $ok,
				),
			);
		}
		foreach ( $values as $v ) {
			$val = null !== $v['value'] ? json_decode( (string) $v['value'], true ) : null;
			if ( ! (int) $v['answered'] ) {
				++$skipped;
				continue;
			}
			if ( $choice || 'true_false' === $q['type'] ) {
				foreach ( (array) $val as $id ) {
					$id = (string) $id;
					if ( isset( $rows[ $id ] ) ) {
						++$rows[ $id ]['count'];
					}
				}
				continue;
			}
			$txt = Question_Types::response_text( $q, $val );
			$txt = mb_substr( trim( wp_strip_all_tags( $txt ) ), 0, 160 );
			$key = mb_strtolower( $txt );
			if ( ! isset( $rows[ $key ] ) ) {
				$rows[ $key ] = array(
					'label'   => $txt,
					'count'   => 0,
					'correct' => null !== $v['correct'] ? (bool) (int) $v['correct'] : null,
				);
			}
			++$rows[ $key ]['count'];
		}
		$rows = array_values( $rows );
		if ( ! $choice && 'true_false' !== $q['type'] ) {
			usort(
				$rows,
				function ( $a, $b ) {
					return $b['count'] - $a['count'];
				}
			);
			$rows = array_slice( $rows, 0, 25 );
		}
		foreach ( $rows as &$r ) {
			$r['percent'] = $total ? round( $r['count'] * 100 / $total, 1 ) : 0;
		}
		unset( $r );
		if ( $skipped ) {
			$rows[] = array(
				'label'   => __( 'Skipped', 'yalla-exams' ),
				'count'   => $skipped,
				'correct' => null,
				'percent' => $total ? round( $skipped * 100 / $total, 1 ) : 0,
				'skipped' => true,
			);
		}
		return array(
			'question' => $q,
			'rows'     => $rows,
			'total'    => $total,
			'kind'     => $choice || 'true_false' === $q['type'] ? 'choice' : 'text',
		);
	}

	/** Question category id => path. */
	public static function category_names() {
		static $names = null;
		if ( null === $names ) {
			$names = array();
			foreach ( Question::categories() as $c ) {
				$names[ (int) $c['id'] ] = (string) $c['path'];
			}
		}
		return $names;
	}

	/**
	 * Results per question category.
	 *
	 * @param array $f Filters.
	 * @return array[] name, questions, seen, right, rate, avg (share of points).
	 */
	public static function categories( array $f ) {
		global $wpdb;
		Indexer::catch_up( 300 );
		list( $w, $vals ) = self::answers_where( $f );
		$rows             = (array) $wpdb->get_results( self::prep( 'SELECT q.category_id, COUNT(*) seen, COUNT(DISTINCT x.question_id) questions, COUNT(DISTINCT x.attempt_id) attempts, SUM(x.correct = 1) right_n, SUM(x.correct IS NOT NULL) judged, SUM(x.score) score, SUM(x.max_score) max_score FROM ' . Indexer::t() . ' x JOIN ' . Attempt::table() . ' a ON a.id = x.attempt_id JOIN ' . Installer::table( 'questions' ) . " q ON q.id = x.question_id WHERE {$w} GROUP BY q.category_id", $vals ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$names            = self::category_names();
		$out              = array();
		foreach ( $rows as $r ) {
			$out[] = array(
				'id'        => (int) $r['category_id'],
				'name'      => $names[ (int) $r['category_id'] ] ?? __( 'Uncategorised', 'yalla-exams' ),
				'questions' => (int) $r['questions'],
				'attempts'  => (int) $r['attempts'],
				'seen'      => (int) $r['seen'],
				'right'     => (int) $r['right_n'],
				'rate'      => (int) $r['judged'] ? (int) round( (int) $r['right_n'] * 100 / (int) $r['judged'] ) : null,
				'avg'       => (float) $r['max_score'] > 0 ? (int) round( max( 0, (float) $r['score'] ) * 100 / (float) $r['max_score'] ) : null,
			);
		}
		usort(
			$out,
			function ( $a, $b ) {
				return (int) $a['avg'] - (int) $b['avg'];
			}
		);
		return $out;
	}

	/**
	 * Personality keywords: how often each was picked, and how many attempts each one topped.
	 *
	 * @param array $f Filters.
	 * @return array{picked:array,top:array,attempts:int}
	 */
	public static function keywords( array $f ) {
		global $wpdb;
		Indexer::catch_up( 300 );
		list( $w, $vals ) = self::answers_where( $f );
		$rows             = (array) $wpdb->get_results( self::prep( 'SELECT x.attempt_id, x.keyword FROM ' . Indexer::t() . ' x JOIN ' . Attempt::table() . " a ON a.id = x.attempt_id WHERE {$w} AND x.keyword <> '' LIMIT 50000", $vals ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$picked           = array();
		$per              = array();
		foreach ( $rows as $r ) {
			foreach ( array_filter( explode( ',', (string) $r['keyword'] ) ) as $k ) {
				$picked[ $k ]                        = ( $picked[ $k ] ?? 0 ) + 1;
				$per[ (int) $r['attempt_id'] ][ $k ] = ( $per[ (int) $r['attempt_id'] ][ $k ] ?? 0 ) + 1;
			}
		}
		$top = array();
		foreach ( $per as $counts ) {
			arsort( $counts );
			$k         = (string) array_key_first( $counts );
			$top[ $k ] = ( $top[ $k ] ?? 0 ) + 1;
		}
		arsort( $picked );
		arsort( $top );
		return array(
			'picked'   => $picked,
			'top'      => $top,
			'attempts' => count( $per ),
		);
	}

	/**
	 * Results in each score range (Exam › Results › Messages by score range).
	 *
	 * @param int   $exam_id Exam.
	 * @param array $f       Filters.
	 * @return array{by:string,rows:array,total:int}
	 */
	public static function intervals( $exam_id, array $f ) {
		global $wpdb;
		$s                = Settings::exam( (int) $exam_id );
		$by               = (string) ( $s['exam_display_score_by'] ?? 'by_percentage' );
		$list             = array_values( array_filter( (array) ( $s['intervals'] ?? array() ), 'is_array' ) );
		$f['exam']        = (int) $exam_id;
		list( $w, $vals ) = self::where( $f );
		$atts             = (array) $wpdb->get_results( self::prep( 'SELECT id, percent, score FROM ' . Attempt::table() . " WHERE {$w} AND status = 'graded' LIMIT 20000", $vals ), ARRAY_A ); // phpcs:ignore WordPress.DB
		if ( ! $list ) {
			// No ranges set: quarters, as a sensible default view.
			foreach ( array( array( 0, 25 ), array( 26, 50 ), array( 51, 75 ), array( 76, 100 ) ) as $q ) {
				$list[] = array(
					'min'     => $q[0],
					'max'     => $q[1],
					'message' => '',
				);
			}
			$by = 'by_percentage';
		}
		$rows = array();
		foreach ( $list as $i => $iv ) {
			$label  = 'by_keywords' === $by ? (string) ( $iv['keyword'] ?? '' ) : ( ( (float) ( $iv['min'] ?? 0 ) + 0 ) . '–' . ( (float) ( $iv['max'] ?? 0 ) + 0 ) . ( 'by_points' === $by ? '' : '%' ) );
			$rows[] = array(
				'label'   => $label,
				'message' => wp_strip_all_tags( (string) ( $iv['message'] ?? '' ) ),
				'count'   => 0,
				'min'     => (float) ( $iv['min'] ?? 0 ),
				'max'     => (float) ( $iv['max'] ?? 0 ),
				'keyword' => (string) ( $iv['keyword'] ?? '' ),
			);
		}
		if ( 'by_keywords' === $by ) {
			$tops = array();
			$ids  = array_map( 'intval', wp_list_pluck( $atts, 'id' ) );
			if ( $ids ) {
				foreach ( (array) $wpdb->get_results( 'SELECT attempt_id, keyword FROM ' . Indexer::t() . " WHERE keyword <> '' AND attempt_id IN (" . implode( ',', $ids ) . ')', ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB
					foreach ( array_filter( explode( ',', (string) $r['keyword'] ) ) as $k ) {
						$tops[ (int) $r['attempt_id'] ][ $k ] = ( $tops[ (int) $r['attempt_id'] ][ $k ] ?? 0 ) + 1;
					}
				}
			}
			foreach ( $tops as $counts ) {
				arsort( $counts );
				$k = (string) array_key_first( $counts );
				foreach ( $rows as &$r ) {
					if ( '' !== $r['keyword'] && strtoupper( $r['keyword'] ) === strtoupper( $k ) ) {
						++$r['count'];
						break;
					}
				}
				unset( $r );
			}
		} else {
			foreach ( $atts as $a ) {
				$v = 'by_points' === $by ? (float) $a['score'] : (float) $a['percent'];
				foreach ( $rows as &$r ) {
					if ( $v >= $r['min'] && $v <= $r['max'] + ( 'by_points' === $by ? 0 : 0.999 ) ) {
						++$r['count'];
						break;
					}
				}
				unset( $r );
			}
		}
		return array(
			'by'    => $by,
			'rows'  => $rows,
			'total' => count( $atts ),
		);
	}

	/* ----------------------------------------------------------- leaderboard */

	/**
	 * Leaderboard.
	 *
	 * @param array  $f     Filters.
	 * @param string $group user | email | none.
	 * @param string $mode  best | average | first | sum.
	 * @param int    $limit Rows.
	 * @return array[] key, name, email, user_id, percent, score, max, time, tries, exams, attempt (best attempt id).
	 */
	public static function leaderboard( array $f, $group = 'user', $mode = 'best', $limit = 100 ) {
		global $wpdb;
		list( $w, $vals ) = self::where( $f );
		$rows             = (array) $wpdb->get_results( self::prep( 'SELECT id, exam_id, user_id, guest, percent, score, max_score, time_spent, finished_at, started_at FROM ' . Attempt::table() . " WHERE {$w} AND status = 'graded' ORDER BY id ASC LIMIT 50000", $vals ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$by               = array();
		foreach ( $rows as $r ) {
			$g     = json_decode( (string) $r['guest'], true );
			$email = (int) $r['user_id'] ? (string) get_the_author_meta( 'user_email', (int) $r['user_id'] ) : strtolower( (string) ( $g['email'] ?? '' ) );
			if ( 'none' === $group ) {
				$key = 'a' . $r['id'];
			} elseif ( 'email' === $group ) {
				$key = '' !== $email ? 'e' . strtolower( $email ) : 'a' . $r['id'];
			} else {
				$key = (int) $r['user_id'] ? 'u' . $r['user_id'] : ( '' !== $email ? 'e' . strtolower( $email ) : 'a' . $r['id'] );
			}
			if ( ! isset( $by[ $key ] ) ) {
				$by[ $key ] = array(
					'key'   => $key,
					'list'  => array(),
					'exams' => array(),
				);
			}
			$by[ $key ]['list'][]                       = $r;
			$by[ $key ]['exams'][ (int) $r['exam_id'] ] = true;
		}
		$out = array();
		foreach ( $by as $key => $b ) {
			$list = $b['list'];
			$best = $list[0];
			foreach ( $list as $r ) {
				if ( (float) $r['percent'] > (float) $best['percent'] || ( (float) $r['percent'] === (float) $best['percent'] && (int) $r['time_spent'] < (int) $best['time_spent'] ) ) {
					$best = $r;
				}
			}
			$pcts  = array_map( 'floatval', wp_list_pluck( $list, 'percent' ) );
			$pts   = array_map( 'floatval', wp_list_pluck( $list, 'score' ) );
			$maxes = array_map( 'floatval', wp_list_pluck( $list, 'max_score' ) );
			switch ( $mode ) {
				case 'average':
					$pct   = array_sum( $pcts ) / count( $pcts );
					$score = array_sum( $pts ) / count( $pts );
					$max   = array_sum( $maxes ) / count( $maxes );
					$time  = (int) round( array_sum( wp_list_pluck( $list, 'time_spent' ) ) / count( $list ) );
					break;
				case 'first':
					$pct   = (float) $list[0]['percent'];
					$score = (float) $list[0]['score'];
					$max   = (float) $list[0]['max_score'];
					$time  = (int) $list[0]['time_spent'];
					$best  = $list[0];
					break;
				case 'sum':
					$pct   = array_sum( $pcts ) / count( $pcts );
					$score = array_sum( $pts );
					$max   = array_sum( $maxes );
					$time  = (int) array_sum( wp_list_pluck( $list, 'time_spent' ) );
					break;
				default:
					$pct   = (float) $best['percent'];
					$score = (float) $best['score'];
					$max   = (float) $best['max_score'];
					$time  = (int) $best['time_spent'];
			}
			$p     = Results::person(
				array(
					'user_id' => (int) $best['user_id'],
					'guest'   => (array) json_decode( (string) $best['guest'], true ),
				)
			);
			$out[] = array(
				'key'     => $key,
				'name'    => $p['name'],
				'email'   => $p['email'],
				'guest'   => $p['guest'],
				'user_id' => (int) $best['user_id'],
				'percent' => round( $pct, 1 ),
				'score'   => round( $score, 2 ),
				'max'     => round( $max, 2 ),
				'time'    => $time,
				'tries'   => count( $list ),
				'exams'   => count( $b['exams'] ),
				'attempt' => (int) $best['id'],
				'exam_id' => (int) $best['exam_id'],
				'date'    => (string) ( $best['finished_at'] ? $best['finished_at'] : $best['started_at'] ),
			);
		}
		usort(
			$out,
			function ( $x, $y ) use ( $mode ) {
				$a = 'sum' === $mode ? $x['score'] : $x['percent'];
				$b = 'sum' === $mode ? $y['score'] : $y['percent'];
				if ( (float) $a === (float) $b ) {
					return $x['time'] - $y['time'];
				}
				return (float) $b > (float) $a ? 1 : -1;
			}
		);
		return array_slice( $out, 0, max( 1, (int) $limit ) );
	}

	/* ---------------------------------------------------------------- global */

	/**
	 * Numbers for the whole site (Statistics with no exam picked).
	 *
	 * @param array $f Filters.
	 * @return array
	 */
	public static function global_numbers( array $f ) {
		global $wpdb;
		$exams   = self::exam_ids( $f );
		$counts  = wp_count_posts( Exam::TYPE );
		$q_total = (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . Installer::table( 'questions' ) . " WHERE status = 'publish'" ); // phpcs:ignore WordPress.DB
		$rep_w   = null !== $exams ? ' AND exam_id IN (' . ( $exams ? implode( ',', array_map( 'intval', $exams ) ) : '0' ) . ')' : '';
		$reports = (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . Installer::table( 'question_reports' ) . " WHERE status = 'open'" . $rep_w ); // phpcs:ignore WordPress.DB
		$rv_w    = null !== $exams ? ' AND exam_id IN (' . ( $exams ? implode( ',', array_map( 'intval', $exams ) ) : '0' ) . ')' : '';
		$rating  = $wpdb->get_row( 'SELECT AVG(rating) a, COUNT(*) n FROM ' . Attempt::table() . ' WHERE rating IS NOT NULL' . $rv_w, ARRAY_A ); // phpcs:ignore WordPress.DB
		return array(
			'exams'     => null === $exams ? (int) ( $counts->publish ?? 0 ) : count( $exams ),
			'drafts'    => null === $exams ? (int) ( $counts->draft ?? 0 ) : 0,
			'questions' => $q_total,
			'reports'   => $reports,
			'rating'    => $rating && (int) $rating['n'] ? round( (float) $rating['a'], 1 ) : null,
			'ratings'   => $rating ? (int) $rating['n'] : 0,
		);
	}

	/**
	 * Question reports per day (global statistics).
	 *
	 * @param array $f    Filters.
	 * @param int   $days Days.
	 * @return array day => count
	 */
	public static function reports_per_day( array $f, $days = 30 ) {
		global $wpdb;
		$exams = self::exam_ids( $f );
		$to    = ! empty( $f['to'] ) ? $f['to'] : wp_date( 'Y-m-d' );
		$from  = ! empty( $f['from'] ) ? $f['from'] : wp_date( 'Y-m-d', strtotime( $to . ' 12:00 UTC' ) - ( $days - 1 ) * DAY_IN_SECONDS );
		$off   = self::offset();
		$rows  = (array) $wpdb->get_results( $wpdb->prepare( 'SELECT DATE(DATE_ADD(created_at, INTERVAL ' . $off . ' SECOND)) d, COUNT(*) n FROM ' . Installer::table( 'question_reports' ) . ' WHERE created_at >= %s AND created_at < %s' . ( null !== $exams ? ' AND exam_id IN (' . ( $exams ? implode( ',', array_map( 'intval', $exams ) ) : '0' ) . ')' : '' ) . ' GROUP BY d', gmdate( 'Y-m-d H:i:s', strtotime( $from . ' 00:00 UTC' ) - $off ), gmdate( 'Y-m-d H:i:s', strtotime( $to . ' 00:00 UTC' ) - $off + DAY_IN_SECONDS ) ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$by    = array();
		foreach ( $rows as $r ) {
			$by[ $r['d'] ] = (int) $r['n'];
		}
		$out = array();
		for ( $ts = strtotime( $from . ' 12:00 UTC' ), $end = strtotime( $to . ' 12:00 UTC' ); $ts <= $end; $ts += DAY_IN_SECONDS ) {
			$d         = gmdate( 'Y-m-d', $ts );
			$out[ $d ] = $by[ $d ] ?? 0;
		}
		return $out;
	}
}
