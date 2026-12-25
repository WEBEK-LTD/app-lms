<?php
/**
 * Flora Admin › Campaigns › People: everyone the shop may write to, and the
 * lists it keeps them on. The table itself is the newsletter's.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Where a contact came from, in words.
 *
 * @param string $source As stored.
 * @return string
 */
function yf_cmp_source_says( $source ) {
	$is = array(
		'import' => __( 'From a file', 'yalla-flora' ),
		'manual' => __( 'Added by hand', 'yalla-flora' ),
		'popup'  => __( 'Popup', 'yalla-flora' ),
	);
	return $is[ $source ] ?? __( 'Sign-up form', 'yalla-flora' );
}

/**
 * The states a contact can be in.
 *
 * @return array<string,string>
 */
function yf_cmp_contact_states() {
	return array(
		'active'  => __( 'Receives emails', 'yalla-flora' ),
		'pending' => __( 'Has not confirmed yet', 'yalla-flora' ),
		'left'    => __( 'Unsubscribed', 'yalla-flora' ),
		'bad'     => __( 'Address refused', 'yalla-flora' ),
	);
}

/**
 * The contacts whose address a mail server refused for good. Only hashes of
 * those are kept, so the table is read through them.
 *
 * @return array<string,true> By address.
 */
function yf_cmp_bad_contacts() {
	static $out = null;
	if ( null !== $out ) {
		return $out;
	}
	$out = array();
	$bad = (array) yf_data( 'mail_bad', array() );
	if ( $bad ) {
		global $wpdb;
		foreach ( (array) $wpdb->get_col( 'SELECT email FROM ' . yf_layout_nl_table() . " WHERE status <> 'unsubscribed'" ) as $e ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
			if ( isset( $bad[ yf_mail_email_hash( $e ) ] ) ) {
				$out[ $e ] = true;
			}
		}
	}
	return $out;
}

/**
 * The contacts, filtered and page by page.
 *
 * @param array $a show (all | active | pending | left | bad), list, from (form | popup | manual | import), q, page, per.
 * @return array rows[], n (in all), counts{}, lists[].
 */
function yf_cmp_contacts( array $a ) {
	global $wpdb;
	$t     = yf_layout_nl_table();
	$per   = max( 1, min( 1000, (int) ( $a['per'] ?? 50 ) ) );
	$bad   = yf_cmp_bad_contacts();
	$join  = '';
	$where = array( '1=1' );
	$vals  = array();
	$list  = (int) ( $a['list'] ?? 0 );
	if ( $list ) {
		$join    = 'INNER JOIN ' . yf_cmp_table( 'listed' ) . ' l ON l.email = s.email AND l.list_id = %d';
		$vals[]  = $list;
	}
	$is = array(
		'active'  => "s.status = 'active'",
		'pending' => "s.status = 'pending'",
		'left'    => "s.status = 'unsubscribed'",
	);
	$show = (string) ( $a['show'] ?? '' );
	if ( isset( $is[ $show ] ) ) {
		$where[] = $is[ $show ];
	}
	if ( 'bad' === $show || ( 'active' === $show && $bad ) ) {
		if ( ! $bad ) {
			$where[] = '1=0';
		} else {
			$some    = array_slice( array_keys( $bad ), 0, 2000 );
			$where[] = 's.email ' . ( 'bad' === $show ? 'IN' : 'NOT IN' ) . ' (' . implode( ',', array_fill( 0, count( $some ), '%s' ) ) . ')';
			$vals    = array_merge( $vals, $some );
		}
	}
	$from = (string) ( $a['from'] ?? '' );
	if ( in_array( $from, array( 'import', 'manual', 'popup' ), true ) ) {
		$where[] = 's.source = %s';
		$vals[]  = $from;
	} elseif ( 'form' === $from ) {
		$where[] = "s.source NOT IN ('import','manual','popup')";
	}
	$q = (string) ( $a['q'] ?? '' );
	if ( '' !== $q ) {
		$like    = '%' . $wpdb->esc_like( $q ) . '%';
		$where[] = '(s.email LIKE %s OR s.first_name LIKE %s OR s.last_name LIKE %s)';
		array_push( $vals, $like, $like, $like );
	}
	$sql  = "FROM {$t} s {$join} WHERE " . implode( ' AND ', $where );
	$n    = (int) $wpdb->get_var( $vals ? $wpdb->prepare( "SELECT COUNT(*) {$sql}", $vals ) : "SELECT COUNT(*) {$sql}" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	$page = max( 1, min( (int) ( $a['page'] ?? 1 ), max( 1, (int) ceil( $n / $per ) + ( $per >= 1000 ? 1 : 0 ) ) ) );
	array_push( $vals, $per, ( $page - 1 ) * $per );
	$rows = (array) $wpdb->get_results( $wpdb->prepare( "SELECT s.* {$sql} ORDER BY s.id DESC LIMIT %d OFFSET %d", $vals ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	$on   = array();
	if ( $rows ) {
		$emails = wp_list_pluck( $rows, 'email' );
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( 'SELECT p.email, l.id, l.name FROM ' . yf_cmp_table( 'listed' ) . ' p INNER JOIN ' . yf_cmp_table( 'lists' ) . ' l ON l.id = p.list_id WHERE p.email IN (' . implode( ',', array_fill( 0, count( $emails ), '%s' ) ) . ') ORDER BY l.name', $emails ) ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
			$on[ $r->email ][ (int) $r->id ] = $r->name;
		}
	}
	$states = yf_cmp_contact_states();
	$out    = array();
	foreach ( $rows as $r ) {
		$st    = 'unsubscribed' === $r->status ? 'left' : ( isset( $bad[ $r->email ] ) ? 'bad' : ( 'pending' === $r->status ? 'pending' : 'active' ) );
		$out[] = array(
			'id'     => (int) $r->id,
			'email'  => $r->email,
			'first'  => (string) $r->first_name,
			'last'   => (string) $r->last_name,
			'lang'   => yf_cmp_lang( $r->lang ),
			'status' => $st,
			'label'  => $states[ $st ],
			'from'   => yf_cmp_source_says( $r->source ),
			'agreed' => (string) $r->consent_text,
			'day'    => wp_date( (string) get_option( 'date_format', 'j F Y' ), (int) strtotime( $r->created_at . ' UTC' ) ),
			'lists'  => array_values( $on[ $r->email ] ?? array() ),
			'in'     => array_keys( $on[ $r->email ] ?? array() ),
		);
	}
	return array(
		'rows'   => $out,
		'n'      => $n,
		'page'   => $page,
		'per'    => $per,
		'counts' => yf_cmp_contact_counts(),
		'lists'  => array_values( yf_cmp_lists() ),
	);
}

/**
 * How many contacts are in each state.
 *
 * @return array<string,int>
 */
function yf_cmp_contact_counts() {
	global $wpdb;
	$bad = count( yf_cmp_bad_contacts() );
	$n   = array(
		'active'  => 0,
		'pending' => 0,
		'left'    => 0,
	);
	foreach ( (array) $wpdb->get_results( 'SELECT status, COUNT(*) AS n FROM ' . yf_layout_nl_table() . ' GROUP BY status' ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		$k       = 'unsubscribed' === $r->status ? 'left' : ( 'pending' === $r->status ? 'pending' : 'active' );
		$n[ $k ] = $n[ $k ] + (int) $r->n;
	}
	$n['all']    = array_sum( $n );
	$n['bad']    = $bad;
	$n['active'] = max( 0, $n['active'] - $bad );
	return $n;
}

/**
 * Changes a contact: the address too, which then moves on every list.
 *
 * @param int    $id    Contact.
 * @param string $email Clean address.
 * @param array  $a     first, last, lang.
 * @return string updated | unsub | twice | invalid.
 */
function yf_cmp_contact_edit( $id, $email, array $a ) {
	global $wpdb;
	$t   = yf_layout_nl_table();
	$row = $wpdb->get_row( $wpdb->prepare( "SELECT id, email, status, lang FROM {$t} WHERE id = %d", (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	if ( ! $row ) {
		return 'invalid';
	}
	$new = array(
		'first_name' => yf_cmp_person_name( $a['first'] ?? '' ),
		'last_name'  => yf_cmp_person_name( $a['last'] ?? '' ),
		'lang'       => yf_cmp_lang( $a['lang'] ?? '' ) ? yf_cmp_lang( $a['lang'] ) : $row->lang,
		'updated_at' => yf_cmp_now(),
	);
	if ( strtolower( $row->email ) !== $email ) {
		// A new address is no way round an unsubscribe.
		if ( 'unsubscribed' === $row->status || yf_mail_is_unsub( $email ) ) {
			return 'unsub';
		}
		if ( $wpdb->get_var( $wpdb->prepare( "SELECT id FROM {$t} WHERE email = %s", $email ) ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			return 'twice';
		}
		$new['email'] = $email;
	}
	if ( false === $wpdb->update( $t, $new, array( 'id' => (int) $row->id ) ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		return 'invalid';
	}
	if ( isset( $new['email'] ) ) {
		$wpdb->update( yf_cmp_table( 'listed' ), array( 'email' => $email ), array( 'email' => $row->email ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}
	return 'updated';
}
