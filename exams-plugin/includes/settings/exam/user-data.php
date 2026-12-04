<?php
/**
 * Exam settings, tab User data.
 *
 * Generated from the inventory, then edited by hand: key => field. See
 * CONTRACT.md (settings registry) for the field format.
 *
 * @package YallaExams
 */

defined( 'ABSPATH' ) || exit;

return array(
	'ask_name' => array(
		'type' => 'toggle',
		'group' => __( 'Guests', 'yalla-exams' ),
		'label' => __( 'Ask for the name', 'yalla-exams' ),
		'owner' => 'WP3',
		'core' => true,
	),
	'ask_email' => array(
		'type' => 'toggle',
		'group' => __( 'Guests', 'yalla-exams' ),
		'label' => __( 'Ask for the email', 'yalla-exams' ),
		'owner' => 'WP3',
		'core' => true,
	),
	'ask_phone' => array(
		'type' => 'toggle',
		'group' => __( 'Guests', 'yalla-exams' ),
		'label' => __( 'Ask for the phone', 'yalla-exams' ),
		'owner' => 'WP3',
		'core' => true,
	),
	'custom_fields' => array(
		'type' => 'list',
		'group' => __( 'Information form', 'yalla-exams' ),
		'label' => __( 'Information form fields', 'yalla-exams' ),
		'fields' => array(
			'id' => 'text',
			'label' => 'text',
			'type' => 'text',
			'required' => 'toggle',
			'options' => 'text',
		),
		'owner' => 'WP3',
		'core' => true,
	),
	'exam_form_title' => array(
		'type' => 'html',
		'default' => '',
		'group' => __( 'Information form', 'yalla-exams' ),
		'label' => __( 'Information Form title', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'exam_information_form' => array(
		'type' => 'seg',
		'default' => 'disable',
		'group' => __( 'Information form', 'yalla-exams' ),
		'label' => __( 'Information Form', 'yalla-exams' ),
		'options' => array(
			'after' => __( 'After', 'yalla-exams' ),
			'before' => __( 'Before', 'yalla-exams' ),
			'disable' => __( 'Disable', 'yalla-exams' ),
		),
		'owner' => 'WP3',
	),
	'exam_allow_collecting_logged_in_users_data' => array(
		'type' => 'toggle',
		'default' => false,
		'group' => __( 'Information form', 'yalla-exams' ),
		'label' => __( 'Allow collecting information of logged in users', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'exam_show_information_form' => array(
		'type' => 'toggle',
		'default' => false,
		'group' => __( 'Information form', 'yalla-exams' ),
		'label' => __( 'Show Information Form to logged-in users', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'exam_autofill_user_data' => array(
		'type' => 'toggle',
		'default' => false,
		'group' => __( 'Information form', 'yalla-exams' ),
		'label' => __( 'Autofill logged-in user data', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'exam_display_fields_labels' => array(
		'type' => 'toggle',
		'default' => false,
		'group' => __( 'Information form', 'yalla-exams' ),
		'label' => __( 'Display form fields with labels', 'yalla-exams' ),
		'owner' => 'WP3',
	),
);
