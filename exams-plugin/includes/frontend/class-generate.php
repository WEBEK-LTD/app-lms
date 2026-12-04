<?php
/**
 * "Build your exam" ([yalla_exams_generate], the Generate exam widget): a
 * visitor picks question categories, how many questions and the time, and
 * gets an exam drawn at random from the question bank.
 *
 * A built exam is a published exam marked with the meta _yl_exam_generated
 * (lists, leaderboards and the admin leave those out). Built exams nobody
 * took are removed after a day.
 *
 * "Category-selective start" ([yalla_exam_pick_categories id="…"], the
 * widget of the same name): the exam itself, where the taker picks the
 * categories first (drawn by the exam player).
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

use YallaExams\Core\Lms;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Models\Exam;
use YallaExams\Models\Question;

defined( 'ABSPATH' ) || exit;

final class Generate {

	const ACTION = 'yalla_exams_generate';
	const CRON   = 'yalla_exams_generated_cleanup';

	/** Most questions in a built exam; most built exams per visitor and hour. */
	const MAX_QUESTIONS = 100;
	const PER_HOUR      = 12;

	public function register() {
		add_action( 'admin_post_' . self::ACTION, array( __CLASS__, 'handle' ) );
		add_action( 'admin_post_nopriv_' . self::ACTION, array( __CLASS__, 'handle' ) );
		add_action( self::CRON, array( __CLASS__, 'cleanup' ) );
		add_action(
			'init',
			function () {
				if ( ! wp_next_scheduled( self::CRON ) ) {
					wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', self::CRON );
				}
			}
		);
	}

	/** Time choices (minutes, 0 = no limit) from Settings › Extra shortcodes. */
	public static function times() {
		$out = array();
		foreach ( preg_split( '/[\s,]+/', (string) Settings::get( 'builder_time_choices', '30,60,0' ) ) as $m ) {
			if ( is_numeric( $m ) && (int) $m >= 0 && (int) $m <= 600 ) {
				$out[] = (int) $m;
			}
		}
		$out = array_values( array_unique( $out ) );
		return $out ? $out : array( 0 );
	}

	/**
	 * The question categories offered.
	 *
	 * @param array $a by=category with id= limits them; by=exam with id= offers the categories of those exams' questions.
	 * @return array[] id, name (path), count.
	 */
	public static function categories( array $a ) {
		$ids   = View::ids( $a['id'] ?? '' );
		$by    = isset( $a['by'] ) && 'exam' === $a['by'] ? 'exam' : 'category';
		$all   = Question::categories();
		$limit = null;
		if ( $ids && 'category' === $by ) {
			$limit = $ids;
		} elseif ( $ids ) {
			$limit = array_values( array_unique( array_map( 'intval', wp_list_pluck( View::questions_of( 'exam', $ids ), 'category_id' ) ) ) );
		}
		$out = array();
		foreach ( $all as $c ) {
			if ( null !== $limit && ! in_array( (int) $c['id'], $limit, true ) ) {
				continue;
			}
			$n = Question::count_in( $c['id'] );
			if ( $n > 0 ) {
				$out[] = array(
					'id'    => (int) $c['id'],
					'name'  => (string) $c['path'],
					'count' => $n,
				);
			}
		}
		return $out;
	}

	/** The form. */
	public static function form( array $a ) {
		$cats = self::categories( $a );
		if ( ! $cats ) {
			return View::edit_note( $a, __( 'The question bank has no published questions in these categories yet.', 'yalla-exams' ) );
		}
		$tpl   = self::template_exam( $a );
		$s     = $tpl ? Exam::settings( $tpl ) : array();
		$c1    = (string) sanitize_hex_color( (string) ( ! empty( $s['builder_main_color'] ) ? $s['builder_main_color'] : Settings::get( 'builder_main_color', '' ) ) );
		$c2    = (string) sanitize_hex_color( (string) ( ! empty( $s['builder_second_color'] ) ? $s['builder_second_color'] : Settings::get( 'builder_second_color', '' ) ) );
		$style = ( $c1 ? '--yxf-gen-1:' . $c1 . ';' : '' ) . ( $c2 ? '--yxf-gen-2:' . $c2 . ';' : '' );
		$total = array_sum( wp_list_pluck( $cats, 'count' ) );
		return UI::render(
			'front/generate',
			array(
				'a'      => $a,
				'cats'   => $cats,
				'times'  => self::times(),
				'max'    => min( self::MAX_QUESTIONS, $total ),
				'counts' => array_values( array_unique( array_filter( array( 5, 10, 20, 30, 50, min( self::MAX_QUESTIONS, $total ) ), fn( $n ) => $n <= min( self::MAX_QUESTIONS, $total ) ) ) ),
				'style'  => $style,
				'error'  => self::error(),
				'action' => admin_url( 'admin-post.php' ),
				'tpl'    => $tpl,
			)
		);
	}

	/** One exam given as id with by=exam: its settings are the built exam's starting point. */
	private static function template_exam( array $a ) {
		$ids = View::ids( $a['id'] ?? '' );
		return isset( $a['by'] ) && 'exam' === $a['by'] && 1 === count( $ids ) && View::valid_exams( $ids ) ? $ids[0] : 0;
	}

	/** The message after a failed try (?yx_gen_error=…). */
	private static function error() {
		$code = isset( $_GET['yx_gen_error'] ) ? sanitize_key( wp_unslash( $_GET['yx_gen_error'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a message code only.
		$all  = array(
			'cats'  => __( 'Pick at least one category.', 'yalla-exams' ),
			'many'  => __( 'You built several exams in a short time. Try again in a while.', 'yalla-exams' ),
			'empty' => __( 'These categories have no questions to draw.', 'yalla-exams' ),
			'off'   => __( 'Building exams is paused on this site right now.', 'yalla-exams' ),
			'nonce' => __( 'The page was open too long. Try again.', 'yalla-exams' ),
		);
		return $all[ $code ] ?? '';
	}

	/** Where the form was (for errors). */
	private static function back( $code ) {
		$ref = wp_get_referer();
		wp_safe_redirect( add_query_arg( 'yx_gen_error', $code, $ref ? $ref : home_url( '/' ) ) );
		exit;
	}

	/** Builds the exam and opens it. */
	public static function handle() {
		if ( ! isset( $_POST['_yxnonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['_yxnonce'] ) ), self::ACTION ) ) {
			self::back( 'nonce' );
		}
		// A built exam is stored, so it needs a working licence (taking it doesn't).
		if ( ! yalla_exams()->gate()->can_write() ) {
			self::back( 'off' );
		}
		$cats  = isset( $_POST['cats'] ) ? array_values( array_filter( array_map( 'absint', (array) wp_unslash( $_POST['cats'] ) ) ) ) : array();
		$count = isset( $_POST['count'] ) ? absint( $_POST['count'] ) : 10;
		$time  = isset( $_POST['time'] ) ? absint( $_POST['time'] ) : 0;
		$scope = array(
			'by' => isset( $_POST['by'] ) && 'exam' === $_POST['by'] ? 'exam' : 'category',
			'id' => isset( $_POST['ids'] ) ? sanitize_text_field( wp_unslash( $_POST['ids'] ) ) : '',
		);
		// Only categories the form offered.
		$offered = wp_list_pluck( self::categories( $scope ), 'id' );
		$cats    = array_values( array_intersect( $cats, $offered ) );
		if ( ! $cats ) {
			self::back( 'cats' );
		}
		if ( ! in_array( $time, self::times(), true ) ) {
			$time = self::times()[0];
		}
		$count = max( 1, min( self::MAX_QUESTIONS, $count ) );

		// A few per visitor and hour.
		$who  = get_current_user_id() ? 'u' . get_current_user_id() : 'ip' . md5( Lms::ip() . wp_salt( 'nonce' ) );
		$key  = 'yx_gen_' . substr( md5( $who ), 0, 20 );
		$done = (int) get_transient( $key );
		if ( $done >= self::PER_HOUR ) {
			self::back( 'many' );
		}

		// Draw the questions now: the same share from each category.
		$pool = null;
		if ( 'exam' === $scope['by'] && '' !== $scope['id'] ) {
			$pool = array();
			foreach ( View::questions_of( 'exam', View::ids( $scope['id'] ) ) as $q ) {
				$pool[ (int) $q['category_id'] ][] = (int) $q['id'];
			}
		}
		$ids  = array();
		$left = $count;
		foreach ( $cats as $i => $c ) {
			$share = (int) ceil( $left / ( count( $cats ) - $i ) );
			if ( null !== $pool ) {
				$got = $pool[ $c ] ?? array();
				shuffle( $got );
				$got = array_slice( $got, 0, $share );
			} else {
				$got = Question::random_from( $c, $share, $ids );
			}
			$ids   = array_merge( $ids, $got );
			$left -= count( $got );
		}
		// Short categories: fill up from the others.
		if ( $left > 0 && null === $pool ) {
			foreach ( $cats as $c ) {
				$more = Question::random_from( $c, $left, $ids );
				$ids  = array_merge( $ids, $more );
				$left = $count - count( $ids );
				if ( $left <= 0 ) {
					break;
				}
			}
		}
		$ids = array_values( array_unique( array_map( 'intval', $ids ) ) );
		if ( ! $ids ) {
			self::back( 'empty' );
		}
		shuffle( $ids );

		$names = array();
		foreach ( Question::categories() as $c ) {
			if ( in_array( (int) $c['id'], $cats, true ) ) {
				$names[] = $c['name'];
			}
		}
		$title = sprintf( /* translators: %s: category names */ __( 'Practice exam: %s', 'yalla-exams' ), wp_trim_words( implode( ', ', $names ), 12, '…' ) );
		$id    = wp_insert_post(
			array(
				'post_type'    => Exam::TYPE,
				'post_status'  => 'publish',
				'post_title'   => $title,
				'post_content' => '',
				'post_author'  => get_current_user_id(),
			),
			true
		);
		if ( is_wp_error( $id ) || ! $id ) {
			self::back( 'empty' );
		}
		update_post_meta( $id, Data::GENERATED, time() );
		update_post_meta( $id, '_yl_exam_generated_cats', $cats );
		$tpl  = self::template_exam( $scope );
		$base = $tpl ? Exam::settings( $tpl ) : Exam::initial_settings();
		unset( $base['access_codes'], $base['password'], $base['starts_at'], $base['ends_at'], $base['drip_date'], $base['drip_after'], $base['roles'] );
		$base['time_mode']      = 'exam';
		$base['time_limit']     = $time;
		$base['logged_in_only'] = false;
		$base['max_attempts']   = 0;
		Exam::save_settings( $id, $base );
		Exam::save_items(
			$id,
			array_map(
				function ( $q ) {
					return array( 'q' => $q );
				},
				$ids
			)
		);
		set_transient( $key, $done + 1, HOUR_IN_SECONDS );
		wp_safe_redirect( get_permalink( $id ) );
		exit;
	}

	/** Removes built exams older than a day that nobody took. */
	public static function cleanup() {
		global $wpdb;
		$old = get_posts(
			array(
				'post_type'      => Exam::TYPE,
				'post_status'    => 'any',
				'fields'         => 'ids',
				'posts_per_page' => 200, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page -- a bounded list for a picker.
				'date_query'     => array( array( 'before' => '1 day ago' ) ),
				'meta_key'       => Data::GENERATED, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- daily clean-up.
			)
		);
		foreach ( $old as $id ) {
			$n = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . \YallaExams\Models\Attempt::table() . ' WHERE exam_id = %d', $id ) ); // phpcs:ignore WordPress.DB
			if ( ! $n ) {
				wp_delete_post( $id, true );
			}
		}
	}

	/** Category-selective start: the exam, with the categories picked first. */
	public static function pick_form( array $a ) {
		$ids = View::valid_exams( View::ids( $a['id'] ?? '' ) );
		if ( ! $ids ) {
			return View::edit_note( $a, __( 'Choose an exam.', 'yalla-exams' ) );
		}
		if ( ! empty( $a['_edit'] ) ) {
			// In the editor: a still picture of the start, not the live exam.
			$cats = array_values( array_unique( array_map( 'intval', wp_list_pluck( View::questions_of( 'exam', $ids ), 'category_id' ) ) ) );
			$out  = array();
			foreach ( Question::categories() as $c ) {
				if ( in_array( (int) $c['id'], $cats, true ) ) {
					$out[] = $c['name'];
				}
			}
			return View::head( get_the_title( $ids[0] ), __( 'Visitors pick the categories, then the exam starts.', 'yalla-exams' ), 'list-checks' ) . '<ul class="yxf-chips is-static">' . implode( '', array_map( fn( $n ) => '<li>' . esc_html( $n ) . '</li>', $out ) ) . '</ul>';
		}
		if ( ! is_callable( array( '\\YallaExams\\Player\\Shortcodes', 'exam' ) ) ) {
			return '';
		}
		return \YallaExams\Player\Shortcodes::exam(
			array(
				'id'                 => (int) $ids[0],
				'category_selective' => 'true',
				'title'              => isset( $a['title'] ) ? (string) $a['title'] : '',
			)
		);
	}
}
