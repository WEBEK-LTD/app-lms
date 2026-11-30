<?php
/**
 * Calendar: deadlines and unlocks, grouped by month.
 *
 * @var WP_User $user
 * @package YallaLMS
 */

use YallaLMS\Courses\Dashboard;

defined( 'ABSPATH' ) || exit;

$items  = Dashboard::upcoming( $user->ID, 60 );
$months = array();
foreach ( $items as $i ) {
	$months[ wp_date( 'F Y', $i['at'] ) ][] = $i;
}
?>
<div class="yd-head"><h1><?php esc_html_e( 'Calendar', 'yalla-lms' ); ?></h1></div>
<?php if ( ! $items ) : ?>
<div class="yd-blank"><b><?php esc_html_e( 'Nothing scheduled', 'yalla-lms' ); ?></b><p><?php esc_html_e( 'Assignment deadlines, lessons that unlock and live classes show here.', 'yalla-lms' ); ?></p></div>
<?php endif; ?>
<?php foreach ( $months as $m => $list ) : ?>
<section class="yd-panel" style="margin-bottom:16px"><h2><?php echo esc_html( $m ); ?></h2>
	<?php foreach ( $list as $u ) : ?>
	<a class="yd-up" href="<?php echo esc_url( $u['url'] ); ?>"><span class="yd-date"><b><?php echo esc_html( wp_date( 'd', $u['at'] ) ); ?></b><small><?php echo esc_html( wp_date( 'D', $u['at'] ) ); ?></small></span>
	<span class="t"><b><?php echo 'due' === $u['kind'] ? esc_html( sprintf( /* translators: %s: assignment */ __( 'Assignment due: %s', 'yalla-lms' ), $u['title'] ) ) : esc_html( sprintf( /* translators: %s: item */ __( '%s unlocks', 'yalla-lms' ), $u['title'] ) ); ?></b><small><?php echo esc_html( $u['course'] . ' · ' . wp_date( get_option( 'time_format' ), $u['at'] ) ); ?></small></span></a>
	<?php endforeach; ?>
</section>
<?php endforeach; ?>
