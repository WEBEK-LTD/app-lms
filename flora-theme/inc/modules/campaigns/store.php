<?php
/**
 * Campaigns, saved designs and lists: the tables, reading and writing them.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * A table of the module.
 *
 * @param string $name campaigns | people | clicks | lists | listed | designs.
 * @return string
 */
function yf_cmp_table( $name ) {
	global $wpdb;
	$t = array(
		'campaigns' => 'yf_campaigns',
		'people'    => 'yf_campaign_people',
		'clicks'    => 'yf_campaign_clicks',
		'lists'     => 'yf_lists',
		'listed'    => 'yf_list_people',
		'designs'   => 'yf_email_designs',
	);
	return $wpdb->prefix . $t[ $name ];
}

/**
 * Creates or updates the tables.
 */
function yf_cmp_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$charset = $wpdb->get_charset_collate();
	dbDelta(
		'CREATE TABLE ' . yf_cmp_table( 'campaigns' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			name varchar(190) NOT NULL DEFAULT '',
			status varchar(12) NOT NULL DEFAULT 'draft',
			design longtext NULL,
			mail longtext NULL,
			links longtext NULL,
			audience longtext NULL,
			send_at datetime NULL,
			repeats varchar(10) NOT NULL DEFAULT '',
			hold_until datetime NULL,
			note text NULL,
			total int(10) unsigned NOT NULL DEFAULT 0,
			sent int(10) unsigned NOT NULL DEFAULT 0,
			failed int(10) unsigned NOT NULL DEFAULT 0,
			opened int(10) unsigned NOT NULL DEFAULT 0,
			clicked int(10) unsigned NOT NULL DEFAULT 0,
			unsubs int(10) unsigned NOT NULL DEFAULT 0,
			orders int(10) unsigned NOT NULL DEFAULT 0,
			revenue decimal(19,4) NOT NULL DEFAULT 0,
			created_by bigint(20) unsigned NOT NULL DEFAULT 0,
			created_at datetime NOT NULL,
			updated_at datetime NOT NULL,
			started_at datetime NULL,
			finished_at datetime NULL,
			PRIMARY KEY  (id),
			KEY status_send (status,send_at)
		) $charset;"
	);
	dbDelta(
		'CREATE TABLE ' . yf_cmp_table( 'people' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			campaign_id bigint(20) unsigned NOT NULL DEFAULT 0,
			email varchar(190) NOT NULL DEFAULT '',
			first_name varchar(100) NOT NULL DEFAULT '',
			last_name varchar(100) NOT NULL DEFAULT '',
			lang varchar(8) NOT NULL DEFAULT '',
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			status varchar(12) NOT NULL DEFAULT 'queued',
			tries tinyint(3) unsigned NOT NULL DEFAULT 0,
			error varchar(255) NOT NULL DEFAULT '',
			token varchar(24) NOT NULL DEFAULT '',
			next_at datetime NULL,
			sent_at datetime NULL,
			opens int(10) unsigned NOT NULL DEFAULT 0,
			opened_at datetime NULL,
			clicks int(10) unsigned NOT NULL DEFAULT 0,
			clicked_at datetime NULL,
			unsub_at datetime NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY campaign_email (campaign_id,email),
			UNIQUE KEY token (token),
			KEY queue (campaign_id,status,id),
			KEY email (email),
			KEY sent_at (sent_at)
		) $charset;"
	);
	dbDelta(
		'CREATE TABLE ' . yf_cmp_table( 'clicks' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			campaign_id bigint(20) unsigned NOT NULL DEFAULT 0,
			person_id bigint(20) unsigned NOT NULL DEFAULT 0,
			link smallint(5) unsigned NOT NULL DEFAULT 0,
			hits int(10) unsigned NOT NULL DEFAULT 1,
			first_at datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY person_link (person_id,link),
			KEY campaign_link (campaign_id,link)
		) $charset;"
	);
	dbDelta(
		'CREATE TABLE ' . yf_cmp_table( 'lists' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			name varchar(190) NOT NULL DEFAULT '',
			created_at datetime NOT NULL,
			PRIMARY KEY  (id)
		) $charset;"
	);
	dbDelta(
		'CREATE TABLE ' . yf_cmp_table( 'listed' ) . " (
			list_id bigint(20) unsigned NOT NULL DEFAULT 0,
			email varchar(190) NOT NULL DEFAULT '',
			added_at datetime NOT NULL,
			PRIMARY KEY  (list_id,email),
			KEY email (email)
		) $charset;"
	);
	dbDelta(
		'CREATE TABLE ' . yf_cmp_table( 'designs' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			name varchar(190) NOT NULL DEFAULT '',
			design longtext NULL,
			created_at datetime NOT NULL,
			updated_at datetime NOT NULL,
			PRIMARY KEY  (id)
		) $charset;"
	);
	if ( function_exists( 'yf_layout_nl_maybe_install' ) ) {
		yf_layout_nl_maybe_install(); // The contacts.
	}
	update_option( 'yf_db_version_campaigns', YF_CMP_DB_VERSION, true );
}
add_action( 'after_switch_theme', 'yf_cmp_install' );

/**
 * Installs on first run and after a change of the tables.
 */
function yf_cmp_maybe_install() {
	if ( YF_CMP_DB_VERSION !== get_option( 'yf_db_version_campaigns' ) ) {
		yf_cmp_install();
	}
}
add_action( 'init', 'yf_cmp_maybe_install', 5 );

/**
 * Now, in UTC, as the tables store it.
 *
 * @param int $plus Seconds to add.
 * @return string
 */
function yf_cmp_now( $plus = 0 ) {
	return gmdate( 'Y-m-d H:i:s', time() + (int) $plus );
}

/**
 * JSON for a column (escaped to plain ASCII, so any database charset keeps
 * every letter and every emoji).
 *
 * @param mixed $v Value.
 * @return string
 */
function yf_cmp_json( $v ) {
	return (string) wp_json_encode( $v, JSON_UNESCAPED_SLASHES );
}

/**
 * Reads a JSON column.
 *
 * @param string $s        Column.
 * @param array  $fallback When empty or broken.
 * @return array
 */
function yf_cmp_unjson( $s, array $fallback = array() ) {
	$v = json_decode( (string) $s, true );
	return is_array( $v ) ? $v : $fallback;
}

/* --------------------------------------------------------------- campaigns */

/**
 * The states of a campaign and how each reads.
 *
 * @return array<string,string>
 */
function yf_cmp_statuses() {
	return array(
		'draft'     => _x( 'Draft', 'an email', 'yalla-flora' ),
		'scheduled' => _x( 'Scheduled', 'an email', 'yalla-flora' ),
		'sending'   => _x( 'Sending', 'an email', 'yalla-flora' ),
		'paused'    => _x( 'Paused', 'an email', 'yalla-flora' ),
		'sent'      => _x( 'Sent', 'an email', 'yalla-flora' ),
		'canceled'  => _x( 'Stopped', 'an email', 'yalla-flora' ),
	);
}

/**
 * A row with its JSON columns read.
 *
 * @param object $row Row.
 * @return array
 */
function yf_cmp_row( $row ) {
	$c = (array) $row;
	foreach ( array( 'id', 'total', 'sent', 'failed', 'opened', 'clicked', 'unsubs', 'orders', 'created_by' ) as $k ) {
		if ( isset( $c[ $k ] ) ) {
			$c[ $k ] = (int) $c[ $k ];
		}
	}
	foreach ( array( 'design', 'mail', 'links', 'audience' ) as $k ) {
		if ( array_key_exists( $k, $c ) ) {
			$c[ $k ] = yf_cmp_unjson( $c[ $k ] );
		}
	}
	return $c;
}

/**
 * The columns of a campaign without its heavy parts (design, compiled mail).
 *
 * @return string
 */
function yf_cmp_light() {
	return 'id, name, status, audience, send_at, repeats, hold_until, note, total, sent, failed, opened, clicked, unsubs, orders, revenue, created_by, created_at, updated_at, started_at, finished_at';
}

/**
 * A campaign.
 *
 * @param int  $id    Id.
 * @param bool $light Without its design and its compiled mail.
 * @return array|null
 */
function yf_cmp_get( $id, $light = false ) {
	global $wpdb;
	$cols = $light ? yf_cmp_light() : '*';
	$row  = $wpdb->get_row( $wpdb->prepare( "SELECT {$cols} FROM " . yf_cmp_table( 'campaigns' ) . ' WHERE id = %d', (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL -- fixed column list and table name.
	return $row ? yf_cmp_row( $row ) : null;
}

/**
 * Campaigns, the ones that need a look first, then the newest.
 *
 * @param array $args status (string|string[]), q, limit, offset.
 * @return array[]
 */
function yf_cmp_all( array $args = array() ) {
	global $wpdb;
	$a     = wp_parse_args(
		$args,
		array(
			'status' => array(),
			'q'      => '',
			'limit'  => 60,
			'offset' => 0,
		)
	);
	$where = array( '1=1' );
	$vals  = array();
	$in    = array_intersect( (array) $a['status'], array_keys( yf_cmp_statuses() ) );
	if ( $in ) {
		$where[] = 'status IN (' . implode( ',', array_fill( 0, count( $in ), '%s' ) ) . ')';
		$vals    = array_merge( $vals, array_values( $in ) );
	}
	if ( '' !== $a['q'] ) {
		$where[] = 'name LIKE %s';
		$vals[]  = '%' . $wpdb->esc_like( $a['q'] ) . '%';
	}
	$vals[] = (int) $a['limit'];
	$vals[] = (int) $a['offset'];
	$rows   = $wpdb->get_results( $wpdb->prepare( 'SELECT ' . yf_cmp_light() . ' FROM ' . yf_cmp_table( 'campaigns' ) . ' WHERE ' . implode( ' AND ', $where ) . " ORDER BY CASE status WHEN 'sending' THEN 0 WHEN 'paused' THEN 1 WHEN 'scheduled' THEN 2 ELSE 3 END, updated_at DESC, id DESC LIMIT %d OFFSET %d", $vals ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	return array_map( 'yf_cmp_row', (array) $rows );
}

/**
 * How many campaigns there are in each state.
 *
 * @return array<string,int>
 */
function yf_cmp_counts() {
	global $wpdb;
	$out = array_fill_keys( array_keys( yf_cmp_statuses() ), 0 );
	foreach ( (array) $wpdb->get_results( 'SELECT status, COUNT(*) AS n FROM ' . yf_cmp_table( 'campaigns' ) . ' GROUP BY status' ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		$out[ $r->status ] = (int) $r->n;
	}
	return $out;
}

/**
 * Saves columns of a campaign (arrays are written as JSON).
 *
 * @param int   $id   Id.
 * @param array $data Columns.
 * @return bool
 */
function yf_cmp_update( $id, array $data ) {
	global $wpdb;
	foreach ( $data as $k => $v ) {
		if ( is_array( $v ) ) {
			$data[ $k ] = yf_cmp_json( $v );
		}
	}
	if ( ! isset( $data['updated_at'] ) ) {
		$data['updated_at'] = yf_cmp_now();
	}
	return false !== $wpdb->update( yf_cmp_table( 'campaigns' ), $data, array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
}

/**
 * A new campaign (a draft).
 *
 * @param array $args name, design, audience.
 * @return int Id, 0 when it could not be saved.
 */
function yf_cmp_create( array $args = array() ) {
	global $wpdb;
	$now = yf_cmp_now();
	$ok  = $wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		yf_cmp_table( 'campaigns' ),
		array(
			'name'       => yf_cmp_name( $args['name'] ?? '' ),
			'status'     => 'draft',
			'design'     => yf_cmp_json( (array) ( $args['design'] ?? array() ) ),
			'audience'   => yf_cmp_json( yf_cmp_audience( (array) ( $args['audience'] ?? array() ) ) ),
			'created_by' => get_current_user_id(),
			'created_at' => $now,
			'updated_at' => $now,
		)
	);
	return $ok ? (int) $wpdb->insert_id : 0;
}

/**
 * A campaign or list name: one line, no markup, no four-byte characters a
 * plain utf8 table would refuse.
 *
 * @param string $name Name.
 * @param string $else When empty.
 * @return string
 */
function yf_cmp_name( $name, $else = '' ) {
	$name = trim( preg_replace( '/[\x{10000}-\x{10FFFF}]/u', '', sanitize_text_field( (string) $name ) ) );
	$name = function_exists( 'mb_substr' ) ? mb_substr( $name, 0, 180 ) : substr( $name, 0, 180 );
	return '' !== $name ? $name : ( '' !== $else ? $else : __( 'Untitled email', 'yalla-flora' ) );
}

/**
 * Copies a campaign: its design and its audience, as a new draft.
 *
 * @param int   $id   Id.
 * @param array $over Columns to change in the copy.
 * @return int New id.
 */
function yf_cmp_duplicate( $id, array $over = array() ) {
	$c = yf_cmp_get( $id );
	if ( ! $c ) {
		return 0;
	}
	$new = yf_cmp_create(
		array(
			/* translators: %s: name of the campaign copied */
			'name'     => $over['name'] ?? sprintf( __( '%s (copy)', 'yalla-flora' ), $c['name'] ),
			'design'   => $c['design'],
			'audience' => $c['audience'],
		)
	);
	unset( $over['name'] );
	if ( $new && $over ) {
		yf_cmp_update( $new, $over );
	}
	return $new;
}

/**
 * Deletes a campaign with its people and its clicks.
 *
 * @param int $id Id.
 */
function yf_cmp_delete( $id ) {
	global $wpdb;
	$id = (int) $id;
	$wpdb->delete( yf_cmp_table( 'clicks' ), array( 'campaign_id' => $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	$wpdb->delete( yf_cmp_table( 'people' ), array( 'campaign_id' => $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	$wpdb->delete( yf_cmp_table( 'campaigns' ), array( 'id' => $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
}

/* ------------------------------------------------------------- own designs */

/**
 * The shop's own saved designs, the latest first.
 *
 * @return array[] id, name, design, updated_at.
 */
function yf_cmp_designs() {
	global $wpdb;
	$out = array();
	foreach ( (array) $wpdb->get_results( 'SELECT * FROM ' . yf_cmp_table( 'designs' ) . ' ORDER BY updated_at DESC, id DESC LIMIT 200' ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		$out[] = array(
			'id'         => (int) $r->id,
			'name'       => $r->name,
			'design'     => yf_cmp_unjson( $r->design ),
			'updated_at' => $r->updated_at,
		);
	}
	return $out;
}

/**
 * One saved design.
 *
 * @param int $id Id.
 * @return array|null
 */
function yf_cmp_design_get( $id ) {
	global $wpdb;
	$r = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . yf_cmp_table( 'designs' ) . ' WHERE id = %d', (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	return $r ? array(
		'id'         => (int) $r->id,
		'name'       => $r->name,
		'design'     => yf_cmp_unjson( $r->design ),
		'updated_at' => $r->updated_at,
	) : null;
}

/**
 * Saves a design for later (a new one, or over an existing one).
 *
 * @param string $name   Name.
 * @param array  $design Design (cleaned).
 * @param int    $id     Existing id, 0 for a new one.
 * @return int Id.
 */
function yf_cmp_design_save( $name, array $design, $id = 0 ) {
	global $wpdb;
	$row = array(
		'name'       => yf_cmp_name( $name, __( 'My design', 'yalla-flora' ) ),
		'design'     => yf_cmp_json( $design ),
		'updated_at' => yf_cmp_now(),
	);
	if ( $id ) {
		$wpdb->update( yf_cmp_table( 'designs' ), $row, array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		return (int) $id;
	}
	$row['created_at'] = $row['updated_at'];
	return $wpdb->insert( yf_cmp_table( 'designs' ), $row ) ? (int) $wpdb->insert_id : 0; // phpcs:ignore WordPress.DB.DirectDatabaseQuery
}

/**
 * Deletes a saved design.
 *
 * @param int $id Id.
 */
function yf_cmp_design_delete( $id ) {
	global $wpdb;
	$wpdb->delete( yf_cmp_table( 'designs' ), array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
}

/* -------------------------------------------------------------------- lists */

/**
 * The shop's lists with how many contacts each holds.
 *
 * @return array<int,array> id => id, name, n.
 */
function yf_cmp_lists() {
	global $wpdb;
	$out = array();
	foreach ( (array) $wpdb->get_results( 'SELECT id, name, created_at FROM ' . yf_cmp_table( 'lists' ) . ' ORDER BY name' ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		$out[ (int) $r->id ] = array(
			'id'         => (int) $r->id,
			'name'       => $r->name,
			'created_at' => $r->created_at,
			'n'          => 0,
		);
	}
	foreach ( (array) $wpdb->get_results( 'SELECT list_id, COUNT(*) AS n FROM ' . yf_cmp_table( 'listed' ) . ' GROUP BY list_id' ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		if ( isset( $out[ (int) $r->list_id ] ) ) {
			$out[ (int) $r->list_id ]['n'] = (int) $r->n;
		}
	}
	return $out;
}

/**
 * Creates a list, or renames it. A list of the same name is reused.
 *
 * @param string $name Name.
 * @param int    $id   Existing id.
 * @return int Id.
 */
function yf_cmp_list_save( $name, $id = 0 ) {
	global $wpdb;
	$name = yf_cmp_name( $name, __( 'New list', 'yalla-flora' ) );
	if ( $id ) {
		$wpdb->update( yf_cmp_table( 'lists' ), array( 'name' => $name ), array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		return (int) $id;
	}
	foreach ( yf_cmp_lists() as $l ) {
		if ( 0 === strcasecmp( $l['name'], $name ) ) {
			return $l['id'];
		}
	}
	$ok = $wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		yf_cmp_table( 'lists' ),
		array(
			'name'       => $name,
			'created_at' => yf_cmp_now(),
		)
	);
	return $ok ? (int) $wpdb->insert_id : 0;
}

/**
 * Deletes a list. Its people stay in the contacts.
 *
 * @param int $id Id.
 */
function yf_cmp_list_delete( $id ) {
	global $wpdb;
	$wpdb->delete( yf_cmp_table( 'listed' ), array( 'list_id' => (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	$wpdb->delete( yf_cmp_table( 'lists' ), array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
}

/**
 * Puts addresses on a list (those already on it stay as they are).
 *
 * @param int      $list   List id.
 * @param string[] $emails Clean lower-case addresses.
 */
function yf_cmp_list_add( $list, array $emails ) {
	global $wpdb;
	$now = yf_cmp_now();
	foreach ( array_chunk( array_values( array_unique( $emails ) ), 200 ) as $chunk ) {
		$vals = array();
		foreach ( $chunk as $e ) {
			array_push( $vals, (int) $list, $e, $now );
		}
		$wpdb->query( $wpdb->prepare( 'INSERT IGNORE INTO ' . yf_cmp_table( 'listed' ) . ' (list_id, email, added_at) VALUES ' . implode( ',', array_fill( 0, count( $chunk ), '(%d,%s,%s)' ) ), $vals ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL,WordPress.DB.PreparedSQLPlaceholders
	}
}

/**
 * Takes addresses off a list.
 *
 * @param int      $list   List id.
 * @param string[] $emails Addresses.
 */
function yf_cmp_list_remove( $list, array $emails ) {
	global $wpdb;
	foreach ( $emails as $e ) {
		$wpdb->delete( yf_cmp_table( 'listed' ), array( 'list_id' => (int) $list, 'email' => $e ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}
}
