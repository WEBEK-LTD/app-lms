<?php
/**
 * Flora Admin › Currencies.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the view.
 */
function yf_currency_admin_view() {
	$base  = yf_currency_base();
	$codes = array( '' => sprintf( /* translators: %s: base currency code */ __( '%s (shop currency)', 'yalla-flora' ), $base ) );
	foreach ( (array) yf_opt( 'currency.list', array() ) as $row ) {
		$code = is_array( $row ) && isset( $row['code'] ) ? strtoupper( preg_replace( '/[^A-Za-z]/', '', (string) $row['code'] ) ) : '';
		if ( 3 === strlen( $code ) && $code !== $base ) {
			$codes[ $code ] = $code . ( empty( $row['enabled'] ) ? ' — ' . __( 'off', 'yalla-flora' ) : '' );
		}
	}
	$per_lang = array();
	foreach ( yf_langs() as $lc => $l ) {
		$per_lang[] = array(
			'key'     => 'currency.lang_' . $lc,
			'type'    => 'select',
			/* translators: %s: language name */
			'label'   => sprintf( __( 'Visitors reading in %s', 'yalla-flora' ), $l['native'] ),
			'options' => $codes,
		);
	}
	$decimals = array(
		'0' => '0',
		'1' => '1',
		'2' => '2',
		'3' => '3',
	);
	yf_admin_view(
		'currencies',
		array(
			'title' => __( 'Currencies', 'yalla-flora' ),
			'icon'  => 'wallet',
			'group' => 'store',
			'order' => 14,
			/* translators: %s: base currency code */
			'intro' => sprintf( __( 'Show prices in euros or dollars to visitors from abroad. The shop’s currency stays %s; you type the rates, nothing is fetched from the internet.', 'yalla-flora' ), $base ),
			'tabs'  => array(
				'rates' => array(
					'title'    => __( 'Rates', 'yalla-flora' ),
					'icon'     => 'percent',
					'note'     => __( 'New rates apply to prices and carts from the next page view.', 'yalla-flora' ),
					'sections' => array(
						array(
							'title'  => __( 'Currencies on offer', 'yalla-flora' ),
							/* translators: %s: base currency code */
							'desc'   => sprintf( __( 'Rate: how much of the currency one %s buys (for example 0.092 euro). Check the rates regularly: they are not updated by themselves.', 'yalla-flora' ), $base ),
							'fields' => array(
								array(
									'key'       => 'currency.list',
									'type'      => 'rows',
									'label'     => __( 'Currencies', 'yalla-flora' ),
									'add_label' => __( 'Add a currency', 'yalla-flora' ),
									'cols'      => array(
										array(
											'key'   => 'code',
											'label' => __( 'Code (EUR)', 'yalla-flora' ),
										),
										array(
											'key'   => 'symbol',
											'label' => __( 'Symbol', 'yalla-flora' ),
										),
										array(
											'key'   => 'rate',
											/* translators: %s: base currency code */
											'label' => sprintf( __( 'Rate for 1 %s', 'yalla-flora' ), $base ),
											'type'  => 'number',
										),
										array(
											'key'     => 'decimals',
											'label'   => __( 'Decimals', 'yalla-flora' ),
											'type'    => 'select',
											'options' => $decimals,
											'default' => '2',
										),
										array(
											'key'     => 'rounding',
											'label'   => __( 'Rounding', 'yalla-flora' ),
											'type'    => 'select',
											'options' => yf_currency_roundings(),
										),
										array(
											'key'     => 'position',
											'label'   => __( 'Symbol', 'yalla-flora' ),
											'type'    => 'select',
											'options' => yf_currency_positions(),
										),
										array(
											'key'     => 'enabled',
											'label'   => __( 'On', 'yalla-flora' ),
											'type'    => 'toggle',
											'default' => '1',
										),
									),
								),
								array(
									'type'   => 'html',
									'key'    => '',
									'label'  => __( 'What visitors see', 'yalla-flora' ),
									'wide'   => true,
									'render' => 'yf_currency_admin_preview',
								),
							),
						),
					),
				),
				'rules' => array(
					'title'    => __( 'Rules', 'yalla-flora' ),
					'icon'     => 'sliders-horizontal',
					'sections' => array(
						array(
							'title'  => __( 'Payment', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'     => 'currency.pay_in',
									'type'    => 'seg',
									'label'   => __( 'Customers pay in', 'yalla-flora' ),
									/* translators: %s: base currency code */
									'desc'    => sprintf( __( 'Some payment methods only accept %s: then choose the second option, and prices in other currencies become a guide.', 'yalla-flora' ), $base ),
									'options' => array(
										'selected' => __( 'The currency they choose', 'yalla-flora' ),
										/* translators: %s: base currency code */
										'base'     => sprintf( __( 'Always %s', 'yalla-flora' ), $base ),
									),
								),
							),
						),
						array(
							'title'  => __( 'Which currency first', 'yalla-flora' ),
							'desc'   => __( 'Until a visitor picks a currency themselves.', 'yalla-flora' ),
							'fields' => array_merge(
								$per_lang,
								array(
									array(
										'key'   => 'currency.geo',
										'type'  => 'toggle',
										'label' => __( 'Use the visitor’s country', 'yalla-flora' ),
										'desc'  => __( 'Only when the server knows it (Cloudflare, or WooCommerce’s MaxMind set-up) or from a signed-in customer’s address. Pages are then not stored by page caches.', 'yalla-flora' ),
									),
								)
							),
						),
						array(
							'title'  => __( 'Switcher', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'   => 'currency.show_switcher',
									'type'  => 'toggle',
									'label' => __( 'Show the currency switcher in the header', 'yalla-flora' ),
								),
								array(
									'key'     => 'currency.switcher_style',
									'type'    => 'seg',
									'label'   => __( 'Style', 'yalla-flora' ),
									'options' => array(
										'dropdown' => __( 'Dropdown', 'yalla-flora' ),
										'inline'   => __( 'Side by side', 'yalla-flora' ),
										'minimal'  => __( 'Minimal', 'yalla-flora' ),
									),
								),
							),
						),
					),
				),
			),
		)
	);
}
add_action( 'yf_admin_views', 'yf_currency_admin_view' );

/**
 * Example prices with the saved rates and rounding.
 */
function yf_currency_admin_preview() {
	$list = yf_currencies();
	$base = yf_currency_base();
	if ( count( $list ) < 2 ) {
		echo '<p class="yl-mut" style="margin:0">' . esc_html__( 'Switch on a currency and save to see examples here.', 'yalla-flora' ) . '</p>';
		return;
	}
	$amounts = array( 150, 350, 690, 1200 );
	echo '<div class="yl-tbl-wrap"><table class="yl-tbl"><thead><tr><th>' . esc_html( $base ) . '</th>';
	foreach ( $list as $code => $c ) {
		if ( empty( $c['base'] ) ) {
			echo '<th class="r">' . esc_html( $code ) . '</th>';
		}
	}
	echo '</tr></thead><tbody>';
	foreach ( $amounts as $a ) {
		echo '<tr><td class="num">' . wp_kses_post( yf_money( $a, array( 'currency' => $base ) ) ) . '</td>';
		foreach ( $list as $code => $c ) {
			if ( empty( $c['base'] ) ) {
				$v = yf_currency_price( $a, $code );
				$h = function_exists( 'wc_price' )
					? wc_price(
						$v,
						array(
							'currency'     => $code,
							'decimals'     => $c['decimals'],
							'price_format' => yf_currency_format( $c['position'] ),
						)
					)
					: esc_html( $code . ' ' . number_format_i18n( $v, $c['decimals'] ) );
				echo '<td class="r num">' . wp_kses_post( $h ) . '</td>';
			}
		}
		echo '</tr>';
	}
	echo '</tbody></table></div>';
}

/**
 * Tidies the saved list: codes in capitals, three letters, positive rates, no duplicates.
 *
 * @param string $view View.
 * @param string $tab  Tab.
 */
function yf_currency_admin_saved( $view, $tab ) {
	if ( 'currencies' !== $view || 'rates' !== $tab ) {
		return;
	}
	$base  = yf_currency_base();
	$seen  = array( $base => true );
	$clean = array();
	foreach ( (array) yf_opt( 'currency.list', array() ) as $row ) {
		if ( ! is_array( $row ) ) {
			continue;
		}
		$code = strtoupper( preg_replace( '/[^A-Za-z]/', '', (string) ( isset( $row['code'] ) ? $row['code'] : '' ) ) );
		$rate = (float) ( isset( $row['rate'] ) ? $row['rate'] : 0 );
		if ( 3 !== strlen( $code ) || isset( $seen[ $code ] ) || $rate <= 0 ) {
			continue;
		}
		$seen[ $code ] = true;
		$row['code']   = $code;
		$row['rate']   = $rate;
		$row['symbol'] = mb_substr( trim( (string) ( isset( $row['symbol'] ) ? $row['symbol'] : '' ) ), 0, 8 );
		$clean[]       = $row;
	}
	yf_set_opts( array( 'currency.list' => $clean ) );
}
add_action( 'yf_admin_saved', 'yf_currency_admin_saved', 10, 2 );
