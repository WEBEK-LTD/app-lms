<?php
/**
 * Exam reviews for staff: the stars and comments students leave at the end
 * of an exam (kept on the attempt) and the reviews kept in the reviews
 * table (imported ones, and the full review form). One list, filters,
 * hide, show and delete.
 *
 * Ids: "a{attempt}" for a rating kept on an attempt, "r{id}" for a row of
 * the reviews table.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Results;

use YallaExams\Core\Access;
use YallaExams\Models\Attempt;
use YallaExams\Models\Review;
use YallaExams\Stats\Stats;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Reviews {

	/**
	 * Reviews, newest first.
	 *
	 * @param array $f Filters (see Stats::where) plus stars (1–5), status (publish|hidden|''), s, limit, offset.
	 * @return array{rows:array,total:int,summary:array}
	 */
	public static function find( array $f ) {
		global $wpdb;
		list( $w, $vals ) = Stats::where( $f, '', 'started_at' );
		$at               = Attempt::table();
		$rows             = (array) $wpdb->get_results( ( $vals ? $wpdb->prepare( "SELECT id, exam_id, user_id, guest, rating, rating_note, extra, anonymous, COALESCE(finished_at, started_at) at FROM {$at} WHERE {$w} AND rating IS NOT NULL", $vals ) : "SELECT id, exam_id, user_id, guest, rating, rating_note, extra, anonymous, COALESCE(finished_at, started_at) at FROM {$at} WHERE {$w} AND rating IS NOT NULL" ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$have             = array();
		$out              = array();
		foreach ( $rows as $r ) {
			$x                      = json_decode( (string) $r['extra'], true );
			$have[ (int) $r['id'] ] = true;
			$out[]                  = array(
				'id'        => 'a' . $r['id'],
				'exam_id'   => (int) $r['exam_id'],
				'attempt'   => (int) $r['id'],
				'user_id'   => (int) $r['user_id'],
				'guest'     => json_decode( (string) $r['guest'], true ) ?: array(), // phpcs:ignore Universal.Operators.DisallowShortTernary
				'stars'     => (int) $r['rating'],
				'text'      => (string) $r['rating_note'],
				'anonymous' => ! empty( $r['anonymous'] ) || ! empty( $x['review_anonymous'] ),
				'status'    => ! empty( $x['review_hidden'] ) ? 'hidden' : 'publish',
				'at'        => (string) $r['at'],
			);
		}
		// The reviews table (imported reviews and others), skipping ratings already on an attempt.
		$exams = Stats::exam_ids( $f );
		$rt    = Review::table();
		$rw    = array( '1=1' );
		$rv    = array();
		if ( null !== $exams ) {
			$rw[] = 'exam_id IN (' . ( $exams ? implode( ',', array_map( 'intval', $exams ) ) : '0' ) . ')';
		}
		$off = Stats::offset();
		foreach ( array(
			'from' => '>=',
			'to'   => '<',
		) as $k => $op ) {
			if ( ! empty( $f[ $k ] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $f[ $k ] ) ) {
				$rw[] = 'created_at ' . $op . ' %s';
				$rv[] = gmdate( 'Y-m-d H:i:s', strtotime( $f[ $k ] . ' 00:00:00 UTC' ) - $off + ( 'to' === $k ? DAY_IN_SECONDS : 0 ) );
			}
		}
		$sql = "SELECT * FROM {$rt} WHERE " . implode( ' AND ', $rw ) . ' LIMIT 5000';
		foreach ( (array) $wpdb->get_results( $rv ? $wpdb->prepare( $sql, $rv ) : $sql, ARRAY_A ) as $r ) { // phpcs:ignore WordPress.DB
			if ( (int) $r['attempt_id'] && isset( $have[ (int) $r['attempt_id'] ] ) ) {
				continue;
			}
			$out[] = array(
				'id'        => 'r' . $r['id'],
				'exam_id'   => (int) $r['exam_id'],
				'attempt'   => (int) $r['attempt_id'],
				'user_id'   => (int) $r['user_id'],
				'guest'     => array(),
				'stars'     => (int) $r['stars'],
				'text'      => (string) $r['review'],
				'anonymous' => (bool) (int) $r['anonymous'],
				'status'    => 'publish' === $r['status'] ? 'publish' : 'hidden',
				'at'        => (string) $r['created_at'],
			);
		}
		$summary = array(
			'count'   => 0,
			'average' => null,
			'stars'   => array_fill( 1, 5, 0 ),
			'texts'   => 0,
		);
		$sum     = 0;
		foreach ( $out as $r ) {
			if ( $r['stars'] >= 1 && $r['stars'] <= 5 ) {
				++$summary['stars'][ $r['stars'] ];
				$sum += $r['stars'];
				++$summary['count'];
			}
			if ( '' !== trim( $r['text'] ) ) {
				++$summary['texts'];
			}
		}
		$summary['average'] = $summary['count'] ? round( $sum / $summary['count'], 2 ) : null;
		$stars              = (int) ( $f['stars'] ?? 0 );
		$status             = (string) ( $f['status'] ?? '' );
		$s                  = mb_strtolower( trim( (string) ( $f['s'] ?? '' ) ) );
		$texts              = ! empty( $f['texts'] );
		$out                = array_values(
			array_filter(
				$out,
				function ( $r ) use ( $stars, $status, $s, $texts ) {
					if ( $stars && $r['stars'] !== $stars ) {
						return false;
					}
					if ( '' !== $status && $r['status'] !== $status ) {
						return false;
					}
					if ( $texts && '' === trim( $r['text'] ) ) {
						return false;
					}
					return '' === $s || false !== mb_strpos( mb_strtolower( $r['text'] . ' ' . Results::person( $r )['name'] ), $s );
				}
			)
		);
		usort(
			$out,
			function ( $a, $b ) {
				return strcmp( $b['at'], $a['at'] );
			}
		);
		$total = count( $out );
		return array(
			'rows'    => array_slice( $out, (int) ( $f['offset'] ?? 0 ), (int) ( $f['limit'] ?? 30 ) ),
			'total'   => $total,
			'summary' => $summary,
		);
	}

	/**
	 * Hides, shows or deletes a review.
	 *
	 * @param string $id "a{attempt}" or "r{id}".
	 * @param string $what hide | show | delete.
	 * @return array|WP_Error
	 */
	public static function act( $id, $what ) {
		global $wpdb;
		$kind = substr( (string) $id, 0, 1 );
		$num  = (int) substr( (string) $id, 1 );
		if ( ! in_array( $what, array( 'hide', 'show', 'delete' ), true ) ) {
			return new WP_Error( 'do', __( 'Unknown action.', 'yalla-exams' ) );
		}
		if ( 'a' === $kind ) {
			$a = Attempt::get( $num );
			if ( ! $a || ! Access::can_manage( $a['exam_id'] ) ) {
				return new WP_Error( 'forbidden', __( 'You can’t change this review.', 'yalla-exams' ) );
			}
			if ( 'delete' === $what ) {
				Attempt::update(
					$num,
					array(
						'rating'      => null,
						'rating_note' => null,
					)
				);
				$wpdb->delete( Review::table(), array( 'attempt_id' => $num ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			} else {
				Attempt::set_extra( $num, array( 'review_hidden' => 'hide' === $what ) );
				$wpdb->update( Review::table(), array( 'status' => 'hide' === $what ? 'hidden' : 'publish' ), array( 'attempt_id' => $num ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			}
		} elseif ( 'r' === $kind ) {
			$r = Review::get( $num );
			if ( ! $r || ! Access::can_manage( (int) $r['exam_id'] ) ) {
				return new WP_Error( 'forbidden', __( 'You can’t change this review.', 'yalla-exams' ) );
			}
			if ( 'delete' === $what ) {
				Review::delete( $num );
			} else {
				Review::update( $num, array( 'status' => 'hide' === $what ? 'hidden' : 'publish' ) );
			}
		} else {
			return new WP_Error( 'id', __( 'Unknown review.', 'yalla-exams' ) );
		}
		/**
		 * A review was hidden, shown again or deleted by staff.
		 *
		 * @param string $id Review id ("a12" or "r7").
		 * @param string $what hide | show | delete.
		 */
		do_action( 'yalla_exams_review_moderated', $id, $what );
		return array(
			'ok' => true,
			'do' => $what,
		);
	}
}
