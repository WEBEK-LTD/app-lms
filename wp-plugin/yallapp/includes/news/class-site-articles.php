<?php
/**
 * 242.9 The app's articles written in the Yallapp dashboard, shown with the site's posts.
 *
 * @package Yallapp
 */

namespace Yallapp\News;

defined( 'ABSPATH' ) || exit;

use Yallapp\License\License_Client;

/**
 * A WordPress app's blog is its site's posts and the articles its owner writes in the
 * Yallapp dashboard (docs/api/platform.yaml, siteArticles). They're asked for with the
 * license, kept for 5 minutes, and merged into /news/* newest first, with IDs `y-<id>`.
 * Yallapp being unreachable never breaks /news/*: the site's posts are served alone, and
 * the platform is asked again a minute later.
 */
class Site_Articles {

	const CACHE     = 'yallapp_site_articles';
	const TTL       = 300;
	const RETRY_TTL = 60;
	const PREFIX    = 'y-';
	const MAX       = 100;

	/**
	 * License client; null in tests.
	 *
	 * @var License_Client|null
	 */
	private $license;

	/**
	 * Articles given directly (tests), instead of asking the platform.
	 *
	 * @var array[]|null
	 */
	private $given;

	/**
	 * Constructor.
	 *
	 * @param License_Client|null $license License client.
	 * @param array[]|null        $given   Articles to use instead (tests).
	 */
	public function __construct( $license = null, $given = null ) {
		$this->license = $license;
		$this->given   = null === $given ? null : self::clean( $given );
	}

	/**
	 * Whether an ID is a dashboard article's (`y-<digits>`). Pure.
	 *
	 * @param mixed $id ID.
	 * @return bool
	 */
	public static function is_id( $id ) {
		return is_string( $id ) && 1 === preg_match( '/^y-[1-9][0-9]{0,17}$/', $id );
	}

	/**
	 * The articles, newest first: full Article shapes. Empty when the license isn't active
	 * or Yallapp can't be reached.
	 *
	 * @return array[]
	 */
	public function all() {
		if ( null !== $this->given ) {
			return $this->given;
		}
		if ( ! $this->license ) {
			return array();
		}
		// What Yallapp gave in the last 5 minutes; the platform is only asked with an active license.
		$cached = get_transient( self::CACHE );
		if ( is_array( $cached ) && isset( $cached['items'] ) && is_array( $cached['items'] ) ) {
			return $cached['items'];
		}
		if ( ! $this->license->is_active() ) {
			return array();
		}
		$answer = $this->license->site_articles();
		if ( is_wp_error( $answer ) || ! is_array( $answer ) || ! isset( $answer['items'] ) || ! is_array( $answer['items'] ) ) {
			// Asked again in a minute; the site's posts are served meanwhile.
			set_transient( self::CACHE, array( 'items' => array() ), self::RETRY_TTL );
			return array();
		}
		$items = self::clean( $answer['items'] );
		set_transient( self::CACHE, array( 'items' => $items ), self::TTL );
		return $items;
	}

	/**
	 * One article by its `y-` ID, or null.
	 *
	 * @param string $id ID.
	 * @return array|null
	 */
	public function find( $id ) {
		if ( ! self::is_id( $id ) ) {
			return null;
		}
		foreach ( $this->all() as $article ) {
			if ( $article['id'] === $id ) {
				return $article;
			}
		}
		return null;
	}

	/**
	 * Keeps well-formed articles only, newest first, at most MAX: a `y-` ID, a title, an
	 * https picture or none, native HTML. Pure.
	 *
	 * @param array $items What Yallapp answered.
	 * @return array[]
	 */
	public static function clean( array $items ) {
		$out = array();
		foreach ( $items as $item ) {
			if ( ! is_array( $item ) || ! self::is_id( $item['id'] ?? null ) || ! is_string( $item['title'] ?? null ) ) {
				continue;
			}
			$image      = is_string( $item['image_url'] ?? null ) && 0 === strpos( $item['image_url'], 'https://' ) ? $item['image_url'] : null;
			$categories = array();
			foreach ( (array) ( $item['categories'] ?? array() ) as $category ) {
				if ( is_array( $category ) && self::is_id( $category['id'] ?? null ) && is_string( $category['name'] ?? null ) ) {
					$categories[] = array(
						'id'   => $category['id'],
						'name' => $category['name'],
					);
				}
			}
			$out[] = array(
				'id'           => $item['id'],
				'title'        => $item['title'],
				'excerpt'      => is_string( $item['excerpt'] ?? null ) ? $item['excerpt'] : null,
				'author'       => is_string( $item['author'] ?? null ) ? $item['author'] : null,
				'published_at' => self::date_of( $item['published_at'] ?? null ),
				'image_url'    => $image,
				'categories'   => $categories,
				'url'          => null,
				'featured'     => ! empty( $item['featured'] ),
				'render_mode'  => 'native',
				'html'         => is_string( $item['html'] ?? null ) ? $item['html'] : null,
				'webview_url'  => null,
				'embeds'       => is_array( $item['embeds'] ?? null ) ? array_values( $item['embeds'] ) : array(),
			);
		}
		usort( $out, array( self::class, 'newer_first' ) );
		return array_slice( $out, 0, self::MAX );
	}

	/**
	 * A date as the site's posts give theirs (`Y-m-d\TH:i:s\Z`, UTC), or null. Pure.
	 *
	 * @param mixed $value ISO 8601 date.
	 * @return string|null
	 */
	public static function date_of( $value ) {
		$time = is_string( $value ) ? strtotime( $value ) : false;
		return false === $time ? null : gmdate( 'Y-m-d\TH:i:s\Z', $time );
	}

	/**
	 * The ArticleSummary of an article. Pure.
	 *
	 * @param array $article Article.
	 * @return array
	 */
	public static function summary( array $article ) {
		return array_intersect_key( $article, array_flip( array( 'id', 'title', 'excerpt', 'author', 'published_at', 'image_url', 'categories', 'url', 'featured' ) ) );
	}

	/**
	 * The dashboard articles a list asks for. Pure.
	 *
	 * @param array[] $articles Articles.
	 * @param array   $args     category (term ID: site posts only), search, featured, ids.
	 * @return array[] Summaries, newest first.
	 */
	public static function matching( array $articles, array $args ) {
		if ( ! empty( $args['category'] ) ) {
			return array();
		}
		$ids = array();
		foreach ( (array) ( $args['ids'] ?? array() ) as $id ) {
			if ( self::is_id( $id ) ) {
				$ids[] = $id;
			}
		}
		$wanted_ids = ! empty( $args['ids'] );
		$search     = trim( (string) ( $args['search'] ?? '' ) );
		$out        = array();
		foreach ( $articles as $article ) {
			if ( $wanted_ids && ! in_array( $article['id'], $ids, true ) ) {
				continue;
			}
			if ( ! empty( $args['featured'] ) && empty( $article['featured'] ) ) {
				continue;
			}
			if ( '' !== $search && false === mb_stripos( $article['title'] . ' ' . (string) $article['excerpt'], $search ) ) {
				continue;
			}
			$out[] = self::summary( $article );
		}
		return $out;
	}

	/**
	 * A page of the site's posts and the dashboard articles together, newest first. `$posts`
	 * are the site's first `$page * $per_page` posts (newest first), `$posts_total` how many
	 * the site has. Pure.
	 *
	 * @param array[] $posts       Site posts (summaries).
	 * @param int     $posts_total The site's total.
	 * @param array[] $extra       Dashboard articles (summaries).
	 * @param int     $page        Page, from 1.
	 * @param int     $per_page    Items a page.
	 * @return array{items: array[], total: int}
	 */
	public static function merge( array $posts, $posts_total, array $extra, $page, $per_page ) {
		$all = array_merge( $posts, $extra );
		usort( $all, array( self::class, 'newer_first' ) );
		$per_page = max( 1, (int) $per_page );
		return array(
			'items' => array_values( array_slice( $all, ( max( 1, (int) $page ) - 1 ) * $per_page, $per_page ) ),
			'total' => (int) $posts_total + count( $extra ),
		);
	}

	/**
	 * Newest first; undated last; then by ID for a stable order. Pure.
	 *
	 * @param array $a Article.
	 * @param array $b Article.
	 * @return int
	 */
	public static function newer_first( array $a, array $b ) {
		$time = strcmp( (string) ( $b['published_at'] ?? '' ), (string) ( $a['published_at'] ?? '' ) );
		return 0 !== $time ? $time : strcmp( (string) $b['id'], (string) $a['id'] );
	}
}
