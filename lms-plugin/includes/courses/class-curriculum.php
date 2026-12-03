<?php
/**
 * A course's curriculum: topics and the items inside them, in order.
 *
 * Tree shape (what the Course Builder sends and receives):
 * [ { id, title, summary, items: [ { type: lesson|exam|assignment|live, id } ] } ]
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use YallaLMS\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Curriculum {

	const TYPES = array( 'lesson', 'exam', 'assignment', 'live' );

	/** @var array<int,array> Request cache. */
	private static $cache = array();

	private static function table() {
		return Installer::table( 'curriculum' );
	}

	/**
	 * Topics with their items, each item enriched with title, status and the
	 * fields the builder and the learning page need.
	 */
	public static function tree( $course_id ) {
		$course_id = (int) $course_id;
		if ( isset( self::$cache[ $course_id ] ) ) {
			return self::$cache[ $course_id ];
		}
		global $wpdb;
		$rows   = $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::table() . ' WHERE course_id = %d ORDER BY sort ASC, id ASC', $course_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$topics = array();
		$index  = array();
		// Every item's post and meta in two queries, not two per item.
		$ids = array();
		foreach ( (array) $rows as $r ) {
			if ( 'topic' !== $r['item_type'] && (int) $r['item_id'] ) {
				$ids[] = (int) $r['item_id'];
			}
		}
		if ( $ids ) {
			_prime_post_caches( array_unique( $ids ), false, true );
		}
		foreach ( (array) $rows as $r ) {
			if ( 'topic' === $r['item_type'] ) {
				$index[ (int) $r['id'] ] = count( $topics );
				$topics[]                = array(
					'id'      => (int) $r['id'],
					'title'   => \YallaLMS\I18n\Content::topic_title( $course_id, (int) $r['id'], (string) $r['title'] ),
					'summary' => \YallaLMS\I18n\Content::topic_summary( $course_id, (int) $r['id'], (string) $r['summary'] ),
					'items'   => array(),
				);
			}
		}
		foreach ( (array) $rows as $r ) {
			if ( 'topic' !== $r['item_type'] && isset( $index[ (int) $r['topic_id'] ] ) ) {
				$item = self::describe( $r['item_type'], (int) $r['item_id'] );
				if ( $item ) {
					$topics[ $index[ (int) $r['topic_id'] ] ]['items'][] = $item;
				}
			}
		}
		self::$cache[ $course_id ] = $topics;
		return $topics;
	}

	/**
	 * A course's sections as saved (no translation): section id => [ title, summary ], in order.
	 *
	 * @param int $course_id Course.
	 * @return array<int, array{0:string,1:string}>
	 */
	public static function topic_rows( $course_id ) {
		global $wpdb;
		$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT id, title, summary FROM ' . self::table() . " WHERE course_id = %d AND item_type = 'topic' ORDER BY sort ASC, id ASC", (int) $course_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$out  = array();
		foreach ( (array) $rows as $r ) {
			$out[ (int) $r['id'] ] = array( (string) $r['title'], (string) $r['summary'] );
		}
		return $out;
	}

	/** Title, status, url and type-specific details of one item. */
	public static function describe( $type, $id ) {
		$item = array(
			'type' => $type,
			'id'   => (int) $id,
		);
		if ( in_array( $type, array( 'lesson', 'assignment' ), true ) ) {
			$post = get_post( $id );
			if ( ! $post || 'trash' === $post->post_status ) {
				return null;
			}
			$item['title']  = \YallaLMS\I18n\Content::title( $post );
			$item['status'] = $post->post_status;
			$item['url']    = get_permalink( $post );
			if ( 'lesson' === $type ) {
				$meta              = Lesson::settings( $id );
				$item['preview']   = (bool) $meta['preview'];
				$item['runtime']   = (int) ( isset( $meta['video']['runtime'] ) ? $meta['video']['runtime'] : 0 );
				$item['has_video'] = Video::has( $meta['video'] );
			}
			return $item;
		}
		/**
		 * Exams and live classes come from their own modules.
		 *
		 * @param array|null $item Item with at least a title, or null when it no longer exists.
		 * @param string     $type exam | live.
		 * @param int        $id   Item id.
		 */
		return apply_filters(
			'yalla_lms_curriculum_item',
			array_merge(
				$item,
				array(
					'title'  => '',
					'status' => 'publish',
					'url'    => '',
				)
			),
			$type,
			$id
		);
	}

	/** Items in course order, flattened (used for next/previous and progress). */
	public static function items( $course_id ) {
		$out = array();
		foreach ( self::tree( $course_id ) as $t ) {
			foreach ( $t['items'] as $i ) {
				if ( 'publish' === $i['status'] ) {
					$i['topic'] = $t['id'];
					$out[]      = $i;
				}
			}
		}
		return $out;
	}

	/** Course that holds an item (0 when none). */
	public static function course_of( $type, $id ) {
		if ( in_array( $type, array( 'lesson', 'assignment' ), true ) ) {
			$c = (int) get_post_meta( $id, '_yl_course_id', true );
			if ( $c ) {
				return $c;
			}
		}
		global $wpdb;
		return (int) $wpdb->get_var( $wpdb->prepare( 'SELECT course_id FROM ' . self::table() . ' WHERE item_type = %s AND item_id = %d LIMIT 1', $type, $id ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * Replaces the curriculum with the given tree. Topic ids that already
	 * exist are kept, so links to topics survive reordering.
	 *
	 * @return array|\WP_Error The saved tree.
	 */
	public static function save( $course_id, array $tree ) {
		global $wpdb;
		$course_id = (int) $course_id;
		$t         = self::table();
		$existing  = array_map( 'intval', (array) $wpdb->get_col( $wpdb->prepare( "SELECT id FROM {$t} WHERE course_id = %d AND item_type = 'topic'", $course_id ) ) ); // phpcs:ignore WordPress.DB
		$keep      = array();
		$sort      = 0;
		$seen      = array();

		$wpdb->query( 'START TRANSACTION' ); // phpcs:ignore WordPress.DB
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$t} WHERE course_id = %d AND item_type <> 'topic'", $course_id ) ); // phpcs:ignore WordPress.DB

		foreach ( $tree as $topic ) {
			$title = isset( $topic['title'] ) ? sanitize_text_field( (string) $topic['title'] ) : '';
			if ( '' === $title ) {
				$wpdb->query( 'ROLLBACK' ); // phpcs:ignore WordPress.DB
				return new \WP_Error( 'topic_title', __( 'Every topic needs a title.', 'yalla-lms' ) );
			}
			$row = array(
				'course_id' => $course_id,
				'topic_id'  => 0,
				'item_type' => 'topic',
				'item_id'   => 0,
				'title'     => $title,
				'summary'   => isset( $topic['summary'] ) ? sanitize_textarea_field( (string) $topic['summary'] ) : '',
				'sort'      => $sort++,
			);
			$tid = isset( $topic['id'] ) ? (int) $topic['id'] : 0;
			if ( $tid && in_array( $tid, $existing, true ) ) {
				$wpdb->update( $t, $row, array( 'id' => $tid ) ); // phpcs:ignore WordPress.DB
			} else {
				$wpdb->insert( $t, $row ); // phpcs:ignore WordPress.DB
				$tid = (int) $wpdb->insert_id;
			}
			$keep[] = $tid;

			foreach ( isset( $topic['items'] ) ? (array) $topic['items'] : array() as $item ) {
				$type = isset( $item['type'] ) ? (string) $item['type'] : '';
				$id   = isset( $item['id'] ) ? (int) $item['id'] : 0;
				if ( ! in_array( $type, self::TYPES, true ) || ! $id || isset( $seen[ $type . $id ] ) ) {
					continue;
				}
				$seen[ $type . $id ] = true;
				$wpdb->insert( // phpcs:ignore WordPress.DB
					$t,
					array(
						'course_id' => $course_id,
						'topic_id'  => $tid,
						'item_type' => $type,
						'item_id'   => $id,
						'title'     => '',
						'summary'   => '',
						'sort'      => $sort++,
					)
				);
				if ( in_array( $type, array( 'lesson', 'assignment' ), true ) ) {
					update_post_meta( $id, '_yl_course_id', $course_id );
				}
			}
		}
		$gone = array_diff( $existing, $keep );
		if ( $gone ) {
			$wpdb->query( "DELETE FROM {$t} WHERE id IN (" . implode( ',', array_map( 'intval', $gone ) ) . ')' ); // phpcs:ignore WordPress.DB
		}
		$wpdb->query( 'COMMIT' ); // phpcs:ignore WordPress.DB
		unset( self::$cache[ $course_id ] );
		do_action( 'yalla_lms_curriculum_saved', $course_id );
		return self::tree( $course_id );
	}

	/** Counts for course cards: lessons, exams, assignments, total runtime. */
	public static function stats( $course_id ) {
		$out = array(
			'topics'      => 0,
			'lessons'     => 0,
			'exams'       => 0,
			'assignments' => 0,
			'live'        => 0,
			'runtime'     => 0,
		);
		foreach ( self::tree( $course_id ) as $t ) {
			++$out['topics'];
			foreach ( $t['items'] as $i ) {
				if ( 'publish' !== $i['status'] ) {
					continue;
				}
				$key = 'lesson' === $i['type'] ? 'lessons' : ( 'exam' === $i['type'] ? 'exams' : ( 'assignment' === $i['type'] ? 'assignments' : 'live' ) );
				++$out[ $key ];
				$out['runtime'] += isset( $i['runtime'] ) ? (int) $i['runtime'] : 0;
			}
		}
		return $out;
	}

	public static function flush( $course_id = 0 ) {
		if ( $course_id ) {
			unset( self::$cache[ (int) $course_id ] );
		} else {
			self::$cache = array();
		}
	}
}
