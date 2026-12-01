<?php
/**
 * Quick links for empty searches and the 404 page.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_links = array();
if ( yalla_theme_courses_url() ) {
	$yalla_n       = yalla_theme_numbers();
	$yalla_links[] = array( 'school', __( 'All courses', 'yalla' ), sprintf( /* translators: %d: courses */ _n( '%d course to browse', '%d courses to browse', $yalla_n['courses'], 'yalla' ), $yalla_n['courses'] ), yalla_theme_courses_url(), __( 'Browse', 'yalla' ) );
}
$yalla_free = yalla_theme_template_url( 'page-templates/free-lessons.php' );
if ( $yalla_free ) {
	$yalla_links[] = array( 'play-circle', __( 'Free lessons', 'yalla' ), __( 'Lessons you can watch without an account', 'yalla' ), $yalla_free, __( 'Watch', 'yalla' ) );
}
if ( yalla_theme_lms() ) {
	$yalla_links[] = array( 'dashboard', __( 'My dashboard', 'yalla' ), __( 'Your courses, certificates and orders', 'yalla' ), yalla_theme_account_url(), __( 'Open', 'yalla' ) );
}
$yalla_contact = yalla_theme_template_url( 'page-templates/contact.php' );
if ( $yalla_contact ) {
	$yalla_links[] = array( 'support', __( 'Contact us', 'yalla' ), __( 'Questions about a course or a payment', 'yalla' ), $yalla_contact, __( 'Get help', 'yalla' ) );
}
if ( ! $yalla_links ) {
	return;
}
?>
<section class="yl-quick" aria-label="<?php echo esc_attr( $args['title'] ); ?>">
	<?php if ( ! empty( $args['title'] ) ) : ?>
	<h2 class="yl-h4"><?php echo esc_html( $args['title'] ); ?></h2>
	<?php endif; ?>
	<div class="yl-grid g4">
		<?php foreach ( $yalla_links as $yalla_l ) : ?>
		<a class="yl-quick-c yl-card" href="<?php echo esc_url( $yalla_l[3] ); ?>"><span class="yl-ib"><?php yalla_theme_e_icon( $yalla_l[0], 18 ); ?></span><b><?php echo esc_html( $yalla_l[1] ); ?></b><span class="yl-mut yl-sm"><?php echo esc_html( $yalla_l[2] ); ?></span><span class="yl-brand-t yl-sm"><?php echo esc_html( $yalla_l[4] ); ?><?php yalla_theme_e_icon( 'arrow-right', 14, 'yl-flip' ); ?></span></a>
		<?php endforeach; ?>
	</div>
</section>
