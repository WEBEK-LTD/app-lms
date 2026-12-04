<?php
/**
 * What this site can buy from Yallapp: Yalla LMS, the Yalla theme, or both
 * together, each with the yearly price, the discount the owner's Yallapp
 * plan gives and the price to pay. Yallapp works all of it out
 * (GET /plugin/yalla-lms/offer); nothing is calculated here, only shown.
 *
 * Shared with the Yalla theme, which shows the same card.
 *
 * @package YallaLMS
 */

namespace YallaLMS\License;

defined( 'ABSPATH' ) || exit;

final class Offer {

	const CACHE = 'yalla_lms_offer_';
	const TTL   = 21600; // 6 hours.

	/** Products in the order they are shown. */
	const PRODUCTS = array( 'bundle', 'yalla_lms', 'yalla_theme', 'yalla_exams' );

	/**
	 * The offer for a code ('' for list prices), cached.
	 *
	 * @param string $key Licence code, or ''.
	 * @return array|null { currency, items[] } or null when Yallapp did not answer.
	 */
	public static function get( $key ) {
		$key   = (string) $key;
		$cache = self::CACHE . md5( $key . '|' . \YallaLMS\I18n\Languages::site_home() );
		$hit   = get_transient( $cache );
		if ( is_array( $hit ) ) {
			return $hit ? $hit : null;
		}
		$args     = '' !== $key ? array( 'license_key' => $key ) : array();
		$response = wp_remote_get(
			License_Client::base_url() . '/plugin/yalla-lms/offer' . ( $args ? '?' . http_build_query( $args ) : '' ),
			array(
				'timeout' => 10,
				'headers' => array( 'Accept' => 'application/json' ),
			)
		);
		$data     = null;
		if ( ! is_wp_error( $response ) && 200 === (int) wp_remote_retrieve_response_code( $response ) ) {
			$data = self::clean( json_decode( (string) wp_remote_retrieve_body( $response ), true ) );
		}
		set_transient( $cache, $data ? $data : array(), $data ? self::TTL : HOUR_IN_SECONDS );
		return $data;
	}

	/** Forgets cached offers (after an activation, a purchase or a plan change). */
	public static function forget() {
		global $wpdb;
		// phpcs:ignore WordPress.DB -- cache rows of this class only.
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s", $wpdb->esc_like( '_transient_' . self::CACHE ) . '%', $wpdb->esc_like( '_transient_timeout_' . self::CACHE ) . '%' ) );
	}

	/**
	 * Keeps only a well-formed offer: known products, decimal amounts,
	 * three-letter currencies, a discount between 0 and 100, and a buy link
	 * on Yallapp's own site.
	 *
	 * @param mixed $data Decoded answer.
	 * @return array|null
	 */
	public static function clean( $data ) {
		if ( ! is_array( $data ) || empty( $data['items'] ) || ! is_array( $data['items'] ) ) {
			return null;
		}
		$money = function ( $m ) {
			if ( ! is_array( $m ) || ! isset( $m['amount'], $m['currency'] ) ) {
				return null;
			}
			$amount   = (string) $m['amount'];
			$currency = strtoupper( (string) $m['currency'] );
			if ( ! preg_match( '/^\d{1,7}(\.\d{1,2})?$/', $amount ) || ! preg_match( '/^[A-Z]{3}$/', $currency ) ) {
				return null;
			}
			return array(
				'amount'   => $amount,
				'currency' => $currency,
			);
		};
		$host  = (string) wp_parse_url( License_Client::site_url(), PHP_URL_HOST );
		$items = array();
		foreach ( $data['items'] as $it ) {
			if ( ! is_array( $it ) || ! isset( $it['product'] ) || ! in_array( $it['product'], self::PRODUCTS, true ) || isset( $items[ $it['product'] ] ) ) {
				continue;
			}
			$price = $money( $it['price'] ?? null );
			$final = $money( $it['final'] ?? null );
			if ( ! $price || ! $final ) {
				continue;
			}
			$price['billing']        = isset( $it['price']['billing'] ) && in_array( $it['price']['billing'], array( 'year', 'month', 'once' ), true ) ? $it['price']['billing'] : 'year';
			$pct                     = isset( $it['discount']['percent'] ) && is_numeric( $it['discount']['percent'] ) ? (float) $it['discount']['percent'] : 0;
			$buy                     = isset( $it['buy_url'] ) ? esc_url_raw( (string) $it['buy_url'], array( 'https' ) ) : '';
			$buy_host                = (string) wp_parse_url( $buy, PHP_URL_HOST );
			$items[ $it['product'] ] = array(
				'product'  => $it['product'],
				'owned'    => ! empty( $it['owned'] ),
				'included' => ! empty( $it['included'] ),
				'price'    => $price,
				'discount' => $pct > 0 && $pct < 100 ? array( 'percent' => round( $pct, 2 ) ) : null,
				'final'    => $final,
				// Only a link to Yallapp itself (or its subdomains) is offered.
				'buy_url'  => '' !== $buy_host && ( $buy_host === $host || substr( $buy_host, -strlen( '.' . $host ) ) === '.' . $host ) ? $buy : '',
			);
		}
		if ( ! $items ) {
			return null;
		}
		$ordered = array();
		foreach ( self::PRODUCTS as $p ) {
			if ( isset( $items[ $p ] ) ) {
				$ordered[] = $items[ $p ];
			}
		}
		return array(
			'currency' => isset( $data['currency'] ) && preg_match( '/^[A-Z]{3}$/', (string) $data['currency'] ) ? (string) $data['currency'] : $ordered[0]['price']['currency'],
			'items'    => $ordered,
		);
	}

	/**
	 * A price as shown: "400 USD" or "359.10 USD" (Western digits).
	 *
	 * @param array $m { amount, currency }.
	 * @return string
	 */
	public static function money( array $m ) {
		$amount = (string) $m['amount'];
		$amount = preg_match( '/^(\d+)\.00?$/', $amount, $x ) ? $x[1] : $amount;
		return $amount . ' ' . $m['currency'];
	}

	/**
	 * Name and one line for each product.
	 *
	 * @return array<string, array{0:string,1:string}>
	 */
	public static function labels() {
		return array(
			'bundle'      => array( __( 'Yalla LMS and the Yalla theme', 'yalla-lms' ), __( 'The full academy: courses, exams, protection and payments, with the theme made for them.', 'yalla-lms' ) ),
			'yalla_lms'   => array( __( 'Yalla LMS', 'yalla-lms' ), __( 'Courses, exams, content protection, sign-in and payments, on any theme.', 'yalla-lms' ) ),
			'yalla_theme' => array( __( 'Yalla theme', 'yalla-lms' ), __( 'The Noir and Academy looks with the ready-made academy templates.', 'yalla-lms' ) ),
			'yalla_exams' => array( __( 'Yalla Exams', 'yalla-lms' ), __( 'Advanced exams and quizzes, on their own or inside your courses.', 'yalla-lms' ) ),
		);
	}

	/**
	 * The offer card. Prints nothing when Yallapp gave no offer.
	 *
	 * @param string $key Licence code, or '' for list prices.
	 */
	public static function render( $key ) {
		$offer = self::get( $key );
		if ( ! $offer ) {
			return;
		}
		$labels = self::labels();
		$per    = array(
			'year'  => __( 'a year', 'yalla-lms' ),
			'month' => __( 'a month', 'yalla-lms' ),
			'once'  => __( 'once', 'yalla-lms' ),
		);
		echo '<div class="yl-offer" data-yl-offer>';
		echo '<div class="yl-offer-hd"><b>' . esc_html__( 'Get it from Yallapp', 'yalla-lms' ) . '</b><span>' . esc_html__( 'Prices come from Yallapp: some app plans include these, some give a discount.', 'yalla-lms' ) . '</span></div>';
		echo '<div class="yl-offer-grid">';
		foreach ( $offer['items'] as $it ) {
			$l = $labels[ $it['product'] ];
			echo '<div class="yl-offer-item' . ( 'bundle' === $it['product'] ? ' is-best' : '' ) . '" data-product="' . esc_attr( $it['product'] ) . '">';
			echo '<div class="yl-offer-name"><b>' . esc_html( $l[0] ) . '</b>';
			if ( 'bundle' === $it['product'] && ! $it['owned'] && ! $it['included'] ) {
				echo '<span class="yl-tag brand">' . esc_html__( 'Best value', 'yalla-lms' ) . '</span>';
			}
			echo '</div><p>' . esc_html( $l[1] ) . '</p>';
			if ( $it['included'] ) {
				echo '<div class="yl-offer-own"><span class="yl-tag ok">' . esc_html__( 'Included in your plan', 'yalla-lms' ) . '</span></div>';
			} elseif ( $it['owned'] ) {
				echo '<div class="yl-offer-own"><span class="yl-tag ok">' . esc_html__( 'You have it', 'yalla-lms' ) . '</span></div>';
			} else {
				echo '<div class="yl-offer-price">';
				if ( $it['discount'] ) {
					echo '<s><bdi>' . esc_html( self::money( $it['price'] ) ) . '</bdi></s> ';
				}
				echo '<b><bdi>' . esc_html( self::money( $it['final'] ) ) . '</bdi></b> <span>' . esc_html( $per[ $it['price']['billing'] ] ) . '</span></div>';
				if ( $it['discount'] ) {
					/* translators: %s: percent, e.g. 20 */
					echo '<div class="yl-offer-off">' . esc_html( sprintf( __( '%s%% off with your Yallapp plan', 'yalla-lms' ), rtrim( rtrim( number_format( $it['discount']['percent'], 2, '.', '' ), '0' ), '.' ) ) ) . '</div>';
				}
				if ( '' !== $it['buy_url'] ) {
					echo '<a class="yl-btn' . ( 'bundle' === $it['product'] ? ' pri' : '' ) . '" href="' . esc_url( $it['buy_url'] ) . '" target="_blank" rel="noopener">' . esc_html__( 'Buy on Yallapp', 'yalla-lms' ) . '</a>';
				}
			}
			echo '</div>';
		}
		echo '</div></div>';
	}
}
