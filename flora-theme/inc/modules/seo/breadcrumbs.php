<?php
/**
 * Breadcrumbs: Home › Shop › Category › Product, in the visitor's language.
 * The trail's BreadcrumbList schema is part of the page graph (schema.php),
 * so the markup carries no microdata.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The trail of the current view.
 *
 * @param string|null $lang Language; current when null.
 * @return array<int,array{name:string,url:string}> Last item has url ''.
 */
function yf_breadcrumb_items( $lang = null ) {
	$lang  = null === $lang ? yf_seo_lang() : $lang;
	$ctx   = yf_seo_context();
	$items = array(
		array(
			'name' => yf_seo_crumb_home( $lang ),
			'url'  => yf_seo_lang_url( home_url( '/' ), $lang ),
		),
	);
	$add   = function ( $name, $url ) use ( &$items ) {
		$name = trim( wp_strip_all_tags( (string) $name ) );
		if ( '' !== $name ) {
			$items[] = array(
				'name' => $name,
				'url'  => (string) $url,
			);
		}
	};
	$shop  = function () use ( $add, $lang ) {
		if ( ! function_exists( 'wc_get_page_id' ) ) {
			return;
		}
		$id = (int) wc_get_page_id( 'shop' );
		if ( $id > 0 && (int) get_option( 'page_on_front' ) !== $id ) {
			$add( yf_seo_post_text( $id, 'title', $lang ), yf_seo_post_url( $id, $lang ) );
		}
	};
	$terms = function ( $term ) use ( $add, $lang ) {
		foreach ( array_reverse( get_ancestors( $term->term_id, $term->taxonomy, 'taxonomy' ) ) as $anc ) {
			$a = get_term( $anc, $term->taxonomy );
			if ( $a instanceof WP_Term ) {
				$add( yf_seo_term_text( $a, 'name', $lang ), yf_seo_term_url( $a, $lang ) );
			}
		}
		$add( yf_seo_term_text( $term, 'name', $lang ), yf_seo_term_url( $term, $lang ) );
	};

	switch ( $ctx['type'] ) {
		case 'front':
			break;
		case 'shop':
			$add( $ctx['post'] ? yf_seo_post_text( $ctx['post'], 'title', $lang ) : __( 'Shop', 'yalla-flora' ), '' );
			break;
		case 'product':
			$shop();
			$cat = yf_seo_primary_term( $ctx['post'] );
			if ( $cat ) {
				$terms( $cat );
			}
			$add( yf_seo_post_text( $ctx['post'], 'title', $lang ), '' );
			break;
		case 'post':
			$blog = (int) get_option( 'page_for_posts' );
			if ( $blog ) {
				$add( yf_seo_post_text( $blog, 'title', $lang ), yf_seo_post_url( $blog, $lang ) );
			}
			$cat = yf_seo_primary_term( $ctx['post'] );
			if ( $cat && 'uncategorized' !== $cat->slug ) {
				$terms( $cat );
			}
			$add( yf_seo_post_text( $ctx['post'], 'title', $lang ), '' );
			break;
		case 'page':
			if ( $ctx['post'] ) {
				foreach ( array_reverse( get_post_ancestors( $ctx['post'] ) ) as $anc ) {
					$add( yf_seo_post_text( $anc, 'title', $lang ), yf_seo_post_url( $anc, $lang ) );
				}
				$add( yf_seo_post_text( $ctx['post'], 'title', $lang ), '' );
			}
			break;
		case 'product_cat':
		case 'product_tag':
		case 'term':
			$term = $ctx['term'];
			if ( ! $term ) {
				break;
			}
			if ( 'product_cat' === $term->taxonomy || 'product_tag' === $term->taxonomy ) {
				$shop();
			} else {
				$blog = (int) get_option( 'page_for_posts' );
				if ( $blog ) {
					$add( yf_seo_post_text( $blog, 'title', $lang ), yf_seo_post_url( $blog, $lang ) );
				}
			}
			$terms( $term );
			$items[ count( $items ) - 1 ]['url'] = '';
			break;
		case 'search':
			/* translators: %s: search words */
			$add( sprintf( __( 'Search results for “%s”', 'yalla-flora' ), get_search_query( false ) ), '' );
			break;
		case '404':
			$add( __( 'Page not found', 'yalla-flora' ), '' );
			break;
		case 'author':
			$add( $ctx['user'] ? $ctx['user']->display_name : '', '' );
			break;
		case 'date':
			$add( yf_seo_tokens( $ctx, $lang )['%date%'], '' );
			break;
		default:
			$add( yf_seo_subject_name( $ctx, $lang ), '' );
	}
	if ( $ctx['paged'] > 1 && count( $items ) > 1 && ! is_singular() ) {
		$last = count( $items ) - 1;
		if ( '' === $items[ $last ]['url'] ) {
			$items[ $last ]['url'] = yf_seo_base_url( $lang );
		}
		/* translators: %d: page number */
		$add( sprintf( __( 'Page %d', 'yalla-flora' ), $ctx['paged'] ), '' );
	}
	/**
	 * The breadcrumb trail.
	 *
	 * @param array  $items [ [ name, url ], … ].
	 * @param array  $ctx   yf_seo_context().
	 * @param string $lang  Language.
	 */
	return (array) apply_filters( 'yf_breadcrumb_items', $items, $ctx, $lang );
}

/**
 * The label of the first crumb.
 *
 * @param string $lang Language.
 * @return string
 */
function yf_seo_crumb_home( $lang ) {
	$label = (string) yf_opt_t( 'seo.crumb_home', '', $lang );
	return '' !== trim( $label ) ? $label : __( 'Home', 'yalla-flora' );
}

/**
 * Echoes (or returns) the breadcrumbs.
 *
 * @param array $args {
 *     @type bool   $echo         Echo (true) or return.
 *     @type string $class        Extra class on the nav.
 *     @type string $sep          Separator; "›" (mirrored in Arabic) by default.
 *     @type bool   $show_home    Show the first crumb.
 *     @type bool   $show_current Show the current page as the last crumb.
 *     @type bool   $on_front     Draw on the home page too (one crumb).
 * }
 * @return string HTML.
 */
function yf_breadcrumbs( $args = array() ) {
	$a     = wp_parse_args(
		(array) $args,
		array(
			'echo'         => true,
			'class'        => '',
			'sep'          => yf_rtl() ? '‹' : '›',
			'show_home'    => true,
			'show_current' => true,
			'on_front'     => false,
		)
	);
	$items = yf_breadcrumb_items();
	if ( is_front_page() && ! $a['on_front'] ) {
		return '';
	}
	if ( ! $a['show_home'] ) {
		array_shift( $items );
	}
	if ( ! $a['show_current'] && count( $items ) > 1 && '' === end( $items )['url'] ) {
		array_pop( $items );
	}
	if ( ! $items ) {
		return '';
	}
	$last = count( $items ) - 1;
	$html = '<nav class="yf-crumbs' . ( '' !== $a['class'] ? ' ' . esc_attr( $a['class'] ) : '' ) . '" aria-label="' . esc_attr__( 'Breadcrumb', 'yalla-flora' ) . '"><ol class="yf-crumbs__list">';
	foreach ( $items as $i => $it ) {
		$html .= '<li class="yf-crumbs__item">';
		if ( $i > 0 ) {
			$html .= '<span class="yf-crumbs__sep" aria-hidden="true">' . esc_html( $a['sep'] ) . '</span>';
		}
		if ( $i === $last || '' === $it['url'] ) {
			$html .= '<span class="yf-crumbs__here"' . ( $i === $last ? ' aria-current="page"' : '' ) . '>' . esc_html( $it['name'] ) . '</span>';
		} else {
			$html .= '<a class="yf-crumbs__link" href="' . esc_url( $it['url'] ) . '">' . esc_html( $it['name'] ) . '</a>';
		}
		$html .= '</li>';
	}
	$html .= '</ol></nav>';
	if ( $a['echo'] ) {
		echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
	}
	return $html;
}

/**
 * The trail's few lines of CSS, added to the base stylesheet.
 */
function yf_seo_crumbs_css() {
	if ( ! wp_style_is( 'yf-base', 'registered' ) && ! wp_style_is( 'yf-base', 'enqueued' ) ) {
		return;
	}
	$css = '.yf-crumbs{font-size:var(--yf-fs-xs);letter-spacing:.04em;color:var(--yf-ink-3);margin-block:0 var(--yf-s4)}'
		. '.yf-crumbs__list{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;align-items:center;gap:var(--yf-s1) 0}'
		. '.yf-crumbs__item{display:inline-flex;align-items:center;min-width:0}'
		. '.yf-crumbs__sep{margin-inline:var(--yf-s2);color:var(--yf-ink-3);opacity:.7}'
		. '.yf-crumbs__link{color:var(--yf-ink-2);text-decoration:underline 1px;text-decoration-color:transparent;text-underline-offset:.3em;transition:color var(--yf-dur) var(--yf-ease),text-decoration-color var(--yf-dur) var(--yf-ease)}'
		. '.yf-crumbs__link:hover,.yf-crumbs__link:focus-visible{color:var(--yf-rose);text-decoration-color:currentColor}'
		. '.yf-crumbs__link:focus-visible{outline:none;box-shadow:var(--yf-focus);border-radius:2px}'
		. '.yf-crumbs__here{color:var(--yf-ink);max-width:36ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
	wp_add_inline_style( 'yf-base', $css );
}
add_action( 'wp_enqueue_scripts', 'yf_seo_crumbs_css', 30 );
