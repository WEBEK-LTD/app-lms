<?php
/**
 * Pattern: a topic with questions (for the Questions page template).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_topics = yalla_theme_starter_faq();

return array(
	'title'       => __( 'Yalla: questions topic', 'yalla' ),
	'categories'  => array( 'yalla' ),
	'description' => __( 'A heading for the topic and a Details block per question.', 'yalla' ),
	'content'     => yalla_theme_starter_faq_blocks( array( end( $yalla_topics ) ) ),
);
