<?php
/**
 * Course page (Yalla LMS) in the Yalla Academy look: the title in the dark
 * hero, the video or photo, the description, then what you'll learn, the
 * curriculum, requirements, instructors and reviews (each following Yalla LMS ›
 * Settings › Design › Course Page Sections), and the enrolment box with the
 * plugin's own buttons and rules.
 *
 * @package Yalla
 */

use YallaLMS\Courses\Course;
use YallaLMS\Courses\Community;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Learning;
use YallaLMS\Courses\Video;

defined( 'ABSPATH' ) || exit;

yalla_ac_header_mode( 'shell' );
get_header();

while ( have_posts() ) :
	the_post();
	$yalla_ac_cid  = get_the_ID();
	$yalla_ac_c    = yalla_theme_course( $yalla_ac_cid );
	$yalla_ac_st   = yalla_theme_course_state( $yalla_ac_cid );
	$yalla_ac_s    = $yalla_ac_st['s'];
	$yalla_ac_row  = $yalla_ac_st['row'];
	$yalla_ac_f    = $yalla_ac_st['feature'];
	$yalla_ac_cat  = $yalla_ac_c['cats'] ? $yalla_ac_c['cats'][0] : null;
	$yalla_ac_tree = $yalla_ac_st['tree'];
	$yalla_ac_show = $yalla_ac_tree && ( ! $yalla_ac_s['coming_soon'] || $yalla_ac_s['curriculum_preview'] || 'publish' === get_post_status( $yalla_ac_cid ) );

	$yalla_ac_learn   = $yalla_ac_f( 'benefits' ) ? Course::lines( $yalla_ac_cid, 'benefits' ) : array();
	$yalla_ac_lists   = array_filter(
		array(
			__( 'Requirements', 'yalla' )     => $yalla_ac_f( 'requirements' ) ? Course::lines( $yalla_ac_cid, 'requirements' ) : array(),
			__( 'Who it is for', 'yalla' )    => $yalla_ac_f( 'target_audience' ) ? Course::lines( $yalla_ac_cid, 'audience' ) : array(),
			__( 'What you receive', 'yalla' ) => $yalla_ac_f( 'material' ) ? Course::lines( $yalla_ac_cid, 'materials' ) : array(),
		)
	);
	$yalla_ac_reviews = $yalla_ac_f( 'review' ) ? get_comments(
		array(
			'post_id' => $yalla_ac_cid,
			'type'    => Community::REVIEW,
			'status'  => 'approve',
			'number'  => 12,
		)
	) : array();
	?>
	<section class="yac-hero-page yac-hero-page--course wrap">
		<?php yalla_ac_breadcrumbs(); ?>
		<?php if ( $yalla_ac_cat ) : ?>
			<a class="yac-tag yac-tag--white yac-course-badge" href="<?php echo esc_url( get_term_link( $yalla_ac_cat ) ); ?>"><?php echo esc_html( $yalla_ac_cat->name ); ?></a>
		<?php endif; ?>
		<h1 class="yac-hero-page__title"><?php the_title(); ?></h1>
		<?php if ( has_excerpt() ) : ?>
			<p class="yac-hero-page__text"><?php echo esc_html( get_the_excerpt() ); ?></p>
		<?php endif; ?>
		<?php
		$yalla_ac_meta = array_filter(
			array(
				$yalla_ac_c['level'],
				$yalla_ac_c['lessons'] ? sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $yalla_ac_c['lessons'], 'yalla' ), $yalla_ac_c['lessons'] ) : '',
				$yalla_ac_c['runtime'] ? yalla_theme_runtime( $yalla_ac_c['runtime'] ) : '',
				$yalla_ac_c['students'] && $yalla_ac_f( 'total_enrolled' ) ? sprintf( /* translators: %d: students */ _n( '%d student', '%d students', $yalla_ac_c['students'], 'yalla' ), $yalla_ac_c['students'] ) : '',
			)
		);
		if ( $yalla_ac_meta ) :
			?>
			<ul class="yac-course-meta">
				<?php foreach ( $yalla_ac_meta as $yalla_ac_m ) : ?>
					<li><?php echo esc_html( $yalla_ac_m ); ?></li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>
	</section>
	<?php yalla_ac_shell_close(); ?>

	<div class="wrap yac-course" data-yl-course="<?php echo (int) $yalla_ac_cid; ?>">
		<div class="yac-course__main">
			<div class="yac-course__media">
				<?php
				if ( Video::has( $yalla_ac_s['intro_video'] ) ) {
					echo Video::render( $yalla_ac_s['intro_video'], get_the_title(), true ); // phpcs:ignore WordPress.Security.EscapeOutput -- the plugin's player markup.
				} elseif ( has_post_thumbnail() ) {
					the_post_thumbnail(
						'large',
						array(
							'class'         => 'yac-course__img',
							'loading'       => 'eager',
							'fetchpriority' => 'high',
						)
					);
				} else {
					echo '<span class="yac-grid-bg yac-course__ph"></span>';
				}
				?>
			</div>

			<?php if ( $yalla_ac_f( 'about' ) && $yalla_ac_f( 'description' ) && ( '' !== trim( get_the_content() ) || ( function_exists( 'yalla_editor_shows' ) && yalla_editor_shows( get_the_ID() ) ) ) ) : ?>
				<div class="yac-course__about" id="about">
					<p class="yac-kicker"><?php esc_html_e( 'About this course', 'yalla' ); ?></p>
					<h2 class="yac-h2"><?php esc_html_e( 'Course description', 'yalla' ); ?></h2>
					<div class="yac-prose yac-course__desc">
						<?php the_content(); ?>
					</div>
				</div>
			<?php endif; ?>

			<?php if ( $yalla_ac_learn ) : ?>
				<section class="yac-course__sec" id="learn">
					<p class="yac-kicker"><?php esc_html_e( 'Outcomes', 'yalla' ); ?></p>
					<h2 class="yac-h2"><?php esc_html_e( 'What you’ll learn', 'yalla' ); ?></h2>
					<ul class="yac-checks">
						<?php foreach ( $yalla_ac_learn as $yalla_ac_l ) : ?>
							<li><?php echo yalla_ac_icon( 'check', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput ?><span><?php echo esc_html( $yalla_ac_l ); ?></span></li>
						<?php endforeach; ?>
					</ul>
				</section>
			<?php endif; ?>

			<?php if ( $yalla_ac_show ) : ?>
				<section class="yac-course__sec" id="curriculum">
					<p class="yac-kicker"><?php esc_html_e( 'Curriculum', 'yalla' ); ?></p>
					<h2 class="yac-h2"><?php esc_html_e( 'What’s inside', 'yalla' ); ?></h2>
					<div class="yac-curr">
						<?php foreach ( $yalla_ac_tree as $yalla_ac_i => $yalla_ac_t ) : ?>
							<?php
							$yalla_ac_items = array_values(
								array_filter(
									$yalla_ac_t['items'],
									function ( $it ) {
										return 'publish' === $it['status'];
									}
								)
							);
							?>
							<details class="yac-curr__topic"<?php echo 0 === $yalla_ac_i ? ' open' : ''; ?>>
								<summary>
									<span class="yac-curr__n"><?php echo esc_html( str_pad( (string) ( $yalla_ac_i + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span>
									<span class="yac-curr__t"><?php echo esc_html( $yalla_ac_t['title'] ); ?></span>
									<span class="yac-curr__c"><?php echo esc_html( sprintf( /* translators: %d: items */ _n( '%d item', '%d items', count( $yalla_ac_items ), 'yalla' ), count( $yalla_ac_items ) ) ); ?></span>
									<?php echo yalla_ac_icon( 'chev', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
								</summary>
								<ol class="yac-curr__list">
									<?php foreach ( $yalla_ac_items as $yalla_ac_it ) : ?>
										<?php
										$yalla_ac_open = $yalla_ac_st['enrolled'] || ! empty( $yalla_ac_it['preview'] ) || ! empty( $yalla_ac_s['public'] );
										$yalla_ac_kind = isset( $yalla_ac_it['type'] ) ? $yalla_ac_it['type'] : 'lesson';
										$yalla_ac_ic   = 'lesson' === $yalla_ac_kind ? 'play' : ( 'exam' === $yalla_ac_kind ? 'check' : 'book' );
										?>
										<li class="yac-curr__item<?php echo $yalla_ac_open ? '' : ' is-locked'; ?>">
											<span class="yac-curr__ic"><?php echo yalla_ac_icon( $yalla_ac_ic, 15 ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
											<?php if ( $yalla_ac_open && ! empty( $yalla_ac_it['url'] ) ) : ?>
												<a href="<?php echo esc_url( $yalla_ac_it['url'] ); ?>"><?php echo esc_html( $yalla_ac_it['title'] ); ?></a>
											<?php else : ?>
												<span><?php echo esc_html( $yalla_ac_it['title'] ); ?></span>
											<?php endif; ?>
											<?php if ( ! empty( $yalla_ac_it['preview'] ) && ! $yalla_ac_st['enrolled'] ) : ?>
												<em class="yac-curr__free"><?php esc_html_e( 'Preview', 'yalla' ); ?></em>
											<?php elseif ( ! $yalla_ac_open ) : ?>
												<span class="yac-curr__lock"><?php echo yalla_ac_icon( 'lock', 14 ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
											<?php endif; ?>
										</li>
									<?php endforeach; ?>
								</ol>
							</details>
						<?php endforeach; ?>
					</div>
				</section>
			<?php endif; ?>

			<?php if ( $yalla_ac_lists ) : ?>
				<section class="yac-course__sec yac-course__lists">
					<?php foreach ( $yalla_ac_lists as $yalla_ac_h => $yalla_ac_lines ) : ?>
						<div class="yac-course__list">
							<h3><?php echo esc_html( $yalla_ac_h ); ?></h3>
							<ul>
								<?php foreach ( $yalla_ac_lines as $yalla_ac_l ) : ?>
									<li><?php echo esc_html( $yalla_ac_l ); ?></li>
								<?php endforeach; ?>
							</ul>
						</div>
					<?php endforeach; ?>
				</section>
			<?php endif; ?>

			<?php if ( $yalla_ac_c['team'] && $yalla_ac_f( 'instructor_info' ) ) : ?>
				<section class="yac-course__sec" id="instructor">
					<p class="yac-kicker"><?php esc_html_e( 'Your tutors', 'yalla' ); ?></p>
					<h2 class="yac-h2"><?php echo esc_html( _n( 'Instructor', 'Instructors', count( $yalla_ac_c['team'] ), 'yalla' ) ); ?></h2>
					<div class="yac-tutors">
						<?php foreach ( $yalla_ac_c['team'] as $yalla_ac_u ) : ?>
							<?php $yalla_ac_head = (string) get_user_meta( $yalla_ac_u->ID, 'yalla_headline', true ); ?>
							<div class="yac-tutor">
								<?php echo yalla_ac_account_avatar( $yalla_ac_u, 'yac-tutor__ava' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
								<div>
									<b><?php echo esc_html( yalla_theme_person_name( $yalla_ac_u ) ); ?></b>
									<?php if ( $yalla_ac_head ) : ?>
										<span><?php echo esc_html( $yalla_ac_head ); ?></span>
									<?php endif; ?>
									<?php if ( $yalla_ac_u->description ) : ?>
										<p><?php echo esc_html( wp_trim_words( $yalla_ac_u->description, 40 ) ); ?></p>
									<?php endif; ?>
								</div>
							</div>
						<?php endforeach; ?>
					</div>
				</section>
			<?php endif; ?>

			<?php if ( $yalla_ac_f( 'review' ) && ( $yalla_ac_reviews || $yalla_ac_st['enrolled'] ) ) : ?>
				<section class="yac-course__sec" id="reviews">
					<p class="yac-kicker"><?php esc_html_e( 'Reviews', 'yalla' ); ?></p>
					<h2 class="yac-h2">
						<?php
						echo $yalla_ac_c['reviews'] ? esc_html( sprintf( /* translators: 1: rating, 2: number of reviews */ _n( '%1$s from %2$d review', '%1$s from %2$d reviews', $yalla_ac_c['reviews'], 'yalla' ), number_format_i18n( $yalla_ac_c['rating'], 1 ), $yalla_ac_c['reviews'] ) ) : esc_html__( 'Be the first to review', 'yalla' );
						?>
					</h2>
					<?php if ( $yalla_ac_reviews ) : ?>
						<div class="yac-reviews">
							<?php foreach ( $yalla_ac_reviews as $yalla_ac_r ) : ?>
								<?php $yalla_ac_stars = (int) get_comment_meta( $yalla_ac_r->comment_ID, 'rating', true ); ?>
								<figure class="yac-review">
									<div class="yac-review__stars" aria-label="<?php echo esc_attr( sprintf( /* translators: %d: stars */ __( '%d out of 5', 'yalla' ), $yalla_ac_stars ) ); ?>"><?php echo esc_html( str_repeat( '★', max( 0, min( 5, $yalla_ac_stars ) ) ) . str_repeat( '☆', 5 - max( 0, min( 5, $yalla_ac_stars ) ) ) ); ?></div>
									<blockquote><?php echo esc_html( $yalla_ac_r->comment_content ); ?></blockquote>
									<figcaption><b><?php echo esc_html( $yalla_ac_r->comment_author ); ?></b><span><?php echo esc_html( get_comment_date( '', $yalla_ac_r ) ); ?></span></figcaption>
								</figure>
							<?php endforeach; ?>
						</div>
					<?php endif; ?>
					<?php if ( $yalla_ac_st['enrolled'] ) : ?>
						<form class="yac-rform" data-yl-review>
							<p class="yac-rform__h"><?php esc_html_e( 'Your review', 'yalla' ); ?></p>
							<div class="yac-rform__stars" role="radiogroup" aria-label="<?php esc_attr_e( 'Rating', 'yalla' ); ?>">
								<?php for ( $yalla_ac_n = 1; $yalla_ac_n <= 5; $yalla_ac_n++ ) : ?>
									<label><input type="radio" name="rating" value="<?php echo (int) $yalla_ac_n; ?>"><span aria-hidden="true">★</span><span class="screen-reader-text"><?php echo esc_html( sprintf( /* translators: %d: stars */ _n( '%d star', '%d stars', $yalla_ac_n, 'yalla' ), $yalla_ac_n ) ); ?></span></label>
								<?php endfor; ?>
							</div>
							<textarea name="text" rows="4" placeholder="<?php esc_attr_e( 'What did you think of the course?', 'yalla' ); ?>"></textarea>
							<button class="yac-btn yac-btn--navy yac-btn--sm" type="submit"><?php esc_html_e( 'Post review', 'yalla' ); ?></button>
							<p class="yl-rmsg" role="status"></p>
						</form>
					<?php endif; ?>
				</section>
			<?php endif; ?>
		</div>

		<aside class="yac-course__side" id="enrol" aria-label="<?php esc_attr_e( 'Enrolment', 'yalla' ); ?>">
			<div class="yac-enrol">
				<?php if ( $yalla_ac_st['notice'] ) : ?>
					<p class="yac-enrol__note"><?php esc_html_e( 'Enrol in the course to open its lessons.', 'yalla' ); ?></p>
				<?php endif; ?>
				<?php if ( $yalla_ac_st['enrolled'] ) : ?>
					<div class="yac-enrol__head">
						<span class="yac-enrol__label"><?php echo 'completed' === $yalla_ac_row['status'] ? esc_html__( 'Completed', 'yalla' ) : esc_html__( 'Your progress', 'yalla' ); ?></span>
						<b class="yac-enrol__pct"><?php echo (int) $yalla_ac_row['progress']; ?>%</b>
					</div>
					<?php if ( $yalla_ac_f( 'progress_bar' ) ) : ?>
						<div class="yac-enrol__bar"><i style="width:<?php echo (int) $yalla_ac_row['progress']; ?>%"></i></div>
					<?php endif; ?>
					<div class="yac-enrol__ctas">
						<a class="yac-btn yac-btn--red yac-btn--lg yac-btn--block" href="<?php echo esc_url( Learning::resume_url( $yalla_ac_st['uid'], $yalla_ac_cid ) ); ?>"><?php echo $yalla_ac_row['progress'] ? esc_html__( 'Continue learning', 'yalla' ) : esc_html__( 'Start learning', 'yalla' ); ?></a>
						<?php
						$yalla_ac_cert = class_exists( '\YallaLMS\Courses\Certificates' ) ? \YallaLMS\Courses\Certificates::of( $yalla_ac_st['uid'], $yalla_ac_cid ) : null;
						if ( $yalla_ac_cert ) :
							?>
							<a class="yac-btn yac-btn--outline yac-btn--block" href="<?php echo esc_url( \YallaLMS\Courses\Certificates::url( $yalla_ac_cert['code'] ) ); ?>"><?php esc_html_e( 'View your certificate', 'yalla' ); ?></a>
						<?php endif; ?>
						<?php if ( method_exists( Learning::class, 'can_complete' ) && Learning::can_complete( $yalla_ac_row ) ) : ?>
							<button class="yac-btn yac-btn--outline yac-btn--block" type="button" data-yl-complete-course><?php esc_html_e( 'Complete the course', 'yalla' ); ?></button>
						<?php endif; ?>
						<?php if ( method_exists( Learning::class, 'can_restart' ) && Learning::can_restart( $yalla_ac_st['uid'], $yalla_ac_cid ) ) : ?>
							<button class="yac-btn yac-btn--outline yac-btn--block" type="button" data-yl-retake data-yl-ask="<?php esc_attr_e( 'Reset your progress in this course and start again?', 'yalla' ); ?>"><?php echo 'completed' === $yalla_ac_row['status'] ? esc_html__( 'Take the course again', 'yalla' ) : esc_html__( 'Reset progress', 'yalla' ); ?></button>
						<?php endif; ?>
					</div>
					<?php if ( $yalla_ac_row['expires_at'] ) : ?>
						<p class="yac-enrol__fine"><?php echo esc_html( sprintf( /* translators: %s: date */ __( 'Access until %s', 'yalla' ), wp_date( get_option( 'date_format' ), strtotime( $yalla_ac_row['expires_at'] . ' UTC' ) ) ) ); ?></p>
					<?php endif; ?>
				<?php else : ?>
					<div class="yac-enrol__head">
						<span class="yac-enrol__label"><?php echo $yalla_ac_c['free'] ? esc_html__( 'Price', 'yalla' ) : esc_html__( 'Course fee', 'yalla' ); ?></span>
						<?php if ( $yalla_ac_cat ) : ?>
							<span class="yac-tag"><?php echo esc_html( $yalla_ac_cat->name ); ?></span>
						<?php endif; ?>
					</div>
					<div class="yac-enrol__price"><?php echo wp_kses_post( yalla_ac_course_price_html( $yalla_ac_cid, 'enrol' ) ); ?></div>
					<div class="yac-enrol__ctas">
						<?php if ( $yalla_ac_s['public'] ) : ?>
							<?php $yalla_ac_first = Curriculum::items( $yalla_ac_cid ); ?>
							<a class="yac-btn yac-btn--red yac-btn--lg yac-btn--block" href="<?php echo esc_url( $yalla_ac_first ? $yalla_ac_first[0]['url'] : '#curriculum' ); ?>"><?php esc_html_e( 'Start learning', 'yalla' ); ?></a>
							<p class="yac-enrol__fine"><?php esc_html_e( 'Open to everyone. No enrolment needed.', 'yalla' ); ?></p>
						<?php elseif ( is_wp_error( $yalla_ac_st['open'] ) ) : ?>
							<button class="yac-btn yac-btn--red yac-btn--lg yac-btn--block" type="button" disabled><?php echo esc_html( $yalla_ac_st['open']->get_error_message() ); ?></button>
						<?php elseif ( $yalla_ac_st['missing'] ) : ?>
							<button class="yac-btn yac-btn--red yac-btn--lg yac-btn--block" type="button" disabled><?php esc_html_e( 'Finish the required courses first', 'yalla' ); ?></button>
							<ul class="yac-enrol__req">
								<?php foreach ( $yalla_ac_st['missing'] as $yalla_ac_m ) : ?>
									<li><a href="<?php echo esc_url( get_permalink( $yalla_ac_m ) ); ?>"><?php echo esc_html( get_the_title( $yalla_ac_m ) ); ?></a></li>
								<?php endforeach; ?>
							</ul>
						<?php elseif ( Course::is_free( $yalla_ac_cid ) ) : ?>
							<button class="yac-btn yac-btn--red yac-btn--lg yac-btn--block" type="button" data-yl-enrol><?php esc_html_e( 'Enrol for free', 'yalla' ); ?></button>
						<?php else : ?>
							<?php
							/** This filter is documented in yalla-lms/templates/course/single.php */
							echo apply_filters( 'yalla_lms_buy_button', '<button class="yl-cbtn pri" type="button" disabled>' . esc_html__( 'Sales open soon', 'yalla' ) . '</button>', $yalla_ac_cid ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped,WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- the plugin's filter; its callbacks return escaped markup.
							?>
						<?php endif; ?>
						<?php
						if ( $yalla_ac_st['uid'] && $yalla_ac_f( 'wishlist' ) ) :
							$yalla_ac_wished = in_array( $yalla_ac_cid, array_map( 'intval', Community::wishlist( $yalla_ac_st['uid'] ) ), true );
							?>
							<button class="yac-btn yac-btn--outline yac-btn--block yac-wish<?php echo $yalla_ac_wished ? ' on' : ''; ?>" type="button" data-yl-wish aria-pressed="<?php echo $yalla_ac_wished ? 'true' : 'false'; ?>"><span class="off"><?php esc_html_e( 'Save to wishlist', 'yalla' ); ?></span><span class="on"><?php esc_html_e( 'Saved to your wishlist', 'yalla' ); ?></span></button>
						<?php endif; ?>
					</div>
					<?php
					$yalla_ac_left = Course::seats_left( $yalla_ac_cid );
					if ( null !== $yalla_ac_left && $yalla_ac_left > 0 && $yalla_ac_left <= 10 ) :
						?>
						<p class="yac-enrol__fine"><?php echo esc_html( sprintf( /* translators: %d: seats */ _n( 'Only %d seat left', 'Only %d seats left', $yalla_ac_left, 'yalla' ), $yalla_ac_left ) ); ?></p>
					<?php endif; ?>
				<?php endif; ?>
				<p class="yl-cmsg yac-enrol__msg" role="alert" hidden></p>
				<ul class="yac-enrol__notes">
					<li><?php echo yalla_ac_icon( 'clock', 17 ); // phpcs:ignore WordPress.Security.EscapeOutput ?><?php echo (int) $yalla_ac_s['expiry_days'] ? esc_html( sprintf( /* translators: %d: days */ _n( '%d day of access', '%d days of access', (int) $yalla_ac_s['expiry_days'], 'yalla' ), (int) $yalla_ac_s['expiry_days'] ) ) : esc_html__( 'Lifetime access', 'yalla' ); ?></li>
					<?php if ( method_exists( Course::class, 'show_certificate' ) ? Course::show_certificate( $yalla_ac_cid ) : 'none' !== $yalla_ac_s['certificate'] ) : ?>
						<li><?php echo yalla_ac_icon( 'award', 17 ); // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'Certificate anyone can verify', 'yalla' ); ?></li>
					<?php endif; ?>
					<?php if ( ! $yalla_ac_c['free'] && ! $yalla_ac_st['enrolled'] ) : ?>
						<li><?php echo yalla_ac_icon( 'lock', 17 ); // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'Secure checkout', 'yalla' ); ?></li>
					<?php endif; ?>
					<li><?php echo yalla_ac_icon( 'screen', 17 ); // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'Instant access in your student dashboard', 'yalla' ); ?></li>
				</ul>
				<?php if ( $yalla_ac_f( 'social_share' ) ) : ?>
					<button class="yac-enrol__share" type="button" data-yac-copy="<?php echo esc_url( get_permalink() ); ?>"><?php echo yalla_ac_icon( 'link', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput ?><span><?php esc_html_e( 'Copy the course link', 'yalla' ); ?></span></button>
				<?php endif; ?>
			</div>
		</aside>
	</div>
	<?php
endwhile;

get_footer();
