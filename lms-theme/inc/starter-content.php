<?php
/**
 * Starter text shared by the block patterns (the PHP pages) and the Elementor
 * pages, so both say the same thing in the site's language.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * About: our story.
 *
 * @return array{title:string,paragraphs:string[],quote:string,cite:string}
 */
function yalla_theme_starter_story() {
	$text = array(
		'title'      => __( 'How we started', 'yalla' ),
		'paragraphs' => array(
			__( 'Tell the story of the first class: who taught it, who came, and the one rule you kept since.', 'yalla' ),
			__( 'Then say what changed: online lessons, reviewed projects, exams that hold up.', 'yalla' ),
		),
		'quote'      => __( 'Teach the way it is practised, and check that it was learned.', 'yalla' ),
		'cite'       => __( 'The founders', 'yalla' ),
	);
	/**
	 * Starter text (about: our story), for example a starter template's own words.
	 *
	 * @param array $text Same shape as the default.
	 */
	return (array) apply_filters( 'yalla_theme_starter_story', $text );
}

/**
 * About: values.
 *
 * @return array{title:string,items:array<int,array{0:string,1:string}>}
 */
function yalla_theme_starter_values() {
	$text = array(
		'title' => __( 'What we believe', 'yalla' ),
		'items' => array(
			array( __( 'Make, then talk', 'yalla' ), __( 'Every lesson ends with something you do.', 'yalla' ) ),
			array( __( 'Practitioners teach', 'yalla' ), __( 'Instructors still do the work they teach.', 'yalla' ) ),
			array( __( 'Honest feedback', 'yalla' ), __( 'Specific, written down, and kind.', 'yalla' ) ),
			array( __( 'Certificates that hold', 'yalla' ), __( 'Timed exams and a public verification link.', 'yalla' ) ),
		),
	);
	/**
	 * Starter text (about: values), for example a starter template's own words.
	 *
	 * @param array $text Same shape as the default.
	 */
	return (array) apply_filters( 'yalla_theme_starter_values', $text );
}

/**
 * About: closing call to action.
 *
 * @return array{title:string,text:string,btn1:string,btn2:string}
 */
function yalla_theme_starter_cta() {
	$text = array(
		'title' => __( 'Your first project starts here.', 'yalla' ),
		'text'  => __( 'Try a free lesson from any course, or talk to an advisor about which path fits your goals.', 'yalla' ),
		'btn1'  => __( 'Browse courses', 'yalla' ),
		'btn2'  => __( 'Talk to an advisor', 'yalla' ),
	);
	/**
	 * Starter text (about: closing call to action), for example a starter template's own words.
	 *
	 * @param array $text Same shape as the default.
	 */
	return (array) apply_filters( 'yalla_theme_starter_cta', $text );
}

/**
 * Questions page: topics with their questions.
 *
 * @return array<int,array{title:string,items:array<int,array{0:string,1:string}>}>
 */
function yalla_theme_starter_faq() {
	$text = array(
		array(
			'title' => __( 'Courses', 'yalla' ),
			'items' => array(
				array( __( 'Do I need any experience?', 'yalla' ), __( 'No. Every course starts from the basics and tells you what you need before the first lesson.', 'yalla' ) ),
				array( __( 'How long do I keep access?', 'yalla' ), __( 'Most courses come with lifetime access. The course page shows the exact access period.', 'yalla' ) ),
				array( __( 'Can I watch on my phone?', 'yalla' ), __( 'Yes. Lessons work on any phone, tablet or computer, and pick up where you stopped.', 'yalla' ) ),
			),
		),
		array(
			'title' => __( 'Payments', 'yalla' ),
			'items' => array(
				array( __( 'Which payment methods can I use?', 'yalla' ), __( 'Cards, wallets and the other methods shown at checkout.', 'yalla' ) ),
				array( __( 'Can I pay in instalments?', 'yalla' ), __( 'When the payment provider offers it, you will see it at checkout.', 'yalla' ) ),
			),
		),
	);
	/**
	 * Starter text (questions page: topics with their questions), for example a starter template's own words.
	 *
	 * @param array $text Same shape as the default.
	 */
	return (array) apply_filters( 'yalla_theme_starter_faq', $text );
}

/**
 * Questions as blocks: a Heading per topic and a Details block per question.
 *
 * @param array $topics From yalla_theme_starter_faq().
 * @return string
 */
function yalla_theme_starter_faq_blocks( array $topics ) {
	$out = '';
	foreach ( $topics as $t ) {
		$out .= '<!-- wp:heading --><h2 class="wp-block-heading">' . esc_html( $t['title'] ) . '</h2><!-- /wp:heading -->';
		foreach ( $t['items'] as $q ) {
			$out .= '<!-- wp:details --><details class="wp-block-details"><summary>' . esc_html( $q[0] ) . '</summary><!-- wp:paragraph --><p>' . esc_html( $q[1] ) . '</p><!-- /wp:paragraph --></details><!-- /wp:details -->';
		}
	}
	return $out;
}
