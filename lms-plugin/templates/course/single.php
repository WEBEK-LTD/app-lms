<?php
/**
 * Course page (fallback). The Yalla LMS theme ships its own designs; any
 * theme can override this with single-yl_course.php.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Learning;
use YallaLMS\Courses\Video;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Courses\Builder_Rest;
use YallaLMS\Core\Design;

defined( 'ABSPATH' ) || exit;

Learning::assets();
the_post();
Learning::page_open();

$cid      = get_the_ID();
$uid      = get_current_user_id();
$s        = Course::settings( $cid );
$stats    = Curriculum::stats( $cid );
$tree     = array_values(
	array_filter(
		Curriculum::tree( $cid ),
		function ( $t ) {
			return (bool) array_filter(
				$t['items'],
				function ( $i ) {
					return 'publish' === $i['status'];
				}
			);
		}
	)
);
$row      = $uid ? Enrolments::get( $uid, $cid ) : null;
$enrolled = $row && in_array( $row['status'], Enrolments::ACTIVE, true );
$open     = Course::enrolment_open( $cid );
$missing  = $uid ? Enrolments::missing_prerequisites( $uid, $cid ) : (array) $s['prerequisites'];
$levels   = array(
	'all'          => __( 'All levels', 'yalla-lms' ),
	'beginner'     => __( 'Beginner', 'yalla-lms' ),
	'intermediate' => __( 'Intermediate', 'yalla-lms' ),
	'expert'       => __( 'Expert', 'yalla-lms' ),
);
$duration = $s['duration_minutes'] ? $s['duration_minutes'] * 60 : $stats['runtime'];
$team     = array_filter( array_map( 'get_userdata', Course::team( $cid ) ) );
$notice   = isset( $_GET['yl_notice'] ) && 'enrol' === $_GET['yl_notice'] && ! $enrolled; // phpcs:ignore WordPress.Security.NonceVerification
?>
<div class="yl-course yl-hs-<?php echo esc_attr( Design::header_style() ); ?>" data-yl-course="<?php echo (int) $cid; ?>">
<section class="yl-chero">
	<?php if ( 'cinematic' === Design::header_style() && has_post_thumbnail() ) : // Settings › Design › Page Header Style › Cinematic: the course image behind the band. ?>
	<div class="yl-chero-bg" aria-hidden="true"><?php the_post_thumbnail( 'large', array( 'alt' => '' ) ); ?></div>
	<?php endif; ?>
	<div class="yl-cwrap yl-chero-in">
	<div class="yl-chero-main">
	<?php $cats = wp_get_object_terms( $cid, Post_Types::CATEGORY ); if ( ! is_wp_error( $cats ) && $cats ) : ?>
	<div class="yl-ceyebrow"><?php echo esc_html( implode( ' · ', wp_list_pluck( $cats, 'name' ) ) ); ?></div>
	<?php endif; ?>
	<h1><?php the_title(); ?></h1>
	<?php
	if ( has_excerpt() && Design::feature( 'about' ) ) :
		?>
		<p class="yl-clead"><?php echo esc_html( get_the_excerpt() ); ?></p><?php endif; ?>
	<?php
	// Settings › Design › Page Features › Author: who created the course, apart from the Instructor Info block.
	$yl_author = get_userdata( (int) get_post_field( 'post_author', $cid ) );
	if ( $yl_author && Design::feature( 'author' ) ) :
		$yl_au_url = \YallaLMS\Courses\Profiles::instructor_url( $yl_author->ID );
		$yl_au     = $yl_au_url ? '<a href="' . esc_url( $yl_au_url ) . '">' . esc_html( Builder_Rest::user_name( $yl_author ) ) . '</a>' : esc_html( Builder_Rest::user_name( $yl_author ) );
		?>
	<p class="yl-cauthor"><?php echo wp_kses( sprintf( /* translators: %s: course author's name */ __( 'Created by %s', 'yalla-lms' ), $yl_au ), array( 'a' => array( 'href' => array() ) ) ); ?></p>
	<?php endif; ?>
	<ul class="yl-cfacts">
	<?php if ( Design::feature( 'level' ) ) : ?>
	<li><?php UI::e_icon( 'gauge', 16 ); ?><?php echo esc_html( $levels[ $s['level'] ] ); ?></li>
	<?php endif; ?>
	<li><?php UI::e_icon( 'play', 16 ); ?><?php /* translators: %d: lessons */ echo esc_html( sprintf( _n( '%d lesson', '%d lessons', $stats['lessons'], 'yalla-lms' ), $stats['lessons'] ) ); ?></li>
	<?php
	if ( $duration && Design::feature( 'duration' ) ) :
		?>
			<li><?php UI::e_icon( 'clock', 16 ); ?><?php echo esc_html( Video::runtime_label( $duration ) ); ?></li><?php endif; ?>
	<?php
	$rt = \YallaLMS\Courses\Community::rating( $cid ); if ( $rt['count'] && Design::feature( 'review' ) ) :
		?>
			<li class="yl-crate"><span class="yl-stars" style="--r:<?php echo esc_attr( $rt['avg'] ); ?>" aria-hidden="true"></span><b><?php echo esc_html( number_format_i18n( $rt['avg'], 1 ) ); ?></b><?php /* translators: %s: reviews */ echo esc_html( sprintf( _n( '(%s review)', '(%s reviews)', $rt['count'], 'yalla-lms' ), number_format_i18n( $rt['count'] ) ) ); ?></li><?php endif; ?>
	<?php
	$n = Course::student_count( $cid ); if ( $n && Design::feature( 'total_enrolled' ) ) :
		?>
			<li><?php UI::e_icon( 'users', 16 ); ?><?php /* translators: %s: students */ echo esc_html( sprintf( _n( '%s student', '%s students', $n, 'yalla-lms' ), number_format_i18n( $n ) ) ); ?></li><?php endif; ?>
	<?php if ( Design::feature( 'update_date' ) ) : ?>
	<li><?php UI::e_icon( 'calendar', 16 ); ?><?php /* translators: %s: date */ echo esc_html( sprintf( __( 'Updated %s', 'yalla-lms' ), wp_date( get_option( 'date_format' ), Course::modified_ts( $cid ) ) ) ); ?></li>
	<?php endif; ?>
	</ul>
	<?php if ( $team && Design::feature( 'instructor_info' ) ) : ?>
	<div class="yl-cteam">
		<?php
		foreach ( $team as $u ) :
			?>
			<span class="yl-cav" title="<?php echo esc_attr( Builder_Rest::user_name( $u ) ); ?>"><?php echo esc_html( mb_strtoupper( mb_substr( Builder_Rest::user_name( $u ), 0, 1 ) ) ); ?></span><?php endforeach; ?>
		<span>
		<?php
		// Names link to the instructors' public pages (Settings › Design › Instructor Public Profile Layout).
		echo wp_kses(
			implode(
				', ',
				array_map(
					function ( $u ) {
						$url = \YallaLMS\Courses\Profiles::instructor_url( $u->ID );
						return $url ? '<a href="' . esc_url( $url ) . '">' . esc_html( Builder_Rest::user_name( $u ) ) . '</a>' : esc_html( Builder_Rest::user_name( $u ) );
					},
					$team
				)
			),
			array( 'a' => array( 'href' => array() ) )
		);
		?>
		</span></div>
	<?php endif; ?>
	</div>

	<aside class="yl-ccta" id="enrol">
	<?php if ( Video::has( $s['intro_video'] ) ) : ?>
	<div class="yl-cintro"><?php echo Video::render( $s['intro_video'], get_the_title(), true ); // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
	<?php elseif ( has_post_thumbnail() ) : ?>
	<div class="yl-cthumb-lg"><?php the_post_thumbnail( 'large' ); ?></div>
	<?php endif; ?>
	<div class="yl-ccta-in">
	<?php
	if ( $uid && ! $enrolled && Design::feature( 'wishlist' ) ) :
			$wished = in_array( $cid, \YallaLMS\Courses\Community::wishlist( $uid ), true );
		?>
		<button class="yl-wish<?php echo $wished ? ' on' : ''; ?>" type="button" data-yl-wish aria-pressed="<?php echo $wished ? 'true' : 'false'; ?>" aria-label="<?php esc_attr_e( 'Save to wishlist', 'yalla-lms' ); ?>">
		<?php
		UI::e_icon( 'heart', 20, 'off' );
		UI::e_icon( 'heart-fill', 20, 'on' );
		?>
		</button>
	<?php endif; ?>
	<?php
	if ( $notice ) :
		?>
			<div class="yl-cnote"><?php esc_html_e( 'Enrol in the course to open its lessons.', 'yalla-lms' ); ?></div><?php endif; ?>
	<?php if ( $enrolled ) : ?>
		<?php if ( Design::feature( 'progress_bar' ) ) : ?>
		<div class="yl-cprog"><span><?php echo 'completed' === $row['status'] ? esc_html__( 'Completed', 'yalla-lms' ) : esc_html( sprintf( /* translators: %d: percent */ __( '%d%% complete', 'yalla-lms' ), $row['progress'] ) ); ?></span><i class="yl-bar"><i style="width:<?php echo (int) $row['progress']; ?>%"></i></i></div>
		<?php endif; ?>
		<a class="yl-cbtn pri" href="<?php echo esc_url( Learning::resume_url( $uid, $cid ) ); ?>"><?php echo $row['progress'] ? esc_html__( 'Continue learning', 'yalla-lms' ) : esc_html__( 'Start learning', 'yalla-lms' ); ?></a>
			<?php $cert = \YallaLMS\Courses\Certificates::of( $uid, $cid ); if ( $cert ) : ?>
		<a class="yl-cbtn" href="<?php echo esc_url( \YallaLMS\Courses\Certificates::url( $cert['code'] ) ); ?>"><?php UI::e_icon( 'award', 17 ); ?>&nbsp;<?php esc_html_e( 'View your certificate', 'yalla-lms' ); ?></a>
		<?php endif; ?>
			<?php if ( Learning::can_complete( $row ) ) : ?>
		<button class="yl-cbtn" type="button" data-yl-complete-course><?php esc_html_e( 'Complete the course', 'yalla-lms' ); ?></button>
		<?php endif; ?>
			<?php if ( Learning::can_restart( $uid, $cid ) ) : ?>
		<button class="yl-cbtn" type="button" data-yl-retake data-yl-ask="<?php esc_attr_e( 'Reset your progress in this course and start again?', 'yalla-lms' ); ?>"><?php echo 'completed' === $row['status'] ? esc_html__( 'Take the course again', 'yalla-lms' ) : esc_html__( 'Reset progress', 'yalla-lms' ); ?></button>
		<?php endif; ?>
			<?php
			if ( $row['expires_at'] ) :
				?>
				<p class="yl-cfine"><?php /* translators: %s: date */ echo esc_html( sprintf( __( 'Access until %s', 'yalla-lms' ), wp_date( get_option( 'date_format' ), strtotime( $row['expires_at'] . ' UTC' ) ) ) ); ?></p><?php endif; ?>
	<?php else : ?>
		<div class="yl-cprice">
		<?php
		if ( Course::is_free( $cid ) ) :
			?>
				<b><?php esc_html_e( 'Free', 'yalla-lms' ); ?></b>
			<?php
		else :
			?>
			<b><?php echo esc_html( \YallaLMS\Payments\Currency::format( Course::price( $cid ) ) ); ?></b>
			<?php
			if ( '' !== $s['sale_price'] ) :
				?>
			<s><?php echo esc_html( \YallaLMS\Payments\Currency::format( (float) $s['price'] ) ); ?></s><?php endif; ?><?php endif; ?>
		</div>
		<?php if ( $s['public'] ) : ?>
		<a class="yl-cbtn pri" href="<?php echo esc_url( Curriculum::items( $cid ) ? Curriculum::items( $cid )[0]['url'] : '#' ); ?>"><?php esc_html_e( 'Start learning', 'yalla-lms' ); ?></a>
		<p class="yl-cfine"><?php esc_html_e( 'Open to everyone. No enrolment needed.', 'yalla-lms' ); ?></p>
		<?php elseif ( is_wp_error( $open ) ) : ?>
		<button class="yl-cbtn pri" type="button" disabled><?php echo esc_html( $open->get_error_message() ); ?></button>
		<?php elseif ( $missing ) : ?>
		<button class="yl-cbtn pri" type="button" disabled><?php esc_html_e( 'Finish the required courses first', 'yalla-lms' ); ?></button>
		<ul class="yl-creq">
			<?php
			foreach ( $missing as $m ) :
				?>
			<li><a href="<?php echo esc_url( get_permalink( $m ) ); ?>"><?php echo esc_html( get_the_title( $m ) ); ?></a></li><?php endforeach; ?></ul>
		<?php elseif ( Course::is_free( $cid ) ) : ?>
		<button class="yl-cbtn pri" type="button" data-yl-enrol><?php esc_html_e( 'Enrol for free', 'yalla-lms' ); ?></button>
		<?php else : ?>
			<?php
			/**
			 * Checkout button for paid courses (payments module).
			 *
			 * @param string $html      Default (no store connected yet).
			 * @param int    $course_id Course.
			 */
			echo apply_filters( 'yalla_lms_buy_button', '<button class="yl-cbtn pri" type="button" disabled>' . esc_html__( 'Sales open soon', 'yalla-lms' ) . '</button>', $cid ); // phpcs:ignore WordPress.Security.EscapeOutput
			?>
		<?php endif; ?>
		<?php
		$left = Course::seats_left( $cid ); if ( null !== $left && $left > 0 && $left <= 10 ) :
			?>
				<p class="yl-cfine"><?php /* translators: %d: seats */ echo esc_html( sprintf( _n( 'Only %d seat left', 'Only %d seats left', $left, 'yalla-lms' ), $left ) ); ?></p><?php endif; ?>
		<p class="yl-cmsg" role="alert" hidden></p>
	<?php endif; ?>
	<?php
	$mat     = Design::feature( 'material' ) ? Course::lines( $cid, 'materials' ) : array();
	$cert_on = Course::show_certificate( $cid );
	if ( $mat || $cert_on ) :
		?>
		<ul class="yl-cincl">
		<?php
		foreach ( $mat as $m ) :
			?>
			<li><?php UI::e_icon( 'check', 15 ); ?><?php echo esc_html( $m ); ?></li><?php endforeach; ?>
		<?php if ( $cert_on ) : ?>
			<li><?php UI::e_icon( 'award', 15 ); ?><?php esc_html_e( 'Certificate of completion', 'yalla-lms' ); ?></li>
		<?php endif; ?>
		</ul>
	<?php endif; ?>
	<?php if ( Design::feature( 'social_share' ) && 'publish' === get_post_status() ) : ?>
		<?php
		$yl_url   = rawurlencode( get_permalink() );
		$yl_title = rawurlencode( html_entity_decode( get_the_title(), ENT_QUOTES, 'UTF-8' ) );
		$yl_share = array(
			'whatsapp' => array( 'WhatsApp', 'https://wa.me/?text=' . $yl_title . '%20' . $yl_url ),
			'facebook' => array( 'Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' . $yl_url ),
			'x'        => array( 'X', 'https://x.com/intent/post?url=' . $yl_url . '&text=' . $yl_title ),
			'linkedin' => array( 'LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' . $yl_url ),
		);
		?>
		<div class="yl-cshare"><span><?php esc_html_e( 'Share', 'yalla-lms' ); ?></span>
		<?php foreach ( $yl_share as $yl_net => $yl_s ) : ?>
			<a href="<?php echo esc_url( $yl_s[1] ); ?>" target="_blank" rel="noopener nofollow" data-net="<?php echo esc_attr( $yl_net ); ?>"><?php echo esc_html( $yl_s[0] ); ?></a>
		<?php endforeach; ?>
		<button type="button" data-yl-copy="<?php echo esc_url( get_permalink() ); ?>" data-done="<?php esc_attr_e( 'Link copied', 'yalla-lms' ); ?>"><?php UI::e_icon( 'link', 15 ); ?><?php esc_html_e( 'Copy link', 'yalla-lms' ); ?></button>
		</div>
	<?php endif; ?>
	</div>
	</aside>
	</div>
</section>

<div class="yl-cwrap yl-cbody">
	<div class="yl-cmain">
	<?php $learn = Design::feature( 'benefits' ) ? Course::lines( $cid, 'benefits' ) : array(); if ( $learn ) : ?>
	<section class="yl-cbox"><h2><?php esc_html_e( 'What you’ll learn', 'yalla-lms' ); ?></h2><ul class="yl-cgrid">
		<?php
		foreach ( $learn as $l ) :
			?>
		<li><?php UI::e_icon( 'check', 16 ); ?><?php echo esc_html( $l ); ?></li><?php endforeach; ?></ul></section>
	<?php endif; ?>

	<?php if ( get_the_content() && Design::feature( 'description' ) ) : ?>
	<section class="yl-csec"><h2><?php esc_html_e( 'About this course', 'yalla-lms' ); ?></h2><div class="yl-prose"><?php the_content(); ?></div></section>
	<?php endif; ?>

	<?php if ( $tree && ( ! $s['coming_soon'] || $s['curriculum_preview'] || 'publish' === get_post_status() ) ) : ?>
	<section class="yl-csec">
	<h2><?php esc_html_e( 'Curriculum', 'yalla-lms' ); ?></h2>
		<?php if ( Course::show_summary() ) : ?>
	<p class="yl-cmut"><?php echo esc_html( sprintf( /* translators: %d: topics */ _n( '%d topic', '%d topics', count( $tree ), 'yalla-lms' ), count( $tree ) ) . ' · ' . sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $stats['lessons'], 'yalla-lms' ), $stats['lessons'] ) . ( $stats['runtime'] ? ' · ' . Video::runtime_label( $stats['runtime'] ) : '' ) ); ?></p>
	<?php endif; ?>
	<div class="yl-ccur">
		<?php foreach ( $tree as $i => $t ) : ?>
		<details<?php echo 0 === $i ? ' open' : ''; ?>><summary><span class="n"><?php echo esc_html( sprintf( '%02d', $i + 1 ) ); ?></span><b><?php echo esc_html( $t['title'] ); ?></b><span class="c"><?php echo count( $t['items'] ); ?></span></summary>
			<?php
			if ( $t['summary'] ) :
				?>
				<p class="yl-cmut"><?php echo esc_html( $t['summary'] ); ?></p><?php endif; ?>
		<ol>
			<?php
			foreach ( $t['items'] as $it ) :
				if ( 'publish' !== $it['status'] ) {
					continue;
				} $can = $enrolled || $s['public'] || ! empty( $it['preview'] );
				?>
		<li><?php UI::e_icon( 'assignment' === $it['type'] ? 'notebook-pen' : ( 'exam' === $it['type'] ? 'clipboard-check' : 'play' ), 15 ); ?>
				<?php
				if ( $can ) :
					?>
				<a href="<?php echo esc_url( $it['url'] ); ?>"><?php echo esc_html( $it['title'] ); ?></a>
					<?php
	else :
		?>
				<span><?php echo esc_html( $it['title'] ); ?></span><?php endif; ?>
				<?php
				if ( ! empty( $it['preview'] ) && ! $enrolled ) :
					?>
				<em><?php esc_html_e( 'Preview', 'yalla-lms' ); ?></em><?php endif; ?>
			<small><?php echo ! empty( $it['runtime'] ) ? esc_html( Video::runtime_label( $it['runtime'] ) ) : ''; ?></small>
		</li>
			<?php endforeach; ?></ol>
		</details>
		<?php endforeach; ?>
	</div>
	</section>
	<?php endif; ?>

	<?php $req = Design::feature( 'requirements' ) ? Course::lines( $cid, 'requirements' ) : array(); if ( $req ) : ?>
	<section class="yl-csec"><h2><?php esc_html_e( 'Requirements', 'yalla-lms' ); ?></h2><ul class="yl-clist">
		<?php
		foreach ( $req as $r ) :
			?>
		<li><?php echo esc_html( $r ); ?></li><?php endforeach; ?></ul></section>
	<?php endif; ?>
	<?php $aud = Design::feature( 'target_audience' ) ? Course::lines( $cid, 'audience' ) : array(); if ( $aud ) : ?>
	<section class="yl-csec"><h2><?php esc_html_e( 'Who it’s for', 'yalla-lms' ); ?></h2><ul class="yl-clist">
		<?php
		foreach ( $aud as $a ) :
			?>
		<li><?php echo esc_html( $a ); ?></li><?php endforeach; ?></ul></section>
	<?php endif; ?>
	<?php $news = $enrolled && Design::feature( 'announcements' ) ? \YallaLMS\Courses\Community::announcements( array( $cid ), 3 ) : array(); if ( $news ) : ?>
	<section class="yl-csec"><h2><?php esc_html_e( 'Announcements', 'yalla-lms' ); ?></h2>
		<?php
		foreach ( $news as $a ) :
			?>
			<article class="yl-cann"><time><?php echo esc_html( get_the_date( 'j M Y', $a ) ); ?></time><b><?php echo esc_html( $a->post_title ); ?></b><div class="yl-prose"><?php echo wp_kses_post( wpautop( $a->post_content ) ); ?></div></article><?php endforeach; ?>
	</section>
	<?php endif; ?>

	<?php
	$reviews = get_comments(
		array(
			'post_id' => $cid,
			'type'    => \YallaLMS\Courses\Community::REVIEW,
			'status'  => 'approve',
			'number'  => 20,
		)
	);
	$mine    = $uid ? \YallaLMS\Courses\Community::review_of( $uid, $cid ) : null;
	if ( ( $reviews || $enrolled ) && Design::feature( 'review' ) ) :
		?>
	<section class="yl-csec" id="reviews"><h2><?php esc_html_e( 'Reviews', 'yalla-lms' ); ?></h2>
		<?php if ( $rt['count'] ) : ?>
		<div class="yl-rsum"><div class="big"><b><?php echo esc_html( number_format_i18n( $rt['avg'], 1 ) ); ?></b><span class="yl-stars" style="--r:<?php echo esc_attr( $rt['avg'] ); ?>"></span><small><?php /* translators: %s: count */ echo esc_html( sprintf( _n( '%s review', '%s reviews', $rt['count'], 'yalla-lms' ), number_format_i18n( $rt['count'] ) ) ); ?></small></div>
		<ul>
			<?php
			foreach ( $rt['dist'] as $star => $num ) :
				?>
			<li><span><?php echo (int) $star; ?>★</span><i><i style="width:<?php echo (int) ( $rt['count'] ? $num * 100 / $rt['count'] : 0 ); ?>%"></i></i><small><?php echo (int) $num; ?></small></li><?php endforeach; ?></ul></div>
	<?php endif; ?>
		<?php
		if ( $enrolled ) :
			$my_rating = $mine ? (int) get_comment_meta( $mine->comment_ID, 'rating', true ) : 0;
			?>
		<form class="yl-rform" data-yl-review>
		<b><?php echo $mine ? esc_html__( 'Your review', 'yalla-lms' ) : esc_html__( 'Rate this course', 'yalla-lms' ); ?></b>
		<div class="yl-rpick" role="radiogroup" aria-label="<?php esc_attr_e( 'Rating', 'yalla-lms' ); ?>">
			<?php
			for ( $i = 5; $i >= 1; $i-- ) :
				?>
			<input type="radio" id="yl-r<?php echo (int) $i; ?>" name="rating" value="<?php echo (int) $i; ?>" <?php checked( $my_rating, $i ); ?>><label for="yl-r<?php echo (int) $i; ?>" title="<?php echo (int) $i; ?>">★</label><?php endfor; ?></div>
		<textarea name="text" rows="3" placeholder="<?php esc_attr_e( 'What did you like? What could be better?', 'yalla-lms' ); ?>"><?php echo $mine ? esc_textarea( $mine->comment_content ) : ''; ?></textarea>
		<div><button class="yl-cbtn pri sm" type="submit"><?php echo $mine ? esc_html__( 'Update review', 'yalla-lms' ) : esc_html__( 'Post review', 'yalla-lms' ); ?></button><span class="yl-rmsg" role="status"></span></div>
		</form>
	<?php endif; ?>
		<?php
		foreach ( $reviews as $rv ) :
			$rr = (int) get_comment_meta( $rv->comment_ID, 'rating', true );
			?>
		<article class="yl-review"><div class="yl-review-hd"><span class="yl-cav"><?php echo esc_html( mb_strtoupper( mb_substr( $rv->comment_author, 0, 1 ) ) ); ?></span><b><?php echo esc_html( $rv->comment_author ); ?></b><span class="yl-stars sm" style="--r:<?php echo (int) $rr; ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %d: stars */ __( '%d out of 5', 'yalla-lms' ), $rr ) ); ?>"></span><time><?php echo esc_html( human_time_diff( strtotime( $rv->comment_date_gmt . ' UTC' ) ) ); ?></time></div>
			<?php
			if ( $rv->comment_content ) :
				?>
				<p><?php echo esc_html( $rv->comment_content ); ?></p><?php endif; ?></article>
	<?php endforeach; ?>
	</section>
	<?php endif; ?>

	<?php if ( $enrolled && $s['attachments'] && yalla_lms()->protection() ) : ?>
	<section class="yl-csec"><h2><?php esc_html_e( 'Course files', 'yalla-lms' ); ?></h2><div class="yl-lfiles">
		<?php
		foreach ( $s['attachments'] as $f ) {
			echo yalla_lms()->protection()->render_file( array( 'id' => (int) $f ) ); /* phpcs:ignore WordPress.Security.EscapeOutput */ }
		?>
	</div></section>
	<?php endif; ?>
	</div>
</div>
</div>
<?php
Learning::page_close();
