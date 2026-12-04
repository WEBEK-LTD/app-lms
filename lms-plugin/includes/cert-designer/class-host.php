<?php
/**
 * What a plugin that carries the certificate designer gives it.
 *
 * Yalla LMS and Yalla Exams each ship a copy of the designer and offer it
 * with their own host; the newest copy runs once and talks to the hosts
 * through this interface only.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner;

defined( 'ABSPATH' ) || exit;

interface Host {

	/**
	 * Short id of the plugin: 'lms' or 'exams'.
	 *
	 * @return string
	 */
	public function id();

	/**
	 * Link to the designer screen inside the plugin's admin.
	 *
	 * @param array $args Query arguments to add.
	 * @return string
	 */
	public function admin_url( array $args = array() );

	/**
	 * Whether the current user may make and change designs.
	 *
	 * @return bool
	 */
	public function can_design();

	/**
	 * The site logo picked in the plugin's design settings, or ''.
	 *
	 * @return string
	 */
	public function logo_url();

	/**
	 * The default signature image picked in the plugin's settings, or ''.
	 *
	 * @return string
	 */
	public function signature_url();

	/**
	 * Name shown on certificates.
	 *
	 * @return string
	 */
	public function site_name();

	/**
	 * Brand colours: array with keys primary, accent, ink, paper (#RRGGBB).
	 *
	 * @return array
	 */
	public function brand();

	/**
	 * Sample values for the preview, keyed by variable name.
	 *
	 * @param string $lang 'ar' or 'en'.
	 * @return array
	 */
	public function sample( $lang = 'en' );

	/**
	 * Public verification link for a certificate code.
	 *
	 * @param string $code Certificate code.
	 * @return string
	 */
	public function verify_url( $code );

	/**
	 * The issued certificate with this code, or null.
	 *
	 * Keys: code, name, title, kind (course|exam), object_id, date (Y-m-d H:i:s),
	 * grade, score, instructor, status (valid|revoked), template.
	 *
	 * @param string $code Certificate code.
	 * @return array|null
	 */
	public function issued( $code );
}
