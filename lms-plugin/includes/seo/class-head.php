<?php
/**
 * Yalla SEO in the page head: the title, meta description, robots rules,
 * canonical address, previous and next pages, verification codes for every
 * search engine, Open Graph and X (Twitter) cards.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Head {

	public function register() {
		add_filter( 'pre_get_document_title', array( $this, 'document_title' ), 99 );
		add_filter( 'wp_robots', array( $this, 'robots' ), 20 );
		remove_action( 'wp_head', 'rel_canonical' );
		add_action( 'template_redirect', array( $this, 'attachment_redirect' ), 5 );
		add_action( 'wp_head', array( $this, 'print_head' ), 2 );
		// <head> noise that helps nobody.
		remove_action( 'wp_head', 'wp_generator' );
		remove_action( 'wp_head', 'wlwmanifest_link' );
		remove_action( 'wp_head', 'rsd_link' );
		remove_action( 'wp_head', 'wp_shortlink_wp_head' );
		// Yalla LMS's own course description and schema step aside (Schema prints the full course).
		add_filter( 'yalla_lms_print_course_seo', '__return_false' );
	}

	/* --------------------------------------------------------------- queries */

	/**
	 * The post the current view is about (singular views and the posts page).
	 *
	 * @return \WP_Post|null
	 */
	public static function current_post() {
		if ( is_singular() ) {
			$o = get_queried_object();
			return $o instanceof \WP_Post ? $o : null;
		}
		if ( is_home() && ! is_front_page() ) {
			$id = (int) get_option( 'page_for_posts' );
			return $id ? get_post( $id ) : null;
		}
		return null;
	}

	/** The instructor whose public profile this is (Yalla LMS profiles), or null. */
	public static function profile_user() {
		if ( ! class_exists( '\YallaLMS\Courses\Profiles' ) ) {
			return null;
		}
		$r = \YallaLMS\Courses\Profiles::requested();
		return $r && 'instructor' === $r[0] && $r[1] ? $r[1] : null;
	}

	/** SEO title of the current view. */
	public static function title() {
		$sep = Meta::sep();
		if ( is_front_page() ) {
			$custom = (string) Seo::opt( 'home_title' );
			if ( '' === $custom && is_page() ) {
				$custom = Meta::get( get_queried_object_id(), 'title' );
			}
			if ( '' !== $custom ) {
				return Meta::render( $custom, is_page() ? get_queried_object() : null );
			}
			$tag = wp_strip_all_tags( get_bloginfo( 'description' ) );
			return wp_strip_all_tags( get_bloginfo( 'name' ) ) . ( '' !== $tag ? ' ' . $sep . ' ' . $tag : '' );
		}
		$user = self::profile_user();
		if ( $user ) {
			return Meta::render( str_replace( '%title%', \YallaLMS\I18n\Content::person_name( $user ), (string) Seo::opt( 'tpl_author' ) ) );
		}
		$post = self::current_post();
		if ( $post ) {
			return Meta::post_title( $post );
		}
		if ( is_category() || is_tag() || is_tax() ) {
			$term   = get_queried_object();
			$custom = Meta::term( $term->term_id, 'title' );
			return Meta::render( '' !== $custom ? $custom : (string) Seo::opt( 'tpl_term' ), null, $term );
		}
		if ( is_author() ) {
			$a = get_queried_object();
			return Meta::render( str_replace( '%title%', $a ? \YallaLMS\I18n\Content::person_name( $a ) : '', (string) Seo::opt( 'tpl_author' ) ) );
		}
		if ( is_post_type_archive() ) {
			$pt  = get_queried_object();
			$tpl = str_replace( '%title%', $pt && isset( $pt->labels->name ) ? $pt->labels->name : '', (string) Seo::opt( 'tpl_archive' ) );
			return Meta::render( $tpl );
		}
		if ( is_search() ) {
			/* translators: %s: search words */
			return sprintf( __( 'Search results for “%s”', 'yalla-lms' ), get_search_query() ) . ' ' . $sep . ' ' . wp_strip_all_tags( get_bloginfo( 'name' ) );
		}
		if ( is_404() ) {
			return __( 'Page not found', 'yalla-lms' ) . ' ' . $sep . ' ' . wp_strip_all_tags( get_bloginfo( 'name' ) );
		}
		return Meta::render( (string) Seo::opt( 'tpl_archive' ) );
	}

	/** Meta description of the current view. */
	public static function description() {
		if ( is_front_page() ) {
			$d = (string) Seo::opt( 'home_desc' );
			if ( '' === $d && is_page() ) {
				$d = Meta::post_desc( get_queried_object() );
			}
			return '' !== $d ? $d : wp_strip_all_tags( get_bloginfo( 'description' ) );
		}
		$user = self::profile_user();
		if ( $user ) {
			$head = (string) get_user_meta( $user->ID, 'yalla_headline', true );
			$bio  = Meta::plain( (string) $user->description );
			return Meta::cut( trim( $head . ( '' !== $head && '' !== $bio ? ' · ' : '' ) . $bio ), 158 );
		}
		$post = self::current_post();
		if ( $post ) {
			return Meta::post_desc( $post );
		}
		if ( is_category() || is_tag() || is_tax() ) {
			$term = get_queried_object();
			$d    = Meta::term( $term->term_id, 'desc' );
			return '' !== $d ? $d : Meta::cut( Meta::plain( term_description( $term ) ), 158 );
		}
		if ( is_author() ) {
			$a = get_queried_object();
			return $a ? Meta::cut( Meta::plain( (string) $a->description ), 158 ) : '';
		}
		if ( is_post_type_archive() ) {
			$pt = get_queried_object();
			return $pt && ! empty( $pt->description ) ? Meta::cut( Meta::plain( $pt->description ), 158 ) : '';
		}
		return '';
	}

	/** Whether the current view should stay out of search results. */
	public static function is_noindex() {
		if ( Seo::is_private_view() || is_404() ) {
			return true;
		}
		if ( is_search() && Seo::opt( 'noindex_search' ) ) {
			return true;
		}
		$post = self::current_post();
		if ( $post && ( '1' === Meta::get( $post->ID, 'noindex' ) || post_password_required( $post ) ) ) {
			return true;
		}
		if ( is_category() || is_tag() || is_tax() ) {
			$term = get_queried_object();
			if ( '1' === Meta::term( $term->term_id, 'noindex' ) ) {
				return true;
			}
			if ( Seo::opt( 'noindex_empty_terms' ) && isset( $term->count ) && 0 === (int) $term->count ) {
				return true;
			}
		}
		if ( ( is_category() && Seo::opt( 'noindex_category' ) ) || ( is_tag() && Seo::opt( 'noindex_tag' ) ) ) {
			return true;
		}
		if ( ( is_author() && Seo::opt( 'noindex_author' ) ) || ( is_date() && Seo::opt( 'noindex_date' ) ) ) {
			return true;
		}
		return is_paged() && (bool) Seo::opt( 'noindex_paged' );
	}

	/** Canonical address of the current view ('' when there is none). */
	public static function canonical() {
		if ( \YallaLMS\I18n\Languages::reading_other() && ! \YallaLMS\I18n\Languages::translated_here( \YallaLMS\I18n\Languages::current() ) ) {
			// Not translated into this language yet: the original is the address to keep.
			return \YallaLMS\I18n\Languages::url_for( \YallaLMS\I18n\Languages::default_locale() );
		}
		$post = self::current_post();
		if ( is_singular() && $post ) {
			$custom = Meta::get( $post->ID, 'canonical' );
			if ( '' !== $custom ) {
				return $custom;
			}
			$url  = (string) get_permalink( $post );
			$page = (int) get_query_var( 'page' );
			return $page > 1 ? trailingslashit( $url ) . user_trailingslashit( (string) $page, 'single_paged' ) : $url;
		}
		$user = self::profile_user();
		if ( $user && class_exists( '\YallaLMS\Courses\Profiles' ) ) {
			return \YallaLMS\Courses\Profiles::instructor_url( $user->ID );
		}
		if ( is_front_page() ) {
			$u = home_url( '/' );
		} elseif ( is_home() ) {
			$id = (int) get_option( 'page_for_posts' );
			$u  = $id ? get_permalink( $id ) : home_url( '/' );
		} elseif ( is_category() || is_tag() || is_tax() ) {
			$u = get_term_link( get_queried_object() );
		} elseif ( is_post_type_archive() ) {
			$pt = get_query_var( 'post_type' );
			$pt = is_array( $pt ) ? reset( $pt ) : $pt;
			$u  = get_post_type_archive_link( $pt ? $pt : 'post' );
		} elseif ( is_author() ) {
			$u = get_author_posts_url( (int) get_queried_object_id() );
		} else {
			return '';
		}
		if ( is_wp_error( $u ) || ! $u ) {
			return '';
		}
		$paged = (int) get_query_var( 'paged' );
		return $paged > 1 ? (string) get_pagenum_link( $paged, false ) : (string) $u;
	}

	/**
	 * The image for sharing and structured data: the post's social image, else
	 * its featured image, else the default image, else the logo.
	 *
	 * @return array{0:string,1:int,2:int,3:int} URL, width, height, attachment.
	 */
	public static function image() {
		$post = self::current_post();
		$id   = 0;
		if ( $post ) {
			$id = (int) Meta::get( $post->ID, 'social_image' );
			if ( ! $id ) {
				$id = (int) get_post_thumbnail_id( $post );
			}
			if ( ! $id && 'yl_course' === $post->post_type && class_exists( '\YallaLMS\Courses\Course' ) ) {
				$id = (int) \YallaLMS\Courses\Course::get( $post->ID, 'coming_soon_image' );
			}
		}
		$user = self::profile_user();
		if ( ! $id && $user ) {
			$id = (int) get_user_meta( $user->ID, 'yalla_photo', true );
		}
		if ( ! $id ) {
			$id = (int) Seo::opt( 'og_image' );
		}
		if ( ! $id ) {
			$id = (int) Seo::opt( 'org_logo' );
		}
		if ( ! $id ) {
			$id = (int) get_theme_mod( 'custom_logo' );
		}
		if ( $id ) {
			// The "large" size with its real dimensions (wp_get_attachment_image_src() shrinks them to the theme's content width).
			$meta = wp_get_attachment_metadata( $id );
			$size = is_array( $meta ) && ! empty( $meta['sizes']['large'] ) ? 'large' : 'full';
			$url  = (string) wp_get_attachment_image_url( $id, $size );
			if ( '' !== $url ) {
				$w = 'large' === $size ? (int) $meta['sizes']['large']['width'] : (int) ( $meta['width'] ?? 0 );
				$h = 'large' === $size ? (int) $meta['sizes']['large']['height'] : (int) ( $meta['height'] ?? 0 );
				return array( $url, $w, $h, $id );
			}
		}
		$icon = get_site_icon_url( 512 );
		return array( $icon ? (string) $icon : '', $icon ? 512 : 0, $icon ? 512 : 0, 0 );
	}

	/** The site's language for Open Graph (en_US) and structured data (en-US). */
	public static function locale() {
		$l = function_exists( 'determine_locale' ) ? determine_locale() : get_locale();
		return preg_match( '/^[a-z]{2,3}_[A-Z]{2}$/', $l ) ? $l : ( 'ar' === $l ? 'ar_AR' : ( preg_match( '/^[a-z]{2}$/', $l ) ? $l . '_' . strtoupper( $l ) : 'en_US' ) );
	}

	/** BCP 47 language tag of the site (en-US, ar). */
	public static function lang() {
		$l = function_exists( 'determine_locale' ) ? determine_locale() : get_locale();
		return str_replace( '_', '-', $l );
	}

	/* ---------------------------------------------------------------- output */

	/**
	 * The document title.
	 *
	 * @return string
	 */
	public function document_title() {
		// WordPress prints this value as it is: escape it here (custom titles are user input).
		return esc_html( wp_strip_all_tags( self::title() ) );
	}

	/**
	 * The robots meta tag.
	 *
	 * @param array $robots Directives.
	 * @return array
	 */
	public function robots( $robots ) {
		if ( ! Seo::site_public() ) {
			return $robots;
		}
		if ( self::is_noindex() ) {
			unset( $robots['index'], $robots['max-image-preview'], $robots['max-snippet'], $robots['max-video-preview'] );
			$robots['noindex'] = true;
			$robots['follow']  = true;
			return $robots;
		}
		unset( $robots['noindex'] );
		$robots['index']             = true;
		$robots['follow']            = true;
		$robots['max-image-preview'] = 'large';
		$robots['max-snippet']       = '-1';
		$robots['max-video-preview'] = '-1';
		return $robots;
	}

	/** Attachment pages (thin content) go to the file itself. */
	public function attachment_redirect() {
		if ( is_attachment() && Seo::opt( 'noindex_attachment' ) ) {
			$url = wp_get_attachment_url( (int) get_queried_object_id() );
			if ( $url ) {
				wp_safe_redirect( $url, 301 );
				exit;
			}
		}
	}

	/** Verification, description, canonical, previous / next, Open Graph and X cards. */
	public function print_head() {
		echo "\n<!-- Yalla SEO -->\n";
		$this->verification();
		$desc    = self::description();
		$canon   = self::canonical();
		$noindex = self::is_noindex();
		if ( '' !== $desc ) {
			echo '<meta name="description" content="' . esc_attr( Meta::cut( $desc, 165 ) ) . '">' . "\n";
		}
		if ( '' !== $canon && ! $noindex ) {
			echo '<link rel="canonical" href="' . esc_url( $canon ) . '">' . "\n";
		}
		$this->prev_next();
		$this->social( $desc, $canon );
		echo "<!-- / Yalla SEO -->\n";
	}

	/** Verification codes (the home page is enough for every engine; printing them everywhere is harmless). */
	private function verification() {
		$codes = array(
			'google-site-verification'     => 'verify_google',
			'msvalidate.01'                => 'verify_bing',
			'yandex-verification'          => 'verify_yandex',
			'baidu-site-verification'      => 'verify_baidu',
			'naver-site-verification'      => 'verify_naver',
			'seznam-wmt'                   => 'verify_seznam',
			'p:domain_verify'              => 'verify_pinterest',
			'facebook-domain-verification' => 'verify_facebook',
		);
		foreach ( $codes as $name => $opt ) {
			$code = self::verify_code( (string) Seo::opt( $opt ) );
			if ( '' !== $code ) {
				echo '<meta name="' . esc_attr( $name ) . '" content="' . esc_attr( $code ) . '">' . "\n";
			}
		}
		$extra = trim( (string) Seo::opt( 'verify_extra' ) );
		if ( '' !== $extra ) {
			echo wp_kses( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_kses: only <meta> with name, property and content.
				$extra,
				array(
					'meta' => array(
						'name'     => true,
						'content'  => true,
						'property' => true,
					),
				)
			) . "\n";
		}
	}

	/**
	 * A verification code from what was pasted (the code, or the whole meta tag).
	 *
	 * @param string $raw Pasted text.
	 * @return string
	 */
	public static function verify_code( $raw ) {
		$raw = trim( $raw );
		if ( preg_match( '/content=["\']([^"\']+)["\']/', $raw, $m ) ) {
			$raw = $m[1];
		}
		return preg_match( '/^[A-Za-z0-9_\-=.:+\/]{4,200}$/', $raw ) ? $raw : '';
	}

	/** <link rel="prev|next"> on archive pages (Bing and Yandex use them). */
	private function prev_next() {
		if ( is_singular() || is_404() ) {
			return;
		}
		global $wp_query;
		$paged = max( 1, (int) get_query_var( 'paged' ) );
		$max   = isset( $wp_query->max_num_pages ) ? (int) $wp_query->max_num_pages : 0;
		if ( $paged > 1 ) {
			echo '<link rel="prev" href="' . esc_url( (string) get_pagenum_link( $paged - 1, false ) ) . '">' . "\n";
		}
		if ( $max > $paged ) {
			echo '<link rel="next" href="' . esc_url( (string) get_pagenum_link( $paged + 1, false ) ) . '">' . "\n";
		}
	}

	/**
	 * Open Graph and X cards.
	 *
	 * @param string $desc  Description.
	 * @param string $canon Canonical address.
	 */
	private function social( $desc, $canon ) {
		$post  = self::current_post();
		$title = self::title();
		$s_t   = $post ? Meta::get( $post->ID, 'social_title' ) : '';
		$s_d   = $post ? Meta::get( $post->ID, 'social_desc' ) : '';
		$img   = self::image();
		$type  = 'website';
		if ( is_singular( 'post' ) ) {
			$type = 'article';
		} elseif ( is_singular( 'product' ) || ( is_singular( 'yl_course' ) && $post && class_exists( '\YallaLMS\Courses\Course' ) && \YallaLMS\Courses\Course::price( $post->ID ) > 0 ) ) {
			$type = 'product';
		} elseif ( self::profile_user() ) {
			$type = 'profile';
		}
		$tags = array(
			'og:locale'      => self::locale(),
			'og:type'        => $type,
			'og:site_name'   => wp_strip_all_tags( get_bloginfo( 'name' ) ),
			'og:title'       => '' !== $s_t ? Meta::render( $s_t, $post ) : $title,
			'og:description' => '' !== $s_d ? $s_d : $desc,
			'og:url'         => '' !== $canon ? $canon : ( $post ? (string) get_permalink( $post ) : home_url( add_query_arg( array() ) ) ),
		);
		foreach ( self::alternate_locales() as $alt ) {
			echo '<meta property="og:locale:alternate" content="' . esc_attr( $alt ) . '">' . "\n";
		}
		foreach ( $tags as $k => $v ) {
			if ( '' !== (string) $v ) {
				echo '<meta property="' . esc_attr( $k ) . '" content="' . esc_attr( $v ) . '">' . "\n";
			}
		}
		if ( '' !== $img[0] ) {
			echo '<meta property="og:image" content="' . esc_url( $img[0] ) . '">' . "\n";
			if ( 0 === strpos( $img[0], 'https://' ) ) {
				echo '<meta property="og:image:secure_url" content="' . esc_url( $img[0] ) . '">' . "\n";
			}
			if ( $img[1] && $img[2] ) {
				echo '<meta property="og:image:width" content="' . (int) $img[1] . '">' . "\n";
				echo '<meta property="og:image:height" content="' . (int) $img[2] . '">' . "\n";
			}
			$alt = $img[3] ? trim( (string) get_post_meta( $img[3], '_wp_attachment_image_alt', true ) ) : '';
			if ( '' !== $alt ) {
				echo '<meta property="og:image:alt" content="' . esc_attr( $alt ) . '">' . "\n";
			}
		}
		if ( 'article' === $type && $post ) {
			echo '<meta property="article:published_time" content="' . esc_attr( (string) get_the_date( 'c', $post ) ) . '">' . "\n";
			echo '<meta property="article:modified_time" content="' . esc_attr( (string) get_the_modified_date( 'c', $post ) ) . '">' . "\n";
			$cats = get_the_category( $post->ID );
			if ( $cats ) {
				echo '<meta property="article:section" content="' . esc_attr( $cats[0]->name ) . '">' . "\n";
			}
			foreach ( (array) get_the_tags( $post->ID ) as $tag ) {
				if ( $tag instanceof \WP_Term ) {
					echo '<meta property="article:tag" content="' . esc_attr( $tag->name ) . '">' . "\n";
				}
			}
			if ( Seo::opt( 'facebook_page' ) ) {
				echo '<meta property="article:publisher" content="' . esc_url( (string) Seo::opt( 'facebook_page' ) ) . '">' . "\n";
			}
		}
		if ( 'product' === $type && $post ) {
			$price = self::price_of( $post );
			if ( $price ) {
				echo '<meta property="product:price:amount" content="' . esc_attr( $price[0] ) . '">' . "\n";
				echo '<meta property="product:price:currency" content="' . esc_attr( $price[1] ) . '">' . "\n";
			}
		}
		$app = preg_replace( '/\D/', '', (string) Seo::opt( 'facebook_app' ) );
		if ( '' !== $app ) {
			echo '<meta property="fb:app_id" content="' . esc_attr( $app ) . '">' . "\n";
		}
		echo '<meta name="twitter:card" content="' . ( '' !== $img[0] ? 'summary_large_image' : 'summary' ) . '">' . "\n";
		$handle = ltrim( trim( (string) Seo::opt( 'twitter_site' ) ), '@' );
		if ( preg_match( '/^[A-Za-z0-9_]{1,15}$/', $handle ) ) {
			echo '<meta name="twitter:site" content="@' . esc_attr( $handle ) . '">' . "\n";
		}
		echo '<meta name="twitter:title" content="' . esc_attr( $tags['og:title'] ) . '">' . "\n";
		if ( '' !== (string) $tags['og:description'] ) {
			echo '<meta name="twitter:description" content="' . esc_attr( Meta::cut( (string) $tags['og:description'], 200 ) ) . '">' . "\n";
		}
		if ( '' !== $img[0] ) {
			echo '<meta name="twitter:image" content="' . esc_url( $img[0] ) . '">' . "\n";
		}
	}

	/**
	 * Other languages of the site (Yalla's own, WPML, Polylang), for og:locale:alternate.
	 *
	 * @return string[]
	 */
	private static function alternate_locales() {
		$out  = array();
		$self = self::locale();
		if ( \YallaLMS\I18n\Languages::active() ) {
			$out = array_keys( \YallaLMS\I18n\Languages::all() );
		} elseif ( function_exists( 'pll_languages_list' ) ) {
			foreach ( (array) pll_languages_list( array( 'fields' => 'locale' ) ) as $l ) {
				$out[] = (string) $l;
			}
		} elseif ( has_filter( 'wpml_active_languages' ) ) {
			foreach ( (array) apply_filters( 'wpml_active_languages', null, array( 'skip_missing' => 0 ) ) as $l ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WPML's API.
				if ( ! empty( $l['default_locale'] ) ) {
					$out[] = (string) $l['default_locale'];
				}
			}
		}
		return array_values( array_diff( array_unique( $out ), array( $self ) ) );
	}

	/**
	 * Price and currency of a paid course or a product.
	 *
	 * @param \WP_Post $post Post.
	 * @return array{0:string,1:string}|null
	 */
	public static function price_of( $post ) {
		if ( 'yl_course' === $post->post_type && class_exists( '\YallaLMS\Courses\Course' ) ) {
			$p = \YallaLMS\Courses\Course::price( $post->ID );
			return $p > 0 && class_exists( '\YallaLMS\Payments\Currency' ) ? array( (string) round( $p, 2 ), \YallaLMS\Payments\Currency::code() ) : null;
		}
		if ( 'product' === $post->post_type && function_exists( 'wc_get_product' ) ) {
			$product = wc_get_product( $post->ID );
			if ( $product && '' !== (string) $product->get_price() ) {
				return array( (string) wc_format_decimal( $product->get_price(), wc_get_price_decimals() ), (string) get_woocommerce_currency() );
			}
		}
		return null;
	}
}
