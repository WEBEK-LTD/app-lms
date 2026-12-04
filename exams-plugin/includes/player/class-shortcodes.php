<?php
/**
 * The exam shortcodes: [yalla_exam] with its attributes, and [ays_quiz] for
 * pages written for Quiz Maker (only while Quiz Maker itself isn't active).
 *
 *     [yalla_exam id="12"]                         the exam, in a frame
 *     [yalla_exam id="12" display="card"]          a link card
 *     [yalla_exam id="12" training="true"]         a training run
 *     [yalla_exam id="12" category_selective="true"] the taker picks categories
 *     [yalla_exam id="12" chain="3"]               part of a chain of exams
 *     [yalla_exam id="12" title="Final test"]      a title of its own
 *     [yalla_exam id="12" embed="true"]            the exam page itself, framed
 *
 * Package WP3 (player and grading) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Player;

use YallaExams\Core\Settings;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Shortcodes {

	public function register() {
		// After every plugin had its say: [ays_quiz] only when Quiz Maker isn't there.
		add_action( 'init', array( __CLASS__, 'compat' ), 99 );
	}

	public static function compat() {
		/** This filter is documented in includes/frontend/class-shortcodes.php */
		$on = (bool) apply_filters( 'yalla_exams_quiz_maker_shortcodes', ! defined( 'AYS_QUIZ_VERSION' ) && ! class_exists( 'Quiz_Maker' ) );
		if ( $on && ! shortcode_exists( 'ays_quiz' ) ) {
			add_shortcode( 'ays_quiz', array( __CLASS__, 'ays_quiz' ) );
		}
	}

	/** Is an attribute "true"? */
	private static function yes( $v ) {
		return in_array( strtolower( trim( (string) $v ) ), array( '1', 'true', 'yes', 'on' ), true );
	}

	/** The exam a Quiz Maker id became on import, else the same id. */
	public static function from_qm( $id ) {
		$map = get_option( 'yalla_exams_qm_imported', array() );
		$new = is_array( $map ) && isset( $map['exam'][ (int) $id ] ) ? (int) $map['exam'][ (int) $id ] : 0;
		return $new ? $new : (int) $id;
	}

	/** [ays_quiz id="…"]: the same attributes as [yalla_exam]. */
	public static function ays_quiz( $atts ) {
		$atts       = (array) $atts;
		$atts['id'] = self::from_qm( (int) ( $atts['id'] ?? 0 ) );
		return self::exam( $atts );
	}

	/** Settings › Texts › Wrong shortcode. */
	private static function wrong() {
		$t = trim( (string) Settings::get( 'text_wrong_shortcode', '' ) );
		if ( '' === $t || ! current_user_can( 'edit_posts' ) ) {
			return '';
		}
		return '<p class="yl-exam-wrong">' . esc_html( $t ) . '</p>';
	}

	/**
	 * [yalla_exam].
	 *
	 * @param array $atts Attributes.
	 * @return string HTML.
	 */
	public static function exam( $atts ) {
		$atts = shortcode_atts(
			array(
				'id'                 => 0,
				'display'            => '',
				'training'           => '',
				'category_selective' => '',
				'chain'              => '',
				'report'             => '',
				'title'              => '',
				'embed'              => '',
			),
			(array) $atts,
			'yalla_exam'
		);
		$id   = (int) $atts['id'];
		if ( Exam::TYPE !== get_post_type( $id ) || 'publish' !== get_post_status( $id ) ) {
			return self::wrong();
		}
		$s = Exam::settings( $id );
		if ( '0' === (string) ( $s['exam_published'] ?? '1' ) ) {
			return '';
		}
		if ( 'card' === $atts['display'] ) {
			$tot = Exam::totals( $id );
			return '<div class="yl-exam-card"><b>' . esc_html( '' !== $atts['title'] ? $atts['title'] : get_the_title( $id ) ) . '</b><span>' . esc_html( sprintf( /* translators: 1: questions 2: pass mark */ __( '%1$d questions · pass mark %2$d%%', 'yalla-exams' ), $tot['questions'], $s['pass_mark'] ) . ( $s['time_limit'] ? ' · ' . sprintf( /* translators: %d: minutes */ __( '%d min', 'yalla-exams' ), $s['time_limit'] ) : '' ) ) . '</span><a class="yl-btn" href="' . esc_url( get_permalink( $id ) ) . '">' . esc_html__( 'Open exam', 'yalla-exams' ) . '</a></div>';
		}
		$args = array(
			'yx_training' => self::yes( $atts['training'] ) ? '1' : '',
			'yx_cats'     => self::yes( $atts['category_selective'] ) ? '1' : '',
			'yx_chain'    => (string) absint( $atts['chain'] ) ? (string) absint( $atts['chain'] ) : '',
			'yx_title'    => sanitize_text_field( (string) $atts['title'] ),
		);
		// URL parameters add-on: the page's own query passes on to the exam.
		if ( ! empty( $s['url_parameters_on'] ) ) {
			foreach ( (array) $s['exam_url_parameters'] as $row ) {
				$name = sanitize_key( is_array( $row ) ? (string) ( $row['name'] ?? ( $row['key'] ?? reset( $row ) ) ) : (string) $row );
				if ( '' !== $name && isset( $_GET[ $name ] ) && is_scalar( $_GET[ $name ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only pass-through.
					$args[ $name ] = mb_substr( sanitize_text_field( wp_unslash( (string) $_GET[ $name ] ) ), 0, 200 ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
				}
			}
		}
		return Extras::embed( $id, $args );
	}
}
