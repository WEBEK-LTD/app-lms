<?php
/**
 * SEO basics: is the module in charge, languages, per-language meta, text
 * helpers and the cache.
 *
 * Per-object SEO fields are stored as post/term meta "_yf_seo_<field>" for
 * the main language and "_yf_seo_<field>_<lang>" for the others. Fields:
 * title, desc, focus, canonical, noindex, nofollow, og_image (and
 * primary_cat for products, main language only). Robots values: "1" on,
 * "0" off, "" (or missing) = as the main language (main: off).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The SEO plugin running on this site that this module steps aside for.
 *
 * @return string Its name, or ''.
 */
function yf_seo_other_plugin() {
	static $name = null;
	if ( null !== $name ) {
		return $name;
	}
	$list = array(
		'Yoast SEO'         => defined( 'WPSEO_VERSION' ),
		'Rank Math'         => defined( 'RANK_MATH_VERSION' ) || class_exists( 'RankMath' ),
		'All in One SEO'    => defined( 'AIOSEO_VERSION' ) || function_exists( 'aioseo' ),
		'SEOPress'          => defined( 'SEOPRESS_VERSION' ),
		'The SEO Framework' => defined( 'THE_SEO_FRAMEWORK_VERSION' ) || function_exists( 'the_seo_framework' ),
		'Slim SEO'          => defined( 'SLIM_SEO_VER' ),
	);
	$name = '';
	foreach ( $list as $n => $on ) {
		if ( $on ) {
			$name = $n;
			break;
		}
	}
	return $name;
}

/**
 * Does this module print the head, schema, sitemaps and robots rules?
 *
 * @return bool
 */
function yf_seo_on() {
	static $on = null;
	if ( null === $on ) {
		$on = (bool) yf_opt( 'seo.enabled', true ) && '' === yf_seo_other_plugin();
		/**
		 * Whether the theme's SEO module is in charge.
		 *
		 * @param bool $on On.
		 */
		$on = (bool) apply_filters( 'yf_seo_active', $on );
	}
	return $on;
}

/**
 * Is the site open to search engines (Settings › Reading)?
 *
 * @return bool
 */
function yf_seo_public() {
	return (bool) get_option( 'blog_public' );
}

/* ------------------------------------------------------------ languages */

/**
 * Are the /fr/ and /ar/ addresses served (module i18n loaded)?
 *
 * @return bool
 */
function yf_seo_multilang() {
	return function_exists( 'yf_url' );
}

/**
 * Language codes with addresses, main language first.
 *
 * @return string[]
 */
function yf_seo_langs() {
	return yf_seo_multilang() ? array_keys( yf_langs() ) : array( yf_default_lang() );
}

/**
 * The language of this request.
 *
 * @return string
 */
function yf_seo_lang() {
	return yf_seo_multilang() ? yf_lang() : yf_default_lang();
}

/**
 * Language info (hreflang, og locale, dir…).
 *
 * @param string $lang Code.
 * @return array
 */
function yf_seo_lang_info( $lang ) {
	$all = yf_all_langs();
	return isset( $all[ $lang ] ) ? $all[ $lang ] : $all['en'];
}

/**
 * An address in another language.
 *
 * @param string $url  Address.
 * @param string $lang Language.
 * @return string
 */
function yf_seo_lang_url( $url, $lang ) {
	if ( '' === (string) $url || ! yf_seo_multilang() ) {
		return (string) $url;
	}
	$out = yf_url( (string) $url, $lang );
	return is_string( $out ) && '' !== $out ? $out : (string) $url;
}

/**
 * Runs a link builder with the i18n module's link language set, so that
 * permalinks carry that language's translated slugs, then makes sure the
 * address has the language's prefix.
 *
 * @param string   $lang Language.
 * @param callable $fn   Returns an address.
 * @return string
 */
function yf_seo_link( $lang, callable $fn ) {
	if ( yf_seo_multilang() && function_exists( 'yf_i18n_with_lang' ) ) {
		$url = (string) yf_i18n_with_lang( $lang, $fn );
	} else {
		$url = (string) call_user_func( $fn );
	}
	return yf_seo_lang_url( $url, $lang );
}

/**
 * The site root (a callback for yf_seo_link()).
 *
 * @return string
 */
function yf_seo_home_root() {
	return home_url( '/' );
}

/**
 * Translated slugs swapped in by hand where the i18n link filters are off
 * (wp-admin, cron): the object's own slug and its parents'.
 *
 * @param string $url  Address.
 * @param array  $segs Pairs of [original slug, translated slug].
 * @return string
 */
function yf_seo_swap_slugs( $url, $segs ) {
	if ( ! function_exists( 'yf_i18n_swap_segment' ) || ( function_exists( 'yf_i18n_links_live' ) && yf_i18n_links_live() ) ) {
		return $url;
	}
	foreach ( $segs as $pair ) {
		if ( '' !== (string) $pair[1] ) {
			$url = yf_i18n_swap_segment( $url, $pair[0], $pair[1] );
		}
	}
	return $url;
}

/**
 * The front page id, also while the i18n module lets a builder page stand in for it.
 *
 * @return int
 */
function yf_seo_front_id() {
	if ( 'page' !== get_option( 'show_on_front' ) ) {
		return 0;
	}
	$id   = (int) get_option( 'page_on_front' );
	$swap = function_exists( 'yf_i18n_swapped' ) ? yf_i18n_swapped() : null;
	return $swap && (int) $swap[1] === $id ? (int) $swap[0] : $id;
}

/**
 * A post's address in a language.
 *
 * @param WP_Post|int $post Post.
 * @param string      $lang Language.
 * @return string
 */
function yf_seo_post_url( $post, $lang ) {
	$post = get_post( $post );
	if ( ! $post ) {
		return '';
	}
	if ( yf_seo_front_id() === (int) $post->ID ) {
		$url = yf_seo_link( $lang, function () {
			return home_url( '/' );
		} );
	} else {
		$url = yf_seo_link( $lang, function () use ( $post ) {
			return (string) get_permalink( $post );
		} );
		if ( yf_seo_multilang() && yf_default_lang() !== $lang ) {
			$segs = array();
			foreach ( array_merge( array( $post->ID ), 'page' === $post->post_type ? get_post_ancestors( $post ) : array() ) as $pid ) {
				$p = get_post( $pid );
				if ( $p ) {
					$segs[] = array( $p->post_name, (string) get_post_meta( $p->ID, '_yf_tr_' . $lang . '_slug', true ) );
				}
			}
			$url = yf_seo_swap_slugs( $url, $segs );
		}
	}
	/**
	 * A post's address in a language.
	 *
	 * @param string  $url  Address.
	 * @param WP_Post $post Post.
	 * @param string  $lang Language.
	 */
	return (string) apply_filters( 'yf_seo_post_url', $url, $post, $lang );
}

/**
 * A term's address in a language.
 *
 * @param WP_Term $term Term.
 * @param string  $lang Language.
 * @return string
 */
function yf_seo_term_url( $term, $lang ) {
	if ( ! $term instanceof WP_Term ) {
		return '';
	}
	$url = yf_seo_link( $lang, function () use ( $term ) {
		$link = get_term_link( $term );
		return is_wp_error( $link ) ? '' : (string) $link;
	} );
	if ( '' === $url ) {
		return '';
	}
	if ( yf_seo_multilang() && yf_default_lang() !== $lang ) {
		$segs = array();
		foreach ( array_merge( array( $term->term_id ), get_ancestors( $term->term_id, $term->taxonomy, 'taxonomy' ) ) as $tid ) {
			$t = (int) $tid === (int) $term->term_id ? $term : get_term( (int) $tid, $term->taxonomy );
			if ( $t instanceof WP_Term ) {
				$segs[] = array( $t->slug, (string) get_term_meta( $t->term_id, '_yf_tr_' . $lang . '_slug', true ) );
			}
		}
		$url = yf_seo_swap_slugs( $url, $segs );
	}
	/** This filter is documented in yf_seo_post_url(). */
	return (string) apply_filters( 'yf_seo_term_url', $url, $term, $lang );
}

/**
 * A post's text in a language: title, excerpt, content or slug.
 *
 * @param WP_Post $post     Post.
 * @param string  $field    title | excerpt | content | slug.
 * @param string  $lang     Language.
 * @param bool    $fallback Fall back to the main language when not translated.
 * @return string
 */
function yf_seo_post_text( $post, $field, $lang, $fallback = true ) {
	$post = get_post( $post );
	if ( ! $post ) {
		return '';
	}
	$main = array(
		'title'   => $post->post_title,
		'excerpt' => $post->post_excerpt,
		'content' => $post->post_content,
		'slug'    => $post->post_name,
	);
	if ( yf_default_lang() === $lang || ! yf_seo_multilang() ) {
		return (string) ( $main[ $field ] ?? '' );
	}
	$v = (string) get_post_meta( $post->ID, '_yf_tr_' . $lang . '_' . $field, true );
	if ( '' === $v && function_exists( 'yf_tr_post' ) ) {
		$v = (string) yf_tr_post( $post->ID, $field, $lang, false );
	}
	if ( '' === trim( $v ) && $fallback ) {
		$v = (string) ( $main[ $field ] ?? '' );
	}
	return $v;
}

/**
 * A term's text in a language: name, description or slug.
 *
 * @param WP_Term $term     Term.
 * @param string  $field    name | description | slug.
 * @param string  $lang     Language.
 * @param bool    $fallback Fall back to the main language.
 * @return string
 */
function yf_seo_term_text( $term, $field, $lang, $fallback = true ) {
	if ( ! $term instanceof WP_Term ) {
		return '';
	}
	$main = array(
		'name'        => $term->name,
		'description' => $term->description,
		'slug'        => $term->slug,
	);
	if ( yf_default_lang() === $lang || ! yf_seo_multilang() ) {
		return (string) ( $main[ $field ] ?? '' );
	}
	$v = (string) get_term_meta( $term->term_id, '_yf_tr_' . $lang . '_' . $field, true );
	if ( '' === $v && function_exists( 'yf_tr_term' ) ) {
		$v = (string) yf_tr_term( $term->term_id, $field, $lang, false );
	}
	if ( '' === trim( $v ) && $fallback ) {
		$v = (string) ( $main[ $field ] ?? '' );
	}
	return $v;
}

/**
 * Is an object translated into a language? Pages count as translated
 * (their builder sections carry text per language); products, posts and
 * terms need their own title or name.
 *
 * @param WP_Post|WP_Term|null $obj  Object.
 * @param string               $lang Language.
 * @return bool
 */
function yf_seo_translated( $obj, $lang ) {
	if ( yf_default_lang() === $lang || ! yf_seo_multilang() || ! $obj || ! yf_opt( 'seo.skip_untranslated', true ) ) {
		return true;
	}
	$yes = true;
	if ( $obj instanceof WP_Post ) {
		if ( 'page' !== $obj->post_type ) {
			$yes = '' !== trim( (string) get_post_meta( $obj->ID, '_yf_tr_' . $lang . '_title', true ) )
				|| (int) get_post_meta( $obj->ID, '_yf_tr_' . $lang . '_page', true ) > 0;
		}
	} elseif ( $obj instanceof WP_Term ) {
		$yes = '' !== trim( (string) get_term_meta( $obj->term_id, '_yf_tr_' . $lang . '_name', true ) );
	}
	/**
	 * Whether an object counts as translated into a language (hreflang, sitemaps, canonical).
	 *
	 * @param bool                 $yes  Translated.
	 * @param WP_Post|WP_Term|null $obj  Object.
	 * @param string               $lang Language.
	 */
	return (bool) apply_filters( 'yf_seo_is_translated', $yes, $obj, $lang );
}

/* ----------------------------------------------------------------- meta */

/**
 * Fields of the SEO box.
 *
 * @return string[]
 */
function yf_seo_fields() {
	return array( 'title', 'desc', 'focus', 'canonical', 'noindex', 'nofollow', 'og_image' );
}

/**
 * Meta key of a field in a language.
 *
 * @param string      $field Field.
 * @param string|null $lang  Language (main when null).
 * @return string
 */
function yf_seo_meta_key( $field, $lang = null ) {
	$lang = null === $lang ? yf_default_lang() : $lang;
	return yf_default_lang() === $lang ? '_yf_seo_' . $field : '_yf_seo_' . $field . '_' . $lang;
}

/**
 * A post's own SEO value (no fallback).
 *
 * @param int         $post_id Post.
 * @param string      $field   Field.
 * @param string|null $lang    Language.
 * @return string
 */
function yf_seo_get( $post_id, $field, $lang = null ) {
	return (string) get_post_meta( (int) $post_id, yf_seo_meta_key( $field, $lang ), true );
}

/**
 * A term's own SEO value (no fallback).
 *
 * @param int         $term_id Term.
 * @param string      $field   Field.
 * @param string|null $lang    Language.
 * @return string
 */
function yf_seo_get_term( $term_id, $field, $lang = null ) {
	return (string) get_term_meta( (int) $term_id, yf_seo_meta_key( $field, $lang ), true );
}

/**
 * An object's own SEO value.
 *
 * @param WP_Post|WP_Term|null $obj   Object.
 * @param string               $field Field.
 * @param string|null          $lang  Language.
 * @return string
 */
function yf_seo_obj_get( $obj, $field, $lang = null ) {
	if ( $obj instanceof WP_Post ) {
		return yf_seo_get( $obj->ID, $field, $lang );
	}
	if ( $obj instanceof WP_Term ) {
		return yf_seo_get_term( $obj->term_id, $field, $lang );
	}
	return '';
}

/**
 * A robots flag (noindex / nofollow) of an object in a language, inheriting
 * the main language's value when the language has none.
 *
 * @param WP_Post|WP_Term|null $obj   Object.
 * @param string               $field noindex | nofollow.
 * @param string               $lang  Language.
 * @return bool
 */
function yf_seo_obj_flag( $obj, $field, $lang ) {
	$v = yf_seo_obj_get( $obj, $field, $lang );
	if ( '' === $v && yf_default_lang() !== $lang ) {
		$v = yf_seo_obj_get( $obj, $field, yf_default_lang() );
	}
	return '1' === $v;
}

/**
 * Sanitises one SEO field value.
 *
 * @param string $field Field.
 * @param mixed  $v     Raw.
 * @return string
 */
function yf_seo_clean( $field, $v ) {
	$v = is_scalar( $v ) ? (string) $v : '';
	switch ( $field ) {
		case 'desc':
			return trim( preg_replace( '/\s+/u', ' ', sanitize_textarea_field( $v ) ) );
		case 'canonical':
			$v = trim( $v );
			return '' === $v ? '' : esc_url_raw( $v, array( 'http', 'https' ) );
		case 'noindex':
		case 'nofollow':
			return in_array( $v, array( '1', '0' ), true ) ? $v : '';
		case 'og_image':
		case 'primary_cat':
			$n = absint( $v );
			return $n ? (string) $n : '';
		default:
			return trim( sanitize_text_field( $v ) );
	}
}

/* ----------------------------------------------------------------- text */

/**
 * Plain text from HTML (shortcodes, builder comments and tags removed).
 *
 * @param string $html HTML.
 * @return string
 */
function yf_seo_plain( $html ) {
	$t = (string) $html;
	$t = preg_replace( '#<(script|style)\b[^>]*>.*?</\1>#is', ' ', $t );
	$t = function_exists( 'yf_store_tags' ) ? yf_store_tags( $t ) : $t; // The shop's details read as text.
	$t = strip_shortcodes( $t );
	$t = preg_replace( '/\[[^\]]{1,200}\]/', ' ', $t ); // Leftover builder shortcodes.
	$t = wp_strip_all_tags( str_replace( array( '<br', '</p>', '</li>', '</h' ), array( ' <br', '</p> ', '</li> ', ' </h' ), $t ) );
	$t = html_entity_decode( $t, ENT_QUOTES, 'UTF-8' );
	return trim( (string) preg_replace( '/\s+/u', ' ', $t ) );
}

/**
 * Cuts text at a word boundary.
 *
 * @param string $text Text.
 * @param int    $len  Most characters.
 * @return string
 */
function yf_seo_cut( $text, $len ) {
	$text = trim( (string) $text );
	if ( mb_strlen( $text ) <= $len ) {
		return $text;
	}
	$cut   = mb_substr( $text, 0, $len - 1 );
	$space = mb_strrpos( $cut, ' ' );
	if ( false !== $space && $space > $len * 0.6 ) {
		$cut = mb_substr( $cut, 0, $space );
	}
	return rtrim( $cut, " \t,;:.–—-·|" ) . '…';
}

/**
 * Words in a text (any script, Arabic too).
 *
 * @param string $html Text or HTML.
 * @return int
 */
function yf_seo_words( $html ) {
	$text = yf_seo_plain( (string) $html );
	return '' === $text ? 0 : (int) preg_match_all( '/[\p{L}\p{N}][\p{L}\p{N}\p{M}\'’-]*/u', $text );
}

/**
 * Normalises a phrase for matching: lower case, no accents, no Arabic
 * diacritics, one form of alef.
 *
 * @param string $s Text.
 * @return string
 */
function yf_seo_norm( $s ) {
	$s = mb_strtolower( remove_accents( (string) $s ) );
	$s = preg_replace( '/[\x{064B}-\x{0652}\x{0640}]/u', '', $s );
	$s = str_replace( array( 'أ', 'إ', 'آ' ), 'ا', $s );
	return trim( (string) preg_replace( '/[\s\-_]+/u', ' ', $s ) );
}

/**
 * The title separator.
 *
 * @return string
 */
function yf_seo_sep() {
	$s = (string) yf_opt( 'seo.sep', '–' );
	return '' !== trim( $s ) ? $s : '–';
}

/**
 * The shop's name in a language.
 *
 * @param string|null $lang Language.
 * @return string
 */
function yf_seo_site_name( $lang = null ) {
	$name = (string) yf_opt_t( 'seo.org_name', '', $lang );
	if ( '' === trim( $name ) ) {
		$name = (string) yf_opt_t( 'store.name', '', $lang );
	}
	return '' !== trim( $name ) ? wp_strip_all_tags( $name ) : wp_strip_all_tags( get_bloginfo( 'name' ) );
}

/**
 * The shop's tagline in a language.
 *
 * @param string|null $lang Language.
 * @return string
 */
function yf_seo_tagline( $lang = null ) {
	$t = (string) yf_opt_t( 'store.tagline', '', $lang );
	if ( '' === trim( $t ) ) {
		$t = (string) get_bloginfo( 'description' );
	}
	return wp_strip_all_tags( $t );
}

/**
 * The city the shop delivers from, in a language.
 *
 * @param string|null $lang Language.
 * @return string
 */
function yf_seo_city( $lang = null ) {
	return wp_strip_all_tags( (string) yf_opt_t( 'seo.org_city', 'Marrakech', $lang ) );
}

/**
 * WooCommerce pages that never belong in search results.
 *
 * @return int[]
 */
function yf_seo_private_pages() {
	if ( ! function_exists( 'wc_get_page_id' ) ) {
		return array();
	}
	return array_values( array_filter( array( (int) wc_get_page_id( 'cart' ), (int) wc_get_page_id( 'checkout' ), (int) wc_get_page_id( 'myaccount' ) ), fn( $id ) => $id > 0 ) );
}

/**
 * Image data for an attachment: the large size with its real dimensions.
 *
 * @param int $id Attachment.
 * @return array{url:string,w:int,h:int,alt:string,id:int}|null
 */
function yf_seo_image( $id ) {
	$id = (int) $id;
	if ( ! $id || ! wp_attachment_is_image( $id ) ) {
		return null;
	}
	$meta = wp_get_attachment_metadata( $id );
	$size = is_array( $meta ) && ! empty( $meta['sizes']['large'] ) ? 'large' : 'full';
	$url  = (string) wp_get_attachment_image_url( $id, $size );
	if ( '' === $url ) {
		return null;
	}
	return array(
		'url' => $url,
		'w'   => 'large' === $size ? (int) $meta['sizes']['large']['width'] : (int) ( is_array( $meta ) ? ( $meta['width'] ?? 0 ) : 0 ),
		'h'   => 'large' === $size ? (int) $meta['sizes']['large']['height'] : (int) ( is_array( $meta ) ? ( $meta['height'] ?? 0 ) : 0 ),
		'alt' => trim( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) ),
		'id'  => $id,
	);
}

/**
 * The shop's logo attachment.
 *
 * @return int
 */
function yf_seo_logo_id() {
	$id = (int) yf_opt( 'seo.org_logo', 0 );
	return $id ? $id : (int) get_theme_mod( 'custom_logo' );
}

/* ---------------------------------------------------------------- cache */

/**
 * The cache version: changes whenever settings or content change.
 *
 * @return string
 */
function yf_seo_ver() {
	$v = get_option( 'yf_seo_cache_ver' );
	if ( ! $v ) {
		$v = (string) time();
		update_option( 'yf_seo_cache_ver', $v, true );
	}
	return (string) $v;
}

/**
 * Invalidates every cached graph, sitemap and count.
 */
function yf_seo_bump() {
	static $done = false;
	if ( $done ) {
		return;
	}
	$done = true;
	update_option( 'yf_seo_cache_ver', (string) microtime( true ), true );
}

/**
 * Reads a cached value whose signature matches.
 *
 * @param string $key Key.
 * @param string $sig Signature (what the value was built from).
 * @return mixed|null
 */
function yf_seo_cache_get( $key, $sig ) {
	$key = 'yf_seo_' . md5( $key );
	$hit = wp_using_ext_object_cache() ? wp_cache_get( $key, 'yf_seo' ) : get_transient( $key );
	return is_array( $hit ) && isset( $hit['s'] ) && $hit['s'] === $sig ? $hit['v'] : null;
}

/**
 * Stores a value with its signature.
 *
 * @param string $key Key.
 * @param string $sig Signature.
 * @param mixed  $val Value.
 * @param int    $ttl Seconds.
 */
function yf_seo_cache_set( $key, $sig, $val, $ttl = DAY_IN_SECONDS ) {
	$key = 'yf_seo_' . md5( $key );
	$box = array(
		's' => $sig,
		'v' => $val,
	);
	if ( wp_using_ext_object_cache() ) {
		wp_cache_set( $key, $box, 'yf_seo', $ttl );
	} else {
		set_transient( $key, $box, $ttl );
	}
}

/**
 * Content and settings changes invalidate the cache.
 */
function yf_seo_cache_hooks() {
	$bump = 'yf_seo_bump';
	add_action( 'yf_settings_saved', $bump );
	add_action(
		'yf_data_saved',
		function ( $name ) {
			if ( in_array( $name, array( 'zones', 'flash', 'flash_sales', 'campaigns' ), true ) ) {
				yf_seo_bump();
			}
		}
	);
	add_action(
		'save_post',
		function ( $id, $post ) {
			if ( $post instanceof WP_Post && ! wp_is_post_revision( $id ) && is_post_type_viewable( $post->post_type ) && 'auto-draft' !== $post->post_status ) {
				yf_seo_bump();
			}
		},
		10,
		2
	);
	add_action( 'deleted_post', $bump );
	add_action( 'trashed_post', $bump );
	add_action( 'created_term', $bump );
	add_action( 'edited_term', $bump );
	add_action( 'delete_term', $bump );
	add_action( 'update_option_blog_public', $bump );
	add_action( 'update_option_permalink_structure', $bump );
	add_action( 'woocommerce_product_set_stock_status', $bump );
}
yf_seo_cache_hooks();
