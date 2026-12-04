<?php
/**
 * Imports a Quiz Maker site's data into Yalla Exams: question categories,
 * tags, questions with their answers, exam categories, exams with their
 * settings (by the registry's name map), results, ratings and the general
 * settings.
 *
 * Reads Quiz Maker's tables as plain data with prepared SQL; it never loads
 * or runs that plugin's code. Running it twice doesn't duplicate anything:
 * what was imported is remembered (option yalla_exams_qm_imported).
 *
 * @package YallaExams
 */

namespace YallaExams\Import;

use YallaExams\Core\Installer;
use YallaExams\Core\Registry;
use YallaExams\Core\Sanitizer;
use YallaExams\Core\Settings;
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

	/**
	 * Runs the import.
	 *
	 * @param array $parts Which parts: settings, questions, exams, results.
	 * @return array{count:array,notes:string[]}
	 */
	public function run( array $parts ) {
		if ( function_exists( 'set_time_limit' ) ) {
			set_time_limit( 0 ); // phpcs:ignore Squiz.PHP.DiscouragedFunctions.Discouraged -- a long, admin-started import.
		}
		$this->done = (array) get_option( self::DONE_OPTION, array() );
		if ( in_array( 'settings', $parts, true ) ) {
			$this->settings();
		}
		if ( in_array( 'questions', $parts, true ) || in_array( 'exams', $parts, true ) ) {
			$this->question_categories();
			$this->tags();
			$this->questions();
		}
		if ( in_array( 'exams', $parts, true ) ) {
			$this->exam_categories();
			$this->exams();
		}
		if ( in_array( 'results', $parts, true ) ) {
			$this->results();
			$this->rates();
		}
		update_option( self::DONE_OPTION, $this->done, false );
		/**
		 * A Quiz Maker import finished (packages import their own parts here).
		 *
		 * @param array $done  kind => old id => new id.
		 * @param array $parts Parts asked for.
		 */
		do_action( 'yalla_exams_qm_imported', $this->done, $parts );
		return array(
			'count' => $this->count,
			'notes' => array_values( array_unique( $this->notes ) ),
		);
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

	private function questions() {
		global $wpdb;
		$answers = array();
		foreach ( self::rows( 'answers', 'question_id' ) as $a ) {
			$answers[ (int) $a['question_id'] ][] = $a;
		}
		$tag_names = array();
		foreach ( self::rows( 'question_tags' ) as $t ) {
			$tag_names[ (int) $t['id'] ] = (string) $t['title'];
		}
		foreach ( self::rows( 'questions' ) as $r ) {
			if ( $this->was( 'question', $r['id'] ) ) {
				continue;
			}
			$type = self::TYPES[ (string) $r['type'] ] ?? '';
			if ( '' === $type ) {
				/* translators: %s: question type */
				$this->notes[] = sprintf( __( 'Questions of type “%s” were skipped: there is no matching type.', 'yalla-exams' ), sanitize_text_field( (string) $r['type'] ) );
				continue;
			}
			$opts = self::json( $r['options'] );
			$tags = array();
			foreach ( array_filter( array_map( 'intval', explode( ',', (string) $r['tag_id'] ) ) ) as $tid ) {
				if ( isset( $tag_names[ $tid ] ) ) {
					$tags[] = $tag_names[ $tid ];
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
					'hint'         => wp_strip_all_tags( (string) $r['question_hint'] ),
					'explanation'  => wp_strip_all_tags( (string) $r['explanation'] ),
					'right_msg'    => wp_strip_all_tags( (string) $r['right_answer_text'] ),
					'wrong_msg'    => wp_strip_all_tags( (string) $r['wrong_answer_text'] ),
					'no_score'     => self::on( $r['not_influence_to_score'] ),
					'image'        => self::image_id( $r['question_image'] ),
					'student_note' => self::on( $r['user_explanation'] ),
				),
			);
			$list = $answers[ (int) $r['id'] ] ?? array();
			if ( in_array( $type, array( 'single', 'multiple', 'dropdown' ), true ) ) {
				foreach ( $list as $i => $a ) {
					$in['answers'][] = array(
						'text'    => (string) $a['answer'],
						'image'   => self::image_id( $a['image'] ),
						'correct' => (int) $a['correct'] > 0,
						'points'  => (float) $a['weight'] ? (float) $a['weight'] : null,
						'keyword' => (string) $a['keyword'],
					);
				}
			} elseif ( 'true_false' === $type ) {
				$right = '';
				foreach ( $list as $a ) {
					if ( (int) $a['correct'] ) {
						$right = in_array( strtolower( wp_strip_all_tags( (string) $a['answer'] ) ), array( 'false', 'no' ), true ) ? 'false' : 'true';
					}
				}
				$in['settings']['correct'] = $right ? $right : 'true';
			} elseif ( in_array( $type, array( 'short_text', 'long_text' ), true ) ) {
				$acc = array();
				foreach ( $list as $a ) {
					foreach ( explode( '%%%', (string) $a['answer'] ) as $one ) {
						if ( '' !== trim( $one ) ) {
							$acc[] = trim( wp_strip_all_tags( $one ) );
						}
					}
				}
				$in['settings']['accepted'] = $acc;
				if ( 'long_text' === $type && ! $acc ) {
					$in['type'] = 'essay';
				}
			} elseif ( in_array( $type, array( 'number', 'date' ), true ) ) {
				$in['settings']['correct'] = $list ? trim( wp_strip_all_tags( (string) $list[0]['answer'] ) ) : '';
				if ( 'number' === $type && ! is_numeric( $in['settings']['correct'] ) ) {
					$in['settings']['no_score'] = true;
				}
			} elseif ( 'ordering' === $type ) {
				// Quiz Maker keeps ranking items in their correct order.
				usort(
					$list,
					function ( $a, $b ) {
						return (int) $a['ordering'] <=> (int) $b['ordering'];
					}
				);
				foreach ( $list as $a ) {
					$in['answers'][] = array(
						'text'  => (string) $a['answer'],
						'image' => self::image_id( $a['image'] ),
					);
				}
			} elseif ( 'file_upload' !== $type ) {
				// Blanks and matching pairs are laid out differently in Quiz Maker: the
				// question is kept as a draft note to rebuild in the question bank.
				$in['type']    = 'info';
				$in['status']  = 'draft';
				$in['title']   = '[' . $type . '] ' . $in['title'];
				$this->notes[] = __( 'Fill-in-the-blank and matching questions were imported as drafts: open each one in the question bank to set its answers again.', 'yalla-exams' );
			}
			if ( ! empty( $opts['case_sensitive_text'] ) ) {
				$in['settings']['case_sensitive'] = self::on( $opts['case_sensitive_text'] );
			}
			$q = Question::save( $in );
			if ( is_wp_error( $q ) ) {
				// A question Yalla Exams can't save as it is (an empty text…): kept as a draft info banner.
				$in['type']   = 'info';
				$in['status'] = 'draft';
				$q            = Question::save( $in );
			}
			if ( ! is_wp_error( $q ) && ! empty( $q['id'] ) ) {
				$this->mark( 'question', $r['id'], $q['id'] );
				if ( ! empty( $r['create_date'] ) ) {
					$wpdb->update( Installer::table( 'questions' ), array( 'created_at' => (string) $r['create_date'] ), array( 'id' => (int) $q['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				}
			}
		}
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

	private function exams() {
		foreach ( self::rows( 'quizes' ) as $r ) {
			if ( $this->was( 'exam', $r['id'] ) ) {
				continue;
			}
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
				$this->notes[] = $id->get_error_message();
				continue;
			}
			$items = array();
			foreach ( array_filter( array_map( 'intval', explode( ',', (string) $r['question_ids'] ) ) ) as $qid ) {
				$new = $this->was( 'question', $qid );
				if ( $new ) {
					$items[] = array( 'q' => $new );
				}
			}
			Exam::save_items( $id, $items );
			$opts = self::json( $r['options'] );
			$s    = $this->exam_settings( $opts, self::json( $r['intervals'] ) );
			$res  = Exam::save_settings( $id, $s );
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
		}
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

	private function results() {
		global $wpdb;
		$t = Installer::table( 'attempts' );
		foreach ( self::rows( 'reports' ) as $r ) {
			if ( $this->was( 'result', $r['id'] ) ) {
				continue;
			}
			$exam = $this->was( 'exam', (int) $r['quiz_id'] );
			if ( ! $exam ) {
				continue;
			}
			$opts    = self::json( $r['options'] );
			$percent = max( 0, min( 100, (float) $r['score'] ) );
			$pass    = (int) Exam::settings( $exam )['pass_mark'];
			$row     = array(
				'exam_id'     => $exam,
				'user_id'     => (int) $r['user_id'],
				'token'       => wp_generate_password( 32, false, false ),
				'status'      => 'pending' === (string) $r['status'] ? 'pending' : 'graded',
				'questions'   => wp_json_encode( array() ),
				'responses'   => wp_json_encode( array() ),
				'score'       => (float) $r['points'],
				'max_score'   => (float) $r['max_points'],
				'percent'     => $percent,
				'passed'      => $percent >= $pass ? 1 : 0,
				'guest'       => (int) $r['user_id'] ? null : wp_json_encode(
					array(
						'name'  => sanitize_text_field( (string) $r['user_name'] ),
						'email' => sanitize_email( (string) $r['user_email'] ),
						'phone' => sanitize_text_field( (string) $r['user_phone'] ),
					)
				),
				'ip'          => substr( sanitize_text_field( (string) $r['user_ip'] ), 0, 64 ),
				'note'        => isset( $opts['note_text'] ) ? sanitize_textarea_field( (string) $opts['note_text'] ) : '',
				'started_at'  => (string) $r['start_date'],
				'finished_at' => (string) $r['end_date'],
				'time_spent'  => max( 0, (int) $r['duration'] ),
				'code'        => substr( sanitize_text_field( (string) $r['unique_code'] ), 0, 20 ),
				'extra'       => wp_json_encode(
					array(
						'imported'  => 'quiz_maker',
						'correct'   => (int) $r['corrects_count'],
						'questions' => (int) $r['questions_count'],
					)
				),
				'is_read'     => (int) $r['read'] ? 1 : 0,
			);
			if ( $wpdb->insert( $t, $row ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				$this->mark( 'result', $r['id'], (int) $wpdb->insert_id );
			}
		}
	}

	private function rates() {
		foreach ( self::rows( 'rates' ) as $r ) {
			if ( $this->was( 'review', $r['id'] ) ) {
				continue;
			}
			$exam = $this->was( 'exam', (int) $r['quiz_id'] );
			if ( ! $exam ) {
				continue;
			}
			$id = Review::add( $exam, $this->was( 'result', (int) $r['report_id'] ), (int) $r['user_id'], (int) $r['score'], (string) $r['review'] );
			if ( $id ) {
				$this->mark( 'review', $r['id'], $id );
			}
		}
	}
}
