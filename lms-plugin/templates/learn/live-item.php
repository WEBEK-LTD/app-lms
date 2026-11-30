<?php
/**
 * Learning page › live class: when it starts (in the student's own time
 * zone, filled in by live.js), the Join button that opens shortly before
 * the start, and the recording afterwards.
 *
 * @var int  $item_id Session.
 * @var bool $is_done The student already joined or watched.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Live\Live;
use YallaLMS\Live\Schedule;

defined( 'ABSPATH' ) || exit;

$s = Live::get( $item_id );
if ( ! $s ) {
	return;
}
$state     = Live::state( $s );
$zone      = new DateTimeZone( $s['timezone'] );
$providers = array(
	'zoom'   => __( 'Zoom', 'yalla-lms' ),
	'meet'   => __( 'Google Meet', 'yalla-lms' ),
	'custom' => __( 'Online', 'yalla-lms' ),
);
$labels    = array(
	'upcoming'  => __( 'Upcoming live class', 'yalla-lms' ),
	'open'      => __( 'Starting soon', 'yalla-lms' ),
	'live'      => __( 'Live now', 'yalla-lms' ),
	'ended'     => __( 'Ended', 'yalla-lms' ),
	'recording' => __( 'Recording', 'yalla-lms' ),
);
?>
<section class="yl-live" data-yl-live data-id="<?php echo (int) $s['id']; ?>" data-state="<?php echo esc_attr( $state ); ?>" data-start="<?php echo esc_attr( Schedule::iso( $s['starts_at'] ) ); ?>" data-opens="<?php echo esc_attr( Schedule::iso( Schedule::opens_at( $s['starts_at'], Live::window() ) ) ); ?>" data-ends="<?php echo esc_attr( Schedule::iso( Schedule::ends_at( $s['starts_at'], $s['duration'] ) ) ); ?>">
	<div class="yl-live-hd">
	<span class="yl-live-ic"><?php UI::e_icon( 'video', 22 ); ?></span>
	<div class="yl-live-when">
		<span class="yl-live-state" data-yl-live-label><?php echo esc_html( $labels[ $state ] ); ?></span>
		<b><time data-yl-local="long" datetime="<?php echo esc_attr( Schedule::iso( $s['starts_at'] ) ); ?>"><?php echo esc_html( wp_date( 'l j F Y, H:i', $s['starts_at'], $zone ) ); ?></time></b>
		<span>
		<?php
		/* translators: 1: minutes 2: provider */
		echo esc_html( sprintf( __( '%1$d minutes · %2$s', 'yalla-lms' ), $s['duration'], $providers[ $s['provider'] ] ) );
		?>
		· <span data-yl-tz><?php echo esc_html( str_replace( '_', ' ', $s['timezone'] ) ); ?></span></span>
	</div>
	</div>
	<div class="yl-live-act">
	<?php if ( in_array( $state, array( 'upcoming', 'open', 'live' ), true ) ) : ?>
		<button class="yl-lbtn lg pri" type="button" data-yl-join <?php disabled( 'upcoming', $state ); ?>><?php UI::e_icon( 'video', 17 ); ?><span><?php esc_html_e( 'Join the class', 'yalla-lms' ); ?></span></button>
		<span class="yl-live-note" data-yl-count aria-live="polite">
		<?php
		if ( 'upcoming' === $state ) {
			/* translators: %d: minutes */
			echo esc_html( sprintf( _n( 'Join opens %d minute before the start.', 'Join opens %d minutes before the start.', Live::window(), 'yalla-lms' ), Live::window() ) );
		}
		?>
		</span>
	<?php elseif ( 'recording' === $state ) : ?>
		<button class="yl-lbtn lg pri" type="button" data-yl-recording><?php UI::e_icon( 'play', 17 ); ?><span><?php esc_html_e( 'Watch the recording', 'yalla-lms' ); ?></span></button>
	<?php else : ?>
		<span class="yl-live-note"><?php esc_html_e( 'This class has ended. The recording appears here when the instructor adds it.', 'yalla-lms' ); ?></span>
	<?php endif; ?>
	<?php if ( $is_done ) : ?>
		<span class="yl-live-done"><?php UI::e_icon( 'check', 15 ); ?><?php esc_html_e( 'Completed', 'yalla-lms' ); ?></span>
	<?php endif; ?>
	</div>
	<p class="yl-live-msg" data-yl-live-msg role="status" hidden></p>
</section>
