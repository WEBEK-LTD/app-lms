<?php
/**
 * Yalla SEO Auto SEO: fills what is missing (the SEO title, the meta
 * description, a focus keyword and secondary keywords from the keyword
 * library, and image alt text) and never overwrites what a person wrote.
 * A value Auto SEO wrote is marked with its hash; once someone edits it, it
 * belongs to them.
 *
 * It runs when content is saved, when an image is uploaded, once a day over
 * the whole site, and on demand (Yalla Admin › SEO › Auto SEO). The keyword
 * library also shows two pages chasing one phrase (cannibalisation) and the
 * phrases no page targets yet (content gaps), each of which can become a
 * draft with an outline.
 *
 * Keyword matching understands English, Arabic and Turkish text.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Seo;

defined( 'ABSPATH' ) || exit;

final class Auto {

	public function register() {
		add_action( Seo::CRON, array( __CLASS__, 'cron' ) );
		add_action( 'admin_init', array( __CLASS__, 'schedule' ) );
		add_action( 'wp_after_insert_post', array( $this, 'on_save' ), 20, 2 );
		add_action( 'add_attachment', array( $this, 'on_upload' ) );
		add_action( 'wp_ajax_yalla_lms_seo_scan', array( __CLASS__, 'ajax_scan' ) );
	}

	/** Makes sure the daily run exists. */
	public static function schedule() {
		if ( ! wp_next_scheduled( Seo::CRON ) ) {
			wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', Seo::CRON );
		}
	}

	/* ------------------------------------------------------- keyword library */

	/**
	 * Keywords text to a clean list.
	 *
	 * @param string|string[] $text One per line (or a list).
	 * @return string[]
	 */
	public static function lines( $text ) {
		$list = is_array( $text ) ? $text : preg_split( '/\r?\n|،/u', (string) $text );
		$out  = array();
		foreach ( (array) $list as $kw ) {
			$kw = trim( (string) preg_replace( '/\s+/u', ' ', wp_strip_all_tags( (string) $kw ) ) );
			if ( '' !== $kw && mb_strlen( $kw ) <= 120 && ! isset( $out[ mb_strtolower( $kw ) ] ) ) {
				$out[ mb_strtolower( $kw ) ] = $kw;
			}
		}
		return array_values( $out );
	}

	/** @return array<string, string[]> Group => keywords. */
	public static function groups() {
		$raw = Seo::opt( 'keywords' );
		$raw = is_array( $raw ) ? $raw : array( 'custom' => (string) $raw );
		$out = array();
		foreach ( Seo::keyword_groups() as $g => $label ) {
			$out[ $g ] = self::lines( $raw[ $g ] ?? '' );
		}
		return $out;
	}

	/** @return array<string, array{0:string,1:string}> Lower-case keyword => [keyword, group]. */
	public static function index() {
		static $idx = null;
		if ( null === $idx ) {
			$idx = array();
			foreach ( self::groups() as $g => $list ) {
				foreach ( $list as $kw ) {
					$k = mb_strtolower( $kw );
					if ( ! isset( $idx[ $k ] ) ) {
						$idx[ $k ] = array( $kw, $g );
					}
				}
			}
		}
		return $idx;
	}

	/**
	 * Phrases from the site itself (course, path and category names) that the
	 * library does not hold yet.
	 *
	 * @return string[]
	 */
	public static function suggestions() {
		$have = self::index();
		$out  = array();
		foreach ( array( 'yl_course', 'yalla_path' ) as $type ) {
			if ( ! post_type_exists( $type ) ) {
				continue;
			}
			foreach ( get_posts(
				array(
					'post_type'      => $type,
					'post_status'    => 'publish',
					'posts_per_page' => 100,
					'fields'         => 'ids',
				)
			) as $id ) {
				$out[] = wp_strip_all_tags( get_the_title( $id ) );
			}
		}
		foreach ( array( 'yl_course_category', 'product_cat' ) as $tax ) {
			if ( taxonomy_exists( $tax ) ) {
				$terms = get_terms(
					array(
						'taxonomy'   => $tax,
						'hide_empty' => true,
						'number'     => 50,
					)
				);
				foreach ( is_array( $terms ) ? $terms : array() as $t ) {
					if ( 'uncategorized' !== $t->slug ) {
						$out[] = $t->name;
					}
				}
			}
		}
		$out = array_filter( self::lines( $out ), fn( $k ) => ! isset( $have[ mb_strtolower( $k ) ] ) && mb_strlen( $k ) <= 70 );
		return array_values( $out );
	}

	/* ------------------------------------------------------------- matching */

	/**
	 * Text for matching: lower case, letters and digits only, with Arabic
	 * letters unified (alef forms, ya, ta marbuta) and vowel marks removed.
	 *
	 * @param string $text Text or HTML.
	 * @return string
	 */
	public static function norm( $text ) {
		$text = html_entity_decode( wp_strip_all_tags( (string) $text ), ENT_QUOTES, 'UTF-8' );
		$text = mb_strtolower( str_replace( 'İ', 'i', $text ) );
		$text = (string) preg_replace( '/[\x{064B}-\x{065F}\x{0670}\x{0640}]/u', '', $text );
		$text = strtr(
			$text,
			array(
				'أ' => 'ا',
				'إ' => 'ا',
				'آ' => 'ا',
				'ٱ' => 'ا',
				'ى' => 'ي',
				'ة' => 'ه',
				'ؤ' => 'و',
				'ئ' => 'ي',
			)
		);
		$text = (string) preg_replace( '/[^\p{L}\p{N}]+/u', ' ', $text );
		return trim( (string) preg_replace( '/\s+/u', ' ', $text ) );
	}

	/**
	 * A word's stem: English plurals, the Arabic article and joined prefixes.
	 *
	 * @param string $w Word.
	 * @return string
	 */
	public static function stem( $w ) {
		if ( preg_match( '/\p{Arabic}/u', $w ) ) {
			$w = (string) preg_replace( '/^(وال|بال|كال|فال|لل|ال)(?=\p{Arabic}{2,})/u', '', $w );
			return mb_strlen( $w ) > 4 ? (string) preg_replace( '/(ات|ين|ون)$/u', '', $w ) : $w;
		}
		$len = mb_strlen( $w );
		if ( $len > 4 && 'ies' === mb_substr( $w, -3 ) ) {
			return mb_substr( $w, 0, -3 ) . 'y';
		}
		if ( $len > 3 && 's' === mb_substr( $w, -1 ) && 'ss' !== mb_substr( $w, -2 ) ) {
			return mb_substr( $w, 0, -1 );
		}
		return $w;
	}

	/**
	 * Stems of a normalised text.
	 *
	 * @param string $norm Normalised text.
	 * @return array<string, true>
	 */
	public static function tokens( $norm ) {
		$set = array();
		foreach ( explode( ' ', (string) $norm ) as $w ) {
			if ( '' !== $w ) {
				$set[ self::stem( $w ) ] = true;
			}
		}
		return $set;
	}

	/** @return array<string, true> Words that carry no meaning alone (English, Arabic, Turkish). */
	public static function stopwords() {
		static $s = null;
		if ( null === $s ) {
			$s = array_fill_keys(
				array(
					'a',
					'an',
					'the',
					'for',
					'to',
					'of',
					'in',
					'on',
					'and',
					'or',
					'is',
					'are',
					'what',
					'how',
					'vs',
					'versus',
					'with',
					'your',
					'my',
					'do',
					'does',
					'i',
					'at',
					'by',
					'from',
					'it',
					'be',
					'can',
					'which',
					'who',
					'when',
					'why',
					'best',
					'online',
					'في',
					'من',
					'الي',
					'علي',
					'عن',
					'مع',
					'او',
					'و',
					'ما',
					'ماذا',
					'كيف',
					'هل',
					'لماذا',
					'متي',
					'اين',
					'هو',
					'هي',
					'ذلك',
					'هذا',
					'هذه',
					'كل',
					'بين',
					've',
					'ile',
					'için',
					'bir',
					'bu',
					'da',
					'de',
					'mi',
					'mı',
					'nasıl',
					'ne',
					'neden',
					'hangi',
					'en',
					'çok',
				),
				true
			);
		}
		return $s;
	}

	/**
	 * A post as a document for matching.
	 *
	 * @param \WP_Post $post Post.
	 * @return array
	 */
	public static function doc( $post ) {
		$extra = '';
		if ( 'yl_course' === $post->post_type && class_exists( '\YallaLMS\Courses\Course' ) ) {
			$extra = implode( ' ', \YallaLMS\Courses\Course::lines( $post->ID, 'benefits' ) );
		}
		$title = self::norm( get_the_title( $post ) );
		$body  = mb_substr( self::norm( strip_shortcodes( $post->post_excerpt . ' ' . $post->post_content . ' ' . $extra ) ), 0, 30000 );
		$slug  = self::norm( str_replace( '-', ' ', rawurldecode( $post->post_name ) ) );
		return array(
			'title'  => ' ' . $title . ' ',
			'body'   => ' ' . $body . ' ',
			'slug'   => ' ' . $slug . ' ',
			'tTitle' => self::tokens( $title ),
			'tBody'  => self::tokens( $body ),
			'tSlug'  => self::tokens( $slug ),
		);
	}

	/**
	 * How well a keyword fits a page (0: not at all).
	 *
	 * @param string $kw  Keyword.
	 * @param array  $doc From doc().
	 * @return int
	 */
	public static function score( $kw, array $doc ) {
		$norm = self::norm( $kw );
		if ( '' === $norm ) {
			return 0;
		}
		$score      = 0;
		$in_title   = false !== strpos( $doc['title'], ' ' . $norm . ' ' );
		$body_count = substr_count( $doc['body'], ' ' . $norm . ' ' );
		if ( $in_title ) {
			$score += 12;
		}
		if ( $body_count ) {
			$score += 4 + min( 3, $body_count - 1 );
		}
		$stop   = self::stopwords();
		$hit_t  = 0;
		$tokens = 0;
		foreach ( explode( ' ', $norm ) as $w ) {
			if ( isset( $stop[ $w ] ) ) {
				continue;
			}
			$t = self::stem( $w );
			++$tokens;
			if ( isset( $doc['tTitle'][ $t ] ) ) {
				$score += 3;
				++$hit_t;
			} elseif ( isset( $doc['tBody'][ $t ] ) ) {
				++$score;
			} else {
				return 0;
			}
			if ( isset( $doc['tSlug'][ $t ] ) ) {
				++$score;
			}
		}
		return ( ! $tokens || ( ! $hit_t && ! $body_count ) ) ? 0 : $score;
	}

	/**
	 * Library keywords for a page, best first.
	 *
	 * @param \WP_Post   $post Post.
	 * @param array|null $doc  From doc().
	 * @return array<string, int>
	 */
	public static function rank( $post, $doc = null ) {
		$doc    = $doc ? $doc : self::doc( $post );
		$scores = array();
		foreach ( self::index() as $item ) {
			$s = self::score( $item[0], $doc );
			if ( $s > 0 ) {
				$scores[ $item[0] ] = $s;
			}
		}
		uksort( $scores, fn( $a, $b ) => 0 !== ( $scores[ $b ] <=> $scores[ $a ] ) ? ( $scores[ $b ] <=> $scores[ $a ] ) : ( count( explode( ' ', $b ) ) <=> count( explode( ' ', $a ) ) ) );
		return $scores;
	}

	/**
	 * Whether a meaningful word of the keyword is in the page title (needed for a focus keyword).
	 *
	 * @param string $kw  Keyword.
	 * @param array  $doc From doc().
	 * @return bool
	 */
	public static function in_title( $kw, array $doc ) {
		$stop = self::stopwords();
		foreach ( explode( ' ', self::norm( $kw ) ) as $w ) {
			if ( '' !== $w && ! isset( $stop[ $w ] ) && isset( $doc['tTitle'][ self::stem( $w ) ] ) ) {
				return true;
			}
		}
		return false;
	}

	/**
	 * Who uses which keyword.
	 *
	 * @param bool $fresh Skip the cache.
	 * @return array<string, array{focus:int[],secondary:int[]}>
	 */
	public static function usage( $fresh = false ) {
		static $cache = null;
		if ( null !== $cache && ! $fresh ) {
			return $cache;
		}
		global $wpdb;
		// Yalla SEO's keys, and the Yalla Academy panel's (posts and pages edited there). Cached for the request.
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$rows  = $wpdb->get_results( $wpdb->prepare( "SELECT m.post_id, m.meta_key, m.meta_value FROM {$wpdb->postmeta} m INNER JOIN {$wpdb->posts} p ON p.ID = m.post_id WHERE m.meta_key IN (%s, %s, '_yac_focus_kw', '_yac_secondary_kw') AND m.meta_value <> '' AND p.post_status IN ('publish','future','draft','pending','private')", Meta::KEYS['focus'], Meta::KEYS['keywords'] ) );
		$usage = array();
		foreach ( (array) $rows as $r ) {
			$kind = in_array( $r->meta_key, array( Meta::KEYS['focus'], '_yac_focus_kw' ), true ) ? 'focus' : 'secondary';
			$list = 'focus' === $kind ? array( $r->meta_value ) : self::lines( str_replace( ',', "\n", (string) $r->meta_value ) );
			foreach ( $list as $kw ) {
				$k = mb_strtolower( trim( (string) $kw ) );
				if ( '' === $k ) {
					continue;
				}
				$usage[ $k ]            = $usage[ $k ] ?? array(
					'focus'     => array(),
					'secondary' => array(),
				);
				$usage[ $k ][ $kind ][] = (int) $r->post_id;
			}
		}
		$cache = $usage;
		return $usage;
	}

	/** @return array<string, int[]> Focus keywords several pages share. */
	public static function cannibalisation() {
		$out = array();
		foreach ( self::usage() as $kw => $u ) {
			$ids = array_values( array_unique( $u['focus'] ) );
			if ( count( $ids ) > 1 ) {
				$out[ $kw ] = $ids;
			}
		}
		return $out;
	}

	/** @return array<int, array{0:string,1:string}> Library keywords no page targets. */
	public static function gaps() {
		$usage = self::usage();
		$out   = array();
		foreach ( self::index() as $k => $item ) {
			if ( empty( $usage[ $k ]['focus'] ) ) {
				$out[] = $item;
			}
		}
		return $out;
	}

	/* --------------------------------------------------------------- fillers */

	/**
	 * Auto SEO title: the type's template, the plain title when that is too long.
	 *
	 * @param \WP_Post $post Post.
	 * @return string
	 */
	public static function title( $post ) {
		$t = trim( html_entity_decode( wp_strip_all_tags( Meta::render( Meta::template_of( $post->post_type ), $post ) ), ENT_QUOTES, 'UTF-8' ) );
		if ( mb_strlen( $t ) > 65 ) {
			$t = trim( html_entity_decode( wp_strip_all_tags( get_the_title( $post ) ), ENT_QUOTES, 'UTF-8' ) );
		}
		return $t;
	}

	/** @return string[] Content types Auto SEO works on. */
	public static function types() {
		return array_values( array_intersect( (array) Seo::opt( 'auto_types' ), Seo::post_types() ) );
	}

	/**
	 * Fills what a post is missing.
	 *
	 * @param int|\WP_Post  $post   Post.
	 * @param string[]|null $fields title, desc, kw (default: the setting).
	 * @return string[] Fields written.
	 */
	public static function fill_post( $post, $fields = null ) {
		$post = get_post( $post );
		if ( ! $post || 'attachment' === $post->post_type || wp_is_post_revision( $post ) ) {
			return array();
		}
		$fields  = null === $fields ? (array) Seo::opt( 'auto_fields' ) : (array) $fields;
		$auto    = Meta::auto_map( $post->ID );
		$changed = array();
		$write   = function ( $field, $val ) use ( $post, &$auto, &$changed ) {
			$key = Meta::KEYS[ $field ];
			$val = (string) $val;
			if ( '' === $val || (string) get_post_meta( $post->ID, $key, true ) === $val ) {
				return;
			}
			update_post_meta( $post->ID, $key, wp_slash( $val ) );
			$auto[ $key ] = md5( $val );
			$changed[]    = $field;
		};
		// Empty: fill. Auto (unchanged since): may refresh. Anything else belongs to a person.
		$state = function ( $field ) use ( $post, $auto ) {
			if ( '' === trim( Meta::get( $post->ID, $field ) ) ) {
				return 'empty';
			}
			return isset( $auto[ Meta::KEYS[ $field ] ] ) ? 'auto' : 'human';
		};
		// The home page's title and description are Settings › SEO › Titles (they win over the page's own).
		if ( 'page' === get_option( 'show_on_front' ) && (int) get_option( 'page_on_front' ) === $post->ID ) {
			$fields = array_diff( $fields, array( 'title', 'desc' ) );
		}
		if ( in_array( 'title', $fields, true ) && 'human' !== $state( 'title' ) ) {
			$write( 'title', self::title( $post ) );
		}
		if ( in_array( 'desc', $fields, true ) && 'human' !== $state( 'desc' ) ) {
			$desc = Meta::auto_description( $post );
			if ( mb_strlen( $desc ) >= 25 ) {
				$write( 'desc', $desc );
			}
		}
		if ( in_array( 'kw', $fields, true ) && self::index() ) {
			// An automatic focus keyword another page now targets too gives way.
			if ( 'auto' === $state( 'focus' ) ) {
				$cur    = mb_strtolower( trim( Meta::get( $post->ID, 'focus', true ) ) );
				$others = array_diff( self::usage()[ $cur ]['focus'] ?? array(), array( $post->ID ) );
				if ( $others ) {
					delete_post_meta( $post->ID, Meta::KEYS['focus'] );
					unset( $auto[ Meta::KEYS['focus'] ] );
					$changed[] = 'focus';
					self::usage( true );
				}
			}
			$need_focus = 'empty' === $state( 'focus' );
			$need_sec   = 'empty' === $state( 'keywords' );
			if ( $need_focus || $need_sec ) {
				$doc    = self::doc( $post );
				$ranked = self::rank( $post, $doc );
				$usage  = self::usage();
				$focus  = trim( Meta::get( $post->ID, 'focus' ) );
				if ( $need_focus ) {
					foreach ( $ranked as $kw => $score ) {
						if ( $score < 6 ) {
							break;
						}
						if ( ! self::in_title( $kw, $doc ) ) {
							continue;
						}
						if ( ! array_diff( $usage[ mb_strtolower( $kw ) ]['focus'] ?? array(), array( $post->ID ) ) ) {
							$focus = $kw;
							$write( 'focus', $kw );
							self::usage( true );
							break;
						}
					}
				}
				if ( $need_sec ) {
					$sec = array();
					foreach ( $ranked as $kw => $score ) {
						if ( $score < 4 || count( $sec ) >= 4 ) {
							break;
						}
						if ( 0 !== strcasecmp( $kw, $focus ) ) {
							$sec[] = $kw;
						}
					}
					if ( $sec ) {
						$write( 'keywords', implode( ', ', $sec ) );
					}
				}
			}
		}
		if ( $changed ) {
			Meta::auto_store( $post->ID, $auto );
		}
		return array_values( array_unique( $changed ) );
	}

	/**
	 * Readable alt text from an image's file name ('' when the name says nothing).
	 *
	 * @param string $file File name or path.
	 * @return string
	 */
	public static function alt_from_file( $file ) {
		$name = rawurldecode( pathinfo( (string) $file, PATHINFO_FILENAME ) );
		$name = (string) preg_replace( '/-(\d+x\d+|scaled|rotated|e\d{10,})$/i', '', $name );
		$name = (string) preg_replace( '/[-_]\d{1,2}$/', '', $name );
		$name = (string) preg_replace( '/[_\-\.+~]+/', ' ', $name );
		$name = (string) preg_replace( '/\b(img|dsc|dscn|dcim|pxl|mvimg|screenshot|screen shot|whatsapp image|photo|image|pic|untitled|copy of|final|unsplash|pexels)\b/i', ' ', $name );
		$name = (string) preg_replace( '/\b[a-f0-9]{8,}\b/i', ' ', $name );
		$name = (string) preg_replace( '/\b\d{3,}\b|\b\d+(am|pm)\b/i', ' ', $name );
		$name = trim( (string) preg_replace( '/\s+/u', ' ', $name ) );
		if ( ! preg_match( '/\p{L}{3,}/u', $name ) || mb_strlen( $name ) < 4 ) {
			return '';
		}
		$words = array();
		foreach ( explode( ' ', $name ) as $w ) {
			$words[] = ( mb_strlen( $w ) <= 5 && mb_strtoupper( $w ) === $w ) ? $w : mb_strtolower( $w );
		}
		$alt = implode( ' ', $words );
		return mb_strtoupper( mb_substr( $alt, 0, 1 ) ) . mb_substr( $alt, 1 );
	}

	/**
	 * Fills an image's missing alt text.
	 *
	 * @param int $id Attachment.
	 * @return bool Written.
	 */
	public static function fill_alt( $id ) {
		$att = get_post( (int) $id );
		if ( ! $att || 'attachment' !== $att->post_type || 0 !== strpos( (string) $att->post_mime_type, 'image/' ) ) {
			return false;
		}
		if ( '' !== trim( (string) get_post_meta( $att->ID, '_wp_attachment_image_alt', true ) ) ) {
			return false;
		}
		$file = get_attached_file( $att->ID );
		$alt  = self::alt_from_file( $file ? $file : (string) $att->guid );
		if ( '' === $alt ) {
			$alt = self::alt_from_file( (string) $att->post_title );
		}
		if ( '' === $alt && $att->post_parent ) {
			$alt = trim( html_entity_decode( wp_strip_all_tags( get_the_title( $att->post_parent ) ), ENT_QUOTES, 'UTF-8' ) );
		}
		if ( '' === $alt ) {
			return false;
		}
		$alt = mb_substr( $alt, 0, 125 );
		update_post_meta( $att->ID, '_wp_attachment_image_alt', wp_slash( $alt ) );
		$map                             = Meta::auto_map( $att->ID );
		$map['_wp_attachment_image_alt'] = md5( $alt );
		Meta::auto_store( $att->ID, $map );
		return true;
	}

	/* ------------------------------------------------------------ triggers */

	/**
	 * Fill on save.
	 *
	 * @param int      $post_id Post.
	 * @param \WP_Post $post    Post.
	 */
	public function on_save( $post_id, $post ) {
		if ( ! Seo::opt( 'auto_on_save' ) || ! $post || wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) || ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) ) {
			return;
		}
		if ( in_array( $post->post_status, array( 'auto-draft', 'trash', 'inherit' ), true ) || ! in_array( $post->post_type, self::types(), true ) ) {
			return;
		}
		self::fill_post( $post );
	}

	/**
	 * Alt text on upload.
	 *
	 * @param int $id Attachment.
	 */
	public function on_upload( $id ) {
		if ( Seo::opt( 'auto_alt_upload' ) ) {
			self::fill_alt( $id );
		}
	}

	/**
	 * One batch of ids.
	 *
	 * @param string $phase  posts|media.
	 * @param int    $offset Offset.
	 * @param int    $limit  Limit.
	 * @return array{ids:int[],total:int}
	 */
	public static function batch( $phase, $offset, $limit ) {
		if ( 'media' === $phase ) {
			$args = array(
				'post_type'      => 'attachment',
				'post_status'    => 'inherit',
				'post_mime_type' => 'image',
			);
		} else {
			$types = self::types();
			if ( ! $types ) {
				return array(
					'ids'   => array(),
					'total' => 0,
				);
			}
			$args = array(
				'post_type'   => $types,
				'post_status' => 'publish',
			);
		}
		$q = new \WP_Query(
			$args + array(
				'fields'                 => 'ids',
				'orderby'                => 'ID',
				'order'                  => 'ASC',
				'offset'                 => (int) $offset,
				'posts_per_page'         => (int) $limit,
				'update_post_term_cache' => false,
				'suppress_filters'       => true,
			)
		);
		return array(
			'ids'   => array_map( 'intval', $q->posts ),
			'total' => (int) $q->found_posts,
		);
	}

	/** @return array Coverage numbers (Overview, Auto SEO). */
	public static function stats() {
		static $stats = null;
		if ( null !== $stats ) {
			return $stats;
		}
		global $wpdb;
		$types = self::types();
		$stats = array(
			'total'     => 0,
			'no_title'  => 0,
			'no_desc'   => 0,
			'no_focus'  => 0,
			'images'    => 0,
			'no_alt'    => 0,
			'auto'      => 0,
			'cannibal'  => count( self::cannibalisation() ),
			'gaps'      => count( self::gaps() ),
			'keywords'  => count( self::index() ),
			'last_scan' => get_option( Seo::SCAN, array() ),
		);
		// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.PreparedSQLPlaceholders
		if ( $types ) {
			$ph             = implode( ',', array_fill( 0, count( $types ), '%s' ) );
			$base           = "FROM {$wpdb->posts} p LEFT JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = %s WHERE p.post_status = 'publish' AND p.post_type IN ($ph)";
			$stats['total'] = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->posts} p WHERE p.post_status = 'publish' AND p.post_type IN ($ph)", $types ) );
			foreach ( array(
				'no_title' => 'title',
				'no_desc'  => 'desc',
				'no_focus' => 'focus',
			) as $k => $f ) {
				// Missing: neither Yalla SEO's value nor one it reads (the theme's, Yoast SEO's, Rank Math's).
				$keys        = array_merge( array( Meta::KEYS[ $f ] ), Meta::FALLBACK[ $f ] ?? array() );
				$kh          = implode( ',', array_fill( 0, count( $keys ), '%s' ) );
				$stats[ $k ] = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->posts} p WHERE p.post_status = 'publish' AND p.post_type IN ($ph) AND NOT EXISTS ( SELECT 1 FROM {$wpdb->postmeta} m WHERE m.post_id = p.ID AND m.meta_key IN ($kh) AND m.meta_value <> '' )", array_merge( $types, $keys ) ) );
			}
			$stats['auto'] = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(DISTINCT p.ID) $base AND m.meta_value IS NOT NULL", array_merge( array( Meta::AUTO ), $types ) ) );
		}
		$stats['images'] = (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type = 'attachment' AND post_mime_type LIKE 'image/%'" );
		$stats['no_alt'] = (int) $wpdb->get_var( "SELECT COUNT(DISTINCT p.ID) FROM {$wpdb->posts} p LEFT JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = '_wp_attachment_image_alt' WHERE p.post_type = 'attachment' AND p.post_mime_type LIKE 'image/%' AND ( m.meta_value IS NULL OR m.meta_value = '' )" );
		// phpcs:enable
		return $stats;
	}

	/**
	 * Allowed fields from a request.
	 *
	 * @param mixed $raw Raw.
	 * @return string[]
	 */
	public static function fields_from( $raw ) {
		$all  = array( 'title', 'desc', 'kw', 'alt' );
		$list = is_array( $raw ) ? array_map( 'sanitize_key', $raw ) : array_filter( array_map( 'sanitize_key', explode( ',', (string) $raw ) ) );
		$list = array_values( array_intersect( $all, $list ) );
		return $list ? $list : array_values( array_intersect( $all, (array) Seo::opt( 'auto_fields' ) ) );
	}

	/** The scanner (Yalla Admin › SEO › Auto SEO), in batches. */
	public static function ajax_scan() {
		check_ajax_referer( 'yalla_lms_seo_scan', 'nonce' );
		if ( ! \YallaLMS\Admin\Access::can( 'seo' ) ) {
			wp_send_json_error( array( 'message' => __( 'You are not allowed to do this.', 'yalla-lms' ) ), 403 );
		}
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- checked above.
		$phase  = isset( $_POST['phase'] ) && 'media' === $_POST['phase'] ? 'media' : 'posts';
		$offset = isset( $_POST['offset'] ) ? absint( $_POST['offset'] ) : 0;
		$fields = self::fields_from( isset( $_POST['fields'] ) ? sanitize_text_field( wp_unslash( $_POST['fields'] ) ) : '' );
		// phpcs:enable
		$size = 'media' === $phase ? 40 : 12;
		if ( 'posts' === $phase && ! array_intersect( array( 'title', 'desc', 'kw' ), $fields ) ) {
			$phase  = 'media';
			$offset = 0;
		}
		$blank = array(
			'title' => 0,
			'desc'  => 0,
			'kw'    => 0,
			'alt'   => 0,
			'items' => 0,
		);
		if ( 'posts' === $phase && 0 === $offset ) {
			set_transient( 'yalla_lms_seo_scan_run', $blank, HOUR_IN_SECONDS );
		}
		$run   = get_transient( 'yalla_lms_seo_scan_run' );
		$run   = is_array( $run ) ? $run : $blank;
		$items = array();
		$res   = ( 'media' === $phase && ! in_array( 'alt', $fields, true ) ) ? array(
			'ids'   => array(),
			'total' => 0,
		) : self::batch( $phase, $offset, $size );
		foreach ( $res['ids'] as $id ) {
			if ( 'media' === $phase ) {
				if ( self::fill_alt( $id ) ) {
					++$run['alt'];
					$items[] = array(
						'title' => html_entity_decode( get_the_title( $id ), ENT_QUOTES, 'UTF-8' ),
						'keys'  => array( 'alt' ),
						'edit'  => (string) get_edit_post_link( $id, 'raw' ),
						'focus' => '',
					);
				}
			} else {
				$changed = self::fill_post( $id, $fields );
				if ( $changed ) {
					$keys = array_values(
						array_unique(
							array_map(
								fn( $f ) => in_array( $f, array( 'focus', 'keywords' ), true ) ? 'kw' : $f,
								$changed
							)
						)
					);
					foreach ( $keys as $k ) {
						++$run[ $k ];
					}
					$items[] = array(
						'title' => html_entity_decode( get_the_title( $id ), ENT_QUOTES, 'UTF-8' ),
						'keys'  => $keys,
						'focus' => Meta::get( $id, 'focus', true ),
						'edit'  => (string) get_edit_post_link( $id, 'raw' ),
					);
				}
			}
			++$run['items'];
		}
		$next = $offset + count( $res['ids'] );
		$done = false;
		if ( $next >= $res['total'] || ! $res['ids'] ) {
			if ( 'posts' === $phase && in_array( 'alt', $fields, true ) ) {
				$phase = 'media';
				$next  = 0;
			} else {
				$done = true;
			}
		}
		set_transient( 'yalla_lms_seo_scan_run', $run, HOUR_IN_SECONDS );
		if ( $done ) {
			update_option(
				Seo::SCAN,
				array(
					'time'    => time(),
					'changed' => $run,
					'by'      => get_current_user_id(),
				),
				false
			);
			delete_transient( 'yalla_lms_seo_scan_run' );
		}
		wp_send_json_success(
			array(
				'phase'  => $phase,
				'offset' => $next,
				'total'  => $res['total'],
				'done'   => $done,
				'run'    => $run,
				'items'  => $items,
			)
		);
	}

	/** The daily run over the whole site (about 25 seconds, then it stops until tomorrow). */
	public static function cron() {
		if ( ! Seo::enabled() || ! Seo::opt( 'auto_daily' ) ) {
			return;
		}
		$start  = microtime( true );
		$fields = self::fields_from( '' );
		$run    = array(
			'title' => 0,
			'desc'  => 0,
			'kw'    => 0,
			'alt'   => 0,
			'items' => 0,
		);
		foreach ( array( 'posts', 'media' ) as $phase ) {
			if ( 'media' === $phase && ! in_array( 'alt', $fields, true ) ) {
				continue;
			}
			$offset = 0;
			do {
				$res = self::batch( $phase, $offset, 50 );
				foreach ( $res['ids'] as $id ) {
					if ( 'media' === $phase ) {
						$run['alt'] += self::fill_alt( $id ) ? 1 : 0;
					} else {
						foreach ( self::fill_post( $id, $fields ) as $f ) {
							$k = in_array( $f, array( 'focus', 'keywords' ), true ) ? 'kw' : $f;
							++$run[ $k ];
						}
					}
					++$run['items'];
				}
				$offset += count( $res['ids'] );
			} while ( $res['ids'] && $offset < $res['total'] && microtime( true ) - $start < 25 );
		}
		update_option(
			Seo::SCAN,
			array(
				'time'    => time(),
				'changed' => $run,
				'by'      => 0,
			),
			false
		);
	}

	/* --------------------------------------------------- content gap drafts */

	/**
	 * A keyword as a title (acronyms kept).
	 *
	 * @param string $kw Keyword.
	 * @return string
	 */
	public static function kw_title( $kw ) {
		if ( preg_match( '/\p{Arabic}/u', $kw ) ) {
			return trim( $kw );
		}
		$small = array( 'a', 'an', 'the', 'for', 'to', 'of', 'in', 'on', 'and', 'or', 'vs', 'at', 'by', 'with', 've', 'ile', 'için' );
		$words = explode( ' ', trim( $kw ) );
		foreach ( $words as $i => $w ) {
			if ( mb_strtoupper( $w ) === $w && preg_match( '/\p{L}/u', $w ) ) {
				continue;
			}
			$words[ $i ] = ( $i > 0 && in_array( mb_strtolower( $w ), $small, true ) ) ? mb_strtolower( $w ) : mb_strtoupper( mb_substr( $w, 0, 1 ) ) . mb_substr( $w, 1 );
		}
		$title = implode( ' ', $words );
		if ( preg_match( '/^(what|how|when|why|is|can|which|who|كيف|ما|ماذا|لماذا|متى|هل|nasıl|ne|neden|hangi)\b/iu', $kw ) ) {
			$title .= preg_match( '/\p{Arabic}/u', $kw ) ? '؟' : '?';
		}
		return $title;
	}

	/**
	 * Headings that suit a keyword's intent.
	 *
	 * @param string $kw    Keyword.
	 * @param string $group Group.
	 * @return string[]
	 */
	public static function outline( $kw, $group ) {
		$k   = mb_strtolower( $kw );
		$faq = __( 'Frequently asked questions', 'yalla-lms' );
		if ( preg_match( '/\b(vs|versus)\b|مقابل|أم\s|ya da/u', $k ) ) {
			return array( __( 'At a glance', 'yalla-lms' ), __( 'The key differences', 'yalla-lms' ), __( 'Which one is right for you', 'yalla-lms' ), $faq );
		}
		if ( preg_match( '/^(how to|how do|كيف|nasıl)/u', $k ) ) {
			return array( __( 'What you need before you start', 'yalla-lms' ), __( 'Step by step', 'yalla-lms' ), __( 'Tips from our instructors', 'yalla-lms' ), __( 'Common mistakes', 'yalla-lms' ), $faq );
		}
		if ( 'questions' === $group || preg_match( '/^(what|why|when|is|can|which|who|ما|ماذا|لماذا|متى|هل|ne|neden|hangi)\b/u', $k ) ) {
			return array( __( 'The short answer', 'yalla-lms' ), __( 'Why it matters', 'yalla-lms' ), __( 'Step by step', 'yalla-lms' ), __( 'Common mistakes', 'yalla-lms' ), $faq );
		}
		switch ( $group ) {
			case 'courses':
				return array( __( 'Who this course is for', 'yalla-lms' ), __( 'What you will learn', 'yalla-lms' ), __( 'How the course works', 'yalla-lms' ), __( 'Your instructor', 'yalla-lms' ), __( 'Price and enrolment', 'yalla-lms' ), $faq );
			case 'career':
				return array( __( 'What the work involves', 'yalla-lms' ), __( 'The skills you need', 'yalla-lms' ), __( 'How to get started', 'yalla-lms' ), __( 'How our courses help', 'yalla-lms' ), $faq );
			case 'locations':
				return array( __( 'Learning near you', 'yalla-lms' ), __( 'Online or in person', 'yalla-lms' ), __( 'Dates and how to enrol', 'yalla-lms' ), $faq );
			case 'brand':
				return array( __( 'About us', 'yalla-lms' ), __( 'Our courses', 'yalla-lms' ), __( 'Our instructors', 'yalla-lms' ), __( 'Contact us', 'yalla-lms' ) );
		}
		return array( __( 'What it is', 'yalla-lms' ), __( 'Who it is for', 'yalla-lms' ), __( 'What you will learn', 'yalla-lms' ), __( 'How to start', 'yalla-lms' ), $faq );
	}

	/**
	 * A draft post for a content gap, with its outline and focus keyword.
	 *
	 * @param string $kw    Keyword.
	 * @param string $group Group.
	 * @return int|\WP_Error
	 */
	public static function create_draft( $kw, $group ) {
		$title = self::kw_title( $kw );
		$html  = '<!-- wp:paragraph --><p></p><!-- /wp:paragraph -->' . "\n\n";
		foreach ( self::outline( $kw, $group ) as $h2 ) {
			$html .= '<!-- wp:heading --><h2 class="wp-block-heading">' . esc_html( $h2 ) . '</h2><!-- /wp:heading -->' . "\n\n" . '<!-- wp:paragraph --><p></p><!-- /wp:paragraph -->' . "\n\n";
		}
		$seo = $title . ' ' . Meta::sep() . ' ' . wp_strip_all_tags( get_bloginfo( 'name' ) );
		if ( mb_strlen( $seo ) > 65 ) {
			$seo = $title;
		}
		$id = wp_insert_post(
			array(
				'post_type'    => 'post',
				'post_status'  => 'draft',
				'post_title'   => $title,
				'post_content' => $html,
				'post_author'  => get_current_user_id(),
				'meta_input'   => array(
					Meta::KEYS['focus'] => $kw,
					Meta::KEYS['title'] => $seo,
				),
			),
			true
		);
		if ( is_wp_error( $id ) ) {
			return $id;
		}
		self::usage( true );
		Meta::auto_store( $id, array( Meta::KEYS['title'] => md5( $seo ) ) + Meta::auto_map( $id ) );
		return $id;
	}
}
