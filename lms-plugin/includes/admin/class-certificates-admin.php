<?php
/**
 * Yalla Admin › Certificates: the issued list (search, revoke, re-issue)
 * and the template previews.
 *
 * Revoke deletes the record, so /certificate/{code}/ stops verifying it.
 * Re-issue replaces it with a fresh code, the student's current name and
 * the course's current template.
 *
 * Admin actions (admin-post, nonce + course team or manage_yalla_lms):
 * yalla_cert_revoke, yalla_cert_reissue.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

use YallaLMS\UI;
use YallaLMS\Core\Installer;
use YallaLMS\Courses\Certificates;
use YallaLMS\Courses\Course;

defined( 'ABSPATH' ) || exit;

final class Certificates_Admin {

	const TEMPLATES = array(
		'noirlandscape'    => 'Noir Landscape',
		'classicportrait'  => 'Classic Portrait',
		'minimallandscape' => 'Minimal Landscape',
	);

	public function register() {
		add_action( 'admin_post_yalla_cert_revoke', array( $this, 'handle_revoke' ) );
		add_action( 'admin_post_yalla_cert_reissue', array( $this, 'handle_reissue' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ), 20 );
	}

	/** The certificate styles for the template previews. */
	public function assets() {
		// phpcs:ignore WordPress.Security.NonceVerification -- which screen this is.
		if ( ! isset( $_GET['page'], $_GET['view'] ) || Yalla_Admin::SLUG !== $_GET['page'] || 'certificates' !== $_GET['view'] ) {
			return;
		}
		wp_enqueue_style( 'yalla-cert', UI::asset( 'css/certificate.css' ), array( 'yalla-admin' ), YALLA_LMS_VERSION );
		wp_enqueue_script( 'yalla-qr', UI::asset( 'vendor/qrcode/qrcode.js' ), array(), '1.4.4', true );
		// Templates › Builder: the drag-and-drop certificate editor.
		if ( isset( $_GET['tab'] ) && 'builder' === $_GET['tab'] && current_user_can( 'manage_yalla_lms' ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			wp_enqueue_media();
			\YallaLMS\Core\Design::enqueue_fonts();
			// Every font the builder offers, so the canvas shows the one picked.
			wp_enqueue_style( 'yalla-cert-fonts', \YallaLMS\Core\Design::font_families_url( \YallaLMS\Courses\Certificate_Builder::fonts() ), array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- Google Fonts.
			wp_enqueue_style( 'yalla-cert-builder', UI::asset( 'css/cert-builder.css' ), array( 'yalla-admin', 'yalla-cert' ), YALLA_LMS_VERSION );
			wp_enqueue_script( 'yalla-cert-builder', UI::asset( 'js/cert-builder.js' ), array( 'yalla-admin', 'yalla-qr', 'wp-i18n' ), YALLA_LMS_VERSION, true );
			wp_set_script_translations( 'yalla-cert-builder', 'yalla-lms', YALLA_LMS_DIR . 'languages' );
		}
		wp_add_inline_script( 'yalla-qr', "document.querySelectorAll('[data-yl-qr]').forEach(function(el){if(!window.qrcode)return;var q=window.qrcode(0,'M');q.addData(el.getAttribute('data-yl-qr'));q.make();el.innerHTML=q.createSvgTag({cellSize:2,margin:0,scalable:true});});" );
	}

	public static function default_template() {
		return Certificates::resolve_template( '' );
	}

	/** Every template: the built-in ones, then the builder's ("custom-{id}" => name). */
	public static function templates() {
		$out = array();
		foreach ( self::TEMPLATES as $k => $n ) {
			$out[ $k ] = \YallaLMS\Core\Settings::t( $n );
		}
		return $out + \YallaLMS\Courses\Certificate_Builder::choices();
	}

	/** May the current user change certificates of this course (or exam)? */
	public static function can_manage( $course_id ) {
		if ( \YallaLMS\Exams\Exam::TYPE === get_post_type( (int) $course_id ) ) {
			return current_user_can( 'manage_yalla_lms' ) || \YallaLMS\Exams\Exam_Admin::can_manage( (int) $course_id );
		}
		return current_user_can( 'manage_yalla_lms' ) || ( current_user_can( 'teach_yalla_lms' ) && Course::can_edit( $course_id ) );
	}

	/**
	 * Issued certificates, newest first.
	 *
	 * @param string     $search Code, name or course title.
	 * @param array|null $scope  Course ids (null: all).
	 * @return array{rows:array,total:int}
	 */
	public static function find( $search, $scope, $page = 1, $per = 25 ) {
		global $wpdb;
		$t     = Installer::table( 'certificates' );
		$where = '1=1';
		$args  = array();
		if ( '' !== $search ) {
			$like   = '%' . $wpdb->esc_like( $search ) . '%';
			$where .= ' AND (c.code LIKE %s OR c.name LIKE %s OR p.post_title LIKE %s)';
			$args   = array( $like, $like, $like );
		}
		if ( null !== $scope ) {
			$where .= ' AND c.course_id IN (' . ( $scope ? implode( ',', array_map( 'intval', $scope ) ) : '0' ) . ')';
		}
		$from = "FROM {$t} c LEFT JOIN {$wpdb->posts} p ON p.ID = c.course_id WHERE {$where}";
		// phpcs:disable WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.PreparedSQLPlaceholders -- the plugin's table; the placeholders are in $where and the values go through prepare().
		$total = (int) ( $args ? $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) {$from}", $args ) ) : $wpdb->get_var( "SELECT COUNT(*) {$from}" ) );
		$rows  = $wpdb->get_results( $wpdb->prepare( "SELECT c.* {$from} ORDER BY c.issued_at DESC, c.id DESC LIMIT %d OFFSET %d", array_merge( $args, array( (int) $per, ( max( 1, (int) $page ) - 1 ) * (int) $per ) ) ), ARRAY_A );
		// phpcs:enable
		return array(
			'rows'  => (array) $rows,
			'total' => $total,
		);
	}

	/** Courses per template ('' = site default, 'none' = no certificate). */
	public static function template_use() {
		$out = array();
		foreach ( get_posts(
			array(
				'post_type'      => \YallaLMS\Courses\Post_Types::COURSE,
				'post_status'    => array( 'publish', 'draft', 'pending', 'private', 'future' ),
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'no_found_rows'  => true,
			)
		) as $cid ) {
			$k         = (string) Course::get( $cid, 'certificate' );
			$k         = '' === $k ? 'default' : $k;
			$out[ $k ] = ( isset( $out[ $k ] ) ? $out[ $k ] : 0 ) + 1;
		}
		return $out;
	}

	private static function row( $id ) {
		global $wpdb;
		return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . Installer::table( 'certificates' ) . ' WHERE id = %d', $id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	private static function done( $kind, $text, array $args = array() ) {
		set_transient( 'yalla_flash_' . get_current_user_id(), array( $kind, $text ), 60 );
		wp_safe_redirect( Yalla_Admin::url( 'certificates', $args ) );
		exit;
	}

	/** Nonce, then the course team check. @return array The certificate. */
	private static function guard( $action ) {
		check_admin_referer( $action );
		$row = self::row( isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0 );
		if ( ! $row || ! self::can_manage( (int) $row['course_id'] ) ) {
			wp_die( esc_html__( 'You can’t change this certificate.', 'yalla-lms' ), 403 );
		}
		if ( ! yalla_lms()->gate()->can_write() ) {
			self::done( 'b', __( 'Your Yallapp plan has ended, so certificates are read-only.', 'yalla-lms' ) );
		}
		return $row;
	}

	public function handle_revoke() {
		global $wpdb;
		$row = self::guard( 'yalla_cert_revoke' );
		$wpdb->delete( Installer::table( 'certificates' ), array( 'id' => (int) $row['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		/**
		 * Fires after a certificate is revoked.
		 *
		 * @param array $row The certificate that was removed.
		 */
		do_action( 'yalla_lms_certificate_revoked', $row );
		/* translators: %s: certificate ID */
		self::done( 'ok', sprintf( __( 'Certificate %s was revoked. Its link no longer verifies.', 'yalla-lms' ), $row['code'] ) );
	}

	public function handle_reissue() {
		global $wpdb;
		$row = self::guard( 'yalla_cert_reissue' );
		if ( Certificates::is_exam( $row ) ) {
			$att = \YallaLMS\Exams\Attempts::get( (int) $row['attempt_id'] );
			$wpdb->delete( Installer::table( 'certificates' ), array( 'id' => (int) $row['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$new = Certificates::issue_exam(
				(int) $row['user_id'],
				(int) $row['course_id'],
				$att ? $att : array(
					'id'      => (int) $row['attempt_id'],
					'percent' => (float) $row['percent'],
				)
			);
			do_action( 'yalla_lms_certificate_revoked', $row );
			/* translators: 1: old ID 2: new ID */
			self::done( 'ok', sprintf( __( 'Re-issued: %1$s was replaced by %2$s.', 'yalla-lms' ), $row['code'], $new ? $new['code'] : '—' ), array( 's' => $new ? $new['code'] : '' ) );
		}
		if ( ! Certificates::template_for( (int) $row['course_id'] ) ) {
			self::done( 'b', __( 'This course is set to “No certificate”, so it can’t be re-issued. Choose a template in the course builder first.', 'yalla-lms' ) );
		}
		$wpdb->delete( Installer::table( 'certificates' ), array( 'id' => (int) $row['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$new = Certificates::issue( (int) $row['user_id'], (int) $row['course_id'] );
		if ( ! $new ) {
			self::done( 'b', __( 'The certificate could not be re-issued.', 'yalla-lms' ) );
		}
		do_action( 'yalla_lms_certificate_revoked', $row );
		/* translators: 1: old ID 2: new ID */
		self::done( 'ok', sprintf( __( 'Re-issued: %1$s was replaced by %2$s.', 'yalla-lms' ), $row['code'], $new['code'] ), array( 's' => $new['code'] ) );
	}
}
