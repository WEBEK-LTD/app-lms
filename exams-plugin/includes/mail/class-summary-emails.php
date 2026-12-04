<?php
/**
 * Summary emails: on a schedule (daily, weekly or monthly), a summary of
 * the results of the period to chosen addresses: all exams in one email,
 * or one email per exam. Takers can get their own results of the period.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Mail;

use YallaExams\Core\Admin;
use YallaExams\Core\Mailer;
use YallaExams\Models\Exam;
use YallaExams\Player\Player;
use YallaExams\Results\Results;
use YallaExams\Stats\Stats;

defined( 'ABSPATH' ) || exit;

final class Summary_Emails {

	const OPTION = 'yalla_exams_summary_emails';
	const HOOK   = 'yalla_exams_summary_tick';

	public function register() {
		add_action( self::HOOK, array( __CLASS__, 'tick' ) );
		add_action( 'init', array( $this, 'schedule' ) );
		add_action( 'admin_post_yalla_exams_summary_save', array( $this, 'handle_save' ) );
		add_action( 'admin_post_yalla_exams_summary_delete', array( $this, 'handle_delete' ) );
		add_action( 'admin_post_yalla_exams_summary_send', array( $this, 'handle_send' ) );
	}

	/** Hourly check, only while a summary exists. */
	public function schedule() {
		$on = (bool) array_filter(
			self::all(),
			function ( $s ) {
				return ! empty( $s['on'] );
			}
		); // phpcs:ignore Universal.FunctionDeclarations.NoLongClosures
		$at = wp_next_scheduled( self::HOOK );
		if ( $on && ! $at ) {
			wp_schedule_event( time() + 300, 'hourly', self::HOOK );
		} elseif ( ! $on && $at ) {
			wp_clear_scheduled_hook( self::HOOK );
		}
	}

	/* ------------------------------------------------------------------ data */

	public static function all() {
		$v = get_option( self::OPTION, array() );
		return is_array( $v ) ? $v : array();
	}

	public static function get( $id ) {
		foreach ( self::all() as $s ) {
			if ( (string) $s['id'] === (string) $id ) {
				return $s;
			}
		}
		return null;
	}

	private static function put( array $rows ) {
		update_option( self::OPTION, array_values( $rows ), false );
	}

	public static function defaults() {
		return array(
			'id'         => '',
			'name'       => '',
			'on'         => true,
			'frequency'  => 'weekly',
			'weekday'    => 1,
			'monthday'   => 1,
			'hour'       => 8,
			'scope'      => 'all',
			'exams'      => array(),
			'mode'       => 'general',
			'recipients' => '',
			'takers'     => false,
			'last_sent'  => '',
		);
	}

	/** Cleans posted values. */
	public static function clean( array $in, array $old = array() ) {
		$d = array_merge( self::defaults(), $old );
		$s = array(
			'id'         => '' !== (string) $d['id'] ? (string) $d['id'] : strtolower( wp_generate_password( 8, false ) ),
			'name'       => mb_substr( sanitize_text_field( (string) ( $in['name'] ?? '' ) ), 0, 80 ),
			'on'         => ! empty( $in['on'] ),
			'frequency'  => in_array( $in['frequency'] ?? '', array( 'daily', 'weekly', 'monthly' ), true ) ? $in['frequency'] : 'weekly',
			'weekday'    => max( 0, min( 6, (int) ( $in['weekday'] ?? 1 ) ) ),
			'monthday'   => max( 1, min( 28, (int) ( $in['monthday'] ?? 1 ) ) ),
			'hour'       => max( 0, min( 23, (int) ( $in['hour'] ?? 8 ) ) ),
			'scope'      => 'some' === ( $in['scope'] ?? '' ) ? 'some' : 'all',
			'exams'      => array_values( array_filter( array_map( 'absint', (array) ( $in['exams'] ?? array() ) ) ) ),
			'mode'       => 'individual' === ( $in['mode'] ?? '' ) ? 'individual' : 'general',
			'recipients' => implode( ', ', array_filter( array_map( 'sanitize_email', preg_split( '/[\s,;]+/', (string) ( $in['recipients'] ?? '' ) ) ), 'is_email' ) ),
			'takers'     => ! empty( $in['takers'] ),
			'last_sent'  => (string) $d['last_sent'],
		);
		if ( '' === $s['name'] ) {
			$s['name'] = self::frequency_label( $s['frequency'] );
		}
		return $s;
	}

	public static function frequency_label( $f ) {
		$l = array(
			'daily'   => __( 'Daily summary', 'yalla-exams' ),
			'weekly'  => __( 'Weekly summary', 'yalla-exams' ),
			'monthly' => __( 'Monthly summary', 'yalla-exams' ),
		);
		return $l[ $f ] ?? $l['weekly'];
	}

	/* --------------------------------------------------------------- timing */

	/** Period covered (site dates, inclusive): from, to. */
	public static function period( array $s, $now = null ) {
		$now  = null === $now ? time() : $now;
		$to   = wp_date( 'Y-m-d', $now - DAY_IN_SECONDS );
		$days = array(
			'daily'   => 1,
			'weekly'  => 7,
			'monthly' => 30,
		);
		$from = wp_date( 'Y-m-d', $now - $days[ $s['frequency'] ] * DAY_IN_SECONDS );
		if ( 'monthly' === $s['frequency'] ) {
			// The same day of last month up to yesterday.
			$from = gmdate( 'Y-m-d', strtotime( '-1 month', strtotime( wp_date( 'Y-m-d', $now ) . ' 12:00 UTC' ) ) );
		}
		return array( $from, $to );
	}

	/** Is a summary due now (site time)? */
	public static function due( array $s, $now = null ) {
		$now = null === $now ? time() : $now;
		if ( empty( $s['on'] ) || (int) wp_date( 'G', $now ) < (int) $s['hour'] ) {
			return false;
		}
		$today = wp_date( 'Y-m-d', $now );
		if ( ! empty( $s['last_sent'] ) && wp_date( 'Y-m-d', strtotime( $s['last_sent'] . ' UTC' ) ) === $today ) {
			return false;
		}
		if ( 'weekly' === $s['frequency'] ) {
			return (int) wp_date( 'w', $now ) === (int) $s['weekday'];
		}
		if ( 'monthly' === $s['frequency'] ) {
			return (int) wp_date( 'j', $now ) === (int) $s['monthday'];
		}
		return true;
	}

	/** Cron: sends what is due. */
	public static function tick() {
		if ( ! yalla_exams()->gate()->can_write() ) {
			return;
		}
		$list = self::all();
		$sent = false;
		foreach ( $list as &$s ) {
			$s = array_merge( self::defaults(), $s );
			if ( self::due( $s ) ) {
				self::send( $s );
				$s['last_sent'] = gmdate( 'Y-m-d H:i:s' );
				$sent           = true;
			}
		}
		unset( $s );
		if ( $sent ) {
			self::put( $list );
		}
	}

	/* -------------------------------------------------------------- sending */

	/** Exams a summary covers. */
	private static function exam_ids( array $s ) {
		if ( 'some' === $s['scope'] ) {
			return $s['exams'];
		}
		return array_map(
			'intval',
			get_posts(
				array(
					'post_type'      => Exam::TYPE,
					'post_status'    => array( 'publish', 'private' ),
					'posts_per_page' => 500, // phpcs:ignore WordPress.WP.PostsPerPage -- every exam, ids only.
					'fields'         => 'ids',
				)
			)
		);
	}

	/**
	 * Sends a summary.
	 *
	 * @param array    $s  Summary.
	 * @param string[] $to Addresses instead of its own (Send now to me).
	 * @return int Emails sent.
	 */
	public static function send( array $s, array $to = array() ) {
		$s     = array_merge( self::defaults(), $s );
		$to    = $to ? $to : array_filter( array_map( 'trim', explode( ',', (string) $s['recipients'] ) ), 'is_email' );
		$ids   = self::exam_ids( $s );
		$range = self::period( $s );
		$n     = 0;
		if ( ! $ids ) {
			return 0;
		}
		$groups = 'individual' === $s['mode'] ? array_map(
			function ( $id ) {
				return array( $id );
			},
			$ids
		) : array( $ids ); // phpcs:ignore Universal.FunctionDeclarations.NoLongClosures
		foreach ( $groups as $g ) {
			foreach ( $to as $email ) {
				$ok = Mailer::as_recipient(
					$email,
					function () use ( $s, $g, $range, $email ) {
						list( $subject, $html ) = self::build( $s, $g, $range );
						return '' === $html ? false : Email::send( $email, $subject, $html, array( 'Content-Type: text/html; charset=UTF-8' ) );
					}
				);
				$n += $ok ? 1 : 0;
			}
		}
		// Takers: their own results of the period.
		if ( ! empty( $s['takers'] ) || array_filter( $ids, array( __CLASS__, 'exam_wants_takers' ) ) ) {
			$n += self::send_takers( $s, $ids, $range );
		}
		return $n;
	}

	private static function exam_wants_takers( $id ) {
		$e = Exam::settings( (int) $id );
		return ! empty( $e['exam_summary_emails_email_to_users'] );
	}

	/** Each signed-in taker of the period gets their results. */
	private static function send_takers( array $s, array $ids, array $range ) {
		$ids = empty( $s['takers'] ) ? array_values( array_filter( $ids, array( __CLASS__, 'exam_wants_takers' ) ) ) : $ids;
		if ( ! $ids ) {
			return 0;
		}
		$rows = Results::find(
			array(
				'exams' => $ids,
				'from'  => $range[0],
				'to'    => $range[1],
				'group' => 'any',
				'limit' => 5000,
			)
		)['rows'];
		$by   = array();
		foreach ( $rows as $a ) {
			if ( 'graded' === $a['status'] && $a['user_id'] ) {
				$by[ (int) $a['user_id'] ][] = $a;
			}
		}
		$n = 0;
		foreach ( array_slice( $by, 0, 500, true ) as $uid => $list ) {
			$u = get_userdata( $uid );
			if ( ! $u || ! is_email( $u->user_email ) ) {
				continue;
			}
			$sw = Mailer::switch_to_person( $uid );
			$li = '';
			foreach ( array_slice( $list, 0, 30 ) as $a ) {
				$li .= '<tr><td style="padding:8px 0;border-top:1px solid #e4e4e7"><a href="' . esc_url( Player::result_url( $a ) ) . '" style="color:#0b0b0c;font-weight:600;text-decoration:none">' . esc_html( get_the_title( (int) $a['exam_id'] ) ) . '</a><div style="font-size:12px;color:#71717a">' . esc_html( Results::when( $a['finished_at'] ? $a['finished_at'] : $a['started_at'], 'M j' ) ) . '</div></td><td style="padding:8px 0;border-top:1px solid #e4e4e7;text-align:end;font-weight:700;white-space:nowrap">' . esc_html( ( (float) $a['percent'] + 0 ) . '%' ) . ' <span style="font-weight:600;color:' . ( (int) $a['passed'] ? '#15803d' : '#b91c1c' ) . '">' . esc_html( (int) $a['passed'] ? __( 'Passed', 'yalla-exams' ) : __( 'Not passed', 'yalla-exams' ) ) . '</span></td></tr>';
			}
			/* translators: 1: from 2: to */
			$period = sprintf( __( '%1$s – %2$s', 'yalla-exams' ), wp_date( 'M j', strtotime( $range[0] . ' 12:00 UTC' ) ), wp_date( 'M j', strtotime( $range[1] . ' 12:00 UTC' ) ) );
			$html   = Email::wrap(
				array(
					'title'     => __( 'Your exam results', 'yalla-exams' ),
					'preheader' => $period,
					'body'      => '<p style="margin:0 0 12px;color:#71717a">' . esc_html( $period ) . '</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">' . $li . '</table>',
				)
			);
			$n     += Email::send( $u->user_email, __( 'Your exam results', 'yalla-exams' ) . ' · ' . $period, $html, array( 'Content-Type: text/html; charset=UTF-8' ) ) ? 1 : 0;
			if ( $sw ) {
				restore_previous_locale();
			}
		}
		return $n;
	}

	/**
	 * Subject and HTML of a staff summary.
	 *
	 * @param array $s     Summary.
	 * @param int[] $ids   Exams.
	 * @param array $range from, to.
	 * @return array{0:string,1:string}
	 */
	public static function build( array $s, array $ids, array $range ) {
		$f    = array(
			'exams' => $ids,
			'from'  => $range[0],
			'to'    => $range[1],
		);
		$o    = Stats::overview( $f );
		$list = array_slice( Stats::per_exam( $f ), 0, 15 );
		/* translators: 1: from 2: to */
		$period = sprintf( __( '%1$s – %2$s', 'yalla-exams' ), wp_date( 'M j', strtotime( $range[0] . ' 12:00 UTC' ) ), wp_date( 'M j, Y', strtotime( $range[1] . ' 12:00 UTC' ) ) );
		$title  = 1 === count( $ids ) ? get_the_title( (int) $ids[0] ) : (string) $s['name'];
		$kpi    = function ( $label, $value ) {
			return '<td style="padding:12px;border:1px solid #e4e4e7;border-radius:10px;text-align:center;width:25%"><div style="font-size:22px;font-weight:800;color:#0b0b0c">' . esc_html( $value ) . '</div><div style="font-size:12px;color:#71717a">' . esc_html( $label ) . '</div></td>';
		};
		$body   = '<p style="margin:0 0 14px;color:#71717a">' . esc_html( $period ) . '</p>';
		$body  .= '<table role="presentation" width="100%" cellpadding="0" cellspacing="6" border="0" style="border-collapse:separate;margin:0 -6px"><tr>';
		$body  .= $kpi( __( 'Finished', 'yalla-exams' ), number_format_i18n( $o['finished'] ) );
		$body  .= $kpi( __( 'Average', 'yalla-exams' ), null !== $o['average'] ? $o['average'] . '%' : '—' );
		$body  .= $kpi( __( 'Pass rate', 'yalla-exams' ), null !== $o['pass_rate'] ? $o['pass_rate'] . '%' : '—' );
		$body  .= $kpi( __( 'In review', 'yalla-exams' ), number_format_i18n( $o['pending'] ) );
		$body  .= '</tr></table>';
		if ( ! $o['finished'] && ! $o['pending'] ) {
			$body .= '<p style="margin:18px 0 0">' . esc_html__( 'No exams were finished in this period.', 'yalla-exams' ) . '</p>';
		}
		if ( count( $list ) > 1 || ( $list && 'general' === $s['mode'] ) ) {
			$body .= '<h2 style="margin:22px 0 8px;font-size:15px">' . esc_html__( 'By exam', 'yalla-exams' ) . '</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-size:14px">';
			foreach ( $list as $e ) {
				$body .= '<tr><td style="padding:8px 0;border-top:1px solid #e4e4e7">' . esc_html( $e['title'] ) . '<div style="font-size:12px;color:#71717a">' . esc_html( sprintf( /* translators: 1: finished 2: pass rate */ __( '%1$s finished · pass rate %2$s', 'yalla-exams' ), number_format_i18n( $e['finished'] ), null === $e['pass_rate'] ? '—' : $e['pass_rate'] . '%' ) ) . '</div></td><td style="padding:8px 0;border-top:1px solid #e4e4e7;text-align:end;font-weight:700;white-space:nowrap">' . esc_html( null === $e['average'] ? '—' : $e['average'] . '%' ) . '</td></tr>';
			}
			$body .= '</table>';
		}
		$args = array(
			'from' => $range[0],
			'to'   => $range[1],
		);
		if ( 1 === count( $ids ) ) {
			$args['exam'] = (int) $ids[0];
		}
		$html = Email::wrap(
			array(
				'title'     => $title,
				'preheader' => $period,
				'body'      => $body,
				'button'    => array(
					'label' => __( 'Open the statistics', 'yalla-exams' ),
					'url'   => Admin::url( 'exams-stats', $args ),
				),
			)
		);
		return array( $title . ' · ' . $period, $html );
	}

	/* ---------------------------------------------------------------- admin */

	private static function guard( $nonce ) {
		check_admin_referer( $nonce );
		if ( ! current_user_can( 'manage_yalla_exams' ) ) {
			wp_die( esc_html__( 'You can’t change summary emails.', 'yalla-exams' ), 403 );
		}
		if ( ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', __( 'Your Yallapp plan has ended, so nothing can be changed. Renew it from your Yallapp dashboard.', 'yalla-exams' ) ) );
			wp_safe_redirect( Admin::url( 'exams-summary' ) );
			exit;
		}
	}

	public function handle_save() {
		self::guard( 'yalla_exams_summary_save' );
		$id   = isset( $_POST['id'] ) ? sanitize_key( $_POST['id'] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked in guard().
		$in   = isset( $_POST['s'] ) && is_array( $_POST['s'] ) ? map_deep( wp_unslash( $_POST['s'] ), 'sanitize_text_field' ) : array(); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked in guard().
		$list = self::all();
		$old  = $id ? self::get( $id ) : null;
		$row  = self::clean( $in, $old ? $old : array() );
		if ( '' === $row['recipients'] && empty( $row['takers'] ) ) {
			Admin::flash( array( 'b', __( 'Add at least one address, or send to takers.', 'yalla-exams' ) ) );
			wp_safe_redirect( Admin::url( 'exams-summary', array( 'edit' => $id ? $id : 'new' ) ) );
			exit;
		}
		$found = false;
		foreach ( $list as $i => $s ) {
			if ( $s['id'] === $row['id'] ) {
				$list[ $i ] = $row;
				$found      = true;
			}
		}
		if ( ! $found ) {
			$list[] = $row;
		}
		self::put( array_slice( $list, 0, 50 ) );
		$this->schedule();
		Admin::flash( array( 'ok', __( 'Summary email saved.', 'yalla-exams' ) ) );
		wp_safe_redirect( Admin::url( 'exams-summary' ) );
		exit;
	}

	public function handle_delete() {
		self::guard( 'yalla_exams_summary_delete' );
		$id = isset( $_POST['id'] ) ? sanitize_key( $_POST['id'] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked in guard().
		self::put(
			array_filter(
				self::all(),
				function ( $s ) use ( $id ) {
					return $s['id'] !== $id;
				}
			)
		);
		$this->schedule();
		Admin::flash( array( 'ok', __( 'Summary email deleted.', 'yalla-exams' ) ) );
		wp_safe_redirect( Admin::url( 'exams-summary' ) );
		exit;
	}

	/** Sends a summary now to the current person only. */
	public function handle_send() {
		self::guard( 'yalla_exams_summary_send' );
		$s  = self::get( isset( $_POST['id'] ) ? sanitize_key( $_POST['id'] ) : '' ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked in guard().
		$me = wp_get_current_user()->user_email;
		if ( ! $s || ! is_email( $me ) ) {
			Admin::flash( array( 'b', __( 'That summary email no longer exists.', 'yalla-exams' ) ) );
		} else {
			$s['takers'] = false;
			$n           = self::send_staff_only( $s, array( $me ) );
			/* translators: %s: email address */
			Admin::flash( $n ? array( 'ok', sprintf( __( 'Sent to %s.', 'yalla-exams' ), $me ) ) : array( 'b', __( 'The email couldn’t be sent. Check the site’s email setup.', 'yalla-exams' ) ) );
		}
		wp_safe_redirect( Admin::url( 'exams-summary' ) );
		exit;
	}

	/** Staff emails only (no takers): for Send now. */
	private static function send_staff_only( array $s, array $to ) {
		$ids   = self::exam_ids( $s );
		$range = self::period( $s );
		$n     = 0;
		$g     = 'individual' === $s['mode'] ? array_slice( $ids, 0, 1 ) : $ids;
		if ( ! $g ) {
			return 0;
		}
		foreach ( $to as $email ) {
			list( $subject, $html ) = self::build( $s, $g, $range );
			$n                     += Email::send( $email, '[' . __( 'Test', 'yalla-exams' ) . '] ' . $subject, $html, array( 'Content-Type: text/html; charset=UTF-8' ) ) ? 1 : 0;
		}
		return $n;
	}
}
