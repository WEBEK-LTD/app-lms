<?php
/**
 * Yalla LMS as a host of the certificate designer.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Core\Design;

defined( 'ABSPATH' ) || exit;

final class Cert_Host implements \Yalla\CertDesigner\Host {

	public function id() {
		return 'lms';
	}

	public function admin_url( array $args = array() ) {
		return Yalla_Admin::url( 'certificates', array_merge( array( 'tab' => 'builder' ), $args ) );
	}

	public function can_design() {
		return current_user_can( 'manage_yalla_lms' );
	}

	/** Changes are saved only while the licence allows it. */
	public function can_write() {
		return yalla_lms()->gate()->can_write();
	}

	public function logo_url() {
		return Design::logo_url( false, 'large' );
	}

	public function signature_url() {
		$id = (int) yalla_lms()->settings()->get( 'certificate.signature', 0 );
		return $id && wp_attachment_is_image( $id ) ? (string) wp_get_attachment_image_url( $id, 'medium' ) : '';
	}

	public function site_name() {
		return wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
	}

	public function brand() {
		return array(
			'primary' => (string) yalla_lms()->settings()->get( 'design.brand_color', '#3DDC97' ),
			'ink'     => '#111114',
			'paper'   => '#FFFFFF',
			'accent'  => '#E5333B',
		);
	}

	public function sample( $lang = 'en' ) {
		$ar     = 'ar' === $lang;
		$signer = trim( (string) yalla_lms()->settings()->get( 'certificate.signer_a', '' ) );
		return array(
			'student_name'    => $ar ? 'سارة أحمد محمود' : 'Sarah Ahmed Mahmoud',
			'course_title'    => $ar ? 'أساسيات تصميم واجهات الاستخدام' : 'User Interface Design Basics',
			'exam_title'      => $ar ? 'الاختبار النهائي' : 'Final exam',
			'title'           => $ar ? 'أساسيات تصميم واجهات الاستخدام' : 'User Interface Design Basics',
			'date'            => wp_date( 'Y-m-d' ),
			'issue_date_long' => wp_date( 'j F Y' ),
			'grade'           => $ar ? 'امتياز' : 'Excellent',
			'score'           => '96%',
			'code'            => 'YL-' . wp_date( 'Y' ) . '-00042',
			'instructor'      => '' !== $signer ? $signer : ( $ar ? 'أحمد علي' : 'Ahmed Ali' ),
			'site_name'       => $this->site_name(),
			'verify_url'      => Certificates::url( 'YL-' . wp_date( 'Y' ) . '-00042' ),
		);
	}

	public function verify_url( $code ) {
		return Certificates::url( (string) $code );
	}

	public function issued( $code ) {
		$row = Certificates::by_code( $code );
		if ( ! $row ) {
			return null;
		}
		$object  = (int) $row['course_id'];
		$is_exam = Certificates::is_exam( $row );
		$author  = (int) get_post_field( 'post_author', $object );
		$user    = $author ? get_userdata( $author ) : null;
		$percent = isset( $row['percent'] ) && null !== $row['percent'] ? (float) $row['percent'] : null;
		return array(
			'code'       => (string) $row['code'],
			'name'       => (string) $row['name'],
			'title'      => Certificates::public_title( $object ),
			'kind'       => $is_exam ? 'exam' : 'course',
			'object_id'  => $object,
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
