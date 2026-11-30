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

	/** @return array{total:float,count:int,prev:float,daily:array<string,float>}|null */
	public static function revenue() {
		if ( ! self::has_store() ) {
			return null;
		}
		$cached = get_transient( 'yalla_dash_revenue' );
		if ( is_array( $cached ) ) {
			return $cached;
		}
		$since  = gmdate( 'Y-m-d', time() - 2 * self::DAYS * DAY_IN_SECONDS );
		$orders = wc_get_orders(
			array(
				'status'       => array( 'wc-completed', 'wc-processing' ),
				'date_created' => '>=' . $since,
				'limit'        => -1,
				'return'       => 'objects',
			)
		);
		$cut    = time() - self::DAYS * DAY_IN_SECONDS;
		$out    = array(
			'total' => 0.0,
			'count' => 0,
			'prev'  => 0.0,
			'daily' => array(),
		);
		for ( $i = self::DAYS - 1; $i >= 0; $i-- ) {
			$out['daily'][ gmdate( 'Y-m-d', time() - $i * DAY_IN_SECONDS ) ] = 0.0;
		}
		foreach ( $orders as $o ) {
			$t     = $o->get_date_created() ? $o->get_date_created()->getTimestamp() : 0;
			$total = (float) $o->get_total();
			if ( $t >= $cut ) {
				$out['total'] += $total;
				++$out['count'];
				$d = gmdate( 'Y-m-d', $t );
				if ( isset( $out['daily'][ $d ] ) ) {
					$out['daily'][ $d ] += $total;
				}
			} else {
				$out['prev'] += $total;
			}
		}
		set_transient( 'yalla_dash_revenue', $out, 10 * MINUTE_IN_SECONDS );
		return $out;
	}

	public static function recent_orders( $limit = 5 ) {
		if ( ! self::has_store() ) {
			return null;
		}
		return wc_get_orders(
			array(
				'limit'   => $limit,
				'orderby' => 'date',
				'order'   => 'DESC',
			)
		);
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
		$row   = $wpdb->get_row( $wpdb->prepare( "SELECT SUM(event='code_sent' AND ok=1) sent, SUM(event='code_sent' AND ok=0) failed, SUM(event='signed_in' AND ok=1) signed FROM {$t} WHERE created_at >= %s", $since ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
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
