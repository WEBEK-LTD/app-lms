<?php
/**
 * General settings, tab Extra shortcodes.
 *
 * Generated from the inventory, then edited by hand: key => field. See
 * CONTRACT.md (settings registry) for the field format.
 *
 * @package YallaExams
 */

defined( 'ABSPATH' ) || exit;

return array(
	'best_score_mode' => array(
		'type' => 'seg',
		'default' => 'percent',
		'group' => __( 'Best score', 'yalla-exams' ),
		'label' => __( 'Shown as', 'yalla-exams' ),
		'options' => array(
			'percent' => __( 'Percent', 'yalla-exams' ),
			'points' => __( 'Points', 'yalla-exams' ),
		),
		'owner' => 'WP5',
	),
	'verify_page' => array(
		'type' => 'page',
		'default' => 0,
		'group' => __( 'Certificate check', 'yalla-exams' ),
		'label' => __( 'Certificate check page', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'builder_main_color' => array(
		'type' => 'color',
		'default' => '',
		'group' => __( 'Build your exam', 'yalla-exams' ),
		'label' => __( 'Main colour', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'builder_second_color' => array(
		'type' => 'color',
		'default' => '',
		'group' => __( 'Build your exam', 'yalla-exams' ),
		'label' => __( 'Second colour', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'builder_time_choices' => array(
		'type' => 'text',
		'default' => '30,60,0',
		'group' => __( 'Build your exam', 'yalla-exams' ),
		'label' => __( 'Time choices in minutes', 'yalla-exams' ),
		'help' => __( 'Comma separated. 0 means no limit.', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'requests_auto_approve' => array(
		'type' => 'toggle',
		'default' => false,
		'group' => __( 'Front-end requests', 'yalla-exams' ),
		'label' => __( 'Approve requests automatically', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'requests_email_admin' => array(
		'type' => 'toggle',
		'default' => true,
		'group' => __( 'Front-end requests', 'yalla-exams' ),
		'label' => __( 'Email the admin about new requests', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'dashboard_scope' => array(
		'type' => 'seg',
		'default' => 'mine',
		'group' => __( 'Student dashboard', 'yalla-exams' ),
		'label' => __( 'Shows exams of', 'yalla-exams' ),
		'options' => array(
			'mine' => __( 'The signed-in student', 'yalla-exams' ),
			'all' => __( 'Every student', 'yalla-exams' ),
		),
		'owner' => 'WP5',
	),
	'dashboard_columns' => array(
		'type' => 'order',
		'default' => array(),
		'group' => __( 'Student dashboard', 'yalla-exams' ),
		'label' => __( 'Results columns', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'dashboard_exam_columns' => array(
		'type' => 'order',
		'default' => array(),
		'group' => __( 'Student dashboard', 'yalla-exams' ),
		'label' => __( 'Per-exam columns', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'forms_background' => array(
		'type' => 'color',
		'default' => '',
		'group' => __( 'Sign-in and sign-up forms', 'yalla-exams' ),
		'label' => __( 'Background', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'forms_main_color' => array(
		'type' => 'color',
		'default' => '',
		'group' => __( 'Sign-in and sign-up forms', 'yalla-exams' ),
		'label' => __( 'Main colour', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'forms_text_color' => array(
		'type' => 'color',
		'default' => '',
		'group' => __( 'Sign-in and sign-up forms', 'yalla-exams' ),
		'label' => __( 'Text colour', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'forms_width' => array(
		'type' => 'number',
		'default' => 0,
		'group' => __( 'Sign-in and sign-up forms', 'yalla-exams' ),
		'label' => __( 'Width', 'yalla-exams' ),
		'min' => 0,
		'unit' => 'px',
		'owner' => 'WP5',
	),
	'forms_login_redirect' => array(
		'type' => 'url',
		'default' => '',
		'group' => __( 'Sign-in and sign-up forms', 'yalla-exams' ),
		'label' => __( 'After signing in, go to', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'forms_signup_redirect' => array(
		'type' => 'url',
		'default' => '',
		'group' => __( 'Sign-in and sign-up forms', 'yalla-exams' ),
		'label' => __( 'After signing up, go to', 'yalla-exams' ),
		'owner' => 'WP5',
	),
	'forms_required' => array(
		'type' => 'checks',
		'default' => array( 'Email', 'Password' ),
		'group' => __( 'Sign-in and sign-up forms', 'yalla-exams' ),
		'label' => __( 'Required on sign-up', 'yalla-exams' ),
		'options' => array(
			'First name' => __( 'First name', 'yalla-exams' ),
			'Last name' => __( 'Last name', 'yalla-exams' ),
			'User name' => __( 'User name', 'yalla-exams' ),
			'Email' => __( 'Email', 'yalla-exams' ),
			'Password' => __( 'Password', 'yalla-exams' ),
		),
		'owner' => 'WP5',
	),
);
