<?php
/**
 * Template Name: Instructors
 *
 * Everyone who teaches: users with the instructor role and course authors.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

the_post();
$yalla_ids = yalla_theme_instructor_ids();
$yalla_n   = yalla_theme_numbers();
$yalla_cat = isset( $_GET['area'] ) ? sanitize_key( wp_unslash( $_GET['area'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only filter.
ob_start();
?>
<dl class="yl-stats is-inline">
	<div><dt><?php esc_html_e( 'Instructors', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( count( $yalla_ids ) ) ); ?></dd></div>
	<?php if ( $yalla_n['courses'] ) : ?>
	<div><dt><?php esc_html_e( 'Courses', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( $yalla_n['courses'] ) ); ?></dd></div>
	<?php endif; ?>
	<?php if ( $yalla_n['reviews'] ) : ?>
	<div><dt><?php esc_html_e( 'Average rating', 'yalla' ); ?></dt><dd><?php echo esc_html( yalla_theme_num( $yalla_n['rating'], 1 ) ); ?> / 5</dd></div>
	<?php endif; ?>
</dl>
<?php
$yalla_aside = ob_get_clean();
get_header(
	null,
	array(
		'head'    => 'page',
		'crumbs'  => array( array( get_the_title(), '' ) ),
		'eyebrow' => __( 'Our instructors', 'yalla' ),
		'title'   => get_the_title(),
		'lead'    => has_excerpt() ? get_the_excerpt() : __( 'Every instructor still practises what they teach.', 'yalla' ),
		'aside'   => $yalla_aside,
	)
);
$yalla_cats = yalla_theme_course_categories( 6 );
if ( $yalla_cat ) {
	$yalla_ids = array_values(
		array_filter(
			$yalla_ids,
			function ( $uid ) use ( $yalla_cat ) {
				foreach ( yalla_theme_instructor_courses( $uid ) as $cid ) {
					if ( has_term( $yalla_cat, 'yl_course_category', $cid ) ) {
						return true;
					}
				}
				return false;
			}
		)
	);
}
?>
<div class="yl-wrap yl-sec-sm">
	<?php if ( $yalla_cats ) : ?>
	<div class="yl-bar-row">
		<nav class="yl-pills is-light" aria-label="<?php esc_attr_e( 'Teaching areas', 'yalla' ); ?>">
			<a href="<?php echo esc_url( get_permalink() ); ?>"<?php echo $yalla_cat ? '' : ' class="on" aria-current="page"'; ?>><?php esc_html_e( 'All', 'yalla' ); ?></a>
			<?php foreach ( $yalla_cats as $yalla_c ) : ?>
			<a href="<?php echo esc_url( add_query_arg( 'area', $yalla_c->slug, get_permalink() ) ); ?>"<?php echo $yalla_cat === $yalla_c->slug ? ' class="on" aria-current="page"' : ''; ?>><?php echo esc_html( $yalla_c->name ); ?></a>
			<?php endforeach; ?>
		</nav>
	</div>
	<?php endif; ?>
	<?php if ( $yalla_ids && class_exists( '\\YallaLMS\\Courses\\Profiles' ) && ! yalla_fl_active() ) : ?>
		<?php echo \YallaLMS\Courses\Profiles::render_list( $yalla_ids ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by Yalla LMS (Settings › Design › Instructor List Layout). ?>
	<?php elseif ( $yalla_ids ) : ?>
	<div class="yl-grid g3">
		<?php
		foreach ( $yalla_ids as $yalla_id ) {
			get_template_part( 'template-parts/cards/instructor', null, array( 'id' => $yalla_id ) );
		}
		?>
	</div>
	<?php else : ?>
		<?php get_template_part( 'template-parts/empty' ); ?>
	<?php endif; ?>
	<?php if ( get_the_content() ) : ?>
	<div class="yl-prose yl-entry yl-sec-sm"><?php the_content(); ?></div>
	<?php endif; ?>
</div>
<?php
get_footer();
