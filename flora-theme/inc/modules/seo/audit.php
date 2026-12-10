<?php
/**
 * The SEO audit: every published product, page, post and category, in
 * every language, checked for what costs rankings or clicks: missing
 * translations, titles that are cut or duplicated, missing or weak
 * descriptions, thin text, missing photos, prices and alt text, keyphrases
 * not used. Results are kept until the next run; each issue links to the
 * place that fixes it.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The checks: key => [ severity b|w|i, label, advice ].
 *
 * @return array<string,array{0:string,1:string,2:string}>
 */
function yf_seo_audit_checks() {
	return array(
		'no_price'      => array( 'b', __( 'No price', 'yalla-flora' ), __( 'Google can’t show a product without a price in shopping results.', 'yalla-flora' ) ),
		'no_image'      => array( 'b', __( 'No main photo', 'yalla-flora' ), __( 'Add a main photo: it shows in Google Images, shopping results and every share.', 'yalla-flora' ) ),
		'title_dup'     => array( 'b', __( 'Same title as another page', 'yalla-flora' ), __( 'Two pages with one title compete with each other. Make each one say what is different.', 'yalla-flora' ) ),
		'untranslated'  => array( 'w', __( 'Not translated', 'yalla-flora' ), __( 'Without a title in this language the page keeps pointing to the main language and stays out of this language’s search results.', 'yalla-flora' ) ),
		'title_long'    => array( 'w', __( 'Title too long', 'yalla-flora' ), __( 'Google cuts titles after about 60 characters. Put the flower and the occasion first.', 'yalla-flora' ) ),
		'title_short'   => array( 'w', __( 'Title too short', 'yalla-flora' ), __( 'Add the flowers, colour, occasion or city.', 'yalla-flora' ) ),
		'desc_missing'  => array( 'w', __( 'No description of its own', 'yalla-flora' ), __( 'A generic text is used. Write a short description or an SEO description that makes people click.', 'yalla-flora' ) ),
		'desc_short'    => array( 'w', __( 'Description too short', 'yalla-flora' ), __( 'Aim for 120 to 158 characters.', 'yalla-flora' ) ),
		'desc_long'     => array( 'w', __( 'Description too long', 'yalla-flora' ), __( 'Google cuts descriptions after about 158 characters.', 'yalla-flora' ) ),
		'desc_dup'      => array( 'w', __( 'Same description as another page', 'yalla-flora' ), __( 'Write a description of its own.', 'yalla-flora' ) ),
		'thin'          => array( 'w', __( 'Thin text', 'yalla-flora' ), __( 'Describe the stems, colours, size, vase life and the moment it suits.', 'yalla-flora' ) ),
		'alt_missing'   => array( 'w', __( 'Images without alt text', 'yalla-flora' ), __( 'Describe each photo in a few words. Use “Fill alt text” below to start from the product names.', 'yalla-flora' ) ),
		'focus_title'   => array( 'w', __( 'Keyphrase not in the title', 'yalla-flora' ), __( 'Use the focus keyphrase in the SEO title.', 'yalla-flora' ) ),
		'term_desc'     => array( 'w', __( 'Category without text', 'yalla-flora' ), __( 'A few lines about the category help it rank for searches like “birthday flowers Marrakech”.', 'yalla-flora' ) ),
		'focus_missing' => array( 'i', __( 'No focus keyphrase', 'yalla-flora' ), __( 'Choose the search this page should win, then follow the checks in its SEO box.', 'yalla-flora' ) ),
		'noindex'       => array( 'i', __( 'Hidden from search', 'yalla-flora' ), __( 'Set to noindex in its SEO box. Fine if on purpose.', 'yalla-flora' ) ),
	);
}

/**
 * Is a page built with a page builder (its text is not in post_content)?
 *
 * @param WP_Post $post Post.
 * @return bool
 */
function yf_seo_uses_builder( $post ) {
	return '' !== (string) get_post_meta( $post->ID, '_yalla_editor_data', true )
		|| 'builder' === get_post_meta( $post->ID, '_elementor_edit_mode', true );
}

/**
 * Runs the audit.
 *
 * @return array{time:int,units:int,bad:int,items:int,issues:array}
 */
function yf_seo_audit_run() {
	$types  = array_values( array_filter( array( 'product', 'page', 'post' ), 'post_type_exists' ) );
	$langs  = yf_seo_langs();
	$main   = yf_default_lang();
	$skip   = yf_seo_private_pages();
	$issues = array();
	$units  = 0;
	$bad    = array();
	$titles = array();
	$descs  = array();
	$add    = function ( $kind, $id, $lang, $check, $note = '' ) use ( &$issues, &$bad ) {
		$sev      = yf_seo_audit_checks()[ $check ][0];
		$issues[] = array(
			'k'     => $kind,
			'id'    => (int) $id,
			'lang'  => (string) $lang,
			'check' => $check,
			'sev'   => $sev,
			'note'  => (string) $note,
		);
		if ( 'i' !== $sev ) {
			$bad[ $kind . $id . ':' . $lang ] = true;
		}
	};

	$posts = get_posts(
		array(
			'post_type'        => $types,
			'post_status'      => 'publish',
			'numberposts'      => 1500,
			'orderby'          => 'modified',
			'order'            => 'DESC',
			'suppress_filters' => true,
			'has_password'     => false,
		)
	);
	$att = array();
	foreach ( $posts as $p ) {
		$att[] = (int) get_post_meta( $p->ID, '_thumbnail_id', true );
		if ( 'product' === $p->post_type ) {
			$att = array_merge( $att, array_map( 'absint', explode( ',', (string) get_post_meta( $p->ID, '_product_image_gallery', true ) ) ) );
		}
	}
	$att = array_values( array_unique( array_filter( $att ) ) );
	if ( $att ) {
		_prime_post_caches( $att, false, true );
	}

	foreach ( $posts as $p ) {
		if ( in_array( (int) $p->ID, $skip, true ) ) {
			continue;
		}
		$s = yf_seo_subject( $p );
		if ( yf_seo_obj_flag( $p, 'noindex', $main ) ) {
			$add( 'p', $p->ID, $main, 'noindex' );
			continue;
		}
		$imgs = yf_seo_post_images( $p );
		if ( 'product' === $p->post_type ) {
			$product = function_exists( 'wc_get_product' ) ? wc_get_product( $p->ID ) : null;
			if ( $product && '' === (string) $product->get_price() && ! $product->is_type( array( 'grouped', 'external' ) ) ) {
				$add( 'p', $p->ID, '', 'no_price' );
			}
			if ( ! $imgs['featured'] ) {
				$add( 'p', $p->ID, '', 'no_image' );
			}
		} elseif ( 'post' === $p->post_type && ! $imgs['featured'] ) {
			$add( 'p', $p->ID, '', 'no_image' );
		}
		if ( $imgs['missing'] ) {
			$add( 'p', $p->ID, '', 'alt_missing', (string) count( $imgs['missing'] ) );
		}
		$builder = yf_seo_uses_builder( $p ) || 'front' === $s['type'] || 'shop' === $s['type'];
		foreach ( $langs as $lang ) {
			if ( ! yf_seo_translated( $p, $lang ) ) {
				$add( 'p', $p->ID, $lang, 'untranslated' );
				continue;
			}
			if ( $lang !== $main && yf_seo_obj_flag( $p, 'noindex', $lang ) ) {
				continue;
			}
			++$units;
			$title = yf_seo_title_of( $s, $lang );
			$len   = mb_strlen( $title );
			if ( $len > 65 ) {
				$add( 'p', $p->ID, $lang, 'title_long', (string) $len );
			} elseif ( $len < 25 ) {
				$add( 'p', $p->ID, $lang, 'title_short', (string) $len );
			}
			$titles[ $lang ][ yf_seo_norm( $title ) ][] = array( 'p', $p->ID, $title );
			$own  = yf_seo_get( $p->ID, 'desc', $lang );
			$desc = yf_seo_desc_of( $s, $lang );
			if ( '' === $own ) {
				$src = yf_seo_plain( yf_seo_post_text( $p, 'excerpt', $lang, false ) );
				if ( '' === $src && ( 'product' === $p->post_type || $builder || '' === yf_seo_plain( yf_seo_post_text( $p, 'content', $lang, false ) ) ) && 'front' !== $s['type'] ) {
					$add( 'p', $p->ID, $lang, 'desc_missing' );
				}
			} else {
				$dl = mb_strlen( $own );
				if ( $dl < 70 ) {
					$add( 'p', $p->ID, $lang, 'desc_short', (string) $dl );
				} elseif ( $dl > 165 ) {
					$add( 'p', $p->ID, $lang, 'desc_long', (string) $dl );
				}
			}
			if ( '' !== $desc ) {
				$descs[ $lang ][ yf_seo_norm( $desc ) ][] = array( 'p', $p->ID, $desc );
			}
			if ( ! $builder ) {
				$text  = 'product' === $p->post_type ? yf_seo_post_text( $p, 'excerpt', $lang ) . ' ' . yf_seo_post_text( $p, 'content', $lang ) : yf_seo_post_text( $p, 'content', $lang );
				$words = yf_seo_words( $text );
				if ( $words < yf_seo_min_words( $s['type'] ) ) {
					$add( 'p', $p->ID, $lang, 'thin', (string) $words );
				}
			}
			$focus = yf_seo_get( $p->ID, 'focus', $lang );
			if ( '' === $focus ) {
				if ( in_array( $p->post_type, array( 'product', 'post' ), true ) ) {
					$add( 'p', $p->ID, $lang, 'focus_missing' );
				}
			} elseif ( false === mb_strpos( yf_seo_norm( $title ), yf_seo_norm( $focus ) ) ) {
				$add( 'p', $p->ID, $lang, 'focus_title', $focus );
			}
		}
	}

	$taxes = array_values( array_filter( array( 'product_cat', 'category' ), 'taxonomy_exists' ) );
	$terms = $taxes ? get_terms(
		array(
			'taxonomy'   => $taxes,
			'hide_empty' => true,
			'number'     => 500,
		)
	) : array();
	foreach ( is_array( $terms ) ? $terms : array() as $t ) {
		if ( 'uncategorized' === $t->slug || (int) get_option( 'default_product_cat' ) === (int) $t->term_id ) {
			continue;
		}
		if ( yf_seo_obj_flag( $t, 'noindex', $main ) ) {
			continue;
		}
		$s = yf_seo_subject( $t );
		foreach ( $langs as $lang ) {
			if ( ! yf_seo_translated( $t, $lang ) ) {
				$add( 't', $t->term_id, $lang, 'untranslated' );
				continue;
			}
			++$units;
			$title = yf_seo_title_of( $s, $lang );
			$len   = mb_strlen( $title );
			if ( $len > 65 ) {
				$add( 't', $t->term_id, $lang, 'title_long', (string) $len );
			}
			$titles[ $lang ][ yf_seo_norm( $title ) ][] = array( 't', $t->term_id, $title );
			if ( 'product_cat' === $t->taxonomy && yf_seo_words( yf_seo_term_text( $t, 'description', $lang, false ) ) < 25 ) {
				$add( 't', $t->term_id, $lang, 'term_desc' );
			}
			$own = yf_seo_get_term( $t->term_id, 'desc', $lang );
			if ( '' !== $own && mb_strlen( $own ) > 165 ) {
				$add( 't', $t->term_id, $lang, 'desc_long', (string) mb_strlen( $own ) );
			}
		}
	}

	foreach ( array( 'title_dup' => $titles, 'desc_dup' => $descs ) as $check => $groups ) {
		foreach ( $groups as $lang => $by ) {
			foreach ( $by as $norm => $list ) {
				if ( '' === $norm || count( $list ) < 2 ) {
					continue;
				}
				foreach ( $list as $i => $it ) {
					$others = array();
					foreach ( $list as $j => $o ) {
						if ( $j !== $i ) {
							$others[] = 'p' === $o[0] ? get_the_title( $o[1] ) : ( get_term( $o[1] ) instanceof WP_Term ? get_term( $o[1] )->name : '' );
						}
					}
					$add( $it[0], $it[1], $lang, $check, implode( ', ', array_slice( array_filter( $others ), 0, 3 ) ) );
				}
			}
		}
	}

	$result = array(
		'time'   => time(),
		'units'  => $units,
		'bad'    => count( $bad ),
		'items'  => count( $posts ) + ( is_array( $terms ) ? count( $terms ) : 0 ),
		'issues' => $issues,
	);
	update_option( 'yf_seo_audit', $result, false );
	return $result;
}

/**
 * Site-wide checks: [ ok, label, fix address ].
 *
 * @return array<int,array{0:bool,1:string,2:string}>
 */
function yf_seo_site_checks() {
	$tagline = (string) get_bloginfo( 'description' );
	$type    = (string) yf_opt( 'seo.org_type', 'Florist' );
	$local   = 'Organization' !== $type;
	$social  = 0;
	foreach ( array_keys( function_exists( 'yf_social_networks' ) ? yf_social_networks() : array() ) as $k ) {
		if ( '' !== trim( (string) yf_opt( 'social.' . $k, '' ) ) ) {
			++$social;
		}
	}
	$checks = array(
		array( yf_seo_public(), __( 'Search engines are allowed (Settings › Reading)', 'yalla-flora' ), admin_url( 'options-reading.php' ) ),
		array( '' !== (string) get_option( 'permalink_structure' ), __( 'Readable addresses (permalinks)', 'yalla-flora' ), admin_url( 'options-permalink.php' ) ),
		array( 0 === strpos( home_url(), 'https://' ), __( 'The site runs on HTTPS', 'yalla-flora' ), admin_url( 'options-general.php' ) ),
		array( '' === yf_seo_other_plugin(), __( 'No other SEO plugin doubles the tags', 'yalla-flora' ), admin_url( 'plugins.php' ) ),
		array( ! yf_seo_robots_file_exists(), __( 'robots.txt is served by the theme', 'yalla-flora' ), yf_admin_url( 'seo', array( 'tab' => 'robots' ) ) ),
		array( (bool) yf_opt( 'seo.sitemap', true ), __( 'XML sitemaps are on', 'yalla-flora' ), yf_admin_url( 'seo', array( 'tab' => 'sitemaps' ) ) ),
		array( '' !== trim( $tagline ) && 'Just another WordPress site' !== $tagline, __( 'The site has a tagline of its own', 'yalla-flora' ), yf_admin_url( 'general' ) ),
		array( (bool) yf_seo_logo_id(), __( 'Logo for Google', 'yalla-flora' ), yf_admin_url( 'seo', array( 'tab' => 'business' ) ) ),
		array( '' !== yf_seo_phone(), __( 'Phone number', 'yalla-flora' ), yf_admin_url( 'seo', array( 'tab' => 'business' ) ) ),
	);
	if ( $local ) {
		$street   = trim( (string) yf_opt( 'seo.org_street', '' ) . (string) yf_opt( 'store.address', '' ) );
		$checks[] = array( '' !== $street, __( 'Street address', 'yalla-flora' ), yf_admin_url( 'seo', array( 'tab' => 'business' ) ) );
		$checks[] = array( is_numeric( yf_opt( 'seo.org_lat', '' ) ) && is_numeric( yf_opt( 'seo.org_lng', '' ) ), __( 'Map position (latitude, longitude)', 'yalla-flora' ), yf_admin_url( 'seo', array( 'tab' => 'business' ) ) );
		$checks[] = array( (bool) yf_opt( 'seo.org_hours', array() ), __( 'Opening hours', 'yalla-flora' ), yf_admin_url( 'seo', array( 'tab' => 'business' ) ) );
	}
	$checks[] = array( $social > 0 || '' !== trim( (string) yf_opt( 'seo.same_as', '' ) ), __( 'Social profiles linked', 'yalla-flora' ), yf_admin_url( 'general', array( 'tab' => 'social' ) ) );
	$checks[] = array( '' !== yf_seo_verify_code( (string) yf_opt( 'seo.verify_google', '' ) ), __( 'Google Search Console verified', 'yalla-flora' ), yf_admin_url( 'seo', array( 'tab' => 'verify' ) ) );
	$checks[] = array( (bool) yf_opt( 'seo.indexnow', true ), __( 'IndexNow tells Bing about changes', 'yalla-flora' ), yf_admin_url( 'seo', array( 'tab' => 'sitemaps' ) ) );
	if ( yf_wc() && function_exists( 'wc_get_page_id' ) ) {
		$checks[] = array( wc_get_page_id( 'shop' ) > 0, __( 'Shop page is set', 'yalla-flora' ), admin_url( 'admin.php?page=wc-settings&tab=products' ) );
	}
	return $checks;
}

/**
 * Fills empty SEO descriptions from short descriptions and excerpts.
 *
 * @param string[] $types Post types.
 * @param string[] $langs Languages.
 * @param int      $max   Most posts.
 * @return int Descriptions written.
 */
function yf_seo_fill_descriptions( array $types, array $langs, $max = 1000 ) {
	$types = array_values( array_intersect( $types, array( 'product', 'page', 'post' ) ) );
	$langs = array_values( array_intersect( $langs, yf_seo_langs() ) );
	if ( ! $types || ! $langs ) {
		return 0;
	}
	$n     = 0;
	$posts = get_posts(
		array(
			'post_type'        => $types,
			'post_status'      => 'publish',
			'numberposts'      => $max,
			'suppress_filters' => true,
		)
	);
	foreach ( $posts as $p ) {
		foreach ( $langs as $lang ) {
			if ( '' !== yf_seo_get( $p->ID, 'desc', $lang ) || ! yf_seo_translated( $p, $lang ) ) {
				continue;
			}
			$src = yf_seo_plain( yf_seo_post_text( $p, 'excerpt', $lang, false ) );
			if ( mb_strlen( $src ) < 50 ) {
				continue;
			}
			update_post_meta( $p->ID, yf_seo_meta_key( 'desc', $lang ), yf_seo_cut( $src, 156 ) );
			++$n;
		}
	}
	yf_seo_bump();
	return $n;
}

/**
 * Fills empty alt texts of product and post images with the name of what they show.
 *
 * @return int Images changed.
 */
function yf_seo_fill_alts() {
	$n     = 0;
	$posts = get_posts(
		array(
			'post_type'        => array_values( array_filter( array( 'product', 'post', 'page' ), 'post_type_exists' ) ),
			'post_status'      => 'publish',
			'numberposts'      => 2000,
			'suppress_filters' => true,
		)
	);
	foreach ( $posts as $p ) {
		$imgs = yf_seo_post_images( $p );
		foreach ( $imgs['missing'] as $id ) {
			if ( '' === trim( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) ) && '' !== trim( $p->post_title ) ) {
				update_post_meta( $id, '_wp_attachment_image_alt', sanitize_text_field( $p->post_title ) );
				++$n;
			}
		}
	}
	return $n;
}
