<?php
/**
 * The student's questions and their answers.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\Courses\Dashboard;

defined( 'ABSPATH' ) || exit;

$threads = Dashboard::my_questions( $user->ID );
?>
<div class="yd-head"><h1><?php esc_html_e( 'Questions & answers', 'yalla-lms' ); ?></h1></div>
<?php if ( ! $threads ) : ?>
<div class="yd-blank"><b><?php esc_html_e( 'You haven’t asked anything yet', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'Ask from the Q&A tab under any lesson. Answers show here and arrive by email.', 'yalla-lms' ); ?></p></div>
<?php else : ?>
<div class="yd-list">
	<?php
	foreach ( $threads as $t ) :
		$url = $t['item'] ? get_permalink( $t['item'] ) : get_permalink( $t['course'] );
		?>
	<article class="yd-qa">
	<div class="yd-qa-hd"><a href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( get_the_title( $t['course'] ) . ( $t['item_title'] ? ' · ' . $t['item_title'] : '' ) ); ?></a><span><?php echo esc_html( $t['ago'] ); ?></span><em class="yd-pill <?php echo 'answered' === $t['status'] ? 'ok' : 'w'; ?>"><?php echo 'answered' === $t['status'] ? esc_html__( 'Answered', 'yalla-lms' ) : esc_html__( 'Waiting', 'yalla-lms' ); ?></em></div>
	<p class="q"><?php echo esc_html( $t['body'] ); ?></p>
		<?php
		foreach ( $t['replies'] as $r ) :
			?>
			<div class="yd-qa-r<?php echo $r['instructor'] ? ' team' : ''; ?>"><b><?php echo esc_html( $r['user'] ); ?></b>
			<?php
			if ( $r['instructor'] ) :
				?>
			<em><?php esc_html_e( 'Instructor', 'yalla-lms' ); ?></em><?php endif; ?><p><?php echo esc_html( $r['body'] ); ?></p></div><?php endforeach; ?>
	</article>
<?php endforeach; ?>
</div>
<?php endif; ?>
