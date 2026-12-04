<?php
/**
 * General settings, tab Texts.
 *
 * Generated from the inventory, then edited by hand: key => field. See
 * CONTRACT.md (settings registry) for the field format.
 *
 * @package YallaExams
 */

defined( 'ABSPATH' ) || exit;

return array(
	'button_texts' => array(
		'type' => 'table',
		'default' => array(),
		'group' => __( 'Buttons', 'yalla-exams' ),
		'label' => __( 'Button texts', 'yalla-exams' ),
		'help' => __( 'Your own words for the exam buttons. Leave a box empty to use the standard text in the student’s language.', 'yalla-exams' ),
		'rows' => array( array( 'Start', '', '', '' ), array( 'Resume', '', '', '' ), array( 'Next', '', '', '' ), array( 'Previous', '', '', '' ), array( 'Finish', '', '', '' ), array( 'Check answer', '', '', '' ), array( 'See result', '', '', '' ), array( 'Review', '', '', '' ), array( 'Restart', '', '', '' ), array( 'Continue course', '', '', '' ), array( 'Clear', '', '', '' ), array( 'Exit', '', '', '' ), array( 'Load more', '', '', '' ), array( 'Send feedback', '', '', '' ), array( 'Sign in', '', '', '' ), array( 'Next exam', '', '', '' ), array( 'Save', '', '', '' ) ),
		'cols' => array( 'Button', 'English', 'Arabic', 'Turkish' ),
		'fixed' => true,
		'owner' => 'WP3',
	),
	'text_wrong_shortcode' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Messages', 'yalla-exams' ),
		'label' => __( 'Exam not found', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_enter_password' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Messages', 'yalla-exams' ),
		'label' => __( 'Asking for the password', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_wrong_password' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Messages', 'yalla-exams' ),
		'label' => __( 'Wrong password', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_no_results' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Messages', 'yalla-exams' ),
		'label' => __( 'No results yet', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_not_answered' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Messages', 'yalla-exams' ),
		'label' => __( 'Question not answered', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_finish_confirm' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Messages', 'yalla-exams' ),
		'label' => __( 'Asking before finishing', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_dropdown_placeholder' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Messages', 'yalla-exams' ),
		'label' => __( 'Dropdown placeholder', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_no_more_reviews' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Messages', 'yalla-exams' ),
		'label' => __( 'No more reviews', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_check_hint' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Messages', 'yalla-exams' ),
		'label' => __( 'Check button hint', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_correct_answer' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Words in result emails', 'yalla-exams' ),
		'label' => __( 'Correct answer', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_user_answer' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Words in result emails', 'yalla-exams' ),
		'label' => __( 'Your answer', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_answer_message' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Words in result emails', 'yalla-exams' ),
		'label' => __( 'Answer note', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_passed' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Words in result emails', 'yalla-exams' ),
		'label' => __( 'Passed', 'yalla-exams' ),
		'owner' => 'WP3',
	),
	'text_failed' => array(
		'type' => 'text',
		'default' => '',
		'group' => __( 'Words in result emails', 'yalla-exams' ),
		'label' => __( 'Not passed', 'yalla-exams' ),
		'owner' => 'WP3',
	),
);
