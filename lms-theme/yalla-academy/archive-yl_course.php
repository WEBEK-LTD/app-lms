<?php
/**
 * Course list, course categories and tags (Yalla LMS) in the Yalla Academy
 * look: the dark hero with category pills, a search box, and the course cards.
 * The course search and filters of Yalla LMS (?s, yl_cat, yl_level...) keep working.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

yalla_ac_header_mode( 'shell' );
get_header();

$yalla_ac_term    = is_tax( array( 'yl_course_category', 'yl_course_tag' ) ) ? get_queried_object() : null;
$yalla_ac_title   = $yalla_ac_term ? $yalla_ac_term->name : post_type_archive_title( '', false );
$yalla_ac_title   = $yalla_ac_title ? $yalla_ac_title : __( 'Courses', 'yalla' );
$yalla_ac_text    = $yalla_ac_term ? term_description( $yalla_ac_term ) : '';
$yalla_ac_archive = get_post_type_archive_link( yalla_ac_course_type() );

ob_start();
$yalla_ac_cats = get_terms(
	array(
		'taxonomy'   => 'yl_course_category',
		'hide_empty' => true,
		'parent'     => 0,
	)
);
if ( $yalla_ac_cats && ! is_wp_error( $yalla_ac_cats ) && count( $yalla_ac_cats ) > 0 && $yalla_ac_archive ) {
	echo '<nav class="yac-pills" aria-label="' . esc_attr__( 'Course categories', 'yalla' ) . '">';
	echo '<a class="yac-pill' . ( $yalla_ac_term ? '' : ' is-active' ) . '" href="' . esc_url( $yalla_ac_archive ) . '"' . ( $yalla_ac_term ? '' : ' aria-current="page"' ) . '>' . esc_html__( 'All', 'yalla' ) . '</a>';
	foreach ( $yalla_ac_cats as $yalla_ac_c ) {
		$yalla_ac_on = $yalla_ac_term && (int) $yalla_ac_term->term_id === (int) $yalla_ac_c->term_id;
		echo '<a class="yac-pill' . ( $yalla_ac_on ? ' is-active' : '' ) . '" href="' . esc_url( get_term_link( $yalla_ac_c ) ) . '"' . ( $yalla_ac_on ? ' aria-current="page"' : '' ) . '>' . esc_html( $yalla_ac_c->name ) . ' <span class="yac-pill__n">' . (int) $yalla_ac_c->count . '</span></a>';
	}
	echo '</nav>';
}
$yalla_ac_after = ob_get_clean();

yalla_ac_hero(
	array(
		'kicker' => __( 'COURSES', 'yalla' ),
		'title'  => $yalla_ac_title,
		'text'   => wp_strip_all_tags( (string) $yalla_ac_text ),
		'crumbs' => (bool) $yalla_ac_term,
		'after'  => $yalla_ac_after,
		'class'  => 'yac-hero-page--courses',
	)
);
?>
<section class="wrap yac-course-archive">
	<form class="yac-csearch" role="search" method="get" action="<?php echo esc_url( $yalla_ac_archive ); ?>">
		<label class="screen-reader-text" for="yac-csearch"><?php esc_html_e( 'Search courses', 'yalla' ); ?></label>
		<?php echo yalla_ac_icon( 'search', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
		<input id="yac-csearch" type="search" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php esc_attr_e( 'Search courses', 'yalla' ); ?>">
		<input type="hidden" name="post_type" value="yl_course">
		<button class="yac-btn yac-btn--navy yac-btn--sm" type="submit"><?php esc_html_e( 'Search', 'yalla' ); ?></button>
	</form>
	<?php if ( have_posts() ) : ?>
		<div class="yac-grid3">
			<?php
			while ( have_posts() ) {
				the_post();
				yalla_ac_course_card( get_post() );
			}
			?>
		</div>
		<?php
		the_posts_pagination(
			array(
				'mid_size'  => 1,
				'prev_text' => yalla_ac_icon( 'arrow-l', 16 ) . '<span class="screen-reader-text">' . esc_html__( 'Previous', 'yalla' ) . '</span>',
				'next_text' => yalla_ac_icon( 'arrow', 16 ) . '<span class="screen-reader-text">' . esc_html__( 'Next', 'yalla' ) . '</span>',
				'class'     => 'yac-pagination',
			)
		);
		?>
	<?php else : ?>
		<p class="yac-empty"><?php esc_html_e( 'No courses here yet.', 'yalla' ); ?></p>
	<?php endif; ?>
</section>
<?php
get_footer();
