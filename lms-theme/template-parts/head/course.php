<?php
/**
 * Course hero: title, facts, instructors and the enrol card.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_cid       = (int) $args['course'];
$yalla_c         = yalla_theme_course( $yalla_cid );
$yalla_st        = yalla_theme_course_state( $yalla_cid );
$yalla_f         = $yalla_st['feature'];
$yalla_noir      = 'noir' === yalla_theme_base_style();
$yalla_has_video = class_exists( '\YallaLMS\Courses\Video' ) && \YallaLMS\Courses\Video::has( $yalla_st['s']['intro_video'] );
?>
<div class="yl-wrap yl-chero">
	<?php yalla_theme_crumbs( $args['crumbs'] ); ?>
	<div class="yl-chero-g">
		<div class="yl-chero-main">
			<p class="yl-chero-tags">
				<?php if ( $yalla_noir ) : ?>
					<?php if ( $yalla_c['cat'] ) : ?>
					<b class="yl-brand-t"><?php echo esc_html( $yalla_c['cat'] ); ?></b>
					<?php endif; ?>
					<?php if ( $yalla_f( 'level' ) && $yalla_c['level'] ) : ?>
					<span><?php echo esc_html( $yalla_c['level'] ); ?></span>
					<?php endif; ?>
					<?php if ( $yalla_f( 'update_date' ) ) : ?>
					<span><?php echo esc_html( sprintf( /* translators: %s: date */ __( 'Updated %s', 'yalla' ), get_the_modified_date( 'M Y', $yalla_cid ) ) ); ?></span>
					<?php endif; ?>
				<?php else : ?>
					<?php if ( $yalla_c['coming'] ) : ?>
					<span class="yl-tag is-brand"><?php esc_html_e( 'Coming soon', 'yalla' ); ?></span>
					<?php elseif ( $yalla_c['free'] ) : ?>
					<span class="yl-tag is-brand"><?php esc_html_e( 'Free course', 'yalla' ); ?></span>
					<?php endif; ?>
					<span class="yl-chip is-panel"><?php echo wp_kses( yalla_theme_bidi_join( array_filter( array( $yalla_c['cat'], $yalla_f( 'level' ) ? $yalla_c['level'] : '' ) ) ), array( 'bdi' => array() ) ); ?></span>
				<?php endif; ?>
			</p>
			<h1 class="yl-h1 yl-chero-t"<?php yalla_theme_e_lang_attr( get_the_title() ); ?>><?php the_title(); ?></h1>
			<?php if ( has_excerpt() ) : ?>
			<p class="yl-lead"<?php yalla_theme_e_lang_attr( get_the_excerpt() ); ?>><?php echo esc_html( get_the_excerpt() ); ?></p>
			<?php endif; ?>
			<?php
			// Yalla LMS › Design › Page Features › Author: "Created by …", apart from the instructors.
			$yalla_au = (int) get_post_field( 'post_author', $yalla_cid );
			if ( $yalla_f( 'author' ) && $yalla_au && get_userdata( $yalla_au ) ) :
				?>
			<p class="yl-cauthor yl-mut"><?php echo wp_kses( sprintf( /* translators: %s: author name, linked */ __( 'Created by %s', 'yalla' ), '<a href="' . esc_url( yalla_theme_instructor_url( $yalla_au ) ) . '">' . esc_html( yalla_theme_person_name( $yalla_au ) ) . '</a>' ), array( 'a' => array( 'href' => array() ) ) ); ?></p>
			<?php endif; ?>
			<?php if ( $yalla_noir ) : ?>
			<div class="yl-row yl-chero-btns">
				<?php if ( $yalla_st['enrolled'] && class_exists( '\YallaLMS\Courses\Learning' ) ) : // Enrolled: straight to the next lesson, as the card's button. ?>
				<a class="yl-btn is-pri is-lg" href="<?php echo esc_url( \YallaLMS\Courses\Learning::resume_url( $yalla_st['uid'], $yalla_cid ) ); ?>"><?php echo ! empty( $yalla_st['row']['progress'] ) ? esc_html__( 'Continue learning', 'yalla' ) : esc_html__( 'Start learning', 'yalla' ); ?></a>
				<?php else : ?>
				<a class="yl-btn is-pri is-lg" href="#enrol"><?php echo esc_html( $yalla_st['enrolled'] ? __( 'Continue learning', 'yalla' ) : ( $yalla_c['free'] ? __( 'Enrol for free', 'yalla' ) : sprintf( /* translators: %s: price */ __( 'Enrol now — %s', 'yalla' ), $yalla_c['price_label'] ) ) ); ?></a>
				<?php endif; ?>
				<a class="yl-btn is-ghost is-lg" href="#curriculum"><?php yalla_theme_e_icon( 'list', 17 ); ?><?php esc_html_e( 'See the curriculum', 'yalla' ); ?></a>
			</div>
			<?php endif; ?>
			<ul class="yl-cfacts">
				<?php if ( $yalla_c['reviews'] && $yalla_f( 'review' ) ) : ?>
				<li><?php yalla_theme_e_icon( 'star', 15, 'yl-star' ); ?><b><?php echo esc_html( yalla_theme_num( $yalla_c['rating'], 1 ) ); ?></b><span>(<?php echo esc_html( yalla_theme_num( $yalla_c['reviews'] ) ); ?>)</span></li>
				<?php endif; ?>
				<?php if ( $yalla_c['students'] && $yalla_f( 'total_enrolled' ) ) : ?>
				<li><?php yalla_theme_e_icon( 'users', 16 ); ?><?php echo esc_html( sprintf( /* translators: %s: students */ _n( '%s student', '%s students', $yalla_c['students'], 'yalla' ), yalla_theme_num( $yalla_c['students'] ) ) ); ?></li>
				<?php endif; ?>
				<?php if ( $yalla_c['lessons'] ) : ?>
				<li><?php yalla_theme_e_icon( 'book', 16 ); ?><?php echo esc_html( sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $yalla_c['lessons'], 'yalla' ), $yalla_c['lessons'] ) ); ?></li>
				<?php endif; ?>
				<?php if ( $yalla_c['runtime'] && $yalla_f( 'duration' ) ) : ?>
				<li><?php yalla_theme_e_icon( 'clock', 16 ); ?><?php echo esc_html( yalla_theme_runtime( $yalla_c['runtime'] ) ); ?></li>
				<?php endif; ?>
				<?php if ( $yalla_c['team'] && $yalla_f( 'instructor_info' ) && ! $yalla_noir ) : ?>
				<li><?php yalla_theme_e_icon( 'user', 16 ); ?><?php echo esc_html( implode( ', ', array_map( 'yalla_theme_person_name', $yalla_c['team'] ) ) ); ?></li>
				<?php endif; ?>
			</ul>
			<?php if ( $yalla_noir && $yalla_c['team'] && $yalla_f( 'instructor_info' ) ) : ?>
			<div class="yl-cteam">
				<span class="yl-avs">
				<?php
				foreach ( array_slice( $yalla_c['team'], 0, 3 ) as $yalla_u ) {
					echo yalla_theme_person_photo( $yalla_u->ID, 'yl-av', 'thumbnail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				}
				?>
				</span>
				<span><b><?php echo esc_html( implode( ' & ', array_map( 'yalla_theme_person_name', $yalla_c['team'] ) ) ); ?></b><span class="yl-mut"><?php echo esc_html( yalla_theme_instructor_role( $yalla_c['team'][0]->ID ) ); ?></span></span>
			</div>
			<?php endif; ?>
		</div>
		<?php get_template_part( 'template-parts/course/buy', null, array( 'id' => $yalla_cid ) ); ?>
	</div>
	<?php if ( yalla_fl_active() ) : ?>
		<?php yalla_fl_course_tiles( $yalla_c ); ?>
	<?php elseif ( $yalla_noir ) : ?>
	<dl class="yl-stats is-tiles yl-cstats">
		<div class="yl-tile"><dt><?php esc_html_e( 'Student rating', 'yalla' ); ?></dt><dd><?php echo $yalla_c['reviews'] ? esc_html( yalla_theme_num( $yalla_c['rating'], 1 ) ) . '<small>/ 5</small>' . yalla_theme_stars( $yalla_c['rating'], 15 ) : esc_html__( 'New', 'yalla' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped parts. ?></dd></div>
		<div class="yl-tile"><dt><?php esc_html_e( 'Total enrolled', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( $yalla_c['students'] ) ); ?></dd></div>
		<div class="yl-tile"><dt><?php esc_html_e( 'Duration', 'yalla' ); ?></dt><dd><?php echo esc_html( $yalla_c['runtime'] ? yalla_theme_runtime( $yalla_c['runtime'] ) : sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $yalla_c['lessons'], 'yalla' ), $yalla_c['lessons'] ) ); ?></dd></div>
		<div class="yl-tile"><dt><?php esc_html_e( 'Level', 'yalla' ); ?></dt><dd><?php echo esc_html( $yalla_c['level'] ); ?></dd></div>
	</dl>
	<?php endif; ?>
</div>
