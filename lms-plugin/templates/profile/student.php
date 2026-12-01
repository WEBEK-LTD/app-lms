<?php
/**
 * A student's public page (/student/<name>/): completed courses and
 * certificates, for students who turned "Public profile" on. Layout from
 * Settings › Design › Student Public Profile Layout.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Profiles;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Certificates;
use YallaLMS\Courses\Learning;

defined( 'ABSPATH' ) || exit;

$yl_uid    = (int) get_query_var( 'yl_profile_user' );
$yl_p      = Profiles::person( $yl_uid );
$yl_layout = Profiles::layout( 'student' );
$yl_done   = array_values(
	array_filter(
		Enrolments::courses_of( $yl_uid, 'completed' ),
		function ( $c ) {
			return 'publish' === get_post_status( $c );
		}
	)
);
$yl_certs  = array_values(
	array_filter(
		Certificates::for_user( $yl_uid ),
		function ( $c ) {
			return 'publish' === get_post_status( (int) $c['course_id'] );
		}
	)
);
Learning::assets();
Learning::page_open();

$yl_stats = function () use ( $yl_done, $yl_certs, $yl_p ) {
	echo '<ul class="ylp-stats"><li><b>' . esc_html( number_format_i18n( count( $yl_done ) ) ) . '</b><span>' . esc_html( _n( 'Course completed', 'Courses completed', count( $yl_done ), 'yalla-lms' ) ) . '</span></li><li><b>' . esc_html( number_format_i18n( count( $yl_certs ) ) ) . '</b><span>' . esc_html( _n( 'Certificate', 'Certificates', count( $yl_certs ), 'yalla-lms' ) ) . '</span></li>';
	if ( $yl_p['since'] ) {
		echo '<li><b>' . esc_html( wp_date( 'Y', $yl_p['since'] ) ) . '</b><span>' . esc_html__( 'Learning since', 'yalla-lms' ) . '</span></li>';
	}
	echo '</ul>';
};
$yl_body  = function () use ( $yl_done, $yl_certs, $yl_layout ) {
	echo '<section class="ylp-sec"><h2>' . esc_html__( 'Completed courses', 'yalla-lms' ) . '</h2>';
	if ( ! $yl_done ) {
		echo '<p class="ylp-empty">' . esc_html__( 'No completed courses yet.', 'yalla-lms' ) . '</p>';
	} elseif ( 'minimal' === $yl_layout ) {
		echo '<ul class="ylp-list">';
		foreach ( $yl_done as $yl_c ) {
			echo '<li><a href="' . esc_url( get_permalink( $yl_c ) ) . '"><span>' . esc_html( get_the_title( $yl_c ) ) . '</span><small>' . esc_html__( 'Completed', 'yalla-lms' ) . '</small></a></li>';
		}
		echo '</ul>';
	} else {
		echo '<div class="ylp-grid">';
		foreach ( $yl_done as $yl_c ) {
			$yl_img = get_the_post_thumbnail_url( $yl_c, 'medium_large' );
			echo '<a class="ylp-card" href="' . esc_url( get_permalink( $yl_c ) ) . '"><span class="ylp-card-img">' . ( $yl_img ? '<img src="' . esc_url( $yl_img ) . '" alt="" loading="lazy">' : UI::icon( 'book-open', 26 ) ) . '</span><span class="ylp-card-in"><b>' . esc_html( get_the_title( $yl_c ) ) . '</b><small>' . esc_html__( 'Completed', 'yalla-lms' ) . '</small></span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped; static SVG.
		}
		echo '</div>';
	}
	echo '</section><section class="ylp-sec"><h2>' . esc_html__( 'Certificates', 'yalla-lms' ) . '</h2>';
	if ( ! $yl_certs ) {
		echo '<p class="ylp-empty">' . esc_html__( 'No certificates yet.', 'yalla-lms' ) . '</p>';
	} else {
		echo '<ul class="ylp-certs">';
		foreach ( $yl_certs as $yl_ct ) {
			echo '<li><a href="' . esc_url( Certificates::url( $yl_ct['code'] ) ) . '">' . UI::icon( 'award', 20 ) . '<span>' . esc_html( get_the_title( (int) $yl_ct['course_id'] ) ) . '</span><small dir="ltr">' . esc_html( wp_date( 'Y-m-d', strtotime( $yl_ct['issued_at'] . ' UTC' ) ) ) . '</small></a></li>'; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped; static SVG.
		}
		echo '</ul>';
	}
	echo '</section>';
};
?>
<main id="main" class="yl-course ylp ylp-<?php echo esc_attr( $yl_layout ); ?>">
<?php if ( 'modern' === $yl_layout ) : ?>
	<div class="ylp-band"><div class="yl-cwrap ylp-band-in">
		<?php echo Profiles::avatar( $yl_p ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
		<div><p class="ylp-eb"><?php esc_html_e( 'Student', 'yalla-lms' ); ?></p><h1><?php echo esc_html( $yl_p['name'] ); ?></h1><?php $yl_stats(); ?></div>
	</div></div>
	<div class="yl-cwrap"><?php $yl_body(); ?></div>
<?php elseif ( 'minimal' === $yl_layout ) : ?>
	<div class="yl-cwrap"><div class="ylp-one">
		<?php echo Profiles::avatar( $yl_p ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
		<h1><?php echo esc_html( $yl_p['name'] ); ?></h1>
		<?php $yl_stats(); ?>
		<?php $yl_body(); ?>
	</div></div>
<?php else : ?>
	<div class="yl-cwrap ylp-cols">
		<aside class="ylp-side">
			<?php echo Profiles::avatar( $yl_p ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
			<h1><?php echo esc_html( $yl_p['name'] ); ?></h1>
			<p class="ylp-head"><?php esc_html_e( 'Student', 'yalla-lms' ); ?></p>
			<?php $yl_stats(); ?>
		</aside>
		<div class="ylp-main"><?php $yl_body(); ?></div>
	</div>
<?php endif; ?>
</main>
<?php
Learning::page_close();
