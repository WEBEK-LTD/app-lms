<?php
/**
 * Question generator: writes draft questions from a topic or a text through
 * a text-generation service the site owner sets up in Settings ›
 * Integrations (a chat-completions compatible address, a key kept on the
 * server, and the model name as the service calls it). Nothing is saved
 * until the author reviews the drafts and adds them to the bank.
 *
 * - POST yalla-exams/v1/builder/generate       { source: topic|text, topic, text, count, types[], difficulty, language, extras[] }
 *   → { questions: [ drafts ] }
 * - POST yalla-exams/v1/builder/generate/save  { questions: [ drafts ], category, tags, status, exam }
 *   → { saved: [ ids ], exam: payload? }
 *
 * The key never leaves the server and is never written to a log.
 *
 * Package WP2 (admin builder) owns this file.
 *
 * @package YallaExams\Generator
 */

namespace YallaExams\Generator;

use YallaExams\Admin\Builder_Rest;
use YallaExams\Admin\Question_Extras;
use YallaExams\Core\Access;
use YallaExams\Core\Hooks;
use YallaExams\Core\Rest;
use YallaExams\Core\Settings;
use YallaExams\Grading\Question_Types;
use YallaExams\Models\Exam;
use WP_Error;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

final class Generator {

	/** Types the generator writes. */
	const TYPES = array( 'single', 'multiple', 'true_false', 'short_text', 'fill_blanks', 'essay' );

	/** Longest source text (characters). */
	const MAX_TEXT = 24000;

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	public function routes() {
		register_rest_route(
			Rest::NS,
			'/builder/generate',
			array(
				'methods'             => 'POST',
				'permission_callback' => Rest::can( 'edit_yalla_exams' ),
				'callback'            => array( $this, 'generate' ),
			)
		);
		register_rest_route(
			Rest::NS,
			'/builder/generate/save',
			array(
				'methods'             => 'POST',
				'permission_callback' => Rest::can( 'edit_yalla_exams' ),
				'callback'            => array( $this, 'save' ),
			)
		);
	}

	/** The service is set up. */
	public static function ready() {
		return '' !== self::endpoint() && '' !== (string) Settings::get( 'generator_api_key', '' ) && '' !== trim( (string) Settings::get( 'generator_model', '' ) );
	}

	private static function endpoint() {
		$u = trim( (string) Settings::get( 'generator_endpoint', '' ) );
		return '' === $u ? '' : (string) esc_url_raw( $u, array( 'https', 'http' ) );
	}

	/* ------------------------------------------------------------- generate */

	public function generate( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		if ( ! self::ready() ) {
			return new WP_Error( 'generator_off', __( 'The question generator isn’t set up yet. An admin can add the service address, key and model in Exam settings › Integrations.', 'yalla-exams' ), array( 'status' => 400 ) );
		}
		$max    = max( 1, min( 50, (int) Settings::get( 'generator_max_questions', 10 ) ) );
		$count  = max( 1, min( $max, (int) $r->get_param( 'count' ) ) );
		$source = 'text' === $r->get_param( 'source' ) ? 'text' : 'topic';
		$topic  = mb_substr( sanitize_text_field( (string) $r->get_param( 'topic' ) ), 0, 500 );
		$text   = mb_substr( sanitize_textarea_field( (string) $r->get_param( 'text' ) ), 0, self::MAX_TEXT );
		if ( 'topic' === $source && '' === $topic ) {
			return new WP_Error(
				'topic',
				__( 'Write the topic of the questions.', 'yalla-exams' ),
				array(
					'status' => 400,
					'field'  => 'topic',
				)
			);
		}
		if ( 'text' === $source && mb_strlen( trim( $text ) ) < 40 ) {
			return new WP_Error(
				'text',
				__( 'Paste a longer text to write questions from.', 'yalla-exams' ),
				array(
					'status' => 400,
					'field'  => 'text',
				)
			);
		}
		$types = array_values( array_intersect( array_map( 'strval', (array) $r->get_param( 'types' ) ), self::TYPES ) );
		$types = $types ? $types : array( 'single' );
		$level = in_array( $r->get_param( 'difficulty' ), array( 'easy', 'medium', 'hard', 'mixed' ), true ) ? (string) $r->get_param( 'difficulty' ) : 'mixed';
		$lang  = mb_substr( sanitize_text_field( (string) $r->get_param( 'language' ) ), 0, 40 );
		$extra = array_values( array_intersect( array_map( 'strval', (array) $r->get_param( 'extras' ) ), array( 'explanation', 'hint', 'right_msg', 'wrong_msg' ) ) );

		$messages = array(
			array(
				'role'    => 'system',
				'content' => self::instructions(),
			),
			array(
				'role'    => 'user',
				'content' => self::request_text( $source, $topic, $text, $count, $types, $level, $lang, $extra ),
			),
		);
		$reply    = self::call( $messages );
		if ( is_wp_error( $reply ) ) {
			return $reply;
		}
		$list = self::parse( $reply );
		if ( ! $list ) {
			return new WP_Error( 'generator_reply', __( 'The service answered, but not with questions that could be read. Try again, or ask for fewer questions.', 'yalla-exams' ), array( 'status' => 502 ) );
		}
		$out = array();
		foreach ( $list as $item ) {
			$q = self::draft( $item, $types, $extra );
			if ( $q ) {
				$out[] = $q;
			}
			if ( count( $out ) >= $count ) {
				break;
			}
		}
		if ( ! $out ) {
			return new WP_Error( 'generator_reply', __( 'None of the questions written could be used. Try again with another topic or type.', 'yalla-exams' ), array( 'status' => 502 ) );
		}
		return array( 'questions' => $out );
	}

	/** What the service is told to do (no names of any service or maker). */
	private static function instructions() {
		return 'You write exam questions for teachers. Reply with JSON only, no prose and no code fences: {"questions":[...]}. '
			. 'Each question is an object with "type" and "question" (plain text). '
			. 'Types: "single" (one right answer) and "multiple" (one or more right answers) have "answers": [{"text": "...", "correct": true|false}] with 3 to 5 answers; '
			. '"true_false" has "correct": true|false; '
			. '"short_text" has "accepted": ["...", "..."] (short answers that count as right); '
			. '"fill_blanks" writes each blank in "question" as {blank_1}, {blank_2}… and has "blanks": {"blank_1": ["right answer", "other accepted spelling"]}; '
			. '"essay" has no answers. '
			. 'Optional fields: "explanation", "hint", "right_msg", "wrong_msg" (plain text), "points" (number). '
			. 'Questions must be correct, unambiguous, self-contained and different from each other.';
	}

	private static function request_text( $source, $topic, $text, $count, array $types, $level, $lang, array $extra ) {
		$out = sprintf( 'Write %d questions. Allowed types: %s. Difficulty: %s.', $count, implode( ', ', $types ), $level );
		if ( '' !== $lang ) {
			$out .= ' Write them in this language: ' . $lang . '.';
		}
		if ( $extra ) {
			$out .= ' Include for every question: ' . implode( ', ', $extra ) . '.';
		}
		if ( 'topic' === $source ) {
			$out .= "\nTopic: " . $topic;
		} else {
			$out .= "\nBase every question only on this text:\n\"\"\"\n" . $text . "\n\"\"\"";
			if ( '' !== $topic ) {
				$out .= "\nFocus: " . $topic;
			}
		}
		return $out;
	}

	/**
	 * Sends the request.
	 *
	 * @return string|WP_Error The reply's text.
	 */
	private static function call( array $messages ) {
		$res = wp_safe_remote_post(
			self::endpoint(),
			array(
				'timeout'     => 120,
				'redirection' => 0,
				'headers'     => array(
					'Content-Type'  => 'application/json',
					'Authorization' => 'Bearer ' . (string) Settings::get( 'generator_api_key', '' ),
				),
				'body'        => wp_json_encode(
					array(
						'model'       => trim( (string) Settings::get( 'generator_model', '' ) ),
						'messages'    => $messages,
						'temperature' => 0.4,
					)
				),
			)
		);
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'generator_http', __( 'The question generator couldn’t be reached. Check the service address in Settings › Integrations, then try again.', 'yalla-exams' ), array( 'status' => 502 ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $res );
		$body = json_decode( (string) wp_remote_retrieve_body( $res ), true );
		if ( 401 === $code || 403 === $code ) {
			return new WP_Error( 'generator_key', __( 'The service refused the key. Check the API key in Settings › Integrations.', 'yalla-exams' ), array( 'status' => 502 ) );
		}
		if ( 429 === $code ) {
			return new WP_Error( 'generator_busy', __( 'The service is busy or the plan’s limit was reached. Try again in a moment.', 'yalla-exams' ), array( 'status' => 502 ) );
		}
		if ( $code < 200 || $code >= 300 || ! is_array( $body ) ) {
			$msg = is_array( $body ) && isset( $body['error']['message'] ) && is_string( $body['error']['message'] ) ? sanitize_text_field( mb_substr( $body['error']['message'], 0, 300 ) ) : '';
			/* translators: 1: HTTP status 2: message from the service */
			return new WP_Error( 'generator_http', trim( sprintf( __( 'The service answered with an error (%1$d). %2$s', 'yalla-exams' ), $code, $msg ) ), array( 'status' => 502 ) );
		}
		$text = $body['choices'][0]['message']['content'] ?? ( $body['choices'][0]['text'] ?? ( $body['output_text'] ?? '' ) );
		if ( is_array( $text ) ) {
			$parts = array();
			foreach ( $text as $p ) {
				$parts[] = is_array( $p ) ? (string) ( $p['text'] ?? '' ) : (string) $p;
			}
			$text = implode( '', $parts );
		}
		return (string) $text;
	}

	/** The question objects inside a reply. */
	private static function parse( $text ) {
		$text = trim( (string) $text );
		$text = preg_replace( '/^```[a-z]*\s*|\s*```$/i', '', $text );
		$data = json_decode( $text, true );
		if ( ! is_array( $data ) ) {
			$a = strpos( $text, '{' );
			$b = strrpos( $text, '}' );
			if ( false !== $a && false !== $b && $b > $a ) {
				$data = json_decode( substr( $text, $a, $b - $a + 1 ), true );
			}
		}
		if ( ! is_array( $data ) ) {
			return array();
		}
		$list = isset( $data['questions'] ) && is_array( $data['questions'] ) ? $data['questions'] : ( array_keys( $data ) === range( 0, count( $data ) - 1 ) ? $data : array() );
		return array_values( array_filter( $list, 'is_array' ) );
	}

	/**
	 * A reply item as a question draft in our shape, or null.
	 *
	 * @param array $i     Item.
	 * @param array $types Allowed types.
	 * @param array $extra Extra texts asked for.
	 */
	private static function draft( array $i, array $types, array $extra ) {
		$type = (string) ( $i['type'] ?? 'single' );
		$type = in_array( $type, $types, true ) ? $type : ( in_array( $type, self::TYPES, true ) ? $type : '' );
		$text = trim( sanitize_textarea_field( (string) ( $i['question'] ?? ( $i['content'] ?? '' ) ) ) );
		if ( '' === $type || '' === $text ) {
			return null;
		}
		$q = array(
			'type'     => $type,
			'title'    => '',
			'content'  => wpautop( esc_html( $text ) ),
			'points'   => isset( $i['points'] ) && is_numeric( $i['points'] ) ? max( 0, min( 100, (float) $i['points'] ) ) : 1,
			'answers'  => array(),
			'settings' => array(),
		);
		// Only the extra texts the owner asked for are kept.
		foreach ( $extra as $k ) {
			if ( isset( $i[ $k ] ) && is_string( $i[ $k ] ) ) {
				$q['settings'][ $k ] = sanitize_textarea_field( $i[ $k ] );
			}
		}
		switch ( $type ) {
			case 'single':
			case 'multiple':
				$right = 0;
				foreach ( array_slice( (array) ( $i['answers'] ?? array() ), 0, 8 ) as $a ) {
					$t = is_array( $a ) ? (string) ( $a['text'] ?? '' ) : (string) $a;
					$t = trim( sanitize_text_field( $t ) );
					if ( '' === $t ) {
						continue;
					}
					$c              = is_array( $a ) && ! empty( $a['correct'] ) && 'false' !== $a['correct'];
					$right         += $c ? 1 : 0;
					$q['answers'][] = array(
						'text'    => $t,
						'correct' => $c,
					);
				}
				if ( count( $q['answers'] ) < 2 || ! $right ) {
					return null;
				}
				if ( 'single' === $type && $right > 1 ) {
					$q['type'] = 'multiple';
				}
				break;
			case 'true_false':
				$c                        = $i['correct'] ?? true;
				$q['settings']['correct'] = ( false === $c || 'false' === strtolower( (string) $c ) || '0' === (string) $c ) ? 'false' : 'true';
				break;
			case 'short_text':
				$acc = array_values( array_filter( array_map( 'trim', array_map( 'sanitize_text_field', array_map( 'strval', (array) ( $i['accepted'] ?? ( $i['answers'] ?? array() ) ) ) ) ), 'strlen' ) );
				if ( ! $acc ) {
					return null;
				}
				$q['settings']['accepted'] = array_slice( $acc, 0, 10 );
				break;
			case 'fill_blanks':
				preg_match_all( '/\{blank_(\d+)\}/', $text, $m );
				if ( ! $m[1] ) {
					return null;
				}
				$blanks = array();
				foreach ( array_unique( $m[1] ) as $n ) {
					$k   = 'blank_' . (int) $n;
					$acc = array_values( array_filter( array_map( 'trim', array_map( 'sanitize_text_field', array_map( 'strval', (array) ( $i['blanks'][ $k ] ?? array() ) ) ) ), 'strlen' ) );
					if ( ! $acc ) {
						return null;
					}
					$blanks[ $k ] = array( 'answers' => $acc );
				}
				$q['settings']['blanks'] = $blanks;
				break;
			case 'essay':
				break;
		}
		$test = Question_Types::sanitize( $q );
		return is_wp_error( $test ) ? null : $q;
	}

	/* ----------------------------------------------------------------- save */

	public function save( WP_REST_Request $r ) {
		$ok = Rest::writable();
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$exam = (int) $r->get_param( 'exam' );
		if ( $exam && ( Exam::TYPE !== get_post_type( $exam ) || ! Access::can_manage( $exam ) ) ) {
			return Rest::denied();
		}
		$cat    = absint( $r->get_param( 'category' ) );
		$tags   = (string) $r->get_param( 'tags' );
		$status = 'draft' === $r->get_param( 'status' ) ? 'draft' : 'publish';
		$saved  = array();
		$errors = array();
		foreach ( array_slice( (array) $r->get_param( 'questions' ), 0, 50 ) as $n => $q ) {
			if ( ! is_array( $q ) ) {
				continue;
			}
			$q['category_id'] = $cat;
			$q['tags']        = $tags;
			$q['status']      = $status;
			$res              = Question_Extras::save( $q );
			if ( is_wp_error( $res ) || ! $res ) {
				/* translators: 1: number 2: problem */
				$errors[] = sprintf( __( 'Question %1$d: %2$s', 'yalla-exams' ), $n + 1, is_wp_error( $res ) ? $res->get_error_message() : '' );
				continue;
			}
			$saved[] = (int) $res['id'];
		}
		$out = array(
			'saved'  => $saved,
			'errors' => $errors,
		);
		if ( $exam && $saved ) {
			$items = Exam::items( $exam );
			foreach ( $saved as $id ) {
				$items[] = array( 'q' => $id );
			}
			Exam::save_items( $exam, $items );
			Access::flush_usage();
			Hooks::fire( 'saved', $exam );
			$out['exam'] = Builder_Rest::exam_payload( $exam );
		}
		return $out;
	}
}
