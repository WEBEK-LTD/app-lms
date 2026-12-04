<?php
/**
 * Read-only queries behind the public pages: leaderboards and ranks, result
 * lists, statistics, activity, popular and recent exams, question summaries.
 *
 * Every query is prepared or built from integers only, reads at most a few
 * thousand rows and is cached for the request (and, for the heavier
 * summaries, for a few minutes keyed by the newest attempt).
 *
 * Package WP5 (front end) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

use YallaExams\Core\Installer;
use YallaExams\Core\UI;
use YallaExams\Grading\Question_Types;
use YallaExams\Models\Attempt;
use YallaExams\Models\Category;
use YallaExams\Models\Exam;
use YallaExams\Models\Question;
use YallaExams\Models\Review;

defined( 'ABSPATH' ) || exit;

final class Data {

	/** Meta key of exams made on the fly (Build your exam, Pick categories). */
	const GENERATED = '_yl_exam_generated';

	/** Most attempts read by one leaderboard or summary. */
	const MAX_ROWS = 5000;

	/** @var array Request cache. */
	private static $cache = array();

	private static function t() {
		return Installer::table( 'attempts' );
	}

	/** Cached value for a key, computed once per request. */
	private static function memo( $key, callable $compute ) {
		if ( ! array_key_exists( $key, self::$cache ) ) {
			self::$cache[ $key ] = $compute();
		}
		return self::$cache[ $key ];
	}

	/** Clears the request cache (tests, after writes). */
	public static function flush() {
		self::$cache = array();
	}

	/* ---------------------------------------------------------------- exams */

	/**
	 * Published exams shown in public lists (not the ones made on the fly).
	 *
	 * @param array $args category (term id or ids), ids, orderby (date|title|random|popular), order, limit, search.
	 * @return int[]
	 */
	public static function exam_ids( array $args = array() ) {
		$q = array(
			'post_type'      => Exam::TYPE,
			'post_status'    => 'publish',
			'posts_per_page' => -1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
			'orderby'        => 'date',
			'order'          => 'DESC',
			'meta_query'     => array( // phpcs:ignore WordPress.DB.SlowDBQuery
				array(
					'key'     => self::GENERATED,
					'compare' => 'NOT EXISTS',
				),
			),
		);
		if ( ! empty( $args['category'] ) ) {
			$q['tax_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery
				array(
					'taxonomy' => Category::TAXONOMY,
					'field'    => 'term_id',
					'terms'    => array_map( 'intval', (array) $args['category'] ),
				),
			);
		}
		if ( ! empty( $args['ids'] ) ) {
			$q['post__in'] = array_map( 'intval', (array) $args['ids'] );
			$q['orderby']  = 'post__in';
		}
		if ( ! empty( $args['search'] ) ) {
			$q['s'] = (string) $args['search'];
		}
		$order = strtolower( (string) ( $args['order'] ?? 'desc' ) );
		switch ( (string) ( $args['orderby'] ?? 'date' ) ) {
			case 'title':
				$q['orderby'] = 'title';
				$q['order']   = 'desc' === $order ? 'DESC' : 'ASC';
				break;
			case 'random':
				$q['orderby'] = 'rand';
				break;
			case 'date':
				if ( empty( $args['ids'] ) ) {
					$q['order'] = 'asc' === $order ? 'ASC' : 'DESC';
				}
				break;
		}
		$ids = array_map( 'intval', get_posts( $q ) );
		if ( 'popular' === ( $args['orderby'] ?? '' ) ) {
			$counts = self::attempt_counts( $ids );
			usort(
				$ids,
				function ( $a, $b ) use ( $counts ) {
					return ( $counts[ $b ] ?? 0 ) <=> ( $counts[ $a ] ?? 0 );
				}
			);
		}
		$limit = (int) ( $args['limit'] ?? 0 );
		return $limit > 0 ? array_slice( $ids, 0, $limit ) : $ids;
	}

	/** Exam ids in exam categories (with their sub-categories). */
	public static function exams_in_categories( array $terms ) {
		$terms = array_filter( array_map( 'intval', $terms ) );
		if ( ! $terms ) {
			return array();
		}
		return self::exam_ids( array( 'category' => $terms ) );
	}

	/** Finished attempts per exam: exam id => count. */
	public static function attempt_counts( array $ids = array() ) {
		$ids = array_filter( array_map( 'intval', $ids ) );
		$key = 'counts:' . implode( ',', $ids );
		return self::memo(
			$key,
			function () use ( $ids ) {
				global $wpdb;
				$where = "status IN ('graded','pending','submitted')" . ( $ids ? ' AND exam_id IN (' . implode( ',', $ids ) . ')' : '' );
				$out   = array();
				foreach ( (array) $wpdb->get_results( 'SELECT exam_id, COUNT(*) n FROM ' . self::t() . " WHERE {$where} GROUP BY exam_id", ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB
					$out[ (int) $r['exam_id'] ] = (int) $r['n'];
				}
				return $out;
			}
		);
	}

	/**
	 * What a card or a row shows about an exam.
	 *
	 * @param int $id Exam.
	 * @return array
	 */
	public static function exam_card( $id ) {
		$id = (int) $id;
		return self::memo(
			'card:' . $id,
			function () use ( $id ) {
				$p     = get_post( $id );
				$s     = Exam::settings( $id );
				$tot   = Exam::totals( $id );
				$terms = get_the_terms( $id, Category::TAXONOMY );
				$cats  = array();
				foreach ( is_array( $terms ) ? $terms : array() as $t ) {
					$cats[ (int) $t->term_id ] = $t->name;
				}
				$rating = self::rating( $id );
				$counts = self::attempt_counts( array( $id ) );
				return array(
					'id'        => $id,
					'title'     => get_the_title( $id ),
					'url'       => get_permalink( $id ),
					'excerpt'   => $p ? wp_trim_words( wp_strip_all_tags( '' !== $p->post_excerpt ? $p->post_excerpt : strip_shortcodes( $p->post_content ) ), 22, '…' ) : '',
					'image'     => (string) get_the_post_thumbnail_url( $id, 'medium_large' ),
					'image_alt' => trim( (string) get_post_meta( (int) get_post_thumbnail_id( $id ), '_wp_attachment_image_alt', true ) ),
					'cats'      => $cats,
					'questions' => (int) $tot['questions'],
					'points'    => (float) $tot['points'],
					'minutes'   => (int) $s['time_limit'],
					'pass'      => (int) $s['pass_mark'],
					'taken'     => (int) ( $counts[ $id ] ?? 0 ),
					'rating'    => $rating,
					'date'      => $p ? get_the_date( '', $p ) : '',
					'author'    => $p ? get_the_author_meta( 'display_name', (int) $p->post_author ) : '',
				);
			}
		);
	}

	/** Average stars: { avg|null, count }. Reviews first, else the ratings on attempts. */
	public static function rating( $exam_id ) {
		$r = Review::summary( (int) $exam_id );
		if ( ! empty( $r['count'] ) ) {
			return array(
				'avg'   => round( (float) $r['avg'], 1 ),
				'count' => (int) $r['count'],
			);
		}
		global $wpdb;
		$row = $wpdb->get_row( $wpdb->prepare( 'SELECT AVG(rating) a, COUNT(rating) n FROM ' . self::t() . ' WHERE exam_id = %d AND rating IS NOT NULL', $exam_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		return array(
			'avg'   => $row && (int) $row['n'] ? round( (float) $row['a'], 1 ) : null,
			'count' => $row ? (int) $row['n'] : 0,
		);
	}

	/* ------------------------------------------------------------- attempts */

	/**
	 * Attempts.
	 *
	 * @param array $a exams (int[]|null = all), user, status (graded|finished|any), from, to (Y-m-d),
	 *                 order (asc|desc), limit, offset, columns (SQL column list).
	 * @return array[] Hydrated attempts.
	 */
	public static function attempts( array $a ) {
		global $wpdb;
		list( $where, $vals ) = self::where( $a );
		$order                = 'asc' === ( $a['order'] ?? 'desc' ) ? 'ASC' : 'DESC';
		$limit                = max( 1, min( self::MAX_ROWS, (int) ( $a['limit'] ?? 200 ) ) );
		$offset               = max( 0, (int) ( $a['offset'] ?? 0 ) );
		$sql                  = 'SELECT * FROM ' . self::t() . ' WHERE ' . $where . " ORDER BY id {$order} LIMIT {$limit} OFFSET {$offset}";
		$rows                 = $vals ? $wpdb->get_results( $wpdb->prepare( $sql, $vals ), ARRAY_A ) : $wpdb->get_results( $sql, ARRAY_A ); // phpcs:ignore WordPress.DB
		return array_map( array( Attempt::class, 'hydrate' ), (array) $rows );
	}

	/** Number of attempts matching attempts() filters. */
	public static function count( array $a ) {
		global $wpdb;
		list( $where, $vals ) = self::where( $a );
		$sql                  = 'SELECT COUNT(*) FROM ' . self::t() . ' WHERE ' . $where;
		return (int) ( $vals ? $wpdb->get_var( $wpdb->prepare( $sql, $vals ) ) : $wpdb->get_var( $sql ) ); // phpcs:ignore WordPress.DB
	}

	/** WHERE clause and values for attempts(). */
	private static function where( array $a ) {
		$w = array();
		$v = array();
		$s = (string) ( $a['status'] ?? 'finished' );
		if ( 'graded' === $s ) {
			$w[] = "status = 'graded'";
		} elseif ( 'finished' === $s ) {
			$w[] = "status IN ('graded','pending','submitted')";
		} elseif ( 'any' !== $s ) {
			$w[] = 'status = %s';
			$v[] = $s;
		} else {
			$w[] = '1=1';
		}
		if ( array_key_exists( 'exams', $a ) && null !== $a['exams'] ) {
			$ids = array_filter( array_map( 'intval', (array) $a['exams'] ) );
			$w[] = 'exam_id IN (' . ( $ids ? implode( ',', $ids ) : '0' ) . ')';
		}
		if ( ! empty( $a['user'] ) ) {
			$w[] = 'user_id = %d';
			$v[] = (int) $a['user'];
		}
		if ( isset( $a['read'] ) ) {
			$w[] = 'is_read = %d';
			$v[] = $a['read'] ? 1 : 0;
		}
		foreach ( array(
			'from' => '>=',
			'to'   => '<=',
		) as $k => $op ) {
			if ( ! empty( $a[ $k ] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $a[ $k ] ) ) {
				$w[] = "COALESCE(finished_at, started_at) {$op} %s";
				$v[] = $a[ $k ] . ( 'from' === $k ? ' 00:00:00' : ' 23:59:59' );
			} elseif ( ! empty( $a[ $k ] ) && preg_match( '/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/', (string) $a[ $k ] ) ) {
				// A moment in UTC (e.g. since a chain was started over).
				$w[] = "COALESCE(finished_at, started_at) {$op} %s";
				$v[] = (string) $a[ $k ];
			}
		}
		if ( isset( $a['min_percent'] ) ) {
			$w[] = 'percent >= %f';
			$v[] = (float) $a['min_percent'];
		}
		if ( isset( $a['passed'] ) ) {
			$w[] = 'passed = %d';
			$v[] = $a['passed'] ? 1 : 0;
		}
		return array( implode( ' AND ', $w ), $v );
	}

	/** Who took an attempt: { id, name, email, avatar, key(user|email) }. */
	public static function person( array $a ) {
		$uid = (int) $a['user_id'];
		$u   = $uid ? get_userdata( $uid ) : null;
		if ( $u ) {
			return array(
				'id'    => $uid,
				'name'  => UI::user_name( $u ),
				'email' => (string) $u->user_email,
				'url'   => (string) get_avatar_url( $uid, array( 'size' => 80 ) ),
			);
		}
		$g = (array) $a['guest'];
		return array(
			'id'    => 0,
			'name'  => '' !== trim( (string) ( $g['name'] ?? '' ) ) ? (string) $g['name'] : __( 'Guest', 'yalla-exams' ),
			'email' => (string) ( $g['email'] ?? '' ),
			'url'   => ! empty( $g['email'] ) ? (string) get_avatar_url( (string) $g['email'], array( 'size' => 80 ) ) : '',
		);
	}

	/* ---------------------------------------------------------- leaderboards */

	/**
	 * A leaderboard.
	 *
	 * @param array $a exams (int[]|null), group (user|email|none), score (avg|best|first|total), limit,
	 *                 from, to, offset.
	 * @return array{rows:array,total:int}
	 */
	public static function leaderboard( array $a ) {
		$key = 'lb:' . md5( wp_json_encode( $a ) );
		return self::memo(
			$key,
			function () use ( $a ) {
				$rows   = self::attempts(
					array(
						'exams'  => $a['exams'] ?? null,
						'status' => 'graded',
						'from'   => $a['from'] ?? '',
						'to'     => $a['to'] ?? '',
						'order'  => 'asc',
						'limit'  => self::MAX_ROWS,
					)
				);
				$group  = (string) ( $a['group'] ?? 'user' );
				$mode   = (string) ( $a['score'] ?? 'best' );
				$groups = array();
				foreach ( $rows as $r ) {
					if ( null === $r['percent'] || ! empty( $r['anonymous'] ) ) {
						continue;
					}
					$p = self::person( $r );
					if ( 'none' === $group ) {
						$k = 'a' . $r['id'];
					} elseif ( 'email' === $group ) {
						$k = '' !== $p['email'] ? 'e' . strtolower( $p['email'] ) : 'a' . $r['id'];
					} else {
						$k = $p['id'] ? 'u' . $p['id'] : ( '' !== $p['email'] ? 'e' . strtolower( $p['email'] ) : 'a' . $r['id'] );
					}
					if ( ! isset( $groups[ $k ] ) ) {
						$groups[ $k ] = array(
							'person'   => $p,
							'list'     => array(),
							'by_exam'  => array(),
							'attempts' => 0,
						);
					}
					$groups[ $k ]['list'][] = $r;
					++$groups[ $k ]['attempts'];
					$e = (int) $r['exam_id'];
					if ( ! isset( $groups[ $k ]['by_exam'][ $e ] ) || (float) $r['percent'] > (float) $groups[ $k ]['by_exam'][ $e ]['percent'] ) {
						$groups[ $k ]['by_exam'][ $e ] = $r;
					}
				}
				$out = array();
				foreach ( $groups as $g ) {
					$list = $g['list'];
					switch ( $mode ) {
						case 'avg':
							$pct  = array_sum( wp_list_pluck( $list, 'percent' ) ) / count( $list );
							$pts  = array_sum( wp_list_pluck( $list, 'score' ) ) / count( $list );
							$max  = array_sum( wp_list_pluck( $list, 'max_score' ) ) / count( $list );
							$time = array_sum( wp_list_pluck( $list, 'time_spent' ) ) / count( $list );
							break;
						case 'first':
							$pct  = (float) $list[0]['percent'];
							$pts  = (float) $list[0]['score'];
							$max  = (float) $list[0]['max_score'];
							$time = (int) $list[0]['time_spent'];
							break;
						case 'total':
							$best = array_values( $g['by_exam'] );
							$pts  = array_sum( wp_list_pluck( $best, 'score' ) );
							$max  = array_sum( wp_list_pluck( $best, 'max_score' ) );
							$pct  = $max > 0 ? $pts / $max * 100 : 0;
							$time = array_sum( wp_list_pluck( $best, 'time_spent' ) );
							break;
						default:
							$top = $list[0];
							foreach ( $list as $r ) {
								if ( (float) $r['percent'] > (float) $top['percent'] || ( (float) $r['percent'] === (float) $top['percent'] && (int) $r['time_spent'] < (int) $top['time_spent'] ) ) {
									$top = $r;
								}
							}
							$pct  = (float) $top['percent'];
							$pts  = (float) $top['score'];
							$max  = (float) $top['max_score'];
							$time = (int) $top['time_spent'];
					}
					$out[] = array(
						'person'   => $g['person'],
						'percent'  => round( (float) $pct, 1 ),
						'points'   => round( (float) $pts, 2 ),
						'max'      => round( (float) $max, 2 ),
						'time'     => (int) round( (float) $time ),
						'attempts' => $g['attempts'],
						'exams'    => count( $g['by_exam'] ),
						'sort'     => 'total' === $mode ? (float) $pts : (float) $pct,
					);
				}
				usort(
					$out,
					function ( $x, $y ) {
						if ( $x['sort'] !== $y['sort'] ) {
							return $y['sort'] <=> $x['sort'];
						}
						return $x['time'] <=> $y['time'];
					}
				);
				$rank = 0;
				$prev = null;
				foreach ( $out as $i => &$r ) {
					if ( null === $prev || $prev['sort'] !== $r['sort'] || $prev['time'] !== $r['time'] ) {
						$rank = $i + 1;
					}
					$r['rank'] = $rank;
					$prev      = $r;
				}
				unset( $r );
				return array(
					'rows'  => $out,
					'total' => count( $out ),
				);
			}
		);
	}

	/**
	 * Where a person stands on a leaderboard.
	 *
	 * @param array $a       leaderboard() arguments.
	 * @param int   $user_id Person.
	 * @return array|null { rank, total, row }
	 */
	public static function rank( array $a, $user_id ) {
		if ( ! $user_id ) {
			return null;
		}
		$a['group'] = 'email' === ( $a['group'] ?? 'user' ) ? 'email' : 'user';
		$lb         = self::leaderboard( $a );
		$u          = get_userdata( (int) $user_id );
		foreach ( $lb['rows'] as $r ) {
			if ( (int) $r['person']['id'] === (int) $user_id || ( $u && 'email' === $a['group'] && strtolower( $r['person']['email'] ) === strtolower( $u->user_email ) ) ) {
				return array(
					'rank'  => $r['rank'],
					'total' => $lb['total'],
					'row'   => $r,
				);
			}
		}
		return array(
			'rank'  => 0,
			'total' => $lb['total'],
			'row'   => null,
		);
	}

	/* ------------------------------------------------------------- numbers */

	/** Average percent of graded attempts (optionally one person's), or null. */
	public static function average( $exams = null, $user_id = 0 ) {
		global $wpdb;
		$w = "status = 'graded'";
		if ( null !== $exams ) {
			$ids = array_filter( array_map( 'intval', $exams ) );
			$w  .= ' AND exam_id IN (' . ( $ids ? implode( ',', $ids ) : '0' ) . ')';
		}
		if ( $user_id ) {
			$w .= $wpdb->prepare( ' AND user_id = %d', $user_id );
		}
		$v = $wpdb->get_var( 'SELECT AVG(percent) FROM ' . self::t() . ' WHERE ' . $w ); // phpcs:ignore WordPress.DB
		return null === $v ? null : round( (float) $v, 1 );
	}

	/**
	 * People (signed-in users by id, guests by email) with an attempt matching filters.
	 *
	 * @param array $a attempts() filters.
	 * @return int
	 */
	public static function people_count( array $a ) {
		$seen = array();
		foreach ( self::attempts( array_merge( $a, array( 'limit' => self::MAX_ROWS ) ) ) as $r ) {
			$p = self::person( $r );
			$seen[ $p['id'] ? 'u' . $p['id'] : 'e' . strtolower( $p['email'] ) . ( '' === $p['email'] ? $r['id'] : '' ) ] = 1;
		}
		return count( $seen );
	}

	/** Seconds a person spent on finished attempts (one exam or all). */
	public static function time_spent( $user_id, $exam_id = 0 ) {
		global $wpdb;
		$sql = $wpdb->prepare( 'SELECT SUM(time_spent) FROM ' . self::t() . " WHERE user_id = %d AND status IN ('graded','pending','submitted')", $user_id ); // phpcs:ignore WordPress.DB
		if ( $exam_id ) {
			$sql .= $wpdb->prepare( ' AND exam_id = %d', $exam_id );
		}
		return (int) $wpdb->get_var( $sql ); // phpcs:ignore WordPress.DB
	}

	/** Distinct exams a person passed (of a list, or all). */
	public static function passed_exams( $user_id, $exams = null ) {
		global $wpdb;
		$w = $wpdb->prepare( "user_id = %d AND status = 'graded' AND passed = 1", $user_id );
		if ( null !== $exams ) {
			$ids = array_filter( array_map( 'intval', $exams ) );
			$w  .= ' AND exam_id IN (' . ( $ids ? implode( ',', $ids ) : '0' ) . ')';
		}
		return (int) $wpdb->get_var( 'SELECT COUNT(DISTINCT exam_id) FROM ' . self::t() . ' WHERE ' . $w ); // phpcs:ignore WordPress.DB
	}

	/**
	 * A person's points on exams: the sum of every attempt or of the best per exam.
	 *
	 * @return array{points:float,max:float,exams:int}
	 */
	public static function points( $user_id, $exams = null, $mode = 'all' ) {
		$rows = self::attempts(
			array(
				'exams'  => $exams,
				'user'   => (int) $user_id,
				'status' => 'graded',
				'limit'  => self::MAX_ROWS,
			)
		);
		if ( 'best' === $mode ) {
			$best = array();
			foreach ( $rows as $r ) {
				$e = (int) $r['exam_id'];
				if ( ! isset( $best[ $e ] ) || (float) $r['score'] > (float) $best[ $e ]['score'] ) {
					$best[ $e ] = $r;
				}
			}
			$rows = array_values( $best );
		}
		return array(
			'points' => round( array_sum( array_map( 'floatval', wp_list_pluck( $rows, 'score' ) ) ), 2 ),
			'max'    => round( array_sum( array_map( 'floatval', wp_list_pluck( $rows, 'max_score' ) ) ), 2 ),
			'exams'  => count( array_unique( wp_list_pluck( $rows, 'exam_id' ) ) ),
		);
	}

	/** A person's best graded attempt on an exam, or null. */
	public static function best( $user_id, $exam_id ) {
		$best = null;
		foreach ( Attempt::of( (int) $user_id, (int) $exam_id ) as $a ) {
			if ( 'graded' === $a['status'] && null !== $a['percent'] && ( ! $best || (float) $a['percent'] > (float) $best['percent'] ) ) {
				$best = $a;
			}
		}
		return $best;
	}

	/* ------------------------------------------------------------ over time */

	/**
	 * Finished attempts per day for the last N days (site time), oldest first.
	 *
	 * @param array $a exams (int[]|null), user, days.
	 * @return array<string,int> Y-m-d => count.
	 */
	public static function per_day( array $a ) {
		global $wpdb;
		$days = max( 7, min( 365, (int) ( $a['days'] ?? 30 ) ) );
		$off  = (int) round( (float) get_option( 'gmt_offset' ) * HOUR_IN_SECONDS );
		$from = gmdate( 'Y-m-d H:i:s', time() - $days * DAY_IN_SECONDS );
		$w    = $wpdb->prepare( "status IN ('graded','pending','submitted') AND finished_at >= %s", $from );
		if ( array_key_exists( 'exams', $a ) && null !== $a['exams'] ) {
			$ids = array_filter( array_map( 'intval', (array) $a['exams'] ) );
			$w  .= ' AND exam_id IN (' . ( $ids ? implode( ',', $ids ) : '0' ) . ')';
		}
		if ( ! empty( $a['user'] ) ) {
			$w .= $wpdb->prepare( ' AND user_id = %d', $a['user'] );
		}
		$got = array();
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( 'SELECT DATE(DATE_ADD(finished_at, INTERVAL %d SECOND)) d, COUNT(*) n FROM ' . self::t() . " WHERE {$w} GROUP BY d", $off ), ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB
			$got[ (string) $r['d'] ] = (int) $r['n'];
		}
		$out = array();
		for ( $i = $days - 1; $i >= 0; $i-- ) {
			$d         = gmdate( 'Y-m-d', time() + $off - $i * DAY_IN_SECONDS );
			$out[ $d ] = $got[ $d ] ?? 0;
		}
		return $out;
	}

	/** A person's graded attempts on an exam, oldest first: [ { date, percent, points, max } ]. */
	public static function progress( $user_id, $exam_id ) {
		$out = array();
		foreach ( array_reverse( Attempt::of( (int) $user_id, (int) $exam_id ) ) as $a ) {
			if ( 'graded' === $a['status'] && null !== $a['percent'] ) {
				$out[] = array(
					'date'    => (string) $a['finished_at'],
					'percent' => (float) $a['percent'],
					'points'  => (float) $a['score'],
					'max'     => (float) $a['max_score'],
				);
			}
		}
		return $out;
	}

	/**
	 * How many graded attempts fell in each result message range of an exam.
	 *
	 * @return array[] [ { label, min, max, count } ]
	 */
	public static function intervals( $exam_id ) {
		$s    = Exam::settings( (int) $exam_id );
		$iv   = array();
		$defs = array_values(
			array_filter(
				(array) $s['intervals'],
				function ( $i ) {
					return is_array( $i ) && '' === (string) ( $i['keyword'] ?? '' );
				}
			)
		);
		if ( ! $defs ) {
			// No ranges set: tenths.
			for ( $i = 0; $i < 100; $i += 10 ) {
				$defs[] = array(
					'min' => $i,
					'max' => 90 === $i ? 100 : $i + 9,
				);
			}
		}
		foreach ( $defs as $d ) {
			$iv[] = array(
				'label' => (int) $d['min'] . '–' . (int) $d['max'] . '%',
				'min'   => (int) $d['min'],
				'max'   => (int) $d['max'],
				'count' => 0,
			);
		}
		foreach ( self::attempts(
			array(
				'exams'  => array( (int) $exam_id ),
				'status' => 'graded',
				'limit'  => self::MAX_ROWS,
			)
		) as $a ) {
			$p = (float) $a['percent'];
			foreach ( $iv as &$r ) {
				if ( $p >= $r['min'] && $p < $r['max'] + 1 ) {
					++$r['count'];
					break;
				}
			}
			unset( $r );
		}
		return $iv;
	}

	/* --------------------------------------------------- question summaries */

	/** Id of the newest attempt on an exam (cache key part). */
	private static function newest( $exam_id ) {
		global $wpdb;
		return (int) $wpdb->get_var( $wpdb->prepare( 'SELECT MAX(id) FROM ' . self::t() . ' WHERE exam_id = %d', $exam_id ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * Answers to each question of an exam: how many answered, how many right,
	 * and, for choice questions, how often each answer was picked.
	 *
	 * @param int      $exam_id     Exam.
	 * @param int|null $question_id Only this question.
	 * @return array[] [ { id, title, type, answered, right, wrong, skipped, total, options:[ {id,text,correct,count} ] } ]
	 */
	public static function question_summary( $exam_id, $question_id = null ) {
		$exam_id = (int) $exam_id;
		$tkey    = 'yx_qsum_' . $exam_id . '_' . self::newest( $exam_id );
		$all     = get_transient( $tkey );
		if ( ! is_array( $all ) ) {
			$all  = array();
			$exam = Exam::settings( $exam_id );
			$rows = self::attempts(
				array(
					'exams'  => array( $exam_id ),
					'status' => 'finished',
					'limit'  => 2000,
				)
			);
			$ids  = array();
			foreach ( $rows as $a ) {
				foreach ( $a['questions'] as $q ) {
					$ids[ (int) $q['id'] ] = true;
				}
			}
			foreach ( Exam::items( $exam_id ) as $it ) {
				if ( ! empty( $it['q'] ) ) {
					$ids[ (int) $it['q'] ] = true;
				}
			}
			$qs = Question::many( array_keys( $ids ) );
			foreach ( $qs as $id => $q ) {
				if ( 'info' === $q['type'] ) {
					continue;
				}
				$opts = array();
				foreach ( (array) $q['answers'] as $ans ) {
					if ( isset( $ans['id'], $ans['text'] ) ) {
						$opts[ (string) $ans['id'] ] = array(
							'id'      => (string) $ans['id'],
							'text'    => wp_strip_all_tags( (string) $ans['text'] ),
							'correct' => ! empty( $ans['correct'] ),
							'count'   => 0,
						);
					}
				}
				if ( 'true_false' === $q['type'] ) {
					foreach ( array(
						'true'  => __( 'True', 'yalla-exams' ),
						'false' => __( 'False', 'yalla-exams' ),
					) as $v => $l ) {
						$opts[ $v ] = array(
							'id'      => $v,
							'text'    => $l,
							'correct' => (string) $q['settings']['correct'] === $v,
							'count'   => 0,
						);
					}
				}
				$all[ $id ] = array(
					'id'       => $id,
					'title'    => (string) $q['title'],
					'content'  => wp_strip_all_tags( (string) $q['content'] ),
					'type'     => (string) $q['type'],
					'label'    => Question_Types::label( $q ),
					'answered' => 0,
					'right'    => 0,
					'wrong'    => 0,
					'skipped'  => 0,
					'pending'  => 0,
					'total'    => 0,
					'texts'    => array(),
					'options'  => $opts,
				);
			}
			foreach ( $rows as $a ) {
				foreach ( $a['questions'] as $served ) {
					$qid = (int) $served['id'];
					if ( ! isset( $all[ $qid ], $qs[ $qid ] ) ) {
						continue;
					}
					$q = $qs[ $qid ];
					if ( isset( $served['points'] ) ) {
						$q['points'] = (float) $served['points'];
					}
					$v = $a['responses'][ $qid ]['v'] ?? null;
					++$all[ $qid ]['total'];
					if ( ! Question_Types::answered( $q, $v ) ) {
						++$all[ $qid ]['skipped'];
						continue;
					}
					++$all[ $qid ]['answered'];
					$g = Question_Types::grade( $q, $v, $exam );
					if ( ! empty( $g['pending'] ) ) {
						++$all[ $qid ]['pending'];
					} elseif ( true === $g['correct'] ) {
						++$all[ $qid ]['right'];
					} elseif ( false === $g['correct'] ) {
						++$all[ $qid ]['wrong'];
					}
					foreach ( (array) ( is_bool( $v ) ? ( $v ? 'true' : 'false' ) : $v ) as $pick ) {
						if ( is_scalar( $pick ) && isset( $all[ $qid ]['options'][ (string) $pick ] ) ) {
							++$all[ $qid ]['options'][ (string) $pick ]['count'];
						}
					}
					if ( ! $all[ $qid ]['options'] && count( $all[ $qid ]['texts'] ) < 50 ) {
						$t = trim( Question_Types::response_text( $q, $v ) );
						if ( '' !== $t ) {
							$k                          = mb_strtolower( mb_substr( $t, 0, 120 ) );
							$all[ $qid ]['texts'][ $k ] = array(
								'text'  => mb_substr( $t, 0, 120 ),
								'count' => ( $all[ $qid ]['texts'][ $k ]['count'] ?? 0 ) + 1,
							);
						}
					}
				}
			}
			foreach ( $all as &$r ) {
				$r['options'] = array_values( $r['options'] );
				$r['texts']   = array_values( $r['texts'] );
				usort(
					$r['texts'],
					function ( $x, $y ) {
						return $y['count'] <=> $x['count'];
					}
				);
				$r['texts'] = array_slice( $r['texts'], 0, 8 );
			}
			unset( $r );
			set_transient( $tkey, $all, 10 * MINUTE_IN_SECONDS );
		}
		if ( null !== $question_id ) {
			return isset( $all[ (int) $question_id ] ) ? array( $all[ (int) $question_id ] ) : array();
		}
		return array_values( $all );
	}

	/** The exams that served a question (newest attempts first). */
	public static function exams_of_question( $question_id ) {
		$ids = \YallaExams\Core\Access::exams_using( (int) $question_id );
		return array_values( array_unique( array_map( 'intval', $ids ) ) );
	}
}
