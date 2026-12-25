<?php
/**
 * Sending. When a campaign starts, its email is built once per language and
 * its people are written down; the emails then leave in small batches, as
 * fast as the shop allows, on WP-Cron and while its screen is open. Nobody
 * can receive the same campaign twice, whatever stops or runs twice.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/* ------------------------------------------------------------ start, stop */

/**
 * Sends a campaign now, or on a date.
 *
 * @param int    $id   Campaign.
 * @param string $when Date and time in the shop's time zone (Y-m-d H:i), '' for now.
 * @return true|WP_Error
 */
function yf_cmp_launch( $id, $when = '' ) {
	$c = yf_cmp_get( $id );
	if ( ! $c || ! in_array( $c['status'], array( 'draft', 'scheduled' ), true ) ) {
		return new WP_Error( 'yf_cmp_state', __( 'This email has already been sent or is on its way.', 'yalla-flora' ) );
	}
	$at = null;
	if ( '' !== $when ) {
		$at = date_create_immutable( str_replace( 'T', ' ', $when ), wp_timezone() );
		if ( ! $at ) {
			return new WP_Error( 'yf_cmp_date', __( 'Choose the day and the time.', 'yalla-flora' ) );
		}
		if ( $at->getTimestamp() < time() + 30 ) {
			return new WP_Error( 'yf_cmp_past', __( 'That time has already passed. Choose a later one, or send it now.', 'yalla-flora' ) );
		}
	}
	yf_cmp_lib();
	$c['send_at'] = $at ? gmdate( 'Y-m-d H:i:s', $at->getTimestamp() ) : '';
	$stop         = yf_cmp_stop( $c );
	if ( $stop ) {
		return new WP_Error( 'yf_cmp_' . $stop['code'], $stop['text'] );
	}
	if ( $at ) {
		yf_cmp_update(
			$id,
			array(
				'status'  => 'scheduled',
				'send_at' => $c['send_at'],
				'note'    => '',
			)
		);
		yf_cmp_arm();
		return true;
	}
	yf_cmp_update( $id, array( 'send_at' => yf_cmp_now() ) );
	if ( ! yf_cmp_start( $id ) ) {
		$c = yf_cmp_get( $id, true );
		return new WP_Error( 'yf_cmp_start', $c && $c['note'] ? $c['note'] : __( 'The email could not start. Try again in a moment.', 'yalla-flora' ) );
	}
	yf_cmp_arm();
	return true;
}

/**
 * Starts a campaign: only one caller can.
 *
 * @param int $id Campaign.
 * @return bool
 */
function yf_cmp_start( $id ) {
	global $wpdb;
	$now = yf_cmp_now();
	$got = $wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'campaigns' ) . " SET status = 'sending', started_at = %s, updated_at = %s, total = 0, note = '', hold_until = NULL WHERE id = %d AND status IN ('draft','scheduled')", $now, $now, (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	if ( 1 !== (int) $got ) {
		return false;
	}
	$ok = yf_cmp_fill( $id );
	$c  = yf_cmp_get( $id );
	if ( $ok && $c && '' !== $c['repeats'] && $c['send_at'] ) {
		$next = yf_cmp_repeat_at( $c['send_at'], $c['repeats'] );
		if ( $next ) {
			yf_cmp_duplicate(
				$id,
				array(
					'name'    => $c['name'],
					'status'  => 'scheduled',
					'send_at' => $next,
					'repeats' => $c['repeats'],
				)
			);
		}
	}
	return $ok;
}

/**
 * The next time a repeating campaign goes out, at the same clock time in the
 * shop's time zone (summer time included).
 *
 * @param string $utc   This time (UTC).
 * @param string $every week | month | year.
 * @return string UTC, or ''.
 */
function yf_cmp_repeat_at( $utc, $every ) {
	if ( ! in_array( $every, array( 'week', 'month', 'year' ), true ) ) {
		return '';
	}
	$at  = date_create_immutable( $utc, new DateTimeZone( 'UTC' ) );
	$at  = $at ? $at->setTimezone( wp_timezone() ) : null;
	$day = $at ? (int) $at->format( 'j' ) : 0;
	for ( $i = 1; $at && $i < 600; $i++ ) {
		$next = $at->modify( "+{$i} {$every}" );
		if ( 'week' !== $every && (int) $next->format( 'j' ) !== $day ) {
			// The 31st in a month without one: that month's last day.
			$next = $at->modify( 'first day of this month' )->modify( "+{$i} {$every}" )->modify( 'last day of this month' );
		}
		if ( $next->getTimestamp() > time() + 60 ) {
			return gmdate( 'Y-m-d H:i:s', $next->getTimestamp() );
		}
	}
	return '';
}

/**
 * Builds the email in each language and writes down who receives it. Safe to
 * run again after an interruption: an address already written stays once.
 *
 * @param int $id Campaign.
 * @return bool
 */
function yf_cmp_fill( $id ) {
	global $wpdb;
	$c = yf_cmp_get( $id );
	if ( ! $c || 'sending' !== $c['status'] || $c['total'] ) {
		return false;
	}
	if ( function_exists( 'wp_raise_memory_limit' ) ) {
		wp_raise_memory_limit( 'admin' );
	}
	try {
		if ( ! $c['mail'] ) {
			yf_cmp_lib();
			$links = array();
			$mail  = yf_cmp_compile( $c['design'], $links, $c['id'] );
			yf_cmp_update(
				$id,
				array(
					'mail'  => $mail,
					'links' => $links,
				)
			);
		}
		$people = yf_cmp_people( $c['audience'] );
		foreach ( array_chunk( $people, 200, true ) as $chunk ) {
			$vals = array();
			foreach ( $chunk as $email => $p ) {
				array_push( $vals, (int) $id, (string) $email, $p[0], $p[1], $p[2], $p[3], bin2hex( random_bytes( 12 ) ) );
			}
			$wpdb->query( $wpdb->prepare( 'INSERT IGNORE INTO ' . yf_cmp_table( 'people' ) . ' (campaign_id, email, first_name, last_name, lang, user_id, token) VALUES ' . implode( ',', array_fill( 0, count( $chunk ), '(%d,%s,%s,%s,%s,%d,%s)' ) ), $vals ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL,WordPress.DB.PreparedSQLPlaceholders
		}
	} catch ( Throwable $e ) {
		yf_cmp_pause( $id, __( 'The email could not be built:', 'yalla-flora' ) . ' ' . $e->getMessage() );
		return false;
	}
	$n = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . yf_cmp_table( 'people' ) . ' WHERE campaign_id = %d', (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	if ( ! $n ) {
		yf_cmp_update(
			$id,
			array(
				'status'      => 'sent',
				'finished_at' => yf_cmp_now(),
				'note'        => __( 'Nobody matched the audience when it started, so nothing was sent.', 'yalla-flora' ),
			)
		);
		return true;
	}
	yf_cmp_update( $id, array( 'total' => $n ) );
	return true;
}

/**
 * Pauses a campaign that is on its way.
 *
 * @param int    $id  Campaign.
 * @param string $why Reason shown on its card ('' when the shop paused it).
 */
function yf_cmp_pause( $id, $why = '' ) {
	global $wpdb;
	$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'campaigns' ) . " SET status = 'paused', note = %s, updated_at = %s WHERE id = %d AND status = 'sending'", $why, yf_cmp_now(), (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	yf_cmp_arm();
}

/**
 * Carries on a paused campaign. People whose email failed because of the
 * mail server get another try; refused addresses do not.
 *
 * @param int $id Campaign.
 */
function yf_cmp_resume( $id ) {
	global $wpdb;
	$got = $wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'campaigns' ) . " SET status = 'sending', note = '', hold_until = NULL, updated_at = %s WHERE id = %d AND status = 'paused'", yf_cmp_now(), (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	if ( $got ) {
		$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'people' ) . " SET next_at = NULL, tries = 0 WHERE campaign_id = %d AND status = 'queued'", (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	}
	yf_cmp_arm();
}

/**
 * Stops a campaign: a scheduled one becomes a draft again; one on its way
 * writes to nobody else.
 *
 * @param int $id Campaign.
 */
function yf_cmp_cancel( $id ) {
	global $wpdb;
	$c = yf_cmp_get( $id, true );
	if ( ! $c ) {
		return;
	}
	if ( 'scheduled' === $c['status'] ) {
		$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'campaigns' ) . " SET status = 'draft', updated_at = %s WHERE id = %d AND status = 'scheduled'", yf_cmp_now(), (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	} elseif ( in_array( $c['status'], array( 'sending', 'paused' ), true ) ) {
		yf_cmp_update(
			$id,
			array(
				'status'      => 'canceled',
				'finished_at' => yf_cmp_now(),
				'note'        => '',
			)
		);
		$wpdb->update( yf_cmp_table( 'people' ), array( 'status' => 'skipped' ), array( 'campaign_id' => (int) $id, 'status' => 'queued' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		yf_cmp_recount( $id );
	}
	yf_cmp_arm();
}

/**
 * Counts a campaign's people again.
 *
 * @param int $id Campaign.
 * @return array<string,int> status => n.
 */
function yf_cmp_recount( $id ) {
	global $wpdb;
	$n = array_fill_keys( array( 'queued', 'sending', 'sent', 'failed', 'skipped' ), 0 );
	foreach ( (array) $wpdb->get_results( $wpdb->prepare( 'SELECT status, COUNT(*) AS n FROM ' . yf_cmp_table( 'people' ) . ' WHERE campaign_id = %d GROUP BY status', (int) $id ) ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		$n[ $r->status ] = (int) $r->n;
	}
	$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		yf_cmp_table( 'campaigns' ),
		array(
			'sent'   => $n['sent'],
			'failed' => $n['failed'],
		),
		array( 'id' => (int) $id )
	);
	return $n;
}

/* --------------------------------------------------------------- the clock */

/**
 * A one-minute rhythm for WP-Cron.
 *
 * @param array $s Schedules.
 * @return array
 */
function yf_cmp_cron_schedules( $s ) {
	$s['yf_minute'] = array(
		'interval' => MINUTE_IN_SECONDS,
		'display'  => __( 'Every minute', 'yalla-flora' ),
	);
	return $s;
}
add_filter( 'cron_schedules', 'yf_cmp_cron_schedules' ); // phpcs:ignore WordPress.WP.CronInterval.CronSchedulesInterval -- only while a campaign is on its way.

/**
 * Keeps the clock right: every minute while something is on its way, once at
 * the time of each scheduled campaign, and nothing otherwise.
 */
function yf_cmp_arm() {
	global $wpdb;
	$busy = (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . yf_cmp_table( 'campaigns' ) . " WHERE status = 'sending'" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	$next = wp_next_scheduled( 'yf_cmp_minute' );
	if ( $busy && ! $next ) {
		wp_schedule_event( time(), 'yf_minute', 'yf_cmp_minute' );
	} elseif ( ! $busy && $next ) {
		wp_clear_scheduled_hook( 'yf_cmp_minute' );
	}
	foreach ( (array) $wpdb->get_results( 'SELECT id, send_at FROM ' . yf_cmp_table( 'campaigns' ) . " WHERE status = 'scheduled' ORDER BY send_at LIMIT 50" ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		$args = array( (int) $r->id );
		$at   = (int) strtotime( $r->send_at . ' UTC' );
		$was  = wp_next_scheduled( 'yf_cmp_due', $args );
		if ( $was && $was !== $at ) {
			wp_unschedule_event( $was, 'yf_cmp_due', $args );
			$was = 0;
		}
		if ( ! $was ) {
			wp_schedule_single_event( max( time(), $at ), 'yf_cmp_due', $args );
		}
	}
}
add_action( 'yf_mail_hourly', 'yf_cmp_arm' );

/**
 * A scheduled campaign's time has come.
 */
function yf_cmp_on_due() {
	yf_cmp_tick( 20 );
}
add_action( 'yf_cmp_due', 'yf_cmp_on_due' );
add_action( 'yf_cmp_minute', 'yf_cmp_on_due' );

/**
 * Removes the clock with the theme.
 */
function yf_cmp_unschedule() {
	wp_clear_scheduled_hook( 'yf_cmp_minute' );
	wp_unschedule_hook( 'yf_cmp_due' );
}
add_action( 'switch_theme', 'yf_cmp_unschedule' );

/**
 * One run at a time: takes the lock, or a lock left behind by a run that died.
 *
 * @param int $seconds How long it holds.
 * @return bool
 */
function yf_cmp_lock( $seconds = 120 ) {
	global $wpdb;
	$now = time();
	$new = ( $now + $seconds ) . '.' . wp_rand( 1000, 9999 );
	// phpcs:disable WordPress.DB.DirectDatabaseQuery -- an atomic lock cannot go through the options cache.
	if ( $wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES ('yf_cmp_lock', %s, 'no')", $new ) ) ) {
		return true;
	}
	$old = (string) $wpdb->get_var( "SELECT option_value FROM {$wpdb->options} WHERE option_name = 'yf_cmp_lock'" );
	if ( (int) $old > $now ) {
		return false;
	}
	return 1 === (int) $wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->options} SET option_value = %s WHERE option_name = 'yf_cmp_lock' AND option_value = %s", $new, $old ) );
	// phpcs:enable
}

/**
 * Holds the lock for longer.
 *
 * @param int $seconds From now.
 */
function yf_cmp_relock( $seconds = 120 ) {
	global $wpdb;
	$wpdb->update( $wpdb->options, array( 'option_value' => ( time() + $seconds ) . '.' . wp_rand( 1000, 9999 ) ), array( 'option_name' => 'yf_cmp_lock' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
}

/**
 * Gives the lock back.
 */
function yf_cmp_unlock() {
	global $wpdb;
	$wpdb->delete( $wpdb->options, array( 'option_name' => 'yf_cmp_lock' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
}

/**
 * How many emails may leave now: never more than the shop's limit in any
 * hour, spread over it instead of all at once.
 *
 * @return int
 */
function yf_cmp_room() {
	global $wpdb;
	$max = (int) yf_opt( 'cmp.per_hour', 200 );
	if ( $max < 1 ) {
		return PHP_INT_MAX;
	}
	$used = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . yf_cmp_table( 'people' ) . ' WHERE sent_at > %s', yf_cmp_now( -HOUR_IN_SECONDS ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	$cap  = max( 5, (int) ceil( $max / 6 ) );
	$b    = (array) yf_data( 'cmp_bucket', array() );
	$left = isset( $b['left'], $b['at'] ) ? min( $cap, (float) $b['left'] + ( microtime( true ) - (float) $b['at'] ) * $max / HOUR_IN_SECONDS ) : $cap;
	return (int) max( 0, min( floor( $left ), $max - $used ) );
}

/**
 * Notes what has just left.
 *
 * @param int $n Emails.
 */
function yf_cmp_room_use( $n ) {
	$max = (int) yf_opt( 'cmp.per_hour', 200 );
	if ( $max < 1 ) {
		return;
	}
	$cap  = max( 5, (int) ceil( $max / 6 ) );
	$b    = (array) yf_data( 'cmp_bucket', array() );
	$left = isset( $b['left'], $b['at'] ) ? min( $cap, (float) $b['left'] + ( microtime( true ) - (float) $b['at'] ) * $max / HOUR_IN_SECONDS ) : $cap;
	update_option(
		'yf_data_cmp_bucket',
		array(
			'left' => round( max( 0, $left - $n ), 3 ),
			'at'   => microtime( true ),
		),
		false
	);
}

/**
 * What a failed send means.
 *
 * @param string $error The mail server's words.
 * @return string address (refused for good) | later (this address, in a while) | limit (slow down) | server (the connection).
 */
function yf_cmp_error_kind( $error ) {
	$e   = strtolower( (string) $error );
	$one = (bool) preg_match( '/invalid address|recipients? failed|user unknown|unknown user|no such user|mailbox (unavailable|not found|full)|does not exist|recipient.{0,20}rejected|\b5\.1\.\d|\b5\.2\.\d/', $e );
	if ( preg_match( '/(sending|daily|hourly|message|user).{0,20}(quota|limit)|rate.?limit|too many (messages|emails|connections|recipients)|limit exceeded|throttl/', $e ) ) {
		return 'limit';
	}
	if ( $one && preg_match( '/gr[ae]y.?list|temporar|try again|come back|mailbox full|over quota/', $e ) ) {
		return 'later';
	}
	if ( preg_match( '/\b421\b|\b4\.7\.\d|try again later/', $e ) ) {
		return 'limit';
	}
	if ( $one && ! preg_match( '/relay|authenti|not permitted|spam|blocked|blacklist|policy/', $e ) ) {
		return 'address';
	}
	return 'server';
}

/**
 * Sends what may leave now.
 *
 * @param int $budget Seconds to spend.
 * @return array busy (another run has the lock), sent, failed.
 */
function yf_cmp_tick( $budget = 20 ) {
	global $wpdb;
	$limit = (int) ini_get( 'max_execution_time' );
	if ( $limit > 0 ) {
		$budget = min( $budget, max( 5, $limit - 8 ) );
	}
	$done = array(
		'busy'   => false,
		'sent'   => 0,
		'failed' => 0,
	);
	if ( ! yf_cmp_lock() ) {
		$done['busy'] = true;
		return $done;
	}
	$end = microtime( true ) + $budget;
	add_action( 'phpmailer_init', 'yf_cmp_keep_open', 40 );
	try {
		update_option( 'yf_data_cmp_seen', time(), false );
		foreach ( (array) $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . yf_cmp_table( 'campaigns' ) . " WHERE status = 'scheduled' AND send_at <= %s ORDER BY send_at", yf_cmp_now() ) ) as $id ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
			yf_cmp_start( (int) $id );
			yf_cmp_relock();
		}
		$room = yf_cmp_room();
		$ids  = (array) $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . yf_cmp_table( 'campaigns' ) . " WHERE status = 'sending' AND ( hold_until IS NULL OR hold_until <= %s ) ORDER BY started_at, id", yf_cmp_now() ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		foreach ( $ids as $id ) {
			$n               = yf_cmp_run( (int) $id, $room, $end );
			$room           -= $n[0] + $n[1];
			$done['sent']   += $n[0];
			$done['failed'] += $n[1];
			if ( microtime( true ) >= $end ) {
				break;
			}
		}
	} finally {
		yf_cmp_hang_up();
		remove_action( 'phpmailer_init', 'yf_cmp_keep_open', 40 );
		yf_cmp_unlock();
	}
	yf_cmp_arm();
	return $done;
}

/**
 * One connection to the mail server for the whole run.
 *
 * @param PHPMailer\PHPMailer\PHPMailer $phpmailer Mailer.
 */
function yf_cmp_keep_open( $phpmailer ) {
	$phpmailer->SMTPKeepAlive = true; // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
}

/**
 * Closes it.
 */
function yf_cmp_hang_up() {
	global $phpmailer;
	if ( is_object( $phpmailer ) && method_exists( $phpmailer, 'smtpClose' ) ) {
		$phpmailer->smtpClose();
		$phpmailer->SMTPKeepAlive = false; // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
	}
}

/**
 * Sends a campaign's next emails.
 *
 * @param int   $id   Campaign.
 * @param int   $room How many may leave.
 * @param float $end  When to stop (microtime).
 * @return int[] sent, failed.
 */
function yf_cmp_run( $id, $room, $end ) {
	global $wpdb;
	$t = yf_cmp_table( 'people' );
	$c = yf_cmp_get( $id );
	if ( $c && ! $c['total'] ) { // Interrupted while its people were being written down.
		yf_cmp_fill( $id );
		$c = yf_cmp_get( $id );
	}
	if ( ! $c || 'sending' !== $c['status'] ) {
		return array( 0, 0 );
	}
	// Someone whose email was leaving when a run died: it may have arrived, so it is not sent again.
	$wpdb->query( $wpdb->prepare( "UPDATE {$t} SET status = 'failed', error = %s WHERE campaign_id = %d AND status = 'sending' AND next_at < %s", __( 'The server stopped while this one was leaving. It may have arrived, so it is not sent twice.', 'yalla-flora' ), $id, yf_cmp_now( -900 ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	$sent = 0;
	$bad  = 0;
	$row  = 0; // Server failures in a row.
	$told = array( 0, 0 );
	while ( $room > 0 && microtime( true ) < $end ) {
		if ( $sent + $bad > $told[0] + $told[1] ) { // Its screens follow along; the exact count comes at the end.
			$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'campaigns' ) . ' SET sent = sent + %d, failed = failed + %d WHERE id = %d', $sent - $told[0], $bad - $told[1], $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
			$told = array( $sent, $bad );
		}
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$t} WHERE campaign_id = %d AND status = 'queued' AND ( next_at IS NULL OR next_at <= %s ) ORDER BY id LIMIT 10", $id, yf_cmp_now() ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		if ( ! $rows ) {
			break;
		}
		// Paused or stopped from its screen meanwhile?
		if ( 'sending' !== $wpdb->get_var( $wpdb->prepare( 'SELECT status FROM ' . yf_cmp_table( 'campaigns' ) . ' WHERE id = %d', $id ) ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
			break;
		}
		yf_cmp_relock();
		$blocked = yf_cmp_blocked();
		foreach ( $rows as $p ) {
			if ( $room <= 0 || microtime( true ) >= $end ) {
				break;
			}
			// Taken by one run only.
			if ( 1 !== (int) $wpdb->query( $wpdb->prepare( "UPDATE {$t} SET status = 'sending', tries = tries + 1, next_at = %s WHERE id = %d AND status = 'queued'", yf_cmp_now(), $p->id ) ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				continue;
			}
			if ( '' !== $blocked( $p->email ) ) { // Unsubscribed since the campaign started.
				$wpdb->update( $t, array( 'status' => 'skipped' ), array( 'id' => $p->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				continue;
			}
			$error = yf_cmp_send( $c, (array) $p );
			--$room;
			yf_cmp_room_use( 1 );
			if ( '' === $error ) {
				$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
					$t,
					array(
						'status'  => 'sent',
						'sent_at' => yf_cmp_now(),
						'error'   => '',
					),
					array( 'id' => $p->id )
				);
				++$sent;
				$row = 0;
				continue;
			}
			yf_cmp_hang_up();
			$kind  = yf_cmp_error_kind( $error );
			$short = function_exists( 'mb_substr' ) ? mb_substr( $error, 0, 250 ) : substr( $error, 0, 250 );
			if ( 'address' === $kind || ( 'limit' !== $kind && (int) $p->tries >= 2 ) ) {
				$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
					$t,
					array(
						'status' => 'failed',
						'error'  => $short,
					),
					array( 'id' => $p->id )
				);
				++$bad;
				if ( 'address' === $kind && preg_match( '/user unknown|unknown user|no such user|does not exist|not found|\b5\.1\.1/i', $error ) ) {
					yf_cmp_mark_bad( $p->email );
				}
			} else {
				$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
					$t,
					array(
						'status'  => 'queued',
						'error'   => $short,
						'tries'   => (int) $p->tries + ( 'limit' === $kind ? 0 : 1 ),
						'next_at' => yf_cmp_now( 'limit' === $kind ? 0 : ( 'later' === $kind ? 900 : 120 ) * ( (int) $p->tries + 1 ) ),
					),
					array( 'id' => $p->id )
				);
			}
			if ( 'limit' === $kind ) {
				yf_cmp_update(
					$id,
					array(
						'hold_until' => yf_cmp_now( 30 * MINUTE_IN_SECONDS ),
						'note'       => __( 'Your mail server asked to slow down. It carries on by itself in half an hour.', 'yalla-flora' ) . ' (' . $short . ')',
					)
				);
				break 2;
			}
			if ( 'server' === $kind ) {
				++$row;
				if ( $row >= 5 ) {
					yf_cmp_pause( $id, __( 'Paused: five emails in a row could not leave. Check Emails › Sending, then carry on.', 'yalla-flora' ) . ' (' . $short . ')' );
					break 2;
				}
			}
		}
	}
	$n = yf_cmp_recount( $id );
	if ( ! $n['queued'] && ! $n['sending'] ) {
		$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'campaigns' ) . " SET status = 'sent', finished_at = %s, note = '' WHERE id = %d AND status = 'sending'", yf_cmp_now(), $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		/**
		 * A campaign has reached everyone.
		 *
		 * @param int   $id Campaign.
		 * @param array $n  sent, failed, skipped.
		 */
		do_action( 'yf_cmp_finished', $id, $n );
	}
	return array( $sent, $bad );
}

/* --------------------------------------------------------------- one email */

/**
 * Fills in a person's own words: {first_name}, {first_name|dear customer},
 * {last_name}, {name}, {email}, {hello}.
 *
 * @param string $text Text or HTML.
 * @param array  $p    Person: first_name, last_name, email, lang.
 * @param bool   $html Escape the values.
 * @return string
 */
function yf_cmp_personal( $text, array $p, $html = false ) {
	$v = array(
		'first_name' => (string) $p['first_name'],
		'last_name'  => (string) $p['last_name'],
		'name'       => trim( $p['first_name'] . ' ' . $p['last_name'] ),
		'email'      => (string) $p['email'],
		'hello'      => yf_mail_hello( $p['first_name'], $p['lang'] ),
	);
	$text = (string) preg_replace_callback(
		'/( ?)\{(first_name|last_name|name|email|hello)(?:\|([^{}]*))?\}/',
		function ( $m ) use ( $v, $html ) {
			$x = $v[ $m[2] ];
			if ( '' === $x ) {
				// Without a name or a word to use instead, the space before it goes too: "Good morning, …".
				return isset( $m[3] ) && '' !== $m[3] ? $m[1] . $m[3] : '';
			}
			return $m[1] . ( $html ? htmlspecialchars( $x, ENT_QUOTES, 'UTF-8' ) : $x );
		},
		(string) $text
	);
	return $html ? $text : trim( $text );
}

/**
 * Sends one person their email.
 *
 * @param array $c    Campaign (compiled).
 * @param array $p    Row of the people table, or a test person.
 * @param bool  $test A test send.
 * @return string '' when it left, else the error.
 */
function yf_cmp_send( array $c, array $p, $test = false ) {
	$lang = isset( $c['mail'][ $p['lang'] ] ) ? $p['lang'] : (string) key( $c['mail'] );
	$m    = $c['mail'][ $lang ] ?? null;
	if ( ! $m ) {
		return __( 'The email has no content.', 'yalla-flora' );
	}
	$p['lang'] = $lang;
	$unsub     = yf_url( yf_mail_unsub_url( $p['email'] ), $lang );
	if ( ! $test ) {
		$unsub = add_query_arg( 'c', $p['token'], $unsub );
	}
	$swap    = array(
		'%%YFT%%' => $p['token'],
		'%%YFU%%' => esc_url( $unsub ),
	);
	$html    = strtr( yf_cmp_personal( $m['html'], $p, true ), $swap );
	$swap['%%YFU%%'] = esc_url_raw( $unsub );
	$text    = strtr( yf_cmp_personal( $m['text'], $p ), $swap );
	$subject = yf_cmp_personal( $m['subject'], $p );
	if ( $test ) {
		/* translators: %s: subject of the email being tested */
		$subject = sprintf( __( '[Test] %s', 'yalla-flora' ), $subject );
	}
	$headers = array(
		'Content-Type: text/html; charset=UTF-8',
		'List-Unsubscribe: <' . esc_url_raw( $unsub ) . '>',
		'List-Unsubscribe-Post: List-Unsubscribe=One-Click',
	);
	$from    = trim( (string) ( $c['design']['from'] ?? '' ) );
	$name    = function ( $n ) use ( $from ) {
		return '' !== $from ? $from : $n;
	};
	add_filter( 'wp_mail_from_name', $name, 120 );
	yf_mail_last_error( '' );
	yf_mail_context(
		array(
			'template' => 'campaign',
			'lang'     => $lang,
			'alt'      => $text,
			'log'      => $test, // Each campaign keeps its own record of who got what.
		)
	);
	$ok = wp_mail( $p['email'], $subject, $html, $headers );
	yf_mail_context( null );
	remove_filter( 'wp_mail_from_name', $name, 120 );
	if ( $ok ) {
		return '';
	}
	$e = (string) yf_mail_last_error();
	return '' !== $e ? $e : __( 'WordPress could not send the email (no error was given).', 'yalla-flora' );
}
