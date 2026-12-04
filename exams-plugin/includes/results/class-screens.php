<?php
/**
 * The reporting screens: results, statistics, reviews, question reports,
 * activity tracking, certificates and summary emails. Registers them with
 * Core\Admin, loads their styles and script, and draws the shared section
 * bar that links them.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Results;

use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\Rest;
use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;

final class Screens {

	/** The views of this package (results is Core\Admin's own entry). */
	const VIEWS = array( 'results', 'exams-stats', 'exams-reviews', 'exams-reports', 'exams-tracking', 'exams-certificates', 'exams-summary' );

	public function register() {
		add_filter( 'yalla_exams_admin_views', array( $this, 'views' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ), 30 );
	}

	public function views( $views ) {
		$views['results']['template'] = 'admin/results/results';
		$views['exams-stats']         = array(
			'label'    => __( 'Exam statistics', 'yalla-exams' ),
			'icon'     => 'chart-line',
			'cap'      => 'edit_yalla_exams',
			'template' => 'admin/results/stats',
			'licensed' => false,
		);
		$views['exams-reviews']       = array(
			'label'    => __( 'Exam reviews', 'yalla-exams' ),
			'icon'     => 'star',
			'cap'      => 'edit_yalla_exams',
			'template' => 'admin/results/reviews',
			'licensed' => false,
			'nav'      => false,
		);
		$views['exams-reports']       = array(
			'label'    => __( 'Question reports', 'yalla-exams' ),
			'icon'     => 'flag',
			'cap'      => 'edit_yalla_exams',
			'template' => 'admin/results/reports',
			'licensed' => false,
			'nav'      => false,
		);
		$views['exams-tracking']      = array(
			'label'    => __( 'Activity tracking', 'yalla-exams' ),
			'icon'     => 'eye',
			'cap'      => 'edit_yalla_exams',
			'template' => 'admin/results/tracking',
			'licensed' => false,
			'nav'      => false,
		);
		$views['exams-certificates']  = array(
			'label'    => __( 'Exam certificates', 'yalla-exams' ),
			'icon'     => 'award',
			'cap'      => 'edit_yalla_exams',
			'template' => 'admin/results/certificates',
			'licensed' => false,
			'nav'      => false,
		);
		$views['exams-summary']       = array(
			'label'    => __( 'Summary emails', 'yalla-exams' ),
			'icon'     => 'mail',
			'cap'      => 'manage_yalla_exams',
			'template' => 'admin/results/summary',
			'licensed' => true,
			'nav'      => false,
		);
		return $views;
	}

	/** The section bar's items: view => array( label, icon ). */
	public static function sections() {
		$out = array(
			'results'            => array( __( 'Results', 'yalla-exams' ), 'bar-chart' ),
			'exams-stats'        => array( __( 'Statistics', 'yalla-exams' ), 'chart-line' ),
			'exams-reviews'      => array( __( 'Reviews', 'yalla-exams' ), 'star' ),
			'exams-reports'      => array( __( 'Question reports', 'yalla-exams' ), 'flag' ),
			'exams-tracking'     => array( __( 'Activity', 'yalla-exams' ), 'eye' ),
			'exams-certificates' => array( __( 'Certificates', 'yalla-exams' ), 'award' ),
			'exams-summary'      => array( __( 'Summary emails', 'yalla-exams' ), 'mail' ),
		);
		foreach ( array_keys( $out ) as $v ) {
			if ( ! Admin::can_open( $v ) ) {
				unset( $out[ $v ] );
			}
		}
		return $out;
	}

	/**
	 * Prints the section bar.
	 *
	 * @param string $current View.
	 * @param array  $keep    Query args carried to the other screens (exam).
	 * @param array  $counts  view => badge number.
	 */
	public static function bar( $current, array $keep = array(), array $counts = array() ) {
		echo '<nav class="yr-sec" aria-label="' . esc_attr__( 'Reports', 'yalla-exams' ) . '">';
		foreach ( self::sections() as $v => $s ) {
			$on = $v === $current;
			echo '<a href="' . esc_url( Admin::url( $v, $keep ) ) . '" class="' . ( $on ? 'on' : '' ) . '"' . ( $on ? ' aria-current="page"' : '' ) . '>' . UI::icon( $s[1], 16 ) . '<span>' . esc_html( $s[0] ) . '</span>' . ( ! empty( $counts[ $v ] ) ? '<em>' . esc_html( number_format_i18n( (int) $counts[ $v ] ) ) . '</em>' : '' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
		}
		echo '</nav>';
	}

	public function assets() {
		$view = Admin::current_view();
		if ( '' === $view ) {
			return;
		}
		if ( in_array( $view, self::VIEWS, true ) ) {
			wp_enqueue_style( 'yalla-exams-results', UI::asset( 'css/results/results.css' ), array( 'yalla-exams-admin' ), YALLA_EXAMS_VERSION );
		}
		if ( ! in_array( $view, self::VIEWS, true ) && 'exam' !== $view ) {
			return;
		}
		wp_enqueue_script( 'yalla-exams-results', UI::asset( 'js/results/results.js' ), array( 'wp-i18n' ), YALLA_EXAMS_VERSION, true );
		wp_set_script_translations( 'yalla-exams-results', 'yalla-exams', YALLA_EXAMS_DIR . 'languages' );
		wp_localize_script(
			'yalla-exams-results',
			'yallaExamsResults',
			array(
				'rest'   => esc_url_raw( Rest::url( 'results/' ) ),
				'nonce'  => wp_create_nonce( 'wp_rest' ),
				'view'   => $view,
				'manage' => current_user_can( 'manage_yalla_exams' ),
				'write'  => yalla_exams()->gate()->can_write(),
				'views'  => Saved_Views::all( get_current_user_id() ),
				'exam'   => 'exam' === $view && isset( $_GET['id'] ) && Access::can_manage( absint( $_GET['id'] ) ) ? absint( $_GET['id'] ) : 0, // phpcs:ignore WordPress.Security.NonceVerification -- which exam is open.
			)
		);
	}
}
