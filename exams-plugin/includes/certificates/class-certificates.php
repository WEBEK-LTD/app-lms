<?php
/**
 * Exam certificates: issued when a signed-in student reaches the exam's
 * certificate score, kept in the certificates table Yalla LMS shares, with
 * a PDF made on this site, a public page per code, a verification
 * shortcode and staff tools (list, preview, issue again, delete).
 *
 * With Yalla LMS active, codes and templates follow its certificate
 * settings and its notifications run; on its own this plugin keeps the
 * codes and pages itself.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Certificates;

use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\Installer;
use YallaExams\Core\Lms;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Models\Attempt;
use YallaExams\Models\Exam;
use YallaExams\Results\Results;

defined( 'ABSPATH' ) || exit;

final class Certificates {

	const QUERY = 'ye_certificate';

	public function register() {
		add_action( 'yalla_exams_result', array( $this, 'on_result' ), 10 );
		add_filter( 'yalla_exams_certificate_of', array( $this, 'filter_of' ), 10, 3 );
		add_filter( 'yalla_exams_certificate_url', array( $this, 'filter_url' ), 10, 2 );
		add_action( 'template_redirect', array( $this, 'serve' ), 5 );
		add_action( 'init', array( $this, 'shortcodes' ), 20 );
		add_action( 'admin_post_yalla_exams_cert_delete', array( $this, 'handle_delete' ) );
		add_action( 'admin_post_yalla_exams_cert_issue', array( $this, 'handle_issue' ) );
		add_action( 'admin_post_yalla_exams_cert_preview', array( $this, 'handle_preview' ) );
		add_action( 'admin_post_yalla_exams_cert_pdf', array( $this, 'handle_pdf' ) );
		add_filter( 'yalla_exams_exam_settings', array( $this, 'designer_choices' ), 20 );
	}

	/* -------------------------------------------------------- the designer */

	/** Is the certificate designer's renderer loaded? */
	public static function designer() {
		return class_exists( '\\Yalla\\CertDesigner\\Store' ) && method_exists( '\\Yalla\\CertDesigner\\Render\\Renderer', 'page' );
	}

	/**
	 * The designer template a certificate is drawn with ('' = the built-in design): the row's own
	 * ("custom-{id}" / "design-{slug}"), else the exam's choice, else the designer's default template.
	 *
	 * @param array $row Certificate.
	 * @return string
	 */
	public static function design_ref( array $row ) {
		if ( ! self::designer() ) {
			return '';
		}
		$s    = Exam::settings( (int) ( $row['exam_id'] ? $row['exam_id'] : $row['course_id'] ) );
		$refs = array( (string) ( $row['template'] ?? '' ), (string) ( $s['cert_template'] ?? '' ) );
		foreach ( $refs as $ref ) {
			if ( 'builtin' === $ref ) {
				return '';
			}
			if ( '' !== $ref && \Yalla\CertDesigner\Render\Renderer::exists( $ref ) ) {
				return $ref;
			}
		}
		// The site default: the designer's default template, when one was made.
		$d = \Yalla\CertDesigner\Store::default_id();
		return '' !== $d && ! Lms::active() ? 'custom-' . $d : '';
	}

	/**
	 * A certificate in the designer's issued-certificate shape (Host::issued()).
	 *
	 * @param array $row Certificate.
	 * @return array
	 */
	public static function issued( array $row ) {
		$f      = self::facts( $row );
		$author = (int) get_post_field( 'post_author', $f['exam_id'] );
		$u      = $author ? get_userdata( $author ) : null;
		return array(
			'code'       => $f['code'],
			'name'       => $f['name'],
			'title'      => $f['exam'],
			'kind'       => 'exam',
			'object_id'  => $f['exam_id'],
			'user_id'    => (int) $row['user_id'],
			'date'       => (string) $row['issued_at'],
			'grade'      => '',
			'score'      => $f['score'],
			'instructor' => $u ? UI::user_name( $u ) : '',
			'status'     => 'valid',
			'template'   => self::design_ref( $row ),
		);
	}

	/** The designer's variables of a certificate (its page address in the QR code). */
	public static function design_vars( array $row ) {
		$vars               = \Yalla\CertDesigner\Render\Renderer::vars( self::issued( $row ), self::host() );
		$vars['site_name']  = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
		$vars['verify_url'] = '' !== (string) $row['code'] && 'PREVIEW-0001' !== (string) $row['code'] ? self::url( $row ) : home_url( '/' );
		return $vars;
	}

	/** The designer's host for this plugin (Yalla Exams' own, else the primary one). */
	private static function host() {
		if ( ! class_exists( '\\Yalla\\CertDesigner\\Module' ) ) {
			return null;
		}
		return \Yalla\CertDesigner\Module::host( 'exams' );
	}

	/**
	 * The certificate as a PDF drawn by the designer, or null when it uses the built-in design.
	 *
	 * @param array $row Certificate.
	 * @return string|null PDF bytes ('' when this server can't make one).
	 */
	public static function design_pdf( array $row ) {
		$ref = self::design_ref( $row );
		if ( '' === $ref ) {
			return null;
		}
		$vars = self::design_vars( $row );
		return \Yalla\CertDesigner\Render\Renderer::pdf( $ref, $vars, array( 'title' => $vars['student_name'] . ' · ' . $vars['title'] ) );
	}

	/**
	 * Exam settings › Certificate › Template: the designer's templates too (on its own;
	 * with Yalla LMS they come from its list).
	 *
	 * @param array $f Fields.
	 * @return array
	 */
	public function designer_choices( $f ) {
		if ( ! isset( $f['cert_template'] ) || Lms::active() || ! self::designer() ) {
			return $f;
		}
		$opts = (array) ( $f['cert_template']['options'] ?? array() );
		$d    = \Yalla\CertDesigner\Store::default_id();
		$base = array( '' => '' !== $d ? __( 'Site default (designer)', 'yalla-exams' ) : __( 'Built-in design (title, text and frame below)', 'yalla-exams' ) );
		if ( '' !== $d ) {
			$base['builtin'] = __( 'Built-in design (title, text and frame below)', 'yalla-exams' );
		}
		$f['cert_template']['options'] = $base + \Yalla\CertDesigner\Store::choices() + $opts;
		$f['cert_template']['help']    = __( 'Designer templates are made in Certificate designs; the built-in design uses the title, text and frame below.', 'yalla-exams' );
		return $f;
	}

	public static function t() {
		return Installer::table( 'certificates' );
	}

	/* ------------------------------------------------------------------ data */

	public static function by_code( $code ) {
		global $wpdb;
		$code = strtoupper( preg_replace( '/[^A-Za-z0-9-]/', '', (string) $code ) );
		return '' === $code ? null : $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE code = %s', $code ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	public static function of( $user_id, $exam_id ) {
		global $wpdb;
		return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE user_id = %d AND course_id = %d', (int) $user_id, (int) $exam_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	/** The certificate of an attempt's student for its exam. */
	public static function of_attempt( array $a ) {
		return $a['user_id'] ? self::of( (int) $a['user_id'], (int) $a['exam_id'] ) : null;
	}

	/**
	 * Exam certificates for the staff list.
	 *
	 * @param array $f exams (scope), exam, from, to, s, limit, offset.
	 * @return array{rows:array,total:int}
	 */
	public static function find( array $f ) {
		global $wpdb;
		$w = array( 'c.exam_id > 0' );
		$v = array();
		if ( isset( $f['exams'] ) && null !== $f['exams'] ) {
			$w[] = 'c.exam_id IN (' . ( $f['exams'] ? implode( ',', array_map( 'intval', $f['exams'] ) ) : '0' ) . ')';
		}
		if ( ! empty( $f['exam'] ) ) {
			$w[] = 'c.exam_id = %d';
			$v[] = (int) $f['exam'];
		}
		$off = (int) ( get_option( 'gmt_offset' ) * HOUR_IN_SECONDS );
		foreach ( array(
			'from' => '>=',
			'to'   => '<',
		) as $k => $op ) {
			if ( ! empty( $f[ $k ] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $f[ $k ] ) ) {
				$w[] = 'c.issued_at ' . $op . ' %s';
				$v[] = gmdate( 'Y-m-d H:i:s', strtotime( $f[ $k ] . ' 00:00:00 UTC' ) - $off + ( 'to' === $k ? DAY_IN_SECONDS : 0 ) );
			}
		}
		if ( ! empty( $f['s'] ) ) {
			$like = '%' . $wpdb->esc_like( (string) $f['s'] ) . '%';
			$w[]  = '(c.code LIKE %s OR c.name LIKE %s OR u.user_email LIKE %s OR u.display_name LIKE %s)';
			array_push( $v, $like, $like, $like, $like );
		}
		$where = implode( ' AND ', $w );
		$limit = max( 1, min( 500, (int) ( $f['limit'] ?? 20 ) ) );
		$start = max( 0, (int) ( $f['offset'] ?? 0 ) );
		$from  = self::t() . ' c LEFT JOIN ' . $wpdb->users . ' u ON u.ID = c.user_id';
		$count = "SELECT COUNT(*) FROM {$from} WHERE {$where}";
		$sql   = "SELECT c.* FROM {$from} WHERE {$where} ORDER BY c.issued_at DESC, c.id DESC LIMIT {$limit} OFFSET {$start}";
		return array(
			'rows'  => (array) $wpdb->get_results( $v ? $wpdb->prepare( $sql, $v ) : $sql, ARRAY_A ), // phpcs:ignore WordPress.DB
			'total' => (int) $wpdb->get_var( $v ? $wpdb->prepare( $count, $v ) : $count ), // phpcs:ignore WordPress.DB
		);
	}

	/* --------------------------------------------------------------- issuing */

	/** Does an attempt reach the exam's certificate score? */
	public static function qualifies( array $a, array $s ) {
		if ( empty( $s['cert_on'] ) || empty( $a['user_id'] ) || 'graded' !== ( $a['status'] ?? '' ) ) {
			return false;
		}
		$need = (float) ( $s['exam_certificate_pass'] ?? 0 );
		if ( $need <= 0 ) {
			return (bool) (int) $a['passed'];
		}
		$by_points = in_array( (string) ( $s['certificate_pass_score_type'] ?? '' ), array( 'point', 'points' ), true );
		return ( $by_points ? (float) $a['score'] : (float) $a['percent'] ) >= $need;
	}

	/** A final result: issue the certificate when it qualifies. */
	public function on_result( $a ) {
		if ( ! is_array( $a ) || empty( $a['exam_id'] ) ) {
			return;
		}
		// Exam certificates are issued here (with the certificate score), not by Yalla LMS's own listener.
		self::detach_lms_listener();
		$s = Exam::settings( (int) $a['exam_id'] );
		if ( self::qualifies( $a, $s ) ) {
			self::issue( $a );
		}
	}

	/** Removes Yalla LMS's "exam passed → certificate" listener, which ignores the certificate score. */
	private static function detach_lms_listener() {
		global $wp_filter;
		if ( empty( $wp_filter['yalla_lms_exam_result'] ) ) {
			return;
		}
		foreach ( (array) $wp_filter['yalla_lms_exam_result']->callbacks as $prio => $cbs ) {
			foreach ( $cbs as $cb ) {
				$fn = $cb['function'];
				if ( is_array( $fn ) && is_object( $fn[0] ) && 'YallaLMS\\Courses\\Certificates' === get_class( $fn[0] ) && 'on_exam_result' === $fn[1] ) {
					remove_action( 'yalla_lms_exam_result', $fn, $prio );
				}
			}
		}
	}

	/**
	 * Issues (or returns) the certificate of an attempt's student.
	 *
	 * @param array $a Attempt.
	 * @return array|null
	 */
	public static function issue( array $a ) {
		global $wpdb;
		if ( empty( $a['user_id'] ) ) {
			return null;
		}
		$have = self::of( (int) $a['user_id'], (int) $a['exam_id'] );
		if ( $have ) {
			return $have;
		}
		$lms = Lms::active() && is_callable( array( '\\YallaLMS\\Courses\\Certificates', 'issue_exam' ) );
		if ( $lms ) {
			$row = \YallaLMS\Courses\Certificates::issue_exam( (int) $a['user_id'], (int) $a['exam_id'], $a );
		} else {
			$u   = get_userdata( (int) $a['user_id'] );
			$s   = Exam::settings( (int) $a['exam_id'] );
			$row = null;
			for ( $i = 0; $i < 5 && ! $row; $i++ ) {
				$code = self::new_code( (int) $a['exam_id'] );
				$ok   = $wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- the certificates table.
					self::t(),
					array(
						'code'       => $code,
						'user_id'    => (int) $a['user_id'],
						'course_id'  => (int) $a['exam_id'],
						'exam_id'    => (int) $a['exam_id'],
						'attempt_id' => (int) $a['id'],
						'percent'    => (float) $a['percent'],
						'template'   => sanitize_key( (string) ( $s['cert_template'] ?? '' ) ),
						'name'       => $u ? UI::user_name( $u ) : '',
						'issued_at'  => gmdate( 'Y-m-d H:i:s' ),
					)
				);
				$row  = $ok ? self::by_code( $code ) : null;
			}
		}
		if ( ! $row ) {
			return null;
		}
		/**
		 * Fires when an exam certificate is issued.
		 *
		 * @param array $row Certificate.
		 * @param array $a   Attempt.
		 */
		do_action( 'yalla_exams_certificate_issued', $row, $a );
		if ( $lms && is_callable( array( '\\YallaLMS\\Courses\\Certificates', 'announce' ) ) ) {
			// Yalla LMS's WhatsApp and email notice, unless the exam keeps certificates download-only.
			$s = Exam::settings( (int) $a['exam_id'] );
			if ( empty( $s['certificate_without_send_on'] ) ) {
				\YallaLMS\Courses\Certificates::announce( $row );
			}
		}
		return $row;
	}

	/** A new code (standalone): Settings › Certificates › Code format. */
	private static function new_code( $exam_id ) {
		$fmt = trim( (string) Settings::get( 'certificate_code_format', 'YE-{year}-{number}' ) );
		$fmt = '' !== $fmt ? $fmt : 'YE-{year}-{number}';
		$n   = (int) get_option( 'yalla_exams_cert_counter', 0 ) + 1;
		update_option( 'yalla_exams_cert_counter', $n, false );
		$code = strtoupper(
			preg_replace(
				'/[^A-Za-z0-9-]/',
				'',
				strtr(
					$fmt,
					array(
						'{year}'   => gmdate( 'Y' ),
						'{number}' => str_pad( (string) $n, 5, '0', STR_PAD_LEFT ),
						'{exam}'   => (string) (int) $exam_id,
						'{random}' => '',
					)
				)
			)
		);
		// The format is only the readable start: every code ends with a random part of 12
		// characters, so codes can't be guessed or counted through.
		return \Yalla\CertDesigner\Codes::make( $code );
	}

	/**
	 * A public lookup by code (page, PDF, verify form): the whole code only, limited per
	 * visitor; an old code finds its certificate only while an administrator allows it
	 * ('moved' is then set on the row).
	 *
	 * @param string $code Code as typed.
	 * @return array|null
	 */
	public static function find_public( $code ) {
		return class_exists( '\\Yalla\\CertDesigner\\Codes' ) ? \Yalla\CertDesigner\Codes::find( $code, array( __CLASS__, 'by_code' ) ) : null;
	}

	/**
	 * An exam's title for a public certificate: '' while the exam isn't published.
	 *
	 * @param int $post_id Exam (or course).
	 * @return string
	 */
	public static function public_title( $post_id ) {
		return 'publish' === get_post_status( (int) $post_id ) ? get_the_title( (int) $post_id ) : '';
	}

	/* ------------------------------------------------------------- addresses */

	/** The certificate's page (Yalla LMS's when it runs and the template is one of its own). */
	public static function url( array $row ) {
		$s = Exam::settings( (int) ( $row['exam_id'] ? $row['exam_id'] : $row['course_id'] ) );
		if ( Lms::active() && 'builtin' !== (string) ( $s['cert_template'] ?? '' ) && is_callable( array( '\\YallaLMS\\Courses\\Certificates', 'url' ) ) ) {
			return (string) \YallaLMS\Courses\Certificates::url( (string) $row['code'] );
		}
		return self::own_url( (string) $row['code'] );
	}

	/** This plugin's page for a code. */
	public static function own_url( $code, $pdf = false ) {
		return add_query_arg(
			array_filter(
				array(
					self::QUERY => rawurlencode( (string) $code ),
					'pdf'       => $pdf ? 1 : null,
				)
			),
			home_url( '/' )
		);
	}

	/** The verification page (Settings › Certificates), with a code. */
	public static function verify_url( $code = '' ) {
		$id = (int) Settings::get( 'certificate_verify_page', 0 );
		if ( ! $id && Lms::active() && is_callable( array( '\\YallaLMS\\Courses\\Certificates', 'verify_url' ) ) ) {
			return (string) \YallaLMS\Courses\Certificates::verify_url( (string) $code );
		}
		if ( ! $id || 'publish' !== get_post_status( $id ) ) {
			return '';
		}
		return '' !== $code ? add_query_arg( 'code', rawurlencode( (string) $code ), get_permalink( $id ) ) : (string) get_permalink( $id );
	}

	/** Standalone: certificates come from this plugin. */
	public function filter_of( $row, $user_id, $id ) {
		if ( $row || Lms::active() || 'yl_exam' !== get_post_type( (int) $id ) ) {
			return $row;
		}
		return self::of( (int) $user_id, (int) $id );
	}

	public function filter_url( $url, $code ) {
		if ( '' !== (string) $url ) {
			return $url;
		}
		return self::own_url( (string) $code );
	}

	/* ------------------------------------------------------------------- PDF */

	public static function file_name( array $row ) {
		return 'certificate-' . strtolower( (string) $row['code'] ) . '.pdf';
	}

	/** The certificate as a PDF ('' when this server can't make one). */
	public static function pdf( array $row ) {
		return Certificate_Pdf::render( $row );
	}

	/** ?ye_certificate=CODE: the certificate page; &pdf=1: the PDF. */
	public function serve() {
		// phpcs:disable WordPress.Security.NonceVerification -- a public page by code.
		if ( ! isset( $_GET[ self::QUERY ] ) ) {
			return;
		}
		$code = sanitize_text_field( wp_unslash( $_GET[ self::QUERY ] ) );
		$row  = self::find_public( $code );
		$pdf  = ! empty( $_GET['pdf'] );
		// phpcs:enable
		// An old code that still works (an administrator's choice): to the certificate's new address.
		if ( $row && ! empty( $row['moved'] ) ) {
			wp_safe_redirect( self::own_url( (string) $row['code'], $pdf ), 301 );
			exit;
		}
		if ( ! $row || empty( $row['exam_id'] ) ) {
			if ( self::designer() ) {
				self::design_page( null, $code );
				exit;
			}
			status_header( 404 );
			nocache_headers();
			self::page( null );
			exit;
		}
		if ( ! $pdf && self::designer() ) {
			self::design_page( $row, $code );
			exit;
		}
		if ( $pdf ) {
			// Drawn once per code, template version and printed values, not on every request.
			$exam  = (int) ( $row['exam_id'] ? $row['exam_id'] : $row['course_id'] );
			$ref   = self::design_ref( $row );
			$bytes = \Yalla\CertDesigner\Render\Pdf_Cache::remember(
				array( 'exams', (string) $row['code'], self::facts( $row ), $ref, '' !== $ref ? \Yalla\CertDesigner\Render\Renderer::template( $ref ) : Exam::settings( $exam ), determine_locale() ),
				function () use ( $row ) {
					return self::pdf( $row );
				}
			);
			if ( '' === $bytes ) {
				wp_die( esc_html__( 'The PDF couldn’t be made on this server.', 'yalla-exams' ), 500 );
			}
			nocache_headers();
			header( 'Content-Type: application/pdf' );
			header( 'Content-Disposition: inline; filename="' . self::file_name( $row ) . '"' );
			header( 'X-Robots-Tag: noindex' );
			echo $bytes; // phpcs:ignore WordPress.Security.EscapeOutput -- a PDF file.
			exit;
		}
		nocache_headers();
		self::page( $row );
		exit;
	}

	/** Prints the designer's public page of a certificate (or its not-found page). */
	private static function design_page( $row, $code ) {
		$issued = $row ? self::issued( $row ) : null;
		\Yalla\CertDesigner\Render\Renderer::page(
			array(
				'code'      => $row ? (string) $row['code'] : strtoupper( preg_replace( '/[^A-Za-z0-9-]/', '', (string) $code ) ),
				'issued'    => $issued,
				'url'       => $row ? self::own_url( (string) $row['code'] ) : '',
				'pdf_url'   => $row ? self::own_url( (string) $row['code'], true ) : '',
				'check_url' => self::own_url( 'YCDCODE' ),
				'host'      => self::host(),
				'template'  => $issued ? $issued['template'] : null,
				'vars'      => $row ? self::design_vars( $row ) : null,
			)
		);
	}

	/** Facts shown on the page and in verification. */
	public static function facts( array $row ) {
		$exam = (int) ( $row['exam_id'] ? $row['exam_id'] : $row['course_id'] );
		$u    = get_userdata( (int) $row['user_id'] );
		return array(
			'name'    => '' !== (string) $row['name'] ? (string) $row['name'] : ( $u ? UI::user_name( $u ) : '' ),
			'exam'    => self::public_title( $exam ),
			'date'    => wp_date( get_option( 'date_format' ), strtotime( $row['issued_at'] . ' UTC' ) ),
			'score'   => null !== $row['percent'] && '' !== (string) $row['percent'] ? ( (float) $row['percent'] + 0 ) . '%' : '',
			'code'    => (string) $row['code'],
			'exam_id' => $exam,
		);
	}

	/** A small standalone page for a certificate (or a not-found page). */
	private static function page( $row ) {
		$f   = $row ? self::facts( $row ) : null;
		$dir = is_rtl() ? 'rtl' : 'ltr';
		echo '<!doctype html><html lang="' . esc_attr( get_bloginfo( 'language' ) ) . '" dir="' . esc_attr( $dir ) . '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . esc_html( $f ? sprintf( /* translators: %s: name */ __( 'Certificate of %s', 'yalla-exams' ), $f['name'] ) : __( 'Certificate not found', 'yalla-exams' ) ) . '</title>';
		echo '<style>' . self::page_css() . '</style></head><body><main class="c">'; // phpcs:ignore WordPress.Security.EscapeOutput -- static CSS.
		if ( ! $f ) {
			echo '<h1>' . esc_html__( 'Certificate not found', 'yalla-exams' ) . '</h1><p class="m">' . esc_html__( 'Check the code and try again.', 'yalla-exams' ) . '</p>';
		} else {
			echo '<span class="ok">' . esc_html__( 'Verified certificate', 'yalla-exams' ) . '</span>';
			echo '<h1>' . esc_html( $f['name'] ) . '</h1>';
			/* translators: %s: exam */
			echo '<p class="m">' . esc_html( sprintf( __( 'passed “%s”', 'yalla-exams' ), $f['exam'] ) ) . '</p><dl>';
			echo '<dt>' . esc_html__( 'Issued', 'yalla-exams' ) . '</dt><dd>' . esc_html( $f['date'] ) . '</dd>';
			if ( '' !== $f['score'] ) {
				echo '<dt>' . esc_html__( 'Score', 'yalla-exams' ) . '</dt><dd>' . esc_html( $f['score'] ) . '</dd>';
			}
			echo '<dt>' . esc_html__( 'Certificate ID', 'yalla-exams' ) . '</dt><dd dir="ltr">' . esc_html( $f['code'] ) . '</dd></dl>';
			echo '<p><a class="b" href="' . esc_url( self::own_url( $f['code'], true ) ) . '">' . esc_html__( 'Download the PDF', 'yalla-exams' ) . '</a></p>';
		}
		echo '<p class="s"><a href="' . esc_url( home_url( '/' ) ) . '">' . esc_html( wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) ) . '</a></p></main></body></html>';
	}

	private static function page_css() {
		$b = \YallaExams\Mail\Email::brand();
		return ':root{color-scheme:light dark;--bg:#f4f4f5;--card:#fff;--ink:#0b0b0c;--mut:#71717a;--line:#e4e4e7}@media (prefers-color-scheme:dark){:root{--bg:#0b0b0c;--card:#18181b;--ink:#f4f4f5;--mut:#a1a1aa;--line:#27272a}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}.c{max-width:560px;margin:8vh auto;padding:32px 28px;background:var(--card);border:1px solid var(--line);border-radius:18px;border-top:4px solid ' . $b . '}h1{font-size:30px;line-height:1.2;margin:14px 0 4px}.m{color:var(--mut);margin:0 0 20px}dl{display:grid;grid-template-columns:auto 1fr;gap:8px 18px;margin:0 0 24px}dt{color:var(--mut)}dd{margin:0;font-weight:600}.ok{display:inline-block;padding:4px 12px;border-radius:99px;background:rgba(21,128,61,.12);color:#15803d;font-weight:700;font-size:13px}.b{display:inline-block;padding:12px 20px;border-radius:10px;background:var(--ink);color:var(--card);text-decoration:none;font-weight:700}.s{margin:24px 0 0;font-size:13px}.s a{color:var(--mut)}@media (max-width:600px){.c{margin:16px;padding:24px 18px}}';
	}

	/* ----------------------------------------------------------- verification */

	public function shortcodes() {
		add_shortcode( 'yalla_exams_certificate_verify', array( $this, 'verify_shortcode' ) );
		foreach ( array( 'yalla_certificate_verify', 'yalla_verify_certificate', 'ays_quiz_certificate_verification' ) as $tag ) {
			if ( ! shortcode_exists( $tag ) ) {
				add_shortcode( $tag, array( $this, 'verify_shortcode' ) );
			}
		}
	}

	/** [yalla_exams_certificate_verify]: a code field and the answer. */
	public function verify_shortcode() {
		// phpcs:ignore WordPress.Security.NonceVerification -- a public lookup by code.
		$code = isset( $_GET['code'] ) ? sanitize_text_field( wp_unslash( $_GET['code'] ) ) : '';
		$out  = '<style>.ye-verify{margin:24px 0;max-width:560px}.ye-verify label{display:block;font-weight:600;font-size:14px;margin-bottom:8px}.ye-verify div{display:flex;gap:8px;flex-wrap:wrap}.ye-verify input{flex:1;min-width:200px;height:48px;padding:0 16px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;font:inherit;direction:ltr;text-align:start}.ye-verify button{height:48px;padding:0 22px;border:0;border-radius:12px;background:currentColor;font:inherit;font-weight:700;cursor:pointer}.ye-verify button span{color:Canvas}.ye-verify-r{max-width:560px;padding:14px 16px;border-radius:12px;border:1px solid rgba(127,127,127,.35);margin-top:12px}.ye-verify-r.ok{border-color:#15803d}.ye-verify-r.bad{border-color:#b91c1c}</style>';
		$out .= '<form class="ye-verify" method="get" role="search"><label for="ye-verify-code">' . esc_html__( 'Certificate ID', 'yalla-exams' ) . '</label><div><input id="ye-verify-code" name="code" value="' . esc_attr( $code ) . '" placeholder="YE-2026-00001-7KQ4M9X2B8TZ" autocomplete="off" spellcheck="false" required><button type="submit"><span>' . esc_html__( 'Check', 'yalla-exams' ) . '</span></button></div></form>';
		if ( '' === $code ) {
			return $out;
		}
		$row = self::find_public( $code );
		if ( ! $row ) {
			return $out . '<div class="ye-verify-r bad" role="status">' . esc_html__( 'No certificate has this ID.', 'yalla-exams' ) . '</div>';
		}
		$f = self::facts( $row );
		/* translators: 1: name 2: exam or course 3: date */
		$msg = sprintf( __( 'Valid. Issued to %1$s for “%2$s” on %3$s.', 'yalla-exams' ), $f['name'], $f['exam'], $f['date'] );
		return $out . '<div class="ye-verify-r ok" role="status">' . esc_html( $msg ) . ( '' !== $f['score'] ? ' ' . esc_html( sprintf( /* translators: %s: score */ __( 'Score: %s.', 'yalla-exams' ), $f['score'] ) ) : '' ) . ( ! empty( $row['exam_id'] ) ? ' <a href="' . esc_url( self::url( $row ) ) . '">' . esc_html__( 'View', 'yalla-exams' ) . '</a>' : '' ) . '</div>';
	}

	/* ------------------------------------------------------------------ staff */

	private static function back() {
		// phpcs:ignore WordPress.Security.NonceVerification -- callers check the nonce first.
		return isset( $_REQUEST['back'] ) ? esc_url_raw( wp_unslash( $_REQUEST['back'] ) ) : Admin::url( 'exams-certificates' );
	}

	/** Deletes a certificate (staff of its exam). */
	public function handle_delete() {
		global $wpdb;
		check_admin_referer( 'yalla_exams_cert_delete' );
		$row = isset( $_POST['code'] ) ? self::by_code( sanitize_text_field( wp_unslash( $_POST['code'] ) ) ) : null;
		if ( ! $row || empty( $row['exam_id'] ) || ! Access::can_manage( (int) $row['exam_id'] ) || ! current_user_can( 'manage_yalla_exams' ) ) {
			wp_die( esc_html__( 'You can’t delete this certificate.', 'yalla-exams' ), 403 );
		}
		if ( yalla_exams()->gate()->can_write() ) {
			$wpdb->delete( self::t(), array( 'id' => (int) $row['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			do_action( 'yalla_exams_certificate_deleted', $row );
			Admin::flash( array( 'ok', __( 'Certificate deleted. The code no longer verifies.', 'yalla-exams' ) ) );
		}
		wp_safe_redirect( self::back() );
		exit;
	}

	/** Issues the certificate for an attempt by hand (also below the certificate score). */
	public function handle_issue() {
		check_admin_referer( 'yalla_exams_cert_issue' );
		$a = isset( $_POST['attempt'] ) ? Attempt::get( absint( $_POST['attempt'] ) ) : null;
		if ( ! $a || ! Access::can_manage( (int) $a['exam_id'] ) ) {
			wp_die( esc_html__( 'You can’t issue this certificate.', 'yalla-exams' ), 403 );
		}
		if ( ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', __( 'Your Yallapp plan has ended, so nothing can be changed. Renew it from your Yallapp dashboard.', 'yalla-exams' ) ) );
		} elseif ( ! $a['user_id'] || 'graded' !== $a['status'] ) {
			Admin::flash( array( 'b', __( 'Certificates are for graded results of signed-in students.', 'yalla-exams' ) ) );
		} else {
			$row = self::issue( $a );
			Admin::flash( $row ? array( 'ok', __( 'Certificate issued.', 'yalla-exams' ) ) : array( 'b', __( 'The certificate couldn’t be issued.', 'yalla-exams' ) ) );
		}
		wp_safe_redirect( self::back() );
		exit;
	}

	/** A sample certificate of an exam, as it looks now. */
	public function handle_preview() {
		check_admin_referer( 'yalla_exams_cert_preview' );
		$exam = isset( $_GET['exam'] ) ? absint( $_GET['exam'] ) : 0;
		if ( ! $exam || ! Access::can_manage( $exam ) ) {
			wp_die( esc_html__( 'You can’t preview this certificate.', 'yalla-exams' ), 403 );
		}
		$u     = wp_get_current_user();
		$bytes = Certificate_Pdf::render(
			array(
				'id'         => 0,
				'code'       => 'PREVIEW-0001',
				'user_id'    => (int) $u->ID,
				'course_id'  => $exam,
				'exam_id'    => $exam,
				'attempt_id' => 0,
				'percent'    => 92,
				'template'   => '',
				'name'       => UI::user_name( $u ),
				'issued_at'  => gmdate( 'Y-m-d H:i:s' ),
			)
		);
		if ( '' === $bytes ) {
			wp_die( esc_html__( 'The PDF couldn’t be made on this server.', 'yalla-exams' ), 500 );
		}
		nocache_headers();
		header( 'Content-Type: application/pdf' );
		header( 'Content-Disposition: inline; filename="certificate-preview.pdf"' );
		echo $bytes; // phpcs:ignore WordPress.Security.EscapeOutput -- a PDF file.
		exit;
	}

	/** A certificate's PDF for staff. */
	public function handle_pdf() {
		check_admin_referer( 'yalla_exams_cert_pdf' );
		$row = isset( $_GET['code'] ) ? self::by_code( sanitize_text_field( wp_unslash( $_GET['code'] ) ) ) : null;
		if ( ! $row || ! Access::can_see_results( (int) ( $row['exam_id'] ? $row['exam_id'] : $row['course_id'] ) ) ) {
			wp_die( esc_html__( 'You can’t open this certificate.', 'yalla-exams' ), 403 );
		}
		$bytes = self::pdf( $row );
		if ( '' === $bytes ) {
			wp_die( esc_html__( 'The PDF couldn’t be made on this server.', 'yalla-exams' ), 500 );
		}
		nocache_headers();
		header( 'Content-Type: application/pdf' );
		header( 'Content-Disposition: attachment; filename="' . self::file_name( $row ) . '"' );
		echo $bytes; // phpcs:ignore WordPress.Security.EscapeOutput -- a PDF file.
		exit;
	}

	/** Staff link to a certificate's PDF. */
	public static function staff_pdf_url( array $row ) {
		return wp_nonce_url(
			add_query_arg(
				array(
					'action' => 'yalla_exams_cert_pdf',
					'code'   => rawurlencode( (string) $row['code'] ),
				),
				admin_url( 'admin-post.php' )
			),
			'yalla_exams_cert_pdf'
		);
	}

	/** Staff link to an exam's sample certificate. */
	public static function preview_url( $exam_id ) {
		return wp_nonce_url(
			add_query_arg(
				array(
					'action' => 'yalla_exams_cert_preview',
					'exam'   => (int) $exam_id,
				),
				admin_url( 'admin-post.php' )
			),
			'yalla_exams_cert_preview'
		);
	}

	/** The person a certificate belongs to. */
	public static function person( array $row ) {
		return Results::person(
			array(
				'user_id' => (int) $row['user_id'],
				'guest'   => array(),
			)
		);
	}
}
