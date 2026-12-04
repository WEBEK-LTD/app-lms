<?php
/**
 * Exam popups: an exam that opens in a window over the site's pages.
 *
 * Exams › Exam popups lists them; each says which exam, where it shows
 * (every page, the home page, chosen pages or every page but those, by
 * content type), who sees it (everyone, guests, signed-in people), what opens
 * it (page load, a click on an element, leaving the page, scrolling, idling),
 * how often, and its size and look.
 *
 * [yalla_exam_popup id="3"] (the Popup trigger widget) is a button for a
 * saved popup; [yalla_exam_popup exam="12"] opens an exam without a saved one.
 *
 * Storage: private posts of type yl_exam_popup, the settings in meta _yx_popup.
 *
 * @package YallaExams
 */

namespace YallaExams\Popups;

use YallaExams\Core\Admin;
use YallaExams\Core\Post_Types;
use YallaExams\Core\Sanitizer;
use YallaExams\Core\UI;
use YallaExams\Frontend\Data;
use YallaExams\Frontend\Frontend;
use YallaExams\Frontend\View;
use YallaExams\Models\Exam;

defined( 'ABSPATH' ) || exit;

final class Popups {

	const VIEW   = 'exams-popups';
	const META   = '_yx_popup';
	const SAVE   = 'yalla_exams_popup_save';
	const COOKIE = 'yx_done_';

	/** @var int[] Popups already on this page. */
	private static $printed = array();

	public function register() {
		add_filter( 'yalla_exams_admin_views', array( __CLASS__, 'view' ) );
		add_action( 'admin_post_' . self::SAVE, array( __CLASS__, 'save' ) );
		add_action( 'wp_footer', array( __CLASS__, 'footer' ), 5 ); // Before the footer scripts (20): the assets are queued here.
		add_action( 'yalla_exams_submitted', array( __CLASS__, 'submitted' ) );
	}

	/* ------------------------------------------------------------ fields */

	/** Published exams to pick from: id => title. */
	public static function exam_options() {
		$out = array( '0' => __( '— Choose an exam —', 'yalla-exams' ) );
		foreach ( Data::exam_ids(
			array(
				'orderby' => 'title',
				'order'   => 'asc',
				'limit'   => 500,
			)
		) as $id ) {
			$out[ (string) $id ] = get_the_title( $id );
		}
		return $out;
	}

	/** The settings of a popup (fields in the registry format). */
	public static function fields() {
		$types = array();
		foreach ( get_post_types( array( 'public' => true ), 'objects' ) as $t ) {
			if ( 'attachment' !== $t->name ) {
				$types[ $t->name ] = $t->labels->name;
			}
		}
		$g1 = __( 'What and where', 'yalla-exams' );
		$g2 = __( 'When it opens', 'yalla-exams' );
		$g3 = __( 'Look', 'yalla-exams' );
		return array(
			'enabled'   => array( 'toggle', true, $g1, __( 'On', 'yalla-exams' ), __( 'Off: the popup shows nowhere, and its buttons do nothing.', 'yalla-exams' ) ),
			'exam'      => array( 'select', '0', $g1, __( 'Exam', 'yalla-exams' ), '', self::exam_options() ),
			'show_on'   => array(
				'seg',
				'all',
				$g1,
				__( 'Show on', 'yalla-exams' ),
				'',
				array(
					'all'    => __( 'Every page', 'yalla-exams' ),
					'home'   => __( 'Home page', 'yalla-exams' ),
					'only'   => __( 'Only the pages below', 'yalla-exams' ),
					'except' => __( 'Every page but those below', 'yalla-exams' ),
					'none'   => __( 'Only through its button', 'yalla-exams' ),
				),
			),
			'pages'     => array( 'text', '', $g1, __( 'Pages', 'yalla-exams' ), __( 'Ids of pages or posts, separated by commas, e.g. 12, 40.', 'yalla-exams' ) ),
			'types'     => array( 'checks', array(), $g1, __( 'Content types', 'yalla-exams' ), __( 'With “Every page”: only on these kinds of content. None ticked: all of them.', 'yalla-exams' ), $types ),
			'who'       => array(
				'seg',
				'all',
				$g1,
				__( 'Shown to', 'yalla-exams' ),
				'',
				array(
					'all'    => __( 'Everyone', 'yalla-exams' ),
					'guests' => __( 'Guests', 'yalla-exams' ),
					'signed' => __( 'Signed-in people', 'yalla-exams' ),
				),
			),
			'trigger'   => array(
				'seg',
				'load',
				$g2,
				__( 'Opens', 'yalla-exams' ),
				'',
				array(
					'load'   => __( 'After the page loads', 'yalla-exams' ),
					'click'  => __( 'On a click', 'yalla-exams' ),
					'exit'   => __( 'When leaving the page', 'yalla-exams' ),
					'scroll' => __( 'After scrolling', 'yalla-exams' ),
					'idle'   => __( 'After no activity', 'yalla-exams' ),
				),
			),
			'delay'     => array( 'number', 3, $g2, __( 'Wait', 'yalla-exams' ), __( 'Seconds after the page loads.', 'yalla-exams' ), null, 0, 600 ),
			'selector'  => array( 'text', '', $g2, __( 'Elements that open it', 'yalla-exams' ), __( 'A CSS selector such as .take-test or #quiz-button. Any element with data-yalla-exam-popup="this popup’s id" works too.', 'yalla-exams' ) ),
			'scroll'    => array( 'number', 50, $g2, __( 'Scrolled', 'yalla-exams' ), __( 'Percent of the page.', 'yalla-exams' ), null, 1, 100 ),
			'idle'      => array( 'number', 30, $g2, __( 'No activity for', 'yalla-exams' ), __( 'Seconds.', 'yalla-exams' ), null, 5, 3600 ),
			'repeat'    => array(
				'seg',
				'session',
				$g2,
				__( 'Opens again', 'yalla-exams' ),
				__( 'For triggers other than a click.', 'yalla-exams' ),
				array(
					'always'  => __( 'On every page view', 'yalla-exams' ),
					'session' => __( 'Once per visit', 'yalla-exams' ),
					'day'     => __( 'Once a day', 'yalla-exams' ),
					'once'    => __( 'Only once', 'yalla-exams' ),
				),
			),
			'hide_done' => array( 'toggle', true, $g2, __( 'Stop after the exam is taken', 'yalla-exams' ), __( 'Once someone finishes the exam, the popup no longer opens by itself for them.', 'yalla-exams' ) ),
			'width'     => array( 'number', 760, $g3, __( 'Width', 'yalla-exams' ), __( 'Pixels. Phones use the full width.', 'yalla-exams' ), null, 320, 1600 ),
			'height'    => array( 'number', 0, $g3, __( 'Height', 'yalla-exams' ), __( 'Pixels. 0: as tall as the exam, up to the screen.', 'yalla-exams' ), null, 0, 2000 ),
			'position'  => array(
				'seg',
				'center',
				$g3,
				__( 'Position', 'yalla-exams' ),
				'',
				array(
					'center' => __( 'Centre', 'yalla-exams' ),
					'end'    => __( 'Bottom corner', 'yalla-exams' ),
					'sheet'  => __( 'Bottom sheet', 'yalla-exams' ),
				),
			),
			'radius'    => array( 'number', -1, $g3, __( 'Corner radius', 'yalla-exams' ), __( 'Pixels. -1: the theme’s.', 'yalla-exams' ), null, -1, 60 ),
			'bg'        => array( 'color', '', $g3, __( 'Background', 'yalla-exams' ), __( 'Empty: the theme’s surface.', 'yalla-exams' ) ),
			'dim'       => array( 'toggle', true, $g3, __( 'Dim the page behind', 'yalla-exams' ), '' ),
			'button'    => array( 'text', '', $g3, __( 'Button text', 'yalla-exams' ), __( 'For the popup’s button widget and shortcode. Empty: “Take the exam”.', 'yalla-exams' ) ),
		);
	}

	/** A field in the registry format. */
	public static function field( $key ) {
		$d = self::fields()[ $key ];
		$f = array(
			'type'    => $d[0],
			'default' => $d[1],
			'group'   => $d[2],
			'label'   => $d[3],
			'help'    => $d[4],
		);
		if ( ! empty( $d[5] ) ) {
			$f['options'] = $d[5];
		}
		if ( isset( $d[6] ) ) {
			$f['min'] = $d[6];
			$f['max'] = $d[7];
		}
		$show = array(
			'pages'    => array( 'show_on' => array( 'only', 'except' ) ),
			'types'    => array( 'show_on' => array( 'all', 'except' ) ),
			'delay'    => array( 'trigger' => array( 'load' ) ),
			'selector' => array( 'trigger' => array( 'click' ) ),
			'scroll'   => array( 'trigger' => array( 'scroll' ) ),
			'idle'     => array( 'trigger' => array( 'idle' ) ),
		);
		if ( isset( $show[ $key ] ) ) {
			$f['show_if'] = $show[ $key ];
		}
		return $f;
	}

	/** A popup's settings. */
	public static function get( $id ) {
		$saved = get_post_meta( (int) $id, self::META, true );
		$out   = array();
		foreach ( self::fields() as $k => $d ) {
			$out[ $k ] = is_array( $saved ) && array_key_exists( $k, $saved ) ? $saved[ $k ] : $d[1];
		}
		$out['id']    = (int) $id;
		$out['title'] = get_the_title( (int) $id );
		return $out;
	}

	/** Every popup: id => settings. */
	public static function all() {
		$out = array();
		foreach ( get_posts(
			array(
				'post_type'      => Post_Types::POPUP,
				'post_status'    => 'any',
				'posts_per_page' => 200, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page -- a bounded list for a picker.
				'fields'         => 'ids',
				'orderby'        => 'date',
				'order'          => 'DESC',
			)
		) as $id ) {
			$out[ (int) $id ] = self::get( $id );
		}
		return $out;
	}

	/* ------------------------------------------------------------ admin */

	public static function view( $views ) {
		$views[ self::VIEW ] = array(
			'label'    => __( 'Exam popups', 'yalla-exams' ),
			'icon'     => 'monitor-smartphone',
			'cap'      => 'edit_yalla_exams',
			'template' => 'front/admin-popups',
			'licensed' => true,
		);
		return $views;
	}

	/** Saves (or deletes, or switches) a popup. */
	public static function save() {
		$id = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		if ( ! isset( $_POST['_yxnonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['_yxnonce'] ) ), self::SAVE . $id ) ) {
			wp_die( esc_html__( 'The page was open too long. Go back and try again.', 'yalla-exams' ), '', array( 'response' => 403 ) );
		}
		if ( ! current_user_can( 'edit_yalla_exams' ) || ( $id && Post_Types::POPUP !== get_post_type( $id ) ) ) {
			wp_die( esc_html__( 'You can’t do that.', 'yalla-exams' ), '', array( 'response' => 403 ) );
		}
		if ( ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', __( 'Your Yallapp plan for Yalla Exams isn’t active, so popups can’t be changed.', 'yalla-exams' ) ) );
			wp_safe_redirect( Admin::url( self::VIEW ) );
			exit;
		}
		$do = isset( $_POST['do'] ) ? sanitize_key( wp_unslash( $_POST['do'] ) ) : 'save';
		if ( 'delete' === $do && $id ) {
			wp_delete_post( $id, true );
			Admin::flash( array( 'ok', __( 'Popup deleted.', 'yalla-exams' ) ) );
			wp_safe_redirect( Admin::url( self::VIEW ) );
			exit;
		}
		if ( 'toggle' === $do && $id ) {
			$s            = self::get( $id );
			$s['enabled'] = ! $s['enabled'];
			unset( $s['id'], $s['title'] );
			update_post_meta( $id, self::META, $s );
			wp_safe_redirect( Admin::url( self::VIEW ) );
			exit;
		}
		$in  = isset( $_POST['s'] ) && is_array( $_POST['s'] ) ? wp_unslash( $_POST['s'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each field is cleaned by Sanitizer::field().
		$out = array();
		foreach ( array_keys( self::fields() ) as $k ) {
			$v         = Sanitizer::field( self::field( $k ), $in[ $k ] ?? ( 'checks' === self::fields()[ $k ][0] ? array() : '' ) );
			$out[ $k ] = is_wp_error( $v ) ? self::fields()[ $k ][1] : $v;
		}
		$out['pages'] = implode( ', ', View::ids( (string) $out['pages'] ) );
		$title        = isset( $_POST['title'] ) ? sanitize_text_field( wp_unslash( $_POST['title'] ) ) : '';
		if ( '' === $title ) {
			$title = (int) $out['exam'] ? get_the_title( (int) $out['exam'] ) : __( 'Exam popup', 'yalla-exams' );
		}
		$post = array(
			'post_type'   => Post_Types::POPUP,
			'post_status' => 'publish',
			'post_title'  => mb_substr( $title, 0, 200 ),
		);
		if ( $id ) {
			$post['ID'] = $id;
			wp_update_post( $post );
		} else {
			$id = (int) wp_insert_post( $post );
		}
		if ( $id ) {
			update_post_meta( $id, self::META, $out );
		}
		Admin::flash( array( 'ok', __( 'Popup saved.', 'yalla-exams' ) ) );
		wp_safe_redirect( Admin::url( self::VIEW, array( 'id' => $id ) ) );
		exit;
	}

	/* ------------------------------------------------------------ front */

	/** Does a popup belong on this page, for this person? */
	private static function matches( array $p ) {
		if ( empty( $p['enabled'] ) || ! (int) $p['exam'] || 'none' === $p['show_on'] ) {
			return false;
		}
		if ( ( 'guests' === $p['who'] && is_user_logged_in() ) || ( 'signed' === $p['who'] && ! is_user_logged_in() ) ) {
			return false;
		}
		$here  = is_singular() ? (int) get_queried_object_id() : 0;
		$pages = View::ids( (string) $p['pages'] );
		// Never over the exam's own page.
		if ( $here && $here === (int) $p['exam'] ) {
			return false;
		}
		switch ( $p['show_on'] ) {
			case 'home':
				return is_front_page() || is_home();
			case 'only':
				return $here && in_array( $here, $pages, true );
			case 'except':
				if ( $here && in_array( $here, $pages, true ) ) {
					return false;
				}
				break;
		}
		$types = array_filter( (array) $p['types'] );
		return ! $types || ( is_singular() && in_array( get_post_type(), $types, true ) );
	}

	/** Has the current person finished this exam (signed in, or this browser)? */
	private static function done( $exam ) {
		if ( isset( $_COOKIE[ self::COOKIE . (int) $exam ] ) ) {
			return true;
		}
		$uid = get_current_user_id();
		return $uid && Data::count(
			array(
				'exams'  => array( (int) $exam ),
				'user'   => $uid,
				'status' => 'finished',
			)
		) > 0;
	}

	/** The exam's address inside a popup. */
	private static function src( $exam ) {
		return add_query_arg( 'yl_embed', '1', get_permalink( (int) $exam ) );
	}

	/**
	 * A popup window.
	 *
	 * @param array $p     Settings (exam, width, height, position, radius, bg, dim, trigger…).
	 * @param bool  $auto  It opens by itself (else only by its buttons).
	 * @return string HTML.
	 */
	public static function dialog( array $p, $auto ) {
		$exam  = (int) $p['exam'];
		$key   = ! empty( $p['id'] ) ? (string) (int) $p['id'] : 'e' . $exam;
		$style = array( '--yxf-pop-w:' . max( 320, min( 1600, (int) $p['width'] ) ) . 'px' );
		if ( (int) $p['height'] > 0 ) {
			$style[] = '--yxf-pop-h:' . min( 2000, (int) $p['height'] ) . 'px';
		}
		if ( (int) $p['radius'] >= 0 ) {
			$style[] = '--yxf-pop-r:' . min( 60, (int) $p['radius'] ) . 'px';
		}
		$bg = sanitize_hex_color( (string) $p['bg'] );
		if ( $bg ) {
			$style[] = '--yxf-pop-bg:' . $bg;
		}
		$attrs = array(
			'data-yx-pop'  => $key,
			'data-exam'    => (string) $exam,
			'data-src'     => self::src( $exam ),
			'data-trigger' => $auto ? (string) $p['trigger'] : 'button',
			'data-delay'   => (string) (int) $p['delay'],
			'data-scroll'  => (string) (int) $p['scroll'],
			'data-idle'    => (string) (int) $p['idle'],
			'data-repeat'  => (string) $p['repeat'],
			'data-sel'     => (string) $p['selector'],
			'data-done'    => ! empty( $p['hide_done'] ) ? '1' : '',
		);
		$out   = '<dialog class="yxf yxf-pop is-' . esc_attr( in_array( $p['position'], array( 'center', 'end', 'sheet' ), true ) ? $p['position'] : 'center' ) . ( ! empty( $p['dim'] ) ? ' is-dim' : '' ) . ( Frontend::academy() ? ' yxf-ac' : '' ) . '" style="' . esc_attr( implode( ';', $style ) ) . '" aria-label="' . esc_attr( get_the_title( $exam ) ) . '"';
		foreach ( $attrs as $k => $v ) {
			$out .= ' ' . $k . '="' . ( 'data-src' === $k ? esc_url( $v ) : esc_attr( $v ) ) . '"';
		}
		$out .= '><div class="yxf-pop-box"><div class="yxf-pop-hd"><b>' . esc_html( get_the_title( $exam ) ) . '</b><button type="button" class="yxf-ibtn" data-yx-pop-close aria-label="' . esc_attr__( 'Close', 'yalla-exams' ) . '">' . UI::icon( 'x', 20 ) . '</button></div><div class="yxf-pop-body"><iframe title="' . esc_attr( get_the_title( $exam ) ) . '" allow="fullscreen" allowfullscreen></iframe></div></div></dialog>';
		return $out;
	}

	/** Prints the popups of this page. */
	public static function footer() {
		if ( is_admin() || is_feed() || ( isset( $_GET['yl_embed'] ) ) || ( function_exists( 'yalla_editor_preview_id' ) && yalla_editor_preview_id() ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- reading the page mode.
			return;
		}
		$html = '';
		foreach ( self::all() as $id => $p ) {
			if ( in_array( $id, self::$printed, true ) || ! self::matches( $p ) || ! View::valid_exams( array( (int) $p['exam'] ) ) ) {
				continue;
			}
			if ( 'click' !== $p['trigger'] && ! empty( $p['hide_done'] ) && self::done( (int) $p['exam'] ) ) {
				continue;
			}
			self::$printed[] = $id;
			$html           .= self::dialog( $p, true );
		}
		if ( '' !== $html ) {
			Frontend::enqueue();
			echo $html; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in dialog().
		}
	}

	/** Remembers in this browser that the exam was finished (for "Stop after the exam is taken"). */
	public static function submitted( $a ) {
		if ( is_array( $a ) && ! empty( $a['exam_id'] ) && ! headers_sent() ) {
			setcookie( self::COOKIE . (int) $a['exam_id'], '1', time() + YEAR_IN_SECONDS, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), false );
		}
	}

	/**
	 * The popup button ([yalla_exam_popup], the Popup trigger widget).
	 *
	 * @param array $a id (saved popup) or exam; text; style (button|link).
	 * @return string HTML.
	 */
	public static function button( array $a ) {
		$pid = (int) ( $a['id'] ?? 0 );
		if ( $pid && Post_Types::POPUP === get_post_type( $pid ) ) {
			$p = self::get( $pid );
			if ( empty( $p['enabled'] ) ) {
				return View::edit_note( $a, __( 'This popup is off.', 'yalla-exams' ) );
			}
		} else {
			$exam = (int) ( $a['exam'] ?? 0 );
			$p    = array(
				'exam'      => $exam,
				'width'     => (int) ( $a['width'] ?? 760 ),
				'height'    => (int) ( $a['height'] ?? 0 ),
				'position'  => 'center',
				'radius'    => -1,
				'bg'        => '',
				'dim'       => true,
				'trigger'   => 'click',
				'delay'     => 0,
				'scroll'    => 50,
				'idle'      => 30,
				'repeat'    => 'always',
				'selector'  => '',
				'hide_done' => false,
				'button'    => '',
			);
		}
		if ( ! View::valid_exams( array( (int) $p['exam'] ) ) ) {
			return View::edit_note( $a, __( 'Choose a popup or an exam.', 'yalla-exams' ) );
		}
		$key  = $pid ? (string) $pid : 'e' . (int) $p['exam'];
		$text = isset( $a['text'] ) && '' !== (string) $a['text'] ? (string) $a['text'] : ( '' !== (string) $p['button'] ? (string) $p['button'] : __( 'Take the exam', 'yalla-exams' ) );
		$link = isset( $a['style'] ) && 'link' === $a['style'];
		$out  = '<button type="button" class="' . ( $link ? 'yxf-link' : 'yxf-btn yxf-btn-pri' ) . '" data-yalla-exam-popup="' . esc_attr( $key ) . '" aria-haspopup="dialog">' . ( $link ? '' : UI::icon( 'play', 17 ) ) . '<span>' . esc_html( $text ) . '</span></button>';
		// The window itself, once per page (the editor shows only the button).
		if ( empty( $a['_edit'] ) && ! in_array( $pid ? $pid : -1 * (int) $p['exam'], self::$printed, true ) ) {
			self::$printed[] = $pid ? $pid : -1 * (int) $p['exam'];
			$out            .= self::dialog( $p, false );
		}
		return $out;
	}
}
