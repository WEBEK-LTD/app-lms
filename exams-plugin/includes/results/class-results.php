<?php
/**
 * Exam results: finding attempts, statistics per exam and per question,
 * leaderboards, manual grading, deleting an attempt and the Excel export.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Results;

use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\Installer;
use YallaExams\Core\Lms;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Grading\Attempts;
use YallaExams\Grading\Exam_Math;
use YallaExams\Grading\Question_Types;
use YallaExams\Models\Exam;
use YallaExams\Models\Question;
use YallaExams\Player\Extras;

defined( 'ABSPATH' ) || exit;

final class Results {

	public function register() {
		add_action( 'admin_post_yalla_exam_export', array( $this, 'handle_export' ) );
		add_action( 'admin_post_yalla_exam_grade', array( $this, 'handle_grade' ) );
		add_action( 'admin_post_yalla_exam_attempt_delete', array( $this, 'handle_delete_attempt' ) );
		add_action( 'admin_post_yalla_exams_results_bulk', array( $this, 'handle_bulk' ) );
		( new Screens() )->register();
		( new Results_Rest() )->register();
		( new Export() )->register();
		( new \YallaExams\Stats\Indexer() )->register();
		( new \YallaExams\Certificates\Certificates() )->register();
		( new \YallaExams\Mail\Summary_Emails() )->register();
		( new Settings_Fields() )->register();
	}

	/* -------------------------------------------------------------- results */

	private static function t() {
		return Installer::table( 'attempts' );
	}

	/** Status groups shown as tabs on the results screen. */
	public static function status_sql( $group ) {
		switch ( $group ) {
			case 'pending':
				return "status = 'pending'";
			case 'unfinished':
				return "status IN ('abandoned','expired')";
			case 'progress':
				return "status = 'in_progress'";
			case 'open':
				return "status IN ('in_progress','abandoned','expired')";
			case 'passed':
				return "status = 'graded' AND passed = 1";
			case 'failed':
				return "status = 'graded' AND passed = 0";
			case 'any':
				return '1=1';
			default:
				return "status IN ('graded','pending')";
		}
	}

	/**
	 * Attempts for the results screen.
	 *
	 * @param array $args exams (int[]|null), exam, course, group, from, to (Y-m-d, site time), s, limit, offset.
	 * @return array{rows:array,total:int}
	 */
	public static function find( array $args ) {
		global $wpdb;
		$where = array( self::status_sql( (string) ( $args['group'] ?? '' ) ) );
		$vals  = array();
		if ( isset( $args['exams'] ) && null !== $args['exams'] ) {
			$where[] = 'exam_id IN (' . ( $args['exams'] ? implode( ',', array_map( 'intval', $args['exams'] ) ) : '0' ) . ')';
		}
		if ( ! empty( $args['exam'] ) ) {
			$where[] = 'exam_id = %d';
			$vals[]  = (int) $args['exam'];
		}
		if ( ! empty( $args['course'] ) ) {
			$where[] = 'course_id = %d';
			$vals[]  = (int) $args['course'];
		}
		if ( ! empty( $args['user'] ) ) {
			$where[] = 'user_id = %d';
			$vals[]  = (int) $args['user'];
		}
		if ( ! empty( $args['ids'] ) ) {
			$where[] = 'id IN (' . implode( ',', array_map( 'intval', (array) $args['ids'] ) ) . ')';
		}
		if ( isset( $args['read'] ) && '' !== (string) $args['read'] ) {
			$where[] = 'is_read = ' . ( (int) $args['read'] ? 1 : 0 );
		}
		// Export filter: only guests, only signed-in people, or guests who gave a name or email.
		if ( ! empty( $args['who'] ) ) {
			if ( 'guests' === $args['who'] ) {
				$where[] = 'user_id = 0';
			} elseif ( 'users' === $args['who'] ) {
				$where[] = 'user_id > 0';
			} elseif ( 'known' === $args['who'] ) {
				$where[] = "(user_id > 0 OR (guest IS NOT NULL AND guest NOT IN ('', '[]', '{}')))";
			}
		}
		if ( ! empty( $args['cat'] ) ) {
			$in      = \YallaExams\Stats\Stats::exam_ids( array( 'cat' => (int) $args['cat'] ) );
			$where[] = 'exam_id IN (' . ( $in ? implode( ',', array_map( 'intval', $in ) ) : '0' ) . ')';
		}
		$off = (int) ( get_option( 'gmt_offset' ) * HOUR_IN_SECONDS );
		foreach ( array(
			'from' => '>=',
			'to'   => '<',
		) as $k => $op ) {
			if ( ! empty( $args[ $k ] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $args[ $k ] ) ) {
				$ts      = strtotime( $args[ $k ] . ' 00:00:00 UTC' ) - $off + ( 'to' === $k ? DAY_IN_SECONDS : 0 );
				$where[] = 'started_at ' . $op . ' %s';
				$vals[]  = gmdate( 'Y-m-d H:i:s', $ts );
			}
		}
		if ( ! empty( $args['s'] ) ) {
			$like   = '%' . $wpdb->esc_like( (string) $args['s'] ) . '%';
			$users  = get_users(
				array(
					'search'         => '*' . (string) $args['s'] . '*',
					'search_columns' => array( 'user_login', 'user_email', 'display_name' ),
					'fields'         => 'ID',
					'number'         => 200,
				)
			);
			$or     = array( 'guest LIKE %s' );
			$vals[] = $like;
			if ( $users ) {
				$or[] = 'user_id IN (' . implode( ',', array_map( 'intval', $users ) ) . ')';
			}
			if ( ctype_digit( (string) $args['s'] ) ) {
				$or[]   = 'id = %d';
				$vals[] = (int) $args['s'];
			}
			// The attempt's unique code (Settings › Shown in a result's details › Unique code).
			$code = Extras::clean_code( (string) $args['s'] );
			if ( preg_match( '/^[A-Z0-9]{4}-[A-Z0-9]{4}$/', $code ) ) {
				$or[]   = 'code = %s';
				$vals[] = $code;
			}
			$where[] = '(' . implode( ' OR ', $or ) . ')';
		}
		$sqlw  = implode( ' AND ', $where );
		$limit = max( 1, min( 5000, (int) ( $args['limit'] ?? 25 ) ) );
		$off_n = max( 0, (int) ( $args['offset'] ?? 0 ) );
		$count = 'SELECT COUNT(*) FROM ' . self::t() . " WHERE {$sqlw}";
		$sorts = array(
			'date'     => 'id',
			'score'    => 'percent',
			'points'   => 'score',
			'duration' => 'time_spent',
			'exam'     => 'exam_id',
		);
		$col   = $sorts[ (string) ( $args['sort'] ?? 'date' ) ] ?? 'id';
		$dir   = 'asc' === strtolower( (string) ( $args['dir'] ?? '' ) ) ? 'ASC' : 'DESC';
		$sql   = 'SELECT * FROM ' . self::t() . " WHERE {$sqlw} ORDER BY {$col} {$dir}, id DESC LIMIT {$limit} OFFSET {$off_n}";
		$total = (int) $wpdb->get_var( $vals ? $wpdb->prepare( $count, $vals ) : $count ); // phpcs:ignore WordPress.DB
		$rows  = (array) $wpdb->get_results( $vals ? $wpdb->prepare( $sql, $vals ) : $sql, ARRAY_A ); // phpcs:ignore WordPress.DB
		return array(
			'rows'  => array_map( array( __CLASS__, 'hydrate' ), $rows ),
			'total' => $total,
		);
	}

	/**
	 * Per-exam numbers for the exams list.
	 *
	 * @param int[] $ids Exam ids.
	 * @return array<int,array{finished:int,graded:int,average:float|null,passed:int,pending:int}>
	 */
	public static function summary( array $ids ) {
		global $wpdb;
		$ids = array_filter( array_map( 'intval', $ids ) );
		$out = array();
		if ( ! $ids ) {
			return $out;
		}
		$rows = $wpdb->get_results( 'SELECT exam_id, SUM(status IN (\'graded\',\'pending\')) finished, SUM(status = \'graded\') graded, AVG(CASE WHEN status = \'graded\' THEN percent END) average, SUM(status = \'graded\' AND passed = 1) passed, SUM(status = \'pending\') pending FROM ' . self::t() . ' WHERE exam_id IN (' . implode( ',', $ids ) . ') GROUP BY exam_id', ARRAY_A ); // phpcs:ignore WordPress.DB
		foreach ( (array) $rows as $r ) {
			$out[ (int) $r['exam_id'] ] = array(
				'finished' => (int) $r['finished'],
				'graded'   => (int) $r['graded'],
				'average'  => null !== $r['average'] ? round( (float) $r['average'], 1 ) : null,
				'passed'   => (int) $r['passed'],
				'pending'  => (int) $r['pending'],
			);
		}
		return $out;
	}

	public static function count( array $args ) {
		$args['limit'] = 1;
		return self::find( $args )['total'];
	}

	private static function hydrate( $r ) {
		return \YallaExams\Models\Attempt::hydrate( $r );
	}

	/** Who took an attempt: name, email and whether it was a guest. */
	public static function person( array $a ) {
		$u = $a['user_id'] ? get_userdata( $a['user_id'] ) : null;
		if ( $u ) {
			$phone = preg_replace( '/\D/', '', (string) get_user_meta( $u->ID, Lms::PHONE_META, true ) );
			return array(
				'name'  => UI::user_name( $u ),
				'email' => $u->user_email,
				'phone' => '' !== $phone ? '+' . $phone : '',
				'guest' => false,
			);
		}
		return array(
			'name'  => '' !== (string) ( $a['guest']['name'] ?? '' ) ? (string) $a['guest']['name'] : __( 'Guest', 'yalla-exams' ),
			'email' => (string) ( $a['guest']['email'] ?? '' ),
			'phone' => (string) ( $a['guest']['phone'] ?? '' ),
			'guest' => true,
		);
	}

	public static function initials( $name ) {
		$w = preg_split( '/\s+/u', trim( (string) $name ) );
		return mb_strtoupper( mb_substr( (string) $w[0], 0, 1 ) . ( isset( $w[1] ) ? "\u{200C}" . mb_substr( $w[1], 0, 1 ) : '' ) );
	}

	/** 12:05 or 1:02:05. */
	public static function duration( $sec ) {
		$sec = max( 0, (int) $sec );
		$h   = intdiv( $sec, 3600 );
		$m   = intdiv( $sec % 3600, 60 );
		$s   = $sec % 60;
		return $h ? sprintf( '%d:%02d:%02d', $h, $m, $s ) : sprintf( '%d:%02d', $m, $s );
	}

	/** Site-time date of a UTC timestamp string. */
	public static function when( $utc, $format = '' ) {
		if ( ! $utc ) {
			return '';
		}
		return wp_date( $format ? $format : 'M j, H:i', strtotime( $utc . ' UTC' ) );
	}

	/**
	 * Overview numbers for a set of finished attempts.
	 *
	 * @return array attempts, average, median, pass_rate, time, buckets[10] (passed / failed counts), pending, students.
	 */
	public static function stats( array $rows, $pass_mark = null ) {
		$graded   = array();
		$times    = array();
		$pending  = 0;
		$students = array();
		$buckets  = array_fill( 0, 10, array( 0, 0 ) );
		foreach ( $rows as $a ) {
			$students[ $a['user_id'] ? 'u' . $a['user_id'] : 'a' . $a['id'] ] = true;
			if ( 'pending' === $a['status'] ) {
				++$pending;
				continue;
			}
			if ( 'graded' !== $a['status'] ) {
				continue;
			}
			$p        = (float) $a['percent'];
			$graded[] = array( $p, (int) $a['passed'] );
			$times[]  = (int) $a['time_spent'];
			$b        = min( 9, (int) floor( $p / 10 ) );
			++$buckets[ $b ][ (int) $a['passed'] ? 0 : 1 ];
		}
		$n   = count( $graded );
		$pct = array_map(
			function ( $g ) {
				return $g[0];
			},
			$graded
		);
		sort( $pct );
		$median = $n ? ( $n % 2 ? $pct[ intdiv( $n, 2 ) ] : ( $pct[ $n / 2 - 1 ] + $pct[ $n / 2 ] ) / 2 ) : null;
		$passed = count(
			array_filter(
				$graded,
				function ( $g ) {
					return $g[1];
				}
			)
		);
		$timed  = array_filter( $times );
		return array(
			'attempts'  => count( $rows ),
			'graded'    => $n,
			'average'   => $n ? round( array_sum( $pct ) / $n, 1 ) : null,
			'median'    => null !== $median ? round( $median, 1 ) : null,
			'pass_rate' => $n ? (int) round( $passed * 100 / $n ) : null,
			'time'      => $timed ? (int) round( array_sum( $timed ) / count( $timed ) ) : null,
			'buckets'   => $buckets,
			'pending'   => $pending,
			'students'  => count( $students ),
			'pass_mark' => $pass_mark,
		);
	}

	/**
	 * How each question did: share answered right, and the most common
	 * wrong answer for choice questions. Hardest first.
	 */
	public static function question_stats( array $rows ) {
		$by  = array();
		$ids = array();
		foreach ( $rows as $a ) {
			if ( ! in_array( $a['status'], array( 'graded', 'pending' ), true ) ) {
				continue;
			}
			foreach ( $a['questions'] as $r ) {
				$ids[] = (int) $r['id'];
			}
		}
		$qs = Question::many( $ids );
		foreach ( $rows as $a ) {
			if ( ! in_array( $a['status'], array( 'graded', 'pending' ), true ) ) {
				continue;
			}
			foreach ( $a['questions'] as $r ) {
				$q = $qs[ (int) $r['id'] ] ?? null;
				if ( ! $q || ! Question_Types::scored( $q ) ) {
					continue;
				}
				$resp = $a['responses'][ $r['id'] ] ?? array();
				if ( ! empty( $resp['pending'] ) ) {
					continue;
				}
				$id = (int) $q['id'];
				if ( ! isset( $by[ $id ] ) ) {
					$by[ $id ] = array(
						'id'      => $id,
						'title'   => $q['title'],
						'type'    => Question_Types::label( $q ),
						'seen'    => 0,
						'right'   => 0,
						'skipped' => 0,
						'score'   => 0.0,
						'max'     => 0.0,
						'wrong'   => array(),
					);
				}
				++$by[ $id ]['seen'];
				$by[ $id ]['score'] += (float) ( $resp['score'] ?? 0 );
				$by[ $id ]['max']   += (float) ( $resp['max'] ?? $q['points'] );
				$v                   = $resp['v'] ?? null;
				if ( ! Question_Types::answered( $q, $v ) ) {
					++$by[ $id ]['skipped'];
				} elseif ( ! empty( $resp['correct'] ) ) {
					++$by[ $id ]['right'];
				} elseif ( in_array( $q['type'], array( 'single', 'dropdown', 'true_false', 'short_text', 'number' ), true ) && is_scalar( $v ) ) {
					$txt                        = Question_Types::response_text( $q, $v );
					$by[ $id ]['wrong'][ $txt ] = ( $by[ $id ]['wrong'][ $txt ] ?? 0 ) + 1;
				}
			}
		}
		foreach ( $by as &$s ) {
			$s['rate']  = $s['seen'] ? (int) round( $s['right'] * 100 / $s['seen'] ) : 0;
			$s['avg']   = $s['max'] > 0 ? round( $s['score'] * 100 / $s['max'] ) : 0;
			$top        = '';
			$top_n      = 0;
			$wrong_seen = $s['seen'] - $s['right'] - $s['skipped'];
			foreach ( $s['wrong'] as $txt => $n ) {
				if ( $n > $top_n ) {
					$top   = (string) $txt;
					$top_n = $n;
				}
			}
			$s['top_wrong']     = $top;
			$s['top_wrong_pct'] = $s['seen'] && $top_n ? (int) round( $top_n * 100 / $s['seen'] ) : 0;
			$s['wrong_count']   = max( 0, $wrong_seen );
			unset( $s['wrong'] );
		}
		unset( $s );
		$out = array_values( $by );
		usort(
			$out,
			function ( $a, $b ) {
				return $a['rate'] === $b['rate'] ? $b['seen'] - $a['seen'] : $a['rate'] - $b['rate'];
			}
		);
		return $out;
	}

	/** Best graded result per student, highest first; ties go to the faster attempt. */
	public static function leaderboard( array $rows, $limit = 50 ) {
		$best = array();
		foreach ( $rows as $a ) {
			if ( 'graded' !== $a['status'] ) {
				continue;
			}
			$key = $a['user_id'] ? 'u' . $a['user_id'] : 'g' . strtolower( (string) ( $a['guest']['email'] ?? $a['id'] ) );
			$cur = $best[ $key ] ?? null;
			if ( ! $cur || (float) $a['percent'] > (float) $cur['a']['percent'] || ( (float) $a['percent'] === (float) $cur['a']['percent'] && $a['time_spent'] < $cur['a']['time_spent'] ) ) {
				$best[ $key ] = array(
					'a'     => $a,
					'tries' => ( $cur['tries'] ?? 0 ) + 1,
				);
			} else {
				++$best[ $key ]['tries'];
			}
		}
		$out = array_values( $best );
		usort(
			$out,
			function ( $x, $y ) {
				if ( (float) $x['a']['percent'] === (float) $y['a']['percent'] ) {
					return $x['a']['time_spent'] - $y['a']['time_spent'];
				}
				return (float) $y['a']['percent'] > (float) $x['a']['percent'] ? 1 : -1;
			}
		);
		return array_slice( $out, 0, $limit );
	}

	/** Every question of an attempt with the answer, the correct answer and the points, for staff. */
	public static function answers( array $a ) {
		$qs   = Question::many( wp_list_pluck( $a['questions'], 'id' ) );
		$rows = array();
		$n    = 0;
		foreach ( $a['questions'] as $r ) {
			$q = $qs[ (int) $r['id'] ] ?? null;
			if ( ! $q || 'info' === $q['type'] ) {
				continue;
			}
			$resp   = $a['responses'][ $r['id'] ] ?? array();
			$v      = $resp['v'] ?? null;
			$file   = 'file_upload' === $q['type'] && $v ? (int) $v : 0;
			$rows[] = array(
				'num'      => ++$n,
				'id'       => (int) $q['id'],
				'q'        => $q,
				'type'     => Question_Types::label( $q ),
				'manual'   => Question_Types::manual( $q ),
				'scored'   => Question_Types::scored( $q ),
				'answered' => Question_Types::answered( $q, $v ),
				'answer'   => in_array( $q['type'], array( 'essay', 'long_text' ), true ) ? (string) $v : Question_Types::response_text( $q, $v ),
				'correct'  => Question_Types::correct_text( $q ),
				'file'     => $file,
				'is_right' => $resp['correct'] ?? null,
				'pending'  => ! empty( $resp['pending'] ),
				'graded'   => ! empty( $resp['manual'] ),
				'score'    => (float) ( $resp['score'] ?? 0 ),
				'max'      => (float) ( $resp['max'] ?? ( isset( $r['points'] ) ? $r['points'] : $q['points'] ) ),
				'note'     => (string) ( $resp['note'] ?? '' ),
				'feedback' => (string) ( $resp['feedback'] ?? '' ),
				'flag'     => ! empty( $resp['flag'] ),
			);
		}
		return $rows;
	}

	/* ------------------------------------------------------------- handlers */

	/** Saves manual grades for an attempt; the student is emailed when the result is final. */
	public function handle_grade() {
		check_admin_referer( 'yalla_exam_grade' );
		$id = isset( $_POST['attempt'] ) ? absint( $_POST['attempt'] ) : 0;
		$a  = Attempts::get( $id );
		if ( ! $a || ! Access::can_manage( $a['exam_id'] ) ) {
			wp_die( esc_html__( 'You can’t grade this attempt.', 'yalla-exams' ), 403 );
		}
		$back = Admin::url( 'results', array( 'attempt' => $id ) );
		if ( ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', __( 'Your Yallapp plan has ended, so results are read-only. Renew it from your Yallapp dashboard.', 'yalla-exams' ) ) );
			wp_safe_redirect( $back );
			exit;
		}
		$in     = isset( $_POST['g'] ) && is_array( $_POST['g'] ) ? wp_unslash( $_POST['g'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each value is cast or sanitised below.
		$grades = array();
		$qs     = Question::many( wp_list_pluck( $a['questions'], 'id' ) );
		foreach ( $in as $qid => $g ) {
			$qid = absint( $qid );
			if ( ! isset( $qs[ $qid ] ) || ! Question_Types::manual( $qs[ $qid ] ) || ! is_array( $g ) ) {
				continue;
			}
			$score = isset( $g['score'] ) ? trim( (string) $g['score'] ) : '';
			if ( '' === $score ) {
				continue;
			}
			$grades[ $qid ] = array(
				'score'    => is_numeric( $score ) ? (float) $score : -1,
				'feedback' => isset( $g['feedback'] ) ? sanitize_textarea_field( (string) $g['feedback'] ) : '',
			);
		}
		$was = $a['status'];
		if ( isset( $_POST['note'] ) ) {
			\YallaExams\Models\Attempt::set_extra(
				$a['id'],
				array(
					'admin_note'    => mb_substr( sanitize_textarea_field( wp_unslash( $_POST['note'] ) ), 0, 5000 ),
					'admin_note_by' => get_current_user_id(),
					'admin_note_at' => gmdate( 'Y-m-d H:i:s' ),
				)
			);
		}
		if ( ! $grades ) {
			Admin::flash( array( 'ok', __( 'Note saved.', 'yalla-exams' ) ) );
			wp_safe_redirect( $back );
			exit;
		}
		$res = Attempts::grade_manually( Attempts::get( $id ), $grades );
		if ( is_wp_error( $res ) ) {
			Admin::flash( array( 'b', $res->get_error_message() ) );
		} elseif ( 'pending' === $res['status'] ) {
			/* translators: %d: questions left */
			Admin::flash( array( 'ok', sprintf( _n( 'Saved. %d question still needs grading.', 'Saved. %d questions still need grading.', $res['pending'], 'yalla-exams' ), $res['pending'] ) ) );
		} else {
			$s      = Exam::settings( $a['exam_id'] );
			$mailed = 'pending' === $was && $s['email_student'] && ( ! $s['email_only_passed'] || (int) $res['passed'] );
			Admin::flash( array( 'ok', $mailed ? __( 'Graded. The student was emailed their result.', 'yalla-exams' ) : __( 'Grades saved.', 'yalla-exams' ) ) );
		}
		wp_safe_redirect( $back );
		exit;
	}

	public function handle_delete_attempt() {
		check_admin_referer( 'yalla_exam_attempt_delete' );
		$id = isset( $_POST['attempt'] ) ? absint( $_POST['attempt'] ) : 0;
		$a  = Attempts::get( $id );
		if ( ! $a || ! Access::can_manage( $a['exam_id'] ) || ! current_user_can( 'manage_yalla_exams' ) ) {
			wp_die( esc_html__( 'Only an admin can delete results.', 'yalla-exams' ), 403 );
		}
		Attempts::delete( $a );
		Admin::flash( array( 'ok', __( 'The attempt was deleted.', 'yalla-exams' ) ) );
		wp_safe_redirect( Admin::url( 'results', array( 'exam' => $a['exam_id'] ) ) );
		exit;
	}

	/** Results as CSV, Excel or JSON with the same filters as the screen (or the rows picked). */
	public function handle_export() {
		check_admin_referer( 'yalla_exam_export' );
		if ( ! current_user_can( 'edit_yalla_exams' ) ) {
			wp_die( esc_html__( 'You can’t export these results.', 'yalla-exams' ), 403 );
		}
		$args = Export::request_filters();
		if ( $args['exam'] && null !== $args['exams'] && ! in_array( $args['exam'], $args['exams'], true ) ) {
			wp_die( esc_html__( 'You can’t export these results.', 'yalla-exams' ), 403 );
		}
		$format = isset( $_REQUEST['format'] ) ? sanitize_key( $_REQUEST['format'] ) : 'csv'; // phpcs:ignore WordPress.Security.NonceVerification -- check_admin_referer() above.
		Export::send_results( $args, in_array( $format, array( 'csv', 'xlsx', 'json' ), true ) ? $format : 'csv' );
	}

	/** Bulk actions on picked results: read, unread, delete, export. */
	public function handle_bulk() {
		check_admin_referer( 'yalla_exams_results_bulk' );
		if ( ! current_user_can( 'edit_yalla_exams' ) ) {
			wp_die( esc_html__( 'You can’t change these results.', 'yalla-exams' ), 403 );
		}
		$do   = isset( $_POST['do'] ) ? sanitize_key( $_POST['do'] ) : '';
		$ids  = isset( $_POST['ids'] ) ? array_slice( array_filter( array_map( 'absint', (array) wp_unslash( $_POST['ids'] ) ) ), 0, 1000 ) : array();
		$back = isset( $_POST['back'] ) ? esc_url_raw( wp_unslash( $_POST['back'] ) ) : Admin::url( 'results' );
		if ( ! $ids ) {
			Admin::flash( array( 'b', __( 'Pick at least one result first.', 'yalla-exams' ) ) );
			wp_safe_redirect( $back );
			exit;
		}
		if ( in_array( $do, array( 'csv', 'xlsx', 'json' ), true ) ) {
			$args        = Export::request_filters();
			$args['ids'] = $ids;
			Export::send_results( $args, $do );
		}
		if ( ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', __( 'Your Yallapp plan has ended, so results are read-only. Renew it from your Yallapp dashboard.', 'yalla-exams' ) ) );
			wp_safe_redirect( $back );
			exit;
		}
		$n = 0;
		foreach ( $ids as $id ) {
			$a = Attempts::get( $id );
			if ( ! $a || ! Access::can_see_results( $a['exam_id'] ) ) {
				continue;
			}
			if ( 'read' === $do || 'unread' === $do ) {
				\YallaExams\Models\Attempt::mark_read( $id, 'read' === $do );
				++$n;
			} elseif ( 'delete' === $do && current_user_can( 'manage_yalla_exams' ) && Access::can_manage( $a['exam_id'] ) ) {
				Attempts::delete( $a );
				++$n;
			}
		}
		$msg = array(
			/* translators: %d: results */
			'read'   => _n( '%d result marked as read.', '%d results marked as read.', $n, 'yalla-exams' ),
			/* translators: %d: results */
			'unread' => _n( '%d result marked as unread.', '%d results marked as unread.', $n, 'yalla-exams' ),
			/* translators: %d: results */
			'delete' => _n( '%d result deleted.', '%d results deleted.', $n, 'yalla-exams' ),
		);
		Admin::flash( isset( $msg[ $do ] ) ? array( 'ok', sprintf( $msg[ $do ], $n ) ) : array( 'b', __( 'Pick an action.', 'yalla-exams' ) ) );
		wp_safe_redirect( $back );
		exit;
	}

	/** The staff note on a result. */
	public static function admin_note( array $a ) {
		$x = Extras::extra( $a );
		if ( isset( $x['admin_note'] ) ) {
			return (string) $x['admin_note'];
		}
		// Older notes were kept in the note column, next to the submit reasons.
		$n = (string) ( $a['note'] ?? '' );
		return in_array( $n, array( '', 'timeout', 'violations', 'discarded', 'submit' ), true ) ? '' : $n;
	}

	/** Personality keywords of an attempt, e.g. "B ×3, A ×1". */
	public static function keyword_text( array $a ) {
		$qs  = Question::many( wp_list_pluck( $a['questions'], 'id' ) );
		$all = array();
		foreach ( $a['questions'] as $r ) {
			if ( isset( $qs[ $r['id'] ] ) ) {
				$all = array_merge( $all, Question_Types::keywords( $qs[ $r['id'] ], $a['responses'][ $r['id'] ]['v'] ?? null ) );
			}
		}
		$out = array();
		foreach ( Exam_Math::tally( $all ) as $k => $n ) {
			$out[] = $k . ' ×' . $n;
		}
		return implode( ', ', $out );
	}

	/** Settings › Shown in a result's details. */
	public static function detail_on( $item ) {
		return (bool) Settings::enabled( 'shown_in_a_result_s_details_' . $item );
	}

	/** Spreadsheet-safe cell: text that starts like a formula is quoted. */
	public static function cell( $v ) {
		$v = wp_strip_all_tags( (string) $v );
		return preg_match( '/^[=+\-@\t\r]/', $v ) ? "'" . $v : $v;
	}

	public static function status_labels() {
		return array(
			'graded'      => __( 'Graded', 'yalla-exams' ),
			'pending'     => __( 'In review', 'yalla-exams' ),
			'in_progress' => __( 'In progress', 'yalla-exams' ),
			'abandoned'   => __( 'Abandoned', 'yalla-exams' ),
			'expired'     => __( 'Time ran out', 'yalla-exams' ),
		);
	}

	/** An attempt's information-form answers and how it was opened (password or access code). */
	public static function extras( array $a ) {
		$x = Extras::extra( $a );
		return array(
			'fields' => (array) ( $x['fields'] ?? array() ),
			'access' => (array) ( $x['access'] ?? array() ),
		);
	}
}
