<?php
/**
 * Demo: the catalogue and content files, the log of what the import
 * created or changed, and small helpers shared by the steps.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The Kech Flora catalogue (demo/catalog.json), read once per request.
 * Another file may be filling its French and Arabic fields: it is always
 * read fresh at import time and never written.
 *
 * @return array{categories:array,products:array,banners:array,occasions:array}
 */
function yf_demo_catalog() {
	static $cache = array();
	/**
	 * The catalogue file of the import being run (the Majorelle demo reads
	 * demo/catalog-full.json).
	 *
	 * @param string $file Path.
	 */
	$file = (string) apply_filters( 'yf_demo_catalog_file', YF_DIR . 'demo/catalog.json' );
	if ( isset( $cache[ $file ] ) ) {
		return $cache[ $file ];
	}
	$cat  = &$cache[ $file ];
	$raw  = is_readable( $file ) ? file_get_contents( $file ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local theme file.
	$cat  = $raw ? json_decode( $raw, true ) : null;
	$cat  = is_array( $cat ) ? $cat : array();
	foreach ( array( 'categories', 'products', 'banners', 'occasions' ) as $k ) {
		$cat[ $k ] = isset( $cat[ $k ] ) && is_array( $cat[ $k ] ) ? array_values( $cat[ $k ] ) : array();
	}
	/**
	 * The demo catalogue before it is imported.
	 *
	 * @param array $cat Catalogue.
	 */
	$cat = (array) apply_filters( 'yf_demo_catalog', $cat );
	return $cat;
}

/**
 * Products of the catalogue that can be imported (with a slug and a name).
 *
 * @return array[]
 */
function yf_demo_products() {
	$out = array();
	foreach ( yf_demo_catalog()['products'] as $p ) {
		if ( is_array( $p ) && ! empty( $p['slug'] ) && '' !== yf_demo_text( $p['name'] ?? '', 'en' ) ) {
			$out[] = $p;
		}
	}
	return $out;
}

/**
 * A content file from demo/content/ (returns its array).
 *
 * @param string $name Path under demo/content/ without .php (a-z, 0-9, -, /).
 * @return array
 */
function yf_demo_content( $name ) {
	static $cache = array();
	$name = preg_replace( '#[^a-z0-9/-]#', '', strtolower( (string) $name ) );
	if ( isset( $cache[ $name ] ) ) {
		return $cache[ $name ];
	}
	$file = YF_DIR . 'demo/content/' . $name . '.php';
	$v    = is_readable( $file ) ? include $file : array();
	return $cache[ $name ] = is_array( $v ) ? $v : array(); // phpcs:ignore Squiz.PHP.DisallowMultipleAssignments.Found
}

/**
 * The languages the demo writes besides English (stored whether or not they
 * are switched on, so turning one on later shows the texts at once).
 *
 * @return string[]
 */
function yf_demo_extra_langs() {
	$codes = function_exists( 'yf_all_langs' ) ? array_keys( yf_all_langs() ) : array( 'en', 'fr', 'ar' );
	return array_values( array_diff( $codes, array( 'en' ) ) );
}

/**
 * Text of a per-language map (or a plain string for English).
 *
 * @param mixed  $map  Map or string.
 * @param string $lang Language.
 * @return string
 */
function yf_demo_text( $map, $lang ) {
	if ( is_array( $map ) ) {
		return isset( $map[ $lang ] ) && is_scalar( $map[ $lang ] ) ? trim( (string) $map[ $lang ] ) : '';
	}
	return 'en' === $lang && is_scalar( $map ) ? trim( (string) $map ) : '';
}

/**
 * Plain catalogue text (lines) as HTML paragraphs.
 *
 * @param string $text Text.
 * @return string
 */
function yf_demo_paras( $text ) {
	$text = trim( (string) $text );
	if ( '' === $text ) {
		return '';
	}
	$out = '';
	foreach ( preg_split( '/\R+/u', $text ) as $line ) {
		$line = trim( $line );
		if ( '' !== $line ) {
			$out .= '<p>' . esc_html( $line ) . "</p>\n";
		}
	}
	return $out;
}

/**
 * The first paragraph of a text, cut at a sentence near 240 characters.
 *
 * @param string $text Text.
 * @param int    $max  Characters.
 * @return string
 */
function yf_demo_first_para( $text, $max = 240 ) {
	foreach ( preg_split( '/\R+/u', trim( (string) $text ) ) as $line ) {
		$line = trim( $line );
		if ( '' === $line ) {
			continue;
		}
		if ( yf_demo_len( $line ) <= $max ) {
			return $line;
		}
		$cut = function_exists( 'mb_substr' ) ? mb_substr( $line, 0, $max ) : substr( $line, 0, $max );
		// End of the last full sentence (byte offset just after its punctuation mark).
		$end = 0;
		foreach ( array( '. ', '! ', '? ', '؟ ' ) as $mark ) {
			$pos = strrpos( $cut, $mark );
			if ( false !== $pos ) {
				$end = max( $end, $pos + strlen( $mark ) - 1 );
			}
		}
		return $end > 40 ? substr( $cut, 0, $end ) : rtrim( $cut ) . '…';
	}
	return '';
}

/**
 * Multibyte-safe length.
 *
 * @param string $s Text.
 * @return int
 */
function yf_demo_len( $s ) {
	return function_exists( 'mb_strlen' ) ? mb_strlen( (string) $s ) : strlen( (string) $s );
}

/**
 * A slug for a translated title (Arabic slugs are kept, percent-encoded by
 * WordPress), unique among translations when the i18n module can check it.
 *
 * @param string $text Title or wanted slug.
 * @param string $lang Language.
 * @param string $kind post | term.
 * @param int    $id   Object.
 * @param string $orig The original slug (a translation equal to it is dropped).
 * @return string
 */
function yf_demo_tr_slug( $text, $lang, $kind, $id, $orig = '' ) {
	$slug = sanitize_title( (string) $text );
	if ( '' === $slug || $slug === $orig ) {
		return '';
	}
	if ( function_exists( 'yf_i18n_unique_slug' ) ) {
		$slug = yf_i18n_unique_slug( $slug, $lang, $kind, (int) $id );
	}
	return $slug;
}

/* ------------------------------------------------------------------ the log */

/**
 * The empty log.
 *
 * @return array
 */
function yf_demo_log_blank() {
	return array(
		'created'   => array(
			'post' => array(),
			'term' => array(),
		),
		'meta'      => array(),
		'options'   => array(),
		'settings'  => array(),
		'data'      => array(),
		'marketing' => array(),
		'mods'      => array(),
		'runs'      => array(),
	);
}

/**
 * The log, held for the request (changes are saved by yf_demo_log_commit()).
 *
 * @param bool $reload Read it again from the database.
 * @return array Reference to the log.
 */
function &yf_demo_log( $reload = false ) {
	static $log = null;
	if ( null === $log || $reload ) {
		$saved = yf_data( 'demo_log', array() );
		$log   = yf_demo_log_blank();
		if ( is_array( $saved ) ) {
			foreach ( $log as $k => $v ) {
				if ( isset( $saved[ $k ] ) && is_array( $saved[ $k ] ) ) {
					$log[ $k ] = $saved[ $k ];
				}
			}
			foreach ( array( 'post', 'term' ) as $k ) {
				$log['created'][ $k ] = isset( $log['created'][ $k ] ) && is_array( $log['created'][ $k ] ) ? $log['created'][ $k ] : array();
			}
		}
	}
	return $log;
}

/**
 * Saves the log.
 */
function yf_demo_log_commit() {
	$log = &yf_demo_log();
	yf_set_data( 'demo_log', $log );
}

/**
 * How many things the log holds.
 *
 * @return int
 */
function yf_demo_log_count() {
	$log = &yf_demo_log();
	$n   = count( $log['created']['post'] ) + count( $log['created']['term'] ) + count( $log['meta'] ) + count( $log['options'] ) + count( $log['settings'] ) + count( $log['data'] ) + count( $log['mods'] );
	foreach ( $log['marketing'] as $ids ) {
		$n += count( (array) $ids );
	}
	return $n;
}

/**
 * Is demo content installed?
 *
 * @return bool
 */
function yf_demo_imported() {
	return yf_demo_log_count() > 0;
}

/**
 * Remembers a post the demo created (product, page, attachment, coupon).
 *
 * @param int    $id   Post.
 * @param string $kind Post type.
 */
function yf_demo_track_post( $id, $kind ) {
	$log = &yf_demo_log();
	if ( $id ) {
		$log['created']['post'][ (int) $id ] = (string) $kind;
	}
}

/**
 * Remembers a term the demo created (category, tag, menu).
 *
 * @param int    $id  Term.
 * @param string $tax Taxonomy.
 */
function yf_demo_track_term( $id, $tax ) {
	$log = &yf_demo_log();
	if ( $id ) {
		$log['created']['term'][ (int) $id ] = (string) $tax;
	}
}

/**
 * Remembers a meta value the demo added to something it did not create.
 *
 * @param string $type post | term.
 * @param int    $id   Object.
 * @param string $key  Meta key.
 */
function yf_demo_track_meta( $type, $id, $key ) {
	$log                                              = &yf_demo_log();
	$log['meta'][ $type . ':' . (int) $id . ':' . $key ] = array( $type, (int) $id, (string) $key );
}

/**
 * Sets a WordPress option, remembering the value it replaced (the first time).
 *
 * @param string $name  Option.
 * @param mixed  $value Value.
 */
function yf_demo_set_option( $name, $value ) {
	$log = &yf_demo_log();
	if ( ! isset( $log['options'][ $name ] ) ) {
		$missing                  = new stdClass();
		$prev                     = get_option( $name, $missing );
		$log['options'][ $name ] = array(
			'had'  => $prev !== $missing,
			'prev' => $prev !== $missing ? $prev : null,
		);
	}
	update_option( $name, $value );
	$log['options'][ $name ]['set'] = get_option( $name );
}

/**
 * Sets theme settings (yf_settings), remembering the values they replaced.
 *
 * @param array<string,mixed> $values key => value.
 */
function yf_demo_set_opts( array $values ) {
	if ( ! $values ) {
		return;
	}
	$log = &yf_demo_log();
	$raw = yf_settings_raw();
	foreach ( $values as $k => $v ) {
		if ( ! isset( $log['settings'][ $k ] ) ) {
			$log['settings'][ $k ] = array(
				'had'  => array_key_exists( $k, $raw ),
				'prev' => array_key_exists( $k, $raw ) ? $raw[ $k ] : null,
			);
		}
		$log['settings'][ $k ]['set'] = $v;
	}
	yf_set_opts( $values );
}

/**
 * Sets a module's structured data (yf_data), remembering what it replaced.
 *
 * @param string $name  Data name.
 * @param mixed  $value Value.
 */
function yf_demo_set_data( $name, $value ) {
	$log = &yf_demo_log();
	if ( ! isset( $log['data'][ $name ] ) ) {
		$prev                  = yf_data( $name, null );
		$log['data'][ $name ] = array(
			'had'  => null !== $prev,
			'prev' => $prev,
		);
	}
	$log['data'][ $name ]['set'] = $value;
	yf_set_data( $name, $value );
}

/**
 * Sets a theme mod, remembering what it replaced.
 *
 * @param string $name  Mod.
 * @param mixed  $value Value.
 */
function yf_demo_set_mod( $name, $value ) {
	$log = &yf_demo_log();
	if ( ! isset( $log['mods'][ $name ] ) ) {
		$prev                  = get_theme_mod( $name, null );
		$log['mods'][ $name ] = array(
			'had'  => null !== $prev,
			'prev' => $prev,
		);
	}
	set_theme_mod( $name, $value );
	$log['mods'][ $name ]['set'] = $value;
}

/* --------------------------------------------------------------- lookups */

/**
 * A post the demo made, by its demo key (`_yf_demo` meta).
 *
 * @param string $type Post type.
 * @param string $key  Demo key.
 * @return int 0 when none.
 */
function yf_demo_find_post( $type, $key ) {
	$ids = get_posts(
		array(
			'post_type'        => $type,
			'post_status'      => array( 'publish', 'draft', 'pending', 'private', 'future', 'trash', 'inherit' ),
			'meta_key'         => '_yf_demo', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			'meta_value'       => $key, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			'fields'           => 'ids',
			'numberposts'      => 1,
			'suppress_filters' => true,
			'no_found_rows'    => true,
		)
	);
	$id = $ids ? (int) $ids[0] : 0;
	if ( $id ) {
		yf_demo_track_post( $id, $type );
		if ( 'trash' === get_post_status( $id ) ) {
			wp_untrash_post( $id );
		}
	}
	return $id;
}

/**
 * Is a post one the demo made?
 *
 * @param int $id Post.
 * @return bool
 */
function yf_demo_is_ours( $id ) {
	return '' !== (string) get_post_meta( (int) $id, '_yf_demo', true );
}

/**
 * A term by slug (any language filter off), and whether the demo made it.
 *
 * @param string $slug Slug.
 * @param string $tax  Taxonomy.
 * @return WP_Term|null
 */
function yf_demo_term( $slug, $tax ) {
	if ( function_exists( 'yf_i18n_raw' ) ) {
		yf_i18n_raw( true );
	}
	$t = get_term_by( 'slug', sanitize_title( $slug ), $tax );
	if ( function_exists( 'yf_i18n_raw' ) ) {
		yf_i18n_raw( false );
	}
	return $t instanceof WP_Term ? $t : null;
}

/**
 * Term IDs by slug, for the slugs that exist.
 *
 * @param string[] $slugs Slugs.
 * @param string   $tax   Taxonomy.
 * @return int[]
 */
function yf_demo_term_ids( array $slugs, $tax ) {
	$out = array();
	foreach ( $slugs as $s ) {
		$t = yf_demo_term( (string) $s, $tax );
		if ( $t ) {
			$out[] = (int) $t->term_id;
		}
	}
	return array_values( array_unique( $out ) );
}

/**
 * Product IDs of demo products by catalogue slug (missing ones left out).
 *
 * @param string[] $slugs Slugs.
 * @return int[]
 */
function yf_demo_product_ids( array $slugs ) {
	$out = array();
	foreach ( $slugs as $s ) {
		$id = yf_demo_find_post( 'product', 'product:' . sanitize_title( $s ) );
		if ( $id && 'publish' === get_post_status( $id ) ) {
			$out[] = $id;
		}
	}
	return $out;
}

/**
 * A demo page ID by its content key.
 *
 * @param string $key Page key (about, contact…).
 * @return int
 */
function yf_demo_page_id( $key ) {
	return yf_demo_find_post( 'page', 'page:' . sanitize_key( $key ) );
}

/**
 * Sets post meta for each extra language from a map, only where there is
 * text (an empty translation never wipes one the shop typed).
 *
 * @param int    $id     Post.
 * @param string $field  title | excerpt | content | slug.
 * @param array  $map    lang => text.
 * @param bool   $ours   Whether the demo made the post (else the meta is logged).
 */
function yf_demo_tr_post_meta( $id, $field, array $map, $ours = true ) {
	foreach ( yf_demo_extra_langs() as $lang ) {
		$v = isset( $map[ $lang ] ) ? trim( (string) $map[ $lang ] ) : '';
		if ( '' === $v ) {
			continue;
		}
		$key = '_yf_tr_' . $lang . '_' . $field;
		if ( ! $ours ) {
			if ( '' !== (string) get_post_meta( $id, $key, true ) ) {
				continue; // The shop's own translation stays.
			}
			yf_demo_track_meta( 'post', $id, $key );
		}
		update_post_meta( $id, $key, wp_slash( $v ) );
	}
}

/**
 * The same for term meta.
 *
 * @param int    $id    Term.
 * @param string $field name | description | slug.
 * @param array  $map   lang => text.
 * @param bool   $ours  Whether the demo made the term.
 */
function yf_demo_tr_term_meta( $id, $field, array $map, $ours = true ) {
	foreach ( yf_demo_extra_langs() as $lang ) {
		$v = isset( $map[ $lang ] ) ? trim( (string) $map[ $lang ] ) : '';
		if ( '' === $v ) {
			continue;
		}
		$key = '_yf_tr_' . $lang . '_' . $field;
		if ( ! $ours ) {
			if ( '' !== (string) get_term_meta( $id, $key, true ) ) {
				continue;
			}
			yf_demo_track_meta( 'term', $id, $key );
		}
		update_term_meta( $id, $key, wp_slash( $v ) );
	}
}

/**
 * Sets the SEO description of a post in each language (SEO module's keys).
 *
 * @param int   $id  Post.
 * @param array $map lang => text.
 */
function yf_demo_seo_desc( $id, array $map ) {
	foreach ( $map as $lang => $text ) {
		$text = trim( wp_strip_all_tags( (string) $text ) );
		if ( '' === $text ) {
			continue;
		}
		$key = function_exists( 'yf_seo_meta_key' ) ? yf_seo_meta_key( 'desc', $lang ) : ( 'en' === $lang ? '_yf_seo_desc' : '_yf_seo_desc_' . $lang );
		update_post_meta( $id, $key, wp_slash( $text ) );
	}
}

/**
 * Raises the limits for a heavy step.
 */
function yf_demo_raise_limits() {
	if ( function_exists( 'wc_set_time_limit' ) ) {
		wc_set_time_limit( 180 );
	} elseif ( function_exists( 'set_time_limit' ) ) {
		@set_time_limit( 180 ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
	}
	wp_raise_memory_limit( 'admin' );
}

/**
 * A local "Y-m-d\TH:i" time, days from now (site time zone).
 *
 * @param int $days Days (0: now).
 * @param int $hour Fixed hour, or -1 to keep the current time.
 * @return string
 */
function yf_demo_local_time( $days = 0, $hour = -1 ) {
	$t = new DateTimeImmutable( 'now', wp_timezone() );
	if ( $days ) {
		$t = $t->modify( '+' . (int) $days . ' days' );
	}
	if ( $hour >= 0 ) {
		$t = $t->setTime( (int) $hour, 59 );
	}
	return $t->format( 'Y-m-d\TH:i' );
}

/**
 * Does the shop take payment already (any WooCommerce gateway enabled)?
 *
 * @return bool
 */
function yf_demo_any_gateway_on() {
	if ( ! function_exists( 'WC' ) || ! WC()->payment_gateways() ) {
		return false;
	}
	foreach ( (array) WC()->payment_gateways()->payment_gateways() as $g ) {
		if ( is_object( $g ) && isset( $g->enabled ) && 'yes' === $g->enabled ) {
			return true;
		}
	}
	return false;
}
