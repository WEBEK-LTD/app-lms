<?php
/**
 * Helpers for the base templates: builder detection, title band, post meta,
 * reading time, related posts, pagination, comments, search query, title
 * accents.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Was this page built with Elementor or the Yalla Editor?
 *
 * @param int $post_id Post.
 * @return bool
 */
function yf_layout_has_builder( $post_id ) {
	$post_id = (int) $post_id;
	if ( ! $post_id ) {
		return false;
	}
	if ( function_exists( 'yalla_editor_shows' ) && yalla_editor_shows( $post_id ) ) {
		return true;
	}
	if ( did_action( 'elementor/loaded' ) && class_exists( '\Elementor\Plugin' ) && isset( \Elementor\Plugin::$instance->documents ) ) {
		$doc = \Elementor\Plugin::$instance->documents->get( $post_id );
		if ( $doc && $doc->is_built_with_elementor() ) {
			return true;
		}
	}
	return false;
}

/**
 * Titles typed with an {accent} keep the braces only where the theme sets
 * the accent itself; everywhere else they are removed.
 *
 * @param string $title Title.
 * @return string
 */
function yf_layout_strip_braces( $title ) {
	return false === strpos( (string) $title, '{' ) ? $title : str_replace( array( '{', '}' ), '', (string) $title );
}
add_filter( 'the_title', 'yf_layout_strip_braces', 99 );
add_filter( 'single_post_title', 'yf_layout_strip_braces', 99 );
add_filter( 'single_term_title', 'yf_layout_strip_braces', 99 );

/**
 * Document title parts without braces.
 *
 * @param array $parts Parts.
 * @return array
 */
function yf_layout_title_parts( $parts ) {
	foreach ( $parts as $k => $v ) {
		$parts[ $k ] = yf_layout_strip_braces( $v );
	}
	return $parts;
}
add_filter( 'document_title_parts', 'yf_layout_title_parts', 99 );

/**
 * A post's title as headline HTML, with its {accent} in italic.
 *
 * @param int|WP_Post|null $post Post.
 * @return string Escaped HTML.
 */
function yf_layout_title_html( $post = null ) {
	remove_filter( 'the_title', 'yf_layout_strip_braces', 99 );
	$title = get_the_title( $post );
	add_filter( 'the_title', 'yf_layout_strip_braces', 99 );
	return yf_accent( wp_strip_all_tags( $title ) );
}

/**
 * Archive titles without "Category:" prefixes (the eyebrow says it).
 *
 * @return string
 */
function yf_layout_archive_prefix() {
	return '';
}
add_filter( 'get_the_archive_title_prefix', 'yf_layout_archive_prefix' );

/**
 * Breadcrumbs from the SEO module, when present.
 *
 * @return string
 */
function yf_layout_breadcrumbs() {
	if ( ! function_exists( 'yf_breadcrumbs' ) || is_front_page() ) {
		return '';
	}
	$html = trim( yf_layout_capture( 'yf_breadcrumbs' ) );
	return '' === $html ? '' : '<div class="yf-crumbs">' . $html . '</div>';
}

/**
 * Minutes to read a post.
 *
 * @param int|WP_Post|null $post Post.
 * @return int
 */
function yf_layout_reading_time( $post = null ) {
	$post  = get_post( $post );
	$text  = $post ? wp_strip_all_tags( function_exists( 'yf_tr_post' ) ? (string) yf_tr_post( $post->ID, 'content' ) : (string) $post->post_content ) : '';
	$words = yf_rtl() || preg_match( '/\p{Arabic}/u', $text ) ? count( preg_split( '/\s+/u', trim( $text ) ) ) : str_word_count( $text );
	return max( 1, (int) round( $words / 220 ) );
}

/**
 * Date · reading time · author line.
 *
 * @param int|WP_Post|null $post    Post.
 * @param bool             $author  Include the author.
 * @return string
 */
function yf_layout_post_meta( $post = null, $author = false ) {
	$post  = get_post( $post );
	$parts = array();
	$parts[] = '<time datetime="' . esc_attr( get_the_date( 'c', $post ) ) . '">' . esc_html( get_the_date( '', $post ) ) . '</time>';
	/* translators: %s: number of minutes. */
	$parts[] = '<span>' . esc_html( sprintf( _n( '%s min read', '%s min read', yf_layout_reading_time( $post ), 'yalla-flora' ), yf_num( yf_layout_reading_time( $post ) ) ) ) . '</span>';
	if ( $author && $post ) {
		/* translators: %s: author name. */
		$parts[] = '<span>' . esc_html( sprintf( __( 'by %s', 'yalla-flora' ), get_the_author_meta( 'display_name', (int) $post->post_author ) ) ) . '</span>';
	}
	return '<p class="yf-meta">' . implode( '<span class="yf-meta__dot" aria-hidden="true">·</span>', $parts ) . '</p>';
}

/**
 * The first category of a post, as an eyebrow link.
 *
 * @param int|WP_Post|null $post Post.
 * @return string
 */
function yf_layout_post_eyebrow( $post = null ) {
	$cats = get_the_category( $post ? ( is_object( $post ) ? $post->ID : (int) $post ) : 0 );
	if ( ! $cats ) {
		return '';
	}
	return '<a class="yf-eyebrow" href="' . esc_url( get_category_link( $cats[0] ) ) . '">' . esc_html( $cats[0]->name ) . '</a>';
}

/**
 * Posts related to a post (same categories, then latest).
 *
 * @param int $post_id Post.
 * @param int $number  How many.
 * @return WP_Post[]
 */
function yf_layout_related_posts( $post_id, $number = 3 ) {
	$cats = wp_get_post_categories( (int) $post_id );
	$args = array(
		'post_type'           => 'post',
		'posts_per_page'      => (int) $number,
		'post__not_in'        => array( (int) $post_id ),
		'ignore_sticky_posts' => true,
		'no_found_rows'       => true,
	);
	if ( $cats ) {
		$args['category__in'] = $cats;
	}
	$posts = get_posts( $args );
	if ( count( $posts ) < $number && $cats ) {
		unset( $args['category__in'] );
		$args['post__not_in']   = array_merge( array( (int) $post_id ), wp_list_pluck( $posts, 'ID' ) );
		$args['posts_per_page'] = $number - count( $posts );
		$posts                  = array_merge( $posts, get_posts( $args ) );
	}
	return $posts;
}

/**
 * Pagination of the main query.
 *
 * @return string
 */
function yf_layout_pagination() {
	$links = paginate_links(
		array(
			'type'      => 'array',
			'mid_size'  => 1,
			'prev_text' => yf_icon( 'f-arrow', 18, 'yf-flip-x' ) . '<span class="screen-reader-text">' . esc_html__( 'Previous page', 'yalla-flora' ) . '</span>',
			'next_text' => '<span class="screen-reader-text">' . esc_html__( 'Next page', 'yalla-flora' ) . '</span>' . yf_icon( 'f-arrow', 18, 'yf-flip' ),
		)
	);
	if ( ! $links ) {
		return '';
	}
	return '<nav class="yf-pager" aria-label="' . esc_attr__( 'Pages', 'yalla-flora' ) . '"><ul><li>' . implode( '</li><li>', $links ) . '</li></ul></nav>';
}

/**
 * Shorter excerpts.
 *
 * @return int
 */
function yf_layout_excerpt_length() {
	return 24;
}
add_filter( 'excerpt_length', 'yf_layout_excerpt_length' );

/**
 * Excerpt ending.
 *
 * @return string
 */
function yf_layout_excerpt_more() {
	return '…';
}
add_filter( 'excerpt_more', 'yf_layout_excerpt_more' );

/**
 * The site search shows products in their own block first (search.php), so
 * the main query lists the other content.
 *
 * @param WP_Query $q Query.
 */
function yf_layout_search_query( $q ) {
	if ( is_admin() || ! $q->is_main_query() || ! $q->is_search() || ! yf_wc() ) {
		return;
	}
	if ( '' !== (string) $q->get( 'post_type' ) && 'any' !== $q->get( 'post_type' ) ) {
		return; // A product search (?post_type=product) is WooCommerce's.
	}
	$q->set( 'post_type', array( 'post', 'page' ) );
}
add_action( 'pre_get_posts', 'yf_layout_search_query' );

/**
 * Products matching the search.
 *
 * @param string $term   Search.
 * @param int    $number How many.
 * @return int[] Product ids.
 */
function yf_layout_search_products( $term, $number = 8 ) {
	if ( ! yf_wc() || '' === trim( (string) $term ) ) {
		return array();
	}
	$q = new WP_Query(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			's'              => $term,
			'posts_per_page' => (int) $number,
			'fields'         => 'ids',
			'no_found_rows'  => true,
			'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
				array(
					'taxonomy' => 'product_visibility',
					'field'    => 'name',
					'terms'    => array( 'exclude-from-search' ),
					'operator' => 'NOT IN',
				),
			),
		)
	);
	return array_map( 'intval', $q->posts );
}

/**
 * A simple product tile when the shop module is not there.
 *
 * @param int $product_id Product.
 * @return string
 */
function yf_layout_product_tile( $product_id ) {
	if ( ! function_exists( 'wc_get_product' ) ) {
		return '';
	}
	$p = wc_get_product( $product_id );
	if ( ! $p ) {
		return '';
	}
	$img = $p->get_image_id() ? wp_get_attachment_image(
		$p->get_image_id(),
		'yf-card',
		false,
		array(
			'loading' => 'lazy',
			'sizes'   => '(min-width: 900px) 25vw, 50vw',
			'alt'     => $p->get_name(),
		)
	) : '';
	return '<article class="yf-tile"><a class="yf-tile__link" href="' . esc_url( $p->get_permalink() ) . '"><span class="yf-tile__img">' . $img . '</span><span class="yf-tile__name">' . esc_html( $p->get_name() ) . '</span></a><span class="yf-price">' . wp_kses_post( $p->get_price_html() ) . '</span></article>';
}

/**
 * Product grid through the shop module, else simple tiles.
 *
 * @param int[] $ids Product ids.
 * @return string
 */
function yf_layout_products_grid( array $ids ) {
	if ( ! $ids ) {
		return '';
	}
	if ( function_exists( 'yf_product_grid' ) ) {
		return yf_layout_capture( 'yf_product_grid', $ids, array( 'context' => 'search' ) );
	}
	$html = '';
	foreach ( $ids as $id ) {
		$html .= yf_layout_product_tile( $id );
	}
	return '<div class="yf-tiles">' . $html . '</div>';
}

/**
 * Comment markup.
 *
 * @param WP_Comment $comment Comment.
 * @param array      $args    Args.
 * @param int        $depth   Depth.
 */
function yf_layout_comment( $comment, $args, $depth ) {
	$tag = 'div' === $args['style'] ? 'div' : 'li';
	?>
	<<?php echo esc_html( $tag ); ?> id="comment-<?php comment_ID(); ?>" <?php comment_class( 'yf-comment', $comment ); ?>>
		<article class="yf-comment__body">
			<header class="yf-comment__head">
				<?php echo get_avatar( $comment, 44, '', '', array( 'class' => 'yf-comment__avatar' ) ); ?>
				<div>
					<b class="yf-comment__name"><?php echo esc_html( get_comment_author( $comment ) ); ?></b>
					<a class="yf-comment__date" href="<?php echo esc_url( get_comment_link( $comment, $args ) ); ?>"><time datetime="<?php echo esc_attr( get_comment_time( 'c' ) ); ?>"><?php echo esc_html( get_comment_date( '', $comment ) ); ?></time></a>
				</div>
			</header>
			<?php if ( '0' === (string) $comment->comment_approved ) : ?>
				<p class="yf-notice yf-notice--info"><?php esc_html_e( 'Your comment is waiting for approval.', 'yalla-flora' ); ?></p>
			<?php endif; ?>
			<div class="yf-comment__text yf-prose"><?php comment_text(); ?></div>
			<?php
			comment_reply_link(
				array_merge(
					$args,
					array(
						'depth'     => $depth,
						'max_depth' => $args['max_depth'],
						'before'    => '<div class="yf-comment__reply">',
						'after'     => '</div>',
					)
				)
			);
			?>
		</article>
	<?php
}

/**
 * Page body classes.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_layout_body_class( $classes ) {
	if ( is_singular() && yf_layout_has_builder( get_queried_object_id() ) ) {
		$classes[] = 'yf-built';
	}
	if ( yf_rtl() ) {
		$classes[] = 'yf-rtl';
	}
	return $classes;
}
add_filter( 'body_class', 'yf_layout_body_class' );

/**
 * Is this a WooCommerce page that needs the full width (cart, checkout,
 * account)?
 *
 * @return bool
 */
function yf_layout_is_wc_page() {
	return yf_wc() && ( ( function_exists( 'is_cart' ) && is_cart() ) || ( function_exists( 'is_checkout' ) && is_checkout() ) || ( function_exists( 'is_account_page' ) && is_account_page() ) );
}

/**
 * The <html> direction follows the visitor's language. The admin keeps its
 * own: it is written in the language of the person signed in.
 *
 * @param string $output Attributes.
 * @return string
 */
function yf_layout_language_attributes( $output ) {
	if ( is_admin() ) {
		return $output;
	}
	$output = (string) preg_replace( '/\s*dir="[^"]*"/', '', $output );
	return $output . ' dir="' . ( yf_rtl() ? 'rtl' : 'ltr' ) . '"';
}
add_filter( 'language_attributes', 'yf_layout_language_attributes', 20 );
