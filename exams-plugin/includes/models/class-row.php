<?php
/**
 * Shared storage for the models kept in their own table: get, insert,
 * update, delete and a simple filtered list, all with prepared SQL.
 *
 * A model sets TABLE (name after the "{prefix}yalla_" prefix) and COLUMNS
 * (column => format for $wpdb), and may override hydrate().
 *
 * @package YallaExams
 */

namespace YallaExams\Models;

use YallaExams\Core\Installer;

defined( 'ABSPATH' ) || exit;

abstract class Row {

	const TABLE   = '';
	const COLUMNS = array();

	/** Full table name. */
	public static function table() {
		return Installer::table( static::TABLE );
	}

	/** A row as the model returns it. */
	protected static function hydrate( array $r ) {
		foreach ( static::COLUMNS as $c => $fmt ) {
			if ( isset( $r[ $c ] ) && '%d' === $fmt ) {
				$r[ $c ] = (int) $r[ $c ];
			} elseif ( isset( $r[ $c ] ) && '%f' === $fmt ) {
				$r[ $c ] = (float) $r[ $c ];
			}
		}
		if ( isset( $r['id'] ) ) {
			$r['id'] = (int) $r['id'];
		}
		return $r;
	}

	/** @return array|null */
	public static function get( $id ) {
		global $wpdb;
		$t = static::table();
		$r = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$t} WHERE id = %d", (int) $id ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		return $r ? static::hydrate( $r ) : null;
	}

	/** Only known columns, with their formats. */
	protected static function clean( array $data ) {
		$row = array();
		$fmt = array();
		foreach ( static::COLUMNS as $c => $f ) {
			if ( array_key_exists( $c, $data ) ) {
				$v         = $data[ $c ];
				$row[ $c ] = is_array( $v ) ? wp_json_encode( $v ) : $v;
				$fmt[]     = $f;
			}
		}
		return array( $row, $fmt );
	}

	/** @return int New id (0 on failure). */
	public static function insert( array $data ) {
		global $wpdb;
		list( $row, $fmt ) = static::clean( $data );
		$ok                = $wpdb->insert( static::table(), $row, $fmt ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		return $ok ? (int) $wpdb->insert_id : 0;
	}

	/** @return bool */
	public static function update( $id, array $data ) {
		global $wpdb;
		list( $row, $fmt ) = static::clean( $data );
		if ( ! $row ) {
			return false;
		}
		return false !== $wpdb->update( static::table(), $row, array( 'id' => (int) $id ), $fmt, array( '%d' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	/** @return bool */
	public static function delete( $id ) {
		global $wpdb;
		return (bool) $wpdb->delete( static::table(), array( 'id' => (int) $id ), array( '%d' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	/**
	 * Rows where each given column equals its value.
	 *
	 * @param array  $where   column => value (known columns only).
	 * @param string $orderby Column.
	 * @param string $order   ASC | DESC.
	 * @param int    $limit   0 = all.
	 * @param int    $offset  Offset.
	 * @return array[]
	 */
	public static function where( array $where = array(), $orderby = 'id', $order = 'DESC', $limit = 0, $offset = 0 ) {
		global $wpdb;
		$t    = static::table();
		$sql  = "SELECT * FROM {$t} WHERE 1=1";
		$args = array();
		foreach ( $where as $c => $v ) {
			if ( ! isset( static::COLUMNS[ $c ] ) ) {
				continue;
			}
			$sql   .= ' AND `' . $c . '` = ' . static::COLUMNS[ $c ];
			$args[] = $v;
		}
		$orderby = isset( static::COLUMNS[ $orderby ] ) || 'id' === $orderby ? $orderby : 'id';
		$sql    .= ' ORDER BY `' . $orderby . '` ' . ( 'ASC' === strtoupper( (string) $order ) ? 'ASC' : 'DESC' );
		if ( $limit > 0 ) {
			$sql   .= ' LIMIT %d OFFSET %d';
			$args[] = (int) $limit;
			$args[] = max( 0, (int) $offset );
		}
		$rows = $args ? $wpdb->get_results( $wpdb->prepare( $sql, $args ), ARRAY_A ) : $wpdb->get_results( $sql, ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- columns come from COLUMNS, values are placeholders.
		return array_map( array( static::class, 'hydrate' ), (array) $rows );
	}

	/** How many rows match. */
	public static function count( array $where = array() ) {
		global $wpdb;
		$t    = static::table();
		$sql  = "SELECT COUNT(*) FROM {$t} WHERE 1=1";
		$args = array();
		foreach ( $where as $c => $v ) {
			if ( isset( static::COLUMNS[ $c ] ) ) {
				$sql   .= ' AND `' . $c . '` = ' . static::COLUMNS[ $c ];
				$args[] = $v;
			}
		}
		return (int) ( $args ? $wpdb->get_var( $wpdb->prepare( $sql, $args ) ) : $wpdb->get_var( $sql ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- columns come from COLUMNS.
	}

	/** Current time in MySQL format (UTC). */
	protected static function now() {
		return current_time( 'mysql', true );
	}
}
