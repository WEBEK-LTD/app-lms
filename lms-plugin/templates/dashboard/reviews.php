<?php
/**
 * The student's own reviews.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\Courses\Community;

defined( 'ABSPATH' ) || exit;

$reviews = get_comments(
	array(
		'user_id' => $user->ID,
		'type'    => Community::REVIEW,
		'status'  => 'all',
	)
);
?>
<div class="yd-head"><h1><?php esc_html_e( 'Reviews', 'yalla-lms' ); ?></h1></div>
<?php if ( ! $reviews ) : ?>
<div class="yd-blank"><b><?php esc_html_e( 'You haven’t reviewed a course yet', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'Rate a course from its page once you’ve started it.', 'yalla-lms' ); ?></p></div>
<?php else : ?>
<div class="yd-list">
	<?php
	foreach ( $reviews as $r ) :
		$n = (int) get_comment_meta( $r->comment_ID, 'rating', true );
		?>
	<a class="yd-row" href="<?php echo esc_url( get_permalink( (int) $r->comment_post_ID ) . '#reviews' ); ?>"><span class="yl-stars" style="--r:<?php echo (int) $n; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %d: stars */ __( '%d out of 5', 'yalla-lms' ), $n ) ); ?>"></span>
	<span class="t"><b><?php echo esc_html( get_the_title( (int) $r->comment_post_ID ) ); ?></b><small><?php echo esc_html( $r->comment_content ? wp_trim_words( $r->comment_content, 24 ) : __( 'No comment', 'yalla-lms' ) ); ?></small></span>
		<?php
		if ( '0' === (string) $r->comment_approved ) :
			?>
			<em class="yd-pill w"><?php esc_html_e( 'Waiting for approval', 'yalla-lms' ); ?></em><?php endif; ?></a>
<?php endforeach; ?>
</div>
<?php endif; ?>
