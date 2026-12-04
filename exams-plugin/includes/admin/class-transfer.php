<?php
/**
 * Import and export.
 *
 * Questions: CSV, Excel (.xlsx, written by the plugin's own writer) and
 * JSON, with an option to update the questions that already exist (by id).
 * Exams: one JSON file with the exams, their settings, their questions,
 * the question and exam categories, and the images (inside the file, or by
 * their address, to download on import).
 *
 * - admin-post.php?action=yalla_exams_export&kind=questions|exams&format=csv|xlsx|json (nonce yalla_exams_export)
 * - POST yalla-exams/v1/builder/import/questions (file, update, category, status)
 * - POST yalla-exams/v1/builder/import/exams     (file, media, status)
 *
 * The CSV and Excel columns: id, type, title, question, category, tags,
 * points, status, answers, correct, hint, explanation, data. "answers" has
 * one answer per line (matching: "left => right"); "correct" holds the
 * numbers of the right answers (1,3), true or false, the number, the date,
 * the accepted answers one per line, or for blanks "blank_1: a / b" lines;
 * "data" is the exact question as JSON (filled on export, optional on import).
 *
 * Package WP2 (admin builder) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Admin;

use YallaExams\Core\Access;
use YallaExams\Core\Registry;
use YallaExams\Core\Rest;
use YallaExams\Core\Lms;
use YallaExams\Core\Hooks;
use YallaExams\Grading\Question_Types;
use YallaExams\Models\Category;
use YallaExams\Models\Exam;
use YallaExams\Models\Question;
use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

final class Transfer {

	/** Columns of the question sheets. */
	const COLS = array( 'id', 'type', 'title', 'question', 'category', 'tags', 'points', 'status', 'answers', 'correct', 'hint', 'explanation', 'data' );

	/** Header names other sheets use, mapped to ours. */
	const ALIASES = array(
		'question_text'   => 'question',
		'content'         => 'question',
		'text'            => 'question',
		'question_type'   => 'type',
		'question_title'  => 'title',
		'category_name'   => 'category',
		'categories'      => 'category',
		'tag'             => 'tags',
		'weight'          => 'points',
		'score'           => 'points',
		'answer'          => 'answers',
		'options'         => 'answers',
		'correct_answer'  => 'correct',
		'correct_answers' => 'correct',
		'right_answer'    => 'correct',
		'question_hint'   => 'hint',
		'published'       => 'status',
	);

	/** Type names other tools write in their files, read as ours. */
	const TYPE_ALIASES = array(
		'radio'                  => 'single',
		'checkbox'               => 'multiple',
		'select'                 => 'dropdown',
		'text'                   => 'long_text',
		'custom'                 => 'info',
		'true_or_false'          => 'true_false',
		'fill_in_blank'          => 'fill_blanks',
		'dropdown_fill_in_blank' => 'fill_dropdown',
		'ranking'                => 'ordering',
		'upload_file'            => 'file_upload',
	);

	/** Largest upload (bytes). */
	const MAX_FILE = 52428800;

	public function register() {
		add_action( 'admin_post_yalla_exams_export', array( $this, 'export' ) );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	public function routes() {
		register_rest_route(
			Rest::NS,
			'/builder/import/questions',
			array(
				'methods'             => 'POST',
				'permission_callback' => Rest::can( 'edit_yalla_exams' ),
				'callback'            => array( $this, 'import_questions' ),
			)
		);
		register_rest_route(
			Rest::NS,
			'/builder/import/exams',
			array(
				'methods'             => 'POST',
				'permission_callback' => function () {
					return Access::can_create() ? true : Rest::denied();
				},
				'callback'            => array( $this, 'import_exams' ),
			)
		);
	}

	/* ================================================================ export */

	public function export() {
		if ( ! current_user_can( 'edit_yalla_exams' ) ) {
			wp_die( esc_html__( 'You can’t export from here.', 'yalla-exams' ), 403 );
		}
		check_admin_referer( 'yalla_exams_export' );
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- checked above.
		$kind   = isset( $_GET['kind'] ) ? sanitize_key( $_GET['kind'] ) : 'questions';
		$format = isset( $_GET['format'] ) ? sanitize_key( $_GET['format'] ) : 'json';
		$ids    = isset( $_GET['ids'] ) ? array_filter( array_map( 'absint', explode( ',', sanitize_text_field( wp_unslash( $_GET['ids'] ) ) ) ) ) : array();
		$args   = array(
			'category' => isset( $_GET['category'] ) ? (int) $_GET['category'] : 0,
			'type'     => isset( $_GET['type'] ) ? sanitize_key( $_GET['type'] ) : '',
			'tag'      => isset( $_GET['tag'] ) ? sanitize_text_field( wp_unslash( $_GET['tag'] ) ) : '',
			'status'   => isset( $_GET['status'] ) ? sanitize_key( $_GET['status'] ) : '',
		);
		$media  = ! empty( $_GET['media'] );
		// phpcs:enable
		$stamp = gmdate( 'Y-m-d' );
		if ( 'exams' === $kind ) {
			$data = self::exams_data( $ids, $media );
			self::send( wp_json_encode( $data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ), 'yalla-exams-' . $stamp . '.json', 'application/json' );
		}
		$qs = self::questions_for_export( $ids, $args );
		if ( 'json' === $format ) {
			$out = array(
				'format'    => 'yalla-exams',
				'kind'      => 'questions',
				'version'   => 1,
				'exported'  => gmdate( 'c' ),
				'questions' => array_map( array( __CLASS__, 'portable' ), $qs ),
			);
			self::send( wp_json_encode( $out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT ), 'questions-' . $stamp . '.json', 'application/json' );
		}
		$rows = array( self::COLS );
		foreach ( $qs as $q ) {
			$rows[] = self::sheet_row( $q );
		}
		if ( 'xlsx' === $format && class_exists( '\YallaExams\Results\Xlsx_Writer' ) && method_exists( '\YallaExams\Results\Xlsx_Writer', 'write' ) && class_exists( 'ZipArchive' ) ) {
			$tmp = wp_tempnam( 'yalla-questions.xlsx' );
			$ok  = \YallaExams\Results\Xlsx_Writer::write( $tmp, $rows, __( 'Questions', 'yalla-exams' ), is_rtl() );
			if ( false !== $ok && is_readable( $tmp ) && filesize( $tmp ) ) {
				$bin = (string) file_get_contents( $tmp ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- our own temporary file.
				wp_delete_file( $tmp );
				self::send( $bin, 'questions-' . $stamp . '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' );
			}
			wp_delete_file( $tmp );
		}
		$fh = fopen( 'php://temp', 'w+' ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- in-memory CSV.
		fwrite( $fh, "\xEF\xBB\xBF" ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- BOM so spreadsheets read UTF-8.
		foreach ( $rows as $r ) {
			fputcsv( $fh, array_map( array( __CLASS__, 'csv_safe' ), $r ) );
		}
		rewind( $fh );
		$csv = (string) stream_get_contents( $fh );
		fclose( $fh ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		self::send( $csv, 'questions-' . $stamp . '.csv', 'text/csv; charset=utf-8' );
	}

	/** Cells a spreadsheet would run as formulas get a leading apostrophe. */
	public static function csv_safe( $v ) {
		$v = (string) $v;
		return '' !== $v && in_array( $v[0], array( '=', '+', '-', '@', "\t", "\r" ), true ) && ! is_numeric( $v ) ? "'" . $v : $v;
	}

	private static function send( $body, $name, $type ) {
		nocache_headers();
		header( 'Content-Type: ' . $type );
		header( 'Content-Disposition: attachment; filename="' . sanitize_file_name( $name ) . '"' );
		header( 'X-Content-Type-Options: nosniff' );
		header( 'Content-Length: ' . strlen( $body ) );
		echo $body; // phpcs:ignore WordPress.Security.EscapeOutput -- a file download.
		exit;
	}

	/** Questions the user may export. */
	private static function questions_for_export( array $ids, array $args ) {
		$mine = current_user_can( 'manage_yalla_exams' ) ? null : array(
			'author' => get_current_user_id(),
			'ids'    => Access::question_ids_for( get_current_user_id() ),
		);
		if ( $ids ) {
			$out = array();
			foreach ( Question::many( $ids ) as $q ) {
				if ( 'trash' !== $q['status'] && Builder_Rest::can_edit_question( $q ) ) {
					$out[] = $q;
				}
			}
			return $out;
		}
		$out  = array();
		$page = 1;
		do {
			$res  = Question::search(
				array_merge(
					$args,
					array(
						'mine'     => $mine,
						'page'     => $page,
						'per_page' => 200,
					)
				)
			);
			$out  = array_merge( $out, $res['items'] );
			$have = count( $out );
			++$page;
		} while ( $have < $res['total'] && $page < 100 );
		return $out;
	}

	/** A question without site-specific fields (ids of categories become paths). */
	public static function portable( array $q ) {
		return array(
			'id'       => (int) $q['id'],
			'type'     => $q['type'],
			'title'    => $q['title'],
			'content'  => $q['content'],
			'points'   => (float) $q['points'],
			'category' => self::cat_path( (int) $q['category_id'] ),
			'tags'     => (string) $q['tags'],
			'status'   => $q['status'],
			'answers'  => $q['answers'],
			'settings' => $q['settings'],
		);
	}

	private static function cat_path( $id ) {
		static $paths = null;
		if ( null === $paths ) {
			$paths = array();
			foreach ( Question::categories() as $c ) {
				$paths[ $c['id'] ] = $c['path'];
			}
		}
		return isset( $paths[ $id ] ) ? $paths[ $id ] : '';
	}

	/** One sheet row. */
	private static function sheet_row( array $q ) {
		$s       = $q['settings'];
		$answers = array();
		$correct = array();
		switch ( $q['type'] ) {
			case 'single':
			case 'multiple':
			case 'dropdown':
				foreach ( array_values( $q['answers'] ) as $i => $a ) {
					$answers[] = wp_strip_all_tags( (string) $a['text'] );
					if ( ! empty( $a['correct'] ) ) {
						$correct[] = $i + 1;
					}
				}
				$correct = array( implode( ',', $correct ) );
				break;
			case 'ordering':
				foreach ( $q['answers'] as $a ) {
					$answers[] = wp_strip_all_tags( (string) $a['text'] );
				}
				break;
			case 'matching':
				foreach ( $q['answers'] as $a ) {
					$answers[] = $a['left'] . ' => ' . $a['right'];
				}
				break;
			case 'true_false':
			case 'number':
			case 'date':
				$correct = array( (string) $s['correct'] );
				break;
			case 'short_text':
			case 'long_text':
				$correct = (array) $s['accepted'];
				break;
			case 'fill_blanks':
			case 'fill_dropdown':
				foreach ( (array) $s['blanks'] as $k => $b ) {
					$correct[] = $k . ': ' . implode( ' / ', (array) ( $b['answers'] ?? array() ) );
				}
				break;
		}
		return array(
			(int) $q['id'],
			$q['type'],
			$q['title'],
			$q['content'],
			self::cat_path( (int) $q['category_id'] ),
			(string) $q['tags'],
			(float) $q['points'] + 0,
			$q['status'],
			implode( "\n", $answers ),
			implode( "\n", $correct ),
			(string) $s['hint'],
			(string) $s['explanation'],
			wp_json_encode(
				array(
					'answers'  => $q['answers'],
					'settings' => $s,
				),
				JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
			),
		);
	}

	/* ===================================================== import: questions */

	public function import_questions( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$file = self::upload( $r, array( 'csv', 'xlsx', 'json', 'txt' ) );
		if ( is_wp_error( $file ) ) {
			return $file;
		}
		$ext  = $file['ext'];
		$list = array();
		if ( 'json' === $ext ) {
			$data = json_decode( (string) file_get_contents( $file['path'] ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- the uploaded temporary file.
			if ( ! is_array( $data ) ) {
				return self::fail( __( 'This JSON file couldn’t be read.', 'yalla-exams' ) );
			}
			$rows = isset( $data['questions'] ) && is_array( $data['questions'] ) ? $data['questions'] : ( array_keys( $data ) === range( 0, count( $data ) - 1 ) ? $data : array() );
			foreach ( $rows as $q ) {
				if ( is_array( $q ) ) {
					$list[] = $q;
				}
			}
		} else {
			$rows = 'xlsx' === $ext ? Xlsx_Reader::rows( $file['path'] ) : self::csv_rows( $file['path'] );
			if ( is_wp_error( $rows ) ) {
				return Rest::error( $rows );
			}
			$list = self::from_sheet( $rows );
			if ( is_wp_error( $list ) ) {
				return Rest::error( $list );
			}
		}
		if ( ! $list ) {
			return self::fail( __( 'No questions were found in the file.', 'yalla-exams' ) );
		}
		$update = (bool) $r->get_param( 'update' );
		$cat    = (int) $r->get_param( 'category' );
		$status = (string) $r->get_param( 'status' );
		$made   = 0;
		$upd    = 0;
		$errors = array();
		foreach ( array_slice( $list, 0, 2000 ) as $n => $q ) {
			$q = self::normalize( $q );
			if ( isset( $q['category'] ) && is_string( $q['category'] ) && '' !== trim( $q['category'] ) ) {
				$q['category_id'] = self::ensure_cat_path( $q['category'] );
			} elseif ( $cat ) {
				$q['category_id'] = $cat;
			}
			if ( in_array( $status, array( 'publish', 'draft' ), true ) ) {
				$q['status'] = $status;
			}
			$id = 0;
			if ( $update && ! empty( $q['id'] ) ) {
				$have = Question::get( (int) $q['id'] );
				if ( $have && 'trash' !== $have['status'] && Builder_Rest::can_edit_question( $have ) ) {
					$id = (int) $have['id'];
				}
			}
			unset( $q['id'] );
			$res = Question_Extras::save( $q, $id );
			if ( is_wp_error( $res ) || ! $res ) {
				/* translators: 1: row or item number 2: problem */
				$errors[] = sprintf( __( 'Item %1$d: %2$s', 'yalla-exams' ), $n + 1, is_wp_error( $res ) ? $res->get_error_message() : __( 'not saved', 'yalla-exams' ) );
				continue;
			}
			$id ? ++$upd : ++$made;
		}
		return array(
			'created' => $made,
			'updated' => $upd,
			'errors'  => array_slice( $errors, 0, 50 ),
			'failed'  => count( $errors ),
		);
	}

	/** A question from a file, in the shape Question::save() takes. */
	private static function normalize( array $q ) {
		if ( isset( $q['type'] ) && isset( self::TYPE_ALIASES[ $q['type'] ] ) ) {
			$q['type'] = self::TYPE_ALIASES[ $q['type'] ];
		}
		if ( ! isset( $q['content'] ) && isset( $q['question'] ) ) {
			$q['content'] = $q['question'];
		}
		$out = array(
			'id'       => (int) ( $q['id'] ?? 0 ),
			'type'     => (string) ( $q['type'] ?? 'single' ),
			'title'    => (string) ( $q['title'] ?? '' ),
			'content'  => (string) ( $q['content'] ?? '' ),
			'points'   => isset( $q['points'] ) && '' !== $q['points'] ? (float) $q['points'] : 1,
			'tags'     => is_array( $q['tags'] ?? null ) ? implode( ', ', $q['tags'] ) : (string) ( $q['tags'] ?? '' ),
			'status'   => 'draft' === ( $q['status'] ?? '' ) || '0' === (string) ( $q['status'] ?? '' ) ? 'draft' : 'publish',
			'answers'  => is_array( $q['answers'] ?? null ) ? $q['answers'] : array(),
			'settings' => is_array( $q['settings'] ?? null ) ? $q['settings'] : array(),
		);
		if ( isset( $q['category'] ) ) {
			$out['category'] = (string) $q['category'];
		} elseif ( isset( $q['category_id'] ) ) {
			$out['category_id'] = absint( $q['category_id'] );
		}
		// A plain-text question becomes a paragraph.
		if ( '' !== $out['content'] && false === strpos( $out['content'], '<' ) ) {
			$out['content'] = wpautop( esc_html( $out['content'] ) );
		}
		return $out;
	}

	/** The rows of a CSV file. */
	private static function csv_rows( $path ) {
		$fh = fopen( $path, 'r' ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- the uploaded temporary file.
		if ( ! $fh ) {
			return new WP_Error( 'csv', __( 'The file couldn’t be read.', 'yalla-exams' ) );
		}
		$first = (string) fgets( $fh );
		rewind( $fh );
		$sep  = substr_count( $first, ';' ) > substr_count( $first, ',' ) ? ';' : ( substr_count( $first, "\t" ) > substr_count( $first, ',' ) ? "\t" : ',' );
		$rows = array();
		for ( $row = fgetcsv( $fh, 0, $sep ); false !== $row; $row = fgetcsv( $fh, 0, $sep ) ) {
			$rows[] = $row;
			if ( count( $rows ) > 5000 ) {
				break;
			}
		}
		fclose( $fh ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		if ( isset( $rows[0][0] ) ) {
			$rows[0][0] = preg_replace( '/^\xEF\xBB\xBF/', '', (string) $rows[0][0] );
		}
		return $rows;
	}

	/** Questions from sheet rows (the first row names the columns). */
	private static function from_sheet( array $rows ) {
		$head = array_shift( $rows );
		$cols = array();
		foreach ( (array) $head as $i => $h ) {
			$k = sanitize_key( str_replace( array( ' ', '-' ), '_', strtolower( trim( (string) $h ) ) ) );
			$k = isset( self::ALIASES[ $k ] ) ? self::ALIASES[ $k ] : $k;
			if ( in_array( $k, self::COLS, true ) && ! isset( $cols[ $k ] ) ) {
				$cols[ $k ] = $i;
			}
		}
		if ( ! isset( $cols['question'] ) && ! isset( $cols['data'] ) ) {
			return new WP_Error( 'columns', __( 'The first row has to name the columns, with at least “question”. Export some questions to see the layout.', 'yalla-exams' ) );
		}
		$out = array();
		foreach ( $rows as $row ) {
			$get = function ( $k ) use ( $cols, $row ) {
				return isset( $cols[ $k ], $row[ $cols[ $k ] ] ) ? trim( (string) $row[ $cols[ $k ] ] ) : '';
			};
			if ( '' === $get( 'question' ) && '' === $get( 'data' ) ) {
				continue;
			}
			$type = strtolower( $get( 'type' ) );
			$type = isset( self::TYPE_ALIASES[ $type ] ) ? self::TYPE_ALIASES[ $type ] : ( '' === $type ? 'single' : $type );
			$q    = array(
				'id'       => (int) $get( 'id' ),
				'type'     => $type,
				'title'    => $get( 'title' ),
				'content'  => $get( 'question' ),
				'category' => $get( 'category' ),
				'tags'     => $get( 'tags' ),
				'points'   => '' === $get( 'points' ) ? 1 : (float) $get( 'points' ),
				'status'   => in_array( strtolower( $get( 'status' ) ), array( 'draft', '0', 'unpublished' ), true ) ? 'draft' : 'publish',
				'answers'  => array(),
				'settings' => array(
					'hint'        => $get( 'hint' ),
					'explanation' => $get( 'explanation' ),
				),
			);
			$data = json_decode( $get( 'data' ), true );
			if ( is_array( $data ) && ( isset( $data['answers'] ) || isset( $data['settings'] ) ) ) {
				$q['answers']  = is_array( $data['answers'] ?? null ) ? $data['answers'] : array();
				$q['settings'] = array_merge( is_array( $data['settings'] ?? null ) ? $data['settings'] : array(), array_filter( $q['settings'], 'strlen' ) );
			} else {
				self::answers_from_cells( $q, $get( 'answers' ), $get( 'correct' ) );
			}
			$out[] = $q;
		}
		return $out;
	}

	/** Answers and right answers from the plain "answers" and "correct" cells. */
	private static function answers_from_cells( array &$q, $answers, $correct ) {
		$lines = array_values( array_filter( array_map( 'trim', preg_split( '/\r\n|\r|\n|\s\|\s/', (string) $answers ) ), 'strlen' ) );
		$right = array_values( array_filter( array_map( 'trim', preg_split( '/\r\n|\r|\n/', (string) $correct ) ), 'strlen' ) );
		switch ( $q['type'] ) {
			case 'single':
			case 'multiple':
			case 'dropdown':
				$nums = array_map( 'intval', preg_split( '/[\s,;]+/', (string) $correct ) );
				foreach ( $lines as $i => $t ) {
					$q['answers'][] = array(
						'text'    => $t,
						'correct' => in_array( $i + 1, $nums, true ) || in_array( $t, $right, true ),
					);
				}
				break;
			case 'ordering':
				foreach ( $lines as $t ) {
					$q['answers'][] = array( 'text' => $t );
				}
				break;
			case 'matching':
				foreach ( $lines as $t ) {
					$p              = array_map( 'trim', preg_split( '/\s*(=>|->|=)\s*/', $t, 2 ) );
					$q['answers'][] = array(
						'left'  => $p[0],
						'right' => $p[1] ?? '',
					);
				}
				break;
			case 'true_false':
				$q['settings']['correct'] = in_array( strtolower( (string) ( $right[0] ?? 'true' ) ), array( 'false', '0', 'no', 'wrong' ), true ) ? 'false' : 'true';
				break;
			case 'number':
			case 'date':
				$q['settings']['correct'] = (string) ( $right[0] ?? '' );
				break;
			case 'short_text':
			case 'long_text':
				$q['settings']['accepted'] = $right ? $right : $lines;
				break;
			case 'fill_blanks':
			case 'fill_dropdown':
				$blanks = array();
				foreach ( $right as $line ) {
					if ( preg_match( '/^\{?(blank_\d+)\}?\s*:\s*(.+)$/', $line, $m ) ) {
						$opts                       = array_values( array_filter( array_map( 'trim', explode( '/', $m[2] ) ), 'strlen' ) );
						$blanks[ $m[1] ]            = array( 'answers' => $opts );
						$blanks[ $m[1] ]['options'] = $opts;
					}
				}
				$q['settings']['blanks'] = $blanks;
				break;
		}
	}

	/** A question category from a path like "Science › Physics" (made when missing). */
	public static function ensure_cat_path( $path ) {
		$parts  = array_values( array_filter( array_map( 'trim', preg_split( '/\s*(›|>|\/)\s*/u', (string) $path ) ), 'strlen' ) );
		$parent = 0;
		foreach ( array_slice( $parts, 0, 6 ) as $name ) {
			$found = 0;
			foreach ( Question::categories() as $c ) {
				if ( $c['parent'] === $parent && 0 === strcasecmp( $c['name'], $name ) ) {
					$found = (int) $c['id'];
					break;
				}
			}
			if ( ! $found ) {
				$c = Question::save_category( $name, $parent );
				if ( is_wp_error( $c ) ) {
					return $parent;
				}
				$found = (int) $c['id'];
			}
			$parent = $found;
		}
		return $parent;
	}

	/* ========================================================= exams: export */

	/**
	 * Exams as a portable array.
	 *
	 * @param int[] $ids   Exams (none = every exam the user manages).
	 * @param bool  $media Put the images inside the file.
	 */
	public static function exams_data( array $ids, $media ) {
		if ( ! $ids ) {
			$scope = Access::exam_ids_for( get_current_user_id() );
			$ids   = get_posts(
				array(
					'post_type'      => Exam::TYPE,
					'post_status'    => array( 'publish', 'draft' ),
					'posts_per_page' => 500, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page -- one export file holds at most 500 exams, ids only.
					'fields'         => 'ids',
					'post__in'       => null === $scope ? array() : ( $scope ? $scope : array( 0 ) ),
				)
			);
		}
		$out    = array(
			'format'        => 'yalla-exams',
			'kind'          => 'exams',
			'version'       => 1,
			'exported'      => gmdate( 'c' ),
			'exams'         => array(),
			'questions'     => array(),
			'question_cats' => array(),
			'media'         => array(),
		);
		$mfield = self::media_keys();
		$add_m  = function ( $id ) use ( &$out, $media ) {
			$id = (int) $id;
			if ( $id <= 0 || isset( $out['media'][ $id ] ) ) {
				return;
			}
			$path = get_attached_file( $id );
			$url  = wp_get_attachment_url( $id );
			if ( ! $url ) {
				return;
			}
			$row = array(
				'url'  => $url,
				'name' => $path ? wp_basename( $path ) : wp_basename( (string) wp_parse_url( $url, PHP_URL_PATH ) ),
				'mime' => (string) get_post_mime_type( $id ),
				'alt'  => (string) get_post_meta( $id, '_wp_attachment_image_alt', true ),
			);
			if ( $media && $path && is_readable( $path ) && filesize( $path ) <= 8 * MB_IN_BYTES ) {
				$row['data'] = base64_encode( (string) file_get_contents( $path ) ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions, WordPress.WP.AlternativeFunctions -- a site's own media file into the export.
			}
			$out['media'][ $id ] = $row;
		};
		$qids   = array();
		foreach ( array_map( 'intval', $ids ) as $id ) {
			if ( Exam::TYPE !== get_post_type( $id ) || ! Access::can_manage( $id ) ) {
				continue;
			}
			$p     = get_post( $id );
			$set   = Exam::settings( $id );
			$items = array();
			foreach ( Exam::items( $id ) as $it ) {
				if ( ! empty( $it['q'] ) ) {
					$items[] = array( 'q' => (int) $it['q'] );
					$qids[]  = (int) $it['q'];
				} elseif ( isset( $it['pool'] ) ) {
					$items[] = array(
						'pool'   => self::cat_path( (int) $it['pool'] ),
						'count'  => (int) $it['count'],
						'points' => $it['points'],
					);
				}
			}
			foreach ( $mfield as $k ) {
				if ( isset( $set[ $k ] ) && (int) $set[ $k ] > 0 ) {
					$add_m( $set[ $k ] );
				}
			}
			foreach ( (array) ( $set['intervals'] ?? array() ) as $iv ) {
				$add_m( (int) ( $iv['image'] ?? 0 ) );
				$add_m( (int) ( $iv['file'] ?? 0 ) );
			}
			foreach ( (array) ( $set['conditions'] ?? array() ) as $c ) {
				$add_m( (int) ( $c['file'] ?? 0 ) );
			}
			$thumb = (int) get_post_thumbnail_id( $id );
			$add_m( $thumb );
			$cats = array();
			foreach ( Category::of_exam( $id ) as $t ) {
				$term = get_term( $t, Category::TAXONOMY );
				if ( $term && ! is_wp_error( $term ) ) {
					$cats[] = $term->name;
				}
			}
			unset( $set['access_codes'], $set['generated_passwords'], $set['password'] );
			$out['exams'][] = array(
				'ref'        => $id,
				'title'      => $p->post_title,
				'content'    => $p->post_content,
				'status'     => $p->post_status,
				'featured'   => $thumb,
				'categories' => $cats,
				'settings'   => $set,
				'items'      => $items,
			);
		}
		foreach ( Question::many( $qids ) as $q ) {
			$pq = self::portable( $q );
			foreach ( array( (int) ( $q['settings']['image'] ?? 0 ), (int) ( $q['settings']['bg_image'] ?? 0 ) ) as $m ) {
				$add_m( $m );
			}
			foreach ( $q['answers'] as $a ) {
				foreach ( array( 'image', 'left_image', 'right_image' ) as $k ) {
					$add_m( (int) ( $a[ $k ] ?? 0 ) );
				}
			}
			$out['questions'][ (int) $q['id'] ] = $pq;
		}
		$out['questions'] = (object) $out['questions'];
		$out['media']     = (object) $out['media'];
		return $out;
	}

	/** Registry keys that hold an attachment id. */
	private static function media_keys() {
		$out = array();
		foreach ( Registry::exam_fields() as $k => $f ) {
			if ( in_array( $f['type'], array( 'image', 'media', 'audio' ), true ) ) {
				$out[] = $k;
			}
		}
		return $out;
	}

	/* ========================================================= exams: import */

	public function import_exams( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$file = self::upload( $r, array( 'json' ) );
		if ( is_wp_error( $file ) ) {
			return $file;
		}
		$data = json_decode( (string) file_get_contents( $file['path'] ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- the uploaded temporary file.
		if ( ! is_array( $data ) || 'exams' !== ( $data['kind'] ?? '' ) || empty( $data['exams'] ) ) {
			return self::fail( __( 'This isn’t an exams file exported from Yalla Exams.', 'yalla-exams' ) );
		}
		$fetch  = (bool) $r->get_param( 'media' ) && current_user_can( 'upload_files' );
		$status = 'publish' === $r->get_param( 'status' ) ? 'publish' : 'draft';
		$mmap   = array();
		$media  = is_array( $data['media'] ?? null ) ? $data['media'] : array();
		$getm   = function ( $old ) use ( &$mmap, $media, $fetch ) {
			$old = (int) $old;
			if ( $old <= 0 ) {
				return $old;
			}
			if ( ! array_key_exists( $old, $mmap ) ) {
				$mmap[ $old ] = isset( $media[ $old ] ) && is_array( $media[ $old ] ) && current_user_can( 'upload_files' ) ? self::make_media( $media[ $old ], $fetch ) : 0;
			}
			return $mmap[ $old ];
		};
		// Questions.
		$qmap   = array();
		$errors = array();
		foreach ( (array) ( $data['questions'] ?? array() ) as $ref => $q ) {
			if ( ! is_array( $q ) ) {
				continue;
			}
			$q = self::normalize( $q );
			if ( isset( $q['category'] ) && '' !== trim( (string) $q['category'] ) ) {
				$q['category_id'] = self::ensure_cat_path( $q['category'] );
			}
			foreach ( array( 'image', 'bg_image' ) as $k ) {
				if ( ! empty( $q['settings'][ $k ] ) ) {
					$q['settings'][ $k ] = $getm( $q['settings'][ $k ] );
				}
			}
			foreach ( $q['answers'] as &$a ) {
				foreach ( array( 'image', 'left_image', 'right_image' ) as $k ) {
					if ( ! empty( $a[ $k ] ) ) {
						$a[ $k ] = $getm( $a[ $k ] );
					}
				}
			}
			unset( $a, $q['id'] );
			$res = Question_Extras::save( $q );
			if ( is_wp_error( $res ) || ! $res ) {
				/* translators: 1: question title 2: problem */
				$errors[] = sprintf( __( 'Question “%1$s”: %2$s', 'yalla-exams' ), wp_trim_words( wp_strip_all_tags( (string) $q['content'] ), 8 ), is_wp_error( $res ) ? $res->get_error_message() : '' );
				continue;
			}
			$qmap[ (int) $ref ] = (int) $res['id'];
		}
		// Exams.
		$mkeys = self::media_keys();
		$made  = array();
		foreach ( array_slice( (array) $data['exams'], 0, 200 ) as $e ) {
			if ( ! is_array( $e ) || '' === trim( (string) ( $e['title'] ?? '' ) ) ) {
				continue;
			}
			$id = wp_insert_post(
				array(
					'post_type'    => Exam::TYPE,
					'post_status'  => $status,
					'post_title'   => sanitize_text_field( (string) $e['title'] ),
					'post_content' => wp_kses_post( (string) ( $e['content'] ?? '' ) ),
					'post_author'  => get_current_user_id(),
				),
				true
			);
			if ( is_wp_error( $id ) ) {
				$errors[] = $id->get_error_message();
				continue;
			}
			update_post_meta( $id, Exam::META, Exam::initial_settings( false ) );
			$set = is_array( $e['settings'] ?? null ) ? $e['settings'] : array();
			unset( $set['access_codes'], $set['generated_passwords'], $set['password'], $set['drip_after'] );
			foreach ( $mkeys as $k ) {
				if ( isset( $set[ $k ] ) && (int) $set[ $k ] > 0 ) {
					$set[ $k ] = $getm( $set[ $k ] );
				}
			}
			// Conditions point at questions and files; score ranges at images and files.
			foreach ( (array) ( $set['conditions'] ?? array() ) as $ci => $c ) {
				foreach ( (array) ( $c['rules'] ?? array() ) as $ri => $rule ) {
					$set['conditions'][ $ci ]['rules'][ $ri ]['question'] = $qmap[ (int) ( $rule['question'] ?? 0 ) ] ?? 0;
				}
				if ( ! empty( $c['file'] ) ) {
					$set['conditions'][ $ci ]['file'] = $getm( $c['file'] );
				}
			}
			foreach ( (array) ( $set['intervals'] ?? array() ) as $ii => $iv ) {
				foreach ( array( 'image', 'file' ) as $mk ) {
					if ( is_array( $iv ) && ! empty( $iv[ $mk ] ) ) {
						$set['intervals'][ $ii ][ $mk ] = $getm( $iv[ $mk ] );
					}
				}
			}
			$res = Exam::save_settings( $id, $set );
			if ( is_wp_error( $res ) ) {
				/* translators: 1: exam title 2: problem */
				$errors[] = sprintf( __( 'Exam “%1$s”: some settings were left at their defaults (%2$s).', 'yalla-exams' ), $e['title'], $res->get_error_message() );
			}
			$items = array();
			foreach ( (array) ( $e['items'] ?? array() ) as $it ) {
				if ( ! empty( $it['q'] ) && isset( $qmap[ (int) $it['q'] ] ) ) {
					$items[] = array( 'q' => $qmap[ (int) $it['q'] ] );
				} elseif ( isset( $it['pool'] ) ) {
					$items[] = array(
						'pool'   => '' === (string) $it['pool'] ? 0 : self::ensure_cat_path( (string) $it['pool'] ),
						'count'  => (int) ( $it['count'] ?? 1 ),
						'points' => $it['points'] ?? null,
					);
				}
			}
			Exam::save_items( $id, $items );
			$terms = array();
			foreach ( (array) ( $e['categories'] ?? array() ) as $name ) {
				$name = sanitize_text_field( (string) $name );
				if ( '' === $name ) {
					continue;
				}
				$t = term_exists( $name, Category::TAXONOMY );
				if ( ! $t ) {
					$t = wp_insert_term( $name, Category::TAXONOMY );
				}
				if ( is_array( $t ) && ! is_wp_error( $t ) ) {
					$terms[] = (int) $t['term_id'];
				}
			}
			Category::set_exam( $id, $terms );
			$thumb = $getm( $e['featured'] ?? 0 );
			if ( $thumb > 0 && wp_attachment_is_image( $thumb ) ) {
				set_post_thumbnail( $id, $thumb );
			}
			Hooks::fire( 'saved', $id );
			$made[] = array(
				'id'    => $id,
				'title' => get_the_title( $id ),
				'url'   => \YallaExams\Core\Admin::url( 'exam', array( 'id' => $id ) ),
			);
		}
		Access::flush_usage();
		Lms::flush_curriculum();
		return array(
			'exams'     => $made,
			'questions' => count( $qmap ),
			'media'     => count( array_filter( $mmap ) ),
			'errors'    => array_slice( $errors, 0, 50 ),
		);
	}

	/**
	 * Adds an image or a sound from the file to the media library.
	 *
	 * @param array $m     { url, name, mime, alt, data? }.
	 * @param bool  $fetch Download it from its address when it isn't in the file.
	 * @return int Attachment id, 0 when it couldn't be added.
	 */
	private static function make_media( array $m, $fetch ) {
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		$name = sanitize_file_name( (string) ( $m['name'] ?? 'file' ) );
		$tmp  = '';
		if ( ! empty( $m['data'] ) && is_string( $m['data'] ) ) {
			$bin = base64_decode( $m['data'], true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions -- the image inside the export file.
			if ( false === $bin || strlen( $bin ) > 8 * MB_IN_BYTES ) {
				return 0;
			}
			$tmp = wp_tempnam( $name );
			file_put_contents( $tmp, $bin ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- a temporary file handed to media_handle_sideload().
		} elseif ( $fetch && ! empty( $m['url'] ) ) {
			$url = esc_url_raw( (string) $m['url'], array( 'http', 'https' ) );
			if ( '' === $url ) {
				return 0;
			}
			$tmp = download_url( $url, 30 );
			if ( is_wp_error( $tmp ) ) {
				return 0;
			}
		}
		if ( '' === $tmp ) {
			return 0;
		}
		$check = wp_check_filetype_and_ext( $tmp, $name );
		$type  = (string) ( $check['type'] ? $check['type'] : '' );
		if ( '' === $type || ! preg_match( '#^(image/(jpeg|png|gif|webp)|audio/(mpeg|wav|x-wav|ogg)|application/pdf)$#', $type ) ) {
			wp_delete_file( $tmp );
			return 0;
		}
		$id = media_handle_sideload(
			array(
				'name'     => $name,
				'tmp_name' => $tmp,
			),
			0
		);
		if ( is_wp_error( $id ) ) {
			wp_delete_file( $tmp );
			return 0;
		}
		if ( ! empty( $m['alt'] ) ) {
			update_post_meta( $id, '_wp_attachment_image_alt', sanitize_text_field( (string) $m['alt'] ) );
		}
		return (int) $id;
	}

	/* ================================================================ helpers */

	/**
	 * The file sent as "file": its temporary path and extension.
	 *
	 * @return array|WP_Error { path, ext }.
	 */
	private static function upload( WP_REST_Request $r, array $exts ) {
		$files = $r->get_file_params();
		$f     = isset( $files['file'] ) ? $files['file'] : null;
		if ( ! $f || ! empty( $f['error'] ) || empty( $f['tmp_name'] ) || ! is_uploaded_file( $f['tmp_name'] ) ) {
			return self::fail( __( 'Choose a file to import.', 'yalla-exams' ) );
		}
		if ( (int) $f['size'] > self::MAX_FILE ) {
			return self::fail( __( 'The file is too large (50 MB at most).', 'yalla-exams' ) );
		}
		$ext = strtolower( pathinfo( (string) $f['name'], PATHINFO_EXTENSION ) );
		if ( ! in_array( $ext, $exts, true ) ) {
			/* translators: %s: file types */
			return self::fail( sprintf( __( 'Choose a %s file.', 'yalla-exams' ), strtoupper( implode( ', ', $exts ) ) ) );
		}
		return array(
			'path' => $f['tmp_name'],
			'ext'  => 'txt' === $ext ? 'csv' : $ext,
		);
	}

	private static function fail( $msg ) {
		return new WP_Error( 'import', $msg, array( 'status' => 400 ) );
	}

	/** Question types (for the import screen's help). */
	public static function types() {
		return array_keys( Question_Types::all() );
	}
}
