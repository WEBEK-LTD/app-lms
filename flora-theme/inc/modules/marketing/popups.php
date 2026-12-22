<?php
/**
 * Popups: promo, sale, coupon reveal (email or WhatsApp capture), newsletter,
 * announcement, exit-intent cart reminder and the shop's app, in five layouts
 * (centred modal, side panel, bottom bar, corner card, full screen).
 *
 * The server decides what may show on this page (schedule, pages, language,
 * signed in or out, cart value); the browser decides when (delay, scroll,
 * exit intent, after add-to-cart, a click on [data-yf-popup="id"]) and how
 * often, and on which devices and for new or returning visitors.
 *
 * Leads go to {$wpdb->prefix}yf_leads with the consent text they agreed to.
 * Views, clicks and conversions are counted by a REST beacon (popup_stats).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Popup types: key => [title, description, icon].
 *
 * @return array<string,array{0:string,1:string,2:string}>
 */
function yf_popup_types() {
	return array(
		'promo'        => array( __( 'Promotion', 'yalla-flora' ), __( 'A photo, a heading, a few words and a button.', 'yalla-flora' ), 'image' ),
		'ad'           => array( __( 'Picture ad', 'yalla-flora' ), __( 'Your finished artwork; the whole picture is the link.', 'yalla-flora' ), 'sparkles' ),
		'sale'         => array( __( 'Sale picks', 'yalla-flora' ), __( 'Two to four bouquets with their prices.', 'yalla-flora' ), 'shopping-bag' ),
		'coupon'       => array( __( 'Coupon reveal', 'yalla-flora' ), __( 'Email or WhatsApp number in exchange for a code.', 'yalla-flora' ), 'ticket' ),
		'newsletter'   => array( __( 'Newsletter', 'yalla-flora' ), __( 'Collect emails for the seasonal letter.', 'yalla-flora' ), 'mail' ),
		'announcement' => array( __( 'Announcement', 'yalla-flora' ), __( 'Opening hours, Mother’s Day cut-off, a new atelier.', 'yalla-flora' ), 'megaphone' ),
		'exit_cart'    => array( __( 'Basket reminder', 'yalla-flora' ), __( 'When a visitor is leaving with flowers in the basket.', 'yalla-flora' ), 'bell-ring' ),
		'app'          => array( __( 'Our app', 'yalla-flora' ), __( 'The app on a phone, with its store buttons.', 'yalla-flora' ), 'smartphone' ),
	);
}

/**
 * A popup with every key.
 *
 * @param array $p Stored popup.
 * @return array
 */
function yf_popup_normalize( array $p ) {
	$p = wp_parse_args(
		$p,
		array(
			'id'           => '',
			'enabled'      => false,
			'title'        => '',
			'type'         => 'promo',
			'layout'       => 'modal',
			'image'        => 0,
			'image_m'      => 0,
			'art'          => 'auto',
			'flower'       => array(),
			'eyebrow'      => array(),
			'heading'      => array(),
			'text'         => array(),
			'button'       => array(),
			'url'          => '',
			'products'     => array(),
			'coupon'       => array(),
			'coupon_mode'  => 'fixed',
			'coupon_days'  => 14,
			'capture'      => 'email',
			'consent'      => array(),
			'success'      => array(),
			'success_text' => array(),
			'trigger'      => 'delay',
			'delay'        => 6,
			'scroll'       => 40,
			'pages'        => array( 'all' ),
			'page_ids'     => array(),
			'devices'      => array( 'desktop', 'tablet', 'mobile' ),
			'langs'        => array(),
			'auth'         => 'any',
			'visitor'      => 'any',
			'cart_min'     => 0,
			'cart_max'     => 0,
			'start'        => '',
			'end'          => '',
			'frequency'    => 'session',
			'days'         => 7,
		)
	);
	$p['type']     = array_key_exists( $p['type'], yf_popup_types() ) ? $p['type'] : 'promo';
	$p['layout']   = in_array( $p['layout'], array( 'modal', 'side', 'bar', 'corner', 'editorial' ), true ) ? $p['layout'] : 'modal';
	$p['art']      = 'none' === $p['art'] ? 'none' : 'auto';
	$p['flower']   = array_slice( array_values( array_filter( array_map( 'absint', (array) $p['flower'] ) ) ), 0, 1 );
	$p['products'] = array_slice( array_values( array_filter( array_map( 'absint', (array) $p['products'] ) ) ), 0, 4 );
	$p['page_ids'] = array_values( array_filter( array_map( 'absint', (array) $p['page_ids'] ) ) );
	$p['coupon']   = array_slice( array_values( array_filter( array_map( 'absint', (array) $p['coupon'] ) ) ), 0, 1 );
	$p['image']    = absint( $p['image'] );
	$p['image_m']  = absint( $p['image_m'] );
	$p['delay']    = max( 0, (int) $p['delay'] );
	$p['scroll']   = min( 100, max( 0, (int) $p['scroll'] ) );
	$p['days']     = max( 1, (int) $p['days'] );
	return $p;
}

/**
 * Does the popup capture a lead?
 *
 * @param array $p Popup.
 * @return bool
 */
function yf_popup_captures( array $p ) {
	return in_array( $p['type'], array( 'coupon', 'newsletter' ), true );
}

/**
 * May this popup show on the page being drawn (server-side conditions)?
 *
 * @param array $p Popup (normalised).
 * @return bool
 */
function yf_popup_eligible( array $p ) {
	if ( ! yf_marketing_live( $p ) ) {
		return false;
	}
	if ( function_exists( 'is_checkout' ) && ( is_checkout() || is_account_page() ) ) {
		return false;
	}
	if ( $p['langs'] && ! in_array( yf_lang(), (array) $p['langs'], true ) ) {
		return false;
	}
	if ( ( 'in' === $p['auth'] && ! is_user_logged_in() ) || ( 'out' === $p['auth'] && is_user_logged_in() ) ) {
		return false;
	}
	$pages = (array) $p['pages'];
	if ( ! in_array( 'all', $pages, true ) ) {
		$wc = yf_wc();
		$ok = ( in_array( 'front', $pages, true ) && is_front_page() )
			|| ( $wc && in_array( 'shop', $pages, true ) && is_shop() )
			|| ( $wc && in_array( 'product', $pages, true ) && is_product() )
			|| ( $wc && in_array( 'category', $pages, true ) && ( is_product_category() || is_product_tag() ) )
			|| ( $wc && in_array( 'cart', $pages, true ) && is_cart() )
			|| ( in_array( 'ids', $pages, true ) && is_singular() && in_array( (int) get_queried_object_id(), $p['page_ids'], true ) );
		if ( ! $ok ) {
			return false;
		}
	}
	$needs_cart = 'exit_cart' === $p['type'] || (float) $p['cart_min'] > 0 || (float) $p['cart_max'] > 0;
	if ( $needs_cart ) {
		$cart = yf_marketing_cart();
		if ( 'exit_cart' === $p['type'] && ( ! $cart || $cart->is_empty() ) ) {
			return false;
		}
		$total = yf_marketing_cart_scope( null )['total'];
		if ( (float) $p['cart_min'] > 0 && $total < yf_marketing_from_base( $p['cart_min'] ) ) {
			return false;
		}
		if ( (float) $p['cart_max'] > 0 && $total > yf_marketing_from_base( $p['cart_max'] ) ) {
			return false;
		}
	}
	if ( 'sale' === $p['type'] && ! yf_popup_products( $p ) ) {
		return false;
	}
	if ( 'ad' === $p['type'] && ! wp_attachment_is_image( $p['image'] ) ) {
		return false;
	}
	if ( 'app' === $p['type'] && ( ! function_exists( 'yf_app_has_store' ) || ! yf_app_has_store() ) ) {
		return false; // No store to send anyone to yet.
	}
	/**
	 * Whether a popup may show on this page.
	 *
	 * @param bool  $ok Eligible.
	 * @param array $p  Popup.
	 */
	return (bool) apply_filters( 'yf_popup_eligible', true, $p );
}

/**
 * The products of a "sale" popup that can be bought.
 *
 * @param array $p Popup.
 * @return WC_Product[]
 */
function yf_popup_products( array $p ) {
	$out = array();
	if ( ! yf_wc() ) {
		return $out;
	}
	foreach ( $p['products'] as $id ) {
		$prod = wc_get_product( $id );
		if ( $prod && $prod->is_visible() && $prod->is_purchasable() ) {
			$out[] = $prod;
		}
	}
	return $out;
}

/**
 * The popup being previewed from Flora Admin (posted or saved), if any.
 *
 * @param array|null $set Set once.
 * @return array|null
 */
function yf_popup_preview( $set = null ) {
	static $preview = null;
	if ( null !== $set ) {
		$preview = $set;
	}
	return $preview;
}

/**
 * Reads a preview request: ?yf_popup_preview=<id>&_wpnonce=… (GET shows the
 * saved popup; POST from the edit screen shows the unsaved form).
 */
function yf_popup_preview_request() {
	if ( ! isset( $_GET['yf_popup_preview'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- checked below.
		return;
	}
	$nonce = isset( $_GET['_wpnonce'] ) ? sanitize_key( wp_unslash( $_GET['_wpnonce'] ) ) : '';
	if ( ! current_user_can( 'manage_options' ) || ! wp_verify_nonce( $nonce, 'yf_popup_preview' ) ) {
		return;
	}
	$id = sanitize_key( wp_unslash( $_GET['yf_popup_preview'] ) );
	$p  = yf_marketing_item( 'popups', $id );
	if ( 'POST' === ( $_SERVER['REQUEST_METHOD'] ?? '' ) && isset( $_POST['item'] ) && is_array( $_POST['item'] ) ) {
		require_once __DIR__ . '/admin-fields.php';
		require_once __DIR__ . '/admin-schemas.php';
		$p = yf_mk_clean_item( 'popups', wp_unslash( $_POST['item'] ), $p ? $p : array() ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- cleaned field by field.
	}
	if ( ! $p ) {
		return;
	}
	$p['id'] = '' !== $id ? $id : 'preview';
	yf_popup_preview( yf_popup_normalize( $p ) );
	show_admin_bar( false );
	add_filter( 'wp_robots', 'wp_robots_no_robots' );
	nocache_headers();
}
add_action( 'template_redirect', 'yf_popup_preview_request', 1 );

/**
 * Prints the popups this page may show.
 */
function yf_popups_footer() {
	if ( is_admin() || wp_doing_ajax() || is_feed() ) {
		return;
	}
	$preview = yf_popup_preview();
	if ( $preview ) {
		yf_part(
			'marketing/popup',
			array(
				'popup'   => $preview,
				'preview' => true,
			)
		);
		return;
	}
	foreach ( yf_marketing_items( 'popups' ) as $p ) {
		$p = yf_popup_normalize( $p );
		if ( yf_popup_eligible( $p ) ) {
			yf_part(
				'marketing/popup',
				array(
					'popup'   => $p,
					'preview' => false,
				)
			);
		}
	}
}
add_action( 'wp_footer', 'yf_popups_footer', 40 );

/**
 * The browser-side settings of a popup.
 *
 * @param array $p       Popup.
 * @param bool  $preview Preview.
 * @return array
 */
function yf_popup_config( array $p, $preview = false ) {
	$cfg = array(
		'id'        => $p['id'],
		'trigger'   => $preview ? 'now' : $p['trigger'],
		'delay'     => $p['delay'],
		'scroll'    => $p['scroll'],
		'frequency' => $p['frequency'],
		'days'      => $p['days'],
		'devices'   => array_values( (array) $p['devices'] ),
		'visitor'   => $p['visitor'],
		'modal'     => yf_popup_is_modal( $p ),
		'preview'   => (bool) $preview,
		'added'     => (bool) did_action( 'woocommerce_add_to_cart' ),
		'capture'   => yf_popup_captures( $p ) ? $p['capture'] : '',
	);
	/**
	 * Filters the browser-side settings of a popup (a template may hold back
	 * a popup it should never show on the first screen).
	 *
	 * @param array $cfg     Settings.
	 * @param array $p       Popup.
	 * @param bool  $preview Preview.
	 */
	return (array) apply_filters( 'yf_popup_config', $cfg, $p, $preview );
}

/**
 * The code a preview shows after a pretend sign-up.
 *
 * @param array $p Popup.
 * @return string
 */
function yf_popup_sample_code( array $p ) {
	if ( $p['coupon'] && class_exists( 'WC_Coupon' ) ) {
		$c = new WC_Coupon( (int) $p['coupon'][0] );
		if ( $c->get_id() ) {
			return 'unique' === $p['coupon_mode'] ? strtoupper( substr( preg_replace( '/[^A-Za-z0-9]/', '', $c->get_code() ), 0, 10 ) ) . '-X7K2Q' : strtoupper( $c->get_code() );
		}
	}
	return 'WELCOME10';
}

/* ------------------------------------------------------------------ stats */

/**
 * Views, clicks and conversions per popup.
 *
 * @return array<string,array{views:int,clicks:int,conversions:int}>
 */
function yf_popups_stats() {
	$s = yf_data( 'popup_stats', array() );
	return is_array( $s ) ? $s : array();
}

/**
 * Counts one event.
 *
 * @param string $id   Popup.
 * @param string $type view | click | conversion.
 */
function yf_popups_bump( $id, $type ) {
	$map = array(
		'view'       => 'views',
		'click'      => 'clicks',
		'conversion' => 'conversions',
	);
	if ( ! isset( $map[ $type ] ) ) {
		return;
	}
	$all = yf_popups_stats();
	$row = wp_parse_args(
		$all[ $id ] ?? array(),
		array(
			'views'       => 0,
			'clicks'      => 0,
			'conversions' => 0,
		)
	);
	++$row[ $map[ $type ] ];
	$all[ $id ] = $row;
	yf_set_data( 'popup_stats', $all );
}

/* ------------------------------------------------------------------ leads */

/**
 * The leads table name.
 *
 * @return string
 */
function yf_leads_table() {
	global $wpdb;
	return $wpdb->prefix . 'yf_leads';
}

/**
 * The coupon a lead receives: the popup's coupon, or a single-use copy of it
 * for this person (the same copy again if they sign up twice).
 *
 * @param array  $p     Popup.
 * @param string $email Email.
 * @param string $phone Phone (E.164).
 * @return string Code, or ''.
 */
function yf_popup_coupon_for( array $p, $email, $phone ) {
	global $wpdb;
	if ( ! $p['coupon'] || ! class_exists( 'WC_Coupon' ) ) {
		return '';
	}
	$tpl = new WC_Coupon( (int) $p['coupon'][0] );
	if ( ! $tpl->get_id() || 'publish' !== get_post_status( $tpl->get_id() ) ) {
		return '';
	}
	if ( 'unique' !== $p['coupon_mode'] ) {
		return $tpl->get_code();
	}
	$table = yf_leads_table();
	$prev  = $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$wpdb->prepare(
			"SELECT coupon FROM {$table} WHERE popup_id = %s AND coupon <> '' AND ( ( email <> '' AND email = %s ) OR ( phone <> '' AND phone = %s ) ) ORDER BY id DESC LIMIT 1", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- table name.
			$p['id'],
			$email,
			$phone
		)
	);
	if ( $prev ) {
		return (string) $prev;
	}
	$base = strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', $tpl->get_code() ) );
	$code = substr( '' !== $base ? $base : 'FLORA', 0, 10 ) . '-' . strtoupper( wp_generate_password( 5, false, false ) );
	$c    = new WC_Coupon();
	$c->set_code( $code );
	$c->set_discount_type( $tpl->get_discount_type() );
	$c->set_amount( $tpl->get_amount() );
	$c->set_individual_use( $tpl->get_individual_use() );
	$c->set_free_shipping( $tpl->get_free_shipping() );
	$c->set_minimum_amount( $tpl->get_minimum_amount() );
	$c->set_maximum_amount( $tpl->get_maximum_amount() );
	$c->set_product_ids( $tpl->get_product_ids() );
	$c->set_excluded_product_ids( $tpl->get_excluded_product_ids() );
	$c->set_product_categories( $tpl->get_product_categories() );
	$c->set_excluded_product_categories( $tpl->get_excluded_product_categories() );
	$c->set_exclude_sale_items( $tpl->get_exclude_sale_items() );
	$c->set_usage_limit( 1 );
	$c->set_usage_limit_per_user( 1 );
	if ( is_email( $email ) ) {
		$c->set_email_restrictions( array( $email ) );
	}
	$c->set_date_expires( time() + (int) $p['coupon_days'] * DAY_IN_SECONDS );
	/* translators: %s: popup name */
	$c->set_description( sprintf( __( 'Made for a lead of the popup “%s”.', 'yalla-flora' ), $p['title'] ) );
	$c->add_meta_data( '_yf_popup', $p['id'], true );
	$c->save();
	return $c->get_id() ? $code : $tpl->get_code();
}

/**
 * Stores a lead.
 *
 * @param array $row popup_id, email, phone, consent, consent_text, coupon, source.
 * @return int Lead id.
 */
function yf_leads_insert( array $row ) {
	global $wpdb;
	yf_marketing_maybe_install();
	$ok = $wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
		yf_leads_table(),
		array(
			'created'      => current_time( 'mysql', true ),
			'popup_id'     => (string) ( $row['popup_id'] ?? '' ),
			'email'        => (string) ( $row['email'] ?? '' ),
			'phone'        => (string) ( $row['phone'] ?? '' ),
			'lang'         => yf_lang(),
			'consent'      => empty( $row['consent'] ) ? 0 : 1,
			'consent_text' => (string) ( $row['consent_text'] ?? '' ),
			'coupon'       => (string) ( $row['coupon'] ?? '' ),
			'user_id'      => get_current_user_id(),
			'source'       => substr( (string) ( $row['source'] ?? '' ), 0, 255 ),
			'ip_hash'      => md5( yf_ip() . wp_salt( 'nonce' ) ),
		),
		array( '%s', '%s', '%s', '%s', '%s', '%d', '%s', '%s', '%d', '%s', '%s' )
	);
	if ( ! $ok ) {
		return 0;
	}
	$id = (int) $wpdb->insert_id;
	/**
	 * After a popup lead is stored (send it to a mailing tool here).
	 *
	 * @param int   $id  Lead id.
	 * @param array $row The lead.
	 */
	do_action( 'yf_marketing_lead', $id, $row );
	return $id;
}

/**
 * Deletes leads older than the retention setting (daily).
 */
function yf_leads_retention() {
	global $wpdb;
	$days = (int) yf_opt( 'marketing.leads_retention', 0 );
	if ( $days > 0 && get_option( 'yf_db_version_marketing' ) ) {
		$table = yf_leads_table();
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$table} WHERE created < %s", gmdate( 'Y-m-d H:i:s', time() - $days * DAY_IN_SECONDS ) ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	}
}
add_action( 'yf_marketing_daily', 'yf_leads_retention' );

/**
 * Schedules the daily clean-up.
 */
function yf_marketing_schedule() {
	if ( ! wp_next_scheduled( 'yf_marketing_daily' ) ) {
		wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', 'yf_marketing_daily' );
	}
}
add_action( 'init', 'yf_marketing_schedule' );

/**
 * Personal data export: the leads of an email address.
 *
 * @param array $exporters Exporters.
 * @return array
 */
function yf_leads_privacy_exporter( $exporters ) {
	$exporters['yalla-flora-leads'] = array(
		'exporter_friendly_name' => __( 'Popup sign-ups (Yalla Flora)', 'yalla-flora' ),
		'callback'               => function ( $email ) {
			global $wpdb;
			$table = yf_leads_table();
			$rows  = get_option( 'yf_db_version_marketing' ) ? $wpdb->get_results( $wpdb->prepare( "SELECT * FROM {$table} WHERE email = %s LIMIT 200", $email ) ) : array(); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			$data  = array();
			foreach ( (array) $rows as $r ) {
				$data[] = array(
					'group_id'    => 'yf-leads',
					'group_label' => __( 'Popup sign-ups', 'yalla-flora' ),
					'item_id'     => 'yf-lead-' . (int) $r->id,
					'data'        => array(
						array( 'name' => __( 'Date', 'yalla-flora' ), 'value' => $r->created ), // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound
						array( 'name' => __( 'Email', 'yalla-flora' ), 'value' => $r->email ), // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound
						array( 'name' => __( 'WhatsApp', 'yalla-flora' ), 'value' => $r->phone ), // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound
						array( 'name' => __( 'Consent', 'yalla-flora' ), 'value' => $r->consent_text ), // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound
					),
				);
			}
			return array(
				'data' => $data,
				'done' => true,
			);
		},
	);
	return $exporters;
}
add_filter( 'wp_privacy_personal_data_exporters', 'yf_leads_privacy_exporter' );

/**
 * Personal data erasure: deletes the leads of an email address.
 *
 * @param array $erasers Erasers.
 * @return array
 */
function yf_leads_privacy_eraser( $erasers ) {
	$erasers['yalla-flora-leads'] = array(
		'eraser_friendly_name' => __( 'Popup sign-ups (Yalla Flora)', 'yalla-flora' ),
		'callback'             => function ( $email ) {
			global $wpdb;
			$n = get_option( 'yf_db_version_marketing' ) ? (int) $wpdb->delete( yf_leads_table(), array( 'email' => $email ), array( '%s' ) ) : 0; // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			return array(
				'items_removed'  => $n > 0,
				'items_retained' => false,
				'messages'       => array(),
				'done'           => true,
			);
		},
	);
	return $erasers;
}
add_filter( 'wp_privacy_personal_data_erasers', 'yf_leads_privacy_eraser' );
