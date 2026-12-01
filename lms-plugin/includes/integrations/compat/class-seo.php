<?php
/**
 * SEO plugins (Yoast SEO, Rank Math) and search engines:
 *
 * - Course pages get a meta description (the course summary when the SEO
 *   plugin has none) and Course structured data (schema.org JSON-LD).
 * - Lessons, assignments, exams, live classes, announcements and the student
 *   dashboard are private to students: noindex, and left out of the sitemaps.
 * - Without an SEO plugin, the description meta tag is printed here.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

use YallaLMS\Courses\Post_Types;

defined( 'ABSPATH' ) || exit;

final class Seo {

	public static function private_types() {
		return array( Post_Types::LESSON, Post_Types::ASSIGNMENT, 'yl_exam', 'yl_live', 'yl_announcement' );
	}

	public function register() {
		add_filter( 'wpseo_metadesc', array( $this, 'description' ) );
		add_filter( 'rank_math/frontend/description', array( $this, 'description' ) );
		add_filter( 'wpseo_robots', array( $this, 'robots_text' ) );
		add_filter( 'rank_math/frontend/robots', array( $this, 'robots_array' ) );
		add_filter( 'wp_robots', array( $this, 'wp_robots' ) );
		add_filter( 'wpseo_sitemap_exclude_post_type', array( $this, 'exclude' ), 10, 2 );
		add_filter( 'rank_math/sitemap/exclude_post_type', array( $this, 'exclude' ), 10, 2 );
		add_filter( 'wp_sitemaps_post_types', array( $this, 'core_sitemap' ) );
		add_action( 'wp_head', array( $this, 'head' ), 5 );
	}

	/** Whether this page is only for signed-in students. */
	public static function is_private() {
		if ( is_singular( self::private_types() ) ) {
			return true;
		}
		$dash = class_exists( '\YallaLMS\Courses\Dashboard' ) ? \YallaLMS\Courses\Dashboard::page_id() : 0;
		return $dash && is_page( $dash );
	}

	/**
	 * A course's summary for search results (about 155 characters).
	 *
	 * @param \WP_Post $post Course.
	 * @return string
	 */
	public static function summary( $post ) {
		$text = has_excerpt( $post ) ? $post->post_excerpt : $post->post_content;
		$text = trim( preg_replace( '/\s+/u', ' ', wp_strip_all_tags( strip_shortcodes( (string) $text ) ) ) );
		if ( '' === $text && class_exists( '\\YallaLMS\\Courses\\Course' ) ) {
			// No description yet: what students will learn.
			$text = implode( ' · ', (array) \YallaLMS\Courses\Course::lines( $post->ID, 'benefits' ) );
		}
		return mb_strlen( $text ) > 155 ? rtrim( mb_substr( $text, 0, 154 ) ) . '…' : $text;
	}

	public function description( $desc ) {
		if ( is_singular( Post_Types::COURSE ) && '' === trim( (string) $desc ) ) {
			return self::summary( get_queried_object() );
		}
		return $desc;
	}

	public function robots_text( $robots ) {
		return self::is_private() ? 'noindex, follow' : $robots;
	}

	public function robots_array( $robots ) {
		if ( self::is_private() ) {
			$robots['index'] = 'noindex';
		}
		return $robots;
	}

	public function wp_robots( $robots ) {
		if ( self::is_private() ) {
			$robots['noindex'] = true;
			$robots['follow']  = true;
		}
		return $robots;
	}

	public function exclude( $excluded, $post_type ) {
		return in_array( $post_type, self::private_types(), true ) ? true : $excluded;
	}

	public function core_sitemap( $types ) {
		foreach ( self::private_types() as $t ) {
			unset( $types[ $t ] );
		}
		return $types;
	}

	/** Course structured data, and the description when no SEO plugin prints one. */
	public function head() {
		// Yalla SEO (Yalla Admin › SEO) prints the full course description and structured data itself.
		if ( ! is_singular( Post_Types::COURSE ) || ! apply_filters( 'yalla_lms_print_course_seo', true ) ) {
			return;
		}
		$post = get_queried_object();
		$desc = self::summary( $post );
		if ( ! defined( 'WPSEO_VERSION' ) && ! class_exists( '\RankMath' ) && '' !== $desc ) {
			echo '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n";
		}
		$data = array(
			'@context'    => 'https://schema.org',
			'@type'       => 'Course',
			'name'        => get_the_title( $post ),
			'description' => '' !== $desc ? $desc : get_the_title( $post ),
			'url'         => get_permalink( $post ),
			'provider'    => array(
				'@type'  => 'Organization',
				'name'   => get_bloginfo( 'name' ),
				'sameAs' => home_url( '/' ),
			),
		);
		$img  = get_the_post_thumbnail_url( $post, 'large' );
		if ( $img ) {
			$data['image'] = $img;
		}
		echo '<script type="application/ld+json">' . wp_json_encode( $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP ) . '</script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- JSON with < and & escaped.
	}
}
