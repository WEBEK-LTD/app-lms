<?php
/**
 * Completes the WP5 settings in the registry: the column choices of the
 * history and dashboard tables (the generated files list them without
 * options) and clearer labels. Only keys owned by WP5 are touched.
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

defined( 'ABSPATH' ) || exit;

final class Settings_Ext {

	/** Columns of a person's results tables. */
	public static function result_columns() {
		return array(
			'exam'        => __( 'Exam', 'yalla-exams' ),
			'date'        => __( 'Date', 'yalla-exams' ),
			'duration'    => __( 'Duration', 'yalla-exams' ),
			'score'       => __( 'Score', 'yalla-exams' ),
			'points'      => __( 'Points', 'yalla-exams' ),
			'status'      => __( 'Result', 'yalla-exams' ),
			'certificate' => __( 'Certificate', 'yalla-exams' ),
			'details'     => __( 'Details', 'yalla-exams' ),
		);
	}

	/** Columns of the per-exam summary table of the dashboard. */
	public static function exam_columns() {
		return array(
			'exam'     => __( 'Exam', 'yalla-exams' ),
			'attempts' => __( 'Attempts', 'yalla-exams' ),
			'best'     => __( 'Best score', 'yalla-exams' ),
			'average'  => __( 'Average', 'yalla-exams' ),
			'last'     => __( 'Last attempt', 'yalla-exams' ),
			'passed'   => __( 'Passed', 'yalla-exams' ),
			'progress' => __( 'Progress', 'yalla-exams' ),
		);
	}

	/**
	 * General settings (filter yalla_exams_general_settings).
	 *
	 * @param array $f Fields.
	 * @return array
	 */
	public static function general( $f ) {
		if ( isset( $f['dashboard_scope'] ) && 'WP5' === ( $f['dashboard_scope']['owner'] ?? '' ) ) {
			$f['dashboard_scope']['label']   = __( 'Exams listed', 'yalla-exams' );
			$f['dashboard_scope']['options'] = array(
				'mine' => __( 'The ones the student took', 'yalla-exams' ),
				'all'  => __( 'Every published exam', 'yalla-exams' ),
			);
		}
		if ( isset( $f['dashboard_columns'] ) && 'WP5' === ( $f['dashboard_columns']['owner'] ?? '' ) ) {
			$f['dashboard_columns']['type']    = 'checks';
			$f['dashboard_columns']['options'] = self::result_columns();
			$f['dashboard_columns']['default'] = array( 'exam', 'date', 'duration', 'score', 'status', 'details' );
		}
		if ( isset( $f['dashboard_exam_columns'] ) && 'WP5' === ( $f['dashboard_exam_columns']['owner'] ?? '' ) ) {
			$f['dashboard_exam_columns']['type']    = 'checks';
			$f['dashboard_exam_columns']['options'] = self::exam_columns();
			$f['dashboard_exam_columns']['default'] = array( 'exam', 'attempts', 'best', 'average', 'passed' );
		}
		return $f;
	}

	/**
	 * Per-exam settings (filter yalla_exams_exam_settings).
	 *
	 * @param array $f Fields.
	 * @return array
	 */
	public static function exam( $f ) {
		$sets = array(
			'user_history_columns'                      => array( self::result_columns(), array( 'date', 'duration', 'score', 'status', 'details' ), 'checks' ),
			'user_history_columns_order'                => array( self::result_columns(), array(), 'order' ),
			'exam_user_dashboard_results_columns'       => array( self::result_columns(), array(), 'checks' ),
			'exam_user_dashboard_results_columns_order' => array( self::result_columns(), array(), 'order' ),
			'user_dashboard_results_by_columns'         => array( self::exam_columns(), array(), 'checks' ),
			'user_dashboard_results_by_columns_order'   => array( self::exam_columns(), array(), 'order' ),
		);
		foreach ( $sets as $k => $v ) {
			if ( isset( $f[ $k ] ) && 'WP5' === ( $f[ $k ]['owner'] ?? '' ) ) {
				$f[ $k ]['options'] = $v[0];
				$f[ $k ]['default'] = $v[1];
				$f[ $k ]['type']    = $v[2];
			}
		}
		if ( isset( $f['exam_user_dashboard_results_columns'] ) ) {
			$f['exam_user_dashboard_results_columns']['help'] = __( 'Columns of this exam’s attempts on the student dashboard. None ticked: the site’s columns.', 'yalla-exams' );
		}
		if ( isset( $f['user_dashboard_show_type'] ) && 'WP5' === ( $f['user_dashboard_show_type']['owner'] ?? '' ) ) {
			$f['user_dashboard_show_type']['label']   = __( 'On the student dashboard', 'yalla-exams' );
			$f['user_dashboard_show_type']['options'] = array(
				'current' => __( 'Only for students who took it', 'yalla-exams' ),
				'all'     => __( 'For every student', 'yalla-exams' ),
			);
		}
		// Category-selective start (Pick categories): the per-category counts as a table people can fill.
		if ( isset( $f['exam_selective_count_cat_count'] ) && 'WP5' === ( $f['exam_selective_count_cat_count']['owner'] ?? '' ) ) {
			$rows = array();
			foreach ( \YallaExams\Models\Question::categories() as $c ) {
				$rows[] = self::cat_key( (int) $c['id'], (string) $c['path'] );
			}
			$f['exam_selective_count_cat_count'] = array_merge(
				$f['exam_selective_count_cat_count'],
				array(
					'type'    => 'table',
					'fixed'   => true,
					'rows'    => $rows,
					'cols'    => array( __( 'Category', 'yalla-exams' ), __( 'Most questions', 'yalla-exams' ) ),
					'help'    => __( 'Empty or 0: every question of that category.', 'yalla-exams' ),
					'show_if' => array(
						'selective_count_on'        => true,
						'exam_selective_count_type' => array( 'per_category' ),
					),
				)
			);
		}
		if ( isset( $f['selective_count_on'] ) && 'WP5' === ( $f['selective_count_on']['owner'] ?? '' ) ) {
			$f['selective_count_on']['help'] = __( 'When people pick categories before the exam, limit how many questions each picked category gives.', 'yalla-exams' );
		}
		if ( isset( $f['exam_selective_count_type'] ) && 'WP5' === ( $f['exam_selective_count_type']['owner'] ?? '' ) ) {
			$f['exam_selective_count_type']['show_if'] = array( 'selective_count_on' => true );
			$f['exam_selective_count_type']['options'] = array(
				'general'      => __( 'Same for every category', 'yalla-exams' ),
				'per_category' => __( 'Set for each category', 'yalla-exams' ),
			);
		}
		if ( isset( $f['exam_selective_count_general_question_count'] ) && 'WP5' === ( $f['exam_selective_count_general_question_count']['owner'] ?? '' ) ) {
			$f['exam_selective_count_general_question_count']['show_if'] = array(
				'selective_count_on'        => true,
				'exam_selective_count_type' => array( 'general' ),
			);
		}
		if ( isset( $f['exam_user_progress_group_chart'] ) ) {
			$f['exam_user_progress_group_chart']['label'] = __( 'Progress of several exams in one chart', 'yalla-exams' );
		}
		return $f;
	}

	/** A category's row key in the per-category table ("12 · Science › Physics"; the number comes first). */
	private static function cat_key( $id, $path ) {
		return $id . ' · ' . $path;
	}

	/**
	 * Saving an exam (filter yalla_exams_save_settings): the per-category
	 * table becomes rows of { category, count } that the question draw reads.
	 *
	 * @param array|\WP_Error $s Settings.
	 * @return array|\WP_Error
	 */
	public static function save( $s ) {
		if ( ! is_array( $s ) || ! isset( $s['exam_selective_count_cat_count'] ) || ! is_array( $s['exam_selective_count_cat_count'] ) ) {
			return $s;
		}
		$out = array();
		foreach ( $s['exam_selective_count_cat_count'] as $k => $row ) {
			if ( is_array( $row ) && isset( $row['category'] ) ) {
				$key = (string) $row['category'];
				$n   = (int) ( $row['count'] ?? 0 );
			} elseif ( is_array( $row ) ) {
				$row = array_values( $row );
				$key = (string) ( $row[0] ?? '' );
				$n   = (int) ( $row[1] ?? 0 );
			} else {
				// An older map: category id => count.
				$key = (string) $k;
				$n   = (int) $row;
			}
			if ( (int) $key > 0 && $n > 0 ) {
				$out[] = array(
					'category' => sanitize_text_field( $key ),
					'count'    => min( 1000, $n ),
				);
			}
		}
		$s['exam_selective_count_cat_count'] = $out;
		return $s;
	}

	/**
	 * The columns to show: the ticked ones, in the saved order.
	 *
	 * @param array $ticked  Ticked columns ('' or empty: $fallback).
	 * @param array $order   Saved order.
	 * @param array $fallback Default columns.
	 * @return string[]
	 */
	public static function columns( $ticked, $order, array $fallback ) {
		$ticked = array_values( array_filter( array_map( 'strval', (array) $ticked ) ) );
		if ( ! $ticked ) {
			$ticked = $fallback;
		}
		$order = array_values( array_filter( array_map( 'strval', (array) $order ) ) );
		if ( ! $order ) {
			return $ticked;
		}
		$out = array();
		foreach ( $order as $c ) {
			if ( in_array( $c, $ticked, true ) ) {
				$out[] = $c;
			}
		}
		foreach ( $ticked as $c ) {
			if ( ! in_array( $c, $out, true ) ) {
				$out[] = $c;
			}
		}
		return $out;
	}
}
