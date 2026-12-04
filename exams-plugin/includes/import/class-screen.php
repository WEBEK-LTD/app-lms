<?php
/**
 * The import tool (Exams › Settings › Import): finds Quiz Maker's data on
 * this site and imports the parts an admin picks.
 *
 * @package YallaExams
 */

namespace YallaExams\Import;

use YallaExams\Core\Access;
use YallaExams\Core\Admin;

defined( 'ABSPATH' ) || exit;

final class Screen {

	const PARTS = array( 'settings', 'questions', 'exams', 'results' );

	public function register() {
		add_action( 'admin_post_yalla_exams_qm_import', array( $this, 'handle' ) );
	}

	public function handle() {
		if ( ! Access::can_configure() ) {
			wp_die( esc_html__( 'You can’t import into Yalla Exams.', 'yalla-exams' ), 403 );
		}
		check_admin_referer( 'yalla_exams_qm_import' );
		if ( ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', __( 'Your Yallapp plan for Yalla Exams isn’t active, so nothing can be imported.', 'yalla-exams' ) ) );
		} elseif ( ! Quiz_Maker::found() ) {
			Admin::flash( array( 'b', __( 'No Quiz Maker data was found on this site.', 'yalla-exams' ) ) );
		} else {
			$parts = isset( $_POST['parts'] ) ? array_map( 'sanitize_key', (array) wp_unslash( $_POST['parts'] ) ) : array();
			$parts = array_values( array_intersect( self::PARTS, $parts ) );
			if ( ! $parts ) {
				Admin::flash( array( 'b', __( 'Pick what to import.', 'yalla-exams' ) ) );
			} else {
				$r = ( new Quiz_Maker() )->run( $parts );
				set_transient( 'yalla_exams_import_report_' . get_current_user_id(), $r, 600 );
				Admin::flash( array( 'ok', __( 'Import finished. What was brought over is listed below.', 'yalla-exams' ) ) );
			}
		}
		wp_safe_redirect( Admin::url( 'exams-import' ) );
		exit;
	}

	/** The last run's report, once. */
	public static function take_report() {
		$key = 'yalla_exams_import_report_' . get_current_user_id();
		$r   = get_transient( $key );
		if ( $r ) {
			delete_transient( $key );
		}
		return is_array( $r ) ? $r : null;
	}
}
