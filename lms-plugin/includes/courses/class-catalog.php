<?php
/**
 * The course list (/courses/ and course category and tag pages) for themes that
 * have no design of their own for it. Settings › Design › Course: columns,
 * courses per page, filters (keyword, category, tag, level, price) and sorting.
 *
 * Query string: yl_q, yl_cat, yl_tag, yl_level, yl_price (free | paid), yl_sort
 * (newest | oldest | title | popular), the same names the Yalla theme reads.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

defined( 'ABSPATH' ) || exit;

final class Catalog {

	const SORTS = array( 'newest', 'oldest', 'title', 'popular' );

	public function register() {
		add_action( 'pre_get_posts', array( $this, 'query' ) );
		add_filter( 'template_include', array( $this, 'template' ), 50 );
	}

	/** Is this the course list or a course category or tag page? */
	public static function is_catalog( $q = null ) {
		$q = $q ? $q : $GLOBALS['wp_query'];
		return $q && ( $q->is_post_type_archive( Post_Types::COURSE ) || $q->is_tax( array( Post_Types::CATEGORY, Post_Types::TAG ) ) );
	}

	/** The theme draws the course list itself (the Yalla theme, or a theme template). */
	public static function theme_handles() {
		if ( has_action( 'pre_get_posts', 'yalla_theme_course_query' ) ) {
			return true;
		}
		return '' !== locate_template( array( 'archive-' . Post_Types::COURSE . '.php', 'taxonomy-' . Post_Types::CATEGORY . '.php', 'taxonomy-' . Post_Types::TAG . '.php', 'yalla-lms/archive-course.php' ) );
	}

	private static function s( $key, $fallback ) {
		return yalla_lms()->settings()->get( $key, $fallback );
	}

	/** Filters turned on in Settings › Design › Preferred Course Filters (none when Course Filter is off). */
	public static function filters_on() {
		if ( ! self::s( 'design.course_filter', true ) ) {
			return array();
		}
		$map = array(
			'Keyword Search'   => 'q',
			'Category'         => 'cat',
			'Tag'              => 'tag',
			'Difficulty Level' => 'level',
			'Price Type'       => 'price',
		);
		$out = array();
		foreach ( (array) self::s( 'design.preferred_course_filters', array_keys( $map ) ) as $label ) {
			if ( isset( $map[ $label ] ) ) {
				$out[] = $map[ $label ];
			}
		}
		return $out;
	}

	public static function levels() {
		return array(
			'all'          => __( 'All levels', 'yalla-lms' ),
			'beginner'     => __( 'Beginner', 'yalla-lms' ),
			'intermediate' => __( 'Intermediate', 'yalla-lms' ),
			'expert'       => __( 'Expert', 'yalla-lms' ),
		);
	}

	/**
	 * Filters and sort asked for in the query string, limited to the ones turned on.
	 *
	 * @return array{q:string,cat:string,tag:string,level:string,price:string,sort:string}
	 */
	public static function request() {
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only catalogue filters.
		$get = function ( $k ) {
			return isset( $_GET[ $k ] ) && is_string( $_GET[ $k ] ) ? sanitize_text_field( wp_unslash( $_GET[ $k ] ) ) : '';
		};
		$on  = self::filters_on();
		$out = array(
			'q'     => in_array( 'q', $on, true ) ? $get( 'yl_q' ) : '',
			'cat'   => in_array( 'cat', $on, true ) ? sanitize_title( $get( 'yl_cat' ) ) : '',
			'tag'   => in_array( 'tag', $on, true ) ? sanitize_title( $get( 'yl_tag' ) ) : '',
			'level' => in_array( 'level', $on, true ) && isset( self::levels()[ $get( 'yl_level' ) ] ) ? $get( 'yl_level' ) : '',
			'price' => in_array( 'price', $on, true ) && in_array( $get( 'yl_price' ), array( 'free', 'paid' ), true ) ? $get( 'yl_price' ) : '',
			'sort'  => self::s( 'design.course_sorting', true ) && in_array( $get( 'yl_sort' ), self::SORTS, true ) ? $get( 'yl_sort' ) : 'newest',
		);
		// phpcs:enable
		return $out;
	}

	/**
	 * Applies page size, filters and sorting to the main course list query.
	 *
	 * @param \WP_Query $q Query.
	 */
	public function query( $q ) {
		if ( is_admin() || ! $q->is_main_query() || ! self::is_catalog( $q ) || self::theme_handles() ) {
			return;
		}
		self::apply( $q );
	}

	/**
	 * Page size, filters and sorting from Settings › Design › Course List on a
	 * course query (the course list, or [yalla_courses] on a page).
	 *
	 * @param \WP_Query $q Query.
	 */
	public static function apply( $q ) {
		$per = (int) self::s( 'design.courses_per_page', 12 );
		$q->set( 'posts_per_page', $per > 0 ? min( 60, $per ) : 12 );
		$f   = self::request();
		$tax = array();
		if ( $f['cat'] ) {
			$tax[] = array(
				'taxonomy' => Post_Types::CATEGORY,
				'field'    => 'slug',
				'terms'    => $f['cat'],
			);
		}
		if ( $f['tag'] ) {
			$tax[] = array(
				'taxonomy' => Post_Types::TAG,
				'field'    => 'slug',
				'terms'    => $f['tag'],
			);
		}
		if ( $tax ) {
			$q->set( 'tax_query', array_merge( (array) $q->get( 'tax_query' ), $tax ) ); // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- catalogue filters.
		}
		if ( '' !== $f['q'] ) {
			$q->set( 's', $f['q'] );
		}
		switch ( $f['sort'] ) {
			case 'title':
				$q->set( 'orderby', 'title' );
				$q->set( 'order', 'ASC' );
				break;
			case 'oldest':
				$q->set( 'orderby', 'date' );
				$q->set( 'order', 'ASC' );
				break;
			case 'popular':
				$q->set( 'orderby', 'post__in' );
				break;
			default:
				$q->set( 'orderby', 'date' );
				$q->set( 'order', 'DESC' );
		}
		// Level, price and popularity live in the course settings: narrow by id.
		if ( $f['level'] || $f['price'] || 'popular' === $f['sort'] ) {
			$args = array(
				'post_type'      => Post_Types::COURSE,
				'post_status'    => 'publish',
				'posts_per_page' => 1000, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page -- ids only, to filter by level and price.
				'fields'         => 'ids',
				'no_found_rows'  => true,
				'tax_query'      => array_merge( (array) $q->get( 'tax_query' ) ), // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- catalogue filters.
			);
			if ( $q->is_tax() ) {
				$term                = $q->get_queried_object();
				$args['tax_query'][] = array(
					'taxonomy' => $term->taxonomy,
					'field'    => 'term_id',
					'terms'    => $term->term_id,
				);
			}
			if ( '' !== $f['q'] ) {
				$args['s'] = $f['q'];
			}
			$ids = array_values(
				array_filter(
					get_posts( $args ),
					function ( $id ) use ( $f ) {
						if ( $f['level'] && (string) Course::get( $id, 'level' ) !== $f['level'] ) {
							return false;
						}
						if ( $f['price'] ) {
							return ( 'free' === $f['price'] ) === Course::is_free( $id );
						}
						return true;
					}
				)
			);
			if ( 'popular' === $f['sort'] ) {
				usort(
					$ids,
					function ( $a, $b ) {
						return Course::student_count( $b ) - Course::student_count( $a );
					}
				);
			}
			$q->set( 'post__in', $ids ? $ids : array( 0 ) );
		}
	}

	public function template( $template ) {
		if ( ! self::is_catalog() || self::theme_handles() ) {
			return $template;
		}
		return YALLA_LMS_DIR . 'templates/course/archive.php';
	}
}
