<?php
/**
 * The player's own additions to the settings registry: the choices of the
 * select settings it reads, the few settings the engine needed and the
 * registry didn't have, the columns of its list settings, the message
 * variables and what happens when an exam is saved (its post, its author).
 *
 * Package WP3 (player and grading) owns this file. It only changes keys whose
 * owner is WP3 or that it adds itself.
 *
 * @package YallaExams
 */

namespace YallaExams\Player;

use YallaExams\Core\Registry;
use YallaExams\Core\Settings;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Settings_Ext {

	/** Meta holding the post made for an exam (Settings › Create a post for the exam). */
	const POST_META = '_yl_exam_post';

	public function register() {
		add_filter( 'yalla_exams_exam_settings', array( __CLASS__, 'fields' ), 20 );
		add_filter( 'yalla_exams_save_settings', array( __CLASS__, 'on_save' ), 10, 3 );
		add_filter( 'yalla_exams_message_variables', array( Vars::class, 'catalogue' ) );
		add_action( 'yalla_exams_saved', array( __CLASS__, 'after_save' ), 20 );
		if ( did_action( 'init' ) ) {
			Registry::flush();
		}
	}

	/**
	 * People an exam can be handed to (Advanced › Change the author). Read only
	 * in the dashboard and the builder's requests, so pages for students never
	 * query the users.
	 *
	 * @return array user id => name
	 */
	private static function authors() {
		$uri  = isset( $_SERVER['REQUEST_URI'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '';
		$rest = ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || false !== strpos( $uri, '/' . rest_get_url_prefix() . '/yalla-exams/' ) || false !== strpos( $uri, 'rest_route=/yalla-exams/' );
		if ( ! is_admin() && ! $rest ) {
			return array();
		}
		$out = array();
		foreach ( get_users(
			array(
				'capability' => 'edit_posts',
				'number'     => 200,
				'orderby'    => 'display_name',
				'fields'     => array( 'ID', 'display_name' ),
			)
		) as $u ) {
			$out[ (string) $u->ID ] = $u->display_name;
		}
		return $out;
	}

	/**
	 * Numbering styles, each shown as it looks.
	 *
	 * @return array
	 */
	private static function numbering() {
		return array(
			'none' => __( 'None', 'yalla-exams' ),
			'1.'   => '1.',
			'1)'   => '1)',
			'A.'   => 'A.',
			'A)'   => 'A)',
			'a.'   => 'a.',
			'a)'   => 'a)',
		);
	}

	/** Choices of the CSS border styles. */
	private static function borders() {
		return array(
			'solid'  => __( 'Solid', 'yalla-exams' ),
			'dashed' => __( 'Dashed', 'yalla-exams' ),
			'dotted' => __( 'Dotted', 'yalla-exams' ),
			'double' => __( 'Double', 'yalla-exams' ),
			'groove' => __( 'Groove', 'yalla-exams' ),
			'ridge'  => __( 'Ridge', 'yalla-exams' ),
		);
	}

	/**
	 * Adds choices, columns and the settings the player reads.
	 *
	 * @param array $f key => field.
	 * @return array
	 */
	public static function fields( $f ) {
		$opts = array(
			'loader'                        => array(
				'default'    => __( 'Spinner', 'yalla-exams' ),
				'circle'     => __( 'Circle', 'yalla-exams' ),
				'dual_ring'  => __( 'Two rings', 'yalla-exams' ),
				'facebook'   => __( 'Three bars', 'yalla-exams' ),
				'hourglass'  => __( 'Hourglass', 'yalla-exams' ),
				'ripple'     => __( 'Ripple', 'yalla-exams' ),
				'text'       => __( 'Text', 'yalla-exams' ),
				'custom_gif' => __( 'My own image', 'yalla-exams' ),
			),
			'exam_progress_bar_style'       => array(
				'first'   => __( 'Thin line', 'yalla-exams' ),
				'second'  => __( 'Bar with the percent', 'yalla-exams' ),
				'third'   => __( 'Thick bar', 'yalla-exams' ),
				'fourth'  => __( 'Segments', 'yalla-exams' ),
				'default' => __( 'Rounded bar', 'yalla-exams' ),
			),
			'exam_progress_live_bar_style'  => array(
				'default' => __( 'Line under the top bar', 'yalla-exams' ),
				'second'  => __( 'Bar above the question', 'yalla-exams' ),
				'third'   => __( 'Thick bar above the question', 'yalla-exams' ),
				'fourth'  => __( 'Segments above the question', 'yalla-exams' ),
			),
			'question_animation'            => array(
				'none'   => __( 'None', 'yalla-exams' ),
				'fade'   => __( 'Fade', 'yalla-exams' ),
				'shake'  => __( 'Shake', 'yalla-exams' ),
				'lswing' => __( 'Slide from the start', 'yalla-exams' ),
				'rswing' => __( 'Slide from the end', 'yalla-exams' ),
			),
			'gradient_direction'            => array(
				'vertical'               => __( 'Vertical', 'yalla-exams' ),
				'horizontal'             => __( 'Horizontal', 'yalla-exams' ),
				'diagonal_left_to_right' => __( 'Diagonal, left to right', 'yalla-exams' ),
				'diagonal_right_to_left' => __( 'Diagonal, right to left', 'yalla-exams' ),
			),
			'border_style'                  => self::borders(),
			'exam_answers_border_style'     => self::borders(),
			'exam_buttons_position'         => array(
				''              => __( 'Standard', 'yalla-exams' ),
				'flex-start'    => __( 'Start', 'yalla-exams' ),
				'center'        => __( 'Centre', 'yalla-exams' ),
				'flex-end'      => __( 'End', 'yalla-exams' ),
				'space-between' => __( 'Space between', 'yalla-exams' ),
				'space-around'  => __( 'Space around', 'yalla-exams' ),
				'space-evenly'  => __( 'Space evenly', 'yalla-exams' ),
			),
			'answer_img_caption_style'      => array(
				'outside' => __( 'Outside the image', 'yalla-exams' ),
				'inside'  => __( 'On the image', 'yalla-exams' ),
			),
			'answer_img_caption_position'   => array(
				'top'    => __( 'Top', 'yalla-exams' ),
				'bottom' => __( 'Bottom', 'yalla-exams' ),
			),
			'exam_show_questions_numbering' => self::numbering(),
			'exam_show_answers_numbering'   => self::numbering(),
			'question_text_to_speech_voice' => array(
				''      => __( 'The page language', 'yalla-exams' ),
				'ar'    => __( 'Arabic', 'yalla-exams' ),
				'en-US' => __( 'English (US)', 'yalla-exams' ),
				'en-GB' => __( 'English (UK)', 'yalla-exams' ),
				'fr-FR' => __( 'French', 'yalla-exams' ),
				'de-DE' => __( 'German', 'yalla-exams' ),
				'es-ES' => __( 'Spanish', 'yalla-exams' ),
				'it-IT' => __( 'Italian', 'yalla-exams' ),
				'tr-TR' => __( 'Turkish', 'yalla-exams' ),
				'ru-RU' => __( 'Russian', 'yalla-exams' ),
			),
			'answer_right_wrong_icon'       => array(
				'none'    => __( 'None', 'yalla-exams' ),
				'default' => __( 'Tick and cross', 'yalla-exams' ),
				'circle'  => __( 'Circled tick and cross', 'yalla-exams' ),
				'thumb'   => __( 'Check marks', 'yalla-exams' ),
			),
		);
		foreach ( $opts as $k => $o ) {
			if ( isset( $f[ $k ] ) && 'WP3' === ( $f[ $k ]['owner'] ?? '' ) ) {
				$f[ $k ]['options'] = $o;
			}
		}
		// Defaults that keep how Yalla exams look and score: letters on the answers ("None" shows a
		// plain marker), points (not one per correct question), and each question's own partial-credit
		// rule for multiple choice. An imported Quiz Maker exam brings its own values.
		$keep = array(
			'exam_show_answers_numbering' => 'A.',
			'exam_calculate_score'        => 'by_points',
			'exam_checkbox_score_by'      => false,
		);
		foreach ( $keep as $k => $v ) {
			if ( isset( $f[ $k ] ) && 'WP3' === ( $f[ $k ]['owner'] ?? '' ) ) {
				$f[ $k ]['default'] = $v;
			}
		}
		$mine = function ( $k ) use ( $f ) {
			return isset( $f[ $k ] ) && 'WP3' === ( $f[ $k ]['owner'] ?? '' );
		};
		// Limitations › Timezone of the schedule: the site's own, or any named zone.
		if ( $mine( 'schedule_timezone' ) && empty( $f['schedule_timezone']['options'] ) ) {
			$f['schedule_timezone']['options'] = array( '' => __( 'The site’s timezone', 'yalla-exams' ) ) + array_combine( timezone_identifiers_list(), timezone_identifiers_list() );
		}
		// Advanced › Change the author: people who can write exams (only listed where the builder reads it).
		if ( $mine( 'create_author' ) && empty( $f['create_author']['options'] ) ) {
			$f['create_author']['options'] = array( '' => __( 'Keep the current author', 'yalla-exams' ) ) + self::authors();
		}
		if ( $mine( 'exam_social_links' ) ) {
			$f['exam_social_links']['label']   = __( 'Social media links', 'yalla-exams' );
			$f['exam_social_links']['show_if'] = array( 'social_links_on' => true );
		}
		if ( $mine( 'exam_social_links_heading' ) && empty( $f['exam_social_links_heading']['show_if'] ) ) {
			$f['exam_social_links_heading']['show_if'] = array( 'social_links_on' => true );
		}
		// Score ranges: by percent, by points or by keyword, with an image, a file for the email and a redirect.
		if ( isset( $f['intervals'] ) ) {
			$f['intervals']['fields'] = array(
				'min'      => 'number',
				'max'      => 'number',
				'keyword'  => 'text',
				'message'  => 'textarea',
				'image'    => 'number',
				'file'     => 'number',
				'redirect' => 'text',
				'delay'    => 'number',
			);
			$f['intervals']['help']   = __( 'From and to are percents, points or keyword counts, as “Show the score range by” says. Each row can show an image, attach a file to the result email and send the student to another page.', 'yalla-exams' );
		}
		if ( isset( $f['coupons_array'] ) ) {
			$f['coupons_array']['help'] = __( 'One coupon per row. Each finished attempt gets the next unused one; show it with {exam_coupon}.', 'yalla-exams' );
		}
		if ( isset( $f['exam_url_parameters'] ) ) {
			$f['exam_url_parameters']['help'] = __( 'Names of the address parameters to keep with the result, one per row (for example utm_source).', 'yalla-exams' );
		}
		if ( isset( $f['exam_assign_keywords'] ) ) {
			$f['exam_assign_keywords']['help'] = __( 'A message for each keyword: [ { "keyword": "A", "message": "…" } ].', 'yalla-exams' );
		}
		$base = array(
			'owner'   => 'WP3',
			'default' => '',
			'help'    => '',
			'options' => array(),
			'show_if' => array(),
		);
		$add  = array(
			'pass_points'               => array(
				'type'    => 'number',
				'default' => 0,
				'tab'     => 'results',
				'group'   => __( 'Main', 'yalla-exams' ),
				'label'   => __( 'Points needed to pass', 'yalla-exams' ),
				'min'     => 0,
				'step'    => 0.5,
				'show_if' => array( 'pass_score_type' => 'point' ),
			),
			'negative_points'           => array(
				'type'    => 'number',
				'default' => 0.0,
				'tab'     => 'results',
				'group'   => __( 'Main', 'yalla-exams' ),
				'label'   => __( 'Points lost per wrong answer', 'yalla-exams' ),
				'help'    => __( 'A fixed number of points. When it is 0, “Wrong answers lose” (a percent of the question’s points) applies.', 'yalla-exams' ),
				'min'     => 0,
				'step'    => 0.25,
			),
			'explanation_when'          => array(
				'type'    => 'seg',
				'default' => 'results',
				'tab'     => 'settings',
				'group'   => __( 'Answer settings', 'yalla-exams' ),
				'label'   => __( 'Show explanations', 'yalla-exams' ),
				'options' => array(
					'during'  => __( 'While answering', 'yalla-exams' ),
					'results' => __( 'On the result page', 'yalla-exams' ),
					'both'    => __( 'Both', 'yalla-exams' ),
					'never'   => __( 'Never', 'yalla-exams' ),
				),
			),
			'attempts_interval'         => array(
				'type'    => 'number',
				'default' => 0,
				'tab'     => 'limitations',
				'group'   => __( 'Limits', 'yalla-exams' ),
				'label'   => __( 'Wait between attempts', 'yalla-exams' ),
				'help'    => __( '0 means a new attempt can start right away.', 'yalla-exams' ),
				'min'     => 0,
			),
			'attempts_interval_unit'    => array(
				'type'    => 'seg',
				'default' => 'hours',
				'tab'     => 'limitations',
				'group'   => __( 'Limits', 'yalla-exams' ),
				'label'   => __( 'Wait counted in', 'yalla-exams' ),
				'options' => array(
					'minutes' => __( 'Minutes', 'yalla-exams' ),
					'hours'   => __( 'Hours', 'yalla-exams' ),
					'days'    => __( 'Days', 'yalla-exams' ),
				),
			),
			'attempts_interval_message' => array(
				'type'  => 'html',
				'tab'   => 'limitations',
				'group' => __( 'Limits', 'yalla-exams' ),
				'label' => __( 'Message while waiting', 'yalla-exams' ),
				'help'  => __( '{time_left} is replaced by the time left.', 'yalla-exams' ),
			),
			'conditions'                => array(
				'type'    => 'json',
				'default' => array(),
				'tab'     => 'results',
				'group'   => __( 'Conditional results', 'yalla-exams' ),
				'label'   => __( 'Conditions', 'yalla-exams' ),
				'help'    => __( 'Results shown when answers match rules. Show the message with {condition_result_message}.', 'yalla-exams' ),
				'addon'   => 'conditional_results',
			),
		);
		foreach ( $add as $k => $field ) {
			if ( ! isset( $f[ $k ] ) ) {
				$f[ $k ] = array_merge( $base, $field );
			}
		}
		return $f;
	}

	/**
	 * Keeps what the engine's own cleaning drops: score ranges over 100 (by
	 * points), their image, file and redirect, and the conditions.
	 *
	 * @param array|\WP_Error $s       Settings about to be saved.
	 * @param int             $exam_id Exam.
	 * @param array           $in      What was sent.
	 * @return array|\WP_Error
	 */
	public static function on_save( $s, $exam_id, $in ) {
		if ( is_wp_error( $s ) || ! is_array( $s ) ) {
			return $s;
		}
		if ( isset( $in['intervals'] ) && is_array( $in['intervals'] ) ) {
			$s['intervals'] = self::clean_intervals( $in['intervals'] );
		}
		if ( isset( $in['conditions'] ) ) {
			$s['conditions'] = \YallaExams\Grading\Outcome::clean_conditions( $in['conditions'] );
		}
		unset( $exam_id );
		return $s;
	}

	/** Score-range rows, cleaned. */
	public static function clean_intervals( array $rows ) {
		$out = array();
		foreach ( $rows as $i ) {
			if ( ! is_array( $i ) ) {
				continue;
			}
			$kw    = \YallaExams\Grading\Exam_Math::keyword( $i['keyword'] ?? '' );
			$url   = isset( $i['redirect'] ) ? esc_url_raw( trim( (string) $i['redirect'] ), array( 'http', 'https' ) ) : '';
			$out[] = array(
				'min'      => max( 0, round( (float) ( $i['min'] ?? 0 ), 2 ) ),
				'max'      => max( 0, round( (float) ( $i['max'] ?? 0 ), 2 ) ),
				'message'  => wp_kses_post( (string) ( $i['message'] ?? '' ) ),
				'keyword'  => $kw,
				'image'    => absint( $i['image'] ?? 0 ),
				'file'     => absint( $i['file'] ?? 0 ),
				'redirect' => (string) $url,
				'delay'    => max( 0, min( 600, (int) ( $i['delay'] ?? 0 ) ) ),
			);
		}
		return array_slice( $out, 0, 100 );
	}

	/**
	 * After an exam is saved: Settings › Create a post for the exam, and
	 * Settings › Change the author.
	 *
	 * @param int $exam_id Exam.
	 */
	public static function after_save( $exam_id ) {
		$exam_id = (int) $exam_id;
		if ( Exam::TYPE !== get_post_type( $exam_id ) ) {
			return;
		}
		Settings::flush( $exam_id );
		$s      = Exam::settings( $exam_id );
		$author = (int) ( $s['create_author'] ?? 0 );
		$post   = get_post( $exam_id );
		if ( $author && $post && (int) $post->post_author !== $author && get_userdata( $author ) && current_user_can( 'manage_yalla_exams' ) ) {
			wp_update_post(
				array(
					'ID'          => $exam_id,
					'post_author' => $author,
				)
			);
		}
		if ( ! empty( $s['add_post_for_exam'] ) && ! get_post( (int) get_post_meta( $exam_id, self::POST_META, true ) ) && current_user_can( 'publish_posts' ) ) {
			$cats = array_filter( array_map( 'absint', (array) ( $s['exam_post_category'] ?? array() ) ) );
			$id   = wp_insert_post(
				array(
					'post_type'     => 'post',
					'post_status'   => 'publish',
					'post_title'    => get_the_title( $exam_id ),
					'post_content'  => '[yalla_exam id="' . $exam_id . '"]',
					'post_author'   => $post ? (int) $post->post_author : get_current_user_id(),
					'post_category' => $cats,
				),
				true
			);
			if ( ! is_wp_error( $id ) ) {
				update_post_meta( $exam_id, self::POST_META, (int) $id );
			}
		}
	}
}
