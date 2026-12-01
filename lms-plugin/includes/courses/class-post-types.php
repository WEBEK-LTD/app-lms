<?php
/**
 * Courses, lessons and assignments, plus course categories and tags.
 *
 * Content is edited in Yalla Admin's Course Builder; the post types still use
 * the block editor / Elementor for long-form lesson content.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

defined( 'ABSPATH' ) || exit;

final class Post_Types {

	const COURSE     = 'yl_course';
	const LESSON     = 'yl_lesson';
	const ASSIGNMENT = 'yl_assignment';
	const CATEGORY   = 'yl_course_category';
	const TAG        = 'yl_course_tag';

	public function register() {
		add_action( 'init', array( __CLASS__, 'register_types' ), 5 );
		add_filter( 'post_type_link', array( $this, 'item_link' ), 10, 2 );
		add_action( 'init', array( $this, 'item_rewrites' ), 6 );
		add_filter( 'map_meta_cap', array( $this, 'co_instructors' ), 10, 4 );
		add_filter( 'user_has_cap', array( $this, 'instructor_rules' ), 10, 3 );
		add_action( 'parse_request', array( __CLASS__, 'plain_rest_query' ), 0 );
	}

	/** Every capability the course types use. Granted to roles on install. */
	public static function caps( $all = true ) {
		$own = array( 'edit_yl_courses', 'edit_published_yl_courses', 'delete_yl_courses', 'publish_yl_courses', 'upload_files' );
		if ( ! $all ) {
			return $own;
		}
		return array_merge( $own, array( 'edit_others_yl_courses', 'read_private_yl_courses', 'delete_others_yl_courses', 'delete_published_yl_courses', 'delete_private_yl_courses', 'edit_private_yl_courses' ) );
	}

	/** Co-instructors may edit a course (and its lessons) they don't own. */
	public function co_instructors( $caps, $cap, $user_id, $args ) {
		if ( ! in_array( $cap, array( 'edit_post', 'delete_post', 'read_post' ), true ) || empty( $args[0] ) ) {
			return $caps;
		}
		$post = get_post( (int) $args[0] );
		if ( ! $post || ! in_array( $post->post_type, array( self::COURSE, self::LESSON, self::ASSIGNMENT ), true ) ) {
			return $caps;
		}
		$course = self::COURSE === $post->post_type ? $post->ID : (int) get_post_meta( $post->ID, '_yl_course_id', true );
		if ( $course && in_array( (int) $user_id, Course::instructors( $course ), true ) && user_can( $user_id, 'teach_yalla_lms' ) ) {
			// Co-instructors edit the course and its items; only its author (or an admin) may trash the course itself.
			if ( 'delete_post' === $cap && self::COURSE === $post->post_type ) {
				return array( 'do_not_allow' );
			}
			return 'delete_post' === $cap ? array( 'delete_yl_courses' ) : array( 'edit_yl_courses' );
		}
		return $caps;
	}

	/** Settings › General: may instructors publish or trash on their own? */
	public function instructor_rules( $allcaps, $caps, $args ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the user_has_cap filter's arguments.
		if ( ! empty( $allcaps['manage_yalla_lms'] ) || ! empty( $allcaps['edit_others_yl_courses'] ) || empty( $allcaps['teach_yalla_lms'] ) ) {
			return $allcaps;
		}
		$s = yalla_lms()->settings();
		if ( ! $s->enabled( 'general.allow_instructors_to_publish_courses' ) ) {
			$allcaps['publish_yl_courses'] = false;
		}
		if ( ! $s->enabled( 'general.allow_instructors_to_trash_courses' ) ) {
			$allcaps['delete_yl_courses']           = false;
			$allcaps['delete_published_yl_courses'] = false;
		}
		return $allcaps;
	}

	public static function course_base() {
		return (string) apply_filters( 'yalla_lms_course_base', self::slug_setting( 'advanced.course_permalink', 'courses' ) );
	}

	/**
	 * The word before an item's name in its address (Settings › Advanced › Base Permalink).
	 *
	 * @param string $type lesson | assignment | exam.
	 * @return string
	 */
	public static function segment( $type ) {
		$keys = array(
			'lesson'     => 'advanced.lesson_permalink',
			'assignment' => 'advanced.assignment_permalink',
			'exam'       => 'advanced.quiz_permalink',
		);
		$all  = array();
		foreach ( $keys as $t => $k ) {
			$all[ $t ] = self::slug_setting( $k, $t );
		}
		// Two item types can't share a word: both fall back to the defaults.
		if ( count( array_unique( $all ) ) < count( $all ) ) {
			return $type;
		}
		return isset( $all[ $type ] ) ? $all[ $type ] : $type;
	}

	private static function slug_setting( $key, $fallback ) {
		$v = function_exists( 'yalla_lms' ) && yalla_lms()->settings() ? sanitize_title( (string) yalla_lms()->settings()->get( $key, $fallback ) ) : '';
		return '' !== $v ? $v : $fallback;
	}

	public static function register_types() {
		register_post_type(
			self::COURSE,
			array(
				'labels'          => array(
					'name'          => __( 'Courses', 'yalla-lms' ),
					'singular_name' => __( 'Course', 'yalla-lms' ),
					'add_new_item'  => __( 'New course', 'yalla-lms' ),
					'edit_item'     => __( 'Edit course', 'yalla-lms' ),
				),
				'public'          => true,
				'has_archive'     => self::course_base(),
				'rewrite'         => array(
					'slug'       => self::course_base(),
					'with_front' => false,
				),
				'show_ui'         => true,
				'show_in_menu'    => false, // Managed from Yalla Admin.
				'show_in_rest'    => true,
				'menu_icon'       => 'dashicons-welcome-learn-more',
				'supports'        => array( 'title', 'editor', 'thumbnail', 'excerpt', 'author', 'comments', 'revisions', 'custom-fields' ),
				'capability_type' => array( 'yl_course', 'yl_courses' ),
				'map_meta_cap'    => true,
			)
		);

		$item = array(
			'public'              => true,
			'exclude_from_search' => true,
			'has_archive'         => false,
			'show_ui'             => true,
			'show_in_menu'        => false,
			'show_in_rest'        => true,
			'supports'            => array( 'title', 'editor', 'thumbnail', 'comments', 'revisions', 'custom-fields' ),
			'capability_type'     => array( 'yl_course', 'yl_courses' ),
			'map_meta_cap'        => true,
		);
		register_post_type(
			self::LESSON,
			array_merge(
				$item,
				array(
					'labels'  => array(
						'name'          => __( 'Lessons', 'yalla-lms' ),
						'singular_name' => __( 'Lesson', 'yalla-lms' ),
					),
					'rewrite' => false,
				)
			)
		);
		register_post_type(
			self::ASSIGNMENT,
			array_merge(
				$item,
				array(
					'labels'  => array(
						'name'          => __( 'Assignments', 'yalla-lms' ),
						'singular_name' => __( 'Assignment', 'yalla-lms' ),
					),
					'rewrite' => false,
				)
			)
		);

		register_taxonomy(
			self::CATEGORY,
			self::COURSE,
			array(
				'labels'            => array(
					'name'          => __( 'Course categories', 'yalla-lms' ),
					'singular_name' => __( 'Course category', 'yalla-lms' ),
				),
				'hierarchical'      => true,
				'public'            => true,
				'show_in_rest'      => true,
				'show_admin_column' => true,
				'rewrite'           => array( 'slug' => 'course-category' ),
			)
		);
		register_taxonomy(
			self::TAG,
			self::COURSE,
			array(
				'labels'       => array(
					'name'          => __( 'Course tags', 'yalla-lms' ),
					'singular_name' => __( 'Course tag', 'yalla-lms' ),
				),
				'hierarchical' => false,
				'public'       => true,
				'show_in_rest' => true,
				'rewrite'      => array( 'slug' => 'course-tag' ),
			)
		);
	}

	/**
	 * Lessons and assignments live under their course:
	 * /courses/{course}/lesson/{lesson}/ and /courses/{course}/assignment/{assignment}/.
	 */
	public function item_rewrites() {
		$base = self::course_base();
		add_rewrite_tag( '%yl_item_course%', '([^/]+)' );
		add_rewrite_rule( '^' . $base . '/([^/]+)/' . self::segment( 'lesson' ) . '/([^/]+)/?$', 'index.php?post_type=' . self::LESSON . '&name=$matches[2]&yl_item_course=$matches[1]', 'top' );
		add_rewrite_rule( '^' . $base . '/([^/]+)/' . self::segment( 'assignment' ) . '/([^/]+)/?$', 'index.php?post_type=' . self::ASSIGNMENT . '&name=$matches[2]&yl_item_course=$matches[1]', 'top' );
	}

	/**
	 * Whether the site uses pretty links (Settings › Permalinks is not "Plain").
	 * With Plain links, item URLs stay WordPress's own ?post_type=slug form.
	 *
	 * @return bool
	 */
	public static function pretty_links() {
		return '' !== (string) get_option( 'permalink_structure' );
	}

	/**
	 * With Plain links the REST base is "index.php?rest_route=/yalla-lms/v1/", so a
	 * script that adds "path?a=1&b=2" to it sends "rest_route=/yalla-lms/v1/path?a=1".
	 * Moves that "?a=1" back into the query, so the route matches on every site.
	 *
	 * @param \WP $wp Current request.
	 */
	public static function plain_rest_query( $wp ) {
		if ( empty( $wp->query_vars['rest_route'] ) || ! is_string( $wp->query_vars['rest_route'] ) ) {
			return;
		}
		$route = $wp->query_vars['rest_route'];
		$at    = strpos( $route, '?' );
		if ( false === $at || 0 !== strpos( $route, '/yalla-lms/v1/' ) ) {
			return;
		}
		wp_parse_str( substr( $route, $at + 1 ), $extra );
		$wp->query_vars['rest_route'] = substr( $route, 0, $at );
		foreach ( $extra as $k => $v ) {
			if ( ! isset( $_GET[ $k ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- moves query args, reads nothing.
				$_GET[ $k ] = $v; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- REST sanitises its own params.
			}
			if ( ! isset( $_REQUEST[ $k ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- REST checks _wpnonce here.
				$_REQUEST[ $k ] = $v; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- as above.
			}
		}
	}

	public function item_link( $link, $post ) {
		if ( ! in_array( $post->post_type, array( self::LESSON, self::ASSIGNMENT ), true ) || ! self::pretty_links() ) {
			return $link;
		}
		$course = (int) get_post_meta( $post->ID, '_yl_course_id', true );
		if ( ! $course ) {
			return $link;
		}
		$slug = get_post_field( 'post_name', $course );
		$type = self::segment( self::LESSON === $post->post_type ? 'lesson' : 'assignment' );
		return home_url( user_trailingslashit( self::course_base() . '/' . $slug . '/' . $type . '/' . $post->post_name ) );
	}
}
