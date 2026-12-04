<?php
/**
 * Exam chains: exams taken one after another.
 *
 * Exams › Exam chains builds them (the exams in order, and the rules). A
 * page shows a chain with [yalla_exam_chain id="…"] or the Chained exams
 * widget: the steps, what is done, the next exam, and a report at the end.
 *
 * Rules: a chain's own, or the exams' own chain settings (Results tab):
 * - Needs the pass mark (chained_exams_completion_pass_score): the next
 *   exam opens only once the one before is passed.
 * - Guests can take the chain (chained_exams_guest_access).
 * - Retake button (chained_exams_print_retake_button) and report
 *   (chained_exams_print_report) after the last exam.
 * - The report counts exams taken or exams passed (exam_calculate_report_type).
 *
 * The exam page opened from a chain (?yx_chain=…) shows a bar with the
 * steps; starting an exam before the one before it is done is refused.
 * Progress: a signed-in person's attempts since they (re)started the chain;
 * a guest's attempts made from the chain in this browser.
 *
 * Storage: private posts of type yl_exam_chain, settings in meta _yx_chain.
 *
 * @package YallaExams
 */

namespace YallaExams\Chains;

use YallaExams\Core\Admin;
use YallaExams\Core\Post_Types;
use YallaExams\Core\UI;
use YallaExams\Frontend\Charts;
use YallaExams\Frontend\Data;
use YallaExams\Frontend\Frontend;
use YallaExams\Frontend\View;
use YallaExams\Models\Attempt;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Chains {

	const VIEW   = 'exams-chains';
	const META   = '_yx_chain';
	const SAVE   = 'yalla_exams_chain_save';
	const RETAKE = 'yalla_exams_chain_retake';
	const ACTIVE = 'yx_chain_active';
	const FROM   = 'yx_chain_from';

	public function register() {
		add_filter( 'yalla_exams_admin_views', array( __CLASS__, 'view' ) );
		add_action( 'admin_post_' . self::SAVE, array( __CLASS__, 'save' ) );
		add_action( 'admin_post_' . self::RETAKE, array( __CLASS__, 'retake' ) );
		add_action( 'admin_post_nopriv_' . self::RETAKE, array( __CLASS__, 'retake' ) );
		add_action( 'template_redirect', array( __CLASS__, 'arrive' ) );
		add_action( 'wp_footer', array( __CLASS__, 'bar' ), 5 ); // Before the footer scripts (20): the styles are queued here.
		add_filter( 'yalla_exams_can_start', array( __CLASS__, 'can_start' ), 20, 3 );
		add_action( 'yalla_exams_submitted', array( __CLASS__, 'submitted' ) );
	}

	/* ----------------------------------------------------------- storage */

	/** Settings of a chain. */
	public static function get( $id ) {
		$s = get_post_meta( (int) $id, self::META, true );
		$s = is_array( $s ) ? $s : array();
		return array(
			'id'          => (int) $id,
			'title'       => get_the_title( (int) $id ),
			'description' => (string) ( $s['description'] ?? '' ),
			'exams'       => array_values( array_filter( array_map( 'intval', (array) ( $s['exams'] ?? array() ) ) ) ),
			'pass'        => ! empty( $s['pass'] ),
			'guests'      => ! empty( $s['guests'] ),
			'retake'      => ! empty( $s['retake'] ),
			'report'      => ! isset( $s['report'] ) || ! empty( $s['report'] ),
			'count'       => isset( $s['count'] ) && 'pass_quiz' === $s['count'] ? 'pass_quiz' : 'take_quiz',
		);
	}

	/** A chain's settings with the exams' own chain settings applied. */
	public static function rules( array $c ) {
		$r     = $c;
		$first = $c['exams'] ? Exam::settings( $c['exams'][0] ) : array();
		$last  = $c['exams'] ? Exam::settings( (int) end( $c['exams'] ) ) : array();
		if ( ! empty( $first['chained_exams_guest_access'] ) ) {
			$r['guests'] = true;
		}
		if ( ! empty( $last['chained_exams_print_retake_button'] ) ) {
			$r['retake'] = true;
		}
		if ( ! empty( $last['chained_exams_print_report'] ) ) {
			$r['report'] = true;
		}
		if ( 'pass_quiz' === ( $last['exam_calculate_report_type'] ?? '' ) ) {
			$r['count'] = 'pass_quiz';
		}
		// Per exam: does the next one wait for a pass here?
		$r['needs_pass'] = array();
		foreach ( $c['exams'] as $e ) {
			$r['needs_pass'][ $e ] = $c['pass'] || ! empty( Exam::settings( $e )['chained_exams_completion_pass_score'] );
		}
		return $r;
	}

	/** Chains holding an exam. @return int[] */
	public static function of_exam( $exam ) {
		$out = array();
		foreach ( self::ids() as $id ) {
			if ( in_array( (int) $exam, self::get( $id )['exams'], true ) ) {
				$out[] = $id;
			}
		}
		return $out;
	}

	/** Every chain id. */
	public static function ids() {
		return array_map(
			'intval',
			get_posts(
				array(
					'post_type'      => Post_Types::CHAIN,
					'post_status'    => 'any',
					'posts_per_page' => 200, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page -- a bounded list for a picker.
					'fields'         => 'ids',
					'orderby'        => 'date',
					'order'          => 'DESC',
				)
			)
		);
	}

	/* ---------------------------------------------------------- progress */

	/** Cookie name of a guest's attempts in a chain. */
	private static function cookie( $id ) {
		return 'yx_chain_' . (int) $id;
	}

	/** Since when a signed-in person's attempts count (a retake moves it). */
	private static function since( $id ) {
		$uid = get_current_user_id();
		$t   = $uid ? (int) get_user_meta( $uid, '_yx_chain_' . (int) $id . '_since', true ) : 0;
		return $t ? gmdate( 'Y-m-d H:i:s', $t ) : '';
	}

	/** The guest's attempt tokens for a chain (this browser). */
	private static function tokens( $id ) {
		$raw = isset( $_COOKIE[ self::cookie( $id ) ] ) ? sanitize_text_field( wp_unslash( $_COOKIE[ self::cookie( $id ) ] ) ) : '';
		return array_slice( array_values( array_filter( explode( '.', preg_replace( '/[^A-Za-z0-9.]/', '', $raw ) ) ) ), -60 );
	}

	/**
	 * Where the current person is in a chain.
	 *
	 * @param array $c Rules (self::rules()).
	 * @return array steps (exam, title, url, best attempt, done, passed, open), done (count), next (exam|0), complete.
	 */
	public static function progress( array $c ) {
		$uid   = get_current_user_id();
		$since = self::since( $c['id'] );
		$tok   = $uid ? array() : self::tokens( $c['id'] );
		$steps = array();
		$open  = true;
		$done  = 0;
		$next  = 0;
		foreach ( $c['exams'] as $e ) {
			if ( ! View::valid_exams( array( $e ) ) ) {
				continue;
			}
			$rows = array();
			if ( $uid ) {
				$rows = Data::attempts(
					array(
						'exams'  => array( $e ),
						'user'   => $uid,
						'status' => 'finished',
						'from'   => $since,
						'limit'  => 50,
					)
				);
			} else {
				foreach ( $tok as $t ) {
					$a = Attempt::by_token( $t );
					if ( $a && (int) $a['exam_id'] === $e && in_array( $a['status'], array( 'graded', 'submitted', 'pending' ), true ) ) {
						$rows[] = $a;
					}
				}
			}
			$best = null;
			foreach ( $rows as $r ) {
				if ( null === $best || (float) $r['percent'] > (float) $best['percent'] ) {
					$best = $r;
				}
			}
			$passed = false;
			foreach ( $rows as $r ) {
				if ( 'graded' === $r['status'] && (int) $r['passed'] ) {
					$passed = true;
				}
			}
			$is_done = (bool) $rows && ( ! $c['needs_pass'][ $e ] || $passed );
			$steps[] = array(
				'exam'   => $e,
				'title'  => get_the_title( $e ),
				'url'    => add_query_arg( 'yx_chain', $c['id'], get_permalink( $e ) ),
				'best'   => $best,
				'taken'  => (bool) $rows,
				'done'   => $is_done,
				'passed' => $passed,
				'open'   => $open,
				'totals' => Exam::totals( $e ),
				'time'   => (int) Exam::settings( $e )['time_limit'],
			);
			if ( $is_done ) {
				++$done;
			} elseif ( $open ) {
				$next = $e;
			}
			$open = $open && $is_done;
		}
		return array(
			'steps'    => $steps,
			'done'     => $done,
			'next'     => $next,
			'complete' => $steps && count( $steps ) === $done,
		);
	}

	/* -------------------------------------------------------------- front */

	/** The chain ([yalla_exam_chain], Chained exams widget). */
	public static function render( array $a ) {
		$id = (int) ( $a['id'] ?? 0 );
		if ( ! $id || Post_Types::CHAIN !== get_post_type( $id ) ) {
			return View::edit_note( $a, __( 'Choose an exam chain (Exams › Exam chains).', 'yalla-exams' ) );
		}
		$c = self::rules( self::get( $id ) );
		if ( ! $c['exams'] ) {
			return View::edit_note( $a, __( 'This chain has no exams yet.', 'yalla-exams' ) );
		}
		if ( ! is_user_logged_in() && ! $c['guests'] && empty( $a['_edit'] ) ) {
			return View::head( $c['title'], $c['description'], 'list-ordered' ) . View::signin( __( 'Sign in to take this chain of exams', 'yalla-exams' ) );
		}
		$p = self::progress( $c );
		return UI::render(
			'front/chain',
			array(
				'a'    => $a,
				'c'    => $c,
				'p'    => $p,
				'from' => is_singular() ? (int) get_queried_object_id() : 0,
			)
		);
	}

	/** Opening an exam from a chain: remember the chain for the bar and the start check. */
	public static function arrive() {
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- navigation only; the start check reads the cookie.
		if ( ! isset( $_GET['yx_chain'] ) || ! is_singular( Exam::TYPE ) ) {
			return;
		}
		$id   = absint( $_GET['yx_chain'] );
		$from = isset( $_GET['yx_from'] ) ? absint( $_GET['yx_from'] ) : 0;
		// phpcs:enable
		if ( ! $id || Post_Types::CHAIN !== get_post_type( $id ) || ! in_array( (int) get_queried_object_id(), self::get( $id )['exams'], true ) ) {
			return;
		}
		$path = COOKIEPATH ? COOKIEPATH : '/';
		setcookie( self::ACTIVE, (string) $id, 0, $path, COOKIE_DOMAIN, is_ssl(), true );
		$_COOKIE[ self::ACTIVE ] = (string) $id;
		if ( $from && 'publish' === get_post_status( $from ) ) {
			setcookie( self::FROM, (string) $from, 0, $path, COOKIE_DOMAIN, is_ssl(), true );
			$_COOKIE[ self::FROM ] = (string) $from;
		}
	}

	/** The chain of this request (cookie), when it holds the exam. */
	private static function active_for( $exam ) {
		$id = isset( $_COOKIE[ self::ACTIVE ] ) ? absint( $_COOKIE[ self::ACTIVE ] ) : 0;
		if ( ! $id || Post_Types::CHAIN !== get_post_type( $id ) ) {
			return 0;
		}
		return in_array( (int) $exam, self::get( $id )['exams'], true ) ? $id : 0;
	}

	/** Refuses an exam of the chain whose turn hasn't come. */
	public static function can_start( $ok, $user_id, $exam_id ) {
		if ( true !== $ok ) {
			return $ok;
		}
		$id = self::active_for( $exam_id );
		if ( ! $id ) {
			return $ok;
		}
		$c = self::rules( self::get( $id ) );
		if ( ! $user_id && ! $c['guests'] ) {
			return new \WP_Error( 'chain_sign_in', __( 'Sign in to take this chain of exams.', 'yalla-exams' ) );
		}
		foreach ( self::progress( $c )['steps'] as $s ) {
			if ( (int) $s['exam'] === (int) $exam_id ) {
				return $s['open'] ? $ok : new \WP_Error(
					'chain_order',
					/* translators: %s: chain name */
					sprintf( __( 'This exam opens once you finish the ones before it in “%s”.', 'yalla-exams' ), $c['title'] )
				);
			}
		}
		return $ok;
	}

	/** A guest's attempt made from the chain joins the chain's list (this browser). */
	public static function submitted( $a ) {
		if ( ! is_array( $a ) || empty( $a['exam_id'] ) || ! empty( $a['user_id'] ) || headers_sent() ) {
			return;
		}
		$id = self::active_for( (int) $a['exam_id'] );
		if ( ! $id ) {
			return;
		}
		$tok   = self::tokens( $id );
		$tok[] = preg_replace( '/[^A-Za-z0-9]/', '', (string) $a['token'] );
		setcookie( self::cookie( $id ), implode( '.', array_slice( array_unique( $tok ), -60 ) ), time() + 90 * DAY_IN_SECONDS, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
	}

	/** The bar on an exam page opened from a chain. */
	public static function bar() {
		if ( ! is_singular( Exam::TYPE ) || isset( $_GET['yl_embed'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- page mode.
			return;
		}
		$exam = (int) get_queried_object_id();
		$id   = self::active_for( $exam );
		if ( ! $id ) {
			return;
		}
		$c    = self::rules( self::get( $id ) );
		$p    = self::progress( $c );
		$from = isset( $_COOKIE[ self::FROM ] ) ? absint( $_COOKIE[ self::FROM ] ) : 0;
		$back = $from && 'publish' === get_post_status( $from ) ? get_permalink( $from ) : '';
		$pos  = 0;
		foreach ( $p['steps'] as $i => $s ) {
			if ( (int) $s['exam'] === $exam ) {
				$pos = $i + 1;
			}
		}
		Frontend::enqueue();
		UI::template(
			'front/chain-bar',
			array(
				'c'    => $c,
				'p'    => $p,
				'pos'  => $pos,
				'exam' => $exam,
				'back' => $back,
			)
		);
	}

	/** Starts a chain over (retake button). */
	public static function retake() {
		$id = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		if ( ! $id || ! isset( $_POST['_yxnonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['_yxnonce'] ) ), self::RETAKE . $id ) || Post_Types::CHAIN !== get_post_type( $id ) ) {
			wp_safe_redirect( wp_get_referer() ? wp_get_referer() : home_url( '/' ) );
			exit;
		}
		$c = self::rules( self::get( $id ) );
		if ( $c['retake'] ) {
			if ( is_user_logged_in() ) {
				update_user_meta( get_current_user_id(), '_yx_chain_' . $id . '_since', time() );
			} else {
				setcookie( self::cookie( $id ), '', time() - HOUR_IN_SECONDS, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
			}
		}
		wp_safe_redirect( wp_get_referer() ? wp_get_referer() : home_url( '/' ) );
		exit;
	}

	/** The report's numbers. */
	public static function report( array $c, array $p ) {
		$taken  = 0;
		$passed = 0;
		$sum    = 0.0;
		$n      = 0;
		foreach ( $p['steps'] as $s ) {
			if ( $s['taken'] ) {
				++$taken;
			}
			if ( $s['passed'] ) {
				++$passed;
			}
			if ( $s['best'] && 'graded' === $s['best']['status'] ) {
				$sum += (float) $s['best']['percent'];
				++$n;
			}
		}
		return array(
			'counted' => 'pass_quiz' === $c['count'] ? $passed : $taken,
			'of'      => count( $p['steps'] ),
			'passed'  => $passed,
			'taken'   => $taken,
			'average' => $n ? Charts::num( $sum / $n ) : null,
		);
	}

	/* ------------------------------------------------------------ admin */

	public static function view( $views ) {
		$views[ self::VIEW ] = array(
			'label'    => __( 'Exam chains', 'yalla-exams' ),
			'icon'     => 'list-ordered',
			'cap'      => 'edit_yalla_exams',
			'template' => 'front/admin-chains',
			'licensed' => true,
		);
		return $views;
	}

	/** Saves or deletes a chain. */
	public static function save() {
		$id = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		if ( ! isset( $_POST['_yxnonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['_yxnonce'] ) ), self::SAVE . $id ) ) {
			wp_die( esc_html__( 'The page was open too long. Go back and try again.', 'yalla-exams' ), '', array( 'response' => 403 ) );
		}
		if ( ! current_user_can( 'edit_yalla_exams' ) || ( $id && Post_Types::CHAIN !== get_post_type( $id ) ) ) {
			wp_die( esc_html__( 'You can’t do that.', 'yalla-exams' ), '', array( 'response' => 403 ) );
		}
		if ( ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', __( 'Your Yallapp plan for Yalla Exams isn’t active, so chains can’t be changed.', 'yalla-exams' ) ) );
			wp_safe_redirect( Admin::url( self::VIEW ) );
			exit;
		}
		$do = isset( $_POST['do'] ) ? sanitize_key( wp_unslash( $_POST['do'] ) ) : 'save';
		if ( 'delete' === $do && $id ) {
			wp_delete_post( $id, true );
			Admin::flash( array( 'ok', __( 'Chain deleted.', 'yalla-exams' ) ) );
			wp_safe_redirect( Admin::url( self::VIEW ) );
			exit;
		}
		$exams = isset( $_POST['exams'] ) ? array_map( 'absint', (array) wp_unslash( $_POST['exams'] ) ) : array();
		$add   = isset( $_POST['add_exam'] ) ? absint( $_POST['add_exam'] ) : 0;
		if ( $add ) {
			$exams[] = $add;
		}
		$exams = array_values( array_unique( array_filter( $exams, fn( $e ) => $e && Exam::TYPE === get_post_type( $e ) ) ) );
		$s     = array(
			'description' => isset( $_POST['description'] ) ? sanitize_textarea_field( wp_unslash( $_POST['description'] ) ) : '',
			'exams'       => array_slice( $exams, 0, 50 ),
			'pass'        => ! empty( $_POST['pass'] ),
			'guests'      => ! empty( $_POST['guests'] ),
			'retake'      => ! empty( $_POST['retake'] ),
			'report'      => ! empty( $_POST['report'] ),
			'count'       => isset( $_POST['count'] ) && 'pass_quiz' === $_POST['count'] ? 'pass_quiz' : 'take_quiz',
		);
		$title = isset( $_POST['title'] ) ? mb_substr( sanitize_text_field( wp_unslash( $_POST['title'] ) ), 0, 200 ) : '';
		$post  = array(
			'post_type'   => Post_Types::CHAIN,
			'post_status' => 'publish',
			'post_title'  => '' !== $title ? $title : __( 'Exam chain', 'yalla-exams' ),
		);
		if ( $id ) {
			$post['ID'] = $id;
			wp_update_post( $post );
		} else {
			$id = (int) wp_insert_post( $post );
		}
		if ( $id ) {
			update_post_meta( $id, self::META, $s );
		}
		Admin::flash( array( 'ok', __( 'Chain saved.', 'yalla-exams' ) ) );
		wp_safe_redirect( Admin::url( self::VIEW, array( 'id' => $id ) ) );
		exit;
	}
}
