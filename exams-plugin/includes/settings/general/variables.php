<?php
/**
 * General settings, tab Message variables.
 *
 * Generated from the inventory, then edited by hand: key => field. See
 * CONTRACT.md (settings registry) for the field format.
 *
 * @package YallaExams
 */

defined( 'ABSPATH' ) || exit;

return array(
	'message_variables' => array(
		'type' => 'note',
		'default' => '',
		'group' => __( 'Message variables', 'yalla-exams' ),
		'label' => __( 'Message variables', 'yalla-exams' ),
		'help' => __( 'Pass, fail and score-range messages, emails and certificates accept variables: {user_name}, {score}, {points}, {pass_score}, {correct_count}, {question_count}, {time_taken}, {certificate_link}, {results_by_category}, {keyword}. More are listed on this tab.', 'yalla-exams' ),
		'owner' => 'WP1',
	),
);
