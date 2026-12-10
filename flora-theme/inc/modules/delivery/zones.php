<?php
/**
 * Delivery zones: a tree country › city › area saved as yf_data( 'zones' ).
 *
 * Node: id, type (country|city|area), code (country ISO, countries only),
 * name {lang: text}, enabled, price, free_over, min_order (base currency),
 * lead_minutes, same_day, next_day (true|false|null), cutoff ("HH:MM" or ''),
 * note {lang: text}, children. A null / empty value means "as the parent".
 * A zone is addressed by its path of ids: "ma/marrakech/gueliz".
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Value keys a node can inherit.
 *
 * @return string[]
 */
function yf_delivery_zone_value_keys() {
	return array( 'price', 'free_over', 'min_order', 'lead_minutes', 'same_day', 'next_day', 'cutoff', 'note' );
}

/**
 * The zone tree (the saved one, or the default dataset until the shop saves its own).
 *
 * @return array
 */
function yf_delivery_zones() {
	static $cache = null;
	if ( null === $cache || did_action( 'yf_data_saved' ) ) {
		$saved = yf_data( 'zones', null );
		$cache = is_array( $saved ) ? $saved : yf_delivery_default_zones();
	}
	return $cache;
}

/**
 * The default dataset, sanitised.
 *
 * @return array
 */
function yf_delivery_default_zones() {
	$raw = require YF_DELIVERY_DIR . 'zones-default.php';
	return yf_delivery_zones_sanitize( is_array( $raw ) ? $raw : array() );
}

/**
 * Sanitises a whole tree (from the editor, an import or the defaults).
 *
 * @param mixed $tree Raw tree.
 * @return array
 */
function yf_delivery_zones_sanitize( $tree ) {
	$count = 0;
	return yf_delivery_zones_sanitize_level( is_array( $tree ) ? $tree : array(), 0, $count );
}

/**
 * Sanitises one level of the tree.
 *
 * @param array $nodes Raw nodes.
 * @param int   $depth 0 country, 1 city, 2 area.
 * @param int   $count Nodes so far (capped).
 * @return array
 */
function yf_delivery_zones_sanitize_level( array $nodes, $depth, &$count ) {
	$types = array( 'country', 'city', 'area' );
	$out   = array();
	$seen  = array();
	$langs = array_keys( yf_all_langs() );
	foreach ( $nodes as $raw ) {
		if ( ! is_array( $raw ) || $count >= 3000 ) {
			continue;
		}
		$name = array();
		foreach ( $langs as $l ) {
			$v          = isset( $raw['name'] ) && is_array( $raw['name'] ) ? ( $raw['name'][ $l ] ?? '' ) : ( 'en' === $l && isset( $raw['name'] ) ? $raw['name'] : '' );
			$name[ $l ] = mb_substr( sanitize_text_field( (string) $v ), 0, 80 );
		}
		if ( '' === implode( '', $name ) ) {
			continue;
		}
		$id = sanitize_title( (string) ( $raw['id'] ?? '' ) );
		if ( '' === $id ) {
			$id = sanitize_title( yf_pick( $name, 'en' ) );
		}
		if ( '' === $id ) {
			$id = 'z' . substr( md5( wp_json_encode( $name ) ), 0, 6 );
		}
		$id   = substr( $id, 0, 48 );
		$base = $id;
		$i    = 2;
		while ( isset( $seen[ $id ] ) ) {
			$id = $base . '-' . $i++;
		}
		$seen[ $id ] = true;
		++$count;

		$num  = static function ( $v, $int = false ) {
			if ( null === $v || '' === trim( (string) $v ) || ! is_numeric( str_replace( ',', '.', (string) $v ) ) ) {
				return null;
			}
			$n = max( 0, (float) str_replace( ',', '.', (string) $v ) );
			return $int ? (int) round( $n ) : round( $n, 2 );
		};
		$tri  = static function ( $v ) {
			if ( null === $v || '' === $v || 'inherit' === $v ) {
				return null;
			}
			return in_array( $v, array( true, 1, '1', 'yes', 'true' ), true );
		};
		$note = array();
		foreach ( $langs as $l ) {
			$v          = isset( $raw['note'] ) && is_array( $raw['note'] ) ? ( $raw['note'][ $l ] ?? '' ) : '';
			$note[ $l ] = mb_substr( sanitize_text_field( (string) $v ), 0, 240 );
		}
		$cutoff = isset( $raw['cutoff'] ) && preg_match( '/^([01]\d|2[0-3]):[0-5]\d$/', (string) $raw['cutoff'] ) ? (string) $raw['cutoff'] : '';
		$node   = array(
			'id'           => $id,
			'type'         => $types[ min( 2, $depth ) ],
			'name'         => $name,
			'enabled'      => ! isset( $raw['enabled'] ) || in_array( $raw['enabled'], array( true, 1, '1', 'yes', 'true' ), true ),
			'price'        => $num( $raw['price'] ?? null ),
			'free_over'    => $num( $raw['free_over'] ?? null ),
			'min_order'    => $num( $raw['min_order'] ?? null ),
			'lead_minutes' => $num( $raw['lead_minutes'] ?? null, true ),
			'same_day'     => $tri( $raw['same_day'] ?? null ),
			'next_day'     => $tri( $raw['next_day'] ?? null ),
			'cutoff'       => $cutoff,
			'note'         => $note,
			'children'     => array(),
		);
		if ( 0 === $depth ) {
			$code         = strtoupper( preg_replace( '/[^A-Za-z]/', '', (string) ( $raw['code'] ?? '' ) ) );
			$node['code'] = 2 === strlen( $code ) ? $code : strtoupper( (string) yf_opt( 'store.country', 'MA' ) );
		}
		if ( $depth < 2 && ! empty( $raw['children'] ) && is_array( $raw['children'] ) ) {
			$node['children'] = yf_delivery_zones_sanitize_level( $raw['children'], $depth + 1, $count );
		}
		$out[] = $node;
	}
	return $out;
}

/**
 * Cleans a zone path ("ma/marrakech/gueliz").
 *
 * @param mixed $path Raw path.
 * @return string
 */
function yf_delivery_clean_path( $path ) {
	$parts = array_filter( array_map( 'sanitize_title', explode( '/', (string) $path ) ) );
	return implode( '/', array_slice( $parts, 0, 3 ) );
}

/**
 * The nodes from the country down to the zone of a path.
 *
 * @param string $path Path of ids.
 * @return array[] Empty when the path does not exist.
 */
function yf_delivery_zone_nodes( $path ) {
	$path = yf_delivery_clean_path( $path );
	if ( '' === $path ) {
		return array();
	}
	$level = yf_delivery_zones();
	$nodes = array();
	foreach ( explode( '/', $path ) as $id ) {
		$found = null;
		foreach ( $level as $n ) {
			if ( $n['id'] === $id ) {
				$found = $n;
				break;
			}
		}
		if ( ! $found ) {
			return array();
		}
		$nodes[] = $found;
		$level   = $found['children'];
	}
	return $nodes;
}

/**
 * Does a node have enabled children?
 *
 * @param array $node Node.
 * @return bool
 */
function yf_delivery_zone_has_children( array $node ) {
	foreach ( (array) $node['children'] as $c ) {
		if ( ! empty( $c['enabled'] ) ) {
			return true;
		}
	}
	return false;
}

/**
 * A zone with every value resolved (inherited from its parents, then the
 * shop's defaults).
 *
 * @param string      $path Path of ids.
 * @param string|null $lang Language of the label; current when null.
 * @return array|null Null when the path does not exist.
 */
function yf_delivery_zone( $path, $lang = null ) {
	$nodes = yf_delivery_zone_nodes( $path );
	if ( ! $nodes ) {
		return null;
	}
	$eff = array(
		'price'        => 0.0,
		'free_over'    => 0.0,
		'min_order'    => 0.0,
		'lead_minutes' => 0,
		'same_day'     => true,
		'next_day'     => true,
		'cutoff'       => (string) yf_opt( 'delivery.cutoff', '15:00' ),
		'note'         => array(),
	);
	$enabled = true;
	$ids     = array();
	foreach ( $nodes as $n ) {
		$enabled = $enabled && ! empty( $n['enabled'] );
		$ids[]   = $n['id'];
		foreach ( yf_delivery_zone_value_keys() as $k ) {
			$v = $n[ $k ] ?? null;
			if ( 'note' === $k ) {
				if ( is_array( $v ) && '' !== implode( '', $v ) ) {
					$eff['note'] = $v;
				}
			} elseif ( 'cutoff' === $k ) {
				if ( '' !== (string) $v ) {
					$eff['cutoff'] = (string) $v;
				}
			} elseif ( null !== $v ) {
				$eff[ $k ] = $v;
			}
		}
	}
	$leaf = end( $nodes );
	$eff['lead_minutes'] = max( (int) yf_opt( 'delivery.prep_minutes', 120 ), (int) $eff['lead_minutes'] );
	return array_merge(
		$eff,
		array(
			'path'         => implode( '/', $ids ),
			'nodes'        => $nodes,
			'enabled'      => $enabled,
			'complete'     => ! yf_delivery_zone_has_children( $leaf ),
			'country'      => $nodes[0]['code'] ?? '',
			'name'         => yf_pick( $leaf['name'], $lang ),
			'city'         => isset( $nodes[1] ) ? yf_pick( $nodes[1]['name'], $lang ) : '',
			'label'        => yf_delivery_zone_label( implode( '/', $ids ), $lang ),
			'note_text'    => yf_pick( $eff['note'], $lang ),
			'price'        => (float) $eff['price'],
			'free_over'    => (float) $eff['free_over'],
			'min_order'    => (float) $eff['min_order'],
			'lead_minutes' => (int) $eff['lead_minutes'],
			'same_day'     => (bool) $eff['same_day'],
			'next_day'     => (bool) $eff['next_day'],
		)
	);
}

/**
 * "Morocco › Marrakech › Guéliz".
 *
 * @param string      $path Path.
 * @param string|null $lang Language; current when null.
 * @param string      $sep  Separator.
 * @return string
 */
function yf_delivery_zone_label( $path, $lang = null, $sep = ' › ' ) {
	$names = array();
	foreach ( yf_delivery_zone_nodes( $path ) as $n ) {
		$names[] = yf_pick( $n['name'], $lang );
	}
	return implode( $sep, $names );
}

/**
 * The enabled zones for the browser: names in one language and the values
 * each zone ends up with.
 *
 * @param string|null $lang Language; current when null.
 * @return array
 */
function yf_delivery_zones_public( $lang = null ) {
	$walk = static function ( array $nodes, $prefix ) use ( &$walk, $lang ) {
		$out = array();
		foreach ( $nodes as $n ) {
			if ( empty( $n['enabled'] ) ) {
				continue;
			}
			$path = '' === $prefix ? $n['id'] : $prefix . '/' . $n['id'];
			$z    = yf_delivery_zone( $path, $lang );
			$item = array(
				'id'   => $n['id'],
				'path' => $path,
				'name' => yf_pick( $n['name'], $lang ),
			);
			if ( isset( $n['code'] ) ) {
				$item['code'] = $n['code'];
			}
			if ( $z ) {
				$item['price']     = $z['price'];
				$item['priceText'] = $z['price'] > 0 ? yf_delivery_money_text( $z['price'] ) : __( 'Free', 'yalla-flora' );
				$item['freeOver']  = $z['free_over'];
				$item['freeText']  = $z['free_over'] > 0 ? yf_delivery_money_text( $z['free_over'] ) : '';
				$item['minOrder']  = $z['min_order'];
				$item['minText']   = $z['min_order'] > 0 ? yf_delivery_money_text( $z['min_order'] ) : '';
				$item['sameDay']   = $z['same_day'];
				$item['nextDay']   = $z['next_day'];
				$item['note']      = $z['note_text'];
			}
			$kids = $walk( (array) $n['children'], $path );
			if ( $kids ) {
				$item['children'] = $kids;
			}
			$out[] = $item;
		}
		return $out;
	};
	return $walk( yf_delivery_zones(), '' );
}

/**
 * The zone the visitor chose last (checkout session), or ''.
 *
 * @return string
 */
function yf_delivery_session_zone() {
	if ( function_exists( 'WC' ) && WC()->session ) {
		$sel = (array) WC()->session->get( 'yf_delivery', array() );
		return isset( $sel['zone'] ) ? yf_delivery_clean_path( $sel['zone'] ) : '';
	}
	return '';
}
