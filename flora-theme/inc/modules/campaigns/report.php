<?php
/**
 * What became of an email: how far it is, who opened, what they clicked,
 * who left, what they ordered afterwards.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * A campaign as its card shows it: light enough to ask for every few seconds.
 *
 * @param array $c Campaign (light or whole).
 * @return array
 */
function yf_cmp_card( array $c ) {
	$out = array(
		'id'      => $c['id'],
		'name'    => $c['name'],
		'status'  => $c['status'],
		'label'   => yf_cmp_statuses()[ $c['status'] ] ?? $c['status'],
		'note'    => (string) $c['note'],
		'repeats' => (string) $c['repeats'],
		'total'   => $c['total'],
		'sent'    => $c['sent'],
		'failed'  => $c['failed'],
		'opened'  => $c['opened'],
		'clicked' => $c['clicked'],
		'unsubs'  => $c['unsubs'],
		'orders'  => $c['orders'],
		'revenue' => (float) $c['revenue'] > 0 ? yf_cmp_report_money( (float) $c['revenue'] ) : '',
		'who'     => yf_cmp_audience_says( (array) $c['audience'] ),
		'open'    => yf_admin_url( 'campaign', array( 'id' => $c['id'] ) ),
		'edit'    => yf_admin_url( 'studio', array( 'id' => $c['id'] ) ),
		'at'      => '',
		'when'    => '',
		'wait'    => '',
		'stamp'   => (string) $c['updated_at'],
	);
	if ( 'scheduled' === $c['status'] && $c['send_at'] ) {
		$out['at']   = $c['send_at'];
		$out['when'] = yf_cmp_when( $c['send_at'] );
	} elseif ( in_array( $c['status'], array( 'sending', 'paused', 'sent', 'canceled' ), true ) ) {
		$out['at']   = $c['finished_at'] ? $c['finished_at'] : $c['started_at'];
		$out['when'] = $out['at'] ? yf_cmp_when( $out['at'] ) : '';
	} else {
		$out['at'] = $c['updated_at'];
		/* translators: %s: time, such as "5 minutes" */
		$out['when'] = sprintf( __( 'edited %s ago', 'yalla-flora' ), human_time_diff( strtotime( $c['updated_at'] . ' UTC' ), time() ) );
	}
	if ( 'sending' === $c['status'] ) {
		$hold = $c['hold_until'] ? strtotime( $c['hold_until'] . ' UTC' ) : 0;
		if ( $hold > time() ) {
			/* translators: %s: clock time */
			$out['wait'] = sprintf( __( 'Your mail server asked to slow down. It carries on at %s.', 'yalla-flora' ), wp_date( get_option( 'time_format', 'H:i' ), $hold ) );
		} elseif ( yf_cmp_room() < 1 ) {
			$out['wait'] = __( 'This hour’s limit is reached. It carries on by itself.', 'yalla-flora' );
		}
	}
	return $out;
}

/**
 * A moment of the past or the future as people say it.
 *
 * @param string $utc UTC, Y-m-d H:i:s.
 * @return string
 */
function yf_cmp_when( $utc ) {
	$ts   = (int) strtotime( $utc . ' UTC' );
	$time = wp_date( (string) get_option( 'time_format', 'H:i' ), $ts );
	$day  = wp_date( 'Y-m-d', $ts );
	if ( wp_date( 'Y-m-d' ) === $day ) {
		/* translators: %s: clock time */
		return sprintf( __( 'today, %s', 'yalla-flora' ), $time );
	}
	if ( wp_date( 'Y-m-d', time() + DAY_IN_SECONDS ) === $day ) {
		/* translators: %s: clock time */
		return sprintf( __( 'tomorrow, %s', 'yalla-flora' ), $time );
	}
	if ( wp_date( 'Y-m-d', time() - DAY_IN_SECONDS ) === $day ) {
		/* translators: %s: clock time */
		return sprintf( __( 'yesterday, %s', 'yalla-flora' ), $time );
	}
	$date = wp_date( wp_date( 'Y', $ts ) === wp_date( 'Y' ) ? 'l j F' : (string) get_option( 'date_format', 'j F Y' ), $ts );
	/* translators: 1: date, 2: clock time */
	return sprintf( __( '%1$s, %2$s', 'yalla-flora' ), $date, $time );
}

/**
 * An audience in a few words.
 *
 * @param array $a Audience.
 * @return string
 */
function yf_cmp_audience_says( array $a ) {
	static $lists = null;
	$a     = yf_cmp_audience( $a );
	$out   = array();
	$names = array(
		'members'   => __( 'All members', 'yalla-flora' ),
		'customers' => __( 'All customers', 'yalla-flora' ),
		'signups'   => __( 'Newsletter sign-ups', 'yalla-flora' ),
		'contacts'  => __( 'All contacts', 'yalla-flora' ),
	);
	foreach ( $a['who'] as $w ) {
		if ( isset( $names[ $w ] ) ) {
			$out[] = $names[ $w ];
		} elseif ( 'typed' === $w && $a['typed'] ) {
			$n = count( $a['typed'] );
			/* translators: %s: how many addresses */
			$out[] = 1 === $n ? $a['typed'][0] : sprintf( _n( '%s address', '%s addresses', $n, 'yalla-flora' ), number_format_i18n( $n ) );
		} elseif ( 0 === strpos( $w, 'list:' ) ) {
			$lists = null === $lists ? yf_cmp_lists() : $lists;
			$id    = (int) substr( $w, 5 );
			$out[] = $lists[ $id ]['name'] ?? __( 'A deleted list', 'yalla-flora' );
		} elseif ( preg_match( '/^(opened|unopened|clicked):(\d+)$/', $w, $m ) ) {
			$c     = yf_cmp_get( (int) $m[2], true );
			$name  = $c ? $c['name'] : '#' . $m[2];
			$says  = array(
				/* translators: %s: name of an earlier email */
				'opened'   => __( 'Opened “%s”', 'yalla-flora' ),
				/* translators: %s: name of an earlier email */
				'unopened' => __( 'Did not open “%s”', 'yalla-flora' ),
				/* translators: %s: name of an earlier email */
				'clicked'  => __( 'Clicked in “%s”', 'yalla-flora' ),
			);
			$out[] = sprintf( $says[ $m[1] ], $name );
		}
	}
	return implode( yf_list_sep(), $out );
}

/**
 * An amount in the shop's own currency, as plain text.
 *
 * @param float $n Amount.
 * @return string
 */
function yf_cmp_report_money( $n ) {
	return yf_cmp_plain( function_exists( 'yf_money' ) && function_exists( 'yf_currency_base' ) ? yf_money( $n, array( 'currency' => yf_currency_base() ) ) : number_format_i18n( $n, 2 ) );
}

/**
 * The last thirty days in a few numbers.
 *
 * @return array
 */
function yf_cmp_pulse() {
	global $wpdb;
	$from = yf_cmp_now( -30 * DAY_IN_SECONDS );
	$r    = $wpdb->get_row( $wpdb->prepare( 'SELECT COUNT(*) AS n, SUM(opens > 0 OR clicks > 0) AS o, SUM(clicks > 0) AS c, SUM(unsub_at IS NOT NULL) AS u FROM ' . yf_cmp_table( 'people' ) . " WHERE status = 'sent' AND sent_at > %s", $from ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	$m    = $wpdb->get_row( $wpdb->prepare( 'SELECT SUM(orders) AS n, SUM(revenue) AS t FROM ' . yf_cmp_table( 'campaigns' ) . ' WHERE started_at > %s', $from ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	$sent = (int) ( $r->n ?? 0 );
	return array(
		'sent'    => $sent,
		'opened'  => $sent ? round( 100 * (int) $r->o / $sent ) : null,
		'clicked' => $sent ? round( 100 * (int) $r->c / $sent, 1 ) : null,
		'orders'  => (int) ( $m->n ?? 0 ),
		'revenue' => yf_cmp_report_money( (float) ( $m->t ?? 0 ) ),
		'people'  => (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . yf_layout_nl_table() . " WHERE status = 'active'" ), // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	);
}

/**
 * Everything the results of an email show.
 *
 * @param int $id Campaign.
 * @return array|null
 */
function yf_cmp_report( $id ) {
	global $wpdb;
	$c = yf_cmp_get( $id );
	if ( ! $c || ! $c['started_at'] ) {
		return null;
	}
	$t     = yf_cmp_table( 'people' );
	$n     = array_fill_keys( array( 'queued', 'sending', 'sent', 'failed', 'skipped' ), 0 );
	$langs = array();
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT status, lang, COUNT(*) AS n, SUM(opens > 0 OR clicks > 0) AS o, SUM(clicks > 0) AS k FROM {$t} WHERE campaign_id = %d GROUP BY status, lang", (int) $id ) ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$n[ $r->status ] = ( $n[ $r->status ] ?? 0 ) + (int) $r->n;
		if ( 'sent' === $r->status ) {
			$langs[ $r->lang ] = array( (int) $r->n, (int) $r->o, (int) $r->k );
		}
	}
	$hits = array();
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( 'SELECT link, COUNT(*) AS n, SUM(hits) AS h FROM ' . yf_cmp_table( 'clicks' ) . ' WHERE campaign_id = %d GROUP BY link', (int) $id ) ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		$hits[ (int) $r->link ] = array( (int) $r->n, (int) $r->h );
	}
	$links = array();
	foreach ( $c['links'] as $i => $url ) {
		$links[] = array(
			'url'  => $url,
			'name' => yf_cmp_link_name( $url ),
			'n'    => $hits[ $i ][0] ?? 0,
			'hits' => $hits[ $i ][1] ?? 0,
		);
	}
	$errors = array();
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT error, COUNT(*) AS n FROM {$t} WHERE campaign_id = %d AND status = 'failed' GROUP BY error ORDER BY n DESC LIMIT 5", (int) $id ) ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$errors[] = array( (string) $r->error, (int) $r->n );
	}
	$mail = array();
	foreach ( $c['mail'] as $l => $m ) {
		$mail[ $l ] = array(
			'subject' => (string) $m['subject'],
			'html'    => (string) $m['html'],
		);
	}
	return array(
		'card'   => yf_cmp_card( $c ),
		'n'      => $n,
		'langs'  => $langs,
		'links'  => $links,
		'errors' => $errors,
		'mail'   => $mail,
		'time'   => yf_cmp_report_time( $c ),
		'opens'  => yf_on( 'cmp.opens' ) || $c['opened'] > 0,
		'clicks' => yf_on( 'cmp.clicks' ) || $c['clicked'] > 0,
	);
}

/**
 * What a link of an email leads to, in words.
 *
 * @param string $url As it stands in the email.
 * @return string Empty when the address says it best.
 */
function yf_cmp_link_name( $url ) {
	$args = array();
	parse_str( (string) wp_parse_url( $url, PHP_URL_QUERY ), $args );
	if ( ! empty( $args['yf_coupon'] ) && is_string( $args['yf_coupon'] ) ) {
		/* translators: %s: coupon code */
		return sprintf( __( 'The code %s', 'yalla-flora' ), strtoupper( sanitize_text_field( $args['yf_coupon'] ) ) );
	}
	$host  = preg_replace( '/^(?:www|m)\./', '', strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) ) );
	$known = array(
		'apps.apple.com'        => 'App Store',
		'play.google.com'       => 'Google Play',
		'appgallery.huawei.com' => 'AppGallery',
		'wa.me'                 => 'WhatsApp',
		'api.whatsapp.com'      => 'WhatsApp',
		'instagram.com'         => 'Instagram',
		'facebook.com'          => 'Facebook',
		'tiktok.com'            => 'TikTok',
		'pinterest.com'         => 'Pinterest',
		'youtube.com'           => 'YouTube',
		'x.com'                 => 'X',
		'twitter.com'           => 'X',
		'snapchat.com'          => 'Snapchat',
		'linkedin.com'          => 'LinkedIn',
	);
	if ( isset( $known[ $host ] ) ) {
		return $known[ $host ];
	}
	if ( strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) ) !== yf_i18n_home_host() ) {
		return '';
	}
	// Back to the address of the main language, where WordPress can look it up.
	$map  = yf_i18n_slug_map( yf_i18n_lang_of_url( $url ) );
	$bare = yf_i18n_strip( strtok( $url, '?#' ) );
	$bare = implode(
		'/',
		array_map(
			function ( $s ) use ( $map ) {
				return $map[ strtolower( rawurlencode( rawurldecode( $s ) ) ) ] ?? $s;
			},
			explode( '/', $bare )
		)
	);
	if ( trailingslashit( $bare ) === trailingslashit( yf_app_url( yf_default_lang() ) ) ) {
		return __( 'The app', 'yalla-flora' );
	}
	$lang = yf_cmp_admin_lang();
	$id   = url_to_postid( $bare );
	if ( ! $id && yf_wc() && trailingslashit( $bare ) === trailingslashit( yf_i18n_strip( (string) get_permalink( wc_get_page_id( 'shop' ) ) ) ) ) {
		$id = wc_get_page_id( 'shop' );
	}
	if ( $id ) {
		return wp_strip_all_tags( html_entity_decode( (string) yf_tr_post( $id, 'title', $lang ), ENT_QUOTES, 'UTF-8' ) );
	}
	$last = basename( (string) wp_parse_url( $bare, PHP_URL_PATH ) );
	$term = '' !== $last && taxonomy_exists( 'product_cat' ) ? get_term_by( 'slug', $last, 'product_cat' ) : false;
	if ( $term && trailingslashit( $bare ) === trailingslashit( yf_i18n_strip( (string) get_term_link( $term ) ) ) ) {
		return wp_strip_all_tags( html_entity_decode( (string) yf_tr_term( $term->term_id, 'name', $lang ), ENT_QUOTES, 'UTF-8' ) );
	}
	return '';
}

/**
 * First opens and first clicks over time, in steps that suit how long people
 * have been opening it: an hour at first, a day at most.
 *
 * @param array $c Campaign.
 * @return array step (seconds), at[] (each step in words), ax[] (the same, short), day[] (steps that begin a day), opens[], clicks[], sent[]; each of these is what was added in that step.
 */
function yf_cmp_report_time( array $c ) {
	global $wpdb;
	$t    = yf_cmp_table( 'people' );
	$from = (int) strtotime( $c['started_at'] . ' UTC' );
	$rows = array();
	$last = $from;
	foreach ( array( 'opens' => 'opened_at', 'clicks' => 'clicked_at', 'sent' => 'sent_at' ) as $k => $col ) {
		// Minutes are enough to place them, and few enough to read.
		$rows[ $k ] = (array) $wpdb->get_results( $wpdb->prepare( "SELECT LEFT({$col}, 16) AS at, COUNT(*) AS n FROM {$t} WHERE campaign_id = %d AND status = 'sent' AND {$col} IS NOT NULL GROUP BY LEFT({$col}, 16)", $c['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		foreach ( $rows[ $k ] as $r ) {
			$r->ts = (int) strtotime( $r->at . ':00 UTC' );
			$last  = 'sent' !== $k ? max( $last, $r->ts ) : $last;
		}
	}
	$step = DAY_IN_SECONDS;
	foreach ( array( 1, 3, 6, 12 ) as $h ) {
		if ( $last - $from <= 32 * $h * HOUR_IN_SECONDS ) {
			$step = $h * HOUR_IN_SECONDS;
			break;
		}
	}
	// Steps start on the clock of the shop: 0:00, 3:00, 6:00…
	$zero = new DateTimeImmutable( wp_date( 'Y-m-d', $from ) . ' 00:00:00', wp_timezone() );
	$zero = $zero->getTimestamp();
	$from = $zero + intdiv( $from - $zero, $step ) * $step;
	$n    = max( 6, min( 60, intdiv( max( $last, $from ) - $from, $step ) + 1 ) );
	$time = (string) get_option( 'time_format', 'H:i' );
	$out  = array(
		'step' => $step,
		'now'  => max( 0, min( $n - 1, intdiv( time() - $from, $step ) ) ), // The hours after it have not come yet.
		'at'   => array(),
		'ax'   => array(),
		'day'  => array(),
	);
	$was  = '';
	for ( $i = 0; $i < $n; $i++ ) {
		$ts  = $from + $i * $step;
		$day = wp_date( 'j M', $ts );
		if ( $day !== $was ) {
			$out['day'][] = $i;
			$was          = $day;
		}
		$out['ax'][] = DAY_IN_SECONDS === $step || ( $i && end( $out['day'] ) === $i ) ? $day : wp_date( $time, $ts );
		/* translators: 1: date, 2: clock time */
		$out['at'][] = DAY_IN_SECONDS === $step ? wp_date( 'l j F', $ts ) : sprintf( __( '%1$s, %2$s', 'yalla-flora' ), wp_date( 'D j M', $ts ), wp_date( $time, $ts ) );
	}
	if ( count( $out['day'] ) > 2 ) {
		$out['ax'][0] = wp_date( 'j M', $from );
	}
	foreach ( $rows as $k => $list ) {
		$out[ $k ] = array_fill( 0, $n, 0 );
		foreach ( $list as $r ) {
			$out[ $k ][ max( 0, min( $n - 1, intdiv( $r->ts - $from, $step ) ) ) ] += (int) $r->n;
		}
	}
	return $out;
}

/**
 * The people of an email, one page at a time.
 *
 * @param int    $id     Campaign.
 * @param string $show   all | opened | unopened | clicked | failed | left | waiting.
 * @param string $q      Part of an address or a name.
 * @param int    $page   Page, from 1.
 * @param int    $per    People on a page.
 * @return array rows, n (in all).
 */
function yf_cmp_report_people( $id, $show = 'all', $q = '', $page = 1, $per = 50 ) {
	global $wpdb;
	$t     = yf_cmp_table( 'people' );
	$is    = array(
		'opened'   => "status = 'sent' AND (opens > 0 OR clicks > 0)",
		'unopened' => "status = 'sent' AND opens = 0 AND clicks = 0",
		'clicked'  => 'clicks > 0',
		'failed'   => "status = 'failed'",
		'left'     => 'unsub_at IS NOT NULL',
		'waiting'  => "status IN ('queued','sending')",
	);
	$where = 'campaign_id = %d' . ( isset( $is[ $show ] ) ? ' AND ' . $is[ $show ] : '' );
	$vals  = array( (int) $id );
	if ( '' !== $q ) {
		$like   = '%' . $wpdb->esc_like( $q ) . '%';
		$where .= ' AND (email LIKE %s OR first_name LIKE %s OR last_name LIKE %s)';
		array_push( $vals, $like, $like, $like );
	}
	$n    = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$t} WHERE {$where}", $vals ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	$vals[] = (int) $per;
	$vals[] = max( 0, (int) $page - 1 ) * (int) $per;
	$rows   = array();
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$t} WHERE {$where} ORDER BY clicks DESC, opens DESC, id LIMIT %d OFFSET %d", $vals ) ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		$rows[] = array(
			'email'  => $r->email,
			'name'   => trim( $r->first_name . ' ' . $r->last_name ),
			'lang'   => $r->lang,
			'status' => $r->status,
			'error'  => (string) $r->error,
			'opens'  => (int) $r->opens,
			'clicks' => (int) $r->clicks,
			'sent'   => $r->sent_at ? yf_cmp_when( $r->sent_at ) : '',
			'opened' => $r->opened_at ? yf_cmp_when( $r->opened_at ) : '',
			'left'   => $r->unsub_at ? yf_cmp_when( $r->unsub_at ) : '',
			'user'   => (int) $r->user_id ? admin_url( 'user-edit.php?user_id=' . (int) $r->user_id ) : '',
		);
	}
	return array(
		'rows' => $rows,
		'n'    => $n,
	);
}

/**
 * One line of a CSV file. A cell that a spreadsheet would run as a formula
 * keeps its text only.
 *
 * @param resource $out  Where to.
 * @param array    $cells Cells.
 */
function yf_cmp_csv( $out, array $cells ) {
	fputcsv( // phpcs:ignore WordPress.WP.AlternativeFunctions -- the answer itself.
		$out,
		array_map(
			function ( $v ) {
				$v = (string) $v;
				return '' !== $v && ! is_numeric( $v ) && preg_match( '/^[=+\-@\t\r]/', $v ) ? "'" . $v : $v;
			},
			$cells
		),
		',',
		'"',
		'\\'
	);
}

/**
 * Starts a CSV download.
 *
 * @param string $name File name without its ending.
 * @return resource
 */
function yf_cmp_csv_start( $name ) {
	nocache_headers();
	header( 'Content-Type: text/csv; charset=utf-8' );
	$name = sanitize_file_name( remove_accents( $name ) );
	$name = '' !== $name ? $name : 'email';
	header( 'Content-Disposition: attachment; filename="' . ( preg_match( '/[^\x20-\x7E]/', $name ) ? 'email' : $name ) . '.csv"; filename*=UTF-8\'\'' . rawurlencode( $name . '.csv' ) );
	header( 'X-Content-Type-Options: nosniff' );
	$out = fopen( 'php://output', 'w' ); // phpcs:ignore WordPress.WP.AlternativeFunctions
	fwrite( $out, "\xEF\xBB\xBF" ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- Excel then reads Arabic and accents.
	return $out;
}
