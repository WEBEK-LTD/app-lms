<?php
/**
 * Easy Digital Downloads: people who bought the exam's download can take it
 * (Exam › Easy Digital Downloads download). Only while EDD is active.
 *
 * @package YallaExams
 */

namespace YallaExams\Payments;

use YallaExams\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Edd {

	public static function active() {
		return function_exists( 'edd_has_user_purchased' ) && function_exists( 'edd_get_download_price' );
	}

	/** The download that sells an exam, or 0. */
	public static function download_of( $exam_id ) {
		if ( ! self::active() ) {
			return 0;
		}
		$id = (int) ( Settings::exam( (int) $exam_id )['edd_purchased_access'] ?? 0 );
		return $id && 'download' === get_post_type( $id ) && 'publish' === get_post_status( $id ) ? $id : 0;
	}

	/** Puts the download in the EDD cart and opens the checkout. */
	public static function buy_url( $exam_id ) {
		$id = self::download_of( $exam_id );
		if ( ! $id ) {
			return '';
		}
		return add_query_arg(
			array(
				'edd_action'  => 'add_to_cart',
				'download_id' => $id,
			),
			function_exists( 'edd_get_checkout_uri' ) ? edd_get_checkout_uri() : home_url( '/' )
		);
	}

	/** Downloads to pick from: id => title. */
	public static function choices() {
		if ( ! self::active() ) {
			return array();
		}
		$out = array();
		foreach ( get_posts(
			array(
				'post_type'      => 'download',
				'post_status'    => 'publish',
				'posts_per_page' => 100,
				'orderby'        => 'date',
				'order'          => 'DESC',
			)
		) as $p ) {
			$out[ (int) $p->ID ] = get_the_title( $p );
		}
		return $out;
	}
}
