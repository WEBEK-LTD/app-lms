<?php
/**
 * WhatsApp notifications through Waabek, sent before the emails the modules send.
 * Each event has its own switch in Settings › Notifications.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Core;

use YallaLMS\Auth\Phone;
use YallaLMS\Courses\Lesson;
use YallaLMS\Courses\Learning;
use YallaLMS\Exams\Exams;

defined( 'ABSPATH' ) || exit;

/**
 * Notifier.
 */
final class Notifier {

	public function register() {
		// Early priority: WhatsApp goes out before the modules' emails on the same hook.
		add_action( 'yalla_lms_exam_result', array( $this, 'exam_result' ), 5 );
		add_action( 'yalla_lms_assignment_graded', array( $this, 'assignment_graded' ), 5 );
		add_action( 'yalla_lms_enrolled', array( $this, 'enrolled' ), 5, 4 );
	}

	/**
	 * Whether an event's WhatsApp message is switched on (and WhatsApp itself).
	 *
	 * @param string $event Event key, e.g. exam_result.
	 * @return bool
	 */
	public static function wants( $event ) {
		$s = yalla_lms()->settings();
		return $s->enabled( 'notifications.whatsapp_notifications_waabek' ) && $s->enabled( 'notifications.send_on_whatsapp_' . $event );
	}

	/**
	 * Sends a WhatsApp message to a student, when they have a phone and the event is on.
	 *
	 * @param int    $user_id Student.
	 * @param string $event   Event key.
	 * @param string $text    Message.
	 * @return bool Whether it was handed to Waabek.
	 */
	public static function whatsapp( $user_id, $event, $text ) {
		if ( ! $user_id || ! self::wants( $event ) || ! yalla_lms()->waabek() || \YallaLMS\Auth\Account::muted( $user_id, 'whatsapp' ) ) {
			return false;
		}
		$phone = preg_replace( '/\D/', '', (string) get_user_meta( (int) $user_id, Phone::META, true ) );
		if ( '' === $phone ) {
			return false;
		}
		$r = yalla_lms()->waabek()->send_message( '+' . $phone, $text );
		return ! is_wp_error( $r );
	}

	/**
	 * Exam result.
	 *
	 * @param array $a Attempt.
	 */
	public function exam_result( $a ) {
		if ( empty( $a['user_id'] ) ) {
			return;
		}
		$text = sprintf(
			/* translators: 1: exam 2: percent 3: passed or not 4: link */
			__( 'Your result in “%1$s”: %2$s%%. %3$s See your answers: %4$s', 'yalla-lms' ),
			get_the_title( (int) $a['exam_id'] ),
			round( (float) $a['percent'], 2 ),
			(int) $a['passed'] ? __( 'You passed.', 'yalla-lms' ) : __( 'You didn’t pass this time.', 'yalla-lms' ),
			Exams::result_url( $a )
		);
		self::whatsapp( (int) $a['user_id'], 'exam_result', $text );
	}

	/**
	 * Assignment graded.
	 *
	 * @param array $row Submission.
	 */
	public function assignment_graded( $row ) {
		if ( empty( $row['user_id'] ) ) {
			return;
		}
		$id   = (int) ( $row['assignment_id'] ?? 0 );
		$s    = $id ? Lesson::assignment( $id ) : array();
		$text = sprintf(
			/* translators: 1: assignment 2: points 3: total points 4: link */
			__( 'Your assignment “%1$s” was graded: %2$s of %3$s. %4$s', 'yalla-lms' ),
			get_the_title( $id ),
			isset( $row['points'] ) ? (float) $row['points'] + 0 : 0,
			isset( $s['total_points'] ) ? (float) $s['total_points'] + 0 : 0,
			get_permalink( $id )
		);
		self::whatsapp( (int) $row['user_id'], 'assignment_graded', $text );
	}

	/**
	 * Enrolment confirmed, and the payment receipt for paid orders.
	 *
	 * @param int    $user_id   Student.
	 * @param int    $course_id Course.
	 * @param string $source    How.
	 * @param int    $order_id  Order, when paid.
	 */
	public function enrolled( $user_id, $course_id, $source = '', $order_id = 0 ) {
		$link = Learning::resume_url( (int) $user_id, (int) $course_id );
		if ( 'order' === $source && $order_id && self::wants( 'payment_receipt' ) && function_exists( 'wc_get_order' ) ) {
			$order = wc_get_order( (int) $order_id );
			if ( $order ) {
				$text = sprintf(
					/* translators: 1: order number 2: amount 3: course 4: link */
					__( 'Payment received for order #%1$s (%2$s). You’re enrolled in “%3$s”: %4$s', 'yalla-lms' ),
					$order->get_order_number(),
					trim( html_entity_decode( wp_strip_all_tags( wc_price( $order->get_total(), array( 'currency' => $order->get_currency() ) ) ), ENT_QUOTES, 'UTF-8' ) ),
					get_the_title( (int) $course_id ),
					$link
				);
				self::whatsapp( (int) $user_id, 'payment_receipt', $text );
				return;
			}
		}
		/* translators: 1: course 2: link */
		self::whatsapp( (int) $user_id, 'enrollment_confirmed', sprintf( __( 'You’re enrolled in “%1$s”. Start here: %2$s', 'yalla-lms' ), get_the_title( (int) $course_id ), $link ) );
	}
}
