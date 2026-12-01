<?php
/**
 * Exams: keywords, result messages and variables, results by category,
 * leaderboards and the grace period.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Exams\Exam_Math;

final class ExamMathTest extends TestCase {

	public function test_keywords_are_letters_within_the_count() {
		$this->assertSame( 'B', Exam_Math::keyword( ' b ', 3 ) );
		$this->assertSame( '', Exam_Math::keyword( 'D', 3 ) );
		$this->assertSame( '', Exam_Math::keyword( 'A', 0 ) );
		$this->assertSame( '', Exam_Math::keyword( 'AB' ) );
		$this->assertSame( 'Z', Exam_Math::keyword( 'z' ) );
	}

	public function test_tally_is_most_frequent_first_then_alphabetical() {
		$this->assertSame(
			array(
				'B' => 3,
				'A' => 1,
				'C' => 1,
			),
			Exam_Math::tally( array( 'C', 'B', 'A', 'B', 'x1', 'B', '' ) )
		);
		$this->assertSame( array(), Exam_Math::tally( array() ) );
	}

	public function test_message_prefers_keyword_then_last_matching_range() {
		$iv = array(
			array(
				'min'     => 0,
				'max'     => 49,
				'message' => 'Low',
			),
			array(
				'min'     => 40,
				'max'     => 100,
				'message' => 'Mid or high',
			),
			array(
				'min'     => 0,
				'max'     => 0,
				'message' => 'You are a planner',
				'keyword' => 'B',
			),
			array(
				'min'     => 90,
				'max'     => 100,
				'message' => '',
			),
		);
		$this->assertSame( 'Mid or high', Exam_Math::message( 45, false, 'P', 'F', $iv ) );
		$this->assertSame( 'Low', Exam_Math::message( 10, false, 'P', 'F', $iv ) );
		// Empty range messages don't replace the pass message; keyword rows never match by score.
		$this->assertSame( 'Mid or high', Exam_Math::message( 95, true, 'P', 'F', $iv ) );
		$this->assertSame( 'You are a planner', Exam_Math::message( 10, false, 'P', 'F', $iv, 'B' ) );
		$this->assertSame( 'Low', Exam_Math::message( 10, false, 'P', 'F', $iv, 'C' ) );
		$this->assertSame( 'F', Exam_Math::message( 10, false, 'P', 'F', array() ) );
		$this->assertSame( 'P', Exam_Math::message( 0, true, 'P', 'F', array() ) );
	}

	public function test_fill_replaces_known_variables_only() {
		$this->assertSame(
			'Sara got 80% ({unknown})',
			Exam_Math::fill(
				'{user_name} got {score} ({unknown})',
				array(
					'user_name' => 'Sara',
					'score'     => '80%',
				)
			)
		);
		// A value that looks like a variable is not replaced again.
		$this->assertSame( '{score}', Exam_Math::fill( '{user_name}', array( 'user_name' => '{score}', 'score' => 'x' ) ) );
	}

	public function test_results_by_category() {
		$r = Exam_Math::by_category(
			array(
				array( 'cat' => 'Cells', 'score' => 2, 'max' => 2 ),
				array( 'cat' => 'Energy', 'score' => 0, 'max' => 3 ),
				array( 'cat' => 'Cells', 'score' => 1, 'max' => 2 ),
				array( 'cat' => 'Energy', 'score' => -1, 'max' => 1 ),
			)
		);
		$this->assertSame( array( 'Cells', 'Energy' ), array_column( $r, 'name' ) );
		$this->assertSame( array( 75, 0 ), array_column( $r, 'percent' ) );
		$this->assertSame( array( 3.0, -1.0 ), array_column( $r, 'score' ) );
	}

	private function attempts() {
		return array(
			array( 'id' => 1, 'user_id' => 5, 'email' => 's@x.com', 'percent' => 60, 'time_spent' => 100 ),
			array( 'id' => 2, 'user_id' => 5, 'email' => 's@x.com', 'percent' => 90, 'time_spent' => 300 ),
			array( 'id' => 3, 'user_id' => 7, 'email' => 'o@x.com', 'percent' => 80, 'time_spent' => 50 ),
			array( 'id' => 4, 'user_id' => 0, 'email' => 'O@x.com', 'percent' => 85, 'time_spent' => 70 ),
			array( 'id' => 5, 'user_id' => 0, 'email' => '', 'percent' => 80, 'time_spent' => 40 ),
		);
	}

	public function test_leaderboard_best_by_user() {
		$b = Exam_Math::leaderboard( $this->attempts(), 'user', 'best' );
		$this->assertSame( array( 'u5', 'eo@x.com', 'a5', 'u7' ), array_column( $b, 'key' ) );
		$this->assertSame( array( 90.0, 85.0, 80.0, 80.0 ), array_column( $b, 'percent' ) );
		$this->assertSame( array( 1, 2 ), $b[0]['ids'] );
		$this->assertSame( 2, $b[0]['tries'] );
	}

	public function test_leaderboard_first_and_average_and_email_grouping() {
		$first = Exam_Math::leaderboard( $this->attempts(), 'user', 'first' );
		$this->assertSame( 60.0, $first[ array_search( 'u5', array_column( $first, 'key' ), true ) ]['percent'] );
		$avg = Exam_Math::leaderboard( $this->attempts(), 'user', 'average' );
		$u5  = $avg[ array_search( 'u5', array_column( $avg, 'key' ), true ) ];
		$this->assertSame( array( 75.0, 200 ), array( $u5['percent'], $u5['time'] ) );
		// By email, the guest who used Omar's address joins him.
		$em = Exam_Math::leaderboard( $this->attempts(), 'email', 'best' );
		$this->assertCount( 3, $em );
		$o = $em[ array_search( 'eo@x.com', array_column( $em, 'key' ), true ) ];
		$this->assertSame( array( 85.0, array( 3, 4 ) ), array( $o['percent'], $o['ids'] ) );
		$this->assertCount( 5, Exam_Math::leaderboard( $this->attempts(), 'none', 'best' ) );
	}

	public function test_expired_honours_the_grace_period() {
		$this->assertFalse( Exam_Math::expired( null, 1000, 15 ) );
		$this->assertFalse( Exam_Math::expired( 1000, 1015, 15 ) );
		$this->assertTrue( Exam_Math::expired( 1000, 1016, 15 ) );
		$this->assertTrue( Exam_Math::expired( 1000, 1001, 0 ) );
	}
}
