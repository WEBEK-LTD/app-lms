<?php
/**
 * Live figures for the Yalla Admin dashboard. Each method returns null when its
 * source isn't there yet, so the view shows an honest empty state.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

use YallaLMS\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Dashboard_Data {

	const DAYS = 30;

	public static function has_store() {
		return function_exists( 'wc_get_orders' );
	}

	/** The last 30 days as site-time dates (Y-m-d), oldest first, each set to 0. */
	public static function days() {
		$days = array();
		$now  = time();
		for ( $i = self::DAYS - 1; $i >= 0; $i-- ) {
			$days[ wp_date( 'Y-m-d', $now - $i * DAY_IN_SECONDS ) ] = 0;
		}
		return $days;
	}

	/**
	 * Paid orders (completed or processing) in the last 30 days and the 30 before,
	 * net of refunds. Refunds are not orders of their own here.
	 *
	 * @return array{total:float,count:int,prev:float,daily:array<string,float>}|null
	 */
	public static function revenue() {
		if ( ! self::has_store() ) {
			return null;
		}
		$key    = 'yalla_dash_revenue_' . wp_date( 'Ymd' );
		$cached = get_transient( $key );
		if ( is_array( $cached ) ) {
			return $cached;
		}
		$days  = self::days();
		$first = key( $days );
		$out   = array(
			'total' => 0.0,
			'count' => 0,
			'prev'  => 0.0,
			'daily' => array_map( 'floatval', $days ),
		);
		// A page of orders at a time: a busy store has thousands in 60 days, and
		// loading them all at once can pass the site's memory limit.
		for ( $page = 1; $page <= 500; $page++ ) {
			$orders = wc_get_orders(
				array(
					'type'         => 'shop_order',
					'status'       => array( 'wc-completed', 'wc-processing' ),
					'date_created' => '>=' . ( time() - 2 * self::DAYS * DAY_IN_SECONDS ),
					'limit'        => 100,
					'page'         => $page,
					'orderby'      => 'ID',
					'order'        => 'ASC',
					'return'       => 'objects',
				)
			);
			foreach ( $orders as $o ) {
				$t     = $o->get_date_created() ? $o->get_date_created()->getTimestamp() : 0;
				$total = (float) $o->get_total() - (float) $o->get_total_refunded();
				$d     = wp_date( 'Y-m-d', $t );
				if ( $d >= $first ) {
					$out['total'] += $total;
					++$out['count'];
					if ( isset( $out['daily'][ $d ] ) ) {
						$out['daily'][ $d ] += $total;
					}
				} elseif ( $t >= time() - 2 * self::DAYS * DAY_IN_SECONDS ) {
					$out['prev'] += $total;
				}
			}
			$n      = count( $orders );
			$orders = null;
			if ( $n < 100 ) {
				break;
			}
			if ( function_exists( 'wp_cache_flush_runtime' ) ) {
				wp_cache_flush_runtime(); // The orders read so far stay out of memory.
			}
		}
		set_transient( $key, $out, 10 * MINUTE_IN_SECONDS );
		return $out;
	}

	/** Forgets the cached revenue (an order changed). */
	public static function forget() {
		delete_transient( 'yalla_dash_revenue_' . wp_date( 'Ymd' ) );
	}

	/** The latest real orders: no checkout drafts, no refunds. */
	public static function recent_orders( $limit = 5 ) {
		if ( ! self::has_store() ) {
			return null;
		}
		$statuses = array_diff( array_keys( wc_get_order_statuses() ), array( 'wc-checkout-draft' ) );
		return wc_get_orders(
			array(
				'type'    => 'shop_order',
				'status'  => array_values( $statuses ),
				'limit'   => $limit,
				'orderby' => 'date',
				'order'   => 'DESC',
			)
		);
	}

	/**
	 * Enrolments, active students and top courses for the last 30 days: the
	 * same figures as Reports for that range, so the two screens agree.
	 *
	 * @return array
	 */
	public static function learning() {
		return Reports::data( Report_Math::range( '30', '', '', wp_date( 'Y-m-d' ) ), get_current_user_id() );
	}

	/**
	 * Exams that close today and live classes starting today, soonest first.
	 *
	 * @return array<int,array{0:int,1:string,2:string,3:string,4:string}> time, icon, title, detail, url
	 */
	public static function today() {
		$tz    = wp_timezone();
		$start = ( new \DateTimeImmutable( 'today', $tz ) )->getTimestamp();
		$end   = $start + DAY_IN_SECONDS;
		$out   = array();
		$lives = get_posts(
			array(
				'post_type'      => \YallaLMS\Live\Live::TYPE,
				'post_status'    => 'publish',
				'posts_per_page' => 10,
				'fields'         => 'ids',
				'no_found_rows'  => true,
				'meta_key'       => \YallaLMS\Live\Live::START, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- a handful of live classes, for the admin.
				'meta_query'     => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
					array(
						'key'     => \YallaLMS\Live\Live::START,
						'value'   => array( max( $start, time() - 3 * HOUR_IN_SECONDS ), $end ),
						'compare' => 'BETWEEN',
						'type'    => 'NUMERIC',
					),
				),
			)
		);
		foreach ( $lives as $id ) {
			$l = \YallaLMS\Live\Live::get( $id );
			if ( $l ) {
				$out[] = array( (int) $l['starts_at'], 'video', $l['title'], wp_date( get_option( 'time_format' ), $l['starts_at'] ) . ( $l['course'] ? ' · ' . get_the_title( $l['course'] ) : '' ), Yalla_Admin::url( 'live', array( 'id' => $id ) ) );
			}
		}
		$exams = get_posts(
			array(
				'post_type'      => \YallaLMS\Exams\Exam::TYPE,
				'post_status'    => 'publish',
				'posts_per_page' => 200, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page -- ids only, to find today's exam deadlines.
				'fields'         => 'ids',
				'no_found_rows'  => true,
			)
		);
		foreach ( $exams as $id ) {
			$ends = (string) \YallaLMS\Exams\Exam::settings( $id )['ends_at'];
			if ( '' === $ends ) {
				continue;
			}
			try {
				$at = ( new \DateTimeImmutable( $ends, $tz ) )->getTimestamp();
			} catch ( \Exception $e ) {
				continue;
			}
			if ( $at >= $start && $at < $end ) {
				/* translators: %s: time */
				$out[] = array( $at, 'clipboard-check', get_the_title( $id ), sprintf( __( 'Closes at %s', 'yalla-lms' ), wp_date( get_option( 'time_format' ), $at ) ), Yalla_Admin::url( 'exam', array( 'id' => $id ) ) );
			}
		}
		usort(
			$out,
			function ( $a, $b ) {
				return $a[0] - $b[0];
			}
		);
		return $out;
	}

	/** New accounts in the last 30 days and the 30 before. */
	public static function new_students() {
		global $wpdb;
		$now  = current_time( 'mysql', true );
		$a    = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->users} WHERE user_registered >= DATE_SUB(%s, INTERVAL 30 DAY)", $now ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$b    = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->users} WHERE user_registered >= DATE_SUB(%s, INTERVAL 60 DAY) AND user_registered < DATE_SUB(%s, INTERVAL 30 DAY)", $now, $now ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$tot  = (int) count_users()['total_users'];
		$days = array();
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT DATE(user_registered) d, COUNT(*) n FROM {$wpdb->users} WHERE user_registered >= DATE_SUB(%s, INTERVAL 30 DAY) GROUP BY d", $now ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		for ( $i = self::DAYS - 1; $i >= 0; $i-- ) {
			$days[ gmdate( 'Y-m-d', time() - $i * DAY_IN_SECONDS ) ] = 0;
		}
		foreach ( (array) $rows as $r ) {
			if ( isset( $days[ $r['d'] ] ) ) {
				$days[ $r['d'] ] = (int) $r['n'];
			}
		}
		return array(
			'count' => $a,
			'prev'  => $b,
			'total' => $tot,
			'daily' => $days,
		);
	}

	/** Sign-in codes in the last 24 hours, from the auth log. */
	public static function codes_today() {
		global $wpdb;
		$t     = Installer::table( 'auth_log' );
		$since = gmdate( 'Y-m-d H:i:s', time() - DAY_IN_SECONDS );
		$row   = $wpdb->get_row( $wpdb->prepare( "SELECT SUM(event='code_sent' AND ok=1) sent, SUM(event='code_sent' AND ok=0) failed, COUNT(DISTINCT CASE WHEN event='signed_in' AND ok=1 AND channel='code' THEN user_id END) signed FROM {$t} WHERE created_at >= %s", $since ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$sent  = (int) ( $row['sent'] ?? 0 );
		$fail  = (int) ( $row['failed'] ?? 0 );
		return array(
			'sent'      => $sent,
			'failed'    => $fail,
			'signed_in' => (int) ( $row['signed'] ?? 0 ),
			'delivered' => $sent + $fail > 0 ? round( 100 * $sent / ( $sent + $fail ), 1 ) : null,
		);
	}

	/** @return array<int,array{0:string,1:string,2:string,3:string,4:string}> kind, icon, title, detail, url */
	public static function attention( $settings, $license ) {
		$out   = array();
		$state = $license->state();
		if ( 'grace' === $state ) {
			$out[] = array( 'w', 'triangle-alert', __( 'Can’t reach Yallapp', 'yalla-lms' ), __( 'Retrying. Everything keeps working for 72 hours.', 'yalla-lms' ), Yalla_Admin::url( 'settings', array( 'tab' => 'license' ) ) );
		}
		if ( '' === (string) $settings->get( 'login.waabek_api_key' ) && $settings->enabled( 'login.allowed_methods_phone_code_sent_on_whatsapp' ) ) {
			$out[] = array( 'w', 'key-round', __( 'Add your Waabek API key', 'yalla-lms' ), __( 'WhatsApp codes can’t be sent until it’s set.', 'yalla-lms' ), Yalla_Admin::url( 'settings', array( 'tab' => 'login' ) ) );
		}
		$codes = self::codes_today();
		if ( $codes['failed'] > 0 ) {
			/* translators: %d: number of failed sends */
			$out[] = array( 'w', 'message-circle', sprintf( _n( '%d sign-in code failed today', '%d sign-in codes failed today', $codes['failed'], 'yalla-lms' ), $codes['failed'] ), __( 'Each failure is in the log with the reason.', 'yalla-lms' ), Yalla_Admin::url( 'settings', array( 'tab' => 'login' ) ) );
		}
		if ( ! self::has_store() ) {
			$out[] = array( '', 'shopping-bag', __( 'Selling physical products?', 'yalla-lms' ), __( 'Install WooCommerce to add kits and books next to your courses.', 'yalla-lms' ), admin_url( 'plugin-install.php?s=woocommerce&tab=search&type=term' ) );
		}
		return $out;
	}

	public static function money( $amount ) {
		if ( function_exists( 'wc_price' ) ) {
			return wp_strip_all_tags( html_entity_decode( wc_price( $amount, array( 'decimals' => 0 ) ) ) );
		}
		return number_format_i18n( $amount );
	}

	public static function delta( $now, $prev ) {
		if ( $prev <= 0 ) {
			return null;
		}
		return (int) round( 100 * ( $now - $prev ) / $prev );
	}

	/** SVG polyline points for a series in a 600×220 box. */
	public static function path( array $series, $w = 600, $h = 220, $pad = 16 ) {
		$vals = array_values( $series );
		$n    = count( $vals );
		if ( $n < 2 ) {
			return '';
		}
		$max = max( 1, max( $vals ) );
		$pts = array();
		foreach ( $vals as $i => $v ) {
			$pts[] = round( $i * $w / ( $n - 1 ), 1 ) . ',' . round( $h - $pad - ( $v / $max ) * ( $h - 2 * $pad ), 1 );
		}
		return implode( ' ', $pts );
	}
}
