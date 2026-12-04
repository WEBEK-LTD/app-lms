<?php
/**
 * General settings, tab Export.
 *
 * Generated from the inventory, then edited by hand: key => field. See
 * CONTRACT.md (settings registry) for the field format.
 *
 * @package YallaExams
 */

defined( 'ABSPATH' ) || exit;

return array(
	'columns_in_excel_export' => array(
		'type' => 'checks',
		'default' => array( 'Score', 'Points', 'Status', 'Start/End date', 'Duration', 'Custom fields', 'Questions' ),
		'group' => __( 'Excel export', 'yalla-exams' ),
		'label' => __( 'Columns in the Excel export', 'yalla-exams' ),
		'options' => array(
			'Score' => __( 'Score', 'yalla-exams' ),
			'Points' => __( 'Points', 'yalla-exams' ),
			'Status' => __( 'Status', 'yalla-exams' ),
			'Report ID' => __( 'Report ID', 'yalla-exams' ),
			'Unique code' => __( 'Unique code', 'yalla-exams' ),
			'Password' => __( 'Password', 'yalla-exams' ),
			'Coupon' => __( 'Coupon', 'yalla-exams' ),
			'Keywords' => __( 'Keywords', 'yalla-exams' ),
			'Start/End date' => __( 'Start/End date', 'yalla-exams' ),
			'Duration' => __( 'Duration', 'yalla-exams' ),
			'Custom fields' => __( 'Custom fields', 'yalla-exams' ),
			'Questions' => __( 'Questions', 'yalla-exams' ),
		),
		'owner' => 'WP4',
	),
	'export_with_images' => array(
		'type' => 'toggle',
		'default' => true,
		'group' => __( 'Exams export', 'yalla-exams' ),
		'label' => __( 'Include images when exporting exams', 'yalla-exams' ),
		'owner' => 'WP4',
	),
);
