<?php
/**
 * The import tool (Exams › Settings › Import): finds Quiz Maker's data on
 * this site. The page sends the import one step at a time (assets/js/core/import.js)
 * and this answers each step; Import\Quiz_Maker does the work.
 *
 * @package YallaExams
 */

namespace YallaExams\Import;

use YallaExams\Core\Access;

defined( 'ABSPATH' ) || exit;

final class Screen {

	const ACTION = 'yalla_exams_qm_step';

	const STEPS = array( 'start', 'bank', 'exam', 'results', 'finish' );

	const PARTS = array( 'settings', 'questions', 'exams', 'results' );

	public function register() {
		add_action( 'wp_ajax_' . self::ACTION, array( $this, 'step' ) );
	}

	/** Who may import: people who configure Yalla Exams (filter yalla_exams_can_import). */
	public static function allowed() {
		/**
		 * Whether the current user may import from Quiz Maker.
		 *
		 * @param bool $can Default: can configure Yalla Exams.
		 */
		return (bool) apply_filters( 'yalla_exams_can_import', Access::can_configure() );
	}

	/** One import step (ajax). */
	public function step() {
		if ( ! self::allowed() ) {
			wp_send_json_error( array( 'message' => __( 'You can’t import into Yalla Exams.', 'yalla-exams' ) ), 403 );
		}
		check_ajax_referer( self::ACTION );
		if ( ! yalla_exams()->gate()->can_write() ) {
			wp_send_json_error( array( 'message' => __( 'Your Yallapp plan for Yalla Exams isn’t active, so nothing can be imported.', 'yalla-exams' ) ), 403 );
		}
		if ( ! Quiz_Maker::found() ) {
			wp_send_json_error( array( 'message' => __( 'No Quiz Maker data was found on this site.', 'yalla-exams' ) ), 404 );
		}
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- checked above.
		$step = isset( $_POST['step'] ) ? sanitize_key( wp_unslash( $_POST['step'] ) ) : '';
		if ( ! in_array( $step, self::STEPS, true ) ) {
			wp_send_json_error( array( 'message' => __( 'Unknown import step.', 'yalla-exams' ) ), 400 );
		}
		$parts = isset( $_POST['parts'] ) ? array_map( 'sanitize_key', explode( ',', sanitize_text_field( wp_unslash( $_POST['parts'] ) ) ) ) : array();
		$args  = array(
			'quiz'         => isset( $_POST['quiz'] ) ? absint( $_POST['quiz'] ) : 0,
			'after'        => isset( $_POST['after'] ) ? absint( $_POST['after'] ) : 0,
			'settings'     => ! empty( $_POST['settings'] ),
			'certificates' => ! empty( $_POST['certificates'] ),
			'earned'       => ! empty( $_POST['earned'] ),
			'parts'        => array_values( array_intersect( self::PARTS, $parts ) ),
		);
		// phpcs:enable
		$r = ( new Quiz_Maker() )->step( $step, $args );
		if ( is_wp_error( $r ) ) {
			$data = $r->get_error_data();
			wp_send_json_error( array( 'message' => $r->get_error_message() ), is_array( $data ) && isset( $data['status'] ) ? (int) $data['status'] : 400 );
		}
		wp_send_json_success( $r );
	}
}
