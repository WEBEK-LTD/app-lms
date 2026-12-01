<?php
/**
 * Live classes: the yl_live post type, its place in course curricula,
 * the learning page, the student join / recording API, the Course Builder
 * API and the reminders.
 *
 * URL inside a course: /courses/{course}/live/{slug}/ (the learning page).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Live;

use WP_Error;
use WP_REST_Request;
use YallaLMS\UI;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

final class Live {

	const TYPE      = 'yl_live';
	const META      = '_yl_live';
	const START     = '_yl_live_start';
	const COURSE    = '_yl_course_id';
	const NS        = 'yalla-lms/v1';
	const PROVIDERS = array( 'zoom', 'meet', 'custom' );

	public function register() {
		add_action( 'init', array( __CLASS__, 'register_type' ), 5 );
		add_action( 'init', array( $this, 'rewrites' ), 6 );
		add_action( 'init', array( $this, 'maybe_flush' ), 99 );
		add_filter( 'post_type_link', array( $this, 'link' ), 10, 2 );
		add_filter( 'template_include', array( $this, 'template' ), 51 );
		add_action( 'template_redirect', array( $this, 'guard' ), 5 );
		add_filter( 'yalla_lms_curriculum_item', array( $this, 'curriculum_item' ), 10, 3 );
		add_action( 'yalla_lms_curriculum_saved', array( $this, 'curriculum_saved' ) );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'assets' ), 20 );
		add_action( 'before_delete_post', array( $this, 'before_delete' ) );
		( new Reminders() )->register();
		( new Live_Admin() )->register();
	}

	public static function register_type() {
		register_post_type(
			self::TYPE,
			array(
				'labels'              => array(
					'name'          => __( 'Live classes', 'yalla-lms' ),
					'singular_name' => __( 'Live class', 'yalla-lms' ),
				),
				'public'              => true,
				'exclude_from_search' => true,
				'has_archive'         => false,
				'show_ui'             => false,
				'show_in_rest'        => false,
				'rewrite'             => false,
				'query_var'           => self::TYPE,
				'supports'            => array( 'title', 'editor', 'author' ),
				'capability_type'     => array( 'yl_course', 'yl_courses' ),
				'map_meta_cap'        => true,
			)
		);
	}

	public function rewrites() {
		add_rewrite_rule( '^' . Post_Types::course_base() . '/([^/]+)/live/([^/]+)/?$', 'index.php?post_type=' . self::TYPE . '&name=$matches[2]&yl_item_course=$matches[1]', 'top' );
	}

	/** Adds the live URL rule once, on sites that had their rules before this module. */
	public function maybe_flush() {
		$rules = (array) get_option( 'rewrite_rules', array() );
		if ( $rules && ! isset( $rules[ '^' . Post_Types::course_base() . '/([^/]+)/live/([^/]+)/?$' ] ) && ! get_transient( 'yalla_lms_live_flushed' ) ) {
			set_transient( 'yalla_lms_live_flushed', 1, HOUR_IN_SECONDS );
			flush_rewrite_rules( false );
		}
	}

	public function link( $link, $post ) {
		if ( self::TYPE !== $post->post_type || ! Post_Types::pretty_links() ) {
			return $link;
		}
		$course = self::course_of( $post->ID );
		if ( ! $course ) {
			return $link;
		}
		return home_url( user_trailingslashit( Post_Types::course_base() . '/' . get_post_field( 'post_name', $course ) . '/live/' . $post->post_name ) );
	}

	/* ------------------------------------------------------------------ data */

	public static function defaults() {
		return array(
			'timezone'      => '',
			'duration'      => 60,
			'provider'      => 'custom',
			'join_url'      => '',
			'recording_url' => '',
			'zoom_id'       => '',
			'zoom_password' => '',
			'zoom_auto'     => false,
			'meet_auto'     => false,
			'meet_event_id' => '',
			'reminder'      => true,
		);
	}

	/** Course that holds a session: its curriculum first, else the course chosen for it. */
	public static function course_of( $id ) {
		$c = Curriculum::course_of( 'live', (int) $id );
		return $c ? $c : (int) get_post_meta( (int) $id, self::COURSE, true );
	}

	/**
	 * One session, or null.
	 *
	 * @return array|null
	 */
	public static function get( $id ) {
		$p = get_post( (int) $id );
		if ( ! $p || self::TYPE !== $p->post_type || 'trash' === $p->post_status ) {
			return null;
		}
		$m = get_post_meta( $p->ID, self::META, true );
		$m = array_merge( self::defaults(), is_array( $m ) ? $m : array() );
		$s = array(
			'id'          => (int) $p->ID,
			'title'       => $p->post_title,
			'description' => $p->post_content,
			'status'      => $p->post_status,
			'author'      => (int) $p->post_author,
			'course'      => self::course_of( $p->ID ),
			'starts_at'   => (int) get_post_meta( $p->ID, self::START, true ),
		);
		$s = array_merge( $m, $s );
		if ( ! Schedule::valid_timezone( $s['timezone'] ) ) {
			$s['timezone'] = self::site_timezone();
		}
		return $s;
	}

	public static function site_timezone() {
		$tz = function_exists( 'wp_timezone_string' ) ? wp_timezone_string() : 'UTC';
		return Schedule::valid_timezone( $tz ) ? $tz : 'UTC';
	}

	/** Minutes before the start when students can join (Settings › Zoom & Meet). */
	public static function window() {
		$w = yalla_lms()->settings()->get( 'live.join_opens_before_class', Schedule::JOIN_WINDOW );
		$w = is_numeric( $w ) ? (int) $w : Schedule::JOIN_WINDOW; // 0 = Join opens at the start.
		/**
		 * Minutes before a live class when its "Join" button opens.
		 *
		 * @param int $w Minutes.
		 */
		return max( 0, (int) apply_filters( 'yalla_lms_live_join_window', $w ) );
	}

	/** Where a session stands now. */
	public static function state( array $s, $now = null ) {
		return Schedule::state( null === $now ? time() : $now, $s['starts_at'], $s['duration'], self::window(), '' !== $s['recording_url'] );
	}

	/** May the current user change this session? */
	public static function can_manage( $id, $user_id = 0 ) {
		$user_id = $user_id ? $user_id : get_current_user_id();
		$s       = self::get( $id );
		if ( ! $s || ! user_can( $user_id, 'teach_yalla_lms' ) ) {
			return false;
		}
		if ( user_can( $user_id, 'manage_yalla_lms' ) || user_can( $user_id, 'edit_others_yl_courses' ) || (int) $s['author'] === (int) $user_id ) {
			return true;
		}
		return $s['course'] && Course::can_edit( $s['course'], $user_id );
	}

	/** Session ids the user may manage (null: all). */
	public static function ids_for( $user_id ) {
		if ( user_can( $user_id, 'manage_yalla_lms' ) || user_can( $user_id, 'edit_others_yl_courses' ) ) {
			return null;
		}
		$own     = get_posts(
			array(
				'post_type'      => self::TYPE,
				'post_status'    => array( 'publish', 'draft' ),
				'author'         => (int) $user_id,
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'no_found_rows'  => true,
			)
		);
		$courses = Course::ids_for( $user_id, array( 'publish', 'draft', 'pending', 'private', 'future' ) );
		$in      = array();
		if ( $courses ) {
			$in = get_posts(
				array(
					'post_type'      => self::TYPE,
					'post_status'    => array( 'publish', 'draft' ),
					'posts_per_page' => -1,
					'fields'         => 'ids',
					'no_found_rows'  => true,
					'meta_query'     => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- an instructor's own sessions.
						array(
							'key'     => self::COURSE,
							'value'   => array_map( 'intval', $courses ),
							'compare' => 'IN',
						),
					),
				)
			);
		}
		return array_values( array_unique( array_map( 'intval', array_merge( $own, $in ) ) ) );
	}

	/**
	 * Creates or updates a session (and its Zoom meeting when asked).
	 *
	 * @param int   $id      0 for a new one.
	 * @param array $in      title, description, course, date, time, timezone, duration, provider, join_url, recording_url, zoom_auto, reminder, status.
	 * @param int   $user_id Who saves.
	 * @return array|WP_Error The saved session.
	 */
	public static function save( $id, array $in, $user_id ) {
		$id  = (int) $id;
		$old = $id ? self::get( $id ) : null;
		if ( $id && ! $old ) {
			return new WP_Error( 'not_found', __( 'Live class not found.', 'yalla-lms' ) );
		}
		$title = isset( $in['title'] ) ? sanitize_text_field( (string) $in['title'] ) : '';
		if ( '' === $title ) {
			return new WP_Error( 'title', __( 'Give the live class a title.', 'yalla-lms' ), array( 'field' => 'title' ) );
		}
		$tz = isset( $in['timezone'] ) ? sanitize_text_field( (string) $in['timezone'] ) : '';
		$tz = Schedule::valid_timezone( $tz ) ? $tz : self::site_timezone();
		if ( isset( $in['starts_at'] ) && is_numeric( $in['starts_at'] ) ) {
			$start = (int) $in['starts_at'];
		} else {
			$start = Schedule::to_utc( ( isset( $in['date'] ) ? sanitize_text_field( (string) $in['date'] ) : '' ) . ' ' . ( isset( $in['time'] ) ? sanitize_text_field( (string) $in['time'] ) : '' ), $tz );
		}
		if ( ! $start ) {
			return new WP_Error( 'when', __( 'Choose the date and time of the class.', 'yalla-lms' ), array( 'field' => 'date' ) );
		}
		$duration = isset( $in['duration'] ) ? (int) $in['duration'] : 60;
		if ( $duration < 5 || $duration > 1440 ) {
			return new WP_Error( 'duration', __( 'The length must be between 5 minutes and 24 hours.', 'yalla-lms' ), array( 'field' => 'duration' ) );
		}
		$provider = isset( $in['provider'] ) && in_array( $in['provider'], self::PROVIDERS, true ) ? $in['provider'] : 'custom';
		$join     = self::https( isset( $in['join_url'] ) ? $in['join_url'] : '' );
		$rec      = self::https( isset( $in['recording_url'] ) ? $in['recording_url'] : '' );
		$zoom     = new Zoom( yalla_lms()->settings() );
		$auto     = 'zoom' === $provider && ! empty( $in['zoom_auto'] ) && $zoom->connected();
		// Settings › Zoom & Meet › Google Meet: the Meet link from the connected Google Calendar.
		$meet_auto = 'meet' === $provider && ! empty( $in['meet_auto'] ) && Google_Meet::connected();
		if ( false === $join || false === $rec ) {
			return new WP_Error( 'url', __( 'Links must start with https://.', 'yalla-lms' ), array( 'field' => false === $join ? 'join_url' : 'recording_url' ) );
		}
		if ( 'meet' === $provider && '' !== $join && 'meet.google.com' !== wp_parse_url( $join, PHP_URL_HOST ) ) {
			return new WP_Error( 'url', __( 'A Google Meet link looks like https://meet.google.com/abc-defg-hij.', 'yalla-lms' ), array( 'field' => 'join_url' ) );
		}
		if ( ! $auto && ! $meet_auto && '' === $join ) {
			return new WP_Error( 'url', 'zoom' === $provider ? __( 'Paste the Zoom meeting link, or connect Zoom in Settings › Zoom & Meet to create meetings automatically.', 'yalla-lms' ) : __( 'Paste the link students use to join.', 'yalla-lms' ), array( 'field' => 'join_url' ) );
		}
		$course = isset( $in['course'] ) ? absint( $in['course'] ) : ( $old ? (int) $old['course'] : 0 );
		if ( $course && ( ! Course::is_course( $course ) || ! ( user_can( $user_id, 'manage_yalla_lms' ) || Course::can_edit( $course, $user_id ) ) ) ) {
			return new WP_Error( 'course', __( 'You can’t add live classes to that course.', 'yalla-lms' ), array( 'field' => 'course' ) );
		}

		$meta    = array_merge(
			$old ? array_intersect_key( $old, self::defaults() ) : self::defaults(),
			array(
				'timezone'      => $tz,
				'duration'      => $duration,
				'provider'      => $provider,
				'recording_url' => (string) $rec,
				'reminder'      => ! isset( $in['reminder'] ) || ! empty( $in['reminder'] ),
				'zoom_auto'     => $auto,
				'meet_auto'     => $meet_auto,
			)
		);
		$session = array(
			'title'     => $title,
			'starts_at' => $start,
			'duration'  => $duration,
			'timezone'  => $tz,
			'agenda'    => isset( $in['description'] ) ? wp_strip_all_tags( (string) $in['description'] ) : '',
		);
		// Zoom first: when it fails, nothing is saved.
		if ( $auto ) {
			if ( '' !== $meta['zoom_id'] ) {
				$changed = ! $old || $old['title'] !== $title || (int) $old['starts_at'] !== $start || (int) $old['duration'] !== $duration || $old['timezone'] !== $tz;
				$res     = $changed ? $zoom->update( $meta['zoom_id'], $session ) : true;
				if ( is_wp_error( $res ) && 404 === (int) ( $res->get_error_data()['status'] ?? 0 ) ) {
					$meta['zoom_id'] = '';
				} elseif ( is_wp_error( $res ) ) {
					return $res;
				}
			}
			if ( '' === $meta['zoom_id'] ) {
				$m = $zoom->create( $session );
				if ( is_wp_error( $m ) ) {
					return $m;
				}
				$meta['zoom_id']       = $m['id'];
				$meta['zoom_password'] = $m['password'];
				$join                  = $m['join_url'];
			} else {
				$join = '' !== $join ? $join : $old['join_url'];
			}
		} elseif ( $old && $old['zoom_auto'] && '' !== $old['zoom_id'] && $zoom->connected() ) {
			// No longer a Zoom meeting made here: remove it from Zoom.
			$zoom->delete( $old['zoom_id'] );
			$meta['zoom_id']       = '';
			$meta['zoom_password'] = '';
		}
		// Google Meet: create, update or remove the Calendar event.
		if ( $meet_auto ) {
			if ( '' !== $meta['meet_event_id'] ) {
				$changed = ! $old || $old['title'] !== $title || (int) $old['starts_at'] !== $start || (int) $old['duration'] !== $duration || $old['timezone'] !== $tz;
				$res     = $changed ? Google_Meet::update( $meta['meet_event_id'], $session ) : true;
				if ( is_wp_error( $res ) && in_array( (int) ( $res->get_error_data()['status'] ?? 0 ), array( 404, 410 ), true ) ) {
					$meta['meet_event_id'] = '';
				} elseif ( is_wp_error( $res ) ) {
					return $res;
				}
			}
			if ( '' === $meta['meet_event_id'] ) {
				$m = Google_Meet::create( $session );
				if ( is_wp_error( $m ) ) {
					return $m;
				}
				$meta['meet_event_id'] = $m['id'];
				$join                  = $m['join_url'];
			} else {
				$join = $old && '' !== $old['join_url'] ? $old['join_url'] : $join;
			}
		} elseif ( $old && '' !== (string) $old['meet_event_id'] && Google_Meet::connected() ) {
			// No longer a Meet made here: remove the Calendar event.
			Google_Meet::delete( $old['meet_event_id'] );
			$meta['meet_event_id'] = '';
			if ( $old['join_url'] === $join && 'meet' !== $provider ) {
				$join = '';
			}
		}
		$meta['join_url'] = (string) $join;

		$post = array(
			'post_type'    => self::TYPE,
			'post_title'   => $title,
			'post_content' => isset( $in['description'] ) ? wp_kses_post( (string) $in['description'] ) : ( $old ? $old['description'] : '' ),
			'post_status'  => isset( $in['status'] ) && 'draft' === $in['status'] ? 'draft' : 'publish',
		);
		if ( $id ) {
			$post['ID'] = $id;
			$res        = wp_update_post( wp_slash( $post ), true );
		} else {
			$post['post_author'] = (int) $user_id;
			$res                 = wp_insert_post( wp_slash( $post ), true );
		}
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$id = (int) $res;
		update_post_meta( $id, self::META, $meta );
		update_post_meta( $id, self::START, $start );
		if ( $course ) {
			update_post_meta( $id, self::COURSE, $course );
		} else {
			delete_post_meta( $id, self::COURSE );
		}
		if ( $old && (int) $old['course'] && (int) $old['course'] !== $course ) {
			self::detach( $id, (int) $old['course'] );
		}
		Curriculum::flush();
		Reminders::schedule( $id );
		/**
		 * Fires after a live class is saved.
		 *
		 * @param int $id Session.
		 */
		do_action( 'yalla_lms_live_saved', $id );
		return self::get( $id );
	}

	/** '' for empty, the URL for https links, false for anything else. */
	private static function https( $url ) {
		$url = trim( (string) $url );
		if ( '' === $url ) {
			return '';
		}
		$clean = esc_url_raw( $url, array( 'https' ) );
		return '' !== $clean && 0 === strpos( $clean, 'https://' ) ? $clean : false;
	}

	/** Deletes a session, its Zoom meeting (when made here) and its curriculum rows. */
	public static function delete( $id ) {
		$s = self::get( $id );
		if ( ! $s ) {
			return false;
		}
		wp_delete_post( (int) $id, true );
		return true;
	}

	public function before_delete( $post_id ) {
		if ( self::TYPE !== get_post_type( $post_id ) ) {
			return;
		}
		$s = self::get( $post_id );
		if ( $s && $s['zoom_auto'] && '' !== $s['zoom_id'] ) {
			$zoom = new Zoom( yalla_lms()->settings() );
			if ( $zoom->connected() ) {
				$zoom->delete( $s['zoom_id'] );
			}
		}
		if ( $s && '' !== (string) $s['meet_event_id'] && Google_Meet::connected() ) {
			Google_Meet::delete( $s['meet_event_id'] );
		}
		if ( $s && $s['course'] ) {
			self::detach( (int) $post_id, (int) $s['course'] );
		}
		Reminders::unschedule( (int) $post_id );
	}

	/** Puts a session at the end of a course's last topic (a "Live classes" topic when there is none). */
	public static function attach( $id, $course_id ) {
		$tree = self::plain_tree( $course_id );
		foreach ( $tree as $t ) {
			foreach ( $t['items'] as $i ) {
				if ( 'live' === $i['type'] && (int) $i['id'] === (int) $id ) {
					return true;
				}
			}
		}
		if ( ! $tree ) {
			$tree[] = array(
				'id'      => 0,
				'title'   => __( 'Live classes', 'yalla-lms' ),
				'summary' => '',
				'items'   => array(),
			);
		}
		$tree[ count( $tree ) - 1 ]['items'][] = array(
			'type' => 'live',
			'id'   => (int) $id,
		);
		return ! is_wp_error( Curriculum::save( $course_id, $tree ) );
	}

	/** Removes a session from a course's curriculum. */
	public static function detach( $id, $course_id ) {
		$tree    = self::plain_tree( $course_id );
		$changed = false;
		foreach ( $tree as $ti => $t ) {
			foreach ( $t['items'] as $ii => $i ) {
				if ( 'live' === $i['type'] && (int) $i['id'] === (int) $id ) {
					unset( $tree[ $ti ]['items'][ $ii ] );
					$changed = true;
				}
			}
			$tree[ $ti ]['items'] = array_values( $tree[ $ti ]['items'] );
		}
		if ( $changed ) {
			Curriculum::save( $course_id, $tree );
		}
	}

	/** The curriculum as Curriculum::save() takes it (drafts and missing items kept as they are). */
	private static function plain_tree( $course_id ) {
		global $wpdb;
		$rows  = $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . \YallaLMS\Core\Installer::table( 'curriculum' ) . ' WHERE course_id = %d ORDER BY sort ASC, id ASC', $course_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$tree  = array();
		$index = array();
		foreach ( (array) $rows as $r ) {
			if ( 'topic' === $r['item_type'] ) {
				$index[ (int) $r['id'] ] = count( $tree );
				$tree[]                  = array(
					'id'      => (int) $r['id'],
					'title'   => $r['title'],
					'summary' => (string) $r['summary'],
					'items'   => array(),
				);
			}
		}
		foreach ( (array) $rows as $r ) {
			if ( 'topic' !== $r['item_type'] && isset( $index[ (int) $r['topic_id'] ] ) ) {
				$tree[ $index[ (int) $r['topic_id'] ] ]['items'][] = array(
					'type' => $r['item_type'],
					'id'   => (int) $r['item_id'],
				);
			}
		}
		return $tree;
	}

	/** Keeps the session's course in step with the curriculum it was put in. */
	public function curriculum_saved( $course_id ) {
		foreach ( Curriculum::tree( $course_id ) as $t ) {
			foreach ( $t['items'] as $i ) {
				if ( 'live' === $i['type'] && (int) get_post_meta( $i['id'], self::COURSE, true ) !== (int) $course_id ) {
					update_post_meta( $i['id'], self::COURSE, (int) $course_id );
					Reminders::schedule( (int) $i['id'] );
				}
			}
		}
	}

	/* ---------------------------------------------------- course curriculum */

	public function curriculum_item( $item, $type, $id ) {
		if ( 'live' !== $type ) {
			return $item;
		}
		$s = self::get( $id );
		if ( ! $s ) {
			return null;
		}
		$p                     = get_post( $id );
		$item['title']         = $s['title'];
		$item['status']        = $s['status'];
		$item['url']           = get_permalink( $p );
		$item['starts_at']     = Schedule::iso( $s['starts_at'] );
		$item['duration']      = (int) $s['duration'];
		$item['timezone']      = $s['timezone'];
		$item['provider']      = $s['provider'];
		$item['has_recording'] = '' !== $s['recording_url'];
		$item['runtime']       = 0;
		return $item;
	}

	/** The item shape the Course Builder adds to a topic. */
	public static function builder_item( $id ) {
		return Curriculum::describe( 'live', (int) $id );
	}

	/* ------------------------------------------------------- learning page */

	/** Course and session behind the current request (like Learning::current()). */
	public static function current() {
		$post = get_queried_object();
		if ( $post instanceof \WP_Post && self::TYPE === $post->post_type ) {
			return array( self::course_of( $post->ID ), 'live', $post->ID );
		}
		return array( null, null, null );
	}

	public function template( $template ) {
		if ( is_singular( self::TYPE ) ) {
			list( $course ) = self::current();
			if ( $course ) {
				return YALLA_LMS_DIR . 'templates/learn/page.php';
			}
			global $wp_query;
			$wp_query->set_404();
			status_header( 404 );
			return get_404_template();
		}
		return $template;
	}

	/** Students who can't open the class go back to the course page. */
	public function guard() {
		list( $course, $type, $id ) = self::current();
		if ( ! $type || ! $course ) {
			return;
		}
		if ( 'publish' !== get_post_status( $id ) && ! self::can_manage( $id ) ) {
			return;
		}
		$uid = get_current_user_id();
		if ( ! $uid ) {
			wp_safe_redirect( wp_login_url( get_permalink( $id ) ) );
			exit;
		}
		if ( ! Enrolments::can_learn( $uid, $course ) ) {
			wp_safe_redirect( add_query_arg( 'yl_notice', 'enrol', get_permalink( $course ) ) );
			exit;
		}
	}

	/** live.js: local times in the course content list, the join button and the countdown. */
	public function assets() {
		if ( ! is_singular( array( self::TYPE, Post_Types::LESSON, Post_Types::ASSIGNMENT ) ) ) {
			return;
		}
		wp_enqueue_style( 'yalla-live', UI::asset( 'css/live.css' ), array(), YALLA_LMS_VERSION );
		wp_enqueue_script( 'yalla-live', UI::asset( 'js/live.js' ), array(), YALLA_LMS_VERSION, true );
		wp_localize_script(
			'yalla-live',
			'yallaLive',
			array(
				'rest'  => esc_url_raw( rest_url( self::NS . '/live/' ) ),
				'nonce' => wp_create_nonce( 'wp_rest' ),
				'i18n'  => array(
					/* translators: %s: time left, e.g. 3m 20s */
					'startsIn' => __( 'Starts in %s', 'yalla-lms' ),
					/* translators: %s: time left, e.g. 2h 5m */
					'opensIn'  => __( 'Join opens in %s', 'yalla-lms' ),
					'liveNow'  => __( 'Live now', 'yalla-lms' ),
					'ended'    => __( 'This class has ended', 'yalla-lms' ),
					'joining'  => __( 'Opening the class…', 'yalla-lms' ),
					'network'  => __( 'We couldn’t reach the site. Check your connection and try again.', 'yalla-lms' ),
					'popup'    => __( 'Your browser blocked the new tab. Use this link:', 'yalla-lms' ),
					/* translators: %d: days (short form) */
					'd'        => __( '%dd', 'yalla-lms' ),
					/* translators: %d: hours (short form) */
					'h'        => __( '%dh', 'yalla-lms' ),
					/* translators: %d: minutes (short form) */
					'm'        => __( '%dm', 'yalla-lms' ),
					/* translators: %d: seconds (short form) */
					's'        => __( '%ds', 'yalla-lms' ),
				),
			)
		);
	}

	/* ------------------------------------------------------------------ REST */

	public function routes() {
		$signed_in = function () {
			return is_user_logged_in();
		};
		$teach     = function () {
			return current_user_can( 'teach_yalla_lms' );
		};
		$manage    = function ( WP_REST_Request $r ) {
			return self::can_manage( (int) $r['id'] );
		};

		// Students.
		register_rest_route(
			self::NS,
			'/live/(?P<id>\d+)/join',
			array(
				'methods'             => 'POST',
				'permission_callback' => $signed_in,
				'callback'            => array( $this, 'rest_join' ),
			)
		);
		register_rest_route(
			self::NS,
			'/live/(?P<id>\d+)/recording',
			array(
				'methods'             => 'POST',
				'permission_callback' => $signed_in,
				'callback'            => array( $this, 'rest_recording' ),
			)
		);

		// Course Builder.
		register_rest_route(
			self::NS,
			'/builder/live',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $teach,
					'callback'            => array( $this, 'rest_list' ),
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $teach,
					'callback'            => function ( WP_REST_Request $r ) {
						if ( ! yalla_lms()->gate()->can_write() ) {
							return new WP_Error( 'read_only', __( 'Your Yallapp plan has ended, so nothing new can be added.', 'yalla-lms' ), array( 'status' => 403 ) );
						}
						$res = self::save( 0, (array) $r->get_json_params(), get_current_user_id() );
						return self::rest_saved( $res );
					},
				),
			)
		);
		register_rest_route(
			self::NS,
			'/builder/live-config',
			array(
				'methods'             => 'GET',
				'permission_callback' => $teach,
				'callback'            => function () {
					return array(
						'zoom'      => ( new Zoom( yalla_lms()->settings() ) )->connected(),
						'meet'      => Google_Meet::connected(),
						'timezone'  => self::site_timezone(),
						'timezones' => \DateTimeZone::listIdentifiers(),
						'window'    => self::window(),
						'settings'  => current_user_can( 'manage_options' ) ? esc_url_raw( \YallaLMS\Admin\Yalla_Admin::url( 'settings', array( 'tab' => 'live' ) ) ) : '',
					);
				},
			)
		);
		register_rest_route(
			self::NS,
			'/builder/live/(?P<id>\d+)',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $manage,
					'callback'            => function ( WP_REST_Request $r ) {
						return self::rest_shape( self::get( (int) $r['id'] ) );
					},
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $manage,
					'callback'            => function ( WP_REST_Request $r ) {
						if ( ! yalla_lms()->gate()->can_write() ) {
							return new WP_Error( 'read_only', __( 'Your Yallapp plan has ended, so nothing can be changed.', 'yalla-lms' ), array( 'status' => 403 ) );
						}
						return self::rest_saved( self::save( (int) $r['id'], (array) $r->get_json_params(), get_current_user_id() ) );
					},
				),
			)
		);
	}

	private static function rest_saved( $res ) {
		if ( is_wp_error( $res ) ) {
			$data = (array) $res->get_error_data();
			unset( $data['detail'] );
			$res->add_data( array_merge( $data, array( 'status' => 0 === strpos( $res->get_error_code(), 'zoom_' ) ? 502 : 400 ) ) );
			return $res;
		}
		return self::rest_shape( $res );
	}

	/** The builder's view of a session (no Zoom passcode, no secrets). */
	public static function rest_shape( $s ) {
		if ( ! $s ) {
			return new WP_Error( 'not_found', __( 'Live class not found.', 'yalla-lms' ), array( 'status' => 404 ) );
		}
		return array(
			'id'            => $s['id'],
			'title'         => $s['title'],
			'description'   => $s['description'],
			'status'        => $s['status'],
			'course'        => $s['course'],
			'course_name'   => $s['course'] ? get_the_title( $s['course'] ) : '',
			'date'          => Schedule::local( $s['starts_at'], $s['timezone'], 'Y-m-d' ),
			'time'          => Schedule::local( $s['starts_at'], $s['timezone'], 'H:i' ),
			'timezone'      => $s['timezone'],
			'starts_at'     => Schedule::iso( $s['starts_at'] ),
			'duration'      => (int) $s['duration'],
			'provider'      => $s['provider'],
			'join_url'      => $s['join_url'],
			'recording_url' => $s['recording_url'],
			'zoom_auto'     => (bool) $s['zoom_auto'],
			'meet_auto'     => (bool) $s['meet_auto'],
			'zoom_id'       => $s['zoom_id'],
			'reminder'      => (bool) $s['reminder'],
			'state'         => self::state( $s ),
			'item'          => self::builder_item( $s['id'] ),
		);
	}

	public function rest_list( WP_REST_Request $r ) {
		$scope = self::ids_for( get_current_user_id() );
		if ( is_array( $scope ) && ! $scope ) {
			return array();
		}
		$args = array(
			'post_type'      => self::TYPE,
			'post_status'    => array( 'publish', 'draft' ),
			'posts_per_page' => 30,
			'no_found_rows'  => true,
			'meta_key'       => self::START, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- sort by start time.
			'orderby'        => 'meta_value_num',
			'order'          => 'DESC',
			's'              => sanitize_text_field( (string) $r->get_param( 's' ) ),
		);
		if ( is_array( $scope ) ) {
			$args['post__in'] = $scope;
		}
		$out = array();
		foreach ( get_posts( $args ) as $p ) {
			$s     = self::get( $p->ID );
			$out[] = array(
				'id'          => $s['id'],
				'name'        => $s['title'],
				'course'      => $s['course'],
				'course_name' => $s['course'] ? get_the_title( $s['course'] ) : '',
				'starts_at'   => Schedule::iso( $s['starts_at'] ),
				'provider'    => $s['provider'],
				'status'      => $s['status'],
			);
		}
		return $out;
	}

	/** Join: inside the window, for people who can learn in the course. Marks it complete. */
	public function rest_join( WP_REST_Request $r ) {
		$s = self::get( (int) $r['id'] );
		if ( ! $s || 'publish' !== $s['status'] || ! $s['course'] ) {
			return new WP_Error( 'not_found', __( 'Live class not found.', 'yalla-lms' ), array( 'status' => 404 ) );
		}
		$uid = get_current_user_id();
		if ( ! Enrolments::can_learn( $uid, $s['course'] ) ) {
			return new WP_Error( 'not_enrolled', __( 'Enrol in the course to join its live classes.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$state = self::state( $s );
		if ( ! in_array( $state, array( 'open', 'live' ), true ) ) {
			$msg = in_array( $state, array( 'ended', 'recording' ), true )
				? __( 'This class has ended.', 'yalla-lms' )
				: ( self::window()
					/* translators: %d: minutes */
					? sprintf( _n( 'You can join %d minute before the start.', 'You can join %d minutes before the start.', self::window(), 'yalla-lms' ), self::window() )
					: __( 'You can join when the class starts.', 'yalla-lms' ) );
			return new WP_Error( 'not_open', $msg, array( 'status' => 403 ) );
		}
		if ( '' === $s['join_url'] ) {
			return new WP_Error( 'no_link', __( 'The instructor hasn’t added the link yet.', 'yalla-lms' ), array( 'status' => 409 ) );
		}
		$out = array( 'url' => $s['join_url'] );
		if ( Enrolments::is_enrolled( $uid, $s['course'] ) ) {
			update_user_meta( $uid, '_yl_live_joined_' . $s['id'], time() );
			$out['pct'] = Enrolments::complete_item( $uid, $s['course'], 'live', $s['id'] );
		}
		return $out;
	}

	/** Recording: after the class, marks it complete. */
	public function rest_recording( WP_REST_Request $r ) {
		$s = self::get( (int) $r['id'] );
		if ( ! $s || 'publish' !== $s['status'] || ! $s['course'] || '' === $s['recording_url'] ) {
			return new WP_Error( 'not_found', __( 'There is no recording for this class yet.', 'yalla-lms' ), array( 'status' => 404 ) );
		}
		$uid = get_current_user_id();
		if ( ! Enrolments::can_learn( $uid, $s['course'] ) ) {
			return new WP_Error( 'not_enrolled', __( 'Enrol in the course to watch its recordings.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$out = array( 'url' => $s['recording_url'] );
		if ( Enrolments::is_enrolled( $uid, $s['course'] ) ) {
			$out['pct'] = Enrolments::complete_item( $uid, $s['course'], 'live', $s['id'] );
		}
		return $out;
	}
}
