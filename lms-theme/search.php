<?php
/**
 * Search results, grouped: courses, lessons, articles and products.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_q      = get_search_query( false );
$yalla_groups = array();
if ( '' !== $yalla_q ) {
	if ( post_type_exists( 'yl_course' ) ) {
		$yalla_groups['courses'] = yalla_theme_course_ids(
			array(
				's'              => $yalla_q,
				'posts_per_page' => 6,
			)
		);
	}
	if ( post_type_exists( 'yl_lesson' ) ) {
		$yalla_groups['lessons'] = get_posts(
			array(
				'post_type'      => 'yl_lesson',
				'post_status'    => 'publish',
				's'              => $yalla_q,
				'posts_per_page' => 6,
				'no_found_rows'  => true,
			)
		);
		// Only lessons that sit in a published course.
		$yalla_groups['lessons'] = array_values(
			array_filter(
				$yalla_groups['lessons'],
				function ( $p ) {
					$c = (int) get_post_meta( $p->ID, '_yl_course_id', true );
					return $c && 'publish' === get_post_status( $c );
				}
			)
		);
	}
	$yalla_groups['articles'] = get_posts(
		array(
			'post_type'      => array( 'post', 'page' ),
			'post_status'    => 'publish',
			's'              => $yalla_q,
			'posts_per_page' => 6,
			'no_found_rows'  => true,
		)
	);
	if ( function_exists( 'wc_get_products' ) ) {
		$yalla_groups['products'] = wc_get_products(
			array(
				's'          => $yalla_q,
				'limit'      => 4,
				'status'     => 'publish',
				'visibility' => 'search',
			)
		);
	}
}
$yalla_total = 0;
foreach ( $yalla_groups as $yalla_g ) {
	$yalla_total += count( $yalla_g );
}
$yalla_labels = array(
	'courses'  => __( 'Courses', 'yalla' ),
	'lessons'  => __( 'Lessons', 'yalla' ),
	'articles' => __( 'Articles', 'yalla' ),
	'products' => __( 'Products', 'yalla' ),
);
ob_start();
get_search_form();
$yalla_form = ob_get_clean();
$yalla_tabs = '';
if ( $yalla_total ) {
	$yalla_tabs = '<nav class="yl-pills" aria-label="' . esc_attr__( 'Result types', 'yalla' ) . '"><a class="on" href="#results">' . esc_html__( 'All', 'yalla' ) . ' <small>' . (int) $yalla_total . '</small></a>';
	foreach ( $yalla_groups as $yalla_k => $yalla_g ) {
		if ( $yalla_g ) {
			$yalla_tabs .= '<a href="#r-' . esc_attr( $yalla_k ) . '">' . esc_html( $yalla_labels[ $yalla_k ] ) . ' <small>' . count( $yalla_g ) . '</small></a>';
		}
	}
	$yalla_tabs .= '</nav>';
}
get_header(
	null,
	array(
		'head'    => 'page',
		'eyebrow' => __( 'Search results', 'yalla' ),
		/* translators: 1: number of results 2: search terms */
		'title'   => '' === $yalla_q ? __( 'Search', 'yalla' ) : sprintf( _n( '%1$d result for {“%2$s”}', '%1$d results for {“%2$s”}', $yalla_total, 'yalla' ), $yalla_total, str_replace( array( '{', '}' ), '', $yalla_q ) ),
		'below'   => '<div class="yl-bigsearch">' . $yalla_form . '</div>' . $yalla_tabs,
		'size'    => 'md',
	)
);
?>
<div class="yl-wrap yl-sec-sm yl-searchres" id="results">
	<?php if ( ! $yalla_total ) : ?>
		<?php get_template_part( 'template-parts/quick-links', null, array( 'title' => '' === $yalla_q ? __( 'Start from here', 'yalla' ) : __( 'Nothing matched. Try one of these.', 'yalla' ) ) ); ?>
	<?php endif; ?>

	<?php if ( ! empty( $yalla_groups['courses'] ) ) : ?>
	<section class="yl-rgroup" id="r-courses">
		<div class="yl-rgroup-hd"><h2 class="yl-h4"><?php yalla_theme_e_icon( 'school', 20 ); ?><?php esc_html_e( 'Courses', 'yalla' ); ?> <small class="yl-mut"><?php echo esc_html( sprintf( /* translators: %d: results */ _n( '%d result', '%d results', count( $yalla_groups['courses'] ), 'yalla' ), count( $yalla_groups['courses'] ) ) ); ?></small></h2><a class="yl-sm" href="
		<?php
		echo esc_url(
			add_query_arg(
				array(
					's'         => $yalla_q,
					'post_type' => 'yl_course',
				),
				yalla_theme_courses_url()
			)
		);
		?>
													"><?php esc_html_e( 'All courses', 'yalla' ); ?><?php yalla_theme_e_icon( 'arrow-right', 14, 'yl-flip' ); ?></a></div>
		<div class="yl-grid g3">
			<?php
			foreach ( array_slice( $yalla_groups['courses'], 0, 3 ) as $yalla_id ) {
				get_template_part( 'template-parts/cards/course', null, array( 'id' => $yalla_id ) );
			}
			?>
		</div>
	</section>
	<?php endif; ?>

	<div class="yl-rgroup-pair">
	<?php if ( ! empty( $yalla_groups['lessons'] ) ) : ?>
	<section class="yl-rgroup" id="r-lessons">
		<div class="yl-rgroup-hd"><h2 class="yl-h4"><?php yalla_theme_e_icon( 'play-circle', 20 ); ?><?php esc_html_e( 'Lessons', 'yalla' ); ?></h2></div>
		<ul class="yl-rlist2">
			<?php
			foreach ( $yalla_groups['lessons'] as $yalla_p ) :
				$yalla_cid  = (int) get_post_meta( $yalla_p->ID, '_yl_course_id', true );
				$yalla_free = class_exists( '\YallaLMS\Courses\Lesson' ) && \YallaLMS\Courses\Lesson::settings( $yalla_p->ID )['preview'];
				?>
			<li class="yl-card"><span class="yl-ib"><?php yalla_theme_e_icon( 'play', 16 ); ?></span><span class="yl-grow"><a class="yl-stretch" href="<?php echo esc_url( $yalla_free ? get_permalink( $yalla_p ) : get_permalink( $yalla_cid ) ); ?>"><b><?php echo esc_html( get_the_title( $yalla_p ) ); ?></b></a><span class="yl-mut yl-sm"><?php echo esc_html( get_the_title( $yalla_cid ) ); ?></span></span><?php echo $yalla_free ? '<span class="yl-tag is-ok">' . esc_html__( 'Free', 'yalla' ) . '</span>' : yalla_theme_icon( 'lock', 15, 'yl-mut' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped parts. ?></li>
			<?php endforeach; ?>
		</ul>
	</section>
	<?php endif; ?>
	<?php if ( ! empty( $yalla_groups['articles'] ) ) : ?>
	<section class="yl-rgroup" id="r-articles">
		<div class="yl-rgroup-hd"><h2 class="yl-h4"><?php yalla_theme_e_icon( 'article', 20 ); ?><?php esc_html_e( 'Articles and pages', 'yalla' ); ?></h2></div>
		<ul class="yl-rlist2">
			<?php foreach ( $yalla_groups['articles'] as $yalla_p ) : ?>
			<li class="yl-card"><?php yalla_theme_media( $yalla_p->ID, 'thumbnail', 'yl-rthumb' ); ?><span class="yl-grow"><a class="yl-stretch" href="<?php echo esc_url( get_permalink( $yalla_p ) ); ?>"><b><?php echo esc_html( get_the_title( $yalla_p ) ); ?></b></a><span class="yl-mut yl-sm"><?php echo esc_html( 'post' === $yalla_p->post_type ? get_the_date( '', $yalla_p ) . ' · ' . get_the_author_meta( 'display_name', $yalla_p->post_author ) : __( 'Page', 'yalla' ) ); ?></span></span></li>
			<?php endforeach; ?>
		</ul>
	</section>
	<?php endif; ?>
	</div>

	<?php if ( ! empty( $yalla_groups['products'] ) ) : ?>
	<section class="yl-rgroup" id="r-products">
		<div class="yl-rgroup-hd"><h2 class="yl-h4"><?php yalla_theme_e_icon( 'bag', 20 ); ?><?php esc_html_e( 'Products', 'yalla' ); ?></h2><a class="yl-sm" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php esc_html_e( 'Open the shop', 'yalla' ); ?><?php yalla_theme_e_icon( 'arrow-right', 14, 'yl-flip' ); ?></a></div>
		<div class="yl-grid g4">
			<?php foreach ( $yalla_groups['products'] as $yalla_p ) : ?>
			<a class="yl-mini-prod yl-card" href="<?php echo esc_url( $yalla_p->get_permalink() ); ?>"><?php yalla_theme_media( $yalla_p->get_id(), 'thumbnail', 'yl-rthumb' ); ?><span><b><?php echo esc_html( $yalla_p->get_name() ); ?></b><span class="yl-sm"><?php echo wp_kses_post( $yalla_p->get_price_html() ); ?></span></span></a>
			<?php endforeach; ?>
		</div>
	</section>
	<?php endif; ?>
</div>
<?php
get_footer();
