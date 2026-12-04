<?php
/**
 * Post types and taxonomy.
 *
 * - yl_exam          The exam (Yalla LMS's type, kept; slug "exams").
 * - yl_exam_cat      Exam categories (taxonomy).
 * - yl_exam_chain    Exams taken one after another (WP5).
 * - yl_exam_popup    An exam shown in a popup (WP5).
 * - yl_exam_summary  A scheduled summary email (WP4).
 * - yl_exam_request  An exam sent from the front end, waiting for approval (WP5).
 *
 * None of them uses the WordPress editor screens: they are edited in this
 * plugin's own screens. Capabilities follow yl_exam (*_yl_exams).
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

use YallaExams\Models\Category;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Post_Types {

	const CHAIN   = 'yl_exam_chain';
	const POPUP   = 'yl_exam_popup';
	const SUMMARY = 'yl_exam_summary';
	const REQUEST = 'yl_exam_request';

	public function register() {
		add_action( 'init', array( __CLASS__, 'register_exam' ), 5 );
		add_action( 'init', array( __CLASS__, 'register_others' ), 5 );
	}

	/** The exam post type. */
	public static function register_exam() {
		if ( post_type_exists( Exam::TYPE ) ) {
			return;
		}
		register_post_type(
			Exam::TYPE,
			/**
			 * Arguments of the exam post type.
			 *
			 * @param array $args register_post_type() arguments.
			 */
			apply_filters(
				'yalla_exams_post_type_args',
				array(
					'labels'              => array(
						'name'          => __( 'Exams', 'yalla-exams' ),
						'singular_name' => __( 'Exam', 'yalla-exams' ),
					),
					'public'              => true,
					'exclude_from_search' => true,
					'has_archive'         => false,
					'rewrite'             => array(
						'slug'       => self::exam_slug(),
						'with_front' => false,
					),
					'show_ui'             => false,
					'show_in_rest'        => false,
					'supports'            => array( 'title', 'editor', 'thumbnail', 'author', 'excerpt' ),
					'capability_type'     => array( 'yl_exam', 'yl_exams' ),
					'map_meta_cap'        => true,
				)
			)
		);
	}

	/** The address part before an exam's name (filter yalla_exams_slug). */
	public static function exam_slug() {
		return sanitize_title( (string) apply_filters( 'yalla_exams_slug', 'exams' ) );
	}

	/** The taxonomy and the helper post types. */
	public static function register_others() {
		register_taxonomy(
			Category::TAXONOMY,
			Exam::TYPE,
			array(
				'labels'            => array(
					'name'          => __( 'Exam categories', 'yalla-exams' ),
					'singular_name' => __( 'Exam category', 'yalla-exams' ),
				),
				'public'            => true,
				'hierarchical'      => true,
				'show_ui'           => false,
				'show_in_rest'      => false,
				'show_admin_column' => false,
				'rewrite'           => array(
					'slug'       => 'exam-category',
					'with_front' => false,
				),
				'capabilities'      => array(
					'manage_terms' => 'edit_yalla_exams',
					'edit_terms'   => 'edit_yalla_exams',
					'delete_terms' => 'manage_yalla_exams',
					'assign_terms' => 'edit_yl_exams',
				),
			)
		);
		$private = array(
			self::CHAIN   => array( __( 'Exam chains', 'yalla-exams' ), __( 'Exam chain', 'yalla-exams' ) ),
			self::POPUP   => array( __( 'Exam popups', 'yalla-exams' ), __( 'Exam popup', 'yalla-exams' ) ),
			self::SUMMARY => array( __( 'Summary emails', 'yalla-exams' ), __( 'Summary email', 'yalla-exams' ) ),
			self::REQUEST => array( __( 'Exam requests', 'yalla-exams' ), __( 'Exam request', 'yalla-exams' ) ),
		);
		foreach ( $private as $type => $l ) {
			register_post_type(
				$type,
				array(
					'labels'          => array(
						'name'          => $l[0],
						'singular_name' => $l[1],
					),
					'public'          => false,
					'show_ui'         => false,
					'show_in_rest'    => false,
					'rewrite'         => false,
					'query_var'       => false,
					'supports'        => array( 'title', 'author' ),
					'capability_type' => array( 'yl_exam', 'yl_exams' ),
					'map_meta_cap'    => true,
				)
			);
		}
	}
}
