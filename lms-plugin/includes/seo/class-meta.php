<?php
/**
 * Yalla SEO data of posts and terms: the SEO title, meta description, focus
 * and secondary keywords, canonical address, noindex, and the social title,
 * description and image. Also the title templates (%title% %sep% %sitename%)
 * and the automatic description.
 *
 * Values written by the Yalla Academy look (_yac_*) and left behind by Yoast
 * SEO or Rank Math are read when Yalla SEO has none, so moving to Yalla SEO
 * keeps what a site already wrote.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Meta {

	/** Field => meta key (posts and terms). */
	const KEYS = array(
		'title'        => '_yalla_seo_title',
		'desc'         => '_yalla_seo_desc',
		'focus'        => '_yalla_seo_focus',
		'keywords'     => '_yalla_seo_keywords',
		'canonical'    => '_yalla_seo_canonical',
		'noindex'      => '_yalla_seo_noindex',
		'social_title' => '_yalla_seo_social_title',
		'social_desc'  => '_yalla_seo_social_desc',
		'social_image' => '_yalla_seo_social_image',
		'schema'       => '_yalla_seo_schema',
	);

	/** Field => older keys read when the field is empty (the theme's, Yoast SEO's, Rank Math's). */
	const FALLBACK = array(
		'title'        => array( '_yac_seo_title', '_yoast_wpseo_title', 'rank_math_title' ),
		'desc'         => array( '_yac_meta_desc', '_yoast_wpseo_metadesc', 'rank_math_description' ),
		'focus'        => array( '_yac_focus_kw', '_yoast_wpseo_focuskw', 'rank_math_focus_keyword' ),
		'keywords'     => array( '_yac_secondary_kw' ),
		'canonical'    => array( '_yac_canonical', '_yoast_wpseo_canonical', 'rank_math_canonical_url' ),
		'noindex'      => array( '_yac_noindex' ),
		'schema'       => array( '_yac_schema_type' ),
		'social_title' => array( '_yac_social_title', '_yoast_wpseo_opengraph-title', 'rank_math_facebook_title' ),
		'social_desc'  => array( '_yac_social_desc', '_yoast_wpseo_opengraph-description', 'rank_math_facebook_description' ),
		'social_image' => array( '_yac_social_image' ),
	);

	/** Auto SEO markers: which values Auto SEO wrote (and their hashes). */
	const AUTO      = '_yalla_seo_auto';
	const AUTO_HASH = '_yalla_seo_auto_hash';

	/** Field => sanitise kind. */
	const KINDS = array(
		'title'        => 'text',
		'desc'         => 'textarea',
		'focus'        => 'text',
		'keywords'     => 'list',
		'canonical'    => 'url',
		'noindex'      => 'bool',
		'social_title' => 'text',
		'social_desc'  => 'textarea',
		'social_image' => 'int',
		'schema'       => 'schema',
	);

	/** Article types a post can use in structured data. */
	const SCHEMA_TYPES = array( 'BlogPosting', 'Article', 'NewsArticle', 'HowTo', 'TechArticle' );

	public function register() {
		add_action( 'init', array( __CLASS__, 'register_meta' ), 20 );
	}

	/** Exposes the fields to the block editor and the REST API (editors only). */
	public static function register_meta() {
		foreach ( Seo::post_types() as $type ) {
			foreach ( self::KEYS as $field => $key ) {
				register_post_meta(
					$type,
					$key,
					array(
						'type'              => in_array( $field, array( 'social_image' ), true ) ? 'integer' : 'string',
						'single'            => true,
						'show_in_rest'      => true,
						'sanitize_callback' => function ( $value ) use ( $field ) {
							return Meta::clean( $field, $value );
						},
						'auth_callback'     => function ( $allowed, $meta_key, $post_id ) {
							return current_user_can( 'edit_post', (int) $post_id );
						},
					)
				);
			}
		}
	}

	/**
	 * Sanitise a field value.
	 *
	 * @param string $field Field.
	 * @param mixed  $value Value.
	 * @return string|int
	 */
	public static function clean( $field, $value ) {
		$kind = self::KINDS[ $field ] ?? 'text';
		$raw  = is_scalar( $value ) ? (string) $value : '';
		switch ( $kind ) {
			case 'url':
				return esc_url_raw( trim( $raw ), array( 'http', 'https' ) );
			case 'int':
				return absint( $raw );
			case 'bool':
				return in_array( strtolower( $raw ), array( '1', 'true', 'yes', 'on' ), true ) ? '1' : '';
			case 'textarea':
				return trim( (string) preg_replace( '/\s+/u', ' ', sanitize_textarea_field( $raw ) ) );
			case 'list':
				return implode( ', ', array_filter( array_map( 'trim', explode( ',', sanitize_text_field( $raw ) ) ) ) );
			case 'schema':
				return in_array( $raw, self::SCHEMA_TYPES, true ) ? $raw : '';
		}
		return trim( sanitize_text_field( $raw ) );
	}

	/* ----------------------------------------------------------------- posts */

	/**
	 * A post's SEO field (own value, else an older plugin's).
	 *
	 * @param int    $post_id Post.
	 * @param string $field   Field.
	 * @param bool   $own     Only Yalla SEO's own value.
	 * @return string
	 */
	public static function get( $post_id, $field, $own = false ) {
		$key = self::KEYS[ $field ] ?? '';
		if ( ! $key || ! $post_id ) {
			return '';
		}
		$val = (string) get_post_meta( (int) $post_id, $key, true );
		if ( '' !== $val || $own ) {
			return $val;
		}
		foreach ( self::FALLBACK[ $field ] ?? array() as $old ) {
			$v = trim( (string) get_post_meta( (int) $post_id, $old, true ) );
			if ( '' !== $v ) {
				return 'title' === $field || 'social_title' === $field || 'desc' === $field ? self::convert_vars( $v ) : $v;
			}
		}
		if ( 'noindex' === $field ) {
			if ( '1' === (string) get_post_meta( (int) $post_id, '_yoast_wpseo_meta-robots-noindex', true ) ) {
				return '1';
			}
			$rm = get_post_meta( (int) $post_id, 'rank_math_robots', true );
			if ( is_array( $rm ) && in_array( 'noindex', $rm, true ) ) {
				return '1';
			}
		}
		return '';
	}

	/**
	 * Save a post's SEO field ('' deletes it).
	 *
	 * @param int    $post_id Post.
	 * @param string $field   Field.
	 * @param mixed  $value   Value.
	 */
	public static function set( $post_id, $field, $value ) {
		$key = self::KEYS[ $field ] ?? '';
		if ( ! $key ) {
			return;
		}
		$val = self::clean( $field, $value );
		if ( '' === $val || 0 === $val ) {
			delete_post_meta( (int) $post_id, $key );
		} elseif ( (string) get_post_meta( (int) $post_id, $key, true ) !== (string) $val ) {
			update_post_meta( (int) $post_id, $key, is_string( $val ) ? wp_slash( $val ) : $val );
		}
	}

	/**
	 * Every field of a post, for an editor.
	 *
	 * @param int $post_id Post.
	 * @return array
	 */
	public static function fields( $post_id ) {
		$out = array();
		foreach ( array_keys( self::KEYS ) as $f ) {
			$out[ $f ] = self::get( $post_id, $f );
		}
		$out['noindex']      = '1' === $out['noindex'];
		$out['social_image'] = (int) $out['social_image'];
		return $out;
	}

	/* ----------------------------------------------------------------- terms */

	/**
	 * A term's SEO field.
	 *
	 * @param int    $term_id Term.
	 * @param string $field   Field.
	 * @return string
	 */
	public static function term( $term_id, $field ) {
		$key = self::KEYS[ $field ] ?? '';
		if ( ! $key || ! $term_id ) {
			return '';
		}
		$val = (string) get_term_meta( (int) $term_id, $key, true );
		if ( '' === $val && 'desc' === $field ) {
			$val = (string) get_term_meta( (int) $term_id, 'rank_math_description', true );
		}
		return $val;
	}

	/**
	 * Save a term's SEO field.
	 *
	 * @param int    $term_id Term.
	 * @param string $field   Field.
	 * @param mixed  $value   Value.
	 */
	public static function set_term( $term_id, $field, $value ) {
		$key = self::KEYS[ $field ] ?? '';
		if ( ! $key ) {
			return;
		}
		$val = self::clean( $field, $value );
		if ( '' === $val || 0 === $val ) {
			delete_term_meta( (int) $term_id, $key );
		} else {
			update_term_meta( (int) $term_id, $key, is_string( $val ) ? wp_slash( $val ) : $val );
		}
	}

	/* ------------------------------------------------------------- templates */

	/**
	 * Yoast SEO (%%title%%) and Rank Math (%title%) variables to Yalla SEO's.
	 *
	 * @param string $text Text.
	 * @return string
	 */
	public static function convert_vars( $text ) {
		$text = preg_replace( '/%%(title|sitename|sitedesc|sep|page|excerpt|category|term_title|currentyear)%%/', '%$1%', (string) $text );
		return strtr(
			(string) $text,
			array(
				'%sitedesc%'    => '%tagline%',
				'%term_title%'  => '%term%',
				'%currentyear%' => '%year%',
			)
		);
	}

	/** The title separator. */
	public static function sep() {
		$s = trim( (string) Seo::opt( 'separator' ) );
		return '' !== $s ? $s : '|';
	}

	/**
	 * Fill a template's variables.
	 *
	 * @param string        $tpl  Template.
	 * @param \WP_Post|null $post Post.
	 * @param \WP_Term|null $term Term.
	 * @return string
	 */
	public static function render( $tpl, $post = null, $term = null ) {
		$sep  = self::sep();
		$vars = array(
			'%sep%'        => $sep,
			'%sitename%'   => wp_strip_all_tags( get_bloginfo( 'name' ) ),
			'%tagline%'    => wp_strip_all_tags( get_bloginfo( 'description' ) ),
			'%title%'      => $post ? wp_strip_all_tags( get_the_title( $post ) ) : ( $term ? $term->name : wp_strip_all_tags( (string) get_the_archive_title() ) ),
			'%term%'       => $term ? $term->name : '',
			'%excerpt%'    => $post ? wp_trim_words( self::auto_description( $post ), 20, '' ) : '',
			'%category%'   => '',
			'%page%'       => '',
			'%year%'       => wp_date( 'Y' ),
			'%price%'      => '',
			'%instructor%' => '',
		);
		if ( $post ) {
			$tax  = 'yl_course' === $post->post_type ? 'yl_course_category' : ( 'product' === $post->post_type ? 'product_cat' : 'category' );
			$cats = taxonomy_exists( $tax ) ? get_the_terms( $post, $tax ) : array();
			if ( $cats && ! is_wp_error( $cats ) ) {
				$vars['%category%'] = $cats[0]->name;
			}
			if ( 'yl_course' === $post->post_type && class_exists( '\YallaLMS\Courses\Course' ) ) {
				$price = \YallaLMS\Courses\Course::price( $post->ID );
				if ( $price > 0 && class_exists( '\YallaLMS\Payments\Currency' ) ) {
					$vars['%price%'] = number_format_i18n( $price, floor( $price ) == $price ? 0 : 2 ) . ' ' . \YallaLMS\Payments\Currency::code(); // phpcs:ignore Universal.Operators.StrictComparisons.LooseEqual -- whole number check.
				} elseif ( 0.0 === (float) $price ) {
					$vars['%price%'] = __( 'Free', 'yalla-lms' );
				}
			}
			$author = get_userdata( (int) $post->post_author );
			if ( $author ) {
				$vars['%instructor%'] = \YallaLMS\I18n\Content::person_name( $author );
			}
		}
		$paged = max( (int) get_query_var( 'paged' ), (int) get_query_var( 'page' ) );
		if ( $paged > 1 ) {
			/* translators: %d: page number */
			$vars['%page%'] = sprintf( __( 'Page %d', 'yalla-lms' ), $paged );
		}
		$out = strtr( (string) $tpl, $vars );
		$q   = preg_quote( $sep, '/' );
		$out = (string) preg_replace( '/\s+/u', ' ', $out );
		$out = (string) preg_replace( '/(\s*' . $q . '\s*){2,}/u', ' ' . $sep . ' ', $out );
		$out = (string) preg_replace( '/^\s*' . $q . '\s*|\s*' . $q . '\s*$/u', '', $out );
		return trim( $out );
	}

	/**
	 * The template of a content type.
	 *
	 * @param string $type Post type.
	 * @return string
	 */
	public static function template_of( $type ) {
		$tpl = (string) Seo::opt( 'tpl_' . $type );
		return '' !== $tpl ? $tpl : '%title% %sep% %sitename%';
	}

	/**
	 * Plain text of a post for a description: the excerpt, else the content;
	 * for a course without either, what students will learn.
	 *
	 * @param \WP_Post $post Post.
	 * @param int      $len  Most characters.
	 * @return string
	 */
	public static function auto_description( $post, $len = 158 ) {
		$post = get_post( $post );
		if ( ! $post ) {
			return '';
		}
		$text = has_excerpt( $post ) ? $post->post_excerpt : $post->post_content;
		$text = self::plain( function_exists( 'excerpt_remove_blocks' ) ? excerpt_remove_blocks( (string) $text ) : (string) $text );
		if ( '' === $text && 'yl_course' === $post->post_type && class_exists( '\YallaLMS\Courses\Course' ) ) {
			$text = implode( ' · ', (array) \YallaLMS\Courses\Course::lines( $post->ID, 'benefits' ) );
		}
		if ( '' === $text && 'product' === $post->post_type ) {
			$text = self::plain( (string) get_post_field( 'post_excerpt', $post ) );
		}
		return self::cut( $text, $len );
	}

	/**
	 * Text without tags, shortcodes or extra spaces.
	 *
	 * @param string $html HTML.
	 * @return string
	 */
	public static function plain( $html ) {
		$text = wp_strip_all_tags( strip_shortcodes( (string) $html ) );
		return trim( (string) preg_replace( '/\s+/u', ' ', html_entity_decode( $text, ENT_QUOTES, 'UTF-8' ) ) );
	}

	/**
	 * Shorten text at a word boundary.
	 *
	 * @param string $text Text.
	 * @param int    $len  Most characters.
	 * @return string
	 */
	public static function cut( $text, $len ) {
		$text = (string) $text;
		if ( mb_strlen( $text ) <= $len ) {
			return $text;
		}
		$cut = mb_substr( $text, 0, $len - 1 );
		$sp  = mb_strrpos( $cut, ' ' );
		return rtrim( $sp ? mb_substr( $cut, 0, $sp ) : $cut, ' ,.;:-–—،' ) . '…';
	}

	/**
	 * A post's SEO title (its own, else its type's template).
	 *
	 * @param \WP_Post $post Post.
	 * @return string
	 */
	public static function post_title( $post ) {
		$own = self::get( $post->ID, 'title' );
		return self::render( '' !== $own ? $own : self::template_of( $post->post_type ), $post );
	}

	/**
	 * A post's meta description (its own, else the automatic one).
	 *
	 * @param \WP_Post $post Post.
	 * @return string
	 */
	public static function post_desc( $post ) {
		$own = self::get( $post->ID, 'desc' );
		return '' !== $own ? self::render( $own, $post ) : self::auto_description( $post );
	}

	/* --------------------------------------------------------- auto markers */

	/**
	 * Fields of an object Auto SEO wrote that still hold what it wrote.
	 *
	 * @param int $id Post or attachment.
	 * @return array<string, string> Meta key => hash.
	 */
	public static function auto_map( $id ) {
		$hash = get_post_meta( (int) $id, self::AUTO_HASH, true );
		$hash = is_array( $hash ) ? $hash : array();
		$keep = array();
		foreach ( $hash as $key => $h ) {
			$val = (string) get_post_meta( (int) $id, (string) $key, true );
			if ( '' !== $val && md5( $val ) === $h ) {
				$keep[ $key ] = $h;
			}
		}
		if ( count( $keep ) !== count( $hash ) ) {
			self::auto_store( $id, $keep );
		}
		return $keep;
	}

	/**
	 * Store the Auto SEO markers.
	 *
	 * @param int   $id  Object.
	 * @param array $map Meta key => hash.
	 */
	public static function auto_store( $id, array $map ) {
		if ( $map ) {
			update_post_meta( (int) $id, self::AUTO_HASH, $map );
			update_post_meta( (int) $id, self::AUTO, array_keys( $map ) );
		} else {
			delete_post_meta( (int) $id, self::AUTO_HASH );
			delete_post_meta( (int) $id, self::AUTO );
		}
	}

	/**
	 * Whether a field holds a value Auto SEO wrote (and nobody changed).
	 *
	 * @param int    $id    Object.
	 * @param string $field Field or meta key.
	 * @return bool
	 */
	public static function is_auto( $id, $field ) {
		$key  = self::KEYS[ $field ] ?? $field;
		$list = get_post_meta( (int) $id, self::AUTO, true );
		return is_array( $list ) && in_array( $key, $list, true );
	}
}
