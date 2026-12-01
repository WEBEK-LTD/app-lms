<?php
/**
 * Gradebook: scale, weights and the final grade (pure parts).
 *
 * @package YallaLMS
 */

use PHPUnit\Framework\TestCase;
use YallaLMS\Courses\Gradebook;

final class GradebookTest extends TestCase {

	public function test_scale_is_cleaned_and_sorted_highest_first() {
		$scale = Gradebook::clean_scale(
			array(
				array( 'C', '70', '79', '2.0' ),
				array( '', '50', '60', '1' ),
				array( 'A', '90', '100', '4.0' ),
				array( 'B', 'x', '89', '3.0' ),
				'junk',
			)
		);
		$this->assertSame( array( 'A', 'C' ), array_column( $scale, 'letter' ) );
		$this->assertSame( 90.0, $scale[0]['from'] );
	}

	public function test_letter_is_the_highest_row_reached() {
		$scale = Gradebook::clean_scale( Gradebook::SCALE );
		$this->assertSame( 'A+', Gradebook::letter( 100, $scale )['letter'] );
		$this->assertSame( 'B', Gradebook::letter( 89.5, $scale )['letter'] );
		$this->assertSame( 'B', Gradebook::letter( 80, $scale )['letter'] );
		$this->assertSame( 'F', Gradebook::letter( 12, $scale )['letter'] );
		$this->assertNull( Gradebook::letter( 50, array() ) );
	}

	public function test_weights_read_percent_text() {
		$this->assertSame( 60.0, Gradebook::weight( '60 %' ) );
		$this->assertSame( 40.0, Gradebook::weight( '40' ) );
		$this->assertSame( 60.0, Gradebook::weight( '0.6' ) );
		$this->assertSame( 100.0, Gradebook::weight( '250' ) );
		$this->assertSame( 0.0, Gradebook::weight( '' ) );
	}

	public function test_final_grade_is_weighted_or_the_only_part() {
		$this->assertSame( 76.0, Gradebook::combine( 80.0, 70.0, 60, 40 ) );
		$this->assertSame( 80.0, Gradebook::combine( 80.0, null, 60, 40 ) );
		$this->assertSame( 70.0, Gradebook::combine( null, 70.0, 60, 40 ) );
		$this->assertSame( 75.0, Gradebook::combine( 80.0, 70.0, 0, 0 ) );
		$this->assertNull( Gradebook::combine( null, null, 60, 40 ) );
	}
}
