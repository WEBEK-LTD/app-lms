<?php
/**
 * Student dashboard: /dashboard/ and /dashboard/{section}/.
 *
 * Sections: home, courses, wishlist, reviews, assignments, qa, certificates,
 * orders, calendar, settings. Instructors also see links into Yalla Admin.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use WP_Error;
use WP_REST_Request;
use YallaLMS\Auth\Phone;
use YallaLMS\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Dashboard {

	const OPTION_PAGE = 'yalla_lms_dashboard_page_id';
	const QUERY       = 'yl_tab';
	const NS          = 'yalla-lms/v1';
	const TABS        = array( 'home', 'courses', 'wishlist', 'reviews', 'assignments', 'exams', 'qa', 'certificates', 'orders', 'calendar', 'notifications', 'membership', 'earnings', 'settings' );

	public function register() {
		add_action( 'init', array( $this, 'ensure_page' ), 5 );
		add_action( 'init', array( $this, 'rewrites' ) );
		add_filter( 'query_vars', array( $this, 'query_vars' ) );
		add_filter( 'template_include', array( $this, 'template' ), 70 );
		add_action( 'template_redirect', array( $this, 'require_login' ), 4 );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_shortcode( 'yalla_dashboard', '__return_empty_string' );
	}

	/** Settings › General › Dashboard Page, else the page Yalla LMS created. */
	public static function page_id() {
		$chosen = (int) yalla_lms()->settings()->get( 'general.dashboard_page', 0 );
		if ( $chosen && 'page' === get_post_type( $chosen ) && 'publish' === get_post_status( $chosen ) ) {
			return $chosen;
		}
		return (int) get_option( self::OPTION_PAGE, 0 );
	}

	public static function url( $tab = '' ) {
		$id   = self::page_id();
		$base = $id ? get_permalink( $id ) : home_url( '/dashboard/' );
		if ( ! $tab || 'home' === $tab ) {
			return $base;
		}
		return Post_Types::pretty_links() ? trailingslashit( $base ) . user_trailingslashit( $tab ) : add_query_arg( self::QUERY, $tab, $base );
	}

	public function ensure_page() {
		$id = self::page_id();
		if ( $id && 'publish' === get_post_status( $id ) ) {
			return;
		}
		$found = get_page_by_path( 'dashboard' );
		if ( $found && 'publish' === $found->post_status ) {
			update_option( self::OPTION_PAGE, $found->ID );
			return;
		}
		$id = wp_insert_post(
			array(
				'post_type'    => 'page',
				'post_status'  => 'publish',
				'post_title'   => __( 'Dashboard', 'yalla-lms' ),
				'post_name'    => 'dashboard',
				'post_content' => '[yalla_dashboard]',
			)
		);
		if ( $id && ! is_wp_error( $id ) ) {
			update_option( self::OPTION_PAGE, $id );
		}
	}

	public function rewrites() {
		$id = self::page_id();
		if ( ! $id ) {
			return; // Added once the page exists (the rewrite check flushes then).
		}
		$slug = get_page_uri( $id );
		// Any section name: tab() keeps the known ones (the built-in sections and those added with yalla_lms_dashboard_extra_tabs).
		add_rewrite_rule( '^' . preg_quote( $slug, '#' ) . '/([a-z0-9-]{1,40})/?$', 'index.php?page_id=' . $id . '&' . self::QUERY . '=$matches[1]', 'top' );
	}

	public function query_vars( $v ) {
		$v[] = self::QUERY;
		return $v;
	}

	private static function is_dashboard() {
		return self::page_id() && is_page( self::page_id() );
	}

	public function require_login() {
		if ( self::is_dashboard() && ! is_user_logged_in() ) {
			wp_safe_redirect( wp_login_url( self::url( (string) get_query_var( self::QUERY ) ) ) );
			exit;
		}
	}

	public function template( $template ) {
		return self::is_dashboard() ? YALLA_LMS_DIR . 'templates/dashboard/page.php' : $template;
	}

	public static function tab() {
		$t = (string) get_query_var( self::QUERY );
		if ( isset( self::extra_tabs()[ $t ] ) ) {
			return $t;
		}
		return in_array( $t, self::TABS, true ) && self::tab_on( $t ) ? $t : 'home';
	}

	/**
	 * Sections that a theme or plugin adds to the dashboard menu (for example
	 * the Yalla Academy look's "Practice exams"): key => label, icon, render.
	 *
	 * @return array<string,array{label:string,icon:string,render:callable}>
	 */
	public static function extra_tabs() {
		/**
		 * Extra dashboard sections, shown after the student's own sections.
		 *
		 * @param array $tabs key (lowercase letters, digits and hyphens) => array( 'label' => string, 'icon' => icon name (optional), 'render' => callable that prints the section ).
		 */
		$raw = (array) apply_filters( 'yalla_lms_dashboard_extra_tabs', array() );
		$out = array();
		foreach ( $raw as $key => $t ) {
			$key = (string) $key;
			if ( ! preg_match( '/^[a-z0-9-]{1,40}$/', $key ) || in_array( $key, self::TABS, true ) || ! is_array( $t ) || empty( $t['label'] ) || empty( $t['render'] ) || ! is_callable( $t['render'] ) ) {
				continue;
			}
			$out[ $key ] = array(
				'label'  => (string) $t['label'],
				'icon'   => ! empty( $t['icon'] ) ? sanitize_key( (string) $t['icon'] ) : 'file-text',
				'render' => $t['render'],
			);
		}
		return $out;
	}

	/** Orders and certificates follow Settings › Account Pages › Account Sections. */
	public static function tab_on( $tab ) {
		$map = array(
			'orders'       => 'orders_and_invoices',
			'certificates' => 'certificates',
		);
		if ( 'notifications' === $tab ) {
			return \YallaLMS\Notifications\Center::onsite_on();
		}
		// Earnings: instructors, with Settings › General › Enable Marketplace on.
		if ( 'earnings' === $tab ) {
			return \YallaLMS\Payments\Marketplace::enabled() && current_user_can( 'teach_yalla_lms' );
		}
		// Membership: once there is a plan, or the student has (had) a membership.
		if ( 'membership' === $tab ) {
			return (bool) \YallaLMS\Payments\Memberships::plans() || ( get_current_user_id() && \YallaLMS\Payments\Memberships::of_user( get_current_user_id() ) );
		}
		return ! isset( $map[ $tab ] ) || \YallaLMS\Auth\Account::section( $map[ $tab ] );
	}

	/* ------------------------------------------------------------------ data */

	/** Course cards for a user: id, title, url, image, progress, next item, status. */
	public static function course_cards( $user_id, $filter = 'all' ) {
		$out = array();
		foreach ( Enrolments::courses_of( $user_id, $filter ) as $cid ) {
			if ( ! get_post( $cid ) ) {
				continue;
			}
			$row  = Enrolments::get( $user_id, $cid );
			$next = null;
			$map  = Enrolments::progress_map( $user_id, $cid );
			foreach ( Curriculum::items( $cid ) as $i ) {
				if ( empty( $map[ $i['type'] . ':' . $i['id'] ] ) || 'completed' !== $map[ $i['type'] . ':' . $i['id'] ] ) {
					$next = $i;
					break;
				}
			}
			$out[] = array(
				'id'       => $cid,
				'title'    => get_the_title( $cid ),
				'url'      => get_permalink( $cid ),
				'resume'   => Learning::resume_url( $user_id, $cid ),
				'image'    => (string) get_the_post_thumbnail_url( $cid, 'medium_large' ),
				'progress' => (int) $row['progress'],
				'status'   => $row['status'],
				'next'     => $next,
				'expires'  => $row['expires_at'],
				'activity' => $row['last_activity'],
			);
		}
		return $out;
	}

	/** Upcoming dated things: assignment deadlines and drip unlocks (next 60 days). */
	public static function upcoming( $user_id, $limit = 8 ) {
		$items = array();
		$until = time() + 60 * DAY_IN_SECONDS;
		foreach ( Enrolments::courses_of( $user_id, 'active' ) as $cid ) {
			foreach ( Curriculum::items( $cid ) as $i ) {
				if ( 'assignment' === $i['type'] ) {
					$st = Assignments::state( $user_id, $i['id'] );
					if ( $st['deadline'] && $st['deadline'] > time() && $st['deadline'] < $until && in_array( $st['state'], array( 'new', 'started' ), true ) ) {
						$items[] = array(
							'at'     => $st['deadline'],
							'kind'   => 'due',
							'title'  => $i['title'],
							'course' => get_the_title( $cid ),
							'url'    => $i['url'],
						);
					}
				}
				$lock = Enrolments::unlocked( $user_id, $cid, $i['type'], $i['id'] );
				if ( is_wp_error( $lock ) ) {
					$data = $lock->get_error_data();
					if ( is_array( $data ) && ! empty( $data['at'] ) && $data['at'] < $until ) {
						$items[] = array(
							'at'     => (int) $data['at'],
							'kind'   => 'unlock',
							'title'  => $i['title'],
							'course' => get_the_title( $cid ),
							'url'    => get_permalink( $cid ),
						);
					}
				}
			}
		}
		usort(
			$items,
			function ( $a, $b ) {
				return $a['at'] - $b['at'];
			}
		);
		return array_slice( $items, 0, $limit );
	}

	public static function my_submissions( $user_id, $limit = 20 ) {
		global $wpdb;
		return (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . Installer::table( 'submissions' ) . " WHERE user_id = %d AND status IN ('submitted','graded') ORDER BY COALESCE(graded_at, submitted_at) DESC LIMIT %d", $user_id, $limit ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	public static function my_questions( $user_id ) {
		$out = array();
		foreach ( Enrolments::courses_of( $user_id ) as $cid ) {
			foreach ( Community::threads( $cid, 0, $user_id ) as $t ) {
				$t['course'] = $cid;
				$out[]       = $t;
			}
		}
		usort(
			$out,
			function ( $a, $b ) {
				return $b['id'] - $a['id'];
			}
		);
		return $out;
	}

	public static function orders( $user_id ) {
		if ( function_exists( 'wc_get_orders' ) ) {
			return wc_get_orders(
				array(
					'customer_id' => $user_id,
					'limit'       => 30,
					'orderby'     => 'date',
					'order'       => 'DESC',
				)
			);
		}
		/**
		 * Orders from the built-in checkout.
		 *
		 * @param array $orders  Empty by default.
		 * @param int   $user_id Student.
		 */
		return (array) apply_filters( 'yalla_lms_user_orders', array(), $user_id );
	}

	/* ------------------------------------------------------------------ REST */

	public function routes() {
		$in = function () {
			return is_user_logged_in();
		};
		register_rest_route(
			self::NS,
			'/account/profile',
			array(
				'methods'             => 'POST',
				'permission_callback' => $in,
				'callback'            => array( $this, 'save_profile' ),
			)
		);
		register_rest_route(
			self::NS,
			'/account/password',
			array(
				'methods'             => 'POST',
				'permission_callback' => $in,
				'callback'            => array( $this, 'save_password' ),
			)
		);
		register_rest_route(
			self::NS,
			'/account/device',
			array(
				'methods'             => 'POST',
				'permission_callback' => $in,
				'callback'            => function ( WP_REST_Request $r ) {
					$devices = yalla_lms()->protection() ? yalla_lms()->protection()->devices() : null;
					if ( ! $devices ) {
						return new WP_Error( 'off', __( 'Device management is off.', 'yalla-lms' ), array( 'status' => 400 ) );
					}
					$ok = $devices->sign_out( get_current_user_id(), (int) $r->get_param( 'id' ), 'self' );
					return array( 'ok' => (bool) $ok );
				},
			)
		);
	}

	public function save_profile( WP_REST_Request $r ) {
		$uid   = get_current_user_id();
		$first = sanitize_text_field( (string) $r->get_param( 'first_name' ) );
		$last  = sanitize_text_field( (string) $r->get_param( 'last_name' ) );
		if ( '' === $first ) {
			return new WP_Error(
				'first_name',
				__( 'Enter your first name.', 'yalla-lms' ),
				array(
					'status' => 400,
					'field'  => 'first_name',
				)
			);
		}
		$data = array(
			'ID'           => $uid,
			'first_name'   => $first,
			'last_name'    => $last,
			'display_name' => trim( $first . ' ' . $last ),
			'description'  => sanitize_textarea_field( (string) $r->get_param( 'bio' ) ),
		);
		// Email and phone change only through a code (Settings › Account Pages), see Auth\Account.
		$res = wp_update_user( $data );
		if ( is_wp_error( $res ) ) {
			$res->add_data( array( 'status' => 400 ) );
			return $res;
		}
		if ( null !== $r->get_param( 'timezone' ) ) {
			update_user_meta( $uid, 'yalla_timezone', sanitize_text_field( (string) $r->get_param( 'timezone' ) ) );
		}
		foreach ( array(
			'country'    => 'yalla_country',
			'city'       => 'yalla_city',
			'birth_date' => 'yalla_birth_date',
			'job_title'  => 'yalla_job_title',
		) as $param => $meta ) {
			if ( null === $r->get_param( $param ) ) {
				continue;
			}
			$val = substr( sanitize_text_field( (string) $r->get_param( $param ) ), 0, 120 );
			if ( 'country' === $param && ! isset( Phone::COUNTRIES[ strtoupper( $val ) ] ) ) {
				$val = '';
			}
			if ( 'birth_date' === $param && ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $val ) ) {
				$val = '';
			}
			update_user_meta( $uid, $meta, 'country' === $param ? strtoupper( $val ) : $val );
		}
		return array(
			'ok'      => true,
			'message' => __( 'Profile saved.', 'yalla-lms' ),
		);
	}

	public function save_password( WP_REST_Request $r ) {
		$uid     = get_current_user_id();
		$user    = get_userdata( $uid );
		$current = (string) $r->get_param( 'current' );
		$new     = (string) $r->get_param( 'password' );
		$has     = ! get_user_meta( $uid, 'yalla_no_password', true );
		if ( $has && ! wp_check_password( $current, $user->user_pass, $uid ) ) {
			return new WP_Error(
				'current',
				__( 'Your current password isn’t right.', 'yalla-lms' ),
				array(
					'status' => 400,
					'field'  => 'current',
				)
			);
		}
		if ( strlen( $new ) < 8 ) {
			return new WP_Error(
				'password',
				__( 'Use at least 8 characters.', 'yalla-lms' ),
				array(
					'status' => 400,
					'field'  => 'password',
				)
			);
		}
		wp_set_password( $new, $uid );
		delete_user_meta( $uid, 'yalla_no_password' );
		// wp_set_password signs the user out everywhere: sign this browser back in.
		wp_set_current_user( $uid );
		wp_set_auth_cookie( $uid, true, is_ssl() );
		return array(
			'ok'      => true,
			'message' => __( 'Password changed. Other devices were signed out.', 'yalla-lms' ),
		);
	}

	/** Phone shown in settings (masked) and whether it's verified. */
	public static function phone_info( $user_id ) {
		$p = (string) get_user_meta( $user_id, Phone::META, true );
		return array(
			'phone'    => '' !== $p ? '+' . $p : '',
			'verified' => (bool) get_user_meta( $user_id, 'yalla_phone_verified', true ),
		);
	}
}
