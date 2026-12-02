<?php
/**
 * Yalla Admin › Dashboard › "SEO to fix" (Settings › Yalla Admin › Widgets):
 * published courses and lessons with search problems. Reads Yoast SEO or
 * Rank Math when they are installed (title, meta description, noindex),
 * else the excerpt.
 *
 * Problems: no description (excerpt or meta description), description too
 * short, no featured image, a title used twice, and noindex.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

final class Seo_Check {

	/** Shorter descriptions than this are "too short" (search results show about 150). */
	const MIN_DESC = 70;

	/** At most this many posts of each type are checked. */
	const LIMIT = 300;

	/**
	 * Which SEO plugin provides the meta, for the widget's note.
	 *
	 * @return string Yoast SEO | Rank Math | ''.
	 */
	public static function provider() {
		if ( defined( 'WPSEO_VERSION' ) ) {
			return 'Yoast SEO';
		}
		if ( class_exists( '\\RankMath' ) || defined( 'RANK_MATH_VERSION' ) ) {
			return 'Rank Math';
		}
		return '';
	}

	/**
	 * One post's SEO facts.
	 *
	 * @param \WP_Post $p Course or lesson.
	 * @return array
	 */
	public static function row( $p ) {
		// Yalla SEO runs the site's SEO (no other SEO plugin): its own fields, set in the course builder.
		if ( Post_Types::COURSE === $p->post_type && class_exists( '\\YallaLMS\\Seo\\Seo' ) && \YallaLMS\Seo\Seo::owns_head() ) {
			$own_desc = \YallaLMS\Seo\Meta::get( $p->ID, 'desc' );
			return array(
				'id'      => (int) $p->ID,
				'type'    => 'course',
				'title'   => wp_strip_all_tags( \YallaLMS\Seo\Meta::post_title( $p ) ),
				'desc'    => wp_strip_all_tags( '' !== trim( $own_desc ) ? $own_desc : (string) $p->post_excerpt ),
				'image'   => has_post_thumbnail( $p ),
				'noindex' => '1' === \YallaLMS\Seo\Meta::get( $p->ID, 'noindex' ),
			);
		}
		$yoast_desc = (string) get_post_meta( $p->ID, '_yoast_wpseo_metadesc', true );
		$rm_desc    = (string) get_post_meta( $p->ID, 'rank_math_description', true );
		$robots     = (array) get_post_meta( $p->ID, 'rank_math_robots', true );
		// Courses: the excerpt (Short description in the builder). Lessons have none: their text stands in.
		$own   = Post_Types::COURSE === $p->post_type ? (string) $p->post_excerpt : wp_trim_words( wp_strip_all_tags( strip_shortcodes( (string) $p->post_content ) ), 40, '' );
		$desc  = '' !== trim( $yoast_desc ) ? $yoast_desc : ( '' !== trim( $rm_desc ) ? $rm_desc : $own );
		$title = (string) get_post_meta( $p->ID, '_yoast_wpseo_title', true );
		$title = '' !== trim( $title ) && false === strpos( $title, '%%' ) ? $title : (string) get_post_meta( $p->ID, 'rank_math_title', true );
		$title = '' !== trim( $title ) && false === strpos( $title, '%' ) ? $title : $p->post_title;
		return array(
			'id'      => (int) $p->ID,
			'type'    => Post_Types::COURSE === $p->post_type ? 'course' : 'lesson',
			'title'   => wp_strip_all_tags( $title ),
			'desc'    => wp_strip_all_tags( $desc ),
			'image'   => has_post_thumbnail( $p ),
			'noindex' => '1' === (string) get_post_meta( $p->ID, '_yoast_wpseo_meta-robots-noindex', true ) || in_array( 'noindex', $robots, true ),
		);
	}

	/**
	 * Problems per post (pure logic, unit tested).
	 *
	 * @param array $rows From row().
	 * @param int   $min  Shortest good description.
	 * @return array<int,array{row:array,problems:string[]}> Only posts with problems.
	 */
	public static function analyse( array $rows, $min = self::MIN_DESC ) {
		$seen = array();
		foreach ( $rows as $r ) {
			$k          = function_exists( 'mb_strtolower' ) ? mb_strtolower( trim( $r['title'] ) ) : strtolower( trim( $r['title'] ) );
			$seen[ $k ] = isset( $seen[ $k ] ) ? $seen[ $k ] + 1 : 1;
		}
		$out = array();
		foreach ( $rows as $r ) {
			$p    = array();
			$desc = trim( preg_replace( '/\s+/u', ' ', (string) $r['desc'] ) );
			$len  = function_exists( 'mb_strlen' ) ? mb_strlen( $desc ) : strlen( $desc );
			if ( 0 === $len ) {
				$p[] = 'no_desc';
			} elseif ( $len < $min ) {
				$p[] = 'short_desc';
			}
			// Only courses need a featured image (course cards and link previews); lessons don't show one.
			if ( empty( $r['image'] ) && ( ! isset( $r['type'] ) || 'course' === $r['type'] ) ) {
				$p[] = 'no_image';
			}
			$k = function_exists( 'mb_strtolower' ) ? mb_strtolower( trim( $r['title'] ) ) : strtolower( trim( $r['title'] ) );
			if ( '' !== $k && $seen[ $k ] > 1 ) {
				$p[] = 'duplicate';
			}
			if ( ! empty( $r['noindex'] ) ) {
				$p[] = 'noindex';
			}
			if ( $p ) {
				$out[] = array(
					'row'      => $r,
					'problems' => $p,
				);
			}
		}
		// Hidden from search first, then the posts with the most problems.
		usort(
			$out,
			function ( $a, $b ) {
				$na = in_array( 'noindex', $a['problems'], true ) ? 1 : 0;
				$nb = in_array( 'noindex', $b['problems'], true ) ? 1 : 0;
				return $nb !== $na ? $nb - $na : count( $b['problems'] ) - count( $a['problems'] );
			}
		);
		return $out;
	}

	/** Translated problem names. */
	public static function labels() {
		return array(
			'no_desc'    => __( 'No description', 'yalla-lms' ),
			'short_desc' => __( 'Description too short', 'yalla-lms' ),
			'no_image'   => __( 'No featured image', 'yalla-lms' ),
			'duplicate'  => __( 'Same title as another page', 'yalla-lms' ),
			'noindex'    => __( 'Hidden from search (noindex)', 'yalla-lms' ),
		);
	}

	/**
	 * Where to fix a problem: the SEO box in the WordPress editor for meta
	 * written by Yoast or Rank Math, else the course builder.
	 *
	 * @param array  $r       Row.
	 * @param string $problem Problem key.
	 * @return string
	 */
	public static function fix_url( array $r, $problem ) {
		$course = 'course' === $r['type'] ? $r['id'] : (int) get_post_meta( $r['id'], '_yl_course_id', true );
		$wp     = (string) get_edit_post_link( $r['id'], 'raw' );
		if ( in_array( $problem, array( 'noindex', 'duplicate' ), true ) && self::provider() && $wp ) {
			return $wp;
		}
		if ( in_array( $problem, array( 'no_desc', 'short_desc' ), true ) && ( self::provider() || 'lesson' === $r['type'] ) && $wp ) {
			return $wp;
		}
		return Yalla_Admin::url( 'course', $course ? array( 'id' => $course ) : array() );
	}

	/**
	 * Everything the widget shows.
	 *
	 * @return array{items:array,checked:int,site_hidden:bool}
	 */
	public static function report() {
		$rows = array();
		foreach ( array( Post_Types::COURSE, Post_Types::LESSON ) as $type ) {
			$posts = get_posts(
				array(
					'post_type'      => $type,
					'post_status'    => 'publish',
					'posts_per_page' => self::LIMIT,
					'orderby'        => 'modified',
				)
			);
			foreach ( $posts as $p ) {
				$rows[] = self::row( $p );
			}
		}
		return array(
			'items'       => self::analyse( $rows ),
			'checked'     => count( $rows ),
			'site_hidden' => '0' === (string) get_option( 'blog_public', '1' ),
		);
	}
}
