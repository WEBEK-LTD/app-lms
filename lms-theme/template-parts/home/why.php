<?php
/**
 * Front page: why us. Academy pairs a photo with two tiles; Noir draws a
 * bento of the platform's features.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_noir = 'noir' === yalla_theme_style();
$yalla_img  = (int) get_theme_mod( 'yalla_why_image', 0 );
if ( ! $yalla_img ) {
	foreach ( array_reverse( yalla_theme_popular_courses( 4 ) ) as $yalla_cid ) {
		if ( has_post_thumbnail( $yalla_cid ) ) {
			$yalla_img = get_post_thumbnail_id( $yalla_cid );
			break;
		}
	}
}
?>
<section class="yl-sec yl-wrap yl-home-why" aria-labelledby="yl-h-why">
	<?php
	yalla_theme_section_head(
		array(
			'id'      => 'yl-h-why',
			'eyebrow' => yalla_theme_copy( 'why_eyebrow' ),
			'title'   => yalla_theme_copy( 'why_title' ),
			'lead'    => yalla_theme_copy( 'why_lead' ),
		)
	);
	if ( ! $yalla_noir ) :
		?>
	<div class="yl-why">
		<div class="yl-why-ph">
			<?php
			if ( $yalla_img ) {
				echo '<div class="yl-media">' . wp_get_attachment_image( $yalla_img, 'yalla-wide', false, array( 'alt' => '' ) ) . '</div>';
			} else {
				echo '<div class="yl-media yl-tone t2" aria-hidden="true"></div>';
			}
			?>
			<div class="yl-float yl-why-note"><div><b><?php esc_html_e( 'Real projects, real feedback', 'yalla' ); ?></b><span><?php esc_html_e( 'Every course ends with something you make, reviewed by your instructor.', 'yalla' ); ?></span></div></div>
		</div>
		<div class="yl-why-r">
			<div class="yl-why-b is-dark"><span class="yl-ib"><?php yalla_theme_e_icon( 'users', 20 ); ?></span><h3><?php esc_html_e( 'Taught by working professionals', 'yalla' ); ?></h3><p><?php esc_html_e( 'Instructors who still practise what they teach, every week.', 'yalla' ); ?></p></div>
			<div class="yl-why-b is-soft"><span class="yl-ib"><?php yalla_theme_e_icon( 'exam', 20 ); ?></span><h3><?php esc_html_e( 'Exams that mean something', 'yalla' ); ?></h3><p><?php esc_html_e( 'Timed exams and certificates anyone can verify online.', 'yalla' ); ?></p></div>
		</div>
	</div>
	<?php else : ?>
	<div class="yl-bento">
		<div class="yl-tile yl-bento-b is-exam">
			<div><span class="yl-ib"><?php yalla_theme_e_icon( 'exam', 22 ); ?></span><h3><?php esc_html_e( 'Real exams, not quizzes', 'yalla' ); ?></h3><p><?php esc_html_e( 'Timed exams with question banks, many question types, negative marking and instant results.', 'yalla' ); ?></p></div>
			<div class="yl-miniq" aria-hidden="true">
				<p class="yl-mut yl-sm"><?php echo esc_html( sprintf( /* translators: 1: question 2: total */ __( 'Question %1$d of %2$d', 'yalla' ), 7, 20 ) ); ?></p>
				<span class="on"><i></i><?php esc_html_e( 'The answer you are sure about', 'yalla' ); ?></span>
				<span><i></i><?php esc_html_e( 'The answer that looks right', 'yalla' ); ?></span>
				<span><i></i><?php esc_html_e( 'The answer that is close', 'yalla' ); ?></span>
			</div>
		</div>
		<div class="yl-tile yl-bento-b"><span class="yl-ib"><?php yalla_theme_e_icon( 'award', 22 ); ?></span><div><h3><?php esc_html_e( 'Verified certificates', 'yalla' ); ?></h3><p><?php esc_html_e( 'Every certificate has an ID anyone can check online.', 'yalla' ); ?></p></div></div>
		<div class="yl-tile yl-bento-b"><span class="yl-ib"><?php yalla_theme_e_icon( 'video', 22 ); ?></span><div><h3><?php esc_html_e( 'Live classes', 'yalla' ); ?></h3><p><?php esc_html_e( 'Scheduled sessions with reminders before they start.', 'yalla' ); ?></p></div></div>
		<div class="yl-tile yl-bento-b"><span class="yl-ib"><?php yalla_theme_e_icon( 'shield', 22 ); ?></span><div><h3><?php esc_html_e( 'Protected content', 'yalla' ); ?></h3><p><?php esc_html_e( 'Videos and files carry each student’s mark.', 'yalla' ); ?></p></div></div>
		<div class="yl-tile yl-bento-b"><span class="yl-ib"><?php yalla_theme_e_icon( 'smartphone', 22 ); ?></span><div><h3><?php esc_html_e( 'Learn on your phone', 'yalla' ); ?></h3><p><?php esc_html_e( 'Pick up where you stopped, on any device.', 'yalla' ); ?></p></div></div>
	</div>
	<?php endif; ?>
</section>
