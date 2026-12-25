<?php
/**
 * What happens after an email has left: opens, clicks, the email read in a
 * browser, the moving countdown, and the orders that follow.
 *
 * A click carries the person's secret token and the number of a link of that
 * email; the address itself comes from the campaign, so these links can only
 * lead where the shop pointed them.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Answers the addresses used inside emails.
 */
function yf_cmp_routes() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- secret tokens and signatures are the proof.
	if ( ! empty( $_GET['yf-px'] ) ) {
		yf_cmp_pixel( sanitize_key( wp_unslash( $_GET['yf-px'] ) ) );
	} elseif ( ! empty( $_GET['yf-go'] ) ) {
		yf_cmp_go( sanitize_text_field( wp_unslash( $_GET['yf-go'] ) ) );
	} elseif ( ! empty( $_GET['yf-mail'] ) ) {
		yf_cmp_read( sanitize_key( wp_unslash( $_GET['yf-mail'] ) ) );
	} elseif ( ! empty( $_GET['yf-clock'] ) ) {
		yf_cmp_lib();
		yf_cmp_clock( sanitize_text_field( wp_unslash( $_GET['yf-clock'] ) ) );
	} elseif ( ! empty( $_GET['yf-font'] ) ) {
		yf_cmp_lib();
		yf_cmp_font( sanitize_file_name( wp_unslash( $_GET['yf-font'] ) ) );
	}
	// phpcs:enable
}
add_action( 'init', 'yf_cmp_routes', 6 );

/**
 * The person a token belongs to.
 *
 * @param string $token Token.
 * @return object|null
 */
function yf_cmp_person( $token ) {
	global $wpdb;
	if ( ! preg_match( '/^[a-f0-9]{24}$/', (string) $token ) ) {
		return null;
	}
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . yf_cmp_table( 'people' ) . ' WHERE token = %s', $token ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
}

/**
 * Notes an open.
 *
 * @param object $p Person.
 */
function yf_cmp_opened( $p ) {
	global $wpdb;
	if ( ! yf_on( 'cmp.opens' ) || ( isset( $_SERVER['REQUEST_METHOD'] ) && 'HEAD' === $_SERVER['REQUEST_METHOD'] ) ) {
		return;
	}
	$first = $wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'people' ) . ' SET opens = opens + 1, opened_at = %s WHERE id = %d AND opened_at IS NULL', yf_cmp_now(), $p->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	if ( $first ) {
		$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'campaigns' ) . ' SET opened = opened + 1 WHERE id = %d', $p->campaign_id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	} else {
		$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'people' ) . ' SET opens = opens + 1 WHERE id = %d', $p->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	}
}

/**
 * The invisible picture of an email: 1 × 1, never cached.
 *
 * @param string $token Token.
 */
function yf_cmp_pixel( $token ) {
	$p = yf_cmp_person( $token );
	if ( $p ) {
		yf_cmp_opened( $p );
	}
	nocache_headers();
	header( 'Content-Type: image/gif' );
	header( 'Content-Length: 43' );
	echo "GIF89a\x01\x00\x01\x00\x80\x00\x00\xff\xff\xff\x00\x00\x00!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- a fixed picture.
	exit;
}

/**
 * A click: noted, then on to the page.
 *
 * @param string $ref "<token>-<link number>".
 */
function yf_cmp_go( $ref ) {
	global $wpdb;
	$to   = home_url( '/' );
	$part = explode( '-', $ref );
	$p    = yf_cmp_person( $part[0] );
	if ( $p ) {
		$c     = $wpdb->get_row( $wpdb->prepare( 'SELECT id, links FROM ' . yf_cmp_table( 'campaigns' ) . ' WHERE id = %d', $p->campaign_id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		$links = $c ? yf_cmp_unjson( $c->links ) : array();
		$n     = (int) ( $part[1] ?? -1 );
		if ( isset( $links[ $n ] ) ) {
			$to = (string) $links[ $n ];
			if ( ! isset( $_SERVER['REQUEST_METHOD'] ) || 'HEAD' !== $_SERVER['REQUEST_METHOD'] ) {
				yf_cmp_clicked( $p, $n );
			}
		}
	}
	nocache_headers();
	header( 'X-Robots-Tag: noindex, nofollow' );
	wp_redirect( esc_url_raw( $to ), 302 ); // phpcs:ignore WordPress.Security.SafeRedirect -- an address the shop itself put in the campaign.
	exit;
}

/**
 * Notes a click (someone who clicks has opened the email, whatever the
 * pictures say).
 *
 * @param object $p Person.
 * @param int    $n Link number.
 */
function yf_cmp_clicked( $p, $n ) {
	global $wpdb;
	$now = yf_cmp_now();
	$t   = yf_cmp_table( 'people' );
	if ( ! $p->opened_at ) {
		yf_cmp_opened( $p );
	}
	$first = $wpdb->query( $wpdb->prepare( "UPDATE {$t} SET clicks = clicks + 1, clicked_at = %s WHERE id = %d AND clicked_at IS NULL", $now, $p->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	if ( $first ) {
		$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'campaigns' ) . ' SET clicked = clicked + 1 WHERE id = %d', $p->campaign_id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	} else {
		$wpdb->query( $wpdb->prepare( "UPDATE {$t} SET clicks = clicks + 1 WHERE id = %d", $p->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	}
	$k = yf_cmp_table( 'clicks' );
	if ( ! $wpdb->query( $wpdb->prepare( "UPDATE {$k} SET hits = hits + 1 WHERE person_id = %d AND link = %d", $p->id, $n ) ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$k} (campaign_id, person_id, link, hits, first_at) VALUES (%d, %d, %d, 1, %s)", $p->campaign_id, $p->id, $n, $now ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	}
}

/**
 * The email, read in a browser.
 *
 * @param string $token Token.
 */
function yf_cmp_read( $token ) {
	$p = yf_cmp_person( $token );
	$c = $p ? yf_cmp_get( (int) $p->campaign_id ) : null;
	if ( ! $c || ! $c['mail'] ) {
		wp_safe_redirect( home_url( '/' ) );
		exit;
	}
	$lang = isset( $c['mail'][ $p->lang ] ) ? $p->lang : (string) key( $c['mail'] );
	$who  = array_merge( (array) $p, array( 'lang' => $lang ) );
	$html = strtr(
		yf_cmp_personal( $c['mail'][ $lang ]['html'], $who, true ),
		array(
			'%%YFT%%' => $p->token,
			'%%YFU%%' => esc_url( add_query_arg( 'c', $p->token, yf_url( yf_mail_unsub_url( $p->email ), $lang ) ) ),
		)
	);
	nocache_headers();
	header( 'Content-Type: text/html; charset=UTF-8' );
	header( 'X-Robots-Tag: noindex, nofollow' );
	header( 'Referrer-Policy: no-referrer' );
	header( "Content-Security-Policy: script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'" );
	// Reading it here is not opening it in a mailbox.
	echo preg_replace( '/<img[^>]+yf-px=[^>]*>/', '', $html ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped by yf_cmp_compile(); no script can run.
	exit;
}

/**
 * Someone left through a campaign: it counts there.
 *
 * @param string $email Address.
 * @param string $token Token of that campaign's email, when known.
 */
function yf_cmp_left( $email, $token = '' ) {
	global $wpdb;
	$p = '' !== $token ? yf_cmp_person( $token ) : null;
	if ( $p && ! $p->unsub_at && strtolower( (string) $email ) === $p->email ) {
		$wpdb->update( yf_cmp_table( 'people' ), array( 'unsub_at' => yf_cmp_now() ), array( 'id' => $p->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'campaigns' ) . ' SET unsubs = unsubs + 1 WHERE id = %d', $p->campaign_id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	}
}
add_action( 'yf_mail_unsubscribed', 'yf_cmp_left', 10, 2 );

/* ------------------------------------------------------------------ orders */

/**
 * An order that follows an email: found by the campaign's name in the
 * address the customer arrived with (WooCommerce keeps it on the order), or
 * by a click from the same person in the last seven days. No cookie of ours.
 *
 * @param int      $order_id Order id.
 * @param string   $from     Old status.
 * @param string   $to       New status.
 * @param WC_Order $order    Order.
 */
function yf_cmp_order( $order_id, $from, $to, $order ) {
	global $wpdb;
	if ( ! $order instanceof WC_Order || ! in_array( $to, array( 'processing', 'completed', 'on-hold', 'shipped' ), true ) || $order->get_meta( '_yf_campaign' ) ) {
		return;
	}
	$id = 0;
	if ( preg_match( '/^email-(\d+)/', (string) $order->get_meta( '_wc_order_attribution_utm_campaign' ), $m ) ) {
		$id = (int) $m[1];
	}
	if ( ! $id ) {
		$made = $order->get_date_created();
		$made = $made ? $made->getTimestamp() : time();
		$id   = (int) $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$wpdb->prepare(
				'SELECT campaign_id FROM ' . yf_cmp_table( 'people' ) . ' WHERE email = %s AND clicked_at IS NOT NULL AND clicked_at <= %s AND clicked_at > %s ORDER BY clicked_at DESC LIMIT 1', // phpcs:ignore WordPress.DB.PreparedSQL
				strtolower( (string) $order->get_billing_email() ),
				gmdate( 'Y-m-d H:i:s', $made ),
				gmdate( 'Y-m-d H:i:s', $made - 7 * DAY_IN_SECONDS )
			)
		);
	}
	if ( ! $id || ! yf_cmp_get( $id, true ) ) {
		return;
	}
	$total = (float) $order->get_total();
	$rate  = (float) $order->get_meta( '_yf_currency_rate' );
	if ( $rate > 0 && $order->get_currency() !== (string) $order->get_meta( '_yf_base_currency' ) && '' !== (string) $order->get_meta( '_yf_base_currency' ) ) {
		$total /= $rate; // In the shop's own currency.
	}
	$order->update_meta_data( '_yf_campaign', $id );
	$order->save_meta_data();
	$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'campaigns' ) . ' SET orders = orders + 1, revenue = revenue + %f WHERE id = %d', $total, $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
}
add_action( 'woocommerce_order_status_changed', 'yf_cmp_order', 20, 4 );
