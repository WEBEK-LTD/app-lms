<?php
/**
 * Question bank: storage, search and categories.
 *
 * @package YallaExams
 */

namespace YallaExams\Models;

use YallaExams\Core\Hooks;
use YallaExams\Core\Installer;
use YallaExams\Grading\Question_Types;

defined( 'ABSPATH' ) || exit;

final class Question {

	/** @var array<int,array> */
	private static $cache = array();

	private static function t() {
		return Installer::table( 'questions' );
	}

	private static function ct() {
		return Installer::table( 'question_cats' );
	}

	private static function hydrate( $row ) {
		if ( ! $row ) {
			return null;
		}
		$row['id']          = (int) $row['id'];
		$row['points']      = (float) $row['points'];
		$row['category_id'] = (int) $row['category_id'];
		$row['author']      = (int) $row['author'];
		$a                  = json_decode( (string) $row['answers'], true );
		$s                  = json_decode( (string) $row['settings'], true );
		$row['answers']     = is_array( $a ) ? $a : array();
		$row['settings']    = array_merge( Question_Types::default_settings(), is_array( $s ) ? $s : array() );
		return $row;
	}

	public static function get( $id ) {
		$id = (int) $id;
		if ( ! isset( self::$cache[ $id ] ) ) {
			global $wpdb;
			self::$cache[ $id ] = self::hydrate( $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE id = %d', $id ), ARRAY_A ) ); // phpcs:ignore WordPress.DB
		}
		return self::$cache[ $id ];
	}

	/** Drops one question from this request's cache, after a direct write. */
	public static function forget( $id ) {
		unset( self::$cache[ (int) $id ] );
	}

	/** Several questions at once, keyed by id. */
	public static function many( array $ids ) {
		global $wpdb;
		$ids  = array_values( array_unique( array_filter( array_map( 'intval', $ids ) ) ) );
		$need = array_diff( $ids, array_keys( self::$cache ) );
		if ( $need ) {
			foreach ( (array) $wpdb->get_results( 'SELECT * FROM ' . self::t() . ' WHERE id IN (' . implode( ',', $need ) . ')', ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB
				self::$cache[ (int) $r['id'] ] = self::hydrate( $r );
			}
		}
		$out = array();
		foreach ( $ids as $id ) {
			if ( ! empty( self::$cache[ $id ] ) ) {
				$out[ $id ] = self::$cache[ $id ];
			}
		}
		return $out;
	}

	/**
	 * Creates or updates a question.
	 *
	 * @return array|\WP_Error The stored question.
	 */
	public static function save( array $input, $id = 0 ) {
		global $wpdb;
		$q = Question_Types::sanitize( $input );
		if ( is_wp_error( $q ) ) {
			return $q;
		}
		$row = array(
			'type'        => $q['type'],
			'title'       => $q['title'],
			'content'     => $q['content'],
			'answers'     => wp_json_encode( $q['answers'] ),
			'settings'    => wp_json_encode( $q['settings'] ),
			'points'      => $q['points'],
			'category_id' => $q['category_id'],
			'tags'        => $q['tags'],
			'status'      => $q['status'],
			'updated_at'  => gmdate( 'Y-m-d H:i:s' ),
		);
		if ( $id ) {
			$wpdb->update( self::t(), $row, array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB
		} else {
			$row['author']     = get_current_user_id();
			$row['created_at'] = $row['updated_at'];
			$wpdb->insert( self::t(), $row ); // phpcs:ignore WordPress.DB
			$id = (int) $wpdb->insert_id;
		}
		unset( self::$cache[ (int) $id ] );
		Hooks::fire( 'question_saved', (int) $id );
		return self::get( $id );
	}

	/**
	 * Deletes a question from the bank. It's kept as "trash" so past
	 * attempts can still show it; exams stop serving it.
	 */
	public static function delete( $id ) {
		global $wpdb;
		$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- the plugin's own questions table.
			self::t(),
			array(
				'status'     => 'trash',
				'updated_at' => gmdate( 'Y-m-d H:i:s' ),
			),
			array( 'id' => (int) $id )
		);
		unset( self::$cache[ (int) $id ] );
		Hooks::fire( 'question_deleted', (int) $id );
	}

	public static function duplicate( $id ) {
		$q = self::get( $id );
		if ( ! $q ) {
			return null;
		}
		/* translators: %s: question title */
		$q['title'] = sprintf( __( '%s (copy)', 'yalla-exams' ), $q['title'] );
		return self::save( $q );
	}

	/**
	 * Search the bank.
	 *
	 * @param array $args s, type, category (with sub-categories), tag, author, exclude, page, per_page.
	 * @return array{items:array,total:int}
	 */
	public static function search( array $args ) {
		global $wpdb;
		$where = array( "status <> 'trash'" );
		$vals  = array();
		if ( ! empty( $args['s'] ) ) {
			$where[] = '(title LIKE %s OR content LIKE %s)';
			$like    = '%' . $wpdb->esc_like( (string) $args['s'] ) . '%';
			$vals[]  = $like;
			$vals[]  = $like;
		}
		if ( ! empty( $args['type'] ) && Question_Types::exists( $args['type'] ) ) {
			$where[] = 'type = %s';
			$vals[]  = $args['type'];
		}
		if ( ! empty( $args['category'] ) && (int) $args['category'] > 0 ) {
			$cats    = self::category_tree_ids( (int) $args['category'] );
			$where[] = 'category_id IN (' . implode( ',', array_map( 'intval', $cats ) ) . ')';
		}
		if ( ! empty( $args['tag'] ) ) {
			$where[] = 'CONCAT(",", tags, ",") LIKE %s';
			$vals[]  = '%,' . $wpdb->esc_like( trim( (string) $args['tag'] ) ) . ',%';
		}
		if ( ! empty( $args['author'] ) ) {
			$where[] = 'author = %d';
			$vals[]  = (int) $args['author'];
		}
		if ( isset( $args['mine'] ) && is_array( $args['mine'] ) ) {
			// Instructors: their own questions, and the ones in exams they manage.
			$ids     = array_map( 'intval', (array) ( $args['mine']['ids'] ?? array() ) );
			$where[] = '(author = %d' . ( $ids ? ' OR id IN (' . implode( ',', $ids ) . ')' : '' ) . ')';
			$vals[]  = (int) $args['mine']['author'];
		}
		if ( ! empty( $args['status'] ) && in_array( $args['status'], array( 'publish', 'draft' ), true ) ) {
			$where[] = 'status = %s';
			$vals[]  = (string) $args['status'];
		}
		if ( isset( $args['category'] ) && -1 === (int) $args['category'] ) {
			$where[] = 'category_id = 0';
		}
		if ( ! empty( $args['exclude'] ) ) {
			$where[] = 'id NOT IN (' . implode( ',', array_map( 'intval', (array) $args['exclude'] ) ) . ')';
		}
		$per   = max( 1, min( 200, (int) ( $args['per_page'] ?? 30 ) ) );
		$page  = max( 1, (int) ( $args['page'] ?? 1 ) );
		$sqlw  = implode( ' AND ', $where );
		$total = (int) $wpdb->get_var( $vals ? $wpdb->prepare( 'SELECT COUNT(*) FROM ' . self::t() . " WHERE {$sqlw}", $vals ) : 'SELECT COUNT(*) FROM ' . self::t() . " WHERE {$sqlw}" ); // phpcs:ignore WordPress.DB
		$sql   = 'SELECT * FROM ' . self::t() . " WHERE {$sqlw} ORDER BY id DESC LIMIT " . (int) $per . ' OFFSET ' . (int) ( ( $page - 1 ) * $per );
		$rows  = $wpdb->get_results( $vals ? $wpdb->prepare( $sql, $vals ) : $sql, ARRAY_A ); // phpcs:ignore WordPress.DB
		return array(
			'items' => array_map( array( __CLASS__, 'hydrate' ), (array) $rows ),
			'total' => $total,
		);
	}

	/** Random published questions from a category (and its sub-categories). */
	public static function random_from( $category_id, $count, array $exclude = array() ) {
		global $wpdb;
		$cats  = $category_id ? self::category_tree_ids( (int) $category_id ) : array();
		$where = "status = 'publish' AND type <> 'info'";
		if ( $cats ) {
			$where .= ' AND category_id IN (' . implode( ',', array_map( 'intval', $cats ) ) . ')';
		}
		if ( $exclude ) {
			$where .= ' AND id NOT IN (' . implode( ',', array_map( 'intval', $exclude ) ) . ')';
		}
		$ids = $wpdb->get_col( 'SELECT id FROM ' . self::t() . " WHERE {$where}" ); // phpcs:ignore WordPress.DB
		$ids = array_map( 'intval', (array) $ids );
		shuffle( $ids );
		return array_slice( $ids, 0, max( 0, (int) $count ) );
	}

	public static function count_in( $category_id ) {
		global $wpdb;
		$cats = $category_id ? self::category_tree_ids( (int) $category_id ) : array();
		return (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . self::t() . " WHERE status = 'publish' AND type <> 'info'" . ( $cats ? ' AND category_id IN (' . implode( ',', array_map( 'intval', $cats ) ) . ')' : '' ) ); // phpcs:ignore WordPress.DB
	}

	/* ------------------------------------------------------------ categories */

	public static function categories() {
		global $wpdb;
		$rows   = (array) $wpdb->get_results( 'SELECT * FROM ' . self::ct() . ' ORDER BY name ASC', ARRAY_A ); // phpcs:ignore WordPress.DB
		$counts = array();
		foreach ( (array) $wpdb->get_results( 'SELECT category_id, COUNT(*) n FROM ' . self::t() . " WHERE status <> 'trash' GROUP BY category_id", ARRAY_A ) as $c ) { // phpcs:ignore WordPress.DB
			$counts[ (int) $c['category_id'] ] = (int) $c['n'];
		}
		$by = array();
		foreach ( $rows as $r ) {
			$by[ (int) $r['id'] ] = array(
				'id'          => (int) $r['id'],
				'parent'      => (int) $r['parent_id'],
				'name'        => $r['name'],
				'description' => (string) $r['description'],
				'count'       => $counts[ (int) $r['id'] ] ?? 0,
			);
		}
		// Path names like "Light › Daylight".
		foreach ( $by as $id => &$c ) {
			$path = array( $c['name'] );
			$p    = $c['parent'];
			$i    = 0;
			while ( $p && isset( $by[ $p ] ) && $i++ < 10 ) {
				array_unshift( $path, $by[ $p ]['name'] );
				$p = $by[ $p ]['parent'];
			}
			$c['path'] = implode( ' › ', $path );
		}
		unset( $c );
		uasort(
			$by,
			function ( $a, $b ) {
				return strcasecmp( $a['path'], $b['path'] );
			}
		);
		return array_values( $by );
	}

	public static function category_tree_ids( $id ) {
		$all = self::categories();
		$ids = array( (int) $id );
		$add = true;
		while ( $add ) {
			$add = false;
			foreach ( $all as $c ) {
				if ( in_array( $c['parent'], $ids, true ) && ! in_array( $c['id'], $ids, true ) ) {
					$ids[] = $c['id'];
					$add   = true;
				}
			}
		}
		return $ids;
	}

	/** @return array|\WP_Error */
	public static function save_category( $name, $parent_id = 0, $description = '', $id = 0 ) {
		global $wpdb;
		$name = sanitize_text_field( (string) $name );
		if ( '' === $name ) {
			return new \WP_Error( 'name', __( 'Give the category a name.', 'yalla-exams' ) );
		}
		$row = array(
			'name'        => mb_substr( $name, 0, 190 ),
			'parent_id'   => (int) $parent_id,
			'description' => sanitize_textarea_field( (string) $description ),
		);
		if ( $id ) {
			$wpdb->update( self::ct(), $row, array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB
		} else {
			$wpdb->insert( self::ct(), $row ); // phpcs:ignore WordPress.DB
			$id = (int) $wpdb->insert_id;
		}
		foreach ( self::categories() as $c ) {
			if ( $c['id'] === (int) $id ) {
				return $c;
			}
		}
		return array(
			'id'   => (int) $id,
			'name' => $name,
		);
	}

	public static function delete_category( $id ) {
		global $wpdb;
		$cat = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::ct() . ' WHERE id = %d', $id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		if ( ! $cat ) {
			return;
		}
		// Children and questions move up one level.
		$wpdb->update( self::ct(), array( 'parent_id' => (int) $cat['parent_id'] ), array( 'parent_id' => (int) $id ) ); // phpcs:ignore WordPress.DB
		$wpdb->update( self::t(), array( 'category_id' => (int) $cat['parent_id'] ), array( 'category_id' => (int) $id ) ); // phpcs:ignore WordPress.DB
		$wpdb->delete( self::ct(), array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB
	}
}
