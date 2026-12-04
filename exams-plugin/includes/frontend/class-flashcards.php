<?php
/**
 * Flashcards ([yalla_exams_flashcards], the Flashcards widget): the
 * questions of exams or of question categories as cards. The question is
 * on the front, the correct answer (and the explanation) on the back.
 *
 * mode="basic"    flip and move through the deck.
 * mode="advanced" also "I know it" / "Still learning", kept for signed-in
 *                 people (table flashcard_progress) and in the browser for
 *                 guests, with a deck of only the cards still to learn.
 *
 * Settings › Shortcodes › Flashcards are the site's look; an exam's own
 * flashcard settings (Settings and Styles tabs) win when the deck is one exam.
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Grading\Question_Types;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Flashcards {

	/** Most cards in a deck. */
	const MAX = 200;

	/**
	 * The look and behaviour: site settings, then the exam's own.
	 *
	 * @param int $exam One exam (0 = none).
	 * @return array
	 */
	public static function options( $exam = 0 ) {
		$o = array(
			'width'       => (int) Settings::get( 'flashcards_width', 0 ),
			'bg'          => (string) Settings::get( 'flashcards_color', '' ),
			'ink'         => (string) Settings::get( 'flashcards_text_color', '' ),
			'intro'       => Settings::enabled( 'flashcards_intro_on' ) ? (string) Settings::get( 'flashcards_intro', '' ) : '',
			'shuffle'     => (bool) Settings::enabled( 'flashcards_shuffle' ),
			'full'        => (bool) Settings::enabled( 'flashcards_full_screen' ),
			'explain'     => (bool) Settings::enabled( 'flashcards_explanations' ),
			'q_size'      => 0,
			'a_size'      => 0,
			'img'         => 0,
			'img_percent' => false,
		);
		if ( $exam ) {
			$s = Exam::settings( $exam );
			if ( (int) ( $s['flashcard_width'] ?? 0 ) > 0 ) {
				$o['width'] = (int) $s['flashcard_width'];
			}
			foreach ( array(
				'flashcard_background_color' => 'bg',
				'flashcard_text_color'       => 'ink',
			) as $k => $to ) {
				if ( '' !== (string) ( $s[ $k ] ?? '' ) ) {
					$o[ $to ] = (string) $s[ $k ];
				}
			}
			if ( ! empty( $s['flashcard_introduction'] ) ) {
				$o['intro'] = (string) ( $s['exam_flashcard_introduction'] ?? '' );
				if ( '' === trim( wp_strip_all_tags( $o['intro'] ) ) ) {
					$o['intro'] = (string) get_post_field( 'post_excerpt', $exam );
				}
			}
			foreach ( array(
				'flashcard_randomize'            => 'shuffle',
				'flashcard_full_screen'          => 'full',
				'flashcard_question_explanation' => 'explain',
			) as $k => $to ) {
				if ( ! empty( $s[ $k ] ) ) {
					$o[ $to ] = true;
				}
			}
			$o['q_size']      = (int) ( $s['flashcard_question_font_size'] ?? 0 );
			$o['a_size']      = (int) ( $s['flashcard_answer_font_size'] ?? 0 );
			$o['img']         = (int) ( $s['flashcard_image_width'] ?? 0 );
			$o['img_percent'] = 'percentage' === ( $s['flashcard_image_width_by_percentage_px'] ?? 'pixels' );
		}
		$o['bg']  = (string) sanitize_hex_color( $o['bg'] );
		$o['ink'] = (string) sanitize_hex_color( $o['ink'] );
		return $o;
	}

	/** The question's text for a card (blanks as lines). */
	private static function front( array $q ) {
		$html = preg_replace( '/\{blank_\d+\}/', '<span class="yxf-fc-blank">_____</span>', (string) $q['content'] );
		return '' === trim( wp_strip_all_tags( (string) $html ) ) ? esc_html( $q['title'] ) : wp_kses_post( (string) $html );
	}

	/**
	 * The deck.
	 *
	 * @param array $a Attributes: by (exam|category), id, mode (basic|advanced), title, count.
	 * @return string HTML.
	 */
	public static function render( array $a ) {
		$by  = isset( $a['by'] ) && 'category' === $a['by'] ? 'category' : 'exam';
		$ids = View::ids( $a['id'] ?? '' );
		if ( ! $ids ) {
			return View::edit_note( $a, __( 'Choose an exam or a question category for the flashcards.', 'yalla-exams' ) );
		}
		$qs = View::questions_of( $by, $ids );
		$n  = isset( $a['count'] ) ? (int) $a['count'] : 0;
		$qs = array_slice( $qs, 0, $n > 0 ? min( $n, self::MAX ) : self::MAX );
		if ( ! $qs ) {
			return View::blank( __( 'No cards yet', 'yalla-exams' ), __( 'This deck has no questions yet.', 'yalla-exams' ), 'layers' );
		}
		$o        = self::options( 'exam' === $by && 1 === count( $ids ) ? $ids[0] : 0 );
		$advanced = 'advanced' === ( $a['mode'] ?? 'basic' );
		$title    = isset( $a['title'] ) && '' !== (string) $a['title'] ? (string) $a['title'] : ( 'exam' === $by ? get_the_title( $ids[0] ) : __( 'Flashcards', 'yalla-exams' ) );
		$known    = $advanced ? Front_Rest::progress( get_current_user_id(), wp_list_pluck( $qs, 'id' ) ) : array();
		$cards    = array();
		foreach ( $qs as $q ) {
			$img     = (int) ( $q['settings']['image'] ?? 0 );
			$right   = Question_Types::correct_text( $q );
			$cards[] = array(
				'id'      => (int) $q['id'],
				'front'   => self::front( $q ),
				'img'     => $img ? (string) wp_get_attachment_image_url( $img, 'large' ) : '',
				'alt'     => $img ? (string) get_post_meta( $img, '_wp_attachment_image_alt', true ) : '',
				'back'    => '' !== trim( wp_strip_all_tags( (string) $right ) ) ? wp_strip_all_tags( (string) $right ) : __( 'No set answer: think it through, then flip on.', 'yalla-exams' ),
				'explain' => $o['explain'] ? (string) ( $q['settings']['explanation'] ?? '' ) : '',
				'type'    => Question_Types::label( $q ),
				'known'   => $known[ (int) $q['id'] ] ?? null,
			);
		}
		$style = array();
		if ( $o['width'] > 0 ) {
			$style[] = '--yxf-fc-w:' . min( 1600, $o['width'] ) . 'px';
		}
		if ( $o['bg'] ) {
			$style[] = '--yxf-fc-bg:' . $o['bg'];
		}
		if ( $o['ink'] ) {
			$style[] = '--yxf-fc-ink:' . $o['ink'];
		}
		if ( $o['q_size'] > 0 ) {
			$style[] = '--yxf-fc-q:' . min( 60, $o['q_size'] ) . 'px';
		}
		if ( $o['a_size'] > 0 ) {
			$style[] = '--yxf-fc-a:' . min( 60, $o['a_size'] ) . 'px';
		}
		if ( $o['img'] > 0 ) {
			$style[] = '--yxf-fc-img:' . ( $o['img_percent'] ? min( 100, $o['img'] ) . '%' : min( 1600, $o['img'] ) . 'px' );
		}
		return UI::render(
			'front/flashcards',
			array(
				'a'        => $a,
				'title'    => $title,
				'cards'    => $cards,
				'o'        => $o,
				'advanced' => $advanced,
				'style'    => implode( ';', $style ),
				'key'      => substr( md5( $by . ':' . implode( ',', $ids ) ), 0, 12 ),
			)
		);
	}
}
