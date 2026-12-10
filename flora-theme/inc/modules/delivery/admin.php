<?php
/**
 * Flora Admin › Delivery: Zones (the tree editor, admin-zones.php), Days &
 * times and Checkout (settings tabs saved by the framework), and the
 * admin-post actions of the module.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Capability for the delivery screens.
 *
 * @return string
 */
function yf_delivery_cap() {
	return 'manage_options';
}

/**
 * Cities (and countries) a promise can speak about.
 *
 * @return array<string,string>
 */
function yf_delivery_city_options() {
	$out = array();
	foreach ( yf_delivery_zones() as $c ) {
		$out[ $c['id'] ] = yf_pick( $c['name'], yf_default_lang() );
		foreach ( (array) $c['children'] as $city ) {
			$out[ $c['id'] . '/' . $city['id'] ] = yf_pick( $c['name'], yf_default_lang() ) . ' › ' . yf_pick( $city['name'], yf_default_lang() );
		}
	}
	return $out;
}

/**
 * Registers the Delivery view.
 */
function yf_delivery_admin_view() {
	$days = array( '*' => __( 'Every day', 'yalla-flora' ) ) + yf_delivery_weekdays();
	yf_admin_view(
		'delivery',
		array(
			'title' => __( 'Delivery', 'yalla-flora' ),
			'icon'  => 'clock',
			'group' => 'store',
			'order' => 10,
			'cap'   => yf_delivery_cap(),
			'intro' => __( 'Where you deliver and for how much, which days and times customers can choose, and how the gift checkout asks for it.', 'yalla-flora' ),
			'tabs'  => array(
				'zones'    => array(
					'title'  => __( 'Zones', 'yalla-flora' ),
					'icon'   => 'globe',
					'render' => 'yf_delivery_zones_screen',
				),
				'times'    => array(
					'title'    => __( 'Days & times', 'yalla-flora' ),
					'icon'     => 'calendar-days',
					'note'     => __( 'Times are in the site’s time zone (Settings › General).', 'yalla-flora' ),
					'sections' => array(
						array(
							'title'  => __( 'What customers can choose', 'yalla-flora' ),
							'desc'   => __( 'Each zone can also switch same-day or next-day delivery off.', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'delivery.same_day', 'type' => 'toggle', 'label' => __( 'Same-day delivery', 'yalla-flora' ), 'desc' => __( 'The “Today” card at checkout, until the cut-off time.', 'yalla-flora' ) ),
								array( 'key' => 'delivery.next_day', 'type' => 'toggle', 'label' => __( 'Next-day delivery', 'yalla-flora' ), 'desc' => __( 'The “Tomorrow” card.', 'yalla-flora' ) ),
								array( 'key' => 'delivery.pick_date', 'type' => 'toggle', 'label' => __( 'Choose a date', 'yalla-flora' ), 'desc' => __( 'A calendar for later days.', 'yalla-flora' ) ),
								array( 'key' => 'delivery.days_ahead', 'type' => 'number', 'label' => __( 'How far ahead', 'yalla-flora' ), 'desc' => __( 'The last day customers can choose, counted from today.', 'yalla-flora' ), 'unit' => __( 'days', 'yalla-flora' ), 'min' => 1, 'max' => 180, 'step' => 1 ),
							),
						),
						array(
							'title'  => __( 'Cut-off and preparation', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'delivery.cutoff', 'type' => 'time', 'label' => __( 'Same-day cut-off', 'yalla-flora' ), 'desc' => __( 'Orders after this time can’t be delivered today. A zone can set its own.', 'yalla-flora' ) ),
								array( 'key' => 'delivery.prep_minutes', 'type' => 'number', 'label' => __( 'Preparation time', 'yalla-flora' ), 'desc' => __( 'Minutes between the order and the start of its delivery time. A zone’s lead time adds distance on top.', 'yalla-flora' ), 'unit' => __( 'min', 'yalla-flora' ), 'min' => 0, 'max' => 4320, 'step' => 5 ),
							),
						),
						array(
							'title'  => __( 'Weekly delivery times', 'yalla-flora' ),
							'desc'   => __( 'Rows for one weekday replace the “Every day” rows on that day. Capacity is how many orders a time takes (empty = no limit); the fee is added to the delivery price.', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'       => 'delivery.slots',
									'type'      => 'rows',
									'label'     => __( 'Delivery times', 'yalla-flora' ),
									'add_label' => __( 'Add a time', 'yalla-flora' ),
									'cols'      => array(
										array( 'key' => 'day', 'label' => __( 'Day', 'yalla-flora' ), 'type' => 'select', 'options' => $days, 'default' => '*' ),
										array( 'key' => 'start', 'label' => __( 'From', 'yalla-flora' ), 'type' => 'time' ),
										array( 'key' => 'end', 'label' => __( 'To', 'yalla-flora' ), 'type' => 'time' ),
										array( 'key' => 'capacity', 'label' => __( 'Capacity', 'yalla-flora' ), 'type' => 'number' ),
										/* translators: %s: currency code. */
										array( 'key' => 'fee', 'label' => sprintf( __( 'Extra fee (%s)', 'yalla-flora' ), yf_wc() ? get_woocommerce_currency() : 'MAD' ), 'type' => 'number' ),
									),
								),
								array( 'key' => 'delivery.slots_import', 'type' => 'code', 'rows' => 3, 'label' => __( 'Paste times (Yallapp format)', 'yalla-flora' ), 'desc' => __( 'One a line, “10:00-13:00 | 20 | 25” (from-to | capacity | fee). They are added as “Every day” rows when you save.', 'yalla-flora' ), 'placeholder' => "10:00-13:00 | 20 |\n16:00-19:00 | 15 | 25" ),
								array( 'key' => 'delivery.slots_export', 'type' => 'html', 'label' => __( 'For the Yallapp plugin', 'yalla-flora' ), 'desc' => __( 'The “Every day” times in the plugin’s format, to copy into Yallapp › Store if you use both.', 'yalla-flora' ), 'render' => 'yf_delivery_slots_export_html' ),
							),
						),
						array(
							'title'  => __( 'Closed days', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'delivery.closed_weekdays', 'type' => 'multi', 'label' => __( 'Closed every week', 'yalla-flora' ), 'options' => yf_delivery_weekdays() ),
								array(
									'key'       => 'delivery.special_days',
									'type'      => 'rows',
									'label'     => __( 'Closed dates and special days', 'yalla-flora' ),
									'desc'      => __( 'A closed date takes no deliveries. A special day (Valentine’s, Mother’s Day) can add a fee and replace the day’s times: write them as “09:00-12:00 | 40 | 0; 12:00-15:00 | 40”.', 'yalla-flora' ),
									'add_label' => __( 'Add a date', 'yalla-flora' ),
									'cols'      => array(
										array( 'key' => 'date', 'label' => __( 'Date', 'yalla-flora' ), 'type' => 'date' ),
										array(
											'key'     => 'kind',
											'label'   => __( 'Kind', 'yalla-flora' ),
											'type'    => 'select',
											'options' => array(
												'closed'  => __( 'Closed', 'yalla-flora' ),
												'special' => __( 'Special day', 'yalla-flora' ),
											),
										),
										array( 'key' => 'label', 'label' => __( 'Name', 'yalla-flora' ), 'type' => 'i18n' ),
										array( 'key' => 'fee', 'label' => __( 'Extra fee', 'yalla-flora' ), 'type' => 'number' ),
										array( 'key' => 'slots', 'label' => __( 'Own times', 'yalla-flora' ), 'type' => 'text' ),
									),
								),
							),
						),
						array(
							'title'  => __( 'Product pages', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'delivery.promise', 'type' => 'toggle', 'label' => __( 'Delivery promise', 'yalla-flora' ), 'desc' => __( '“Order within 2 h 10 min for delivery today in Marrakech” under the add-to-cart button.', 'yalla-flora' ) ),
								array( 'key' => 'delivery.promise_zone', 'type' => 'select', 'label' => __( 'Promise for', 'yalla-flora' ), 'desc' => __( 'Until a visitor chooses their own area at checkout or in the checker.', 'yalla-flora' ), 'options' => yf_delivery_city_options() ),
								array( 'key' => 'delivery.checker', 'type' => 'toggle', 'label' => __( '“Check delivery to your area”', 'yalla-flora' ), 'desc' => __( 'A small city and neighbourhood picker with the price and the earliest delivery. Also as the shortcode [yf_delivery_checker].', 'yalla-flora' ) ),
							),
						),
					),
				),
				'checkout' => array(
					'title'    => __( 'Checkout', 'yalla-flora' ),
					'icon'     => 'credit-card',
					'sections' => array(
						array(
							'title'  => __( 'Checkout', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'delivery.enabled', 'type' => 'toggle', 'label' => __( 'Delivery checkout', 'yalla-flora' ), 'desc' => __( 'The theme’s step-by-step checkout with zones, days and times. Off: WooCommerce’s own fields and shipping.', 'yalla-flora' ) ),
								array(
									'key'     => 'delivery.checkout_mode',
									'type'    => 'seg',
									'label'   => __( 'Checkout', 'yalla-flora' ),
									'desc'    => __( 'Gift: who it’s from and who it’s for. Standard: one person, delivered to their address.', 'yalla-flora' ),
									'options' => array(
										'gift'     => __( 'Gift', 'yalla-flora' ),
										'standard' => __( 'Standard', 'yalla-flora' ),
									),
								),
								array( 'key' => 'delivery.force_classic', 'type' => 'toggle', 'label' => __( 'Use the classic checkout page', 'yalla-flora' ), 'desc' => __( 'The gift checkout needs the [woocommerce_checkout] shortcode. When on, the Checkout block is replaced on save and shows the classic checkout meanwhile.', 'yalla-flora' ) ),
								array( 'key' => 'delivery.checkout_state', 'type' => 'html', 'label' => __( 'Checkout page', 'yalla-flora' ), 'render' => 'yf_delivery_checkout_state_html' ),
								array( 'key' => 'delivery.only_flora', 'type' => 'toggle', 'label' => __( 'Only Flora delivery', 'yalla-flora' ), 'desc' => __( 'Hide WooCommerce’s other shipping methods (local pickup stays).', 'yalla-flora' ) ),
							),
						),
						array(
							'title'  => __( 'Fields', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'     => 'delivery.sender_last_name',
									'type'    => 'seg',
									'label'   => __( 'Sender’s last name', 'yalla-flora' ),
									'options' => array(
										'hidden'   => __( 'Hidden', 'yalla-flora' ),
										'optional' => __( 'Optional', 'yalla-flora' ),
										'required' => __( 'Required', 'yalla-flora' ),
									),
								),
								array(
									'key'     => 'delivery.recipient_phone',
									'type'    => 'seg',
									'label'   => __( 'Recipient’s phone', 'yalla-flora' ),
									'options' => array(
										'optional' => __( 'Optional', 'yalla-flora' ),
										'required' => __( 'Required', 'yalla-flora' ),
									),
								),
								array(
									'key'     => 'delivery.recipient_email',
									'type'    => 'seg',
									'label'   => __( 'Recipient’s email', 'yalla-flora' ),
									'desc'    => __( 'Used once, for the “flowers on the way” email when the order is marked Out for delivery.', 'yalla-flora' ),
									'options' => array(
										'off'      => __( 'Hidden', 'yalla-flora' ),
										'optional' => __( 'Optional', 'yalla-flora' ),
									),
								),
								array( 'key' => 'delivery.landmark', 'type' => 'toggle', 'label' => __( 'Landmark', 'yalla-flora' ), 'desc' => __( '“Near the Majorelle garden, blue door” — drivers rely on it in the Médina.', 'yalla-flora' ) ),
								array( 'key' => 'delivery.map_link', 'type' => 'toggle', 'label' => __( 'Map link', 'yalla-flora' ), 'desc' => __( 'An optional Google Maps link or the customer’s current location.', 'yalla-flora' ) ),
								array( 'key' => 'delivery.instructions', 'type' => 'toggle', 'label' => __( 'Delivery instructions', 'yalla-flora' ), 'desc' => __( 'Replaces WooCommerce’s order notes.', 'yalla-flora' ) ),
							),
						),
						array(
							'title'  => __( 'The card', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'delivery.card', 'type' => 'toggle', 'label' => __( 'Card message', 'yalla-flora' ) ),
								array( 'key' => 'delivery.card_required', 'type' => 'toggle', 'label' => __( 'Ask for a message', 'yalla-flora' ), 'desc' => __( 'The order can’t be placed without one.', 'yalla-flora' ) ),
								array( 'key' => 'delivery.card_max', 'type' => 'number', 'label' => __( 'Longest message', 'yalla-flora' ), 'unit' => __( 'characters', 'yalla-flora' ), 'min' => 20, 'max' => 500, 'step' => 1 ),
								array( 'key' => 'delivery.anonymous', 'type' => 'toggle', 'label' => __( '“Send anonymously”', 'yalla-flora' ), 'desc' => __( 'The card won’t carry the sender’s name.', 'yalla-flora' ) ),
								array(
									'key'       => 'delivery.suggestions',
									'type'      => 'rows',
									'label'     => __( 'Suggested messages', 'yalla-flora' ),
									'desc'      => __( 'Grouped by occasion at checkout. Write each in every language.', 'yalla-flora' ),
									'add_label' => __( 'Add a message', 'yalla-flora' ),
									'cols'      => array(
										array( 'key' => 'occasion', 'label' => __( 'Occasion', 'yalla-flora' ), 'type' => 'i18n' ),
										array( 'key' => 'message', 'label' => __( 'Message', 'yalla-flora' ), 'type' => 'i18n' ),
									),
								),
							),
						),
						array(
							'title'  => __( 'Marketing consent', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'delivery.consent', 'type' => 'toggle', 'label' => __( 'Ask for consent', 'yalla-flora' ), 'desc' => __( 'One checkbox, unticked, for WhatsApp and email news. Saved on the order.', 'yalla-flora' ) ),
								array( 'key' => 'delivery.consent_text', 'type' => 'i18n', 'label' => __( 'Checkbox text', 'yalla-flora' ), 'wide' => true ),
							),
						),
					),
				),
			),
		)
	);
}
add_action( 'yf_admin_views', 'yf_delivery_admin_view' );

/**
 * The "Every day" slots in the Yallapp format (read only).
 */
function yf_delivery_slots_export_html() {
	$r = yf_delivery_rules();
	echo '<textarea class="yl-field mono" rows="4" readonly onclick="this.select()" aria-label="' . esc_attr__( 'Delivery times in the Yallapp format', 'yalla-flora' ) . '">' . esc_textarea( yf_delivery_slots_text( $r['weekly']['*'] ?? array() ) ) . '</textarea>';
}

/**
 * The checkout page's state and the switch button.
 */
function yf_delivery_checkout_state_html() {
	if ( ! yf_wc() ) {
		echo '<span class="yf-pill w">' . esc_html__( 'WooCommerce is not active', 'yalla-flora' ) . '</span>';
		return;
	}
	$state = yf_delivery_checkout_page_state();
	$texts = array(
		'classic' => array( 'ok', __( 'Classic checkout — ready for the gift checkout', 'yalla-flora' ) ),
		'block'   => array( 'w', __( 'Checkout block — switch it to the classic checkout', 'yalla-flora' ) ),
		'other'   => array( 'w', __( 'No checkout shortcode on the page', 'yalla-flora' ) ),
		'missing' => array( 'b', __( 'No checkout page set in WooCommerce › Settings › Advanced', 'yalla-flora' ) ),
	);
	$t     = $texts[ $state ] ?? $texts['missing'];
	echo '<div class="yf-dz-state"><span class="yf-pill ' . esc_attr( $t[0] ) . '">' . esc_html( $t[1] ) . '</span>';
	if ( in_array( $state, array( 'block', 'other' ), true ) ) {
		$url = wp_nonce_url( admin_url( 'admin-post.php?action=yf_delivery_classic' ), 'yf_delivery_classic' );
		echo ' <a class="yl-btn" href="' . esc_url( $url ) . '" data-yl-confirm="' . esc_attr__( 'Replace the checkout page content with the classic checkout? The current content is kept and can be restored.', 'yalla-flora' ) . '">' . esc_html__( 'Use the classic checkout', 'yalla-flora' ) . '</a>';
	}
	$page = function_exists( 'wc_get_page_id' ) ? (int) wc_get_page_id( 'checkout' ) : 0;
	if ( $page > 0 ) {
		echo ' <a class="yl-btn ghost" href="' . esc_url( (string) get_edit_post_link( $page ) ) . '">' . esc_html__( 'Edit page', 'yalla-flora' ) . '</a>';
	}
	echo '</div>';
}

/**
 * Admin assets for the Delivery view.
 *
 * @param string $view View.
 * @param string $tab  Tab.
 */
function yf_delivery_admin_assets( $view, $tab ) {
	if ( 'delivery' !== $view ) {
		return;
	}
	wp_enqueue_style( 'yf-admin-delivery', yf_asset( 'css/admin-delivery.css' ), array( 'yf-admin' ), YF_VERSION );
	if ( 'zones' !== $tab ) {
		return;
	}
	wp_enqueue_script( 'yf-admin-delivery', yf_asset( 'js/admin-delivery.js' ), array( 'yf-admin' ), YF_VERSION, true );
	$langs = array();
	foreach ( yf_all_langs() as $code => $l ) {
		$langs[] = array(
			'code' => $code,
			'name' => $l['name'],
			'dir'  => $l['dir'],
		);
	}
	wp_localize_script(
		'yf-admin-delivery',
		'yfZones',
		array(
			'langs'    => $langs,
			'main'     => yf_default_lang(),
			'currency' => yf_wc() ? get_woocommerce_currency() : 'MAD',
			'country'  => strtoupper( (string) yf_opt( 'store.country', 'MA' ) ),
			'defaults' => array(
				'cutoff' => (string) yf_opt( 'delivery.cutoff', '15:00' ),
				'prep'   => (int) yf_opt( 'delivery.prep_minutes', 120 ),
			),
			'i18n'     => yf_delivery_admin_i18n(),
		)
	);
}
add_action( 'yf_admin_assets', 'yf_delivery_admin_assets', 10, 2 );

/**
 * Strings for the zone editor.
 *
 * @return array
 */
function yf_delivery_admin_i18n() {
	return array(
		'country'      => __( 'Country', 'yalla-flora' ),
		'city'         => __( 'City', 'yalla-flora' ),
		'area'         => __( 'Area', 'yalla-flora' ),
		'addCountry'   => __( 'Add a country', 'yalla-flora' ),
		'addCity'      => __( 'Add a city', 'yalla-flora' ),
		'addArea'      => __( 'Add an area', 'yalla-flora' ),
		'newCountry'   => __( 'New country', 'yalla-flora' ),
		'newCity'      => __( 'New city', 'yalla-flora' ),
		'newArea'      => __( 'New area', 'yalla-flora' ),
		'name'         => __( 'Name', 'yalla-flora' ),
		'code'         => __( 'Country code', 'yalla-flora' ),
		'codeHelp'     => __( 'Two letters, as WooCommerce uses them (MA, FR…).', 'yalla-flora' ),
		'enabled'      => __( 'Deliver here', 'yalla-flora' ),
		'price'        => __( 'Delivery price', 'yalla-flora' ),
		'freeOver'     => __( 'Free delivery over', 'yalla-flora' ),
		'minOrder'     => __( 'Minimum order', 'yalla-flora' ),
		'lead'         => __( 'Lead time', 'yalla-flora' ),
		'leadHelp'     => __( 'Minutes needed before a delivery time starts (distance, traffic). The shop’s preparation time is the least.', 'yalla-flora' ),
		'sameDay'      => __( 'Same day', 'yalla-flora' ),
		'nextDay'      => __( 'Next day', 'yalla-flora' ),
		'cutoff'       => __( 'Same-day cut-off', 'yalla-flora' ),
		'note'         => __( 'Note for customers', 'yalla-flora' ),
		'noteHelp'     => __( 'Shown at checkout under the address, e.g. how the driver finds riads.', 'yalla-flora' ),
		'inherit'      => __( 'As parent', 'yalla-flora' ),
		'inherited'    => __( 'From parent: %s', 'yalla-flora' ),
		'yes'          => __( 'Allowed', 'yalla-flora' ),
		'no'           => __( 'Not allowed', 'yalla-flora' ),
		'min'          => __( 'min', 'yalla-flora' ),
		'none'         => __( 'none', 'yalla-flora' ),
		'up'           => __( 'Move up', 'yalla-flora' ),
		'down'         => __( 'Move down', 'yalla-flora' ),
		'remove'       => __( 'Delete', 'yalla-flora' ),
		'removeAsk'    => __( 'Delete “%s” and everything inside it?', 'yalla-flora' ),
		'bulk'         => __( 'Add many areas', 'yalla-flora' ),
		'bulkHelp'     => __( 'One area a line. Add a price after a bar: “Guéliz | 30”. French and Arabic names after slashes: “Médina / Médina / المدينة القديمة | 40”.', 'yalla-flora' ),
		'bulkAdd'      => __( 'Add these areas', 'yalla-flora' ),
		'bulkDone'     => __( '%d areas added.', 'yalla-flora' ),
		'search'       => __( 'Search zones…', 'yalla-flora' ),
		'empty'        => __( 'No zones yet. Add the country you deliver in.', 'yalla-flora' ),
		'pick'         => __( 'Choose a zone on the list to edit it.', 'yalla-flora' ),
		'off'          => __( 'Off', 'yalla-flora' ),
		'unsaved'      => __( 'Unsaved changes', 'yalla-flora' ),
		'importAsk'    => __( 'Replace every zone with the file’s? Save afterwards to keep them.', 'yalla-flora' ),
		'importBad'    => __( 'This file isn’t a zone export.', 'yalla-flora' ),
		'imported'     => __( 'Imported. Review, then save.', 'yalla-flora' ),
		'children'     => __( '%d inside', 'yalla-flora' ),
		'leaveAsk'     => __( 'You have unsaved zone changes.', 'yalla-flora' ),
		'path'         => __( 'Address in orders', 'yalla-flora' ),
		'values'       => __( 'Price and timing', 'yalla-flora' ),
		'valuesHelp'   => __( 'Leave a value empty to use the parent’s.', 'yalla-flora' ),
		'structure'    => __( 'Inside this zone', 'yalla-flora' ),
		'free'         => __( 'free', 'yalla-flora' ),
	);
}

/**
 * Saves the zone tree (admin-post: yf_delivery_zones).
 */
function yf_delivery_save_zones() {
	if ( ! current_user_can( yf_delivery_cap() ) ) {
		wp_die( esc_html__( 'You are not allowed to change delivery zones.', 'yalla-flora' ), 403 );
	}
	check_admin_referer( 'yf_delivery_zones' );
	$json = isset( $_POST['zones_json'] ) ? wp_unslash( $_POST['zones_json'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON, sanitised node by node.
	$data = json_decode( (string) $json, true );
	if ( ! is_array( $data ) ) {
		yf_admin_flash( 'b', __( 'The zones could not be read. Nothing was changed.', 'yalla-flora' ) );
	} else {
		yf_set_data( 'zones', yf_delivery_zones_sanitize( $data ) );
		yf_admin_flash( 'ok', __( 'Zones saved.', 'yalla-flora' ) );
	}
	wp_safe_redirect( yf_admin_url( 'delivery', array( 'tab' => 'zones' ) ) );
	exit;
}
add_action( 'admin_post_yf_delivery_zones', 'yf_delivery_save_zones' );

/**
 * Restores the default zones (admin-post: yf_delivery_zones_reset).
 */
function yf_delivery_reset_zones() {
	if ( ! current_user_can( yf_delivery_cap() ) ) {
		wp_die( esc_html__( 'You are not allowed to change delivery zones.', 'yalla-flora' ), 403 );
	}
	check_admin_referer( 'yf_delivery_zones_reset' );
	yf_set_data( 'zones', yf_delivery_default_zones() );
	yf_admin_flash( 'ok', __( 'The default zones are back: Morocco, Marrakech by neighbourhood, and the big cities.', 'yalla-flora' ) );
	wp_safe_redirect( yf_admin_url( 'delivery', array( 'tab' => 'zones' ) ) );
	exit;
}
add_action( 'admin_post_yf_delivery_zones_reset', 'yf_delivery_reset_zones' );

/**
 * Switches the checkout page to the classic shortcode (admin-post: yf_delivery_classic).
 */
function yf_delivery_classic_action() {
	if ( ! current_user_can( yf_delivery_cap() ) ) {
		wp_die( esc_html__( 'You are not allowed to change the checkout page.', 'yalla-flora' ), 403 );
	}
	check_admin_referer( 'yf_delivery_classic' );
	$state = yf_wc() ? yf_delivery_use_classic_checkout() : 'missing';
	if ( 'switched' === $state || 'classic' === $state ) {
		yf_admin_flash( 'ok', __( 'The checkout page now uses the classic checkout.', 'yalla-flora' ) );
	} else {
		yf_admin_flash( 'b', __( 'There is no checkout page to change. Set one in WooCommerce › Settings › Advanced.', 'yalla-flora' ) );
	}
	wp_safe_redirect( yf_admin_url( 'delivery', array( 'tab' => 'checkout' ) ) );
	exit;
}
add_action( 'admin_post_yf_delivery_classic', 'yf_delivery_classic_action' );

/**
 * After a Delivery tab is saved: pasted Yallapp-format times become rows;
 * the classic checkout is put in place when asked.
 *
 * @param string $view   View.
 * @param string $tab    Tab.
 * @param array  $values Saved values.
 */
function yf_delivery_after_save( $view, $tab, $values ) {
	if ( 'delivery' !== $view ) {
		return;
	}
	if ( 'times' === $tab && ! empty( $values['delivery.slots_import'] ) ) {
		$rows = (array) yf_opt( 'delivery.slots', array() );
		$have = array();
		foreach ( $rows as $i => $r ) {
			if ( is_array( $r ) && '*' === (string) ( $r['day'] ?? '*' ) ) {
				$have[ ( $r['start'] ?? '' ) . '-' . ( $r['end'] ?? '' ) ] = $i;
			}
		}
		foreach ( yf_delivery_parse_slots( (string) $values['delivery.slots_import'], 24 ) as $s ) {
			$row = array(
				'day'      => '*',
				'start'    => $s['start'],
				'end'      => $s['end'],
				'capacity' => null !== $s['capacity'] ? $s['capacity'] : '',
				'fee'      => $s['fee'] > 0 ? $s['fee'] : '',
			);
			if ( isset( $have[ $s['id'] ] ) ) {
				$rows[ $have[ $s['id'] ] ] = $row;
			} else {
				$rows[] = $row;
			}
		}
		yf_set_opts(
			array(
				'delivery.slots'        => array_values( $rows ),
				'delivery.slots_import' => '',
			)
		);
	}
	if ( 'checkout' === $tab && yf_wc() && ! empty( $values['delivery.force_classic'] ) && ! empty( $values['delivery.enabled'] ) ) {
		yf_delivery_use_classic_checkout();
	}
}
add_action( 'yf_admin_saved', 'yf_delivery_after_save', 10, 3 );
