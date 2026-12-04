<?php
/**
 * Package WP5: every public surface of Yalla Exams outside the exam page.
 *
 * - Shortcodes (Frontend\Shortcodes): lists and grids of exams, categories,
 *   leaderboards and ranks, results, statistics and charts, flashcards,
 *   Build your exam, Pick categories, requests, the student dashboard,
 *   certificate check, sign-in and sign-up, paid exams, points.
 * - Yalla Editor widgets (Editor\Widgets) and a block (Editor\Block), drawn
 *   by the same renderers (Frontend\View).
 * - Exam popups (Popups\Popups) and exam chains (Chains\Chains), each with
 *   its admin screen; front-end exam requests and their approval screen
 *   (Frontend\Requests).
 * - REST under yalla-exams/v1/front/… (Frontend\Front_Rest).
 *
 * Templates: templates/front/*.php, overridable from the theme's
 * yalla-exams/front/*.php.
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

use YallaExams\Core\Design;
use YallaExams\Core\Rest;
use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;

final class Frontend {

	/** Style and script handles. */
	const HANDLE = 'yalla-exams-front';

	/** @var bool Whether the assets are already queued. */
	private static $queued = false;

	public function register() {
		add_action( 'init', array( Shortcodes::class, 'register' ), 20 );
		add_action( 'wp_enqueue_scripts', array( $this, 'maybe_assets' ), 25 );
		add_action( 'rest_api_init', array( Front_Rest::class, 'routes' ) );
		add_filter( 'yalla_exams_general_settings', array( Settings_Ext::class, 'general' ) );
		add_filter( 'yalla_exams_exam_settings', array( Settings_Ext::class, 'exam' ) );
		add_filter( 'yalla_exams_save_settings', array( Settings_Ext::class, 'save' ) );
		( new \YallaExams\Editor\Widgets() )->register();
		( new \YallaExams\Editor\Block() )->register();
		( new \YallaExams\Popups\Popups() )->register();
		( new \YallaExams\Chains\Chains() )->register();
		( new Requests() )->register();
		( new Generate() )->register();
		( new Account() )->register();
	}

	/** The Yalla Academy look is on. */
	public static function academy() {
		return function_exists( 'yalla_ac_active' ) && yalla_ac_active();
	}

	/** The Yalla theme (any look) is on. */
	public static function yalla_theme() {
		return function_exists( 'yalla_theme_style' );
	}

	/**
	 * Queues the style and the script (also from a renderer, late in the page:
	 * WordPress then prints them in the footer).
	 */
	public static function enqueue() {
		if ( self::$queued ) {
			return;
		}
		self::$queued = true;
		wp_enqueue_style( self::HANDLE, UI::asset( 'css/front/front.css' ), array(), YALLA_EXAMS_VERSION );
		wp_enqueue_script( self::HANDLE, UI::asset( 'js/front/front.js' ), array( 'wp-i18n' ), YALLA_EXAMS_VERSION, array( 'in_footer' => true ) );
		wp_set_script_translations( self::HANDLE, 'yalla-exams', YALLA_EXAMS_DIR . 'languages' );
		$icons = array();
		foreach ( array( 'x', 'check', 'chevron-right', 'arrow-left', 'arrow-right', 'rotate-ccw', 'maximize', 'minimize', 'circle-check', 'triangle-alert', 'trash-2', 'plus', 'download', 'shuffle', 'eye', 'eye-off', 'info', 'clock', 'file-text' ) as $n ) {
			// Only the path data: the script draws the icons with createElementNS.
			preg_match_all( '/\sd="([^"]+)"/', (string) ( UI::icons()[ $n ] ?? '' ), $m );
			$icons[ $n ] = $m[1];
		}
		wp_localize_script(
			self::HANDLE,
			'yallaExamsFront',
			array(
				'rest'   => esc_url_raw( Rest::url( 'front/' ) ),
				'nonce'  => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
				'signed' => is_user_logged_in(),
				'rtl'    => is_rtl(),
				'icons'  => $icons,
			)
		);
		// Without the Yalla theme: the brand colour of Yalla LMS or of this plugin.
		if ( ! self::yalla_theme() ) {
			wp_add_inline_style( self::HANDLE, wp_strip_all_tags( Design::css() ) );
		}
	}

	/** Queues the assets in <head> when the page holds one of our surfaces. */
	public function maybe_assets() {
		if ( self::needed() ) {
			self::enqueue();
		}
	}

	/** Does this page show a surface of ours (shortcode, block, Yalla Editor widget, its preview)? */
	private static function needed() {
		if ( function_exists( 'yalla_editor_preview_id' ) && yalla_editor_preview_id() ) {
			return true;
		}
		if ( ! is_singular() ) {
			return false;
		}
		$post = get_post();
		if ( ! $post ) {
			return false;
		}
		$content = (string) $post->post_content;
		foreach ( Shortcodes::tags() as $tag ) {
			if ( has_shortcode( $content, $tag ) ) {
				return true;
			}
		}
		if ( false !== strpos( $content, '<!-- wp:yalla-exams/' ) ) {
			return true;
		}
		if ( function_exists( 'yalla_editor_output_data' ) && function_exists( 'yalla_editor_shows' ) && yalla_editor_shows( $post->ID ) ) {
			$data = yalla_editor_output_data( $post->ID );
			return \YallaExams\Editor\Widgets::used( isset( $data['els'] ) ? (array) $data['els'] : array() );
		}
		return false;
	}
}
