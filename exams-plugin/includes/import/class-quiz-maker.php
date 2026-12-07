<?php
/**
 * Imports a Quiz Maker site's data into Yalla Exams: question categories,
 * tags, questions of every type with their answers, exam categories, exams
 * with their settings (by the registry's name map), results with each answer
 * given, the certificates Quiz Maker gave, ratings and the general settings.
 *
 * The screen runs it step by step (step()): the question bank and each quiz's
 * results go in batches, so a big site never runs into a time limit.
 *
 * Reads Quiz Maker's tables as plain data with prepared SQL; it never loads
 * or runs that plugin's code. Running it twice doesn't duplicate anything:
 * what was imported is remembered (option yalla_exams_qm_imported). Nothing
 * is sent to students: no email or message for results or certificates.
 *
 * @package YallaExams
 */

namespace YallaExams\Import;

use YallaExams\Certificates\Certificates;
use YallaExams\Core\Admin;
use YallaExams\Core\Installer;
use YallaExams\Core\Lms;
use YallaExams\Core\Registry;
use YallaExams\Core\Sanitizer;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Grading\Attempts;
use YallaExams\Grading\Question_Types;
use YallaExams\Models\Category;
use YallaExams\Models\Exam;
use YallaExams\Models\Question;
use YallaExams\Models\Review;
use YallaExams\Models\Tag;

defined( 'ABSPATH' ) || exit;

final class Quiz_Maker {

	const DONE_OPTION = 'yalla_exams_qm_imported';

	/** Question types: Quiz Maker's => ours. */
	const TYPES = array(
		'radio'                  => 'single',
		'checkbox'               => 'multiple',
		'select'                 => 'dropdown',
		'true_or_false'          => 'true_false',
		'text'                   => 'long_text',
		'short_text'             => 'short_text',
		'number'                 => 'number',
		'date'                   => 'date',
		'custom'                 => 'info',
		'fill_in_blank'          => 'fill_blanks',
		'dropdown_fill_in_blank' => 'fill_dropdown',
		'matching'               => 'matching',
		'ranking'                => 'ordering',
		'upload'                 => 'file_upload',
	);

	/** @var array What was imported: kind => old id => new id. */
	private $done = array();

	/** @var array Counts of this run. */
	private $count = array();

	/** @var string[] Notes for the report. */
	private $notes = array();

	/** @var array|null Quiz Maker's tag names by id. */
	private $tag_names = null;

	/** A Quiz Maker table name. */
	private static function t( $name ) {
		global $wpdb;
		return $wpdb->prefix . 'aysquiz_' . $name;
	}

	/** Is there Quiz Maker data on this site? */
	public static function found() {
		return self::has( 'quizes' );
	}

	private static function has( $name ) {
		global $wpdb;
		$t = self::t( $name );
		return $t === $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $t ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	/** How many rows each part has (for the screen). */
	public static function scan() {
		global $wpdb;
		$out = array();
		foreach ( array(
			'categories'     => 'categories',
			'question_tags'  => 'question_tags',
			'questions'      => 'questions',
			'quizcategories' => 'quizcategories',
			'quizes'         => 'quizes',
			'reports'        => 'reports',
			'rates'          => 'rates',
		) as $k => $table ) {
			$out[ $k ] = self::has( $table ) ? (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . self::t( $table ) ) : 0; // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table names.
		}
		$out['imported'] = get_option( self::DONE_OPTION, array() );
		return $out;
	}


	/** Questions or results handled per request. */
	const BATCH = 50;

	/**
	 * Quiz Maker's quizzes for the screen.
	 *
	 * @return array[] id, title, published, questions, results, imported (our exam id, 0 when not yet).
	 */
	public static function quizzes() {
		global $wpdb;
		if ( ! self::found() ) {
			return array();
		}
		$done   = (array) get_option( self::DONE_OPTION, array() );
		$counts = array();
		if ( self::has( 'reports' ) ) {
			foreach ( (array) $wpdb->get_results( 'SELECT quiz_id, COUNT(*) AS n FROM ' . self::t( 'reports' ) . ' GROUP BY quiz_id', ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name.
				$counts[ (int) $r['quiz_id'] ] = (int) $r['n'];
			}
		}
		$out = array();
		foreach ( (array) $wpdb->get_results( 'SELECT id, title, published, question_ids FROM ' . self::t( 'quizes' ) . ' ORDER BY id ASC', ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name.
			$exam  = (int) ( $done['exam'][ (int) $r['id'] ] ?? 0 );
			$out[] = array(
				'id'        => (int) $r['id'],
				'title'     => wp_strip_all_tags( (string) $r['title'] ),
				'published' => (int) $r['published'],
				'questions' => count( self::ids( $r['question_ids'] ) ),
				'results'   => $counts[ (int) $r['id'] ] ?? 0,
				'imported'  => $exam && get_post( $exam ) ? $exam : 0,
			);
		}
		return $out;
	}

	/**
	 * Runs the whole import at once (the screen runs it step by step instead).
	 *
	 * @param array $parts Which parts: settings, questions, exams, results.
	 * @return array{count:array,notes:string[]}
	 */
	public function run( array $parts ) {
		$this->step( 'start', array( 'settings' => in_array( 'settings', $parts, true ) ) );
		if ( in_array( 'questions', $parts, true ) ) {
			$after = 0;
			do {
				$r     = $this->step( 'bank', array( 'after' => $after ) );
				$after = (int) $r['next'];
			} while ( empty( $r['done'] ) );
		}
		$quizzes = self::quizzes();
		if ( in_array( 'exams', $parts, true ) ) {
			foreach ( $quizzes as $q ) {
				$this->step( 'exam', array( 'quiz' => $q['id'] ) );
			}
		}
		if ( in_array( 'results', $parts, true ) ) {
			foreach ( $quizzes as $q ) {
				$after = 0;
				do {
					$r     = $this->step(
						'results',
						array(
							'quiz'         => $q['id'],
							'after'        => $after,
							'certificates' => true,
						)
					);
					$after = (int) ( $r['next'] ?? 0 );
				} while ( empty( $r['done'] ) );
			}
		}
		$this->step( 'finish', array( 'parts' => $parts ) );
		return array(
			'count' => $this->count,
			'notes' => array_values( array_unique( $this->notes ) ),
		);
	}

	/**
	 * One step of the import. The screen sends them one at a time:
	 * start, bank (in batches), then for each quiz: exam, results (in batches), and finish.
	 *
	 * @param string $step start | bank | exam | results | finish.
	 * @param array  $args after, quiz, settings, certificates, earned, parts.
	 * @return array|\WP_Error
	 */
	public function step( $step, array $args = array() ) {
		if ( function_exists( 'set_time_limit' ) ) {
			set_time_limit( 300 ); // phpcs:ignore Squiz.PHP.DiscouragedFunctions.Discouraged -- an admin-started import step.
		}
		$this->done  = (array) get_option( self::DONE_OPTION, array() );
		$this->notes = array();
		switch ( $step ) {
			case 'start':
				if ( ! empty( $args['settings'] ) ) {
					$this->settings();
				}
				$this->question_categories();
				$this->tags();
				$this->exam_categories();
				$out = array(
					'settings'  => (int) ( $this->count['settings'] ?? 0 ),
					'questions' => self::has( 'questions' ) ? (int) $GLOBALS['wpdb']->get_var( 'SELECT COUNT(*) FROM ' . self::t( 'questions' ) ) : 0, // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name.
				);
				break;
			case 'bank':
				$out = $this->bank( (int) ( $args['after'] ?? 0 ) );
				break;
			case 'exam':
				$out = $this->exam( (int) ( $args['quiz'] ?? 0 ) );
				break;
			case 'results':
				$out = $this->results( (int) ( $args['quiz'] ?? 0 ), (int) ( $args['after'] ?? 0 ), ! empty( $args['certificates'] ), ! empty( $args['earned'] ) );
				break;
			case 'finish':
				/**
				 * A Quiz Maker import finished (packages import their own parts here).
				 *
				 * @param array $done  kind => old id => new id.
				 * @param array $parts Parts asked for.
				 */
				do_action( 'yalla_exams_qm_imported', $this->done, (array) ( $args['parts'] ?? array() ) );
				$out = array( 'done' => true );
				break;
			default:
				return new \WP_Error( 'step', __( 'Unknown import step.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		if ( is_wp_error( $out ) ) {
			return $out;
		}
		update_option( self::DONE_OPTION, $this->done, false );
		$out['notes'] = array_values( array_unique( array_merge( (array) ( $out['notes'] ?? array() ), $this->notes ) ) );
		return $out;
	}

	/** Question ids in a comma list. */
	private static function ids( $csv ) {
		return array_values( array_filter( array_map( 'intval', explode( ',', (string) $csv ) ) ) );
	}

	/** Site time (as Quiz Maker stores it) in UTC, as ours is stored. */
	private static function gmt( $local ) {
		$local = trim( (string) $local );
		return '' === $local || 0 === strpos( $local, '0000' ) ? null : get_gmt_from_date( $local );
	}

	/** Text that Quiz Maker saved with escaped letters (ا…) back to letters. */
	private static function letters( $s ) {
		$s = (string) $s;
		if ( false === strpos( $s, '\\u' ) ) {
			return $s;
		}
		return (string) preg_replace_callback(
			'/\\\\u([0-9a-fA-F]{4})/',
			function ( $m ) {
				return mb_chr( hexdec( $m[1] ), 'UTF-8' );
			},
			$s
		);
	}

	/** Plain text of an answer cell. */
	private static function plain( $s ) {
		return trim( wp_strip_all_tags( self::letters( (string) $s ) ) );
	}


	private function mark( $kind, $old, $id ) {
		$this->done[ $kind ][ (int) $old ] = (int) $id;
		$this->count[ $kind ]              = ( $this->count[ $kind ] ?? 0 ) + 1;
	}

	private function was( $kind, $old ) {
		return isset( $this->done[ $kind ][ (int) $old ] ) ? (int) $this->done[ $kind ][ (int) $old ] : 0;
	}

	private static function rows( $table, $order = 'id' ) {
		global $wpdb;
		if ( ! self::has( $table ) ) {
			return array();
		}
		return (array) $wpdb->get_results( 'SELECT * FROM ' . self::t( $table ) . ' ORDER BY ' . sanitize_key( $order ) . ' ASC', ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table names.
	}

	private static function json( $raw ) {
		$v = json_decode( (string) $raw, true );
		if ( ! is_array( $v ) ) {
			$v = maybe_unserialize( (string) $raw );
		}
		return is_array( $v ) ? $v : array();
	}

	private static function on( $v ) {
		return 'on' === $v || true === $v || 1 === $v || '1' === $v;
	}

	/** An image address on this site → its attachment id (0 when it isn't one). */
	private static function image_id( $url ) {
		$url = trim( (string) $url );
		return '' === $url ? 0 : (int) attachment_url_to_postid( $url );
	}

	/* ------------------------------------------------------------ settings */

	private function settings() {
		global $wpdb;
		if ( ! self::has( 'settings' ) ) {
			return;
		}
		$meta = array();
		foreach ( (array) $wpdb->get_results( 'SELECT meta_key, meta_value FROM ' . self::t( 'settings' ), ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name.
			$meta[ (string) $r['meta_key'] ] = self::json( $r['meta_value'] );
		}
		$meta['paypal'] = self::json( get_option( 'ays_quiz_integrations', '' ) );
		$map            = Registry::qm_map();
		$fields         = Registry::general_fields();
		$in             = array();
		foreach ( (array) ( $map['general'] ?? array() ) as $path => $ours ) {
			if ( ! isset( $fields[ $ours ] ) || '@' === substr( $path, 0, 1 ) ) {
				continue;
			}
			$v = self::path( $meta, $path );
			if ( null === $v ) {
				continue;
			}
			$in[ $ours ] = $this->general_value( $ours, $fields[ $ours ], $v );
		}
		// Button texts: one row per button (the English column).
		if ( ! empty( $meta['buttons_texts'] ) ) {
			$names = array(
				'start_button'         => 'Start',
				'next_button'          => 'Next',
				'previous_button'      => 'Previous',
				'finish_button'        => 'Finish',
				'see_result_button'    => 'See result',
				'restart_quiz_button'  => 'Restart',
				'clear_button'         => 'Clear',
				'exit_button'          => 'Exit',
				'load_more_button'     => 'Load more',
				'send_feedback_button' => 'Send feedback',
				'login_button'         => 'Sign in',
				'chain_quiz_button'    => 'Next exam',
				'check_button'         => 'Check answer',
			);
			// Fill the English column of the matching rows; the other rows and columns stay.
			$rows = (array) Settings::get( 'button_texts', array() );
			if ( ! $rows ) {
				$rows = (array) ( $fields['button_texts']['rows'] ?? array() );
			}
			$changed = false;
			foreach ( $names as $qm => $label ) {
				$v = isset( $meta['buttons_texts'][ $qm ] ) ? trim( (string) $meta['buttons_texts'][ $qm ] ) : '';
				if ( '' === $v ) {
					continue;
				}
				foreach ( $rows as $i => $row ) {
					if ( is_array( $row ) && isset( $row[0] ) && $label === $row[0] ) {
						$rows[ $i ][1] = $v;
						$changed       = true;
					}
				}
			}
			if ( $changed ) {
				$in['button_texts'] = $rows;
			}
		}
		if ( $in ) {
			$r = Settings::save( $in );
			if ( is_wp_error( $r ) ) {
				$this->notes[] = $r->get_error_message();
			} else {
				$this->count['settings'] = count( $in );
			}
		}
	}

	/** A general value in our format. */
	private function general_value( $key, array $f, $v ) {
		$inverted = array( 'badge_new_exams', 'badge_new_results', 'badge_new_reports' );
		switch ( $f['type'] ) {
			case 'toggle':
				$b = self::on( $v );
				return in_array( $key, $inverted, true ) ? ! $b : $b;
			case 'checks':
				if ( 'roles_that_can_create_exams' === $key || 'roles_that_see_all_results' === $key ) {
					$labels = array_flip( \YallaExams\Core\Access::ROLE_MAP );
					$out    = array();
					foreach ( (array) $v as $role ) {
						if ( isset( $labels[ $role ] ) ) {
							$out[] = $labels[ $role ];
						}
					}
					return $out;
				}
				return (array) $v;
			case 'seg':
			case 'select':
				$opts = Sanitizer::option_values( $f );
				$map  = array(
					'question_title'    => 'title',
					'question_content'  => 'content',
					'client_local'      => 'Student’s time zone',
					'server'            => 'Site time zone',
					'id'                => 'User',
					'email'             => 'Email',
					'no_grouping'       => 'No grouping',
					'avg'               => 'Average',
					'max'               => 'Best',
					'first'             => 'First',
					'sum'               => 'Total',
					'with_max_point'    => 'of_max',
					'without_max_point' => 'plain',
					'subscribtion'      => 'period',
					'by_count'          => 'count',
				);
				$v    = (string) $v;
				$v    = isset( $map[ $v ] ) && in_array( $map[ $v ], $opts, true ) ? $map[ $v ] : $v;
				if ( 'default_question_type' === $key ) {
					$types = array(
						'radio'         => 'Single choice',
						'checkbox'      => 'Multiple choice',
						'true_or_false' => 'True / False',
						'short_text'    => 'Short text',
						'text'          => 'Essay',
					);
					$v     = $types[ $v ] ?? 'Single choice';
				}
				return $v;
			case 'qcat':
				return $this->was( 'question_cat', (int) $v );
			default:
				return is_array( $v ) ? $v : (string) $v;
		}
	}

	private static function path( array $meta, $path ) {
		$cur = $meta;
		foreach ( explode( '.', $path ) as $p ) {
			if ( is_array( $cur ) && array_key_exists( $p, $cur ) ) {
				$cur = $cur[ $p ];
			} elseif ( is_array( $cur ) && array_key_exists( str_replace( '_', '-', $p ), $cur ) ) {
				$cur = $cur[ str_replace( '_', '-', $p ) ];
			} else {
				return null;
			}
		}
		return $cur;
	}


	/* ------------------------------------------------------------ questions */

	private function question_categories() {
		foreach ( self::rows( 'categories' ) as $r ) {
			if ( $this->was( 'question_cat', $r['id'] ) ) {
				continue;
			}
			$id = Category::save_question_category( wp_strip_all_tags( (string) $r['title'] ), 0, wp_strip_all_tags( (string) $r['description'] ) );
			if ( ! is_wp_error( $id ) && $id ) {
				$this->mark( 'question_cat', $r['id'], is_array( $id ) ? (int) ( $id['id'] ?? 0 ) : (int) $id );
			}
		}
	}

	private function tags() {
		foreach ( self::rows( 'question_tags' ) as $r ) {
			if ( $this->was( 'tag', $r['id'] ) ) {
				continue;
			}
			$id = Tag::ensure( (string) $r['title'] );
			if ( $id ) {
				$this->mark( 'tag', $r['id'], $id );
			}
		}
	}

	/** One batch of the question bank, after a Quiz Maker question id. */
	private function bank( $after ) {
		global $wpdb;
		if ( ! self::has( 'questions' ) ) {
			return array(
				'questions' => 0,
				'next'      => $after,
				'done'      => true,
			);
		}
		$rows = (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::t( 'questions' ) . ' WHERE id > %d ORDER BY id ASC LIMIT %d', $after, self::BATCH ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name.
		$n    = 0;
		foreach ( $this->with_answers( $rows ) as $r ) {
			$n += $this->question( $r ) ? 1 : 0;
		}
		return array(
			'questions' => $n,
			'next'      => $rows ? (int) $rows[ count( $rows ) - 1 ]['id'] : $after,
			'done'      => count( $rows ) < self::BATCH,
		);
	}

	/** Imports the given Quiz Maker questions that aren't here yet. */
	private function questions_by_id( array $ids ) {
		global $wpdb;
		$ids = array_values(
			array_filter(
				array_unique( array_map( 'intval', $ids ) ),
				function ( $id ) {
					return $id > 0 && ! $this->was( 'question', $id );
				}
			)
		);
		if ( ! $ids || ! self::has( 'questions' ) ) {
			return;
		}
		$rows = (array) $wpdb->get_results( 'SELECT * FROM ' . self::t( 'questions' ) . ' WHERE id IN (' . implode( ',', $ids ) . ') ORDER BY id ASC', ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name, integer list.
		foreach ( $this->with_answers( $rows ) as $r ) {
			$this->question( $r );
		}
	}

	/** Question rows with their answers ('_answers', in Quiz Maker's order) and options ('_opts'). */
	private function with_answers( array $rows ) {
		global $wpdb;
		$ids = array_map( 'intval', wp_list_pluck( $rows, 'id' ) );
		$by  = array();
		if ( $ids && self::has( 'answers' ) ) {
			foreach ( (array) $wpdb->get_results( 'SELECT * FROM ' . self::t( 'answers' ) . ' WHERE question_id IN (' . implode( ',', $ids ) . ') ORDER BY ordering ASC, id ASC', ARRAY_A ) as $a ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name, integer list.
				$by[ (int) $a['question_id'] ][] = $a;
			}
		}
		foreach ( $rows as $i => $r ) {
			$rows[ $i ]['_answers'] = $by[ (int) $r['id'] ] ?? array();
			$rows[ $i ]['_opts']    = self::json( $r['options'] );
		}
		return $rows;
	}

	/** Quiz Maker's tag names by id. */
	private function tag_names() {
		if ( null === $this->tag_names ) {
			$this->tag_names = array();
			foreach ( self::rows( 'question_tags' ) as $t ) {
				$this->tag_names[ (int) $t['id'] ] = (string) $t['title'];
			}
		}
		return $this->tag_names;
	}

	/** A true/false answer row as 'true' or 'false'. */
	private static function tf( array $a ) {
		$t = mb_strtolower( self::plain( $a['answer'] ) );
		if ( in_array( $t, array( 'false', 'no', 'wrong', 'خطأ', 'خطا', 'خاطئ', 'لا', 'yanlış', 'hayır' ), true ) ) {
			return 'false';
		}
		if ( in_array( $t, array( 'true', 'yes', 'right', 'صح', 'صحيح', 'نعم', 'doğru', 'evet' ), true ) ) {
			return 'true';
		}
		// Quiz Maker adds True first and False second.
		return (int) $a['ordering'] > 1 ? 'false' : 'true';
	}

	/**
	 * Imports one Quiz Maker question (with '_answers' and '_opts').
	 *
	 * @return bool Whether it was added now.
	 */
	private function question( array $r ) {
		global $wpdb;
		if ( $this->was( 'question', $r['id'] ) ) {
			return false;
		}
		$type = self::TYPES[ (string) $r['type'] ] ?? '';
		if ( '' === $type ) {
			/* translators: %s: question type */
			$this->notes[] = sprintf( __( 'Questions of type “%s” were skipped: there is no matching type.', 'yalla-exams' ), sanitize_text_field( (string) $r['type'] ) );
			return false;
		}
		$opts  = (array) $r['_opts'];
		$on    = function ( $k ) use ( $opts ) {
			return isset( $opts[ $k ] ) && self::on( $opts[ $k ] );
		};
		$names = $this->tag_names();
		$tags  = array();
		foreach ( self::ids( $r['tag_id'] ?? '' ) as $tid ) {
			if ( isset( $names[ $tid ] ) ) {
				$tags[] = $names[ $tid ];
			}
		}
		$in   = array(
			'type'        => $type,
			'title'       => '' !== trim( (string) $r['question_title'] ) ? wp_strip_all_tags( (string) $r['question_title'] ) : wp_trim_words( wp_strip_all_tags( (string) $r['question'] ), 14, '…' ),
			'content'     => (string) $r['question'],
			'points'      => max( 0, (float) $r['weight'] ),
			'category_id' => $this->was( 'question_cat', (int) $r['category_id'] ),
			'tags'        => implode( ', ', $tags ),
			'status'      => (int) $r['published'] ? 'publish' : 'draft',
			'answers'     => array(),
			'settings'    => array(
				'hint'           => wp_strip_all_tags( (string) $r['question_hint'] ),
				'explanation'    => wp_strip_all_tags( (string) $r['explanation'] ),
				'right_msg'      => wp_strip_all_tags( (string) $r['right_answer_text'] ),
				'wrong_msg'      => wp_strip_all_tags( (string) $r['wrong_answer_text'] ),
				'no_score'       => self::on( $r['not_influence_to_score'] ),
				'image'          => self::image_id( $r['question_image'] ),
				'student_note'   => self::on( $r['user_explanation'] ),
				'case_sensitive' => $on( 'enable_case_sensitive_text' ) || $on( 'case_sensitive_text' ),
			),
		);
		$list = (array) $r['_answers'];
		switch ( $type ) {
			case 'single':
			case 'multiple':
			case 'dropdown':
				foreach ( $list as $a ) {
					$in['answers'][] = array(
						'id'      => 'q' . (int) $a['id'],
						'text'    => (string) $a['answer'],
						'image'   => self::image_id( $a['image'] ),
						'correct' => (int) $a['correct'] > 0,
						'points'  => (float) $a['weight'] ? (float) $a['weight'] : null,
						'keyword' => (string) $a['keyword'],
					);
				}
				if ( 'multiple' === $type ) {
					$in['settings']['min_select'] = $on( 'enable_min_selection_number' ) ? max( 0, (int) ( $opts['min_selection_number'] ?? 0 ) ) : 0;
					$in['settings']['max_select'] = $on( 'enable_max_selection_number' ) ? max( 0, (int) ( $opts['max_selection_number'] ?? 0 ) ) : 0;
				}
				break;

			case 'true_false':
				$right = '';
				foreach ( $list as $a ) {
					if ( (int) $a['correct'] ) {
						$right = self::tf( $a );
					}
				}
				$in['settings']['correct'] = $right ? $right : 'true';
				break;

			case 'short_text':
			case 'long_text':
				$acc = array();
				foreach ( $list as $a ) {
					foreach ( explode( '%%%', (string) $a['answer'] ) as $one ) {
						if ( '' !== self::plain( $one ) ) {
							$acc[] = self::plain( $one );
						}
					}
				}
				$in['settings']['accepted'] = $acc;
				if ( $on( 'enable_question_text_max_length' ) ) {
					$in['settings']['max_length']  = max( 0, (int) ( $opts['question_text_max_length'] ?? 0 ) );
					$in['settings']['length_unit'] = 'words' === ( $opts['question_limit_text_type'] ?? '' ) ? 'words' : 'chars';
				}
				if ( 'long_text' === $type && ! $acc ) {
					$in['type'] = 'essay';
				}
				break;

			case 'number':
			case 'date':
				$in['settings']['correct'] = $list ? self::plain( $list[0]['answer'] ) : '';
				if ( 'number' === $type && ! is_numeric( $in['settings']['correct'] ) ) {
					$in['settings']['no_score'] = true;
				}
				break;

			case 'ordering':
				// Quiz Maker keeps ranking items in their correct order.
				foreach ( $list as $a ) {
					$in['answers'][] = array(
						'id'    => 'q' . (int) $a['id'],
						'text'  => (string) $a['answer'],
						'image' => self::image_id( $a['image'] ),
					);
				}
				break;

			case 'fill_blanks':
			case 'fill_dropdown':
				// Each answer row is one blank: its {blank_N} slug, the right text, a placeholder and,
				// for lists, the wrong choices. The question text already marks the blanks as {blank_N}.
				$blanks = array();
				$typed  = false;
				foreach ( $list as $a ) {
					if ( ! preg_match( '/blank_(\d+)/', (string) $a['slug'], $m ) ) {
						continue;
					}
					$acc = array();
					foreach ( explode( '%%%', (string) $a['answer'] ) as $one ) {
						if ( '' !== self::plain( $one ) ) {
							$acc[] = self::plain( $one );
						}
					}
					$b = array(
						'answers'     => $acc,
						'points'      => (float) $a['weight'] > 0 ? (float) $a['weight'] : null,
						'placeholder' => self::plain( $a['placeholder'] ?? '' ),
					);
					if ( 'fill_dropdown' === $type ) {
						$ao           = self::json( $a['options'] ?? '' );
						$b['options'] = array_values( array_filter( array_map( array( __CLASS__, 'plain' ), (array) ( $ao['dropdown_options'] ?? array() ) ), 'strlen' ) );
						// A list with no wrong choice is only a typed blank.
						$typed = $typed || ! array_diff( $b['options'], $acc );
					}
					$blanks[ 'blank_' . (int) $m[1] ] = $b;
				}
				if ( $typed ) {
					$in['type'] = 'fill_blanks';
					foreach ( $blanks as $k => $b ) {
						unset( $blanks[ $k ]['options'] );
					}
				}
				$in['settings']['blanks'] = $blanks;
				break;

			case 'matching':
				// Left side in the answer, its right side in correct_match; wrong right-side
				// choices in the question's answer_incorrect_matches.
				foreach ( $list as $a ) {
					$ao              = self::json( $a['options'] ?? '' );
					$in['answers'][] = array(
						'id'         => 'q' . (int) $a['id'],
						'left'       => (string) $a['answer'],
						'left_image' => self::image_id( $a['image'] ),
						'right'      => self::plain( $ao['correct_match'] ?? '' ),
					);
				}
				$in['settings']['distractors'] = array_values( array_filter( array_map( array( __CLASS__, 'plain' ), (array) ( $opts['answer_incorrect_matches'] ?? array() ) ), 'strlen' ) );
				break;

			case 'file_upload':
				if ( $on( 'enable_question_upload_types' ) && ! empty( $opts['question_upload_types'] ) ) {
					$types = array();
					foreach ( (array) $opts['question_upload_types'] as $t ) {
						$t       = strtolower( (string) $t );
						$types[] = false !== strpos( $t, '/' ) ? substr( $t, strrpos( $t, '/' ) + 1 ) : ltrim( $t, '.' );
					}
					$in['settings']['file_types'] = $types;
				}
				if ( (int) ( $opts['question_upload_file_max_size'] ?? 0 ) > 0 ) {
					$in['settings']['max_mb'] = (int) $opts['question_upload_file_max_size'];
				}
				break;
		}
		$q = Question::save( $in );
		if ( is_wp_error( $q ) ) {
			// A question Yalla Exams can't save as it is: kept as a draft note to finish by hand.
			$this->notes[] = sprintf(
				/* translators: 1: question title 2: the reason */
				__( '“%1$s” was kept as a draft in the question bank: %2$s', 'yalla-exams' ),
				$in['title'],
				$q->get_error_message()
			);
			$in['type']   = 'info';
			$in['status'] = 'draft';
			$q            = Question::save( $in );
		}
		if ( is_wp_error( $q ) || empty( $q['id'] ) ) {
			return false;
		}
		$this->mark( 'question', $r['id'], $q['id'] );
		if ( ! empty( $r['create_date'] ) ) {
			$wpdb->update( Installer::table( 'questions' ), array( 'created_at' => (string) $r['create_date'] ), array( 'id' => (int) $q['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		}
		return true;
	}

	/* ---------------------------------------------------------------- exams */

	private function exam_categories() {
		foreach ( self::rows( 'quizcategories' ) as $r ) {
			if ( $this->was( 'exam_cat', $r['id'] ) ) {
				continue;
			}
			$t = term_exists( wp_strip_all_tags( (string) $r['title'] ), Category::TAXONOMY );
			if ( ! $t ) {
				$t = wp_insert_term( wp_strip_all_tags( (string) $r['title'] ), Category::TAXONOMY, array( 'description' => wp_strip_all_tags( (string) $r['description'] ) ) );
			}
			if ( is_array( $t ) && ! empty( $t['term_id'] ) ) {
				$this->mark( 'exam_cat', $r['id'], (int) $t['term_id'] );
			}
		}
	}

	/**
	 * Imports one quiz as an exam, with the questions it uses that aren't here yet.
	 *
	 * @return array|\WP_Error state (new | already), exam, edit, questions, added (new to the bank), results.
	 */
	private function exam( $quiz ) {
		global $wpdb;
		$r = self::has( 'quizes' ) ? $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t( 'quizes' ) . ' WHERE id = %d', $quiz ), ARRAY_A ) : null; // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name.
		if ( ! $r ) {
			return new \WP_Error( 'quiz', __( 'This quiz is no longer in Quiz Maker’s data.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		$results = self::has( 'reports' ) ? (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . self::t( 'reports' ) . ' WHERE quiz_id = %d', $quiz ) ) : 0; // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name.
		$have    = $this->was( 'exam', $quiz );
		if ( $have && get_post( $have ) ) {
			return array(
				'state'     => 'already',
				'exam'      => $have,
				'edit'      => Admin::url( 'exam', array( 'id' => $have ) ),
				'questions' => count( Exam::items( $have ) ),
				'results'   => $results,
			);
		}
		$ids    = self::ids( $r['question_ids'] );
		$before = (int) ( $this->count['question'] ?? 0 );
		$this->questions_by_id( $ids );
		$id = wp_insert_post(
			array(
				'post_type'    => Exam::TYPE,
				'post_title'   => wp_strip_all_tags( (string) $r['title'] ),
				'post_content' => wp_kses_post( (string) $r['description'] ),
				'post_status'  => (int) $r['published'] ? 'publish' : 'draft',
				'post_author'  => (int) $r['author_id'] && get_userdata( (int) $r['author_id'] ) ? (int) $r['author_id'] : get_current_user_id(),
				'post_date'    => ! empty( $r['create_date'] ) ? (string) $r['create_date'] : current_time( 'mysql' ),
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			return $id;
		}
		$items = array();
		foreach ( $ids as $qid ) {
			$new = $this->was( 'question', $qid );
			if ( $new ) {
				$items[] = array( 'q' => $new );
			}
		}
		Exam::save_items( $id, $items );
		$res = Exam::save_settings( $id, $this->exam_settings( self::json( $r['options'] ), self::json( $r['intervals'] ) ) );
		if ( is_wp_error( $res ) ) {
			// Save what is valid: the defaults plus the checked values.
			$this->notes[] = $res->get_error_message();
			update_post_meta( $id, Exam::META, Exam::initial_settings() );
		}
		$img = self::image_id( $r['quiz_image'] );
		if ( $img ) {
			set_post_thumbnail( $id, $img );
		}
		$cat = $this->was( 'exam_cat', (int) $r['quiz_category_id'] );
		if ( $cat ) {
			Category::set_exam( $id, array( $cat ) );
		}
		update_post_meta( $id, '_yl_qm_id', (int) $r['id'] );
		$this->mark( 'exam', $r['id'], $id );
		$left = count( $ids ) - count( $items );
		if ( $left > 0 ) {
			/* translators: %d: number of questions */
			$this->notes[] = sprintf( _n( '%d question of this quiz is no longer in Quiz Maker’s data, so the exam has one question less.', '%d questions of this quiz are no longer in Quiz Maker’s data, so the exam has fewer questions.', $left, 'yalla-exams' ), $left );
		}
		return array(
			'state'     => 'new',
			'exam'      => $id,
			'edit'      => Admin::url( 'exam', array( 'id' => $id ) ),
			'questions' => count( $items ),
			'added'     => (int) ( $this->count['question'] ?? 0 ) - $before,
			'results'   => $results,
		);
	}

	/** An exam's options in our names and formats. */
	public function exam_settings( array $o, array $intervals ) {
		$map  = Registry::qm_map();
		$em   = (array) ( $map['exam'] ?? array() );
		$vals = (array) ( $map['values'] ?? array() );
		$reg  = Registry::exam_fields();
		$s    = array();
		foreach ( $o as $k => $v ) {
			$k = (string) $k;
			$m = $em[ $k ] ?? ( $em[ preg_replace( '/^ays_(quiz_)?/', '', $k ) ] ?? null );
			if ( ! $m || ! isset( $reg[ $m[0] ] ) ) {
				continue;
			}
			list( $ours, $how ) = $m;
			switch ( $how ) {
				case 'value':
					$f = $reg[ $ours ];
					if ( 'toggle' === $f['type'] ) {
						$s[ $ours ] = self::on( $v );
					} elseif ( is_string( $v ) && isset( $vals[ $v ] ) ) {
						$s[ $ours ] = $vals[ $v ];
					} elseif ( in_array( $f['type'], array( 'image', 'media' ), true ) && ! is_numeric( $v ) ) {
						$s[ $ours ] = self::image_id( $v );
					} else {
						$s[ $ours ] = $v;
					}
					break;
				case 'bool':
					$s[ $ours ] = self::on( $v );
					break;
				case 'not':
					$s[ $ours ] = ! self::on( $v );
					break;
				case 'int':
					$s[ $ours ] = (int) $v;
					break;
				case 'text':
					$s[ $ours ] = wp_strip_all_tags( (string) $v );
					break;
				case 'color':
					$c          = sanitize_hex_color( (string) $v );
					$s[ $ours ] = $c ? $c : '';
					break;
			}
		}
		// Composite settings, worked out from several options.
		$on = function ( $k ) use ( $o ) {
			return isset( $o[ $k ] ) && self::on( $o[ $k ] );
		};
		if ( $on( 'enable_timer' ) ) {
			$sec = max( 0, (int) ( $o['timer'] ?? 0 ) );
			if ( 'question_timer' === ( $o['quiz_timer_type'] ?? '' ) ) {
				$s['time_mode']     = 'question';
				$s['question_time'] = max( 5, $sec );
			} else {
				$s['time_mode']  = 'exam';
				$s['time_limit'] = (int) ceil( $sec / 60 );
			}
		}
		if ( $on( 'quiz_display_all_questions' ) ) {
			$s['per_page'] = 0;
		} elseif ( $on( 'question_count_per_page' ) ) {
			$s['per_page'] = max( 1, (int) ( $o['question_count_per_page_number'] ?? 1 ) );
		}
		if ( $on( 'hide_score' ) ) {
			$s['show_score_as'] = 'hidden';
		} elseif ( isset( $o['display_score'] ) ) {
			$s['show_score_as'] = 'by_points' === $o['display_score'] ? 'points' : 'percent';
		}
		if ( $on( 'limit_users' ) ) {
			$s['max_attempts'] = max( 1, (int) ( $o['quiz_max_pass_count'] ?? 1 ) );
		}
		if ( $on( 'enable_restriction_pass' ) ) {
			$s['roles'] = array_values( array_filter( array_map( 'sanitize_key', (array) ( $o['user_role'] ?? array() ) ) ) );
		}
		if ( $on( 'enable_password' ) ) {
			$s['password'] = sanitize_text_field( (string) ( $o['password_quiz'] ?? '' ) );
		}
		if ( $on( 'enable_tackers_count' ) ) {
			$s['max_takers'] = max( 0, (int) ( $o['tackers_count'] ?? 0 ) );
		}
		foreach ( array(
			'form_name'  => 'ask_name',
			'form_email' => 'ask_email',
			'form_phone' => 'ask_phone',
		) as $qm => $ours ) {
			if ( isset( $o[ $qm ] ) ) {
				$s[ $ours ] = '' !== (string) $o[ $qm ] && 'off' !== $o[ $qm ];
			}
		}
		if ( $on( 'active_date_check' ) ) {
			$s['starts_at'] = (string) ( $o['activeInterval'] ?? '' );
			$s['ends_at']   = (string) ( $o['deactiveInterval'] ?? '' );
		}
		if ( isset( $o['show_questions_explanation'] ) ) {
			$s['show_explanations'] = 'disable' !== $o['show_questions_explanation'];
		}
		if ( isset( $o['enable_questions_result'] ) ) {
			$s['review'] = self::on( $o['enable_questions_result'] ) ? 'after' : 'never';
		}
		if ( $on( 'enable_negative_mark' ) ) {
			$s['negative'] = max( 0, min( 100, (int) round( 100 * (float) ( $o['negative_mark_point'] ?? 0 ) ) ) );
		}
		if ( ! empty( $o['generated_passwords']['active_passwords'] ) ) {
			$codes = array();
			foreach ( (array) $o['generated_passwords']['active_passwords'] as $c ) {
				$codes[] = array(
					'code' => sanitize_text_field( (string) $c ),
					'uses' => 1,
				);
			}
			$s['access_codes'] = $codes;
		}
		$iv = array();
		foreach ( $intervals as $i ) {
			if ( is_array( $i ) && isset( $i['interval_min'], $i['interval_max'] ) ) {
				$iv[] = array(
					'min'     => (int) $i['interval_min'],
					'max'     => (int) $i['interval_max'],
					'message' => wp_strip_all_tags( (string) ( $i['interval_text'] ?? '' ) ),
					'keyword' => (string) ( $i['interval_keyword'] ?? '' ),
				);
			}
		}
		if ( $iv ) {
			$s['intervals'] = $iv;
		}
		/**
		 * An imported exam's settings (packages map their own Quiz Maker options).
		 *
		 * @param array $s Settings in our names.
		 * @param array $o Quiz Maker's options.
		 */
		return (array) apply_filters( 'yalla_exams_qm_exam_settings', $s, $o );
	}


	/* -------------------------------------------------------------- results */

	/**
	 * One batch of a quiz's results, with each answer given and the certificates.
	 * The last batch also brings the quiz's reviews.
	 *
	 * @param int  $quiz         Quiz Maker quiz id.
	 * @param int  $after        Last result id done.
	 * @param bool $certificates Bring the certificates Quiz Maker gave.
	 * @param bool $earned       Also give one to every result that reached the certificate score.
	 * @return array
	 */
	private function results( $quiz, $after, $certificates, $earned ) {
		global $wpdb;
		$c    = array(
			'results'      => 0,
			'answers'      => 0,
			'already'      => 0,
			'certificates' => 0,
			'guests'       => 0,
			'reviews'      => 0,
			'next'         => $after,
			'done'         => true,
		);
		$exam = $this->was( 'exam', $quiz );
		if ( ! $exam || ! get_post( $exam ) || ! self::has( 'reports' ) ) {
			return $c;
		}
		$rows = (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::t( 'reports' ) . ' WHERE quiz_id = %d AND id > %d ORDER BY id ASC LIMIT %d', $quiz, $after, self::BATCH ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name.
		$s    = Exam::settings( $exam );
		$ctx  = $this->answer_context( $rows );
		foreach ( $rows as $r ) {
			$r['_o'] = self::json( $r['options'] );
			$id      = $this->was( 'result', $r['id'] );
			$was     = (bool) $id;
			if ( $was ) {
				++$c['already'];
			} else {
				$id = $this->result( $r, $exam, $s, $ctx );
				if ( ! $id ) {
					continue;
				}
				++$c['results'];
				$c['answers'] += $this->last_answers ? 1 : 0;
			}
			if ( $certificates ) {
				$got = $this->certificate( $r, $id, $exam, $s, $earned );
				if ( 'new' === $got ) {
					++$c['certificates'];
				} elseif ( 'guest' === $got && ! $was ) {
					++$c['guests'];
				}
			}
		}
		$c['next'] = $rows ? (int) $rows[ count( $rows ) - 1 ]['id'] : $after;
		$c['done'] = count( $rows ) < self::BATCH;
		if ( $c['done'] ) {
			$c['reviews'] = $this->rates( $quiz );
		}
		$this->count['certificate'] = ( $this->count['certificate'] ?? 0 ) + $c['certificates'];
		return $c;
	}

	/** Our questions and Quiz Maker's rows for the questions these results answered. */
	private function answer_context( array $rows ) {
		global $wpdb;
		$old = array();
		foreach ( $rows as $r ) {
			$o = self::json( $r['options'] );
			foreach ( array_keys( (array) ( $o['user_answered'] ?? array() ) ) as $k ) {
				if ( preg_match( '/^question_id_(\d+)$/', (string) $k, $m ) ) {
					$old[ (int) $m[1] ] = true;
				}
			}
		}
		$ctx = array(
			'qm'   => array(),
			'ours' => array(),
		);
		if ( ! $old || ! self::has( 'questions' ) ) {
			return $ctx;
		}
		$q = (array) $wpdb->get_results( 'SELECT id, type, options FROM ' . self::t( 'questions' ) . ' WHERE id IN (' . implode( ',', array_keys( $old ) ) . ')', ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name, integer list.
		foreach ( $this->with_answers( $q ) as $r ) {
			$ctx['qm'][ (int) $r['id'] ] = $r;
		}
		$new = array();
		foreach ( array_keys( $old ) as $id ) {
			$n = $this->was( 'question', $id );
			if ( $n ) {
				$new[] = $n;
			}
		}
		$ctx['ours'] = $new ? Question::many( $new ) : array();
		return $ctx;
	}

	/** @var bool Whether the last result brought any answer. */
	private $last_answers = false;

	/** Imports one result. Returns our attempt id (0 when it couldn't be saved). */
	private function result( array $r, $exam, array $s, array $ctx ) {
		global $wpdb;
		$o       = (array) $r['_o'];
		$files   = array();
		$got     = $this->answers( $r, $ctx, $files );
		$percent = max( 0, min( 100, (float) $r['score'] ) );
		$user    = (int) $r['user_id'] && get_userdata( (int) $r['user_id'] ) ? (int) $r['user_id'] : 0;
		$pending = 'pending' === (string) $r['status'];
		$extra   = array(
			'imported'  => 'quiz_maker',
			'correct'   => (int) $r['corrects_count'],
			'questions' => (int) $r['questions_count'],
		);
		$cert    = esc_url_raw( (string) ( $o['cert_file_url'] ?? '' ) );
		if ( '' !== $cert ) {
			$extra['qm_certificate'] = $cert;
		}
		if ( $files ) {
			$extra['qm_files'] = $files;
		}
		$this->last_answers = (bool) $got['responses'];
		$n                  = 1;
		if ( $user ) {
			$n += (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . Installer::table( 'attempts' ) . ' WHERE user_id = %d AND exam_id = %d', $user, $exam ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- our table.
		}
		$row = array(
			'exam_id'     => $exam,
			'user_id'     => $user,
			'token'       => wp_generate_password( 32, false, false ),
			'attempt'     => $n,
			'status'      => $pending ? 'pending' : 'graded',
			'questions'   => wp_json_encode( $got['questions'] ),
			'responses'   => wp_json_encode( (object) $got['responses'] ),
			'score'       => (float) $r['points'],
			'max_score'   => (float) $r['max_points'],
			'percent'     => $percent,
			'passed'      => $pending ? null : ( $percent >= (float) $s['pass_mark'] ? 1 : 0 ),
			'guest'       => $user ? null : wp_json_encode(
				array(
					'name'  => sanitize_text_field( (string) $r['user_name'] ),
					'email' => sanitize_email( (string) $r['user_email'] ),
					'phone' => sanitize_text_field( (string) $r['user_phone'] ),
				)
			),
			'ip'          => substr( sanitize_text_field( (string) $r['user_ip'] ), 0, 64 ),
			'note'        => isset( $o['note_text'] ) ? sanitize_textarea_field( (string) $o['note_text'] ) : '',
			'started_at'  => self::gmt( $r['start_date'] ),
			'finished_at' => self::gmt( $r['end_date'] ),
			'last_seen'   => self::gmt( $r['end_date'] ),
			'time_spent'  => max( 0, (int) $r['duration'] ),
			'code'        => substr( sanitize_text_field( (string) $r['unique_code'] ), 0, 20 ),
			'extra'       => wp_json_encode( $extra ),
			'is_read'     => (int) $r['read'] ? 1 : 0,
		);
		if ( ! $wpdb->insert( Installer::table( 'attempts' ), $row ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			return 0;
		}
		$id = (int) $wpdb->insert_id;
		$this->mark( 'result', $r['id'], $id );
		// The answer statistics read their own index; the attempt is added to it now.
		if ( $got['responses'] && class_exists( '\\YallaExams\\Stats\\Indexer' ) ) {
			$a = Attempts::get( $id );
			if ( $a ) {
				\YallaExams\Stats\Indexer::index( $a );
			}
		}
		return $id;
	}

	/**
	 * A result's answers in our format: the questions served and each response.
	 * Marks come from Quiz Maker's own check, so the result reads as it did there.
	 *
	 * @param array $r     Report row with '_o' (its options).
	 * @param array $ctx   answer_context().
	 * @param array $files Filled with file answers that aren't in this site's media (question id => address).
	 * @return array{questions:array,responses:array}
	 */
	private function answers( array $r, array $ctx, array &$files ) {
		$o      = (array) $r['_o'];
		$given  = (array) ( $o['user_answered'] ?? array() );
		$right  = (array) ( $o['correctness'] ?? array() );
		$notes  = self::json( $r['user_explanation'] ?? '' );
		$manual = 'pending' === (string) $r['status'];
		$out    = array(
			'questions' => array(),
			'responses' => array(),
		);
		foreach ( $given as $k => $raw ) {
			if ( ! preg_match( '/^question_id_(\d+)$/', (string) $k, $m ) ) {
				continue;
			}
			$old = (int) $m[1];
			$new = $this->was( 'question', $old );
			$q   = $ctx['ours'][ $new ] ?? null;
			if ( ! $new || ! $q ) {
				continue;
			}
			$out['questions'][] = array(
				'id'    => $new,
				'order' => implode( ',', wp_list_pluck( $q['answers'], 'id' ) ),
			);
			if ( 'info' === $q['type'] ) {
				continue;
			}
			$v   = $this->value( $q, $raw, $ctx['qm'][ $old ] ?? array(), $files, $new );
			$max = Question_Types::scored( $q ) ? (float) $q['points'] : 0.0;
			$c   = $right[ $k ] ?? false;
			if ( is_bool( $c ) || ! is_numeric( $c ) ) {
				$ok    = (bool) $c;
				$score = $ok ? $max : 0.0;
			} else {
				$score = max( 0.0, min( $max, (float) $c ) );
				$ok    = $max > 0 ? $score >= $max - 0.0001 : (float) $c > 0;
			}
			if ( null === $v ) {
				$ok    = false;
				$score = 0.0;
			}
			$resp = array(
				'score'   => round( $score, 2 ),
				'max'     => $max,
				'correct' => $max > 0 ? $ok : null,
				'pending' => $manual && null !== $v && Question_Types::manual( $q ),
			);
			if ( null !== $v ) {
				$resp['v'] = $v;
			}
			$note = $notes[ $old ] ?? ( $notes[ $k ] ?? '' );
			if ( is_scalar( $note ) && '' !== trim( (string) $note ) ) {
				$resp['note'] = sanitize_textarea_field( (string) $note );
			}
			$out['responses'][ $new ] = $resp;
		}
		return $out;
	}

	/** Our answer id for a Quiz Maker answer id ('' when there is none). */
	private static function answer_id( array $q, array $qm, $old ) {
		$old = (int) $old;
		$ids = array_map( 'strval', wp_list_pluck( $q['answers'], 'id' ) );
		if ( in_array( 'q' . $old, $ids, true ) ) {
			return 'q' . $old;
		}
		// A question imported by an earlier version: answers are in Quiz Maker's id order.
		$by = array_map( 'intval', wp_list_pluck( (array) ( $qm['_answers'] ?? array() ), 'id' ) );
		sort( $by );
		$i = array_search( $old, $by, true );
		return false !== $i && isset( $ids[ $i ] ) ? $ids[ $i ] : '';
	}

	/**
	 * One answer in our format, or null when nothing was given.
	 *
	 * @param array $q     Our question.
	 * @param mixed $raw   Quiz Maker's answer.
	 * @param array $qm    Quiz Maker's question with '_answers' and '_opts'.
	 * @param array $files File addresses that aren't in the media library.
	 * @param int   $qid   Our question id.
	 * @return mixed
	 */
	private function value( array $q, $raw, array $qm, array &$files, $qid ) {
		if ( null === $raw || '' === $raw || array() === $raw ) {
			return null;
		}
		switch ( $q['type'] ) {
			case 'single':
			case 'dropdown':
				$id = is_scalar( $raw ) ? self::answer_id( $q, $qm, $raw ) : '';
				return '' !== $id ? $id : null;

			case 'multiple':
			case 'ordering':
				$out = array();
				foreach ( (array) $raw as $one ) {
					$id = is_scalar( $one ) ? self::answer_id( $q, $qm, $one ) : '';
					if ( '' !== $id ) {
						$out[] = $id;
					}
				}
				return $out ? $out : null;

			case 'true_false':
				foreach ( (array) ( $qm['_answers'] ?? array() ) as $a ) {
					if ( is_scalar( $raw ) && (int) $a['id'] === (int) $raw ) {
						return self::tf( $a );
					}
				}
				return null;

			case 'fill_blanks':
			case 'fill_dropdown':
				$slug = array();
				foreach ( (array) ( $qm['_answers'] ?? array() ) as $a ) {
					if ( preg_match( '/blank_(\d+)/', (string) $a['slug'], $m ) ) {
						$slug[ (int) $a['id'] ] = 'blank_' . (int) $m[1];
					}
				}
				$out = array();
				foreach ( (array) $raw as $aid => $text ) {
					if ( isset( $slug[ (int) $aid ] ) && is_scalar( $text ) && '' !== trim( (string) $text ) ) {
						$out[ $slug[ (int) $aid ] ] = sanitize_text_field( (string) $text );
					}
				}
				return $out ? $out : null;

			case 'matching':
				// Left answer id => the id of the answer whose right side was picked; a wrong
				// right-side choice has a negative id, in the order of answer_incorrect_matches.
				$wrong = array_map( 'intval', array_keys( (array) ( $qm['_opts']['answer_incorrect_matches'] ?? array() ) ) );
				$out   = array();
				foreach ( (array) $raw as $left => $pick ) {
					$l = self::answer_id( $q, $qm, $left );
					if ( '' === $l || ! is_scalar( $pick ) || '' === (string) $pick ) {
						continue;
					}
					if ( (int) $pick < 0 ) {
						$i = array_search( (int) $pick, $wrong, true );
						$p = false !== $i ? 'd' . $i : '';
					} else {
						$p = self::answer_id( $q, $qm, $pick );
					}
					if ( '' !== $p ) {
						$out[ $l ] = $p;
					}
				}
				return $out ? $out : null;

			case 'file_upload':
				$url = is_scalar( $raw ) ? esc_url_raw( (string) $raw ) : '';
				$id  = '' !== $url ? (int) attachment_url_to_postid( $url ) : 0;
				if ( ! $id && '' !== $url ) {
					$files[ $qid ] = $url;
				}
				return $id ? $id : null;

			case 'number':
			case 'date':
			case 'short_text':
				return is_scalar( $raw ) && '' !== trim( (string) $raw ) ? sanitize_text_field( (string) $raw ) : null;

			default:
				return is_scalar( $raw ) && '' !== trim( (string) $raw ) ? sanitize_textarea_field( (string) $raw ) : null;
		}
	}

	/* --------------------------------------------------------- certificates */

	/**
	 * The certificate of an imported result, added quietly (no email or message).
	 * Quiz Maker's certificate code stays as the old code of the new certificate.
	 *
	 * @return string new | have | guest | '' (none).
	 */
	private function certificate( array $r, $attempt_id, $exam, array $s, $earned ) {
		global $wpdb;
		$o   = (array) $r['_o'];
		$had = '' !== (string) ( $o['cert_file_url'] ?? '' ) || '' !== (string) ( $o['cert_file_name'] ?? '' );
		if ( ! $had ) {
			$percent = (float) $r['score'];
			$a       = array(
				'user_id' => (int) $r['user_id'],
				'status'  => 'graded',
				'score'   => (float) $r['points'],
				'percent' => $percent,
				'passed'  => $percent >= (float) $s['pass_mark'] ? 1 : 0,
			);
			if ( ! $earned || 'pending' === (string) $r['status'] || ! Certificates::qualifies( $a, $s ) ) {
				return '';
			}
		}
		$u = (int) $r['user_id'] ? get_userdata( (int) $r['user_id'] ) : null;
		if ( ! $u ) {
			return $had ? 'guest' : '';
		}
		if ( Certificates::of( $u->ID, $exam ) ) {
			return 'have';
		}
		$lms = Lms::active() && is_callable( array( '\\YallaLMS\\Courses\\Certificates', 'resolve_template' ) );
		$tpl = $lms ? \YallaLMS\Courses\Certificates::resolve_template( (string) ( $s['cert_template'] ?? '' ) ) : sanitize_key( (string) ( $s['cert_template'] ?? '' ) );
		$row = array(
			'user_id'    => $u->ID,
			'course_id'  => $exam,
			'exam_id'    => $exam,
			'attempt_id' => (int) $attempt_id,
			'percent'    => max( 0, min( 100, (float) $r['score'] ) ),
			'template'   => $tpl,
			'name'       => UI::user_name( $u ),
			'issued_at'  => self::gmt( $r['end_date'] ) ?? gmdate( 'Y-m-d H:i:s' ),
		);
		$old = strtoupper( preg_replace( '/[^A-Za-z0-9-]/', '', (string) $r['unique_code'] ) );
		if ( '' !== $old && self::has_column( Certificates::t(), 'legacy_code' ) ) {
			$row['legacy_code'] = $old;
		}
		for ( $i = 0; $i < 5; $i++ ) {
			$row['code'] = Certificates::new_code( $exam );
			if ( $wpdb->insert( Certificates::t(), $row ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- the certificates table.
				return 'new';
			}
		}
		return '';
	}

	private static function has_column( $table, $column ) {
		global $wpdb;
		static $seen = array();
		if ( ! isset( $seen[ $table ][ $column ] ) ) {
			$seen[ $table ][ $column ] = (bool) $wpdb->get_var( $wpdb->prepare( 'SHOW COLUMNS FROM ' . $table . ' LIKE %s', $column ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- our table.
		}
		return $seen[ $table ][ $column ];
	}

	/** A quiz's reviews. */
	private function rates( $quiz ) {
		global $wpdb;
		if ( ! self::has( 'rates' ) ) {
			return 0;
		}
		$exam = $this->was( 'exam', $quiz );
		$n    = 0;
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::t( 'rates' ) . ' WHERE quiz_id = %d ORDER BY id ASC', $quiz ), ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- fixed table name.
			if ( ! $exam || $this->was( 'review', $r['id'] ) ) {
				continue;
			}
			$id = Review::add( $exam, $this->was( 'result', (int) $r['report_id'] ), (int) $r['user_id'], (int) $r['score'], (string) $r['review'] );
			if ( $id ) {
				$this->mark( 'review', $r['id'], $id );
				++$n;
			}
		}
		return $n;
	}
}
