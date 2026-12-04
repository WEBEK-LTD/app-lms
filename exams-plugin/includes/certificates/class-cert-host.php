<?php
/**
 * Yalla Exams as a host of the certificate designer (the designer's screens
 * belong to Yalla LMS when it runs; this host serves the plugin on its own).
 *
 * @package YallaExams
 */

namespace YallaExams\Certificates;

use YallaExams\Core\Admin;
use YallaExams\Core\Design;
use YallaExams\Core\Lms;

defined( 'ABSPATH' ) || exit;

final class Cert_Host implements \Yalla\CertDesigner\Host {

	public function id() {
		return 'exams';
	}

	public function admin_url( array $args = array() ) {
		return Admin::url( 'exams-cert-designs', $args );
	}

	public function can_design() {
		return current_user_can( 'manage_yalla_exams' );
	}

	/** Designs are saved only while the Yalla Exams licence allows changes. */
	public function can_write() {
		return yalla_exams()->gate()->can_write();
	}

	public function logo_url() {
		$id = (int) get_theme_mod( 'custom_logo', 0 );
		if ( ! $id ) {
			$id = (int) get_option( 'site_logo', 0 );
		}
		return $id && wp_attachment_is_image( $id ) ? (string) wp_get_attachment_image_url( $id, 'large' ) : '';
	}

	public function signature_url() {
		return '';
	}

	public function site_name() {
		return wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
	}

	public function brand() {
		return array(
			'primary' => Design::brand(),
			'accent'  => Design::accent(),
			'ink'     => '#111114',
			'paper'   => '#FFFFFF',
		);
	}

	public function sample( $lang = 'en' ) {
		$ar   = 'ar' === $lang;
		$code = 'YE-' . wp_date( 'Y' ) . '-00042';
		return array(
			'student_name'    => $ar ? 'سارة أحمد محمود' : 'Sarah Ahmed Mahmoud',
			'course_title'    => $ar ? 'الاختبار النهائي' : 'Final exam',
			'exam_title'      => $ar ? 'الاختبار النهائي' : 'Final exam',
			'title'           => $ar ? 'الاختبار النهائي' : 'Final exam',
			'date'            => wp_date( 'Y-m-d' ),
			'issue_date_long' => wp_date( 'j F Y' ),
			'grade'           => $ar ? 'امتياز' : 'Excellent',
			'score'           => '96%',
			'code'            => $code,
			'instructor'      => $ar ? 'أحمد علي' : 'Ahmed Ali',
			'site_name'       => $this->site_name(),
			'verify_url'      => Certificates::own_url( $code ),
		);
	}

	public function verify_url( $code ) {
		return Certificates::own_url( (string) $code );
	}

	public function issued( $code ) {
		if ( Lms::active() ) {
			return null; // Yalla LMS's host reads the same table.
		}
		$row = Certificates::by_code( $code );
		if ( ! $row ) {
			return null;
		}
		$exam    = (int) ( $row['exam_id'] ? $row['exam_id'] : $row['course_id'] );
		$author  = (int) get_post_field( 'post_author', $exam );
		$user    = $author ? get_userdata( $author ) : null;
		$percent = isset( $row['percent'] ) && null !== $row['percent'] ? (float) $row['percent'] : null;
		return array(
			'code'       => (string) $row['code'],
			'name'       => (string) $row['name'],
			'title'      => Certificates::public_title( $exam ),
			'kind'       => 'exam',
			'object_id'  => $exam,
			'user_id'    => (int) $row['user_id'],
			'date'       => (string) $row['issued_at'],
			'grade'      => '',
			'score'      => null === $percent ? '' : round( $percent ) . '%',
			'instructor' => $user ? $user->display_name : '',
			'status'     => 'valid',
			'template'   => (string) $row['template'],
		);
	}
}
