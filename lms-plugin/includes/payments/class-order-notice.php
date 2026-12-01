<?php
/**
 * Settings › Email › Admin Emails › New order: Yalla LMS's short notice of a
 * course sale, naming the courses, to the site admin and to each course's
 * instructors (each instructor hears only about their own courses). Sent once
 * per order, when it is paid (processing or completed). WooCommerce's own
 * "New order" email to the shop is separate and unchanged.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Payments;

use YallaLMS\Core\Emails;
use YallaLMS\Core\Mailer;
use YallaLMS\Courses\Course;

defined( 'ABSPATH' ) || exit;

final class Order_Notice {

	const SENT = '_yl_order_notice';

	public function register() {
		if ( ! WooCommerce::active() ) {
			return;
		}
		add_action( 'woocommerce_order_status_processing', array( $this, 'send' ), 30 );
		add_action( 'woocommerce_order_status_completed', array( $this, 'send' ), 30 );
	}

	/**
	 * Who hears about which courses: admin email → all, instructor email → theirs.
	 *
	 * @param int[]  $courses Courses in the order.
	 * @param string $admin   Admin email.
	 * @return array email => course ids
	 */
	public static function recipients( array $courses, $admin ) {
		$out = array();
		if ( is_email( $admin ) ) {
			$out[ strtolower( $admin ) ] = $courses;
		}
		foreach ( $courses as $cid ) {
			foreach ( Course::team( $cid ) as $uid ) {
				$u = get_userdata( (int) $uid );
				if ( ! $u || ! is_email( $u->user_email ) ) {
					continue;
				}
				$e         = strtolower( $u->user_email );
				$out[ $e ] = array_values( array_unique( array_merge( isset( $out[ $e ] ) ? $out[ $e ] : array(), array( (int) $cid ) ) ) );
			}
		}
		return $out;
	}

	public function send( $order_id ) {
		$order = wc_get_order( $order_id );
		if ( ! $order || $order->get_meta( self::SENT ) || ! Emails::on( 'admin_emails_new_order' ) ) {
			return;
		}
		$courses = WooCommerce::order_courses( $order );
		if ( ! $courses ) {
			return;
		}
		$order->update_meta_data( self::SENT, time() );
		$order->save();
		$buyer = trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() );
		$buyer = '' !== $buyer ? $buyer : (string) $order->get_billing_email();
		$admin = strtolower( (string) get_option( 'admin_email' ) );
		foreach ( self::recipients( $courses, $admin ) as $to => $cids ) {
			// Written in the recipient's language (their profile language, else the site's), not the shopper's.
			$person = get_user_by( 'email', $to );
			$sw     = Emails::switch_to_person( $person ? $person->ID : 0 );
			$titles = array_map( 'get_the_title', $cids );
			$link   = $to === $admin ? $order->get_edit_order_url() : \YallaLMS\Admin\Yalla_Admin::url( 'students' );
			$total  = $to === $admin
				/* translators: %s: order total */
				? "\n\n" . sprintf( __( 'Order total: %s', 'yalla-lms' ), Currency::format( (float) $order->get_total(), $order->get_currency() ) )
				: '';
			Mailer::send(
				$to,
				/* translators: 1: order number 2: course titles */
				sprintf( __( 'New course order #%1$s: %2$s', 'yalla-lms' ), $order->get_order_number(), implode( ', ', $titles ) ),
				/* translators: 1: buyer 2: course titles, one per line */
				sprintf( __( "%1\$s bought:\n%2\$s", 'yalla-lms' ), $buyer, '- ' . implode( "\n- ", $titles ) ) . $total . "\n\n" . __( 'Details:', 'yalla-lms' ) . "\n" . $link
			);
			if ( $sw ) {
				restore_previous_locale();
			}
		}
	}
}
