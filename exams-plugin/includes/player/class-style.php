<?php
/**
 * Exam › Styles: the exam's own look on top of the Yalla design. A setting
 * changes the page only when the exam moved it from its standard value, so
 * exams follow the site's design until someone styles them.
 *
 * The look rules of the site apply: no glows and no colour fades. A
 * background "gradient" is drawn as its two flat colours (page and top bar).
 *
 * Package WP3 (player and grading) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Player;

use YallaExams\Core\Registry;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Style {

	/** @var array Exam settings. */
	private $s;

	/** @var string[] Rules. */
	private $css = array();

	/** @var string[] Phone rules. */
	private $phone = array();

	private function __construct( $exam_id ) {
		$this->s = Exam::settings( $exam_id );
	}

	/** The value, when it isn't the standard one; else null. */
	private function v( $key ) {
		$f = Registry::exam_field( $key );
		$v = $this->s[ $key ] ?? null;
		if ( null === $v || '' === $v || ( $f && array_key_exists( 'default', $f ) && (string) $f['default'] === (string) $v ) ) {
			return null;
		}
		return $v;
	}

	private function color( $key ) {
		$v = $this->v( $key );
		return $v ? sanitize_hex_color( (string) $v ) : null;
	}

	private function px( $key, $min = 0, $max = 4000 ) {
		$v = $this->v( $key );
		return null === $v || ! is_numeric( $v ) ? null : max( $min, min( $max, (float) $v ) ) . 'px';
	}

	private function rule( $sel, array $decl, $phone = false ) {
		$decl = array_filter(
			$decl,
			function ( $v ) {
				return null !== $v && '' !== $v;
			}
		);
		if ( ! $decl ) {
			return;
		}
		$out = $sel . '{';
		foreach ( $decl as $k => $v ) {
			$out .= $k . ':' . $v . ';';
		}
		$out .= '}';
		if ( $phone ) {
			$this->phone[] = $out;
		} else {
			$this->css[] = $out;
		}
	}

	private static function pick( $v, array $ok ) {
		return null !== $v && in_array( (string) $v, $ok, true ) ? (string) $v : null;
	}

	/** Text settings of one kind of text (note, explanation, right, wrong answers). */
	private function text( $sel, $size, $transform, $decoration, $spacing, $weight, $p_size, $p_transform, $p_decoration, $p_spacing, $p_weight = '' ) {
		$tr = array( 'none', 'capitalize', 'uppercase', 'lowercase' );
		$de = array( 'none', 'overline', 'line-through', 'underline' );
		$we = array( 'normal', 'lighter', 'bold', 'bolder', '100', '200', '300', '400', '500', '600', '700', '800', '900' );
		$this->rule(
			$sel,
			array(
				'font-size'       => $this->px( $size, 8, 80 ),
				'text-transform'  => self::pick( $this->v( $transform ), $tr ),
				'text-decoration' => self::pick( $this->v( $decoration ), $de ),
				'letter-spacing'  => $this->px( $spacing, -5, 30 ),
				'font-weight'     => self::pick( $this->v( $weight ), $we ),
			)
		);
		$this->rule(
			$sel,
			array(
				'font-size'       => $this->px( $p_size, 8, 80 ),
				'text-transform'  => self::pick( $this->v( $p_transform ), $tr ),
				'text-decoration' => self::pick( $this->v( $p_decoration ), $de ),
				'letter-spacing'  => $this->px( $p_spacing, -5, 30 ),
				'font-weight'     => $p_weight ? self::pick( $this->v( $p_weight ), $we ) : null,
			),
			true
		);
	}

	private function build() {
		$s    = $this->s;
		$root = '.yx';
		$bs   = array( 'solid', 'dashed', 'dotted', 'double', 'groove', 'ridge' );

		// Theme: the shape of the exam theme (soft, classic, square, modern).
		$theme = (string) $this->v( 'exam_theme' );
		if ( $theme ) {
			$k     = array(
				'soft'    => 1,
				'classic' => 0.6,
				'square'  => 0.15,
				'modern'  => 1.3,
			);
			$shape = strtok( $theme, '_' );
			if ( isset( $k[ $shape ] ) ) {
				$this->rule( ':root', array( '--yl-k' => (string) $k[ $shape ] ) );
			}
		}
		// Size of the exam.
		$w = $this->v( 'exam_width' );
		if ( null !== $w && (float) $w > 0 ) {
			$unit = 'percentage' === $s['width_by_percentage_px'] ? '%' : 'px';
			$this->rule( '.yx-play,.yx-start,.yx-res', array( 'max-width' => min( 'px' === $unit ? 4000 : 100, (float) $w ) . $unit ) );
		}
		$pw = $this->px( 'phone_max_width', 0, 2000 );
		if ( $pw && '0px' !== $pw ) {
			$this->rule( '.yx-play,.yx-start,.yx-res', array( 'max-width' => $pw ), true );
		}
		$cw = $this->v( 'content_max_width' );
		if ( null !== $cw ) {
			$this->rule( '.yx-qs', array( 'max-width' => max( 30, min( 100, (float) $cw ) ) . '%' ) );
		}
		$cpw = $this->v( 'content_phone_max_width' );
		if ( null !== $cpw ) {
			$this->rule( '.yx-qs', array( 'max-width' => max( 30, min( 100, (float) $cpw ) ) . '%' ), true );
		}
		$this->rule( '.yx-card', array( 'min-height' => $this->px( 'exam_height', 0, 3000 ) ) );

		// Colours.
		$bg  = $this->color( 'background_color' );
		$ink = $this->color( 'exam_text_color' );
		$this->rule(
			$root,
			array(
				'--tile'    => $bg,
				'--ink'     => $ink,
				'--ink-2'   => $ink,
				'--pri-ink' => $this->color( 'exam_buttons_text_color' ),
			)
		);
		if ( null !== $this->v( 'border_radius' ) ) {
			$this->rule( ':root', array( '--yl-k' => (string) round( max( 0, min( 40, (float) $s['border_radius'] ) ) / 8, 2 ) ) );
		}
		// Shadow: a soft drop shadow (never a glow), or none.
		if ( empty( $s['box_shadow_on'] ) ) {
			$this->rule( '.yx-card,.yx-panel,.yx-side', array( 'box-shadow' => 'none' ) );
		} elseif ( null !== $this->v( 'exam_box_shadow_color' ) || null !== $this->v( 'box_shadow_x_offset' ) || null !== $this->v( 'box_shadow_y_offset' ) || null !== $this->v( 'box_shadow_z_offset' ) ) {
			$c = sanitize_hex_color( (string) $s['exam_box_shadow_color'] );
			$this->rule( '.yx-card,.yx-panel', array( 'box-shadow' => (int) $s['box_shadow_x_offset'] . 'px ' . (int) $s['box_shadow_y_offset'] . 'px ' . max( 0, (int) $s['box_shadow_z_offset'] ) . 'px ' . ( $c ? $c : '#c9c9c9' ) ) );
		}
		// Background image: on the start page, during the exam, on the result page.
		$img = ! empty( $s['background_image'] ) ? Config::media( $s['background_image'] ) : '';
		if ( $img ) {
			$where = array();
			if ( ! empty( $s['background_img_on_start_page'] ) ) {
				$where[] = 'body.yl-exam-page:not(.yx-playing):not(.yx-on-result)';
			}
			if ( ! empty( $s['background_img_during_the_exam'] ) ) {
				$where[] = 'body.yx-playing';
			}
			if ( ! empty( $s['background_img_in_finish_page'] ) ) {
				$where[] = 'body.yx-on-result';
			}
			if ( ! $where ) {
				$where[] = 'body.yl-exam-page';
			}
			$pos = preg_match( '/^(left|center|right) (top|center|bottom)$/', (string) $s['background_image_position'] ) ? (string) $s['background_image_position'] : 'center center';
			$this->rule( implode( ',', $where ), array( 'background' => 'var(--bg) url("' . esc_url_raw( $img ) . '") ' . $pos . ' / cover no-repeat fixed' ) );
		}
		// "Gradient": its two colours, flat.
		if ( ! empty( $s['background_gradient_on'] ) ) {
			$c1 = sanitize_hex_color( (string) $s['exam_background_gradient_color_1'] );
			$c2 = sanitize_hex_color( (string) $s['exam_background_gradient_color_2'] );
			$this->rule( 'body.yl-exam-page', array( 'background-color' => $c1 ) );
			$this->rule( '.yx-top', array( 'background-color' => $c2 ) );
		}
		// Border.
		if ( ! empty( $s['border_on'] ) ) {
			$c = sanitize_hex_color( (string) $s['border_color'] );
			$this->rule( '.yx-card,.yx-panel', array( 'border' => max( 0, min( 20, (int) $s['border_width'] ) ) . 'px ' . ( in_array( $s['border_style'], $bs, true ) ? $s['border_style'] : 'solid' ) . ' ' . ( $c ? $c : 'var(--line)' ) ) );
		}
		$this->rule( '.yx-start-img img', array( 'height' => $this->px( 'exam_image_height', 40, 1200 ) ) );

		// Title.
		$this->rule(
			'.yx-start h1,.yx-tt b',
			array(
				'text-transform' => self::pick( $this->v( 'title_transformation' ), array( 'uppercase', 'lowercase', 'capitalize', 'none' ) ),
			)
		);
		$this->rule( '.yx-start h1', array( 'font-size' => $this->px( 'title_font_size', 12, 96 ) ) );
		$this->rule( '.yx-start h1', array( 'font-size' => $this->px( 'title_phone_font_size', 12, 72 ) ), true );
		if ( ! empty( $s['title_text_shadow_on'] ) ) {
			$c = sanitize_hex_color( (string) $s['title_text_shadow_color'] );
			$this->rule( '.yx-start h1', array( 'text-shadow' => (int) $s['title_text_shadow_x_offset'] . 'px ' . (int) $s['title_text_shadow_y_offset'] . 'px ' . max( 0, (int) $s['title_text_shadow_z_offset'] ) . 'px ' . ( $c ? $c : '#333' ) ) );
		}

		// Questions.
		$qfs = $this->v( 'exam_question_font_size' );
		$this->rule( '.yx-qt', array( 'font-size' => $qfs && (float) $qfs > 0 ? max( 10, min( 64, (float) $qfs ) ) . 'px' : null ) );
		$this->rule(
			'.yx-qt',
			array(
				'font-size'   => $this->px( 'question_phone_font_size', 10, 48 ),
				'font-weight' => self::pick( $this->v( 'question_phone_font_weight' ), array( 'normal', 'bold', '300', '400', '500', '600', '700', '800' ) ),
			),
			true
		);
		$al = self::pick( $this->v( 'question_text_alignment' ), array( 'left', 'center', 'right' ) );
		if ( $al ) {
			$this->rule( '.yx-qt,.yx-qimg', array( 'text-align' => $al ) );
		}
		$iw = $this->v( 'exam_image_width' );
		if ( $iw && (float) $iw > 0 ) {
			$this->rule( '.yx-qimg img', array( 'width' => min( 'percentage' === $s['image_width_by_percentage_px'] ? 100 : 3000, (float) $iw ) . ( 'percentage' === $s['image_width_by_percentage_px'] ? '%' : 'px' ) ) );
		}
		$ih = $this->v( 'exam_image_height_2' );
		$this->rule(
			'.yx-qimg img',
			array(
				'height'        => $ih && (float) $ih > 0 ? min( 2000, (float) $ih ) . 'px' : null,
				'object-fit'    => self::pick( $this->v( 'exam_image_sizing' ), array( 'cover', 'contain', 'none', 'unset' ) ),
				'border-radius' => $this->px( 'question_image_border_radius', 0, 200 ),
			)
		);
		$iph = $this->v( 'question_image_height_phone' );
		$this->rule(
			'.yx-qimg img',
			array(
				'height'        => $iph && (float) $iph > 0 ? min( 2000, (float) $iph ) . 'px' : null,
				'border-radius' => $this->px( 'question_image_border_radius_phone', 0, 200 ),
			),
			true
		);

		// Answers.
		$this->rule( '.yx-opt', array( 'font-size' => $this->px( 'exam_answers_font_size', 10, 48 ) ) );
		$this->rule(
			'.yx-opt',
			array(
				'font-size'   => $this->px( 'answers_phone_font_size', 10, 48 ),
				'font-weight' => self::pick( $this->v( 'answers_phone_font_weight' ), array( 'normal', 'bold', '300', '400', '500', '600', '700', '800' ) ),
			),
			true
		);
		foreach ( array(
			array( 'exam_answers_view', 'grid_view_count', false ),
			array( 'answers_view_phone', 'grid_view_count_phone', true ),
		) as $g ) {
			if ( 'grid' === ( $s[ $g[0] ] ?? 'list' ) ) {
				$n    = (string) ( $s[ $g[1] ] ?? '2' );
				$cols = 'adaptive' === $n ? 'repeat(auto-fit,minmax(180px,1fr))' : 'repeat(' . max( 2, min( 4, (int) $n ) ) . ',minmax(0,1fr))';
				$this->rule(
					'.yx-opts.yx-l-list',
					array(
						'display'               => 'grid',
						'grid-template-columns' => $cols,
					),
					$g[2]
				);
			} elseif ( $g[2] && 'grid' === ( $s['exam_answers_view'] ?? 'list' ) ) {
				$this->rule( '.yx-opts.yx-l-list', array( 'display' => 'flex' ), true );
			}
		}
		if ( ! empty( $s['grid_image_view'] ) ) {
			$this->rule(
				'.yx-opt img',
				array(
					'order' => '-1',
					'width' => '100%',
				)
			);
		}
		if ( ! empty( $s['exam_disable_hover_effect'] ) ) {
			$this->rule(
				'.yx-opt:hover,.yx-tile:hover',
				array(
					'border-color' => 'var(--line)',
					'background'   => 'var(--tile)',
				)
			);
		}
		$this->rule(
			'.yx-opt',
			array(
				'padding'          => $this->px( 'exam_answers_padding', 0, 60 ) ? $this->px( 'exam_answers_padding', 0, 60 ) . ' calc(' . $this->px( 'exam_answers_padding', 0, 60 ) . ' + 8px)' : null,
				'margin-block-end' => null !== $this->v( 'exam_answers_margin' ) ? max( 0, min( 60, (int) $s['exam_answers_margin'] ) - 10 ) . 'px' : null,
			)
		);
		if ( empty( $s['exam_answers_border'] ) ) {
			$this->rule( '.yx-opt', array( 'border-color' => 'transparent' ) );
		} elseif ( null !== $this->v( 'exam_answers_border_width' ) || null !== $this->v( 'exam_answers_border_style' ) || null !== $this->v( 'exam_answers_border_color' ) ) {
			$c = sanitize_hex_color( (string) $s['exam_answers_border_color'] );
			$this->rule( '.yx-opt', array( 'border' => max( 0, min( 10, (int) $s['exam_answers_border_width'] ) ) . 'px ' . ( in_array( $s['exam_answers_border_style'], $bs, true ) ? $s['exam_answers_border_style'] : 'solid' ) . ' ' . ( $c ? $c : 'var(--line)' ) ) );
		}
		if ( ! empty( $s['exam_answers_box_shadow'] ) ) {
			$c = sanitize_hex_color( (string) $s['exam_answers_box_shadow_color'] );
			$this->rule( '.yx-opt', array( 'box-shadow' => (int) $s['answer_box_shadow_x_offset'] . 'px ' . (int) $s['answer_box_shadow_y_offset'] . 'px ' . max( 0, (int) $s['answer_box_shadow_z_offset'] ) . 'px ' . ( $c ? $c : 'rgba(0,0,0,.2)' ) ) );
		}
		$this->rule(
			'.yx-opt img,.yx-tile img',
			array(
				'height'     => $this->px( 'answer_img_height', 20, 800 ),
				'object-fit' => self::pick( $this->v( 'exam_answers_object_fit' ), array( 'cover', 'fill', 'contain', 'scale-down', 'none' ) ),
			)
		);

		// Buttons.
		$size = (string) $this->v( 'exam_buttons_size' );
		if ( $size ) {
			$pad = array(
				'small'  => '8px 14px',
				'medium' => '11px 20px',
			);
			$this->rule( '.yx-nav .yl-lbtn', array( 'padding' => $pad[ $size ] ?? null ) );
		}
		$pos = self::pick( $this->v( 'exam_buttons_position' ), array( 'flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly' ) );
		if ( $pos ) {
			$this->rule( '.yx-nav', array( 'justify-content' => $pos ) );
			$this->rule( '.yx-nav .yx-grow', array( 'display' => 'none' ) );
		}
		$this->rule(
			'.yx-nav .yl-lbtn',
			array(
				'font-size'     => $this->px( 'exam_buttons_font_size', 10, 40 ),
				'min-width'     => $this->v( 'exam_buttons_width' ) && (float) $s['exam_buttons_width'] > 0 ? min( 600, (float) $s['exam_buttons_width'] ) . 'px' : null,
				'padding'       => null !== $this->v( 'exam_buttons_left_right_padding' ) || null !== $this->v( 'exam_buttons_top_bottom_padding' ) ? max( 0, min( 60, (int) $s['exam_buttons_top_bottom_padding'] ) ) . 'px ' . max( 0, min( 120, (int) $s['exam_buttons_left_right_padding'] ) ) . 'px' : null,
				'border-radius' => $this->px( 'exam_buttons_border_radius', 0, 60 ),
			)
		);
		$this->rule(
			'.yx-nav .yl-lbtn',
			array(
				'font-size'     => $this->px( 'buttons_phone_font_size', 10, 40 ),
				'border-radius' => $this->px( 'buttons_phone_border_radius', 0, 60 ),
				'font-weight'   => self::pick( $this->v( 'buttons_phone_font_weight' ), array( 'normal', 'bold', '300', '400', '500', '600', '700', '800' ) ),
			),
			true
		);

		// Texts.
		$this->text( '.yx-hint,.yx-note,.yx-sub', 'exam_note_text_font_size', 'admin_note_text_transform', 'admin_note_text_decoration', 'admin_note_letter_spacing', 'admin_note_font_weight', 'note_text_phone_font_size', 'admin_note_phone_text_transform', 'admin_note_phone_text_decoration', 'admin_note_phone_letter_spacing', 'note_text_phone_font_weight' );
		$this->text( '.yx-fbex,.yx-expl', 'question_explanation_font_size', 'question_explanation_text_transform', 'question_explanation_text_decoration', 'question_explanation_letter_spacing', 'question_explanation_font_weight', 'question_explanation_phone_font_size', 'question_explanation_phone_text_transform', 'question_explanation_phone_text_decoration', 'question_explanation_phone_letter_spacing' );
		$this->text( '.yx-ans.ok span,.yx-fbbox.ok b', 'exam_right_answers_font_size', 'right_answer_text_transform', 'right_answers_text_decoration', 'right_answers_letter_spacing', 'right_answers_font_weight', 'right_answers_phone_font_size', 'right_answer_phone_text_transform', 'right_answers_phone_text_decoration', 'right_answers_phone_letter_spacing' );
		$this->text( '.yx-ans.b span,.yx-fbbox.b b', 'exam_wrong_answers_font_size', 'wrong_answer_text_transform', 'wrong_answers_text_decoration', 'wrong_answers_letter_spacing', 'wrong_answers_font_weight', 'wrong_answers_phone_font_size', 'wrong_answer_phone_text_transform', 'wrong_answers_phone_text_decoration', 'wrong_answers_phone_letter_spacing' );

		// The password box.
		$this->rule( '.yx-form input[name=password]', array( 'max-width' => $this->px( 'password_width', 80, 1200 ) ) );
	}

	/**
	 * The exam's CSS, for a <style> in the page head.
	 *
	 * @param int $exam_id Exam.
	 * @return string
	 */
	public static function css( $exam_id ) {
		$me = new self( $exam_id );
		$me->build();
		$out = implode( '', $me->css );
		if ( $me->phone ) {
			$out .= '@media (max-width:640px){' . implode( '', $me->phone ) . '}';
		}
		$custom = trim( wp_strip_all_tags( (string) ( $me->s['exam_custom_css'] ?? '' ) ) );
		if ( '' !== $custom ) {
			$out .= $custom;
		}
		// Nothing may close the style element.
		return str_ireplace( array( '</style', '<script' ), '', $out );
	}

	/** Body classes: the exam's own class, its progress bar style, right/wrong icon set, Yalla Academy look. */
	public static function classes( $exam_id ) {
		$s   = Exam::settings( $exam_id );
		$out = array( 'yx-pb-' . sanitize_html_class( (string) $s['exam_progress_bar_style'] ) );
		foreach ( preg_split( '/\s+/', (string) $s['exam_custom_class'] ) as $c ) {
			if ( '' !== $c ) {
				$out[] = sanitize_html_class( $c );
			}
		}
		if ( function_exists( 'yalla_ac_active' ) && yalla_ac_active() ) {
			$out[] = 'yx-academy';
		}
		if ( ! empty( $s['rtl_direction_on'] ) ) {
			$out[] = 'yx-rtl';
		}
		if ( ! empty( $s['exam_show_answers_caption'] ) ) {
			$out[] = 'yx-cap-' . ( 'inside' === $s['answer_img_caption_style'] ? 'in' : 'out' ) . '-' . ( 'top' === $s['answer_img_caption_position'] ? 'top' : 'bottom' );
		} else {
			$out[] = 'yx-nocap';
		}
		return array_filter( $out );
	}

	/** Light or dark for the exam: its own choice (core theme, then the exam theme), else ''. */
	public static function mode( $exam_id ) {
		$s = Exam::settings( $exam_id );
		if ( ! empty( $s['theme'] ) ) {
			return (string) $s['theme'];
		}
		$f = Registry::exam_field( 'exam_theme' );
		$t = (string) ( $s['exam_theme'] ?? '' );
		if ( '' !== $t && ( ! $f || (string) $f['default'] !== $t ) ) {
			return false !== strpos( $t, 'dark' ) ? 'dark' : 'light';
		}
		return '';
	}
}
