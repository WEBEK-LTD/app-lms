<?php
/**
 * Settings › Legal Consents: the agreement checkbox (always the first consent)
 * and the Consent List (title, link, shown on sign-up and/or checkout, method,
 * status). Each acceptance is stored on the user with its time, version and
 * IP, shown in Users › All Users › Consent, in "Download my data" and in the
 * WordPress personal data export.
 *
 * A consent's version goes up when its title, link or method changes (the
 * agreement's when the terms or privacy page is edited).
 *
 * Checkout: the classic checkout form and the Checkout block (additional
 * checkout fields), plus the "Don't send me news and offers" box when
 * Settings › Account Pages › Marketing Messages Opt-out is on.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Consents {

	const META       = 'yalla_consents';
	const VERSIONS   = 'yalla_lms_consent_versions';
	const ORDER_META = '_yalla_consents';
	const FIELD_NS   = 'yalla-lms/';

	public function register() {
		add_action( 'yalla_lms_settings_saved', array( __CLASS__, 'bump_versions' ) );
		add_filter( 'wp_privacy_personal_data_exporters', array( $this, 'exporters' ) );
		// Classic checkout.
		add_action( 'woocommerce_review_order_before_submit', array( $this, 'checkout_fields' ) );
		add_action( 'woocommerce_checkout_process', array( $this, 'checkout_validate' ) );
		add_action( 'woocommerce_checkout_order_processed', array( $this, 'checkout_record_classic' ), 10, 3 );
		// Checkout block.
		add_action( 'woocommerce_init', array( $this, 'block_fields' ) );
		add_action( 'woocommerce_store_api_checkout_order_processed', array( $this, 'checkout_record_block' ) );
	}

	/* ------------------------------------------------------------- the list */

	/**
	 * Consents shown at sign-up or checkout, in order.
	 *
	 * @param string $where signup | checkout.
	 * @return array[] { id, title, link, method: required|optional|text, version }
	 */
	public static function items( $where ) {
		$s   = yalla_lms()->settings();
		$out = array();
		if ( 'signup' === $where && $s->enabled( 'consents.agreement_on_sign_up' ) ) {
			$out[] = array(
				'id'      => 'terms',
				'title'   => '',
				'link'    => '',
				'method'  => 'required',
				'version' => self::terms_version(),
			);
		}
		foreach ( self::rows( (array) $s->get( 'consents.consent_list', array() ) ) as $row ) {
			if ( 'On' !== $row['status'] || ! self::shown_on( $row['shown'], $where ) ) {
				continue;
			}
			$row['version'] = self::version( $row );
			unset( $row['status'], $row['shown'] );
			$out[] = $row;
		}
		return $out;
	}

	/**
	 * The settings table as consents.
	 *
	 * @param array $rows [ Title, Link, Shown on, Method, Status ].
	 * @return array[]
	 */
	public static function rows( array $rows ) {
		$methods = array(
			'Mandatory checkbox' => 'required',
			'Optional checkbox'  => 'optional',
			'Display text only'  => 'text',
		);
		$out     = array();
		foreach ( $rows as $r ) {
			$r     = array_values( (array) $r );
			$title = trim( (string) ( $r[0] ?? '' ) );
			if ( '' === $title ) {
				continue;
			}
			$link  = trim( (string) ( $r[1] ?? '' ) );
			$out[] = array(
				'id'     => self::id( $title ),
				'title'  => $title,
				'link'   => preg_match( '~^(https?://|/)~i', $link ) ? $link : '',
				'shown'  => (string) ( $r[2] ?? 'Sign-up' ),
				'method' => isset( $methods[ (string) ( $r[3] ?? '' ) ] ) ? $methods[ (string) $r[3] ] : 'required',
				'status' => 'Off' === ( $r[4] ?? 'On' ) ? 'Off' : 'On',
			);
		}
		return $out;
	}

	public static function shown_on( $shown, $where ) {
		return 'Sign-up and checkout' === $shown || ( 'signup' === $where && 'Sign-up' === $shown ) || ( 'checkout' === $where && 'Checkout' === $shown );
	}

	public static function id( $title ) {
		return 'c' . substr( md5( strtolower( trim( (string) $title ) ) ), 0, 8 );
	}

	public static function fingerprint( array $row ) {
		return md5( $row['title'] . '|' . $row['link'] . '|' . $row['method'] );
	}

	/** The stored version of a consent (1 until its wording changes). */
	public static function version( array $row ) {
		$v = (array) get_option( self::VERSIONS, array() );
		return isset( $v[ $row['id'] ]['v'] ) ? (int) $v[ $row['id'] ]['v'] : 1;
	}

	/**
	 * Next version list: a consent whose title, link or method changed goes up by one.
	 *
	 * @param array $known Stored { id: { h, v } }.
	 * @param array $rows  Consents from rows().
	 * @return array
	 */
	public static function next_versions( array $known, array $rows ) {
		foreach ( $rows as $row ) {
			$h = self::fingerprint( $row );
			if ( ! isset( $known[ $row['id'] ] ) ) {
				$known[ $row['id'] ] = array(
					'h' => $h,
					'v' => 1,
				);
			} elseif ( $known[ $row['id'] ]['h'] !== $h ) {
				$known[ $row['id'] ] = array(
					'h' => $h,
					'v' => (int) $known[ $row['id'] ]['v'] + 1,
				);
			}
		}
		return $known;
	}

	/** After Settings › Legal Consents is saved. */
	public static function bump_versions( $tab = 'consents' ) {
		if ( 'consents' !== $tab ) {
			return;
		}
		$known = (array) get_option( self::VERSIONS, array() );
		$next  = self::next_versions( $known, self::rows( (array) yalla_lms()->settings()->get( 'consents.consent_list', array() ) ) );
		if ( $next !== $known ) {
			update_option( self::VERSIONS, $next, false );
		}
	}

	/** The agreement's version: the dates the terms and privacy pages were last edited. */
	public static function terms_version() {
		$parts = array();
		foreach ( array( (int) yalla_lms()->settings()->get( 'general.terms_and_conditions_page', 0 ), (int) get_option( 'wp_page_for_privacy_policy' ) ) as $id ) {
			if ( $id && get_post( $id ) ) {
				$parts[] = get_post_modified_time( 'Y-m-d', true, $id );
			}
		}
		return $parts ? max( $parts ) : '1';
	}

	/** Whether the step has a checkbox to answer. */
	public static function needs_answer( $where ) {
		foreach ( self::items( $where ) as $it ) {
			if ( 'text' !== $it['method'] ) {
				return true;
			}
		}
		return false;
	}

	/* ------------------------------------------------------------ answers */

	/**
	 * Ticked consents from a sign-up request: consents[id]=1 and agree=1 (the agreement).
	 *
	 * @param \WP_REST_Request|array $r Request.
	 * @return string[] Ids.
	 */
	public static function from_request( $r ) {
		$given = array();
		$list  = isset( $r['consents'] ) ? (array) $r['consents'] : array();
		foreach ( $list as $k => $v ) {
			if ( is_int( $k ) ) {
				$given[] = sanitize_key( (string) $v );
			} elseif ( ! empty( $v ) ) {
				$given[] = sanitize_key( (string) $k );
			}
		}
		if ( ! empty( $r['agree'] ) ) {
			$given[] = 'terms';
		}
		return array_values( array_unique( $given ) );
	}

	/** @return true|WP_Error */
	public static function validate( $where, array $given ) {
		foreach ( self::items( $where ) as $it ) {
			if ( 'required' === $it['method'] && ! in_array( $it['id'], $given, true ) ) {
				return new WP_Error(
					'agree',
					'terms' === $it['id'] ? __( 'Please accept the terms to continue.', 'yalla-lms' ) : sprintf( /* translators: %s: consent title */ __( 'Please tick “%s” to continue.', 'yalla-lms' ), $it['title'] ),
					array(
						'status' => 400,
						'field'  => 'terms' === $it['id'] ? 'agree' : 'consent_' . $it['id'],
					)
				);
			}
		}
		return true;
	}

	/** Log entries for the consents ticked (and the notices shown). */
	public static function entries( $where, array $given ) {
		$out = array();
		foreach ( self::items( $where ) as $it ) {
			if ( 'text' !== $it['method'] && ! in_array( $it['id'], $given, true ) ) {
				continue;
			}
			$out[] = array(
				'what'    => $it['id'],
				'title'   => 'terms' === $it['id'] ? 'Terms and privacy policy' : $it['title'],
				'version' => (string) $it['version'],
				'where'   => $where,
				'shown'   => 'text' === $it['method'],
				'at'      => gmdate( 'Y-m-d H:i:s' ),
				'ip'      => Auth_Service::ip(),
			);
		}
		return $out;
	}

	public static function record( $user_id, $where, array $given ) {
		self::append( $user_id, self::entries( $where, $given ) );
	}

	public static function append( $user_id, array $entries ) {
		if ( ! $user_id || ! $entries ) {
			return;
		}
		$log = array_values( array_filter( (array) get_user_meta( $user_id, self::META, true ) ) );
		update_user_meta( $user_id, self::META, array_merge( $log, $entries ) );
	}

	/** One line per consent for the Users column: "Title v2 · date". */
	public static function summary( $user_id ) {
		$last = array();
		foreach ( array_filter( (array) get_user_meta( $user_id, self::META, true ) ) as $e ) {
			if ( is_array( $e ) && ! empty( $e['what'] ) ) {
				$last[ $e['what'] ] = $e;
			}
		}
		$lines = array();
		foreach ( $last as $e ) {
			$title   = ! empty( $e['title'] ) ? $e['title'] : ( 'terms' === $e['what'] ? __( 'Terms', 'yalla-lms' ) : $e['what'] );
			$title   = 'Terms and privacy policy' === $title ? __( 'Terms and privacy policy', 'yalla-lms' ) : $title;
			$lines[] = trim( $title . ( isset( $e['version'] ) ? ' v' . $e['version'] : '' ) ) . ' · ' . wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), strtotime( $e['at'] . ' UTC' ) );
		}
		return $lines;
	}

	/* -------------------------------------------------------------- display */

	/**
	 * The label for one consent, with its link (escaped HTML).
	 *
	 * @param array $it Item.
	 * @return string
	 */
	public static function label_html( array $it ) {
		if ( 'terms' === $it['id'] ) {
			$terms   = (int) yalla_lms()->settings()->get( 'general.terms_and_conditions_page', 0 );
			$terms   = $terms && 'publish' === get_post_status( $terms ) ? get_permalink( $terms ) : '';
			$privacy = get_privacy_policy_url();
			$t       = $terms ? '<a href="' . esc_url( $terms ) . '" target="_blank" rel="noopener">' . esc_html__( 'terms', 'yalla-lms' ) . '</a>' : esc_html__( 'terms', 'yalla-lms' );
			$p       = $privacy ? '<a href="' . esc_url( $privacy ) . '" target="_blank" rel="noopener">' . esc_html__( 'privacy policy', 'yalla-lms' ) . '</a>' : esc_html__( 'privacy policy', 'yalla-lms' );
			/* translators: 1: terms (link) 2: privacy policy (link) */
			return sprintf( esc_html__( 'I agree to the %1$s and the %2$s.', 'yalla-lms' ), $t, $p );
		}
		return $it['link'] ? '<a href="' . esc_url( $it['link'] ) . '" target="_blank" rel="noopener">' . esc_html( $it['title'] ) . '</a>' : esc_html( $it['title'] );
	}

	/**
	 * Checkboxes for a form.
	 *
	 * @param string $where   signup | checkout.
	 * @param string $css     Label class.
	 * @return string HTML.
	 */
	public static function render( $where, $css = 'yl-check' ) {
		$out = '';
		foreach ( self::items( $where ) as $it ) {
			if ( 'text' === $it['method'] ) {
				$out .= '<p class="' . esc_attr( $css ) . ' yl-consent-note" data-consent-note="' . esc_attr( $it['id'] ) . '"><span>' . self::label_html( $it ) . '</span></p>';
				continue;
			}
			$name = 'terms' === $it['id'] ? 'agree' : 'consents[' . $it['id'] . ']';
			$out .= '<label class="' . esc_attr( $css ) . '"><input type="checkbox" name="' . esc_attr( $name ) . '" value="1" data-consent="' . esc_attr( $it['id'] ) . '"' . ( 'required' === $it['method'] ? ' required data-required' : '' ) . '> <span>' . self::label_html( $it ) . ( 'optional' === $it['method'] ? ' <span class="yl-opt">' . esc_html__( '(optional)', 'yalla-lms' ) . '</span>' : '' ) . '</span></label>';
		}
		return $out;
	}

	/* ------------------------------------------------------------- checkout */

	private static function marketing_box_on() {
		return yalla_lms()->settings()->enabled( 'account.marketing_messages_opt_out' );
	}

	/** Classic checkout: the boxes above "Place order". */
	public function checkout_fields() {
		echo '<div class="yalla-consents">' . self::render( 'checkout', 'form-row yalla-consent' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in render().
		if ( self::marketing_box_on() ) {
			$off = is_user_logged_in() && ! Account::marketing_allowed( get_current_user_id() );
			echo '<label class="form-row yalla-consent"><input type="checkbox" name="yalla_no_marketing" value="1"' . checked( $off, true, false ) . '> <span>' . esc_html__( 'Don’t send me news and offers by email or WhatsApp.', 'yalla-lms' ) . '</span></label>';
		}
		echo '</div>';
	}

	private static function posted_checkout() {
		// phpcs:disable WordPress.Security.NonceVerification -- WooCommerce checked the checkout nonce.
		$given = array();
		if ( isset( $_POST['consents'] ) && is_array( $_POST['consents'] ) ) {
			foreach ( array_keys( wp_unslash( $_POST['consents'] ) ) as $k ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- keys only, sanitised below.
				$given[] = sanitize_key( (string) $k );
			}
		}
		// phpcs:enable
		return $given;
	}

	public function checkout_validate() {
		$ok = self::validate( 'checkout', self::posted_checkout() );
		if ( is_wp_error( $ok ) && function_exists( 'wc_add_notice' ) ) {
			wc_add_notice( $ok->get_error_message(), 'error' );
		}
	}

	public function checkout_record_classic( $order_id, $data, $order ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundInExtendedClassBeforeLastUsed -- the hook's arguments.
		$no_marketing = ! empty( $_POST['yalla_no_marketing'] ); // phpcs:ignore WordPress.Security.NonceVerification -- WooCommerce checked the checkout nonce.
		$this->checkout_record( $order, self::posted_checkout(), $no_marketing );
	}

	/**
	 * Stores the answers on the order, and on the customer's account.
	 *
	 * @param \WC_Order $order        Order.
	 * @param string[]  $given        Ticked consent ids.
	 * @param bool      $no_marketing "Don't send me news and offers" ticked.
	 */
	public function checkout_record( $order, array $given, $no_marketing ) {
		if ( ! $order || ! is_object( $order ) ) {
			return;
		}
		$entries = self::entries( 'checkout', $given );
		if ( $entries ) {
			$order->update_meta_data( self::ORDER_META, $entries );
			$order->save();
		}
		$uid = (int) $order->get_customer_id();
		self::append( $uid, $entries );
		if ( $uid && self::marketing_box_on() ) {
			Account::set_marketing( $uid, ! $no_marketing );
		}
	}

	/** Checkout block: one additional checkbox per consent (WooCommerce 8.9+). */
	public function block_fields() {
		if ( ! function_exists( 'woocommerce_register_additional_checkout_field' ) ) {
			return;
		}
		foreach ( self::items( 'checkout' ) as $it ) {
			if ( 'text' === $it['method'] ) {
				continue;
			}
			woocommerce_register_additional_checkout_field(
				array(
					'id'       => self::FIELD_NS . 'consent-' . $it['id'],
					'label'    => $it['title'] . ( $it['link'] ? ' (' . $it['link'] . ')' : '' ),
					'location' => 'order',
					'type'     => 'checkbox',
					'required' => 'required' === $it['method'],
				)
			);
		}
		if ( self::marketing_box_on() ) {
			woocommerce_register_additional_checkout_field(
				array(
					'id'       => self::FIELD_NS . 'no-marketing',
					'label'    => __( 'Don’t send me news and offers by email or WhatsApp.', 'yalla-lms' ),
					'location' => 'order',
					'type'     => 'checkbox',
				)
			);
		}
	}

	private static function block_value( $order, $id ) {
		if ( class_exists( '\\Automattic\\WooCommerce\\Blocks\\Package' ) && class_exists( '\\Automattic\\WooCommerce\\Blocks\\Domain\\Services\\CheckoutFields' ) ) {
			try {
				$fields = \Automattic\WooCommerce\Blocks\Package::container()->get( \Automattic\WooCommerce\Blocks\Domain\Services\CheckoutFields::class );
				return $fields->get_field_from_object( $id, $order, 'other' );
			} catch ( \Exception $e ) {
				unset( $e );
			}
		}
		return $order->get_meta( '_wc_other/' . $id );
	}

	public function checkout_record_block( $order ) {
		$given = array();
		foreach ( self::items( 'checkout' ) as $it ) {
			if ( 'text' !== $it['method'] && self::block_value( $order, self::FIELD_NS . 'consent-' . $it['id'] ) ) {
				$given[] = $it['id'];
			}
		}
		$this->checkout_record( $order, $given, (bool) self::block_value( $order, self::FIELD_NS . 'no-marketing' ) );
	}

	/* ----------------------------------------------------- privacy export */

	public function exporters( $exporters ) {
		$exporters['yalla-lms-consents'] = array(
			'exporter_friendly_name' => __( 'Yalla LMS consents', 'yalla-lms' ),
			'callback'               => array( __CLASS__, 'export' ),
		);
		return $exporters;
	}

	public static function export( $email ) {
		$user  = get_user_by( 'email', $email );
		$items = array();
		if ( $user ) {
			foreach ( array_values( array_filter( (array) get_user_meta( $user->ID, self::META, true ) ) ) as $i => $e ) {
				$items[] = array(
					'group_id'    => 'yalla-lms-consents',
					'group_label' => __( 'Consents', 'yalla-lms' ),
					'item_id'     => 'consent-' . $i,
					'data'        => array(
						array(
							'name'  => __( 'Consent', 'yalla-lms' ),
							'value' => ! empty( $e['title'] ) ? $e['title'] : (string) ( $e['what'] ?? '' ),
						),
						array(
							'name'  => __( 'Version', 'yalla-lms' ),
							'value' => (string) ( $e['version'] ?? '1' ),
						),
						array(
							'name'  => __( 'Date', 'yalla-lms' ),
							'value' => (string) ( $e['at'] ?? '' ) . ' UTC',
						),
						array(
							'name'  => __( 'IP address', 'yalla-lms' ),
							'value' => (string) ( $e['ip'] ?? '' ),
						),
					),
				);
			}
			$items[] = array(
				'group_id'    => 'yalla-lms-consents',
				'group_label' => __( 'Consents', 'yalla-lms' ),
				'item_id'     => 'marketing',
				'data'        => array(
					array(
						'name'  => __( 'News and offers', 'yalla-lms' ),
						'value' => Account::marketing_allowed( $user->ID ) ? __( 'Allowed', 'yalla-lms' ) : __( 'Turned off', 'yalla-lms' ),
					),
				),
			);
		}
		return array(
			'data' => $items,
			'done' => true,
		);
	}
}
