<?php
/**
 * Yalla SEO robots.txt and llms.txt.
 *
 * robots.txt keeps crawlers out of wp-admin, search results and the private
 * pages (cart, checkout, account, the student dashboard), points to the
 * sitemap, and can turn away crawlers that collect pages for model training
 * while search assistants (which bring visitors) stay welcome. A custom file
 * replaces it.
 *
 * llms.txt (llmstxt.org) is a short Markdown guide to the site for
 * assistants and answer engines: what the site is, its courses, learning
 * paths and main pages, with a line about each.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Robots {

	public function register() {
		add_filter( 'robots_txt', array( $this, 'robots_txt' ), 99, 2 );
		add_action( 'parse_request', array( $this, 'llms_txt' ), 0 );
	}

	/** @return string[] Crawlers that collect pages for model training (blocking them does not change search results). */
	public static function training_bots() {
		return array( 'GPTBot', 'CCBot', 'Google-Extended', 'Applebot-Extended', 'ClaudeBot', 'anthropic-ai', 'Bytespider', 'meta-externalagent', 'cohere-training-data-crawler', 'Diffbot', 'Omgilibot', 'img2dataset' );
	}

	/** @return string[] Search assistants fetching a page for a person: never blocked by the training switch. */
	public static function assistant_bots() {
		return array( 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User', 'DuckAssistBot', 'MistralAI-User' );
	}

	/** @return string The default robots.txt. */
	public static function default_robots() {
		$lines = array( 'User-agent: *', 'Disallow: /wp-admin/', 'Allow: /wp-admin/admin-ajax.php' );
		if ( Seo::opt( 'robots_private' ) ) {
			$paths = array();
			foreach ( Seo::private_pages() as $id ) {
				$p = (string) wp_parse_url( (string) get_permalink( $id ), PHP_URL_PATH );
				if ( '' !== $p && '/' !== $p ) {
					$paths[] = $p;
				}
			}
			foreach ( array_unique( $paths ) as $p ) {
				$lines[] = 'Disallow: ' . $p;
			}
			if ( function_exists( 'wc_get_page_id' ) ) {
				$lines[] = 'Disallow: /*?add-to-cart=';
				$lines[] = 'Disallow: /*&add-to-cart=';
			}
			$lines[] = 'Disallow: /?s=';
			$lines[] = 'Disallow: /search/';
			$lines[] = 'Disallow: /*?replytocom=';
		}
		$out = implode( "\n", $lines ) . "\n";
		if ( Seo::opt( 'robots_training' ) ) {
			$out .= "\n# Training crawlers: turned away (Yalla Admin › SEO › robots.txt). Search assistants stay open.\n";
			foreach ( self::training_bots() as $bot ) {
				$out .= "User-agent: {$bot}\nDisallow: /\n\n";
			}
			foreach ( self::assistant_bots() as $bot ) {
				$out .= "User-agent: {$bot}\nAllow: /\n\n";
			}
		}
		return rtrim( $out ) . "\n";
	}

	/**
	 * robots.txt.
	 *
	 * @param string $output WordPress's text.
	 * @param bool   $is_public Whether the site is public.
	 * @return string
	 */
	public function robots_txt( $output, $is_public ) {
		if ( ! $is_public ) {
			return "User-agent: *\nDisallow: /\n";
		}
		$custom = trim( (string) Seo::opt( 'robots_custom' ) );
		$out    = '' !== $custom ? $custom . "\n" : self::default_robots();
		if ( Seo::opt( 'sitemap' ) && false === stripos( $out, 'sitemap:' ) ) {
			$out .= "\nSitemap: " . Sitemap::index_url() . "\n";
		}
		return $out;
	}

	/** Whether a robots.txt blocks every crawler. */
	public static function blocks_all( $text ) {
		$agent = '';
		foreach ( preg_split( '/\r?\n/', (string) $text ) as $line ) {
			$line = trim( (string) preg_replace( '/#.*$/', '', $line ) );
			if ( preg_match( '/^user-agent:\s*(.+)$/i', $line, $m ) ) {
				$agent = trim( $m[1] );
			} elseif ( '*' === $agent && preg_match( '/^disallow:\s*\/\s*$/i', $line ) ) {
				return true;
			}
		}
		return false;
	}

	/** Serves /llms.txt. */
	public function llms_txt() {
		if ( ! Seo::opt( 'llms' ) ) {
			return;
		}
		$path = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ), PHP_URL_PATH ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$home = rtrim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );
		if ( $home . '/llms.txt' !== $path ) {
			return;
		}
		status_header( 200 );
		header( 'Content-Type: text/plain; charset=UTF-8' );
		header( 'X-Robots-Tag: noindex' );
		header( 'Cache-Control: public, max-age=3600' );
		echo self::llms_body(); // phpcs:ignore WordPress.Security.EscapeOutput -- plain text (text/plain), built from stripped titles and descriptions.
		exit;
	}

	/** @return string The llms.txt text (Markdown). */
	public static function llms_body() {
		$cached = get_transient( 'yalla_lms_seo_llms' );
		if ( is_string( $cached ) ) {
			return $cached;
		}
		$name  = wp_strip_all_tags( get_bloginfo( 'name' ) );
		$intro = trim( (string) Seo::opt( 'llms_intro' ) );
		$intro = '' !== $intro ? $intro : ( '' !== (string) Seo::opt( 'home_desc' ) ? (string) Seo::opt( 'home_desc' ) : wp_strip_all_tags( get_bloginfo( 'description' ) ) );
		$md    = '# ' . $name . "\n\n";
		if ( '' !== $intro ) {
			$md .= '> ' . str_replace( "\n", ' ', Meta::plain( $intro ) ) . "\n\n";
		}
		$sections = array(
			'yl_course'  => __( 'Courses', 'yalla-lms' ),
			'yalla_path' => __( 'Learning paths', 'yalla-lms' ),
			'page'       => __( 'Pages', 'yalla-lms' ),
			'post'       => __( 'Articles', 'yalla-lms' ),
			'product'    => __( 'Store', 'yalla-lms' ),
		);
		foreach ( $sections as $type => $label ) {
			if ( ! post_type_exists( $type ) || ! in_array( $type, Sitemap::types(), true ) ) {
				continue;
			}
			$q    = new \WP_Query(
				array(
					'post_type'           => $type,
					'post_status'         => 'publish',
					'has_password'        => false,
					'posts_per_page'      => 'post' === $type ? 30 : 100,
					'orderby'             => 'post' === $type ? 'date' : 'menu_order title',
					'order'               => 'post' === $type ? 'DESC' : 'ASC',
					'post__not_in'        => Sitemap::excluded(),
					'no_found_rows'       => true,
					'ignore_sticky_posts' => true,
				)
			);
			$rows = array();
			foreach ( $q->posts as $p ) {
				if ( '1' === Meta::get( $p->ID, 'noindex' ) ) {
					continue;
				}
				$desc   = Meta::cut( Meta::post_desc( $p ), 200 );
				$rows[] = '- [' . str_replace( array( '[', ']' ), '', wp_strip_all_tags( get_the_title( $p ) ) ) . '](' . esc_url_raw( (string) get_permalink( $p ) ) . ')' . ( '' !== $desc ? ': ' . str_replace( "\n", ' ', $desc ) : '' );
			}
			if ( $rows ) {
				$md .= '## ' . $label . "\n\n" . implode( "\n", $rows ) . "\n\n";
			}
		}
		$md .= '## ' . __( 'Optional', 'yalla-lms' ) . "\n\n";
		$md .= '- [' . __( 'Sitemap', 'yalla-lms' ) . '](' . esc_url_raw( Sitemap::index_url() ) . ')' . "\n";
		$md  = trim( $md ) . "\n";
		set_transient( 'yalla_lms_seo_llms', $md, 6 * HOUR_IN_SECONDS );
		return $md;
	}
}
