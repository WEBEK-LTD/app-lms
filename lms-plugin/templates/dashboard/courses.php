<?php
/**
 * Enrolled courses with All / Active / Completed tabs.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\Courses\Dashboard;
use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

$show  = isset( $_GET['show'] ) && in_array( $_GET['show'], array( 'active', 'completed' ), true ) ? sanitize_key( $_GET['show'] ) : 'all'; // phpcs:ignore WordPress.Security.NonceVerification
$cards = Dashboard::course_cards( $user->ID, $show );
?>
<div class="yd-head"><h1><?php esc_html_e( 'Enrolled courses', 'yalla-lms' ); ?></h1>
<nav class="yd-tabs">
<?php
foreach ( array(
	'all'       => __( 'All', 'yalla-lms' ),
	'active'    => __( 'Active', 'yalla-lms' ),
	'completed' => __( 'Completed', 'yalla-lms' ),
) as $k => $l ) :
	?>
								<a class="<?php echo $k === $show ? 'on' : ''; ?>" href="<?php echo esc_url( 'all' === $k ? Dashboard::url( 'courses' ) : add_query_arg( 'show', $k, Dashboard::url( 'courses' ) ) ); ?>"><?php echo esc_html( $l ); ?></a><?php endforeach; ?></nav></div>
<?php if ( ! $cards ) : ?>
<div class="yd-blank"><b><?php echo 'completed' === $show ? esc_html__( 'No completed courses yet', 'yalla-lms' ) : esc_html__( 'No courses here yet', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'Courses you enrol in show up here.', 'yalla-lms' ); ?></p><a class="yl-lbtn pri" href="<?php echo esc_url( get_post_type_archive_link( Post_Types::COURSE ) ); ?>"><?php esc_html_e( 'Explore courses', 'yalla-lms' ); ?></a></div>
<?php else : ?>
<div class="yd-cards">
	<?php
	foreach ( $cards as $c ) {
		include __DIR__ . '/card.php'; }
	?>
</div>
<?php endif; ?>
