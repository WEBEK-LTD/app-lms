<?php
/**
 * Which editors write course and lesson text.
 *
 * - Course descriptions can also be designed in Elementor or in the Yalla
 *   theme's own editor (Yalla Editor); the builder links to them.
 *
 * - Settings › Course › WP Editor for Lesson: on, lessons can also be edited
 *   in the WordPress block editor (the builder shows "Edit in WordPress
 *   editor"); off, lessons are edited in the course builder only and the
 *   WordPress lesson screen sends people to the builder.
 * - Settings › Advanced › Gutenberg Editor: on, course descriptions can be
 *   written in the block editor (the builder's "Block editor" choice and the
 *   course's WordPress screen); new courses start there. Both edit the same
 *   post content, so the builder and the block editor stay in sync.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

final class Editors {

	public function register() {
		add_filter( 'use_block_editor_for_post_type', array( $this, 'block_editor' ), 20, 2 );
		add_filter( 'register_post_type_args', array( $this, 'rest' ), 10, 2 );
		add_action( 'load-post.php', array( $this, 'lesson_screen' ) );
		add_filter( 'use_block_editor_for_post', array( $this, 'course_post' ), 20, 2 );
		add_filter( 'yalla_editor_post_types', array( $this, 'yalla_editor_types' ) );
		add_filter( 'yalla_editor_links', array( $this, 'yalla_editor_links' ), 10, 2 );
	}

	/**
	 * Yalla Editor leads back to the course builder and the course list.
	 *
	 * @param array    $links array( 'edit' => URL, 'list' => URL ).
	 * @param \WP_Post $post  The post being edited.
	 * @return array
	 */
	public function yalla_editor_links( $links, $post ) {
		if ( $post instanceof \WP_Post && Post_Types::COURSE === $post->post_type ) {
			$links = array(
				'edit' => Yalla_Admin::url( 'course', array( 'id' => $post->ID ) ),
				'list' => Yalla_Admin::url( 'courses' ),
			);
		}
		return $links;
	}

	/**
	 * Course descriptions can be designed with the Yalla theme's own editor.
	 *
	 * @param string[] $types Post types.
	 * @return string[]
	 */
	public function yalla_editor_types( $types ) {
		$types   = (array) $types;
		$types[] = Post_Types::COURSE;
		return array_values( array_unique( $types ) );
	}

	/**
	 * A course already written in the block editor keeps it, even with Gutenberg Editor off.
	 *
	 * @param bool     $on   Use the block editor.
	 * @param \WP_Post $post Post.
	 * @return bool
	 */
	public function course_post( $on, $post ) {
		if ( $post instanceof \WP_Post && Post_Types::COURSE === $post->post_type && ! $on && 'gutenberg' === Course::get( $post->ID, 'editor' ) ) {
			return true;
		}
		return $on;
	}

	private static function on( $key ) {
		return yalla_lms()->settings()->enabled( $key );
	}

	/**
	 * Block editor for courses and lessons only when their setting is on.
	 *
	 * @param bool   $on        Use the block editor.
	 * @param string $post_type Post type.
	 * @return bool
	 */
	public function block_editor( $on, $post_type ) {
		if ( Post_Types::LESSON === $post_type ) {
			return $on && self::on( 'course.wp_editor_for_lesson' );
		}
		if ( Post_Types::COURSE === $post_type ) {
			return $on && self::on( 'advanced.gutenberg_editor' );
		}
		return $on;
	}

	/**
	 * Lessons appear in the REST API (which the block editor needs) only with WP Editor for Lesson on.
	 *
	 * @param array  $args      Post type arguments.
	 * @param string $post_type Post type.
	 * @return array
	 */
	public function rest( $args, $post_type ) {
		if ( Post_Types::LESSON === $post_type && function_exists( 'yalla_lms' ) && yalla_lms()->settings() ) {
			$args['show_in_rest'] = self::on( 'course.wp_editor_for_lesson' );
		}
		return $args;
	}

	/** WP Editor for Lesson off: the WordPress lesson screen opens the lesson's course in the builder. */
	public function lesson_screen() {
		$id = isset( $_GET['post'] ) ? absint( $_GET['post'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification -- a redirect only.
		if ( ! $id || Post_Types::LESSON !== get_post_type( $id ) || self::on( 'course.wp_editor_for_lesson' ) ) {
			return;
		}
		$course = (int) get_post_meta( $id, '_yl_course_id', true );
		wp_safe_redirect( Yalla_Admin::url( 'course', $course ? array( 'id' => $course ) : array() ) );
		exit;
	}

	/**
	 * The "Edit in WordPress editor" link for a builder item ('' when lessons are builder-only).
	 *
	 * @param \WP_Post $post Lesson or assignment.
	 * @return string
	 */
	public static function item_edit_link( $post ) {
		if ( Post_Types::LESSON === $post->post_type && ! self::on( 'course.wp_editor_for_lesson' ) ) {
			return '';
		}
		return (string) get_edit_post_link( $post->ID, 'raw' );
	}
}
