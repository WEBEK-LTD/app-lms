<?php
/**
 * SEO output: meta tags, Open Graph, JSON-LD.
 * Steps aside automatically when Yoast, Rank Math, AIOSEO or SEOPress is active.
 * The FAQPage schema of the theme FAQ block is still printed: none of those plugins prints it for our block
 * (Yalla LMS leaves FAQPage to the theme). A plugin that does can turn it off with the
 * `yac_print_faq_schema` filter.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Is a dedicated SEO plugin active?
 *
 * @return bool
 */
function yalla_ac_seo_plugin_active() {
	return '' !== yalla_ac_seo_plugin_name();
}

/**
 * Name of the active SEO plugin, or ''.
 *
 * @return string
 */
function yalla_ac_seo_plugin_name() {
	/**
	 * Whether another part of the site prints the meta tags and structured data
	 * (Yalla LMS's Yalla SEO answers true).
	 *
	 * @param bool $handled Handled.
	 */
	if ( apply_filters( 'yalla_theme_seo_handled', false ) ) {
		return 'Yalla SEO';
	}
	if ( defined( 'WPSEO_VERSION' ) ) {
		return 'Yoast SEO';
	}
	if ( defined( 'RANK_MATH_VERSION' ) ) {
		return 'Rank Math';
	}
	if ( defined( 'AIOSEO_VERSION' ) ) {
		return 'All in One SEO';
	}
	if ( defined( 'SEOPRESS_VERSION' ) ) {
		return 'SEOPress';
	}
	return '';
}

/**
 * Meta description for the current view.
 *
 * @return string
 */
function yalla_ac_meta_description() {
	$desc = '';
	if ( is_singular() ) {
		$id   = get_queried_object_id();
		$desc = get_post_meta( $id, '_yac_meta_desc', true );
		if ( ! $desc ) {
			$post = get_post( $id );
			$desc = has_excerpt( $id ) ? get_the_excerpt( $id ) : wp_trim_words( wp_strip_all_tags( strip_shortcodes( $post->post_content ) ), 28, '…' );
		}
	} elseif ( is_category() || is_tag() || is_tax() ) {
		$desc = term_description();
	} elseif ( is_home() || is_front_page() ) {
		$desc = get_bloginfo( 'description' );
	}
	return trim( wp_strip_all_tags( (string) $desc ) );
}

/**
 * Image for sharing.
 *
 * @return string URL.
 */
function yalla_ac_social_image() {
	if ( is_singular() ) {
		$id  = get_queried_object_id();
		$img = (int) get_post_meta( $id, '_yac_social_image', true );
		if ( ! $img ) {
			$img = (int) get_post_thumbnail_id( $id );
		}
		if ( $img ) {
			$src = wp_get_attachment_image_src( $img, 'yac-social' );
			if ( $src ) {
				return $src[0];
			}
		}
	}
	$logo = (int) get_theme_mod( 'custom_logo' );
	return $logo ? (string) wp_get_attachment_image_url( $logo, 'full' ) : YALLA_AC_URI . '/assets/img/emblem-white-bg.png';
}

if ( ! yalla_ac_seo_plugin_active() ) {

	/* Custom SEO title. */
	add_filter(
		'pre_get_document_title',
		function ( $title ) {
			if ( is_singular() ) {
				$custom = get_post_meta( get_queried_object_id(), '_yac_seo_title', true );
				if ( $custom ) {
					return esc_html( wp_strip_all_tags( $custom ) );
				}
			}
			return $title;
		},
		20
	);

	/* Robots. */
	add_filter(
		'wp_robots',
		function ( $robots ) {
			if ( is_singular() && '1' === get_post_meta( get_queried_object_id(), '_yac_noindex', true ) ) {
				$robots['noindex']  = true;
				$robots['nofollow'] = false;
				$robots['follow']   = true;
			}
			if ( is_search() ) {
				$robots['noindex'] = true;
			}
			$robots['max-image-preview'] = 'large';
			return $robots;
		}
	);

	/* Custom canonical. */
	add_action(
		'wp',
		function () {
			if ( is_singular() && get_post_meta( get_queried_object_id(), '_yac_canonical', true ) ) {
				remove_action( 'wp_head', 'rel_canonical' );
			}
		}
	);

	add_action(
		'wp_head',
		function () {
			$desc  = yalla_ac_meta_description();
			$url   = is_singular() ? get_permalink() : ( is_front_page() ? home_url( '/' ) : '' );
			$title = wp_get_document_title();

			if ( is_singular() ) {
				$canon = get_post_meta( get_queried_object_id(), '_yac_canonical', true );
				if ( $canon ) {
					echo '<link rel="canonical" href="' . esc_url( $canon, array( 'http', 'https' ) ) . '">' . "\n";
				}
			}
			// Yalla LMS prints the description of course pages itself.
			if ( $desc && ! ( is_singular( 'yl_course' ) && class_exists( '\\YallaLMS\\Integrations\\Compat\\Seo' ) ) ) {
				echo '<meta name="description" content="' . esc_attr( wp_html_excerpt( $desc, 160, '…' ) ) . '">' . "\n";
			}

			$og_title = $title;
			$og_desc  = $desc;
			if ( is_singular() ) {
				$id       = get_queried_object_id();
				$og_title = get_post_meta( $id, '_yac_social_title', true ) ? get_post_meta( $id, '_yac_social_title', true ) : $og_title;
				$og_desc  = get_post_meta( $id, '_yac_social_desc', true ) ? get_post_meta( $id, '_yac_social_desc', true ) : $og_desc;
			}
			$tags = array(
				'og:locale'      => str_replace( '-', '_', get_bloginfo( 'language' ) ),
				'og:type'        => is_singular( 'post' ) ? 'article' : 'website',
				'og:site_name'   => get_bloginfo( 'name' ),
				'og:title'       => $og_title,
				'og:description' => $og_desc,
				'og:url'         => $url,
				'og:image'       => yalla_ac_social_image(),
			);
			foreach ( $tags as $k => $v ) {
				if ( $v ) {
					echo '<meta property="' . esc_attr( $k ) . '" content="' . esc_attr( $v ) . '">' . "\n";
				}
			}
			if ( is_singular( 'post' ) ) {
				echo '<meta property="article:published_time" content="' . esc_attr( get_the_date( 'c' ) ) . '">' . "\n";
				echo '<meta property="article:modified_time" content="' . esc_attr( get_the_modified_date( 'c' ) ) . '">' . "\n";
			}
			echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
		},
		3
	);

	add_action( 'wp_head', 'yalla_ac_print_schema', 30 );
}

/**
 * Main JSON-LD graph.
 */
function yalla_ac_print_schema() {
	$home  = home_url( '/' );
	$org   = array(
		'@type' => array( 'Organization', 'EducationalOrganization' ),
		'@id'   => $home . '#organization',
		'name'  => get_bloginfo( 'name' ),
		'url'   => $home,
		'logo'  => array(
			'@type' => 'ImageObject',
			'url'   => yalla_ac_social_image_logo(),
		),
	);
	$graph = array(
		$org,
		array(
			'@type'           => 'WebSite',
			'@id'             => $home . '#website',
			'url'             => $home,
			'name'            => get_bloginfo( 'name' ),
			'publisher'       => array( '@id' => $home . '#organization' ),
			'potentialAction' => array(
				'@type'       => 'SearchAction',
				'target'      => $home . '?s={search_term_string}',
				'query-input' => 'required name=search_term_string',
			),
		),
	);

	$crumbs = yalla_ac_breadcrumb_items();
	if ( count( $crumbs ) > 1 ) {
		$list = array();
		foreach ( $crumbs as $i => $c ) {
			$entry         = array(
				'@type'    => 'ListItem',
				'position' => $i + 1,
				'name'     => wp_strip_all_tags( $c['name'] ),
			);
			$entry['item'] = $c['url'] ? $c['url'] : ( is_singular() ? get_permalink() : '' );
			if ( ! $entry['item'] ) {
				unset( $entry['item'] );
			}
			$list[] = $entry;
		}
		$graph[] = array(
			'@type'           => 'BreadcrumbList',
			'itemListElement' => $list,
		);
	}

	if ( is_singular( 'post' ) ) {
		$id   = get_queried_object_id();
		$type = get_post_meta( $id, '_yac_schema_type', true );
		$type = in_array( $type, array( 'BlogPosting', 'Article', 'MedicalWebPage', 'HowTo', 'NewsArticle' ), true ) ? $type : 'BlogPosting';
		$node = array(
			'@type'            => $type,
			'@id'              => get_permalink( $id ) . '#article',
			'headline'         => wp_strip_all_tags( get_the_title( $id ) ),
			'description'      => yalla_ac_meta_description(),
			'image'            => yalla_ac_social_image(),
			'datePublished'    => get_the_date( 'c', $id ),
			'dateModified'     => get_the_modified_date( 'c', $id ),
			'author'           => array(
				'@type' => 'Person',
				'name'  => get_the_author_meta( 'display_name', (int) get_post_field( 'post_author', $id ) ),
			),
			'publisher'        => array( '@id' => $home . '#organization' ),
			'mainEntityOfPage' => get_permalink( $id ),
			'wordCount'        => str_word_count( wp_strip_all_tags( get_post_field( 'post_content', $id ) ) ),
		);
		if ( 'MedicalWebPage' === $type || 'HowTo' === $type ) {
			$node['name'] = $node['headline'];
		}
		$kw = get_post_meta( $id, '_yac_focus_kw', true );
		if ( $kw ) {
			$node['keywords'] = $kw;
		}
		$graph[] = $node;
	}

	echo '<script type="application/ld+json">' . wp_json_encode(
		array(
			'@context' => 'https://schema.org',
			'@graph'   => $graph,
		),
		JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP
	) . '</script>' . "\n";
}

/**
 * Logo URL for schema.
 *
 * @return string
 */
function yalla_ac_social_image_logo() {
	$logo = (int) get_theme_mod( 'custom_logo' );
	return $logo ? (string) wp_get_attachment_image_url( $logo, 'full' ) : YALLA_AC_URI . '/assets/img/emblem-white-bg.png';
}

/* FAQ schema from FAQ blocks (always, the block is ours). */
add_action(
	'wp_footer',
	function () {
		if ( empty( $GLOBALS['yalla_ac_faq_items'] ) || ! is_singular() || ! apply_filters( 'yalla_ac_print_faq_schema', true ) ) {
			return;
		}
		$main = array();
		foreach ( $GLOBALS['yalla_ac_faq_items'] as $item ) {
			$main[] = array(
				'@type'          => 'Question',
				'name'           => wp_strip_all_tags( $item['q'] ),
				'acceptedAnswer' => array(
					'@type' => 'Answer',
					'text'  => wp_kses_post( $item['a'] ),
				),
			);
		}
		echo '<script type="application/ld+json">' . wp_json_encode(
			array(
				'@context'   => 'https://schema.org',
				'@type'      => 'FAQPage',
				'mainEntity' => $main,
			),
			JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP
		) . '</script>' . "\n";
	}
);
