<?php
/**
 * Elementor widgets: "Yalla courses" (a course grid) and "Yalla notification
 * bell", in a "Yalla LMS" group of the Elementor panel.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

defined( 'ABSPATH' ) || exit;

final class Elementor {

	public function register() {
		add_action( 'elementor/elements/categories_registered', array( $this, 'category' ) );
		add_action( 'elementor/widgets/register', array( $this, 'widgets' ) );
	}

	public function category( $manager ) {
		$manager->add_category(
			'yalla-lms',
			array(
				'title' => __( 'Yalla LMS', 'yalla-lms' ),
				'icon'  => 'eicon-folder',
			)
		);
	}

	public function widgets( $manager ) {
		if ( ! class_exists( '\Elementor\Widget_Base' ) ) {
			return;
		}
		require_once __DIR__ . '/class-yallalms-elementor-courses.php';
		require_once __DIR__ . '/class-yallalms-elementor-bell.php';
		$manager->register( new \YallaLMS_Elementor_Courses() );
		$manager->register( new \YallaLMS_Elementor_Bell() );
	}
}
