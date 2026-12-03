<?php
/**
 * Yalla Admin › Translations › Interface texts: the screen's actions.
 * Administrators, and team members with the Translations area.
 *
 * admin-ajax (nonce yalla_lms_i18n): yalla_lms_i18n_list, yalla_lms_i18n_save.
 * admin-post (nonce per action): yalla_lms_i18n_lang (add a language),
 * yalla_lms_i18n_export (download JSON), yalla_lms_i18n_import (upload JSON),
 * yalla_lms_i18n_reset (forget every change of a language).
 *
 * @package YallaLMS
 */

namespace YallaLMS\I18n;

use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

final class Translations_Admin {

	const NONCE = 'yalla_lms_i18n';

	public function register() {
		add_action( 'wp_ajax_yalla_lms_i18n_list', array( $this, 'ajax_list' ) );
		add_action( 'wp_ajax_yalla_lms_i18n_save', array( $this, 'ajax_save' ) );
		foreach ( array( 'lang', 'export', 'import', 'reset' ) as $a ) {
			add_action( 'admin_post_yalla_lms_i18n_' . $a, array( $this, 'handle_' . $a ) );
		}
	}

	/** Administrators, and team members with the Translations area. */
	public static function allowed() {
		return \YallaLMS\Admin\Access::can( 'translations' );
	}

	/**
	 * The domain and language asked for, checked against what the editor offers.
	 *
	 * @param array $src Request.
	 * @return array{0:string,1:string}|null
	 */
	private static function target( array $src ) {
		$domain = isset( $src['domain'] ) ? sanitize_key( wp_unslash( $src['domain'] ) ) : '';
		$locale = isset( $src['locale'] ) ? Overrides::clean_locale( sanitize_text_field( wp_unslash( $src['locale'] ) ) ) : '';
		if ( ! isset( Overrides::domains()[ $domain ] ) || ! isset( Overrides::languages()[ $locale ] ) ) {
			return null;
		}
		return array( $domain, $locale );
	}

	public function ajax_list() {
		check_ajax_referer( self::NONCE, 'nonce' );
		if ( ! self::allowed() ) {
			wp_send_json_error( array( 'message' => __( 'You can’t edit translations.', 'yalla-lms' ) ), 403 );
		}
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- check_ajax_referer() above.
		$t = self::target( $_POST );
		if ( ! $t ) {
			wp_send_json_error( array( 'message' => __( 'Choose a language.', 'yalla-lms' ) ), 400 );
		}
		$search = isset( $_POST['search'] ) ? sanitize_text_field( wp_unslash( $_POST['search'] ) ) : '';
		$show   = isset( $_POST['show'] ) && in_array( $_POST['show'], array( 'all', 'edited', 'untranslated' ), true ) ? sanitize_key( $_POST['show'] ) : 'all';
		$page   = isset( $_POST['page'] ) ? max( 1, absint( $_POST['page'] ) ) : 1;
		// phpcs:enable
		$res          = Overrides::page( $t[0], $t[1], $search, $show, $page, 40 );
		$res['stats'] = Overrides::stats( $t[0], $t[1] );
		$res['forms'] = Overrides::plural_count( $t[0], $t[1] );
		$res['nums']  = Overrides::plural_examples( $t[1] );
		$res['rtl']   = in_array( strtok( $t[1], '_' ), array( 'ar', 'he', 'fa', 'ur' ), true );
		wp_send_json_success( $res );
	}

	public function ajax_save() {
		check_ajax_referer( self::NONCE, 'nonce' );
		if ( ! self::allowed() ) {
			wp_send_json_error( array( 'message' => __( 'You can’t edit translations.', 'yalla-lms' ) ), 403 );
		}
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- check_ajax_referer() above.
		$t   = self::target( $_POST );
		$key = isset( $_POST['key'] ) ? (string) wp_unslash( $_POST['key'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- the string's own key (any text), checked against the catalogue below.
		// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- cleaned by Overrides::clean_text().
		$val = isset( $_POST['value'] ) ? wp_unslash( $_POST['value'] ) : '';
		// phpcs:enable
		if ( ! $t || '' === $key || ! isset( Overrides::catalog( $t[0], $t[1] )[ $key ] ) ) {
			wp_send_json_error( array( 'message' => __( 'That text was not found.', 'yalla-lms' ) ), 400 );
		}
		Overrides::set( $t[0], $t[1], $key, is_array( $val ) ? $val : (string) $val );
		$o = Overrides::get( $t[0], $t[1] );
		wp_send_json_success(
			array(
				'mine'  => isset( $o[ $key ] ) ? array_values( (array) $o[ $key ] ) : null,
				'stats' => Overrides::stats( $t[0], $t[1] ),
			)
		);
	}

	/**
	 * Checks the person and the nonce of an admin-post action.
	 *
	 * @param string $action Action.
	 */
	private static function guard( $action ) {
		if ( ! self::allowed() ) {
			wp_die( esc_html__( 'You can’t edit translations.', 'yalla-lms' ), 403 );
		}
		check_admin_referer( 'yalla_lms_i18n_' . $action );
	}

	/**
	 * Back to the screen with a message.
	 *
	 * @param string $kind ok | b.
	 * @param string $text Message.
	 * @param array  $args Query.
	 */
	private static function back( $kind, $text, array $args = array() ) {
		// Stay on the language and part the form was sent from.
		$t = self::target( $_POST ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- guard() checked it before any call.
		if ( $t ) {
			$args += array(
				'domain' => $t[0],
				'locale' => $t[1],
			);
		}
		set_transient( 'yalla_flash_' . get_current_user_id(), array( $kind, $text ), 60 );
		wp_safe_redirect( Yalla_Admin::url( 'translations', array( 'tab' => 'texts' ) + $args ) );
		exit;
	}

	public function handle_lang() {
		self::guard( 'lang' );
		$l = isset( $_POST['new_locale'] ) ? Overrides::clean_locale( sanitize_text_field( wp_unslash( $_POST['new_locale'] ) ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- guard() checked it.
		if ( ! Overrides::add_language( $l ) ) {
			self::back( 'b', __( 'Write the language code, for example fr_FR or de_DE.', 'yalla-lms' ) );
		}
		/* translators: %s: language code */
		self::back( 'ok', sprintf( __( '%s added. Its texts start from English; translate what you need.', 'yalla-lms' ), $l ), array( 'locale' => $l ) );
	}

	public function handle_export() {
		self::guard( 'export' );
		$t = self::target( $_POST ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- guard() checked it.
		if ( ! $t ) {
			self::back( 'b', __( 'Choose a language.', 'yalla-lms' ) );
		}
		$data = array(
			'format'  => 'yalla-translations',
			'version' => 1,
			'domain'  => $t[0],
			'locale'  => $t[1],
			'strings' => Overrides::get( $t[0], $t[1] ),
		);
		nocache_headers();
		header( 'Content-Type: application/json; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="' . sanitize_file_name( $t[0] . '-' . $t[1] . '-translations.json' ) . '"' );
		echo wp_json_encode( $data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ); // phpcs:ignore WordPress.Security.EscapeOutput -- a JSON download.
		exit;
	}

	public function handle_import() {
		self::guard( 'import' );
		$t = self::target( $_POST ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- guard() checked it.
		// phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput -- guard() checked it; only the temporary file's path is read, and it is checked by is_uploaded_file().
		$tmp = isset( $_FILES['file']['tmp_name'] ) ? (string) $_FILES['file']['tmp_name'] : '';
		if ( ! $t || '' === $tmp || ! is_uploaded_file( $tmp ) || filesize( $tmp ) > 5 * MB_IN_BYTES ) {
			self::back( 'b', __( 'Choose a translations file exported from Yalla Admin.', 'yalla-lms' ) );
		}
		$data = json_decode( (string) file_get_contents( $tmp ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- the uploaded file.
		if ( ! is_array( $data ) || ( $data['format'] ?? '' ) !== 'yalla-translations' || ! is_array( $data['strings'] ?? null ) ) {
			self::back( 'b', __( 'That file is not a translations file from Yalla Admin.', 'yalla-lms' ), array( 'locale' => $t[1] ) );
		}
		$n = Overrides::import( $t[0], $t[1], $data['strings'] );
		self::back(
			'ok',
			/* translators: %d: number of texts */
			sprintf( _n( '%d text imported.', '%d texts imported.', $n, 'yalla-lms' ), $n ),
			array(
				'locale' => $t[1],
				'domain' => $t[0],
			)
		);
	}

	public function handle_reset() {
		self::guard( 'reset' );
		$t = self::target( $_POST ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- guard() checked it.
		if ( ! $t ) {
			self::back( 'b', __( 'Choose a language.', 'yalla-lms' ) );
		}
		Overrides::store( $t[0], $t[1], array() );
		self::back(
			'ok',
			__( 'Every change in this language was removed; the original translation is back.', 'yalla-lms' ),
			array(
				'locale' => $t[1],
				'domain' => $t[0],
			)
		);
	}
}
