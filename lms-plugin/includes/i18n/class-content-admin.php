<?php
/**
 * Yalla Admin › Translations: saving the site's languages and the wording of
 * each page, course, product, category and menu item.
 *
 * admin-post (each with its own nonce):
 * yalla_lms_tr_langs (languages; administrators), yalla_lms_tr_save (one
 * item's wording), yalla_lms_tr_site (site name, tagline, theme texts).
 *
 * @package YallaLMS
 */

namespace YallaLMS\I18n;

use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Seo\Seo;

defined( 'ABSPATH' ) || exit;

final class Content_Admin {

	public function register() {
		add_action( 'admin_post_yalla_lms_tr_langs', array( $this, 'save_languages' ) );
		add_action( 'admin_post_yalla_lms_tr_save', array( $this, 'save_item' ) );
		add_action( 'admin_post_yalla_lms_tr_site', array( $this, 'save_site' ) );
		add_action( 'admin_post_yalla_lms_tr_fill', array( $this, 'fill' ) );
	}

	/**
	 * Back to the screen with a message.
	 *
	 * @param string $kind ok | b.
	 * @param string $text Message.
	 * @param array  $args Query.
	 */
	private static function back( $kind, $text, array $args ) {
		set_transient( 'yalla_flash_' . get_current_user_id(), array( $kind, $text ), 60 );
		wp_safe_redirect( Yalla_Admin::url( 'translations', $args ) );
		exit;
	}

	/** The site's languages (administrators only). */
	public function save_languages() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Only administrators can change the site’s languages.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( 'yalla_lms_tr_langs' );
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- checked above.
		$on   = ! empty( $_POST['on'] );
		$pick = isset( $_POST['langs'] ) && is_array( $_POST['langs'] ) ? array_map( 'sanitize_text_field', wp_unslash( $_POST['langs'] ) ) : array();
		$slug = isset( $_POST['slug'] ) && is_array( $_POST['slug'] ) ? array_map( 'sanitize_text_field', wp_unslash( $_POST['slug'] ) ) : array();
		$new  = isset( $_POST['new_locale'] ) ? Overrides::clean_locale( sanitize_text_field( wp_unslash( $_POST['new_locale'] ) ) ) : '';
		// phpcs:enable
		if ( '' !== $new && Overrides::add_language( $new ) ) {
			$pick[] = $new;
		}
		$langs = array();
		foreach ( $pick as $locale ) {
			$locale = Overrides::clean_locale( $locale );
			if ( '' !== $locale ) {
				$langs[ $locale ] = isset( $slug[ $locale ] ) ? (string) $slug[ $locale ] : '';
			}
		}
		$kept = Languages::save( $on, $langs );
		self::install_packs( array_keys( $kept ) );
		Fill::run( array_keys( $kept ) );
		$msg = $on && ! $kept ? __( 'Choose at least one more language so visitors can switch.', 'yalla-lms' ) : __( 'Languages saved.', 'yalla-lms' );
		self::back( $on && ! $kept ? 'b' : 'ok', $msg, array( 'tab' => 'languages' ) );
	}

	/** Fills the site's languages from Yalla LMS's and the theme's own texts (Translations › Content). */
	public function fill() {
		if ( ! Translations_Admin::allowed() ) {
			wp_die( esc_html__( 'You can’t edit translations.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( 'yalla_lms_tr_fill' );
		$n = Fill::run();
		/* translators: %d: number of pages, courses, menu items and other texts */
		$msg = $n ? sprintf( _n( '%d item filled in. Translations someone wrote or changed were kept.', '%d items filled in. Translations someone wrote or changed were kept.', $n, 'yalla-lms' ), $n ) : __( 'Everything Yalla can fill in is already translated.', 'yalla-lms' );
		self::back( 'ok', $msg, array( 'tab' => 'content' ) );
	}

	/**
	 * Installs WordPress's own language files for new languages, so WordPress's
	 * texts (dates, form buttons) show in them too. Best effort.
	 *
	 * @param string[] $locales Locales.
	 */
	private static function install_packs( array $locales ) {
		if ( ! current_user_can( 'install_languages' ) ) {
			return;
		}
		require_once ABSPATH . 'wp-admin/includes/translation-install.php';
		require_once ABSPATH . 'wp-admin/includes/file.php';
		if ( ! function_exists( 'wp_can_install_language_pack' ) || ! wp_can_install_language_pack() ) {
			return;
		}
		$have = get_available_languages();
		foreach ( $locales as $l ) {
			if ( 'en_US' !== $l && ! in_array( $l, $have, true ) ) {
				wp_download_language_pack( $l );
			}
		}
	}

	/** One page's, course's, product's, category's or menu item's wording. */
	public function save_item() {
		if ( ! Translations_Admin::allowed() ) {
			wp_die( esc_html__( 'You can’t edit translations.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( 'yalla_lms_tr_save' );
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- checked above.
		$object = isset( $_POST['object'] ) ? sanitize_key( wp_unslash( $_POST['object'] ) ) : '';
		$id     = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		$locale = isset( $_POST['locale'] ) ? Overrides::clean_locale( sanitize_text_field( wp_unslash( $_POST['locale'] ) ) ) : '';
		// Each field is cleaned by Content::clean().
		$data = isset( $_POST['tr'] ) && is_array( $_POST['tr'] ) ? wp_unslash( $_POST['tr'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		// phpcs:enable
		$langs = Languages::all();
		$args  = array(
			'tab'    => 'edit',
			'object' => $object,
			'id'     => $id,
			'locale' => $locale,
		);
		if ( '' === $locale || ! isset( $langs[ $locale ] ) || $langs[ $locale ]['default'] ) {
			self::back( 'b', __( 'Choose one of the site’s other languages.', 'yalla-lms' ), array( 'tab' => 'content' ) );
		}
		if ( 'term' === $object && get_term( $id ) instanceof \WP_Term ) {
			Content::set_term( $id, $locale, $data );
		} elseif ( 'post' === $object && get_post( $id ) ) {
			// phpcs:disable WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- checked above; every text is cleaned by Content.
			$el   = isset( $_POST['tr_el'] ) && is_array( $_POST['tr_el'] ) ? wp_unslash( $_POST['tr_el'] ) : null;
			$data = self::form_fields( $data );
			if ( null !== $el ) {
				$data['elementor'] = self::elementor_from_texts( $id, $el );
			}
			// Fields the form doesn't show (filled in by Yalla) are kept.
			Content::set( $id, $locale, $data, true );
			$topics = isset( $_POST['tr_topics'] ) && is_array( $_POST['tr_topics'] ) ? wp_unslash( $_POST['tr_topics'] ) : null;
			$sums   = isset( $_POST['tr_sums'] ) && is_array( $_POST['tr_sums'] ) ? wp_unslash( $_POST['tr_sums'] ) : array();
			// phpcs:enable
			if ( null !== $topics && \YallaLMS\Courses\Post_Types::COURSE === get_post_type( $id ) ) {
				$rows = array();
				foreach ( $topics as $tid => $title ) {
					$rows[ (int) $tid ] = array( is_scalar( $title ) ? (string) $title : '', isset( $sums[ $tid ] ) && is_scalar( $sums[ $tid ] ) ? (string) $sums[ $tid ] : '' );
				}
				Content::set_topic_rows( $id, $locale, $rows );
			}
		} else {
			self::back( 'b', __( 'That item was not found.', 'yalla-lms' ), array( 'tab' => 'content' ) );
		}
		self::back( 'ok', __( 'Translation saved.', 'yalla-lms' ), $args );
	}

	/**
	 * The posted fields a translation form may set. An Elementor page's
	 * translation is only built from its texts (tr_el) on the original's
	 * elements, never taken as posted: links, attributes, styles and
	 * template ids stay the original's.
	 *
	 * @param array $data Posted fields.
	 * @return array
	 */
	public static function form_fields( array $data ) {
		unset( $data['elementor'] );
		return $data;
	}

	/**
	 * An Elementor page's translation from its texts, place by place, on the
	 * original's elements ('' when no text was translated).
	 *
	 * @param int   $id    Page.
	 * @param array $texts Place => text.
	 * @return string JSON.
	 */
	private static function elementor_from_texts( $id, array $texts ) {
		$orig  = json_decode( (string) Content::raw_meta( $id, '_elementor_data' ), true );
		$html  = current_user_can( 'unfiltered_html' );
		$texts = array_filter(
			array_map(
				function ( $t ) use ( $html ) {
					$t = is_scalar( $t ) ? trim( (string) $t ) : '';
					return $html ? $t : trim( wp_kses_post( $t ) );
				},
				$texts
			),
			'strlen'
		);
		if ( ! is_array( $orig ) || ! $texts ) {
			return '';
		}
		return (string) wp_json_encode( Elementor_Texts::apply( $orig, $texts ) );
	}

	/** The site name, tagline and theme texts in a language. */
	public function save_site() {
		if ( ! Translations_Admin::allowed() ) {
			wp_die( esc_html__( 'You can’t edit translations.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( 'yalla_lms_tr_site' );
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- checked above.
		$locale = isset( $_POST['locale'] ) ? Overrides::clean_locale( sanitize_text_field( wp_unslash( $_POST['locale'] ) ) ) : '';
		$data   = isset( $_POST['site'] ) && is_array( $_POST['site'] ) ? array_map( 'sanitize_textarea_field', wp_unslash( $_POST['site'] ) ) : array();
		// phpcs:enable
		$langs = Languages::all();
		if ( '' === $locale || ! isset( $langs[ $locale ] ) || $langs[ $locale ]['default'] ) {
			self::back( 'b', __( 'Choose one of the site’s other languages.', 'yalla-lms' ), array( 'tab' => 'content' ) );
		}
		$allowed = array_merge( array( 'blogname', 'blogdescription' ), array_keys( self::seo_texts() ), array_keys( self::theme_texts() ) );
		Content::set_site( $locale, array_intersect_key( $data, array_flip( $allowed ) ) );
		self::back(
			'ok',
			__( 'Translation saved.', 'yalla-lms' ),
			array(
				'tab'    => 'content',
				'kind'   => 'site',
				'locale' => $locale,
			)
		);
	}

	/* ------------------------------------------------- for the screen */

	/**
	 * The theme's texts that can be translated: key => [label, original, multiline].
	 *
	 * @return array<string, array{0:string,1:string,2:bool}>
	 */
	public static function theme_texts() {
		if ( ! function_exists( 'yalla_theme_translatable_mods' ) ) {
			return array();
		}
		$out = array();
		foreach ( (array) yalla_theme_translatable_mods() as $mod => $multi ) {
			$value = get_theme_mod( $mod, '' );
			if ( ! is_string( $value ) || '' === trim( $value ) ) {
				continue;
			}
			$label                       = ucfirst( str_replace( '_', ' ', preg_replace( '/^yalla_/', '', (string) $mod ) ) );
			$out[ sanitize_key( $mod ) ] = array( $label, $value, (bool) $multi );
		}
		return $out;
	}

	/**
	 * The home page's search title and description (Yalla SEO), when set.
	 *
	 * @return array<string, array{0:string,1:string,2:bool}> Key => label, original, several lines.
	 */
	public static function seo_texts() {
		$out = array();
		foreach ( array(
			'home_title' => array( __( 'Home page title in search results', 'yalla-lms' ), false ),
			'home_desc'  => array( __( 'Home page description in search results', 'yalla-lms' ), true ),
		) as $key => $row ) {
			$value = trim( (string) Seo::opt( $key ) );
			if ( '' !== $value ) {
				$out[ 'seo_' . $key ] = array( $row[0], $value, $row[1] );
			}
		}
		return $out;
	}

	/**
	 * What can be translated, for the list's picker: key => label.
	 *
	 * @return array<string, string>
	 */
	public static function kinds() {
		$out = array();
		foreach ( Content::post_types() as $type ) {
			$o = get_post_type_object( $type );
			if ( $o ) {
				$out[ 'p:' . $type ] = (string) $o->labels->name;
			}
		}
		foreach ( Content::taxonomies() as $tax ) {
			$o = get_taxonomy( $tax );
			if ( $o ) {
				$out[ 't:' . $tax ] = (string) $o->labels->name;
			}
		}
		$out['menu'] = __( 'Menus', 'yalla-lms' );
		$out['site'] = __( 'Site name and theme texts', 'yalla-lms' );
		return $out;
	}

	/**
	 * A page of items with whether each is translated.
	 *
	 * @param string $kind   Kind key.
	 * @param string $locale Locale.
	 * @param string $search Words.
	 * @param string $show   all | done | todo.
	 * @param int    $page   Page.
	 * @return array{rows:array, total:int, pages:int}
	 */
	public static function items( $kind, $locale, $search, $show, $page ) {
		$per  = 20;
		$rows = array();
		if ( 0 === strpos( $kind, 'p:' ) ) {
			$args = array(
				'post_type'        => substr( $kind, 2 ),
				'post_status'      => array( 'publish', 'future', 'draft', 'pending', 'private' ),
				'posts_per_page'   => $per,
				'paged'            => max( 1, $page ),
				'orderby'          => 'date',
				'order'            => 'DESC',
				'suppress_filters' => true,
				'no_found_rows'    => false,
			);
			if ( '' !== $search ) {
				$args['s'] = $search;
			}
			if ( 'all' !== $show ) {
				// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- an indexed meta key, on the admin screen only.
				$args['meta_query'] = array(
					array(
						'key'     => Content::HAS . $locale,
						'compare' => 'done' === $show ? 'EXISTS' : 'NOT EXISTS',
					),
				);
			}
			$q = new \WP_Query( $args );
			foreach ( $q->posts as $p ) {
				$t      = Content::get( $p->ID, $locale );
				$rows[] = array(
					'object' => 'post',
					'id'     => $p->ID,
					'title'  => '' !== $p->post_title ? $p->post_title : __( '(no title)', 'yalla-lms' ),
					'mine'   => $t['title'] ?? '',
					'done'   => '' !== ( $t['title'] ?? '' ) || '' !== ( $t['content'] ?? '' ),
					'status' => $p->post_status,
					'url'    => 'publish' === $p->post_status ? Languages::permalink( $p->ID, $locale ) : '',
				);
			}
			return array(
				'rows'  => $rows,
				'total' => (int) $q->found_posts,
				'pages' => (int) $q->max_num_pages,
			);
		}
		if ( 0 === strpos( $kind, 't:' ) ) {
			$tax  = substr( $kind, 2 );
			$args = array(
				'taxonomy'   => $tax,
				'hide_empty' => false,
				'search'     => $search,
			);
			if ( 'all' !== $show ) {
				// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- an indexed meta key, on the admin screen only.
				$args['meta_query'] = array(
					array(
						'key'     => Content::HAS . $locale,
						'compare' => 'done' === $show ? 'EXISTS' : 'NOT EXISTS',
					),
				);
			}
			$total = (int) wp_count_terms( $args );
			$terms = get_terms(
				$args + array(
					'number' => $per,
					'offset' => ( max( 1, $page ) - 1 ) * $per,
				)
			);
			foreach ( is_array( $terms ) ? $terms : array() as $term ) {
				$t      = Content::get_term( $term->term_id, $locale );
				$link   = Languages::term_permalink( $term, $locale );
				$rows[] = array(
					'object' => 'term',
					'id'     => $term->term_id,
					'title'  => $term->name,
					'mine'   => $t['name'] ?? '',
					'done'   => '' !== ( $t['name'] ?? '' ),
					'status' => 'publish',
					'url'    => $link,
				);
			}
			return array(
				'rows'  => $rows,
				'total' => $total,
				'pages' => (int) ceil( $total / $per ),
			);
		}
		if ( 'menu' === $kind ) {
			foreach ( wp_get_nav_menus() as $menu ) {
				foreach ( (array) wp_get_nav_menu_items( $menu->term_id ) as $item ) {
					$t    = Content::get( $item->ID, $locale );
					$done = '' !== ( $t['title'] ?? '' );
					if ( ( 'done' === $show && ! $done ) || ( 'todo' === $show && $done ) ) {
						continue;
					}
					if ( '' !== $search && false === stripos( $item->title . ' ' . ( $t['title'] ?? '' ), $search ) ) {
						continue;
					}
					$rows[] = array(
						'object' => 'post',
						'id'     => $item->ID,
						'title'  => $item->title,
						'mine'   => $t['title'] ?? '',
						'done'   => $done,
						'status' => 'publish',
						'url'    => '',
						'group'  => $menu->name,
					);
				}
			}
			$total = count( $rows );
			return array(
				'rows'  => array_slice( $rows, ( max( 1, $page ) - 1 ) * 50, 50 ),
				'total' => $total,
				'pages' => (int) ceil( $total / 50 ),
			);
		}
		return array(
			'rows'  => array(),
			'total' => 0,
			'pages' => 0,
		);
	}
}
