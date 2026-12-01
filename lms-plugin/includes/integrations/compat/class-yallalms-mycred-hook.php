<?php
/**
 * The myCred hook class (loaded only when myCred is active).
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

// phpcs:disable Generic.Files.OneObjectStructurePerFile,WordPress.NamingConventions.ValidClassName,Squiz.Commenting -- myCred's hook API.

/**
 * Yalla LMS events in myCred.
 */
class YallaLMS_MyCred_Hook extends myCRED_Hook {

	public function __construct( $hook_prefs, $type = 'mycred_default' ) {
		$defaults = array();
		foreach ( self::events() as $k => $label ) {
			$defaults[ $k ] = array(
				'creds' => 0,
				'log'   => $label,
			);
		}
		parent::__construct(
			array(
				'id'       => 'yalla_lms',
				'defaults' => $defaults,
			),
			$hook_prefs,
			$type
		);
	}

	public static function events() {
		return array(
			'enrol'           => __( 'Enrolled in a course', 'yalla-lms' ),
			'lesson'          => __( 'Completed a lesson', 'yalla-lms' ),
			'course'          => __( 'Completed a course', 'yalla-lms' ),
			'exam_passed'     => __( 'Passed an exam', 'yalla-lms' ),
			'assignment_pass' => __( 'Passed an assignment', 'yalla-lms' ),
			'certificate'     => __( 'Earned a certificate', 'yalla-lms' ),
		);
	}

	public function run() {
		\YallaLMS\Integrations\Compat\Points::listen(
			function ( $event, $user_id, $ref ) {
				$p = isset( $this->prefs[ $event ] ) ? $this->prefs[ $event ] : null;
				if ( ! $p || ! (float) $p['creds'] || $this->core->exclude_user( $user_id ) ) {
					return;
				}
				// Once per thing (a lesson, a course…).
				if ( $this->core->has_entry( 'yalla_lms_' . $event, (int) $ref, (int) $user_id ) ) {
					return;
				}
				$this->core->add_creds( 'yalla_lms_' . $event, (int) $user_id, $p['creds'], $p['log'], (int) $ref, '', $this->mycred_type );
			}
		);
	}

	public function preferences() {
		foreach ( self::events() as $k => $label ) {
			echo '<div class="hook-instance"><h3>' . esc_html( $label ) . '</h3><div class="row"><div class="col-lg-4"><div class="form-group"><label for="' . esc_attr( $this->field_id( array( $k, 'creds' ) ) ) . '">' . esc_html( $this->core->plural() ) . '</label><input type="text" name="' . esc_attr( $this->field_name( array( $k, 'creds' ) ) ) . '" id="' . esc_attr( $this->field_id( array( $k, 'creds' ) ) ) . '" value="' . esc_attr( $this->core->number( $this->prefs[ $k ]['creds'] ) ) . '" class="form-control" /></div></div><div class="col-lg-8"><div class="form-group"><label for="' . esc_attr( $this->field_id( array( $k, 'log' ) ) ) . '">' . esc_html__( 'Log template', 'yalla-lms' ) . '</label><input type="text" name="' . esc_attr( $this->field_name( array( $k, 'log' ) ) ) . '" id="' . esc_attr( $this->field_id( array( $k, 'log' ) ) ) . '" value="' . esc_attr( $this->prefs[ $k ]['log'] ) . '" class="form-control" /></div></div></div></div>';
		}
	}

	public function sanitise_preferences( $data ) {
		foreach ( self::events() as $k => $label ) {
			$data[ $k ]['creds'] = isset( $data[ $k ]['creds'] ) ? $this->core->number( $data[ $k ]['creds'] ) : 0;
			$data[ $k ]['log']   = isset( $data[ $k ]['log'] ) ? sanitize_text_field( $data[ $k ]['log'] ) : $label;
		}
		return $data;
	}
}
