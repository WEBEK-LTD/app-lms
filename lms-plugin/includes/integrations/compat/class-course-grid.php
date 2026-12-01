<?php
/**
 * A grid of course cards, shared by the Gutenberg block and the Elementor widget.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

use YallaLMS\UI;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

final class Course_Grid {

	/**
	 * Clean options.
	 *
	 * @param array $a count, columns, category (slug), order (newest|popular|title).
	 * @return array
	 */
	public static function args( array $a ) {
		return array(
			'count'    => max( 1, min( 24, (int) ( $a['count'] ?? 6 ) ) ),
			'columns'  => max( 1, min( 4, (int) ( $a['columns'] ?? 3 ) ) ),
			'category' => sanitize_title( (string) ( $a['category'] ?? '' ) ),
			'order'    => in_array( $a['order'] ?? '', array( 'newest', 'popular', 'title' ), true ) ? $a['order'] : 'newest',
		);
	}

	/**
	 * The grid's HTML.
	 *
	 * @param array $a Options (args()).
	 * @return string
	 */
	public static function html( array $a ) {
		$a = self::args( $a );
		$q = array(
			'post_type'      => Post_Types::COURSE,
			'post_status'    => 'publish',
			'posts_per_page' => $a['count'],
			'no_found_rows'  => true,
			'orderby'        => 'title' === $a['order'] ? 'title' : 'date',
			'order'          => 'title' === $a['order'] ? 'ASC' : 'DESC',
		);
		if ( '' !== $a['category'] ) {
			$q['tax_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- one category filter.
				array(
					'taxonomy' => Post_Types::CATEGORY,
					'field'    => 'slug',
					'terms'    => $a['category'],
				),
			);
		}
		$posts = get_posts( $q );
		if ( 'popular' === $a['order'] ) {
			usort(
				$posts,
				function ( $x, $y ) {
					return Course::student_count( $y->ID ) - Course::student_count( $x->ID );
				}
			);
		}
		wp_enqueue_style( 'yalla-compat', UI::asset( 'css/compat.css' ), array(), YALLA_LMS_VERSION );
		if ( ! $posts ) {
			return '<p class="yl-cg-empty">' . esc_html__( 'No courses yet.', 'yalla-lms' ) . '</p>';
		}
		$out = '<div class="yl-cg" style="--yl-cg-cols:' . (int) $a['columns'] . '">';
		foreach ( $posts as $p ) {
			$img   = get_the_post_thumbnail_url( $p, 'medium_large' );
			$price = Course::is_free( $p->ID ) ? __( 'Free', 'yalla-lms' ) : ( class_exists( '\YallaLMS\Payments\Currency' ) ? \YallaLMS\Payments\Currency::format( Course::price( $p->ID ) ) : (string) Course::price( $p->ID ) );
			$out  .= '<a class="yl-cg-card" href="' . esc_url( get_permalink( $p ) ) . '">'
				. ( $img ? '<img src="' . esc_url( $img ) . '" alt="" loading="lazy">' : '<span class="yl-cg-ph" aria-hidden="true">' . UI::icon( 'book-open', 28 ) . '</span>' )
				. '<span class="yl-cg-tx"><b dir="auto">' . esc_html( get_the_title( $p ) ) . '</b><span class="yl-cg-meta">' . esc_html( get_the_author_meta( 'display_name', (int) $p->post_author ) ) . '</span><span class="yl-cg-price">' . esc_html( wp_strip_all_tags( $price ) ) . '</span></span></a>';
		}
		return $out . '</div>';
	}
}
