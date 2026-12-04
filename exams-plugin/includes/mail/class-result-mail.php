<?php
/**
 * Result emails: to the student, and to staff (the site admin, the exam's
 * author and more addresses). Per-exam message and subject with variables,
 * the answers in the email or as a PDF, the score-range message and its
 * file, the certificate, a sender per exam, a test email and sending again.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Mail;

use YallaExams\Certificates\Certificates;
use YallaExams\Core\Admin;
use YallaExams\Core\Mailer;
use YallaExams\Core\UI;
use YallaExams\Models\Attempt;
use YallaExams\Models\Exam;
use YallaExams\Models\Question;
use YallaExams\Player\Player;
use YallaExams\Player\Vars;
use YallaExams\Results\Result_Pdf;
use YallaExams\Results\Results;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Result_Mail {

	/** @var string[] Files to delete after sending. */
	private static $temp = array();

	public function register() {
		add_action( 'yalla_exams_result', array( $this, 'send' ), 50 );
	}

	/**
	 * Final result: the student's email, then staff's.
	 *
	 * @param array $a Attempt.
	 */
	public function send( $a ) {
		if ( ! is_array( $a ) || empty( $a['exam_id'] ) || 'graded' !== ( $a['status'] ?? '' ) ) {
			return;
		}
		$s = Exam::settings( $a['exam_id'] );
		if ( ! empty( $s['email_student'] ) && ( empty( $s['email_only_passed'] ) || (int) $a['passed'] ) ) {
			$key = ! empty( $a['graded_by_hand'] ) ? 'student_emails_exam_graded_manual_review' : 'student_emails_quiz_or_exam_completed';
			if ( Mailer::on( $key, (int) $a['user_id'] ) ) {
				self::to_student( $a );
			}
		}
		if ( ! empty( $s['email_admin'] ) && ( empty( $s['send_mail_to_admin_by_pass_score_on'] ) || (int) $a['passed'] ) ) {
			self::to_staff( $a );
		}
	}

	/* ------------------------------------------------------------ recipients */

	/** The student's address ('' when none). */
	public static function student_address( array $a ) {
		$u  = $a['user_id'] ? get_userdata( (int) $a['user_id'] ) : null;
		$to = $u ? (string) $u->user_email : (string) ( $a['guest']['email'] ?? '' );
		return is_email( $to ) ? $to : '';
	}

	/** Staff addresses for an exam. */
	public static function staff_addresses( array $a ) {
		$s  = Exam::settings( $a['exam_id'] );
		$to = array();
		if ( ! isset( $s['exam_send_mail_to_site_admin'] ) || ! empty( $s['exam_send_mail_to_site_admin'] ) ) {
			$to[] = (string) get_option( 'admin_email' );
		}
		if ( ! empty( $s['exam_email_author'] ) ) {
			$author = get_userdata( (int) get_post_field( 'post_author', (int) $a['exam_id'] ) );
			if ( $author ) {
				$to[] = (string) $author->user_email;
			}
		}
		foreach ( preg_split( '/[\s,;]+/', (string) ( $s['exam_additional_emails'] ?? '' ) ) as $e ) {
			$to[] = trim( $e );
		}
		return array_values( array_unique( array_map( 'strtolower', array_filter( $to, 'is_email' ) ) ) );
	}

	/* --------------------------------------------------------------- sending */

	/**
	 * Emails the student.
	 *
	 * @param array  $a  Attempt.
	 * @param string $to Address instead of the student's (tests).
	 * @return bool
	 */
	public static function to_student( array $a, $to = '' ) {
		$to = '' !== $to ? $to : self::student_address( $a );
		if ( '' === $to ) {
			return false;
		}
		Mailer::learner_locale( array( $a ), 'user_id' );
		list( $subject, $html, $files, $headers ) = self::build( $a, 'student' );
		$ok                                       = Email::send( $to, $subject, $html, $headers, $files );
		Mailer::restore_locale();
		self::cleanup();
		return $ok;
	}

	/**
	 * Emails staff, each in their own language.
	 *
	 * @param array    $a  Attempt.
	 * @param string[] $to Addresses instead of the exam's (tests).
	 * @return bool At least one sent.
	 */
	public static function to_staff( array $a, array $to = array() ) {
		$to = $to ? $to : self::staff_addresses( $a );
		$ok = false;
		foreach ( $to as $email ) {
			$sent = Mailer::as_recipient(
				$email,
				function () use ( $a, $email ) {
					list( $subject, $html, $files, $headers ) = self::build( $a, 'staff' );
					return Email::send( $email, $subject, $html, $headers, $files );
				}
			);
			$ok   = $ok || (bool) $sent;
			self::cleanup();
		}
		return $ok;
	}

	/** Sends a graded result again (staff action). */
	public static function resend( array $a, $who = 'student' ) {
		return 'admin' === $who ? self::to_staff( $a ) : self::to_student( $a );
	}

	/**
	 * A test email: the exam's latest graded attempt, else a sample one.
	 *
	 * @param int    $exam_id Exam.
	 * @param string $to      Address.
	 * @param string $which   student | admin.
	 * @return true|WP_Error
	 */
	public static function test( $exam_id, $to, $which = 'student' ) {
		$p = get_post( (int) $exam_id );
		if ( ! $p || Exam::TYPE !== $p->post_type ) {
			return new WP_Error( 'exam', __( 'Save the exam first.', 'yalla-exams' ) );
		}
		$rows       = Results::find(
			array(
				'exam'  => (int) $exam_id,
				'group' => 'any',
				'limit' => 1,
			)
		)['rows'];
		$rows       = array_values(
			array_filter(
				$rows,
				function ( $r ) {
					return 'graded' === $r['status'];
				}
			)
		);
		$a          = $rows ? $rows[0] : self::sample( (int) $exam_id );
		$a['_test'] = true;
		$ok         = 'admin' === $which ? self::to_staff( $a, array( $to ) ) : self::to_student( $a, $to );
		return $ok ? true : new WP_Error( 'mail', __( 'The email couldn’t be sent. Check the site’s email setup.', 'yalla-exams' ) );
	}

	/** A made-up graded attempt for test emails. */
	private static function sample( $exam_id ) {
		$s   = Exam::settings( $exam_id );
		$ids = array();
		foreach ( Exam::items( $exam_id ) as $it ) {
			if ( ! empty( $it['q'] ) ) {
				$ids[] = array( 'id' => (int) $it['q'] );
			}
			if ( count( $ids ) >= 5 ) {
				break;
			}
		}
		$u = wp_get_current_user();
		return array(
			'id'          => 0,
			'exam_id'     => $exam_id,
			'user_id'     => (int) $u->ID,
			'guest'       => array(),
			'status'      => 'graded',
			'passed'      => 1,
			'percent'     => max( 80, (int) $s['pass_mark'] ),
			'score'       => 8,
			'max_score'   => 10,
			'time_spent'  => 754,
			'attempt'     => 1,
			'course_id'   => 0,
			'questions'   => $ids,
			'responses'   => array(),
			'code'        => 'TEST-0000',
			'token'       => '',
			'note'        => '',
			'extra'       => '',
			'started_at'  => gmdate( 'Y-m-d H:i:s', time() - 800 ),
			'finished_at' => gmdate( 'Y-m-d H:i:s' ),
			'violations'  => 0,
			'rating'      => null,
			'anonymous'   => 0,
		);
	}

	/* -------------------------------------------------------------- building */

	/**
	 * Subject, HTML, attachments and headers of a result email.
	 *
	 * @param array  $a   Attempt.
	 * @param string $who student | staff.
	 * @return array{0:string,1:string,2:string[],3:string[]}
	 */
	public static function build( array $a, $who ) {
		$s     = Exam::settings( $a['exam_id'] );
		$view  = Player::result_view( $a );
		$vals  = self::values( $a, $view );
		$exam  = get_the_title( (int) $a['exam_id'] );
		$staff = 'staff' === $who;
		$name  = Results::person( $a )['name'];
		$link  = ! empty( $a['id'] ) && empty( $a['_test'] ) ? Player::result_url( $a ) : get_permalink( (int) $a['exam_id'] );

		// Subject.
		$custom = trim( (string) ( $s['exam_email_config_from_subject'] ?? '' ) );
		if ( '' !== $custom && ( ! $staff || ! empty( $s['exam_use_subject_for_admin_email'] ) ) ) {
			$subject = Vars::fill( $custom, $vals );
		} elseif ( $staff ) {
			/* translators: 1: student 2: exam 3: score */
			$subject = sprintf( __( '%1$s finished %2$s · %3$s', 'yalla-exams' ), $name, $exam, ( (float) $a['percent'] + 0 ) . '%' );
		} else {
			/* translators: %s: exam */
			$subject = sprintf( __( 'Your result: %s', 'yalla-exams' ), $exam );
		}
		if ( ! empty( $a['_test'] ) ) {
			$subject = '[' . __( 'Test', 'yalla-exams' ) . '] ' . $subject;
		}

		// Message.
		$msg = (string) ( $staff ? ( $s['exam_mail_message_admin'] ?? '' ) : ( $s['exam_mail_message'] ?? '' ) );
		if ( '' !== trim( wp_strip_all_tags( $msg, true ) ) || false !== strpos( $msg, '<img' ) ) {
			$body = wpautop( Vars::fill( $msg, $vals ) );
		} elseif ( $staff ) {
			/* translators: 1: student 2: exam */
			$body = '<p style="margin:0 0 6px">' . esc_html( sprintf( __( '%1$s finished “%2$s”.', 'yalla-exams' ), $name, $exam ) ) . '</p>';
			$p    = Results::person( $a );
			if ( '' !== $p['email'] ) {
				$body .= '<p style="margin:0;color:#71717a;font-size:13px">' . esc_html( $p['email'] . ( '' !== $p['phone'] ? ' · ' . $p['phone'] : '' ) ) . '</p>';
			}
		} else {
			$first = (string) ( $vals['user_first_name'] ?? '' );
			/* translators: %s: first name */
			$hello = '' !== $first ? sprintf( __( 'Hi %s,', 'yalla-exams' ), wp_specialchars_decode( $first ) ) : __( 'Hi,', 'yalla-exams' );
			/* translators: %s: exam */
			$body = '<p style="margin:0 0 6px">' . esc_html( $hello ) . '</p><p style="margin:0">' . esc_html( sprintf( __( 'You finished “%s”. Here is your result.', 'yalla-exams' ), $exam ) ) . '</p>';
		}

		// Score card and answers.
		$table  = $staff ? ! isset( $s['exam_send_results_admin'] ) || ! empty( $s['exam_send_results_admin'] ) : ! empty( $s['exam_send_results_user'] );
		$as_pdf = ! $staff && 'pdf' === (string) ( $s['exam_send_results_type'] ?? '' );
		$no_img = ! empty( $staff ? $s['send_results_admin_without_img'] : $s['send_results_user_without_img'] );
		$body  .= self::results_block( $a, $view, $table && ! $as_pdf, $no_img, $staff ? array() : $s );

		// Score-range message.
		$range_on = $staff ? ! empty( $s['exam_send_interval_msg_to_admin'] ) : ! empty( $s['exam_send_interval_msg'] );
		$files    = array();
		if ( $range_on && '' !== trim( wp_strip_all_tags( (string) $view['range_msg'] ) ) ) {
			$body .= '<div style="margin:18px 0 0;padding:14px 16px;border-radius:12px;background:#f4f4f5" dir="auto">' . wp_kses_post( $view['range_msg'] ) . '</div>';
		}
		if ( $range_on ) {
			foreach ( (array) $view['ranges'] as $r ) {
				$f = self::local_file( (string) ( $r['file'] ?? '' ) );
				if ( $f ) {
					$files[] = $f;
				}
			}
		}

		// The result as a PDF.
		if ( ! $staff && ( ! empty( $s['exam_send_results_user_pdf'] ) || $as_pdf ) && class_exists( Result_Pdf::class ) ) {
			$pdf = Result_Pdf::render( $a, array( 'answers' => $table || $as_pdf ) );
			$f   = '' !== $pdf ? self::temp_file( Result_Pdf::file_name( $a ), $pdf ) : '';
			if ( $f ) {
				$files[] = $f;
			}
		}

		// Certificate.
		$cert = class_exists( Certificates::class ) && ! empty( $s['cert_on'] ) && ! empty( $a['id'] ) ? Certificates::of_attempt( $a ) : null;
		$note = '';
		if ( $cert ) {
			$send = $staff ? ! empty( $s['exam_send_certificate_to_admin'] ) : empty( $s['certificate_without_send_on'] );
			if ( $send ) {
				$pdf = Certificates::pdf( $cert );
				$f   = '' !== $pdf ? self::temp_file( Certificates::file_name( $cert ), $pdf ) : '';
				if ( $f ) {
					$files[] = $f;
				}
			}
			if ( ! $staff ) {
				$note = esc_html__( 'You earned a certificate.', 'yalla-exams' ) . ' <a href="' . esc_url( Certificates::url( $cert ) ) . '" style="color:inherit">' . esc_html__( 'Open your certificate', 'yalla-exams' ) . '</a>';
			}
		}

		$html = Email::wrap(
			array(
				'title'     => $staff ? __( 'New exam result', 'yalla-exams' ) : $exam,
				'preheader' => $view['pending'] ? __( 'Your answers are waiting for grading.', 'yalla-exams' ) : sprintf( /* translators: %s: score */ __( 'Score %s', 'yalla-exams' ), ( (float) $a['percent'] + 0 ) . '%' ),
				'body'      => $body,
				'button'    => $staff
					? ( ! empty( $a['id'] ) ? array(
						'label' => __( 'Open the result', 'yalla-exams' ),
						'url'   => Admin::url( 'results', array( 'attempt' => (int) $a['id'] ) ),
					) : null )
					: array(
						'label' => __( 'See your result', 'yalla-exams' ),
						'url'   => $link,
					),
				'note'      => $note,
			)
		);
		return array( $subject, $html, $files, Email::headers( $s ) );
	}

	/** Message variables, with the email's own ones. */
	public static function values( array $a, array $view ) {
		$vals                     = class_exists( Vars::class ) ? Vars::values( $a, $view ) : array();
		$st                       = $view['stats'];
		$vals['interval_message'] = (string) ( $view['range_msg'] ?? ( $vals['interval_message'] ?? '' ) );
		$vals['result_link']      = esc_url( ! empty( $a['id'] ) && empty( $a['_test'] ) ? Player::result_url( $a ) : get_permalink( (int) $a['exam_id'] ) );
		$vals['passed_text']      = esc_html( (int) $a['passed'] ? __( 'You passed.', 'yalla-exams' ) : __( 'You didn’t pass this time.', 'yalla-exams' ) );
		$vals['wrong_count']      = (string) ( (int) $st['wrong'] + (int) $st['partial'] );
		$vals['skipped_count']    = (string) (int) $st['skipped'];
		$vals['results_table']    = self::results_block( $a, $view, true, false, array() );
		/**
		 * Variables of the result emails.
		 *
		 * @param array $vals name => HTML-safe value.
		 * @param array $a    Attempt.
		 */
		return (array) apply_filters( 'yalla_exams_email_variables', $vals, $a );
	}

	/**
	 * The score card and the answers.
	 *
	 * @param array $a      Attempt.
	 * @param array $view   Player::result_view().
	 * @param bool  $table  With the answers.
	 * @param bool  $no_img Leave images out.
	 * @param array $s      Exam settings for the right / wrong messages (empty for staff).
	 * @return string HTML.
	 */
	public static function results_block( array $a, array $view, $table, $no_img, array $s ) {
		$rows = $view['rows'];
		if ( $table ) {
			$qs = Question::many( array_filter( array_map( 'intval', wp_list_pluck( $rows, 'qid' ) ) ) );
			foreach ( $rows as &$r ) {
				$q        = $qs[ (int) $r['qid'] ] ?? null;
				$r['img'] = '';
				$r['msg'] = '';
				if ( ! $q || ! empty( $r['info'] ) ) {
					continue;
				}
				if ( ! $no_img && preg_match( '/<img[^>]+src=["\']([^"\']+)["\']/i', (string) $q['content'], $m ) ) {
					$r['img'] = $m[1];
				}
				$right = ! empty( $r['correct'] );
				if ( $right && ! empty( $s['right_answer_message_user_mail'] ) ) {
					$r['msg'] = (string) ( $q['settings']['right_msg'] ?? '' );
				} elseif ( ! $right && $r['scored'] && ! empty( $s['wrong_answer_message_user_mail'] ) ) {
					$r['msg'] = (string) ( $q['settings']['wrong_msg'] ?? '' );
				}
			}
			unset( $r );
		}
		$st = $view['stats'];
		$es = Exam::settings( $a['exam_id'] );
		ob_start();
		UI::template(
			'email/results',
			array(
				'card'  => array(
					'percent'    => (float) $a['percent'],
					'score'      => (float) $a['score'],
					'max'        => (float) $a['max_score'],
					'passed'     => (int) $a['passed'],
					'pending'    => 'pending' === $a['status'],
					'pass_label' => (string) $view['pass_label'],
					'time'       => $a['time_spent'] ? Results::duration( (int) $a['time_spent'] ) : '',
					'correct'    => (int) $st['correct'],
					'wrong'      => (int) $st['wrong'] + (int) $st['partial'],
					'skipped'    => (int) $st['skipped'],
					'show_score' => 'none' !== (string) ( $es['show_score_as'] ?? '' ),
				),
				'rows'  => $rows,
				'table' => $table,
				'dir'   => Email::rtl() ? 'rtl' : 'ltr',
				'brand' => Email::brand(),
			)
		);
		return (string) ob_get_clean();
	}

	/* ----------------------------------------------------------------- files */

	/** A media file of this site as a local path ('' when it isn't one). */
	private static function local_file( $url ) {
		if ( '' === $url ) {
			return '';
		}
		$id   = attachment_url_to_postid( $url );
		$path = $id ? (string) get_attached_file( $id ) : '';
		return '' !== $path && is_readable( $path ) && filesize( $path ) < 10 * MB_IN_BYTES ? $path : '';
	}

	/** Writes bytes to a temporary file with a readable name. */
	private static function temp_file( $name, $bytes ) {
		$dir = trailingslashit( get_temp_dir() ) . 'yalla-exams-' . wp_generate_password( 12, false );
		if ( ! wp_mkdir_p( $dir ) ) {
			return '';
		}
		$file = $dir . '/' . sanitize_file_name( $name );
		if ( false === file_put_contents( $file, $bytes ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents -- a temporary attachment.
			return '';
		}
		self::$temp[] = $file;
		return $file;
	}

	/** Deletes the temporary files. */
	private static function cleanup() {
		foreach ( self::$temp as $f ) {
			wp_delete_file( $f );
			@rmdir( dirname( $f ) ); // phpcs:ignore WordPress.PHP.NoSilencedErrors,WordPress.WP.AlternativeFunctions.file_system_operations_rmdir -- our own empty temp folder.
		}
		self::$temp = array();
	}
}
