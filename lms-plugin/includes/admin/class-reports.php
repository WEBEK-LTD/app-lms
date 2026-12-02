<?php
/**
 * Yalla Admin › Reports: enrolments, completions, revenue from WooCommerce
 * orders that sell courses, top courses, exam pass rates and active
 * students for a date range, plus the CSV export.
 *
 * Admins see everything; instructors see their own courses and exams.
 * Revenue reads WooCommerce's analytics tables (wc_order_product_lookup and
 * wc_order_stats) when they exist, else the orders themselves.
 *
 * Export: admin-post.php?action=yalla_reports_export (nonce yalla_reports_export, teach_yalla_lms).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

use YallaLMS\Core\Installer;
use YallaLMS\Courses\Community;
use YallaLMS\Payments\WooCommerce;

defined( 'ABSPATH' ) || exit;

final class Reports {

	/** Order statuses that count as sales. */
	const PAID = array( 'wc-completed', 'wc-processing' );

	public function register() {
		add_action( 'admin_post_yalla_reports_export', array( $this, 'handle_export' ) );
		// New figures show at once: anything that changes a report drops the cached ones.
		foreach ( array( 'yalla_lms_enrolled', 'yalla_lms_enrolment_cancelled', 'yalla_lms_enrolment_expired', 'yalla_lms_course_completed', 'yalla_lms_progress_reset', 'yalla_lms_exam_graded', 'yalla_lms_exam_result', 'yalla_lms_exam_attempt_deleted', 'yalla_lms_item_completed', 'yalla_lms_review_saved', 'woocommerce_order_status_changed', 'woocommerce_order_refunded', 'woocommerce_new_order', 'woocommerce_delete_order', 'woocommerce_trash_order', 'woocommerce_untrash_order' ) as $hook ) {
			add_action( $hook, array( __CLASS__, 'forget' ) );
		}
	}

	/** Drops cached report and dashboard figures. */
	public static function forget() {
		update_option( 'yalla_lms_report_ver', (int) get_option( 'yalla_lms_report_ver', 0 ) + 1, false );
		Dashboard_Data::forget();
	}

	/** The range asked for in the request (read-only GET filters). */
	public static function request_range() {
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only filters.
		$preset = isset( $_GET['range'] ) ? sanitize_key( $_GET['range'] ) : '30';
		$from   = isset( $_GET['from'] ) ? sanitize_text_field( wp_unslash( $_GET['from'] ) ) : '';
		$to     = isset( $_GET['to'] ) ? sanitize_text_field( wp_unslash( $_GET['to'] ) ) : '';
		// phpcs:enable
		return Report_Math::range( $preset, $from, $to, wp_date( 'Y-m-d' ) );
	}

	/** Site-time midnight of a Y-m-d, as a UTC MySQL datetime. */
	private static function utc( $day, $end = false ) {
		$d = new \DateTimeImmutable( $day . ' 00:00:00', wp_timezone() );
		if ( $end ) {
			$d = $d->modify( '+1 day' );
		}
		return gmdate( 'Y-m-d H:i:s', $d->getTimestamp() );
	}

	/** Seconds to add to UTC datetimes to group them by site-time day. */
	private static function offset() {
		return (int) wp_timezone()->getOffset( new \DateTimeImmutable( 'now' ) );
	}

	/** Courses in the report: null for all (admins), else the user's own. */
	public static function course_scope( $user_id ) {
		if ( \YallaLMS\Admin\Access::can( 'reports', (int) $user_id ) ) {
			return null; // Administrators and team roles with Reports see the whole academy.
		}
		return \YallaLMS\Courses\Course::ids_for( $user_id, array( 'publish', 'draft', 'pending', 'private', 'future' ) );
	}

	private static function in_courses( $scope, $col = 'course_id' ) {
		if ( null === $scope ) {
			return '';
		}
		return ' AND ' . $col . ' IN (' . ( $scope ? implode( ',', array_map( 'intval', $scope ) ) : '0' ) . ')';
	}

	/**
	 * Everything the screen and the export show.
	 *
	 * @param array $range   Report_Math::range().
	 * @param int   $user_id Viewer.
	 * @return array
	 */
	public static function data( array $range, $user_id ) {
		$key    = 'yalla_report_' . md5( wp_json_encode( array( $range, (int) $user_id, get_option( 'yalla_lms_report_ver', 0 ) ) ) );
		$cached = get_transient( $key );
		if ( is_array( $cached ) ) {
			return $cached;
		}
		global $wpdb;
		$scope = self::course_scope( $user_id );
		$enr   = Installer::table( 'enrolments' );
		$in    = self::in_courses( $scope );
		$off   = self::offset();
		$a     = self::utc( $range['from'] );
		$b     = self::utc( $range['to'], true );
		$pa    = self::utc( $range['prev_from'] );
		$unit  = Report_Math::unit( $range['days'] );
		$base  = Report_Math::buckets( $range['from'], $range['to'], $unit );

		// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- the plugin's own tables; $in holds integers only.
		$enr_daily = array();
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT DATE(DATE_ADD(enrolled_at, INTERVAL %d SECOND)) d, COUNT(*) n FROM {$enr} WHERE enrolled_at >= %s AND enrolled_at < %s AND status NOT IN ('cancelled','refunded'){$in} GROUP BY d", $off, $a, $b ), ARRAY_A ) as $r ) {
			$enr_daily[ $r['d'] ] = (int) $r['n'];
		}
		$done_daily = array();
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT DATE(DATE_ADD(completed_at, INTERVAL %d SECOND)) d, COUNT(*) n FROM {$enr} WHERE completed_at >= %s AND completed_at < %s{$in} GROUP BY d", $off, $a, $b ), ARRAY_A ) as $r ) {
			$done_daily[ $r['d'] ] = (int) $r['n'];
		}
		$prev_enr  = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$enr} WHERE enrolled_at >= %s AND enrolled_at < %s AND status NOT IN ('cancelled','refunded'){$in}", $pa, $a ) );
		$prev_done = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$enr} WHERE completed_at >= %s AND completed_at < %s{$in}", $pa, $a ) );
		$active    = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(DISTINCT user_id) FROM {$enr} WHERE last_activity >= %s AND last_activity < %s AND status NOT IN ('cancelled','refunded'){$in}", $a, $b ) );
		$prev_act  = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(DISTINCT user_id) FROM {$enr} WHERE last_activity >= %s AND last_activity < %s AND status NOT IN ('cancelled','refunded'){$in}", $pa, $a ) );

		$per_course = array();
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT course_id, COUNT(*) n FROM {$enr} WHERE enrolled_at >= %s AND enrolled_at < %s AND status NOT IN ('cancelled','refunded'){$in} GROUP BY course_id ORDER BY n DESC LIMIT 50", $a, $b ), ARRAY_A ) as $r ) {
			$per_course[ (int) $r['course_id'] ] = array(
				'enrolments'  => (int) $r['n'],
				'completions' => 0,
			);
		}
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT course_id, COUNT(*) n FROM {$enr} WHERE completed_at >= %s AND completed_at < %s{$in} GROUP BY course_id", $a, $b ), ARRAY_A ) as $r ) {
			if ( ! isset( $per_course[ (int) $r['course_id'] ] ) ) {
				$per_course[ (int) $r['course_id'] ] = array(
					'enrolments'  => 0,
					'completions' => 0,
				);
			}
			$per_course[ (int) $r['course_id'] ]['completions'] = (int) $r['n'];
		}

		// Exams: graded attempts finished in the range.
		$exam_scope = \YallaLMS\Admin\Access::can( 'reports', (int) $user_id ) ? null : \YallaLMS\Exams\Exam_Admin::result_scope( $user_id );
		$att        = Installer::table( 'attempts' );
		$ein        = self::in_courses( $exam_scope, 'exam_id' );
		$exams      = array();
		$attempts   = 0;
		$passed     = 0;
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT exam_id, COUNT(*) n, SUM(passed = 1) p FROM {$att} WHERE status = 'graded' AND finished_at >= %s AND finished_at < %s{$ein} GROUP BY exam_id ORDER BY n DESC", $a, $b ), ARRAY_A ) as $r ) {
			$attempts += (int) $r['n'];
			$passed   += (int) $r['p'];
			if ( count( $exams ) < 8 ) {
				$exams[] = array(
					'id'       => (int) $r['exam_id'],
					'title'    => html_entity_decode( get_the_title( (int) $r['exam_id'] ), ENT_QUOTES, 'UTF-8' ),
					'attempts' => (int) $r['n'],
					'passed'   => (int) $r['p'],
					'rate'     => Report_Math::rate( (int) $r['p'], (int) $r['n'] ),
				);
			}
		}
		$prev_pass = $wpdb->get_row( $wpdb->prepare( "SELECT COUNT(*) n, SUM(passed = 1) p FROM {$att} WHERE status = 'graded' AND finished_at >= %s AND finished_at < %s{$ein}", $pa, $a ), ARRAY_A );
		// phpcs:enable

		$rev      = WooCommerce::active() ? self::revenue( $a, $b, $off, $scope ) : null;
		$rev_prev = WooCommerce::active() ? self::revenue( $pa, $a, $off, $scope ) : null;

		foreach ( $rev ? array_keys( $rev['courses'] ) : array() as $cid ) {
			if ( ! isset( $per_course[ $cid ] ) ) {
				$per_course[ $cid ] = array(
					'enrolments'  => 0,
					'completions' => 0,
				);
			}
		}
		$courses = array();
		foreach ( $per_course as $cid => $c ) {
			if ( ! get_post( $cid ) ) {
				continue;
			}
			$rating    = Community::rating( $cid );
			$courses[] = array(
				'id'          => $cid,
				'title'       => html_entity_decode( get_the_title( $cid ), ENT_QUOTES, 'UTF-8' ),
				'enrolments'  => $c['enrolments'],
				'completions' => $c['completions'],
				'revenue'     => $rev ? ( isset( $rev['courses'][ $cid ] ) ? $rev['courses'][ $cid ] : 0.0 ) : null,
				'rating'      => (float) $rating['avg'],
				'reviews'     => (int) $rating['count'],
			);
		}
		usort(
			$courses,
			function ( $x, $y ) {
				return array( $y['enrolments'], (float) $y['revenue'], $y['completions'] ) <=> array( $x['enrolments'], (float) $x['revenue'], $x['completions'] );
			}
		);
		$courses = array_slice( $courses, 0, 8 );

		$enr_total  = array_sum( $enr_daily );
		$done_total = array_sum( $done_daily );
		$out        = array(
			'site'    => html_entity_decode( get_bloginfo( 'name' ), ENT_QUOTES, 'UTF-8' ),
			'range'   => $range,
			'unit'    => $unit,
			'scoped'  => null !== $scope,
			'store'   => WooCommerce::active(),
			'kpi'     => array(
				'enrolments'        => $enr_total,
				'enrolments_delta'  => Report_Math::delta( $enr_total, $prev_enr ),
				'completions'       => $done_total,
				'completions_delta' => Report_Math::delta( $done_total, $prev_done ),
				'active'            => $active,
				'active_delta'      => Report_Math::delta( $active, $prev_act ),
				'revenue'           => $rev ? $rev['total'] : null,
				'revenue_delta'     => $rev ? Report_Math::delta( $rev['total'], $rev_prev['total'] ) : null,
				'orders'            => $rev ? $rev['orders'] : null,
				'attempts'          => $attempts,
				'pass_rate'         => Report_Math::rate( $passed, $attempts ),
				'pass_rate_prev'    => Report_Math::rate( (int) ( $prev_pass['p'] ?? 0 ), (int) ( $prev_pass['n'] ?? 0 ) ),
			),
			'series'  => array(
				'enrolments'  => Report_Math::fill( $base, $enr_daily, $unit ),
				'completions' => Report_Math::fill( $base, $done_daily, $unit ),
				'revenue'     => $rev ? Report_Math::fill( $base, $rev['daily'], $unit ) : null,
			),
			'courses' => $courses,
			'exams'   => $exams,
		);
		set_transient( $key, $out, 5 * MINUTE_IN_SECONDS );
		return $out;
	}

	/** Product id => course ids, for every product that sells a course. */
	private static function product_map() {
		global $wpdb;
		$map = array();
		// phpcs:disable WordPress.DB.DirectDatabaseQuery -- two indexed meta keys.
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT post_id, meta_value FROM {$wpdb->postmeta} WHERE meta_key = %s", WooCommerce::COURSE_PRODUCT ), ARRAY_A ) as $r ) {
			$map[ (int) $r['meta_value'] ][] = (int) $r['post_id'];
		}
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT post_id, meta_value FROM {$wpdb->postmeta} WHERE meta_key = %s", WooCommerce::PRODUCT_COURSES ), ARRAY_A ) as $r ) {
			$list = maybe_unserialize( $r['meta_value'] );
			foreach ( is_array( $list ) ? $list : array() as $c ) {
				$map[ (int) $r['post_id'] ][] = (int) $c;
			}
		}
		// phpcs:enable
		foreach ( $map as $p => $cs ) {
			$map[ $p ] = array_values( array_unique( array_filter( $cs ) ) );
		}
		return $map;
	}

	/**
	 * Course revenue between two UTC datetimes.
	 *
	 * @return array{total:float,courses:array,daily:array,orders:int}
	 */
	private static function revenue( $a, $b, $off, $scope ) {
		global $wpdb;
		$map = self::product_map();
		if ( ! $map ) {
			return array(
				'total'   => 0.0,
				'courses' => array(),
				'daily'   => array(),
				'orders'  => 0,
			);
		}
		$lines  = array();
		$orders = array();
		$lookup = $wpdb->prefix . 'wc_order_product_lookup';
		$stats  = $wpdb->prefix . 'wc_order_stats';
		$have   = $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $lookup ) ) ) === $lookup && $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $stats ) ) ) === $stats; // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		if ( $have ) {
			// WooCommerce fills its analytics tables in the background. Until the newest paid
			// order is in them, read the orders instead, so Reports and the dashboard agree.
			$latest = wc_get_orders(
				array(
					'type'    => 'shop_order',
					'status'  => array_map(
						function ( $s ) {
							return substr( $s, 3 );
						},
						self::PAID
					),
					'limit'   => 1,
					'orderby' => 'ID',
					'order'   => 'DESC',
					'return'  => 'ids',
				)
			);
			if ( $latest && ! $wpdb->get_var( $wpdb->prepare( "SELECT 1 FROM {$stats} WHERE order_id = %d", (int) $latest[0] ) ) ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- WooCommerce's table name.
				$have = false;
			}
		}
		if ( $have ) {
			$ids    = implode( ',', array_map( 'intval', array_keys( $map ) ) );
			$status = "'" . implode( "','", array_map( 'esc_sql', self::PAID ) ) . "'";
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- WooCommerce's analytics tables; ids and statuses are fixed above.
			$rows = $wpdb->get_results( $wpdb->prepare( "SELECT l.order_id, s.parent_id, l.product_id, l.variation_id, DATE(DATE_ADD(s.date_created_gmt, INTERVAL %d SECOND)) d, SUM(l.product_net_revenue) rev FROM {$lookup} l INNER JOIN {$stats} s ON s.order_id = l.order_id WHERE s.status IN ({$status}) AND s.date_created_gmt >= %s AND s.date_created_gmt < %s AND (l.product_id IN ({$ids}) OR l.variation_id IN ({$ids})) GROUP BY l.order_id, s.parent_id, l.product_id, l.variation_id, d", $off, $a, $b ), ARRAY_A );
			foreach ( (array) $rows as $r ) {
				$lines[] = array(
					'product_id'   => (int) $r['product_id'],
					'variation_id' => (int) $r['variation_id'],
					'revenue'      => (float) $r['rev'],
					'day'          => $r['d'],
				);
				if ( ! (int) $r['parent_id'] ) {
					$orders[ (int) $r['order_id'] ] = true;
				}
			}
		} else {
			// No analytics tables: read the orders (at most 2000 in a range), 100 at a
			// time so a busy range stays inside the site's memory limit.
			for ( $page = 1; $page <= 20; $page++ ) {
				$list = wc_get_orders(
					array(
						'status'       => array_map(
							function ( $s ) {
								return substr( $s, 3 );
							},
							self::PAID
						),
						'date_created' => strtotime( $a . ' UTC' ) . '...' . ( strtotime( $b . ' UTC' ) - 1 ),
						'limit'        => 100,
						'page'         => $page,
						'orderby'      => 'ID',
						'order'        => 'ASC',
						'return'       => 'objects',
					)
				);
				foreach ( $list as $o ) {
					$t   = $o->get_date_created() ? $o->get_date_created()->getTimestamp() : 0;
					$day = gmdate( 'Y-m-d', $t + $off );
					foreach ( $o->get_items() as $item ) {
						if ( ! is_callable( array( $item, 'get_product_id' ) ) ) {
							continue;
						}
						$refunded = (float) $o->get_total_refunded_for_item( $item->get_id() );
						$lines[]  = array(
							'product_id'   => (int) $item->get_product_id(),
							'variation_id' => (int) $item->get_variation_id(),
							'revenue'      => (float) $item->get_total() - $refunded,
							'day'          => $day,
						);
						if ( isset( $map[ (int) $item->get_product_id() ] ) || isset( $map[ (int) $item->get_variation_id() ] ) ) {
							$orders[ $o->get_id() ] = true;
						}
					}
				}
				$n    = count( $list );
				$list = null;
				if ( $n < 100 ) {
					break;
				}
				if ( function_exists( 'wp_cache_flush_runtime' ) ) {
					wp_cache_flush_runtime();
				}
			}
		}
		$split           = Report_Math::split( $lines, $map, $scope );
		$split['orders'] = count( $orders );
		return $split;
	}

	/* ---------------------------------------------------------------- export */

	public function handle_export() {
		check_admin_referer( 'yalla_reports_export' );
		if ( ! current_user_can( 'teach_yalla_lms' ) && ! \YallaLMS\Admin\Access::can( 'reports' ) ) {
			wp_die( esc_html__( 'You can’t export reports.', 'yalla-lms' ), 403 );
		}
		$r      = self::data( self::request_range(), get_current_user_id() );
		$labels = array(
			'report'      => __( 'Report', 'yalla-lms' ),
			'summary'     => __( 'Summary', 'yalla-lms' ),
			'enrolments'  => __( 'Enrolments', 'yalla-lms' ),
			'completions' => __( 'Completions', 'yalla-lms' ),
			'active'      => __( 'Active students', 'yalla-lms' ),
			'revenue'     => __( 'Revenue', 'yalla-lms' ),
			'no_store'    => __( 'WooCommerce is not active', 'yalla-lms' ),
			'pass_rate'   => __( 'Exam pass rate (%)', 'yalla-lms' ),
			'period'      => __( 'Period starting', 'yalla-lms' ),
			'course'      => __( 'Course', 'yalla-lms' ),
			'rating'      => __( 'Rating', 'yalla-lms' ),
			'reviews'     => __( 'Reviews', 'yalla-lms' ),
			'exam'        => __( 'Exam', 'yalla-lms' ),
			'attempts'    => __( 'Graded attempts', 'yalla-lms' ),
			'passed'      => __( 'Passed', 'yalla-lms' ),
		);
		$name   = sanitize_file_name( 'yalla-report-' . $r['range']['from'] . '-to-' . $r['range']['to'] . '.csv' );
		nocache_headers();
		header( 'Content-Type: text/csv; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="' . $name . '"' );
		$out = fopen( 'php://output', 'w' ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		fwrite( $out, "\xEF\xBB\xBF" ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- UTF-8 mark for spreadsheet apps.
		foreach ( Report_Math::csv_rows( $r, $labels ) as $row ) {
			fputcsv( $out, $row, ',', '"', '\\' );
		}
		fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		exit;
	}
}
