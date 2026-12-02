<?php
/**
 * Who a campaign goes to. A base group (students, everyone with an account,
 * customers, instructors) narrowed by courses (enrolled in any, in all, in
 * none of them, or finished one), purchases, when people joined, how long
 * they have been inactive, and their language.
 *
 * People who turned news and offers off, or unsubscribed from a campaign,
 * are always left out; consent is checked again when each email is sent.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Marketing;

defined( 'ABSPATH' ) || exit;

final class Audience {

	const BASES   = array( 'students', 'everyone', 'customers', 'instructors' );
	const MATCHES = array( 'any', 'all', 'none', 'completed' );

	/** User meta: unsubscribed from campaigns (a time). */
	const UNSUB = 'yalla_lms_unsubscribed';

	/**
	 * The rules, cleaned.
	 *
	 * @param mixed $raw Posted rules.
	 * @return array{base:string,courses:int[],match:string,bought:string,joined:int,inactive:int,locale:string}
	 */
	public static function normalize( $raw ) {
		$raw     = is_array( $raw ) ? $raw : array();
		$courses = isset( $raw['courses'] ) ? (array) $raw['courses'] : array();
		$courses = array_values( array_unique( array_filter( array_map( 'intval', $courses ) ) ) );
		$locale  = isset( $raw['locale'] ) && is_string( $raw['locale'] ) && preg_match( '/^[a-z]{2,3}(_[A-Za-z0-9]{2,8})*$/', $raw['locale'] ) ? $raw['locale'] : '';
		return array(
			'base'     => isset( $raw['base'] ) && in_array( $raw['base'], self::BASES, true ) ? $raw['base'] : 'students',
			'courses'  => array_slice( $courses, 0, 100 ),
			'match'    => isset( $raw['match'] ) && in_array( $raw['match'], self::MATCHES, true ) ? $raw['match'] : 'any',
			'bought'   => isset( $raw['bought'] ) && in_array( $raw['bought'], array( 'any', 'yes', 'no' ), true ) ? $raw['bought'] : 'any',
			'joined'   => min( 3650, max( 0, (int) ( $raw['joined'] ?? 0 ) ) ),
			'inactive' => min( 3650, max( 0, (int) ( $raw['inactive'] ?? 0 ) ) ),
			'locale'   => $locale,
		);
	}

	/**
	 * The people the rules pick, without those who refused news and offers.
	 *
	 * @param array $rules Clean rules.
	 * @return int[]
	 */
	public static function ids( array $rules ) {
		$rules = self::normalize( $rules );
		$set   = self::base( $rules['base'] );
		if ( $rules['courses'] ) {
			$set = self::by_courses( $set, $rules['courses'], $rules['match'] );
		}
		if ( 'any' !== $rules['bought'] ) {
			$buyers = array_flip( self::buyers() );
			$set    = 'yes' === $rules['bought'] ? array_intersect_key( $set, $buyers ) : array_diff_key( $set, $buyers );
		}
		if ( $rules['joined'] ) {
			$set = array_intersect_key( $set, array_flip( self::joined_since( $rules['joined'] ) ) );
		}
		if ( $rules['inactive'] ) {
			$set = array_intersect_key( $set, array_flip( self::inactive_for( $rules['inactive'] ) ) );
		}
		if ( '' !== $rules['locale'] ) {
			$set = array_intersect_key( $set, array_flip( self::with_locale( $rules['locale'] ) ) );
		}
		$set = array_diff_key( $set, array_flip( self::refused() ) );
		$ids = array_map( 'intval', array_keys( $set ) );
		sort( $ids );
		return $ids;
	}

	/**
	 * How many people the rules pick.
	 *
	 * @param array $rules Rules.
	 * @return int
	 */
	public static function count( array $rules ) {
		return count( self::ids( $rules ) );
	}

	/**
	 * Whether a person may get a campaign now (checked again at send time).
	 *
	 * @param int $user_id Person.
	 * @return bool
	 */
	public static function allowed( $user_id ) {
		$u = get_userdata( (int) $user_id );
		if ( ! $u || ! is_email( $u->user_email ) || get_user_meta( (int) $user_id, self::UNSUB, true ) ) {
			return false;
		}
		return \YallaLMS\Auth\Account::marketing_allowed( (int) $user_id );
	}

	/**
	 * Base group as a set (id => true).
	 *
	 * @param string $base Base.
	 * @return array<int, bool>
	 */
	private static function base( $base ) {
		global $wpdb;
		switch ( $base ) {
			case 'everyone':
				$ids = $wpdb->get_col( "SELECT ID FROM {$wpdb->users}" ); // phpcs:ignore WordPress.DB
				break;
			case 'customers':
				$ids = self::buyers();
				break;
			case 'instructors':
				$ids = get_users(
					array(
						'capability' => 'teach_yalla_lms',
						'fields'     => 'ID',
					)
				);
				break;
			default:
				$ids = $wpdb->get_col( 'SELECT DISTINCT user_id FROM ' . self::t( 'enrolments' ) ); // phpcs:ignore WordPress.DB
		}
		return array_fill_keys( array_map( 'intval', (array) $ids ), true );
	}

	/**
	 * Narrows a set by courses.
	 *
	 * @param array  $set     Set.
	 * @param int[]  $courses Courses.
	 * @param string $mode   any | all | none | completed.
	 * @return array
	 */
	private static function by_courses( array $set, array $courses, $mode ) {
		global $wpdb;
		$in    = implode( ',', array_map( 'intval', $courses ) );
		$table = self::t( 'enrolments' );
		if ( 'completed' === $mode ) {
			// phpcs:ignore WordPress.DB -- integers only.
			$ids = $wpdb->get_col( "SELECT DISTINCT user_id FROM $table WHERE course_id IN ($in) AND ( status = 'completed' OR completed_at IS NOT NULL )" );
			return array_intersect_key( $set, array_flip( array_map( 'intval', $ids ) ) );
		}
		if ( 'all' === $mode ) {
			// phpcs:ignore WordPress.DB -- integers only.
			$ids = $wpdb->get_col( $wpdb->prepare( "SELECT user_id FROM $table WHERE course_id IN ($in) AND status IN ('active','completed') GROUP BY user_id HAVING COUNT(DISTINCT course_id) = %d", count( $courses ) ) );
			return array_intersect_key( $set, array_flip( array_map( 'intval', $ids ) ) );
		}
		// phpcs:ignore WordPress.DB -- integers only.
		$ids = array_flip( array_map( 'intval', $wpdb->get_col( "SELECT DISTINCT user_id FROM $table WHERE course_id IN ($in) AND status IN ('active','completed')" ) ) );
		return 'none' === $mode ? array_diff_key( $set, $ids ) : array_intersect_key( $set, $ids );
	}

	/** @return int[] People with a paid order (WooCommerce), or none without it. */
	public static function buyers() {
		global $wpdb;
		if ( ! function_exists( 'wc_get_order_statuses' ) ) {
			return array();
		}
		$hpos = class_exists( '\Automattic\WooCommerce\Utilities\OrderUtil' ) && \Automattic\WooCommerce\Utilities\OrderUtil::custom_orders_table_usage_is_enabled();
		if ( $hpos ) {
			// phpcs:ignore WordPress.DB
			$ids = $wpdb->get_col( "SELECT DISTINCT customer_id FROM {$wpdb->prefix}wc_orders WHERE type = 'shop_order' AND customer_id > 0 AND status IN ('wc-completed','wc-processing')" );
		} else {
			// phpcs:ignore WordPress.DB
			$ids = $wpdb->get_col( "SELECT DISTINCT pm.meta_value FROM {$wpdb->postmeta} pm JOIN {$wpdb->posts} p ON p.ID = pm.post_id WHERE pm.meta_key = '_customer_user' AND pm.meta_value > 0 AND p.post_type = 'shop_order' AND p.post_status IN ('wc-completed','wc-processing')" );
		}
		return array_values( array_filter( array_map( 'intval', (array) $ids ) ) );
	}

	/**
	 * People who signed up in the last days.
	 *
	 * @param int $days Days.
	 * @return int[]
	 */
	private static function joined_since( $days ) {
		global $wpdb;
		$cut = gmdate( 'Y-m-d H:i:s', time() - (int) $days * DAY_IN_SECONDS );
		return array_map( 'intval', $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->users} WHERE user_registered >= %s", $cut ) ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * People with no learning activity for the last days (and who joined before then).
	 *
	 * @param int $days Days.
	 * @return int[]
	 */
	private static function inactive_for( $days ) {
		global $wpdb;
		$cut = gmdate( 'Y-m-d H:i:s', time() - (int) $days * DAY_IN_SECONDS );
		// phpcs:ignore WordPress.DB
		$active = $wpdb->get_col( $wpdb->prepare( 'SELECT DISTINCT user_id FROM ' . self::t( 'enrolments' ) . ' WHERE last_activity >= %s OR enrolled_at >= %s', $cut, $cut ) );
		// phpcs:ignore WordPress.DB
		$active = array_merge( $active, $wpdb->get_col( $wpdb->prepare( 'SELECT DISTINCT user_id FROM ' . self::t( 'progress' ) . ' WHERE updated_at >= %s', $cut ) ) );
		$old    = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->users} WHERE user_registered < %s", $cut ) ); // phpcs:ignore WordPress.DB
		return array_values( array_diff( array_map( 'intval', $old ), array_map( 'intval', $active ) ) );
	}

	/**
	 * People whose language is a locale (an empty choice means the site's language).
	 *
	 * @param string $locale Locale.
	 * @return int[]
	 */
	private static function with_locale( $locale ) {
		global $wpdb;
		$site = (string) get_option( 'WPLANG' );
		$site = '' !== $site ? $site : 'en_US';
		if ( $locale === $site ) {
			// Everyone without a language of their own reads the site's.
			// phpcs:ignore WordPress.DB
			$ids = $wpdb->get_col( $wpdb->prepare( "SELECT u.ID FROM {$wpdb->users} u LEFT JOIN {$wpdb->usermeta} m ON m.user_id = u.ID AND m.meta_key = 'locale' WHERE m.meta_value IS NULL OR m.meta_value = '' OR m.meta_value = %s", $locale ) );
		} else {
			// phpcs:ignore WordPress.DB
			$ids = $wpdb->get_col( $wpdb->prepare( "SELECT user_id FROM {$wpdb->usermeta} WHERE meta_key = 'locale' AND meta_value = %s", $locale ) );
		}
		return array_map( 'intval', (array) $ids );
	}

	/** @return int[] People who turned news and offers off, unsubscribed, or have no usable email. */
	private static function refused() {
		global $wpdb;
		// phpcs:ignore WordPress.DB
		$ids = $wpdb->get_col( $wpdb->prepare( "SELECT user_id FROM {$wpdb->usermeta} WHERE meta_key = %s AND meta_value <> '' AND meta_value <> '0'", self::UNSUB ) );
		// Everyone who said no to news and offers, whatever the opt-out switch in Settings says now.
		// phpcs:ignore WordPress.DB
		$ids = array_merge( $ids, $wpdb->get_col( $wpdb->prepare( "SELECT user_id FROM {$wpdb->usermeta} WHERE meta_key = %s AND meta_value <> '' AND meta_value <> '0'", \YallaLMS\Auth\Account::NO_MARKETING ) ) );
		$ids = array_merge( $ids, $wpdb->get_col( "SELECT ID FROM {$wpdb->users} WHERE user_email NOT LIKE '%@%' OR user_status <> 0" ) ); // phpcs:ignore WordPress.DB
		return array_map( 'intval', (array) $ids );
	}

	/**
	 * A plugin table.
	 *
	 * @param string $name Name.
	 * @return string
	 */
	private static function t( $name ) {
		return \YallaLMS\Core\Installer::table( $name );
	}

	/**
	 * A short line saying who a campaign goes to.
	 *
	 * @param array $rules Rules.
	 * @return string
	 */
	public static function describe( array $rules ) {
		$rules = self::normalize( $rules );
		$bases = self::base_labels();
		$parts = array( $bases[ $rules['base'] ] );
		if ( $rules['courses'] ) {
			$n       = count( $rules['courses'] );
			$parts[] = sprintf(
				/* translators: %d: number of courses */
				_n( '%d course', '%d courses', $n, 'yalla-lms' ),
				$n
			);
		}
		if ( 'yes' === $rules['bought'] ) {
			$parts[] = __( 'bought before', 'yalla-lms' );
		} elseif ( 'no' === $rules['bought'] ) {
			$parts[] = __( 'never bought', 'yalla-lms' );
		}
		if ( $rules['joined'] ) {
			/* translators: %d: days */
			$parts[] = sprintf( _n( 'joined in the last %d day', 'joined in the last %d days', $rules['joined'], 'yalla-lms' ), $rules['joined'] );
		}
		if ( $rules['inactive'] ) {
			/* translators: %d: days */
			$parts[] = sprintf( _n( 'inactive for %d day', 'inactive for %d days', $rules['inactive'], 'yalla-lms' ), $rules['inactive'] );
		}
		if ( '' !== $rules['locale'] ) {
			$parts[] = $rules['locale'];
		}
		return implode( ' · ', $parts );
	}

	/** @return array<string, string> Base groups and their names. */
	public static function base_labels() {
		return array(
			'students'    => __( 'All students', 'yalla-lms' ),
			'everyone'    => __( 'Everyone with an account', 'yalla-lms' ),
			'customers'   => __( 'Customers', 'yalla-lms' ),
			'instructors' => __( 'Instructors', 'yalla-lms' ),
		);
	}
}
