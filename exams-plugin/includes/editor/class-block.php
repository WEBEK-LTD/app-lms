<?php
/**
 * The block for the block editor: "Yalla Exams", one block with a choice of
 * what it shows (the same list and settings as the Yalla Editor widgets),
 * drawn on the server by the same renderers.
 *
 * Saved as <!-- wp:yalla-exams/widget {"widget":"leaderboard","settings":{…}} /-->.
 *
 * @package YallaExams
 */

namespace YallaExams\Editor;

use YallaExams\Core\UI;
use YallaExams\Frontend\Frontend;

defined( 'ABSPATH' ) || exit;

final class Block {

	const NAME = 'yalla-exams/widget';

	public function register() {
		add_action( 'init', array( __CLASS__, 'block' ), 30 );
	}

	public static function block() {
		if ( ! function_exists( 'register_block_type' ) ) {
			return;
		}
		wp_register_script( 'yalla-exams-block', UI::asset( 'js/front/block.js' ), array( 'wp-blocks', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-server-side-render', 'wp-i18n' ), YALLA_EXAMS_VERSION, true );
		wp_set_script_translations( 'yalla-exams-block', 'yalla-exams', YALLA_EXAMS_DIR . 'languages' );
		wp_register_style( 'yalla-exams-block', UI::asset( 'css/front/front.css' ), array(), YALLA_EXAMS_VERSION );
		register_block_type(
			self::NAME,
			array(
				'api_version'     => 2,
				'title'           => __( 'Yalla Exams', 'yalla-exams' ),
				'description'     => __( 'Exam lists, leaderboards, results, statistics, flashcards and more.', 'yalla-exams' ),
				'category'        => 'widgets',
				'icon'            => 'welcome-learn-more',
				'keywords'        => array( 'exam', 'quiz', 'leaderboard', 'results', 'flashcards' ),
				'editor_script'   => 'yalla-exams-block',
				'editor_style'    => 'yalla-exams-block',
				'attributes'      => array(
					'widget'   => array(
						'type'    => 'string',
						'default' => 'list',
					),
					'settings' => array(
						'type'    => 'object',
						'default' => array(),
					),
				),
				'supports'        => array(
					'html'  => false,
					'align' => array( 'wide', 'full' ),
				),
				'render_callback' => array( __CLASS__, 'render' ),
			)
		);
		add_action( 'enqueue_block_editor_assets', array( __CLASS__, 'data' ) );
	}

	/** What the block's settings panel offers (enqueue_block_editor_assets). */
	public static function data() {
		$out = array();
		foreach ( Widgets::defs() as $key => $d ) {
			$fields = array();
			foreach ( $d[3] as $id => $c ) {
				$f = array(
					'id'      => $id,
					'type'    => $c['type'],
					'label'   => $c['label'],
					'default' => $c['default'] ?? '',
				);
				if ( isset( $c['options'] ) ) {
					$f['options'] = array();
					foreach ( $c['options'] as $v => $l ) {
						$f['options'][] = array(
							'value' => (string) $v,
							'label' => is_array( $l ) ? (string) $l[0] : (string) $l,
						);
					}
				}
				if ( isset( $c['show_if'] ) ) {
					$f['show_if'] = $c['show_if'];
				}
				if ( isset( $c['min'] ) ) {
					$f['min'] = $c['min'];
					$f['max'] = $c['max'];
				}
				$fields[] = $f;
			}
			$out[] = array(
				'key'    => $key,
				'title'  => $d[0],
				'fields' => $fields,
			);
		}
		wp_add_inline_script( 'yalla-exams-block', 'window.yallaExamsBlock=' . wp_json_encode( array( 'widgets' => $out ), JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before' );
	}

	/**
	 * Draws the block.
	 *
	 * @param array $attrs Attributes.
	 * @return string HTML.
	 */
	public static function render( $attrs ) {
		$key  = isset( $attrs['widget'] ) ? sanitize_key( (string) $attrs['widget'] ) : 'list';
		$defs = Widgets::defs();
		if ( ! isset( $defs[ $key ] ) ) {
			return '';
		}
		$s = array();
		foreach ( $defs[ $key ][3] as $id => $c ) {
			$v        = isset( $attrs['settings'][ $id ] ) && is_scalar( $attrs['settings'][ $id ] ) ? (string) $attrs['settings'][ $id ] : (string) ( $c['default'] ?? '' );
			$s[ $id ] = sanitize_text_field( $v );
		}
		$edit = defined( 'REST_REQUEST' ) && REST_REQUEST;
		Frontend::enqueue();
		$html = Widgets::render( $key, $defs[ $key ][4], $s, array( 'edit' => $edit ) );
		if ( '' === trim( $html ) && $edit ) {
			$html = '<p class="yxf-edit-empty">' . esc_html( $defs[ $key ][0] ) . '</p>';
		}
		$wrap = function_exists( 'get_block_wrapper_attributes' ) ? get_block_wrapper_attributes() : 'class="wp-block-yalla-exams-widget"';
		return '<div ' . $wrap . '>' . $html . '</div>';
	}
}
