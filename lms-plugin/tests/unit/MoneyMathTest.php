<?php
/**
 * Marketplace and membership arithmetic: rates, splits, balances,
 * withdrawal checks, plan periods and currency settings.
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Payments\Money_Math;

final class MoneyMathTest extends TestCase {

	public function test_rate_uses_the_override_then_the_default_and_empty_means_nothing() {
		$this->assertSame( 70.0, Money_Math::rate( '70', '50' ) );
		$this->assertSame( 50.0, Money_Math::rate( '', '50' ) );
		$this->assertSame( 0.0, Money_Math::rate( '', '' ) );
		$this->assertSame( 0.0, Money_Math::rate( '0', '50' ) );
		$this->assertSame( 100.0, Money_Math::rate( '150', '' ) );
		$this->assertSame( 0.0, Money_Math::rate( 'abc', 'x' ) );
	}

	public function test_shares_default_to_equal_parts_and_scale_to_100() {
		$eq = Money_Math::shares( array( 5, 6 ), array() );
		$this->assertEqualsWithDelta( 50, $eq[5], 0.001 );
		$this->assertEqualsWithDelta( 50, $eq[6], 0.001 );
		$sc = Money_Math::shares( array( 5, 6, 7 ), array( 5 => 3, 6 => 1 ) );
		$this->assertEqualsWithDelta( 75, $sc[5], 0.001 );
		$this->assertEqualsWithDelta( 25, $sc[6], 0.001 );
		$this->assertSame( 0.0, $sc[7] );
		$this->assertSame( array(), Money_Math::shares( array(), array() ) );
	}

	public function test_split_adds_up_to_the_instructor_part_exactly() {
		$out = Money_Math::split( 100, 70, Money_Math::shares( array( 1, 2, 3 ), array() ) );
		$this->assertEqualsWithDelta( 70.0, array_sum( $out ), 0.0001 );
		$this->assertSame( 23.34, $out[1] );
		$this->assertSame( 23.33, $out[2] );
		$this->assertSame( array(), Money_Math::split( 100, 0, array( 1 => 100 ) ) );
		$this->assertSame( array( 9 => 40.5 ), Money_Math::split( 81, 50, array( 9 => 100 ) ) );
	}

	public function test_a_bundle_line_is_split_by_course_prices() {
		$w = Money_Math::by_weight( 300, array( 10 => 100, 11 => 200 ) );
		$this->assertEqualsWithDelta( 100, $w[10], 0.001 );
		$this->assertEqualsWithDelta( 200, $w[11], 0.001 );
		$e = Money_Math::by_weight( 90, array( 10 => 0, 11 => 0, 12 => 0 ) );
		$this->assertEqualsWithDelta( 30, $e[12], 0.001 );
	}

	public function test_balance_separates_held_available_requested_and_paid() {
		$now  = 1000000;
		$rows = array(
			array(
				'amount'       => 100,
				'available_at' => $now - 10,
			),
			array(
				'amount'       => 50,
				'available_at' => $now + 86400,
			),
			array(
				'amount'       => -20,
				'available_at' => $now - 10,
			),
		);
		$w    = array(
			array(
				'amount' => 30,
				'status' => 'pending',
			),
			array(
				'amount' => 10,
				'status' => 'paid',
			),
			array(
				'amount' => 99,
				'status' => 'rejected',
			),
		);
		$b    = Money_Math::balance( $rows, $w, $now );
		$this->assertSame( 130.0, $b['earned'] );
		$this->assertSame( 50.0, $b['pending'] );
		$this->assertSame( 40.0, $b['available'] );
		$this->assertSame( 30.0, $b['requested'] );
		$this->assertSame( 10.0, $b['paid'] );
	}

	public function test_withdrawal_checks() {
		$this->assertSame( 'not_positive', Money_Math::withdraw_error( 0, 100, 0 ) );
		$this->assertSame( 'below_minimum', Money_Math::withdraw_error( 40, 100, 50 ) );
		$this->assertSame( 'above_balance', Money_Math::withdraw_error( 100.01, 100, 50 ) );
		$this->assertSame( '', Money_Math::withdraw_error( 100, 100, 50 ) );
		$this->assertSame( '', Money_Math::withdraw_error( 1, 100, 0 ) );
	}

	public function test_plan_periods() {
		$jan31 = gmmktime( 10, 0, 0, 1, 31, 2027 );
		$this->assertSame( gmmktime( 10, 0, 0, 2, 28, 2027 ), Money_Math::period_end( $jan31, 1, 'months' ) );
		$this->assertSame( gmmktime( 10, 0, 0, 1, 31, 2028 ), Money_Math::period_end( $jan31, 1, 'year' ) );
		$this->assertSame( gmmktime( 10, 0, 0, 3, 31, 2028 ), Money_Math::period_end( $jan31, 14, 'months' ) );
		$this->assertSame( $jan31 + 30 * 86400, Money_Math::period_end( $jan31, 30, 'days' ) );
		$this->assertNull( Money_Math::period_end( $jan31, 1, 'lifetime' ) );
	}

	public function test_a_renewal_starts_at_the_current_expiry_while_it_runs() {
		$this->assertSame( 500, Money_Math::renew_from( 500, 100 ) );
		$this->assertSame( 100, Money_Math::renew_from( 50, 100 ) );
		$this->assertSame( 100, Money_Math::renew_from( null, 100 ) );
	}

	public function test_plan_coverage() {
		$this->assertTrue( Money_Math::covers( array( 'scope' => 'all' ), 5, array() ) );
		$this->assertTrue(
			Money_Math::covers(
				array(
					'scope'      => 'categories',
					'categories' => array( 3 ),
				),
				5,
				array( 2, 3 )
			)
		);
		$this->assertFalse(
			Money_Math::covers(
				array(
					'scope'      => 'categories',
					'categories' => array( 4 ),
				),
				5,
				array( 2, 3 )
			)
		);
		$this->assertTrue(
			Money_Math::covers(
				array(
					'scope'   => 'courses',
					'courses' => array( '5' ),
				),
				5,
				array()
			)
		);
	}

	public function test_currency_options_and_format() {
		$this->assertSame( 'EGP', Money_Math::currency_code( 'EGP (E£)' ) );
		$this->assertSame( '', Money_Math::currency_code( 'Egypt' ) );
		$this->assertSame( 'left_space', Money_Math::POSITIONS['Left with space'] );
		$this->assertSame( '$1,250.50', Money_Math::format( 1250.5, '$', 'left' ) );
		$this->assertSame( '1,250.50 E£', Money_Math::format( 1250.5, 'E£', 'right_space' ) );
		$this->assertSame( '-E£ 5.00', Money_Math::format( -5, 'E£', 'left_space' ) );
		$this->assertSame( '5.00€', Money_Math::format( 5, '€', 'right' ) );
	}
}
