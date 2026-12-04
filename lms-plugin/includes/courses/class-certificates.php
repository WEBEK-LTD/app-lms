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
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Certificates {

	const QUERY = 'yl_certificate';

	/** @var array|null The certificate the current page shows (found once, by the public lookup). */
	private static $current = null;

	/** The certificate the current page shows (templates/certificate/page.php). */
	public static function current() {
		return self::$current;
	}

	public function register() {
		add_action( 'init', array( $this, 'rewrites' ) );
		add_filter( 'query_vars', array( $this, 'query_vars' ) );
		add_filter( 'template_include', array( $this, 'template' ), 60 );
		add_action( 'yalla_lms_course_completed', array( $this, 'on_completed' ), 10, 2 );
		add_shortcode( 'yalla_verify_certificate', array( $this, 'verify_shortcode' ) );
		add_shortcode( 'yalla_certificate_verify', array( $this, 'verify_shortcode' ) );
		// Exams outside (or inside) courses: Exam › Issue a certificate when passed.
		add_action( 'yalla_lms_exam_result', array( $this, 'on_exam_result' ), 20 );
		add_action( 'yalla_lms_settings_saved', array( __CLASS__, 'verification_page_sync' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'verify_style_early' ) );
		( new Certificate_Builder() )->register();
	}

	/** The verify form's look: it sits on any theme's page, so it brings its own (the theme's colours when it has them). */
	const VERIFY_CSS = '.yl-verify{margin:24px 0;max-width:560px}.yl-verify label{display:block;font-weight:600;font-size:14px;margin-bottom:8px}.yl-verify div{display:flex;gap:8px}.yl-verify input{flex:1;min-width:0;height:48px;padding:0 16px;border-radius:var(--yl-radius,12px);border:1px solid var(--line,rgba(127,127,127,.35));background:var(--surface,transparent);color:inherit;font:inherit;direction:ltr;text-align:start}.yl-verify input:focus{outline:2px solid var(--brand,currentColor);outline-offset:1px}.yl-verify button{height:48px;padding:0 22px;border:0;border-radius:var(--yl-radius,12px);background:var(--ink,#111);color:var(--bg,#fff);font:inherit;font-weight:700;cursor:pointer}.yl-verify-ok,.yl-verify-bad{max-width:560px;padding:14px 16px;border-radius:12px;border:1px solid var(--line,rgba(127,127,127,.35))}.yl-verify-ok{border-color:#2e8b57}.yl-verify-bad{border-color:#c0392b}';

	/** Loads the verify form's look on a page that has the form. */
	public function verify_style_early() {
		$p = is_singular() ? get_post() : null;
		if ( $p && ( has_shortcode( $p->post_content, 'yalla_certificate_verify' ) || has_shortcode( $p->post_content, 'yalla_verify_certificate' ) ) ) {
			self::verify_style();
		}
	}

	/** Registers and prints the verify form's look once. */
	private static function verify_style() {
		if ( wp_style_is( 'yalla-verify', 'enqueued' ) ) {
			return;
		}
		wp_register_style( 'yalla-verify', false, array(), YALLA_LMS_VERSION );
		wp_enqueue_style( 'yalla-verify' );
		wp_add_inline_style( 'yalla-verify', self::VERIFY_CSS );
	}

	/**
	 * Settings › Certificate › Verification page: the chosen page gets the
	 * [yalla_certificate_verify] form when it doesn't have one yet.
	 *
	 * @param string $tab Settings tab saved.
	 */
	public static function verification_page_sync( $tab ) {
		if ( 'certificate' !== $tab ) {
			return;
		}
		$id = (int) yalla_lms()->settings()->get( 'certificate.verification_page', 0 );
		$p  = $id ? get_post( $id ) : null;
		if ( ! $p || 'page' !== $p->post_type ) {
			return;
		}
		if ( ! has_shortcode( $p->post_content, 'yalla_certificate_verify' ) && ! has_shortcode( $p->post_content, 'yalla_verify_certificate' ) ) {
			wp_update_post(
				array(
					'ID'           => $id,
					'post_content' => trim( $p->post_content . "\n\n[yalla_certificate_verify]" ),
				)
			);
		}
	}

	/** The verification page's address ('' when none is set). */
	public static function verify_url( $code = '' ) {
		$id = (int) yalla_lms()->settings()->get( 'certificate.verification_page', 0 );
		if ( ! $id || 'publish' !== get_post_status( $id ) ) {
			return '';
		}
		return '' !== $code ? add_query_arg( 'code', rawurlencode( $code ), get_permalink( $id ) ) : get_permalink( $id );
	}

	/** Is this certificate for an exam (not a course)? */
	public static function is_exam( $row ) {
		return ! empty( $row['exam_id'] ) || \YallaLMS\Exams\Exam::TYPE === get_post_type( (int) $row['course_id'] );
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
		return self::resolve_template( $c );
	}

	/**
	 * A template key that exists: a built-in one, "custom-{id}" (a template made in the
	 * certificate designer, or one the old builder made) or "design-{slug}" (a ready design).
	 * '' means the site default (Settings › Certificate › Default template).
	 *
	 * @param string $c Key.
	 * @return string
	 */
	public static function resolve_template( $c ) {
		$c = sanitize_key( (string) $c );
		if ( '' === $c ) {
			$c = sanitize_key( (string) yalla_lms()->settings()->get( 'certificate.default_template', 'Noir Landscape' ) );
		}
		$designer = class_exists( '\\Yalla\\CertDesigner\\Store' );
		if ( 'custombuilder' === $c ) {
			$d = $designer ? \Yalla\CertDesigner\Store::default_id() : (string) Certificate_Builder::default_id();
			$c = '' !== (string) $d ? 'custom-' . $d : 'noirlandscape';
		}
		if ( 0 === strpos( $c, 'custom-' ) || 0 === strpos( $c, 'design-' ) ) {
			if ( $designer ? null !== \Yalla\CertDesigner\Store::resolve( $c ) : ( 0 === strpos( $c, 'custom-' ) && Certificate_Builder::get( (int) substr( $c, 7 ) ) ) ) {
				return $c;
			}
		}
		return in_array( $c, array( 'noirlandscape', 'classicportrait', 'minimallandscape' ), true ) ? $c : 'noirlandscape';
	}

	/**
	 * Is a certificate drawn by the certificate designer (its template is "custom-{id}" or
	 * "design-{slug}" and the designer's renderer is loaded)?
	 *
	 * @param array|null $row Certificate.
	 * @return bool
	 */
	public static function designed( $row ) {
		$t = $row ? (string) $row['template'] : '';
		return ( 0 === strpos( $t, 'custom-' ) || 0 === strpos( $t, 'design-' ) )
			&& class_exists( '\\Yalla\\CertDesigner\\Render\\Renderer' )
			&& null !== \Yalla\CertDesigner\Render\Renderer::template( $t );
	}

	/**
	 * The designer's variables for a certificate (its host row, with this site's page address).
	 *
	 * @param array $row Certificate.
	 * @return array
	 */
	public static function design_vars( array $row ) {
		$issued = ( new Cert_Host() )->issued( (string) $row['code'] );
		$vars   = \Yalla\CertDesigner\Render\Renderer::vars( $issued ? $issued : array(), new Cert_Host() );
		if ( $issued && 'exam' !== $issued['kind'] ) {
			$s                  = yalla_lms()->settings();
			$vars['instructor'] = '' !== $vars['instructor'] ? $vars['instructor'] : trim( (string) $s->get( 'certificate.signer_a', '' ) );
		}
		$vars['verify_url'] = self::url( (string) $row['code'] );
		/**
		 * Variables of a certificate drawn by the certificate designer.
		 *
		 * @param array $vars Name => value.
		 * @param array $row  Certificate.
		 */
		return (array) apply_filters( 'yalla_lms_certificate_design_vars', $vars, $row );
	}

	/**
	 * Issues an exam's own certificate (once per student and exam). Stored with the
	 * exam's id in course_id and exam_id (post ids never clash), plus the attempt and score.
	 *
	 * @return array|null
	 */
	public static function issue_exam( $user_id, $exam_id, array $attempt ) {
		global $wpdb;
		$have = self::of( $user_id, $exam_id );
		if ( $have ) {
			return $have;
		}
		$s    = \YallaLMS\Exams\Exam::settings( $exam_id );
		$tpl  = self::resolve_template( (string) $s['cert_template'] );
		$u    = get_userdata( $user_id );
		$name = $u ? Builder_Rest::user_name( $u ) : '';
		for ( $i = 0; $i < 5; $i++ ) {
			$code = self::new_code( $exam_id );
			$ok   = $wpdb->insert( // phpcs:ignore WordPress.DB
				self::t(),
				array(
					'code'       => $code,
					'user_id'    => $user_id,
					'course_id'  => $exam_id,
					'exam_id'    => $exam_id,
					'attempt_id' => (int) $attempt['id'],
					'percent'    => (float) $attempt['percent'],
					'template'   => $tpl,
					'name'       => $name,
					'issued_at'  => gmdate( 'Y-m-d H:i:s' ),
				)
			);
			if ( $ok ) {
				$row = self::by_code( $code );
				do_action( 'yalla_lms_certificate_issued', $row );
				return $row;
			}
		}
		return null;
	}

	/** A passed exam with Issue a certificate when passed on. */
	public function on_exam_result( $a ) {
		if ( empty( $a['user_id'] ) || ! (int) $a['passed'] || 'graded' !== $a['status'] ) {
			return;
		}
		$s = \YallaLMS\Exams\Exam::settings( (int) $a['exam_id'] );
		if ( empty( $s['cert_on'] ) || self::of( (int) $a['user_id'], (int) $a['exam_id'] ) ) {
			return;
		}
		$row = self::issue_exam( (int) $a['user_id'], (int) $a['exam_id'], $a );
		if ( $row ) {
			self::announce( $row );
		}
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
				'{random}' => '',
			)
		);
		// The format is only the readable start: every code ends with a random part of 12
		// characters, so codes can't be guessed or counted through.
		return self::strong( $code );
	}

	/**
	 * A code with the random part (Yalla\CertDesigner\Codes when loaded).
	 *
	 * @param string $readable Readable start.
	 * @return string
	 */
	public static function strong( $readable ) {
		if ( class_exists( '\\Yalla\\CertDesigner\\Codes' ) ) {
			return \Yalla\CertDesigner\Codes::make( $readable );
		}
		$alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
		$bytes    = random_bytes( 12 );
		$tail     = '';
		for ( $i = 0; $i < 12; $i++ ) {
			$tail .= $alphabet[ ord( $bytes[ $i ] ) & 31 ];
		}
		$readable = rtrim( substr( trim( (string) preg_replace( '/-+/', '-', strtoupper( (string) preg_replace( '/[^A-Za-z0-9-]/', '', (string) $readable ) ) ), '-' ), 0, 27 ), '-' );
		return ( '' !== $readable ? $readable . '-' : '' ) . $tail;
	}

	/**
	 * A public lookup by code (certificate page, PDF, verify form): the whole code only,
	 * limited per visitor. An old code (before random parts) finds its certificate only
	 * while an administrator allows it; 'moved' is then set on the row.
	 *
	 * @param string $code Code as typed.
	 * @return array|null
	 */
	public static function find_public( $code ) {
		if ( class_exists( '\\Yalla\\CertDesigner\\Codes' ) ) {
			return \Yalla\CertDesigner\Codes::find( $code, array( __CLASS__, 'by_code' ) );
		}
		return null;
	}

	public function on_completed( $user_id, $course_id ) {
		$row = self::issue( $user_id, $course_id );
		if ( ! $row ) {
			return;
		}
		self::announce( $row );
	}

	/** WhatsApp first, then the email, for a new certificate. */
	public static function announce( array $row ) {
		$user_id   = (int) $row['user_id'];
		$course_id = (int) $row['course_id'];
		$s         = yalla_lms()->settings();
		$u         = get_userdata( $user_id );
		// Settings › Certificate › Send certificate on WhatsApp AND Settings › Notifications ›
		// WhatsApp › Certificate issued (and the student's mute choice): both have to be on.
		if ( $s->enabled( 'certificate.send_certificate_on_whatsapp' ) ) {
			/* translators: 1: course 2: link */
			\YallaLMS\Core\Notifier::whatsapp( $user_id, 'certificate_issued', sprintf( __( 'Congratulations! Your certificate for “%1$s” is ready: %2$s', 'yalla-lms' ), get_the_title( $course_id ), self::url( $row['code'] ) ) );
		}
		if ( $u && is_email( $u->user_email ) && $s->enabled( 'certificate.email_certificate_on_completion' ) && \YallaLMS\Core\Emails::on( 'student_emails_certificate_issued', $u->ID ) ) {
			\YallaLMS\Core\Mailer::send(
				$u->user_email,
				/* translators: %s: course */
				sprintf( __( 'Your certificate for “%s”', 'yalla-lms' ), get_the_title( $course_id ) ),
				/* translators: 1: name 2: course 3: link 4: code */
				sprintf( self::is_exam( $row ) ? __( "Congratulations %1\$s!\n\nYou passed “%2\$s”. Your certificate is ready:\n%3\$s\n\nCertificate ID: %4\$s. Anyone can check it at the same link.", 'yalla-lms' ) : __( "Congratulations %1\$s!\n\nYou completed “%2\$s”. Your certificate is ready:\n%3\$s\n\nCertificate ID: %4\$s. Anyone can check it at the same link.", 'yalla-lms' ), $u->first_name ? $u->first_name : $u->display_name, get_the_title( $course_id ), self::url( $row['code'] ), $row['code'] )
			);
		}
	}

	/* ------------------------------------------------------------------ pages */

	public function template( $template ) {
		$code = get_query_var( self::QUERY );
		if ( '' === (string) $code ) {
			return $template;
		}
		$row = self::find_public( $code );
		// An old code that still works (Yalla Admin › Certificates): to the certificate's new address.
		if ( $row && ! empty( $row['moved'] ) ) {
			wp_safe_redirect( add_query_arg( array_filter( array( 'pdf' => isset( $_GET['pdf'] ) ? 1 : null ) ), self::url( (string) $row['code'] ) ), 301 ); // phpcs:ignore WordPress.Security.NonceVerification -- a public certificate by code.
			exit;
		}
		self::$current = $row;
		// ?pdf=1: the PDF of a certificate drawn by the certificate designer.
		if ( $row && isset( $_GET['pdf'] ) && self::designed( $row ) ) { // phpcs:ignore WordPress.Security.NonceVerification -- a public certificate by code.
			$issued = ( new Cert_Host() )->issued( (string) $row['code'] );
			if ( $issued ) {
				\Yalla\CertDesigner\Render\Renderer::send_issued( $issued, self::design_vars( $row ), ! empty( $_GET['download'] ) ); // phpcs:ignore WordPress.Security.NonceVerification -- as above.
			}
			wp_die( esc_html__( 'The PDF couldn’t be made on this server.', 'yalla-lms' ), '', array( 'response' => 500 ) );
		}
		status_header( $row ? 200 : 404 );
		return YALLA_LMS_DIR . 'templates/certificate/page.php';
	}

	/** [yalla_verify_certificate]: a box that checks a certificate ID. */
	public function verify_shortcode() {
		self::verify_style(); // Shortcodes in page builders: printed in the footer.
		$code = isset( $_GET['code'] ) ? sanitize_text_field( wp_unslash( $_GET['code'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
		$here = get_permalink();
		$out  = '<form class="yl-verify" method="get"' . ( $here ? ' action="' . esc_url( $here ) . '"' : '' ) . '>' . UI::query_fields( $here ? $here : '', array( 'code' ) ) . '<label for="yl-vc">' . esc_html__( 'Certificate ID', 'yalla-lms' ) . '</label><div><input id="yl-vc" name="code" value="' . esc_attr( $code ) . '" placeholder="YL-2026-00001-7KQ4M9X2B8TZ" autocomplete="off" spellcheck="false"><button type="submit">' . esc_html__( 'Verify', 'yalla-lms' ) . '</button></div></form>';
		if ( '' !== $code ) {
			$row  = self::find_public( $code );
			$out .= $row
				? '<p class="yl-verify-ok">' . esc_html( sprintf( /* translators: 1: name 2: course 3: date */ __( 'Valid. Issued to %1$s for “%2$s” on %3$s.', 'yalla-lms' ), $row['name'], self::public_title( (int) $row['course_id'] ), wp_date( get_option( 'date_format' ), strtotime( $row['issued_at'] . ' UTC' ) ) ) ) . ' <a href="' . esc_url( self::url( $row['code'] ) ) . '">' . esc_html__( 'View certificate', 'yalla-lms' ) . '</a></p>'
				: '<p class="yl-verify-bad">' . esc_html__( 'No certificate has this ID. Check the characters and try again.', 'yalla-lms' ) . '</p>';
		}
		return $out;
	}

	/**
	 * A course or exam title for a public certificate: '' while the course or exam isn't published
	 * (a draft's or private course's name stays private).
	 *
	 * @param int $post_id Course or exam.
	 * @return string
	 */
	public static function public_title( $post_id ) {
		return 'publish' === get_post_status( (int) $post_id ) ? get_the_title( (int) $post_id ) : '';
	}

	/** Facts printed on the certificate. */
	public static function facts( $row ) {
		if ( self::is_exam( $row ) ) {
			$facts = array(
				__( 'Passed', 'yalla-lms' ) => wp_date( 'j F Y', strtotime( $row['issued_at'] . ' UTC' ) ),
				__( 'Score', 'yalla-lms' )  => ( isset( $row['percent'] ) && null !== $row['percent'] ? round( (float) $row['percent'] ) : '—' ) . '%',
			);
			/** This filter is documented below. */
			return apply_filters( 'yalla_lms_certificate_facts', $facts, $row );
		}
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
