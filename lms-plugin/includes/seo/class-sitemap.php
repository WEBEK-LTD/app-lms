<?php
/**
 * Yalla SEO XML sitemaps, in place of WordPress's: /sitemap_index.xml lists
 * /sitemap-{type}.xml (1,000 addresses each, then -2, -3…), one per
 * taxonomy (/sitemap-tax_{taxonomy}.xml) and the instructors
 * (/sitemap-people.xml). Entries carry their last change, their images and,
 * for courses, the introduction video; with WPML or Polylang, the other
 * languages of each page (hreflang). Private and noindexed content is left
 * out. /sitemap.xml and /wp-sitemap.xml lead to the index.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Sitemap {

	const PER_PAGE = 1000;

	public function register() {
		add_filter( 'wp_sitemaps_enabled', array( $this, 'core_off' ) );
		add_action( 'init', array( $this, 'rewrites' ) );
		add_filter( 'query_vars', array( $this, 'query_vars' ) );
		add_action( 'parse_request', array( $this, 'plain_links' ), 0 );
		add_action( 'template_redirect', array( $this, 'old_addresses' ), 1 );
		add_action( 'template_redirect', array( $this, 'serve' ), 0 );
		add_filter( 'redirect_canonical', array( $this, 'no_slash' ) );
	}

	/**
	 * WordPress's own sitemaps go when ours are on.
	 *
	 * @param bool $on On.
	 * @return bool
	 */
	public function core_off( $on ) {
		return Seo::opt( 'sitemap' ) ? false : $on;
	}

	public function rewrites() {
		add_rewrite_rule( '^sitemap_index\.xml$', 'index.php?yalla_sitemap=index', 'top' );
		add_rewrite_rule( '^sitemap-([a-z0-9_]+?)(?:-([0-9]+))?\.xml$', 'index.php?yalla_sitemap=$matches[1]&yalla_sitemap_n=$matches[2]', 'top' );
	}

	/**
	 * Query vars.
	 *
	 * @param string[] $vars Vars.
	 * @return string[]
	 */
	public function query_vars( $vars ) {
		$vars[] = 'yalla_sitemap';
		$vars[] = 'yalla_sitemap_n';
		return $vars;
	}

	/**
	 * Sites with plain links (no rewrite rules) still answer the sitemap addresses.
	 *
	 * @param \WP $wp Request.
	 */
	public function plain_links( $wp ) {
		if ( ! empty( $wp->query_vars['yalla_sitemap'] ) ) {
			return;
		}
		$path = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ), PHP_URL_PATH ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$home = rtrim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );
		$rel  = substr( $path, strlen( $home ) );
		if ( '/sitemap_index.xml' === $rel ) {
			$wp->query_vars = array( 'yalla_sitemap' => 'index' );
		} elseif ( preg_match( '#^/sitemap-([a-z0-9_]+?)(?:-([0-9]+))?\.xml$#', (string) $rel, $m ) ) {
			$wp->query_vars = array(
				'yalla_sitemap'   => $m[1],
				'yalla_sitemap_n' => $m[2] ?? '',
			);
		}
	}

	/**
	 * Sitemap addresses keep no trailing slash.
	 *
	 * @param string|false $redirect Redirect.
	 * @return string|false
	 */
	public function no_slash( $redirect ) {
		return get_query_var( 'yalla_sitemap' ) ? false : $redirect;
	}

	/** /sitemap.xml and /wp-sitemap.xml lead to the index. */
	public function old_addresses() {
		if ( ! Seo::opt( 'sitemap' ) ) {
			return;
		}
		$path = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ), PHP_URL_PATH ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$home = (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH );
		$rel  = '/' . ltrim( substr( $path, strlen( rtrim( $home, '/' ) ) ), '/' );
		if ( in_array( $rel, array( '/sitemap.xml', '/wp-sitemap.xml', '/sitemap_index.xml/' ), true ) ) {
			wp_safe_redirect( home_url( '/sitemap_index.xml' ), 301 );
			exit;
		}
	}

	/** @return string The index address. */
	public static function index_url() {
		return home_url( '/sitemap_index.xml' );
	}

	/** @return string[] Content types in the sitemaps. */
	public static function types() {
		return array_values( array_intersect( (array) Seo::opt( 'sitemap_types' ), Seo::post_types() ) );
	}

	/** @return string[] Taxonomies in the sitemaps. */
	public static function taxonomies() {
		$out = array();
		foreach ( (array) Seo::opt( 'sitemap_tax' ) as $tax ) {
			if ( ! taxonomy_exists( $tax ) || ! is_taxonomy_viewable( $tax ) ) {
				continue;
			}
			if ( ( 'category' === $tax && Seo::opt( 'noindex_category' ) ) || ( 'post_tag' === $tax && Seo::opt( 'noindex_tag' ) ) ) {
				continue;
			}
			$out[] = $tax;
		}
		return $out;
	}

	/** @return int[] Pages left out: the setting, private pages, the front page (listed as the home address). */
	public static function excluded() {
		$ids = array_filter( array_map( 'absint', preg_split( '/[\s,]+/', (string) Seo::opt( 'sitemap_exclude' ) ) ) );
		return array_values( array_unique( array_merge( $ids, Seo::private_pages() ) ) );
	}

	/**
	 * Query arguments for one content type.
	 *
	 * @param string $type Post type.
	 * @return array
	 */
	private static function query_args( $type ) {
		$args = array(
			'post_type'              => $type,
			'post_status'            => 'publish',
			'has_password'           => false,
			'post__not_in'           => self::excluded(),
			'no_found_rows'          => true,
			'update_post_term_cache' => false,
			'ignore_sticky_posts'    => true,
			'suppress_filters'       => false,
			'meta_query'             => array( // phpcs:ignore WordPress.DB.SlowDBQuery -- one query per sitemap page.
				'relation' => 'OR',
				array(
					'key'     => Meta::KEYS['noindex'],
					'compare' => 'NOT EXISTS',
				),
				array(
					'key'     => Meta::KEYS['noindex'],
					'value'   => '1',
					'compare' => '!=',
				),
			),
		);
		if ( 'product' === $type && taxonomy_exists( 'product_visibility' ) ) {
			$args['tax_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery
				array(
					'taxonomy' => 'product_visibility',
					'field'    => 'name',
					'terms'    => array( 'exclude-from-catalog', 'exclude-from-search' ),
					'operator' => 'NOT IN',
				),
			);
		}
		if ( 'page' === $type && 'page' === get_option( 'show_on_front' ) ) {
			$args['post__not_in'][] = (int) get_option( 'page_on_front' );
		}
		return $args;
	}

	/**
	 * How many sitemap files a content type needs.
	 *
	 * @param string $type Post type.
	 * @return int
	 */
	private static function pages_of( $type ) {
		$q = new \WP_Query(
			array_merge(
				self::query_args( $type ),
				array(
					'fields'         => 'ids',
					'posts_per_page' => 1,
					'no_found_rows'  => false,
				)
			)
		);
		$n = (int) ceil( (int) $q->found_posts / self::PER_PAGE );
		return 'page' === $type ? max( 1, $n ) : $n;
	}

	/** @return int[] Instructors with a public profile. */
	public static function people() {
		if ( ! Seo::opt( 'sitemap_people' ) || ! class_exists( '\YallaLMS\Courses\Profiles' ) ) {
			return array();
		}
		$out = array();
		foreach ( (array) \YallaLMS\Courses\Profiles::instructor_ids() as $id ) {
			if ( '' !== \YallaLMS\Courses\Profiles::instructor_url( (int) $id ) ) {
				$out[] = (int) $id;
			}
		}
		return $out;
	}

	/** Prints the requested sitemap. */
	public function serve() {
		$which = (string) get_query_var( 'yalla_sitemap' );
		if ( '' === $which ) {
			return;
		}
		if ( ! Seo::opt( 'sitemap' ) ) {
			return; // WordPress shows its 404.
		}
		$n = max( 1, (int) get_query_var( 'yalla_sitemap_n' ) );
		status_header( 200 );
		nocache_headers();
		header( 'Content-Type: application/xml; charset=UTF-8' );
		header( 'X-Robots-Tag: noindex, follow', true );
		echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
		echo '<?xml-stylesheet type="text/xsl" href="' . esc_url( YALLA_LMS_URL . 'assets/seo/sitemap.xsl?ver=' . rawurlencode( YALLA_LMS_VERSION ) ) . '"?>' . "\n";
		if ( 'index' === $which ) {
			$this->index();
		} else {
			$this->urlset( $which, $n );
		}
		exit;
	}

	/** The sitemap index. */
	private function index() {
		echo '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
		foreach ( self::types() as $type ) {
			$pages = self::pages_of( $type );
			$last  = get_lastpostmodified( 'gmt', $type );
			for ( $i = 1; $i <= $pages; $i++ ) {
				echo "\t<sitemap><loc>" . esc_url( home_url( '/sitemap-' . $type . ( $i > 1 ? '-' . $i : '' ) . '.xml' ) ) . '</loc>' . ( $last ? '<lastmod>' . esc_html( (string) mysql2date( 'c', $last, false ) ) . '</lastmod>' : '' ) . "</sitemap>\n";
			}
		}
		foreach ( self::taxonomies() as $tax ) {
			$count = (int) wp_count_terms(
				array(
					'taxonomy'   => $tax,
					'hide_empty' => true,
				)
			);
			$pages = (int) ceil( $count / self::PER_PAGE );
			for ( $i = 1; $i <= $pages; $i++ ) {
				echo "\t<sitemap><loc>" . esc_url( home_url( '/sitemap-tax_' . str_replace( '-', '_', $tax ) . ( $i > 1 ? '-' . $i : '' ) . '.xml' ) ) . "</loc></sitemap>\n";
			}
		}
		if ( self::people() ) {
			echo "\t<sitemap><loc>" . esc_url( home_url( '/sitemap-people.xml' ) ) . "</loc></sitemap>\n";
		}
		echo '</sitemapindex>';
	}

	/**
	 * One sitemap file.
	 *
	 * @param string $which Content type, tax_{taxonomy} or people.
	 * @param int    $n     Page.
	 */
	private function urlset( $which, $n ) {
		echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">' . "\n";
		if ( 0 === strpos( $which, 'tax_' ) ) {
			foreach ( self::taxonomies() as $tax ) {
				if ( 'tax_' . str_replace( '-', '_', $tax ) !== $which ) {
					continue;
				}
				$terms = get_terms(
					array(
						'taxonomy'   => $tax,
						'hide_empty' => true,
						'number'     => self::PER_PAGE,
						'offset'     => ( $n - 1 ) * self::PER_PAGE,
					)
				);
				foreach ( is_array( $terms ) ? $terms : array() as $term ) {
					$link = get_term_link( $term );
					if ( is_wp_error( $link ) || '1' === Meta::term( $term->term_id, 'noindex' ) ) {
						continue;
					}
					echo "\t<url><loc>" . esc_url( $link ) . '</loc>' . self::alt_xml( self::term_alternates( $term ) ) . "</url>\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- built with esc_url / esc_attr.
				}
			}
		} elseif ( 'people' === $which ) {
			foreach ( self::people() as $id ) {
				$url   = \YallaLMS\Courses\Profiles::instructor_url( $id );
				$photo = (int) get_user_meta( $id, 'yalla_photo', true );
				$img   = $photo ? (string) wp_get_attachment_image_url( $photo, 'full' ) : '';
				echo "\t<url><loc>" . esc_url( $url ) . '</loc>' . ( '' !== $img ? '<image:image><image:loc>' . esc_url( $img ) . '</image:loc></image:image>' : '' ) . "</url>\n";
			}
		} elseif ( in_array( $which, self::types(), true ) ) {
			if ( 'page' === $which && 1 === $n && 'page' === get_option( 'show_on_front' ) ) {
				$front = (int) get_option( 'page_on_front' );
				echo "\t<url><loc>" . esc_url( home_url( '/' ) ) . '</loc><lastmod>' . esc_html( (string) get_post_modified_time( 'c', true, $front ) ) . '</lastmod>' . self::alt_xml( self::post_alternates( $front ) ) . "</url>\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- built with esc_url / esc_attr.
			} elseif ( 'page' === $which && 1 === $n ) {
				echo "\t<url><loc>" . esc_url( home_url( '/' ) ) . "</loc></url>\n";
			}
			$q = new \WP_Query(
				array_merge(
					self::query_args( $which ),
					array(
						'posts_per_page' => self::PER_PAGE,
						'paged'          => $n,
						'orderby'        => 'modified',
						'order'          => 'DESC',
					)
				)
			);
			foreach ( $q->posts as $p ) {
				echo "\t<url><loc>" . esc_url( (string) get_permalink( $p ) ) . '</loc><lastmod>' . esc_html( (string) get_post_modified_time( 'c', true, $p ) ) . '</lastmod>';
				if ( Seo::opt( 'sitemap_images' ) ) {
					foreach ( self::images( $p ) as $img ) {
						echo '<image:image><image:loc>' . esc_url( $img ) . '</image:loc></image:image>';
					}
				}
				if ( Seo::opt( 'sitemap_video' ) && 'yl_course' === $p->post_type ) {
					echo self::video_xml( $p ); // phpcs:ignore WordPress.Security.EscapeOutput -- built with esc_url / esc_html.
				}
				echo self::alt_xml( self::post_alternates( $p->ID ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- built with esc_url / esc_attr.
				echo "</url>\n";
			}
		}
		echo '</urlset>';
	}

	/**
	 * Images of a post: the featured image and the content's images.
	 *
	 * @param \WP_Post $post Post.
	 * @return string[]
	 */
	public static function images( $post ) {
		$imgs = array();
		$tid  = (int) get_post_thumbnail_id( $post );
		if ( $tid ) {
			$imgs[] = (string) wp_get_attachment_image_url( $tid, 'full' );
		}
		if ( preg_match_all( '/<img[^>]+src=["\']([^"\']+)["\']/i', (string) $post->post_content, $m ) ) {
			foreach ( $m[1] as $src ) {
				$src = html_entity_decode( $src, ENT_QUOTES, 'UTF-8' );
				if ( 0 === strpos( $src, '//' ) ) {
					$src = ( is_ssl() ? 'https:' : 'http:' ) . $src;
				} elseif ( 0 === strpos( $src, '/' ) ) {
					$src = home_url( $src );
				}
				if ( 0 !== strpos( $src, 'data:' ) ) {
					$imgs[] = $src;
				}
			}
		}
		return array_slice( array_values( array_unique( array_filter( $imgs ) ) ), 0, 20 );
	}

	/**
	 * A course's introduction video entry.
	 *
	 * @param \WP_Post $post Course.
	 * @return string
	 */
	private static function video_xml( $post ) {
		if ( ! class_exists( '\YallaLMS\Courses\Course' ) ) {
			return '';
		}
		$v = Schema::video( $post, \YallaLMS\Courses\Course::settings( $post->ID ) );
		if ( ! $v ) {
			return '';
		}
		$out  = '<video:video>';
		$out .= '<video:thumbnail_loc>' . esc_url( $v['thumbnailUrl'] ) . '</video:thumbnail_loc>';
		$out .= '<video:title>' . esc_html( Meta::cut( (string) $v['name'], 100 ) ) . '</video:title>';
		$out .= '<video:description>' . esc_html( Meta::cut( '' !== (string) $v['description'] ? (string) $v['description'] : (string) $v['name'], 2000 ) ) . '</video:description>';
		if ( ! empty( $v['contentUrl'] ) ) {
			$out .= '<video:content_loc>' . esc_url( $v['contentUrl'] ) . '</video:content_loc>';
		}
		if ( ! empty( $v['embedUrl'] ) ) {
			$out .= '<video:player_loc>' . esc_url( $v['embedUrl'] ) . '</video:player_loc>';
		}
		$out .= '<video:publication_date>' . esc_html( (string) get_the_date( 'c', $post ) ) . '</video:publication_date>';
		return $out . '</video:video>';
	}

	/**
	 * Other languages of a post (WPML or Polylang).
	 *
	 * @param int $post_id Post.
	 * @return array<string, string> hreflang => address.
	 */
	public static function post_alternates( $post_id ) {
		$out = array();
		if ( function_exists( 'pll_get_post_translations' ) ) {
			foreach ( (array) pll_get_post_translations( (int) $post_id ) as $lang => $id ) {
				$link = get_permalink( (int) $id );
				if ( $link && 'publish' === get_post_status( (int) $id ) ) {
					$out[ (string) $lang ] = (string) $link;
				}
			}
		} elseif ( has_filter( 'wpml_element_trid' ) ) {
			$type = 'post_' . get_post_type( (int) $post_id );
			// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WPML's API.
			$trid = apply_filters( 'wpml_element_trid', null, (int) $post_id, $type );
			if ( $trid ) {
				foreach ( (array) apply_filters( 'wpml_get_element_translations', array(), $trid, $type ) as $lang => $t ) {
					if ( ! empty( $t->element_id ) && 'publish' === get_post_status( (int) $t->element_id ) ) {
						$out[ (string) $lang ] = (string) apply_filters( 'wpml_permalink', get_permalink( (int) $t->element_id ), $lang );
					}
				}
			}
			// phpcs:enable
		}
		return count( $out ) > 1 ? $out : array();
	}

	/**
	 * Other languages of a term (WPML or Polylang).
	 *
	 * @param \WP_Term $term Term.
	 * @return array<string, string>
	 */
	public static function term_alternates( $term ) {
		$out = array();
		if ( function_exists( 'pll_get_term_translations' ) ) {
			foreach ( (array) pll_get_term_translations( $term->term_id ) as $lang => $id ) {
				$link = get_term_link( (int) $id );
				if ( ! is_wp_error( $link ) ) {
					$out[ (string) $lang ] = (string) $link;
				}
			}
		}
		return count( $out ) > 1 ? $out : array();
	}

	/**
	 * <xhtml:link> lines for the other languages.
	 *
	 * @param array $alts hreflang => address.
	 * @return string
	 */
	private static function alt_xml( array $alts ) {
		$out = '';
		foreach ( $alts as $hl => $url ) {
			$out .= '<xhtml:link rel="alternate" hreflang="' . esc_attr( str_replace( '_', '-', (string) $hl ) ) . '" href="' . esc_url( $url ) . '"/>';
		}
		return $out;
	}

	/**
	 * Every address in the sitemaps (for "Submit all" and checks).
	 *
	 * @param int $cap Most addresses.
	 * @return string[]
	 */
	public static function all_urls( $cap = 10000 ) {
		$urls = array( home_url( '/' ) );
		foreach ( self::types() as $type ) {
			$q = new \WP_Query(
				array_merge(
					self::query_args( $type ),
					array(
						'fields'         => 'ids',
						'posts_per_page' => $cap,
						'orderby'        => 'modified',
					)
				)
			);
			foreach ( $q->posts as $id ) {
				$urls[] = (string) get_permalink( (int) $id );
			}
		}
		foreach ( self::people() as $id ) {
			$urls[] = \YallaLMS\Courses\Profiles::instructor_url( $id );
		}
		return array_slice( array_values( array_unique( array_filter( $urls ) ) ), 0, $cap );
	}

	/**
	 * Numbers for the overview: files and addresses.
	 *
	 * @return array{files:int,urls:int,types:array}
	 */
	public static function stats() {
		$out = array(
			'files' => 0,
			'urls'  => 1,
			'types' => array(),
		);
		foreach ( self::types() as $type ) {
			$q   = new \WP_Query(
				array_merge(
					self::query_args( $type ),
					array(
						'fields'         => 'ids',
						'posts_per_page' => 1,
						'no_found_rows'  => false,
					)
				)
			);
			$cnt = (int) $q->found_posts;
			$obj = get_post_type_object( $type );
			$out['types'][ $obj ? $obj->labels->name : $type ] = $cnt;
			$out['urls']                                      += $cnt;
			$out['files']                                     += max( 'page' === $type ? 1 : 0, (int) ceil( $cnt / self::PER_PAGE ) );
		}
		foreach ( self::taxonomies() as $tax ) {
			$cnt = (int) wp_count_terms(
				array(
					'taxonomy'   => $tax,
					'hide_empty' => true,
				)
			);
			$obj = get_taxonomy( $tax );
			if ( $cnt ) {
				$out['types'][ $obj ? $obj->labels->name : $tax ] = $cnt;
				$out['urls']                                     += $cnt;
				$out['files']                                    += (int) ceil( $cnt / self::PER_PAGE );
			}
		}
		$people = count( self::people() );
		if ( $people ) {
			$out['types'][ __( 'Instructors', 'yalla-lms' ) ] = $people;
			$out['urls']                                     += $people;
			++$out['files'];
		}
		return $out;
	}
}
