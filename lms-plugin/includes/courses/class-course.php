<?php
/**
 * A course: its settings (stored in one meta array), instructors, prices
 * and the helpers templates need.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

defined( 'ABSPATH' ) || exit;

final class Course {

	const META = '_yl_course';

	/** Every course setting with its default. */
	public static function defaults() {
		return array(
			// General.
			'level'              => 'beginner',      // all | beginner | intermediate | expert.
			'public'             => false,           // No enrolment needed (free only).
			'qa'                 => true,
			// Content drip.
			'drip'               => 'none',          // none | date | days | sequential | prerequisites.
			// Enrolment.
			'max_students'       => 0,               // 0 = unlimited.
			'expiry_days'        => 0,               // 0 = lifetime.
			'enrol_start'        => '',              // Y-m-d H:i (site time) or ''.
			'enrol_end'          => '',
			'enrol_paused'       => false,
			// Pricing.
			'price_type'         => 'free',          // free | paid.
			'purchase'           => 'one_time',      // one_time | subscription | both | membership | all.
			'price'              => '',
			'sale_price'         => '',
			'wc_product_id'      => 0,
			'tax_single'         => true,
			'tax_subscription'   => true,
			// Media.
			'intro_video'        => array(),         // See Video::sanitize().
			// Overview (Additional step).
			'benefits'           => '',
			'audience'           => '',
			'duration_minutes'   => 0,
			'materials'          => '',
			'requirements'       => '',
			'prerequisites'      => array(),         // Course ids.
			'attachments'        => array(),         // Attachment ids.
			'certificate'        => '',              // '' = site default, 'none' = no certificate.
			// Schedule / coming soon.
			'coming_soon'        => false,
			'coming_soon_image'  => 0,
			'curriculum_preview' => false,
			// People.
			'instructors'        => array(),         // Co-instructor user ids (author excluded).
			'shares'             => array(),         // Marketplace: user id => share of the instructor part (admins set it).
			// Description editor used: classic | gutenberg | elementor.
			'editor'             => 'classic',
		);
	}

	/** Last-modified time as a real timestamp (drafts have no GMT date in WordPress). */
	public static function modified_ts( $post ) {
		$post = get_post( $post );
		if ( ! $post ) {
			return 0;
		}
		if ( '0000-00-00 00:00:00' !== $post->post_modified_gmt ) {
			return (int) strtotime( $post->post_modified_gmt . ' UTC' );
		}
		return (int) strtotime( get_gmt_from_date( $post->post_modified ) . ' UTC' );
	}

	public static function is_course( $id ) {
		return Post_Types::COURSE === get_post_type( $id );
	}

	public static function settings( $course_id ) {
		$saved = get_post_meta( $course_id, self::META, true );
		return array_merge( self::defaults(), is_array( $saved ) ? $saved : array() );
	}

	public static function get( $course_id, $key ) {
		$s = self::settings( $course_id );
		return isset( $s[ $key ] ) ? $s[ $key ] : null;
	}

	/**
	 * Validates and stores settings. Unknown keys are ignored.
	 *
	 * @return array|\WP_Error The stored settings.
	 */
	public static function save_settings( $course_id, array $input ) {
		$s   = self::settings( $course_id );
		$def = self::defaults();
		foreach ( $input as $k => $v ) {
			if ( ! array_key_exists( $k, $def ) ) {
				continue;
			}
			switch ( $k ) {
				case 'level':
					$s[ $k ] = in_array( $v, array( 'all', 'beginner', 'intermediate', 'expert' ), true ) ? $v : 'beginner';
					break;
				case 'drip':
					$s[ $k ] = in_array( $v, array( 'none', 'date', 'days', 'sequential', 'prerequisites' ), true ) ? $v : 'none';
					break;
				case 'price_type':
					$s[ $k ] = 'paid' === $v ? 'paid' : 'free';
					break;
				case 'purchase':
					$s[ $k ] = in_array( $v, array( 'one_time', 'subscription', 'both', 'membership', 'all' ), true ) ? $v : 'one_time';
					break;
				case 'editor':
					$s[ $k ] = in_array( $v, array( 'classic', 'gutenberg', 'elementor', 'yalla' ), true ) ? $v : 'classic';
					break;
				case 'price':
				case 'sale_price':
					$s[ $k ] = '' === $v || null === $v ? '' : (string) round( max( 0, (float) $v ), 2 );
					break;
				case 'max_students':
				case 'expiry_days':
				case 'duration_minutes':
				case 'wc_product_id':
				case 'coming_soon_image':
					$s[ $k ] = max( 0, (int) $v );
					break;
				case 'enrol_start':
				case 'enrol_end':
					$s[ $k ] = self::clean_datetime( $v );
					break;
				case 'prerequisites':
				case 'attachments':
				case 'instructors':
					$s[ $k ] = array_values( array_unique( array_filter( array_map( 'absint', (array) $v ) ) ) );
					break;
				case 'shares':
					// Money: only administrators change how a course's earnings are split.
					if ( current_user_can( 'manage_options' ) ) {
						$clean = array();
						foreach ( (array) $v as $uid => $pct ) {
							if ( absint( $uid ) && is_numeric( $pct ) && (float) $pct > 0 ) {
								$clean[ absint( $uid ) ] = round( min( 100, (float) $pct ), 2 );
							}
						}
						$s[ $k ] = $clean;
					}
					break;
				case 'intro_video':
					$s[ $k ] = Video::sanitize( (array) $v );
					break;
				case 'benefits':
				case 'audience':
				case 'materials':
				case 'requirements':
					$s[ $k ] = sanitize_textarea_field( (string) $v );
					break;
				case 'certificate':
					$s[ $k ] = sanitize_key( (string) $v );
					break;
				default:
					$s[ $k ] = (bool) $v;
			}
		}

		// Rules from the course builder.
		if ( $s['public'] ) {
			$s['price_type'] = 'free';
		}
		if ( 'paid' === $s['price_type'] ) {
			if ( '' === $s['price'] || (float) $s['price'] <= 0 ) {
				if ( ! (int) $s['wc_product_id'] ) {
					return new \WP_Error( 'price', __( 'A paid course needs a regular price above 0.', 'yalla-lms' ), array( 'field' => 'price' ) );
				}
			}
			// Checked whenever both prices are typed; a product linked by hand may leave them empty.
			if ( '' !== $s['sale_price'] && '' !== $s['price'] && (float) $s['sale_price'] >= (float) $s['price'] ) {
				return new \WP_Error( 'sale_price', __( 'The sale price has to be lower than the regular price.', 'yalla-lms' ), array( 'field' => 'sale_price' ) );
			}
		}
		if ( $s['enrol_start'] && $s['enrol_end'] && strtotime( $s['enrol_end'] ) <= strtotime( $s['enrol_start'] ) ) {
			return new \WP_Error( 'enrol_end', __( 'Enrolment has to close after it opens.', 'yalla-lms' ), array( 'field' => 'enrol_end' ) );
		}
		// Another editor chosen for the description: the course shows its own text again, not a Yalla Editor layout (which is kept).
		if ( 'yalla' !== $s['editor'] && function_exists( 'yalla_editor_is_built' ) && yalla_editor_is_built( $course_id ) ) {
			delete_post_meta( $course_id, '_yalla_editor' );
		}
		$author             = (int) get_post_field( 'post_author', $course_id );
		$s['instructors']   = array_values( array_diff( $s['instructors'], array( $author ) ) );
		$s['prerequisites'] = array_values( array_diff( $s['prerequisites'], array( (int) $course_id ) ) );

		update_post_meta( $course_id, self::META, $s );
		// Flat copies used for sorting and filtering in queries.
		update_post_meta( $course_id, '_yl_price', 'paid' === $s['price_type'] ? (float) ( '' !== $s['sale_price'] ? $s['sale_price'] : $s['price'] ) : 0 );
		update_post_meta( $course_id, '_yl_level', $s['level'] );
		// One row per co-instructor so "courses I teach" can be queried.
		delete_post_meta( $course_id, '_yl_instructor' );
		foreach ( $s['instructors'] as $uid ) {
			add_post_meta( $course_id, '_yl_instructor', (int) $uid );
		}
		/**
		 * Fires after a course's settings are saved.
		 *
		 * @param int   $course_id Course.
		 * @param array $settings  Stored settings.
		 */
		do_action( 'yalla_lms_course_settings_saved', $course_id, $s );
		return $s;
	}

	private static function clean_datetime( $v ) {
		$v = trim( (string) $v );
		if ( '' === $v ) {
			return '';
		}
		$t = strtotime( str_replace( 'T', ' ', $v ) );
		return $t ? gmdate( 'Y-m-d H:i', $t ) : '';
	}

	/* ------------------------------------------------------------------ people */

	/** Co-instructors (not the author). */
	public static function instructors( $course_id ) {
		return array_map( 'intval', (array) self::get( $course_id, 'instructors' ) );
	}

	/** Author first, then co-instructors. */
	public static function team( $course_id ) {
		$author = (int) get_post_field( 'post_author', $course_id );
		return array_values( array_unique( array_merge( array( $author ), self::instructors( $course_id ) ) ) );
	}

	/** Course ids a user may manage: all for admins, own + co-taught for instructors. */
	public static function ids_for( $user_id, array $statuses ) {
		$base = array(
			'post_type'      => Post_Types::COURSE,
			'post_status'    => $statuses,
			'posts_per_page' => -1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
		);
		if ( user_can( $user_id, 'edit_others_yl_courses' ) ) {
			return null; // No restriction.
		}
		$own = get_posts( $base + array( 'author' => $user_id ) );
		$co  = get_posts(
			$base + array(
				'meta_key'   => '_yl_instructor', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- an instructor's own courses.
				'meta_value' => $user_id, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			)
		); // phpcs:ignore WordPress.DB.SlowDBQuery
		return array_values( array_unique( array_merge( $own, $co ) ) );
	}

	public static function can_edit( $course_id, $user_id = 0 ) {
		$user_id = $user_id ? $user_id : get_current_user_id();
		return $course_id && user_can( $user_id, 'edit_post', $course_id );
	}

	/* ------------------------------------------------------------------ prices */

	public static function is_free( $course_id ) {
		return 'paid' !== self::get( $course_id, 'price_type' );
	}

	/** Current price (sale price when set), as a float. 0 for free courses. */
	public static function price( $course_id ) {
		$s = self::settings( $course_id );
		if ( 'paid' !== $s['price_type'] ) {
			return 0.0;
		}
		return (float) ( '' !== $s['sale_price'] ? $s['sale_price'] : $s['price'] );
	}

	/* ------------------------------------------------------------- statistics */

	public static function student_count( $course_id ) {
		global $wpdb;
		$t = \YallaLMS\Core\Installer::table( 'enrolments' );
		return (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$t} WHERE course_id = %d AND status IN ('active','completed')", $course_id ) ); // phpcs:ignore WordPress.DB
	}

	/** Seats left, or null when unlimited. */
	public static function seats_left( $course_id ) {
		$max = (int) self::get( $course_id, 'max_students' );
		return $max ? max( 0, $max - self::student_count( $course_id ) ) : null;
	}

	/**
	 * Is enrolment open right now? Returns true or a WP_Error that explains why not.
	 *
	 * @return true|\WP_Error
	 */
	public static function enrolment_open( $course_id ) {
		$s   = self::settings( $course_id );
		$now = current_time( 'timestamp' ); // phpcs:ignore WordPress.DateTime.CurrentTimeTimestamp.Requested -- compared with site-time settings.
		if ( 'publish' !== get_post_status( $course_id ) ) {
			return new \WP_Error( 'not_published', __( 'This course isn’t open yet.', 'yalla-lms' ) );
		}
		if ( $s['enrol_paused'] ) {
			return new \WP_Error( 'paused', __( 'Enrolment in this course is paused right now.', 'yalla-lms' ) );
		}
		if ( $s['enrol_start'] && strtotime( $s['enrol_start'] ) > $now ) {
			/* translators: %s: date */
			return new \WP_Error( 'not_started', sprintf( __( 'Enrolment opens on %s.', 'yalla-lms' ), wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), strtotime( $s['enrol_start'] ) - (int) ( get_option( 'gmt_offset' ) * HOUR_IN_SECONDS ) ) ) );
		}
		if ( $s['enrol_end'] && strtotime( $s['enrol_end'] ) < $now ) {
			return new \WP_Error( 'closed', __( 'Enrolment in this course has closed.', 'yalla-lms' ) );
		}
		if ( 0 === self::seats_left( $course_id ) ) {
			return new \WP_Error( 'full', __( 'This course is full.', 'yalla-lms' ) );
		}
		return true;
	}

	/** Settings › Course › Content Summary: show lesson, exam and length counts on course pages. */
	public static function show_summary() {
		return yalla_lms()->settings()->enabled( 'course.content_summary' );
	}

	/** Settings › Certificate › Show Certificate Section on Course Page, for a course that gives one. */
	public static function show_certificate( $course_id ) {
		return yalla_lms()->settings()->enabled( 'certificate.show_certificate_section_on_course_page' ) && '' !== Certificates::template_for( $course_id );
	}

	/** Lines of a "one per line" field. */
	public static function lines( $course_id, $key ) {
		return array_values( array_filter( array_map( 'trim', explode( "\n", (string) self::get( $course_id, $key ) ) ) ) );
	}
}
