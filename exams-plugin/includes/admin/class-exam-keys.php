<?php
/**
 * Per-exam settings this package adds to the registry (filter
 * yalla_exams_exam_settings), and their cleaning when an exam is saved
 * (filter yalla_exams_save_settings).
 *
 * - generated_passwords: one-time passwords (Limitations › Password, with
 *   "Exam generate password" = generated_password): [ 'K7Q2M9XA', … ].
 *   The player (WP3) marks the used ones in its own storage.
 *
 * The conditional results ("conditions") belong to the player and grading
 * package (Player\Settings_Ext, Grading\Outcome::clean_conditions); the
 * builder only edits them in that format. rule_questions() gives the editor
 * the exam's questions and answers to point the rules at.
 *
 * Package WP2 (admin builder) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Admin;

use YallaExams\Models\Question;

defined( 'ABSPATH' ) || exit;

final class Exam_Keys {

	/**
	 * Adds this package's keys to the registry.
	 *
	 * @param array $fields key => field.
	 * @return array
	 */
	public static function fields( $fields ) {
		$fields['generated_passwords'] = array(
			'type'    => 'list',
			'default' => array(),
			'tab'     => 'limitations',
			'group'   => __( 'Access', 'yalla-exams' ),
			'label'   => __( 'One-time passwords', 'yalla-exams' ),
			'help'    => __( 'Each password opens the exam once.', 'yalla-exams' ),
			'show_if' => array( 'exam_generate_password' => 'generated_password' ),
			'owner'   => 'WP2',
		);
		return $fields;
	}

	/**
	 * Cleans this package's keys from what was sent.
	 *
	 * @param array|\WP_Error $s       Settings about to be saved.
	 * @param int             $exam_id Exam.
	 * @param array           $in      What was sent.
	 * @return array|\WP_Error
	 */
	public static function clean( $s, $exam_id, $in ) {
		if ( is_wp_error( $s ) || ! is_array( $in ) ) {
			return $s;
		}
		if ( array_key_exists( 'generated_passwords', $in ) ) {
			$s['generated_passwords'] = self::passwords( $in['generated_passwords'] );
		}
		// Read-aloud: a language code the owner typed (for example ur-PK), in the
		// shape the player reads, when it is not one of the listed languages.
		$voice = isset( $in['question_text_to_speech_voice'] ) && is_string( $in['question_text_to_speech_voice'] ) ? trim( $in['question_text_to_speech_voice'] ) : '';
		if ( '' !== $voice && ( ! isset( $s['question_text_to_speech_voice'] ) || $s['question_text_to_speech_voice'] !== $voice ) && preg_match( '/^[a-z]{2}(-[a-z]{2})?$/i', $voice ) ) {
			$s['question_text_to_speech_voice'] = $voice;
		}
		return $s;
	}

	/** One-time passwords: unique, 4–40 safe characters, at most 5000. */
	public static function passwords( $rows ) {
		$out = array();
		foreach ( (array) $rows as $p ) {
			$p = is_array( $p ) ? ( $p['code'] ?? '' ) : $p;
			$p = preg_replace( '/[^A-Za-z0-9_@#.-]/', '', (string) $p );
			if ( strlen( $p ) >= 4 && strlen( $p ) <= 40 ) {
				$out[ $p ] = true;
			}
			if ( count( $out ) >= 5000 ) {
				break;
			}
		}
		return array_keys( $out );
	}

	/**
	 * The questions a condition rule can point at: the exam's fixed questions
	 * with their answers (the builder's conditions editor).
	 *
	 * @param array $items The exam's question list.
	 * @return array
	 */
	public static function rule_questions( array $items ) {
		$ids = array();
		foreach ( $items as $it ) {
			if ( ! empty( $it['q'] ) ) {
				$ids[] = (int) $it['q'];
			}
		}
		$out = array();
		foreach ( Question::many( $ids ) as $q ) {
			if ( 'trash' === $q['status'] || 'info' === $q['type'] ) {
				continue;
			}
			$answers = array();
			foreach ( $q['answers'] as $a ) {
				if ( isset( $a['id'], $a['text'] ) ) {
					$answers[] = array(
						'id'   => (string) $a['id'],
						'text' => wp_strip_all_tags( (string) $a['text'] ),
					);
				}
			}
			$out[] = array(
				'id'      => (int) $q['id'],
				'type'    => $q['type'],
				'title'   => $q['title'],
				'answers' => $answers,
			);
		}
		return $out;
	}
}
