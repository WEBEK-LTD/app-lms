<?php
/**
 * Q&A and reviews: answer students' questions, moderate reviews.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Courses\Community;
use YallaLMS\Courses\Course;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
$tab  = isset( $_GET['tab'] ) && in_array( $_GET['tab'], array( 'reviews', 'comments' ), true ) ? sanitize_key( $_GET['tab'] ) : 'questions';
$show = isset( $_GET['show'] ) && 'all' === $_GET['show'] ? 'all' : 'open';
// phpcs:enable
$scope   = Course::ids_for( get_current_user_id(), array( 'publish', 'draft', 'pending', 'future', 'private' ) );
$courses = null === $scope ? get_posts(
	array(
		'post_type'      => 'yl_course',
		'post_status'    => 'any',
		'posts_per_page' => -1,
		'fields'         => 'ids',
	)
) : $scope;
$open    = Community::unanswered_count( $scope );
?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: %d: count */ _n( '%d question waiting for an answer', '%d questions waiting for an answer', $open, 'yalla-lms' ), $open ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Q&A and reviews', 'yalla-lms' ); ?></h1></div></div>
<div class="yl-tabsbar"><nav class="yl-ptabs">
<a class="<?php echo 'questions' === $tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'qa' ) ); ?>"><?php esc_html_e( 'Questions', 'yalla-lms' ); ?><span><?php echo (int) $open; ?></span></a>
<a class="<?php echo 'reviews' === $tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'qa', array( 'tab' => 'reviews' ) ) ); ?>"><?php esc_html_e( 'Reviews', 'yalla-lms' ); ?></a>
<?php
// Settings › Course › Enable Lesson Comment: comments waiting for approval.
$yl_lc_wait = \YallaLMS\Courses\Lesson_Comments::for_courses( $scope, 'hold' );
if ( \YallaLMS\Courses\Lesson_Comments::on() || $yl_lc_wait ) :
	?>
<a class="<?php echo 'comments' === $tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'qa', array( 'tab' => 'comments' ) ) ); ?>"><?php esc_html_e( 'Lesson comments', 'yalla-lms' ); ?><span><?php echo (int) count( $yl_lc_wait ); ?></span></a>
<?php endif; ?>
</nav>
<?php if ( 'questions' === $tab ) : ?>
<nav class="yl-ptabs"><a class="<?php echo 'open' === $show ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'qa' ) ); ?>"><?php esc_html_e( 'Unanswered', 'yalla-lms' ); ?></a><a class="<?php echo 'all' === $show ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'qa', array( 'show' => 'all' ) ) ); ?>"><?php esc_html_e( 'All', 'yalla-lms' ); ?></a></nav>
<?php endif; ?>
</div>

<?php
if ( 'questions' === $tab ) :
	$threads = array();
	foreach ( (array) $courses as $c ) {
		foreach ( Community::threads( (int) $c, 0, 0, 'open' === $show ? 'open' : '' ) as $t ) {
			$t['course'] = (int) $c;
			$threads[]   = $t;
		}
	}
	usort(
		$threads,
		function ( $a, $b ) {
			return $b['id'] - $a['id'];
		}
	);
	?>
	<?php if ( ! $threads ) : ?>
	<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'messages-square', 26 ); ?></span><b><?php echo 'open' === $show ? esc_html__( 'Every question is answered', 'yalla-lms' ) : esc_html__( 'No questions yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Students ask from the Q&A tab under each lesson.', 'yalla-lms' ); ?></div>
<?php endif; ?>
<div class="yl-qa-admin">
	<?php foreach ( $threads as $t ) : ?>
	<article class="yl-tile yl-card">
	<div class="yl-person" style="margin-bottom:10px"><span class="yl-av"><?php echo esc_html( mb_strtoupper( mb_substr( $t['user'], 0, 1 ) ) ); ?></span><div class="t"><b><?php echo esc_html( $t['user'] ); ?></b><span><?php echo esc_html( get_the_title( $t['course'] ) . ( $t['item_title'] ? ' · ' . $t['item_title'] : '' ) . ' · ' . $t['ago'] ); ?></span></div>
	<span class="yl-tag <?php echo 'answered' === $t['status'] ? 'ok' : 'w'; ?>"><?php echo 'answered' === $t['status'] ? esc_html__( 'Answered', 'yalla-lms' ) : esc_html__( 'Waiting', 'yalla-lms' ); ?></span></div>
	<p style="margin:0 0 12px;font-size:15.5px;line-height:1.6"><?php echo nl2br( esc_html( $t['body'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
		<?php foreach ( $t['replies'] as $r ) : ?>
	<div class="yl-qa-areply<?php echo $r['instructor'] ? ' team' : ''; ?>"><b><?php echo esc_html( $r['user'] ); ?></b>
			<?php
			if ( $r['instructor'] ) :
				?>
		<span class="yl-tag brand"><?php esc_html_e( 'Instructor', 'yalla-lms' ); ?></span><?php endif; ?> <span class="yl-mut" style="font-size:12.5px"><?php echo esc_html( $r['ago'] ); ?></span><p><?php echo nl2br( esc_html( $r['body'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?></p></div>
	<?php endforeach; ?>
	<form class="yl-inline" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin-top:12px">
	<input type="hidden" name="action" value="yalla_qa_reply"><input type="hidden" name="q" value="<?php echo (int) $t['id']; ?>"><input type="hidden" name="course" value="<?php echo (int) $t['course']; ?>"><?php wp_nonce_field( 'yalla_qa_reply' ); ?>
	<input class="yl-field" name="body" placeholder="<?php esc_attr_e( 'Write your answer', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Answer', 'yalla-lms' ); ?>" required>
	<button class="yl-btn pri" type="submit"><?php esc_html_e( 'Answer', 'yalla-lms' ); ?></button>
	</form>
	</article>
<?php endforeach; ?>
</div>
	<?php
elseif ( 'reviews' === $tab ) :
	$reviews = $courses ? get_comments(
		array(
			'type'     => Community::REVIEW,
			'status'   => 'all',
			'post__in' => array_map( 'intval', $courses ),
			'number'   => 100,
		)
	) : array();
	?>
<div class="yl-tile yl-card">
	<?php if ( ! $reviews ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'star', 26 ); ?></span><b><?php esc_html_e( 'No reviews yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Enrolled students can rate a course from its page.', 'yalla-lms' ); ?></div>
<?php else : ?>
	<?php
	foreach ( $reviews as $rv ) :
			$rating  = (int) get_comment_meta( $rv->comment_ID, 'rating', true );
			$pending = '0' === (string) $rv->comment_approved;
		?>
	<div class="yl-li">
	<span class="yl-tag <?php echo $pending ? 'w' : ''; ?>"><?php echo esc_html( str_repeat( '★', $rating ) ); ?></span>
	<div class="t"><b><?php echo esc_html( $rv->comment_author . ' · ' . get_the_title( (int) $rv->comment_post_ID ) ); ?></b><span><?php echo esc_html( $rv->comment_content ? wp_trim_words( $rv->comment_content, 30 ) : __( 'No comment', 'yalla-lms' ) ); ?></span></div>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="display:flex;gap:6px">
	<input type="hidden" name="action" value="yalla_review_status"><input type="hidden" name="id" value="<?php echo (int) $rv->comment_ID; ?>"><?php wp_nonce_field( 'yalla_review_status' ); ?>
			<?php
			if ( $pending ) :
				?>
				<button class="yl-btn pri" name="to" value="approve"><?php esc_html_e( 'Approve', 'yalla-lms' ); ?></button>
				<?php
else :
	?>
				<button class="yl-btn ghost" name="to" value="hold"><?php esc_html_e( 'Hide', 'yalla-lms' ); ?></button><?php endif; ?>
	<button class="yl-btn ghost danger" name="to" value="trash" data-yl-confirm="<?php esc_attr_e( 'Delete this review?', 'yalla-lms' ); ?>"><?php esc_html_e( 'Delete', 'yalla-lms' ); ?></button>
	</form>
	</div>
	<?php endforeach; ?>
<?php endif; ?>
</div>
<?php else : ?>
	<?php $yl_lc = array_merge( $yl_lc_wait, \YallaLMS\Courses\Lesson_Comments::for_courses( $scope, 'approve' ) ); ?>
<div class="yl-tile yl-card">
	<?php if ( ! $yl_lc ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'message-circle', 26 ); ?></span><b><?php esc_html_e( 'No lesson comments yet', 'yalla-lms' ); ?></b><?php esc_html_e( 'Enrolled students comment under each lesson. Their comments wait here for your approval.', 'yalla-lms' ); ?></div>
	<?php else : ?>
		<?php
		foreach ( $yl_lc as $yl_c ) :
			$yl_wait = '0' === (string) $yl_c->comment_approved;
			$yl_cid  = (int) get_post_meta( (int) $yl_c->comment_post_ID, '_yl_course_id', true );
			?>
	<div class="yl-li">
	<span class="yl-tag <?php echo $yl_wait ? 'w' : 'ok'; ?>"><?php echo $yl_wait ? esc_html__( 'Waiting', 'yalla-lms' ) : esc_html__( 'Approved', 'yalla-lms' ); ?></span>
	<div class="t"><b><?php echo esc_html( $yl_c->comment_author . ' · ' . get_the_title( (int) $yl_c->comment_post_ID ) ); ?></b><span><?php echo esc_html( wp_trim_words( $yl_c->comment_content, 40 ) . ' · ' . get_the_title( $yl_cid ) ); ?></span></div>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="display:flex;gap:6px">
	<input type="hidden" name="action" value="yalla_lesson_comment"><input type="hidden" name="id" value="<?php echo (int) $yl_c->comment_ID; ?>"><?php wp_nonce_field( 'yalla_lesson_comment' ); ?>
			<?php if ( $yl_wait ) : ?>
	<button class="yl-btn pri" name="to" value="approve"><?php esc_html_e( 'Approve', 'yalla-lms' ); ?></button>
	<?php else : ?>
	<button class="yl-btn ghost" name="to" value="hold"><?php esc_html_e( 'Hide', 'yalla-lms' ); ?></button>
	<?php endif; ?>
	<button class="yl-btn ghost danger" name="to" value="trash" data-yl-confirm="<?php esc_attr_e( 'Delete this comment?', 'yalla-lms' ); ?>"><?php esc_html_e( 'Delete', 'yalla-lms' ); ?></button>
	</form>
	</div>
		<?php endforeach; ?>
	<?php endif; ?>
</div>
<?php endif; ?>
