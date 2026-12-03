<?php
/**
 * Content in several languages: each language's wording of a page, post,
 * course, lesson, product, category, menu item and of the site's own texts,
 * kept on the same item. One course stays one course in every language, with
 * one set of students, progress, orders and prices.
 *
 * Posts: post meta _yl_tr = { locale: { title, content, excerpt, slug,
 * seo_title, seo_desc } }, _yl_slug_{locale} (address word, for finding the
 * post from its address) and _yl_has_{locale} (translated).
 * Terms: term meta _yl_tr = { locale: { name, description, slug } } and
 * _yl_tslug_{locale}.
 * Site texts (site name, tagline, the theme's texts): option
 * yalla_lms_i18n_site_{locale}.
 *
 * While a visitor reads another language, the wording shows instead of the
 * original; anything not translated shows as written.
 *
 * @package YallaLMS
 */

namespace YallaLMS\I18n;

use YallaLMS\Seo\Meta;
use YallaLMS\Seo\Seo;

defined( 'ABSPATH' ) || exit;

final class Content {

	const META      = '_yl_tr';
	const SLUG      = '_yl_slug_';
	const HAS       = '_yl_has_';
	const TERM_SLUG = '_yl_tslug_';
	const SITE      = 'yalla_lms_i18n_site_';

	const POST_FIELDS = array( 'title', 'content', 'excerpt', 'slug', 'seo_title', 'seo_desc' );
	const TERM_FIELDS = array( 'name', 'description', 'slug' );

	/** @var array<string, array> Cache: id|locale => fields. */
	private static $cache = array();

	public function register() {
		// The block editor's translation mode (wp-admin).
		add_action( 'rest_api_init', array( __CLASS__, 'editor_hooks' ) );
		add_filter( 'block_editor_rest_api_preload_paths', array( __CLASS__, 'editor_preload' ), 20, 2 );
		add_action( 'enqueue_block_editor_assets', array( __CLASS__, 'editor_assets' ) );
		add_action( 'updated_post_meta', array( __CLASS__, 'forget' ), 10, 2 );
		if ( ! Languages::reading_other() ) {
			return;
		}
		add_filter( 'the_posts', array( __CLASS__, 'the_posts' ), 5 );
		add_filter( 'the_title', array( __CLASS__, 'the_title' ), 1, 2 );
		add_filter( 'single_post_title', array( __CLASS__, 'single_post_title' ), 1, 2 );
		add_filter( 'get_the_excerpt', array( __CLASS__, 'excerpt' ), 1, 2 );
		add_filter( 'the_content', array( __CLASS__, 'the_content' ), 1 );
		add_filter( 'get_term', array( __CLASS__, 'term' ), 5 );
		add_filter( 'get_post_metadata', array( __CLASS__, 'seo_meta' ), 5, 4 );
		add_filter( 'option_blogname', array( __CLASS__, 'blogname' ) );
		add_filter( 'option_blogdescription', array( __CLASS__, 'blogdescription' ) );
		add_filter( 'option_' . Seo::OPTION, array( __CLASS__, 'seo_options' ) );
		Seo::reset_cache();
		add_filter( 'posts_search', array( __CLASS__, 'search' ), 20, 2 );
		add_action( 'after_setup_theme', array( __CLASS__, 'theme_texts' ), 30 );
		foreach ( array(
			'name'              => 'title',
			'description'       => 'content',
			'short_description' => 'excerpt',
		) as $prop => $field ) {
			add_filter(
				'woocommerce_product_get_' . $prop,
				function ( $value, $product ) use ( $field ) {
					return is_object( $product ) && method_exists( $product, 'get_id' ) ? self::pick( (int) $product->get_id(), $field, $value ) : $value;
				},
				5,
				2
			);
		}
	}

	/* ------------------------------------------------------------- what */

	/**
	 * Post types whose wording can be translated: every public type
	 * (pages, posts, courses, lessons, products…), and menu items.
	 *
	 * @return string[]
	 */
	public static function post_types() {
		$types = array_values( array_diff( get_post_types( array( 'public' => true ) ), array( 'attachment' ) ) );
		/**
		 * Post types offered for translation.
		 *
		 * @param string[] $types Post types.
		 */
		return (array) apply_filters( 'yalla_lms_translatable_post_types', $types );
	}

	/**
	 * Taxonomies whose terms can be translated.
	 *
	 * @return string[]
	 */
	public static function taxonomies() {
		return array_values( array_diff( get_taxonomies( array( 'public' => true ) ), array( 'post_format' ) ) );
	}

	/* ---------------------------------------------------------- storage */

	/**
	 * A post's wording in a language.
	 *
	 * @param int    $id     Post.
	 * @param string $locale Locale.
	 * @return array<string, string>
	 */
	public static function get( $id, $locale ) {
		$id  = (int) $id;
		$key = $id . '|' . $locale;
		if ( ! isset( self::$cache[ $key ] ) ) {
			$all                 = $id ? get_post_meta( $id, self::META, true ) : array();
			$one                 = is_array( $all ) && isset( $all[ $locale ] ) && is_array( $all[ $locale ] ) ? $all[ $locale ] : array();
			self::$cache[ $key ] = array_map( 'strval', array_intersect_key( $one, array_flip( self::POST_FIELDS ) ) );
		}
		return self::$cache[ $key ];
	}

	/**
	 * Saves a post's wording in a language. Empty fields are removed.
	 *
	 * @param int    $id     Post.
	 * @param string $locale Locale.
	 * @param array  $data   Fields.
	 * @param bool   $merge  Keep the fields not sent.
	 * @return array<string, string> What is stored now.
	 */
	public static function set( $id, $locale, array $data, $merge = false ) {
		$id     = (int) $id;
		$locale = Overrides::clean_locale( $locale );
		$post   = get_post( $id );
		if ( ! $post || '' === $locale ) {
			return array();
		}
		$one = $merge ? self::get( $id, $locale ) : array();
		foreach ( self::POST_FIELDS as $f ) {
			if ( array_key_exists( $f, $data ) ) {
				$one[ $f ] = self::clean( $f, $data[ $f ] );
			}
		}
		$one = array_filter( $one, 'strlen' );
		if ( isset( $one['slug'] ) ) {
			$one['slug'] = self::unique_slug( $one['slug'], $id, $locale );
		}
		$all = get_post_meta( $id, self::META, true );
		$all = is_array( $all ) ? $all : array();
		if ( $one ) {
			$all[ $locale ] = $one;
		} else {
			unset( $all[ $locale ] );
		}
		if ( $all ) {
			update_post_meta( $id, self::META, wp_slash( $all ) );
		} else {
			delete_post_meta( $id, self::META );
		}
		if ( isset( $one['slug'] ) ) {
			update_post_meta( $id, self::SLUG . $locale, $one['slug'] );
		} else {
			delete_post_meta( $id, self::SLUG . $locale );
		}
		if ( isset( $one['title'] ) || isset( $one['content'] ) ) {
			update_post_meta( $id, self::HAS . $locale, '1' );
		} else {
			delete_post_meta( $id, self::HAS . $locale );
		}
		unset( self::$cache[ $id . '|' . $locale ] );
		return $one;
	}

	/**
	 * Cleans one field.
	 *
	 * @param string $field Field.
	 * @param mixed  $value Value.
	 * @return string
	 */
	public static function clean( $field, $value ) {
		$value = is_scalar( $value ) ? (string) $value : '';
		switch ( $field ) {
			case 'title':
			case 'name':
			case 'seo_title':
				return trim( sanitize_text_field( $value ) );
			case 'seo_desc':
				return trim( sanitize_textarea_field( $value ) );
			case 'slug':
				return sanitize_title( $value );
			case 'excerpt':
			case 'description':
				return trim( wp_kses_post( $value ) );
			case 'content':
				return current_user_can( 'unfiltered_html' ) ? $value : wp_kses_post( $value );
		}
		return '';
	}

	/**
	 * An address word not used by another post in the same language.
	 *
	 * @param string $slug   Word.
	 * @param int    $id     Post.
	 * @param string $locale Locale.
	 * @return string
	 */
	private static function unique_slug( $slug, $id, $locale ) {
		global $wpdb;
		$try = $slug;
		for ( $n = 2; $n < 50; $n++ ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- one indexed lookup while saving.
			$other = (int) $wpdb->get_var( $wpdb->prepare( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = %s AND meta_value = %s AND post_id <> %d LIMIT 1", self::SLUG . $locale, $try, $id ) );
			if ( ! $other ) {
				return $try;
			}
			$try = $slug . '-' . $n;
		}
		return $slug . '-' . $id;
	}

	/**
	 * A course's section titles in a language: section id => title.
	 *
	 * @param int    $course Course.
	 * @param string $locale Locale.
	 * @return array<int, string>
	 */
	public static function topics( $course, $locale ) {
		$all = get_post_meta( (int) $course, self::META . '_topics', true );
		$one = is_array( $all ) && isset( $all[ $locale ] ) && is_array( $all[ $locale ] ) ? $all[ $locale ] : array();
		$out = array();
		foreach ( $one as $id => $title ) {
			if ( (int) $id && is_scalar( $title ) && '' !== (string) $title ) {
				$out[ (int) $id ] = (string) $title;
			}
		}
		return $out;
	}

	/**
	 * Saves a course's section titles in a language.
	 *
	 * @param int    $course Course.
	 * @param string $locale Locale.
	 * @param array  $titles Section id => title.
	 */
	public static function set_topics( $course, $locale, array $titles ) {
		$locale = Overrides::clean_locale( $locale );
		if ( '' === $locale || ! get_post( (int) $course ) ) {
			return;
		}
		$one = array();
		foreach ( $titles as $id => $title ) {
			$title = self::clean( 'title', $title );
			if ( (int) $id && '' !== $title ) {
				$one[ (int) $id ] = $title;
			}
		}
		$all = get_post_meta( (int) $course, self::META . '_topics', true );
		$all = is_array( $all ) ? $all : array();
		if ( $one ) {
			$all[ $locale ] = $one;
		} else {
			unset( $all[ $locale ] );
		}
		if ( $all ) {
			update_post_meta( (int) $course, self::META . '_topics', wp_slash( $all ) );
		} else {
			delete_post_meta( (int) $course, self::META . '_topics' );
		}
	}

	/**
	 * A section title as visitors read it.
	 *
	 * @param int    $course   Course.
	 * @param int    $topic    Section id.
	 * @param string $original Original title.
	 * @return string
	 */
	public static function topic_title( $course, $topic, $original ) {
		if ( ! Languages::reading_other() ) {
			return (string) $original;
		}
		$t = self::topics( $course, Languages::current() );
		return $t[ (int) $topic ] ?? (string) $original;
	}

	/**
	 * A post's address word in a language ('' when it has none).
	 *
	 * @param int    $id     Post.
	 * @param string $locale Locale.
	 * @return string
	 */
	public static function slug( $id, $locale ) {
		return self::get( $id, $locale )['slug'] ?? '';
	}

	/**
	 * The original address word of the post that has this word in a language
	 * (the word itself when no post has it).
	 *
	 * @param string $word   Word from the address.
	 * @param string $locale Locale.
	 * @return string
	 */
	public static function slug_owner( $word, $locale ) {
		global $wpdb;
		$word = (string) $word;
		$enc  = sanitize_title( rawurldecode( $word ) );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- one indexed lookup per request.
		$name = $wpdb->get_var( $wpdb->prepare( "SELECT p.post_name FROM {$wpdb->postmeta} m JOIN {$wpdb->posts} p ON p.ID = m.post_id WHERE m.meta_key = %s AND ( m.meta_value = %s OR m.meta_value = %s ) LIMIT 1", self::SLUG . $locale, $word, $enc ) );
		return is_string( $name ) && '' !== $name ? $name : $word;
	}

	/**
	 * A term's wording in a language.
	 *
	 * @param int    $id     Term.
	 * @param string $locale Locale.
	 * @return array<string, string>
	 */
	public static function get_term( $id, $locale ) {
		$id  = (int) $id;
		$key = 't' . $id . '|' . $locale;
		if ( ! isset( self::$cache[ $key ] ) ) {
			$all                 = $id ? get_term_meta( $id, self::META, true ) : array();
			$one                 = is_array( $all ) && isset( $all[ $locale ] ) && is_array( $all[ $locale ] ) ? $all[ $locale ] : array();
			self::$cache[ $key ] = array_map( 'strval', array_intersect_key( $one, array_flip( self::TERM_FIELDS ) ) );
		}
		return self::$cache[ $key ];
	}

	/**
	 * Saves a term's wording in a language.
	 *
	 * @param int    $id     Term.
	 * @param string $locale Locale.
	 * @param array  $data   Fields.
	 * @return array<string, string>
	 */
	public static function set_term( $id, $locale, array $data ) {
		$id     = (int) $id;
		$locale = Overrides::clean_locale( $locale );
		if ( ! $id || '' === $locale || ! get_term( $id ) ) {
			return array();
		}
		$one = array();
		foreach ( self::TERM_FIELDS as $f ) {
			if ( array_key_exists( $f, $data ) ) {
				$one[ $f ] = self::clean( $f, $data[ $f ] );
			}
		}
		$one = array_filter( $one, 'strlen' );
		$all = get_term_meta( $id, self::META, true );
		$all = is_array( $all ) ? $all : array();
		if ( $one ) {
			$all[ $locale ] = $one;
		} else {
			unset( $all[ $locale ] );
		}
		if ( $all ) {
			update_term_meta( $id, self::META, wp_slash( $all ) );
		} else {
			delete_term_meta( $id, self::META );
		}
		if ( isset( $one['slug'] ) ) {
			update_term_meta( $id, self::TERM_SLUG . $locale, $one['slug'] );
		} else {
			delete_term_meta( $id, self::TERM_SLUG . $locale );
		}
		if ( isset( $one['name'] ) ) {
			update_term_meta( $id, self::HAS . $locale, '1' );
		} else {
			delete_term_meta( $id, self::HAS . $locale );
		}
		unset( self::$cache[ 't' . $id . '|' . $locale ] );
		return $one;
	}

	/**
	 * A term's address word in a language.
	 *
	 * @param int    $id     Term.
	 * @param string $locale Locale.
	 * @return string
	 */
	public static function term_slug( $id, $locale ) {
		return self::get_term( $id, $locale )['slug'] ?? '';
	}

	/**
	 * The original slug of the term that has this word in a language.
	 *
	 * @param string $word     Word from the address.
	 * @param string $taxonomy Taxonomy ('' for any).
	 * @param string $locale   Locale.
	 * @return string
	 */
	public static function term_slug_owner( $word, $taxonomy, $locale ) {
		global $wpdb;
		$word = (string) $word;
		$enc  = sanitize_title( rawurldecode( $word ) );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- one indexed lookup per request.
		$slug = $wpdb->get_var( $wpdb->prepare( "SELECT t.slug FROM {$wpdb->termmeta} m JOIN {$wpdb->terms} t ON t.term_id = m.term_id JOIN {$wpdb->term_taxonomy} x ON x.term_id = t.term_id WHERE m.meta_key = %s AND ( m.meta_value = %s OR m.meta_value = %s ) AND ( %s = '' OR x.taxonomy = %s ) LIMIT 1", self::TERM_SLUG . $locale, $word, $enc, (string) $taxonomy, (string) $taxonomy ) );
		return is_string( $slug ) && '' !== $slug ? $slug : $word;
	}

	/**
	 * The site's own texts in a language: blogname, blogdescription and the
	 * theme's texts (theme mod names).
	 *
	 * @param string $locale Locale.
	 * @return array<string, string>
	 */
	public static function site( $locale ) {
		$v = get_option( self::SITE . $locale, array() );
		return is_array( $v ) ? array_map( 'strval', $v ) : array();
	}

	/**
	 * Saves the site's texts in a language.
	 *
	 * @param string $locale Locale.
	 * @param array  $data   name => text.
	 */
	public static function set_site( $locale, array $data ) {
		$locale = Overrides::clean_locale( $locale );
		if ( '' === $locale ) {
			return;
		}
		$out = array();
		foreach ( $data as $k => $v ) {
			$k = sanitize_key( $k );
			$v = is_scalar( $v ) ? trim( sanitize_textarea_field( (string) $v ) ) : '';
			if ( '' !== $k && '' !== $v ) {
				$out[ $k ] = $v;
			}
		}
		if ( $out ) {
			update_option( self::SITE . $locale, $out, true );
		} else {
			delete_option( self::SITE . $locale );
		}
	}

	/**
	 * Forgets the cache when the stored wording changes.
	 *
	 * @param int $meta_id Meta row.
	 * @param int $post_id Post.
	 */
	public static function forget( $meta_id, $post_id ) {
		unset( $meta_id );
		foreach ( array_keys( self::$cache ) as $k ) {
			if ( 0 === strpos( $k, (int) $post_id . '|' ) ) {
				unset( self::$cache[ $k ] );
			}
		}
	}

	/* -------------------------------------------------- reading the site */

	/**
	 * A field in the language read now, or the original.
	 *
	 * @param int    $id       Post.
	 * @param string $field    Field.
	 * @param string $original Original value.
	 * @return string
	 */
	public static function pick( $id, $field, $original ) {
		if ( ! $id || ! Languages::reading_other() ) {
			return $original;
		}
		$v = self::get( $id, Languages::current() )[ $field ] ?? '';
		return '' !== $v ? $v : $original;
	}

	/**
	 * A post's title as visitors read it (for code that reads post objects).
	 *
	 * @param \WP_Post|int $post Post.
	 * @return string
	 */
	public static function title( $post ) {
		$post = get_post( $post );
		return $post ? self::pick( $post->ID, 'title', $post->post_title ) : '';
	}

	/**
	 * Swaps the wording of the posts a query found.
	 *
	 * @param \WP_Post[] $posts Posts.
	 * @return \WP_Post[]
	 */
	public static function the_posts( $posts ) {
		if ( ! is_array( $posts ) || ( is_admin() && ! wp_doing_ajax() ) ) {
			return $posts;
		}
		$locale = Languages::current();
		$types  = self::post_types();
		foreach ( $posts as $p ) {
			if ( ! $p instanceof \WP_Post || ! in_array( $p->post_type, $types, true ) ) {
				continue;
			}
			$t = self::get( $p->ID, $locale );
			if ( '' !== ( $t['title'] ?? '' ) ) {
				$p->post_title = $t['title'];
			}
			if ( '' !== ( $t['content'] ?? '' ) ) {
				$p->post_content = $t['content'];
			}
			if ( '' !== ( $t['excerpt'] ?? '' ) ) {
				$p->post_excerpt = $t['excerpt'];
			}
		}
		return $posts;
	}

	/**
	 * Titles, menu item labels included.
	 *
	 * @param string $title Title.
	 * @param int    $id    Post.
	 * @return string
	 */
	public static function the_title( $title, $id = 0 ) {
		return $id ? self::pick( (int) $id, 'title', $title ) : $title;
	}

	/**
	 * The browser tab's title of a single post.
	 *
	 * @param string   $title Title.
	 * @param \WP_Post $post  Post.
	 * @return string
	 */
	public static function single_post_title( $title, $post = null ) {
		return $post instanceof \WP_Post ? self::pick( $post->ID, 'title', $title ) : $title;
	}

	/**
	 * Excerpts.
	 *
	 * @param string   $excerpt Excerpt.
	 * @param \WP_Post $post    Post.
	 * @return string
	 */
	public static function excerpt( $excerpt, $post = null ) {
		return $post instanceof \WP_Post ? self::pick( $post->ID, 'excerpt', $excerpt ) : $excerpt;
	}

	/**
	 * Content printed from a post object that a query did not swap (the page
	 * or post being read).
	 *
	 * @param string $content Content.
	 * @return string
	 */
	public static function the_content( $content ) {
		$candidates = array();
		if ( isset( $GLOBALS['post'] ) && $GLOBALS['post'] instanceof \WP_Post ) {
			$candidates[] = $GLOBALS['post'];
		}
		$q = get_queried_object();
		if ( $q instanceof \WP_Post ) {
			$candidates[] = $q;
		}
		foreach ( $candidates as $p ) {
			$raw = (string) get_post_field( 'post_content', $p->ID, 'raw' );
			if ( $raw === $content ) {
				return self::pick( $p->ID, 'content', $content );
			}
		}
		return $content;
	}

	/**
	 * Category, tag and course category names.
	 *
	 * @param \WP_Term $term Term.
	 * @return \WP_Term
	 */
	public static function term( $term ) {
		if ( ! $term instanceof \WP_Term || ( is_admin() && ! wp_doing_ajax() ) ) {
			return $term;
		}
		$t = self::get_term( $term->term_id, Languages::current() );
		if ( '' !== ( $t['name'] ?? '' ) ) {
			$term->name = $t['name'];
		}
		if ( '' !== ( $t['description'] ?? '' ) ) {
			$term->description = $t['description'];
		}
		return $term;
	}

	/**
	 * Yalla SEO's title and description of a post, in the language.
	 *
	 * @param mixed  $value  Value so far.
	 * @param int    $id     Post.
	 * @param string $key    Meta key.
	 * @param bool   $single Single value.
	 * @return mixed
	 */
	public static function seo_meta( $value, $id, $key, $single ) {
		$map = array(
			'_yalla_seo_title'        => 'seo_title',
			'_yalla_seo_desc'         => 'seo_desc',
			'_yalla_seo_social_title' => 'seo_title',
			'_yalla_seo_social_desc'  => 'seo_desc',
			'_yalla_seo_canonical'    => '',
		);
		foreach ( Meta::FALLBACK['title'] as $k ) {
			$map[ $k ] = 'seo_title';
		}
		foreach ( Meta::FALLBACK['desc'] as $k ) {
			$map[ $k ] = 'seo_desc';
		}
		foreach ( Meta::FALLBACK['social_title'] ?? array() as $k ) {
			$map[ $k ] = 'seo_title';
		}
		foreach ( Meta::FALLBACK['social_desc'] ?? array() as $k ) {
			$map[ $k ] = 'seo_desc';
		}
		if ( null !== $value || ! is_string( $key ) || ! isset( $map[ $key ] ) ) {
			return $value;
		}
		$tr = self::get( (int) $id, Languages::current() );
		if ( ! $tr ) {
			return $value;
		}
		// Translated: the original language's search texts (and an address
		// chosen for the original) are not shown; empty ones are made from the
		// translated title and summary.
		$v = '' !== $map[ $key ] ? ( $tr[ $map[ $key ] ] ?? '' ) : '';
		return $single ? array( $v ) : ( '' === $v ? array() : array( $v ) );
	}

	/**
	 * The home page's search title and description in this language.
	 *
	 * @param mixed $v Yalla SEO's settings.
	 * @return mixed
	 */
	public static function seo_options( $v ) {
		if ( ! is_array( $v ) ) {
			return $v;
		}
		$site = self::site( Languages::current() );
		foreach ( array( 'home_title', 'home_desc' ) as $key ) {
			if ( '' !== ( $site[ 'seo_' . $key ] ?? '' ) ) {
				$v[ $key ] = $site[ 'seo_' . $key ];
			}
		}
		return $v;
	}

	/**
	 * Site name.
	 *
	 * @param string $v Value.
	 * @return string
	 */
	public static function blogname( $v ) {
		$t = self::site( Languages::current() )['blogname'] ?? '';
		return '' !== $t ? $t : $v;
	}

	/**
	 * Tagline.
	 *
	 * @param string $v Value.
	 * @return string
	 */
	public static function blogdescription( $v ) {
		$t = self::site( Languages::current() )['blogdescription'] ?? '';
		return '' !== $t ? $t : $v;
	}

	/**
	 * The Yalla theme's texts (header, home page sections, footer).
	 */
	public static function theme_texts() {
		if ( ! function_exists( 'yalla_theme_translatable_mods' ) ) {
			return;
		}
		$site = self::site( Languages::current() );
		foreach ( array_keys( (array) yalla_theme_translatable_mods() ) as $mod ) {
			$k = sanitize_key( $mod );
			if ( '' === ( $site[ $k ] ?? '' ) ) {
				continue;
			}
			add_filter(
				'theme_mod_' . $mod,
				function ( $value ) use ( $site, $k ) {
					return is_string( $value ) && '' !== $value ? $site[ $k ] : $value;
				},
				20
			);
		}
	}

	/**
	 * Searches find posts by their words in the language too.
	 *
	 * @param string    $search SQL.
	 * @param \WP_Query $query  Query.
	 * @return string
	 */
	public static function search( $search, $query ) {
		global $wpdb;
		if ( '' === trim( (string) $search ) || ! $query instanceof \WP_Query || ! $query->is_search() || ( is_admin() && ! wp_doing_ajax() ) ) {
			return $search;
		}
		$s = (string) $query->get( 's' );
		if ( '' === $s ) {
			return $search;
		}
		$like = '%' . $wpdb->esc_like( $s ) . '%';
		$or   = $wpdb->prepare( "EXISTS ( SELECT 1 FROM {$wpdb->postmeta} ylm WHERE ylm.post_id = {$wpdb->posts}.ID AND ylm.meta_key = %s AND ylm.meta_value LIKE %s AND {$wpdb->posts}.post_password = '' )", self::META, $like );
		$body = preg_replace( '/^\s*AND\s+/i', '', (string) $search );
		return ' AND ( ( ' . $body . ' ) OR ' . $or . ' ) ';
	}

	/* ------------------------------------- the block editor's translation */

	/**
	 * The language the block editor translates into on this request ('' when
	 * it edits the original).
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return string
	 */
	private static function editor_locale( $request ) {
		$l = Overrides::clean_locale( (string) $request->get_param( 'yl_tr' ) );
		return '' !== $l && isset( Languages::all()[ $l ] ) && Languages::default_locale() !== $l ? $l : '';
	}

	/** Hooks the REST routes of post types edited in the block editor. */
	public static function editor_hooks() {
		foreach ( self::post_types() as $type ) {
			add_filter( 'rest_prepare_' . $type, array( __CLASS__, 'editor_prepare' ), 20, 3 );
			add_filter( 'rest_pre_insert_' . $type, array( __CLASS__, 'editor_save' ), 20, 2 );
		}
	}

	/**
	 * The editor opens the translation (or the original, to start from).
	 *
	 * @param \WP_REST_Response $response Response.
	 * @param \WP_Post          $post     Post.
	 * @param \WP_REST_Request  $request  Request.
	 * @return \WP_REST_Response
	 */
	public static function editor_prepare( $response, $post, $request ) {
		$locale = self::editor_locale( $request );
		if ( '' === $locale || 'edit' !== $request['context'] || ! current_user_can( 'edit_post', $post->ID ) ) {
			return $response;
		}
		$t    = self::get( $post->ID, $locale );
		$data = $response->get_data();
		foreach ( array(
			'title'   => 'title',
			'content' => 'content',
			'excerpt' => 'excerpt',
		) as $rest => $field ) {
			if ( isset( $data[ $rest ] ) && is_array( $data[ $rest ] ) && '' !== ( $t[ $field ] ?? '' ) ) {
				$data[ $rest ]['raw'] = $t[ $field ];
				if ( 'content' === $rest ) {
					$data[ $rest ]['block_version'] = function_exists( 'block_version' ) ? block_version( $t[ $field ] ) : 0;
				}
			}
		}
		$response->set_data( $data );
		return $response;
	}

	/**
	 * Saving in the editor stores the translation; the original stays as it is.
	 *
	 * @param \stdClass        $prepared Post prepared for saving.
	 * @param \WP_REST_Request $request  Request.
	 * @return \stdClass
	 */
	public static function editor_save( $prepared, $request ) {
		$locale = self::editor_locale( $request );
		if ( '' === $locale || empty( $prepared->ID ) || ! current_user_can( 'edit_post', (int) $prepared->ID ) ) {
			return $prepared;
		}
		$data = array();
		foreach ( array(
			'post_title'   => 'title',
			'post_content' => 'content',
			'post_excerpt' => 'excerpt',
		) as $col => $field ) {
			if ( property_exists( $prepared, $col ) ) {
				$data[ $field ] = $prepared->$col;
				unset( $prepared->$col );
			}
		}
		if ( $data ) {
			self::set( (int) $prepared->ID, $locale, $data, true );
		}
		// Only the translation changes: status, address and dates stay.
		foreach ( array( 'post_status', 'post_name', 'post_date', 'post_date_gmt', 'post_password', 'menu_order', 'post_parent' ) as $col ) {
			unset( $prepared->$col );
		}
		return $prepared;
	}

	/**
	 * The editor must load the post through the translation mode, not from
	 * the copy WordPress prints into the page.
	 *
	 * @param array $paths   Preloaded paths.
	 * @param mixed $context Editor context.
	 * @return array
	 */
	public static function editor_preload( $paths, $context ) {
		unset( $context );
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- which editor mode to load.
		if ( empty( $_GET['yl_tr'] ) || ! is_array( $paths ) ) {
			return $paths;
		}
		return array_values(
			array_filter(
				$paths,
				function ( $p ) {
					$p = is_array( $p ) ? (string) reset( $p ) : (string) $p;
					return ! preg_match( '#^/wp/v2/[a-z0-9_-]+/\d+#', $p );
				}
			)
		);
	}

	/** The block editor's translation mode: sends ?yl_tr= with the post's own calls. */
	public static function editor_assets() {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- which editor mode to load.
		$locale = isset( $_GET['yl_tr'] ) ? Overrides::clean_locale( sanitize_text_field( wp_unslash( $_GET['yl_tr'] ) ) ) : '';
		$post   = isset( $_GET['post'] ) ? absint( $_GET['post'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$langs  = Languages::all();
		if ( '' === $locale || ! $post || ! isset( $langs[ $locale ] ) || Languages::default_locale() === $locale || ! current_user_can( 'edit_post', $post ) ) {
			return;
		}
		wp_enqueue_script( 'yalla-translate-editor', \YallaLMS\UI::asset( 'js/translate-editor.js' ), array( 'wp-api-fetch', 'wp-data', 'wp-notices', 'wp-dom-ready' ), YALLA_LMS_VERSION, false );
		wp_localize_script(
			'yalla-translate-editor',
			'yallaTranslate',
			array(
				'post'   => $post,
				'locale' => $locale,
				/* translators: %s: language name */
				'notice' => sprintf( __( 'You are translating into %s. Saving keeps this translation; the original stays as it is.', 'yalla-lms' ), $langs[ $locale ]['name'] ),
				'back'   => \YallaLMS\Admin\Yalla_Admin::url(
					'translations',
					array(
						'tab'    => 'edit',
						'object' => 'post',
						'id'     => $post,
						'locale' => $locale,
					)
				),
				'backTx' => __( 'Back to Translations', 'yalla-lms' ),
			)
		);
	}
}
