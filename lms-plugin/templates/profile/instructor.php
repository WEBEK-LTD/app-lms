<?php
/**
 * An instructor's public page (/instructor/<name>/), in Settings › Design ›
 * Instructor Public Profile Layout: Modern, Minimal or Classic.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Profiles;
use YallaLMS\Courses\Instructors;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Learning;

defined( 'ABSPATH' ) || exit;

$yl_uid     = (int) get_query_var( 'yl_profile_user' );
$yl_p       = Profiles::person( $yl_uid );
$yl_st      = Instructors::stats( $yl_uid );
$yl_courses = Profiles::published_courses( $yl_uid );
$yl_layout  = Profiles::layout( 'instructor' );
$yl_list    = Profiles::ensure_page();
Learning::assets();
Learning::page_open();

$yl_stats        = function () use ( $yl_st, $yl_courses ) {
	echo '<ul class="ylp-stats">';
	echo '<li><b>' . esc_html( number_format_i18n( count( $yl_courses ) ) ) . '</b><span>' . esc_html( _n( 'Course', 'Courses', count( $yl_courses ), 'yalla-lms' ) ) . '</span></li>';
	echo '<li><b>' . esc_html( number_format_i18n( $yl_st['students'] ) ) . '</b><span>' . esc_html( _n( 'Student', 'Students', $yl_st['students'], 'yalla-lms' ) ) . '</span></li>';
	if ( $yl_st['reviews'] ) {
		echo '<li><b>' . esc_html( number_format_i18n( $yl_st['rating'], 1 ) ) . '</b><span>' . esc_html( sprintf( /* translators: %s: number of reviews */ _n( 'Rating · %s review', 'Rating · %s reviews', $yl_st['reviews'], 'yalla-lms' ), number_format_i18n( $yl_st['reviews'] ) ) ) . '</span></li>';
	}
	echo '</ul>';
};
$yl_links        = function () use ( $yl_p ) {
	if ( ! $yl_p['links'] ) {
		return;
	}
	echo '<ul class="ylp-links">';
	foreach ( $yl_p['links'] as $yl_k => $yl_l ) {
		echo '<li><a href="' . esc_url( $yl_l[1] ) . '" target="_blank" rel="noopener me nofollow">' . UI::icon( 'website' === $yl_k ? 'globe' : 'link', 15 ) . esc_html( $yl_l[0] ) . '</a></li>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
	}
	echo '</ul>';
};
$yl_bio          = function () use ( $yl_p ) {
	if ( '' !== trim( $yl_p['bio'] ) ) {
		echo '<div class="ylp-bio" dir="auto">' . wp_kses_post( wpautop( $yl_p['bio'] ) ) . '</div>';
	}
};
$yl_courses_html = function () use ( $yl_courses, $yl_p, $yl_layout ) {
	echo '<section class="ylp-sec"><h2>' . esc_html( sprintf( /* translators: %s: instructor name */ __( 'Courses by %s', 'yalla-lms' ), $yl_p['name'] ) ) . '</h2>';
	if ( ! $yl_courses ) {
		echo '<p class="ylp-empty">' . esc_html__( 'No published courses yet.', 'yalla-lms' ) . '</p></section>';
		return;
	}
	if ( 'minimal' === $yl_layout ) {
		echo '<ul class="ylp-list">';
		foreach ( $yl_courses as $yl_c ) {
			$yl_s = Curriculum::stats( $yl_c );
			echo '<li><a href="' . esc_url( get_permalink( $yl_c ) ) . '"><span>' . esc_html( get_the_title( $yl_c ) ) . '</span><small>' . esc_html( sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $yl_s['lessons'], 'yalla-lms' ), $yl_s['lessons'] ) ) . '</small></a></li>';
		}
		echo '</ul></section>';
		return;
	}
	echo '<div class="ylp-grid">';
	foreach ( $yl_courses as $yl_c ) {
		$yl_s   = Curriculum::stats( $yl_c );
		$yl_img = get_the_post_thumbnail_url( $yl_c, 'medium_large' );
		echo '<a class="ylp-card" href="' . esc_url( get_permalink( $yl_c ) ) . '"><span class="ylp-card-img">' . ( $yl_img ? '<img src="' . esc_url( $yl_img ) . '" alt="" loading="lazy">' : UI::icon( 'book-open', 26 ) ) . '</span><span class="ylp-card-in"><b>' . esc_html( get_the_title( $yl_c ) ) . '</b><small>' . esc_html( sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $yl_s['lessons'], 'yalla-lms' ), $yl_s['lessons'] ) . ' · ' . sprintf( /* translators: %s: students */ _n( '%s student', '%s students', \YallaLMS\Courses\Course::student_count( $yl_c ), 'yalla-lms' ), number_format_i18n( \YallaLMS\Courses\Course::student_count( $yl_c ) ) ) ) . '</small></span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above; static SVG.
	}
	echo '</div></section>';
};
$yl_head         = '' !== $yl_p['headline'] ? $yl_p['headline'] : __( 'Instructor', 'yalla-lms' );
?>
<main id="main" class="yl-course ylp ylp-<?php echo esc_attr( $yl_layout ); ?>">
<?php if ( 'modern' === $yl_layout ) : ?>
	<div class="ylp-band"><div class="yl-cwrap ylp-band-in">
		<?php echo Profiles::avatar( $yl_p ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
		<div>
			<p class="ylp-eb"><?php esc_html_e( 'Instructor', 'yalla-lms' ); ?></p>
			<h1><?php echo esc_html( $yl_p['name'] ); ?></h1>
			<p class="ylp-head" dir="auto"><?php echo esc_html( $yl_head ); ?></p>
			<?php $yl_stats(); ?>
			<?php $yl_links(); ?>
		</div>
	</div></div>
	<div class="yl-cwrap">
		<?php if ( '' !== trim( $yl_p['bio'] ) ) : ?>
		<section class="ylp-sec"><h2><?php echo esc_html( sprintf( /* translators: %s: name */ __( 'About %s', 'yalla-lms' ), $yl_p['name'] ) ); ?></h2><?php $yl_bio(); ?></section>
		<?php endif; ?>
		<?php $yl_courses_html(); ?>
	</div>
<?php elseif ( 'minimal' === $yl_layout ) : ?>
	<div class="yl-cwrap"><div class="ylp-one">
		<?php echo Profiles::avatar( $yl_p ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
		<h1><?php echo esc_html( $yl_p['name'] ); ?></h1>
		<p class="ylp-head" dir="auto"><?php echo esc_html( $yl_head ); ?></p>
		<?php $yl_stats(); ?>
		<?php $yl_links(); ?>
		<?php $yl_bio(); ?>
		<?php $yl_courses_html(); ?>
	</div></div>
<?php else : ?>
	<div class="yl-cwrap ylp-cols">
		<aside class="ylp-side">
			<?php echo Profiles::avatar( $yl_p ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
			<h1><?php echo esc_html( $yl_p['name'] ); ?></h1>
			<p class="ylp-head" dir="auto"><?php echo esc_html( $yl_head ); ?></p>
			<?php $yl_stats(); ?>
			<?php $yl_links(); ?>
		</aside>
		<div class="ylp-main">
			<?php if ( '' !== trim( $yl_p['bio'] ) ) : ?>
			<section class="ylp-sec"><h2><?php esc_html_e( 'About', 'yalla-lms' ); ?></h2><?php $yl_bio(); ?></section>
			<?php endif; ?>
			<?php $yl_courses_html(); ?>
		</div>
	</div>
<?php endif; ?>
<?php if ( $yl_list && 'publish' === get_post_status( $yl_list ) ) : ?>
	<div class="yl-cwrap ylp-sec"><a href="<?php echo esc_url( get_permalink( $yl_list ) ); ?>"><?php esc_html_e( 'All instructors', 'yalla-lms' ); ?></a></div>
<?php endif; ?>
</main>
<?php
Learning::page_close();
