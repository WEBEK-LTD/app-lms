<?php
/**
 * Exam settings, tab General.
 *
 * Generated from the inventory, then edited by hand: key => field. See
 * CONTRACT.md (settings registry) for the field format.
 *
 * @package YallaExams
 */

defined( 'ABSPATH' ) || exit;

return array(
	'generator_enabled' => array(
		'type' => 'toggle',
		'default' => false,
		'group' => __( 'Question generator', 'yalla-exams' ),
		'label' => __( 'Question generator in the builder', 'yalla-exams' ),
		'owner' => 'WP2',
		'addon' => 'generator',
	),
	'exam_category' => array(
		'type' => 'category',
		'default' => 0,
		'group' => __( 'Display', 'yalla-exams' ),
		'label' => __( 'Exam category', 'yalla-exams' ),
		'owner' => 'WP2',
		'addon' => 'display',
	),
);
