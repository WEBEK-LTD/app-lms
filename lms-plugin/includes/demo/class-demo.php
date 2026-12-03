<?php
/**
 * Demo content: one click fills a new site with courses, lessons, exams, an
 * assignment, instructors, categories, a learning path, journal posts and the
 * theme's pages and menus; a second click removes exactly that and nothing else.
 *
 * Every object the import creates is listed in the yalla_lms_demo option (and
 * posts, terms and users carry the _yalla_lms_demo marker). Remove deletes
 * only listed objects that still carry the marker, plus the plugin rows that
 * belong to them (curriculum, enrolments, progress, attempts, submissions…).
 * Site settings the import changed (front page, menu locations) go back to
 * their earlier values only while they still hold what the import set.
 *
 * Starter templates: the default data set is data-en.php / data-ar.php with
 * the photos in photos/; every other template has its own folder,
 * templates/<slug>/ (data-en.php, data-ar.php, photos/). The plugin zip ships
 * only the default template's photos: the others are downloaded from Yallapp
 * during the import (Photos::ensure()). When a download fails, the import
 * still completes with drawn covers, the record says so, and
 * refresh_photos() ("Download photos again") puts the photos in later. The theme's
 * Appearance › Yalla Templates gallery imports a template's design and then
 * its content through import(); the record names the template, so switching
 * templates removes the previous one's content first.
 *
 * Entry points: Yalla Admin › Settings › Demo content (view=demo), the
 * dashboard card on a site with no courses, the theme's template gallery and
 * `wp yalla demo import|remove|templates`.
 * Admin actions (admin-post, manage_options + nonce): yalla_demo_import,
 * yalla_demo_remove.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Demo;

use WP_Error;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Core\Installer;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Instructors;
use YallaLMS\Courses\Lesson;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Exams\Exam;
use YallaLMS\Exams\Questions;

defined( 'ABSPATH' ) || exit;

final class Demo {

	/** Option listing everything the import created. */
	const OPTION = 'yalla_lms_demo';

	/** Meta key on demo posts, terms and users. */
	const MARK = '_yalla_lms_demo';

	/** Site options the theme's starter may set. */
	const READING = array( 'show_on_front', 'page_on_front', 'page_for_posts', 'wp_page_for_privacy_policy' );

	/** The theme whose settings get the demo photos. */
	const THEME = 'yalla';

	/** The template whose data is data-en.php / data-ar.php (design and architecture school). */
	const DEFAULT_TEMPLATE = 'design';

	/** Where links to Yallapp pages ("/docs/…") in demo text go. */
	const LINK_BASE = 'https://yallapp.com.tr';

	/** Theme settings a template import sets to its own photos (and remove puts back). */
	const PHOTO_MODS = array(
		'yalla_hero_image' => 'hero',
		'yalla_why_image'  => 'why',
	);

	/** @var array The record being written during an import. */
	private $rec = array();

	/** @var int Cover counter, so neighbouring images differ. */
	private $seed = 0;

	/** @var array Palette for the images. */
	private $palette = array();

	/** @var bool Images are mirrored and initials read right-to-left. */
	private $rtl = false;

	/** @var string Template slug being imported. */
	private $template = self::DEFAULT_TEMPLATE;

	/** @var array Import options (see import()). */
	private $args = array();

	/** @var array Photos already put in lesson and post text during this import, by key. */
	private $figures = array();

	public function register() {
		add_action( 'admin_post_yalla_demo_import', array( $this, 'handle_import' ) );
		add_action( 'admin_post_yalla_demo_remove', array( $this, 'handle_remove' ) );
		add_action( 'admin_post_yalla_demo_photos', array( $this, 'handle_photos' ) );
	}

	/* ------------------------------------------------------------- queries */

	/** The stored record, or null when no demo content is on the site. */
	public static function record() {
		$r = get_option( self::OPTION );
		return is_array( $r ) && ! empty( $r['items'] ) ? $r : null;
	}

	public static function exists() {
		return null !== self::record();
	}

	/** Demo content can be imported: the course types are loaded and the licence allows changes. */
	public static function available() {
		if ( ! post_type_exists( Post_Types::COURSE ) ) {
			return new WP_Error( 'locked', __( 'Activate Yalla LMS first. Demo content needs the course features.', 'yalla-lms' ) );
		}
		if ( yalla_lms()->gate() && ! yalla_lms()->gate()->can_write() ) {
			return new WP_Error( 'read_only', __( 'Your Yallapp plan has ended, so the site is read-only. Renew it from your Yallapp dashboard.', 'yalla-lms' ) );
		}
		return true;
	}

	/** Courses on the site in any state but trash (the dashboard offers the demo when there are none). */
	public static function course_count() {
		$c = wp_count_posts( Post_Types::COURSE );
		$n = 0;
		foreach ( array( 'publish', 'draft', 'pending', 'private', 'future' ) as $s ) {
			$n += isset( $c->$s ) ? (int) $c->$s : 0;
		}
		return $n;
	}

	/** 'ar' when the site (or the switched locale) is Arabic, else 'en'. */
	public static function language( $lang = '' ) {
		if ( in_array( $lang, array( 'en', 'ar' ), true ) ) {
			return $lang;
		}
		return 0 === strpos( get_locale(), 'ar' ) ? 'ar' : 'en';
	}

	/**
	 * Starter templates that have demo content: the default one, then every
	 * folder under templates/ with a data file.
	 *
	 * @return string[] Slugs.
	 */
	public static function templates() {
		$out = array( self::DEFAULT_TEMPLATE );
		foreach ( (array) glob( __DIR__ . '/templates/*/data-en.php' ) as $file ) {
			$slug = basename( dirname( $file ) );
			if ( preg_match( '/^[a-z0-9-]+$/', $slug ) && self::DEFAULT_TEMPLATE !== $slug ) {
				$out[] = $slug;
			}
		}
		return $out;
	}

	/**
	 * A known template slug, or the default one.
	 *
	 * @param string $template Slug.
	 * @return string
	 */
	public static function template( $template ) {
		$template = preg_replace( '/[^a-z0-9-]/', '', strtolower( (string) $template ) );
		return in_array( $template, self::templates(), true ) ? $template : self::DEFAULT_TEMPLATE;
	}

	/**
	 * The demo content in one language.
	 *
	 * @param string $lang     'en' or 'ar'.
	 * @param string $template Starter template slug ('' for the default).
	 * @return array
	 */
	public static function data( $lang, $template = '' ) {
		$lang     = 'ar' === $lang ? 'ar' : 'en';
		$template = self::template( $template );
		if ( self::DEFAULT_TEMPLATE === $template ) {
			return require __DIR__ . '/data-' . $lang . '.php';
		}
		return require __DIR__ . '/templates/' . $template . '/data-' . $lang . '.php';
	}

	/**
	 * A template's name, from its data (the slug when it has none).
	 *
	 * @param string $template Slug.
	 * @return string
	 */
	public static function template_name( $template ) {
		$d = self::data( 'en', $template );
		return ! empty( $d['name'] ) ? (string) $d['name'] : ucfirst( self::template( $template ) );
	}

	/**
	 * The template of the content on the site (default for an older record).
	 *
	 * @param array|null $record Record, or null for the stored one.
	 * @return string '' when no demo content is on the site.
	 */
	public static function current_template( $record = null ) {
		$record = null === $record ? self::record() : $record;
		if ( ! $record ) {
			return '';
		}
		return ! empty( $record['template'] ) ? self::template( $record['template'] ) : self::DEFAULT_TEMPLATE;
	}

	/**
	 * What the import makes (from the data) or what remove would delete (from
	 * the record), as label => count, only non-zero rows.
	 *
	 * @param array|null $record   A record, or null for what an import makes.
	 * @param string     $template With no record: the template to count ('' for the default).
	 * @return array<string,int>
	 */
	public static function counts( $record = null, $template = '' ) {
		$n = array(
			'courses'     => 0,
			'lessons'     => 0,
			'exams'       => 0,
			'questions'   => 0,
			'assignments' => 0,
			'instructors' => 0,
			'categories'  => 0,
			'paths'       => 0,
			'posts'       => 0,
			'pages'       => 0,
			'menus'       => 0,
			'images'      => 0,
			'products'    => 0,
		);
		if ( null === $record ) {
			$d = self::data( 'en', $template );
			foreach ( $d['courses'] as $c ) {
				++$n['courses'];
				foreach ( $c['topics'] as $t ) {
					foreach ( $t['items'] as $it ) {
						++$n[ 'lesson' === $it['type'] ? 'lessons' : ( 'exam' === $it['type'] ? 'exams' : 'assignments' ) ];
					}
				}
			}
			foreach ( $d['exams'] as $e ) {
				$n['questions'] += count( $e['questions'] );
			}
			$n['instructors'] = count( $d['instructors'] );
			$n['categories']  = count( $d['categories'] ) + 1; // And the journal's Guides category.
			$n['paths']       = empty( $d['path'] ) ? 0 : 1;
			$n['posts']       = count( $d['posts'] );
		} else {
			$p                = $record['items']['posts'];
			$g                = function ( $type ) use ( $p ) {
				return isset( $p[ $type ] ) ? count( $p[ $type ] ) : 0;
			};
			$n['courses']     = $g( Post_Types::COURSE );
			$n['lessons']     = $g( Post_Types::LESSON );
			$n['exams']       = $g( Exam::TYPE );
			$n['assignments'] = $g( Post_Types::ASSIGNMENT );
			$n['paths']       = $g( 'yalla_path' );
			$n['posts']       = $g( 'post' );
			$n['pages']       = $g( 'page' );
			$n['questions']   = count( $record['items']['questions'] );
			$n['instructors'] = count( $record['items']['users'] );
			$n['categories']  = count( $record['items']['terms'] );
			$n['menus']       = count( $record['items']['menus'] );
			$n['images']      = count( $record['items']['attachments'] );
			$n['products']    = count( $record['items']['products'] );
		}
		return array_filter( $n );
	}

	/** Labels for counts(). */
	public static function count_label( $key, $n ) {
		switch ( $key ) {
			case 'courses':
				/* translators: %d: number */
				return sprintf( _n( '%d course', '%d courses', $n, 'yalla-lms' ), $n );
			case 'lessons':
				/* translators: %d: number */
				return sprintf( _n( '%d lesson', '%d lessons', $n, 'yalla-lms' ), $n );
			case 'exams':
				/* translators: %d: number */
				return sprintf( _n( '%d exam', '%d exams', $n, 'yalla-lms' ), $n );
			case 'questions':
				/* translators: %d: number */
				return sprintf( _n( '%d question', '%d questions', $n, 'yalla-lms' ), $n );
			case 'assignments':
				/* translators: %d: number */
				return sprintf( _n( '%d assignment', '%d assignments', $n, 'yalla-lms' ), $n );
			case 'instructors':
				/* translators: %d: number */
				return sprintf( _n( '%d instructor', '%d instructors', $n, 'yalla-lms' ), $n );
			case 'categories':
				/* translators: %d: number */
				return sprintf( _n( '%d category', '%d categories', $n, 'yalla-lms' ), $n );
			case 'paths':
				/* translators: %d: number */
				return sprintf( _n( '%d learning path', '%d learning paths', $n, 'yalla-lms' ), $n );
			case 'posts':
				/* translators: %d: number */
				return sprintf( _n( '%d journal post', '%d journal posts', $n, 'yalla-lms' ), $n );
			case 'pages':
				/* translators: %d: number */
				return sprintf( _n( '%d page', '%d pages', $n, 'yalla-lms' ), $n );
			case 'menus':
				/* translators: %d: number */
				return sprintf( _n( '%d menu', '%d menus', $n, 'yalla-lms' ), $n );
			case 'images':
				/* translators: %d: number */
				return sprintf( _n( '%d image', '%d images', $n, 'yalla-lms' ), $n );
			case 'products':
				/* translators: %d: number */
				return sprintf( _n( '%d WooCommerce product', '%d WooCommerce products', $n, 'yalla-lms' ), $n );
		}
		return (string) $n;
	}

	/* -------------------------------------------------------------- import */

	/**
	 * Creates the demo content.
	 *
	 * @param string $lang     'en', 'ar' or '' for the site language.
	 * @param string $template Starter template slug ('' for the default).
	 * @param array  $args {
	 *     Options.
	 *
	 *     @type bool|null $elementor Build Home, About, Contact and Questions with Elementor
	 *                                (null: whenever Elementor is active).
	 *     @type bool      $photos    Set the theme's hero and "why us" images to the
	 *                                template's photos even when the site has its own
	 *                                (remove puts the earlier ones back). Default false:
	 *                                only empty settings are filled.
	 * }
	 * @return array|WP_Error counts() of what was created.
	 */
	public static function import( $lang = '', $template = '', array $args = array() ) {
		if ( self::exists() ) {
			return new WP_Error( 'exists', __( 'The demo content is already on this site. Remove it first if you want to import it again.', 'yalla-lms' ) );
		}
		$ok = self::available();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$lang     = self::language( $lang );
		$switched = false;
		if ( self::language() !== $lang && function_exists( 'switch_to_locale' ) ) {
			$switched = switch_to_locale( 'ar' === $lang ? 'ar' : 'en_US' );
		}
		if ( function_exists( 'wp_raise_memory_limit' ) ) {
			wp_raise_memory_limit( 'admin' );
		}
		if ( function_exists( 'set_time_limit' ) ) {
			set_time_limit( 300 ); // phpcs:ignore Squiz.PHP.DiscouragedFunctions.Discouraged -- image generation for about 15 images.
		}
		$demo           = new self();
		$demo->template = self::template( $template );
		$demo->args     = wp_parse_args(
			$args,
			array(
				'elementor' => null,
				'photos'    => false,
			)
		);
		$demo->run( $lang );
		self::localize_pages( $lang );
		if ( $switched ) {
			restore_previous_locale();
		}
		// The other language comes with it (Arabic for an English site, English for an Arabic one).
		\YallaLMS\I18n\Fill::after_setup();
		return self::counts( self::record() );
	}

	/**
	 * The store's and Yalla LMS's own pages in the template's language. A site
	 * whose language was changed after WooCommerce or Yalla LMS made their pages
	 * keeps their first titles ("Cart", "Sign in"): a page whose title, or whose
	 * cart or checkout blocks, are still exactly what was made in the other
	 * language is switched to this one. Pages someone renamed or edited are left
	 * as they are; removing the template content puts the earlier texts back.
	 *
	 * @param string $lang en or ar (the template's locale is already active).
	 */
	private static function localize_pages( $lang ) {
		$r = self::record();
		if ( ! $r || ! function_exists( 'switch_to_locale' ) ) {
			return;
		}
		$s     = yalla_lms()->settings();
		$pages = array(
			'dashboard'  => array( (int) get_option( 'yalla_lms_dashboard_page_id' ), 'Dashboard', '' ),
			'sign-in'    => array( (int) get_option( 'yalla_lms_login_page_id' ), 'Sign in', '' ),
			'delete'     => array( (int) get_option( 'yalla_lms_delete_page_id' ), 'Delete your account', '' ),
			'student'    => array( (int) $s->get( 'advanced.student_registration_page', 0 ), 'Student Registration', '' ),
			'instructor' => array( (int) $s->get( 'advanced.instructor_registration_page', 0 ), 'Instructor Registration', '' ),
			'privacy'    => array( (int) get_option( 'wp_page_for_privacy_policy' ), 'Privacy Policy', '' ),
		);
		if ( function_exists( 'wc_get_page_id' ) ) {
			$pages['shop']      = array( (int) wc_get_page_id( 'shop' ), 'Shop', '' );
			$pages['cart']      = array( (int) wc_get_page_id( 'cart' ), 'Cart', 'get_cart_block_content' );
			$pages['checkout']  = array( (int) wc_get_page_id( 'checkout' ), 'Checkout', 'get_checkout_block_content' );
			$pages['myaccount'] = array( (int) wc_get_page_id( 'myaccount' ), 'My account', '' );
			$pages['refunds']   = array( (int) get_option( 'woocommerce_refund_returns_page_id' ), 'Refund and Returns Policy', '' );
		}
		$other = 'ar' === $lang ? 'en_US' : 'ar';
		$texts = function ( $locale ) use ( $pages ) {
			$switched = determine_locale() !== $locale && switch_to_locale( $locale );
			// phpcs:disable WordPress.WP.I18n.TextDomainMismatch -- WooCommerce's own page titles, in its translations.
			$titles = array(
				'dashboard'  => __( 'Dashboard', 'yalla-lms' ),
				'sign-in'    => __( 'Sign in', 'yalla-lms' ),
				'delete'     => __( 'Delete your account', 'yalla-lms' ),
				'student'    => __( 'Student Registration', 'yalla-lms' ),
				'instructor' => __( 'Instructor Registration', 'yalla-lms' ),
				'shop'       => _x( 'Shop', 'Page title', 'woocommerce' ),
				'cart'       => _x( 'Cart', 'Page title', 'woocommerce' ),
				'checkout'   => _x( 'Checkout', 'Page title', 'woocommerce' ),
				'myaccount'  => _x( 'My account', 'Page title', 'woocommerce' ),
				'refunds'    => _x( 'Refund and Returns Policy', 'Page title', 'woocommerce' ),
				'privacy'    => __( 'Privacy Policy' ), // phpcs:ignore WordPress.WP.I18n.MissingArgDomain -- WordPress's own page title.
			);
			// phpcs:enable
			$out = array();
			foreach ( $pages as $key => $p ) {
				$content = '';
				if ( $p[2] && class_exists( '\WC_Install' ) && method_exists( '\WC_Install', $p[2] ) ) {
					$m = new \ReflectionMethod( '\WC_Install', $p[2] );
					$m->setAccessible( true );
					$content = (string) $m->invoke( null );
				}
				$out[ $key ] = array( $titles[ $key ], $content );
			}
			if ( $switched ) {
				restore_previous_locale();
			}
			return $out;
		};
		$now   = $texts( determine_locale() );
		$then  = $texts( $other );
		$done  = isset( $r['retitled'] ) ? (array) $r['retitled'] : array();
		foreach ( $pages as $i => $p ) {
			$post = $p[0] > 0 ? get_post( $p[0] ) : null;
			if ( ! $post || 'page' !== $post->post_type || isset( $done[ $post->ID ] ) ) {
				continue;
			}
			$up = array();
			if ( $now[ $i ][0] !== $post->post_title && in_array( $post->post_title, array( $p[1], $then[ $i ][0] ), true ) ) {
				$up['post_title'] = $now[ $i ][0];
			}
			if ( '' !== $then[ $i ][1] && $now[ $i ][1] !== $then[ $i ][1] && trim( $post->post_content ) === trim( $then[ $i ][1] ) ) {
				$up['post_content'] = $now[ $i ][1];
			}
			if ( ! $up ) {
				continue;
			}
			$done[ $post->ID ] = array(
				'title'   => $post->post_title,
				'content' => isset( $up['post_content'] ) ? $post->post_content : null,
				'now'     => $up,
			);

			$up['ID'] = $post->ID;
			wp_update_post( wp_slash( $up ) );
		}
		if ( $done ) {
			$r['retitled'] = $done;
			update_option( self::OPTION, $r, false );
		}
	}

	/**
	 * Puts back the page titles and texts localize_pages() changed, where nobody
	 * changed them since.
	 *
	 * @param array $r Record.
	 */
	private static function unlocalize_pages( array $r ) {
		foreach ( isset( $r['retitled'] ) ? (array) $r['retitled'] : array() as $id => $was ) {
			$post = get_post( (int) $id );
			if ( ! $post || ! is_array( $was ) || empty( $was['now'] ) ) {
				continue;
			}
			$up = array();
			if ( isset( $was['now']['post_title'] ) && $post->post_title === $was['now']['post_title'] ) {
				$up['post_title'] = (string) $was['title'];
			}
			if ( isset( $was['now']['post_content'], $was['content'] ) && trim( $post->post_content ) === trim( $was['now']['post_content'] ) ) {
				$up['post_content'] = (string) $was['content'];
			}
			if ( $up ) {
				$up['ID'] = $post->ID;
				wp_update_post( wp_slash( $up ) );
			}
		}
	}

	/**
	 * Adds something a theme made for the template (a designed page, a photo, a
	 * menu) to the template's content, so "Remove template content" removes it
	 * too. Only works while template content is on the site.
	 *
	 * @param string $kind post (any post type), attachment or menu.
	 * @param int    $id   Id.
	 * @return bool
	 */
	public static function adopt( $kind, $id ) {
		$id = (int) $id;
		$r  = self::record();
		if ( ! $r || ! $id || empty( $r['items'] ) ) {
			return false;
		}
		if ( 'menu' === $kind ) {
			if ( ! wp_get_nav_menu_object( $id ) ) {
				return false;
			}
			update_term_meta( $id, self::MARK, 1 );
			$r['items']['menus'][] = $id;
		} elseif ( 'attachment' === $kind ) {
			if ( 'attachment' !== get_post_type( $id ) ) {
				return false;
			}
			update_post_meta( $id, self::MARK, 1 );
			$r['items']['attachments'][] = $id;
		} else {
			$type = get_post_type( $id );
			if ( ! $type ) {
				return false;
			}
			update_post_meta( $id, self::MARK, 1 );
			$r['items']['posts'][ $type ][] = $id;
		}
		update_option( self::OPTION, $r, false );
		return true;
	}

	/**
	 * Whether a post is part of the template content on the site.
	 *
	 * @param int $id Post.
	 * @return bool
	 */
	public static function is_demo( $id ) {
		return (bool) get_post_meta( (int) $id, self::MARK, true );
	}

	/** Writes the record so far (an interrupted import can still be removed). */
	private function save() {
		update_option( self::OPTION, $this->rec, false );
	}

	private function track( $group, $id, $sub = '' ) {
		if ( ! $id ) {
			return;
		}
		if ( '' !== $sub ) {
			$this->rec['items'][ $group ][ $sub ][] = (int) $id;
		} else {
			$this->rec['items'][ $group ][] = $id;
		}
		$this->save();
	}

	private function run( $lang ) {
		$d             = self::data( $lang, $this->template );
		$this->rtl     = 'ar' === $lang;
		$brand         = function_exists( 'yalla_theme_brand' ) ? yalla_theme_brand() : (string) yalla_lms()->settings()->get( 'design.brand_color', '' );
		$this->palette = Cover::palette( $brand );
		$this->rec     = array(
			'lang'      => $lang,
			'template'  => $this->template,
			'at'        => time(),
			'by'        => get_current_user_id(),
			'items'     => array(
				'terms'         => array(),
				'users'         => array(),
				'posts'         => array(),
				'attachments'   => array(),
				'questions'     => array(),
				'question_cats' => array(),
				'products'      => array(),
				'menus'         => array(),
			),
			'options'   => array(),
			'locations' => array(),
			'starter'   => array(),
		);
		$this->save();
		wp_defer_term_counting( true );

		// The template's photos: shipped (default template) or downloaded now. Without them, drawn covers.
		$got                       = Photos::ensure( $this->template );
		$this->rec['photos']       = is_wp_error( $got ) ? 'failed' : ( Photos::is_bundled( $this->template ) ? 'bundled' : 'downloaded' );
		$this->rec['photos_error'] = is_wp_error( $got ) ? $got->get_error_code() : '';
		$this->rec['photos_theme'] = ! empty( $this->args['photos'] );
		$this->rec['photos_drawn'] = array();
		$this->save();

		// Categories.
		$cats = array();
		foreach ( $d['categories'] as $key => $c ) {
			$cats[ $key ] = $this->term( $c[0], 'demo-' . $key, Post_Types::CATEGORY, $c[1] );
		}

		// Instructors.
		$people = array();
		foreach ( $d['instructors'] as $key => $p ) {
			$people[ $key ] = $this->instructor( $key, $p );
		}
		$fallback = get_current_user_id();

		// Exams and assignments are created inside their course.
		$bank    = Questions::save_category( $d['bank'] );
		$bank_id = is_array( $bank ) && ! empty( $bank['id'] ) ? (int) $bank['id'] : 0;
		$this->track( 'question_cats', $bank_id );

		$courses = array();
		foreach ( $d['courses'] as $slug => $c ) {
			$author           = ! empty( $people[ $c['instructor'] ] ) ? $people[ $c['instructor'] ] : $fallback;
			$co               = '' !== $c['co'] && ! empty( $people[ $c['co'] ] ) ? array( $people[ $c['co'] ] ) : array();
			$courses[ $slug ] = $this->course( $slug, $c, $author, $co, isset( $cats[ $c['category'] ] ) ? $cats[ $c['category'] ] : 0, $d, $bank_id );
		}

		// Learning path (theme post type).
		if ( post_type_exists( 'yalla_path' ) && ! empty( $d['path'] ) ) {
			$this->path( $d['path'], $courses );
		}

		// Journal posts.
		$guides = $this->term( $d['guides'], 'guides', 'category', '' );
		foreach ( $d['posts'] as $i => $p ) {
			$this->post( $p, $guides, ! empty( $people[ $p['author'] ] ) ? $people[ $p['author'] ] : $fallback, $i );
		}

		// The theme's pages and menus, with the template's own About and Questions text.
		if ( function_exists( 'yalla_theme_starter_run' ) ) {
			$this->starter( $d );
		}
		$this->theme_photos( $d );

		wp_defer_term_counting( false );
		if ( function_exists( 'yalla_theme_flush_course_cache' ) ) {
			yalla_theme_flush_course_cache();
		}
		Curriculum::flush();
		$this->rec['done'] = time();
		$this->save();
	}

	/**
	 * Demo text blocks to HTML: paragraphs, "## " headings, "- " and "1. "
	 * list items, and image lines ("![Alt text](photo-key.jpg)"). Inside
	 * the text, **bold** and [links](https://…) work; a link to a Yallapp
	 * page ("/docs/…") goes to the Yallapp site. Everything is escaped.
	 *
	 * @param array         $blocks Text blocks, one paragraph, heading, list item or image each.
	 * @param callable|null $image  Gets a photo key and its alt text, returns the image as
	 *                              array( id, url, width, height ), or null to leave it out.
	 *                              Without it, image lines are left out.
	 * @return string
	 */
	public static function html( array $blocks, $image = null ) {
		$out   = array();
		$list  = array();
		$tag   = '';
		$flush = function () use ( &$list, &$out, &$tag ) {
			if ( $list ) {
				$out[] = '<' . $tag . '>' . implode( '', $list ) . '</' . $tag . '>';
				$list  = array();
			}
		};
		foreach ( $blocks as $b ) {
			$b    = (string) $b;
			$item = '';
			if ( 0 === strpos( $b, '- ' ) ) {
				$item = 'ul';
				$b    = substr( $b, 2 );
			} elseif ( preg_match( '/^\d+\. /', $b, $m ) ) {
				$item = 'ol';
				$b    = substr( $b, strlen( $m[0] ) );
			}
			if ( '' !== $item ) {
				if ( $item !== $tag ) {
					$flush();
					$tag = $item;
				}
				$list[] = '<li>' . self::inline( $b ) . '</li>';
				continue;
			}
			$flush();
			if ( preg_match( '/^!\[([^\]]*)\]\(([^()\s]+)\)$/', $b, $m ) ) {
				$figure = self::figure_html( $m[1], $m[2], $image );
				if ( '' !== $figure ) {
					$out[] = $figure;
				}
				continue;
			}
			$out[] = 0 === strpos( $b, '## ' ) ? '<h2>' . self::inline( substr( $b, 3 ) ) . '</h2>' : '<p>' . self::inline( $b ) . '</p>';
		}
		$flush();
		return implode( "\n\n", $out );
	}

	/**
	 * One line of demo text: escaped, with **bold** and [links](address).
	 *
	 * @param string $text Text.
	 * @return string HTML.
	 */
	private static function inline( $text ) {
		$text = (string) $text;
		if ( ! preg_match_all( '/\[([^\[\]]+)\]\(([^()\s]+)\)|\*\*(.+?)\*\*/u', $text, $found, PREG_SET_ORDER | PREG_OFFSET_CAPTURE ) ) {
			return esc_html( $text );
		}
		$out = '';
		$at  = 0;
		foreach ( $found as $m ) {
			$out .= esc_html( substr( $text, $at, $m[0][1] - $at ) );
			$at   = $m[0][1] + strlen( $m[0][0] );
			if ( isset( $m[3] ) && '' !== $m[3][0] ) {
				$out .= '<strong>' . self::inline( $m[3][0] ) . '</strong>';
				continue;
			}
			$url   = self::link_url( $m[2][0] );
			$label = self::inline( $m[1][0] );
			$out  .= '' === $url ? $label : '<a href="' . esc_url( $url ) . '" target="_blank" rel="noopener">' . $label . '</a>';
		}
		return $out . esc_html( substr( $text, $at ) );
	}

	/**
	 * A link's address: a Yallapp page ("/docs/…") on the Yallapp site, an
	 * http(s) address as it is, anything else '' (the text stays, unlinked).
	 *
	 * @param string $href Address from the text.
	 * @return string
	 */
	private static function link_url( $href ) {
		if ( preg_match( '#^/[a-z0-9]#i', $href ) ) {
			return self::LINK_BASE . $href;
		}
		return preg_match( '#^https?://[^/\s]#i', $href ) ? $href : '';
	}

	/**
	 * An image line as a figure, or '' when there is no image for it.
	 *
	 * @param string        $alt   Alt text.
	 * @param string        $src   File name in the template's photos ("shot-editor.jpg").
	 * @param callable|null $image See html().
	 * @return string
	 */
	private static function figure_html( $alt, $src, $image ) {
		$key = strtolower( (string) pathinfo( $src, PATHINFO_FILENAME ) );
		if ( ! is_callable( $image ) || ! preg_match( '/^[a-z0-9-]+$/', $key ) ) {
			return '';
		}
		$img = call_user_func( $image, $key, $alt );
		if ( ! is_array( $img ) || empty( $img['url'] ) ) {
			return '';
		}
		$size = ! empty( $img['width'] ) && ! empty( $img['height'] ) ? ' width="' . (int) $img['width'] . '" height="' . (int) $img['height'] . '"' : '';
		$id   = ! empty( $img['id'] ) ? ' class="wp-image-' . (int) $img['id'] . '"' : '';
		return '<figure class="wp-block-image size-large"><img src="' . esc_url( $img['url'] ) . '" alt="' . esc_attr( $alt ) . '"' . $size . $id . ' /></figure>';
	}

	/**
	 * Demo text to HTML with the template's photos in it (see html()).
	 *
	 * @param array $blocks Text blocks.
	 * @return string
	 */
	private function body( array $blocks ) {
		return self::html(
			$blocks,
			function ( $key, $alt ) {
				return $this->figure( $key, $alt );
			}
		);
	}

	/**
	 * A photo shown inside demo text: copied into the media library the
	 * first time it is used in this import, recorded like the covers.
	 *
	 * @param string $key Photo key.
	 * @param string $alt Alt text.
	 * @return array|null array( id, url, width, height ), or null when the photo isn't there.
	 */
	private function figure( $key, $alt ) {
		if ( ! array_key_exists( $key, $this->figures ) ) {
			/* translators: %s: alt text of a picture in a lesson or post */
			$id                    = Photos::attach( $key, sprintf( __( 'Demo: %s', 'yalla-lms' ), $alt ), $alt, 0, $this->template );
			$this->figures[ $key ] = null;
			if ( $id ) {
				update_post_meta( $id, self::MARK, 1 );
				$this->track( 'attachments', $id );
				$src = wp_get_attachment_image_src( $id, 'large' );
				if ( $src ) {
					$this->figures[ $key ] = array(
						'id'     => $id,
						'url'    => $src[0],
						'width'  => $src[1],
						'height' => $src[2],
					);
				}
			}
		}
		return $this->figures[ $key ];
	}

	/** An existing term with this slug, or a new one (recorded). */
	private function term( $name, $slug, $taxonomy, $description ) {
		$found = get_term_by( 'slug', $slug, $taxonomy );
		if ( $found ) {
			return (int) $found->term_id;
		}
		$t = wp_insert_term(
			$name,
			$taxonomy,
			array(
				'slug'        => $slug,
				'description' => $description,
			)
		);
		if ( is_wp_error( $t ) ) {
			return 0;
		}
		update_term_meta( (int) $t['term_id'], self::MARK, 1 );
		$this->track( 'terms', array( (int) $t['term_id'], $taxonomy ) );
		return (int) $t['term_id'];
	}

	/** A post, marked and recorded. */
	private function insert( array $args ) {
		$id = wp_insert_post( wp_slash( $args ), true );
		if ( is_wp_error( $id ) || ! $id ) {
			return 0;
		}
		update_post_meta( $id, self::MARK, 1 );
		$this->track( 'posts', $id, $args['post_type'] );
		return (int) $id;
	}

	/** A cover image for a post, set as its featured image. */
	private function cover( $post_id, $title, $slug ) {
		/* translators: %s: course, post or path title */
		$label = sprintf( __( 'Demo: %s', 'yalla-lms' ), $title );
		$id    = Photos::attach( $slug, $label, $title, $post_id, $this->template );
		if ( ! $id && Cover::can_draw() ) {
			$png = Cover::png( Cover::layout( $this->seed++, Cover::WIDTH, Cover::HEIGHT, $this->rtl ), array( Cover::initial( $title ) ), $this->palette, Cover::WIDTH, Cover::HEIGHT );
			$id  = Cover::attach( $png, 'yalla-demo-' . $slug, $label, $title, $post_id );
			// A drawn cover in place of the photo: "Download photos again" swaps it later.
			$this->rec['photos_drawn'][] = array( (int) $post_id, (string) $slug, (string) $title );
		}
		if ( $id ) {
			update_post_meta( $id, self::MARK, 1 );
			$this->track( 'attachments', $id );
			set_post_thumbnail( $post_id, $id );
		}
		return $id;
	}

	/** An instructor account with a bio, headline and portrait. */
	private function instructor( $key, array $p ) {
		$login = 'demo-' . $key;
		$base  = $login;
		$i     = 2;
		while ( username_exists( $login ) ) {
			$login = $base . '-' . $i;
			++$i;
		}
		$email = $login . '@example.com';
		while ( email_exists( $email ) ) {
			$email = $login . '-' . wp_generate_password( 4, false, false ) . '@example.com';
		}
		$name = trim( $p['first'] . ' ' . $p['last'] );
		$uid  = wp_insert_user(
			array(
				'user_login'   => $login,
				'user_email'   => $email,
				'user_pass'    => wp_generate_password( 32 ),
				'first_name'   => $p['first'],
				'last_name'    => $p['last'],
				'display_name' => $name,
				'nickname'     => $name,
				'description'  => $p['bio'],
				'role'         => get_role( Instructors::ROLE ) ? Instructors::ROLE : 'author',
			)
		);
		if ( is_wp_error( $uid ) ) {
			return 0;
		}
		update_user_meta( $uid, self::MARK, 1 );
		$this->track( 'users', $uid );
		update_user_meta( $uid, Instructors::STATUS, 'approved' );
		update_user_meta( $uid, 'yalla_headline', $p['headline'] );
		if ( Cover::can_draw() ) {
			$png = Cover::png( Cover::portrait_layout( $this->seed++, Cover::PORTRAIT_W, Cover::PORTRAIT_H ), Cover::initials( $name ), $this->palette, Cover::PORTRAIT_W, Cover::PORTRAIT_H, $this->rtl );
			/* translators: %s: instructor name */
			$img = Cover::attach( $png, 'yalla-demo-' . $login, sprintf( __( 'Demo: %s', 'yalla-lms' ), $name ), $name );
			if ( $img ) {
				update_post_meta( $img, self::MARK, 1 );
				$this->track( 'attachments', $img );
				update_user_meta( $uid, 'yalla_photo', $img );
			}
		}
		return (int) $uid;
	}

	/** One course with its lessons, exams and assignment, settings and product. */
	private function course( $slug, array $c, $author, array $co, $cat, array $d, $bank_id ) {
		$id = $this->insert(
			array(
				'post_type'    => Post_Types::COURSE,
				'post_status'  => 'publish',
				'post_title'   => $c['title'],
				'post_name'    => $slug,
				'post_content' => $this->body( $c['content'] ),
				'post_excerpt' => $c['excerpt'],
				'post_author'  => $author,
			)
		);
		if ( ! $id ) {
			return 0;
		}
		update_post_meta( $id, Course::META, Course::defaults() );
		if ( $cat ) {
			wp_set_object_terms( $id, array( (int) $cat ), Post_Types::CATEGORY );
		}
		$this->cover( $id, $c['title'], $slug );

		$tree  = array();
		$first = true;
		foreach ( $c['topics'] as $t ) {
			$items = array();
			foreach ( $t['items'] as $it ) {
				if ( 'lesson' === $it['type'] ) {
					$lid = $this->insert(
						array(
							'post_type'    => Post_Types::LESSON,
							'post_status'  => 'publish',
							'post_title'   => $it['title'],
							'post_name'    => $it['slug'],
							'post_content' => $this->body( $it['body'] ),
							'post_author'  => $author,
						)
					);
					if ( $lid ) {
						update_post_meta( $lid, '_yl_course_id', $id );
						Lesson::save_settings( $lid, array( 'preview' => $first ) );
						$first   = false;
						$items[] = array(
							'type' => 'lesson',
							'id'   => $lid,
						);
					}
				} elseif ( 'exam' === $it['type'] && isset( $d['exams'][ $it['key'] ] ) ) {
					$eid = $this->exam( $it['key'], $d['exams'][ $it['key'] ], $id, $author, $bank_id );
					if ( $eid ) {
						$items[] = array(
							'type' => 'exam',
							'id'   => $eid,
						);
					}
				} elseif ( 'assignment' === $it['type'] && isset( $d['assignments'][ $it['key'] ] ) ) {
					$a   = $d['assignments'][ $it['key'] ];
					$aid = $this->insert(
						array(
							'post_type'    => Post_Types::ASSIGNMENT,
							'post_status'  => 'publish',
							'post_title'   => $a['title'],
							'post_name'    => $it['key'],
							'post_content' => $this->body( $a['body'] ),
							'post_author'  => $author,
						)
					);
					if ( $aid ) {
						update_post_meta( $aid, '_yl_course_id', $id );
						Lesson::save_assignment( $aid, $a['settings'] );
						$items[] = array(
							'type' => 'assignment',
							'id'   => $aid,
						);
					}
				}
			}
			$tree[] = array(
				'title'   => $t['title'],
				'summary' => $t['summary'],
				'items'   => $items,
			);
		}
		Curriculum::save( $id, $tree );
		foreach ( $tree as $t ) {
			foreach ( $t['items'] as $it ) {
				if ( 'exam' !== $it['type'] ) {
					do_action( 'yalla_lms_item_saved', $it['id'], $it['type'], $id );
				}
			}
		}

		// Settings last: saving them makes the WooCommerce product of a paid course.
		$paid = (float) $c['price'] > 0;
		Course::save_settings(
			$id,
			array(
				'level'            => $c['level'],
				'price_type'       => $paid ? 'paid' : 'free',
				'price'            => $paid ? $c['price'] : '',
				'sale_price'       => $paid ? $c['sale'] : '',
				'duration_minutes' => $c['minutes'],
				'benefits'         => implode( "\n", $c['benefits'] ),
				'requirements'     => implode( "\n", $c['requirements'] ),
				'audience'         => implode( "\n", $c['audience'] ),
				'materials'        => implode( "\n", $c['materials'] ),
				'instructors'      => $co,
			)
		);
		$product = (int) Course::get( $id, 'wc_product_id' );
		if ( $product && 'product' === get_post_type( $product ) ) {
			update_post_meta( $product, self::MARK, 1 );
			$this->track( 'products', $product );
		}
		do_action( 'yalla_lms_course_saved', $id );
		return $id;
	}

	/** An exam: its questions (in their own bank category), settings and list. */
	private function exam( $key, array $e, $course_id, $author, $bank_id ) {
		$eid = $this->insert(
			array(
				'post_type'    => Exam::TYPE,
				'post_status'  => 'publish',
				'post_title'   => $e['title'],
				'post_name'    => $key,
				'post_content' => self::html( array( $e['content'] ) ),
				'post_author'  => $author,
			)
		);
		if ( ! $eid ) {
			return 0;
		}
		update_post_meta( $eid, '_yl_course_id', $course_id );
		$cat    = Questions::save_category( $e['title'], $bank_id );
		$cat_id = is_array( $cat ) && ! empty( $cat['id'] ) ? (int) $cat['id'] : 0;
		$this->track( 'question_cats', $cat_id );
		$items = array();
		foreach ( $e['questions'] as $q ) {
			$q['category_id'] = $cat_id;
			$saved            = Questions::save( $q );
			if ( is_array( $saved ) && ! empty( $saved['id'] ) ) {
				$this->track( 'questions', (int) $saved['id'] );
				$items[] = array( 'q' => (int) $saved['id'] );
			}
		}
		Exam::save_settings( $eid, array_merge( Exam::initial_settings(), $e['settings'] ) );
		Exam::save_items( $eid, $items );
		do_action( 'yalla_lms_exam_saved', $eid );
		return $eid;
	}

	/** The learning path, with the theme's meta. */
	private function path( array $p, array $courses ) {
		$ids = array();
		foreach ( $p['courses'] as $slug ) {
			if ( ! empty( $courses[ $slug ] ) ) {
				$ids[] = (int) $courses[ $slug ];
			}
		}
		$id = $this->insert(
			array(
				'post_type'    => 'yalla_path',
				'post_status'  => 'publish',
				'post_title'   => $p['title'],
				'post_name'    => $p['slug'],
				'post_content' => $this->body( $p['content'] ),
				'post_excerpt' => $p['excerpt'],
			)
		);
		if ( ! $id ) {
			return;
		}
		update_post_meta( $id, '_yalla_path_courses', $ids );
		update_post_meta( $id, '_yalla_path_price', '' );
		update_post_meta( $id, '_yalla_path_note', $p['note'] );
		update_post_meta( $id, '_yalla_path_level', $p['level'] );
		update_post_meta( $id, '_yalla_path_cta', '' );
		update_post_meta( $id, '_yalla_path_facts', implode( "\n", $p['facts'] ) );
		update_post_meta( $id, '_yalla_path_outcomes', implode( "\n", $p['outcomes'] ) );
		$this->cover( $id, $p['title'], $p['slug'] );
	}

	/** A journal post in the Guides category, dated a week apart. */
	private function post( array $p, $cat, $author, $i ) {
		$when = time() - ( 3 + 7 * (int) $i ) * DAY_IN_SECONDS;
		$id   = $this->insert(
			array(
				'post_type'     => 'post',
				'post_status'   => 'publish',
				'post_title'    => $p['title'],
				'post_name'     => $p['slug'],
				'post_content'  => $this->body( $p['body'] ),
				'post_excerpt'  => $p['excerpt'],
				'post_author'   => $author,
				'post_category' => $cat ? array( (int) $cat ) : array(),
				'post_date'     => wp_date( 'Y-m-d H:i:s', $when ),
				'post_date_gmt' => gmdate( 'Y-m-d H:i:s', $when ),
			)
		);
		if ( $id ) {
			$this->cover( $id, $p['title'], $p['slug'] );
		}
	}

	/**
	 * Filters that give the theme's starter the template's own text (About
	 * story, values and call to action, Questions page) and the Elementor
	 * choice, as tag => callback.
	 *
	 * @param array $d Demo data.
	 * @return array<string,callable>
	 */
	private function starter_filters( array $d ) {
		$f = array();
		foreach ( array( 'story', 'values', 'cta', 'faq' ) as $key ) {
			if ( ! empty( $d[ $key ] ) && is_array( $d[ $key ] ) ) {
				$value                              = $d[ $key ];
				$f[ 'yalla_theme_starter_' . $key ] = function () use ( $value ) {
					return $value;
				};
			}
		}
		if ( null !== $this->args['elementor'] ) {
			$on                                 = (bool) $this->args['elementor'];
			$f['yalla_theme_starter_elementor'] = function ( $active ) use ( $on ) {
				return $active && $on;
			};
		}
		return $f;
	}

	/**
	 * Runs the theme's starter and records the pages, menus and settings it made.
	 *
	 * @param array $d Demo data.
	 */
	private function starter( array $d = array() ) {
		$pages          = function () {
			return array_map(
				'intval',
				get_posts(
					array(
						'post_type'      => 'page',
						'post_status'    => 'any',
						'posts_per_page' => -1,
						'fields'         => 'ids',
						'no_found_rows'  => true,
					)
				)
			);
		};
		$menus          = function () {
			return array_map( 'intval', wp_list_pluck( wp_get_nav_menus(), 'term_id' ) );
		};
		$before_pages   = $pages();
		$before_menus   = $menus();
		$before_options = array();
		foreach ( self::READING as $o ) {
			$before_options[ $o ] = get_option( $o );
		}
		$before_loc     = (array) get_theme_mod( 'nav_menu_locations', array() );
		$starter_was    = get_option( 'yalla_theme_starter_pages', null );
		$before_starter = (array) $starter_was;

		$filters = $this->starter_filters( $d );
		foreach ( $filters as $tag => $cb ) {
			add_filter( $tag, $cb, 50 );
		}
		yalla_theme_starter_run();
		foreach ( $filters as $tag => $cb ) {
			remove_filter( $tag, $cb, 50 );
		}

		foreach ( array_diff( $pages(), $before_pages ) as $pid ) {
			update_post_meta( $pid, self::MARK, 1 );
			$this->rec['items']['posts']['page'][] = (int) $pid;
		}
		foreach ( array_diff( $menus(), $before_menus ) as $mid ) {
			update_term_meta( $mid, self::MARK, 1 );
			$this->rec['items']['menus'][] = (int) $mid;
		}
		foreach ( self::READING as $o ) {
			$now = get_option( $o );
			if ( $now !== $before_options[ $o ] ) {
				$this->rec['options'][ $o ] = array( $before_options[ $o ], $now );
			}
		}
		$after_loc = (array) get_theme_mod( 'nav_menu_locations', array() );
		if ( $after_loc !== $before_loc ) {
			$this->rec['locations'] = array(
				'theme'  => get_stylesheet(),
				'before' => $before_loc,
				'after'  => $after_loc,
			);
		}
		// The starter's own list of pages: put back as it was on remove, unless it changed since.
		$this->rec['starter_option'] = array( $starter_was, get_option( 'yalla_theme_starter_pages', null ) );
		$pages_made                  = isset( $this->rec['items']['posts']['page'] ) ? $this->rec['items']['posts']['page'] : array();
		foreach ( (array) get_option( 'yalla_theme_starter_pages', array() ) as $key => $pid ) {
			if ( in_array( (int) $pid, $pages_made, true ) && ( ! isset( $before_starter[ $key ] ) || (int) $before_starter[ $key ] !== (int) $pid ) ) {
				$this->rec['starter'][ $key ] = (int) $pid;
			}
		}
		$this->save();
	}

	/**
	 * Photos for the theme's home hero, the "why us" section and the About
	 * page. The theme's own settings are only filled where they are empty,
	 * and remove puts them back.
	 *
	 * @param array $d Demo data.
	 */
	private function theme_photos( array $d ) {
		$alt  = isset( $d['photos'] ) ? (array) $d['photos'] : array();
		$text = function ( $key ) use ( $alt ) {
			return isset( $alt[ $key ] ) ? (string) $alt[ $key ] : '';
		};
		$key  = 'theme_mods_' . self::theme();
		$mods = get_option( $key );
		$mods = is_array( $mods ) ? $mods : array();
		$set  = array();
		$was  = array();
		foreach ( self::PHOTO_MODS as $mod => $photo ) {
			if ( ! empty( $mods[ $mod ] ) && empty( $this->args['photos'] ) ) {
				continue;
			}
			$id = Photos::attach( $photo, $text( $photo ), $text( $photo ), 0, $this->template );
			if ( $id ) {
				$this->rec['photos_set'] = true;
				update_post_meta( $id, self::MARK, 1 );
				$this->track( 'attachments', $id );
				if ( ! empty( $mods[ $mod ] ) ) {
					$was[ $mod ] = (int) $mods[ $mod ];
				}
				$mods[ $mod ] = $id;
				$set[ $mod ]  = $id;
			}
		}
		if ( $set ) {
			update_option( $key, $mods );
			$this->rec['mods']        = $set;
			$this->rec['mods_before'] = $was;
			$this->rec['mods_theme']  = self::theme();
		}
		// About: a featured image and two more for the page's photo mosaic.
		$about = isset( $this->rec['starter']['about'] ) ? (int) $this->rec['starter']['about'] : 0;
		if ( $about && 'page' === get_post_type( $about ) ) {
			foreach ( array( 'about-1', 'about-2', 'about-3' ) as $i => $photo ) {
				$id = Photos::attach( $photo, $text( $photo ), $text( $photo ), $about, $this->template );
				if ( $id ) {
					$this->rec['photos_set'] = true;
					update_post_meta( $id, self::MARK, 1 );
					$this->track( 'attachments', $id );
					if ( 0 === $i ) {
						set_post_thumbnail( $about, $id );
					}
				}
			}
		}
		$this->save();
	}

	/** The Yalla theme's stylesheet: the active child theme when there is one. */
	private static function theme() {
		return self::THEME === get_template() ? get_stylesheet() : self::THEME;
	}

	/* -------------------------------------------------------------- photos */

	/**
	 * Whether the demo content on the site was imported without its template's
	 * photos (the download failed, so drawn covers were used).
	 *
	 * @param array|null $record Record, or null for the stored one.
	 * @return bool
	 */
	public static function photos_failed( $record = null ) {
		$record = null === $record ? self::record() : $record;
		return is_array( $record ) && isset( $record['photos'] ) && 'failed' === $record['photos'];
	}

	/**
	 * "Download photos again": fetches the template's photos and puts them on
	 * the demo posts that got drawn covers, and on the theme's hero, "why us"
	 * and About images the import couldn't set.
	 *
	 * @return int|WP_Error Number of images put in.
	 */
	public static function refresh_photos() {
		$r = self::record();
		if ( ! $r ) {
			return new WP_Error( 'none', __( 'There is no demo content on this site.', 'yalla-lms' ) );
		}
		if ( yalla_lms()->gate() && ! yalla_lms()->gate()->can_write() ) {
			return new WP_Error( 'read_only', __( 'Your Yallapp plan has ended, so the site is read-only. Renew it from your Yallapp dashboard.', 'yalla-lms' ) );
		}
		if ( function_exists( 'set_time_limit' ) ) {
			set_time_limit( 300 ); // phpcs:ignore Squiz.PHP.DiscouragedFunctions.Discouraged -- a download and about 15 images.
		}
		$demo           = new self();
		$demo->rec      = $r;
		$demo->template = self::current_template( $r );
		$demo->rtl      = 'ar' === $r['lang'];
		$demo->args     = array(
			'elementor' => null,
			'photos'    => ! empty( $r['photos_theme'] ),
		);
		$got            = Photos::ensure( $demo->template );
		if ( is_wp_error( $got ) ) {
			$demo->rec['photos']       = 'failed';
			$demo->rec['photos_error'] = $got->get_error_code();
			$demo->save();
			return $got;
		}
		$n     = 0;
		$drawn = isset( $r['photos_drawn'] ) ? (array) $r['photos_drawn'] : array();
		foreach ( $drawn as $row ) {
			list( $post_id, $slug, $title ) = array_pad( array_values( (array) $row ), 3, '' );
			$post_id                        = (int) $post_id;
			if ( ! $post_id || ! get_post( $post_id ) || ! get_post_meta( $post_id, self::MARK, true ) ) {
				continue;
			}
			/* translators: %s: course, post or path title */
			$id = Photos::attach( (string) $slug, sprintf( __( 'Demo: %s', 'yalla-lms' ), $title ), (string) $title, $post_id, $demo->template );
			if ( ! $id ) {
				continue;
			}
			$old = (int) get_post_thumbnail_id( $post_id );
			update_post_meta( $id, self::MARK, 1 );
			$demo->track( 'attachments', $id );
			set_post_thumbnail( $post_id, $id );
			++$n;
			if ( $old && get_post_meta( $old, self::MARK, true ) ) {
				wp_delete_attachment( $old, true );
				$demo->rec['items']['attachments'] = array_values( array_diff( array_map( 'intval', (array) $demo->rec['items']['attachments'] ), array( $old ) ) );
			}
		}
		$demo->rec['photos_drawn'] = array();
		if ( empty( $r['photos_set'] ) ) {
			$before = count( (array) $demo->rec['items']['attachments'] );
			$demo->theme_photos( self::data( $r['lang'], $demo->template ) );
			$n += count( (array) $demo->rec['items']['attachments'] ) - $before;
		}
		$demo->rec['photos']       = Photos::is_bundled( $demo->template ) ? 'bundled' : 'downloaded';
		$demo->rec['photos_error'] = '';
		$demo->save();
		if ( function_exists( 'yalla_theme_flush_course_cache' ) ) {
			yalla_theme_flush_course_cache();
		}
		return $n;
	}

	/* -------------------------------------------------------------- remove */

	/**
	 * Deletes everything the import created, and only that.
	 *
	 * @return array|WP_Error counts() of what was listed for removal.
	 */
	public static function remove() {
		global $wpdb;
		$r = self::record();
		if ( ! $r ) {
			delete_option( self::OPTION );
			return new WP_Error( 'none', __( 'There is no demo content on this site.', 'yalla-lms' ) );
		}
		if ( yalla_lms()->gate() && ! yalla_lms()->gate()->can_write() ) {
			return new WP_Error( 'read_only', __( 'Your Yallapp plan has ended, so the site is read-only. Renew it from your Yallapp dashboard.', 'yalla-lms' ) );
		}
		if ( function_exists( 'set_time_limit' ) ) {
			set_time_limit( 300 ); // phpcs:ignore Squiz.PHP.DiscouragedFunctions.Discouraged -- many posts and files.
		}
		$counts  = self::counts( $r );
		$items   = $r['items'];
		$posts   = $items['posts'];
		$ids     = function ( $type ) use ( $posts ) {
			return isset( $posts[ $type ] ) ? array_values( array_filter( array_map( 'intval', $posts[ $type ] ) ) ) : array();
		};
		$marked  = function ( $id ) {
			return $id && get_post( $id ) && get_post_meta( $id, self::MARK, true );
		};
		$courses = $ids( Post_Types::COURSE );
		$exams   = $ids( Exam::TYPE );
		$assign  = $ids( Post_Types::ASSIGNMENT );

		// WooCommerce products made for the demo courses (also ones made after the import).
		$products = array_map( 'intval', (array) $items['products'] );
		if ( $courses ) {
			$made     = $wpdb->get_col( $wpdb->prepare( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = %s AND meta_value IN (" . implode( ',', array_fill( 0, count( $courses ), '%d' ) ) . ')', array_merge( array( '_yl_course_auto' ), $courses ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQLPlaceholders.UnfinishedPrepare, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- placeholders built from the id count.
			$products = array_unique( array_merge( $products, array_map( 'intval', $made ) ) );
		}
		foreach ( $products as $pid ) {
			$owner = (int) get_post_meta( $pid, '_yl_course_auto', true );
			if ( 'product' !== get_post_type( $pid ) || ! ( get_post_meta( $pid, self::MARK, true ) || in_array( $owner, $courses, true ) ) ) {
				continue;
			}
			$product = function_exists( 'wc_get_product' ) ? wc_get_product( $pid ) : null;
			if ( $product ) {
				$product->delete( true );
			} else {
				wp_delete_post( $pid, true );
			}
		}

		// Notifications about demo courses, lessons, exams, paths, posts and certificates go with them (their pages are about to be deleted).
		$gone = array();
		foreach ( array( Post_Types::LESSON, Post_Types::ASSIGNMENT, Exam::TYPE, Post_Types::COURSE, 'yalla_path', 'post' ) as $type ) {
			foreach ( $ids( $type ) as $id ) {
				if ( $marked( $id ) ) {
					$gone[] = get_permalink( $id );
				}
			}
		}
		if ( $courses ) {
			$codes = $wpdb->get_col( $wpdb->prepare( 'SELECT code FROM ' . Installer::table( 'certificates' ) . ' WHERE course_id IN (' . implode( ',', array_fill( 0, count( $courses ), '%d' ) ) . ')', $courses ) ); // phpcs:ignore WordPress.DB -- prepared; the placeholders are built from the id count.
			foreach ( (array) $codes as $code ) {
				$gone[] = \YallaLMS\Courses\Certificates::url( (string) $code );
			}
		}
		\YallaLMS\Notifications\Store::forget_links( $gone, true );

		// The plugin's own rows that belong to demo courses, exams and assignments.
		$in   = function ( array $id_list ) {
			return implode( ',', array_fill( 0, count( $id_list ), '%d' ) );
		};
		$rows = array(
			'curriculum'   => array( 'course_id', $courses ),
			'enrolments'   => array( 'course_id', $courses ),
			'progress'     => array( 'course_id', $courses ),
			'certificates' => array( 'course_id', $courses ),
			'qa'           => array( 'course_id', $courses ),
			'submissions'  => array( 'assignment_id', $assign ),
			'attempts'     => array( 'exam_id', $exams ),
		);
		// Newer tables: question reports on demo exams, and the demo instructors' notifications and push subscriptions.
		$demo_users = array_values( array_filter( array_map( 'intval', (array) $items['users'] ) ) );
		foreach ( array(
			'question_reports' => array( 'exam_id', $exams ),
			'notifications'    => array( 'user_id', $demo_users ),
			'push_subs'        => array( 'user_id', $demo_users ),
		) as $table => $where ) {
			if ( $where[1] && Installer::table( $table ) === $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', Installer::table( $table ) ) ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- a one-off check during remove.
				$rows[ $table ] = $where;
			}
		}
		foreach ( $rows as $table => $where ) {
			if ( $where[1] ) {
				$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . Installer::table( $table ) . ' WHERE ' . $where[0] . ' IN (' . $in( $where[1] ) . ')', $where[1] ) ); // phpcs:ignore WordPress.DB -- prepared; the table and column names are fixed above, the placeholders are built from the id count.
			}
		}
		$questions = array_values( array_filter( array_map( 'intval', (array) $items['questions'] ) ) );
		if ( $questions ) {
			$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . Installer::table( 'questions' ) . ' WHERE id IN (' . $in( $questions ) . ')', $questions ) ); // phpcs:ignore WordPress.DB -- prepared; the table and column names are fixed above, the placeholders are built from the id count.
		}
		$qcats = array_values( array_filter( array_map( 'intval', (array) $items['question_cats'] ) ) );
		if ( $qcats ) {
			// Questions someone added to a demo category since stay, moved to the top level.
			$wpdb->query( $wpdb->prepare( 'UPDATE ' . Installer::table( 'questions' ) . ' SET category_id = 0 WHERE category_id IN (' . $in( $qcats ) . ')', $qcats ) ); // phpcs:ignore WordPress.DB -- prepared; the table and column names are fixed above, the placeholders are built from the id count.
			$wpdb->query( $wpdb->prepare( 'UPDATE ' . Installer::table( 'question_cats' ) . ' SET parent_id = 0 WHERE parent_id IN (' . $in( $qcats ) . ') AND id NOT IN (' . $in( $qcats ) . ')', array_merge( $qcats, $qcats ) ) ); // phpcs:ignore WordPress.DB -- prepared; the table and column names are fixed above, the placeholders are built from the id count.
			$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . Installer::table( 'question_cats' ) . ' WHERE id IN (' . $in( $qcats ) . ')', $qcats ) ); // phpcs:ignore WordPress.DB -- prepared; the table and column names are fixed above, the placeholders are built from the id count.
		}

		// Posts: course items first, then courses, the rest, and the images.
		$order = array( Post_Types::LESSON, Post_Types::ASSIGNMENT, Exam::TYPE, Post_Types::COURSE, 'yalla_path', 'post', 'page' );
		foreach ( array_unique( array_merge( $order, array_keys( $posts ) ) ) as $type ) {
			foreach ( $ids( $type ) as $id ) {
				if ( $marked( $id ) ) {
					wp_delete_post( $id, true );
				}
			}
		}
		foreach ( array_map( 'intval', (array) $items['attachments'] ) as $id ) {
			if ( $marked( $id ) && 'attachment' === get_post_type( $id ) ) {
				wp_delete_attachment( $id, true );
			}
		}

		// Menus the starter made.
		foreach ( array_map( 'intval', (array) $items['menus'] ) as $mid ) {
			if ( get_term_meta( $mid, self::MARK, true ) && wp_get_nav_menu_object( $mid ) ) {
				wp_delete_nav_menu( $mid );
			}
		}

		// Terms.
		foreach ( (array) $items['terms'] as $t ) {
			if ( is_array( $t ) && get_term_meta( (int) $t[0], self::MARK, true ) ) {
				wp_delete_term( (int) $t[0], (string) $t[1] );
			}
		}

		// Users: anything they still own (made by someone after the import) goes to an administrator.
		require_once ABSPATH . 'wp-admin/includes/user.php';
		$heir = self::heir( array_map( 'intval', (array) $items['users'] ) );
		foreach ( array_map( 'intval', (array) $items['users'] ) as $uid ) {
			if ( get_userdata( $uid ) && get_user_meta( $uid, self::MARK, true ) ) {
				wp_delete_user( $uid, $heir ? $heir : null );
			}
		}

		self::restore_settings( $r );
		self::unlocalize_pages( $r );
		// Downloaded template photos go too (they are fetched again by the next import).
		Photos::forget_downloads();
		Curriculum::flush();
		if ( function_exists( 'yalla_theme_flush_course_cache' ) ) {
			yalla_theme_flush_course_cache();
		}
		delete_option( self::OPTION );
		return $counts;
	}

	/** An administrator who is not a demo user (gets anything a demo user still owns). */
	private static function heir( array $demo_users ) {
		$cur = get_current_user_id();
		if ( $cur && ! in_array( $cur, $demo_users, true ) && user_can( $cur, 'manage_options' ) ) {
			return $cur;
		}
		$admins = get_users(
			array(
				'role'    => 'administrator',
				'fields'  => 'ID',
				'number'  => 5,
				'orderby' => 'ID',
				'exclude' => $demo_users,
			)
		);
		return $admins ? (int) $admins[0] : 0;
	}

	/** Front page, menu locations and the starter's page list, back to how they were. */
	private static function restore_settings( array $r ) {
		if ( ! empty( $r['mods'] ) ) {
			$key  = 'theme_mods_' . ( isset( $r['mods_theme'] ) ? $r['mods_theme'] : self::THEME );
			$mods = get_option( $key );
			if ( is_array( $mods ) ) {
				$before = isset( $r['mods_before'] ) ? (array) $r['mods_before'] : array();
				foreach ( (array) $r['mods'] as $mod => $id ) {
					if ( isset( $mods[ $mod ] ) && (int) $mods[ $mod ] === (int) $id ) {
						// The site's own image comes back when it is still in the media library.
						if ( ! empty( $before[ $mod ] ) && 'attachment' === get_post_type( (int) $before[ $mod ] ) ) {
							$mods[ $mod ] = (int) $before[ $mod ];
						} else {
							unset( $mods[ $mod ] );
						}
					}
				}
				update_option( $key, $mods );
			}
		}
		$demo_pages = isset( $r['items']['posts']['page'] ) ? array_map( 'intval', $r['items']['posts']['page'] ) : array();
		foreach ( (array) $r['options'] as $o => $pair ) {
			// Compared as text: the import recorded ids as numbers, the database gives them back as strings.
			if ( in_array( $o, self::READING, true ) && (string) get_option( $o ) === (string) $pair[1] ) {
				update_option( $o, $pair[0] );
			}
		}
		// A reading setting still pointing at a deleted demo page.
		foreach ( array( 'page_on_front', 'page_for_posts', 'wp_page_for_privacy_policy' ) as $o ) {
			if ( in_array( (int) get_option( $o ), $demo_pages, true ) ) {
				update_option( $o, 0 );
				if ( 'page_on_front' === $o && 'page' === get_option( 'show_on_front' ) ) {
					update_option( 'show_on_front', 'posts' );
				}
			}
		}
		if ( ! empty( $r['locations']['theme'] ) ) {
			$key  = 'theme_mods_' . $r['locations']['theme'];
			$mods = get_option( $key );
			if ( is_array( $mods ) && isset( $mods['nav_menu_locations'] ) && is_array( $mods['nav_menu_locations'] ) ) {
				$demo_menus = array_map( 'intval', (array) $r['items']['menus'] );
				foreach ( $mods['nav_menu_locations'] as $loc => $mid ) {
					$was = isset( $r['locations']['after'][ $loc ] ) ? (int) $r['locations']['after'][ $loc ] : null;
					if ( (int) $mid === $was || in_array( (int) $mid, $demo_menus, true ) ) {
						if ( isset( $r['locations']['before'][ $loc ] ) && ! in_array( (int) $r['locations']['before'][ $loc ], $demo_menus, true ) ) {
							$mods['nav_menu_locations'][ $loc ] = (int) $r['locations']['before'][ $loc ];
						} else {
							unset( $mods['nav_menu_locations'][ $loc ] );
						}
					}
				}
				update_option( $key, $mods );
			}
		}
		$opt = isset( $r['starter_option'] ) ? $r['starter_option'] : null;
		if ( is_array( $opt ) && get_option( 'yalla_theme_starter_pages', null ) === $opt[1] ) {
			if ( null === $opt[0] ) {
				delete_option( 'yalla_theme_starter_pages' );
			} else {
				update_option( 'yalla_theme_starter_pages', $opt[0], false );
			}
		} elseif ( ! empty( $r['starter'] ) ) {
			$made = get_option( 'yalla_theme_starter_pages' );
			if ( is_array( $made ) ) {
				foreach ( $r['starter'] as $k => $pid ) {
					if ( isset( $made[ $k ] ) && (int) $made[ $k ] === (int) $pid ) {
						unset( $made[ $k ] );
					}
				}
				if ( $made ) {
					update_option( 'yalla_theme_starter_pages', $made, false );
				} else {
					delete_option( 'yalla_theme_starter_pages' );
				}
			}
		}
	}

	/* ------------------------------------------------------------ handlers */

	private static function done( $kind, $text ) {
		set_transient( 'yalla_flash_' . get_current_user_id(), array( $kind, $text ), 60 );
		wp_safe_redirect( Yalla_Admin::url( 'demo' ) );
		exit;
	}

	private static function guard( $action ) {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Only administrators can do this.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( $action );
	}

	/** Joins count labels into one line. */
	public static function count_line( array $counts ) {
		$out = array();
		foreach ( $counts as $k => $n ) {
			$out[] = self::count_label( $k, $n );
		}
		return implode( function_exists( 'wp_get_list_item_separator' ) ? wp_get_list_item_separator() : ', ', $out );
	}

	public function handle_import() {
		self::guard( 'yalla_demo_import' );
		$lang     = isset( $_POST['lang'] ) ? sanitize_key( wp_unslash( $_POST['lang'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- guard() checked the nonce.
		$template = isset( $_POST['template'] ) ? sanitize_key( wp_unslash( $_POST['template'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- guard() checked the nonce.
		$res      = self::import( in_array( $lang, array( 'en', 'ar' ), true ) ? $lang : '', $template );
		if ( is_wp_error( $res ) ) {
			self::done( 'b', $res->get_error_message() );
		}
		/* translators: %s: list such as "6 courses, 22 lessons" */
		$text = sprintf( __( 'Demo content imported: %s.', 'yalla-lms' ), self::count_line( $res ) );
		if ( self::photos_failed() ) {
			$text .= ' ' . __( 'Photos for this template could not be downloaded, so drawn covers were used. Try again later with “Download photos again”.', 'yalla-lms' );
		}
		self::done( 'ok', $text );
	}

	public function handle_photos() {
		self::guard( 'yalla_demo_photos' );
		$res = self::refresh_photos();
		if ( is_wp_error( $res ) ) {
			self::done( 'b', $res->get_error_message() );
		}
		/* translators: %d: number of images */
		self::done( 'ok', sprintf( _n( 'Photos downloaded: %d image updated.', 'Photos downloaded: %d images updated.', $res, 'yalla-lms' ), $res ) );
	}

	public function handle_remove() {
		self::guard( 'yalla_demo_remove' );
		if ( empty( $_POST['confirm'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing -- guard() checked the nonce.
			self::done( 'b', __( 'Tick the box to confirm, then remove the demo content.', 'yalla-lms' ) );
		}
		$res = self::remove();
		if ( is_wp_error( $res ) ) {
			self::done( 'b', $res->get_error_message() );
		}
		/* translators: %s: list such as "6 courses, 22 lessons" */
		self::done( 'ok', sprintf( __( 'Demo content removed: %s.', 'yalla-lms' ), self::count_line( $res ) ) );
	}
}
