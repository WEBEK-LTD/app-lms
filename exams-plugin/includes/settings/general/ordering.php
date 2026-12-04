<?php
/**
 * General settings, tab Ordering.
 *
 * Generated from the inventory, then edited by hand: key => field. See
 * CONTRACT.md (settings registry) for the field format.
 *
 * @package YallaExams
 */

defined( 'ABSPATH' ) || exit;

return array(
	'result_page_order' => array(
		'type' => 'order',
		'default' => array(),
		'group' => __( 'Result page', 'yalla-exams' ),
		'label' => __( 'Result page order', 'yalla-exams' ),
		'options' => array(
			'Score and pass/fail' => __( 'Score and pass/fail', 'yalla-exams' ),
			'Result message' => __( 'Result message', 'yalla-exams' ),
			'Interval message' => __( 'Interval message', 'yalla-exams' ),
			'Certificate' => __( 'Certificate', 'yalla-exams' ),
			'Answer review' => __( 'Answer review', 'yalla-exams' ),
			'Average score' => __( 'Average score', 'yalla-exams' ),
			'Leaderboard' => __( 'Leaderboard', 'yalla-exams' ),
			'Rating form' => __( 'Rating form', 'yalla-exams' ),
			'Share buttons' => __( 'Share buttons', 'yalla-exams' ),
			'Buttons (retake, exit)' => __( 'Buttons (retake, exit)', 'yalla-exams' ),
		),
		'owner' => 'WP4',
	),
	'buttons_order' => array(
		'type' => 'order',
		'default' => array(),
		'group' => __( 'Result page', 'yalla-exams' ),
		'label' => __( 'Buttons order', 'yalla-exams' ),
		'options' => array(
			'Retake' => __( 'Retake', 'yalla-exams' ),
			'Exit' => __( 'Exit', 'yalla-exams' ),
			'See answers' => __( 'See answers', 'yalla-exams' ),
			'Certificate' => __( 'Certificate', 'yalla-exams' ),
		),
		'owner' => 'WP4',
	),
);
