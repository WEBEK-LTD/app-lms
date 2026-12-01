<?php
/**
 * Exams in Yalla Admin: who manages which exam, the screens' assets,
 * result statistics, manual grading and the CSV export.
 *
 * Views: exams (list), exam (builder), bank (question bank), results.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Exams;

use YallaLMS\UI;
use YallaLMS\Core\Installer;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Builder_Rest;

defined( 'ABSPATH' ) || exit;

final class Exam_Admin {

	const VIEWS = array( 'exams', 'exam', 'bank', 'results' );

	/** Role labels used by Settings › Exams. */
	const ROLE_MAP = array(
		'Administrator' => 'administrator',
		'Editor'        => 'editor',
		'Instructor'    => 'yalla_instructor',
		'Author'        => 'author',
	);

	/** @var array<int,int[]>|null Question id => exam ids. */
	private static $usage = null;

	public function register() {
		add_filter( 'map_meta_cap', array( $this, 'caps' ), 10, 4 );
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ), 20 );
		add_action( 'admin_post_yalla_exam_export', array( $this, 'handle_export' ) );
		add_action( 'admin_post_yalla_exam_grade', array( $this, 'handle_grade' ) );
		add_action( 'admin_post_yalla_exam_attempt_delete', array( $this, 'handle_delete_attempt' ) );
		add_action( 'yalla_lms_exam_saved', array( __CLASS__, 'flush_usage' ) );
	}

	/* ---------------------------------------------------------- permissions */

	/** The course an exam belongs to: its curriculum, or the course it was created for. */
	public static function course_of( $exam_id ) {
		$c = Curriculum::course_of( 'exam', (int) $exam_id );
		return $c ? $c : (int) get_post_meta( (int) $exam_id, '_yl_course_id', true );
	}

	/**
	 * Exams in a course are managed by the course team; exams outside a
	 * course by their author. Admins manage everything.
	 */
	public function caps( $caps, $cap, $user_id, $args ) {
		if ( ! in_array( $cap, array( 'edit_post', 'delete_post' ), true ) || empty( $args[0] ) ) {
			return $caps;
		}
		$post = get_post( (int) $args[0] );
		if ( ! $post || Exam::TYPE !== $post->post_type || user_can( $user_id, 'edit_others_yl_courses' ) ) {
			return $caps;
		}
		$course = self::course_of( $post->ID );
		if ( ! $course ) {
			return $caps;
		}
		if ( user_can( $user_id, 'teach_yalla_lms' ) && Course::can_edit( $course, $user_id ) ) {
			return array( 'delete_post' === $cap ? 'delete_yl_courses' : 'edit_yl_courses' );
		}
		return array( 'do_not_allow' );
	}

	public static function can_manage( $exam_id, $user_id = 0 ) {
		$user_id = $user_id ? (int) $user_id : get_current_user_id();
		return $exam_id && Exam::TYPE === get_post_type( (int) $exam_id ) && user_can( $user_id, 'teach_yalla_lms' ) && user_can( $user_id, 'edit_post', (int) $exam_id );
	}

	/** Exam ids a user manages; null means every exam. */
	public static function exam_ids_for( $user_id ) {
		if ( user_can( $user_id, 'edit_others_yl_courses' ) ) {
			return null;
		}
		$all = get_posts(
			array(
				'post_type'      => Exam::TYPE,
				'post_status'    => array( 'publish', 'draft', 'pending', 'private' ),
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'no_found_rows'  => true,
			)
		);
		return array_values(
			array_filter(
				array_map( 'intval', $all ),
				function ( $id ) use ( $user_id ) {
					return self::can_manage( $id, $user_id );
				}
			)
		);
	}

	/**
	 * Exams whose results a user sees: every exam for admins and for the
	 * roles named in Settings › Exams › Roles That See All Results.
	 *
	 * @return int[]|null
	 */
	public static function result_scope( $user_id ) {
		$u = get_userdata( $user_id );
		if ( $u && ! user_can( $u, 'manage_yalla_lms' ) ) {
			foreach ( (array) yalla_lms()->settings()->get( 'exams.roles_that_see_all_results', array( 'Administrator' ) ) as $label ) {
				if ( isset( self::ROLE_MAP[ $label ] ) && in_array( self::ROLE_MAP[ $label ], (array) $u->roles, true ) ) {
					return null;
				}
			}
		}
		return self::exam_ids_for( $user_id );
	}

	public static function can_see_results( $exam_id, $user_id = 0 ) {
		$user_id = $user_id ? (int) $user_id : get_current_user_id();
		$scope   = self::result_scope( $user_id );
		return null === $scope ? user_can( $user_id, 'teach_yalla_lms' ) : in_array( (int) $exam_id, $scope, true );
	}

	/** Settings › Exams › Roles That Can Create Exams. */
	public static function can_create( $user_id = 0 ) {
		$u = get_userdata( $user_id ? (int) $user_id : get_current_user_id() );
		if ( ! $u || ! user_can( $u, 'teach_yalla_lms' ) ) {
			return false;
		}
		if ( user_can( $u, 'manage_options' ) ) {
			return true;
		}
		$roles = (array) yalla_lms()->settings()->get( 'exams.roles_that_can_create_exams', array( 'Administrator', 'Instructor' ) );
		foreach ( $roles as $label ) {
			if ( isset( self::ROLE_MAP[ $label ] ) && in_array( self::ROLE_MAP[ $label ], (array) $u->roles, true ) ) {
				return true;
			}
		}
		return false;
	}

	/* ------------------------------------------------------- question usage */

	public static function flush_usage() {
		self::$usage = null;
	}

	/** @return int[] Exam ids whose fixed questions include this one. */
	public static function exams_using( $question_id ) {
		if ( null === self::$usage ) {
			global $wpdb;
			self::$usage = array();
			$rows        = $wpdb->get_results( $wpdb->prepare( "SELECT m.post_id, m.meta_value FROM {$wpdb->postmeta} m JOIN {$wpdb->posts} p ON p.ID = m.post_id WHERE m.meta_key = %s AND p.post_status <> 'trash'", Exam::LIST_META ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			foreach ( (array) $rows as $r ) {
				$items = maybe_unserialize( $r['meta_value'] );
				foreach ( is_array( $items ) ? $items : array() as $it ) {
					if ( ! empty( $it['q'] ) ) {
						self::$usage[ (int) $it['q'] ][] = (int) $r['post_id'];
					}
				}
			}
		}
		return isset( self::$usage[ (int) $question_id ] ) ? array_values( array_unique( self::$usage[ (int) $question_id ] ) ) : array();
	}

	/** Question ids used in the exams a user manages. */
	public static function question_ids_for( $user_id ) {
		$ids = array();
		foreach ( (array) self::exam_ids_for( $user_id ) as $exam_id ) {
			foreach ( Exam::items( $exam_id ) as $it ) {
				if ( ! empty( $it['q'] ) ) {
					$ids[] = (int) $it['q'];
				}
			}
		}
		return array_values( array_unique( $ids ) );
	}

	/* --------------------------------------------------------------- assets */

	private static function view() {
		return isset( $_GET['page'], $_GET['view'] ) && Yalla_Admin::SLUG === $_GET['page'] ? sanitize_key( $_GET['view'] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
	}

	public function assets() {
		$view = self::view();
		if ( ! in_array( $view, self::VIEWS, true ) ) {
			return;
		}
		wp_enqueue_style( 'yalla-builder', UI::asset( 'css/course-builder.css' ), array( 'yalla-admin' ), YALLA_LMS_VERSION );
		wp_enqueue_style( 'yalla-exam-builder', UI::asset( 'css/exam-builder.css' ), array( 'yalla-builder' ), YALLA_LMS_VERSION );
		if ( in_array( $view, array( 'exam', 'bank' ), true ) ) {
			wp_enqueue_media();
			wp_enqueue_script( 'yalla-exam-builder', UI::asset( 'js/exam-builder.js' ), array( 'yalla-admin', 'wp-i18n' ), YALLA_LMS_VERSION, true );
			wp_set_script_translations( 'yalla-exam-builder', 'yalla-lms', YALLA_LMS_DIR . 'languages' );
		}
	}

	/** Icons for a question type, by type key. */
	public static function type_icons() {
		return array(
			'single'        => 'circle-dot',
			'multiple'      => 'list-checks',
			'true_false'    => 'toggle-left',
			'dropdown'      => 'chevron-down',
			'short_text'    => 'text-cursor-input',
			'long_text'     => 'align-left',
			'number'        => 'hash',
			'date'          => 'calendar-days',
			'fill_blanks'   => 'type',
			'fill_dropdown' => 'list',
			'matching'      => 'arrow-left-right',
			'ordering'      => 'arrow-up-down',
			'file_upload'   => 'file-up',
			'essay'         => 'notebook-pen',
			'rating'        => 'sliders-horizontal',
			'info'          => 'megaphone',
		);
	}

	/** Everything the builder script needs besides the exam itself. */
	public static function boot( array $extra = array() ) {
		$all   = require YALLA_LMS_DIR . 'includes/icons.php';
		$icons = array();
		foreach ( array_merge( array_values( self::type_icons() ), array( 'plus', 'layers', 'shuffle', 'grip-vertical', 'trash-2', 'copy', 'pencil', 'x', 'check', 'image', 'search', 'arrow-left', 'eye', 'info', 'triangle-alert', 'clock', 'lock', 'users', 'mail', 'award', 'palette', 'settings', 'chart-line', 'folder', 'folder-plus', 'subdirectory', 'bold', 'italic', 'underline', 'link', 'list-ordered', 'chevron-right', 'arrow-up', 'arrow-down', 'external-link', 'circle-check', 'bar-chart', 'filter', 'user', 'calendar', 'timer', 'star', 'file' ) ) as $n ) {
			$icons[ $n ] = isset( $all[ $n ] ) ? $all[ $n ] : '';
		}
		$types = array();
		$tic   = self::type_icons();
		foreach ( Question_Types::all() as $k => $t ) {
			$types[] = array(
				'k'      => $k,
				'label'  => $t[0],
				'icon'   => $tic[ $k ],
				'scored' => (bool) $t[2],
				'manual' => (bool) $t[3],
			);
		}
		$set      = yalla_lms()->settings();
		$def_type = array(
			'Single choice'   => 'single',
			'Multiple choice' => 'multiple',
			'True / False'    => 'true_false',
			'Short text'      => 'short_text',
			'Essay'           => 'essay',
		);
		$roles    = array();
		foreach ( wp_roles()->get_names() as $k => $n ) {
			$roles[ $k ] = translate_user_role( $n );
		}
		return array_merge(
			array(
				'rest'      => esc_url_raw( rest_url( 'yalla-lms/v1/builder/' ) ),
				'nonce'     => wp_create_nonce( 'wp_rest' ),
				'readOnly'  => ! yalla_lms()->gate()->can_write(),
				'perPage'   => \YallaLMS\Admin\Yalla_Admin::per_page(), // Settings › General › Pagination (the question bank list).
				'isAdmin'   => current_user_can( 'manage_yalla_lms' ),
				'canCreate' => self::can_create(),
				'icons'     => $icons,
				'types'     => $types,
				'cats'      => Questions::categories(),
				'roles'     => $roles,
				'brand'     => (string) sanitize_hex_color( (string) $set->get( 'design.brand_color', '#3DDC97' ) ),
				'bankUrl'   => Yalla_Admin::url( 'bank' ),
				'examUrl'   => Yalla_Admin::url( 'exam' ),
				'defaults'  => array(
					'type'     => $def_type[ (string) $set->get( 'exams.default_question_type', 'Single choice' ) ] ?? 'single',
					'answers'  => max( 2, min( 10, (int) $set->get( 'exams.default_answer_count', 4 ) ) ),
					'case'     => (bool) $set->enabled( 'exams.case_sensitive_text_answers' ),
					'keywords' => max( 0, min( 26, (int) $set->get( 'exams.personality_keywords', 0 ) ) ),
					// Settings › Exams › Default question category.
					'cat'      => (int) $set->get( 'exams.default_question_category', 0 ),
				),
				// Exam › Email › Issue a certificate when passed: the templates to pick from.
				'certs'     => \YallaLMS\Admin\Certificates_Admin::templates(),
				'certDef'   => \YallaLMS\Core\Settings::t( (string) $set->get( 'certificate.default_template', 'Noir Landscape' ) ),
			),
			$extra
		);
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
			// The attempt's unique code (Settings › Exams › Shown in a result's details › Unique code).
			$code = Exam_Extras::clean_code( (string) $args['s'] );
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
		$sql   = 'SELECT * FROM ' . self::t() . " WHERE {$sqlw} ORDER BY id DESC LIMIT {$limit} OFFSET {$off_n}";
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
		foreach ( array( 'id', 'exam_id', 'course_id', 'user_id', 'attempt', 'pending', 'violations', 'time_spent' ) as $k ) {
			$r[ $k ] = (int) $r[ $k ];
		}
		foreach ( array( 'questions', 'responses', 'guest' ) as $k ) {
			$v       = json_decode( (string) $r[ $k ], true );
			$r[ $k ] = is_array( $v ) ? $v : array();
		}
		return $r;
	}

	/** Who took an attempt: name, email and whether it was a guest. */
	public static function person( array $a ) {
		$u = $a['user_id'] ? get_userdata( $a['user_id'] ) : null;
		if ( $u ) {
			$phone = preg_replace( '/\D/', '', (string) get_user_meta( $u->ID, \YallaLMS\Auth\Phone::META, true ) );
			return array(
				'name'  => Builder_Rest::user_name( $u ),
				'email' => $u->user_email,
				'phone' => '' !== $phone ? '+' . $phone : '',
				'guest' => false,
			);
		}
		return array(
			'name'  => '' !== (string) ( $a['guest']['name'] ?? '' ) ? (string) $a['guest']['name'] : __( 'Guest', 'yalla-lms' ),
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
		$qs = Questions::many( $ids );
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
		$qs   = Questions::many( wp_list_pluck( $a['questions'], 'id' ) );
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
		if ( ! $a || ! self::can_manage( $a['exam_id'] ) ) {
			wp_die( esc_html__( 'You can’t grade this attempt.', 'yalla-lms' ), 403 );
		}
		$back = Yalla_Admin::url( 'results', array( 'attempt' => $id ) );
		if ( ! yalla_lms()->gate()->can_write() ) {
			self::flash( array( 'b', __( 'Your Yallapp plan has ended, so results are read-only. Renew it from your Yallapp dashboard.', 'yalla-lms' ) ) );
			wp_safe_redirect( $back );
			exit;
		}
		$in     = isset( $_POST['g'] ) && is_array( $_POST['g'] ) ? wp_unslash( $_POST['g'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each value is cast or sanitised below.
		$grades = array();
		$qs     = Questions::many( wp_list_pluck( $a['questions'], 'id' ) );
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
		$was  = $a['status'];
		$note = isset( $_POST['note'] ) ? sanitize_textarea_field( wp_unslash( $_POST['note'] ) ) : '';
		$res  = Attempts::grade_manually( $a, $grades, $note );
		if ( is_wp_error( $res ) ) {
			self::flash( array( 'b', $res->get_error_message() ) );
		} elseif ( 'pending' === $res['status'] ) {
			/* translators: %d: questions left */
			self::flash( array( 'ok', sprintf( _n( 'Saved. %d question still needs grading.', 'Saved. %d questions still need grading.', $res['pending'], 'yalla-lms' ), $res['pending'] ) ) );
		} else {
			$s      = Exam::settings( $a['exam_id'] );
			$mailed = 'pending' === $was && $s['email_student'] && ( ! $s['email_only_passed'] || (int) $res['passed'] );
			self::flash( array( 'ok', $mailed ? __( 'Graded. The student was emailed their result.', 'yalla-lms' ) : __( 'Grades saved.', 'yalla-lms' ) ) );
		}
		wp_safe_redirect( $back );
		exit;
	}

	public function handle_delete_attempt() {
		check_admin_referer( 'yalla_exam_attempt_delete' );
		$id = isset( $_POST['attempt'] ) ? absint( $_POST['attempt'] ) : 0;
		$a  = Attempts::get( $id );
		if ( ! $a || ! self::can_manage( $a['exam_id'] ) || ! current_user_can( 'manage_yalla_lms' ) ) {
			wp_die( esc_html__( 'Only an admin can delete results.', 'yalla-lms' ), 403 );
		}
		Attempts::delete( $a );
		self::flash( array( 'ok', __( 'The attempt was deleted.', 'yalla-lms' ) ) );
		wp_safe_redirect( Yalla_Admin::url( 'results', array( 'exam' => $a['exam_id'] ) ) );
		exit;
	}

	/** Results as CSV with the same filters as the screen. */
	public function handle_export() {
		check_admin_referer( 'yalla_exam_export' );
		if ( ! current_user_can( 'teach_yalla_lms' ) ) {
			wp_die( esc_html__( 'You can’t export these results.', 'yalla-lms' ), 403 );
		}
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- check_admin_referer() above.
		$exam  = isset( $_GET['exam'] ) ? absint( $_GET['exam'] ) : 0;
		$scope = self::result_scope( get_current_user_id() );
		if ( $exam && null !== $scope && ! in_array( $exam, $scope, true ) ) {
			wp_die( esc_html__( 'You can’t export these results.', 'yalla-lms' ), 403 );
		}
		$res = self::find(
			array(
				'exams'  => $scope,
				'exam'   => $exam,
				'course' => isset( $_GET['course'] ) ? absint( $_GET['course'] ) : 0,
				'group'  => isset( $_GET['group'] ) ? sanitize_key( $_GET['group'] ) : '',
				'from'   => isset( $_GET['from'] ) ? sanitize_text_field( wp_unslash( $_GET['from'] ) ) : '',
				'to'     => isset( $_GET['to'] ) ? sanitize_text_field( wp_unslash( $_GET['to'] ) ) : '',
				's'      => isset( $_GET['s'] ) ? sanitize_text_field( wp_unslash( $_GET['s'] ) ) : '',
				'limit'  => 5000,
			)
		);
		// phpcs:enable
		// Settings › Exams › Columns in Excel export.
		$want = (array) yalla_lms()->settings()->get( 'exams.columns_in_excel_export', array() );
		$on   = function ( $col ) use ( $want ) {
			return in_array( $col, $want, true );
		};
		$head = array_merge(
			$on( 'Report ID' ) ? array( __( 'Attempt', 'yalla-lms' ) ) : array(),
			array( __( 'Exam', 'yalla-lms' ), __( 'Course', 'yalla-lms' ), __( 'Student', 'yalla-lms' ), __( 'Email', 'yalla-lms' ), __( 'Phone', 'yalla-lms' ), __( 'Try', 'yalla-lms' ) ),
			$on( 'Status' ) ? array( __( 'Status', 'yalla-lms' ), __( 'Result', 'yalla-lms' ) ) : array(),
			$on( 'Points' ) ? array( __( 'Score', 'yalla-lms' ), __( 'Out of', 'yalla-lms' ) ) : array(),
			$on( 'Score' ) ? array( __( 'Percent', 'yalla-lms' ) ) : array(),
			$on( 'Keywords' ) ? array( __( 'Keywords', 'yalla-lms' ) ) : array(),
			$on( 'Start/End date' ) ? array( __( 'Started', 'yalla-lms' ), __( 'Finished', 'yalla-lms' ) ) : array(),
			$on( 'Duration' ) ? array( __( 'Time (seconds)', 'yalla-lms' ) ) : array(),
			$on( 'Unique code' ) ? array( __( 'Unique code', 'yalla-lms' ) ) : array(),
			$on( 'Password' ) ? array( __( 'Exam password used', 'yalla-lms' ) ) : array(),
			$on( 'Coupon' ) ? array( __( 'Coupon or access code', 'yalla-lms' ) ) : array(),
			$on( 'Rating' ) ? array( __( 'Rating', 'yalla-lms' ), __( 'Rating comment', 'yalla-lms' ) ) : array(),
			array( __( 'Window leaves', 'yalla-lms' ) )
		);
		// Custom fields: one column per field label found in these attempts.
		$fields = array();
		if ( $on( 'Custom fields' ) ) {
			foreach ( $res['rows'] as $a ) {
				foreach ( array_keys( (array) ( Exam_Extras::extra( $a )['fields'] ?? array() ) ) as $label ) {
					$fields[ (string) $label ] = true;
				}
			}
			$head = array_merge( $head, array_map( 'strval', array_keys( $fields ) ) );
		}
		$cols = array();
		if ( $exam && $on( 'Questions' ) ) {
			// One column per question with the student's answer.
			foreach ( $res['rows'] as $a ) {
				foreach ( $a['questions'] as $r ) {
					$cols[ (int) $r['id'] ] = true;
				}
			}
			$qs = Questions::many( array_keys( $cols ) );
			foreach ( array_keys( $cols ) as $qid ) {
				if ( ! isset( $qs[ $qid ] ) || 'info' === $qs[ $qid ]['type'] ) {
					unset( $cols[ $qid ] );
					continue;
				}
				$head[] = $qs[ $qid ]['title'];
			}
		}
		$table  = array( $head );
		$labels = self::status_labels();
		foreach ( $res['rows'] as $a ) {
			$p    = self::person( $a );
			$line = array_merge(
				$on( 'Report ID' ) ? array( $a['id'] ) : array(),
				array( get_the_title( $a['exam_id'] ), $a['course_id'] ? get_the_title( $a['course_id'] ) : '', $p['name'], $p['email'], $p['phone'], $a['attempt'] ),
				$on( 'Status' ) ? array( $labels[ $a['status'] ] ?? $a['status'], 'graded' === $a['status'] ? ( (int) $a['passed'] ? __( 'Passed', 'yalla-lms' ) : __( 'Failed', 'yalla-lms' ) ) : '' ) : array(),
				// Not graded yet (in review, in progress): no score, as on the screen.
				$on( 'Points' ) ? array( null !== $a['score'] && 'graded' === $a['status'] ? $a['score'] + 0 : '', null !== $a['max_score'] ? $a['max_score'] + 0 : '' ) : array(),
				$on( 'Score' ) ? array( null !== $a['percent'] && 'graded' === $a['status'] ? $a['percent'] + 0 : '' ) : array(),
				$on( 'Keywords' ) ? array( self::keyword_text( $a ) ) : array(),
				$on( 'Start/End date' ) ? array( self::when( $a['started_at'], 'Y-m-d H:i' ), self::when( $a['finished_at'], 'Y-m-d H:i' ) ) : array(),
				$on( 'Duration' ) ? array( $a['time_spent'] ) : array(),
				$on( 'Unique code' ) ? array( (string) ( $a['code'] ?? '' ) ) : array(),
				$on( 'Password' ) ? array( Exam_Extras::used_password( $a ) ? __( 'Yes', 'yalla-lms' ) : __( 'No', 'yalla-lms' ) ) : array(),
				$on( 'Coupon' ) ? array( Exam_Extras::coupon( $a ) ) : array(),
				$on( 'Rating' ) ? array( isset( $a['rating'] ) && null !== $a['rating'] ? (int) $a['rating'] : '', (string) ( $a['rating_note'] ?? '' ) ) : array(),
				array( $a['violations'] )
			);
			if ( $fields ) {
				$vals = (array) ( Exam_Extras::extra( $a )['fields'] ?? array() );
				foreach ( array_keys( $fields ) as $label ) {
					$line[] = isset( $vals[ $label ] ) ? (string) $vals[ $label ] : '';
				}
			}
			if ( $cols ) {
				foreach ( array_keys( $cols ) as $qid ) {
					$line[] = isset( $qs[ $qid ] ) && isset( $a['responses'][ $qid ] ) ? Question_Types::response_text( $qs[ $qid ], $a['responses'][ $qid ]['v'] ?? null ) : '';
				}
			}
			$table[] = $line;
		}
		$base = sanitize_file_name( ( $exam ? get_the_title( $exam ) : 'exam' ) . '-results-' . wp_date( 'Y-m-d' ) );
		nocache_headers();
		// Excel (.xlsx) or CSV.
		if ( isset( $_GET['format'] ) && 'xlsx' === $_GET['format'] ) { // phpcs:ignore WordPress.Security.NonceVerification -- check_admin_referer() above.
			$cells = array();
			foreach ( $table as $i => $line ) {
				$cells[] = array_map(
					function ( $v ) use ( $i ) {
						return $i && ( is_int( $v ) || is_float( $v ) || ( is_string( $v ) && preg_match( '/^-?(0|[1-9]\d{0,8})(\.\d+)?$/', $v ) ) ) ? 0 + $v : wp_strip_all_tags( (string) $v ); // Inline strings are never formulas: no leading quote (a phone like +20… stays as typed).
					},
					$line
				);
			}
			$tmp = wp_tempnam( 'yalla-xlsx' );
			if ( \YallaLMS\Admin\Xlsx_Writer::write( $tmp, $cells, $exam ? get_the_title( $exam ) : __( 'Results', 'yalla-lms' ), is_rtl() ) ) {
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
			fputcsv( $out, array_map( array( __CLASS__, 'cell' ), $line ) );
		}
		fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		exit;
	}

	/** Personality keywords of an attempt, e.g. "B ×3, A ×1". */
	public static function keyword_text( array $a ) {
		$qs  = Questions::many( wp_list_pluck( $a['questions'], 'id' ) );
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

	/** Settings › Exams › Shown in a result's details. */
	public static function detail_on( $item ) {
		return (bool) yalla_lms()->settings()->enabled( 'exams.shown_in_a_result_s_details_' . $item );
	}

	/** Spreadsheet-safe cell: text that starts like a formula is quoted. */
	public static function cell( $v ) {
		$v = wp_strip_all_tags( (string) $v );
		return preg_match( '/^[=+\-@\t\r]/', $v ) ? "'" . $v : $v;
	}

	public static function status_labels() {
		return array(
			'graded'      => __( 'Graded', 'yalla-lms' ),
			'pending'     => __( 'In review', 'yalla-lms' ),
			'in_progress' => __( 'In progress', 'yalla-lms' ),
			'abandoned'   => __( 'Abandoned', 'yalla-lms' ),
			'expired'     => __( 'Time ran out', 'yalla-lms' ),
		);
	}

	/** An attempt's information-form answers and how it was opened (password or access code). */
	public static function extras( array $a ) {
		$x = Exam_Extras::extra( $a );
		return array(
			'fields' => (array) ( $x['fields'] ?? array() ),
			'access' => (array) ( $x['access'] ?? array() ),
		);
	}

	private static function flash( array $message ) {
		set_transient( 'yalla_flash_' . get_current_user_id(), $message, 60 );
	}
}
