<?php
/**
 * The myCred hook "Yalla Exams" (Points › Hooks): points for finishing an
 * exam and for passing one. Loaded only when myCred is active.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Mycred;

defined( 'ABSPATH' ) || exit;

if ( ! class_exists( '\\myCRED_Hook' ) ) {
	return;
}

/**
 * myCred hook.
 */
class Hook extends \myCRED_Hook {

	/**
	 * Hook.
	 *
	 * @param array  $hook_prefs Saved preferences.
	 * @param string $type       Point type.
	 */
	public function __construct( $hook_prefs, $type = 'mycred_default' ) {
		parent::__construct(
			array(
				'id'       => 'yalla_exams',
				'defaults' => array(
					'finish' => array(
						'creds' => 0,
						'log'   => __( '%plural% for finishing an exam', 'yalla-exams' ), // phpcs:ignore WordPress.WP.I18n.MissingTranslatorsComment -- myCred's own placeholder.
					),
					'pass'   => array(
						'creds' => 1,
						'log'   => __( '%plural% for passing an exam', 'yalla-exams' ), // phpcs:ignore WordPress.WP.I18n.MissingTranslatorsComment -- myCred's own placeholder.
					),
				),
			),
			$hook_prefs,
			$type
		);
	}

	public function run() {
		add_action( 'yalla_exams_mycred_result', array( $this, 'result' ), 10, 3 );
	}

	/**
	 * Gives the points of one result.
	 *
	 * @param int  $user_id User.
	 * @param int  $exam_id Exam.
	 * @param bool $passed  Passed.
	 */
	public function result( $user_id, $exam_id, $passed ) {
		if ( $this->core->exclude_user( $user_id ) ) {
			return;
		}
		foreach ( array( 'finish', 'pass' ) as $what ) {
			if ( 'pass' === $what && ! $passed ) {
				continue;
			}
			$creds = isset( $this->prefs[ $what ]['creds'] ) ? $this->prefs[ $what ]['creds'] : 0;
			if ( 0 == $creds ) { // phpcs:ignore Universal.Operators.StrictComparisons.LooseEqual -- myCred amounts may be strings.
				continue;
			}
			$this->core->add_creds( 'yalla_exams_' . $what, $user_id, $creds, (string) $this->prefs[ $what ]['log'], $exam_id, array( 'ref_type' => 'post' ), $this->mycred_type );
		}
	}

	public function preferences() {
		foreach ( array(
			'finish' => __( 'Finishing an exam', 'yalla-exams' ),
			'pass'   => __( 'Passing an exam', 'yalla-exams' ),
		) as $what => $label ) {
			?>
			<div class="hook-instance"><h3><?php echo esc_html( $label ); ?></h3>
			<div class="row"><div class="col-lg-6 col-md-6 col-sm-12 col-xs-12"><div class="form-group">
				<label for="<?php echo esc_attr( $this->field_id( array( $what => 'creds' ) ) ); ?>"><?php echo esc_html( $this->core->plural() ); ?></label>
				<input type="text" name="<?php echo esc_attr( $this->field_name( array( $what => 'creds' ) ) ); ?>" id="<?php echo esc_attr( $this->field_id( array( $what => 'creds' ) ) ); ?>" value="<?php echo esc_attr( $this->core->number( $this->prefs[ $what ]['creds'] ) ); ?>" class="form-control">
			</div></div>
			<div class="col-lg-6 col-md-6 col-sm-12 col-xs-12"><div class="form-group">
				<label for="<?php echo esc_attr( $this->field_id( array( $what => 'log' ) ) ); ?>"><?php esc_html_e( 'Log template', 'yalla-exams' ); ?></label>
				<input type="text" name="<?php echo esc_attr( $this->field_name( array( $what => 'log' ) ) ); ?>" id="<?php echo esc_attr( $this->field_id( array( $what => 'log' ) ) ); ?>" value="<?php echo esc_attr( $this->prefs[ $what ]['log'] ); ?>" class="form-control">
			</div></div></div></div>
			<?php
		}
	}

	/**
	 * Cleans the saved preferences.
	 *
	 * @param array $data Sent.
	 * @return array
	 */
	public function sanitise_preferences( $data ) {
		foreach ( array( 'finish', 'pass' ) as $what ) {
			$data[ $what ]['creds'] = isset( $data[ $what ]['creds'] ) ? $this->core->number( $data[ $what ]['creds'] ) : 0;
			$data[ $what ]['log']   = isset( $data[ $what ]['log'] ) ? sanitize_text_field( $data[ $what ]['log'] ) : '';
		}
		return $data;
	}
}
