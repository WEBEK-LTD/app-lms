<?php
/**
 * The demo content in the site's other language: every course, lesson,
 * assignment, exam, path, post, category and instructor the demo made gets
 * its wording from the demo's text in that language (English and Arabic).
 * Only what still says the demo's own words is filled; whatever someone
 * changed or translated is kept. Exam questions keep their language.
 *
 * Also gives the theme's starter pages the template's About and Questions
 * text in each language while they are filled.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Demo;

use YallaLMS\Courses\Course;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Exams\Exam;
use YallaLMS\I18n\Content;
use YallaLMS\I18n\Fill;

defined( 'ABSPATH' ) || exit;

final class Demo_Fill {

	/** @var array<string, callable> The starter text filters while a fill runs. */
	private static $starter = array();

	public static function register() {
		add_filter( Fill::FILTER, array( __CLASS__, 'starter_on' ), 5, 2 );
		add_filter( Fill::FILTER, array( __CLASS__, 'fill' ), 10, 2 );
		add_filter( Fill::FILTER, array( __CLASS__, 'starter_off' ), 90, 2 );
	}

	/**
	 * The demo's language for a locale: en, ar, or '' (no demo text in it).
	 *
	 * @param string $locale Locale.
	 * @return string
	 */
	public static function lang_of( $locale ) {
		if ( 0 === strpos( (string) $locale, 'ar' ) ) {
			return 'ar';
		}
		return 0 === strpos( (string) $locale, 'en' ) ? 'en' : '';
	}

	/**
	 * While the theme fills its starter pages, they take the template's own
	 * About and Questions text in the language being read (the demo's starter
	 * did the same when it made them).
	 *
	 * @param int    $n      Count so far.
	 * @param string $locale Locale.
	 * @return int
	 */
	public static function starter_on( $n, $locale ) {
		unset( $locale );
		$r = Demo::record();
		if ( ! $r || empty( $r['starter'] ) ) {
			return $n;
		}
		$template = isset( $r['template'] ) ? (string) $r['template'] : '';
		foreach ( array( 'story', 'values', 'cta', 'faq' ) as $key ) {
			$cb = function ( $value ) use ( $key, $template ) {
				$lang = self::lang_of( determine_locale() );
				$d    = '' !== $lang ? self::data( $lang, $template ) : array();
				return ! empty( $d[ $key ] ) && is_array( $d[ $key ] ) ? $d[ $key ] : $value;
			};
			self::$starter[ 'yalla_theme_starter_' . $key ] = $cb;
			add_filter( 'yalla_theme_starter_' . $key, $cb, 50 );
		}
		return $n;
	}

	/**
	 * Removes the filters starter_on() added.
	 *
	 * @param int    $n      Count so far.
	 * @param string $locale Locale.
	 * @return int
	 */
	public static function starter_off( $n, $locale ) {
		unset( $locale );
		foreach ( self::$starter as $tag => $cb ) {
			remove_filter( $tag, $cb, 50 );
		}
		self::$starter = array();
		return $n;
	}

	/**
	 * Demo data, read once per language.
	 *
	 * @param string $lang     en or ar.
	 * @param string $template Template.
	 * @return array
	 */
	private static function data( $lang, $template ) {
		static $cache = array();
		$k            = $lang . '|' . $template;
		if ( ! isset( $cache[ $k ] ) ) {
			$cache[ $k ] = Demo::data( $lang, $template );
		}
		return $cache[ $k ];
	}

	/**
	 * Fills the demo content in a language.
	 *
	 * @param int    $n      Count so far.
	 * @param string $locale Locale.
	 * @return int
	 */
	public static function fill( $n, $locale ) {
		$r    = Demo::record();
		$lang = self::lang_of( $locale );
		if ( ! $r || empty( $r['done'] ) || '' === $lang || ( $r['lang'] ?? '' ) === $lang ) {
			return $n;
		}
		$template = isset( $r['template'] ) ? (string) $r['template'] : '';
		$from     = self::data( (string) $r['lang'], $template );
		$to       = self::data( $lang, $template );
		$posts    = isset( $r['items']['posts'] ) && is_array( $r['items']['posts'] ) ? $r['items']['posts'] : array();
		$by_name  = function ( $type ) use ( $posts ) {
			$out = array();
			foreach ( isset( $posts[ $type ] ) ? (array) $posts[ $type ] : array() as $id ) {
				$p = get_post( (int) $id );
				if ( $p ) {
					$out[ urldecode( $p->post_name ) ] = $p;
				}
			}
			return $out;
		};
		$f        = new self();

		// Courses, with their sections, lessons, assignments, exams and product.
		$courses = $by_name( Post_Types::COURSE );
		$lessons = $by_name( Post_Types::LESSON );
		$tasks   = $by_name( Post_Types::ASSIGNMENT );
		$exams   = $by_name( Exam::TYPE );
		foreach ( $from['courses'] as $slug => $c ) {
			$post = $courses[ $slug ] ?? null;
			$t    = $to['courses'][ $slug ] ?? null;
			if ( ! $post || ! $t ) {
				continue;
			}
			$n      += $f->post( $post, $locale, $c, $t, array( 'title', 'excerpt', 'content' ) );
			$n      += $f->course_texts( $post->ID, $locale, $c, $t );
			$n      += $f->topics( $post->ID, $locale, $c, $t );
			$product = (int) Course::get( $post->ID, 'wc_product_id' );
			$p       = $product ? get_post( $product ) : null;
			if ( $p && 'product' === $p->post_type && Content::same_words( $p->post_title, $c['title'] ) && Content::fill( $p->ID, $locale, array( 'title' => $t['title'] ) ) ) {
				++$n;
			}
			foreach ( $c['topics'] as $ti => $topic ) {
				foreach ( $topic['items'] as $ii => $it ) {
					$other = $t['topics'][ $ti ]['items'][ $ii ] ?? null;
					if ( ! $other ) {
						continue;
					}
					if ( 'lesson' === $it['type'] && isset( $lessons[ $it['slug'] ] ) ) {
						$n += $f->post(
							$lessons[ $it['slug'] ],
							$locale,
							array(
								'title'   => $it['title'],
								'content' => $it['body'],
							),
							array(
								'title'   => $other['title'],
								'content' => $other['body'],
							),
							array( 'title', 'content' )
						);
					} elseif ( 'assignment' === $it['type'] && isset( $tasks[ $it['key'] ], $from['assignments'][ $it['key'] ], $to['assignments'][ $it['key'] ] ) ) {
						$a  = $from['assignments'][ $it['key'] ];
						$b  = $to['assignments'][ $it['key'] ];
						$n += $f->post(
							$tasks[ $it['key'] ],
							$locale,
							array(
								'title'   => $a['title'],
								'content' => $a['body'],
							),
							array(
								'title'   => $b['title'],
								'content' => $b['body'],
							),
							array( 'title', 'content' )
						);
					} elseif ( 'exam' === $it['type'] && isset( $exams[ $it['key'] ], $from['exams'][ $it['key'] ], $to['exams'][ $it['key'] ] ) ) {
						$a  = $from['exams'][ $it['key'] ];
						$b  = $to['exams'][ $it['key'] ];
						$n += $f->post(
							$exams[ $it['key'] ],
							$locale,
							array(
								'title'   => $a['title'],
								'content' => array( $a['content'] ),
							),
							array(
								'title'   => $b['title'],
								'content' => array( $b['content'] ),
							),
							array( 'title', 'content' )
						);
					}
				}
			}
		}

		// The learning path.
		if ( ! empty( $from['path']['slug'] ) && ! empty( $to['path'] ) ) {
			$paths = $by_name( 'yalla_path' );
			$post  = $paths[ $from['path']['slug'] ] ?? null;
			if ( $post ) {
				$n  += $f->post( $post, $locale, $from['path'], $to['path'], array( 'title', 'excerpt', 'content' ) );
				$put = array();
				foreach ( array(
					'note'     => '_yalla_path_note',
					'facts'    => '_yalla_path_facts',
					'outcomes' => '_yalla_path_outcomes',
				) as $field => $meta ) {
					$was = is_array( $from['path'][ $field ] ?? null ) ? implode( "\n", $from['path'][ $field ] ) : (string) ( $from['path'][ $field ] ?? '' );
					$now = is_array( $to['path'][ $field ] ?? null ) ? implode( "\n", $to['path'][ $field ] ) : (string) ( $to['path'][ $field ] ?? '' );
					if ( '' !== $now && trim( (string) Content::raw_meta( $post->ID, $meta ) ) === trim( $was ) ) {
						$put[ $field ] = $now;
					}
				}
				if ( $put && Content::fill( $post->ID, $locale, $put ) ) {
					++$n;
				}
			}
		}

		// Journal posts.
		$journal = $by_name( 'post' );
		foreach ( $from['posts'] as $i => $p ) {
			if ( isset( $journal[ $p['slug'] ], $to['posts'][ $i ] ) && $to['posts'][ $i ]['slug'] === $p['slug'] ) {
				$n += $f->post(
					$journal[ $p['slug'] ],
					$locale,
					array(
						'title'   => $p['title'],
						'excerpt' => $p['excerpt'],
						'content' => $p['body'],
					),
					array(
						'title'   => $to['posts'][ $i ]['title'],
						'excerpt' => $to['posts'][ $i ]['excerpt'],
						'content' => $to['posts'][ $i ]['body'],
					),
					array( 'title', 'excerpt', 'content' )
				);
			}
		}

		// Categories.
		foreach ( $from['categories'] as $key => $c ) {
			$term = get_term_by( 'slug', 'demo-' . $key, Post_Types::CATEGORY );
			if ( $term && isset( $to['categories'][ $key ] ) && Content::same_words( $term->name, $c[0] ) && Content::fill_term(
				$term->term_id,
				$locale,
				array(
					'name'        => $to['categories'][ $key ][0],
					'description' => $to['categories'][ $key ][1],
				)
			) ) {
				++$n;
			}
		}
		$guides = get_term_by( 'slug', 'guides', 'category' );
		if ( $guides && Content::same_words( $guides->name, $from['guides'] ) && ! empty( $to['guides'] ) && Content::fill_term( $guides->term_id, $locale, array( 'name' => $to['guides'] ) ) ) {
			++$n;
		}

		// Instructors: headline and bio.
		foreach ( isset( $r['items']['users'] ) ? (array) $r['items']['users'] : array() as $uid ) {
			$u   = get_userdata( (int) $uid );
			$key = $u ? preg_replace( '/^demo-|-\d+$/', '', $u->user_login ) : '';
			if ( ! $u || ! isset( $from['instructors'][ $key ], $to['instructors'][ $key ] ) ) {
				continue;
			}
			$put  = array();
			$was  = $from['instructors'][ $key ];
			$then = $to['instructors'][ $key ];
			if ( Content::same_words( $u->display_name, trim( $was['first'] . ' ' . $was['last'] ) ) ) {
				$put['name'] = trim( $then['first'] . ' ' . $then['last'] );
			}
			if ( Content::same_words( (string) get_user_meta( $u->ID, 'first_name', true ), $was['first'] ) ) {
				$put['first'] = $then['first'];
			}
			if ( Content::same_words( (string) get_user_meta( $u->ID, 'last_name', true ), $was['last'] ) ) {
				$put['last'] = $then['last'];
			}
			if ( Content::same_words( (string) get_user_meta( $u->ID, 'yalla_headline', true ), $from['instructors'][ $key ]['headline'] ) ) {
				$put['headline'] = $to['instructors'][ $key ]['headline'];
			}
			if ( Content::same_words( (string) $u->description, $from['instructors'][ $key ]['bio'] ) ) {
				$put['bio'] = $to['instructors'][ $key ]['bio'];
			}
			if ( $put && Content::fill_user( $u->ID, $locale, $put ) ) {
				++$n;
			}
		}
		// The site's name, when it is still the template's.
		if ( ! empty( $from['name'] ) && ! empty( $to['name'] ) && Content::same_words( (string) get_option( 'blogname' ), (string) $from['name'] ) ) {
			$n += Content::fill_site( $locale, array( 'blogname' => $to['name'] ) );
		}
		Curriculum::flush();
		return (int) $n;
	}

	/**
	 * One post's title, excerpt and text, where the post still says the
	 * demo's words.
	 *
	 * @param \WP_Post $post   Post.
	 * @param string   $locale Locale.
	 * @param array    $was    Demo text it was made from (content: text blocks).
	 * @param array    $now    Demo text in the language.
	 * @param string[] $fields Fields.
	 * @return int 1 when something was filled.
	 */
	private function post( $post, $locale, array $was, array $now, array $fields ) {
		$put = array();
		foreach ( $fields as $f ) {
			if ( ! isset( $was[ $f ], $now[ $f ] ) ) {
				continue;
			}
			if ( 'content' === $f ) {
				$blocks = (array) $now[ $f ];
				if ( Content::same_words( $post->post_content, Demo::html( (array) $was[ $f ] ) ) ) {
					$put['content'] = Demo::html( $blocks, self::pictures( $post->post_content ) );
				}
				continue;
			}
			$col = 'title' === $f ? 'post_title' : 'post_excerpt';
			if ( Content::same_words( (string) $post->$col, (string) $was[ $f ] ) ) {
				$put[ $f ] = (string) $now[ $f ];
			}
		}
		return $put && Content::fill( $post->ID, $locale, $put ) ? 1 : 0;
	}

	/**
	 * A course's lists (what you'll learn, requirements, audience, materials).
	 *
	 * @param int    $id     Course.
	 * @param string $locale Locale.
	 * @param array  $was    Demo course it was made from.
	 * @param array  $now    Demo course in the language.
	 * @return int
	 */
	private function course_texts( $id, $locale, array $was, array $now ) {
		$put = array();
		foreach ( Content::COURSE_FIELDS as $f ) {
			if ( isset( $was[ $f ], $now[ $f ] ) && trim( Content::original( $id, $f ) ) === trim( implode( "\n", (array) $was[ $f ] ) ) ) {
				$put[ $f ] = implode( "\n", (array) $now[ $f ] );
			}
		}
		return $put && Content::fill( $id, $locale, $put ) ? 1 : 0;
	}

	/**
	 * A course's section titles and summaries, section by section, when the
	 * sections are still the demo's.
	 *
	 * @param int    $id     Course.
	 * @param string $locale Locale.
	 * @param array  $was    Demo course it was made from.
	 * @param array  $now    Demo course in the language.
	 * @return int
	 */
	private function topics( $id, $locale, array $was, array $now ) {
		$rows = Curriculum::topic_rows( $id );
		if ( count( $rows ) !== count( $was['topics'] ) ) {
			return 0;
		}
		$put = array();
		$i   = 0;
		foreach ( $rows as $tid => $row ) {
			$a = $was['topics'][ $i ] ?? null;
			$b = $now['topics'][ $i ] ?? null;
			++$i;
			if ( ! $a || ! $b || ! Content::same_words( $row[0], $a['title'] ) ) {
				return 0;
			}
			$put[ $tid ] = array( $b['title'], Content::same_words( $row[1], (string) $a['summary'] ) ? (string) $b['summary'] : '' );
		}
		return Content::fill_topics( $id, $locale, $put ) ? 1 : 0;
	}

	/**
	 * The pictures already in a post's text, in order: the translated text
	 * shows the same ones (no new copies in the media library).
	 *
	 * @param string $html Post text.
	 * @return callable For Demo::html().
	 */
	private static function pictures( $html ) {
		$list = array();
		if ( preg_match_all( '/<img\s[^>]*>/i', (string) $html, $m ) ) {
			foreach ( $m[0] as $tag ) {
				$a = array();
				foreach ( array( 'src', 'width', 'height', 'class' ) as $attr ) {
					$a[ $attr ] = preg_match( '/\s' . $attr . '="([^"]*)"/i', $tag, $v ) ? html_entity_decode( $v[1], ENT_QUOTES, 'UTF-8' ) : '';
				}
				$list[] = array(
					'id'     => preg_match( '/wp-image-(\d+)/', $a['class'], $id ) ? (int) $id[1] : 0,
					'url'    => $a['src'],
					'width'  => (int) $a['width'],
					'height' => (int) $a['height'],
				);
			}
		}
		return function () use ( &$list ) {
			return $list ? array_shift( $list ) : null;
		};
	}
}
