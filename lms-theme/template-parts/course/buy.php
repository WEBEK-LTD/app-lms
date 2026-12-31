<?php
/**
 * Course enrol card (the plugin's rules and hooks, the theme's look).
 *
 * @package Yalla
 */

use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Learning;
use YallaLMS\Courses\Video;

defined( 'ABSPATH' ) || exit;

$yalla_cid  = (int) $args['id'];
$yalla_c    = yalla_theme_course( $yalla_cid );
$yalla_st   = yalla_theme_course_state( $yalla_cid );
$yalla_s    = $yalla_st['s'];
$yalla_row  = $yalla_st['row'];
$yalla_f    = $yalla_st['feature'];
$yalla_noir = 'noir' === yalla_theme_base_style();
?>
<aside class="yl-buy yl-card" id="enrol" aria-label="<?php esc_attr_e( 'Enrolment', 'yalla' ); ?>">
	<div class="yl-buy-pv">
		<?php if ( Video::has( $yalla_s['intro_video'] ) ) : ?>
			<div class="yl-buy-video"><?php echo Video::render( $yalla_s['intro_video'], get_the_title( $yalla_cid ), true ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the plugin's player markup. ?></div>
		<?php else : ?>
			<?php yalla_theme_media( $yalla_cid, 'yalla-card', 'yl-buy-media' ); ?>
		<?php endif; ?>
	</div>
	<?php
	if ( $yalla_st['uid'] && ! $yalla_st['enrolled'] && $yalla_f( 'wishlist' ) ) :
		$yalla_wished = in_array( $yalla_cid, array_map( 'intval', \YallaLMS\Courses\Community::wishlist( $yalla_st['uid'] ) ), true );
		?>
	<button class="yl-wish yl-wishbtn<?php echo $yalla_wished ? ' on' : ''; ?>" type="button" data-yl-wish aria-pressed="<?php echo $yalla_wished ? 'true' : 'false'; ?>" aria-label="<?php esc_attr_e( 'Save to wishlist', 'yalla' ); ?>"><?php yalla_theme_e_icon( 'heart', 19, 'off' ); ?><?php yalla_theme_e_icon( 'heart-fill', 19, 'on' ); ?></button>
	<?php endif; ?>
	<div class="yl-buy-in">
	<?php if ( $yalla_st['notice'] ) : ?>
		<p class="yl-cnote yl-note"><?php yalla_theme_e_icon( 'info', 16 ); ?><?php esc_html_e( 'Enrol in the course to open its lessons.', 'yalla' ); ?></p>
	<?php endif; ?>
	<?php if ( $yalla_st['enrolled'] ) : ?>
		<?php if ( $yalla_f( 'progress_bar' ) ) : ?>
		<div class="yl-cprog"><span><?php echo 'completed' === $yalla_row['status'] ? esc_html__( 'Completed', 'yalla' ) : esc_html( sprintf( /* translators: %d: percent */ __( '%d%% complete', 'yalla' ), $yalla_row['progress'] ) ); ?></span><i class="yl-bar"><i style="width:<?php echo (int) $yalla_row['progress']; ?>%"></i></i></div>
		<?php endif; ?>
		<a class="yl-cbtn pri yl-btn is-cta is-wide" href="<?php echo esc_url( Learning::resume_url( $yalla_st['uid'], $yalla_cid ) ); ?>"><?php echo $yalla_row['progress'] ? esc_html__( 'Continue learning', 'yalla' ) : esc_html__( 'Start learning', 'yalla' ); ?></a>
		<?php
		$yalla_cert = class_exists( '\YallaLMS\Courses\Certificates' ) ? \YallaLMS\Courses\Certificates::of( $yalla_st['uid'], $yalla_cid ) : null;
		if ( $yalla_cert ) :
			?>
		<a class="yl-cbtn yl-btn is-line is-wide" href="<?php echo esc_url( \YallaLMS\Courses\Certificates::url( $yalla_cert['code'] ) ); ?>"><?php yalla_theme_e_icon( 'award', 17 ); ?><?php esc_html_e( 'View your certificate', 'yalla' ); ?></a>
		<?php endif; ?>
		<?php
		$yalla_can_done  = method_exists( Learning::class, 'can_complete' ) ? Learning::can_complete( $yalla_row ) : ( 'active' === $yalla_row['status'] && 100 === (int) $yalla_row['progress'] );
		$yalla_can_reset = method_exists( Learning::class, 'can_restart' ) ? Learning::can_restart( $yalla_st['uid'], $yalla_cid ) : ( 'completed' === $yalla_row['status'] && yalla_lms()->settings()->enabled( 'course.course_retake' ) );
		?>
		<?php if ( $yalla_can_done ) : ?>
		<button class="yl-cbtn yl-btn is-line is-wide" type="button" data-yl-complete-course><?php esc_html_e( 'Complete the course', 'yalla' ); ?></button>
		<?php endif; ?>
		<?php if ( $yalla_can_reset ) : ?>
		<button class="yl-cbtn yl-btn is-line is-wide" type="button" data-yl-retake data-yl-ask="<?php esc_attr_e( 'Reset your progress in this course and start again?', 'yalla' ); ?>"><?php echo 'completed' === $yalla_row['status'] ? esc_html__( 'Take the course again', 'yalla' ) : esc_html__( 'Reset progress', 'yalla' ); ?></button>
		<?php endif; ?>
		<?php if ( $yalla_row['expires_at'] ) : ?>
		<p class="yl-cfine"><?php echo esc_html( sprintf( /* translators: %s: date */ __( 'Access until %s', 'yalla' ), wp_date( get_option( 'date_format' ), strtotime( $yalla_row['expires_at'] . ' UTC' ) ) ) ); ?></p>
		<?php endif; ?>
		<p class="yl-cmsg" role="alert" hidden></p>
	<?php else : ?>
		<p class="yl-buy-lbl"><?php echo $yalla_c['free'] ? esc_html__( 'Price', 'yalla' ) : esc_html__( 'Course fee', 'yalla' ); ?></p>
		<div class="yl-cprice">
			<b><?php echo esc_html( $yalla_c['price_label'] ); ?></b>
			<?php if ( $yalla_c['regular'] ) : ?>
			<s><?php echo esc_html( yalla_theme_num( $yalla_c['regular'] ) ); ?></s>
			<?php endif; ?>
		</div>
		<?php if ( $yalla_c['second'] || $yalla_c['regular'] ) : ?>
		<p class="yl-buy-sub">
			<?php
			$yalla_bits = array_filter(
				array(
					$yalla_c['second'],
					$yalla_c['regular'] ? sprintf( /* translators: %d: percent */ __( 'Save %d%%', 'yalla' ), (int) round( 100 - $yalla_c['price'] * 100 / $yalla_c['regular'] ) ) : '',
				)
			);
			echo wp_kses( yalla_theme_bidi_join( $yalla_bits ), array( 'bdi' => array() ) );
			?>
		</p>
		<?php endif; ?>
		<div class="yl-buy-ctas">
		<?php if ( $yalla_s['public'] ) : ?>
			<?php $yalla_items = Curriculum::items( $yalla_cid ); ?>
			<a class="yl-cbtn pri yl-btn is-cta is-wide" href="<?php echo esc_url( $yalla_items ? $yalla_items[0]['url'] : '#curriculum' ); ?>"><?php esc_html_e( 'Start learning', 'yalla' ); ?></a>
			<p class="yl-cfine"><?php esc_html_e( 'Open to everyone. No enrolment needed.', 'yalla' ); ?></p>
		<?php elseif ( is_wp_error( $yalla_st['open'] ) ) : ?>
			<button class="yl-cbtn pri yl-btn is-cta is-wide" type="button" disabled><?php echo esc_html( $yalla_st['open']->get_error_message() ); ?></button>
		<?php elseif ( $yalla_st['missing'] ) : ?>
			<button class="yl-cbtn pri yl-btn is-cta is-wide" type="button" disabled><?php esc_html_e( 'Finish the required courses first', 'yalla' ); ?></button>
			<ul class="yl-creq">
				<?php foreach ( $yalla_st['missing'] as $yalla_m ) : ?>
				<li><a href="<?php echo esc_url( get_permalink( $yalla_m ) ); ?>"><?php echo esc_html( get_the_title( $yalla_m ) ); ?></a></li>
				<?php endforeach; ?>
			</ul>
		<?php elseif ( Course::is_free( $yalla_cid ) ) : ?>
			<button class="yl-cbtn pri yl-btn is-cta is-wide" type="button" data-yl-enrol><?php esc_html_e( 'Enrol for free', 'yalla' ); ?></button>
		<?php else : ?>
			<?php
			/** This filter is documented in yalla-lms/templates/course/single.php */
			echo apply_filters( 'yalla_lms_buy_button', '<button class="yl-cbtn pri" type="button" disabled>' . esc_html__( 'Sales open soon', 'yalla' ) . '</button>', $yalla_cid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped,WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- the plugin's filter; its callbacks return escaped markup.
			?>
		<?php endif; ?>
		</div>
		<?php
		$yalla_left = Course::seats_left( $yalla_cid );
		if ( null !== $yalla_left && $yalla_left > 0 && $yalla_left <= 10 ) :
			?>
		<p class="yl-cfine"><?php echo esc_html( sprintf( /* translators: %d: seats */ _n( 'Only %d seat left', 'Only %d seats left', $yalla_left, 'yalla' ), $yalla_left ) ); ?></p>
		<?php endif; ?>
		<p class="yl-cmsg" role="alert" hidden></p>
	<?php endif; ?>
	<ul class="yl-buy-inc">
		<li><span class="yl-ib"><?php yalla_theme_e_icon( 'infinity', 16 ); ?></span><?php echo (int) $yalla_s['expiry_days'] ? esc_html( sprintf( /* translators: %d: days */ _n( '%d day of access', '%d days of access', (int) $yalla_s['expiry_days'], 'yalla' ), (int) $yalla_s['expiry_days'] ) ) : esc_html__( 'Lifetime access', 'yalla' ); ?></li>
		<?php
		$yalla_summary = ! method_exists( Course::class, 'show_summary' ) || Course::show_summary();
		if ( $yalla_c['lessons'] && $yalla_summary ) :
			?>
		<li><span class="yl-ib"><?php yalla_theme_e_icon( 'monitor-play', 16 ); ?></span><?php echo wp_kses( yalla_theme_bidi_join( array_filter( array( sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $yalla_c['lessons'], 'yalla' ), $yalla_c['lessons'] ), $yalla_c['runtime'] ? yalla_theme_runtime( $yalla_c['runtime'] ) : '' ) ) ), array( 'bdi' => array() ) ); ?></li>
		<?php endif; ?>
		<?php if ( $yalla_c['exams'] && $yalla_summary ) : ?>
		<li><span class="yl-ib"><?php yalla_theme_e_icon( 'exam', 16 ); ?></span><?php echo esc_html( sprintf( /* translators: %d: exams */ _n( '%d exam', '%d exams', $yalla_c['exams'], 'yalla' ), $yalla_c['exams'] ) ); ?></li>
		<?php endif; ?>
		<?php if ( method_exists( Course::class, 'show_certificate' ) ? Course::show_certificate( $yalla_cid ) : 'none' !== $yalla_s['certificate'] ) : ?>
		<li><span class="yl-ib"><?php yalla_theme_e_icon( 'award', 16 ); ?></span><?php esc_html_e( 'Verified certificate', 'yalla' ); ?></li>
		<?php endif; ?>
		<li><span class="yl-ib"><?php yalla_theme_e_icon( 'smartphone', 16 ); ?></span><?php esc_html_e( 'On the web and on your phone', 'yalla' ); ?></li>
	</ul>
	<?php if ( $yalla_f( 'social_share' ) ) : ?>
	<div class="yl-buy-share">
		<button class="yl-linkbtn" type="button" data-yl-copy="<?php echo esc_url( get_permalink( $yalla_cid ) ); ?>"><?php yalla_theme_e_icon( 'share', 15 ); ?><?php esc_html_e( 'Share', 'yalla' ); ?></button>
	</div>
	<?php endif; ?>
	</div>
</aside>
