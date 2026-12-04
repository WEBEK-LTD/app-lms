<?php
/**
 * Exams › Certificate designs: the shared certificate designer. With Yalla LMS
 * the designs live in Yalla Admin › Certificates › Designer (one set for
 * courses and exams), so this screen points there.
 *
 * @package YallaExams
 */

namespace YallaExams\Certificates;

use YallaExams\Core\Admin;
use YallaExams\Core\Lms;

defined( 'ABSPATH' ) || exit;

final class Designer {

	const VIEW = 'exams-cert-designs';

	public function register() {
		add_filter( 'yalla_exams_admin_views', array( $this, 'view' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ), 30 );
	}

	/** The designer runs (it loads on plugins_loaded, before this plugin boots). */
	private static function host() {
		return class_exists( '\\Yalla\\CertDesigner\\Module' ) ? \Yalla\CertDesigner\Module::host() : null;
	}

	public function view( $views ) {
		$views[ self::VIEW ] = array(
			'label'    => __( 'Certificate designs', 'yalla-exams' ),
			'icon'     => 'award',
			'cap'      => 'manage_yalla_exams',
			'render'   => array( $this, 'render' ),
			'licensed' => true,
			// With Yalla LMS the menu already has Certificates › Designer.
			'nav'      => ! Lms::active(),
		);
		return $views;
	}

	public function assets() {
		if ( self::VIEW !== Admin::current_view() || ! self::host() || 'lms' === self::host()->id() ) {
			return;
		}
		\Yalla\CertDesigner\Editor\Screen::enqueue( self::host() );
	}

	public function render() {
		$host = self::host();
		if ( $host && 'lms' === $host->id() ) {
			echo '<div class="yl-card yl-empty"><h2>' . esc_html__( 'Certificate designs', 'yalla-exams' ) . '</h2><p>' . esc_html__( 'Yalla LMS runs on this site, so courses and exams share one set of certificate designs in Yalla Admin › Certificates › Designer.', 'yalla-exams' ) . '</p><p><a class="yl-btn pri" href="' . esc_url( $host->admin_url() ) . '">' . esc_html__( 'Open the designer', 'yalla-exams' ) . '</a></p></div>';
			return;
		}
		if ( ! $host ) {
			echo '<p>' . esc_html__( 'The certificate designer could not load.', 'yalla-exams' ) . '</p>';
			return;
		}
		\Yalla\CertDesigner\Editor\Screen::render( $host, array( 'header' => false ) );
	}
}
