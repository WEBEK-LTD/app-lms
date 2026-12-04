<?php
/**
 * Exam categories (taxonomy yl_exam_cat) and question categories (the
 * question bank's nested table, kept by Models\Question).
 *
 * @package YallaExams
 */

namespace YallaExams\Models;

defined( 'ABSPATH' ) || exit;

final class Category {

	const TAXONOMY = 'yl_exam_cat';

	/** Exam categories: id => name. */
	public static function exam_categories() {
		$terms = get_terms(
			array(
				'taxonomy'   => self::TAXONOMY,
				'hide_empty' => false,
			)
		);
		$out   = array();
		foreach ( is_array( $terms ) ? $terms : array() as $t ) {
			$out[ (int) $t->term_id ] = $t->name;
		}
		return $out;
	}

	/** The categories an exam is in. @return int[] */
	public static function of_exam( $exam_id ) {
		$ids = wp_get_object_terms( (int) $exam_id, self::TAXONOMY, array( 'fields' => 'ids' ) );
		return is_array( $ids ) ? array_map( 'intval', $ids ) : array();
	}

	/** Puts an exam in categories. */
	public static function set_exam( $exam_id, array $term_ids ) {
		return wp_set_object_terms( (int) $exam_id, array_map( 'intval', $term_ids ), self::TAXONOMY );
	}

	/** Question categories, flat with depth (Question::categories()). */
	public static function question_categories() {
		return Question::categories();
	}

	/** @return int|\WP_Error */
	public static function save_question_category( $name, $parent_id = 0, $description = '', $id = 0 ) {
		return Question::save_category( $name, $parent_id, $description, $id );
	}

	public static function delete_question_category( $id ) {
		return Question::delete_category( $id );
	}
}
