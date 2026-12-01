<?php
/**
 * Settings › Advanced › Course Archive Page, and the [yalla_courses] shortcode.
 *
 * [yalla_courses] draws the course list (filters, sorting, cards, pages) with
 * Settings › Design › Course List inside any page. When a Course Archive Page
 * is chosen, it shows the list (the shortcode is added when the page lacks
 * it), links to the course list go there, and /courses/ redirects to it.
 * Not set: the course list at /courses/ (the post type archive).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

defined( 'ABSPATH' ) || exit;

final class Archive_Page {

	public function register() {
		add_shortcode( 'yalla_courses', array( $this, 'shortcode' ) );
		add_filter( 'post_type_archive_link', array( $this, 'link' ), 10, 2 );
		add_action( 'template_redirect', array( $this, 'redirect' ), 9 );
		add_filter( 'the_content', array( $this, 'content' ), 9 );
	}

	/**
	 * The chosen page's id, when it is published (0: none).
	 *
	 * @return int
	 */
	public static function page_id() {
		$id = (int) yalla_lms()->settings()->get( 'advanced.course_archive_page', 0 );
		return $id && 'page' === get_post_type( $id ) && 'publish' === get_post_status( $id ) ? $id : 0;
	}

	/**
	 * Links to the course list go to the chosen page.
	 *
	 * @param string $link      Link.
	 * @param string $post_type Post type.
	 * @return string
	 */
	public function link( $link, $post_type ) {
		if ( Post_Types::COURSE === $post_type && self::page_id() ) {
			return (string) get_permalink( self::page_id() );
		}
		return $link;
	}

	/** /courses/ goes to the chosen page, keeping the list's filters. */
	public function redirect() {
		if ( ! self::page_id() || ! is_post_type_archive( Post_Types::COURSE ) || is_tax() || is_feed() ) {
			return;
		}
		$keep = array();
		foreach ( array( 'yl_q', 'yl_cat', 'yl_tag', 'yl_level', 'yl_price', 'yl_sort' ) as $k ) {
			if ( isset( $_GET[ $k ] ) && is_string( $_GET[ $k ] ) && '' !== $_GET[ $k ] ) { // phpcs:ignore WordPress.Security.NonceVerification -- read-only filters.
				$keep[ $k ] = rawurlencode( sanitize_text_field( wp_unslash( $_GET[ $k ] ) ) ); // phpcs:ignore WordPress.Security.NonceVerification
			}
		}
		wp_safe_redirect( add_query_arg( $keep, get_permalink( self::page_id() ) ), 301 );
		exit;
	}

	/**
	 * The chosen page shows the list even when its text has no shortcode.
	 *
	 * @param string $content Page content.
	 * @return string
	 */
	public function content( $content ) {
		$id = self::page_id();
		if ( $id && is_page( $id ) && in_the_loop() && is_main_query() && ! has_shortcode( (string) $content, 'yalla_courses' ) ) {
			$content .= "\n\n[yalla_courses]";
		}
		return $content;
	}

	/**
	 * [yalla_courses]: the course list inside a page.
	 *
	 * @return string
	 */
	public function shortcode() {
		static $depth = 0;
		if ( $depth > 0 ) {
			return '';
		}
		++$depth;
		$paged = max( 1, (int) get_query_var( 'paged' ), (int) get_query_var( 'page' ) );
		$q     = new \WP_Query();
		$q->set( 'post_type', Post_Types::COURSE );
		$q->set( 'post_status', 'publish' );
		$q->set( 'paged', $paged );
		Catalog::apply( $q );
		$q->get_posts();

		global $wp_query, $post;
		$saved_query = $wp_query;
		$saved_post  = $post;
		$wp_query    = $q; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the list template reads the global query; restored below.

		$GLOBALS['yalla_lms_course_list_embedded'] = true;
		ob_start();
		include YALLA_LMS_DIR . 'templates/course/archive.php';
		$html = (string) ob_get_clean();
		unset( $GLOBALS['yalla_lms_course_list_embedded'] );

		$wp_query = $saved_query; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- restoring.
		$post     = $saved_post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- restoring.
		if ( $post ) {
			setup_postdata( $post );
		}
		--$depth;
		return $html;
	}
}
