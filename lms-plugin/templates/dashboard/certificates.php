<?php
/**
 * Certificates.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Certificates;

defined( 'ABSPATH' ) || exit;

$certs = Certificates::for_user( $user->ID );
?>
<div class="yd-head"><h1><?php esc_html_e( 'Certificates', 'yalla-lms' ); ?></h1></div>
<?php if ( ! $certs ) : ?>
<div class="yd-blank"><b><?php esc_html_e( 'No certificates yet', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'Complete a course, or pass an exam that gives one, to earn a certificate. Each one has a link anyone can verify.', 'yalla-lms' ); ?></p></div>
<?php else : ?>
<div class="yd-certs">
	<?php foreach ( $certs as $c ) : ?>
	<a class="yd-cert" href="<?php echo esc_url( Certificates::url( $c['code'] ) ); ?>">
	<span class="yd-cert-ic"><?php UI::e_icon( 'award', 26 ); ?></span>
	<b><?php echo esc_html( get_the_title( (int) $c['course_id'] ) ); ?></b>
	<small><?php echo esc_html( ( Certificates::is_exam( $c ) ? __( 'Exam', 'yalla-lms' ) : __( 'Course', 'yalla-lms' ) ) . ' · ' . wp_date( 'j F Y', strtotime( $c['issued_at'] . ' UTC' ) ) . ' · ' . $c['code'] ); ?></small>
	<span class="yd-cert-go"><?php esc_html_e( 'View and download', 'yalla-lms' ); ?> <?php UI::e_icon( 'arrow-right', 15, 'yl-dir' ); ?></span>
	</a>
<?php endforeach; ?>
</div>
<?php endif; ?>
