<?php
/**
 * Message variables: {user_name}, {score}, {results_by_cats}… in the pass,
 * fail, score-range, keyword and condition messages, the result page and
 * anything else that shows an attempt's result. Both {name} and %%name%% work
 * (and %%quiz_…%% for messages brought over from Quiz Maker), and so do
 * [:en]…[:ar]…[:] language blocks.
 *
 * Package WP3 (player and grading) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Player;

use YallaExams\Grading\Attempts;
use YallaExams\Grading\Outcome;
use YallaExams\Models\Attempt;
use YallaExams\Models\Exam;
use YallaExams\Models\Question;
use YallaExams\Models\Tag;
use YallaExams\Core\Lms;

defined( 'ABSPATH' ) || exit;

final class Vars {

	/**
	 * Every variable, with what it shows (for the Variables tab and editors).
	 *
	 * @param array $known Variables other packages listed.
	 * @return array name => description
	 */
	public static function catalogue( $known = array() ) {
		$mine = array(
			'user_name'                   => __( 'Name of the taker', 'yalla-exams' ),
			'user_first_name'             => __( 'First name of the taker', 'yalla-exams' ),
			'user_last_name'              => __( 'Last name of the taker', 'yalla-exams' ),
			'user_nickname'               => __( 'Nickname of the taker', 'yalla-exams' ),
			'user_display_name'           => __( 'Display name of the taker', 'yalla-exams' ),
			'user_email'                  => __( 'Email of the taker', 'yalla-exams' ),
			'user_phone'                  => __( 'Phone of the taker', 'yalla-exams' ),
			'user_id'                     => __( 'Account number of the taker', 'yalla-exams' ),
			'user_wordpress_email'        => __( 'Account email of the taker', 'yalla-exams' ),
			'user_wordpress_roles'        => __( 'Roles of the taker', 'yalla-exams' ),
			'user_ip_address'             => __( 'IP address of the taker', 'yalla-exams' ),
			'exam_name'                   => __( 'Exam title', 'yalla-exams' ),
			'exam_id'                     => __( 'Exam number', 'yalla-exams' ),
			'exam_image'                  => __( 'Exam image', 'yalla-exams' ),
			'exam_creation_date'          => __( 'Date the exam was made', 'yalla-exams' ),
			'current_exam_author'         => __( 'Author of the exam', 'yalla-exams' ),
			'current_exam_author_email'   => __( 'Email of the exam’s author', 'yalla-exams' ),
			'current_exam_page_link'      => __( 'Address of the exam page', 'yalla-exams' ),
			'questions_count'             => __( 'Number of questions', 'yalla-exams' ),
			'answered_questions_count'    => __( 'Questions answered', 'yalla-exams' ),
			'skipped_questions_count'     => __( 'Questions skipped', 'yalla-exams' ),
			'corrects_count'              => __( 'Correct answers', 'yalla-exams' ),
			'wrong_answers_count'         => __( 'Wrong answers', 'yalla-exams' ),
			'score'                       => __( 'Score in percent', 'yalla-exams' ),
			'score_by_answered_questions' => __( 'Score over the answered questions only', 'yalla-exams' ),
			'user_points'                 => __( 'Points earned', 'yalla-exams' ),
			'max_points'                  => __( 'Points possible', 'yalla-exams' ),
			'points'                      => __( 'Points earned of possible, like 8 / 10', 'yalla-exams' ),
			'pass_score'                  => __( 'Pass score', 'yalla-exams' ),
			'avg_score'                   => __( 'Average score of everyone', 'yalla-exams' ),
			'avg_user_points'             => __( 'Average points of everyone', 'yalla-exams' ),
			'avg_rate'                    => __( 'Average rating', 'yalla-exams' ),
			'avg_rate_stars_with_icons'   => __( 'Average rating as stars', 'yalla-exams' ),
			'results_by_cats'             => __( 'Score per question category', 'yalla-exams' ),
			'results_by_cats_ordered'     => __( 'Score per category, highest first', 'yalla-exams' ),
			'results_by_tags'             => __( 'Score per question tag', 'yalla-exams' ),
			'avg_res_by_cats'             => __( 'Average score of everyone per category', 'yalla-exams' ),
			'interval_message'            => __( 'The score-range message', 'yalla-exams' ),
			'keyword'                     => __( 'The top personality keyword', 'yalla-exams' ),
			'top_keywords_count_3'        => __( 'The top three keywords with how often each was picked', 'yalla-exams' ),
			'top_keywords_percentage_3'   => __( 'The top three keywords in percent', 'yalla-exams' ),
			'condition_result_message'    => __( 'The message of the matching condition', 'yalla-exams' ),
			'exam_time'                   => __( 'Time allowed', 'yalla-exams' ),
			'user_pass_time'              => __( 'Time the taker spent', 'yalla-exams' ),
			'time_taken'                  => __( 'Time the taker spent', 'yalla-exams' ),
			'current_date'                => __( 'Today’s date', 'yalla-exams' ),
			'current_time'                => __( 'The time now', 'yalla-exams' ),
			'unique_code'                 => __( 'Verification code of the attempt', 'yalla-exams' ),
			'result_id'                   => __( 'Number of the attempt', 'yalla-exams' ),
			'exam_coupon'                 => __( 'Coupon given for this attempt', 'yalla-exams' ),
			'download_certificate'        => __( 'Link to download the certificate', 'yalla-exams' ),
			'certificate_link'            => __( 'Address of the certificate', 'yalla-exams' ),
			'site_title'                  => __( 'Site title', 'yalla-exams' ),
			'home_page_url'               => __( 'Home page address', 'yalla-exams' ),
			'admin_email'                 => __( 'Site email', 'yalla-exams' ),
			'result_chart'                => __( 'Chart of correct, wrong and skipped answers', 'yalla-exams' ),
			'results_by_cats_chart'       => __( 'Chart of the score per category', 'yalla-exams' ),
			'keywords_chart'              => __( 'Chart of the personality keywords', 'yalla-exams' ),
		);
		return array_merge( (array) $known, $mine );
	}

	/** Old names (Quiz Maker's and this plugin's first ones) => current name. */
	const ALIASES = array(
		'quiz_name'                 => 'exam_name',
		'quiz_id'                   => 'exam_id',
		'quiz_image'                => 'exam_image',
		'quiz_creation_date'        => 'exam_creation_date',
		'current_quiz_author'       => 'current_exam_author',
		'current_quiz_author_email' => 'current_exam_author_email',
		'current_quiz_page_link'    => 'current_exam_page_link',
		'quiz_time'                 => 'exam_time',
		'quiz_coupon'               => 'exam_coupon',
		'correct_count'             => 'corrects_count',
		'question_count'            => 'questions_count',
		'results_by_category'       => 'results_by_cats',
		'user_corrects_count'       => 'corrects_count',
	);

	/** The time as m:ss or h:mm:ss. */
	private static function clock( $sec ) {
		$sec = max( 0, (int) $sec );
		return $sec >= HOUR_IN_SECONDS ? sprintf( '%d:%02d:%02d', intdiv( $sec, 3600 ), intdiv( $sec % 3600, 60 ), $sec % 60 ) : sprintf( '%d:%02d', intdiv( $sec, 60 ), $sec % 60 );
	}

	/** Stars as icons (filled to the rounded average). */
	private static function stars( $avg ) {
		$out = '<span class="yx-stars" role="img" aria-label="' . esc_attr( sprintf( /* translators: %s: rating */ __( 'Rated %s of 5', 'yalla-exams' ), number_format_i18n( (float) $avg, 1 ) ) ) . '">';
		for ( $i = 1; $i <= 5; $i++ ) {
			$out .= \YallaExams\Core\UI::icon( $i <= round( (float) $avg ) ? 'star-fill' : 'star', 16 );
		}
		return $out . '</span>';
	}

	/**
	 * A horizontal bar chart, drawn here (no chart service).
	 *
	 * @param array $rows [ label => percent ].
	 */
	public static function bars( array $rows ) {
		if ( ! $rows ) {
			return '';
		}
		$out = '<div class="yx-bars">';
		foreach ( $rows as $label => $p ) {
			$p    = max( 0, min( 100, (float) $p ) );
			$out .= '<div class="yx-bar"><span class="yx-bar-l">' . esc_html( $label ) . '</span><span class="yx-bar-t"><i style="inline-size:' . esc_attr( round( $p, 1 ) ) . '%"></i></span><b>' . esc_html( round( $p ) ) . '%</b></div>';
		}
		return $out . '</div>';
	}

	/** A ring chart of correct / wrong / skipped, as SVG. */
	public static function ring( array $parts ) {
		$total = array_sum( wp_list_pluck( $parts, 'n' ) );
		if ( $total <= 0 ) {
			return '';
		}
		$r    = 15.915;
		$at   = 25;
		$svg  = '<svg class="yx-ring" viewBox="0 0 42 42" role="img" aria-hidden="true"><circle cx="21" cy="21" r="' . $r . '" fill="none" stroke="var(--line)" stroke-width="5"/>';
		$keys = '';
		foreach ( $parts as $p ) {
			if ( $p['n'] <= 0 ) {
				continue;
			}
			$len   = $p['n'] * 100 / $total;
			$svg  .= '<circle cx="21" cy="21" r="' . $r . '" fill="none" stroke="' . esc_attr( $p['color'] ) . '" stroke-width="5" stroke-dasharray="' . round( $len, 3 ) . ' ' . round( 100 - $len, 3 ) . '" stroke-dashoffset="' . round( $at, 3 ) . '"/>';
			$at    = $at - $len;
			$keys .= '<li><i style="background:' . esc_attr( $p['color'] ) . '"></i>' . esc_html( $p['label'] ) . ' <b>' . (int) $p['n'] . '</b></li>';
		}
		return '<div class="yx-chart">' . $svg . '</svg><ul>' . $keys . '</ul></div>';
	}

	/**
	 * All values for an attempt.
	 *
	 * @param array $a    Attempt.
	 * @param array $view Player::result_view() (without messages).
	 * @return array name => value (HTML-safe strings)
	 */
	public static function values( array $a, array $view ) {
		$s    = Exam::settings( $a['exam_id'] );
		$x    = Attempt::extra( $a );
		$u    = $a['user_id'] ? get_userdata( (int) $a['user_id'] ) : null;
		$g    = (array) ( $a['guest'] ?? array() );
		$anon = ! empty( $a['anonymous'] );
		$st   = $view['stats'];
		$n    = count(
			array_filter(
				$view['rows'],
				function ( $r ) {
					return empty( $r['info'] );
				}
			)
		);
		$ans  = $n - (int) $st['skipped'];
		$fmt  = get_option( 'date_format' );
		$exam = get_post( (int) $a['exam_id'] );
		$auth = $exam ? get_userdata( (int) $exam->post_author ) : null;
		$cert = Player::certificate_of( $a );
		$curl = $cert ? Lms::certificate_url( $cert['code'] ) : '';

		$cats = array();
		foreach ( $view['categories'] as $c ) {
			$cats[ $c['name'] ] = (float) $c['percent'];
		}
		$cat_txt = array();
		foreach ( $cats as $k => $p ) {
			$cat_txt[] = esc_html( $k ) . ': ' . round( $p ) . '%';
		}
		$ordered = $cats;
		arsort( $ordered );
		$ord_txt = array();
		foreach ( $ordered as $k => $p ) {
			$ord_txt[] = esc_html( $k ) . ': ' . round( $p ) . '%';
		}

		// Score per tag.
		$tags = array();
		$qs   = Question::many( wp_list_pluck( $a['questions'], 'id' ) );
		foreach ( $a['questions'] as $r ) {
			$q    = $qs[ $r['id'] ] ?? null;
			$resp = $a['responses'][ $r['id'] ] ?? array();
			if ( ! $q || empty( $resp['max'] ) ) {
				continue;
			}
			foreach ( Tag::of_question( $q ) as $t ) {
				$tags[ $t ]['s'] = ( $tags[ $t ]['s'] ?? 0 ) + (float) ( $resp['score'] ?? 0 );
				$tags[ $t ]['m'] = ( $tags[ $t ]['m'] ?? 0 ) + (float) $resp['max'];
			}
		}
		$tag_txt = array();
		foreach ( $tags as $t => $v ) {
			$tag_txt[] = esc_html( $t ) . ': ' . round( $v['m'] > 0 ? max( 0, $v['s'] ) * 100 / $v['m'] : 0 ) . '%';
		}

		// Everyone's average per category (from graded attempts, recent 500).
		$avg_cats = self::average_by_category( (int) $a['exam_id'] );
		$avg_txt  = array();
		foreach ( $avg_cats as $k => $p ) {
			$avg_txt[] = esc_html( $k ) . ': ' . round( $p ) . '%';
		}

		$tally = isset( $x['keywords'] ) && is_array( $x['keywords'] ) ? $x['keywords'] : Outcome::keywords( $a, $qs, $s );
		$sum   = array_sum( $tally );
		$k3c   = array();
		$k3p   = array();
		foreach ( array_slice( $tally, 0, 3, true ) as $k => $v ) {
			$k3c[] = esc_html( $k ) . ': ' . ( $v + 0 );
			$k3p[] = esc_html( $k ) . ': ' . ( $sum > 0 ? round( $v * 100 / $sum ) : 0 ) . '%';
		}
		$kw_rows = array();
		foreach ( $tally as $k => $v ) {
			$kw_rows[ $k ] = $sum > 0 ? $v * 100 / $sum : 0;
		}

		$rate     = Extras::rating_summary( (int) $a['exam_id'] );
		$avg      = Extras::average_score( (int) $a['exam_id'] );
		$avg_pts  = self::average_points( (int) $a['exam_id'] );
		$answered = 0.0;
		$ans_max  = 0.0;
		foreach ( $a['responses'] as $resp ) {
			if ( isset( $resp['v'] ) && null !== $resp['v'] && ! empty( $resp['max'] ) ) {
				$answered += (float) ( $resp['score'] ?? 0 );
				$ans_max  += (float) $resp['max'];
			}
		}
		$limit = 'question' === $s['time_mode'] ? (int) $s['question_time'] * $n : (int) $s['time_limit'] * 60;
		$name  = $anon ? __( 'Anonymous', 'yalla-exams' ) : Player::taker_name( $a );

		$v = array(
			'user_name'                   => esc_html( $name ),
			'user_first_name'             => esc_html( $anon ? '' : ( $u ? $u->first_name : (string) ( $g['name'] ?? '' ) ) ),
			'user_last_name'              => esc_html( $anon || ! $u ? '' : $u->last_name ),
			'user_nickname'               => esc_html( $anon || ! $u ? '' : $u->nickname ),
			'user_display_name'           => esc_html( $anon ? '' : ( $u ? $u->display_name : (string) ( $g['name'] ?? '' ) ) ),
			'user_email'                  => esc_html( $anon ? '' : ( $u ? $u->user_email : (string) ( $g['email'] ?? '' ) ) ),
			'user_phone'                  => esc_html( $anon ? '' : (string) ( $g['phone'] ?? ( $u ? get_user_meta( $u->ID, 'billing_phone', true ) : '' ) ) ),
			'user_id'                     => (string) (int) $a['user_id'],
			'user_wordpress_email'        => esc_html( $u && ! $anon ? $u->user_email : '' ),
			'user_wordpress_roles'        => esc_html( $u ? implode( ', ', array_map( 'translate_user_role', array_map( 'ucfirst', (array) $u->roles ) ) ) : '' ),
			'user_ip_address'             => esc_html( (string) $a['ip'] ),
			'exam_name'                   => esc_html( get_the_title( (int) $a['exam_id'] ) ),
			'exam_id'                     => (string) (int) $a['exam_id'],
			'exam_image'                  => has_post_thumbnail( (int) $a['exam_id'] ) ? get_the_post_thumbnail( (int) $a['exam_id'], 'medium_large', array( 'class' => 'yx-var-img' ) ) : '',
			'exam_creation_date'          => $exam ? esc_html( get_the_date( $fmt, $exam ) ) : '',
			'current_exam_author'         => esc_html( $auth ? $auth->display_name : '' ),
			'current_exam_author_email'   => esc_html( $auth ? $auth->user_email : '' ),
			'current_exam_page_link'      => esc_url( get_permalink( (int) $a['exam_id'] ) ),
			'questions_count'             => (string) $n,
			'answered_questions_count'    => (string) $ans,
			'skipped_questions_count'     => (string) (int) $st['skipped'],
			'corrects_count'              => (string) (int) $st['correct'],
			'wrong_answers_count'         => (string) ( (int) $st['wrong'] + (int) $st['partial'] ),
			'score'                       => round( (float) $a['percent'] ) . '%',
			'score_by_answered_questions' => ( $ans_max > 0 ? round( max( 0, $answered ) * 100 / $ans_max ) : 0 ) . '%',
			'user_points'                 => (string) ( (float) $a['score'] + 0 ),
			'max_points'                  => (string) ( (float) $a['max_score'] + 0 ),
			'points'                      => ( (float) $a['score'] + 0 ) . ' / ' . ( (float) $a['max_score'] + 0 ),
			'pass_score'                  => 'point' === ( $s['pass_score_type'] ?? '' ) && (float) ( $s['pass_points'] ?? 0 ) > 0 ? (string) ( (float) $s['pass_points'] + 0 ) : (int) $s['pass_mark'] . '%',
			'avg_score'                   => null === $avg ? '' : round( $avg ) . '%',
			'avg_user_points'             => null === $avg_pts ? '' : (string) round( $avg_pts, 1 ),
			'avg_rate'                    => null === $rate['average'] ? '' : number_format_i18n( $rate['average'], 1 ),
			'avg_rate_stars_with_icons'   => null === $rate['average'] ? '' : self::stars( $rate['average'] ),
			'results_by_cats'             => implode( '<br>', $cat_txt ),
			'results_by_cats_ordered'     => implode( '<br>', $ord_txt ),
			'results_by_tags'             => implode( '<br>', $tag_txt ),
			'avg_res_by_cats'             => implode( '<br>', $avg_txt ),
			'interval_message'            => (string) ( $view['range_msg'] ?? '' ),
			'keyword'                     => esc_html( (string) ( array_keys( $tally )[0] ?? '' ) ),
			'top_keywords_count_3'        => implode( '<br>', $k3c ),
			'top_keywords_percentage_3'   => implode( '<br>', $k3p ),
			'condition_result_message'    => (string) ( $view['condition_msg'] ?? '' ),
			'exam_time'                   => $limit ? self::clock( $limit ) : '',
			'user_pass_time'              => self::clock( (int) $a['time_spent'] ),
			'time_taken'                  => self::clock( (int) $a['time_spent'] ),
			'current_date'                => esc_html( wp_date( $fmt ) ),
			'current_time'                => esc_html( wp_date( get_option( 'time_format' ) ) ),
			'unique_code'                 => esc_html( (string) $a['code'] ),
			'result_id'                   => (string) (int) $a['id'],
			'exam_coupon'                 => esc_html( (string) ( $x['coupon'] ?? '' ) ),
			'download_certificate'        => $curl ? '<a class="yx-var-link" href="' . esc_url( $curl ) . '" target="_blank" rel="noopener">' . esc_html__( 'Download your certificate', 'yalla-exams' ) . '</a>' : '',
			'certificate_link'            => esc_url( $curl ),
			'site_title'                  => esc_html( get_bloginfo( 'name' ) ),
			'home_page_url'               => esc_url( home_url( '/' ) ),
			'admin_email'                 => esc_html( (string) get_option( 'admin_email' ) ),
			'result_chart'                => self::ring(
				array(
					array(
						'n'     => (int) $st['correct'],
						'color' => 'var(--ok)',
						'label' => __( 'Correct', 'yalla-exams' ),
					),
					array(
						'n'     => (int) $st['wrong'] + (int) $st['partial'],
						'color' => 'var(--bad)',
						'label' => __( 'Wrong', 'yalla-exams' ),
					),
					array(
						'n'     => (int) $st['skipped'],
						'color' => 'var(--faint)',
						'label' => __( 'Skipped', 'yalla-exams' ),
					),
				)
			),
			'results_by_cats_chart'       => self::bars( $cats ),
			'keywords_chart'              => self::bars( $kw_rows ),
		);
		// Answers to the information form: {field_<name>}.
		foreach ( (array) ( $x['fields'] ?? array() ) as $k => $val ) {
			$v[ 'field_' . sanitize_key( (string) $k ) ] = esc_html( is_scalar( $val ) ? (string) $val : '' );
		}
		// URL parameters add-on: {url_<name>}.
		foreach ( (array) ( $x['params'] ?? ( $x['url_params'] ?? array() ) ) as $k => $val ) {
			$v[ 'url_' . sanitize_key( (string) $k ) ] = esc_html( (string) $val );
		}
		/**
		 * Filters the message variables of an attempt.
		 *
		 * @param array $v name => HTML-safe value.
		 * @param array $a Attempt.
		 */
		return (array) apply_filters( 'yalla_exams_variable_values', $v, $a );
	}

	/** Everyone's average percent per category (graded attempts, latest 500). */
	private static function average_by_category( $exam_id ) {
		static $cache = array();
		if ( isset( $cache[ $exam_id ] ) ) {
			return $cache[ $exam_id ];
		}
		$names = array();
		foreach ( Question::categories() as $c ) {
			$names[ $c['id'] ] = $c['path'];
		}
		$sum  = array();
		$list = Attempts::query(
			array(
				'exam'   => $exam_id,
				'status' => 'graded',
				'limit'  => 300,
			)
		);
		foreach ( $list as $a ) {
			$qs = Question::many( wp_list_pluck( (array) $a['questions'], 'id' ) );
			foreach ( (array) $a['responses'] as $qid => $resp ) {
				if ( empty( $resp['max'] ) || ! isset( $qs[ $qid ] ) ) {
					continue;
				}
				$k              = $names[ (int) $qs[ $qid ]['category_id'] ] ?? __( 'Uncategorised', 'yalla-exams' );
				$sum[ $k ]['s'] = ( $sum[ $k ]['s'] ?? 0 ) + max( 0, (float) ( $resp['score'] ?? 0 ) );
				$sum[ $k ]['m'] = ( $sum[ $k ]['m'] ?? 0 ) + (float) $resp['max'];
			}
		}
		$out = array();
		foreach ( $sum as $k => $v ) {
			$out[ $k ] = $v['m'] > 0 ? $v['s'] * 100 / $v['m'] : 0;
		}
		$cache[ $exam_id ] = $out;
		return $out;
	}

	/** Everyone's average points (graded attempts). */
	private static function average_points( $exam_id ) {
		global $wpdb;
		$v = $wpdb->get_var( $wpdb->prepare( 'SELECT AVG(score) FROM ' . Attempt::table() . " WHERE exam_id = %d AND status = 'graded'", $exam_id ) ); // phpcs:ignore WordPress.DB
		return null === $v ? null : (float) $v;
	}

	/** [:en]…[:ar]…[:] blocks: the part for the current language. */
	public static function language( $text ) {
		$text = (string) $text;
		if ( false === strpos( $text, '[:' ) ) {
			return $text;
		}
		$lang = substr( (string) determine_locale(), 0, 2 );
		if ( ! preg_match_all( '/\[:([a-z]{2})\](.*?)(?=\[:[a-z]{0,2}\])/s', $text, $m, PREG_SET_ORDER ) ) {
			return $text;
		}
		$parts = array();
		foreach ( $m as $p ) {
			$parts[ $p[1] ] = $p[2];
		}
		$pick = $parts[ $lang ] ?? ( $parts['en'] ?? reset( $parts ) );
		return trim( (string) preg_replace( '/\[:[a-z]{0,2}\].*\[:\]/s', '', $text ) . $pick );
	}

	/**
	 * Puts the values into a message.
	 *
	 * @param string $text Message (HTML).
	 * @param array  $vals Values from values().
	 * @return string
	 */
	public static function fill( $text, array $vals ) {
		$text = self::language( $text );
		if ( false === strpos( $text, '{' ) && false === strpos( $text, '%%' ) ) {
			return $text;
		}
		$map = array();
		foreach ( $vals as $k => $v ) {
			if ( ! is_scalar( $v ) && null !== $v ) {
				continue; // Only text and numbers stand in for a variable.
			}
			$map[ '{' . $k . '}' ]   = (string) $v;
			$map[ '%%' . $k . '%%' ] = (string) $v;
		}
		foreach ( self::ALIASES as $old => $new ) {
			if ( isset( $vals[ $new ] ) && is_scalar( $vals[ $new ] ) ) {
				$map[ '{' . $old . '}' ]   = (string) $vals[ $new ];
				$map[ '%%' . $old . '%%' ] = (string) $vals[ $new ];
			}
		}
		return strtr( $text, $map );
	}
}
