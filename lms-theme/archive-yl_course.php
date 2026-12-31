<?php
/**
 * Course catalogue (Yalla LMS): search, categories, filters, sorting and the
 * course grid. Also used for course categories and tags.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_noir  = 'noir' === yalla_theme_base_style();
$yalla_f     = yalla_theme_course_filters();
$yalla_term  = is_tax() ? get_queried_object() : null;
$yalla_n     = yalla_theme_numbers();
$yalla_title = $yalla_term ? $yalla_term->name : __( 'All courses', 'yalla' );
$yalla_lead  = $yalla_term && $yalla_term->description ? wp_strip_all_tags( $yalla_term->description ) : (string) get_theme_mod( 'yalla_courses_lead', __( 'Self-paced lessons, live classes and exams with certificates you can verify.', 'yalla' ) );
$yalla_cats  = yalla_theme_course_categories( 8 );
$yalla_base  = yalla_theme_courses_url();

ob_start();
get_search_form(
	array(
		'post_type'   => 'yl_course',
		'action'      => $yalla_base,
		/* translators: %s: number of courses */
		'placeholder' => sprintf( _n( 'Search %s course, topics or instructors', 'Search %s courses, topics or instructors', $yalla_n['courses'], 'yalla' ), yalla_theme_num( $yalla_n['courses'] ) ),
	)
);
$yalla_search = ob_get_clean();

$yalla_pills = '';
if ( $yalla_cats && ! $yalla_noir ) {
	$yalla_pills  = '<nav class="yl-pills" aria-label="' . esc_attr__( 'Course categories', 'yalla' ) . '">';
	$yalla_pills .= '<a href="' . esc_url( $yalla_base ) . '"' . ( $yalla_term ? '' : ' class="on" aria-current="page"' ) . '>' . esc_html__( 'All courses', 'yalla' ) . ' <small>' . esc_html( yalla_theme_num( $yalla_n['courses'] ) ) . '</small></a>';
	foreach ( $yalla_cats as $yalla_cat ) {
		$yalla_on     = $yalla_term && (int) $yalla_term->term_id === (int) $yalla_cat->term_id;
		$yalla_pills .= '<a href="' . esc_url( get_term_link( $yalla_cat ) ) . '"' . ( $yalla_on ? ' class="on" aria-current="page"' : '' ) . '>' . esc_html( $yalla_cat->name ) . ' <small>' . esc_html( yalla_theme_num( $yalla_cat->count ) ) . '</small></a>';
	}
	$yalla_free = yalla_theme_template_url( 'page-templates/free-lessons.php' );
	if ( $yalla_free ) {
		$yalla_pills .= '<a href="' . esc_url( $yalla_free ) . '">' . yalla_theme_icon( 'play-circle', 15 ) . esc_html__( 'Free lessons', 'yalla' ) . '</a>';
	}
	$yalla_pills .= '</nav>';
}

$yalla_crumbs = array( array( __( 'Courses', 'yalla' ), $yalla_term ? $yalla_base : '' ) );
if ( $yalla_term ) {
	$yalla_crumbs[] = array( $yalla_term->name, '' );
}
if ( $yalla_noir ) {
	$yalla_feat = yalla_theme_popular_courses( 1 );
	get_header(
		null,
		array(
			'head'     => 'courses',
			'title'    => $yalla_title,
			'lead'     => $yalla_lead,
			'search'   => $yalla_search,
			'featured' => $yalla_feat ? $yalla_feat[0] : 0,
			'media'    => $yalla_feat && has_post_thumbnail( $yalla_feat[0] ) ? $yalla_feat[0] : 0,
		)
	);
} else {
	get_header(
		null,
		array(
			'head'    => 'page',
			'crumbs'  => $yalla_crumbs,
			'eyebrow' => __( 'Course catalogue', 'yalla' ),
			'title'   => $yalla_title,
			'lead'    => $yalla_lead,
			'aside'   => $yalla_search,
			'below'   => $yalla_pills,
		)
	);
}
?>
<div class="yl-wrap yl-catalog">
	<?php if ( $yalla_noir && $yalla_cats ) : ?>
	<nav class="yl-catcards" aria-label="<?php esc_attr_e( 'Course categories', 'yalla' ); ?>">
		<?php foreach ( array_slice( $yalla_cats, 0, 6 ) as $yalla_cat ) : ?>
		<a class="yl-catcard yl-tile<?php echo $yalla_term && (int) $yalla_term->term_id === (int) $yalla_cat->term_id ? ' on' : ''; ?>" href="<?php echo esc_url( get_term_link( $yalla_cat ) ); ?>">
			<?php
			$yalla_img = yalla_theme_term_image( (int) $yalla_cat->term_id );
			if ( $yalla_img ) {
				echo '<span class="yl-media">' . wp_get_attachment_image( $yalla_img, 'yalla-card', false, array( 'alt' => '' ) ) . '</span>';
			} else {
				echo '<span class="yl-media yl-tone t' . (int) yalla_theme_tone( $yalla_cat->term_id ) . '" aria-hidden="true"></span>';
			}
			?>
			<b><?php echo esc_html( $yalla_cat->name ); ?></b>
			<span><?php echo esc_html( sprintf( /* translators: %d: courses */ _n( '%d course', '%d courses', $yalla_cat->count, 'yalla' ), $yalla_cat->count ) ); ?></span>
		</a>
		<?php endforeach; ?>
	</nav>
	<?php endif; ?>
	<div class="yl-catalog-g<?php echo yalla_theme_lms_setting( 'design.course_filter', true ) ? '' : ' no-filters'; ?>">
		<?php
		if ( yalla_theme_lms_setting( 'design.course_filter', true ) ) {
			get_template_part( 'template-parts/course/filters', null, array( 'filters' => $yalla_f ) );
		}
		?>
		<div class="yl-results">
			<div class="yl-results-hd">
				<div>
					<?php if ( $yalla_noir ) : ?>
					<h2 class="yl-h2"><?php echo esc_html( sprintf( /* translators: %d: number of courses */ _n( '%d course', '%d courses', (int) $GLOBALS['wp_query']->found_posts, 'yalla' ), (int) $GLOBALS['wp_query']->found_posts ) ); ?></h2>
					<?php else : ?>
					<p class="yl-results-n"><b><?php echo esc_html( sprintf( /* translators: 1: first 2: last */ __( 'Showing %1$d–%2$d', 'yalla' ), $GLOBALS['wp_query']->post_count ? ( max( 1, (int) get_query_var( 'paged' ) ) - 1 ) * (int) get_query_var( 'posts_per_page' ) + 1 : 0, ( max( 1, (int) get_query_var( 'paged' ) ) - 1 ) * (int) get_query_var( 'posts_per_page' ) + $GLOBALS['wp_query']->post_count ) ); ?></b> <?php echo esc_html( sprintf( /* translators: %d: results */ _n( 'of %d result', 'of %d results', (int) $GLOBALS['wp_query']->found_posts, 'yalla' ), (int) $GLOBALS['wp_query']->found_posts ) ); ?></p>
					<?php endif; ?>
					<?php get_template_part( 'template-parts/course/active-filters', null, array( 'filters' => $yalla_f ) ); ?>
				</div>
				<?php if ( yalla_theme_lms_setting( 'design.course_sorting', true ) ) : ?>
				<form class="yl-sort" method="get" action="<?php echo esc_url( $yalla_term ? get_term_link( $yalla_term ) : $yalla_base ); ?>">
					<?php
					echo yalla_theme_action_fields( $yalla_term ? get_term_link( $yalla_term ) : $yalla_base, array( 's', $yalla_f['q'] ? 'post_type' : '', 'yl_cat', 'yl_tag', 'yl_level', 'yl_price', 'yl_sort' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
					foreach ( array( 'yl_cat', 'yl_tag', 'yl_level' ) as $yalla_k ) {
						foreach ( $yalla_f[ str_replace( 'yl_', '', $yalla_k ) ] as $yalla_v ) {
							echo '<input type="hidden" name="' . esc_attr( $yalla_k ) . '[]" value="' . esc_attr( $yalla_v ) . '">';
						}
					}
					if ( $yalla_f['price'] ) {
						echo '<input type="hidden" name="yl_price" value="' . esc_attr( $yalla_f['price'] ) . '">';
					}
					if ( $yalla_f['q'] ) {
						echo '<input type="hidden" name="s" value="' . esc_attr( $yalla_f['q'] ) . '"><input type="hidden" name="post_type" value="yl_course">';
					}
					?>
					<label for="yl-sort"><?php esc_html_e( 'Sort by', 'yalla' ); ?></label>
					<select id="yl-sort" name="yl_sort" data-yl-autosubmit>
						<?php
						foreach ( array(
							''        => __( 'Newest', 'yalla' ),
							'popular' => __( 'Most popular', 'yalla' ),
							'title'   => __( 'Name', 'yalla' ),
							'oldest'  => __( 'Oldest', 'yalla' ),
						) as $yalla_k => $yalla_label ) {
							echo '<option value="' . esc_attr( $yalla_k ) . '"' . selected( $yalla_f['sort'], $yalla_k, false ) . '>' . esc_html( $yalla_label ) . '</option>';
						}
						?>
					</select>
					<noscript><button class="yl-btn is-line is-xs" type="submit"><?php esc_html_e( 'Sort', 'yalla' ); ?></button></noscript>
				</form>
				<?php endif; ?>
			</div>
			<?php if ( have_posts() ) : ?>
			<div class="yl-grid g<?php echo (int) min( 4, max( 1, (int) yalla_theme_lms_setting( 'design.column_per_row', 3 ) ) ); ?> yl-cgrid-list">
				<?php
				yalla_theme_prime_courses( wp_list_pluck( $GLOBALS['wp_query']->posts, 'ID' ) );
				while ( have_posts() ) {
					the_post();
					get_template_part( 'template-parts/cards/course', null, array( 'id' => get_the_ID() ) );
				}
				?>
			</div>
				<?php yalla_theme_pagination(); ?>
			<?php else : ?>
			<div class="yl-empty yl-card">
				<?php yalla_theme_e_icon( 'search', 28 ); ?>
				<h2 class="yl-h4"><?php esc_html_e( 'No courses match these filters', 'yalla' ); ?></h2>
				<p class="yl-mut"><?php esc_html_e( 'Try fewer filters or another search.', 'yalla' ); ?></p>
				<?php echo yalla_theme_button( __( 'Clear filters', 'yalla' ), $yalla_base, 'is-line is-sm' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			</div>
			<?php endif; ?>
		</div>
	</div>
</div>
<?php
get_footer();
