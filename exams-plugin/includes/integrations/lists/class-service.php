<?php
/**
 * A mailing-list service: lists to choose from on an exam, and adding a
 * taker to one of them.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;

defined( 'ABSPATH' ) || exit;

abstract class Service {

	/** Service key (mailchimp, brevo…). */
	const KEY = '';

	/** Per-exam setting that turns it on. */
	const ON = '';

	/** Per-exam setting with the chosen list. */
	const LIST_KEY = '';

	/** Name shown on screens. */
	abstract public function name();

	/** Short line for the settings card. */
	abstract public function about();

	/** Is it set up (key saved or plugin active)? */
	abstract public function ready();

	/**
	 * Lists for the picker.
	 *
	 * @return array|WP_Error id => name.
	 */
	abstract public function lists();

	/**
	 * Adds (or updates) one person.
	 *
	 * @param array  $p    Result::of() (email, first, last, name, phone, …).
	 * @param string $list_id List id.
	 * @param array  $o    Options: tags (string[]), double_optin (bool), exam settings (s).
	 * @return true|WP_Error
	 */
	abstract public function subscribe( array $p, $list_id, array $o = array() );

	/** What the settings card asks for: general keys shown on it. */
	public function keys() {
		return array();
	}

	/** Is the service's plugin (not a key) what it needs? */
	public function is_plugin() {
		return false;
	}

	/** Why it isn't ready, for screens. */
	public function missing() {
		/* translators: %s: service name */
		return sprintf( __( 'Add the %s key in Exam settings › Integrations first.', 'yalla-exams' ), $this->name() );
	}

	/** A list id, cleaned. */
	protected static function id( $v ) {
		return preg_replace( '/[^A-Za-z0-9_.:@-]/', '', (string) $v );
	}

	/** A "not ready" error. */
	protected function not_ready() {
		return new WP_Error( 'yalla_exams_not_ready', $this->missing() );
	}

	/** id => name from rows. */
	protected static function pairs( $rows, $id, $name ) {
		$out = array();
		foreach ( (array) $rows as $r ) {
			if ( is_array( $r ) && isset( $r[ $id ] ) ) {
				$out[ (string) $r[ $id ] ] = sanitize_text_field( (string) ( $r[ $name ] ?? $r[ $id ] ) );
			}
		}
		return $out;
	}
}
