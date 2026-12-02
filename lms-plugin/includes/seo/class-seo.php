<?php
/**
 * Yalla SEO: the search engine side of the site, built into Yalla LMS.
 *
 * Titles and descriptions (with templates), robots rules, canonical
 * addresses, Open Graph and X cards, verification for every engine, a
 * JSON-LD graph (organisation, site, pages, breadcrumbs, articles, courses
 * with prices, ratings, instructors, syllabus and video, learning paths,
 * course lists, instructor profiles), XML sitemaps with images and videos,
 * robots.txt and llms.txt, instant indexing (IndexNow and Baidu), redirects
 * and a 404 monitor, analytics tags, and Auto SEO with a keyword library.
 * Settings live in Yalla Admin › SEO.
 *
 * With another SEO plugin active (Yoast SEO, Rank Math, AIOSEO, SEOPress,
 * The SEO Framework, Slim SEO, Squirrly), Yalla SEO steps aside for the page
 * head, structured data, sitemaps and robots.txt (Settings › Yalla SEO ›
 * "Step aside"), and only keeps redirects, instant indexing and analytics.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Seo {

	const OPTION    = 'yalla_lms_seo';
	const REDIRECTS = 'yalla_lms_seo_redirects';
	const LOG_404   = 'yalla_lms_seo_404';
	const LOG       = 'yalla_lms_seo_log';
	const KEY       = 'yalla_lms_seo_indexnow_key';
	const SCAN      = 'yalla_lms_seo_scan_last';
	const FLUSH     = 'yalla_lms_seo_flush';
	const CRON      = 'yalla_lms_seo_daily';
	const VERSION   = '1.0';

	/** Keyword library groups (labels in keyword_groups()). */
	const KEYWORD_GROUPS = array( 'core', 'courses', 'questions', 'career', 'locations', 'brand', 'custom' );

	/** @var array|null */
	private static $opts = null;

	/**
	 * Every setting and its default.
	 *
	 * @return array
	 */
	public static function defaults() {
		return array(
			'enabled'              => 1,
			'step_aside'           => 1,
			// Search engines.
			'verify_google'        => '',
			'verify_bing'          => '',
			'verify_yandex'        => '',
			'verify_baidu'         => '',
			'verify_naver'         => '',
			'verify_seznam'        => '',
			'verify_pinterest'     => '',
			'verify_facebook'      => '',
			'verify_extra'         => '',
			// Titles and meta.
			'separator'            => '|',
			'home_title'           => '',
			'home_desc'            => '',
			'tpl_post'             => '%title% %sep% %sitename%',
			'tpl_page'             => '%title% %sep% %sitename%',
			'tpl_yl_course'        => '%title% %sep% %sitename%',
			'tpl_yalla_path'       => '%title% %sep% %sitename%',
			'tpl_product'          => '%title% %sep% %sitename%',
			'tpl_term'             => '%term% %sep% %sitename%',
			'tpl_archive'          => '%title% %sep% %sitename%',
			'tpl_author'           => '%title% %sep% %sitename%',
			'noindex_category'     => 0,
			'noindex_tag'          => 1,
			'noindex_author'       => 1,
			'noindex_date'         => 1,
			'noindex_search'       => 1,
			'noindex_attachment'   => 1,
			'noindex_paged'        => 0,
			'noindex_empty_terms'  => 1,
			// Social.
			'og_image'             => 0,
			'twitter_site'         => '',
			'facebook_page'        => '',
			'facebook_app'         => '',
			// Sitemaps.
			'sitemap'              => 1,
			'sitemap_types'        => array( 'post', 'page', 'yl_course', 'yalla_path', 'product' ),
			'sitemap_tax'          => array( 'category', 'yl_course_category', 'product_cat' ),
			'sitemap_images'       => 1,
			'sitemap_video'        => 1,
			'sitemap_people'       => 1,
			'sitemap_exclude'      => '',
			// Instant indexing.
			'indexnow'             => 1,
			'indexnow_publish'     => 1,
			'indexnow_update'      => 1,
			'indexnow_delete'      => 1,
			'baidu_token'          => '',
			// robots.txt and llms.txt.
			'robots_custom'        => '',
			'robots_private'       => 1,
			'robots_training'      => 0,
			'llms'                 => 1,
			'llms_intro'           => '',
			// Structured data.
			'org_type'             => 'EducationalOrganization',
			'org_name'             => '',
			'org_legal'            => '',
			'org_logo'             => 0,
			'org_email'            => '',
			'org_phone'            => '',
			'org_locations'        => '',
			'org_same_as'          => '',
			'org_founded'          => '',
			'course_mode'          => 'Online',
			// Redirects.
			'auto_redirect_slug'   => 1,
			'monitor_404'          => 1,
			// Auto SEO.
			'auto_on_save'         => 1,
			'auto_alt_upload'      => 1,
			'auto_types'           => array( 'post', 'page', 'yl_course', 'yalla_path', 'product' ),
			'auto_daily'           => 1,
			'auto_fields'          => array( 'title', 'desc', 'kw', 'alt' ),
			'keywords'             => self::default_keywords(),
			// Analytics.
			'ga4'                  => '',
			'gtm'                  => '',
			'yandex_metrica'       => '',
			'clarity'              => '',
			'analytics_skip_admin' => 1,
		);
	}

	/**
	 * Keyword library groups (empty: each site writes its own, or fills it from its courses).
	 *
	 * @return array<string, string> Group => keywords, one per line.
	 */
	public static function default_keywords() {
		return array_fill_keys( self::KEYWORD_GROUPS, '' );
	}

	/**
	 * Keyword library groups, by search intent.
	 *
	 * @return array<string, string>
	 */
	public static function keyword_groups() {
		return array(
			'core'      => __( 'Core: what you teach', 'yalla-lms' ),
			'courses'   => __( 'Courses and topics', 'yalla-lms' ),
			'questions' => __( 'Student questions', 'yalla-lms' ),
			'career'    => __( 'Careers and outcomes', 'yalla-lms' ),
			'locations' => __( 'Places', 'yalla-lms' ),
			'brand'     => __( 'Brand', 'yalla-lms' ),
			'custom'    => __( 'Other', 'yalla-lms' ),
		);
	}

	/**
	 * One setting.
	 *
	 * @param string $key Key.
	 * @return mixed
	 */
	public static function opt( $key ) {
		$all = self::all();
		return $all[ $key ] ?? null;
	}

	/** @return array Every setting, saved values over defaults. */
	public static function all() {
		if ( null === self::$opts ) {
			$saved = get_option( self::OPTION, array() );
			$saved = is_array( $saved ) ? $saved : array();
			// The crawler switch was saved as robots_ai in 1.3.7 before the rename: carry it over once.
			if ( array_key_exists( 'robots_ai', $saved ) ) {
				if ( ! array_key_exists( 'robots_training', $saved ) ) {
					$saved['robots_training'] = $saved['robots_ai'];
				}
				unset( $saved['robots_ai'] );
				update_option( self::OPTION, $saved, true );
			}
			self::$opts = array_merge( self::defaults(), $saved );
		}
		return self::$opts;
	}

	/**
	 * Save settings (merged over the current ones).
	 *
	 * @param array $values Key => value.
	 */
	public static function save( array $values ) {
		$all = array_merge( self::all(), $values );
		update_option( self::OPTION, $all, true );
		self::$opts = null;
	}

	/** Forget the cached settings (after an outside update). */
	public static function reset_cache() {
		self::$opts = null;
	}

	/**
	 * The other SEO plugin that runs on this site, or ''.
	 *
	 * @return string Its name.
	 */
	public static function other_plugin() {
		$list = array(
			'Yoast SEO'         => defined( 'WPSEO_VERSION' ),
			'Rank Math'         => class_exists( '\RankMath' ) || defined( 'RANK_MATH_VERSION' ),
			'All in One SEO'    => defined( 'AIOSEO_VERSION' ) || function_exists( 'aioseo' ),
			'SEOPress'          => defined( 'SEOPRESS_VERSION' ),
			'The SEO Framework' => defined( 'THE_SEO_FRAMEWORK_VERSION' ),
			'Slim SEO'          => defined( 'SLIM_SEO_VER' ) || class_exists( '\SlimSEO\Plugin' ),
			'Squirrly SEO'      => defined( 'SQ_VERSION' ),
			'SmartCrawl'        => defined( 'SMARTCRAWL_VERSION' ),
		);
		foreach ( $list as $name => $on ) {
			if ( $on ) {
				return $name;
			}
		}
		return '';
	}

	/** Whether Yalla SEO is switched on. */
	public static function enabled() {
		return (bool) self::opt( 'enabled' );
	}

	/** Whether Yalla SEO prints the page head, structured data, sitemaps and robots.txt. */
	public static function owns_head() {
		return self::enabled() && ! ( self::opt( 'step_aside' ) && '' !== self::other_plugin() );
	}

	/** Whether the site lets search engines in (Settings › Reading). */
	public static function site_public() {
		return (bool) get_option( 'blog_public' );
	}

	/**
	 * Public content types (attachments aside).
	 *
	 * @return string[]
	 */
	public static function post_types() {
		$types = get_post_types( array( 'public' => true ), 'names' );
		foreach ( array_merge( array( 'attachment', 'elementor_library', 'e-landing-page', 'e-floating-buttons' ), self::private_types() ) as $t ) {
			unset( $types[ $t ] );
		}
		return array_values( $types );
	}

	/**
	 * Content only for signed-in students: lessons, assignments, exams, live classes, announcements.
	 *
	 * @return string[]
	 */
	public static function private_types() {
		return array( 'yl_lesson', 'yl_assignment', 'yl_exam', 'yl_live', 'yl_announcement' );
	}

	/**
	 * Pages that are private to the visitor: the student dashboard, sign-in and
	 * account pages, cart, checkout and the WooCommerce account.
	 *
	 * @return int[]
	 */
	public static function private_pages() {
		$ids = array(
			(int) get_option( 'yalla_lms_dashboard_page_id' ),
			(int) get_option( 'yalla_lms_login_page_id' ),
			(int) get_option( 'yalla_lms_delete_page_id' ),
		);
		$s   = function_exists( 'yalla_lms' ) ? yalla_lms()->settings() : null;
		if ( $s ) {
			$ids[] = (int) $s->get( 'advanced.student_registration_page', 0 );
			$ids[] = (int) $s->get( 'advanced.instructor_registration_page', 0 );
		}
		if ( function_exists( 'wc_get_page_id' ) ) {
			foreach ( array( 'cart', 'checkout', 'myaccount' ) as $p ) {
				$ids[] = (int) wc_get_page_id( $p );
			}
		}
		return array_values( array_unique( array_filter( $ids, fn( $v ) => $v > 0 ) ) );
	}

	/** Whether the current view is for signed-in students only (or the visitor's own pages). */
	public static function is_private_view() {
		if ( is_singular( self::private_types() ) ) {
			return true;
		}
		$id = is_page() ? (int) get_queried_object_id() : 0;
		if ( $id && in_array( $id, self::private_pages(), true ) ) {
			return true;
		}
		if ( function_exists( 'is_cart' ) && ( is_cart() || is_checkout() || is_account_page() ) ) {
			return true;
		}
		// Yalla LMS's own screens: certificates, student profiles, dashboard sections.
		foreach ( array( 'yl_certificate', 'yl_student', 'yl_tab' ) as $q ) {
			if ( get_query_var( $q ) ) {
				return true;
			}
		}
		return false;
	}

	/* ------------------------------------------------------------ bootstrap */

	public function register() {
		add_action( 'init', array( __CLASS__, 'maybe_flush' ), 99 );
		add_action( 'update_option_' . self::OPTION, array( __CLASS__, 'reset_cache' ) );
		// Yalla Admin › SEO works even with Yalla SEO switched off (it is where it is switched back on).
		( new Seo_Admin() )->register();
		if ( ! self::enabled() ) {
			return;
		}
		( new Meta() )->register();
		( new Redirects() )->register();
		( new Index_Now() )->register();
		( new Analytics() )->register();
		( new Auto() )->register();
		if ( self::owns_head() ) {
			( new Head() )->register();
			( new Schema() )->register();
			( new Sitemap() )->register();
			( new Robots() )->register();
			( new Metabox() )->register();
			// The theme (Yalla Academy) leaves its own meta tags and structured data to Yalla SEO.
			add_filter( 'yalla_theme_seo_handled', '__return_true' );
		}
	}

	/** Flush rewrite rules once after the sitemap or llms.txt was switched (option set by the settings screen). */
	public static function maybe_flush() {
		// First run of this version (a new install or an update): the sitemap addresses need their rewrite rules.
		if ( get_option( 'yalla_lms_seo_rules' ) !== YALLA_LMS_VERSION ) {
			update_option( 'yalla_lms_seo_rules', YALLA_LMS_VERSION, true );
			flush_rewrite_rules( false );
			return;
		}
		if ( get_option( self::FLUSH ) ) {
			delete_option( self::FLUSH );
			flush_rewrite_rules( false );
		}
	}

	/** Ask for a rewrite flush on the next request. */
	public static function request_flush() {
		update_option( self::FLUSH, 1, false );
	}
}
