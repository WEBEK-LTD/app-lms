<?php
/**
 * One number or fact about exams, results or the signed-in person (the
 * "Stat number" widget and [yalla_exams_stat metric="…"]).
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

use YallaExams\Core\UI;
use YallaExams\Models\Category;
use YallaExams\Models\Exam;
use YallaExams\Models\Question;

defined( 'ABSPATH' ) || exit;

final class Stats {

	/** Quiz Maker extra shortcode (after "ays_quiz_") => our metric. */
	const QM_METRICS = array(
		'avg_score'                       => 'avg_score',
		'avg_score_by_user'               => 'my_avg_score',
		'avg_rate'                        => 'avg_rating',
		'passed_users_count'              => 'passed_people',
		'passed_users_count_by_score'     => 'passed_by_score',
		'failed_users_count_by_score'     => 'failed_by_score',
		'all_results_count'               => 'results',
		'read_results_count'              => 'results_read',
		'unread_results_count'            => 'results_unread',
		'questions_count'                 => 'exam_questions',
		'all_questions_count'             => 'questions',
		'quizzes_count'                   => 'exams',
		'categories_count'                => 'exam_categories',
		'question_categories_count'       => 'question_categories',
		'creation_date'                   => 'exam_date',
		'current_author'                  => 'exam_author',
		'category_title'                  => 'exam_category',
		'category_description'            => 'exam_category_description',
		'cat_title'                       => 'category_name',
		'cat_description'                 => 'category_description',
		'question_categories_title'       => 'question_category_name',
		'question_categories_description' => 'question_category_description',
		'user_first_name'                 => 'my_first_name',
		'user_last_name'                  => 'my_last_name',
		'user_nickname'                   => 'my_nickname',
		'user_display_name'               => 'my_display_name',
		'user_email'                      => 'my_email',
		'user_roles'                      => 'my_roles',
		'user_website'                    => 'my_website',
		'user_duration'                   => 'my_time',
		'user_passed_quizzes_count'       => 'my_passed',
		'user_all_passed_quizzes_count'   => 'my_passed_all',
	);

	/**
	 * Every metric: key => array( label, needs (exam|exam_cat|question_cat|''), icon ).
	 *
	 * @return array
	 */
	public static function metrics() {
		return array(
			'avg_score'                     => array( __( 'Average score', 'yalla-exams' ), 'exam', 'percent' ),
			'my_avg_score'                  => array( __( 'My average score', 'yalla-exams' ), 'exam', 'percent' ),
			'avg_rating'                    => array( __( 'Average rating', 'yalla-exams' ), 'exam', 'star' ),
			'takers'                        => array( __( 'People who took it', 'yalla-exams' ), 'exam', 'users' ),
			'passed_people'                 => array( __( 'People who passed', 'yalla-exams' ), 'exam', 'circle-check' ),
			'passed_by_score'               => array( __( 'People at or above the pass mark', 'yalla-exams' ), 'exam', 'trophy' ),
			'failed_by_score'               => array( __( 'People below the pass mark', 'yalla-exams' ), 'exam', 'x' ),
			'results'                       => array( __( 'Results', 'yalla-exams' ), 'exam', 'bar-chart' ),
			'results_read'                  => array( __( 'Results read by staff', 'yalla-exams' ), 'exam', 'eye' ),
			'results_unread'                => array( __( 'Results not read yet', 'yalla-exams' ), 'exam', 'eye-off' ),
			'exam_questions'                => array( __( 'Questions in the exam', 'yalla-exams' ), 'exam', 'list-checks' ),
			'questions'                     => array( __( 'Questions in the bank', 'yalla-exams' ), '', 'layers' ),
			'exams'                         => array( __( 'Exams', 'yalla-exams' ), '', 'clipboard-check' ),
			'exam_categories'               => array( __( 'Exam categories', 'yalla-exams' ), '', 'folder' ),
			'question_categories'           => array( __( 'Question categories', 'yalla-exams' ), '', 'folder' ),
			'exam_date'                     => array( __( 'Date the exam was made', 'yalla-exams' ), 'exam', 'calendar' ),
			'exam_author'                   => array( __( 'Author of the exam', 'yalla-exams' ), 'exam', 'user' ),
			'exam_category'                 => array( __( 'Category of the exam', 'yalla-exams' ), 'exam', 'folder' ),
			'exam_category_description'     => array( __( 'Description of the exam’s category', 'yalla-exams' ), 'exam', 'file-text' ),
			'category_name'                 => array( __( 'Name of an exam category', 'yalla-exams' ), 'exam_cat', 'folder' ),
			'category_description'          => array( __( 'Description of an exam category', 'yalla-exams' ), 'exam_cat', 'file-text' ),
			'question_category_name'        => array( __( 'Name of a question category', 'yalla-exams' ), 'question_cat', 'folder' ),
			'question_category_description' => array( __( 'Description of a question category', 'yalla-exams' ), 'question_cat', 'file-text' ),
			'my_first_name'                 => array( __( 'My first name', 'yalla-exams' ), '', 'user' ),
			'my_last_name'                  => array( __( 'My last name', 'yalla-exams' ), '', 'user' ),
			'my_nickname'                   => array( __( 'My nickname', 'yalla-exams' ), '', 'user' ),
			'my_display_name'               => array( __( 'My display name', 'yalla-exams' ), '', 'user' ),
			'my_email'                      => array( __( 'My email', 'yalla-exams' ), '', 'mail' ),
			'my_roles'                      => array( __( 'My roles', 'yalla-exams' ), '', 'shield' ),
			'my_website'                    => array( __( 'My website', 'yalla-exams' ), '', 'globe' ),
			'my_time'                       => array( __( 'My time on exams', 'yalla-exams' ), 'exam', 'clock' ),
			'my_passed'                     => array( __( 'Exams I passed (of these)', 'yalla-exams' ), 'exam', 'award' ),
			'my_passed_all'                 => array( __( 'Exams I passed', 'yalla-exams' ), '', 'award' ),
		);
	}

	/** metric => label, for selects. */
	public static function options() {
		$out = array();
		foreach ( self::metrics() as $k => $m ) {
			$out[ $k ] = $m[0];
		}
		return $out;
	}

	/**
	 * A metric's value as text ('' when it has none).
	 *
	 * @param string $metric Metric.
	 * @param int[]  $ids    Ids (exams, a category or a question category).
	 * @param array  $a      from, to (Y-m-d).
	 * @return string
	 */
	public static function value( $metric, array $ids, array $a = array() ) {
		$ids   = array_values( array_filter( array_map( 'intval', $ids ) ) );
		$exams = $ids ? $ids : null;
		$uid   = get_current_user_id();
		$u     = $uid ? get_userdata( $uid ) : null;
		$first = $ids ? $ids[0] : 0;
		$range = array(
			'from' => $a['from'] ?? '',
			'to'   => $a['to'] ?? '',
		);
		switch ( $metric ) {
			case 'avg_score':
				$v = Data::average( $exams );
				return null === $v ? '—' : Charts::num( $v ) . '%';
			case 'my_avg_score':
				$v = $uid ? Data::average( $exams, $uid ) : null;
				return null === $v ? '—' : Charts::num( $v ) . '%';
			case 'avg_rating':
				$sum = 0;
				$n   = 0;
				foreach ( $exams ? $exams : Data::exam_ids() as $e ) {
					$r = Data::rating( $e );
					if ( null !== $r['avg'] ) {
						$sum += $r['avg'] * $r['count'];
						$n   += $r['count'];
					}
				}
				return $n ? Charts::num( $sum / $n ) . ' / 5' : '—';
			case 'takers':
				return (string) Data::people_count( array( 'exams' => $exams ) + $range );
			case 'passed_people':
				return (string) Data::people_count(
					array(
						'exams'  => $exams,
						'status' => 'graded',
						'passed' => true,
					) + $range
				);
			case 'passed_by_score':
			case 'failed_by_score':
				$pass = $first ? (int) Exam::settings( $first )['pass_mark'] : 0;
				$rows = Data::attempts(
					array(
						'exams'  => $exams,
						'status' => 'graded',
						'limit'  => Data::MAX_ROWS,
					) + $range
				);
				$seen = array();
				foreach ( $rows as $r ) {
					$p    = Data::person( $r );
					$k    = $p['id'] ? 'u' . $p['id'] : 'e' . strtolower( $p['email'] ) . $r['id'];
					$mark = $pass ? $pass : (int) Exam::settings( (int) $r['exam_id'] )['pass_mark'];
					$ok   = (float) $r['percent'] >= $mark;
					// A person counts once: passed when any attempt reached the mark.
					$seen[ $k ] = ! empty( $seen[ $k ] ) || $ok;
				}
				$n = count( array_filter( $seen ) );
				return (string) ( 'passed_by_score' === $metric ? $n : count( $seen ) - $n );
			case 'results':
				return (string) Data::count( array( 'exams' => $exams ) + $range );
			case 'results_read':
			case 'results_unread':
				return (string) Data::count(
					array(
						'exams' => $exams,
						'read'  => 'results_read' === $metric,
					) + $range
				);
			case 'exam_questions':
				$n = 0;
				foreach ( (array) $exams as $e ) {
					$n += (int) Exam::totals( $e )['questions'];
				}
				return (string) $n;
			case 'questions':
				$r = Question::search(
					array(
						'status'   => 'publish',
						'per_page' => 1,
					)
				);
				return (string) $r['total'];
			case 'exams':
				return (string) count( Data::exam_ids() );
			case 'exam_categories':
				return (string) count( Category::exam_categories() );
			case 'question_categories':
				return (string) count( Question::categories() );
			case 'exam_date':
				return $first ? (string) get_the_date( '', $first ) : '';
			case 'exam_author':
				$p = $first ? get_post( $first ) : null;
				return $p ? (string) get_the_author_meta( 'display_name', (int) $p->post_author ) : '';
			case 'exam_category':
			case 'exam_category_description':
				$terms = $first ? get_the_terms( $first, Category::TAXONOMY ) : array();
				$out   = array();
				foreach ( is_array( $terms ) ? $terms : array() as $t ) {
					$out[] = 'exam_category' === $metric ? $t->name : wp_strip_all_tags( $t->description );
				}
				return implode( ', ', array_filter( $out ) );
			case 'category_name':
			case 'category_description':
				$t = $first ? get_term( $first, Category::TAXONOMY ) : null;
				return $t && ! is_wp_error( $t ) ? ( 'category_name' === $metric ? $t->name : wp_strip_all_tags( $t->description ) ) : '';
			case 'question_category_name':
			case 'question_category_description':
				foreach ( Question::categories() as $c ) {
					if ( (int) $c['id'] === $first ) {
						return 'question_category_name' === $metric ? (string) $c['name'] : wp_strip_all_tags( (string) $c['description'] );
					}
				}
				return '';
			case 'my_first_name':
				return $u ? (string) $u->first_name : '';
			case 'my_last_name':
				return $u ? (string) $u->last_name : '';
			case 'my_nickname':
				return $u ? (string) $u->nickname : '';
			case 'my_display_name':
				return $u ? UI::user_name( $u ) : '';
			case 'my_email':
				return $u ? (string) $u->user_email : '';
			case 'my_website':
				return $u ? (string) $u->user_url : '';
			case 'my_roles':
				if ( ! $u ) {
					return '';
				}
				$names = wp_roles()->get_names();
				return implode(
					', ',
					array_map(
						function ( $r ) use ( $names ) {
							return isset( $names[ $r ] ) ? translate_user_role( $names[ $r ] ) : $r;
						},
						(array) $u->roles
					)
				);
			case 'my_time':
				if ( ! $uid ) {
					return '—';
				}
				$t = 0;
				foreach ( $exams ? $exams : array( 0 ) as $e ) {
					$t += Data::time_spent( $uid, $e );
				}
				return View::duration( $t );
			case 'my_passed':
				return $uid ? (string) Data::passed_exams( $uid, $exams ) : '0';
			case 'my_passed_all':
				return $uid ? (string) Data::passed_exams( $uid ) : '0';
		}
		return '';
	}
}
