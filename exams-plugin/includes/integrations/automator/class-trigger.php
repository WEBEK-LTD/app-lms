<?php
/**
 * Uncanny Automator: what the Yalla Exams triggers share (the exam picker,
 * the tokens and their values). Each trigger listens to yalla_exams_result.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Automator;

use YallaExams\Integrations\Result;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

/**
 * Base trigger.
 */
abstract class Trigger extends \Uncanny_Automator\Recipe\Trigger {

	const EXAM = 'YE_EXAM';

	/** Code, sentence (with %1$s for the exam picker) and readable sentence. */
	abstract protected function what();

	protected function setup_trigger() {
		$w = $this->what();
		$this->set_integration( 'YALLA_EXAMS' );
		$this->set_trigger_code( $w[0] );
		$this->set_trigger_meta( self::EXAM );
		$this->set_trigger_type( 'anonymous' );
		$this->set_sentence( $w[1] );
		$this->set_readable_sentence( $w[2] );
		$this->add_action( 'yalla_exams_result', 20, 1 );
	}

	/** The exam picker. */
	protected function exam_field() {
		$opts = array(
			array(
				'text'  => __( 'Any exam', 'yalla-exams' ),
				'value' => '-1',
			),
		);
		foreach ( get_posts(
			array(
				'post_type'      => Exam::TYPE,
				'post_status'    => array( 'publish', 'private' ),
				'posts_per_page' => 500, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page -- the exam picker lists every exam once, ids only.
				'orderby'        => 'title',
				'order'          => 'ASC',
				'fields'         => 'ids',
			)
		) as $id ) {
			$opts[] = array(
				'text'  => html_entity_decode( get_the_title( $id ), ENT_QUOTES, 'UTF-8' ),
				'value' => (string) $id,
			);
		}
		return array(
			'input_type'  => 'select',
			'option_code' => self::EXAM,
			'label'       => __( 'Exam', 'yalla-exams' ),
			'required'    => true,
			'options'     => $opts,
		);
	}

	public function options() {
		return array( $this->exam_field() );
	}

	/** The attempt in the hook's arguments, or null. */
	protected static function attempt( $hook_args ) {
		$a = is_array( $hook_args ) && isset( $hook_args[0] ) ? $hook_args[0] : null;
		return is_array( $a ) && ! empty( $a['exam_id'] ) ? $a : null;
	}

	public function validate( $trigger, $hook_args ) {
		$a = self::attempt( $hook_args );
		if ( ! $a ) {
			return false;
		}
		$want = isset( $trigger['meta'][ self::EXAM ] ) ? (string) $trigger['meta'][ self::EXAM ] : '-1';
		if ( '-1' !== $want && (int) $want !== (int) $a['exam_id'] ) {
			return false;
		}
		if ( ! empty( $a['user_id'] ) && method_exists( $this, 'set_user_id' ) ) {
			$this->set_user_id( (int) $a['user_id'] );
		}
		return $this->matches( $trigger, Result::of( $a ) );
	}

	/**
	 * Whether this trigger's own condition holds.
	 *
	 * @param array $trigger Trigger.
	 * @param array $r       Result.
	 * @return bool
	 */
	protected function matches( $trigger, array $r ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.Found -- overridden.
		return true;
	}

	/** Token id => array( name, type ). */
	public static function token_list() {
		return array(
			'EXAM_ID'         => array( __( 'Exam ID', 'yalla-exams' ), 'int' ),
			'EXAM_TITLE'      => array( __( 'Exam title', 'yalla-exams' ), 'text' ),
			'EXAM_URL'        => array( __( 'Exam address', 'yalla-exams' ), 'url' ),
			'RESULT_ID'       => array( __( 'Result ID', 'yalla-exams' ), 'int' ),
			'USER_ID'         => array( __( 'User ID', 'yalla-exams' ), 'int' ),
			'USER_NAME'       => array( __( 'Taker name', 'yalla-exams' ), 'text' ),
			'USER_EMAIL'      => array( __( 'Taker email', 'yalla-exams' ), 'email' ),
			'USER_PHONE'      => array( __( 'Taker phone', 'yalla-exams' ), 'text' ),
			'SCORE_PERCENT'   => array( __( 'Score (percent)', 'yalla-exams' ), 'float' ),
			'SCORE_POINTS'    => array( __( 'Score (points)', 'yalla-exams' ), 'float' ),
			'MAX_POINTS'      => array( __( 'Maximum points', 'yalla-exams' ), 'float' ),
			'PASSED'          => array( __( 'Passed (yes or no)', 'yalla-exams' ), 'text' ),
			'QUESTIONS_COUNT' => array( __( 'Questions', 'yalla-exams' ), 'int' ),
			'CORRECT_COUNT'   => array( __( 'Right answers', 'yalla-exams' ), 'int' ),
			'WRONG_COUNT'     => array( __( 'Wrong answers', 'yalla-exams' ), 'int' ),
			'SKIPPED_COUNT'   => array( __( 'Skipped questions', 'yalla-exams' ), 'int' ),
			'ANSWERED_COUNT'  => array( __( 'Answered questions', 'yalla-exams' ), 'int' ),
			'TIME_SPENT'      => array( __( 'Time taken (seconds)', 'yalla-exams' ), 'int' ),
			'FINISHED_AT'     => array( __( 'Date finished', 'yalla-exams' ), 'text' ),
			'USER_IP'         => array( __( 'IP address', 'yalla-exams' ), 'text' ),
			'AUTHOR_NAME'     => array( __( 'Exam author name', 'yalla-exams' ), 'text' ),
			'AUTHOR_EMAIL'    => array( __( 'Exam author email', 'yalla-exams' ), 'email' ),
		);
	}

	public function define_tokens( $trigger, $tokens ) {
		foreach ( self::token_list() as $id => $t ) {
			$tokens[] = array(
				'tokenId'   => $id,
				'tokenName' => $t[0],
				'tokenType' => $t[1],
			);
		}
		return $tokens;
	}

	/**
	 * Token values for one result.
	 *
	 * @param array $r Result::of().
	 * @return array
	 */
	public static function values( array $r ) {
		$author = get_userdata( (int) get_post_field( 'post_author', $r['exam_id'] ) );
		$answer = $r['correct'] + $r['wrong'];
		return array(
			'EXAM_ID'         => $r['exam_id'],
			'EXAM_TITLE'      => $r['exam'],
			'EXAM_URL'        => $r['url'],
			'RESULT_ID'       => $r['attempt_id'],
			'USER_ID'         => $r['user_id'],
			'USER_NAME'       => $r['name'],
			'USER_EMAIL'      => $r['email'],
			'USER_PHONE'      => $r['phone'],
			'SCORE_PERCENT'   => $r['percent'],
			'SCORE_POINTS'    => $r['score'],
			'MAX_POINTS'      => $r['max'],
			'PASSED'          => $r['passed'] ? 'yes' : 'no',
			'QUESTIONS_COUNT' => $r['questions'],
			'CORRECT_COUNT'   => $r['correct'],
			'WRONG_COUNT'     => $r['wrong'],
			'SKIPPED_COUNT'   => max( 0, $r['questions'] - $answer ),
			'ANSWERED_COUNT'  => $answer,
			'TIME_SPENT'      => $r['time'],
			'FINISHED_AT'     => wp_date( 'Y-m-d H:i', strtotime( $r['date'] . ' UTC' ) ),
			'USER_IP'         => $r['ip'],
			'AUTHOR_NAME'     => $author ? $author->display_name : '',
			'AUTHOR_EMAIL'    => $author ? $author->user_email : '',
		);
	}

	public function hydrate_tokens( $trigger, $hook_args ) {
		$a = self::attempt( $hook_args );
		return $a ? self::values( Result::of( $a ) ) : array();
	}
}
