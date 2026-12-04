<?php
/**
 * Per-question settings the engine's question cleaner does not know yet
 * (hide the question text, a note, a message for a wrong kind of answer,
 * a live counter, a background image, an answer placeholder, HTML in
 * answers). They are stored in the question's settings JSON next to the
 * engine's own keys, so Question::get() returns them.
 *
 * Every builder path that saves a question (editor, duplicate, import,
 * generator, quick exam) goes through Question_Extras::save().
 *
 * Package WP2 (admin builder) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Admin;

use YallaExams\Core\Installer;
use YallaExams\Models\Question;
use YallaExams\Models\Tag;

defined( 'ABSPATH' ) || exit;

final class Question_Extras {

	/** Key => default. */
	public static function defaults() {
		return array(
			'hide_text'   => false, // Show the question without its text (an image question).
			'note'        => '',    // Note under the answers (formatted text).
			'error_msg'   => '',    // Number questions: message when something other than a number is typed.
			'counter'     => false, // Text questions: live word or character counter.
			'bg_image'    => 0,     // Background image of the question (attachment id).
			'placeholder' => '',    // Text, number and date questions: placeholder of the answer box.
			'use_html'    => false, // Answers keep simple formatting (with Settings › Allow HTML in answers).
		);
	}

	/**
	 * Cleans the extras sent with a question.
	 *
	 * @param array $settings What was sent as the question's settings.
	 * @return array key => clean value.
	 */
	public static function clean( array $settings ) {
		$out = array();
		foreach ( self::defaults() as $k => $d ) {
			if ( ! array_key_exists( $k, $settings ) ) {
				continue;
			}
			$v = $settings[ $k ];
			switch ( $k ) {
				case 'hide_text':
				case 'counter':
				case 'use_html':
					$out[ $k ] = ! empty( $v ) && 'false' !== $v;
					break;
				case 'note':
					$out[ $k ] = wp_kses_post( (string) $v );
					break;
				case 'bg_image':
					$id        = absint( is_scalar( $v ) ? $v : 0 );
					$out[ $k ] = $id && wp_attachment_is_image( $id ) ? $id : 0;
					break;
				default:
					$out[ $k ] = mb_substr( sanitize_text_field( is_scalar( $v ) ? (string) $v : '' ), 0, 250 );
			}
		}
		return $out;
	}

	/**
	 * Saves a question with its extras and its tags.
	 *
	 * @param array $in Question as sent.
	 * @param int   $id Question id (0 = new).
	 * @return array|\WP_Error Stored question.
	 */
	public static function save( array $in, $id = 0 ) {
		$extras = self::clean( isset( $in['settings'] ) && is_array( $in['settings'] ) ? $in['settings'] : array() );
		if ( isset( $in['tags'] ) ) {
			$in['tags'] = self::tags_text( $in['tags'] );
		}
		$q = Question::save( $in, (int) $id );
		if ( is_wp_error( $q ) || ! $q ) {
			return $q;
		}
		return self::apply( (int) $q['id'], $extras );
	}

	/**
	 * Writes the extras into a stored question's settings (only those that
	 * the engine's cleaner dropped or changed).
	 *
	 * @param int   $id     Question.
	 * @param array $extras Clean extras.
	 * @return array|null The question.
	 */
	public static function apply( $id, array $extras ) {
		$q = Question::get( $id );
		if ( ! $q || ! $extras ) {
			return $q;
		}
		$s    = $q['settings'];
		$diff = false;
		foreach ( $extras as $k => $v ) {
			if ( ! array_key_exists( $k, $s ) || $s[ $k ] !== $v ) {
				$s[ $k ] = $v;
				$diff    = true;
			}
		}
		if ( ! $diff ) {
			return $q;
		}
		global $wpdb;
		$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- the plugin's own questions table; one column.
			Installer::table( 'questions' ),
			array( 'settings' => wp_json_encode( $s ) ),
			array( 'id' => (int) $id ),
			array( '%s' ),
			array( '%d' )
		);
		$q['settings'] = $s;
		self::forget( (int) $id );
		return $q;
	}

	/**
	 * Drops one question from the model's in-request cache after the direct
	 * write above, so a later read in the same request sees the extras.
	 *
	 * @param int $id Question.
	 */
	private static function forget( $id ) {
		Question::forget( $id );
	}

	/** Extras of a stored question, with defaults. */
	public static function of( array $q ) {
		$out = array();
		foreach ( self::defaults() as $k => $d ) {
			$out[ $k ] = isset( $q['settings'][ $k ] ) ? $q['settings'][ $k ] : $d;
		}
		return $out;
	}

	/**
	 * Tag names as the questions table keeps them ("a, b"), every tag made
	 * in the managed list when new.
	 *
	 * @param string|array $tags Names, comma separated or a list.
	 * @return string
	 */
	public static function tags_text( $tags ) {
		$names = is_array( $tags ) ? $tags : explode( ',', (string) $tags );
		$out   = array();
		foreach ( $names as $n ) {
			$n = trim( sanitize_text_field( is_scalar( $n ) ? (string) $n : '' ) );
			if ( '' === $n || isset( $out[ strtolower( $n ) ] ) ) {
				continue;
			}
			$out[ strtolower( $n ) ] = mb_substr( $n, 0, 60 );
			if ( count( $out ) >= 20 ) {
				break;
			}
		}
		foreach ( $out as $n ) {
			Tag::ensure( $n );
		}
		return implode( ', ', array_values( $out ) );
	}
}
