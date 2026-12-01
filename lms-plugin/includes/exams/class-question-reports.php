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
 * @package YallaLMS
 */

namespace YallaLMS\Exams;

use WP_Error;
use WP_REST_Request;
use YallaLMS\Core\Installer;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

final class Question_Reports {

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'admin_post_yalla_qreport_status', array( $this, 'handle_status' ) );
	}

	public static function t() {
		return Installer::table( 'question_reports' );
	}

	public static function create_table() {
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		dbDelta(
			'CREATE TABLE ' . self::t() . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			exam_id bigint(20) unsigned NOT NULL,
			question_id bigint(20) unsigned NOT NULL,
			attempt_id bigint(20) unsigned NOT NULL DEFAULT 0,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			reason varchar(20) NOT NULL DEFAULT 'other',
			body text NULL,
			status varchar(12) NOT NULL DEFAULT 'open',
			created_at datetime NOT NULL,
			resolved_by bigint(20) unsigned NOT NULL DEFAULT 0,
			resolved_at datetime NULL,
			PRIMARY KEY  (id),
			KEY exam_status (exam_id, status),
			KEY question_id (question_id)
		) " . $wpdb->get_charset_collate() . ';'
		);
	}

	/** Reasons a student can pick. */
	public static function reasons() {
		return array(
			'wrong_answer' => __( 'The marked answer is wrong', 'yalla-lms' ),
			'unclear'      => __( 'The question is unclear', 'yalla-lms' ),
			'typo'         => __( 'Typo or broken text', 'yalla-lms' ),
			'media'        => __( 'An image or file doesn’t load', 'yalla-lms' ),
			'other'        => __( 'Something else', 'yalla-lms' ),
		);
	}

	public static function status_labels() {
		return array(
			'open'      => __( 'Open', 'yalla-lms' ),
			'resolved'  => __( 'Resolved', 'yalla-lms' ),
			'dismissed' => __( 'Dismissed', 'yalla-lms' ),
		);
	}

	public function routes() {
		register_rest_route(
			'yalla-lms/v1',
			'/exam/report',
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
			return new WP_Error( 'not_found', __( 'This attempt isn’t available. Reload the page.', 'yalla-lms' ), array( 'status' => 404 ) );
		}
		$qid = (int) $r->get_param( 'question' );
		if ( ! in_array( $qid, array_map( 'intval', wp_list_pluck( $a['questions'], 'id' ) ), true ) ) {
			return new WP_Error( 'question', __( 'That question isn’t in this exam.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$reason = sanitize_key( (string) $r->get_param( 'reason' ) );
		$reason = isset( self::reasons()[ $reason ] ) ? $reason : 'other';
		$body   = mb_substr( sanitize_textarea_field( (string) $r->get_param( 'text' ) ), 0, 2000 );
		if ( 'other' === $reason && '' === trim( $body ) ) {
			return new WP_Error( 'text', __( 'Tell us what’s wrong with this question.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$dup = $wpdb->get_var( $wpdb->prepare( 'SELECT id FROM ' . self::t() . " WHERE attempt_id = %d AND question_id = %d AND status = 'open'", $a['id'], $qid ) ); // phpcs:ignore WordPress.DB
		if ( $dup ) {
			return new WP_Error( 'done', __( 'You already reported this question. Thanks.', 'yalla-lms' ), array( 'status' => 409 ) );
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
		do_action( 'yalla_lms_question_reported', $row );
		return array(
			'id'      => (int) $row['id'],
			'message' => __( 'Thanks. Your report was sent to the instructor.', 'yalla-lms' ),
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
		$course = Exam_Admin::course_of( (int) $exam_id );
		$ids    = $course ? array_map( 'intval', (array) \YallaLMS\Courses\Course::team( $course ) ) : array();
		$ids[]  = (int) get_post_field( 'post_author', (int) $exam_id );
		return array_values( array_unique( array_filter( $ids ) ) );
	}

	/** WhatsApp first, then email, to the admins and the exam's instructors. */
	private static function notify( array $row, array $a ) {
		$exam  = get_the_title( (int) $row['exam_id'] );
		$q     = Questions::get( (int) $row['question_id'] );
		$qtext = $q ? wp_trim_words( wp_strip_all_tags( '' !== (string) $q['title'] ? $q['title'] : $q['content'] ), 20 ) : '#' . $row['question_id'];
		$who   = Exam_Admin::person( $a )['name'];
		$link  = Yalla_Admin::url(
			'results',
			array(
				'exam' => (int) $row['exam_id'],
				'tab'  => 'reports',
			)
		);
		// Built for each person in their own language (their profile language, else the site's), not the student's.
		$build  = function () use ( $row, $who, $exam, $qtext, $link ) {
			$reason = self::reasons()[ $row['reason'] ] ?? $row['reason'];
			return array(
				/* translators: %s: exam */
				sprintf( __( 'Question reported in “%s”', 'yalla-lms' ), $exam ),
				/* translators: 1: student 2: exam 3: question 4: reason 5: student's text 6: link */
				sprintf( __( "%1\$s reported a question in “%2\$s”.\n\nQuestion: %3\$s\nReason: %4\$s\n%5\$s\n\nReview it: %6\$s", 'yalla-lms' ), $who, $exam, $qtext, $reason, $row['body'], $link ),
			);
		};
		$admins = get_users(
			array(
				'capability' => 'manage_yalla_lms',
				'fields'     => 'ID',
				'number'     => 20,
			)
		);
		$people = array_values( array_unique( array_map( 'intval', array_merge( (array) $admins, self::instructors( (int) $row['exam_id'] ) ) ) ) );
		// WhatsApp: Settings › Notifications › WhatsApp notifications (Waabek), to everyone with a number.
		$wa = yalla_lms()->waabek();
		if ( $wa && yalla_lms()->settings()->enabled( 'notifications.whatsapp_notifications_waabek' ) ) {
			foreach ( $people as $uid ) {
				$phone = preg_replace( '/\D/', '', (string) get_user_meta( $uid, \YallaLMS\Auth\Phone::META, true ) );
				if ( '' !== $phone ) {
					$sw = \YallaLMS\Core\Emails::switch_to_person( $uid );
					$wa->send_message( '+' . $phone, $build()[1] );
					if ( $sw ) {
						restore_previous_locale();
					}
				}
			}
		}
		if ( ! \YallaLMS\Core\Emails::on( 'admin_emails_question_reported_in_an_exam' ) ) {
			return;
		}
		$to = array( strtolower( (string) get_option( 'admin_email' ) ) );
		foreach ( $people as $uid ) {
			$u = get_userdata( $uid );
			if ( $u && is_email( $u->user_email ) ) {
				$to[] = strtolower( $u->user_email );
			}
		}
		foreach ( array_unique( array_filter( $to, 'is_email' ) ) as $email ) {
			\YallaLMS\Core\Emails::as_recipient(
				$email,
				function () use ( $email, $build ) {
					list( $subject, $text ) = $build();
					return \YallaLMS\Core\Mailer::send( $email, $subject, $text );
				}
			);
		}
	}

	/** Resolve or dismiss (or reopen) a report. */
	public function handle_status() {
		global $wpdb;
		check_admin_referer( 'yalla_qreport_status' );
		$row = self::get( isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0 );
		if ( ! $row || ! Exam_Admin::can_manage( (int) $row['exam_id'] ) ) {
			wp_die( esc_html__( 'You can’t change this report.', 'yalla-lms' ), 403 );
		}
		$st = isset( $_POST['status'] ) ? sanitize_key( $_POST['status'] ) : '';
		if ( isset( self::status_labels()[ $st ] ) && yalla_lms()->gate()->can_write() ) {
			$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				self::t(),
				array(
					'status'      => $st,
					'resolved_by' => 'open' === $st ? 0 : get_current_user_id(),
					'resolved_at' => 'open' === $st ? null : gmdate( 'Y-m-d H:i:s' ),
				),
				array( 'id' => (int) $row['id'] )
			);
			set_transient( 'yalla_flash_' . get_current_user_id(), array( 'ok', 'resolved' === $st ? __( 'Report marked as resolved.', 'yalla-lms' ) : ( 'dismissed' === $st ? __( 'Report dismissed.', 'yalla-lms' ) : __( 'Report reopened.', 'yalla-lms' ) ) ), 60 );
		}
		wp_safe_redirect(
			Yalla_Admin::url(
				'results',
				array(
					'exam' => (int) $row['exam_id'],
					'tab'  => 'reports',
				)
			)
		);
		exit;
	}
}
