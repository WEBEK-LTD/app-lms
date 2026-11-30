<?php
/**
 * Reports: date ranges, chart buckets, bundle revenue split and CSV rows.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Admin\Report_Math;

final class ReportMathTest extends TestCase {

	public function test_preset_ranges_end_today_and_have_a_previous_period() {
		$r = Report_Math::range( '30', '', '', '2026-11-30' );
		$this->assertSame( array( '30', '2026-11-01', '2026-11-30', 30 ), array( $r['preset'], $r['from'], $r['to'], $r['days'] ) );
		$this->assertSame( array( '2026-10-02', '2026-10-31' ), array( $r['prev_from'], $r['prev_to'] ) );
		$r = Report_Math::range( '7', '', '', '2026-03-02' );
		$this->assertSame( array( '2026-02-24', '2026-03-02' ), array( $r['from'], $r['to'] ) );
		// Unknown presets fall back to 30 days.
		$this->assertSame( '30', Report_Math::range( '13', '', '', '2026-11-30' )['preset'] );
	}

	public function test_custom_ranges_are_cleaned() {
		$r = Report_Math::range( 'custom', '2026-11-20', '2026-11-10', '2026-11-30' );
		$this->assertSame( array( 'custom', '2026-11-10', '2026-11-20', 11 ), array( $r['preset'], $r['from'], $r['to'], $r['days'] ) );
		$this->assertSame( array( '2026-10-30', '2026-11-09' ), array( $r['prev_from'], $r['prev_to'] ) );
		// Not past today.
		$this->assertSame( '2026-11-30', Report_Math::range( 'custom', '2026-11-01', '2027-01-01', '2026-11-30' )['to'] );
		// At most three years.
		$this->assertSame( Report_Math::MAX_DAYS, Report_Math::range( 'custom', '2000-01-01', '2026-11-30', '2026-11-30' )['days'] );
		// Bad dates: the default range.
		$this->assertSame( '30', Report_Math::range( 'custom', '2026-02-31', 'x', '2026-11-30' )['preset'] );
	}

	public function test_units_and_buckets() {
		$this->assertSame( 'day', Report_Math::unit( 30 ) );
		$this->assertSame( 'week', Report_Math::unit( 90 ) );
		$this->assertSame( 'month', Report_Math::unit( 400 ) );
		$this->assertSame( '2026-11-23', Report_Math::bucket( '2026-11-29', 'week' ) ); // Sunday → Monday before.
		$this->assertSame( '2026-11-30', Report_Math::bucket( '2026-11-30', 'week' ) ); // Monday.
		$this->assertSame( '2026-11-01', Report_Math::bucket( '2026-11-30', 'month' ) );
		$b = Report_Math::buckets( '2026-11-28', '2026-12-01', 'day' );
		$this->assertSame( array( '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01' ), array_keys( $b ) );
		$this->assertSame( array( '2026-11-23', '2026-11-30' ), array_keys( Report_Math::buckets( '2026-11-28', '2026-12-01', 'week' ) ) );
		$f = Report_Math::fill(
			Report_Math::buckets( '2026-11-28', '2026-12-01', 'week' ),
			array(
				'2026-11-28' => 2,
				'2026-11-29' => 1,
				'2026-12-01' => 5,
				'2026-12-24' => 9,
			),
			'week'
		);
		$this->assertSame( array( '2026-11-23' => 3, '2026-11-30' => 5 ), $f );
	}

	public function test_bundle_revenue_is_split_between_its_courses() {
		$map   = array(
			71 => array( 10 ),
			76 => array( 10, 74 ),
		);
		$lines = array(
			array( 'product_id' => 76, 'variation_id' => 0, 'revenue' => 250, 'day' => '2026-11-30' ),
			array( 'product_id' => 71, 'variation_id' => 0, 'revenue' => 89, 'day' => '2026-11-30' ),
			array( 'product_id' => 99, 'variation_id' => 0, 'revenue' => 40, 'day' => '2026-11-30' ), // Not a course product.
			array( 'product_id' => 71, 'variation_id' => 0, 'revenue' => -89, 'day' => '2026-11-29' ), // Refund.
		);
		$all   = Report_Math::split( $lines, $map );
		$this->assertSame( 250.0, $all['total'] );
		$courses = $all['courses'];
		ksort( $courses );
		$this->assertSame( array( 10 => 125.0, 74 => 125.0 ), $courses );
		$this->assertSame( array( '2026-11-30' => 339.0, '2026-11-29' => -89.0 ), $all['daily'] );
		// An instructor of course 74 only sees their share.
		$mine = Report_Math::split( $lines, $map, array( 74 ) );
		$this->assertSame( 125.0, $mine['total'] );
		$this->assertSame( array( 74 => 125.0 ), $mine['courses'] );
	}

	public function test_rates_and_deltas() {
		$this->assertSame( 66.7, Report_Math::rate( 6, 9 ) );
		$this->assertNull( Report_Math::rate( 0, 0 ) );
		$this->assertSame( 50, Report_Math::delta( 15, 10 ) );
		$this->assertSame( -25, Report_Math::delta( 3, 4 ) );
		$this->assertNull( Report_Math::delta( 5, 0 ) );
	}

	public function test_csv_cells_are_spreadsheet_safe() {
		$this->assertSame( "'=HYPERLINK(\"x\")", Report_Math::cell( '=HYPERLINK("x")' ) );
		$this->assertSame( "'@cmd", Report_Math::cell( '@cmd' ) );
		$this->assertSame( '-12.5', Report_Math::cell( -12.5 ) );
		$this->assertSame( '214', Report_Math::cell( 214.0 ) );
		$this->assertSame( '66.7', Report_Math::cell( 66.7 ) );
		$this->assertSame( 'Cell Biology', Report_Math::cell( ' Cell Biology ' ) );
	}

	public function test_csv_rows() {
		$r    = array(
			'site'    => 'Atelier',
			'range'   => array( 'from' => '2026-11-01', 'to' => '2026-11-30' ),
			'kpi'     => array( 'enrolments' => 5, 'completions' => 1, 'active' => 6, 'revenue' => 339.0, 'pass_rate' => 66.7 ),
			'series'  => array(
				'enrolments'  => array( '2026-11-29' => 0, '2026-11-30' => 5 ),
				'completions' => array( '2026-11-29' => 0, '2026-11-30' => 1 ),
				'revenue'     => array( '2026-11-29' => 0.0, '2026-11-30' => 339.0 ),
			),
			'courses' => array( array( 'title' => '=Evil', 'enrolments' => 4, 'completions' => 1, 'revenue' => 214.0, 'rating' => 4.0, 'reviews' => 1 ) ),
			'exams'   => array( array( 'title' => 'Final', 'attempts' => 7, 'passed' => 4, 'rate' => 57.1 ) ),
		);
		$rows = Report_Math::csv_rows( $r, array( 'enrolments' => 'Enrolments' ) );
		$this->assertSame( array( 'report', 'Atelier', '2026-11-01', '2026-11-30' ), $rows[0] );
		$this->assertSame( array( 'Enrolments', '5' ), $rows[3] );
		$this->assertSame( array( 'revenue', '339' ), $rows[6] );
		$this->assertContains( array( '2026-11-30', '5', '1', '339' ), $rows );
		$this->assertContains( array( "'=Evil", '4', '1', '214', '4', '1' ), $rows );
		$this->assertContains( array( 'Final', '7', '4', '57.1' ), $rows );
		// Without WooCommerce the revenue cells say so or stay empty.
		$r['kpi']['revenue']    = null;
		$r['series']['revenue'] = null;
		$r['courses'][0]['revenue'] = null;
		$rows = Report_Math::csv_rows( $r, array( 'no_store' => 'No store' ) );
		$this->assertSame( array( 'revenue', 'No store' ), $rows[6] );
		$this->assertContains( array( '2026-11-30', '5', '1', '' ), $rows );
	}
}
