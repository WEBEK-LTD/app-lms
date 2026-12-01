<?php
/**
 * Course list (fallback for themes without their own): filters, sorting,
 * course cards and pages, following Settings › Design › Course. A theme can
 * override it with archive-yl_course.php.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Catalog;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Learning;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Core\Design;

defined( 'ABSPATH' ) || exit;

// [yalla_courses] (Settings › Advanced › Course Archive Page) draws the list inside a page: no page frame or title then.
$yl_embed = ! empty( $GLOBALS['yalla_lms_course_list_embedded'] );
Learning::assets();
if ( ! $yl_embed ) {
	Learning::page_open();
}

global $wp_query;
$yl_f     = Catalog::request();
$yl_on    = Catalog::filters_on();
$yl_sort  = (bool) yalla_lms()->settings()->get( 'design.course_sorting', true );
$yl_cols  = (int) yalla_lms()->settings()->get( 'design.column_per_row', '3' );
$yl_cols  = max( 1, min( 4, $yl_cols ? $yl_cols : 3 ) );
$yl_term  = is_tax() ? get_queried_object() : null;
$yl_base  = $yl_term ? get_term_link( $yl_term ) : get_post_type_archive_link( Post_Types::COURSE );
$yl_title = $yl_term ? $yl_term->name : __( 'Courses', 'yalla-lms' );
$yl_lv    = Catalog::levels();
$yl_terms = function ( $tax ) {
	$t = get_terms(
		array(
			'taxonomy'   => $tax,
			'hide_empty' => true,
		)
	);
	return is_wp_error( $t ) ? array() : $t;
};
$yl_any   = '' !== $yl_f['q'] || $yl_f['cat'] || $yl_f['tag'] || $yl_f['level'] || $yl_f['price'];
?>
<div class="yl-course yl-catalog <?php echo esc_attr( $yl_embed ? 'yl-cat-embed' : 'yl-hs-' . Design::header_style() ); ?>">
<div class="yl-cwrap">
	<?php if ( ! $yl_embed ) : ?>
	<header class="yl-cat-hd">
		<h1><?php echo esc_html( $yl_title ); ?></h1>
		<?php if ( $yl_term && $yl_term->description ) : ?>
		<p class="yl-clead"><?php echo esc_html( wp_strip_all_tags( $yl_term->description ) ); ?></p>
		<?php endif; ?>
		<p class="yl-cmut"><?php echo esc_html( sprintf( /* translators: %s: number of courses */ _n( '%s course', '%s courses', (int) $wp_query->found_posts, 'yalla-lms' ), number_format_i18n( (int) $wp_query->found_posts ) ) ); ?></p>
	</header>
	<?php endif; ?>

	<?php if ( $yl_on || $yl_sort ) : ?>
	<form class="yl-cat-filters" method="get" action="<?php echo esc_url( is_wp_error( $yl_base ) ? home_url( '/' ) : $yl_base ); ?>" role="search">
		<?php echo UI::query_fields( is_wp_error( $yl_base ) ? '' : $yl_base, array( 'yl_q', 'yl_cat', 'yl_tag', 'yl_level', 'yl_price', 'yl_sort', 'paged' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( in_array( 'q', $yl_on, true ) ) : ?>
		<label class="yl-cat-q"><span class="screen-reader-text"><?php esc_html_e( 'Search courses', 'yalla-lms' ); ?></span><?php UI::e_icon( 'search', 16 ); ?><input type="search" name="yl_q" value="<?php echo esc_attr( $yl_f['q'] ); ?>" placeholder="<?php esc_attr_e( 'Search courses', 'yalla-lms' ); ?>"></label>
		<?php endif; ?>
		<?php if ( in_array( 'cat', $yl_on, true ) && ! ( $yl_term && Post_Types::CATEGORY === $yl_term->taxonomy ) && $yl_terms( Post_Types::CATEGORY ) ) : ?>
		<select name="yl_cat" aria-label="<?php esc_attr_e( 'Category', 'yalla-lms' ); ?>"><option value=""><?php esc_html_e( 'All categories', 'yalla-lms' ); ?></option>
			<?php foreach ( $yl_terms( Post_Types::CATEGORY ) as $yl_t ) : ?>
			<option value="<?php echo esc_attr( $yl_t->slug ); ?>" <?php selected( $yl_f['cat'], $yl_t->slug ); ?>><?php echo esc_html( $yl_t->name ); ?></option>
			<?php endforeach; ?>
		</select>
		<?php endif; ?>
		<?php if ( in_array( 'tag', $yl_on, true ) && ! ( $yl_term && Post_Types::TAG === $yl_term->taxonomy ) && $yl_terms( Post_Types::TAG ) ) : ?>
		<select name="yl_tag" aria-label="<?php esc_attr_e( 'Tag', 'yalla-lms' ); ?>"><option value=""><?php esc_html_e( 'All tags', 'yalla-lms' ); ?></option>
			<?php foreach ( $yl_terms( Post_Types::TAG ) as $yl_t ) : ?>
			<option value="<?php echo esc_attr( $yl_t->slug ); ?>" <?php selected( $yl_f['tag'], $yl_t->slug ); ?>><?php echo esc_html( $yl_t->name ); ?></option>
			<?php endforeach; ?>
		</select>
		<?php endif; ?>
		<?php if ( in_array( 'level', $yl_on, true ) ) : ?>
		<select name="yl_level" aria-label="<?php esc_attr_e( 'Level', 'yalla-lms' ); ?>"><option value=""><?php esc_html_e( 'Any level', 'yalla-lms' ); ?></option>
			<?php foreach ( $yl_lv as $yl_k => $yl_l ) : ?>
			<option value="<?php echo esc_attr( $yl_k ); ?>" <?php selected( $yl_f['level'], $yl_k ); ?>><?php echo esc_html( $yl_l ); ?></option>
			<?php endforeach; ?>
		</select>
		<?php endif; ?>
		<?php if ( in_array( 'price', $yl_on, true ) ) : ?>
		<select name="yl_price" aria-label="<?php esc_attr_e( 'Price', 'yalla-lms' ); ?>">
			<option value=""><?php esc_html_e( 'Free and paid', 'yalla-lms' ); ?></option>
			<option value="free" <?php selected( $yl_f['price'], 'free' ); ?>><?php esc_html_e( 'Free', 'yalla-lms' ); ?></option>
			<option value="paid" <?php selected( $yl_f['price'], 'paid' ); ?>><?php esc_html_e( 'Paid', 'yalla-lms' ); ?></option>
		</select>
		<?php endif; ?>
		<?php if ( $yl_sort ) : ?>
		<select name="yl_sort" aria-label="<?php esc_attr_e( 'Sort by', 'yalla-lms' ); ?>">
			<option value="newest" <?php selected( $yl_f['sort'], 'newest' ); ?>><?php esc_html_e( 'Newest first', 'yalla-lms' ); ?></option>
			<option value="oldest" <?php selected( $yl_f['sort'], 'oldest' ); ?>><?php esc_html_e( 'Oldest first', 'yalla-lms' ); ?></option>
			<option value="title" <?php selected( $yl_f['sort'], 'title' ); ?>><?php esc_html_e( 'Name (A to Z)', 'yalla-lms' ); ?></option>
			<option value="popular" <?php selected( $yl_f['sort'], 'popular' ); ?>><?php esc_html_e( 'Most students', 'yalla-lms' ); ?></option>
		</select>
		<?php endif; ?>
		<button class="yl-cbtn pri sm" type="submit"><?php esc_html_e( 'Apply', 'yalla-lms' ); ?></button>
		<?php if ( $yl_any ) : ?>
		<a class="yl-cat-clear" href="<?php echo esc_url( is_wp_error( $yl_base ) ? home_url( '/' ) : $yl_base ); ?>"><?php esc_html_e( 'Clear filters', 'yalla-lms' ); ?></a>
		<?php endif; ?>
	</form>
	<?php endif; ?>

	<?php if ( have_posts() ) : ?>
	<div class="yl-cat-grid" data-cols="<?php echo (int) $yl_cols; ?>" style="--cols:<?php echo (int) $yl_cols; ?>">
		<?php
		while ( have_posts() ) :
			the_post();
			$yl_id    = get_the_ID();
			$yl_s     = Course::settings( $yl_id );
			$yl_stats = Curriculum::stats( $yl_id );
			$yl_cats  = wp_get_object_terms( $yl_id, Post_Types::CATEGORY, array( 'fields' => 'names' ) );
			$yl_rt    = \YallaLMS\Courses\Community::rating( $yl_id );
			?>
		<article class="yl-cat-card">
			<a class="yl-cat-img" href="<?php the_permalink(); ?>" tabindex="-1" aria-hidden="true">
			<?php
			if ( has_post_thumbnail() ) {
				the_post_thumbnail( 'medium_large' );
			} else {
				UI::e_icon( 'book-open', 28 );
			}
			?>
			</a>
			<div class="yl-cat-in">
				<?php if ( ! is_wp_error( $yl_cats ) && $yl_cats ) : ?>
				<div class="yl-ceyebrow"><?php echo esc_html( implode( ' · ', $yl_cats ) ); ?></div>
				<?php endif; ?>
				<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
				<p class="yl-cmut">
				<?php
				$yl_bits = array( sprintf( /* translators: %d: lessons */ _n( '%d lesson', '%d lessons', $yl_stats['lessons'], 'yalla-lms' ), $yl_stats['lessons'] ) );
				if ( Design::feature( 'level' ) && isset( $yl_lv[ $yl_s['level'] ] ) ) {
					$yl_bits[] = $yl_lv[ $yl_s['level'] ];
				}
				echo esc_html( implode( ' · ', $yl_bits ) );
				?>
				</p>
				<div class="yl-cat-foot">
					<b>
					<?php
					if ( Course::is_free( $yl_id ) ) {
						esc_html_e( 'Free', 'yalla-lms' );
					} else {
						echo esc_html( \YallaLMS\Payments\Currency::format( Course::price( $yl_id ) ) );
					}
					?>
					</b>
					<?php if ( $yl_rt['count'] && Design::feature( 'review' ) ) : ?>
					<span class="yl-crate"><span class="yl-stars sm" style="--r:<?php echo esc_attr( $yl_rt['avg'] ); ?>" aria-hidden="true"></span><?php echo esc_html( number_format_i18n( $yl_rt['avg'], 1 ) ); ?></span>
					<?php endif; ?>
				</div>
			</div>
		</article>
		<?php endwhile; ?>
	</div>
		<?php
		$yl_pages = paginate_links(
			array(
				'total'     => (int) $wp_query->max_num_pages,
				'current'   => max( 1, (int) get_query_var( 'paged' ) ),
				'prev_text' => __( 'Previous', 'yalla-lms' ),
				'next_text' => __( 'Next', 'yalla-lms' ),
				'type'      => 'list',
			)
		);
		if ( $yl_pages ) :
			?>
	<nav class="yl-cat-pages" aria-label="<?php esc_attr_e( 'Course pages', 'yalla-lms' ); ?>"><?php echo wp_kses_post( $yl_pages ); ?></nav>
		<?php endif; ?>
	<?php else : ?>
	<div class="yl-cat-empty"><b><?php echo $yl_any ? esc_html__( 'No courses match', 'yalla-lms' ) : esc_html__( 'No courses yet', 'yalla-lms' ); ?></b><span><?php echo $yl_any ? esc_html__( 'Try fewer filters or another word.', 'yalla-lms' ) : esc_html__( 'Courses appear here once they are published.', 'yalla-lms' ); ?></span></div>
	<?php endif; ?>
</div>
</div>
<?php
if ( ! $yl_embed ) {
	Learning::page_close();
}
