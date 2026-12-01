<?php
/**
 * Announcements: post to a course's students (email), see past ones.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Community;
use YallaLMS\Courses\Course;

defined( 'ABSPATH' ) || exit;

$scope   = Course::ids_for( get_current_user_id(), array( 'publish', 'draft', 'pending', 'future', 'private' ) );
$courses = get_posts(
	array(
		'post_type'      => 'yl_course',
		'post_status'    => array( 'publish', 'private' ),
		'posts_per_page' => -1,
		'post__in'       => null === $scope ? array() : ( $scope ? $scope : array( 0 ) ),
		'orderby'        => 'title',
		'order'          => 'ASC',
	)
);
$ids     = wp_list_pluck( $courses, 'ID' );
$list    = Community::announcements( $ids, 50 );
?>
<div class="yl-hd"><div><h1 class="yl-h1"><?php esc_html_e( 'Announcements', 'yalla-lms' ); ?></h1></div></div>
<div class="yl-grid2" style="grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);align-items:start">
<form class="yl-tile yl-card" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<input type="hidden" name="action" value="yalla_announce"><?php wp_nonce_field( 'yalla_announce' ); ?>
	<div class="yl-h2" style="margin-bottom:14px"><?php esc_html_e( 'New announcement', 'yalla-lms' ); ?></div>
	<?php if ( ! $courses ) : ?>
	<p class="yl-mut"><?php esc_html_e( 'Publish a course first.', 'yalla-lms' ); ?></p>
	<?php else : ?>
	<label class="yl-lab2" for="yl-an-c"><?php esc_html_e( 'Course', 'yalla-lms' ); ?></label>
	<select id="yl-an-c" class="yl-field" name="course" required>
		<?php
		foreach ( $courses as $c ) :
			?>
		<option value="<?php echo (int) $c->ID; ?>"><?php echo esc_html( $c->post_title ); ?></option><?php endforeach; ?></select>
	<label class="yl-lab2" for="yl-an-t" style="margin-top:14px"><?php esc_html_e( 'Title', 'yalla-lms' ); ?></label>
	<input id="yl-an-t" class="yl-field" name="title" required maxlength="160">
	<label class="yl-lab2" for="yl-an-b" style="margin-top:14px"><?php esc_html_e( 'Message', 'yalla-lms' ); ?></label>
	<textarea id="yl-an-b" class="yl-field" name="body" rows="6"></textarea>
	<label class="yl-check2"><input type="checkbox" name="notify" value="1" checked> <?php esc_html_e( 'Email it to the course’s students', 'yalla-lms' ); ?></label>
	<label class="yl-check2"><input type="checkbox" name="promo" value="1"> <?php esc_html_e( 'Promotional (news or an offer): not sent to students who turned off news and offers', 'yalla-lms' ); ?></label>
	<button class="yl-btn pri" type="submit" style="width:100%;margin-top:14px"><?php esc_html_e( 'Publish announcement', 'yalla-lms' ); ?></button>
	<?php endif; ?>
</form>
<div class="yl-tile yl-card">
	<div class="yl-h2" style="margin-bottom:10px"><?php esc_html_e( 'Published', 'yalla-lms' ); ?></div>
	<?php
	if ( ! $list ) :
		?>
		<div class="yl-empty"><?php esc_html_e( 'Nothing published yet.', 'yalla-lms' ); ?></div><?php endif; ?>
	<?php foreach ( $list as $a ) : ?>
	<div class="yl-li" style="align-items:flex-start"><span class="yl-tag brand"><?php UI::e_icon( 'megaphone', 13 ); ?></span><div class="t"><b><?php echo esc_html( $a->post_title ); ?></b><span><?php echo esc_html( get_the_title( $a->post_parent ) . ' · ' . get_the_date( 'j M Y', $a ) ); ?></span><span style="display:block;margin-top:4px"><?php echo esc_html( wp_trim_words( wp_strip_all_tags( $a->post_content ), 28 ) ); ?></span></div>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_announce_delete"><input type="hidden" name="id" value="<?php echo (int) $a->ID; ?>"><?php wp_nonce_field( 'yalla_announce_delete' ); ?><button class="yl-btn ghost danger" data-yl-confirm="<?php esc_attr_e( 'Delete this announcement?', 'yalla-lms' ); ?>"><?php esc_html_e( 'Delete', 'yalla-lms' ); ?></button></form></div>
	<?php endforeach; ?>
</div>
</div>
