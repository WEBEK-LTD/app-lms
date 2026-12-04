<?php
/**
 * Exports: results as CSV, Excel (.xlsx, our own writer) or JSON with the
 * columns chosen in Settings › Export; statistics tables (questions,
 * answers, categories, exams, leaderboard, activity per day, keywords) as
 * CSV or Excel; and one result as a PDF made on this server.
 *
 * Admin actions (admin-post.php, nonce, rights checked):
 *   yalla_exam_export        results (filters of the screen, or ids).
 *   yalla_exams_stats_export a statistics table.
 *   yalla_exams_result_pdf   one result's detailed report.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Results;

use YallaExams\Core\Access;
use YallaExams\Core\Settings;
use YallaExams\Grading\Question_Types;
use YallaExams\Models\Attempt;
use YallaExams\Models\Question;
use YallaExams\Player\Extras;
use YallaExams\Player\Player;
use YallaExams\Stats\Stats;

defined( 'ABSPATH' ) || exit;

final class Export {

	public function register() {
		add_action( 'admin_post_yalla_exams_stats_export', array( $this, 'handle_stats' ) );
		add_action( 'admin_post_yalla_exams_result_pdf', array( $this, 'handle_pdf' ) );
	}

	/* --------------------------------------------------------------- results */

	/**
	 * Filters of a results export from the request.
	 *
	 * @return array
	 */
	public static function request_filters() {
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- the callers check the nonce first.
		$g    = function ( $k ) {
			return isset( $_REQUEST[ $k ] ) && is_scalar( $_REQUEST[ $k ] ) ? sanitize_text_field( wp_unslash( $_REQUEST[ $k ] ) ) : '';
		};
		$ids  = isset( $_REQUEST['ids'] ) ? array_filter( array_map( 'absint', (array) wp_unslash( $_REQUEST['ids'] ) ) ) : array();
		$args = array(
			'exams'  => Access::result_scope( get_current_user_id() ),
			'exam'   => absint( $g( 'exam' ) ),
			'course' => absint( $g( 'course' ) ),
			'cat'    => absint( $g( 'cat' ) ),
			'user'   => absint( $g( 'user' ) ),
			'group'  => sanitize_key( $g( 'group' ) ),
			'from'   => preg_match( '/^\d{4}-\d{2}-\d{2}$/', $g( 'from' ) ) ? $g( 'from' ) : '',
			'to'     => preg_match( '/^\d{4}-\d{2}-\d{2}$/', $g( 'to' ) ) ? $g( 'to' ) : '',
			's'      => $g( 's' ),
			'read'   => $g( 'read' ),
			'who'    => sanitize_key( $g( 'who' ) ),
			'ids'    => $ids,
			'limit'  => 5000,
		);
		// phpcs:enable
		return $args;
	}

	/** Settings › Export › Columns. */
	public static function columns() {
		return (array) Settings::get( 'columns_in_excel_export', array() );
	}

	/**
	 * Rows of a results export: a header and one line per attempt.
	 *
	 * @param array $rows  Attempts.
	 * @param int   $exam  The one exam exported (per-question columns), or 0.
	 * @return array[]
	 */
	public static function table( array $rows, $exam = 0 ) {
		$want   = self::columns();
		$on     = function ( $col ) use ( $want ) {
			return in_array( $col, $want, true );
		};
		$head   = array_merge(
			$on( 'Report ID' ) ? array( __( 'Result ID', 'yalla-exams' ) ) : array(),
			array( __( 'Exam', 'yalla-exams' ), __( 'Course', 'yalla-exams' ), __( 'Student', 'yalla-exams' ) ),
			$on( 'User ID' ) ? array( __( 'User ID', 'yalla-exams' ) ) : array(),
			array( __( 'Email', 'yalla-exams' ), __( 'Phone', 'yalla-exams' ), __( 'Try', 'yalla-exams' ) ),
			$on( 'Status' ) ? array( __( 'Status', 'yalla-exams' ), __( 'Result', 'yalla-exams' ) ) : array(),
			$on( 'Points' ) ? array( __( 'Score', 'yalla-exams' ), __( 'Out of', 'yalla-exams' ) ) : array(),
			$on( 'Score' ) ? array( __( 'Percent', 'yalla-exams' ) ) : array(),
			$on( 'Keywords' ) ? array( __( 'Keywords', 'yalla-exams' ) ) : array(),
			$on( 'Start/End date' ) ? array( __( 'Started', 'yalla-exams' ), __( 'Finished', 'yalla-exams' ) ) : array(),
			$on( 'Duration' ) ? array( __( 'Time (seconds)', 'yalla-exams' ) ) : array(),
			$on( 'Unique code' ) ? array( __( 'Unique code', 'yalla-exams' ) ) : array(),
			$on( 'Password' ) ? array( __( 'Exam password used', 'yalla-exams' ) ) : array(),
			$on( 'Coupon' ) ? array( __( 'Coupon or access code', 'yalla-exams' ) ) : array(),
			$on( 'Rating' ) ? array( __( 'Rating', 'yalla-exams' ), __( 'Rating comment', 'yalla-exams' ) ) : array(),
			$on( 'Exam page' ) ? array( __( 'Exam page', 'yalla-exams' ) ) : array(),
			$on( 'Certificate' ) ? array( __( 'Certificate', 'yalla-exams' ) ) : array(),
			$on( 'Admin note' ) ? array( __( 'Staff note', 'yalla-exams' ) ) : array(),
			$on( 'IP address' ) ? array( __( 'IP address', 'yalla-exams' ) ) : array(),
			array( __( 'Window leaves', 'yalla-exams' ) )
		);
		$fields = array();
		if ( $on( 'Custom fields' ) ) {
			foreach ( $rows as $a ) {
				foreach ( array_keys( (array) ( Extras::extra( $a )['fields'] ?? array() ) ) as $label ) {
					$fields[ (string) $label ] = true;
				}
			}
			$head = array_merge( $head, array_map( 'strval', array_keys( $fields ) ) );
		}
		$params = array();
		foreach ( $rows as $a ) {
			foreach ( array_keys( (array) ( Extras::extra( $a )['params'] ?? array() ) ) as $k ) {
				$params[ (string) $k ] = true;
			}
		}
		foreach ( array_keys( $params ) as $k ) {
			/* translators: %s: URL parameter name */
			$head[] = sprintf( __( 'URL: %s', 'yalla-exams' ), $k );
		}
		$cols = array();
		$qs   = array();
		if ( $exam && $on( 'Questions' ) ) {
			foreach ( $rows as $a ) {
				foreach ( $a['questions'] as $r ) {
					$cols[ (int) $r['id'] ] = true;
				}
			}
			$qs = Question::many( array_keys( $cols ) );
			foreach ( array_keys( $cols ) as $qid ) {
				if ( ! isset( $qs[ $qid ] ) || 'info' === $qs[ $qid ]['type'] ) {
					unset( $cols[ $qid ] );
					continue;
				}
				$head[] = '' !== trim( (string) $qs[ $qid ]['title'] ) ? $qs[ $qid ]['title'] : wp_trim_words( wp_strip_all_tags( $qs[ $qid ]['content'] ), 10, '…' );
			}
		}
		$out    = array( $head );
		$labels = Results::status_labels();
		foreach ( $rows as $a ) {
			$p    = Results::person( $a );
			$x    = Extras::extra( $a );
			$cert = $on( 'Certificate' ) ? Player::certificate_of( $a ) : null;
			$line = array_merge(
				$on( 'Report ID' ) ? array( $a['id'] ) : array(),
				array( get_the_title( $a['exam_id'] ), $a['course_id'] ? get_the_title( $a['course_id'] ) : '', $p['name'] ),
				$on( 'User ID' ) ? array( $a['user_id'] ? $a['user_id'] : '' ) : array(),
				array( $p['email'], $p['phone'], $a['attempt'] ),
				$on( 'Status' ) ? array( $labels[ $a['status'] ] ?? $a['status'], 'graded' === $a['status'] ? ( (int) $a['passed'] ? __( 'Passed', 'yalla-exams' ) : __( 'Failed', 'yalla-exams' ) ) : '' ) : array(),
				$on( 'Points' ) ? array( null !== $a['score'] && 'graded' === $a['status'] ? $a['score'] + 0 : '', null !== $a['max_score'] ? $a['max_score'] + 0 : '' ) : array(),
				$on( 'Score' ) ? array( null !== $a['percent'] && 'graded' === $a['status'] ? $a['percent'] + 0 : '' ) : array(),
				$on( 'Keywords' ) ? array( Results::keyword_text( $a ) ) : array(),
				$on( 'Start/End date' ) ? array( Results::when( $a['started_at'], 'Y-m-d H:i' ), Results::when( $a['finished_at'], 'Y-m-d H:i' ) ) : array(),
				$on( 'Duration' ) ? array( $a['time_spent'] ) : array(),
				$on( 'Unique code' ) ? array( (string) ( $a['code'] ?? '' ) ) : array(),
				$on( 'Password' ) ? array( Extras::used_password( $a ) ? __( 'Yes', 'yalla-exams' ) : __( 'No', 'yalla-exams' ) ) : array(),
				$on( 'Coupon' ) ? array( Extras::coupon( $a ) ) : array(),
				$on( 'Rating' ) ? array( null !== $a['rating'] ? (int) $a['rating'] : '', (string) ( $a['rating_note'] ?? '' ) ) : array(),
				$on( 'Exam page' ) ? array( (string) ( $x['page'] ?? get_permalink( $a['exam_id'] ) ) ) : array(),
				$on( 'Certificate' ) ? array( $cert ? (string) $cert['code'] : '' ) : array(),
				$on( 'Admin note' ) ? array( Results::admin_note( $a ) ) : array(),
				$on( 'IP address' ) ? array( (string) $a['ip'] ) : array(),
				array( $a['violations'] )
			);
			if ( $fields ) {
				$vals = (array) ( $x['fields'] ?? array() );
				foreach ( array_keys( $fields ) as $label ) {
					$line[] = isset( $vals[ $label ] ) ? (string) $vals[ $label ] : '';
				}
			}
			foreach ( array_keys( $params ) as $k ) {
				$line[] = (string) ( $x['params'][ $k ] ?? '' );
			}
			foreach ( array_keys( $cols ) as $qid ) {
				$line[] = isset( $qs[ $qid ], $a['responses'][ $qid ] ) ? Question_Types::response_text( $qs[ $qid ], $a['responses'][ $qid ]['v'] ?? null ) : '';
			}
			$out[] = $line;
		}
		return $out;
	}

	/**
	 * Results as JSON objects (every field, answers included).
	 *
	 * @param array $rows Attempts.
	 * @return array[]
	 */
	public static function json_rows( array $rows ) {
		$out = array();
		foreach ( $rows as $a ) {
			$p       = Results::person( $a );
			$answers = array();
			foreach ( Results::answers( $a ) as $r ) {
				$answers[] = array(
					'question_id' => $r['id'],
					'question'    => wp_strip_all_tags( '' !== trim( (string) $r['q']['title'] ) ? $r['q']['title'] : $r['q']['content'] ),
					'type'        => $r['q']['type'],
					'answer'      => $r['answer'],
					'correct'     => $r['is_right'],
					'score'       => $r['score'],
					'max'         => $r['max'],
					'pending'     => $r['pending'],
				);
			}
			$x     = Extras::extra( $a );
			$out[] = array(
				'id'          => $a['id'],
				'exam_id'     => $a['exam_id'],
				'exam'        => get_the_title( $a['exam_id'] ),
				'course_id'   => $a['course_id'],
				'user_id'     => $a['user_id'],
				'name'        => $p['name'],
				'email'       => $p['email'],
				'phone'       => $p['phone'],
				'attempt'     => $a['attempt'],
				'status'      => $a['status'],
				'passed'      => 'graded' === $a['status'] ? (bool) (int) $a['passed'] : null,
				'score'       => null !== $a['score'] ? (float) $a['score'] : null,
				'max_score'   => null !== $a['max_score'] ? (float) $a['max_score'] : null,
				'percent'     => null !== $a['percent'] ? (float) $a['percent'] : null,
				'started_at'  => $a['started_at'] ? gmdate( 'c', strtotime( $a['started_at'] . ' UTC' ) ) : null,
				'finished_at' => $a['finished_at'] ? gmdate( 'c', strtotime( $a['finished_at'] . ' UTC' ) ) : null,
				'time_spent'  => $a['time_spent'],
				'code'        => (string) $a['code'],
				'keywords'    => Results::keyword_text( $a ),
				'rating'      => $a['rating'],
				'rating_note' => (string) $a['rating_note'],
				'fields'      => (array) ( $x['fields'] ?? array() ),
				'url_params'  => (array) ( $x['params'] ?? array() ),
				'violations'  => $a['violations'],
				'read'        => ! empty( $a['is_read'] ),
				'answers'     => $answers,
			);
		}
		return $out;
	}

	/**
	 * Sends a results export and stops.
	 *
	 * @param array  $args   Finder filters.
	 * @param string $format csv | xlsx | json.
	 */
	public static function send_results( array $args, $format ) {
		$res  = Results::find( $args );
		$exam = (int) ( $args['exam'] ?? 0 );
		if ( ! $exam && $res['rows'] && 1 === count( array_unique( wp_list_pluck( $res['rows'], 'exam_id' ) ) ) ) {
			$exam = (int) $res['rows'][0]['exam_id'];
		}
		$base = sanitize_file_name( ( $exam ? get_the_title( $exam ) : 'exam' ) . '-results-' . wp_date( 'Y-m-d' ) );
		if ( 'json' === $format ) {
			nocache_headers();
			header( 'Content-Type: application/json; charset=utf-8' );
			header( 'Content-Disposition: attachment; filename="' . $base . '.json"' );
			echo wp_json_encode( self::json_rows( $res['rows'] ), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ); // phpcs:ignore WordPress.Security.EscapeOutput -- a JSON file.
			exit;
		}
		self::send_table( self::table( $res['rows'], $exam ), $base, $format, $exam ? get_the_title( $exam ) : __( 'Results', 'yalla-exams' ) );
	}

	/**
	 * Sends rows as CSV or Excel and stops.
	 *
	 * @param array[] $table  Rows, header first.
	 * @param string  $base   File name without extension.
	 * @param string  $format csv | xlsx.
	 * @param string  $sheet  Sheet name.
	 */
	public static function send_table( array $table, $base, $format, $sheet = '' ) {
		nocache_headers();
		if ( 'xlsx' === $format ) {
			$cells = array();
			foreach ( $table as $i => $line ) {
				$cells[] = array_map(
					function ( $v ) use ( $i ) {
						return $i && ( is_int( $v ) || is_float( $v ) || ( is_string( $v ) && preg_match( '/^-?(0|[1-9]\d{0,8})(\.\d+)?$/', $v ) ) ) ? 0 + $v : wp_strip_all_tags( (string) $v );
					},
					$line
				);
			}
			$tmp = wp_tempnam( 'yalla-xlsx' );
			if ( Xlsx_Writer::write( $tmp, $cells, '' !== $sheet ? $sheet : __( 'Results', 'yalla-exams' ), is_rtl() ) ) {
				header( 'Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' );
				header( 'Content-Disposition: attachment; filename="' . $base . '.xlsx"' );
				header( 'Content-Length: ' . filesize( $tmp ) );
				readfile( $tmp ); // phpcs:ignore WordPress.WP.AlternativeFunctions
				wp_delete_file( $tmp );
				exit;
			}
			wp_delete_file( $tmp );
		}
		header( 'Content-Type: text/csv; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="' . $base . '.csv"' );
		$out = fopen( 'php://output', 'w' ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		fwrite( $out, "\xEF\xBB\xBF" ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- UTF-8 mark for spreadsheet apps.
		foreach ( $table as $line ) {
			fputcsv( $out, array_map( array( Results::class, 'cell' ), $line ) );
		}
		fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		exit;
	}

	/* ------------------------------------------------------------ statistics */

	/** Statistics › Export (questions, answers, categories, exams, leaderboard, per day, keywords). */
	public function handle_stats() {
		check_admin_referer( 'yalla_exams_stats_export' );
		if ( ! current_user_can( 'edit_yalla_exams' ) ) {
			wp_die( esc_html__( 'You can’t export these statistics.', 'yalla-exams' ), 403 );
		}
		$f      = self::request_filters();
		$kind   = isset( $_GET['kind'] ) ? sanitize_key( $_GET['kind'] ) : 'questions';
		$format = isset( $_GET['format'] ) && 'xlsx' === $_GET['format'] ? 'xlsx' : 'csv';
		$table  = self::stats_table( $kind, $f );
		if ( ! $table ) {
			wp_die( esc_html__( 'Nothing to export.', 'yalla-exams' ), 400 );
		}
		$name = ( $f['exam'] ? get_the_title( $f['exam'] ) . '-' : '' ) . $kind . '-' . wp_date( 'Y-m-d' );
		self::send_table( $table, sanitize_file_name( $name ), $format, $kind );
	}

	/**
	 * A statistics table for export.
	 *
	 * @param string $kind Table.
	 * @param array  $f    Filters.
	 * @return array[]
	 */
	public static function stats_table( $kind, array $f ) {
		switch ( $kind ) {
			case 'questions':
				$out = array( array( __( 'Question ID', 'yalla-exams' ), __( 'Question', 'yalla-exams' ), __( 'Type', 'yalla-exams' ), __( 'Category', 'yalla-exams' ), __( 'Seen', 'yalla-exams' ), __( 'Answered', 'yalla-exams' ), __( 'Right', 'yalla-exams' ), __( 'Wrong', 'yalla-exams' ), __( 'Skipped', 'yalla-exams' ), __( 'Waiting for grading', 'yalla-exams' ), __( 'Right (%)', 'yalla-exams' ), __( 'Average points (%)', 'yalla-exams' ) ) );
				foreach ( Stats::questions( $f ) as $q ) {
					$out[] = array( $q['id'], $q['title'], $q['type'], $q['category'], $q['seen'], $q['answered'], $q['right'], $q['wrong'], $q['skipped'], $q['pending'], null === $q['rate'] ? '' : $q['rate'], null === $q['avg'] ? '' : $q['avg'] );
				}
				return $out;
			case 'answers':
				$out = array( array( __( 'Question ID', 'yalla-exams' ), __( 'Question', 'yalla-exams' ), __( 'Answer', 'yalla-exams' ), __( 'Correct answer', 'yalla-exams' ), __( 'Chosen', 'yalla-exams' ), __( 'Share (%)', 'yalla-exams' ) ) );
				$ids = ! empty( $f['question'] ) ? array( (int) $f['question'] ) : wp_list_pluck( Stats::questions( $f ), 'id' );
				foreach ( $ids as $qid ) {
					$d = Stats::answers( (int) $qid, $f );
					if ( ! $d['question'] ) {
						continue;
					}
					$title = '' !== trim( (string) $d['question']['title'] ) ? $d['question']['title'] : wp_trim_words( wp_strip_all_tags( $d['question']['content'] ), 12, '…' );
					foreach ( $d['rows'] as $r ) {
						$out[] = array( $qid, $title, $r['label'], null === $r['correct'] ? '' : ( $r['correct'] ? __( 'Yes', 'yalla-exams' ) : __( 'No', 'yalla-exams' ) ), $r['count'], $r['percent'] );
					}
				}
				return $out;
			case 'categories':
				$out = array( array( __( 'Category', 'yalla-exams' ), __( 'Questions', 'yalla-exams' ), __( 'Attempts', 'yalla-exams' ), __( 'Answers', 'yalla-exams' ), __( 'Right (%)', 'yalla-exams' ), __( 'Average points (%)', 'yalla-exams' ) ) );
				foreach ( Stats::categories( $f ) as $c ) {
					$out[] = array( $c['name'], $c['questions'], $c['attempts'], $c['seen'], null === $c['rate'] ? '' : $c['rate'], null === $c['avg'] ? '' : $c['avg'] );
				}
				return $out;
			case 'exams':
				$out = array( array( __( 'Exam ID', 'yalla-exams' ), __( 'Exam', 'yalla-exams' ), __( 'Attempts', 'yalla-exams' ), __( 'Finished', 'yalla-exams' ), __( 'Passed', 'yalla-exams' ), __( 'Pass rate (%)', 'yalla-exams' ), __( 'Average score (%)', 'yalla-exams' ), __( 'Average time (seconds)', 'yalla-exams' ), __( 'In review', 'yalla-exams' ), __( 'Not finished', 'yalla-exams' ), __( 'Students', 'yalla-exams' ) ) );
				foreach ( Stats::per_exam( $f ) as $e ) {
					$out[] = array( $e['id'], $e['title'], $e['attempts'], $e['finished'], $e['passed'], null === $e['pass_rate'] ? '' : $e['pass_rate'], null === $e['average'] ? '' : $e['average'], null === $e['time'] ? '' : $e['time'], $e['pending'], $e['unfinished'], $e['users'] );
				}
				return $out;
			case 'leaderboard':
				// phpcs:disable WordPress.Security.NonceVerification.Recommended -- checked by the caller.
				$group = isset( $_GET['group'] ) ? sanitize_key( $_GET['group'] ) : 'user';
				$mode  = isset( $_GET['mode'] ) ? sanitize_key( $_GET['mode'] ) : 'best';
				// phpcs:enable
				$out = array( array( '#', __( 'Student', 'yalla-exams' ), __( 'Email', 'yalla-exams' ), __( 'Score (%)', 'yalla-exams' ), __( 'Points', 'yalla-exams' ), __( 'Out of', 'yalla-exams' ), __( 'Time (seconds)', 'yalla-exams' ), __( 'Attempts', 'yalla-exams' ), __( 'Exams', 'yalla-exams' ) ) );
				foreach ( Stats::leaderboard( $f, $group, $mode, 1000 ) as $i => $r ) {
					$out[] = array( $i + 1, $r['name'], $r['email'], $r['percent'], $r['score'], $r['max'], $r['time'], $r['tries'], $r['exams'] );
				}
				return $out;
			case 'days':
				$out = array( array( __( 'Day', 'yalla-exams' ), __( 'Finished', 'yalla-exams' ), __( 'Passed', 'yalla-exams' ), __( 'Average score (%)', 'yalla-exams' ) ) );
				foreach ( Stats::per_day( $f, 30 ) as $d => $r ) {
					$out[] = array( $d, $r['finished'], $r['passed'], null === $r['average'] ? '' : $r['average'] );
				}
				return $out;
			case 'keywords':
				$k   = Stats::keywords( $f );
				$out = array( array( __( 'Keyword', 'yalla-exams' ), __( 'Times picked', 'yalla-exams' ), __( 'Attempts where it came first', 'yalla-exams' ) ) );
				foreach ( $k['picked'] as $kw => $n ) {
					$out[] = array( $kw, $n, $k['top'][ $kw ] ?? 0 );
				}
				return $out;
		}
		return array();
	}

	/* ------------------------------------------------------------------ PDF */

	/** One result as a PDF (staff). */
	public function handle_pdf() {
		check_admin_referer( 'yalla_exams_result_pdf' );
		$a = isset( $_GET['attempt'] ) ? Attempt::get( absint( $_GET['attempt'] ) ) : null;
		if ( ! $a || ! Access::can_see_results( $a['exam_id'] ) ) {
			wp_die( esc_html__( 'You can’t open this result.', 'yalla-exams' ), 403 );
		}
		$pdf = Result_Pdf::render( $a, array( 'staff' => true ) );
		if ( '' === $pdf ) {
			wp_die( esc_html__( 'The PDF couldn’t be made on this server.', 'yalla-exams' ), 500 );
		}
		nocache_headers();
		header( 'Content-Type: application/pdf' );
		header( 'Content-Disposition: ' . ( isset( $_GET['inline'] ) ? 'inline' : 'attachment' ) . '; filename="' . Result_Pdf::file_name( $a ) . '"' );
		header( 'Content-Length: ' . strlen( $pdf ) );
		echo $pdf; // phpcs:ignore WordPress.Security.EscapeOutput -- a PDF file.
		exit;
	}

	/** A link to a result's PDF for staff. */
	public static function pdf_url( array $a, $inline = false ) {
		return wp_nonce_url(
			add_query_arg(
				array_filter(
					array(
						'action'  => 'yalla_exams_result_pdf',
						'attempt' => (int) $a['id'],
						'inline'  => $inline ? 1 : null,
					)
				),
				admin_url( 'admin-post.php' )
			),
			'yalla_exams_result_pdf'
		);
	}
}
