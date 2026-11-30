<?php
/**
 * Applies Settings › Email (sender name and address) to the site's emails.
 * Empty settings leave WordPress's defaults in place.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Core;

defined( 'ABSPATH' ) || exit;

final class Mailer {

	/** @var Settings */
	private $settings;

	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	public function register() {
		add_filter( 'wp_mail_from_name', array( $this, 'from_name' ), 20 );
		add_filter( 'wp_mail_from', array( $this, 'from_address' ), 20 );
	}

	public function from_name( $name ) {
		$set = trim( (string) $this->settings->get( 'email.from_name', '' ) );
		if ( '' !== $set ) {
			return $set;
		}
		// WordPress's default sender name is "WordPress": use the site name instead.
		return 'WordPress' === $name ? wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) : $name;
	}

	public function from_address( $email ) {
		$set = trim( (string) $this->settings->get( 'email.from_address', '' ) );
		return is_email( $set ) ? $set : $email;
	}
}
