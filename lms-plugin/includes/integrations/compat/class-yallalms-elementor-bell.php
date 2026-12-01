<?php
/**
 * Elementor widget: the notification bell (loaded only when Elementor is active).
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

// phpcs:disable Generic.Files.OneObjectStructurePerFile,WordPress.NamingConventions.ValidClassName,Squiz.Commenting -- Elementor's widget API.

/**
 * The notification bell.
 */
class YallaLMS_Elementor_Bell extends \Elementor\Widget_Base {

	public function get_name() {
		return 'yalla-notifications';
	}

	public function get_title() {
		return __( 'Yalla notification bell', 'yalla-lms' );
	}

	public function get_icon() {
		return 'eicon-bell';
	}

	public function get_categories() {
		return array( 'yalla-lms' );
	}

	protected function render() {
		echo \YallaLMS\Notifications\Bell::html(); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in html().
	}
}
