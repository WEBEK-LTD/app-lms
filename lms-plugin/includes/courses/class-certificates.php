<?php
/**
 * Certificates: issued when a course is completed, shown at
 * /certificate/{code}/ where anyone can verify them, and listed in the
 * student dashboard.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use YallaLMS\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Certificates {

	const QUERY = 'yl_certificate';

	public function register() {
		add_action( 'init', array( $this, 'rewrites' ) );
		add_filter( 'query_vars', array( $this, 'query_vars' ) );
		add_filter( 'template_include', array( $this, 'template' ), 60 );
		add_action( 'yalla_lms_course_completed', array( $this, 'on_completed' ), 10, 2 );
		add_shortcode( 'yalla_verify_certificate', array( $this, 'verify_shortcode' ) );
	}

	private static function t() {
		return Installer::table( 'certificates' );
	}

	public function rewrites() {
		add_rewrite_rule( '^certificate/([A-Za-z0-9-]+)/?$', 'index.php?' . self::QUERY . '=$matches[1]', 'top' );
	}

	public function query_vars( $v ) {
		$v[] = self::QUERY;
		return $v;
	}

	public static function url( $code ) {
		if ( ! Post_Types::pretty_links() ) {
			return add_query_arg( self::QUERY, rawurlencode( $code ), home_url( '/' ) );
		}
		return home_url( user_trailingslashit( 'certificate/' . rawurlencode( $code ) ) );
	}

	/* ------------------------------------------------------------------ data */

	public static function by_code( $code ) {
		global $wpdb;
		return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE code = %s', strtoupper( trim( (string) $code ) ) ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	public static function for_user( $user_id ) {
		global $wpdb;
		return (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE user_id = %d ORDER BY issued_at DESC', $user_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	public static function of( $user_id, $course_id ) {
		global $wpdb;
		return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE user_id = %d AND course_id = %d', $user_id, $course_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	/** Template key for a course ('' = none). */
	public static function template_for( $course_id ) {
		$c = (string) Course::get( $course_id, 'certificate' );
		if ( 'none' === $c ) {
			return '';
		}
		if ( '' === $c ) {
			$c = sanitize_key( (string) yalla_lms()->settings()->get( 'certificate.default_template', 'Noir Landscape' ) );
		}
		return in_array( $c, array( 'noirlandscape', 'classicportrait', 'minimallandscape' ), true ) ? $c : 'noirlandscape';
	}

	/**
	 * Issues the certificate (once per student and course).
	 *
	 * @return array|null The certificate, or null when the course has none.
	 */
	public static function issue( $user_id, $course_id ) {
		global $wpdb;
		$have = self::of( $user_id, $course_id );
		if ( $have ) {
			return $have;
		}
		$tpl = self::template_for( $course_id );
		if ( ! $tpl ) {
			return null;
		}
		$u    = get_userdata( $user_id );
		$name = $u ? Builder_Rest::user_name( $u ) : '';
		for ( $i = 0; $i < 5; $i++ ) {
			$code = self::new_code( $course_id );
			$ok   = $wpdb->insert( // phpcs:ignore WordPress.DB
				self::t(),
				array(
					'code'      => $code,
					'user_id'   => $user_id,
					'course_id' => $course_id,
					'template'  => $tpl,
					'name'      => $name,
					'issued_at' => gmdate( 'Y-m-d H:i:s' ),
				)
			);
			if ( $ok ) {
				$row = self::by_code( $code );
				/**
				 * Fires when a certificate is issued.
				 *
				 * @param array $row Certificate.
				 */
				do_action( 'yalla_lms_certificate_issued', $row );
				return $row;
			}
		}
		return null;
	}

	/** Code from Settings › Certificate › ID format: {year} {number} {course} {random}. */
	private static function new_code( $course_id ) {
		$fmt = (string) yalla_lms()->settings()->get( 'certificate.certificate_id_format', 'YL-{year}-{number}' );
		$fmt = '' !== trim( $fmt ) ? $fmt : 'YL-{year}-{number}';
		$n   = (int) get_option( 'yalla_lms_cert_counter', 0 ) + 1;
		update_option( 'yalla_lms_cert_counter', $n, false );
		$code = strtr(
			$fmt,
			array(
				'{year}'   => gmdate( 'Y' ),
				'{number}' => str_pad( (string) $n, 5, '0', STR_PAD_LEFT ),
				'{course}' => (string) (int) $course_id,
				'{random}' => strtoupper( wp_generate_password( 4, false ) ),
			)
		);
		$code = strtoupper( preg_replace( '/[^A-Za-z0-9-]/', '', $code ) );
		// Without {number} or {random} codes would repeat: add a short tail.
		if ( false === strpos( $fmt, '{number}' ) && false === strpos( $fmt, '{random}' ) ) {
			$code .= '-' . strtoupper( wp_generate_password( 4, false ) );
		}
		return $code;
	}

	public function on_completed( $user_id, $course_id ) {
		$row = self::issue( $user_id, $course_id );
		if ( ! $row ) {
			return;
		}
		$s = yalla_lms()->settings();
		$u = get_userdata( $user_id );
		// WhatsApp first, then the email.
		// Settings › Notifications › WhatsApp › Certificate issued (the student's mute choice too).
		/* translators: 1: course 2: link */
		\YallaLMS\Core\Notifier::whatsapp( $user_id, 'certificate_issued', sprintf( __( 'Congratulations! Your certificate for “%1$s” is ready: %2$s', 'yalla-lms' ), get_the_title( $course_id ), self::url( $row['code'] ) ) );
		if ( $u && is_email( $u->user_email ) && $s->enabled( 'certificate.email_certificate_on_completion' ) && \YallaLMS\Core\Emails::on( 'student_emails_certificate_issued', $u->ID ) ) {
			\YallaLMS\Core\Mailer::send(
				$u->user_email,
				/* translators: %s: course */
				sprintf( __( 'Your certificate for “%s”', 'yalla-lms' ), get_the_title( $course_id ) ),
				/* translators: 1: name 2: course 3: link 4: code */
				sprintf( __( "Congratulations %1\$s!\n\nYou completed “%2\$s”. Your certificate is ready:\n%3\$s\n\nCertificate ID: %4\$s. Anyone can check it at the same link.", 'yalla-lms' ), $u->first_name ? $u->first_name : $u->display_name, get_the_title( $course_id ), self::url( $row['code'] ), $row['code'] )
			);
		}
	}

	/* ------------------------------------------------------------------ pages */

	public function template( $template ) {
		$code = get_query_var( self::QUERY );
		if ( '' === (string) $code ) {
			return $template;
		}
		status_header( self::by_code( $code ) ? 200 : 404 );
		return YALLA_LMS_DIR . 'templates/certificate/page.php';
	}

	/** [yalla_verify_certificate]: a box that checks a certificate ID. */
	public function verify_shortcode() {
		$code = isset( $_GET['code'] ) ? sanitize_text_field( wp_unslash( $_GET['code'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
		$out  = '<form class="yl-verify" method="get"><label for="yl-vc">' . esc_html__( 'Certificate ID', 'yalla-lms' ) . '</label><div><input id="yl-vc" name="code" value="' . esc_attr( $code ) . '" placeholder="YL-2026-00001" autocomplete="off" spellcheck="false"><button type="submit">' . esc_html__( 'Verify', 'yalla-lms' ) . '</button></div></form>';
		if ( '' !== $code ) {
			$row  = self::by_code( $code );
			$out .= $row
				? '<p class="yl-verify-ok">' . esc_html( sprintf( /* translators: 1: name 2: course 3: date */ __( 'Valid. Issued to %1$s for “%2$s” on %3$s.', 'yalla-lms' ), $row['name'], get_the_title( (int) $row['course_id'] ), wp_date( get_option( 'date_format' ), strtotime( $row['issued_at'] . ' UTC' ) ) ) ) . ' <a href="' . esc_url( self::url( $row['code'] ) ) . '">' . esc_html__( 'View certificate', 'yalla-lms' ) . '</a></p>'
				: '<p class="yl-verify-bad">' . esc_html__( 'No certificate has this ID. Check the characters and try again.', 'yalla-lms' ) . '</p>';
		}
		return $out;
	}

	/** Facts printed on the certificate. */
	public static function facts( $row ) {
		$course = (int) $row['course_id'];
		$s      = Course::settings( $course );
		$stats  = Curriculum::stats( $course );
		$secs   = $s['duration_minutes'] ? $s['duration_minutes'] * 60 : $stats['runtime'];
		$facts  = array(
			__( 'Completed', 'yalla-lms' ) => wp_date( 'j F Y', strtotime( $row['issued_at'] . ' UTC' ) ),
		);
		if ( $secs ) {
			$h = intdiv( $secs, 3600 );
			$m = intdiv( $secs % 3600, 60 );
			/* translators: 1: hours 2: minutes */
			$facts[ __( 'Learning time', 'yalla-lms' ) ] = $h ? sprintf( __( '%1$d h %2$d min', 'yalla-lms' ), $h, $m ) : sprintf( __( '%d min', 'yalla-lms' ), max( 1, $m ) );
		}
		if ( $stats['assignments'] ) {
			global $wpdb;
			$done = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(DISTINCT assignment_id) FROM ' . Installer::table( 'submissions' ) . " WHERE user_id = %d AND course_id = %d AND status = 'graded' AND passed = 1", $row['user_id'], $course ) ); // phpcs:ignore WordPress.DB
			/* translators: 1: done 2: total */
			$facts[ __( 'Assignments', 'yalla-lms' ) ] = sprintf( __( '%1$d of %2$d passed', 'yalla-lms' ), $done, $stats['assignments'] );
		}
		/**
		 * More facts (the exam engine adds the final grade).
		 *
		 * @param array $facts Label => value.
		 * @param array $row   Certificate.
		 */
		return apply_filters( 'yalla_lms_certificate_facts', $facts, $row );
	}
}
