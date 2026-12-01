<?php
/**
 * Exam extras: score-range messages, idle attempts, the result page order,
 * spreadsheet column names, the .xlsx sheet XML, and the settings helpers for
 * sortable lists and fixed tables.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Exams\Exam_Math;
use YallaLMS\Admin\Xlsx_Writer;
use YallaLMS\Core\Settings;

final class ExamExtrasTest extends TestCase {

	public function test_interval_message_is_empty_without_a_matching_range() {
		$iv = array(
			array(
				'min'     => 0,
				'max'     => 49,
				'message' => 'Review chapter 2',
			),
			array(
				'min'     => 90,
				'max'     => 100,
				'message' => 'Excellent',
			),
		);
		$this->assertSame( 'Excellent', Exam_Math::interval_message( 95, $iv ) );
		$this->assertSame( '', Exam_Math::interval_message( 70, $iv ) );
		$this->assertSame( '', Exam_Math::interval_message( 70, array() ) );
	}

	public function test_idle_after_the_hours_allowed() {
		$this->assertFalse( Exam_Math::idle( 1000, 1000 + 3600, 1 ) );
		$this->assertTrue( Exam_Math::idle( 1000, 1000 + 3601, 1 ) );
		$this->assertFalse( Exam_Math::idle( 0, 99999, 1 ) );
	}

	public function test_block_order_keeps_known_rows_and_appends_missing_ones() {
		$all = array( 'A', 'B', 'C', 'D' );
		$this->assertSame( array( 'C', 'A', 'B', 'D' ), Exam_Math::block_order( array( 'C', 'A', 'X', 'C' ), $all ) );
		$this->assertSame( $all, Exam_Math::block_order( 'nonsense', $all ) );
	}

	public function test_column_names() {
		$this->assertSame( 'A', Exam_Math::column_name( 0 ) );
		$this->assertSame( 'Z', Exam_Math::column_name( 25 ) );
		$this->assertSame( 'AA', Exam_Math::column_name( 26 ) );
		$this->assertSame( 'AZ', Exam_Math::column_name( 51 ) );
		$this->assertSame( 'BA', Exam_Math::column_name( 52 ) );
	}

	public function test_sheet_xml_is_valid_with_text_numbers_and_arabic() {
		$xml = Xlsx_Writer::sheet_xml(
			array(
				array( 'Student', 'Score' ),
				array( 'سارة <&> "A"', 92.5 ),
				array( "bad\x01char", '' ),
			),
			true
		);
		$doc = new DOMDocument();
		$this->assertTrue( $doc->loadXML( $xml ) );
		$this->assertStringContainsString( 'rightToLeft="1"', $xml );
		$this->assertStringContainsString( '<c r="B2"><v>92.5</v></c>', $xml );
		$this->assertStringContainsString( 'سارة &lt;&amp;&gt; &quot;A&quot;', $xml );
		$this->assertStringContainsString( 's="1"', $xml );
		$this->assertStringNotContainsString( "\x01", $xml );
	}

	public function test_clean_order_and_fixed_rows() {
		$this->assertSame( array( 'B', 'A', 'C' ), Settings::clean_order( array( 'B', 'Z', 'A', 'B' ), array( 'A', 'B', 'C' ) ) );
		$this->assertSame(
			array( array( 'Start', 'Go', '', '' ), array( 'Next', '', 'التالي', '' ) ),
			Settings::fixed_rows(
				array( array( 'Next', '', 'التالي', '' ), array( 'Unknown', 'x', '', '' ), array( 'Start', 'Go', '', '' ) ),
				array( array( 'Start', '', '', '' ), array( 'Next', '', '', '' ) )
			)
		);
	}
}
