<?php
/**
 * Assignment submissions and grading.
 *
 * A student opens the assignment (which may start its timer), writes an
 * answer and/or uploads files, and submits. Instructors grade it; a passing
 * grade completes the item in the course.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use WP_Error;
use WP_REST_Request;
use YallaLMS\UI;
use YallaLMS\Core\Installer;
use YallaLMS\Protection\Vault;

defined( 'ABSPATH' ) || exit;

final class Assignments {

	const NS = 'yalla-lms/v1';

	/** File type labels in settings → extensions. */
	const TYPES = array(
		'PDF'  => array( 'pdf' ),
		'DOCX' => array( 'doc', 'docx' ),
		'PPTX' => array( 'ppt', 'pptx' ),
		'XLSX' => array( 'xls', 'xlsx' ),
		'JPG'  => array( 'jpg', 'jpeg' ),
		'PNG'  => array( 'png' ),
		'ZIP'  => array( 'zip' ),
		'MP4'  => array( 'mp4', 'mov' ),
	);

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'yalla_lms_assignment_submission', array( $this, 'render' ), 10, 2 );
		add_filter( 'yalla_lms_can_open_file', array( $this, 'file_access' ), 5, 3 );
	}

	private static function t() {
		return Installer::table( 'submissions' );
	}

	/* ------------------------------------------------------------------ data */

	public static function latest( $user_id, $assignment_id ) {
		global $wpdb;
		return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE user_id = %d AND assignment_id = %d ORDER BY attempt DESC, id DESC LIMIT 1', $user_id, $assignment_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	public static function get( $id ) {
		global $wpdb;
		return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE id = %d', $id ), ARRAY_A ); // phpcs:ignore WordPress.DB
	}

	public static function files_of( $row ) {
		$f = $row && $row['files'] ? json_decode( $row['files'], true ) : array();
		return is_array( $f ) ? array_map( 'intval', $f ) : array();
	}

	/** Deadline as a timestamp, or 0 when there is none. */
	public static function deadline( $user_id, $assignment_id, $row = null ) {
		$s = Lesson::assignment( $assignment_id );
		if ( ! (int) $s['time_value'] ) {
			return 0;
		}
		$unit = array(
			'hours' => HOUR_IN_SECONDS,
			'days'  => DAY_IN_SECONDS,
			'weeks' => WEEK_IN_SECONDS,
		);
		$len  = (int) $s['time_value'] * $unit[ $s['time_unit'] ];
		if ( $s['deadline_from_start'] ) {
			$row = $row ? $row : self::latest( $user_id, $assignment_id );
			return $row ? strtotime( $row['started_at'] . ' UTC' ) + $len : 0;
		}
		$course = Curriculum::course_of( 'assignment', $assignment_id );
		$enrol  = Enrolments::get( $user_id, $course );
		return $enrol ? strtotime( $enrol['enrolled_at'] . ' UTC' ) + $len : 0;
	}

	/** Allowed extensions and max size (MB) for an assignment. */
	public static function limits( $assignment_id ) {
		$s    = Lesson::assignment( $assignment_id );
		$set  = yalla_lms()->settings();
		$exts = array();
		foreach ( (array) $set->get( 'assignments.allowed_file_types', array() ) as $label ) {
			$exts = array_merge( $exts, isset( self::TYPES[ $label ] ) ? self::TYPES[ $label ] : array() );
		}
		$site_mb  = max( 1, (int) $set->get( 'assignments.maximum_file_size', 20 ) );
		$site_max = max( 1, (int) $set->get( 'assignments.maximum_files_per_submission', 3 ) );
		return array(
			'exts'  => array_values( array_unique( $exts ) ),
			// Never above what the server accepts (upload_max_filesize, post_max_size): a larger file never arrives.
			'mb'    => min( $site_mb, max( 1, (int) $s['max_file_mb'] ), max( 1, (int) floor( wp_max_upload_size() / MB_IN_BYTES ) ) ),
			'files' => (int) $s['upload_limit'] ? min( $site_max, (int) $s['upload_limit'] ) : 0,
		);
	}

	/**
	 * What the student can do now.
	 *
	 * @return array{state:string,row:?array,deadline:int,can_submit:bool,can_resubmit:bool,attempts:int,why:string}
	 */
	public static function state( $user_id, $assignment_id ) {
		$row      = self::latest( $user_id, $assignment_id );
		$s        = Lesson::assignment( $assignment_id );
		$deadline = self::deadline( $user_id, $assignment_id, $row );
		$late     = $deadline && time() > $deadline;
		$block    = yalla_lms()->settings()->enabled( 'assignments.block_submission_after_deadline' );
		$attempts = $row ? (int) $row['attempt'] : 0;
		$state    = $row ? $row['status'] : 'new';
		$why      = '';
		$can      = in_array( $state, array( 'new', 'started' ), true );
		// Edit a submission while it waits for grading.
		if ( 'submitted' === $state && yalla_lms()->settings()->enabled( 'assignments.allow_resubmission_before_grading' ) ) {
			$can = true;
		}
		$resub = 'graded' === $state && $s['resubmit'] && $attempts < 1 + (int) $s['resubmit_max'] && ! ( $row && (int) $row['passed'] );
		if ( $late && $block ) {
			$can   = false;
			$resub = false;
			$why   = __( 'The deadline has passed.', 'yalla-lms' );
		}
		return array(
			'state'        => $state,
			'row'          => $row,
			'deadline'     => $deadline,
			'late'         => $late,
			'can_submit'   => $can,
			'can_resubmit' => $resub,
			'attempts'     => $attempts,
			'why'          => $why,
		);
	}

	/** Opens (or reopens for a new attempt) the student's submission. */
	public static function start( $user_id, $assignment_id, $new_attempt = false ) {
		global $wpdb;
		$row = self::latest( $user_id, $assignment_id );
		if ( $row && ! $new_attempt ) {
			return $row;
		}
		$wpdb->insert( // phpcs:ignore WordPress.DB
			self::t(),
			array(
				'assignment_id' => $assignment_id,
				'course_id'     => Curriculum::course_of( 'assignment', $assignment_id ),
				'user_id'       => $user_id,
				'attempt'       => $row ? (int) $row['attempt'] + 1 : 1,
				'status'        => 'started',
				'started_at'    => gmdate( 'Y-m-d H:i:s' ),
			)
		);
		Enrolments::touch( $user_id, Curriculum::course_of( 'assignment', $assignment_id ), 'assignment', $assignment_id );
		return self::latest( $user_id, $assignment_id );
	}

	/** @return array|WP_Error */
	public static function submit( $user_id, $assignment_id, $answer, array $files ) {
		global $wpdb;
		$st = self::state( $user_id, $assignment_id );
		if ( ! $st['can_submit'] ) {
			return new WP_Error( 'closed', $st['why'] ? $st['why'] : __( 'This assignment can’t be submitted right now.', 'yalla-lms' ) );
		}
		$lim   = self::limits( $assignment_id );
		$files = array_values( array_unique( array_filter( array_map( 'intval', $files ) ) ) );
		foreach ( $files as $f ) {
			if ( (int) get_post_field( 'post_author', $f ) !== (int) $user_id || ! get_post_meta( $f, '_yl_submission_file', true ) ) {
				return new WP_Error( 'file', __( 'One of the files couldn’t be attached. Upload it again.', 'yalla-lms' ) );
			}
		}
		if ( count( $files ) > $lim['files'] ) {
			/* translators: %d: max files */
			return new WP_Error( 'too_many', sprintf( _n( 'You can attach %d file.', 'You can attach up to %d files.', $lim['files'], 'yalla-lms' ), $lim['files'] ) );
		}
		$answer = wp_kses_post( (string) $answer );
		if ( '' === trim( wp_strip_all_tags( $answer ) ) && ! $files ) {
			return new WP_Error( 'empty', __( 'Write your answer or attach a file before you submit.', 'yalla-lms' ) );
		}
		$row = $st['row'] ? $st['row'] : self::start( $user_id, $assignment_id );
		$wpdb->update( // phpcs:ignore WordPress.DB
			self::t(),
			array(
				'answer'       => $answer,
				'files'        => wp_json_encode( $files ),
				'status'       => 'submitted',
				'submitted_at' => gmdate( 'Y-m-d H:i:s' ),
			),
			array( 'id' => $row['id'] )
		);
		$row = self::get( $row['id'] );
		/**
		 * Fires when a student submits an assignment (notify instructors).
		 *
		 * @param array $row Submission.
		 */
		do_action( 'yalla_lms_assignment_submitted', $row );
		return $row;
	}

	/** @return array|WP_Error */
	public static function grade( $submission_id, $points, $feedback, $grader ) {
		global $wpdb;
		$row = self::get( $submission_id );
		if ( ! $row ) {
			return new WP_Error( 'not_found', __( 'Submission not found.', 'yalla-lms' ) );
		}
		$s      = Lesson::assignment( (int) $row['assignment_id'] );
		$points = round( (float) $points, 2 );
		if ( $points < 0 || $points > (float) $s['total_points'] ) {
			/* translators: %d: total points */
			return new WP_Error( 'points', sprintf( __( 'Points have to be between 0 and %d.', 'yalla-lms' ), $s['total_points'] ) );
		}
		$passed = $points >= (float) $s['pass_points'] ? 1 : 0;
		$wpdb->update( // phpcs:ignore WordPress.DB
			self::t(),
			array(
				'status'    => 'graded',
				'points'    => $points,
				'passed'    => $passed,
				'feedback'  => sanitize_textarea_field( (string) $feedback ),
				'graded_by' => (int) $grader,
				'graded_at' => gmdate( 'Y-m-d H:i:s' ),
			),
			array( 'id' => $row['id'] )
		);
		if ( $passed ) {
			Enrolments::complete_item( (int) $row['user_id'], (int) $row['course_id'], 'assignment', (int) $row['assignment_id'] );
		}
		$row = self::get( $row['id'] );
		// WhatsApp (Notifier, on this action) goes out before the email.
		do_action( 'yalla_lms_assignment_graded', $row );
		// The email in the student's own language, as the WhatsApp message.
		\YallaLMS\Core\Notifier::learner_locale( array( $row ), 'user_id' );
		self::notify_graded( $row );
		\YallaLMS\Core\Notifier::restore_locale();
		return $row;
	}

	private static function notify_graded( $row ) {
		$u = get_userdata( (int) $row['user_id'] );
		if ( ! $u || ! is_email( $u->user_email ) || ! \YallaLMS\Core\Emails::on( 'student_emails_assignment_graded', $u->ID ) ) {
			return;
		}
		$s     = Lesson::assignment( (int) $row['assignment_id'] );
		$title = get_the_title( (int) $row['assignment_id'] );
		\YallaLMS\Core\Mailer::send(
			$u->user_email,
			/* translators: %s: assignment */
			sprintf( __( 'Your assignment “%s” was graded', 'yalla-lms' ), $title ),
			/* translators: 1: name 2: assignment 3: points 4: total 5: result 6: link */
			sprintf( __( "Hi %1\$s,\n\n“%2\$s” was graded: %3\$s / %4\$d (%5\$s).\n\nSee the feedback: %6\$s", 'yalla-lms' ), $u->first_name ? $u->first_name : $u->display_name, $title, $row['points'] + 0, $s['total_points'], $row['passed'] ? __( 'passed', 'yalla-lms' ) : __( 'not passed yet', 'yalla-lms' ), get_permalink( (int) $row['assignment_id'] ) )
		);
	}

	/** Who may grade: admins and the course team. */
	public static function can_grade( $course_id, $user_id = 0 ) {
		$user_id = $user_id ? $user_id : get_current_user_id();
		return user_can( $user_id, 'manage_yalla_lms' ) || Course::can_edit( $course_id, $user_id );
	}

	/** Submission files: the owner and graders only. */
	public function file_access( $allowed, $attachment_id, $user ) {
		$owner = (int) get_post_meta( $attachment_id, '_yl_submission_file', true );
		if ( ! $owner ) {
			return $allowed;
		}
		if ( $owner === (int) $user->ID ) {
			return true;
		}
		$course = (int) get_post_meta( $attachment_id, '_yl_submission_course', true );
		return $course && self::can_grade( $course, $user->ID );
	}

	/* ---------------------------------------------------------------- student UI */

	public function render( $assignment_id, $course_id ) {
		$uid = get_current_user_id();
		if ( ! $uid || ! Enrolments::is_enrolled( $uid, $course_id ) ) {
			return;
		}
		$s = Lesson::assignment( $assignment_id );
		// "Deadline starts when opened": opening the page starts the clock.
		if ( $s['deadline_from_start'] && (int) $s['time_value'] && ! self::latest( $uid, $assignment_id ) && yalla_lms()->gate()->can_write() ) {
			self::start( $uid, $assignment_id );
		}
		$st    = self::state( $uid, $assignment_id );
		$lim   = self::limits( $assignment_id );
		$row   = $st['row'];
		$fmt   = get_option( 'date_format' ) . ' · ' . get_option( 'time_format' );
		$files = array();
		foreach ( self::files_of( $row ) as $f ) {
			$files[] = array(
				'id'   => $f,
				'name' => get_the_title( $f ),
				'url'  => yalla_lms()->protection() ? yalla_lms()->protection()->vault()->signed( $f, 'download' ) : '',
			);
		}
		echo '<section class="yl-sub" data-yl-sub data-id="' . (int) $assignment_id . '" data-max="' . (int) $lim['files'] . '" data-mb="' . (int) $lim['mb'] . '" data-exts="' . esc_attr( implode( ',', $lim['exts'] ) ) . '">';
		echo '<header class="yl-sub-hd"><b>' . esc_html__( 'Your submission', 'yalla-lms' ) . '</b>';
		$tags = array(
			'new'       => array( '', __( 'Not started', 'yalla-lms' ) ),
			'started'   => array( '', __( 'In progress', 'yalla-lms' ) ),
			'submitted' => array( 'w', __( 'Waiting for grading', 'yalla-lms' ) ),
			'graded'    => $row && (int) $row['passed'] ? array( 'ok', __( 'Passed', 'yalla-lms' ) ) : array( 'b', __( 'Not passed', 'yalla-lms' ) ),
		);
		$tag  = $tags[ $st['state'] ];
		echo '<span class="yl-chipx ' . esc_attr( $tag[0] ) . '">' . esc_html( $tag[1] ) . '</span></header>';

		if ( $st['deadline'] ) {
			$left = $st['deadline'] - time();
			echo '<p class="yl-sub-due' . ( $left < DAY_IN_SECONDS ? ' soon' : '' ) . '">' . UI::icon( 'clock', 15 ) . esc_html( $left > 0 ? sprintf( /* translators: 1: date 2: time left */ __( 'Due %1$s · %2$s left', 'yalla-lms' ), wp_date( $fmt, $st['deadline'] ), human_time_diff( time(), $st['deadline'] ) ) : sprintf( /* translators: %s: date */ __( 'The deadline was %s', 'yalla-lms' ), wp_date( $fmt, $st['deadline'] ) ) ) . '</p>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}

		if ( 'graded' === $st['state'] ) {
			echo '<div class="yl-sub-grade"><div class="pts"><b>' . esc_html( ( $row['points'] + 0 ) . ' / ' . $s['total_points'] ) . '</b><span>' . esc_html( sprintf( /* translators: %d: pass points */ __( '%d to pass', 'yalla-lms' ), $s['pass_points'] ) ) . '</span></div>';
			if ( $row['feedback'] ) {
				echo '<div class="fb"><span>' . esc_html__( 'Feedback', 'yalla-lms' ) . '</span><p>' . nl2br( esc_html( $row['feedback'] ) ) . '</p></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
			}
			echo '</div>';
		}

		$show_form = $st['can_submit'] && in_array( $st['state'], array( 'new', 'started', 'submitted' ), true );
		if ( $row && in_array( $st['state'], array( 'submitted', 'graded' ), true ) && ! $show_form ) {
			echo '<div class="yl-sub-view">' . ( $row['answer'] ? '<div class="yl-prose">' . wp_kses_post( $row['answer'] ) . '</div>' : '' );
			foreach ( $files as $f ) {
				echo '<a class="yl-sub-file" href="' . esc_url( $f['url'] ) . '">' . UI::icon( 'file', 16 ) . esc_html( $f['name'] ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
			}
			echo '<p class="yl-sub-meta">' . esc_html( sprintf( /* translators: 1: attempt 2: date */ __( 'Attempt %1$d · submitted %2$s', 'yalla-lms' ), $row['attempt'], wp_date( $fmt, strtotime( $row['submitted_at'] . ' UTC' ) ) ) ) . '</p></div>';
		}
		if ( $show_form ) {
			echo '<form class="yl-sub-form" data-yl-sub-form>';
			echo '<label class="yl-sub-lab" for="yl-sub-answer">' . esc_html__( 'Your answer', 'yalla-lms' ) . '</label>';
			echo '<textarea id="yl-sub-answer" name="answer" rows="7" placeholder="' . esc_attr__( 'Write your answer here…', 'yalla-lms' ) . '">' . esc_textarea( $row ? wp_strip_all_tags( (string) $row['answer'] ) : '' ) . '</textarea>';
			if ( $lim['files'] ) {
				echo '<div class="yl-sub-drop" data-yl-drop tabindex="0" role="button" aria-label="' . esc_attr__( 'Attach files', 'yalla-lms' ) . '">' . UI::icon( 'upload', 20 ) . '<b>' . esc_html__( 'Drop files here or choose them', 'yalla-lms' ) . '</b><span>' . esc_html( sprintf( /* translators: 1: types 2: MB 3: count */ __( '%1$s · up to %2$d MB each · %3$d max', 'yalla-lms' ), strtoupper( implode( ', ', $lim['exts'] ) ), $lim['mb'], $lim['files'] ) ) . '</span><input type="file" hidden multiple accept="' . esc_attr( '.' . implode( ',.', $lim['exts'] ) ) . '"></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
				echo '<ul class="yl-sub-files" data-yl-files>';
				foreach ( $files as $f ) {
					echo '<li data-id="' . (int) $f['id'] . '">' . UI::icon( 'file', 15 ) . '<span>' . esc_html( $f['name'] ) . '</span><button type="button" data-yl-rm aria-label="' . esc_attr__( 'Remove', 'yalla-lms' ) . '">×</button></li>'; // phpcs:ignore WordPress.Security.EscapeOutput
				}
				echo '</ul>';
			}
			echo '<p class="yl-sub-msg" role="alert" hidden></p>';
			echo '<div class="yl-sub-act"><button class="yl-lbtn pri" type="submit">' . ( 'submitted' === $st['state'] ? esc_html__( 'Update submission', 'yalla-lms' ) : esc_html__( 'Submit assignment', 'yalla-lms' ) ) . '</button></div>';
			echo '</form>';
		}
		if ( $st['can_resubmit'] ) {
			$left = 1 + (int) $s['resubmit_max'] - $st['attempts'];
			echo '<div class="yl-sub-act"><button class="yl-lbtn" type="button" data-yl-resubmit>' . esc_html__( 'Submit a new attempt', 'yalla-lms' ) . '</button><span class="yl-sub-meta">' . esc_html( sprintf( /* translators: %d: attempts */ _n( '%d attempt left', '%d attempts left', $left, 'yalla-lms' ), $left ) ) . '</span></div>';
		}
		if ( $st['why'] ) {
			echo '<p class="yl-sub-meta">' . esc_html( $st['why'] ) . '</p>';
		}
		echo '</section>';
	}

	/* ------------------------------------------------------------------ REST */

	public function routes() {
		$student = function ( WP_REST_Request $r ) {
			$aid    = (int) $r->get_param( 'id' );
			$course = Curriculum::course_of( 'assignment', $aid );
			if ( ! $course || ! Enrolments::is_enrolled( get_current_user_id(), $course ) ) {
				return false;
			}
			return ! is_wp_error( Learning::can_open( get_current_user_id(), $course, 'assignment', $aid ) );
		};
		register_rest_route(
			self::NS,
			'/assign/start',
			array(
				'methods'             => 'POST',
				'permission_callback' => $student,
				'callback'            => function ( WP_REST_Request $r ) {
					$aid = (int) $r->get_param( 'id' );
					$st  = self::state( get_current_user_id(), $aid );
					if ( $r->get_param( 'new' ) && ! $st['can_resubmit'] ) {
						return new WP_Error( 'no_more', __( 'No attempts left.', 'yalla-lms' ), array( 'status' => 403 ) );
					}
					self::start( get_current_user_id(), $aid, (bool) $r->get_param( 'new' ) );
					return array( 'ok' => true );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/assign/upload',
			array(
				'methods'             => 'POST',
				'permission_callback' => $student,
				'callback'            => array( $this, 'upload' ),
			)
		);
		register_rest_route(
			self::NS,
			'/assign/submit',
			array(
				'methods'             => 'POST',
				'permission_callback' => $student,
				'callback'            => function ( WP_REST_Request $r ) {
					if ( ! yalla_lms()->gate()->can_write() ) {
						return new WP_Error( 'closed', __( 'Submissions are closed right now.', 'yalla-lms' ), array( 'status' => 403 ) );
					}
					$res = self::submit( get_current_user_id(), (int) $r->get_param( 'id' ), (string) $r->get_param( 'answer' ), (array) $r->get_param( 'files' ) );
					if ( is_wp_error( $res ) ) {
						$res->add_data( array( 'status' => 400 ) );
					}
					return is_wp_error( $res ) ? $res : array( 'ok' => true );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/assign/grade',
			array(
				'methods'             => 'POST',
				'permission_callback' => function ( WP_REST_Request $r ) {
					$row = self::get( (int) $r->get_param( 'submission' ) );
					return $row && self::can_grade( (int) $row['course_id'] );
				},
				'callback'            => function ( WP_REST_Request $r ) {
							$res = self::grade( (int) $r->get_param( 'submission' ), $r->get_param( 'points' ), (string) $r->get_param( 'feedback' ), get_current_user_id() );
					if ( is_wp_error( $res ) ) {
						$res->add_data( array( 'status' => 400 ) );
						return $res;
					}
					return array(
						'ok'     => true,
						'passed' => (bool) $res['passed'],
					);
				},
			)
		);
	}

	/** One file per request; stored as a protected attachment owned by the student. */
	public function upload( WP_REST_Request $r ) {
		$aid   = (int) $r->get_param( 'id' );
		$lim   = self::limits( $aid );
		$files = $r->get_file_params();
		if ( ! $lim['files'] || empty( $files['file'] ) ) {
			return new WP_Error( 'no_file', __( 'Choose a file to upload.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$f   = $files['file'];
		$ext = strtolower( pathinfo( (string) $f['name'], PATHINFO_EXTENSION ) );
		if ( ! in_array( $ext, $lim['exts'], true ) ) {
			/* translators: %s: types */
			return new WP_Error( 'type', sprintf( __( 'That file type isn’t allowed. Use %s.', 'yalla-lms' ), strtoupper( implode( ', ', $lim['exts'] ) ) ), array( 'status' => 400 ) );
		}
		if ( (int) $f['size'] > $lim['mb'] * MB_IN_BYTES ) {
			/* translators: %d: MB */
			return new WP_Error( 'size', sprintf( __( 'That file is larger than %d MB.', 'yalla-lms' ), $lim['mb'] ), array( 'status' => 400 ) );
		}
		$check = wp_check_filetype_and_ext( $f['tmp_name'], $f['name'] );
		if ( empty( $check['ext'] ) ) {
			return new WP_Error( 'type', __( 'That file couldn’t be read as the type its name says.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		$_FILES['file'] = $f; // phpcs:ignore WordPress.Security.NonceVerification
		$id             = media_handle_upload( 'file', 0, array( 'post_author' => get_current_user_id() ), array( 'test_form' => false ) );
		if ( is_wp_error( $id ) ) {
			$id->add_data( array( 'status' => 400 ) );
			return $id;
		}
		update_post_meta( $id, '_yl_submission_file', get_current_user_id() );
		update_post_meta( $id, '_yl_submission_course', Curriculum::course_of( 'assignment', $aid ) );
		Vault::protect( $id );
		return array(
			'id'   => $id,
			'name' => get_the_title( $id ),
		);
	}

	/* --------------------------------------------------------- admin queries */

	/** Submissions for the grading list. */
	public static function query( array $args ) {
		global $wpdb;
		$where = array( '1=1' );
		$vals  = array();
		if ( ! empty( $args['status'] ) && 'all' !== $args['status'] ) {
			$where[] = 's.status = %s';
			$vals[]  = $args['status'];
		} else {
			$where[] = "s.status IN ('submitted','graded')";
		}
		if ( isset( $args['courses'] ) && null !== $args['courses'] ) {
			$ids     = $args['courses'] ? implode( ',', array_map( 'intval', $args['courses'] ) ) : '0';
			$where[] = "s.course_id IN ({$ids})";
		}
		if ( ! empty( $args['course'] ) ) {
			$where[] = 's.course_id = %d';
			$vals[]  = (int) $args['course'];
		}
		$sql = 'SELECT s.* FROM ' . self::t() . ' s WHERE ' . implode( ' AND ', $where ) . ' ORDER BY s.status = \'submitted\' DESC, s.submitted_at ASC LIMIT 200';
		return $wpdb->get_results( $vals ? $wpdb->prepare( $sql, $vals ) : $sql, ARRAY_A ); // phpcs:ignore WordPress.DB
	}
}
