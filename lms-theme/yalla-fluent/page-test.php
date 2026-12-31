<?php
/**
 * Fluent page: the placement test. The page's own content comes first when it has any (an exam of Yalla Exams, for example); else the look's full test.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
$yalla_own = '' !== trim( get_the_content() );
get_header(
	null,
	array(
		'head'    => 'page',
		'crumbs'  => array( array( get_the_title(), '' ) ),
		'eyebrow' => yalla_fl_opt( 'test_eb' ),
		'title'   => get_the_title(),
		'lead'    => has_excerpt() || $yalla_own ? ( has_excerpt() ? get_the_excerpt() : '' ) : __( 'Short questions from A1 to C2. They get harder as you go, and the test stops by itself when it finds your level.', 'yalla' ),
	)
);
echo '<section class="fl-sec fl-testpage"><div class="fl-wrap">';
if ( $yalla_own ) {
	echo '<div class="yl-prose yl-entry fl-entry">';
	the_content();
	echo '</div>';
} else {
	yalla_fl_quiz( 'test_full', yalla_fl_url( '', 'courses' ) );
}
echo '</div></section>';
yalla_fl_part( 'levels' );
get_footer();
