<?php
/**
 * Uncanny Automator trigger: an exam's score matches a condition
 * (percent or points; =, !=, >, >=, <, <=; a value).
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Automator;

defined( 'ABSPATH' ) || exit;

/**
 * Trigger.
 */
class Score extends Trigger {

	protected function what() {
		return array(
			'YE_EXAM_SCORE',
			/* translators: 1: exam picker 2: score kind 3: comparison 4: value */
			sprintf( __( '{{An exam:%1$s}} score in {{percent or points:%2$s}} is {{comparison:%3$s}} {{a value:%4$s}}', 'yalla-exams' ), self::EXAM, 'YE_SCORE_KIND', 'YE_SCORE_CMP', 'YE_SCORE_VALUE' ),
			__( '{{An exam}} score matches a condition', 'yalla-exams' ),
		);
	}

	public function options() {
		return array(
			$this->exam_field(),
			array(
				'input_type'  => 'select',
				'option_code' => 'YE_SCORE_KIND',
				'label'       => __( 'Score in', 'yalla-exams' ),
				'required'    => true,
				'options'     => array(
					array(
						'text'  => __( 'Percent', 'yalla-exams' ),
						'value' => 'percent',
					),
					array(
						'text'  => __( 'Points', 'yalla-exams' ),
						'value' => 'points',
					),
				),
			),
			array(
				'input_type'  => 'select',
				'option_code' => 'YE_SCORE_CMP',
				'label'       => __( 'Comparison', 'yalla-exams' ),
				'required'    => true,
				'options'     => array_map(
					function ( $c ) {
						return array(
							'text'  => $c,
							'value' => $c,
						);
					},
					array( '=', '!=', '>', '>=', '<', '<=' )
				),
			),
			array(
				'input_type'  => 'float',
				'option_code' => 'YE_SCORE_VALUE',
				'label'       => __( 'Value', 'yalla-exams' ),
				'required'    => true,
			),
		);
	}

	/**
	 * Compares a score.
	 *
	 * @param float  $have Score.
	 * @param string $cmp  Comparison.
	 * @param float  $want Value.
	 * @return bool
	 */
	public static function compare( $have, $cmp, $want ) {
		$have = round( (float) $have, 2 );
		$want = round( (float) $want, 2 );
		switch ( $cmp ) {
			case '!=':
				return $have !== $want;
			case '>':
				return $have > $want;
			case '>=':
				return $have >= $want;
			case '<':
				return $have < $want;
			case '<=':
				return $have <= $want;
		}
		return $have === $want;
	}

	protected function matches( $trigger, array $r ) {
		$m    = isset( $trigger['meta'] ) && is_array( $trigger['meta'] ) ? $trigger['meta'] : array();
		$have = 'points' === ( $m['YE_SCORE_KIND'] ?? 'percent' ) ? $r['score'] : $r['percent'];
		return self::compare( $have, (string) ( $m['YE_SCORE_CMP'] ?? '>=' ), (float) ( $m['YE_SCORE_VALUE'] ?? 0 ) );
	}
}
