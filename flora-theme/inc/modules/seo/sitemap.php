<?php
/**
 * XML sitemaps, in place of WordPress's: /sitemap_index.xml lists one file
 * per content type and language, /sitemap-{type}-{lang}.xml (1,000
 * addresses each, then -2, -3…). Entries carry their last change, their
 * images and the addresses of the other languages (hreflang). Noindexed,
 * untranslated, private and canonicalised-away items are left out.
 * /sitemap.xsl shows the files to people in the shop's look;
 * /sitemap.xml and /wp-sitemap.xml lead to the index. No pings (search
 * engines read the sitemap from robots.txt; IndexNow tells them of changes).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_SEO_SM_PER = 1000;

/**
 * Content types in the sitemaps: key => [ kind post|tax, label ].
 *
 * @return array<string,array{kind:string,label:string}>
 */
function yf_seo_sitemap_types() {
	$out   = array();
	$types = array_unique( array_merge( array( 'page' ), (array) yf_opt( 'seo.sitemap_types', array() ) ) );
	foreach ( $types as $pt ) {
		$o = get_post_type_object( (string) $pt );
		if ( $o && is_post_type_viewable( $o ) && 'attachment' !== $pt ) {
			$out[ $pt ] = array(
				'kind'  => 'post',
				'label' => $o->labels->name,
			);
		}
	}
	foreach ( (array) yf_opt( 'seo.sitemap_tax', array() ) as $tax ) {
		$o = get_taxonomy( (string) $tax );
		if ( ! $o || ! is_taxonomy_viewable( $o ) || isset( $out[ $tax ] ) ) {
			continue;
		}
		if ( ( 'post_tag' === $tax && yf_opt( 'seo.noindex_post_tag', false ) ) || ( 'product_tag' === $tax && yf_opt( 'seo.noindex_product_tag', false ) ) ) {
			continue;
		}
		$out[ $tax ] = array(
			'kind'  => 'tax',
			'label' => $o->labels->name,
		);
	}
	return $out;
}

/**
 * Posts left out by hand (IDs), plus cart, checkout and account.
 *
 * @return int[]
 */
function yf_seo_sitemap_excluded() {
	$ids = array_filter( array_map( 'absint', preg_split( '/[\s,]+/', (string) yf_opt( 'seo.sitemap_exclude', '' ) ) ) );
	return array_values( array_unique( array_merge( $ids, yf_seo_private_pages() ) ) );
}

/**
 * What the search settings and the translations decide for a language's files:
 * the ids to leave out, and the ids to choose from (null: any).
 *
 * The few values it takes are read at once and compared here. The same rules
 * as a meta query join each product's data with itself three times over, and
 * a full shop then waits minutes for one file.
 *
 * @param string $lang       Language.
 * @param bool   $translated Only what has a translation.
 * @param string $kind       post | tax.
 * @return array{out:int[],in:int[]|null}
 */
function yf_seo_sitemap_pick( $lang, $translated, $kind ) {
	global $wpdb;
	$main = yf_default_lang() === $lang;
	$tax  = 'tax' === $kind;
	$keys = array( 'all' => yf_seo_meta_key( 'noindex' ) );
	if ( ! $main ) {
		$keys['own'] = yf_seo_meta_key( 'noindex', $lang );
		if ( $translated ) {
			$keys['name'] = '_yf_tr_' . $lang . ( $tax ? '_name' : '_title' );
			if ( ! $tax ) {
				$keys['page'] = '_yf_tr_' . $lang . '_page';
			}
		}
	}
	$table = $tax ? $wpdb->termmeta : $wpdb->postmeta;
	$id    = $tax ? 'term_id' : 'post_id';
	$marks = implode( ',', array_fill( 0, count( $keys ), '%s' ) );
	// phpcs:ignore WordPress.DB.PreparedSQL, WordPress.DB.PreparedSQLPlaceholders, WordPress.DB.DirectDatabaseQuery -- table and column of WordPress, one %s for each key; the files are cached.
	$rows = (array) $wpdb->get_results( $wpdb->prepare( "SELECT $id AS id, meta_key AS k, meta_value AS v FROM $table WHERE meta_key IN ($marks) ORDER BY meta_id DESC", array_values( $keys ) ) );
	$has  = array();
	$name = array_flip( $keys );
	foreach ( $rows as $r ) {
		$has[ (int) $r->id ][ $name[ $r->k ] ] = trim( (string) $r->v ); // The oldest row wins, as in get_post_meta().
	}
	$out = array();
	$in  = isset( $keys['name'] ) ? array() : null;
	foreach ( $has as $item => $v ) {
		$own = $v['own'] ?? '';
		if ( '1' === $own || ( '1' === ( $v['all'] ?? '' ) && '0' !== $own ) ) {
			$out[] = $item;
		} elseif ( null !== $in && ( '' !== ( $v['name'] ?? '' ) || (int) ( $v['page'] ?? 0 ) > 0 ) ) {
			$in[] = $item;
		}
	}
	return array(
		'out' => $out,
		'in'  => $in,
	);
}

/**
 * Does an item need its own translation to be listed in a language?
 *
 * @param string $type Type key.
 * @param string $lang Language.
 * @return bool
 */
function yf_seo_sitemap_needs_translation( $type, $lang ) {
	return yf_default_lang() !== $lang && yf_seo_multilang() && yf_opt( 'seo.skip_untranslated', true ) && 'page' !== $type;
}

/**
 * WP_Query arguments for a post type in a language.
 *
 * @param string $type Post type.
 * @param string $lang Language.
 * @return array
 */
function yf_seo_sitemap_post_args( $type, $lang ) {
	$pick = yf_seo_sitemap_pick( $lang, yf_seo_sitemap_needs_translation( $type, $lang ), 'post' );
	$out  = array_merge( yf_seo_sitemap_excluded(), $pick['out'] );
	if ( 'page' === $type && 'page' === get_option( 'show_on_front' ) ) {
		$out[] = (int) get_option( 'page_on_front' );
	}
	$args = array(
		'post_type'           => $type,
		'post_status'         => 'publish',
		'has_password'        => false,
		'ignore_sticky_posts' => true,
		'suppress_filters'    => true,
		'no_found_rows'       => true,
		'orderby'             => 'modified',
		'order'               => 'DESC',
	);
	if ( null === $pick['in'] ) {
		$args['post__not_in'] = $out;
	} else { // WP_Query reads one list or the other.
		$in               = array_values( array_diff( $pick['in'], $out ) );
		$args['post__in'] = $in ? $in : array( 0 );
	}
	if ( 'product' === $type && taxonomy_exists( 'product_visibility' ) ) {
		$hidden = array( 'exclude-from-catalog' );
		if ( 'yes' === get_option( 'woocommerce_hide_out_of_stock_items' ) ) {
			$hidden[] = 'outofstock';
		}
		$args['tax_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery
			array(
				'taxonomy' => 'product_visibility',
				'field'    => 'name',
				'terms'    => $hidden,
				'operator' => 'NOT IN',
			),
		);
	}
	return $args;
}

/**
 * get_terms() arguments for a taxonomy in a language.
 *
 * @param string $tax  Taxonomy.
 * @param string $lang Language.
 * @return array
 */
function yf_seo_sitemap_term_args( $tax, $lang ) {
	$args = array(
		'taxonomy'   => $tax,
		'hide_empty' => true,
	);
	$pick = yf_seo_sitemap_pick( $lang, yf_seo_sitemap_needs_translation( $tax, $lang ), 'tax' );
	$out  = $pick['out'];
	if ( 'product_cat' === $tax ) {
		$out[] = (int) get_option( 'default_product_cat' ); // "Uncategorized".
	}
	if ( null === $pick['in'] ) {
		$args['exclude'] = $out;
	} else {
		$in              = array_values( array_diff( $pick['in'], $out ) );
		$args['include'] = $in ? $in : array( PHP_INT_MAX ); // get_terms() reads 0 as "no list".
	}
	return $args;
}

/**
 * How many items a type has in a language.
 *
 * @param string $type Type key.
 * @param string $kind post | tax.
 * @param string $lang Language.
 * @return int
 */
function yf_seo_sitemap_count( $type, $kind, $lang ) {
	if ( 'tax' === $kind ) {
		$n = wp_count_terms( yf_seo_sitemap_term_args( $type, $lang ) );
		return is_wp_error( $n ) ? 0 : (int) $n;
	}
	$q = new WP_Query(
		array_merge(
			yf_seo_sitemap_post_args( $type, $lang ),
			array(
				'fields'         => 'ids',
				'posts_per_page' => 1,
				'no_found_rows'  => false,
			)
		)
	);
	return (int) $q->found_posts;
}

/**
 * Files of the index: [ name => lastmod ].
 *
 * @return array<string,string>
 */
function yf_seo_sitemap_files() {
	$files = array();
	foreach ( yf_seo_sitemap_types() as $type => $t ) {
		$last = 'post' === $t['kind'] ? get_lastpostmodified( 'gmt', $type ) : '';
		foreach ( yf_seo_langs() as $lang ) {
			$n     = yf_seo_sitemap_count( $type, $t['kind'], $lang );
			$pages = (int) ceil( $n / YF_SEO_SM_PER );
			if ( 'page' === $type ) {
				$pages = max( 1, $pages ); // Holds the home page.
			}
			for ( $i = 1; $i <= $pages; $i++ ) {
				$files[ 'sitemap-' . $type . '-' . $lang . ( $i > 1 ? '-' . $i : '' ) . '.xml' ] = $last ? (string) mysql2date( 'c', $last . '+00:00', false ) : '';
			}
		}
	}
	return $files;
}

/**
 * Images of a post: featured image, product gallery, images in the text.
 *
 * @param WP_Post $p Post.
 * @return string[]
 */
function yf_seo_sitemap_images( $p ) {
	$ids  = array( (int) get_post_meta( $p->ID, '_thumbnail_id', true ) );
	$imgs = array();
	if ( 'product' === $p->post_type ) {
		$ids = array_merge( $ids, array_map( 'absint', explode( ',', (string) get_post_meta( $p->ID, '_product_image_gallery', true ) ) ) );
	}
	foreach ( array_filter( $ids ) as $id ) {
		$u = wp_get_attachment_image_url( $id, 'full' );
		if ( $u ) {
			$imgs[] = $u;
		}
	}
	if ( 'product' !== $p->post_type && preg_match_all( '/<img[^>]+src=["\']([^"\']+)["\']/i', (string) $p->post_content, $m ) ) {
		$host = (string) wp_parse_url( home_url(), PHP_URL_HOST );
		foreach ( $m[1] as $src ) {
			$src = html_entity_decode( $src, ENT_QUOTES, 'UTF-8' );
			if ( 0 === strpos( $src, '//' ) ) {
				$src = ( is_ssl() ? 'https:' : 'http:' ) . $src;
			} elseif ( 0 === strpos( $src, '/' ) ) {
				$src = home_url( $src );
			}
			if ( (string) wp_parse_url( $src, PHP_URL_HOST ) === $host ) {
				$imgs[] = $src;
			}
		}
	}
	return array_slice( array_values( array_unique( $imgs ) ), 0, 20 );
}

/**
 * <xhtml:link> lines for an object.
 *
 * @param WP_Post|WP_Term $obj Object.
 * @return string
 */
function yf_seo_sitemap_alternates( $obj ) {
	if ( ! yf_seo_multilang() || count( yf_seo_langs() ) < 2 ) {
		return '';
	}
	$alts = array();
	foreach ( yf_seo_langs() as $l ) {
		if ( ! yf_seo_translated( $obj, $l ) || yf_seo_obj_flag( $obj, 'noindex', $l ) || '' !== yf_seo_obj_get( $obj, 'canonical', $l ) ) {
			continue;
		}
		$u = $obj instanceof WP_Post ? yf_seo_post_url( $obj, $l ) : yf_seo_term_url( $obj, $l );
		if ( '' !== $u ) {
			$alts[ yf_seo_lang_info( $l )['hreflang'] ] = $u;
		}
	}
	return yf_seo_sitemap_alt_xml( $alts );
}

/**
 * <xhtml:link> lines from hreflang => address, with x-default.
 *
 * @param array<string,string> $alts Alternates.
 * @return string
 */
function yf_seo_sitemap_alt_xml( array $alts ) {
	if ( count( $alts ) < 2 ) {
		return '';
	}
	$main = yf_seo_lang_info( yf_default_lang() )['hreflang'];
	if ( isset( $alts[ $main ] ) ) {
		$alts['x-default'] = $alts[ $main ];
	}
	$out = '';
	foreach ( $alts as $hl => $u ) {
		$out .= '<xhtml:link rel="alternate" hreflang="' . esc_attr( $hl ) . '" href="' . esc_url( $u ) . '"/>';
	}
	return $out;
}

/**
 * One <url> line.
 *
 * @param string   $loc     Address.
 * @param string   $lastmod Last change (c).
 * @param string[] $images  Images.
 * @param string   $alts    Alternates XML.
 * @return string
 */
function yf_seo_sitemap_url( $loc, $lastmod, array $images, $alts ) {
	$x = "\t<url><loc>" . esc_url( $loc ) . '</loc>';
	if ( '' !== $lastmod ) {
		$x .= '<lastmod>' . esc_html( $lastmod ) . '</lastmod>';
	}
	foreach ( $images as $img ) {
		$x .= '<image:image><image:loc>' . esc_url( $img ) . '</image:loc></image:image>';
	}
	return $x . $alts . "</url>\n";
}

/**
 * The index XML.
 *
 * @return string
 */
function yf_seo_sitemap_index_xml() {
	$x = '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
	foreach ( yf_seo_sitemap_files() as $file => $last ) {
		$x .= "\t<sitemap><loc>" . esc_url( home_url( '/' . $file ) ) . '</loc>' . ( '' !== $last ? '<lastmod>' . esc_html( $last ) . '</lastmod>' : '' ) . "</sitemap>\n";
	}
	return $x . '</sitemapindex>';
}

/**
 * One sitemap file's XML ('' when the file does not exist).
 *
 * @param string $type Type key.
 * @param string $lang Language.
 * @param int    $n    Page.
 * @return string
 */
function yf_seo_sitemap_urlset_xml( $type, $lang, $n ) {
	$types = yf_seo_sitemap_types();
	if ( ! isset( $types[ $type ] ) || ! in_array( $lang, yf_seo_langs(), true ) ) {
		return '';
	}
	$kind = $types[ $type ]['kind'];
	$imgs = (bool) yf_opt( 'seo.sitemap_images', true );
	$body = '';
	if ( 'post' === $kind ) {
		if ( 'page' === $type && 1 === $n ) {
			$front = 'page' === get_option( 'show_on_front' ) ? get_post( (int) get_option( 'page_on_front' ) ) : null;
			$alts  = array();
			foreach ( yf_seo_langs() as $l ) {
				$alts[ yf_seo_lang_info( $l )['hreflang'] ] = yf_seo_link( $l, 'yf_seo_home_root' );
			}
			$body .= yf_seo_sitemap_url(
				yf_seo_link( $lang, 'yf_seo_home_root' ),
				$front ? (string) get_post_modified_time( 'c', true, $front ) : '',
				$front && $imgs ? yf_seo_sitemap_images( $front ) : array(),
				yf_seo_sitemap_alt_xml( $alts )
			);
		}
		$q = new WP_Query(
			array_merge(
				yf_seo_sitemap_post_args( $type, $lang ),
				array(
					'posts_per_page'         => YF_SEO_SM_PER,
					'paged'                  => $n,
					'update_post_term_cache' => false,
				)
			)
		);
		if ( ! $q->posts && ! ( 'page' === $type && 1 === $n ) ) {
			return '';
		}
		if ( $imgs ) {
			$att = array();
			foreach ( $q->posts as $p ) {
				$att[] = (int) get_post_meta( $p->ID, '_thumbnail_id', true );
				if ( 'product' === $p->post_type ) {
					$att = array_merge( $att, array_map( 'absint', explode( ',', (string) get_post_meta( $p->ID, '_product_image_gallery', true ) ) ) );
				}
			}
			$att = array_values( array_unique( array_filter( $att ) ) );
			if ( $att ) {
				_prime_post_caches( $att, false, true );
			}
		}
		foreach ( $q->posts as $p ) {
			if ( '' !== yf_seo_obj_get( $p, 'canonical', $lang ) ) {
				continue; // Canonicalised to another address.
			}
			$body .= yf_seo_sitemap_url(
				yf_seo_post_url( $p, $lang ),
				(string) get_post_modified_time( 'c', true, $p ),
				$imgs ? yf_seo_sitemap_images( $p ) : array(),
				yf_seo_sitemap_alternates( $p )
			);
		}
	} else {
		$terms = get_terms(
			array_merge(
				yf_seo_sitemap_term_args( $type, $lang ),
				array(
					'number' => YF_SEO_SM_PER,
					'offset' => ( $n - 1 ) * YF_SEO_SM_PER,
				)
			)
		);
		if ( ! is_array( $terms ) || ! $terms ) {
			return '';
		}
		$last = yf_seo_sitemap_term_lastmod( wp_list_pluck( $terms, 'term_taxonomy_id' ) );
		foreach ( $terms as $t ) {
			if ( '' !== yf_seo_obj_get( $t, 'canonical', $lang ) ) {
				continue;
			}
			$img = array();
			if ( $imgs ) {
				$tid = (int) get_term_meta( $t->term_id, 'thumbnail_id', true );
				$u   = $tid ? wp_get_attachment_image_url( $tid, 'full' ) : '';
				$img = $u ? array( $u ) : array();
			}
			$body .= yf_seo_sitemap_url( yf_seo_term_url( $t, $lang ), $last[ (int) $t->term_taxonomy_id ] ?? '', $img, yf_seo_sitemap_alternates( $t ) );
		}
	}
	return '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">' . "\n" . $body . '</urlset>';
}

/**
 * Last change of the newest published item in each term.
 *
 * @param int[] $tt_ids Term taxonomy IDs.
 * @return array<int,string> tt_id => date (c).
 */
function yf_seo_sitemap_term_lastmod( array $tt_ids ) {
	global $wpdb;
	$tt_ids = array_filter( array_map( 'absint', $tt_ids ) );
	if ( ! $tt_ids ) {
		return array();
	}
	$in   = implode( ',', $tt_ids );
	$rows = $wpdb->get_results( "SELECT tr.term_taxonomy_id AS tt, MAX(p.post_modified_gmt) AS m FROM {$wpdb->term_relationships} tr INNER JOIN {$wpdb->posts} p ON p.ID = tr.object_id WHERE p.post_status = 'publish' AND tr.term_taxonomy_id IN ({$in}) GROUP BY tr.term_taxonomy_id" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery -- integers only; cached with the file.
	$out  = array();
	foreach ( (array) $rows as $r ) {
		$out[ (int) $r->tt ] = (string) mysql2date( 'c', $r->m . '+00:00', false );
	}
	return $out;
}

/**
 * The path of this request relative to the site's home ("/sitemap_index.xml").
 *
 * @return string
 */
function yf_seo_request_path() {
	$path = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ), PHP_URL_PATH ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- compared only.
	$home = rtrim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );
	if ( '' !== $home && 0 === strpos( $path, $home ) ) {
		$path = substr( $path, strlen( $home ) );
	}
	return '/' . ltrim( $path, '/' );
}

/**
 * Answers the sitemap addresses.
 */
function yf_seo_sitemap_serve() {
	if ( is_admin() || wp_doing_ajax() || wp_doing_cron() || ! isset( $_SERVER['REQUEST_URI'] ) ) {
		return;
	}
	$path = yf_seo_request_path();
	if ( 0 !== strpos( $path, '/sitemap' ) && '/wp-sitemap.xml' !== $path ) {
		return;
	}
	if ( in_array( $path, array( '/sitemap.xml', '/wp-sitemap.xml', '/sitemap_index.xml/' ), true ) ) {
		wp_safe_redirect( home_url( '/sitemap_index.xml' ), 301, 'Yalla Flora' );
		exit;
	}
	if ( '/sitemap.xsl' === $path ) {
		status_header( 200 );
		header( 'Content-Type: text/xsl; charset=UTF-8' );
		header( 'X-Robots-Tag: noindex', true );
		header( 'Cache-Control: public, max-age=86400' );
		echo yf_seo_sitemap_xsl(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- stylesheet built with escaped values.
		exit;
	}
	$xml = null;
	if ( '/sitemap_index.xml' === $path ) {
		$key = 'sm:index';
	} elseif ( preg_match( '#^/sitemap-([a-z0-9_]+)-([a-z]{2})(?:-([0-9]{1,4}))?\.xml$#', $path, $m ) ) {
		if ( ! isset( yf_seo_sitemap_types()[ $m[1] ] ) || ! in_array( $m[2], yf_seo_langs(), true ) ) {
			return; // Not one of ours: WordPress answers 404 (nothing cached for made-up names).
		}
		$key = 'sm:' . $m[1] . ':' . $m[2] . ':' . max( 1, (int) ( $m[3] ?? 1 ) );
	} else {
		return;
	}
	$sig = yf_seo_ver() . '|' . get_option( 'permalink_structure' ) . '|' . implode( ',', yf_seo_langs() );
	$xml = yf_seo_cache_get( $key, $sig );
	if ( ! is_string( $xml ) ) {
		$xml = 'sm:index' === $key ? yf_seo_sitemap_index_xml() : yf_seo_sitemap_urlset_xml( $m[1], $m[2], max( 1, (int) ( $m[3] ?? 1 ) ) );
		if ( '' !== $xml ) {
			yf_seo_cache_set( $key, $sig, $xml, 12 * HOUR_IN_SECONDS );
		}
	}
	if ( '' === $xml ) {
		return; // WordPress answers 404.
	}
	status_header( 200 );
	header( 'Content-Type: application/xml; charset=UTF-8' );
	header( 'X-Robots-Tag: noindex, follow', true );
	header( 'Cache-Control: public, max-age=1800' );
	echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
	echo '<?xml-stylesheet type="text/xsl" href="' . esc_url( home_url( '/sitemap.xsl' ) ) . '"?>' . "\n";
	echo $xml; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built with esc_url / esc_attr / esc_html.
	exit;
}

/**
 * The XSL stylesheet: the sitemaps as a page in the shop's look.
 *
 * @return string
 */
function yf_seo_sitemap_xsl() {
	$font  = esc_url( yf_asset( 'fonts/fraunces/fraunces-latin-standard-normal.woff2' ) );
	$fonti = esc_url( yf_asset( 'fonts/fraunces/fraunces-latin-standard-italic.woff2' ) );
	$body  = esc_url( yf_asset( 'fonts/dm-sans/dm-sans-latin-wght-normal.woff2' ) );
	$name  = esc_html( yf_seo_site_name( yf_default_lang() ) );
	$t     = array(
		'title'   => esc_html__( 'Sitemap', 'yalla-flora' ),
		'eyebrow' => esc_html__( 'For search engines', 'yalla-flora' ),
		'index'   => esc_html__( 'This index lists every sitemap of the shop: one per kind of page and language. Search engines read it to find each bouquet, category and page.', 'yalla-flora' ),
		'files'   => esc_html__( 'sitemaps', 'yalla-flora' ),
		'urls'    => esc_html__( 'addresses', 'yalla-flora' ),
		'file'    => esc_html__( 'Sitemap', 'yalla-flora' ),
		'address' => esc_html__( 'Address', 'yalla-flora' ),
		'images'  => esc_html__( 'Images', 'yalla-flora' ),
		'langs'   => esc_html__( 'Languages', 'yalla-flora' ),
		'changed' => esc_html__( 'Last change', 'yalla-flora' ),
		'back'    => esc_html__( 'All sitemaps', 'yalla-flora' ),
	);
	$index = esc_url( home_url( '/sitemap_index.xml' ) );
	return <<<XSL
<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml" exclude-result-prefixes="s image xhtml">
<xsl:output method="html" encoding="UTF-8" indent="yes"/>
<xsl:template match="/">
<html>
<head>
<meta charset="UTF-8"/>
<meta name="robots" content="noindex, follow"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>{$t['title']} · {$name}</title>
<style>
@font-face{font-family:"Fraunces";src:url("{$font}") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}
@font-face{font-family:"Fraunces";src:url("{$fonti}") format("woff2");font-weight:100 900;font-style:italic;font-display:swap}
@font-face{font-family:"DM Sans";src:url("{$body}") format("woff2");font-weight:100 1000;font-display:swap}
:root{--paper:#faf6f0;--paper2:#f3ece2;--rose:#8e2c48;--ink:#1f1a17;--ink2:#5b524c;--ink3:#8d847d;--line:rgba(31,26,23,.12);--line2:rgba(31,26,23,.07);--pollen:#c08a4a}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.65 "DM Sans","Helvetica Neue",Arial,sans-serif}
main{max-width:1120px;margin:0 auto;padding:72px clamp(18px,3vw,40px) 96px}
.eyebrow{font-size:11.5px;text-transform:uppercase;letter-spacing:.18em;color:var(--ink3);margin:0 0 18px}
.eyebrow b{color:var(--rose);font-weight:600;margin-inline-end:.6em}
h1{font:300 clamp(2.3rem,1.5rem + 3.2vw,4rem)/1.04 "Fraunces",Georgia,serif;letter-spacing:-.01em;margin:0 0 18px}
h1 em{font-style:italic;color:var(--rose)}
.lead{max-width:62ch;color:var(--ink2);font-size:1.0625rem;margin:0 0 12px}
.count{font-variant-numeric:tabular-nums;color:var(--ink3);font-size:13px;margin:0 0 40px}
.count a{color:var(--rose)}
table{width:100%;border-collapse:collapse}
th{font-size:11.5px;text-transform:uppercase;letter-spacing:.14em;font-weight:500;color:var(--ink3);text-align:start;padding:0 12px 12px 0;border-bottom:1px solid var(--line)}
td{padding:14px 12px 14px 0;border-bottom:1px solid var(--line2);vertical-align:top}
td.n,th.n{text-align:end;white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--ink2)}
a{color:var(--ink);text-decoration:underline;text-decoration-color:transparent;text-underline-offset:.25em;word-break:break-all}
a:hover,a:focus-visible{color:var(--rose);text-decoration-color:currentColor}
tr:hover td{background:var(--paper2)}
.stem{display:block;width:120px;height:24px;color:var(--pollen);margin:0 0 28px}
.foot{margin-top:48px;font-size:13px;color:var(--ink3)}
@media (max-width:700px){td.hide,th.hide{display:none}}
</style>
</head>
<body><main>
<p class="eyebrow"><b>No. 00</b>{$t['eyebrow']}</p>
<h1>{$name} <em>{$t['title']}</em></h1>
<svg class="stem" viewBox="0 0 120 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" aria-hidden="true"><path d="M2 12h116"/><path d="M58 12c-6-8-14-9-20-6 6 2 12 5 20 6z"/><path d="M62 12c6 8 14 9 20 6-6-2-12-5-20-6z"/></svg>
<xsl:choose>
<xsl:when test="s:sitemapindex">
<p class="lead">{$t['index']}</p>
<p class="count"><xsl:value-of select="count(s:sitemapindex/s:sitemap)"/> {$t['files']}</p>
<table><thead><tr><th>{$t['file']}</th><th class="n">{$t['changed']}</th></tr></thead><tbody>
<xsl:for-each select="s:sitemapindex/s:sitemap"><tr><td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td><td class="n"><xsl:value-of select="concat(substring(s:lastmod,1,10),' ',substring(s:lastmod,12,5))"/></td></tr></xsl:for-each>
</tbody></table>
</xsl:when>
<xsl:otherwise>
<p class="count"><xsl:value-of select="count(s:urlset/s:url)"/> {$t['urls']} · <a href="{$index}">{$t['back']}</a></p>
<table><thead><tr><th>{$t['address']}</th><th class="n hide">{$t['images']}</th><th class="n hide">{$t['langs']}</th><th class="n">{$t['changed']}</th></tr></thead><tbody>
<xsl:for-each select="s:urlset/s:url"><tr><td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td><td class="n hide"><xsl:value-of select="count(image:image)"/></td><td class="n hide"><xsl:for-each select="xhtml:link[@hreflang!='x-default']"><xsl:value-of select="@hreflang"/><xsl:if test="position()!=last()"> · </xsl:if></xsl:for-each></td><td class="n"><xsl:value-of select="concat(substring(s:lastmod,1,10),' ',substring(s:lastmod,12,5))"/></td></tr></xsl:for-each>
</tbody></table>
</xsl:otherwise>
</xsl:choose>
<p class="foot">{$name}</p>
</main></body>
</html>
</xsl:template>
</xsl:stylesheet>
XSL;
}

/**
 * Hooks the sitemaps in when the module is in charge.
 */
function yf_seo_sitemap_hooks() {
	if ( ! yf_seo_on() || ! yf_opt( 'seo.sitemap', true ) ) {
		return;
	}
	add_filter( 'wp_sitemaps_enabled', '__return_false' );
	add_action( 'wp_loaded', 'yf_seo_sitemap_serve', 1 );
}
add_action( 'after_setup_theme', 'yf_seo_sitemap_hooks', 20 );
