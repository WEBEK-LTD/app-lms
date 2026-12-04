<?php
/**
 * The 16 question types: how each is stored, what the player receives
 * (never the correct answers) and how a response is graded.
 *
 * A question array: { id, type, title, content, answers[], settings{}, points }.
 * A grade: { score, max, correct (true|false|null), pending (manual review) }.
 *
 * @package YallaExams
 */

namespace YallaExams\Grading;

use YallaExams\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Question_Types {

	/** Type => [label, icon, scored, manual]. */
	public static function all() {
		return array(
			'single'        => array( __( 'Single choice', 'yalla-exams' ), 'circle-dot', true, false ),
			'multiple'      => array( __( 'Multiple', 'yalla-exams' ), 'list-checks', true, false ),
			'true_false'    => array( __( 'True / False', 'yalla-exams' ), 'toggle-left', true, false ),
			'dropdown'      => array( __( 'Dropdown', 'yalla-exams' ), 'chevron-down', true, false ),
			'short_text'    => array( __( 'Short text', 'yalla-exams' ), 'text-cursor-input', true, false ),
			'long_text'     => array( __( 'Long text', 'yalla-exams' ), 'align-left', true, false ),
			'number'        => array( __( 'Number', 'yalla-exams' ), 'hash', true, false ),
			'date'          => array( __( 'Date', 'yalla-exams' ), 'calendar', true, false ),
			'fill_blanks'   => array( __( 'Fill blanks', 'yalla-exams' ), 'type', true, false ),
			'fill_dropdown' => array( __( 'Dropdown blanks', 'yalla-exams' ), 'list', true, false ),
			'matching'      => array( __( 'Matching', 'yalla-exams' ), 'arrow-left-right', true, false ),
			'ordering'      => array( __( 'Ranking', 'yalla-exams' ), 'arrow-up-down', true, false ),
			'file_upload'   => array( __( 'File upload', 'yalla-exams' ), 'file-up', true, true ),
			'essay'         => array( __( 'Essay', 'yalla-exams' ), 'notebook-pen', true, true ),
			'rating'        => array( __( 'Rating scale', 'yalla-exams' ), 'sliders-horizontal', false, false ),
			'info'          => array( __( 'Info banner', 'yalla-exams' ), 'megaphone', false, false ),
		);
	}

	public static function exists( $type ) {
		return isset( self::all()[ $type ] );
	}

	public static function label( $q ) {
		if ( in_array( $q['type'], array( 'single', 'multiple' ), true ) && 'images' === ( $q['settings']['layout'] ?? '' ) ) {
			return __( 'Image choice', 'yalla-exams' );
		}
		$all = self::all();
		return isset( $all[ $q['type'] ] ) ? $all[ $q['type'] ][0] : $q['type'];
	}

	/** Does it count towards the score? */
	public static function scored( $q ) {
		$all = self::all();
		return ! empty( $all[ $q['type'] ][2] ) && empty( $q['settings']['no_score'] );
	}

	/** Answered by people, graded by people? */
	public static function manual( $q ) {
		if ( 'long_text' === $q['type'] ) {
			return empty( $q['settings']['accepted'] );
		}
		$all = self::all();
		return ! empty( $all[ $q['type'] ][3] );
	}

	/* ----------------------------------------------------------- defaults */

	public static function default_settings() {
		return array(
			'hint'           => '',
			'explanation'    => '',
			'right_msg'      => '',
			'wrong_msg'      => '',
			'required'       => false,
			'shuffle'        => false,
			'partial'        => true,
			'no_score'       => false,
			'student_note'   => false,
			'layout'         => 'list',   // list | grid | images (choice types).
			'image'          => 0,        // Question image (attachment id).
			// Type specific.
			'min_select'     => 0,
			'max_select'     => 0,
			'accepted'       => array(),  // short_text / long_text accepted answers.
			'case_sensitive' => false,
			'max_length'     => 0,
			'length_unit'    => 'chars',  // chars | words.
			'min_words'      => 0,
			'correct'        => '',       // For true/false, number and date questions.
			'tolerance'      => 0,
			'min'            => '',
			'max'            => '',
			'blanks'         => array(),  // fill_blanks / fill_dropdown.
			'distractors'    => array(),  // matching: extra right-side options.
			'file_types'     => array( 'pdf', 'jpg', 'png' ),
			'max_mb'         => 10,
			'scale'          => 5,
			'scale_low'      => '',
			'scale_high'     => '',
			'scale_style'    => 'stars',  // stars | numbers | faces | hearts.
			// Extras the builder sets on any question.
			'placeholder'    => '',       // Hint inside the answer box (text, number, date, blanks).
			'error_msg'      => '',       // Message when a required question is left empty (or a number box holds no number).
			'note'           => '',       // Note under the question (formatted text).
			'bg_image'       => 0,        // Background image of the question (attachment id).
			'hide_text'      => false,    // Show the question without its text.
			'counter'        => false,    // Live word or letter count on text answers.
			'use_html'       => false,    // Answers keep their formatting (with Settings › Allow HTML in answers).
		);
	}

	/* -------------------------------------------------------- sanitizing */

	/**
	 * Cleans a question coming from the builder.
	 *
	 * @return array|\WP_Error
	 */
	public static function sanitize( array $in ) {
		$type = isset( $in['type'] ) ? (string) $in['type'] : '';
		if ( ! self::exists( $type ) ) {
			return new \WP_Error( 'type', __( 'Choose a question type.', 'yalla-exams' ) );
		}
		$content = isset( $in['content'] ) ? wp_kses_post( (string) $in['content'] ) : '';
		$title   = isset( $in['title'] ) ? sanitize_text_field( (string) $in['title'] ) : '';
		if ( '' === $title ) {
			$title = wp_trim_words( wp_strip_all_tags( $content ), 14, '…' );
		}
		if ( '' === trim( wp_strip_all_tags( $content ) ) && 'info' !== $type ) {
			return new \WP_Error( 'content', __( 'Write the question.', 'yalla-exams' ), array( 'field' => 'content' ) );
		}
		$s   = array_merge( self::default_settings(), isset( $in['settings'] ) && is_array( $in['settings'] ) ? $in['settings'] : array() );
		$out = array(
			'type'        => $type,
			'title'       => mb_substr( $title, 0, 250 ),
			'content'     => $content,
			'points'      => max( 0, round( (float) ( $in['points'] ?? 1 ), 2 ) ),
			// Settings › Default question category when none is given.
			'category_id' => array_key_exists( 'category_id', $in ) ? absint( $in['category_id'] ) : absint( function_exists( 'yalla_exams' ) ? Settings::get( 'default_question_category', 0 ) : 0 ),
			'tags'        => sanitize_text_field( (string) ( $in['tags'] ?? '' ) ),
			'status'      => 'draft' === ( $in['status'] ?? '' ) ? 'draft' : 'publish',
			'answers'     => array(),
			'settings'    => array(),
		);
		// Common settings.
		// Plain text: the builder edits them in plain boxes, the player and review show them escaped.
		foreach ( array( 'hint', 'explanation', 'right_msg', 'wrong_msg' ) as $k ) {
			$out['settings'][ $k ] = sanitize_textarea_field( (string) $s[ $k ] );
		}
		foreach ( array( 'required', 'shuffle', 'partial', 'no_score', 'student_note', 'case_sensitive', 'hide_text', 'counter', 'use_html' ) as $k ) {
			$out['settings'][ $k ] = ! empty( $s[ $k ] ) && 'false' !== $s[ $k ];
		}
		foreach ( array( 'placeholder', 'error_msg' ) as $k ) {
			$out['settings'][ $k ] = mb_substr( sanitize_text_field( is_scalar( $s[ $k ] ) ? (string) $s[ $k ] : '' ), 0, 250 );
		}
		$out['settings']['note']     = wp_kses_post( is_scalar( $s['note'] ) ? (string) $s['note'] : '' );
		$bg                          = absint( is_scalar( $s['bg_image'] ) ? $s['bg_image'] : 0 );
		$out['settings']['bg_image'] = $bg && wp_attachment_is_image( $bg ) ? $bg : 0;
		$out['settings']['layout']   = in_array( $s['layout'], array( 'list', 'grid', 'images' ), true ) ? $s['layout'] : 'list';
		$out['settings']['image']    = absint( $s['image'] );

		$answers = isset( $in['answers'] ) && is_array( $in['answers'] ) ? array_values( $in['answers'] ) : array();
		$ids     = array();
		$html    = (bool) Settings::enabled( 'allow_html_in_answers' );
		// The question's own "Answers may use HTML": the post-content rules (no scripts, no handlers).
		$rich    = $html && $out['settings']['use_html'];
		$kws     = max( 0, min( 26, (int) Settings::get( 'personality_keywords', 0 ) ) );
		$clean_a = function ( $a, $i ) use ( &$ids, $html, $rich, $kws ) {
			$id         = isset( $a['id'] ) && preg_match( '/^[a-z0-9]{1,12}$/', (string) $a['id'] ) && ! isset( $ids[ $a['id'] ] ) ? (string) $a['id'] : 'a' . $i . wp_generate_password( 4, false, false );
			$id         = strtolower( $id );
			$ids[ $id ] = true;
			$text       = (string) ( $a['text'] ?? '' );
			// Settings › Allow HTML in answers: a few formatting tags, or plain text.
			$text = $rich ? wp_kses_post( $text ) : ( $html ? wp_kses(
				$text,
				array(
					'b'      => array(),
					'strong' => array(),
					'em'     => array(),
					'i'      => array(),
					'u'      => array(),
					'sup'    => array(),
					'sub'    => array(),
					'code'   => array(),
					'br'     => array(),
				)
			) : wp_strip_all_tags( $text ) );
			return array(
				'id'      => $id,
				'text'    => $text,
				'image'   => absint( $a['image'] ?? 0 ),
				'correct' => ! empty( $a['correct'] ),
				'points'  => isset( $a['points'] ) && '' !== $a['points'] ? round( (float) $a['points'], 2 ) : null,
				'keyword' => Exam_Math::keyword( $a['keyword'] ?? '', $kws ),
			);
		};

		switch ( $type ) {
			case 'single':
			case 'multiple':
			case 'dropdown':
				foreach ( $answers as $i => $a ) {
					$a = $clean_a( $a, $i );
					if ( '' !== trim( wp_strip_all_tags( $a['text'] ) ) || $a['image'] ) {
						$out['answers'][] = $a;
					}
				}
				if ( count( $out['answers'] ) < 2 ) {
					return new \WP_Error( 'answers', __( 'Add at least two answers.', 'yalla-exams' ), array( 'field' => 'answers' ) );
				}
				$right = count( array_filter( wp_list_pluck( $out['answers'], 'correct' ) ) );
				if ( ! $right && ! $out['settings']['no_score'] ) {
					return new \WP_Error( 'correct', __( 'Tick the correct answer.', 'yalla-exams' ), array( 'field' => 'answers' ) );
				}
				if ( 'multiple' !== $type && $right > 1 ) {
					return new \WP_Error( 'correct', __( 'Only one answer can be correct here. Use “Multiple” for more.', 'yalla-exams' ), array( 'field' => 'answers' ) );
				}
				if ( 'multiple' === $type ) {
					$out['settings']['min_select'] = max( 0, (int) $s['min_select'] );
					$out['settings']['max_select'] = max( 0, (int) $s['max_select'] );
				}
				break;

			case 'true_false':
				$out['settings']['correct'] = in_array( $s['correct'], array( 'true', 'false' ), true ) ? $s['correct'] : 'true';
				break;

			case 'short_text':
			case 'long_text':
				$acc = array_values( array_filter( array_map( 'trim', array_map( 'sanitize_text_field', (array) $s['accepted'] ) ), 'strlen' ) );
				if ( 'short_text' === $type && ! $acc && ! $out['settings']['no_score'] ) {
					return new \WP_Error( 'accepted', __( 'Add at least one accepted answer.', 'yalla-exams' ), array( 'field' => 'accepted' ) );
				}
				$out['settings']['accepted']    = $acc;
				$out['settings']['max_length']  = max( 0, (int) $s['max_length'] );
				$out['settings']['length_unit'] = 'words' === $s['length_unit'] ? 'words' : 'chars';
				break;

			case 'number':
				if ( ! is_numeric( $s['correct'] ) && ! $out['settings']['no_score'] ) {
					return new \WP_Error( 'correct', __( 'Enter the correct number.', 'yalla-exams' ), array( 'field' => 'correct' ) );
				}
				$out['settings']['correct']   = is_numeric( $s['correct'] ) ? (float) $s['correct'] : '';
				$out['settings']['tolerance'] = abs( (float) $s['tolerance'] );
				$out['settings']['min']       = is_numeric( $s['min'] ) ? (float) $s['min'] : '';
				$out['settings']['max']       = is_numeric( $s['max'] ) ? (float) $s['max'] : '';
				break;

			case 'date':
				$d = preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $s['correct'] ) ? (string) $s['correct'] : '';
				if ( ! $d && ! $out['settings']['no_score'] ) {
					return new \WP_Error( 'correct', __( 'Pick the correct date.', 'yalla-exams' ), array( 'field' => 'correct' ) );
				}
				$out['settings']['correct'] = $d;
				break;

			case 'fill_blanks':
			case 'fill_dropdown':
				preg_match_all( '/\{blank_(\d+)\}/', $content, $m );
				if ( ! $m[1] ) {
					return new \WP_Error( 'blanks', __( 'Mark each blank in the question as {blank_1}, {blank_2}…', 'yalla-exams' ), array( 'field' => 'content' ) );
				}
				$blanks = array();
				foreach ( array_unique( $m[1] ) as $n ) {
					$key = 'blank_' . (int) $n;
					$b   = isset( $s['blanks'][ $key ] ) && is_array( $s['blanks'][ $key ] ) ? $s['blanks'][ $key ] : array();
					$acc = array_values( array_filter( array_map( 'trim', array_map( 'sanitize_text_field', (array) ( $b['answers'] ?? array() ) ) ), 'strlen' ) );
					if ( ! $acc ) {
						/* translators: %s: blank name */
						return new \WP_Error( 'blanks', sprintf( __( 'Give {%s} its correct answer.', 'yalla-exams' ), $key ), array( 'field' => 'blanks' ) );
					}
					$entry = array(
						'answers'     => 'fill_dropdown' === $type ? array( $acc[0] ) : $acc,
						'points'      => isset( $b['points'] ) && '' !== $b['points'] ? max( 0, (float) $b['points'] ) : null,
						'placeholder' => sanitize_text_field( (string) ( $b['placeholder'] ?? '' ) ),
					);
					if ( 'fill_dropdown' === $type ) {
						$entry['options'] = array_values( array_unique( array_filter( array_map( 'trim', array_map( 'sanitize_text_field', array_merge( array( $acc[0] ), (array) ( $b['options'] ?? array() ) ) ) ), 'strlen' ) ) );
						if ( count( $entry['options'] ) < 2 ) {
							/* translators: %s: blank name */
							return new \WP_Error( 'blanks', sprintf( __( 'Give {%s} at least one wrong option.', 'yalla-exams' ), $key ), array( 'field' => 'blanks' ) );
						}
					}
					$blanks[ $key ] = $entry;
				}
				$out['settings']['blanks'] = $blanks;
				break;

			case 'matching':
				foreach ( $answers as $i => $a ) {
					$c     = $clean_a( $a, $i );
					$left  = $rich ? wp_kses_post( (string) ( $a['left'] ?? '' ) ) : sanitize_text_field( (string) ( $a['left'] ?? '' ) );
					$right = sanitize_text_field( (string) ( $a['right'] ?? '' ) );
					if ( '' === $left && ! absint( $a['left_image'] ?? 0 ) ) {
						continue;
					}
					$out['answers'][] = array(
						'id'          => $c['id'],
						'left'        => $left,
						'left_image'  => absint( $a['left_image'] ?? 0 ),
						'right'       => $right,
						'right_image' => absint( $a['right_image'] ?? 0 ),
					);
				}
				if ( count( $out['answers'] ) < 2 ) {
					return new \WP_Error( 'answers', __( 'Add at least two pairs.', 'yalla-exams' ), array( 'field' => 'answers' ) );
				}
				$out['settings']['distractors'] = array_values( array_filter( array_map( 'sanitize_text_field', (array) $s['distractors'] ), 'strlen' ) );
				break;

			case 'ordering':
				foreach ( $answers as $i => $a ) {
					$a = $clean_a( $a, $i );
					if ( '' !== trim( wp_strip_all_tags( $a['text'] ) ) || $a['image'] ) {
						unset( $a['correct'], $a['points'], $a['keyword'] );
						$out['answers'][] = $a;
					}
				}
				if ( count( $out['answers'] ) < 2 ) {
					return new \WP_Error( 'answers', __( 'Add at least two items, in the correct order.', 'yalla-exams' ), array( 'field' => 'answers' ) );
				}
				break;

			case 'file_upload':
				$types                         = array_values( array_intersect( array_map( 'strtolower', (array) $s['file_types'] ), array( 'pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'zip', 'mp3', 'mp4', 'xlsx', 'pptx' ) ) );
				$out['settings']['file_types'] = $types ? $types : array( 'pdf' );
				$out['settings']['max_mb']     = max( 1, min( 100, (int) $s['max_mb'] ) );
				break;

			case 'essay':
				$out['settings']['min_words']   = max( 0, (int) $s['min_words'] );
				$out['settings']['max_length']  = max( 0, (int) $s['max_length'] );
				$out['settings']['length_unit'] = 'words';
				break;

			case 'rating':
				$out['settings']['scale']       = in_array( (int) $s['scale'], array( 3, 5, 7, 10 ), true ) ? (int) $s['scale'] : 5;
				$out['settings']['scale_low']   = sanitize_text_field( (string) $s['scale_low'] );
				$out['settings']['scale_high']  = sanitize_text_field( (string) $s['scale_high'] );
				$style                          = 'emoji' === $s['scale_style'] ? 'faces' : $s['scale_style']; // Older saves.
				$out['settings']['scale_style'] = in_array( $style, array( 'stars', 'numbers', 'faces', 'hearts' ), true ) ? $style : 'stars';
				$out['settings']['no_score']    = true;
				$out['points']                  = 0;
				break;

			case 'info':
				$out['settings']['no_score'] = true;
				$out['points']               = 0;
				break;
		}
		return $out;
	}

	/* ----------------------------------------------------- player payload */

	/**
	 * What the browser receives. No correct answers, no accepted lists.
	 *
	 * @param array  $q     Question.
	 * @param string $order Shuffled answer ids for this attempt ('' = stored order).
	 */
	public static function for_player( array $q, $order = '' ) {
		$s       = $q['settings'];
		$img     = function ( $id, $size = 'large' ) {
			return $id ? (string) wp_get_attachment_image_url( (int) $id, $size ) : '';
		};
		$out     = array(
			'id'       => (int) $q['id'],
			'type'     => $q['type'],
			'label'    => self::label( $q ),
			'content'  => 'fill_blanks' === $q['type'] || 'fill_dropdown' === $q['type'] ? self::blanks_html( $q ) : apply_filters( 'yalla_exams_question_content', $q['content'], $q ),
			'image'    => $img( $s['image'] ),
			'points'   => self::scored( $q ) ? (float) $q['points'] : 0,
			'required' => ! empty( $s['required'] ),
			'hint'     => (string) $s['hint'],
			'note'     => ! empty( $s['student_note'] ),
			'layout'   => $s['layout'],
			// Builder extras.
			'ph'       => (string) ( $s['placeholder'] ?? '' ),
			'empty'    => (string) ( $s['error_msg'] ?? '' ),
			'qnote'    => wp_kses_post( (string) ( $s['note'] ?? '' ) ),
			'bg'       => $img( (int) ( $s['bg_image'] ?? 0 ), 'large' ),
			'hide'     => ! empty( $s['hide_text'] ) && 'info' !== $q['type'],
			'counter'  => ! empty( $s['counter'] ),
		);
		$answers = $q['answers'];
		if ( $order ) {
			$pos = array_flip( explode( ',', $order ) );
			usort(
				$answers,
				function ( $a, $b ) use ( $pos ) {
					return ( $pos[ $a['id'] ] ?? 99 ) - ( $pos[ $b['id'] ] ?? 99 );
				}
			);
		}
		switch ( $q['type'] ) {
			case 'single':
			case 'multiple':
			case 'dropdown':
				$out['answers'] = array_map(
					function ( $a ) use ( $img ) {
						return array(
							'id'    => $a['id'],
							'text'  => $a['text'],
							'image' => $img( $a['image'], 'medium_large' ),
						);
					},
					$answers
				);
				if ( 'multiple' === $q['type'] ) {
					$out['min'] = (int) $s['min_select'];
					$out['max'] = (int) $s['max_select'];
				}
				break;
			case 'short_text':
			case 'long_text':
			case 'essay':
				$out['max_length']  = (int) $s['max_length'];
				$out['length_unit'] = $s['length_unit'];
				$out['min_words']   = (int) ( $s['min_words'] ?? 0 );
				break;
			case 'number':
				$out['min'] = $s['min'];
				$out['max'] = $s['max'];
				break;
			case 'matching':
				$out['left'] = array_map(
					function ( $a ) use ( $img ) {
						return array(
							'id'    => $a['id'],
							'text'  => $a['left'],
							'image' => $img( $a['left_image'], 'medium' ),
						);
					},
					$q['answers']
				);
				$right       = array_map(
					function ( $a ) use ( $img ) {
						return array(
							'id'    => $a['id'],
							'text'  => $a['right'],
							'image' => $img( $a['right_image'], 'medium' ),
						);
					},
					$q['answers']
				);
				foreach ( (array) $s['distractors'] as $i => $d ) {
					$right[] = array(
						'id'    => 'd' . $i,
						'text'  => $d,
						'image' => '',
					);
				}
				// Right side is always shuffled, seeded by the attempt order.
				$seed = $order ? crc32( $order ) : crc32( (string) $q['id'] );
				usort(
					$right,
					function ( $a, $b ) use ( $seed ) {
						return crc32( $seed . $a['id'] ) - crc32( $seed . $b['id'] );
					}
				);
				$out['right'] = $right;
				break;
			case 'ordering':
				// Never in the correct order.
				$items = array_map(
					function ( $a ) use ( $img ) {
						return array(
							'id'    => $a['id'],
							'text'  => $a['text'],
							'image' => $img( $a['image'], 'medium' ),
						);
					},
					$q['answers']
				);
				$seed  = $order ? crc32( $order ) : crc32( (string) $q['id'] );
				usort(
					$items,
					function ( $a, $b ) use ( $seed ) {
						return crc32( $seed . $a['id'] ) - crc32( $seed . $b['id'] );
					}
				);
				if ( wp_list_pluck( $items, 'id' ) === wp_list_pluck( $q['answers'], 'id' ) ) {
					$items = array_reverse( $items );
				}
				$out['items'] = $items;
				break;
			case 'fill_dropdown':
				$opts = array();
				foreach ( $s['blanks'] as $k => $b ) {
					$o = $b['options'];
					sort( $o, SORT_NATURAL | SORT_FLAG_CASE );
					$opts[ $k ] = $o;
				}
				$out['options'] = $opts;
				break;
			case 'file_upload':
				$out['file_types'] = $s['file_types'];
				$out['max_mb']     = min( (int) $s['max_mb'], max( 1, (int) floor( wp_max_upload_size() / MB_IN_BYTES ) ) ); // What the server accepts.
				break;
			case 'rating':
				$out['scale'] = (int) $s['scale'];
				$out['low']   = $s['scale_low'];
				$out['high']  = $s['scale_high'];
				$out['style'] = 'emoji' === $s['scale_style'] ? 'faces' : $s['scale_style'];
				break;
		}
		return $out;
	}

	/** Question HTML with blanks turned into placeholders the player fills. */
	private static function blanks_html( array $q ) {
		return preg_replace_callback(
			'/\{(blank_\d+)\}/',
			function ( $m ) use ( $q ) {
				$b = $q['settings']['blanks'][ $m[1] ] ?? array();
				return '<span class="yx-blank" data-blank="' . esc_attr( $m[1] ) . '" data-ph="' . esc_attr( $b['placeholder'] ?? '' ) . '"></span>';
			},
			$q['content']
		);
	}

	/* ------------------------------------------------------------- grading */

	private static function norm( $text, $case_sensitive ) {
		$t = trim( preg_replace( '/\s+/u', ' ', (string) $text ) );
		// Arabic: ignore harakat and unify common letter variants.
		$t = preg_replace( '/[\x{064B}-\x{065F}\x{0670}]/u', '', $t );
		$t = strtr(
			$t,
			array(
				'أ' => 'ا',
				'إ' => 'ا',
				'آ' => 'ا',
				'ى' => 'ي',
				'ة' => 'ه',
			)
		);
		return $case_sensitive ? $t : mb_strtolower( $t );
	}

	/**
	 * Grades one response.
	 *
	 * @param array $q        Question.
	 * @param mixed $value    The student's response.
	 * @param array $exam     Exam settings (negative marking).
	 * @return array{score:float,max:float,correct:?bool,pending:bool,answered:bool}
	 */
	public static function grade( array $q, $value, array $exam = array() ) {
		$s        = $q['settings'];
		$max      = self::scored( $q ) ? (float) $q['points'] : 0.0;
		$answered = self::answered( $q, $value );
		$res      = array(
			'score'    => 0.0,
			'max'      => $max,
			'correct'  => null,
			'pending'  => false,
			'answered' => $answered,
		);
		if ( ! self::scored( $q ) ) {
			return $res;
		}
		if ( ! $answered ) {
			$res['correct'] = false;
			return $res;
		}
		if ( self::manual( $q ) ) {
			$res['pending'] = true;
			return $res;
		}
		$ratio = 0.0;
		switch ( $q['type'] ) {
			case 'single':
			case 'dropdown':
				foreach ( $q['answers'] as $a ) {
					if ( $a['id'] === (string) $value ) {
						$ratio = $a['correct'] ? 1.0 : 0.0;
						if ( null !== $a['points'] ) {
							// Custom points per answer (can be negative).
							$res['score']   = max( -$max, min( $max, (float) $a['points'] ) );
							$res['correct'] = $a['correct'];
							return $res;
						}
					}
				}
				break;

			case 'multiple':
				$picked = array_map( 'strval', (array) $value );
				// Fewer or more choices than the question allows: no points.
				if ( ( (int) $s['min_select'] && count( $picked ) < (int) $s['min_select'] ) || ( (int) $s['max_select'] && count( $picked ) > (int) $s['max_select'] ) ) {
					break;
				}
				$right  = array_values(
					wp_list_pluck(
						array_filter(
							$q['answers'],
							function ( $a ) {
								return $a['correct'];
							}
						),
						'id'
					)
				);
				$custom = array_filter(
					wp_list_pluck( $q['answers'], 'points' ),
					function ( $p ) {
						return null !== $p;
					}
				);
				if ( $custom ) {
					// Sum of the points of the picked answers, capped at the question's points.
					$sum = 0;
					foreach ( $q['answers'] as $a ) {
						if ( in_array( $a['id'], $picked, true ) ) {
							$sum += null !== $a['points'] ? (float) $a['points'] : ( $a['correct'] ? $max / max( 1, count( $right ) ) : 0 );
						}
					}
					$res['score']   = round( max( 0, min( $max, $sum ) ), 2 );
					$res['correct'] = $res['score'] >= $max;
					return $res;
				}
				$hit   = count( array_intersect( $picked, $right ) );
				$wrong = count( array_diff( $picked, $right ) );
				// Results › Strict checkbox scoring: all or nothing; otherwise the question's own partial-credit rule.
				$part = empty( $exam['strict_checkbox'] ) && ! empty( $s['partial'] );
				if ( ! $wrong && count( $right ) === $hit ) {
					$ratio = 1.0;
				} elseif ( $part ) {
					$ratio = max( 0, ( $hit - $wrong ) / max( 1, count( $right ) ) );
				}
				break;

			case 'true_false':
				$ratio = (string) $value === (string) $s['correct'] ? 1.0 : 0.0;
				break;

			case 'short_text':
			case 'long_text':
				$given = self::norm( $value, ! empty( $s['case_sensitive'] ) );
				foreach ( (array) $s['accepted'] as $acc ) {
					if ( self::norm( $acc, ! empty( $s['case_sensitive'] ) ) === $given ) {
						$ratio = 1.0;
					}
				}
				break;

			case 'number':
				$ratio = is_numeric( $value ) && abs( (float) $value - (float) $s['correct'] ) <= (float) $s['tolerance'] + 1e-9 ? 1.0 : 0.0;
				break;

			case 'date':
				$ratio = (string) $value === (string) $s['correct'] ? 1.0 : 0.0;
				break;

			case 'fill_blanks':
			case 'fill_dropdown':
				$blanks = $s['blanks'];
				$custom = array_filter(
					wp_list_pluck( $blanks, 'points' ),
					function ( $p ) {
						return null !== $p;
					}
				);
				$total  = $custom ? array_sum(
					array_map(
						function ( $b ) {
							return (float) ( $b['points'] ?? 0 );
						},
						$blanks
					)
				) : count( $blanks );
				$got    = 0;
				foreach ( $blanks as $k => $b ) {
					$given = self::norm( $value[ $k ] ?? '', ! empty( $s['case_sensitive'] ) );
					foreach ( $b['answers'] as $acc ) {
						if ( '' !== $given && self::norm( $acc, ! empty( $s['case_sensitive'] ) ) === $given ) {
							$got += $custom ? (float) ( $b['points'] ?? 0 ) : 1;
							break;
						}
					}
				}
				$ratio = $total > 0 ? $got / $total : 0;
				if ( empty( $s['partial'] ) && $ratio < 1 ) {
					$ratio = 0;
				}
				break;

			case 'matching':
				$pairs = (array) $value;
				$good  = 0;
				foreach ( $q['answers'] as $a ) {
					if ( isset( $pairs[ $a['id'] ] ) && (string) $pairs[ $a['id'] ] === $a['id'] ) {
						++$good;
					}
				}
				$ratio = $good / max( 1, count( $q['answers'] ) );
				if ( empty( $s['partial'] ) && $ratio < 1 ) {
					$ratio = 0;
				}
				break;

			case 'ordering':
				$given = array_values( array_map( 'strval', (array) $value ) );
				$right = wp_list_pluck( $q['answers'], 'id' );
				$good  = 0;
				foreach ( $right as $i => $id ) {
					if ( isset( $given[ $i ] ) && $given[ $i ] === $id ) {
						++$good;
					}
				}
				$ratio = $good / max( 1, count( $right ) );
				if ( empty( $s['partial'] ) && $ratio < 1 ) {
					$ratio = 0;
				}
				break;
		}
		$res['score']   = round( $max * $ratio, 2 );
		$res['correct'] = $ratio >= 0.9999;
		// Negative marking: wrong answers lose a share of the question's points.
		// Results › Negative points: a fixed deduction, else a share of the question's points.
		if ( ! $res['correct'] && $ratio <= 0 && ! empty( $exam['negative_points'] ) && (float) $exam['negative_points'] > 0 ) {
			$res['score'] = -round( (float) $exam['negative_points'], 2 );
		} elseif ( ! $res['correct'] && $ratio <= 0 && ! empty( $exam['negative'] ) ) {
			$res['score'] = -round( $max * (float) $exam['negative'] / 100, 2 );
		}
		return $res;
	}

	/**
	 * Personality keywords of the answers a student picked (choice questions).
	 *
	 * @return string[]
	 */
	public static function keywords( array $q, $value ) {
		if ( ! in_array( $q['type'], array( 'single', 'multiple', 'dropdown' ), true ) || null === $value || (int) Settings::get( 'personality_keywords', 0 ) <= 0 ) {
			return array();
		}
		$picked = array_map( 'strval', (array) $value );
		$out    = array();
		foreach ( $q['answers'] as $a ) {
			if ( ! empty( $a['keyword'] ) && in_array( (string) $a['id'], $picked, true ) ) {
				$out[] = (string) $a['keyword'];
			}
		}
		return $out;
	}

	/** Has the student given a usable answer? */
	public static function answered( array $q, $value ) {
		switch ( $q['type'] ) {
			case 'info':
				return true;
			case 'multiple':
			case 'ordering':
				return is_array( $value ) && count( $value ) > 0;
			case 'matching':
			case 'fill_blanks':
			case 'fill_dropdown':
				return is_array( $value ) && count( array_filter( $value, 'strlen' ) ) > 0;
			case 'file_upload':
				return ! empty( $value ) && (int) $value > 0;
			default:
				return null !== $value && '' !== trim( (string) ( is_array( $value ) ? implode( '', $value ) : $value ) );
		}
	}

	/** Cleans a response coming from the player before it's stored. */
	public static function clean_response( array $q, $value ) {
		switch ( $q['type'] ) {
			case 'multiple':
			case 'ordering':
				return array_values( array_map( 'sanitize_key', array_filter( (array) $value, 'is_scalar' ) ) );
			case 'matching':
			case 'fill_blanks':
			case 'fill_dropdown':
				$out = array();
				foreach ( (array) $value as $k => $v ) {
					if ( is_scalar( $v ) ) {
						$out[ sanitize_key( $k ) ] = mb_substr( sanitize_text_field( (string) $v ), 0, 500 );
					}
				}
				return $out;
			case 'essay':
			case 'long_text':
				return mb_substr( sanitize_textarea_field( (string) $value ), 0, 20000 );
			case 'file_upload':
			case 'rating':
				return absint( $value );
			default:
				return is_scalar( $value ) ? mb_substr( sanitize_text_field( (string) $value ), 0, 1000 ) : '';
		}
	}

	/** Human text of the correct answer, for result review. */
	public static function correct_text( array $q ) {
		$s = $q['settings'];
		switch ( $q['type'] ) {
			case 'single':
			case 'multiple':
			case 'dropdown':
				return implode(
					', ',
					array_map(
						'wp_strip_all_tags',
						wp_list_pluck(
							array_filter(
								$q['answers'],
								function ( $a ) {
									return $a['correct'];
								}
							),
							'text'
						)
					)
				);
			case 'true_false':
				return 'true' === $s['correct'] ? __( 'True', 'yalla-exams' ) : __( 'False', 'yalla-exams' );
			case 'short_text':
			case 'long_text':
				return implode( ' / ', (array) $s['accepted'] );
			case 'number':
				return (string) ( $s['correct'] + 0 ) . ( $s['tolerance'] ? ' ± ' . ( $s['tolerance'] + 0 ) : '' );
			case 'date':
				return $s['correct'] ? wp_date( get_option( 'date_format' ), strtotime( $s['correct'] . ' 12:00 UTC' ) ) : '';
			case 'fill_blanks':
			case 'fill_dropdown':
				$out = array();
				foreach ( $s['blanks'] as $b ) {
					$out[] = $b['answers'][0];
				}
				return implode( ', ', $out );
			case 'matching':
				return implode(
					'; ',
					array_map(
						function ( $a ) {
							return wp_strip_all_tags( $a['left'] ) . ' → ' . $a['right'];
						},
						$q['answers']
					)
				);
			case 'ordering':
				return implode( ' → ', array_map( 'wp_strip_all_tags', wp_list_pluck( $q['answers'], 'text' ) ) );
		}
		return '';
	}

	/** Human text of a response, for result review and reports. */
	public static function response_text( array $q, $value ) {
		if ( ! self::answered( $q, $value ) ) {
			return '';
		}
		switch ( $q['type'] ) {
			case 'single':
			case 'dropdown':
			case 'multiple':
				$by = array();
				foreach ( $q['answers'] as $a ) {
					$by[ $a['id'] ] = wp_strip_all_tags( $a['text'] );
				}
				return implode(
					', ',
					array_map(
						function ( $id ) use ( $by ) {
							return $by[ $id ] ?? $id;
						},
						(array) $value
					)
				);
			case 'true_false':
				return 'true' === (string) $value ? __( 'True', 'yalla-exams' ) : __( 'False', 'yalla-exams' );
			case 'matching':
				$left  = array();
				$right = array();
				foreach ( $q['answers'] as $a ) {
					$left[ $a['id'] ]  = wp_strip_all_tags( $a['left'] );
					$right[ $a['id'] ] = $a['right'];
				}
				foreach ( (array) $q['settings']['distractors'] as $i => $d ) {
					$right[ 'd' . $i ] = $d;
				}
				$out = array();
				foreach ( (array) $value as $l => $r ) {
					$out[] = ( $left[ $l ] ?? $l ) . ' → ' . ( $right[ $r ] ?? $r );
				}
				return implode( '; ', $out );
			case 'ordering':
				$by = array();
				foreach ( $q['answers'] as $a ) {
					$by[ $a['id'] ] = wp_strip_all_tags( $a['text'] );
				}
				return implode(
					' → ',
					array_map(
						function ( $id ) use ( $by ) {
							return $by[ $id ] ?? $id;
						},
						(array) $value
					)
				);
			case 'fill_blanks':
			case 'fill_dropdown':
				return implode( ', ', array_map( 'strval', (array) $value ) );
			case 'file_upload':
				return get_the_title( (int) $value );
			case 'date':
				return wp_date( get_option( 'date_format' ), strtotime( $value . ' 12:00 UTC' ) );
		}
		return is_array( $value ) ? implode( ', ', $value ) : (string) $value;
	}
}
