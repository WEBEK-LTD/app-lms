<?php
/**
 * The exam's player settings, in the shape the player script reads (state.exam.cfg),
 * and the texts it shows.
 *
 * Package WP3 (player and grading) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Player;

use YallaExams\Core\Settings;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Config {

	/** Settings › Questions per page › Custom: "3,5,4" => [3,5,4]. */
	public static function page_counts( array $s ) {
		if ( 'custom' !== ( $s['exam_question_count_per_page_type'] ?? 'general' ) ) {
			return array();
		}
		return array_values( array_filter( array_map( 'absint', preg_split( '/[\s,;]+/', (string) $s['exam_question_count_per_page_custom_order'] ) ) ) );
	}

	/** A media file's address (attachment id or URL). */
	public static function media( $v ) {
		if ( is_numeric( $v ) && (int) $v > 0 ) {
			return (string) wp_get_attachment_url( (int) $v );
		}
		return is_string( $v ) && preg_match( '#^https?://#i', $v ) ? esc_url_raw( $v ) : '';
	}

	/**
	 * What the player needs besides the core settings.
	 *
	 * @param int $exam_id Exam.
	 * @return array
	 */
	public static function player( $exam_id ) {
		$s    = Exam::settings( $exam_id );
		$rw   = (string) ( $s['answers_right_wrong_texts'] ?? 'on_passing' );
		$hint = (string) ( $s['exam_questions_hint_icon_or_text'] ?? 'default' );
		$cfg  = array(
			// Timer.
			'timer_before'  => (string) $s['message_before_timer'],
			'timer_after'   => wp_kses_post( (string) $s['exam_after_timer_text'] ),
			'timer_title'   => ! empty( $s['timer_in_title'] ),
			'timer_red'     => ! empty( $s['timer_red_warning'] ),
			'timer_color'   => sanitize_hex_color( (string) $s['timer_warning_text_color'] ) ? sanitize_hex_color( (string) $s['timer_warning_text_color'] ) : '',
			// Pages and navigation.
			'pages'         => self::page_counts( $s ),
			'nav_place'     => 'outside' === $s['exam_navigation_bar_placement'] ? 'outside' : 'inside',
			'nav_pos'       => in_array( $s['exam_navigation_bar_position'], array( 'top', 'left', 'right', 'bottom' ), true ) ? $s['exam_navigation_bar_position'] : 'right',
			'nav_scroll'    => ! empty( $s['navigation_bar_scroll_on'] ),
			'nav_square'    => 'square' === $s['navigation_bar_type'],
			'nav_info'      => ! empty( $s['navigation_bar_custom_question_icon_on'] ),
			'counter'       => ! empty( $s['questions_counter_on'] ),
			'percent'       => ! empty( $s['percent_view_on'] ),
			'live_bar'      => (string) $s['exam_progress_live_bar_style'],
			// Questions.
			'qnum'          => (string) $s['exam_show_questions_numbering'],
			'qnum_info'     => empty( $s['disable_question_numbering_for_custom_type'] ),
			'anum'          => (string) $s['exam_show_answers_numbering'],
			'category'      => ! empty( $s['exam_show_question_category'] ),
			'cat_desc'      => ! empty( $s['question_category_description_on'] ),
			'tags'          => ! empty( $s['show_question_tags'] ),
			'max_points'    => ! empty( $s['show_question_max_point'] ),
			'hint'          => in_array( $hint, array( 'default', 'text', 'button', 'hide' ), true ) ? $hint : 'default',
			'hint_text'     => (string) $s['exam_questions_hint_value'],
			'hint_button'   => (string) $s['exam_questions_hint_button_value'],
			'animation'     => (string) $s['question_animation'],
			'no_focus'      => ! empty( $s['disable_input_focusing'] ),
			'rtl'           => ! empty( $s['rtl_direction_on'] ),
			// Answers.
			'rw'            => in_array( $rw, array( 'on_passing', 'on_both' ), true ),
			'rw_icon'       => (string) $s['answer_right_wrong_icon'],
			'only_wrong'    => ! empty( $s['exam_show_only_wrong_answer'] ),
			'stop_on_wrong' => ! empty( $s['exam_finish_after_wrong_answer'] ),
			'waiting'       => ! empty( $s['waiting_time'] ),
			'msg_first'     => ! empty( $s['display_messages_before_buttons'] ),
			'explain'       => (string) ( $s['explanation_when'] ?? 'results' ),
			// Buttons and keys.
			'next_btn'      => ! empty( $s['next_button_on'] ),
			'confirm_early' => ! empty( $s['early_finish_confirm_box_on'] ),
			'confirm_see'   => ! empty( $s['see_result_confirm_box_on'] ),
			'enter'         => ! empty( $s['enter_key_on'] ),
			'arrows'        => ! empty( $s['arrows_on'] ),
			'arrow_type'    => (string) $s['arrow_type'],
			'keyboard'      => ! empty( $s['keyboard_navigation_on'] ),
			'leave'         => ! empty( $s['leave_page_on'] ),
			// Media.
			'sounds'        => ! empty( $s['right_wrong_answers_sounds_on'] ) || ! empty( $s['instant_feedback'] ),
			'music'         => ! empty( $s['background_music_on'] ) ? self::media( $s['background_music'] ) : '',
			'tts'           => ! empty( $s['question_text_to_speech'] ),
			'tts_voice'     => (string) $s['question_text_to_speech_voice'],
			'autoplay'      => ! empty( $s['audio_autoplay_on'] ),
			'zoom'          => ! empty( $s['question_image_zoom_on'] ),
			'no_copy'       => ! empty( $s['copy_protection_on'] ) || Settings::enabled( 'block_copy_paste_and_right_click' ),
			// Add-ons and extras.
			'report'        => ! empty( $s['questions_reporting_on'] ),
			'pause'         => ! empty( $s['save_and_resume_on'] ) && is_user_logged_in(),
			'chat'          => ! empty( $s['chat_exam_on'] ),
			'info_after'    => 'after' === $s['exam_information_form'],
			'info_fields'   => 'after' === $s['exam_information_form'] ? Extras::fields( $exam_id ) : array(),
			'info_title'    => 'after' === $s['exam_information_form'] ? wp_strip_all_tags( (string) $s['exam_form_title'] ) : '',
			'ask'           => 'after' === $s['exam_information_form'] && ( ! is_user_logged_in() || ! empty( $s['exam_allow_collecting_logged_in_users_data'] ) ) ? array(
				'name'  => $s['ask_name'] ? self::text( 'field_name_label', __( 'Your name', 'yalla-exams' ) ) : '',
				'email' => $s['ask_email'] ? self::text( 'field_email_label', __( 'Email', 'yalla-exams' ) ) : '',
				'phone' => $s['ask_phone'] ? self::text( 'field_phone_label', __( 'Phone', 'yalla-exams' ) ) : '',
			) : null,
			'track'         => true,
			'loader'        => (string) $s['loader'],
			'loader_text'   => (string) $s['loader_text_value'],
			'loader_gif'    => 'custom_gif' === $s['loader'] ? self::media( $s['loader_custom_gif'] ) : '',
			'loader_w'      => max( 16, min( 600, (int) $s['loader_custom_gif_width'] ) ),
			'texts'         => array(
				'next'   => Extras::button_for( $exam_id, 'Next' ),
				'prev'   => Extras::button_for( $exam_id, 'Previous' ),
				'finish' => Extras::button_for( $exam_id, 'Finish' ),
				'clear'  => Extras::button_for( $exam_id, 'Clear' ),
				'check'  => Extras::button_for( $exam_id, 'Check answer' ),
				'see'    => Extras::button_for( $exam_id, 'See result' ),
				'save'   => Extras::button_for( $exam_id, 'Save' ),
			),
		);
		/**
		 * Filters what the player script reads.
		 *
		 * @param array $cfg     Config.
		 * @param int   $exam_id Exam.
		 */
		return (array) apply_filters( 'yalla_exams_player_config', $cfg, (int) $exam_id );
	}

	/** Icons the player script draws with. */
	const ICONS = array( 'bookmark', 'bookmark-fill', 'star-fill', 'star', 'heart', 'heart-fill', 'lightbulb', 'arrow-left', 'arrow-right', 'check', 'x', 'upload', 'grip-vertical', 'chevron-up', 'chevron-down', 'chevron-left', 'chevron-right', 'triangle-alert', 'file', 'trash-2', 'info', 'clock', 'circle-check', 'circle-x', 'sentiment-1', 'sentiment-2', 'sentiment-3', 'sentiment-4', 'sentiment-5', 'volume-2', 'volume-x', 'flag', 'zoom-in', 'music', 'music-off', 'speak', 'thumb-up', 'thumb-down', 'save', 'maximize', 'long-arrow-right', 'long-arrow-left', 'arrow-circle-right', 'arrow-circle-left', 'double-arrow-right', 'double-arrow-left', 'folder', 'tag', 'play', 'pause', 'credit-card' );

	/**
	 * Everything the page gives the player script (window.yallaExam).
	 *
	 * @param int           $exam_id Exam.
	 * @param array|null    $open    The taker's open attempt.
	 * @param true|WP_Error $can     May the taker start.
	 * @param bool          $embed   Inside [yalla_exam].
	 * @return array
	 */
	public static function script( $exam_id, $open, $can, $embed ) {
		$s     = Exam::settings( $exam_id );
		$uid   = get_current_user_id();
		$icons = array();
		foreach ( self::ICONS as $n ) {
			$icons[ $n ] = \YallaExams\Core\UI::icon( $n, 18 );
		}
		$cfg = self::player( $exam_id );
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- options of the page address, read only.
		$get    = wp_unslash( $_GET );
		$params = array();
		if ( ! empty( $s['url_parameters_on'] ) ) {
			foreach ( (array) $s['exam_url_parameters'] as $row ) {
				$name = sanitize_key( is_array( $row ) ? (string) ( $row['name'] ?? ( $row['key'] ?? reset( $row ) ) ) : (string) $row );
				if ( '' !== $name && isset( $get[ $name ] ) && is_scalar( $get[ $name ] ) ) {
					$params[ $name ] = mb_substr( sanitize_text_field( (string) $get[ $name ] ), 0, 200 );
				}
			}
		}
		// phpcs:enable
		return array(
			'rest'     => esc_url_raw( rest_url( 'yalla-exams/v1/player/' ) ),
			'nonce'    => wp_create_nonce( 'wp_rest' ),
			'exam'     => (int) $exam_id,
			'resume'   => $open ? $open['token'] : '',
			'paused'   => $open && ! empty( \YallaExams\Models\Attempt::extra( $open )['paused'] ),
			'full'     => (bool) $s['full_screen'] || \YallaExams\Core\Settings::enabled( 'require_full_screen' ),
			'auto'     => ! $s['start_page'] && ! Extras::locked( $exam_id ) && ! Extras::fields( $exam_id ) && $uid && ! is_wp_error( $can ) && ! $s['full_screen'] && ( $open || ! Player::needs_identity( $exam_id ) ),
			'lazy'     => (bool) \YallaExams\Core\Settings::enabled( 'lazy_load_question_images' ),
			'noCopy'   => $cfg['no_copy'],
			'remember' => ! $uid && (bool) \YallaExams\Core\Settings::enabled( 'show_information_form_once_per_email' ),
			'embed'    => (bool) $embed,
			'scroll'   => $embed && (bool) \YallaExams\Core\Settings::get( 'scroll_to_exam_on_start', true ),
			'sounds'   => $cfg['sounds'] ? Extras::sounds() : array(),
			'reasons'  => ! empty( $s['questions_reporting_on'] ) && class_exists( '\\YallaExams\\Results\\Question_Reports' ) ? \YallaExams\Results\Question_Reports::reasons() : array(),
			'icons'    => $icons,
			'cfg'      => $cfg,
			'params'   => (object) $params,
			'training' => isset( $_GET['yx_training'] ) && '1' === $_GET['yx_training'], // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			'chain'    => isset( $_GET['yx_chain'] ) ? absint( $_GET['yx_chain'] ) : 0, // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			'i18n'     => self::i18n( $exam_id ),
		);
	}

	/** The player's texts. */
	public static function i18n( $exam_id ) {
		$confirm = self::text( 'text_finish_confirm', __( 'Finish the exam now? You can’t change your answers afterwards.', 'yalla-exams' ) );
		return array(
			'question'    => __( 'Question', 'yalla-exams' ),
			'of'          => __( 'of', 'yalla-exams' ),
			/* translators: 1: number 2: total */
			'qOf'         => __( '%1$d of %2$d', 'yalla-exams' ),
			'points'      => __( 'points', 'yalla-exams' ),
			'point'       => __( 'point', 'yalla-exams' ),
			/* translators: %s: points */
			'maxPoints'   => __( 'Up to %s points', 'yalla-exams' ),
			'next'        => Extras::button_for( $exam_id, 'Next' ),
			'prev'        => Extras::button_for( $exam_id, 'Previous' ),
			'finish'      => Extras::button_for( $exam_id, 'Finish' ),
			'see'         => Extras::button_for( $exam_id, 'See result' ),
			'clear'       => Extras::button_for( $exam_id, 'Clear' ),
			'save'        => Extras::button_for( $exam_id, 'Save' ),
			'review'      => __( 'Mark for review', 'yalla-exams' ),
			'reviewed'    => __( 'Marked for review', 'yalla-exams' ),
			'hint'        => __( 'Show hint', 'yalla-exams' ),
			'saved'       => __( 'Saved', 'yalla-exams' ),
			'savedNow'    => __( 'Saved just now', 'yalla-exams' ),
			'multi'       => __( 'Select all that apply.', 'yalla-exams' ),
			/* translators: %d: maximum choices */
			'multiMax'    => __( 'Select up to %d.', 'yalla-exams' ),
			'saving'      => __( 'Saving…', 'yalla-exams' ),
			'offline'     => __( 'Not saved yet. We’ll keep trying.', 'yalla-exams' ),
			'questions'   => __( 'Questions', 'yalla-exams' ),
			/* translators: 1: answered 2: total */
			'answeredOf'  => __( '%1$d / %2$d answered', 'yalla-exams' ),
			'answeredL'   => __( 'Answered', 'yalla-exams' ),
			'current'     => __( 'Current', 'yalla-exams' ),
			'forReview'   => __( 'For review', 'yalla-exams' ),
			'notAnswered' => self::text( 'text_not_answered', __( 'Not answered', 'yalla-exams' ) ),
			'total'       => __( 'Total marks', 'yalla-exams' ),
			'pass'        => __( 'Pass mark', 'yalla-exams' ),
			/* translators: 1: number 2: total */
			'attemptOf'   => __( '%1$d of %2$d', 'yalla-exams' ),
			'attempt'     => __( 'Attempt', 'yalla-exams' ),
			'negative'    => __( 'Negative marking', 'yalla-exams' ),
			'confirm'     => $confirm,
			'confirmSee'  => __( 'See your result now? You can’t change your answers afterwards.', 'yalla-exams' ),
			/* translators: %d: number of questions */
			'unanswered'  => __( 'You have %d unanswered questions. Finish anyway?', 'yalla-exams' ),
			'yes'         => Extras::button_for( $exam_id, 'Finish' ),
			'keep'        => __( 'Keep working', 'yalla-exams' ),
			'timeUp'      => __( 'Time is up. Submitting your answers…', 'yalla-exams' ),
			/* translators: %d: violations allowed */
			'left'        => __( 'You left the exam window. After %d violations the exam is submitted automatically.', 'yalla-exams' ),
			'type'        => __( 'Type your answer', 'yalla-exams' ),
			/* translators: 1: characters typed 2: limit */
			'chars'       => __( '%1$d / %2$d characters', 'yalla-exams' ),
			/* translators: 1: words typed 2: limit */
			'words'       => __( '%1$d / %2$d words', 'yalla-exams' ),
			/* translators: %d: words */
			'wordsMin'    => __( '%d words', 'yalla-exams' ),
			/* translators: %d: characters typed */
			'charCount'   => __( '%d characters', 'yalla-exams' ),
			'notNumber'   => __( 'Type a number.', 'yalla-exams' ),
			'buy'         => __( 'Buy the exam', 'yalla-exams' ),
			'pickTopic'   => __( 'Choose at least one topic.', 'yalla-exams' ),
			'pick'        => self::text( 'text_dropdown_placeholder', __( 'Choose…', 'yalla-exams' ) ),
			'dragHint'    => __( 'Drag to reorder, or use the arrows.', 'yalla-exams' ),
			'up'          => __( 'Move up', 'yalla-exams' ),
			'down'        => __( 'Move down', 'yalla-exams' ),
			'upload'      => __( 'Choose a file', 'yalla-exams' ),
			'uploading'   => __( 'Uploading…', 'yalla-exams' ),
			'note'        => __( 'Explain your answer (optional)', 'yalla-exams' ),
			'check'       => Extras::button_for( $exam_id, 'Check answer' ),
			'checkHint'   => self::text( 'text_check_hint', __( 'Answer the question, then check it.', 'yalla-exams' ) ),
			'mute'        => __( 'Mute answer sounds', 'yalla-exams' ),
			'unmute'      => __( 'Turn answer sounds on', 'yalla-exams' ),
			'musicOn'     => __( 'Play background music', 'yalla-exams' ),
			'musicOff'    => __( 'Stop background music', 'yalla-exams' ),
			'speak'       => __( 'Read the question aloud', 'yalla-exams' ),
			'zoom'        => __( 'Enlarge the image', 'yalla-exams' ),
			'close'       => __( 'Close', 'yalla-exams' ),
			/* translators: %d: seconds */
			'nextIn'      => __( 'Next question in %d s', 'yalla-exams' ),
			'report'      => __( 'Report this question', 'yalla-exams' ),
			'reportTitle' => __( 'What’s wrong with this question?', 'yalla-exams' ),
			'reportText'  => __( 'Tell us more (optional)', 'yalla-exams' ),
			'reportSend'  => __( 'Send report', 'yalla-exams' ),
			'cancel'      => __( 'Cancel', 'yalla-exams' ),
			'reported'    => __( 'Reported', 'yalla-exams' ),
			'correct'     => __( 'Correct', 'yalla-exams' ),
			'wrong'       => __( 'Not quite', 'yalla-exams' ),
			'correctIs'   => self::text( 'text_correct_answer', __( 'Correct answer:', 'yalla-exams' ) ),
			'stopWrong'   => __( 'That answer isn’t right, so the exam ends here.', 'yalla-exams' ),
			'network'     => __( 'We couldn’t reach the site. Check your connection and try again.', 'yalla-exams' ),
			'true'        => __( 'True', 'yalla-exams' ),
			'false'       => __( 'False', 'yalla-exams' ),
			'required'    => __( 'Required', 'yalla-exams' ),
			'info'        => __( 'Information', 'yalla-exams' ),
			'copyOff'     => __( 'Copying, pasting and right-click are turned off during this exam.', 'yalla-exams' ),
			'moved'       => __( 'This exam is open in another tab or on another device. Continue there, or take it over here.', 'yalla-exams' ),
			'takeOver'    => __( 'Continue here', 'yalla-exams' ),
			/* translators: %s: masked phone number */
			'codeSent'    => __( 'We sent a code to %s on WhatsApp.', 'yalla-exams' ),
			/* translators: %s: name or email */
			'asGuest'     => __( 'Taking the exam as %s.', 'yalla-exams' ),
			'notYou'      => __( 'Not you?', 'yalla-exams' ),
			/* translators: %d: fewest choices */
			'multiMin'    => __( 'Select at least %d.', 'yalla-exams' ),
			/* translators: 1: fewest choices 2: most choices */
			'multiRange'  => __( 'Select %1$d to %2$d.', 'yalla-exams' ),
			'leave'       => __( 'Leave the exam? Your answers so far are saved.', 'yalla-exams' ),
			'paused'      => __( 'Saved. You can come back and continue later.', 'yalla-exams' ),
			'infoTitle'   => __( 'Before you see your result', 'yalla-exams' ),
			'chatYou'     => __( 'You', 'yalla-exams' ),
			'fullscreen'  => __( 'Full screen', 'yalla-exams' ),
			'loading'     => __( 'Loading…', 'yalla-exams' ),
			/* translators: %s: time */
			'timeLeftT'   => __( '%s left', 'yalla-exams' ),
			/* translators: %d: days */
			'daysLeft'    => __( '%d d', 'yalla-exams' ),
			/* translators: %d: seconds */
			'redirectIn'  => __( 'Taking you there in %d s.', 'yalla-exams' ),
		);
	}

	/**
	 * The question categories an exam draws from, for the category-selective start.
	 *
	 * @return array id => name (path)
	 */
	public static function question_categories( $exam_id ) {
		$ids  = array();
		$cats = array();
		$none = false;
		foreach ( Exam::items( $exam_id ) as $it ) {
			if ( ! empty( $it['q'] ) ) {
				$ids[] = (int) $it['q'];
			} elseif ( isset( $it['pool'] ) ) {
				if ( (int) $it['pool'] ) {
					$cats[ (int) $it['pool'] ] = true;
				} else {
					$none = true; // A pool from every category: everything can be picked.
				}
			}
		}
		foreach ( \YallaExams\Models\Question::many( $ids ) as $q ) {
			if ( (int) $q['category_id'] ) {
				$cats[ (int) $q['category_id'] ] = true;
			} else {
				$none = true;
			}
		}
		$out = array();
		foreach ( \YallaExams\Models\Question::categories() as $c ) {
			if ( isset( $cats[ (int) $c['id'] ] ) ) {
				$out[ (int) $c['id'] ] = (string) $c['path'];
			}
		}
		// Questions in no category: one more choice (-1), so they can be picked too.
		if ( $none ) {
			$out[-1] = __( 'Other questions', 'yalla-exams' );
		}
		return $out;
	}

	/**
	 * How many questions a picked category gives (Pick categories › Most
	 * questions per category): category id => count; 0 = all of them.
	 *
	 * @param array $s     Exam settings.
	 * @param array $picks Category id => name.
	 * @return array
	 */
	public static function pick_counts( array $s, array $picks ) {
		$out = array();
		if ( empty( $s['selective_count_on'] ) ) {
			return $out;
		}
		$per  = 'per_category' === ( is_array( $s['exam_selective_count_type'] ) ? reset( $s['exam_selective_count_type'] ) : $s['exam_selective_count_type'] );
		$each = \YallaExams\Grading\Draw::counts( $s['exam_selective_count_cat_count'] ?? array() );
		foreach ( array_keys( $picks ) as $id ) {
			$out[ $id ] = $per ? (int) ( $each[ $id ] ?? 0 ) : max( 0, (int) $s['exam_selective_count_general_question_count'] );
		}
		return $out;
	}

	/** How many takers passed the exam (Start page › Show how many passed). */
	public static function passed_count( $exam_id ) {
		global $wpdb;
		return (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(DISTINCT IF(user_id > 0, user_id, CONCAT(\'g\', id))) FROM ' . \YallaExams\Models\Attempt::table() . " WHERE exam_id = %d AND status = 'graded' AND passed = 1", (int) $exam_id ) ); // phpcs:ignore WordPress.DB
	}

	/**
	 * Variables a message before the exam can use ({time}, {exam_name}, {user_name}…).
	 *
	 * @return array
	 */
	public static function before_vars( $exam_id ) {
		$s    = Exam::settings( $exam_id );
		$u    = wp_get_current_user();
		$secs = 'question' === $s['time_mode'] ? (int) $s['question_time'] * max( 1, (int) Exam::totals( $exam_id )['questions'] ) : (int) $s['time_limit'] * 60;
		$time = $secs ? sprintf( '%d:%02d', intdiv( $secs, 60 ), $secs % 60 ) : '';
		return array(
			'time'            => $time,
			'exam_time'       => $time,
			'exam_name'       => esc_html( get_the_title( $exam_id ) ),
			'user_name'       => esc_html( $u->exists() ? $u->display_name : '' ),
			'user_first_name' => esc_html( $u->exists() ? $u->first_name : '' ),
			'user_last_name'  => esc_html( $u->exists() ? $u->last_name : '' ),
			'user_email'      => esc_html( $u->exists() ? $u->user_email : '' ),
			'questions_count' => (string) (int) Exam::totals( $exam_id )['questions'],
			'site_title'      => esc_html( get_bloginfo( 'name' ) ),
			'current_date'    => esc_html( wp_date( get_option( 'date_format' ) ) ),
			'pass_score'      => (int) $s['pass_mark'] . '%',
		);
	}

	/** Settings › Texts: a general text, or the standard one. */
	public static function text( $key, $fallback ) {
		$t = trim( (string) Settings::get( $key, '' ) );
		return '' !== $t ? $t : $fallback;
	}
}
