<?php
/**
 * H5P interactive content: an H5P item placed in a lesson ([h5p id="12"]) counts.
 * When the student finishes it with the full score (or the pass mark the H5P
 * content sets), the lesson is marked complete for them. The H5P plugin saves
 * results through `h5p_alter_user_result`.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

use YallaLMS\Courses\Post_Types;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Enrolments;

defined( 'ABSPATH' ) || exit;

final class H5p {

	public function register() {
		add_action( 'h5p_alter_user_result', array( $this, 'result' ), 10, 4 );
	}

	/**
	 * Lessons that hold an H5P item.
	 *
	 * @param int $content_id H5P content id.
	 * @return int[]
	 */
	public static function lessons_with( $content_id ) {
		global $wpdb;
		$like = '%' . $wpdb->esc_like( '[h5p' ) . '%';
		$rows = (array) $wpdb->get_results( $wpdb->prepare( "SELECT ID, post_content FROM {$wpdb->posts} WHERE post_type = %s AND post_status = 'publish' AND post_content LIKE %s", Post_Types::LESSON, $like ) ); // phpcs:ignore WordPress.DB
		$out  = array();
		foreach ( $rows as $r ) {
			if ( self::has( (string) $r->post_content, (int) $content_id ) ) {
				$out[] = (int) $r->ID;
			}
		}
		return $out;
	}

	/** Whether text holds [h5p id="N"] (any quoting). */
	public static function has( $text, $content_id ) {
		return (bool) preg_match( '/\[h5p\s+id\s*=\s*["\']?' . (int) $content_id . '["\']?\s*\]/i', (string) $text );
	}

	/**
	 * H5P saved a result.
	 *
	 * @param array $data       score, max_score, …
	 * @param int   $result_id  Result row.
	 * @param int   $content_id H5P content.
	 * @param int   $user_id    Student.
	 */
	public function result( $data, $result_id, $content_id, $user_id ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundInExtendedClassBeforeLastUsed -- the action's arguments.
		$data = (array) $data;
		$max  = isset( $data['max_score'] ) ? (float) $data['max_score'] : 0;
		if ( ! $user_id || ( $max > 0 && (float) ( $data['score'] ?? 0 ) < $max ) ) {
			return;
		}
		foreach ( self::lessons_with( (int) $content_id ) as $lesson ) {
			$course = Curriculum::course_of( 'lesson', $lesson );
			if ( $course && Enrolments::is_enrolled( (int) $user_id, $course ) ) {
				Enrolments::complete_item( (int) $user_id, $course, 'lesson', $lesson );
			}
		}
	}
}
