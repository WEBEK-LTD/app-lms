<?php
/**
 * Dashboard home: continue learning, numbers, courses in progress,
 * upcoming dates and the latest results.
 *
 * @var WP_User $user
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Dashboard;
use YallaLMS\Courses\Certificates;
use YallaLMS\Courses\Community;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Lesson;
use YallaLMS\Courses\Video;
use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

$active    = Dashboard::course_cards( $user->ID, 'active' );
$completed = Enrolments::courses_of( $user->ID, 'completed' );
$all       = Enrolments::courses_of( $user->ID );
$certs     = Certificates::for_user( $user->ID );
$hero      = $active ? $active[0] : null;
$upcoming  = Dashboard::upcoming( $user->ID, 5 );
$results   = Dashboard::my_submissions( $user->ID, 5 );
$news      = Community::announcements( $all, 3 );
$first     = trim( $user->first_name ) ? $user->first_name : $user->display_name;
?>
<?php UI::template( 'dashboard/deletion-notice', array( 'user' => $user ) ); ?>
<?php if ( $hero ) : ?>
<section class="yd-hero"<?php echo $hero['image'] ? ' style="--img:url(' . esc_url( $hero['image'] ) . ')"' : ''; ?>>
	<div class="yd-hero-in">
	<span class="yd-eyebrow"><?php esc_html_e( 'Continue where you left off', 'yalla-lms' ); ?></span>
	<h1><?php echo esc_html( $hero['title'] ); ?></h1>
	<?php
	if ( $hero['next'] ) :
		?>
		<p><?php /* translators: %s: next item */ echo esc_html( sprintf( __( 'Next: %s', 'yalla-lms' ), $hero['next']['title'] ) . ( ! empty( $hero['next']['runtime'] ) ? ' · ' . Video::runtime_label( $hero['next']['runtime'] ) : '' ) ); ?></p><?php endif; ?>
	<div class="yd-hero-act">
	<a class="yl-lbtn pri lg" href="<?php echo esc_url( $hero['resume'] ); ?>"><?php UI::e_icon( 'play', 18 ); ?><?php echo $hero['progress'] ? esc_html__( 'Resume lesson', 'yalla-lms' ) : esc_html__( 'Start learning', 'yalla-lms' ); ?></a>
	<span class="yd-hero-prog"><i class="yl-bar"><i style="width:<?php echo (int) $hero['progress']; ?>%"></i></i><?php /* translators: %d: percent */ echo esc_html( sprintf( __( '%d%% complete', 'yalla-lms' ), $hero['progress'] ) ); ?></span>
	</div>
	</div>
</section>
<?php else : ?>
<section class="yd-hero empty">
	<div class="yd-hero-in">
	<span class="yd-eyebrow"><?php /* translators: %s: first name */ echo esc_html( sprintf( __( 'Welcome, %s', 'yalla-lms' ), $first ) ); ?></span>
	<h1><?php echo $all ? esc_html__( 'You’ve finished everything you started', 'yalla-lms' ) : esc_html__( 'Find your first course', 'yalla-lms' ); ?></h1>
	<p><?php echo $all ? esc_html__( 'Pick something new, or revisit a course you completed.', 'yalla-lms' ) : esc_html__( 'Courses you enrol in show up here, with your progress and what’s next.', 'yalla-lms' ); ?></p>
	<div class="yd-hero-act"><a class="yl-lbtn pri lg" href="<?php echo esc_url( get_post_type_archive_link( Post_Types::COURSE ) ); ?>"><?php esc_html_e( 'Explore courses', 'yalla-lms' ); ?></a></div>
	</div>
</section>
<?php endif; ?>

<section class="yd-stats">
<a href="<?php echo esc_url( Dashboard::url( 'courses' ) ); ?>"><span><?php esc_html_e( 'Enrolled courses', 'yalla-lms' ); ?></span><b><?php echo esc_html( number_format_i18n( count( $all ) ) ); ?></b></a>
<a href="<?php echo esc_url( add_query_arg( 'show', 'active', Dashboard::url( 'courses' ) ) ); ?>"><span><?php esc_html_e( 'Active courses', 'yalla-lms' ); ?></span><b><?php echo esc_html( number_format_i18n( count( $active ) ) ); ?></b></a>
<a href="<?php echo esc_url( add_query_arg( 'show', 'completed', Dashboard::url( 'courses' ) ) ); ?>"><span><?php esc_html_e( 'Completed courses', 'yalla-lms' ); ?></span><b><?php echo esc_html( number_format_i18n( count( $completed ) ) ); ?></b></a>
<a href="<?php echo esc_url( Dashboard::url( 'certificates' ) ); ?>"><span><?php esc_html_e( 'Certificates', 'yalla-lms' ); ?></span><b><?php echo esc_html( number_format_i18n( count( $certs ) ) ); ?></b></a>
</section>

<?php if ( count( $active ) > 1 ) : ?>
<section class="yd-sec">
<div class="yd-sec-hd"><h2><?php esc_html_e( 'In progress', 'yalla-lms' ); ?></h2><a href="<?php echo esc_url( Dashboard::url( 'courses' ) ); ?>"><?php esc_html_e( 'View all', 'yalla-lms' ); ?> <?php UI::e_icon( 'arrow-right', 15, 'yl-dir' ); ?></a></div>
<div class="yd-cards">
	<?php
	foreach ( array_slice( $active, 1, 3 ) as $c ) {
		include __DIR__ . '/card.php'; }
	?>
</div>
</section>
<?php endif; ?>

<div class="yd-two">
<section class="yd-panel">
	<h2><?php esc_html_e( 'Upcoming', 'yalla-lms' ); ?></h2>
	<?php if ( ! $upcoming && ! $news ) : ?>
	<p class="yd-empty"><?php esc_html_e( 'No deadlines or unlocks coming up.', 'yalla-lms' ); ?></p>
	<?php endif; ?>
	<?php foreach ( $upcoming as $u ) : ?>
	<a class="yd-up" href="<?php echo esc_url( $u['url'] ); ?>"><span class="yd-date"><b><?php echo esc_html( wp_date( 'd', $u['at'] ) ); ?></b><small><?php echo esc_html( wp_date( 'M', $u['at'] ) ); ?></small></span>
	<span class="t"><b><?php echo 'due' === $u['kind'] ? esc_html( sprintf( /* translators: %s: assignment */ __( 'Assignment due: %s', 'yalla-lms' ), $u['title'] ) ) : esc_html( sprintf( /* translators: %s: item */ __( '%s unlocks', 'yalla-lms' ), $u['title'] ) ); ?></b><small><?php echo esc_html( $u['course'] . ' · ' . wp_date( get_option( 'time_format' ), $u['at'] ) ); ?></small></span>
	<em class="<?php echo 'due' === $u['kind'] ? 'w' : ''; ?>"><?php echo 'due' === $u['kind'] ? esc_html( human_time_diff( time(), $u['at'] ) ) : esc_html__( 'Content drip', 'yalla-lms' ); ?></em></a>
	<?php endforeach; ?>
	<?php foreach ( $news as $a ) : ?>
	<a class="yd-up" href="<?php echo esc_url( get_permalink( $a->post_parent ) ); ?>"><span class="yd-date"><?php UI::e_icon( 'megaphone', 18 ); ?></span><span class="t"><b><?php echo esc_html( $a->post_title ); ?></b><small><?php echo esc_html( get_the_title( $a->post_parent ) . ' · ' . get_the_date( 'j M', $a ) ); ?></small></span></a>
	<?php endforeach; ?>
</section>
<section class="yd-panel">
	<h2><?php esc_html_e( 'Latest results', 'yalla-lms' ); ?></h2>
	<?php if ( ! $results ) : ?>
	<p class="yd-empty"><?php esc_html_e( 'Grades for your assignments and exams show here.', 'yalla-lms' ); ?></p>
	<?php else : ?>
	<table class="yd-tbl"><thead><tr><th><?php esc_html_e( 'Item', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Marks', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Result', 'yalla-lms' ); ?></th></tr></thead><tbody>
		<?php
		foreach ( $results as $r ) :
			$a = Lesson::assignment( (int) $r['assignment_id'] );
			?>
	<tr><td><a href="<?php echo esc_url( get_permalink( (int) $r['assignment_id'] ) ); ?>"><b><?php echo esc_html( get_the_title( (int) $r['assignment_id'] ) ); ?></b></a><small><?php echo esc_html( wp_date( 'j M', strtotime( $r['submitted_at'] . ' UTC' ) ) . ' · ' . get_the_title( (int) $r['course_id'] ) ); ?></small></td>
	<td class="num"><?php echo 'graded' === $r['status'] ? esc_html( round( $r['points'] * 100 / max( 1, $a['total_points'] ) ) . '%' ) : '—'; ?></td>
	<td>
			<?php
			if ( 'graded' !== $r['status'] ) :
				?>
			<span class="yd-pill w"><?php esc_html_e( 'Pending', 'yalla-lms' ); ?></span>
				<?php
elseif ( (int) $r['passed'] ) :
	?>
			<span class="yd-pill ok"><?php esc_html_e( 'Pass', 'yalla-lms' ); ?></span>
			<?php
else :
	?>
	<span class="yd-pill b"><?php esc_html_e( 'Fail', 'yalla-lms' ); ?></span><?php endif; ?></td></tr>
	<?php endforeach; ?>
	</tbody></table>
	<?php endif; ?>
</section>
</div>
