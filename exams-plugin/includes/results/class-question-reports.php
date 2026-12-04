<?php
/**
 * "Report this question": students flag a question from the exam player
 * (reason + text). Reports are listed per exam in Yalla Admin › Exam Results ›
 * Reports, where the exam's team resolves or dismisses them. Each report goes
 * to the admin and the exam's instructors on WhatsApp (first) and by email
 * (Settings › Email › Admin emails › Question reported in an exam).
 *
 * Admin action: admin-post.php?action=yalla_qreport_status (nonce, exam team).
 *
 * @package YallaExams
 */

namespace YallaExams\Results;

use YallaExams\Grading\Attempts;
use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\Hooks;
use YallaExams\Core\Installer;
use YallaExams\Core\Lms;
use YallaExams\Core\Mailer;
use YallaExams\Core\Rest;
use YallaExams\Models\Question;

use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

final class Question_Reports {

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'admin_post_yalla_qreport_status', array( $this, 'handle_status' ) );
	}

	public static function t() {
		return Installer::table( 'question_reports' );
	}

	/** Reasons a student can pick. */
	public static function reasons() {
		return array(
			'wrong_answer' => __( 'The marked answer is wrong', 'yalla-exams' ),
			'unclear'      => __( 'The question is unclear', 'yalla-exams' ),
			'typo'         => __( 'Typo or broken text', 'yalla-exams' ),
			'media'        => __( 'An image or file doesn’t load', 'yalla-exams' ),
			'other'        => __( 'Something else', 'yalla-exams' ),
		);
	}

	public static function status_labels() {
		return array(
			'open'      => __( 'Open', 'yalla-exams' ),
			'resolved'  => __( 'Resolved', 'yalla-exams' ),
			'dismissed' => __( 'Dismissed', 'yalla-exams' ),
		);
	}

	public function routes() {
		register_rest_route(
			Rest::NS,
			'/player/report',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'create' ),
			)
		);
	}

	/** A student reports a question of their attempt. */
	public function create( WP_REST_Request $r ) {
		global $wpdb;
		$a = Attempts::by_token( (string) $r->get_param( 'token' ) );
		if ( ! $a || ( $a['user_id'] && get_current_user_id() !== (int) $a['user_id'] ) ) {
			return new WP_Error( 'not_found', __( 'This attempt isn’t available. Reload the page.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		$qid = (int) $r->get_param( 'question' );
		if ( ! in_array( $qid, array_map( 'intval', wp_list_pluck( $a['questions'], 'id' ) ), true ) ) {
			return new WP_Error( 'question', __( 'That question isn’t in this exam.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		$reason = sanitize_key( (string) $r->get_param( 'reason' ) );
		$reason = isset( self::reasons()[ $reason ] ) ? $reason : 'other';
		$body   = mb_substr( sanitize_textarea_field( (string) $r->get_param( 'text' ) ), 0, 2000 );
		if ( 'other' === $reason && '' === trim( $body ) ) {
			return new WP_Error( 'text', __( 'Tell us what’s wrong with this question.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		$dup = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . self::t() . " WHERE attempt_id = %d AND question_id = %d AND status = 'open'", $a['id'], $qid ) ); // phpcs:ignore WordPress.DB
		if ( $dup ) {
			return new WP_Error( 'done', __( 'You already reported this question. Thanks.', 'yalla-exams' ), array( 'status' => 409 ) );
		}
		$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			self::t(),
			array(
				'exam_id'     => (int) $a['exam_id'],
				'question_id' => $qid,
				'attempt_id'  => (int) $a['id'],
				'user_id'     => (int) $a['user_id'],
				'reason'      => $reason,
				'body'        => $body,
				'status'      => 'open',
				'created_at'  => gmdate( 'Y-m-d H:i:s' ),
			)
		);
		$row = self::get( (int) $wpdb->insert_id );
		self::notify( $row, $a );
		/**
		 * Fires when a student reports a question.
		 *
		 * @param array $row Report.
		 */
		Hooks::fire( 'question_reported', $row );
		return array(
			'id'      => (int) $row['id'],
			'message' => __( 'Thanks. Your report was sent to the instructor.', 'yalla-exams' ),
		);
	}

	public static function get( $id ) {
		global $wpdb;
		return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE id = %d', $id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	/**
	 * Reports of one exam (or of every exam in $exams), newest first.
	 *
	 * @param int        $exam   Exam (0 = all in scope).
	 * @param array|null $exams  Exams the viewer may see (null = all).
	 * @param string     $status open | resolved | dismissed | '' (all).
	 */
	public static function find( $exam, $exams = null, $status = 'open', $limit = 200 ) {
		global $wpdb;
		$where = array( '1=1' );
		$vals  = array();
		if ( $exam ) {
			$where[] = 'exam_id = %d';
			$vals[]  = (int) $exam;
		}
		if ( null !== $exams ) {
			$where[] = 'exam_id IN (' . ( $exams ? implode( ',', array_map( 'intval', $exams ) ) : '0' ) . ')';
		}
		if ( '' !== $status ) {
			$where[] = 'status = %s';
			$vals[]  = $status;
		}
		$sql = 'SELECT * FROM ' . self::t() . ' WHERE ' . implode( ' AND ', $where ) . ' ORDER BY id DESC LIMIT ' . max( 1, min( 1000, (int) $limit ) );
		return (array) $wpdb->get_results( $vals ? $wpdb->prepare( $sql, $vals ) : $sql, ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	/** Open reports per exam: exam id => count. */
	public static function open_counts( $exams = null ) {
		global $wpdb;
		$sql = 'SELECT exam_id, COUNT(*) n FROM ' . self::t() . " WHERE status = 'open'" . ( null !== $exams ? ' AND exam_id IN (' . ( $exams ? implode( ',', array_map( 'intval', $exams ) ) : '0' ) . ')' : '' ) . ' GROUP BY exam_id';
		$out = array();
		foreach ( (array) $wpdb->get_results( $sql, ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB
			$out[ (int) $r['exam_id'] ] = (int) $r['n'];
		}
		return $out;
	}

	/** The exam's instructors: its course team, or its author outside a course. */
	public static function instructors( $exam_id ) {
		$course = Access::course_of( (int) $exam_id );
		$ids    = $course ? array_map( 'intval', (array) Lms::course_team( $course ) ) : array();
		$ids[]  = (int) get_post_field( 'post_author', (int) $exam_id );
		return array_values( array_unique( array_filter( $ids ) ) );
	}

	/** WhatsApp first, then email, to the admins and the exam's instructors. */
	private static function notify( array $row, array $a ) {
		$exam  = get_the_title( (int) $row['exam_id'] );
		$q     = Question::get( (int) $row['question_id'] );
		$qtext = $q ? wp_trim_words( wp_strip_all_tags( '' !== (string) $q['title'] ? $q['title'] : $q['content'] ), 20 ) : '#' . $row['question_id'];
		$who   = Results::person( $a )['name'];
		$link  = Admin::url( 'exams-reports', array( 'exam' => (int) $row['exam_id'] ) );
		// Built for each person in their own language (their profile language, else the site's), not the student's.
		$build  = function () use ( $row, $who, $exam, $qtext, $link ) {
			$reason = self::reasons()[ $row['reason'] ] ?? $row['reason'];
			return array(
				/* translators: %s: exam */
				sprintf( __( 'Question reported in “%s”', 'yalla-exams' ), $exam ),
				/* translators: 1: student 2: exam 3: question 4: reason 5: student's text 6: link */
				sprintf( __( "%1\$s reported a question in “%2\$s”.\n\nQuestion: %3\$s\nReason: %4\$s\n%5\$s\n\nReview it: %6\$s", 'yalla-exams' ), $who, $exam, $qtext, $reason, $row['body'], $link ),
			);
		};
		$admins = get_users(
			array(
				'capability' => 'manage_yalla_exams',
				'fields'     => 'ID',
				'number'     => 20,
			)
		);
		$people = array_values( array_unique( array_map( 'intval', array_merge( (array) $admins, self::instructors( (int) $row['exam_id'] ) ) ) ) );
		// WhatsApp: Settings › Notifications › WhatsApp notifications (Waabek), to everyone with a number.
		$wa = Lms::waabek();
		if ( $wa && Lms::enabled( 'notifications.whatsapp_notifications_waabek' ) ) {
			foreach ( $people as $uid ) {
				$phone = preg_replace( '/\D/', '', (string) get_user_meta( $uid, Lms::PHONE_META, true ) );
				if ( '' !== $phone ) {
					$sw = Mailer::switch_to_person( $uid );
					$wa->send_message( '+' . $phone, $build()[1] );
					if ( $sw ) {
						restore_previous_locale();
					}
				}
			}
		}
		if ( ! Mailer::on( 'admin_emails_question_reported_in_an_exam' ) ) {
			return;
		}
		// Exam › Advanced: email the author (the exam's instructors) and / or the site admin.
		$s  = \YallaExams\Models\Exam::settings( (int) $row['exam_id'] );
		$to = array();
		if ( ! empty( $s['question_reporting_mail_to_admin_on'] ) ) {
			$to[] = strtolower( (string) get_option( 'admin_email' ) );
		}
		if ( ! empty( $s['questions_reporting_mail_on'] ) ) {
			foreach ( self::instructors( (int) $row['exam_id'] ) as $uid ) {
				$u = get_userdata( $uid );
				if ( $u && is_email( $u->user_email ) ) {
					$to[] = strtolower( $u->user_email );
				}
			}
		}
		foreach ( array_unique( array_filter( $to, 'is_email' ) ) as $email ) {
			Mailer::as_recipient(
				$email,
				function () use ( $email, $build, $row, $who, $exam, $qtext, $link ) {
					list( $subject, $text ) = $build();
					// Settings › Question reports email: subject and message with {question}, {exam}, {report} and {user}.
					$map   = array(
						'{question}' => esc_html( $qtext ),
						'{exam}'     => esc_html( $exam ),
						'{report}'   => esc_html( trim( ( self::reasons()[ $row['reason'] ] ?? $row['reason'] ) . ( '' !== trim( (string) $row['body'] ) ? ' — ' . $row['body'] : '' ) ) ),
						'{user}'     => esc_html( $who ),
					);
					$sub   = trim( (string) \YallaExams\Core\Settings::get( 'report_email_subject', '' ) );
					$msg   = (string) \YallaExams\Core\Settings::get( 'report_email_message', '' );
					$alias = array();
					foreach ( $map as $k => $v ) {
						$alias[ '%%' . trim( $k, '{}' ) . '%%' ] = $v;
					}
					$subject = '' !== $sub && 'A question was reported' !== $sub ? wp_strip_all_tags( strtr( $sub, $map + $alias ) ) : $subject;
					$body    = '' !== trim( wp_strip_all_tags( $msg ) ) ? wpautop( wp_kses_post( strtr( $msg, $map + $alias ) ) ) : wpautop( esc_html( $text ) );
					$html    = \YallaExams\Mail\Email::wrap(
						array(
							'title'  => $subject,
							'body'   => $body,
							'button' => array(
								'label' => __( 'Review the report', 'yalla-exams' ),
								'url'   => $link,
							),
						)
					);
					return \YallaExams\Mail\Email::send( $email, $subject, $html, array( 'Content-Type: text/html; charset=UTF-8' ) );
				}
			);
		}
	}

	/** Resolve or dismiss (or reopen) a report. */
	public function handle_status() {
		global $wpdb;
		check_admin_referer( 'yalla_qreport_status' );
		$row = self::get( isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0 );
		if ( ! $row || ! Access::can_manage( (int) $row['exam_id'] ) ) {
			wp_die( esc_html__( 'You can’t change this report.', 'yalla-exams' ), 403 );
		}
		$st = isset( $_POST['status'] ) ? sanitize_key( $_POST['status'] ) : '';
		if ( isset( self::status_labels()[ $st ] ) && yalla_exams()->gate()->can_write() ) {
			$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				self::t(),
				array(
					'status'      => $st,
					'resolved_by' => 'open' === $st ? 0 : get_current_user_id(),
					'resolved_at' => 'open' === $st ? null : gmdate( 'Y-m-d H:i:s' ),
				),
				array( 'id' => (int) $row['id'] )
			);
			Admin::flash( array( 'ok', 'resolved' === $st ? __( 'Report marked as resolved.', 'yalla-exams' ) : ( 'dismissed' === $st ? __( 'Report dismissed.', 'yalla-exams' ) : __( 'Report reopened.', 'yalla-exams' ) ) ) );
		}
		$back = isset( $_POST['back'] ) ? esc_url_raw( wp_unslash( $_POST['back'] ) ) : '';
		wp_safe_redirect( '' !== $back ? $back : Admin::url( 'exams-reports', array( 'exam' => (int) $row['exam_id'] ) ) );
		exit;
	}
}
