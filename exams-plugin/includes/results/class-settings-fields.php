<?php
/**
 * This package's settings in the registry: clear labels, help and groups
 * for the Email and certificate tab, the keys it adds (author email,
 * certificate frames and the certificate tab of the general settings),
 * and more export columns.
 *
 * Only keys whose owner is WP4 are changed here.
 *
 * Package WP4 (results, mail and certificates) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Results;

use YallaExams\Core\Lms;

defined( 'ABSPATH' ) || exit;

final class Settings_Fields {

	public function register() {
		add_filter( 'yalla_exams_exam_settings', array( $this, 'exam' ) );
		add_filter( 'yalla_exams_general_settings', array( $this, 'general' ) );
		add_filter( 'yalla_exams_general_tabs', array( $this, 'tabs' ) );
	}

	/** The message variables, for help texts. */
	private static function vars_help() {
		return __( 'Variables: {user_name}, {user_first_name}, {user_email}, {exam_name}, {score}, {points}, {max_points}, {pass_score}, {passed_text}, {correct_count}, {wrong_count}, {skipped_count}, {question_count}, {time_taken}, {current_date}, {unique_code}, {result_id}, {results_by_category}, {interval_message}, {certificate_link}, {download_certificate}, {result_link}, {results_table}, {site_title}. The %%name%% form works too.', 'yalla-exams' );
	}

	public function exam( $f ) {
		$student                = __( 'Email to the student', 'yalla-exams' );
		$staff                  = __( 'Email to staff', 'yalla-exams' );
		$sender                 = __( 'Sender and subject', 'yalla-exams' );
		$cert                   = __( 'Certificate', 'yalla-exams' );
		$set                    = array(
			'email_student'                       => array( $student, __( 'Email the result to the student', 'yalla-exams' ), __( 'Sent when the result is final: straight away, or after manual grading.', 'yalla-exams' ) ),
			'email_only_passed'                   => array( $student, __( 'Only when they pass', 'yalla-exams' ), '' ),
			'exam_mail_message'                   => array( $student, __( 'Message', 'yalla-exams' ), __( 'Empty uses a standard message with the score and a link to the result.', 'yalla-exams' ) . ' ' . self::vars_help() ),
			'exam_send_results_user'              => array( $student, __( 'Include the answers', 'yalla-exams' ), __( 'Each question with the student’s answer, the correct answer and the points.', 'yalla-exams' ) ),
			'exam_send_results_type'              => array( $student, __( 'Send the answers', 'yalla-exams' ), '' ),
			'exam_send_results_user_pdf'          => array( $student, __( 'Also attach the result as a PDF', 'yalla-exams' ), __( 'The PDF is made on this site.', 'yalla-exams' ) ),
			'send_results_user_without_img'       => array( $student, __( 'Leave images out of the answers', 'yalla-exams' ), '' ),
			'right_answer_message_user_mail'      => array( $student, __( 'Add each question’s right-answer message', 'yalla-exams' ), '' ),
			'wrong_answer_message_user_mail'      => array( $student, __( 'Add each question’s wrong-answer message', 'yalla-exams' ), '' ),
			'exam_send_interval_msg'              => array( $student, __( 'Add the score-range message', 'yalla-exams' ), __( 'The message of the range the score falls in (Results › Messages by score range), with its file attached when it has one.', 'yalla-exams' ) ),
			'email_admin'                         => array( $staff, __( 'Email each result to staff', 'yalla-exams' ), '' ),
			'send_mail_to_admin_by_pass_score_on' => array( $staff, __( 'Only when the student passes', 'yalla-exams' ), '' ),
			'exam_send_mail_to_site_admin'        => array( $staff, __( 'Send to the site admin’s address', 'yalla-exams' ), '' ),
			'exam_email_author'                   => array( $staff, __( 'Send to the exam’s author', 'yalla-exams' ), __( 'The author also gets the email about answers that wait for grading, from the Grading settings.', 'yalla-exams' ) ),
			'exam_additional_emails'              => array( $staff, __( 'More addresses', 'yalla-exams' ), __( 'Separate addresses with commas.', 'yalla-exams' ) ),
			'exam_send_results_admin'             => array( $staff, __( 'Include the answers', 'yalla-exams' ), '' ),
			'send_results_admin_without_img'      => array( $staff, __( 'Leave images out of the answers', 'yalla-exams' ), '' ),
			'exam_send_interval_msg_to_admin'     => array( $staff, __( 'Add the score-range message', 'yalla-exams' ), '' ),
			'exam_send_certificate_to_admin'      => array( $staff, __( 'Attach the student’s certificate', 'yalla-exams' ), '' ),
			'exam_use_subject_for_admin_email'    => array( $staff, __( 'Use the subject below for staff too', 'yalla-exams' ), '' ),
			'exam_mail_message_admin'             => array( $staff, __( 'Message', 'yalla-exams' ), __( 'Empty uses a standard summary with a link to the result.', 'yalla-exams' ) . ' ' . self::vars_help() ),
			'exam_email_config_from_name'         => array( $sender, __( 'From name', 'yalla-exams' ), __( 'Empty uses the site’s email settings.', 'yalla-exams' ) ),
			'exam_email_config_from_email'        => array( $sender, __( 'From address', 'yalla-exams' ), __( 'Use an address of this site’s domain, or emails may land in spam.', 'yalla-exams' ) ),
			'exam_email_config_from_subject'      => array( $sender, __( 'Subject', 'yalla-exams' ), __( 'Empty uses “Your result: exam name”. Variables work here too.', 'yalla-exams' ) ),
			'exam_email_config_replyto_email'     => array( $sender, __( 'Reply-to address', 'yalla-exams' ), '' ),
			'exam_email_config_replyto_name'      => array( $sender, __( 'Reply-to name', 'yalla-exams' ), '' ),
			'exam_test_email'                     => array( $sender, __( 'Send a test to', 'yalla-exams' ), __( 'Saves nothing: sends the student’s email with sample answers to this address.', 'yalla-exams' ) ),
			'cert_on'                             => array( $cert, __( 'Issue a certificate', 'yalla-exams' ), __( 'For signed-in students who reach the certificate score.', 'yalla-exams' ) ),
			'certificate_without_send_on'         => array( $cert, __( 'Create it without emailing it', 'yalla-exams' ), __( 'Students download it from their result page ({download_certificate}).', 'yalla-exams' ) ),
			'certificate_pass_score_type'         => array( $cert, __( 'Certificate score in', 'yalla-exams' ), '' ),
			'exam_certificate_pass'               => array( $cert, __( 'Score needed for the certificate', 'yalla-exams' ), __( '0 uses the exam’s pass mark.', 'yalla-exams' ) ),
			'cert_template'                       => array( $cert, __( 'Template', 'yalla-exams' ), '' ),
			'exam_certificate_title'              => array( $cert, __( 'Title', 'yalla-exams' ), __( 'Empty uses “Certificate of achievement”.', 'yalla-exams' ) ),
			'exam_certificate_body'               => array( $cert, __( 'Text', 'yalla-exams' ), self::vars_help() ),
			'exam_certificate_orientation'        => array( $cert, __( 'Orientation', 'yalla-exams' ), '' ),
			'exam_certificate_frame'              => array( $cert, __( 'Frame', 'yalla-exams' ), '' ),
			'exam_certificate_image'              => array( $cert, __( 'Background image', 'yalla-exams' ), __( 'A JPEG or PNG the size of the page. It replaces the frame.', 'yalla-exams' ) ),
			'exam_summary_emails_email_to_users'  => array( __( 'Summary emails', 'yalla-exams' ), __( 'Send this exam’s summary emails to its takers too', 'yalla-exams' ), __( 'Each taker gets their own results of the period.', 'yalla-exams' ) ),
		);
		$f['exam_email_author'] = array(
			'type'    => 'toggle',
			'default' => false,
			'tab'     => 'email',
			'owner'   => 'WP4',
		);
		foreach ( $set as $k => $v ) {
			if ( ! isset( $f[ $k ] ) || 'WP4' !== ( $f[ $k ]['owner'] ?? '' ) ) {
				continue;
			}
			$f[ $k ]['group'] = $v[0];
			$f[ $k ]['label'] = $v[1];
			if ( '' !== $v[2] ) {
				$f[ $k ]['help'] = $v[2];
			}
		}
		$show = array(
			'email_only_passed'                   => array( 'email_student' => true ),
			'exam_mail_message'                   => array( 'email_student' => true ),
			'exam_send_results_user'              => array( 'email_student' => true ),
			'exam_send_results_type'              => array( 'exam_send_results_user' => true ),
			'exam_send_results_user_pdf'          => array( 'email_student' => true ),
			'send_results_user_without_img'       => array( 'exam_send_results_user' => true ),
			'right_answer_message_user_mail'      => array( 'exam_send_results_user' => true ),
			'wrong_answer_message_user_mail'      => array( 'exam_send_results_user' => true ),
			'exam_send_interval_msg'              => array( 'email_student' => true ),
			'send_mail_to_admin_by_pass_score_on' => array( 'email_admin' => true ),
			'exam_send_mail_to_site_admin'        => array( 'email_admin' => true ),
			'exam_additional_emails'              => array( 'email_admin' => true ),
			'exam_send_results_admin'             => array( 'email_admin' => true ),
			'send_results_admin_without_img'      => array( 'exam_send_results_admin' => true ),
			'exam_send_interval_msg_to_admin'     => array( 'email_admin' => true ),
			'exam_send_certificate_to_admin'      => array( 'cert_on' => true ),
			'exam_use_subject_for_admin_email'    => array( 'email_admin' => true ),
			'exam_mail_message_admin'             => array( 'email_admin' => true ),
			'certificate_without_send_on'         => array( 'cert_on' => true ),
			'certificate_pass_score_type'         => array( 'cert_on' => true ),
			'exam_certificate_pass'               => array( 'cert_on' => true ),
			'cert_template'                       => array( 'cert_on' => true ),
			'exam_certificate_title'              => array( 'cert_on' => true ),
			'exam_certificate_body'               => array( 'cert_on' => true ),
			'exam_certificate_orientation'        => array( 'cert_on' => true ),
			'exam_certificate_frame'              => array( 'cert_on' => true ),
			'exam_certificate_image'              => array( 'cert_on' => true ),
		);
		foreach ( $show as $k => $cond ) {
			if ( isset( $f[ $k ] ) && 'WP4' === ( $f[ $k ]['owner'] ?? '' ) ) {
				$f[ $k ]['show_if'] = $cond;
			}
		}
		if ( isset( $f['exam_email_author'] ) ) {
			$f['exam_email_author']['show_if'] = array( 'email_admin' => true );
		}
		if ( isset( $f['exam_send_results_type'] ) ) {
			$f['exam_send_results_type']['options'] = array(
				'default' => __( 'In the email', 'yalla-exams' ),
				'pdf'     => __( 'As a PDF file', 'yalla-exams' ),
			);
		}
		if ( isset( $f['certificate_pass_score_type'] ) ) {
			$f['certificate_pass_score_type']['options'] = array(
				'percentage' => __( 'Percent', 'yalla-exams' ),
				'point'      => __( 'Points', 'yalla-exams' ),
			);
		}
		if ( isset( $f['exam_certificate_frame'] ) ) {
			$f['exam_certificate_frame']['options'] = array(
				'none'    => __( 'None', 'yalla-exams' ),
				'default' => __( 'Classic', 'yalla-exams' ),
				'double'  => __( 'Double line', 'yalla-exams' ),
				'corners' => __( 'Corners', 'yalla-exams' ),
				'band'    => __( 'Side band', 'yalla-exams' ),
			);
		}
		if ( isset( $f['cert_template'] ) ) {
			$tpls = Lms::active() ? (array) Lms::certificate_templates() : array();
			$opts = array( '' => Lms::active() ? __( 'Yalla LMS default template', 'yalla-exams' ) : __( 'Built-in design (title, text and frame below)', 'yalla-exams' ) );
			foreach ( $tpls as $k => $label ) {
				$opts[ (string) $k ] = is_array( $label ) ? (string) ( $label['label'] ?? $k ) : (string) $label;
			}
			if ( Lms::active() ) {
				$opts['builtin'] = __( 'Built-in design (title, text and frame below)', 'yalla-exams' );
			}
			$f['cert_template']['options'] = $opts;
			$f['cert_template']['help']    = Lms::active() ? __( 'Yalla LMS templates are designed in Yalla LMS › Certificates. The PDF attached to emails always uses the built-in design.', 'yalla-exams' ) : __( 'Title, text, frame and background below shape the certificate.', 'yalla-exams' );
		}
		return $f;
	}

	public function tabs( $tabs ) {
		$tabs['certificates'] = array( __( 'Certificates', 'yalla-exams' ), 'award', '' );
		return $tabs;
	}

	public function general( $f ) {
		if ( isset( $f['columns_in_excel_export'] ) && 'WP4' === $f['columns_in_excel_export']['owner'] ) {
			$f['columns_in_excel_export']['label']   = __( 'Columns in result exports', 'yalla-exams' );
			$f['columns_in_excel_export']['group']   = __( 'Result exports', 'yalla-exams' );
			$f['columns_in_excel_export']['help']    = __( 'For CSV and Excel files. Student, exam, email, phone and attempt are always included; question columns appear when one exam is exported.', 'yalla-exams' );
			$f['columns_in_excel_export']['options'] = array_merge(
				(array) $f['columns_in_excel_export']['options'],
				array(
					'Report ID'   => __( 'Result ID', 'yalla-exams' ),
					'User ID'     => __( 'User ID', 'yalla-exams' ),
					'Rating'      => __( 'Rating', 'yalla-exams' ),
					'Exam page'   => __( 'Exam page', 'yalla-exams' ),
					'Certificate' => __( 'Certificate', 'yalla-exams' ),
					'Admin note'  => __( 'Staff note', 'yalla-exams' ),
					'IP address'  => __( 'IP address', 'yalla-exams' ),
				)
			);
		}
		$g    = __( 'Certificates without Yalla LMS', 'yalla-exams' );
		$more = array(
			'certificate_verify_page' => array(
				'type'  => 'page',
				'label' => __( 'Verification page', 'yalla-exams' ),
				'help'  => __( 'Anyone can check a certificate ID here. The page gets the [yalla_exams_certificate_verify] form. With Yalla LMS, its own verification page is used.', 'yalla-exams' ),
			),
			'certificate_code_format' => array(
				'type'    => 'text',
				'default' => 'YE-{year}-{number}',
				'label'   => __( 'Certificate ID format', 'yalla-exams' ),
				'help'    => __( 'Use {year}, {number}, {exam} and {random}.', 'yalla-exams' ),
			),
			'certificate_signer_name' => array(
				'type'  => 'text',
				'label' => __( 'Signed by', 'yalla-exams' ),
			),
			'certificate_signer_role' => array(
				'type'  => 'text',
				'label' => __( 'Signer’s title', 'yalla-exams' ),
			),
			'certificate_logo'        => array(
				'type'    => 'image',
				'default' => 0,
				'label'   => __( 'Logo on certificates and emails', 'yalla-exams' ),
				'help'    => __( 'A PNG or JPEG. Empty uses the site logo.', 'yalla-exams' ),
			),
		);
		foreach ( $more as $k => $v ) {
			$f[ $k ] = array_merge(
				array(
					'default' => '',
					'tab'     => 'certificates',
					'group'   => $g,
					'owner'   => 'WP4',
				),
				$v
			);
		}
		return $f;
	}
}
