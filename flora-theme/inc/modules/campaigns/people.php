<?php
/**
 * Who an email goes to: members, customers, sign-ups, the shop's lists and
 * typed addresses, brought together by address, without anyone who has
 * unsubscribed.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/* ---------------------------------------------------------------- audience */

/**
 * An audience with every part present and checked.
 *
 *   who     members | customers | signups | contacts | list:<id> | typed (any mix), and from an
 *           earlier campaign opened:<id> | unopened:<id> | clicked:<id>.
 *   typed   Addresses typed by hand (one person, or a few).
 *   langs   Only these languages ([] = all).
 *   orders  any | buyers | repeat | never | recent | lapsed.
 *   days    For recent (ordered in the last … days) and lapsed (no order for … days).
 *   rest    Leave out who already received a campaign in the last … days (0 = nobody).
 *
 * @param array $a Audience.
 * @return array
 */
function yf_cmp_audience( array $a ) {
	$who = array();
	foreach ( (array) ( $a['who'] ?? array() ) as $w ) {
		$w = (string) $w;
		if ( in_array( $w, array( 'members', 'customers', 'signups', 'contacts', 'typed' ), true ) || preg_match( '/^(list|opened|unopened|clicked):[1-9][0-9]*$/', $w ) ) {
			$who[] = $w;
		}
	}
	$typed = array();
	foreach ( (array) ( $a['typed'] ?? array() ) as $e ) {
		$e = yf_cmp_email( is_array( $e ) ? (string) ( $e['email'] ?? '' ) : (string) $e );
		if ( '' !== $e ) {
			$typed[] = $e;
		}
	}
	$orders = (string) ( $a['orders'] ?? 'any' );
	return array(
		'who'    => array_values( array_unique( $who ) ),
		'typed'  => array_slice( array_values( array_unique( $typed ) ), 0, 500 ),
		'langs'  => array_values( array_intersect( array_map( 'strval', (array) ( $a['langs'] ?? array() ) ), array_keys( yf_all_langs() ) ) ),
		'orders' => in_array( $orders, array( 'any', 'buyers', 'repeat', 'never', 'recent', 'lapsed' ), true ) ? $orders : 'any',
		'days'   => max( 1, min( 3650, (int) ( $a['days'] ?? 90 ) ) ),
		'rest'   => max( 0, min( 365, (int) ( $a['rest'] ?? 0 ) ) ),
	);
}

/**
 * A clean address, or '' when it is not one that can receive email.
 *
 * @param string $email Address.
 * @return string Lower case.
 */
function yf_cmp_email( $email ) {
	$email = strtolower( trim( (string) $email, " \t\n\r\0\x0B<>\"',;" ) );
	if ( strlen( $email ) > 190 || ! is_email( $email ) ) {
		return '';
	}
	if ( function_exists( 'yf_is_placeholder_email' ) && yf_is_placeholder_email( $email ) ) {
		return '';
	}
	return $email;
}

/**
 * A person's name as it may stand in an email.
 *
 * @param string $name Name.
 * @return string
 */
function yf_cmp_person_name( $name ) {
	$name = trim( preg_replace( array( '/[\x{10000}-\x{10FFFF}]/u', '/[<>{}\[\]"\\\\]|https?:\S*/u', '/\s+/u' ), array( '', '', ' ' ), wp_strip_all_tags( (string) $name ) ) );
	return function_exists( 'mb_substr' ) ? mb_substr( $name, 0, 80 ) : substr( $name, 0, 80 );
}

/**
 * A whole name in two: what one greets the person with, and the rest.
 *
 * @param string $whole "Sara El Amrani", "Amrani, Sara", "Mr Karim Alami", "عبد الله العلوي".
 * @return string[] First, last.
 */
function yf_cmp_split_name( $whole ) {
	$whole = trim( preg_replace( '/\s+/u', ' ', (string) $whole ) );
	if ( preg_match( '/^([^,،]+)[,،]\s*([^,،]+)$/u', $whole, $m ) ) {
		$whole = $m[2] . ' ' . $m[1];
	}
	$words = explode( ' ', $whole );
	while ( count( $words ) > 1 && preg_match( '/^(mr|mrs|ms|miss|mme|mlle|m|dr|prof|السيد|السيدة|الآنسة|الدكتور|الدكتورة|الأستاذ|الأستاذة|د)\.?$/iu', $words[0] ) ) {
		array_shift( $words );
	}
	$n = count( $words ) > 2 && preg_match( '/^(عبد|أبو|ابو|أم|ام|مولاي|سيدي|للا|abd|abdel|abdul|abou|abu|oum|umm|moulay|sidi|lalla)$/iu', $words[0] ) ? 2 : 1;
	if ( 2 === count( $words ) && preg_match( '/^(عبد|abd)$/iu', $words[0] ) ) {
		$n = 2;
	}
	return array( implode( ' ', array_slice( $words, 0, $n ) ), implode( ' ', array_slice( $words, $n ) ) );
}

/**
 * A language code, or ''.
 *
 * @param string $lang Code or locale.
 * @return string
 */
function yf_cmp_lang( $lang ) {
	$lang = strtolower( substr( trim( (string) $lang ), 0, 2 ) );
	return isset( yf_all_langs()[ $lang ] ) ? $lang : '';
}

/* ----------------------------------------------------------------- sources */

/**
 * Everyone with an account on the site.
 *
 * @return array<string,array> email => first, last, lang, user.
 */
function yf_cmp_from_members() {
	global $wpdb;
	$join = '';
	if ( is_multisite() ) {
		$join = $wpdb->prepare( " INNER JOIN {$wpdb->usermeta} c ON c.user_id = u.ID AND c.meta_key = %s", $wpdb->get_blog_prefix() . 'capabilities' );
	}
	$out  = array();
	$last = 0;
	do {
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT u.ID, u.user_email, u.display_name FROM {$wpdb->users} u{$join} WHERE u.ID > %d AND u.user_email <> '' ORDER BY u.ID LIMIT 2000", $last ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$ids  = array();
		foreach ( (array) $rows as $r ) {
			$last  = (int) $r->ID;
			$ids[] = $last;
		}
		$meta = array();
		if ( $ids ) {
			foreach ( (array) $wpdb->get_results( "SELECT user_id, meta_key, meta_value FROM {$wpdb->usermeta} WHERE meta_key IN ('first_name','last_name','billing_first_name','billing_last_name','yf_lang','locale') AND user_id IN (" . implode( ',', $ids ) . ')' ) as $m ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.NotPrepared -- integers.
				$meta[ (int) $m->user_id ][ $m->meta_key ] = (string) $m->meta_value;
			}
		}
		foreach ( (array) $rows as $r ) {
			$m     = $meta[ (int) $r->ID ] ?? array();
			$first = ( $m['first_name'] ?? '' ) ? $m['first_name'] : ( $m['billing_first_name'] ?? '' );
			$lname = ( $m['last_name'] ?? '' ) ? $m['last_name'] : ( $m['billing_last_name'] ?? '' );
			$out[ strtolower( (string) $r->user_email ) ] = array( $first, $lname, yf_cmp_lang( ( $m['yf_lang'] ?? '' ) ? $m['yf_lang'] : ( $m['locale'] ?? '' ) ), (int) $r->ID );
		}
		$more = is_array( $rows ) && 2000 === count( $rows );
	} while ( $more );
	return $out;
}

/**
 * Whether WooCommerce keeps its orders in its own tables.
 *
 * @return bool
 */
function yf_cmp_hpos() {
	$util = '\Automattic\WooCommerce\Utilities\OrderUtil';
	return class_exists( $util ) && is_callable( array( $util, 'custom_orders_table_usage_is_enabled' ) ) && $util::custom_orders_table_usage_is_enabled();
}

/**
 * Everyone who has bought, read from the orders themselves (guests too).
 * On a gift, this is the person who ordered, never the one who receives it.
 *
 * @return array<string,array> email => first, last, lang, user, orders, last order (time).
 */
function yf_cmp_from_customers() {
	static $cache = null;
	if ( null !== $cache ) {
		return $cache;
	}
	$cache = array();
	if ( ! yf_wc() ) {
		return $cache;
	}
	global $wpdb;
	$not  = "('wc-pending','wc-failed','wc-cancelled','wc-checkout-draft','checkout-draft','auto-draft','trash','draft')";
	$hpos = yf_cmp_hpos();
	if ( $hpos ) {
		$sql = "SELECT o.id AS id, o.billing_email AS email, o.customer_id AS user_id, o.date_created_gmt AS at, a.first_name AS first_name, a.last_name AS last_name, l.meta_value AS lang, s.meta_value AS sender
			FROM {$wpdb->prefix}wc_orders o
			LEFT JOIN {$wpdb->prefix}wc_order_addresses a ON a.order_id = o.id AND a.address_type = 'billing'
			LEFT JOIN {$wpdb->prefix}wc_orders_meta l ON l.order_id = o.id AND l.meta_key = '_yf_lang'
			LEFT JOIN {$wpdb->prefix}wc_orders_meta s ON s.order_id = o.id AND s.meta_key = '_yallapp_sender'
			WHERE o.type = 'shop_order' AND o.status NOT IN {$not} AND o.id > %d ORDER BY o.id LIMIT 3000";
	} else {
		$sql = "SELECT p.ID AS id, e.meta_value AS email, c.meta_value AS user_id, p.post_date_gmt AS at, f.meta_value AS first_name, n.meta_value AS last_name, l.meta_value AS lang, s.meta_value AS sender
			FROM {$wpdb->posts} p
			LEFT JOIN {$wpdb->postmeta} e ON e.post_id = p.ID AND e.meta_key = '_billing_email'
			LEFT JOIN {$wpdb->postmeta} c ON c.post_id = p.ID AND c.meta_key = '_customer_user'
			LEFT JOIN {$wpdb->postmeta} f ON f.post_id = p.ID AND f.meta_key = '_billing_first_name'
			LEFT JOIN {$wpdb->postmeta} n ON n.post_id = p.ID AND n.meta_key = '_billing_last_name'
			LEFT JOIN {$wpdb->postmeta} l ON l.post_id = p.ID AND l.meta_key = '_yf_lang'
			LEFT JOIN {$wpdb->postmeta} s ON s.post_id = p.ID AND s.meta_key = '_yallapp_sender'
			WHERE p.post_type = 'shop_order' AND p.post_status NOT IN {$not} AND p.ID > %d ORDER BY p.ID LIMIT 3000";
	}
	$last = 0;
	do {
		$rows = $wpdb->get_results( $wpdb->prepare( $sql, $last ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.NotPrepared -- fixed statement above.
		foreach ( (array) $rows as $r ) {
			$last  = (int) $r->id;
			$email = (string) $r->email;
			$first = (string) $r->first_name;
			$lname = (string) $r->last_name;
			$from  = $r->sender ? maybe_unserialize( $r->sender ) : null;
			if ( is_string( $from ) ) {
				$from = json_decode( $from, true ); // The orders table keeps arrays as JSON on some stores.
			}
			if ( is_array( $from ) && ! empty( $from['email'] ) ) {
				$email = (string) $from['email'];
				$whole = trim( (string) ( $from['name'] ?? '' ) );
				if ( '' !== $whole ) {
					list( $first, $lname ) = yf_cmp_split_name( $whole );
				}
			}
			$email = strtolower( trim( $email ) );
			if ( '' === $email ) {
				continue;
			}
			$prev             = $cache[ $email ] ?? array( '', '', '', 0, 0, 0 );
			$cache[ $email ] = array(
				'' !== $first ? $first : $prev[0],
				'' !== $first ? $lname : $prev[1],
				yf_cmp_lang( $r->lang ) ? yf_cmp_lang( $r->lang ) : $prev[2],
				(int) $r->user_id ? (int) $r->user_id : $prev[3],
				$prev[4] + 1,
				max( $prev[5], (int) strtotime( $r->at . ' UTC' ) ),
			);
		}
		$more = is_array( $rows ) && 3000 === count( $rows );
	} while ( $more );
	return $cache;
}

/**
 * The contacts' table, read as people.
 *
 * @param string $where SQL condition on the table (fixed text).
 * @param array  $vals  Its values.
 * @param string $join  SQL join (fixed text).
 * @return array<string,array> email => first, last, lang, user.
 */
function yf_cmp_from_contacts( $where, array $vals = array(), $join = '' ) {
	global $wpdb;
	$sql = 'SELECT s.email, s.first_name, s.last_name, s.lang FROM ' . yf_layout_nl_table() . " s {$join} WHERE {$where}";
	$out = array();
	foreach ( (array) $wpdb->get_results( $vals ? $wpdb->prepare( $sql, $vals ) : $sql ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.NotPrepared
		$out[ $r->email ] = array( (string) $r->first_name, (string) $r->last_name, yf_cmp_lang( $r->lang ), 0 );
	}
	return $out;
}

/**
 * Who asked for the shop's letters: the newsletter form (confirmed) and the
 * popups, with the box ticked.
 *
 * @return array<string,array>
 */
function yf_cmp_from_signups() {
	global $wpdb;
	$out = yf_cmp_from_contacts( "s.status = 'active' AND s.source <> 'import' AND s.source <> 'manual'" );
	if ( function_exists( 'yf_leads_table' ) && get_option( 'yf_db_version_marketing' ) ) {
		foreach ( (array) $wpdb->get_results( 'SELECT email, lang FROM ' . yf_leads_table() . " WHERE consent = 1 AND email <> '' ORDER BY id" ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
			$e = strtolower( (string) $r->email );
			if ( ! isset( $out[ $e ] ) ) {
				$out[ $e ] = array( '', '', yf_cmp_lang( $r->lang ), 0 );
			}
		}
	}
	return $out;
}

/**
 * The people on a list.
 *
 * @param int $list List id.
 * @return array<string,array>
 */
function yf_cmp_from_list( $list ) {
	return yf_cmp_from_contacts( 's.status <> %s AND l.list_id = %d', array( 'pending', (int) $list ), 'INNER JOIN ' . yf_cmp_table( 'listed' ) . ' l ON l.email = s.email' );
}

/**
 * People of an earlier campaign, by what they did with it.
 *
 * @param int    $id   Campaign.
 * @param string $what opened | unopened | clicked.
 * @return array<string,array>
 */
function yf_cmp_from_sent( $id, $what ) {
	global $wpdb;
	$is  = array(
		'opened'   => '(opens > 0 OR clicks > 0)',
		'unopened' => 'opens = 0 AND clicks = 0',
		'clicked'  => 'clicks > 0',
	);
	$out = array();
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( 'SELECT email, first_name, last_name, lang, user_id FROM ' . yf_cmp_table( 'people' ) . " WHERE campaign_id = %d AND status = 'sent' AND " . $is[ $what ], (int) $id ) ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL -- fixed conditions.
		$out[ strtolower( $r->email ) ] = array( $r->first_name, $r->last_name, yf_cmp_lang( $r->lang ), (int) $r->user_id );
	}
	return $out;
}

/* ------------------------------------------------------------ who is out */

/**
 * Addresses nobody may write to: unsubscribed (either list) or refused by
 * their mail server.
 *
 * @return callable( string ): string '' when the address may be written to, else unsub | bad.
 */
function yf_cmp_blocked() {
	$unsub = (array) yf_data( 'mail_unsub', array() );
	$bad   = (array) yf_data( 'mail_bad', array() );
	$left  = array();
	global $wpdb;
	foreach ( (array) $wpdb->get_col( 'SELECT email FROM ' . yf_layout_nl_table() . " WHERE status = 'unsubscribed'" ) as $e ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		$left[ strtolower( $e ) ] = true;
	}
	return function ( $email ) use ( $unsub, $bad, $left ) {
		if ( isset( $left[ $email ] ) ) {
			return 'unsub';
		}
		if ( ! $unsub && ! $bad ) {
			return '';
		}
		$h = yf_mail_email_hash( $email );
		return isset( $unsub[ $h ] ) ? 'unsub' : ( isset( $bad[ $h ] ) ? 'bad' : '' );
	};
}

/**
 * Remembers that a mail server refused an address for good (only its hash).
 *
 * @param string $email Address.
 */
function yf_cmp_mark_bad( $email ) {
	$bad                                = (array) yf_data( 'mail_bad', array() );
	$bad[ yf_mail_email_hash( $email ) ] = time();
	yf_set_data( 'mail_bad', $bad );
}

/**
 * Everyone an audience reaches.
 *
 * @param array $aud   Audience.
 * @param array $stats Filled with: found, unsub, bad, invalid, filtered, rest, langs (code => n).
 * @return array<string,array> email => first, last, lang, user.
 */
function yf_cmp_people( array $aud, &$stats = array() ) {
	global $wpdb;
	$aud   = yf_cmp_audience( $aud );
	$found = array();
	$fold  = function ( array $src ) use ( &$found ) {
		foreach ( $src as $email => $p ) {
			$email = (string) $email;
			if ( ! isset( $found[ $email ] ) ) {
				$found[ $email ] = array( (string) $p[0], (string) $p[1], (string) $p[2], (int) $p[3] );
				continue;
			}
			if ( '' === $found[ $email ][0] && '' !== $p[0] ) {
				$found[ $email ][0] = (string) $p[0];
				$found[ $email ][1] = (string) $p[1];
			}
			if ( '' === $found[ $email ][2] ) {
				$found[ $email ][2] = (string) $p[2];
			}
			if ( ! $found[ $email ][3] ) {
				$found[ $email ][3] = (int) $p[3];
			}
		}
	};
	if ( in_array( 'typed', $aud['who'], true ) && $aud['typed'] ) {
		$typed = array_fill_keys( $aud['typed'], array( '', '', '', 0 ) );
		$known = yf_cmp_from_contacts( 's.email IN (' . implode( ',', array_fill( 0, count( $aud['typed'] ), '%s' ) ) . ')', $aud['typed'] );
		foreach ( $aud['typed'] as $e ) {
			$u = get_user_by( 'email', $e );
			if ( $u ) {
				$known[ $e ] = array( (string) $u->first_name, (string) $u->last_name, yf_cmp_lang( get_user_meta( $u->ID, 'yf_lang', true ) ), $u->ID );
			}
		}
		$buyers = array_intersect_key( yf_cmp_from_customers(), $typed );
		$fold( $typed );
		$fold( $known );
		$fold( $buyers );
	}
	foreach ( $aud['who'] as $w ) {
		if ( 'members' === $w ) {
			$fold( yf_cmp_from_members() );
		} elseif ( 'customers' === $w ) {
			$fold( yf_cmp_from_customers() );
		} elseif ( 'signups' === $w ) {
			$fold( yf_cmp_from_signups() );
		} elseif ( 'contacts' === $w ) {
			$fold( yf_cmp_from_contacts( "s.status = 'active'" ) );
		} elseif ( 0 === strpos( $w, 'list:' ) ) {
			$fold( yf_cmp_from_list( (int) substr( $w, 5 ) ) );
		} elseif ( false !== strpos( $w, ':' ) ) {
			list( $what, $from ) = explode( ':', $w );
			$fold( yf_cmp_from_sent( (int) $from, $what ) );
		}
	}
	$stats   = array(
		'found'    => count( $found ),
		'unsub'    => 0,
		'bad'      => 0,
		'invalid'  => 0,
		'filtered' => 0,
		'rest'     => 0,
		'langs'    => array(),
	);
	$blocked = yf_cmp_blocked();
	$buyers  = 'any' === $aud['orders'] ? array() : yf_cmp_from_customers();
	$recent  = array();
	if ( $aud['rest'] ) {
		foreach ( (array) $wpdb->get_col( $wpdb->prepare( 'SELECT DISTINCT email FROM ' . yf_cmp_table( 'people' ) . " WHERE status = 'sent' AND sent_at > %s", yf_cmp_now( -$aud['rest'] * DAY_IN_SECONDS ) ) ) as $e ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
			$recent[ $e ] = true;
		}
	}
	$main = yf_default_lang();
	$cut  = time() - $aud['days'] * DAY_IN_SECONDS;
	$out  = array();
	foreach ( $found as $raw => $p ) {
		$email = yf_cmp_email( $raw );
		if ( '' === $email ) {
			++$stats['invalid'];
			continue;
		}
		$why = $blocked( $email );
		if ( '' !== $why ) {
			++$stats[ $why ];
			continue;
		}
		$n  = (int) ( $buyers[ $email ][4] ?? 0 );
		$at = (int) ( $buyers[ $email ][5] ?? 0 );
		$ok = 'any' === $aud['orders']
			|| ( 'buyers' === $aud['orders'] && $n > 0 )
			|| ( 'repeat' === $aud['orders'] && $n > 1 )
			|| ( 'never' === $aud['orders'] && ! $n )
			|| ( 'recent' === $aud['orders'] && $at >= $cut )
			|| ( 'lapsed' === $aud['orders'] && $n > 0 && $at < $cut );
		$p[2] = '' !== $p[2] ? $p[2] : $main;
		if ( ! $ok || ( $aud['langs'] && ! in_array( $p[2], $aud['langs'], true ) ) ) {
			++$stats['filtered'];
			continue;
		}
		if ( isset( $recent[ $email ] ) ) {
			++$stats['rest'];
			continue;
		}
		$stats['langs'][ $p[2] ] = ( $stats['langs'][ $p[2] ] ?? 0 ) + 1;
		$out[ $email ]           = array( yf_cmp_person_name( $p[0] ), yf_cmp_person_name( $p[1] ), $p[2], $p[3] );
	}
	return $out;
}

/* ---------------------------------------------------------------- contacts */

/**
 * Adds a contact, or fills in what is missing on one that exists. A contact
 * who unsubscribed stays unsubscribed.
 *
 * @param string $email Address.
 * @param array  $a     first, last, lang, source (manual | import | popup), consent (how they agreed).
 * @return string added | updated | unsub | invalid.
 */
function yf_cmp_contact_save( $email, array $a = array() ) {
	global $wpdb;
	$email = yf_cmp_email( $email );
	if ( '' === $email ) {
		return 'invalid';
	}
	$now  = yf_cmp_now();
	$tbl  = yf_layout_nl_table();
	$prev = $wpdb->get_row( $wpdb->prepare( "SELECT id, status, first_name, last_name, lang FROM {$tbl} WHERE email = %s", $email ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	$row  = array_filter(
		array(
			'first_name' => yf_cmp_person_name( $a['first'] ?? '' ),
			'last_name'  => yf_cmp_person_name( $a['last'] ?? '' ),
			'lang'       => yf_cmp_lang( $a['lang'] ?? '' ),
		),
		'strlen'
	);
	if ( $prev ) {
		if ( 'unsubscribed' === $prev->status || yf_mail_is_unsub( $email ) ) {
			return 'unsub';
		}
		if ( 'pending' === $prev->status ) {
			$row['status']       = 'active';
			$row['consent']      = 1;
			$row['consent_text'] = (string) ( $a['consent'] ?? '' );
			$row['confirmed_at'] = $now;
		}
		if ( $row ) {
			$row['updated_at'] = $now;
			$wpdb->update( $tbl, $row, array( 'id' => (int) $prev->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		}
		return 'updated';
	}
	if ( yf_mail_is_unsub( $email ) ) {
		return 'unsub';
	}
	$ok = $wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$tbl,
		array_merge(
			array(
				'email'        => $email,
				'status'       => 'active',
				'lang'         => yf_default_lang(),
				'source'       => in_array( $a['source'] ?? '', array( 'import', 'popup' ), true ) ? $a['source'] : 'manual',
				'consent'      => 1,
				'consent_text' => (string) ( $a['consent'] ?? '' ),
				'token'        => wp_generate_password( 40, false, false ),
				'created_at'   => $now,
				'confirmed_at' => $now,
				'updated_at'   => $now,
			),
			$row
		)
	);
	return $ok ? 'added' : 'invalid';
}

/**
 * Deletes contacts: from the table and from every list.
 *
 * @param string[] $emails Addresses.
 */
function yf_cmp_contact_delete( array $emails ) {
	global $wpdb;
	foreach ( $emails as $e ) {
		$e = strtolower( (string) $e );
		$wpdb->delete( yf_cmp_table( 'listed' ), array( 'email' => $e ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$wpdb->delete( yf_layout_nl_table(), array( 'email' => $e ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}
}

/* ------------------------------------ the two unsubscribe lists, in step */

/**
 * Someone left through an email's link: their newsletter entry says so too.
 *
 * @param string $email Address.
 */
function yf_cmp_unsub_to_contacts( $email ) {
	global $wpdb;
	if ( get_option( 'yf_db_version_layout' ) ) {
		$wpdb->update( yf_layout_nl_table(), array( 'status' => 'unsubscribed', 'updated_at' => yf_cmp_now() ), array( 'email' => strtolower( (string) $email ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}
}
add_action( 'yf_mail_unsubscribed', 'yf_cmp_unsub_to_contacts' );

/**
 * Someone left the newsletter: no campaign, reminder or review request
 * reaches them either.
 *
 * @param string $email Address.
 */
function yf_cmp_unsub_to_list( $email ) {
	$list                                 = (array) yf_data( 'mail_unsub', array() );
	$list[ yf_mail_email_hash( $email ) ] = time();
	yf_set_data( 'mail_unsub', $list );
}
add_action( 'yf_newsletter_unsubscribed', 'yf_cmp_unsub_to_list' );

/**
 * Someone signed up again after leaving: they may be written to again.
 *
 * @param string $email Address.
 */
function yf_cmp_resubscribed( $email ) {
	$list = (array) yf_data( 'mail_unsub', array() );
	$hash = yf_mail_email_hash( $email );
	if ( isset( $list[ $hash ] ) ) {
		unset( $list[ $hash ] );
		yf_set_data( 'mail_unsub', $list );
	}
}

/**
 * A newsletter sign-up counts once it is confirmed.
 *
 * @param string $email  Address.
 * @param string $lang   Language.
 * @param string $status pending | active.
 */
function yf_cmp_on_signup( $email, $lang = '', $status = '' ) {
	if ( 'active' === $status ) {
		yf_cmp_resubscribed( $email );
	}
}
add_action( 'yf_newsletter_subscribed', 'yf_cmp_on_signup', 10, 3 );

/**
 * An address left in a popup, with the box ticked, is a contact too. Someone
 * who unsubscribed stays unsubscribed: anyone can type an address there.
 *
 * @param int   $id  Lead.
 * @param array $row Lead: email, lang, consent, consent_text.
 */
function yf_cmp_on_lead( $id, $row ) {
	if ( ! empty( $row['consent'] ) && ! empty( $row['email'] ) ) {
		yf_cmp_contact_save(
			$row['email'],
			array(
				'lang'    => (string) ( $row['lang'] ?? yf_lang() ),
				'source'  => 'popup',
				'consent' => (string) ( $row['consent_text'] ?? '' ),
			)
		);
	}
}
add_action( 'yf_marketing_lead', 'yf_cmp_on_lead', 10, 2 );

/* ---------------------------------------------------------- personal data */

/**
 * WordPress's personal data export: the lists someone is on and the
 * campaigns they received.
 *
 * @param array $exporters Exporters.
 * @return array
 */
function yf_cmp_privacy_exporter( $exporters ) {
	$exporters['yalla-flora-campaigns'] = array(
		'exporter_friendly_name' => __( 'Email campaigns', 'yalla-flora' ),
		'callback'               => 'yf_cmp_privacy_export',
	);
	return $exporters;
}
add_filter( 'wp_privacy_personal_data_exporters', 'yf_cmp_privacy_exporter' );

/**
 * Exports it.
 *
 * @param string $email Address.
 * @return array
 */
function yf_cmp_privacy_export( $email ) {
	global $wpdb;
	$email = strtolower( (string) $email );
	$data  = array();
	$lists = $wpdb->get_col( $wpdb->prepare( 'SELECT l.name FROM ' . yf_cmp_table( 'listed' ) . ' p INNER JOIN ' . yf_cmp_table( 'lists' ) . ' l ON l.id = p.list_id WHERE p.email = %s', $email ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	if ( $lists ) {
		$data[] = array(
			'group_id'    => 'yf-campaigns',
			'group_label' => __( 'Email campaigns', 'yalla-flora' ),
			'item_id'     => 'yf-lists',
			'data'        => array(
				array(
					'name'  => __( 'Lists', 'yalla-flora' ),
					'value' => implode( ', ', $lists ),
				),
			),
		);
	}
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT c.name, p.id, p.sent_at, p.opened_at, p.clicked_at FROM ' . yf_cmp_table( 'people' ) . ' p INNER JOIN ' . yf_cmp_table( 'campaigns' ) . " c ON c.id = p.campaign_id WHERE p.email = %s AND p.status = 'sent' ORDER BY p.id DESC LIMIT 500", $email ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	foreach ( (array) $rows as $r ) {
		$data[] = array(
			'group_id'    => 'yf-campaigns',
			'group_label' => __( 'Email campaigns', 'yalla-flora' ),
			'item_id'     => 'yf-campaign-' . (int) $r->id,
			'data'        => array(
				array(
					'name'  => __( 'Email', 'yalla-flora' ),
					'value' => $r->name,
				),
				array(
					'name'  => _x( 'Sent', 'date', 'yalla-flora' ),
					'value' => $r->sent_at . ' UTC',
				),
				array(
					'name'  => _x( 'Opened', 'date', 'yalla-flora' ),
					'value' => $r->opened_at ? $r->opened_at . ' UTC' : '–',
				),
				array(
					'name'  => _x( 'Clicked', 'date', 'yalla-flora' ),
					'value' => $r->clicked_at ? $r->clicked_at . ' UTC' : '–',
				),
			),
		);
	}
	return array(
		'data' => $data,
		'done' => true,
	);
}

/**
 * WordPress's personal data eraser.
 *
 * @param array $erasers Erasers.
 * @return array
 */
function yf_cmp_privacy_eraser( $erasers ) {
	$erasers['yalla-flora-campaigns'] = array(
		'eraser_friendly_name' => __( 'Email campaigns', 'yalla-flora' ),
		'callback'             => 'yf_cmp_privacy_erase',
	);
	return $erasers;
}
add_filter( 'wp_privacy_personal_data_erasers', 'yf_cmp_privacy_eraser' );

/**
 * Takes someone off the lists and out of the campaigns' records (the counts
 * of a campaign stay).
 *
 * @param string $email Address.
 * @return array
 */
function yf_cmp_privacy_erase( $email ) {
	global $wpdb;
	$email = strtolower( (string) $email );
	$n     = (int) $wpdb->delete( yf_cmp_table( 'listed' ), array( 'email' => $email ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	$ids   = $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . yf_cmp_table( 'people' ) . ' WHERE email = %s', $email ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	foreach ( (array) $ids as $id ) {
		$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			yf_cmp_table( 'people' ),
			array(
				'email'      => 'erased-' . (int) $id,
				'first_name' => '',
				'last_name'  => '',
				'user_id'    => 0,
			),
			array( 'id' => (int) $id )
		);
		// Someone still waiting for this email no longer gets it.
		$wpdb->update( yf_cmp_table( 'people' ), array( 'status' => 'skipped' ), array( 'id' => (int) $id, 'status' => 'queued' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		++$n;
	}
	return array(
		'items_removed'  => $n > 0,
		'items_retained' => false,
		'messages'       => array(),
		'done'           => true,
	);
}
