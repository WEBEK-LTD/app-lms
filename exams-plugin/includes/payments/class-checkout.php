<?php
/**
 * Buying a single exam.
 *
 * - The checkout page: ?yalla_exam_pay={exam} (and the shortcode
 *   [yalla_exam_buy id=""]): the price and one button per payment method.
 * - Starting a payment: admin-post yalla_exams_checkout (signed in, nonce per
 *   exam). The amount comes from the exam's settings, never from the form.
 * - Coming back: ?yalla_exam_return={gateway}&order=&k= (the order's own key):
 *   the server asks the gateway what was paid, then Orders::paid().
 * - Webhooks: POST /yalla-exams/v1/pay/webhook/{gateway}, signature checked.
 *
 * @package YallaExams
 */

namespace YallaExams\Payments;

use WP_Error;
use WP_REST_Request;
use WP_REST_Response;
use YallaExams\Core\Design;
use YallaExams\Core\Rest;
use YallaExams\Core\UI;
use YallaExams\Models\Exam;
use YallaExams\Models\Order;

defined( 'ABSPATH' ) || exit;

final class Checkout {

	const PAGE   = 'yalla_exam_pay';
	const RETURN = 'yalla_exam_return';
	const START  = 'yalla_exams_checkout';

	public function register() {
		add_action( 'template_redirect', array( $this, 'route' ), 1 );
		add_action( 'admin_post_' . self::START, array( $this, 'start' ) );
		add_action( 'admin_post_nopriv_' . self::START, array( $this, 'sign_in_first' ) );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_shortcode( 'yalla_exam_buy', array( $this, 'shortcode' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'pay_button' ), 30 );
	}

	/* -------------------------------------------------------------- the page */

	/** The checkout and return addresses are handled before the theme. */
	public function route() {
		// phpcs:disable WordPress.Security.NonceVerification -- public pages; the return checks the order's own key.
		if ( isset( $_GET[ self::RETURN ] ) ) {
			$this->back( sanitize_key( wp_unslash( $_GET[ self::RETURN ] ) ), wp_unslash( $_GET ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- each gateway reads only its own keys and cleans them.
			return;
		}
		if ( empty( $_GET[ self::PAGE ] ) ) {
			return;
		}
		$exam    = absint( $_GET[ self::PAGE ] );
		$attempt = isset( $_GET['attempt'] ) ? absint( $_GET['attempt'] ) : 0;
		$error   = isset( $_GET['pay_error'] ) ? sanitize_key( wp_unslash( $_GET['pay_error'] ) ) : '';
		// phpcs:enable
		if ( Exam::TYPE !== get_post_type( $exam ) || 'publish' !== get_post_status( $exam ) ) {
			return;
		}
		self::page( $exam, $attempt, $error );
		exit;
	}

	/** Messages for ?pay_error=. */
	public static function errors() {
		return array(
			'cancelled' => __( 'The payment was cancelled. Nothing was charged.', 'yalla-exams' ),
			'unpaid'    => __( 'The payment isn’t complete yet. If you paid, it will show up in a few minutes.', 'yalla-exams' ),
			'amount'    => __( 'The amount paid doesn’t match the price, so access wasn’t given. Contact the site owner.', 'yalla-exams' ),
			'gateway'   => __( 'The payment couldn’t be started. Try again, or choose another way to pay.', 'yalla-exams' ),
			'check'     => __( 'The payment couldn’t be checked. If you paid, it will show up in a few minutes.', 'yalla-exams' ),
		);
	}

	/** Prints the whole checkout page. */
	public static function page( $exam_id, $attempt = 0, $error = '' ) {
		nocache_headers();
		$title = get_the_title( $exam_id );
		Design::enqueue_fonts();
		wp_enqueue_style( 'yalla-exams-learn', UI::asset( 'css/player/learn.css' ), array(), YALLA_EXAMS_VERSION );
		wp_enqueue_style( 'yalla-exams-player', UI::asset( 'css/player/player.css' ), array( 'yalla-exams-learn' ), YALLA_EXAMS_VERSION );
		wp_enqueue_style( 'yalla-exams-pay', plugins_url( 'assets/checkout.css', __FILE__ ), array( 'yalla-exams-player' ), YALLA_EXAMS_VERSION );
		add_filter(
			'document_title_parts',
			function ( $t ) use ( $title ) {
				/* translators: %s: exam */
				$t['title'] = sprintf( __( 'Buy %s', 'yalla-exams' ), $title );
				return $t;
			}
		);
		$brand = Design::brand();
		$mode  = Design::mode();
		?><!doctype html>
<html <?php language_attributes(); ?> data-yl-theme="<?php echo esc_attr( in_array( $mode, array( 'light', 'dark' ), true ) ? $mode : 'auto' ); ?>">
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
		<?php wp_head(); ?>
		<?php Design::head(); ?>
<style id="yalla-exam-style">:root{--yl-brand:<?php echo esc_html( $brand ? $brand : '#3DDC97' ); ?>;--yl-brand-ink:<?php echo esc_html( Design::ink( $brand ? $brand : '#3DDC97' ) ); ?>}</style>
</head>
<body <?php body_class( 'yl-learn-page yl-exam-page yx-pay-page' ); ?><?php echo is_rtl() ? ' dir="rtl"' : ''; ?>>
		<?php wp_body_open(); ?>
<div class="yx">
<header class="yx-top">
	<a class="yl-lbtn yl-sq" href="<?php echo esc_url( get_permalink( $exam_id ) ); ?>" aria-label="<?php esc_attr_e( 'Back to the exam', 'yalla-exams' ); ?>"><?php UI::e_icon( 'arrow-left', 18, 'yl-dir' ); ?></a>
	<div class="yx-tt"><span><?php echo esc_html( get_bloginfo( 'name' ) ); ?></span><b><?php echo esc_html( $title ); ?></b></div>
	<span class="yx-grow"></span>
</header>
<main class="yx-start yxp" id="yx-main">
		<?php echo self::box( $exam_id, $attempt, $error, true ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside box(). ?>
</main>
</div>
		<?php wp_footer(); ?>
</body>
</html>
		<?php
	}

	/**
	 * The price and the buttons (the page and the shortcode).
	 *
	 * @param int    $exam_id Exam.
	 * @param int    $attempt Attempt paid for (pay after).
	 * @param string $error   ?pay_error.
	 * @param bool   $full    On the checkout page (with the heading).
	 * @return string HTML.
	 */
	public static function box( $exam_id, $attempt = 0, $error = '', $full = false ) {
		$uid    = get_current_user_id();
		$offers = Paywall::offers( $exam_id );
		$after  = $attempt && Paywall::after( $exam_id );
		$a      = $after ? Paywall::attempt_for( $attempt, $exam_id, $uid ) : null;
		$has    = $uid ? Paywall::access( $exam_id, $uid ) : null;
		$out    = '';
		if ( $full ) {
			$out .= '<span class="yx-eyebrow">' . esc_html( $after ? __( 'Pay to see your result', 'yalla-exams' ) : __( 'Buy this exam', 'yalla-exams' ) ) . '</span>';
			$out .= '<div class="yx-start-hd"><h1>' . esc_html( get_the_title( $exam_id ) ) . '</h1></div>';
		}
		$errors = self::errors();
		if ( '' !== $error && isset( $errors[ $error ] ) ) {
			$out .= '<p class="yx-err" role="alert">' . esc_html( $errors[ $error ] ) . '</p>';
		}
		if ( ! $offers ) {
			return $out . '<div class="yx-block">' . UI::icon( 'lock', 20 ) . '<p>' . esc_html__( 'This exam isn’t for sale right now.', 'yalla-exams' ) . '</p></div>';
		}
		if ( $has && ( ! $after || ( $a && ! Paywall::unpaid_after( $a ) ) ) ) {
			return $out . '<div class="yx-block">' . UI::icon( 'circle-check', 20 ) . '<p>' . esc_html__( 'You already have access to this exam.', 'yalla-exams' ) . '</p><a class="yl-lbtn pri" href="' . esc_url( $a ? add_query_arg( 'result', $a['token'], get_permalink( $exam_id ) ) : get_permalink( $exam_id ) ) . '">' . esc_html__( 'Open the exam', 'yalla-exams' ) . '</a></div>';
		}
		$first = reset( $offers );
		$out  .= '<div class="yxp-grid">';
		$out  .= '<section class="yx-panel yxp-sum" aria-label="' . esc_attr__( 'What you get', 'yalla-exams' ) . '">';
		$out  .= '<div class="yx-facts">';
		$out  .= '<div>' . UI::icon( 'credit-card', 18 ) . '<b dir="ltr">' . esc_html( Money::format( $first['amount'], $first['currency'] ) ) . '</b><span>' . esc_html__( 'Price', 'yalla-exams' ) . '</span></div>';
		$out  .= '<div>' . UI::icon( 'ticket', 18 ) . '<b>' . esc_html( Paywall::terms_line( $first ) ) . '</b><span>' . esc_html__( 'Access', 'yalla-exams' ) . '</span></div>';
		$out  .= '</div>';
		$lead  = trim( wp_strip_all_tags( (string) get_post_field( 'post_excerpt', $exam_id ) ) );
		if ( '' !== $lead ) {
			$out .= '<p class="yx-lead">' . esc_html( $lead ) . '</p>';
		}
		$out .= '<div class="yx-rules">';
		$out .= '<div>' . UI::icon( 'shield-check', 18 ) . '<p><b>' . esc_html__( 'Paid on the payment provider’s page', 'yalla-exams' ) . '</b>' . esc_html__( 'Your card details never reach this site.', 'yalla-exams' ) . '</p></div>';
		$out .= '<div>' . UI::icon( 'clock', 18 ) . '<p><b>' . esc_html__( 'Access right after paying', 'yalla-exams' ) . '</b>' . esc_html( $after ? __( 'You come back to your result.', 'yalla-exams' ) : __( 'You come back to the exam, ready to start.', 'yalla-exams' ) ) . '</p></div>';
		$out .= '</div></section>';

		$out .= '<aside class="yx-panel yx-go yxp-pay" aria-labelledby="yxp-h"><h2 id="yxp-h">' . esc_html__( 'Choose how to pay', 'yalla-exams' ) . '</h2>';
		if ( ! $uid ) {
			$here = self::url( $exam_id, $attempt );
			$out .= '<div class="yx-block">' . UI::icon( 'user', 20 ) . '<p>' . esc_html__( 'Sign in first. What you buy stays on your account.', 'yalla-exams' ) . '</p><a class="yl-lbtn pri" href="' . esc_url( wp_login_url( $here ) ) . '">' . esc_html__( 'Sign in', 'yalla-exams' ) . '</a></div></aside></div>';
			return $out;
		}
		$out .= '<div class="yxp-list">';
		foreach ( $offers as $k => $o ) {
			$price = Money::format( $o['amount'], $o['currency'] );
			$note  = trim( (string) $o['note'] );
			if ( 'woocommerce' === $k || 'edd' === $k ) {
				if ( $after ) {
					continue; // A store order isn't tied to one attempt.
				}
				$href = 'woocommerce' === $k ? Woo::buy_url( $exam_id ) : Edd::buy_url( $exam_id );
				$out .= '<a class="yxp-offer" href="' . esc_url( $href ) . '">' . self::offer_inner( $k, $o['name'], $price, $o ) . '</a>';
			} else {
				$out .= '<form class="yxp-form" method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">';
				$out .= '<input type="hidden" name="action" value="' . esc_attr( self::START ) . '"><input type="hidden" name="exam" value="' . (int) $exam_id . '"><input type="hidden" name="gateway" value="' . esc_attr( $k ) . '"><input type="hidden" name="attempt" value="' . (int) ( $a ? $a['id'] : 0 ) . '">';
				$out .= wp_nonce_field( self::START . '_' . (int) $exam_id, '_wpnonce', false, false );
				$out .= '<button class="yxp-offer" type="submit">' . self::offer_inner( $k, $o['name'], $price, $o ) . '</button></form>';
			}
			if ( '' !== $note ) {
				$out .= '<p class="yxp-note">' . esc_html( $note ) . '</p>';
			}
		}
		$out .= '</div><p class="yx-fine">' . UI::icon( 'lock', 14 ) . esc_html__( 'Secure payment', 'yalla-exams' ) . '</p></aside></div>';
		return $out;
	}

	private static function offer_inner( $key, $name, $price, array $o ) {
		$icons = array(
			'stripe'      => 'credit-card',
			'paypal'      => 'wallet',
			'razorpay'    => 'credit-card',
			'woocommerce' => 'shopping-bag',
			'edd'         => 'download',
		);
		return '<span class="yxp-ic">' . UI::icon( $icons[ $key ] ?? 'credit-card', 20 ) . '</span><span class="yxp-t"><b>' . esc_html( $name ) . '</b><small>' . esc_html( Paywall::terms_line( $o ) ) . '</small></span><span class="yxp-p" dir="ltr">' . esc_html( $price ) . '</span>' . UI::icon( 'chevron-right', 18, 'yl-dir yxp-go' );
	}

	/** The checkout page's address. */
	public static function url( $exam_id, $attempt = 0, $error = '' ) {
		return add_query_arg( array_filter( array( 'pay_error' => $error ) ), Paywall::checkout_url( $exam_id, $attempt ) );
	}

	/**
	 * [yalla_exam_buy id="12"]: the buy box on any page.
	 *
	 * @param array $atts Attributes.
	 * @return string
	 */
	public function shortcode( $atts ) {
		$atts = shortcode_atts( array( 'id' => 0 ), (array) $atts, 'yalla_exam_buy' );
		$exam = absint( $atts['id'] );
		if ( Exam::TYPE !== get_post_type( $exam ) || 'publish' !== get_post_status( $exam ) ) {
			return '';
		}
		wp_enqueue_style( 'yalla-exams-learn', UI::asset( 'css/player/learn.css' ), array(), YALLA_EXAMS_VERSION );
		wp_enqueue_style( 'yalla-exams-player', UI::asset( 'css/player/player.css' ), array( 'yalla-exams-learn' ), YALLA_EXAMS_VERSION );
		wp_enqueue_style( 'yalla-exams-pay', plugins_url( 'assets/checkout.css', __FILE__ ), array( 'yalla-exams-player' ), YALLA_EXAMS_VERSION );
		return '<div class="yx yxp yxp-embed">' . self::box( $exam, 0, '', false ) . '</div>';
	}

	/* ------------------------------------------------------------ starting */

	public function sign_in_first() {
		$exam = isset( $_POST['exam'] ) ? absint( $_POST['exam'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification -- only builds the sign-in link.
		wp_safe_redirect( wp_login_url( $exam ? Paywall::checkout_url( $exam ) : home_url( '/' ) ) );
		exit;
	}

	/** admin-post: creates the order and sends the buyer to the gateway. */
	public function start() {
		$exam = isset( $_POST['exam'] ) ? absint( $_POST['exam'] ) : 0;
		check_admin_referer( self::START . '_' . $exam );
		$key     = isset( $_POST['gateway'] ) ? sanitize_key( wp_unslash( $_POST['gateway'] ) ) : '';
		$attempt = isset( $_POST['attempt'] ) ? absint( $_POST['attempt'] ) : 0;
		$res     = self::begin( $exam, get_current_user_id(), $key, $attempt );
		if ( is_wp_error( $res ) ) {
			wp_safe_redirect( self::url( $exam, $attempt, 'yalla_exams_amount' === $res->get_error_code() ? 'amount' : 'gateway' ) );
			exit;
		}
		$g = Paywall::gateway( $key );
		add_filter(
			'allowed_redirect_hosts',
			function ( $hosts ) use ( $g ) {
				return array_merge( (array) $hosts, $g->hosts() );
			}
		);
		wp_safe_redirect( $res );
		exit;
	}

	/**
	 * Opens an order and the gateway's page.
	 *
	 * @param int    $exam_id Exam.
	 * @param int    $user_id Buyer.
	 * @param string $key     Gateway.
	 * @param int    $attempt Attempt paid for (pay after), or 0.
	 * @return string|WP_Error The gateway page's address.
	 */
	public static function begin( $exam_id, $user_id, $key, $attempt = 0 ) {
		$offers = Paywall::offers( $exam_id );
		$g      = Paywall::gateway( $key );
		if ( ! $user_id || ! $g || ! isset( $offers[ $key ] ) ) {
			return new WP_Error( 'yalla_exams_gateway', __( 'This way to pay isn’t available.', 'yalla-exams' ) );
		}
		if ( $attempt && ! Paywall::attempt_for( $attempt, $exam_id, $user_id ) ) {
			$attempt = 0;
		}
		$order  = Orders::open( $exam_id, $user_id, $key, $offers[ $key ], $attempt );
		$k      = (string) $order['meta']['key'];
		$back   = add_query_arg(
			array(
				self::RETURN => $key,
				'order'      => (int) $order['id'],
				'k'          => $k,
			),
			home_url( '/' )
		);
		$cancel = add_query_arg(
			array(
				self::RETURN => $key,
				'order'      => (int) $order['id'],
				'k'          => $k,
				'cancel'     => 1,
			),
			home_url( '/' )
		);
		$u      = get_userdata( $user_id );
		$item   = array(
			'title'   => get_the_title( $exam_id ),
			'exam_id' => (int) $exam_id,
			'email'   => $u ? (string) $u->user_email : '',
			'name'    => $u ? (string) $u->display_name : '',
		);
		$res    = $g->start( $order, $item, $back, $cancel );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$meta = $order['meta'];
		if ( 'stripe' === $key ) {
			$meta['stripe_session'] = (string) $res['external_id'];
		}
		Order::update(
			(int) $order['id'],
			array(
				'external_id' => (string) $res['external_id'],
				'meta'        => wp_json_encode( $meta ),
				'updated_at'  => current_time( 'mysql', true ),
			)
		);
		return (string) $res['url'];
	}

	/* ------------------------------------------------------------- returning */

	/**
	 * The buyer is back from the gateway.
	 *
	 * @param string $key   Gateway.
	 * @param array  $query The address's query.
	 */
	private function back( $key, array $query ) {
		nocache_headers();
		$order = Order::get( isset( $query['order'] ) ? absint( $query['order'] ) : 0 );
		$g     = Paywall::gateway( $key );
		if ( ! $order || ! $g || $order['provider'] !== $key || ! Orders::key_ok( $order, isset( $query['k'] ) ? (string) $query['k'] : '' ) ) {
			wp_safe_redirect( home_url( '/' ) );
			exit;
		}
		$exam    = (int) $order['exam_id'];
		$attempt = (int) ( $order['meta']['attempt'] ?? 0 );
		$done    = in_array( $order['status'], array( 'paid', 'used' ), true );
		if ( ! $done && ! empty( $query['cancel'] ) ) {
			wp_safe_redirect( self::url( $exam, $attempt, 'cancelled' ) );
			exit;
		}
		if ( ! $done ) {
			$got = $g->confirm( $order, $query );
			$res = is_wp_error( $got ) ? $got : Orders::settle( $order, $got );
			if ( is_wp_error( $res ) ) {
				$map = array(
					'yalla_exams_amount' => 'amount',
					'yalla_exams_unpaid' => 'unpaid',
				);
				wp_safe_redirect( self::url( $exam, $attempt, $map[ $res->get_error_code() ] ?? 'check' ) );
				exit;
			}
		}
		$order = Order::get( (int) $order['id'] );
		$a     = $attempt ? \YallaExams\Models\Attempt::get( $attempt ) : null;
		$to    = $a ? add_query_arg( 'result', $a['token'], get_permalink( $exam ) ) : add_query_arg( 'yalla_paid', 1, get_permalink( $exam ) );
		wp_safe_redirect( $to );
		exit;
	}

	/* -------------------------------------------------------------- webhooks */

	public function routes() {
		register_rest_route(
			Rest::NS,
			'/pay/webhook/(?P<gateway>[a-z_]+)',
			array(
				'methods'             => 'POST',
				'callback'            => array( __CLASS__, 'webhook' ),
				'permission_callback' => Rest::open(), // The gateway's signature is checked in the callback.
			)
		);
	}

	/**
	 * A gateway's notice: checked, then applied once.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public static function webhook( WP_REST_Request $r ) {
		$key = sanitize_key( (string) $r['gateway'] );
		$g   = Paywall::gateway( $key );
		if ( ! $g ) {
			return new WP_Error( 'not_found', __( 'Unknown payment method.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		$e = $g->webhook( $r );
		if ( is_wp_error( $e ) ) {
			$data = (array) $e->get_error_data();
			return new WP_Error( $e->get_error_code(), $e->get_error_message(), array( 'status' => (int) ( $data['status'] ?? 400 ) ) );
		}
		if ( ! is_array( $e ) ) {
			return new WP_REST_Response( array( 'ok' => true ), 200 );
		}
		$order = Order::get( (int) ( $e['order_id'] ?? 0 ) );
		if ( ! $order || $order['provider'] !== $key ) {
			return new WP_REST_Response( array( 'ok' => true ), 200 ); // Not ours: nothing to do, and no retries.
		}
		switch ( $e['event'] ) {
			case 'paid':
				$res = Orders::paid( (int) $order['id'], (string) $e['external_id'], (float) $e['amount'], (string) $e['currency'], (array) ( $e['meta'] ?? array() ) );
				return new WP_REST_Response( array( 'ok' => ! is_wp_error( $res ) ), 200 );
			case 'refunded':
				Orders::close( (int) $order['id'], 'refunded' );
				break;
			case 'failed':
				Orders::close( (int) $order['id'], 'failed' );
				break;
		}
		return new WP_REST_Response( array( 'ok' => true ), 200 );
	}

	/* -------------------------------------------------- the exam page button */

	/**
	 * On the exam page of a paid exam that blocks the start: a buy button in
	 * the "locked" box (until the start screen prints its own).
	 */
	public function pay_button() {
		if ( ! is_singular( Exam::TYPE ) ) {
			return;
		}
		$exam = (int) get_queried_object_id();
		$uid  = get_current_user_id();
		if ( ! $uid || Paywall::after( $exam ) || Paywall::free_for( $uid, $exam ) || ! Paywall::is_paid( $exam ) || Paywall::access( $exam, $uid ) ) {
			return;
		}
		wp_enqueue_script( 'yalla-exams-pay-button', plugins_url( 'assets/pay-button.js', __FILE__ ), array(), YALLA_EXAMS_VERSION, true );
		wp_localize_script(
			'yalla-exams-pay-button',
			'yallaExamsPay',
			array(
				'url'   => esc_url_raw( Paywall::checkout_url( $exam ) ),
				'label' => __( 'Buy the exam', 'yalla-exams' ),
			)
		);
	}
}
