<?php
/**
 * Translated content, stored on the same object:
 *   posts, pages, products: _yf_tr_<lang>_title|excerpt|content|slug|page
 *   terms:                  _yf_tr_<lang>_name|description|slug
 *   menu items:             _yf_tr_<lang>_title
 * and the filters that show it to visitors.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Turns the content filters off for a moment (to read originals).
 *
 * @param bool|null $set True to pause, false to resume, null to read.
 * @return bool Paused?
 */
function yf_i18n_raw( $set = null ) {
	static $depth = 0;
	if ( true === $set ) {
		++$depth;
	} elseif ( false === $set && $depth > 0 ) {
		--$depth;
	}
	return $depth > 0;
}

/**
 * Do the content filters translate now? (Visitor in another language than
 * the main one, or an email being written in a customer's language.)
 *
 * @return bool
 */
function yf_i18n_translating() {
	if ( yf_i18n_raw() || yf_lang() === yf_default_lang() ) {
		return false;
	}
	return yf_i18n_scope() || yf_i18n_switched();
}

/**
 * Post fields that can be translated.
 *
 * @return string[]
 */
function yf_i18n_post_fields() {
	return array( 'title', 'excerpt', 'content', 'slug', 'page' );
}

/**
 * A post's field in a language.
 *
 * @param int         $post_id  Post, page or product.
 * @param string      $field    title|excerpt|content|slug|page.
 * @param string|null $lang     Language; current when null.
 * @param bool        $fallback Fall back to the original (main-language) value.
 * @return string|int Text ('' when nothing), or a page ID for "page".
 */
function yf_tr_post( $post_id, $field, $lang = null, $fallback = true ) {
	$post_id = (int) $post_id;
	$lang    = null === $lang ? yf_lang() : (string) $lang;
	if ( $lang !== yf_default_lang() && isset( yf_all_langs()[ $lang ] ) && in_array( $field, yf_i18n_post_fields(), true ) ) {
		$v = get_post_meta( $post_id, '_yf_tr_' . $lang . '_' . $field, true );
		if ( '' !== (string) $v ) {
			return 'page' === $field ? (int) $v : (string) $v;
		}
	}
	if ( 'page' === $field ) {
		return 0;
	}
	if ( ! $fallback ) {
		return '';
	}
	$p = get_post( $post_id );
	if ( ! $p ) {
		return '';
	}
	$map = array(
		'title'   => 'post_title',
		'excerpt' => 'post_excerpt',
		'content' => 'post_content',
		'slug'    => 'post_name',
	);
	return isset( $map[ $field ] ) ? (string) $p->{$map[ $field ]} : '';
}

/**
 * A term's field in a language.
 *
 * @param int         $term_id  Term.
 * @param string      $field    name|description|slug.
 * @param string|null $lang     Language; current when null.
 * @param bool        $fallback Fall back to the original value.
 * @return string
 */
function yf_tr_term( $term_id, $field, $lang = null, $fallback = true ) {
	$term_id = (int) $term_id;
	$lang    = null === $lang ? yf_lang() : (string) $lang;
	if ( $lang !== yf_default_lang() && isset( yf_all_langs()[ $lang ] ) && in_array( $field, array( 'name', 'description', 'slug' ), true ) ) {
		$v = (string) get_term_meta( $term_id, '_yf_tr_' . $lang . '_' . $field, true );
		if ( '' !== $v ) {
			return $v;
		}
	}
	if ( ! $fallback ) {
		return '';
	}
	yf_i18n_raw( true );
	$t = get_term( $term_id );
	yf_i18n_raw( false );
	return $t instanceof WP_Term && isset( $t->{$field} ) ? (string) $t->{$field} : '';
}

/**
 * The translated value of a post field for the current language ('' when none).
 *
 * @param int    $post_id Post.
 * @param string $field   Field.
 * @return string
 */
function yf_i18n_post_value( $post_id, $field ) {
	return yf_i18n_translating() && $post_id ? (string) yf_tr_post( (int) $post_id, $field, null, false ) : '';
}

/* -------------------------------------------------------------- posts */

/**
 * Titles (posts, pages, products, menu items).
 *
 * @param string $title Title.
 * @param int    $id    Post.
 * @return string
 */
function yf_i18n_the_title( $title, $id = 0 ) {
	if ( ! $id || ! yf_i18n_translating() ) {
		return $title;
	}
	$swap = yf_i18n_swapped();
	if ( $swap && (int) $id === $swap[1] ) {
		$id = $swap[0]; // A builder page standing in for the original shows the original's title.
	}
	$tr = yf_i18n_post_value( $id, 'title' );
	if ( '' === $tr ) {
		return $title;
	}
	$orig = (string) get_post_field( 'post_title', $id, 'raw' );
	if ( '' !== $orig && false !== strpos( (string) $title, $orig ) ) {
		return str_replace( $orig, $tr, (string) $title ); // Keeps "Private: " and similar.
	}
	return (string) $title === '' || (string) $title === $orig ? $tr : $title;
}
add_filter( 'the_title', 'yf_i18n_the_title', 1, 2 );

/**
 * single_post_title().
 *
 * @param string  $title Title.
 * @param WP_Post $post  Post.
 * @return string
 */
function yf_i18n_single_post_title( $title, $post = null ) {
	return $post instanceof WP_Post ? yf_i18n_the_title( $title, $post->ID ) : $title;
}
add_filter( 'single_post_title', 'yf_i18n_single_post_title', 1, 2 );

/**
 * Content: the translated content replaces the post's pages before WordPress
 * splits "more" and <!--nextpage-->, so the_content(), excerpts and the
 * WooCommerce description tab all read it.
 *
 * @param string[] $pages Pages of content.
 * @param WP_Post  $post  Post.
 * @return string[]
 */
function yf_i18n_content_pagination( $pages, $post ) {
	if ( ! $post instanceof WP_Post ) {
		return $pages;
	}
	$tr = yf_i18n_post_value( $post->ID, 'content' );
	if ( '' === $tr ) {
		return $pages;
	}
	if ( false === strpos( $tr, '<!--nextpage-->' ) ) {
		return array( $tr );
	}
	$tr = str_replace( array( "\n<!--nextpage-->\n", "\n<!--nextpage-->", "<!--nextpage-->\n" ), '<!--nextpage-->', $tr );
	$tr = str_replace( array( '<!-- wp:nextpage -->', '<!-- /wp:nextpage -->' ), '', $tr );
	if ( 0 === strpos( $tr, '<!--nextpage-->' ) ) {
		$tr = substr( $tr, 15 );
	}
	return explode( '<!--nextpage-->', $tr );
}
add_filter( 'content_pagination', 'yf_i18n_content_pagination', 5, 2 );

/**
 * Excerpts. With no translated excerpt but a translated content, WordPress
 * makes the excerpt from the translated content.
 *
 * @param string       $excerpt Excerpt.
 * @param WP_Post|null $post    Post.
 * @return string
 */
function yf_i18n_get_the_excerpt( $excerpt, $post = null ) {
	$post = get_post( $post );
	if ( ! $post || ! yf_i18n_translating() ) {
		return $excerpt;
	}
	$tr = yf_i18n_post_value( $post->ID, 'excerpt' );
	if ( '' !== $tr ) {
		return $tr;
	}
	if ( '' !== (string) $excerpt && (string) $excerpt === (string) $post->post_excerpt && '' !== yf_i18n_post_value( $post->ID, 'content' ) ) {
		return ''; // wp_trim_excerpt() then builds one from the translated content.
	}
	return $excerpt;
}
add_filter( 'get_the_excerpt', 'yf_i18n_get_the_excerpt', 5, 2 );

/**
 * WooCommerce product short description (template reads $post->post_excerpt).
 *
 * @param string $excerpt Short description.
 * @return string
 */
function yf_i18n_wc_short_description( $excerpt ) {
	$post = get_post();
	if ( ! $post ) {
		return $excerpt;
	}
	$tr = yf_i18n_post_value( $post->ID, 'excerpt' );
	return '' !== $tr ? $tr : $excerpt;
}
add_filter( 'woocommerce_short_description', 'yf_i18n_wc_short_description', 1 );

/**
 * Product name.
 *
 * @param string     $name    Name.
 * @param WC_Product $product Product.
 * @return string
 */
function yf_i18n_wc_product_name( $name, $product ) {
	if ( ! is_object( $product ) || ! yf_i18n_translating() ) {
		return $name;
	}
	$tr = yf_i18n_post_value( $product->get_id(), 'title' );
	return '' !== $tr ? $tr : $name;
}
add_filter( 'woocommerce_product_get_name', 'yf_i18n_wc_product_name', 5, 2 );

/**
 * Variation name ("Bouquet - Large"): the parent's part is translated.
 *
 * @param string               $name      Name.
 * @param WC_Product_Variation $variation Variation.
 * @return string
 */
function yf_i18n_wc_variation_name( $name, $variation ) {
	if ( ! is_object( $variation ) || ! yf_i18n_translating() ) {
		return $name;
	}
	$parent = (int) $variation->get_parent_id();
	$tr     = yf_i18n_post_value( $parent, 'title' );
	$orig   = (string) get_post_field( 'post_title', $parent, 'raw' );
	return '' !== $tr && '' !== $orig ? str_replace( $orig, $tr, (string) $name ) : $name;
}
add_filter( 'woocommerce_product_variation_get_name', 'yf_i18n_wc_variation_name', 5, 2 );

/**
 * Product short description.
 *
 * @param string     $value   Value.
 * @param WC_Product $product Product.
 * @return string
 */
function yf_i18n_wc_product_short( $value, $product ) {
	$tr = is_object( $product ) ? yf_i18n_post_value( $product->get_id(), 'excerpt' ) : '';
	return '' !== $tr ? $tr : $value;
}
add_filter( 'woocommerce_product_get_short_description', 'yf_i18n_wc_product_short', 5, 2 );

/**
 * Product description.
 *
 * @param string     $value   Value.
 * @param WC_Product $product Product.
 * @return string
 */
function yf_i18n_wc_product_description( $value, $product ) {
	$tr = is_object( $product ) ? yf_i18n_post_value( $product->get_id(), 'content' ) : '';
	return '' !== $tr ? $tr : $value;
}
add_filter( 'woocommerce_product_get_description', 'yf_i18n_wc_product_description', 5, 2 );

/**
 * A search over the translations of the visitor's language, as SQL: every
 * word has to be there, in any order, as in WordPress's own search.
 *
 * @param string[] $words  Words.
 * @param string[] $fields Fields to look in: title, excerpt, content.
 * @return string SQL; '' when there is no word to look for.
 */
function yf_i18n_search_sql( array $words, array $fields ) {
	global $wpdb;
	$keys = array();
	foreach ( $fields as $field ) {
		$keys[] = '_yf_tr_' . yf_lang() . '_' . $field;
	}
	$in  = implode( ',', array_fill( 0, count( $keys ), '%s' ) );
	$all = array();
	foreach ( array_slice( $words, 0, 8 ) as $word ) {
		$word = trim( (string) $word );
		if ( '' === $word || '-' === $word[0] ) { // "-rose" leaves roses out: WordPress's part of the search does that.
			continue;
		}
		// phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.PreparedSQLPlaceholders -- $in holds one %s for each key.
		$all[] = $wpdb->prepare( "EXISTS (SELECT 1 FROM {$wpdb->postmeta} yftr WHERE yftr.post_id = {$wpdb->posts}.ID AND yftr.meta_key IN ($in) AND yftr.meta_value LIKE %s)", array_merge( $keys, array( '%' . $wpdb->esc_like( $word ) . '%' ) ) );
	}
	return $all ? '( ' . implode( ' AND ', $all ) . ' )' : '';
}

/**
 * Search also looks in the translations of the visitor's language.
 *
 * @param string   $search SQL.
 * @param WP_Query $q      Query.
 * @return string
 */
function yf_i18n_posts_search( $search, $q ) {
	if ( '' === $search || ! $q->is_search() || ! yf_i18n_translating() ) {
		return $search;
	}
	$words = $q->get( 'search_terms' );
	$tr    = yf_i18n_search_sql( is_array( $words ) && $words ? $words : array( (string) $q->get( 's' ) ), array( 'title', 'excerpt', 'content' ) );
	return '' === $tr ? $search : ' AND ( ( 1=1 ' . $search . ' ) OR ' . $tr . ' ) ';
}
add_filter( 'posts_search', 'yf_i18n_posts_search', 20, 2 );

/**
 * The suggestions shown while a visitor types come from WooCommerce's Store
 * API, which compares the search with the name in the shop's main language
 * only. The translated name counts too.
 *
 * @param array    $clauses SQL clauses.
 * @param WP_Query $q       Query.
 * @return array
 */
function yf_i18n_store_search( $clauses, $q ) {
	$s = (string) $q->get( 'search' );
	if ( '' === trim( $s ) || empty( $clauses['where'] ) || ! yf_i18n_translating() ) {
		return $clauses;
	}
	global $wpdb;
	$name = $wpdb->prepare( "{$wpdb->posts}.post_title LIKE %s", '%' . $wpdb->esc_like( $s ) . '%' );
	$tr   = yf_i18n_search_sql( (array) preg_split( '/\s+/u', trim( $s ), -1, PREG_SPLIT_NO_EMPTY ), array( 'title' ) );
	if ( '' !== $tr ) {
		$clauses['where'] = str_replace( $name, '( ' . $name . ' OR ' . $tr . ' )', $clauses['where'] );
	}
	return $clauses;
}
add_filter( 'posts_clauses', 'yf_i18n_store_search', 20, 2 );

/* -------------------------------------------------------------- terms */

/**
 * Term names and descriptions.
 *
 * @param WP_Term|mixed $term     Term.
 * @param string        $taxonomy Taxonomy.
 * @return WP_Term|mixed
 */
function yf_i18n_get_term( $term, $taxonomy = '' ) {
	if ( ! $term instanceof WP_Term || ! yf_i18n_translating() || 'nav_menu' === $term->taxonomy ) {
		return $term;
	}
	$lang = yf_lang();
	$name = (string) get_term_meta( $term->term_id, '_yf_tr_' . $lang . '_name', true );
	if ( '' !== $name ) {
		$term->name = $name;
	}
	$desc = (string) get_term_meta( $term->term_id, '_yf_tr_' . $lang . '_description', true );
	if ( '' !== $desc ) {
		$term->description = $desc;
	}
	return $term;
}
add_filter( 'get_term', 'yf_i18n_get_term', 5, 2 );

/**
 * get_terms() with fields "id=>name".
 *
 * @param array $terms      Terms.
 * @param array $taxonomies Taxonomies.
 * @param array $args       Arguments.
 * @return array
 */
function yf_i18n_get_terms( $terms, $taxonomies, $args ) {
	if ( ! is_array( $terms ) || ! yf_i18n_translating() || empty( $args['fields'] ) || 'id=>name' !== $args['fields'] ) {
		return $terms;
	}
	foreach ( $terms as $id => $name ) {
		$tr = (string) get_term_meta( (int) $id, '_yf_tr_' . yf_lang() . '_name', true );
		if ( '' !== $tr ) {
			$terms[ $id ] = $tr;
		}
	}
	return $terms;
}
add_filter( 'get_terms', 'yf_i18n_get_terms', 5, 3 );

/* -------------------------------------------------------------- menus */

/**
 * Menu items: the per-language label, and internal custom links in the
 * visitor's language.
 *
 * @param array $items Items.
 * @return array
 */
function yf_i18n_menu_items( $items ) {
	if ( ! is_array( $items ) || ! yf_i18n_scope() ) {
		return $items;
	}
	$lang = yf_lang();
	foreach ( $items as $item ) {
		if ( ! is_object( $item ) ) {
			continue;
		}
		if ( yf_i18n_translating() ) {
			$t = (string) get_post_meta( $item->ID, '_yf_tr_' . $lang . '_title', true );
			if ( '' !== $t ) {
				$item->title = $t;
			}
		}
		if ( 'custom' === $item->type && $lang !== yf_default_lang() && ! empty( $item->url ) && preg_match( '#^(?:https?:)?//|^/#i', $item->url ) && '' !== yf_i18n_lang_of_url( $item->url ) && yf_i18n_lang_of_url( $item->url ) === yf_default_lang() ) {
			$item->url = yf_url( $item->url, $lang );
		}
	}
	return $items;
}
add_filter( 'wp_get_nav_menu_items', 'yf_i18n_menu_items', 20 );

/* --------------------------------------------------- builder page per language */

/**
 * The [original id, linked id] pair when a builder page stands in for the
 * page asked for, else null.
 *
 * @param array|null $set Internal.
 * @return array{0:int,1:int}|null
 */
function yf_i18n_swapped( $set = null ) {
	static $swap = null;
	if ( null !== $set ) {
		$swap = $set;
	}
	return $swap;
}

/**
 * The object the visitor asked for (the original page when a builder page
 * stands in for it). For hreflang, canonical and the switcher.
 *
 * @return WP_Post|WP_Term|WP_Post_Type|WP_User|null
 */
function yf_i18n_original_object() {
	$swap = yf_i18n_swapped();
	return $swap ? get_post( $swap[0] ) : get_queried_object();
}

/**
 * A page with a builder layout for this language (_yf_tr_<lang>_page):
 * that page becomes the queried object, the address stays the same.
 * WooCommerce's cart, checkout and account pages are never swapped.
 */
function yf_i18n_swap_builder_page() {
	if ( ! yf_i18n_translating() || ! is_page() || is_preview() ) {
		return;
	}
	global $wp_query, $post;
	$orig = get_queried_object();
	if ( ! $orig instanceof WP_Post ) {
		return;
	}
	if ( function_exists( 'wc_get_page_id' ) && in_array( (int) $orig->ID, array_map( 'wc_get_page_id', array( 'cart', 'checkout', 'myaccount', 'shop' ) ), true ) ) {
		return;
	}
	$linked_id = (int) yf_tr_post( $orig->ID, 'page', null, false );
	$linked    = $linked_id && $linked_id !== (int) $orig->ID ? get_post( $linked_id ) : null;
	if ( ! $linked || 'page' !== $linked->post_type || ! in_array( $linked->post_status, array( 'publish', 'private' ), true ) || ( 'private' === $linked->post_status && ! current_user_can( 'read_post', $linked->ID ) ) ) {
		return;
	}
	yf_i18n_swapped( array( (int) $orig->ID, (int) $linked->ID ) );
	$wp_query->posts             = array( $linked );
	$wp_query->post              = $linked;
	$wp_query->post_count        = 1;
	$wp_query->queried_object    = $linked;
	$wp_query->queried_object_id = (int) $linked->ID;
	$post                        = $linked; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the builder page stands in for the one asked for.
	setup_postdata( $linked );
	if ( (int) get_option( 'page_on_front' ) === (int) $orig->ID ) {
		add_filter( 'option_page_on_front', 'yf_i18n_front_page_id' );
	}
}
add_action( 'template_redirect', 'yf_i18n_swap_builder_page', 5 );

/**
 * While a builder page stands in for the front page, it is the front page.
 *
 * @param int $id Page id.
 * @return int
 */
function yf_i18n_front_page_id( $id ) {
	$swap = yf_i18n_swapped();
	return $swap && (int) $id === $swap[0] ? $swap[1] : $id;
}

/**
 * Links to the stand-in builder page point at the original page's address.
 *
 * @param string $link    Link.
 * @param int    $post_id Page.
 * @return string
 */
function yf_i18n_swapped_page_link( $link, $post_id ) {
	$swap = yf_i18n_swapped();
	if ( ! $swap || (int) $post_id !== $swap[1] ) {
		return $link;
	}
	remove_filter( 'page_link', 'yf_i18n_swapped_page_link', 20 );
	$front = has_filter( 'option_page_on_front', 'yf_i18n_front_page_id' );
	if ( $front ) {
		remove_filter( 'option_page_on_front', 'yf_i18n_front_page_id' );
	}
	$link = get_permalink( $swap[0] );
	if ( $front ) {
		add_filter( 'option_page_on_front', 'yf_i18n_front_page_id' );
	}
	add_filter( 'page_link', 'yf_i18n_swapped_page_link', 20, 2 );
	return (string) $link;
}
add_filter( 'page_link', 'yf_i18n_swapped_page_link', 20, 2 );
