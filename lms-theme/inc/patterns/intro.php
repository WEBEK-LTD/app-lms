<?php
/**
 * Pattern: page introduction with a small heading, a headline, a lead and two buttons.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_free = yalla_theme_template_url( 'page-templates/free-lessons.php' );
$yalla_free = $yalla_free ? $yalla_free : add_query_arg( 'pagename', 'free-lessons', home_url( '/' ) );

return array(
	'title'      => __( 'Yalla: page introduction', 'yalla' ),
	'categories' => array( 'yalla' ),
	'content'    => '<!-- wp:group {"align":"full","layout":{"type":"constrained"}} --><div class="wp-block-group alignfull"><!-- wp:paragraph {"className":"yl-eb"} --><p class="yl-eb">' . esc_html__( 'Courses', 'yalla' ) . '</p><!-- /wp:paragraph --><!-- wp:heading {"level":1} --><h1 class="wp-block-heading">' . esc_html__( 'Learn from people who do the work.', 'yalla' ) . '</h1><!-- /wp:heading --><!-- wp:paragraph {"className":"yl-lead"} --><p class="yl-lead">' . esc_html__( 'Practical courses taught by people who practise what they teach. Real projects, timed exams and certificates anyone can verify.', 'yalla' ) . '</p><!-- /wp:paragraph --><!-- wp:buttons --><div class="wp-block-buttons"><!-- wp:button --><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="' . esc_url( yalla_theme_courses_url() ) . '">' . esc_html__( 'Explore courses', 'yalla' ) . '</a></div><!-- /wp:button --><!-- wp:button {"className":"is-style-outline"} --><div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="' . esc_url( $yalla_free ) . '">' . esc_html__( 'Watch a free lesson', 'yalla' ) . '</a></div><!-- /wp:button --></div><!-- /wp:buttons --></div><!-- /wp:group -->',
);
