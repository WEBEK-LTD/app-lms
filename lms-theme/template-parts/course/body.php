<?php
/**
 * Course page body: what you'll learn, about, curriculum, requirements,
 * instructors, reviews, announcements and files.
 *
 * @package Yalla
 */

use YallaLMS\Courses\Course;
use YallaLMS\Courses\Community;

defined( 'ABSPATH' ) || exit;

$yalla_cid       = (int) $args['id'];
$yalla_c         = yalla_theme_course( $yalla_cid );
$yalla_st        = yalla_theme_course_state( $yalla_cid );
$yalla_s         = $yalla_st['s'];
$yalla_f         = $yalla_st['feature'];
$yalla_noir      = 'noir' === yalla_theme_base_style();
$yalla_tree      = $yalla_st['tree'];
$yalla_show_tree = $yalla_tree && ( ! $yalla_s['coming_soon'] || $yalla_s['curriculum_preview'] || 'publish' === get_post_status( $yalla_cid ) );
$yalla_learn     = $yalla_f( 'benefits' ) ? Course::lines( $yalla_cid, 'benefits' ) : array();
$yalla_req       = $yalla_f( 'requirements' ) ? Course::lines( $yalla_cid, 'requirements' ) : array();
$yalla_aud       = $yalla_f( 'target_audience' ) ? Course::lines( $yalla_cid, 'audience' ) : array();
$yalla_mat       = $yalla_f( 'material' ) ? Course::lines( $yalla_cid, 'materials' ) : array();
$yalla_reviews   = get_comments(
	array(
		'post_id' => $yalla_cid,
		'type'    => Community::REVIEW,
		'status'  => 'approve',
		'number'  => 20,
	)
);
// A description designed in Yalla Editor shows (and can be edited in the editor's preview) even before it has text.
$yalla_has_about = $yalla_f( 'about' ) && $yalla_f( 'description' ) && ( '' !== trim( get_post_field( 'post_content', $yalla_cid ) ) || ( function_exists( 'yalla_editor_shows' ) && yalla_editor_shows( $yalla_cid ) ) );
$yalla_tabs      = array();
if ( $yalla_has_about || $yalla_learn ) {
	$yalla_tabs['about'] = __( 'Course info', 'yalla' );
}
if ( $yalla_show_tree ) {
	$yalla_tabs['curriculum'] = __( 'Curriculum', 'yalla' );
}
if ( $yalla_c['team'] && $yalla_f( 'instructor_info' ) ) {
	$yalla_tabs['instructor'] = __( 'Instructor', 'yalla' );
}
if ( $yalla_f( 'review' ) && ( $yalla_reviews || $yalla_st['enrolled'] ) ) {
	$yalla_tabs['reviews'] = __( 'Reviews', 'yalla' );
}
$yalla_news = $yalla_st['enrolled'] && $yalla_f( 'announcements' ) ? Community::announcements( array( $yalla_cid ), 3 ) : array();
if ( $yalla_news ) {
	$yalla_tabs['announcements'] = __( 'Announcements', 'yalla' );
}
?>
<div class="yl-wrap yl-cbody">
	<?php if ( count( $yalla_tabs ) > 1 ) : ?>
	<nav class="yl-ctabs" aria-label="<?php esc_attr_e( 'On this page', 'yalla' ); ?>">
		<?php
		$yalla_first = true;
		foreach ( $yalla_tabs as $yalla_k => $yalla_label ) {
			echo '<a href="#' . esc_attr( $yalla_k ) . '"' . ( $yalla_first ? ' class="on" aria-current="true"' : '' ) . '>' . esc_html( $yalla_label ) . '</a>';
			$yalla_first = false;
		}
		?>
	</nav>
	<?php endif; ?>

	<div class="yl-cgrid">
		<?php if ( $yalla_has_about || $yalla_learn ) : ?>
		<div class="yl-cinfo" id="about">
			<?php if ( $yalla_noir && $yalla_has_about ) : ?>
			<section class="yl-csec">
				<h2 class="yl-h2"><?php esc_html_e( 'About this course', 'yalla' ); ?></h2>
				<div class="yl-prose"><?php the_content(); ?></div>
			</section>
			<?php endif; ?>
			<?php if ( $yalla_learn ) : ?>
			<section class="yl-csec">
				<?php if ( ! $yalla_noir ) : ?>
				<p class="yl-eb"><?php esc_html_e( 'About this course', 'yalla' ); ?></p>
				<?php endif; ?>
				<h2 class="<?php echo $yalla_noir ? 'yl-h3' : 'yl-h2'; ?>"><?php esc_html_e( 'What you’ll learn', 'yalla' ); ?></h2>
				<ul class="yl-learn">
					<?php foreach ( $yalla_learn as $yalla_l ) : ?>
					<li><?php yalla_theme_e_icon( 'check', 18 ); ?><span><?php echo esc_html( $yalla_l ); ?></span></li>
					<?php endforeach; ?>
				</ul>
			</section>
			<?php endif; ?>
			<?php if ( ! $yalla_noir && $yalla_has_about ) : ?>
			<section class="yl-csec">
				<h2 class="yl-h3"><?php esc_html_e( 'About this course', 'yalla' ); ?></h2>
				<div class="yl-prose"><?php the_content(); ?></div>
			</section>
			<?php endif; ?>
		</div>
		<?php endif; ?>

		<?php if ( $yalla_show_tree ) : ?>
		<section class="yl-csec yl-curr" id="curriculum">
			<?php if ( ! $yalla_noir ) : ?>
			<p class="yl-eb"><?php esc_html_e( 'Curriculum', 'yalla' ); ?></p>
			<?php endif; ?>
			<div class="yl-row yl-between yl-curr-hd">
				<h2 class="<?php echo $yalla_noir ? 'yl-h3' : 'yl-h2'; ?>"><?php esc_html_e( 'Course content', 'yalla' ); ?></h2>
				<?php if ( ! method_exists( '\\YallaLMS\\Courses\\Course', 'show_summary' ) || \YallaLMS\Courses\Course::show_summary() ) : ?>
				<span class="yl-mut yl-sm">
					<?php
					$yalla_bits = array(
						/* translators: %d: topics */
						sprintf( _n( '%d topic', '%d topics', count( $yalla_tree ), 'yalla' ), count( $yalla_tree ) ),
						/* translators: %d: lessons */
						sprintf( _n( '%d lesson', '%d lessons', $yalla_c['lessons'], 'yalla' ), $yalla_c['lessons'] ),
					);
					if ( $yalla_c['exams'] ) {
						/* translators: %d: exams */
						$yalla_bits[] = sprintf( _n( '%d exam', '%d exams', $yalla_c['exams'], 'yalla' ), $yalla_c['exams'] );
					}
					echo wp_kses( yalla_theme_bidi_join( $yalla_bits ), array( 'bdi' => array() ) );
					?>
				</span>
				<?php endif; ?>
			</div>
			<div class="yl-topics">
				<?php
				foreach ( $yalla_tree as $yalla_i => $yalla_t ) :
					$yalla_items = array_values(
						array_filter(
							$yalla_t['items'],
							function ( $it ) {
								return 'publish' === $it['status'];
							}
						)
					);
					$yalla_secs  = 0;
					foreach ( $yalla_items as $yalla_it ) {
						$yalla_secs += isset( $yalla_it['runtime'] ) ? (int) $yalla_it['runtime'] : 0;
					}
					?>
				<details class="yl-topic"<?php echo 0 === $yalla_i ? ' open' : ''; ?>>
					<summary>
						<span class="yl-topic-n"><?php echo esc_html( $yalla_noir ? sprintf( '%02d', $yalla_i + 1 ) : (string) ( $yalla_i + 1 ) ); ?></span>
						<b><?php echo esc_html( $yalla_t['title'] ); ?></b>
						<span class="yl-mut yl-sm"><?php echo wp_kses( yalla_theme_bidi_join( array_filter( array( sprintf( /* translators: %d: items */ _n( '%d item', '%d items', count( $yalla_items ), 'yalla' ), count( $yalla_items ) ), yalla_theme_runtime( $yalla_secs ) ) ) ), array( 'bdi' => array() ) ); ?></span>
						<?php yalla_theme_e_icon( 'chevron-down', 18, 'yl-topic-c' ); ?>
					</summary>
					<?php if ( $yalla_t['summary'] ) : ?>
					<p class="yl-topic-sum yl-mut"><?php echo esc_html( $yalla_t['summary'] ); ?></p>
					<?php endif; ?>
					<ol>
						<?php
						foreach ( $yalla_items as $yalla_it ) :
							$yalla_can = $yalla_st['enrolled'] || $yalla_s['public'] || ! empty( $yalla_it['preview'] );
							?>
						<li>
							<?php yalla_theme_e_icon( yalla_theme_item_icon( $yalla_it ), 17, 'yl-mut' ); ?>
							<?php if ( $yalla_can && $yalla_it['url'] ) : ?>
							<a class="yl-grow" href="<?php echo esc_url( $yalla_it['url'] ); ?>"><?php echo esc_html( $yalla_it['title'] ); ?></a>
							<?php else : ?>
							<span class="yl-grow"><?php echo esc_html( $yalla_it['title'] ); ?></span>
							<?php endif; ?>
							<?php if ( ! empty( $yalla_it['preview'] ) && ! $yalla_st['enrolled'] ) : ?>
							<span class="yl-tag is-ok"><?php esc_html_e( 'Free preview', 'yalla' ); ?></span>
							<?php endif; ?>
							<?php if ( ! empty( $yalla_it['runtime'] ) ) : ?>
							<span class="yl-mut yl-tnum"><?php echo esc_html( yalla_theme_clock( $yalla_it['runtime'] ) ); ?></span>
							<?php endif; ?>
							<?php if ( ! $yalla_can ) : ?>
								<?php yalla_theme_e_icon( 'lock', 15, 'yl-mut' ); ?><span class="screen-reader-text"><?php esc_html_e( 'Locked', 'yalla' ); ?></span>
							<?php endif; ?>
						</li>
						<?php endforeach; ?>
					</ol>
				</details>
				<?php endforeach; ?>
			</div>
		</section>
		<?php endif; ?>
	</div>

	<?php if ( $yalla_req || $yalla_aud || $yalla_mat ) : ?>
	<div class="yl-three">
		<?php
		foreach ( array(
			array( __( 'Requirements', 'yalla' ), $yalla_req ),
			array( __( 'Who it’s for', 'yalla' ), $yalla_aud ),
			array( __( 'Material includes', 'yalla' ), $yalla_mat ),
		) as $yalla_box ) :
			if ( ! $yalla_box[1] ) {
				continue;
			}
			?>
		<section class="yl-card yl-three-b">
			<h2 class="yl-h4"><?php echo esc_html( $yalla_box[0] ); ?></h2>
			<ul>
				<?php foreach ( $yalla_box[1] as $yalla_l ) : ?>
				<li><?php yalla_theme_e_icon( 'check', 15 ); ?><span><?php echo esc_html( $yalla_l ); ?></span></li>
				<?php endforeach; ?>
			</ul>
		</section>
		<?php endforeach; ?>
	</div>
	<?php endif; ?>

	<?php
	/**
	 * After the course's main sections ("Better together" offers hook in here).
	 *
	 * @param int $course_id Course.
	 */
	do_action( 'yalla_theme_course_after_grid', $yalla_cid );
	?>

	<div class="yl-cpeople">
		<?php if ( $yalla_c['team'] && $yalla_f( 'instructor_info' ) ) : ?>
		<section class="yl-card yl-cins" id="instructor">
			<p class="yl-eb"><?php echo esc_html( count( $yalla_c['team'] ) > 1 ? __( 'Your instructors', 'yalla' ) : __( 'Your instructor', 'yalla' ) ); ?></p>
			<?php
			foreach ( $yalla_c['team'] as $yalla_u ) :
				$yalla_ist  = yalla_theme_instructor_stats( $yalla_u->ID );
				$yalla_bits = array( yalla_theme_instructor_role( $yalla_u->ID ) );
				if ( $yalla_ist['students'] ) {
					/* translators: %s: students */
					$yalla_bits[] = sprintf( _n( '%s student', '%s students', $yalla_ist['students'], 'yalla' ), yalla_theme_num( $yalla_ist['students'] ) );
				}
				/* translators: %d: courses */
				$yalla_bits[] = sprintf( _n( '%d course', '%d courses', count( $yalla_ist['courses'] ), 'yalla' ), count( $yalla_ist['courses'] ) );
				if ( $yalla_ist['reviews'] ) {
					/* translators: %s: rating */
					$yalla_bits[] = sprintf( __( '%s rating', 'yalla' ), yalla_theme_num( $yalla_ist['rating'], 1 ) );
				}
				?>
			<div class="yl-cins-p">
				<?php echo yalla_theme_person_photo( $yalla_u->ID, 'yl-cins-img', 'thumbnail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				<div>
					<h2 class="yl-h4"><a href="<?php echo esc_url( yalla_theme_instructor_url( $yalla_u->ID ) ); ?>"><?php echo esc_html( yalla_theme_person_name( $yalla_u ) ); ?></a></h2>
					<p class="yl-mut"><?php echo wp_kses( yalla_theme_bidi_join( $yalla_bits ), array( 'bdi' => array() ) ); ?></p>
				</div>
			</div>
				<?php if ( $yalla_u->description ) : ?>
			<p class="yl-cins-bio"><?php echo esc_html( wp_trim_words( $yalla_u->description, 40 ) ); ?></p>
			<?php endif; ?>
			<?php endforeach; ?>
		</section>
		<?php endif; ?>

		<?php if ( $yalla_f( 'review' ) && $yalla_c['reviews'] ) : ?>
		<section class="yl-card yl-rsum" aria-label="<?php esc_attr_e( 'Student ratings', 'yalla' ); ?>">
			<p class="yl-mut yl-sm"><?php esc_html_e( 'Student ratings and reviews', 'yalla' ); ?></p>
			<div class="yl-rsum-g">
				<div class="yl-rsum-big"><b><?php echo esc_html( yalla_theme_num( $yalla_c['rating'], 1 ) ); ?></b><?php echo yalla_theme_stars( $yalla_c['rating'], 16 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?><small class="yl-mut"><?php echo esc_html( sprintf( /* translators: %s: reviews */ _n( '%s review', '%s reviews', $yalla_c['reviews'], 'yalla' ), yalla_theme_num( $yalla_c['reviews'] ) ) ); ?></small></div>
				<ul class="yl-dist">
					<?php
					foreach ( $yalla_c['dist'] as $yalla_star => $yalla_num ) :
						$yalla_pct = $yalla_c['reviews'] ? (int) round( $yalla_num * 100 / $yalla_c['reviews'] ) : 0;
						?>
					<li><span><?php echo (int) $yalla_star; ?></span><i class="yl-bar"><i style="width:<?php echo (int) $yalla_pct; ?>%"></i></i><small><?php echo (int) $yalla_pct; ?>%</small></li>
					<?php endforeach; ?>
				</ul>
			</div>
		</section>
		<?php endif; ?>
	</div>

	<?php if ( isset( $yalla_tabs['reviews'] ) ) : ?>
	<section class="yl-csec yl-reviews" id="reviews">
		<h2 class="yl-h3"><?php esc_html_e( 'Reviews', 'yalla' ); ?></h2>
		<?php
		if ( $yalla_st['enrolled'] ) :
			$yalla_mine      = Community::review_of( $yalla_st['uid'], $yalla_cid );
			$yalla_my_rating = $yalla_mine ? (int) get_comment_meta( $yalla_mine->comment_ID, 'rating', true ) : 0;
			?>
		<form class="yl-rform yl-card" data-yl-review>
			<b><?php echo $yalla_mine ? esc_html__( 'Your review', 'yalla' ) : esc_html__( 'Rate this course', 'yalla' ); ?></b>
			<div class="yl-rpick" role="radiogroup" aria-label="<?php esc_attr_e( 'Rating', 'yalla' ); ?>">
				<?php for ( $yalla_i = 5; $yalla_i >= 1; $yalla_i-- ) : ?>
				<input type="radio" id="yl-r<?php echo (int) $yalla_i; ?>" name="rating" value="<?php echo (int) $yalla_i; ?>" <?php checked( $yalla_my_rating, $yalla_i ); ?>><label for="yl-r<?php echo (int) $yalla_i; ?>"><?php yalla_theme_e_icon( 'star', 24 ); ?><span class="screen-reader-text"><?php echo esc_html( sprintf( /* translators: %d: stars */ _n( '%d star', '%d stars', $yalla_i, 'yalla' ), $yalla_i ) ); ?></span></label>
				<?php endfor; ?>
			</div>
			<label class="screen-reader-text" for="yl-rtext"><?php esc_html_e( 'Your review', 'yalla' ); ?></label>
			<textarea id="yl-rtext" class="yl-field" name="text" rows="3" placeholder="<?php esc_attr_e( 'What did you like? What could be better?', 'yalla' ); ?>"><?php echo $yalla_mine ? esc_textarea( $yalla_mine->comment_content ) : ''; ?></textarea>
			<div class="yl-row"><button class="yl-btn is-cta is-sm" type="submit"><?php echo $yalla_mine ? esc_html__( 'Update review', 'yalla' ) : esc_html__( 'Post review', 'yalla' ); ?></button><span class="yl-rmsg" role="status"></span></div>
		</form>
		<?php endif; ?>
		<div class="yl-grid g2 yl-rlist">
			<?php
			foreach ( $yalla_reviews as $yalla_r ) {
				get_template_part(
					'template-parts/cards/review',
					null,
					array(
						'review'  => $yalla_r,
						'time'    => true,
						'context' => __( 'Student', 'yalla' ),
					)
				);
			}
			?>
		</div>
	</section>
	<?php endif; ?>

	<?php if ( $yalla_news ) : ?>
	<section class="yl-csec" id="announcements">
		<h2 class="yl-h3"><?php esc_html_e( 'Announcements', 'yalla' ); ?></h2>
		<?php foreach ( $yalla_news as $yalla_a ) : ?>
		<article class="yl-card yl-ann"><time class="yl-mut yl-sm"><?php echo esc_html( get_the_date( '', $yalla_a ) ); ?></time><h3 class="yl-h4"><?php echo esc_html( $yalla_a->post_title ); ?></h3><div class="yl-prose"><?php echo wp_kses_post( wpautop( $yalla_a->post_content ) ); ?></div></article>
		<?php endforeach; ?>
	</section>
	<?php endif; ?>

	<?php if ( $yalla_st['enrolled'] && $yalla_s['attachments'] && yalla_lms()->protection() ) : ?>
	<section class="yl-csec">
		<h2 class="yl-h3"><?php esc_html_e( 'Course files', 'yalla' ); ?></h2>
		<div class="yl-lfiles">
			<?php
			foreach ( $yalla_s['attachments'] as $yalla_file ) {
				echo yalla_lms()->protection()->render_file( array( 'id' => (int) $yalla_file ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the plugin's file markup.
			}
			?>
		</div>
	</section>
	<?php endif; ?>
</div>
