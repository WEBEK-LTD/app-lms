<?php
/**
 * Moving a site from Tutor LMS to Yalla LMS.
 *
 * Tutor LMS keeps its data in the site's own database, and it stays there when the
 * plugin is turned off, so everything here is read straight from the tables and works
 * whether Tutor LMS is active or not. Tutor LMS's data is only read, never changed.
 *
 * The work goes one course at a time, in three steps the import screen calls in turn
 * (Admin\Importer):
 * - content():   the course, its sections, lessons, quizzes (with their questions)
 *                and assignments;
 * - people():    students in batches: enrolments, finished lessons, quiz results,
 *                assignment answers, completed courses;
 * - community(): reviews, Q&A and announcements.
 * finish() then links prerequisites between the moved courses and gives Tutor LMS
 * instructors the Yalla instructor role.
 *
 * Running it again is safe: what was moved before is found by its Tutor LMS id and
 * skipped. Old Tutor LMS addresses of courses, lessons and quizzes send visitors to
 * the new pages (redirect()).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Import;

use YallaLMS\Core\Installer;
use YallaLMS\Courses\Community;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Lesson;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Exams\Exam;
use YallaLMS\Exams\Questions;

defined( 'ABSPATH' ) || exit;

final class Tutor {

	/** On every moved course, lesson, exam, assignment and announcement: its Tutor LMS post id. */
	const SRC = '_yl_tutor_id';

	/** Its old Tutor LMS address (path from the site's root, no slashes around it). */
	const PATH = '_yl_tutor_path';

	/** On moved reviews (comment meta): the Tutor LMS review id. */
	const REVIEW_SRC = '_yl_tutor_id';

	/** Course meta: Tutor LMS Q&A comment id => Yalla Q&A row id. */
	const QA_MAP = '_yl_tutor_qa';

	/** Exam meta: the Tutor LMS quiz attempt ids already moved. */
	const ATTEMPTS = '_yl_tutor_attempts';

	/** Site option: when the import last ran and the question category made for it. */
	const OPTION = 'yalla_lms_tutor_import';

	/** Enrolments handled in one people() call. */
	const BATCH = 50;

	/** Tutor LMS post types. */
	const T_COURSE       = 'courses';
	const T_TOPIC        = 'topics';
	const T_LESSON       = 'lesson';
	const T_QUIZ         = 'tutor_quiz';
	const T_ASSIGNMENT   = 'tutor_assignments';
	const T_ENROLLED     = 'tutor_enrolled';
	const T_ANNOUNCEMENT = 'tutor_announcements';

	public function register() {
		add_action( 'template_redirect', array( __CLASS__, 'redirect' ), 4 );
		add_action( 'deactivated_plugin', array( __CLASS__, 'tutor_off' ) );
	}

	/**
	 * Tutor LMS turned off: its address rules (it also uses /courses/) are dropped, so
	 * WordPress builds the rules again on the next page without them.
	 *
	 * @param string $plugin Plugin file.
	 */
	public static function tutor_off( $plugin ) {
		if ( 0 === strpos( (string) $plugin, 'tutor/' ) ) {
			delete_option( 'rewrite_rules' );
		}
	}

	/* ------------------------------------------------------------- finding */

	/** Whether this site has Tutor LMS courses (with the plugin on or off). */
	public static function present() {
		global $wpdb;
		if ( false === get_option( 'tutor_option', false ) && ! self::has_table( 'tutor_quiz_questions' ) ) {
			return false;
		}
		return (bool) $wpdb->get_var( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_type = %s AND post_status NOT IN ('trash','auto-draft') LIMIT 1", self::T_COURSE ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	private static function has_table( $name ) {
		global $wpdb;
		$t = $wpdb->prefix . $name;
		return $t === $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $t ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	/** Tutor LMS courses with what is in each, for the import screen. */
	public static function courses() {
		global $wpdb;
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT ID, post_title, post_status FROM {$wpdb->posts} WHERE post_type = %s AND post_status NOT IN ('trash','auto-draft','inherit') ORDER BY post_date DESC, ID DESC LIMIT 2000", self::T_COURSE ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$out  = array();
		foreach ( (array) $rows as $r ) {
			$id    = (int) $r['ID'];
			$items = self::items_of( $id );
			$count = array(
				'lessons'     => 0,
				'quizzes'     => 0,
				'assignments' => 0,
			);
			foreach ( $items as $topic ) {
				foreach ( $topic['items'] as $it ) {
					if ( self::T_LESSON === $it->post_type ) {
						++$count['lessons'];
					} elseif ( self::T_QUIZ === $it->post_type ) {
						++$count['quizzes'];
					} elseif ( self::T_ASSIGNMENT === $it->post_type ) {
						++$count['assignments'];
					}
				}
			}
			$out[] = array_merge(
				array(
					'id'       => $id,
					'title'    => html_entity_decode( (string) $r['post_title'], ENT_QUOTES, 'UTF-8' ),
					'status'   => (string) $r['post_status'],
					'students' => self::enrolment_count( $id ),
					'moved'    => self::find( Post_Types::COURSE, $id ),
				),
				$count
			);
		}
		return $out;
	}

	/** Totals over every course: courses, lessons, quizzes, assignments, students. */
	public static function totals( array $courses ) {
		$t = array(
			'courses'     => count( $courses ),
			'lessons'     => 0,
			'quizzes'     => 0,
			'assignments' => 0,
			'students'    => 0,
		);
		foreach ( $courses as $c ) {
			foreach ( array( 'lessons', 'quizzes', 'assignments', 'students' ) as $k ) {
				$t[ $k ] += (int) $c[ $k ];
			}
		}
		return $t;
	}

	private static function enrolment_count( $course ) {
		global $wpdb;
		return (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type = %s AND post_parent = %d AND post_status IN ('completed','cancel')", self::T_ENROLLED, $course ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	/**
	 * A course's sections with the items in each, in Tutor LMS's order.
	 *
	 * @return array<int, array{topic: \WP_Post, items: \WP_Post[]}>
	 */
	private static function items_of( $course ) {
		global $wpdb;
		// Straight from the table: Tutor LMS's post types are not registered when it is turned off.
		$ids = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_type = %s AND post_parent = %d AND post_status NOT IN ('trash','auto-draft','inherit') ORDER BY menu_order ASC, ID ASC", self::T_TOPIC, $course ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$out = array();
		foreach ( (array) $ids as $id ) {
			$topic = get_post( (int) $id );
			if ( $topic ) {
				$out[] = array(
					'topic' => $topic,
					'items' => self::children( $topic->ID ),
				);
			}
		}
		return $out;
	}

	/** The items of a section, in order. */
	private static function children( $topic_id ) {
		global $wpdb;
		$ids = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_parent = %d AND post_type NOT IN ('revision','attachment') AND post_status IN ('publish','draft','pending','private','future') ORDER BY menu_order ASC, ID ASC", $topic_id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		return array_values( array_filter( array_map( 'get_post', array_map( 'intval', (array) $ids ) ) ) );
	}

	/** The Yalla post moved from a Tutor LMS post (0 when not moved yet). */
	public static function find( $post_type, $tutor_id ) {
		global $wpdb;
		return (int) $wpdb->get_var( $wpdb->prepare( "SELECT p.ID FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID WHERE p.post_type = %s AND p.post_status <> 'trash' AND m.meta_key = %s AND m.meta_value = %s LIMIT 1", $post_type, self::SRC, (string) (int) $tutor_id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	/**
	 * Every item moved into a Yalla course, by Tutor LMS id.
	 *
	 * @return array{lesson: array<int,int>, exam: array<int,int>, assignment: array<int,int>}
	 */
	private static function moved_items( $course ) {
		global $wpdb;
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT p.ID, p.post_type, m.meta_value FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = %s INNER JOIN {$wpdb->postmeta} c ON c.post_id = p.ID AND c.meta_key = '_yl_course_id' AND c.meta_value = %s WHERE p.post_status <> 'trash'", self::SRC, (string) (int) $course ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$out  = array(
			'lesson'     => array(),
			'exam'       => array(),
			'assignment' => array(),
		);
		$type = array(
			Post_Types::LESSON     => 'lesson',
			Exam::TYPE             => 'exam',
			Post_Types::ASSIGNMENT => 'assignment',
		);
		foreach ( (array) $rows as $r ) {
			if ( isset( $type[ $r['post_type'] ] ) ) {
				$out[ $type[ $r['post_type'] ] ][ (int) $r['meta_value'] ] = (int) $r['ID'];
			}
		}
		return $out;
	}

	/* --------------------------------------------------------- old addresses */

	/** Tutor LMS's address bases (Settings › Permalinks in Tutor LMS). */
	private static function bases() {
		$o = get_option( 'tutor_option', array() );
		$o = is_array( $o ) ? $o : array();
		$b = array(
			'course' => 'courses',
			'lesson' => 'lessons',
			'quiz'   => 'quizzes',
		);
		foreach ( array(
			'course' => 'course_permalink_base',
			'lesson' => 'lesson_permalink_base',
			'quiz'   => 'quiz_permalink_base',
		) as $k => $key ) {
			if ( ! empty( $o[ $key ] ) && is_string( $o[ $key ] ) ) {
				$b[ $k ] = trim( sanitize_title( $o[ $key ] ), '/' );
			}
		}
		return $b;
	}

	private static function old_path( $kind, $slug, $course_slug = '' ) {
		$b = self::bases();
		if ( 'course' === $kind ) {
			return $b['course'] . '/' . $slug;
		}
		return $b['course'] . '/' . $course_slug . '/' . $b[ $kind ] . '/' . $slug;
	}

	/** A visitor on an old Tutor LMS address (now not found) goes to the moved page. */
	public static function redirect() {
		if ( ! is_404() || ! get_option( self::OPTION ) ) {
			return;
		}
		$uri  = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_parse_url( esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ), PHP_URL_PATH ) : '';
		$home = (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH );
		if ( '' !== $home && '/' !== $home && 0 === strpos( $uri, $home ) ) {
			$uri = substr( $uri, strlen( $home ) );
		}
		$path = trim( $uri, '/' );
		if ( '' === $path || strlen( $path ) > 600 ) {
			return;
		}
		global $wpdb;
		$candidates = array_unique( array( $path, strtolower( $path ), rawurldecode( $path ) ) );
		$in         = implode( ',', array_fill( 0, count( $candidates ), '%s' ) );
		$id         = (int) $wpdb->get_var( $wpdb->prepare( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = %s AND meta_value IN ({$in}) LIMIT 1", array_merge( array( self::PATH ), $candidates ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQLPlaceholders.UnfinishedPrepare, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- placeholders built above.
		$to         = $id && 'publish' === get_post_status( $id ) ? get_permalink( $id ) : '';
		if ( $to ) {
			wp_safe_redirect( $to, 301 );
			exit;
		}
	}

	/* --------------------------------------------------------------- course */

	/**
	 * Moves one course with its sections, lessons, quizzes and assignments.
	 *
	 * @param int $tid Tutor LMS course id.
	 * @return array|\WP_Error Report: state (moved|already), id, counts, notes.
	 */
	public static function content( $tid ) {
		$src = get_post( (int) $tid );
		if ( ! $src || self::T_COURSE !== $src->post_type ) {
			return new \WP_Error( 'not_found', __( 'That Tutor LMS course was not found.', 'yalla-lms' ) );
		}
		$have = self::find( Post_Types::COURSE, $src->ID );
		if ( $have ) {
			return array(
				'state' => 'already',
				'id'    => $have,
				'url'   => get_edit_post_link( $have, 'raw' ),
				'notes' => array(),
			);
		}
		$report = array(
			'state'       => 'moved',
			'lessons'     => 0,
			'exams'       => 0,
			'questions'   => 0,
			'assignments' => 0,
			'notes'       => array(),
		);

		$cid = wp_insert_post(
			wp_slash(
				array(
					'post_type'      => Post_Types::COURSE,
					'post_status'    => 'draft',
					'post_title'     => $src->post_title,
					'post_name'      => $src->post_name,
					'post_content'   => $src->post_content,
					'post_excerpt'   => $src->post_excerpt,
					'post_author'    => self::author( $src->post_author ),
					'post_date'      => $src->post_date,
					'post_date_gmt'  => $src->post_date_gmt,
					'comment_status' => $src->comment_status,
					'menu_order'     => $src->menu_order,
				)
			),
			true
		);
		if ( is_wp_error( $cid ) ) {
			return $cid;
		}
		update_post_meta( $cid, self::SRC, (int) $src->ID );
		update_post_meta( $cid, self::PATH, self::old_path( 'course', $src->post_name ) );
		update_post_meta( $cid, Course::META, Course::defaults() );
		$thumb = (int) get_post_meta( $src->ID, '_thumbnail_id', true );
		if ( $thumb && wp_attachment_is_image( $thumb ) ) {
			set_post_thumbnail( $cid, $thumb );
		}
		self::copy_terms( $src->ID, $cid, 'course-category', Post_Types::CATEGORY );
		self::copy_terms( $src->ID, $cid, 'course-tag', Post_Types::TAG );

		// Settings, with the prices exactly as they were.
		$settings = self::course_settings( $src->ID );
		$saved    = Course::save_settings( $cid, $settings );
		$status   = $src->post_status;
		if ( is_wp_error( $saved ) ) {
			// No price to sell it at: kept as a draft (never given away free) until a price is set.
			$settings['price_type'] = 'free';
			unset( $settings['price'], $settings['sale_price'] );
			$settings['enrol_start'] = '';
			$settings['enrol_end']   = '';
			Course::save_settings( $cid, $settings );
			$status            = 'draft';
			$report['notes'][] = array( 'price', __( 'Paid in Tutor LMS with no price: saved as a draft. Set its price in the course builder, then publish it.', 'yalla-lms' ) );
		}

		// Sections and their items.
		$tree  = array();
		$drips = array(); // Yalla item key => Tutor LMS ids to finish first.
		$map   = array();  // Tutor LMS id => Yalla "type:id".
		foreach ( self::items_of( $src->ID ) as $n => $sec ) {
			$title = trim( wp_strip_all_tags( $sec['topic']->post_title ) );
			$topic = array(
				'title'   => '' !== $title ? $title : sprintf( /* translators: %d: section number */ __( 'Section %d', 'yalla-lms' ), $n + 1 ),
				'summary' => wp_strip_all_tags( $sec['topic']->post_content ),
				'items'   => array(),
			);
			foreach ( $sec['items'] as $it ) {
				$made = self::item( $it, $cid, $src->post_name, $report );
				if ( ! $made ) {
					continue;
				}
				$topic['items'][]         = array(
					'type' => $made[0],
					'id'   => $made[1],
				);
				$map[ $it->ID ]           = $made[0] . ':' . $made[1];
				$drips[ $map[ $it->ID ] ] = $made[2];
			}
			$tree[] = $topic;
		}
		$res = Curriculum::save( $cid, $tree );
		if ( is_wp_error( $res ) ) {
			$report['notes'][] = array( 'curriculum', $res->get_error_message() );
		}
		// "Finish first" items inside the course, now that every item has its new id.
		foreach ( $drips as $key => $after ) {
			$keys = array_values( array_filter( array_map( fn( $t ) => $map[ (int) $t ] ?? '', (array) $after ) ) );
			if ( $keys ) {
				list( $type, $id ) = explode( ':', $key );
				self::save_drip_after( $type, (int) $id, $keys );
			}
		}

		self::set_status( $cid, $status, $src );
		$report['id']  = $cid;
		$report['url'] = get_edit_post_link( $cid, 'raw' );
		return $report;
	}

	private static function author( $uid ) {
		$uid = (int) $uid;
		return $uid && get_userdata( $uid ) ? $uid : get_current_user_id();
	}

	/** The course's final status; a course waiting for review stays so without a review email per course. */
	private static function set_status( $cid, $status, \WP_Post $src ) {
		$status = in_array( $status, array( 'publish', 'draft', 'pending', 'private', 'future' ), true ) ? $status : 'draft';
		if ( 'draft' === $status ) {
			return;
		}
		if ( 'pending' === $status ) {
			global $wpdb;
			$wpdb->update( $wpdb->posts, array( 'post_status' => 'pending' ), array( 'ID' => (int) $cid ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			clean_post_cache( $cid );
			return;
		}
		wp_update_post(
			array(
				'ID'            => (int) $cid,
				'post_status'   => $status,
				'post_date'     => $src->post_date,
				'post_date_gmt' => $src->post_date_gmt,
			)
		);
	}

	private static function copy_terms( $from, $to, $tax_from, $tax_to ) {
		global $wpdb;
		// Read from the tables: the taxonomy may not be registered when Tutor LMS is off.
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT t.term_id, t.name, t.slug, tt.parent, tt.description FROM {$wpdb->term_relationships} r INNER JOIN {$wpdb->term_taxonomy} tt ON tt.term_taxonomy_id = r.term_taxonomy_id INNER JOIN {$wpdb->terms} t ON t.term_id = tt.term_id WHERE r.object_id = %d AND tt.taxonomy = %s", $from, $tax_from ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$ids  = array();
		foreach ( (array) $rows as $r ) {
			$id = self::term( $r, $tax_from, $tax_to );
			if ( $id ) {
				$ids[] = $id;
			}
		}
		if ( $ids ) {
			wp_set_object_terms( $to, $ids, $tax_to );
		}
	}

	/** The Yalla term for a Tutor LMS term (made, with its parents, when missing). */
	private static function term( array $r, $tax_from, $tax_to, $depth = 0 ) {
		$have = get_term_by( 'slug', $r['slug'], $tax_to );
		if ( $have ) {
			return (int) $have->term_id;
		}
		$parent = 0;
		if ( (int) $r['parent'] && $depth < 10 && is_taxonomy_hierarchical( $tax_to ) ) {
			global $wpdb;
			$p      = $wpdb->get_row( $wpdb->prepare( "SELECT t.term_id, t.name, t.slug, tt.parent, tt.description FROM {$wpdb->term_taxonomy} tt INNER JOIN {$wpdb->terms} t ON t.term_id = tt.term_id WHERE tt.term_id = %d AND tt.taxonomy = %s", (int) $r['parent'], $tax_from ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$parent = $p ? self::term( $p, $tax_from, $tax_to, $depth + 1 ) : 0;
		}
		$made = wp_insert_term(
			$r['name'],
			$tax_to,
			array(
				'slug'        => $r['slug'],
				'parent'      => $parent,
				'description' => (string) $r['description'],
			)
		);
		return is_wp_error( $made ) ? 0 : (int) $made['term_id'];
	}

	/** Tutor LMS course settings in Yalla's shape. */
	private static function course_settings( $tid ) {
		$m   = function ( $k ) use ( $tid ) {
			return maybe_unserialize( get_post_meta( $tid, $k, true ) );
		};
		$yes = function ( $v ) {
			return in_array( strtolower( (string) $v ), array( 'yes', '1', 'on', 'true' ), true );
		};
		$o   = get_option( 'tutor_option', array() );
		$o   = is_array( $o ) ? $o : array();
		$ts  = $m( '_tutor_course_settings' );
		$ts  = is_array( $ts ) ? $ts : array();

		$level = (string) $m( '_tutor_course_level' );
		$dur   = $m( '_course_duration' );
		$s     = array(
			'level'            => 'all_levels' === $level ? 'all' : ( in_array( $level, array( 'beginner', 'intermediate', 'expert' ), true ) ? $level : 'all' ),
			'benefits'         => (string) $m( '_tutor_course_benefits' ),
			'requirements'     => (string) $m( '_tutor_course_requirements' ),
			'audience'         => (string) $m( '_tutor_course_target_audience' ),
			'materials'        => (string) $m( '_tutor_course_material_includes' ),
			'duration_minutes' => is_array( $dur ) ? (int) ( $dur['hours'] ?? 0 ) * 60 + (int) ( $dur['minutes'] ?? 0 ) : 0,
			'public'           => $yes( $m( '_tutor_is_public_course' ) ),
			'qa'               => '' === (string) $m( '_tutor_enable_qa' ) ? true : $yes( $m( '_tutor_enable_qa' ) ),
			'max_students'     => (int) ( $ts['maximum_students'] ?? 0 ),
			'expiry_days'      => (int) ( $ts['enrollment_expiry'] ?? 0 ),
			'enrol_paused'     => $yes( $ts['pause_enrollment'] ?? '' ),
			'intro_video'      => self::video( $m( '_video' ) ),
			'attachments'      => self::ids( $m( '_tutor_attachments' ) ),
		);
		if ( $yes( $ts['course_enrollment_period'] ?? '' ) ) {
			$s['enrol_start'] = self::local_time( $ts['enrollment_starts_at'] ?? '' );
			$s['enrol_end']   = self::local_time( $ts['enrollment_ends_at'] ?? '' );
		}
		if ( ! empty( $ts['enable_content_drip'] ) ) {
			$drip      = array(
				'unlock_by_date'                => 'date',
				'specific_days'                 => 'days',
				'unlock_sequentially'           => 'sequential',
				'after_finishing_prerequisites' => 'prerequisites',
			);
			$s['drip'] = $drip[ (string) ( $ts['content_drip_type'] ?? '' ) ] ?? 'none';
		}
		// Co-instructors.
		global $wpdb;
		$co               = $wpdb->get_col( $wpdb->prepare( "SELECT user_id FROM {$wpdb->usermeta} WHERE meta_key = '_tutor_instructor_course_id' AND meta_value = %s", (string) (int) $tid ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$s['instructors'] = array_values( array_filter( array_map( 'intval', (array) $co ), fn( $u ) => (bool) get_userdata( $u ) ) );

		// Price, exactly as it was: Yalla never decides a price.
		if ( 'paid' === (string) $m( '_tutor_course_price_type' ) ) {
			$s['price_type'] = 'paid';
			$price           = (string) $m( 'tutor_course_price' );
			$sale            = (string) $m( 'tutor_course_sale_price' );
			$product         = (int) $m( '_tutor_course_product_id' );
			$by              = (string) ( $o['monetize_by'] ?? '' );
			if ( $product && 'wc' === $by && 'product' === get_post_type( $product ) ) {
				$s['wc_product_id'] = $product; // Sold by WooCommerce: the same product keeps selling it.
				if ( '' === $price && function_exists( 'wc_get_product' ) ) {
					$p     = wc_get_product( $product );
					$price = $p ? (string) $p->get_regular_price() : '';
					$sale  = $p ? (string) $p->get_sale_price() : '';
				}
			}
			$s['price']      = is_numeric( $price ) && (float) $price > 0 ? (string) $price : '';
			$s['sale_price'] = is_numeric( $sale ) && (float) $sale > 0 && '' !== $s['price'] && (float) $sale < (float) $s['price'] ? (string) $sale : '';
			$sell            = (string) $m( 'tutor_course_selling_option' );
			if ( in_array( $sell, array( 'one_time', 'subscription', 'both', 'membership', 'all' ), true ) ) {
				$s['purchase'] = $sell;
			}
		}
		return $s;
	}

	/** A Tutor LMS date (site time) as Yalla's Y-m-d H:i, or ''. */
	private static function local_time( $v ) {
		$t = strtotime( (string) $v );
		return $v && $t ? gmdate( 'Y-m-d H:i', $t ) : '';
	}

	private static function ids( $v ) {
		$v = is_array( $v ) ? $v : ( is_numeric( $v ) ? array( $v ) : array() );
		return array_values( array_unique( array_filter( array_map( 'absint', $v ) ) ) );
	}

	/** A Tutor LMS video (lesson or course intro) in Yalla's shape. */
	private static function video( $v ) {
		if ( ! is_array( $v ) || empty( $v['source'] ) ) {
			return array();
		}
		$sec = (int) ( $v['duration_sec'] ?? 0 );
		if ( ! $sec && isset( $v['runtime'] ) && is_array( $v['runtime'] ) ) {
			$sec = (int) ( $v['runtime']['hours'] ?? 0 ) * 3600 + (int) ( $v['runtime']['minutes'] ?? 0 ) * 60 + (int) ( $v['runtime']['seconds'] ?? 0 );
		}
		$out = array(
			'runtime' => $sec,
			'poster'  => is_numeric( $v['poster'] ?? '' ) ? (int) $v['poster'] : 0,
		);
		switch ( (string) $v['source'] ) {
			case 'html5':
				$out += array(
					'source' => 'html5',
					'id'     => (int) ( $v['source_video_id'] ?? 0 ),
				);
				break;
			case 'youtube':
				$out += array(
					'source' => 'youtube',
					'url'    => (string) ( $v['source_youtube'] ?? '' ),
				);
				break;
			case 'vimeo':
				$out += array(
					'source' => 'vimeo',
					'url'    => (string) ( $v['source_vimeo'] ?? '' ),
				);
				break;
			case 'external_url':
				$out += array(
					'source' => 'external',
					'url'    => (string) ( $v['source_external_url'] ?? '' ),
				);
				break;
			case 'embedded':
				$out += array(
					'source' => 'embedded',
					'embed'  => (string) ( $v['source_embedded'] ?? '' ),
				);
				break;
			case 'shortcode':
				$out += array(
					'source'    => 'shortcode',
					'shortcode' => (string) ( $v['source_shortcode'] ?? '' ),
				);
				break;
			default:
				return array();
		}
		return $out;
	}

	/**
	 * Moves one item of a section.
	 *
	 * @return array|null [ yalla type, yalla id, Tutor LMS ids to finish first ] or null when not moved.
	 */
	private static function item( \WP_Post $it, $cid, $course_slug, array &$report ) {
		$have = array(
			self::T_LESSON     => array( Post_Types::LESSON, 'lesson' ),
			self::T_QUIZ       => array( Exam::TYPE, 'exam' ),
			self::T_ASSIGNMENT => array( Post_Types::ASSIGNMENT, 'assignment' ),
		);
		if ( ! isset( $have[ $it->post_type ] ) ) {
			/* translators: 1: item title 2: kind of item in Tutor LMS */
			$report['notes'][] = array( 'skipped', sprintf( __( '“%1$s” (%2$s) was not moved: Yalla LMS has no item of this kind. Add it again as a live class or a lesson.', 'yalla-lms' ), $it->post_title, $it->post_type ) );
			return null;
		}
		list( $type, $kind ) = $have[ $it->post_type ];
		$id                  = wp_insert_post(
			wp_slash(
				array(
					'post_type'     => $type,
					'post_status'   => in_array( $it->post_status, array( 'publish', 'draft', 'pending', 'private', 'future' ), true ) ? $it->post_status : 'draft',
					'post_title'    => $it->post_title,
					'post_name'     => $it->post_name,
					'post_content'  => $it->post_content,
					'post_excerpt'  => $it->post_excerpt,
					'post_author'   => self::author( $it->post_author ),
					'post_date'     => $it->post_date,
					'post_date_gmt' => $it->post_date_gmt,
				)
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			$report['notes'][] = array( 'failed', $it->post_title . ': ' . $id->get_error_message() );
			return null;
		}
		update_post_meta( $id, self::SRC, (int) $it->ID );
		update_post_meta( $id, '_yl_course_id', (int) $cid );
		$thumb = (int) get_post_meta( $it->ID, '_thumbnail_id', true );
		if ( $thumb && wp_attachment_is_image( $thumb ) ) {
			set_post_thumbnail( $id, $thumb );
		}
		$m     = function ( $k ) use ( $it ) {
			return maybe_unserialize( get_post_meta( $it->ID, $k, true ) );
		};
		$drip  = $m( '_content_drip_settings' );
		$drip  = is_array( $drip ) ? $drip : array();
		$d     = array(
			'drip_days' => (int) ( $drip['after_xdays_of_enroll'] ?? 0 ),
			'drip_date' => self::local_time( $drip['unlock_date'] ?? '' ),
		);
		$after = self::ids( $drip['prerequisites'] ?? array() );

		if ( 'lesson' === $kind ) {
			update_post_meta( $id, self::PATH, self::old_path( 'lesson', $it->post_name, $course_slug ) );
			$preview = (string) $m( '_is_preview' );
			Lesson::save_settings(
				$id,
				array_merge(
					$d,
					array(
						'video'       => self::video( $m( '_video' ) ),
						'attachments' => self::ids( $m( '_tutor_attachments' ) ),
						'preview'     => '' !== $preview && '0' !== $preview && 'no' !== $preview,
					)
				)
			);
			++$report['lessons'];
			return array( 'lesson', (int) $id, $after );
		}

		if ( 'assignment' === $kind ) {
			$o     = $m( 'assignment_option' );
			$o     = is_array( $o ) ? $o : array();
			$total = max( 1, (int) ( $o['total_mark'] ?? 10 ) );
			$saved = Lesson::save_assignment(
				$id,
				array_merge(
					$d,
					array(
						'time_value'   => (int) ( $o['time_duration']['value'] ?? 0 ),
						'time_unit'    => (string) ( $o['time_duration']['time'] ?? 'days' ),
						'total_points' => $total,
						'pass_points'  => min( $total, max( 0, (int) ( $o['pass_mark'] ?? 0 ) ) ),
						'upload_limit' => (int) ( $o['upload_files_limit'] ?? 1 ),
						'max_file_mb'  => max( 1, (int) ( $o['upload_file_size_limit'] ?? 20 ) ),
						'attachments'  => self::ids( $m( '_tutor_assignment_attachments' ) ),
					)
				)
			);
			if ( is_wp_error( $saved ) ) {
				$report['notes'][] = array( 'assignment', $it->post_title . ': ' . $saved->get_error_message() );
			}
			++$report['assignments'];
			return array( 'assignment', (int) $id, $after );
		}

		// A quiz becomes an exam.
		update_post_meta( $id, self::PATH, self::old_path( 'quiz', $it->post_name, $course_slug ) );
		$o = $m( 'tutor_quiz_option' );
		$o = is_array( $o ) ? $o : array();
		Exam::save_settings( $id, array_merge( Exam::initial_settings( true ), self::exam_settings( $o ), $d ) );
		$report['questions'] += self::questions( $it, (int) $id, (int) $cid, $o, $report );
		++$report['exams'];
		return array( 'exam', (int) $id, $after );
	}

	private static function save_drip_after( $type, $id, array $keys ) {
		if ( 'exam' === $type ) {
			Exam::save_settings( $id, array( 'drip_after' => $keys ) );
		} elseif ( 'assignment' === $type ) {
			Lesson::save_assignment( $id, array( 'drip_after' => $keys ) );
		} else {
			Lesson::save_settings( $id, array( 'drip_after' => $keys ) );
		}
	}

	/** Tutor LMS quiz options in Yalla's exam settings. */
	private static function exam_settings( array $o ) {
		$t    = isset( $o['time_limit'] ) && is_array( $o['time_limit'] ) ? $o['time_limit'] : array();
		$v    = (int) ( $t['time_value'] ?? 0 );
		$mult = array(
			'seconds' => 1 / 60,
			'minutes' => 1,
			'hours'   => 60,
			'days'    => 1440,
			'weeks'   => 10080,
		);
		$min  = $v > 0 ? (int) ceil( $v * ( $mult[ (string) ( $t['time_type'] ?? 'minutes' ) ] ?? 1 ) ) : 0;
		// Attempts: "limit attempts" off means unlimited (Tutor LMS 3.x and later).
		$max = (int) ( $o['attempts_allowed'] ?? 0 );
		if ( array_key_exists( 'limit_attempts_allowed', $o ) && ! (int) $o['limit_attempts_allowed'] ) {
			$max = 0;
		}
		$layout = (string) ( $o['question_layout_view'] ?? '' );
		$reveal = array_key_exists( 'enable_answer_reveal', $o ) ? '1' === (string) $o['enable_answer_reveal'] : 'reveal' === (string) ( $o['feedback_mode'] ?? '' );
		return array(
			'time_limit'        => $min,
			'max_attempts'      => max( 0, $max ),
			'pass_mark'         => max( 0, min( 100, (int) ( $o['passing_grade'] ?? 70 ) ) ),
			'shuffle_questions' => 'rand' === (string) ( $o['questions_order'] ?? '' ),
			'per_page'          => 'question_below_each_other' === $layout ? 0 : 1,
			'allow_back'        => empty( $o['hide_previous_button'] ),
			'instant_feedback'  => $reveal,
			'pass_required'     => ! empty( $o['pass_is_required'] ),
			'start_page'        => empty( $o['quiz_auto_start'] ),
		);
	}

	/** The question category for one quiz: Tutor LMS › course › quiz. */
	private static function category( $course_id, $quiz_title ) {
		$opt  = get_option( self::OPTION, array() );
		$opt  = is_array( $opt ) ? $opt : array();
		$root = (int) ( $opt['category'] ?? 0 );
		$cats = wp_list_pluck( Questions::categories(), 'id' );
		if ( ! $root || ! in_array( $root, array_map( 'intval', $cats ), true ) ) {
			$c               = Questions::save_category( 'Tutor LMS', 0, __( 'Questions moved from Tutor LMS quizzes.', 'yalla-lms' ) );
			$root            = is_array( $c ) ? (int) $c['id'] : 0;
			$opt['category'] = $root;
			update_option( self::OPTION, $opt, false );
		}
		$course = (int) get_post_meta( $course_id, '_yl_tutor_qcat', true );
		if ( ! $course || ! in_array( $course, array_map( 'intval', $cats ), true ) ) {
			$c      = Questions::save_category( html_entity_decode( get_the_title( $course_id ), ENT_QUOTES, 'UTF-8' ), $root );
			$course = is_array( $c ) ? (int) $c['id'] : 0;
			update_post_meta( $course_id, '_yl_tutor_qcat', $course );
		}
		$c = Questions::save_category( '' !== trim( $quiz_title ) ? $quiz_title : __( 'Quiz', 'yalla-lms' ), $course );
		return is_array( $c ) ? (int) $c['id'] : $course;
	}

	/** Moves a quiz's questions into the bank and lists them on the exam. Returns how many moved. */
	private static function questions( \WP_Post $quiz, $exam_id, $course_id, array $o, array &$report ) {
		global $wpdb;
		$qs = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$wpdb->prefix}tutor_quiz_questions WHERE quiz_id = %d ORDER BY question_order ASC, question_id ASC", $quiz->ID ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		if ( ! $qs ) {
			return 0;
		}
		$cat   = self::category( $course_id, html_entity_decode( $quiz->post_title, ENT_QUOTES, 'UTF-8' ) );
		$items = array();
		foreach ( $qs as $q ) {
			$ans  = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$wpdb->prefix}tutor_quiz_question_answers WHERE belongs_question_id = %d ORDER BY answer_order ASC, answer_id ASC", (int) $q['question_id'] ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$in   = self::question( $q, (array) $ans, $o );
			$name = wp_strip_all_tags( (string) $q['question_title'] );
			if ( is_string( $in ) ) {
				/* translators: 1: question 2: quiz 3: reason */
				$report['notes'][] = array( 'question', sprintf( __( 'Question “%1$s” in “%2$s” was not moved: %3$s', 'yalla-lms' ), wp_trim_words( $name, 12 ), $quiz->post_title, $in ) );
				continue;
			}
			$in['category_id'] = $cat;
			$saved             = Questions::save( $in );
			if ( is_wp_error( $saved ) ) {
				/* translators: 1: question 2: quiz 3: reason */
				$report['notes'][] = array( 'question', sprintf( __( 'Question “%1$s” in “%2$s” was not moved: %3$s', 'yalla-lms' ), wp_trim_words( $name, 12 ), $quiz->post_title, $saved->get_error_message() ) );
				continue;
			}
			if ( ! empty( $in['_note'] ) ) {
				/* translators: 1: question 2: quiz 3: what changed */
				$report['notes'][] = array( 'question', sprintf( __( 'Question “%1$s” in “%2$s”: %3$s', 'yalla-lms' ), wp_trim_words( $name, 12 ), $quiz->post_title, $in['_note'] ) );
			}
			$items[] = array( 'q' => (int) $saved['id'] );
		}
		// "Questions to answer" below the total: a random draw from this quiz's questions.
		$limit = (int) ( $o['max_questions_for_answer'] ?? 0 );
		if ( $limit > 0 && $limit < count( $items ) ) {
			$items = array(
				array(
					'pool'   => $cat,
					'count'  => $limit,
					'points' => null,
				),
			);
		}
		Exam::save_items( $exam_id, $items );
		return 'pool' === key( $items[0] ?? array() ) ? (int) $limit : count( $items );
	}

	/**
	 * One Tutor LMS question in the shape Questions::save() takes.
	 *
	 * @return array|string The question, or why it can't be moved.
	 */
	private static function question( array $q, array $ans, array $o ) {
		$type     = (string) $q['question_type'];
		$set      = maybe_unserialize( $q['question_settings'] );
		$set      = is_array( $set ) ? $set : array();
		$title    = wp_strip_all_tags( (string) $q['question_title'] );
		$desc     = (string) $q['question_description'];
		$content  = '<p>' . esc_html( $title ) . '</p>' . ( '' !== trim( wp_strip_all_tags( $desc ) ) ? wp_kses_post( $desc ) : '' );
		$settings = array(
			'required'    => ! empty( $set['answer_required'] ),
			'shuffle'     => ! empty( $set['randomize_question'] ),
			'explanation' => wp_strip_all_tags( (string) $q['answer_explanation'] ),
		);
		$out      = array(
			'title'    => $title,
			'content'  => $content,
			'points'   => (float) $q['question_mark'],
			'answers'  => array(),
			'settings' => $settings,
		);
		$choices  = function () use ( $ans ) {
			$a = array();
			foreach ( $ans as $i => $r ) {
				$a[] = array(
					'id'      => 'a' . ( $i + 1 ),
					'text'    => wp_strip_all_tags( (string) $r['answer_title'] ),
					'image'   => (int) $r['image_id'],
					'correct' => (bool) (int) $r['is_correct'],
				);
			}
			return $a;
		};
		if ( 'matching' === $type && ! empty( $set['is_image_matching'] ) ) {
			$type = 'image_matching';
		}
		switch ( $type ) {
			case 'true_false':
				$right = '';
				$plain = true;
				foreach ( $ans as $r ) {
					$t     = strtolower( trim( wp_strip_all_tags( (string) $r['answer_title'] ) ) );
					$plain = $plain && in_array( $t, array( 'true', 'false' ), true );
					if ( (int) $r['is_correct'] ) {
						$right = $t;
					}
				}
				if ( $plain && in_array( $right, array( 'true', 'false' ), true ) ) {
					$out['type']                = 'true_false';
					$out['settings']['correct'] = $right;
					return $out;
				}
				// Answers in another language: kept word for word as a single choice.
				$out['type']    = 'single';
				$out['answers'] = $choices();
				return $out;

			case 'single_choice':
			case 'multiple_choice':
				$out['answers'] = $choices();
				$right          = count( array_filter( wp_list_pluck( $out['answers'], 'correct' ) ) );
				$out['type']    = $right > 1 ? 'multiple' : 'single';
				if ( ! $right ) {
					$out['settings']['no_score'] = true;
					$out['_note']                = __( 'it had no correct answer, so it gives no points.', 'yalla-lms' );
				}
				return $out;

			case 'fill_in_the_blank':
				$row = $ans[0] ?? null;
				if ( ! $row ) {
					return __( 'it has no answer.', 'yalla-lms' );
				}
				$text  = (string) $row['answer_title'];
				$gaps  = array_values( array_filter( array_map( 'trim', explode( '|', (string) $row['answer_two_gap_match'] ) ), 'strlen' ) );
				$count = substr_count( $text, '{dash}' );
				if ( ! $count || ! $gaps ) {
					return __( 'its blanks could not be read.', 'yalla-lms' );
				}
				$n      = 0;
				$text   = preg_replace_callback(
					'/\{dash\}/',
					function () use ( &$n ) {
						++$n;
						return '{blank_' . $n . '}';
					},
					$text
				);
				$blanks = array();
				for ( $i = 1; $i <= $count; $i++ ) {
					// One blank: every word given counts as right. More: one word per blank, in order.
					$right = 1 === $count ? $gaps : ( isset( $gaps[ $i - 1 ] ) ? array( $gaps[ $i - 1 ] ) : array() );
					if ( ! $right ) {
						return __( 'a blank has no answer.', 'yalla-lms' );
					}
					$blanks[ 'blank_' . $i ] = array( 'answers' => $right );
				}
				$out['type']               = 'fill_blanks';
				$out['content']            = '<p>' . esc_html( wp_strip_all_tags( $text ) ) . '</p>' . ( '' !== trim( wp_strip_all_tags( $desc ) ) ? wp_kses_post( $desc ) : '' );
				$out['settings']['blanks'] = $blanks;
				return $out;

			case 'short_answer':
				// Marked by the teacher in Tutor LMS: the same here.
				$out['type']                    = 'long_text';
				$out['settings']['max_length']  = max( 0, (int) ( $o['short_answer_characters_limit'] ?? 0 ) );
				$out['settings']['length_unit'] = 'chars';
				return $out;

			case 'open_ended':
				$out['type'] = 'essay';
				return $out;

			case 'matching':
			case 'image_matching':
			case 'image_answering':
				$pairs = array();
				foreach ( $ans as $i => $r ) {
					$image   = in_array( $type, array( 'image_matching', 'image_answering' ), true );
					$pairs[] = array(
						'id'         => 'm' . ( $i + 1 ),
						'left'       => $image ? '' : wp_strip_all_tags( (string) $r['answer_title'] ),
						'left_image' => $image ? (int) $r['image_id'] : 0,
						'right'      => wp_strip_all_tags( (string) ( $image ? $r['answer_title'] : $r['answer_two_gap_match'] ) ),
					);
				}
				$out['type']    = 'matching';
				$out['answers'] = $pairs;
				if ( 'image_answering' === $type ) {
					$out['_note'] = __( 'students typed the word for each picture in Tutor LMS; here they match each picture to its word.', 'yalla-lms' );
				}
				return $out;

			case 'ordering':
				$out['type']    = 'ordering';
				$out['answers'] = $choices();
				return $out;
		}
		/* translators: %s: question type in Tutor LMS */
		return sprintf( __( 'Yalla LMS has no “%s” question.', 'yalla-lms' ), $type );
	}

	/* --------------------------------------------------------------- people */

	/**
	 * Moves one batch of a course's students: enrolments, finished lessons, quiz results,
	 * assignment answers and completion.
	 *
	 * @param int $tid    Tutor LMS course id.
	 * @param int $offset Enrolments already handled.
	 * @return array|\WP_Error Counts, next offset, total and whether the course is done.
	 */
	public static function people( $tid, $offset ) {
		global $wpdb;
		$cid = self::find( Post_Types::COURSE, $tid );
		if ( ! $cid ) {
			return new \WP_Error( 'not_moved', __( 'Move the course first.', 'yalla-lms' ) );
		}
		$total = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type = %s AND post_parent = %d", self::T_ENROLLED, $tid ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$rows  = $wpdb->get_results( $wpdb->prepare( "SELECT ID, post_author, post_status, post_date_gmt FROM {$wpdb->posts} WHERE post_type = %s AND post_parent = %d ORDER BY ID ASC LIMIT %d OFFSET %d", self::T_ENROLLED, $tid, self::BATCH, max( 0, (int) $offset ) ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$out   = array(
			'enrolled'    => 0,
			'already'     => 0,
			'skipped'     => 0,
			'lessons'     => 0,
			'attempts'    => 0,
			'submissions' => 0,
			'completed'   => 0,
		);
		$items = self::moved_items( $cid );
		$days  = (int) Course::get( $cid, 'expiry_days' );
		$et    = Installer::table( 'enrolments' );
		foreach ( (array) $rows as $r ) {
			$uid = (int) $r['post_author'];
			if ( ! $uid || ! get_userdata( $uid ) || ! in_array( $r['post_status'], array( 'completed', 'cancel' ), true ) ) {
				++$out['skipped']; // A pending (unpaid) enrolment, or the account is gone.
				continue;
			}
			$at   = self::gmt( $r['post_date_gmt'] );
			$done = $wpdb->get_var( $wpdb->prepare( "SELECT comment_date_gmt FROM {$wpdb->comments} WHERE comment_type = 'course_completed' AND comment_post_ID = %d AND user_id = %d ORDER BY comment_ID DESC LIMIT 1", $tid, $uid ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$have = $wpdb->get_var( $wpdb->prepare( "SELECT id FROM {$et} WHERE user_id = %d AND course_id = %d", $uid, $cid ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			if ( $have ) {
				++$out['already'];
			} else {
				$status = 'cancel' === $r['post_status'] ? 'cancelled' : ( $done ? 'completed' : 'active' );
				$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
					$et,
					array(
						'user_id'       => $uid,
						'course_id'     => $cid,
						'status'        => $status,
						'source'        => 'import',
						'order_id'      => (int) get_post_meta( (int) $r['ID'], '_tutor_enrolled_by_order_id', true ),
						'enrolled_at'   => $at,
						'expires_at'    => $days ? gmdate( 'Y-m-d H:i:s', strtotime( $at . ' UTC' ) + $days * DAY_IN_SECONDS ) : null,
						'completed_at'  => $done ? self::gmt( $done ) : null,
						'last_activity' => $at,
					)
				);
				++$out['enrolled'];
				if ( $done ) {
					++$out['completed'];
				}
			}
			$out['lessons']     += self::lessons_done( $uid, $cid, $items['lesson'] );
			$out['attempts']    += self::attempts( $uid, $cid, $items['exam'] );
			$out['submissions'] += self::submissions( $uid, $cid, $items['assignment'] );
			self::progress( $uid, $cid );
		}
		$next = (int) $offset + count( (array) $rows );
		return array_merge(
			$out,
			array(
				'next'  => $next,
				'total' => $total,
				'done'  => count( (array) $rows ) < self::BATCH || $next >= $total,
			)
		);
	}

	private static function gmt( $v ) {
		$t = strtotime( (string) $v . ' UTC' );
		return $v && '0000-00-00 00:00:00' !== $v && $t ? gmdate( 'Y-m-d H:i:s', $t ) : gmdate( 'Y-m-d H:i:s' );
	}

	/** Lessons the student finished in Tutor LMS (stored as site-time timestamps). */
	private static function lessons_done( $uid, $cid, array $lessons ) {
		global $wpdb;
		if ( ! $lessons ) {
			return 0;
		}
		$keys = array_map( fn( $t ) => '_tutor_completed_lesson_id_' . (int) $t, array_keys( $lessons ) );
		$in   = implode( ',', array_fill( 0, count( $keys ), '%s' ) );
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT meta_key, meta_value FROM {$wpdb->usermeta} WHERE user_id = %d AND meta_key IN ({$in})", array_merge( array( $uid ), $keys ) ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQLPlaceholders.UnfinishedPrepare, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- placeholders built above.
		$n    = 0;
		$off  = (int) round( (float) get_option( 'gmt_offset' ) * HOUR_IN_SECONDS );
		foreach ( (array) $rows as $r ) {
			$tl = (int) substr( $r['meta_key'], strlen( '_tutor_completed_lesson_id_' ) );
			$ts = (int) $r['meta_value'];
			$at = $ts > 0 ? gmdate( 'Y-m-d H:i:s', $ts - $off ) : gmdate( 'Y-m-d H:i:s' );
			$n += self::complete( $uid, $cid, 'lesson', $lessons[ $tl ], $at );
		}
		return $n;
	}

	/** A finished item in Yalla's progress table (kept when it is there already). Returns 1 when added. */
	private static function complete( $uid, $cid, $type, $id, $at ) {
		global $wpdb;
		return (int) $wpdb->query( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$wpdb->prepare(
				'INSERT IGNORE INTO ' . Installer::table( 'progress' ) . ' (user_id, course_id, item_type, item_id, status, seconds, position, completed_at, updated_at) VALUES (%d, %d, %s, %d, %s, 0, 0, %s, %s)', // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
				$uid,
				$cid,
				$type,
				$id,
				'completed',
				$at,
				$at
			)
		);
	}

	/**
	 * Quiz results: each finished Tutor LMS attempt becomes an exam attempt with its score.
	 * The answers stay in Tutor LMS, so one still waiting for review there can't be marked
	 * here: it moves marked, with the marks it had, and its staff note says so.
	 */
	private static function attempts( $uid, $cid, array $exams ) {
		global $wpdb;
		if ( ! $exams || ! self::has_table( 'tutor_quiz_attempts' ) ) {
			return 0;
		}
		$in   = implode( ',', array_map( 'intval', array_keys( $exams ) ) );
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$wpdb->prefix}tutor_quiz_attempts WHERE user_id = %d AND quiz_id IN ({$in}) AND attempt_status <> 'attempt_started' ORDER BY attempt_id ASC", $uid ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- integers.
		$n    = 0;
		$at   = Installer::table( 'attempts' );
		foreach ( (array) $rows as $r ) {
			$exam = $exams[ (int) $r['quiz_id'] ];
			$done = get_post_meta( $exam, self::ATTEMPTS, true );
			$done = is_array( $done ) ? $done : array();
			if ( in_array( (int) $r['attempt_id'], $done, true ) ) {
				continue;
			}
			$max     = (float) $r['total_marks'];
			$score   = (float) $r['earned_marks'];
			$pct     = $max > 0 ? round( $score * 100 / $max, 2 ) : 0;
			$pending = 'review_required' === $r['attempt_status'];
			$pass    = 'pass' === $r['result'] ? 1 : ( 'fail' === $r['result'] ? 0 : (int) ( $pct >= (float) Exam::settings( $exam )['pass_mark'] ) );
			$start   = self::gmt( get_gmt_from_date( (string) $r['attempt_started_at'] ) );
			$end     = $r['attempt_ended_at'] ? self::gmt( get_gmt_from_date( (string) $r['attempt_ended_at'] ) ) : $start;
			$num     = 1 + (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$at} WHERE exam_id = %d AND user_id = %d", $exam, $uid ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				$at,
				array(
					'exam_id'     => $exam,
					'course_id'   => $cid,
					'user_id'     => $uid,
					'token'       => wp_generate_password( 32, false, false ),
					'attempt'     => $num,
					'status'      => 'graded',
					'questions'   => '[]',
					'responses'   => '{}',
					'score'       => $score,
					'max_score'   => $max,
					'percent'     => $pct,
					'passed'      => $pass,
					'pending'     => 0,
					'note'        => $pending ? __( 'Moved from Tutor LMS with its score. It was still waiting for review there, so it moved with the marks it had then. The answers stayed in Tutor LMS.', 'yalla-lms' ) : __( 'Moved from Tutor LMS with its score. The answers stayed in Tutor LMS.', 'yalla-lms' ),
					'extra'       => wp_json_encode( array( 'moved_from' => 'tutor' ) ),
					'started_at'  => $start,
					'finished_at' => $end,
					'time_spent'  => max( 0, strtotime( $end . ' UTC' ) - strtotime( $start . ' UTC' ) ),
				)
			);
			$done[] = (int) $r['attempt_id'];
			update_post_meta( $exam, self::ATTEMPTS, $done );
			++$n;
			$need = ! empty( Exam::settings( $exam )['pass_required'] );
			if ( $pass || ! $need ) {
				self::complete( $uid, $cid, 'exam', $exam, $end );
			}
		}
		return $n;
	}

	/** Assignment answers (Tutor LMS Pro): the text and the date, ready to be marked here. */
	private static function submissions( $uid, $cid, array $assignments ) {
		global $wpdb;
		if ( ! $assignments ) {
			return 0;
		}
		$in   = implode( ',', array_map( 'intval', array_keys( $assignments ) ) );
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT comment_ID, comment_post_ID, comment_content, comment_date_gmt FROM {$wpdb->comments} WHERE comment_type = 'tutor_assignment' AND comment_approved = 'submitted' AND user_id = %d AND comment_post_ID IN ({$in}) ORDER BY comment_ID ASC", $uid ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- integers.
		$st   = Installer::table( 'submissions' );
		$n    = 0;
		foreach ( (array) $rows as $r ) {
			$aid  = $assignments[ (int) $r['comment_post_ID'] ];
			$when = self::gmt( $r['comment_date_gmt'] );
			$have = $wpdb->get_var( $wpdb->prepare( "SELECT id FROM {$st} WHERE assignment_id = %d AND user_id = %d AND submitted_at = %s", $aid, $uid, $when ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			if ( $have ) {
				continue;
			}
			$num = 1 + (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$st} WHERE assignment_id = %d AND user_id = %d", $aid, $uid ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				$st,
				array(
					'assignment_id' => $aid,
					'course_id'     => $cid,
					'user_id'       => $uid,
					'attempt'       => $num,
					'status'        => 'submitted',
					'answer'        => wp_kses_post( (string) $r['comment_content'] ),
					'files'         => '[]',
					'started_at'    => $when,
					'submitted_at'  => $when,
				)
			);
			++$n;
		}
		return $n;
	}

	/**
	 * The enrolment's progress: published items finished out of all (no emails, no
	 * certificates). A course Tutor LMS marked complete stays at 100%.
	 */
	private static function progress( $uid, $cid ) {
		global $wpdb;
		Curriculum::flush( $cid );
		$items = Curriculum::items( $cid );
		$row   = Enrolments::get( $uid, $cid );
		if ( ! $items || ! $row ) {
			return;
		}
		if ( 'completed' === $row['status'] ) {
			$wpdb->update( Installer::table( 'enrolments' ), array( 'progress' => 100 ), array( 'id' => (int) $row['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			return;
		}
		$done = $wpdb->get_col( $wpdb->prepare( 'SELECT CONCAT(item_type, \':\', item_id) FROM ' . Installer::table( 'progress' ) . " WHERE user_id = %d AND course_id = %d AND status = 'completed'", $uid, $cid ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared
		$done = array_flip( (array) $done );
		$n    = 0;
		foreach ( $items as $i ) {
			if ( isset( $done[ $i['type'] . ':' . $i['id'] ] ) ) {
				++$n;
			}
		}
		$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			Installer::table( 'enrolments' ),
			array( 'progress' => (int) floor( $n * 100 / count( $items ) ) ),
			array(
				'user_id'   => $uid,
				'course_id' => $cid,
			)
		);
	}

	/* ------------------------------------------------------------ community */

	/**
	 * Reviews, Q&A and announcements of one course.
	 *
	 * @return array|\WP_Error Counts.
	 */
	public static function community( $tid ) {
		global $wpdb;
		$cid = self::find( Post_Types::COURSE, $tid );
		if ( ! $cid ) {
			return new \WP_Error( 'not_moved', __( 'Move the course first.', 'yalla-lms' ) );
		}
		$out = array(
			'reviews'       => 0,
			'questions'     => 0,
			'replies'       => 0,
			'announcements' => 0,
		);

		// Reviews.
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$wpdb->comments} WHERE comment_type = 'tutor_course_rating' AND comment_post_ID = %d ORDER BY comment_ID ASC", $tid ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( (array) $rows as $r ) {
			$uid = (int) $r['user_id'];
			if ( ! $uid || ! get_userdata( $uid ) ) {
				continue;
			}
			$have = (int) $wpdb->get_var( $wpdb->prepare( "SELECT c.comment_ID FROM {$wpdb->comments} c INNER JOIN {$wpdb->commentmeta} m ON m.comment_id = c.comment_ID WHERE c.comment_type = %s AND m.meta_key = %s AND m.meta_value = %s LIMIT 1", Community::REVIEW, self::REVIEW_SRC, (string) (int) $r['comment_ID'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			if ( $have || Community::review_of( $uid, $cid ) ) {
				continue;
			}
			$rating = (int) round( (float) get_comment_meta( (int) $r['comment_ID'], 'tutor_rating', true ) );
			if ( $rating < 1 ) {
				continue;
			}
			$u  = get_userdata( $uid );
			$id = (int) wp_insert_comment(
				wp_slash(
					array(
						'comment_post_ID'      => $cid,
						'comment_content'      => sanitize_textarea_field( (string) $r['comment_content'] ),
						'comment_type'         => Community::REVIEW,
						'user_id'              => $uid,
						'comment_author'       => $u->display_name,
						'comment_author_email' => $u->user_email,
						'comment_approved'     => in_array( (string) $r['comment_approved'], array( 'approved', '1' ), true ) ? 1 : 0,
						'comment_date'         => $r['comment_date'],
						'comment_date_gmt'     => $r['comment_date_gmt'],
					)
				)
			);
			if ( $id ) {
				update_comment_meta( $id, 'rating', min( 5, $rating ) );
				update_comment_meta( $id, self::REVIEW_SRC, (int) $r['comment_ID'] );
				++$out['reviews'];
			}
		}
		if ( $out['reviews'] ) {
			Community::recount( $cid );
		}

		// Q&A: questions first, then the replies under them.
		$map  = get_post_meta( $cid, self::QA_MAP, true );
		$map  = is_array( $map ) ? $map : array();
		$qa   = Installer::table( 'qa' );
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$wpdb->comments} WHERE comment_type = 'tutor_q_and_a' AND comment_post_ID = %d ORDER BY comment_parent ASC, comment_ID ASC", $tid ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( (array) $rows as $r ) {
			$tq  = (int) $r['comment_ID'];
			$uid = (int) $r['user_id'];
			if ( isset( $map[ $tq ] ) || ! $uid ) {
				continue;
			}
			$parent = (int) $r['comment_parent'];
			if ( $parent && ! isset( $map[ $parent ] ) ) {
				continue;
			}
			$body = sanitize_textarea_field( wp_strip_all_tags( (string) $r['comment_content'] ) );
			if ( '' === trim( $body ) ) {
				continue;
			}
			$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				$qa,
				array(
					'course_id'  => $cid,
					'item_id'    => 0,
					'parent_id'  => $parent ? (int) $map[ $parent ] : 0,
					'user_id'    => $uid,
					'body'       => $body,
					'status'     => 'open',
					'created_at' => self::gmt( $r['comment_date_gmt'] ),
				)
			);
			$map[ $tq ] = (int) $wpdb->insert_id;
			if ( $parent ) {
				++$out['replies'];
				if ( Course::can_edit( $cid, $uid ) || user_can( $uid, 'manage_yalla_lms' ) ) {
					$wpdb->update( $qa, array( 'status' => 'answered' ), array( 'id' => (int) $map[ $parent ] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				}
			} else {
				++$out['questions'];
			}
		}
		update_post_meta( $cid, self::QA_MAP, $map );

		// Announcements (no email: the students had them already).
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$wpdb->posts} WHERE post_type = %s AND post_parent = %d AND post_status = 'publish' ORDER BY ID ASC", self::T_ANNOUNCEMENT, $tid ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( (array) $rows as $p ) {
			if ( self::find( Community::ANNOUNCEMENT, (int) $p->ID ) ) {
				continue;
			}
			$id = wp_insert_post(
				wp_slash(
					array(
						'post_type'     => Community::ANNOUNCEMENT,
						'post_status'   => 'publish',
						'post_title'    => $p->post_title,
						'post_content'  => $p->post_content,
						'post_author'   => self::author( $p->post_author ),
						'post_parent'   => $cid,
						'post_date'     => $p->post_date,
						'post_date_gmt' => $p->post_date_gmt,
					)
				),
				true
			);
			if ( ! is_wp_error( $id ) ) {
				update_post_meta( $id, self::SRC, (int) $p->ID );
				++$out['announcements'];
			}
		}
		return $out;
	}

	/* --------------------------------------------------------------- finish */

	/**
	 * After the courses: prerequisites between moved courses, the instructor role, and the
	 * old addresses turned on.
	 *
	 * @return array Counts.
	 */
	public static function finish() {
		global $wpdb;
		$out  = array(
			'prerequisites' => 0,
			'instructors'   => 0,
		);
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT p.ID, m.meta_value FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID WHERE p.post_type = %s AND m.meta_key = %s", Post_Types::COURSE, self::SRC ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( (array) $rows as $r ) {
			$pre = self::ids( maybe_unserialize( get_post_meta( (int) $r['meta_value'], '_tutor_course_prerequisites_ids', true ) ) );
			$ids = array_values( array_filter( array_map( fn( $t ) => self::find( Post_Types::COURSE, $t ), $pre ) ) );
			if ( $ids ) {
				Course::save_settings( (int) $r['ID'], array( 'prerequisites' => $ids ) );
				++$out['prerequisites'];
			}
		}
		if ( get_role( 'yalla_instructor' ) ) {
			foreach ( get_users(
				array(
					'role'   => 'tutor_instructor',
					'fields' => 'all',
					'number' => 2000,
				)
			) as $u ) {
				if ( ! in_array( 'yalla_instructor', (array) $u->roles, true ) && ! user_can( $u, 'manage_options' ) ) {
					$u->add_role( 'yalla_instructor' );
					++$out['instructors'];
				}
			}
		}
		$opt        = get_option( self::OPTION, array() );
		$opt        = is_array( $opt ) ? $opt : array();
		$opt['ran'] = time();
		update_option( self::OPTION, $opt, false );
		// Tutor LMS already off: rules it left behind would still send /courses/ addresses to it.
		if ( ! function_exists( 'tutor' ) ) {
			delete_option( 'rewrite_rules' );
		}
		return $out;
	}
}
