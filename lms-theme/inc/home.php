<?php
/**
 * Front page sections: the registry, their order and the Customizer copy.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Sections the front page can show, in default order.
 *
 * @return array<string,string> key => label.
 */
function yalla_theme_home_registry() {
	return array(
		'hero'         => __( 'Hero with stats', 'yalla' ),
		'paths'        => __( 'Learning paths', 'yalla' ),
		'courses'      => __( 'Popular courses', 'yalla' ),
		'why'          => __( 'Why us', 'yalla' ),
		'instructors'  => __( 'Instructors', 'yalla' ),
		'shop'         => __( 'From the shop', 'yalla' ),
		'testimonials' => __( 'Testimonials', 'yalla' ),
		'journal'      => __( 'From the journal', 'yalla' ),
		'faq'          => __( 'Questions', 'yalla' ),
		'app'          => __( 'App download', 'yalla' ),
		'newsletter'   => __( 'Newsletter', 'yalla' ),
	);
}

/**
 * Sections off by default.
 *
 * @return string[]
 */
function yalla_theme_home_off() {
	return array( 'app', 'newsletter' );
}

/**
 * Enabled sections in their order.
 *
 * @return string[]
 */
function yalla_theme_home_sections() {
	$reg = yalla_theme_home_registry();
	$out = array();
	$i   = 0;
	foreach ( array_keys( $reg ) as $key ) {
		++$i;
		if ( ! get_theme_mod( 'yalla_home_' . $key, ! in_array( $key, yalla_theme_home_off(), true ) ) ) {
			continue;
		}
		$out[ $key ] = (int) get_theme_mod( 'yalla_home_' . $key . '_order', $i ) * 100 + $i;
	}
	asort( $out );
	/**
	 * Front page sections, in order.
	 *
	 * @param string[] $keys Section keys.
	 */
	return (array) apply_filters( 'yalla_theme_home_sections', array_keys( $out ) );
}

/**
 * A copy field with its default.
 *
 * @param string $key Field key.
 * @return string
 */
function yalla_theme_copy( $key ) {
	$defaults = yalla_theme_copy_defaults();
	$value    = get_theme_mod( 'yalla_' . $key, null );
	if ( null === $value ) {
		$value = isset( $defaults[ $key ] ) ? $defaults[ $key ] : '';
	}
	return (string) $value;
}

/**
 * Default front page copy (neutral; every field is editable in the Customizer).
 *
 * @return array<string,string>
 */
function yalla_theme_copy_defaults() {
	$noir = 'noir' === yalla_theme_base_style();
	return array(
		'hero_chip_tag'        => $noir ? '' : __( 'New', 'yalla' ),
		'hero_chip'            => __( 'A new cohort is now enrolling', 'yalla' ),
		'hero_title'           => $noir ? __( 'The school that fits in your evenings.', 'yalla' ) : __( 'Learn from people who {do the work.}', 'yalla' ),
		'hero_lead'            => __( 'Practical courses taught by people who practise what they teach. Real projects, timed exams and certificates anyone can verify.', 'yalla' ),
		'hero_btn1'            => __( 'Explore courses', 'yalla' ),
		'hero_btn1_url'        => '',
		'hero_btn2'            => __( 'Watch a free lesson', 'yalla' ),
		'hero_btn2_url'        => '',
		'paths_eyebrow'        => __( 'Learning paths', 'yalla' ),
		'paths_title'          => $noir ? __( 'Start with a path', 'yalla' ) : __( 'One goal. {Clear steps.}', 'yalla' ),
		'paths_lead'           => __( 'Curated sequences of courses with one final exam and one certificate.', 'yalla' ),
		'courses_eyebrow'      => __( 'Courses', 'yalla' ),
		'courses_title'        => $noir ? __( 'Popular this month', 'yalla' ) : __( 'Start with a {single course.}', 'yalla' ),
		'why_eyebrow'          => __( 'Why us', 'yalla' ),
		'why_title'            => $noir ? __( 'Learning that holds up', 'yalla' ) : __( 'Taught the way it’s {practised.}', 'yalla' ),
		'why_lead'             => $noir ? __( 'Everything a serious academy needs, in one place.', 'yalla' ) : '',
		'instructors_eyebrow'  => __( 'Instructors', 'yalla' ),
		'instructors_title'    => __( 'Learn from people {who build.}', 'yalla' ),
		'shop_eyebrow'         => __( 'Shop', 'yalla' ),
		'shop_title'           => __( 'From the shop', 'yalla' ),
		'shop_lead'            => __( 'Books, kits and gift cards for your courses.', 'yalla' ),
		'testimonials_eyebrow' => __( 'Students', 'yalla' ),
		'testimonials_title'   => $noir ? __( 'What students say', 'yalla' ) : __( 'Our graduates {say it best.}', 'yalla' ),
		'journal_eyebrow'      => __( 'Journal', 'yalla' ),
		'journal_title'        => __( 'Notes from {the studio.}', 'yalla' ),
		'faq_eyebrow'          => __( 'Questions', 'yalla' ),
		'faq_title'            => __( 'Before you {enrol.}', 'yalla' ),
		'app_title'            => __( 'Keep learning {on your phone.}', 'yalla' ),
		'app_lead'             => __( 'Download lessons, get reminders before live classes and pick up where you stopped.', 'yalla' ),
		'newsletter_title'     => __( 'One good idea, {every week.}', 'yalla' ),
		'newsletter_lead'      => __( 'A short email with one essay, one exercise and early access to new cohorts.', 'yalla' ),
		'cta_title'            => __( 'Skills are learned {by doing.}', 'yalla' ),
		'cta_btn1'             => __( 'Start a course', 'yalla' ),
		'cta_btn2'             => __( 'Talk to an advisor', 'yalla' ),
		'cta_btn2_url'         => '',
		'footer_about'         => __( 'Online courses, live classes and exams with certificates you can verify.', 'yalla' ),
	);
}

/**
 * Hero numbers: real counts unless the Customizer sets text.
 *
 * @return array<int,array{0:string,1:string}>
 */
function yalla_theme_hero_stats() {
	$n   = yalla_theme_numbers();
	$out = array();
	if ( $n['courses'] ) {
		$out[] = array( yalla_theme_num( $n['courses'] ), _n( 'Course', 'Courses', $n['courses'], 'yalla' ) );
	}
	if ( $n['students'] ) {
		$out[] = array( yalla_theme_short_num( $n['students'] ), _n( 'Student', 'Students', $n['students'], 'yalla' ) );
	}
	if ( $n['reviews'] ) {
		/* translators: %s: number of reviews */
		$out[] = array( yalla_theme_num( $n['rating'], 1 ) . ' / 5', sprintf( _n( 'From %s review', 'From %s reviews', $n['reviews'], 'yalla' ), yalla_theme_num( $n['reviews'] ) ) );
	}
	if ( $n['free'] && count( $out ) < 4 ) {
		$out[] = array( yalla_theme_num( $n['free'] ), _n( 'Free lesson', 'Free lessons', $n['free'], 'yalla' ) );
	}
	for ( $i = 1; $i <= 4; $i++ ) {
		$v = trim( (string) get_theme_mod( 'yalla_stat' . $i . '_value', '' ) );
		$l = trim( (string) get_theme_mod( 'yalla_stat' . $i . '_label', '' ) );
		if ( '' !== $v ) {
			$out[ $i - 1 ] = array( $v, $l );
		}
	}
	ksort( $out );
	return array_slice( array_values( $out ), 0, 4 );
}

/**
 * Renders one home section.
 *
 * @param string $key Section key.
 */
function yalla_theme_home_section( $key ) {
	if ( 'hero' === $key || ! array_key_exists( $key, yalla_theme_home_registry() ) ) {
		return;
	}
	get_template_part( 'template-parts/home/' . $key );
}

/**
 * Does the front page show the editor content instead of the sections?
 *
 * @return bool
 */
function yalla_theme_home_uses_content() {
	if ( 'page' !== get_option( 'show_on_front' ) ) {
		return false;
	}
	$id = (int) get_option( 'page_on_front' );
	if ( ! $id ) {
		return false;
	}
	if ( yalla_theme_is_elementor_page( $id ) || ( function_exists( 'yalla_editor_shows' ) && yalla_editor_shows( $id ) ) ) {
		return true;
	}
	return 'content' === get_theme_mod( 'yalla_home_mode', 'sections' );
}

/**
 * Is this page built with Elementor (and Elementor is running)?
 *
 * @param int $id Post id.
 * @return bool
 */
function yalla_theme_is_elementor_page( $id ) {
	return $id && did_action( 'elementor/loaded' ) && 'builder' === get_post_meta( (int) $id, '_elementor_edit_mode', true );
}

/**
 * The hero image: the Customizer's, else the cover of a popular course.
 *
 * @return int Attachment or course id (0 for none).
 */
function yalla_theme_hero_media() {
	$media = (int) get_theme_mod( 'yalla_hero_image', 0 );
	if ( ! $media ) {
		foreach ( yalla_theme_popular_courses( 4 ) as $cid ) {
			if ( has_post_thumbnail( $cid ) ) {
				$media = (int) $cid;
				break;
			}
		}
	}
	return $media;
}

/**
 * The picture spot of the front page when it has no image yet (a fresh site):
 * a flat tone block with a composition of the theme's own icons, instead of an
 * empty panel.
 *
 * @param string $tone Tone class of the block (t1 for the hero, t2 for Why us).
 * @return string HTML.
 */
function yalla_theme_tone_art( $tone = 't1' ) {
	// Three by three; the plain tiles sit under the floating notes (the hero's two corners, Why us's lower left).
	$tiles = 't2' === $tone ? array(
		array( 'school', 'is-wide' ),
		array( 'award', 'is-brand' ),
		array( 'exam', '' ),
		array( 'route', '' ),
		array( 'play-circle', 'is-tall is-light' ),
		array( '', 'is-wide' ),
	) : array(
		array( '', '' ),
		array( 'award', 'is-brand' ),
		array( 'play-circle', 'is-tall is-light' ),
		array( 'school', 'is-wide' ),
		array( 'exam', '' ),
		array( 'route', '' ),
		array( '', '' ),
	);
	$out   = '';
	foreach ( $tiles as $t ) {
		$out .= '<span class="' . esc_attr( trim( 'yl-art-t ' . $t[1] ) ) . '">' . ( $t[0] ? yalla_theme_icon( $t[0], 44 ) : '' ) . '</span>';
	}
	return '<div class="yl-media yl-tone ' . esc_attr( sanitize_html_class( $tone ) ) . ' yl-art" aria-hidden="true">' . $out . '</div>';
}

/**
 * The feature tiles of the "Why us" section.
 *
 * @param bool $bento The Noir bento (five tiles) rather than the Academy pair.
 * @return array<int,array{0:string,1:string,2:string}> Icon key, title and text.
 */
function yalla_theme_why_items( $bento ) {
	if ( ! $bento ) {
		return array(
			array( 'users', __( 'Taught by working professionals', 'yalla' ), __( 'Instructors who still practise what they teach, every week.', 'yalla' ) ),
			array( 'exam', __( 'Exams that mean something', 'yalla' ), __( 'Timed exams and certificates anyone can verify online.', 'yalla' ) ),
		);
	}
	return array(
		array( 'exam', __( 'Real exams, not quizzes', 'yalla' ), __( 'Timed exams with question banks, many question types, negative marking and instant results.', 'yalla' ) ),
		array( 'award', __( 'Verified certificates', 'yalla' ), __( 'Every certificate has an ID anyone can check online.', 'yalla' ) ),
		array( 'video', __( 'Live classes', 'yalla' ), __( 'Scheduled sessions with reminders before they start.', 'yalla' ) ),
		array( 'shield', __( 'Protected content', 'yalla' ), __( 'Videos and files carry each student’s mark.', 'yalla' ) ),
		array( 'smartphone', __( 'Learn on your phone', 'yalla' ), __( 'Pick up where you stopped, on any device.', 'yalla' ) ),
	);
}
