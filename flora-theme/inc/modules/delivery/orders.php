<?php
/**
 * The delivery on an order: a meta box on the order screen (HPOS and
 * legacy, editable day/time and instructions), WooCommerce emails, the
 * thank-you page and My Account, and a "Delivery" column with a filter by
 * delivery date in the orders list.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The delivery details of an order, labelled, in display order.
 *
 * @param WC_Order $order Order.
 * @param bool     $all   Include the details the Yallapp plugin already prints.
 * @return array<string,array{label:string,value:string}>
 */
function yf_delivery_order_details( $order, $all = true ) {
	$out = array();
	if ( ! $order instanceof WC_Order ) {
		return $out;
	}
	$date  = (string) $order->get_meta( '_yallapp_delivery_date' );
	$slot  = (string) $order->get_meta( '_yallapp_delivery_slot_label' );
	$zone  = (string) $order->get_meta( '_yf_zone_label' );
	$path  = (string) $order->get_meta( '_yf_zone' );
	if ( '' !== $path && yf_lang() !== yf_default_lang() ) {
		// Stored in the shop's language; the receipt and the email speak the reader's.
		$here = yf_delivery_zone_label( $path, yf_lang() );
		if ( '' !== trim( wp_strip_all_tags( (string) $here ) ) ) {
			$zone = (string) $here;
		}
	}
	$send  = $order->get_meta( '_yallapp_sender' );
	$rec   = $order->get_meta( '_yallapp_recipient' );
	$msg   = (string) $order->get_meta( '_yallapp_gift_message' );
	$anon  = (bool) $order->get_meta( '_yallapp_gift_anonymous' );
	$instr = (string) $order->get_meta( '_yf_delivery_instructions' );
	$map   = (string) $order->get_meta( '_yf_map_link' );
	if ( $all && '' !== $date ) {
		$out['date'] = array(
			'label' => __( 'Delivery day', 'yalla-flora' ),
			'value' => yf_delivery_date_label( $date, false ) . ( '' !== $slot ? yf_list_sep() . $slot : '' ),
		);
	}
	if ( '' !== $zone ) {
		$out['zone'] = array(
			'label' => __( 'Area', 'yalla-flora' ),
			'value' => $zone,
		);
	}
	if ( $all && is_array( $send ) && ! empty( $send['name'] ) ) {
		$out['sender'] = array(
			'label' => __( 'From', 'yalla-flora' ),
			'value' => implode( "\n", array_filter( array( (string) $send['name'], (string) ( $send['phone'] ?? '' ), (string) ( $send['email'] ?? '' ) ) ) ),
		);
	}
	if ( $all && is_array( $rec ) && ! empty( $rec['name'] ) ) {
		$out['recipient'] = array(
			'label' => __( 'For', 'yalla-flora' ),
			'value' => implode( "\n", array_filter( array( (string) $rec['name'], (string) ( $rec['phone'] ?? '' ), (string) ( $rec['address'] ?? '' ) ) ) ),
		);
	}
	if ( '' !== $instr ) {
		$out['instructions'] = array(
			'label' => __( 'Delivery instructions', 'yalla-flora' ),
			'value' => $instr,
		);
	}
	if ( '' !== $map ) {
		$out['map'] = array(
			'label' => __( 'Map', 'yalla-flora' ),
			'value' => $map,
			'url'   => $map,
		);
	}
	if ( $all && '' !== $msg ) {
		$out['card'] = array(
			'label' => __( 'Card message', 'yalla-flora' ),
			'value' => $msg . ( $anon ? "\n(" . __( 'Send anonymously', 'yalla-flora' ) . ')' : '' ),
		);
	} elseif ( $all && $anon ) {
		$out['card'] = array(
			'label' => __( 'Card', 'yalla-flora' ),
			'value' => __( 'Send anonymously', 'yalla-flora' ),
		);
	}
	/**
	 * Filters the delivery details shown for an order.
	 *
	 * @param array    $out   key => {label, value}.
	 * @param WC_Order $order Order.
	 */
	return (array) apply_filters( 'yf_delivery_order_details', $out, $order );
}

/**
 * Thank-you page and My Account › Order: the delivery as a small card.
 *
 * @param WC_Order $order Order.
 */
function yf_delivery_order_details_front( $order ) {
	$details = yf_delivery_order_details( $order, ! yf_delivery_yallapp_active() );
	if ( ! $details ) {
		return;
	}
	yf_part(
		'delivery/order-details',
		array(
			'order'   => $order,
			'details' => $details,
		)
	);
}
add_action( 'woocommerce_order_details_after_order_table', 'yf_delivery_order_details_front', 5 );

/**
 * A delivery detail as HTML, one line at a time, each in its own direction:
 * phone numbers and emails read left to right, names and addresses keep
 * theirs. An Arabic page then shows "+212 6…", not "…6 212+".
 *
 * @param string $value Lines separated by "\n".
 * @param bool   $mail  For an email: plain lines, as some mail apps drop <bdi>.
 * @return string Escaped HTML.
 */
function yf_delivery_detail_html( $value, $mail = false ) {
	$out = array();
	foreach ( explode( "\n", (string) $value ) as $line ) {
		$line = trim( $line );
		if ( '' === $line ) {
			continue;
		}
		if ( is_email( $line ) || preg_match( '/^\+?[0-9][0-9 ().\/-]{5,}$/', $line ) ) {
			$out[] = '<span dir="ltr">' . esc_html( $line ) . '</span>';
		} else {
			$out[] = $mail ? esc_html( $line ) : '<bdi>' . esc_html( $line ) . '</bdi>';
		}
	}
	return implode( '<br>', $out );
}

/**
 * Emails: the delivery under the order table.
 *
 * @param WC_Order $order         Order.
 * @param bool     $sent_to_admin To the shop.
 * @param bool     $plain_text    Plain text email.
 */
function yf_delivery_email( $order, $sent_to_admin = false, $plain_text = false ) {
	$details = yf_delivery_order_details( $order, ! yf_delivery_yallapp_active() );
	if ( ! $details ) {
		return;
	}
	if ( $plain_text ) {
		echo "\n" . esc_html( wp_strip_all_tags( __( 'Delivery', 'yalla-flora' ) ) ) . "\n";
		foreach ( $details as $d ) {
			echo esc_html( $d['label'] ) . ': ' . esc_html( str_replace( "\n", yf_list_sep(), $d['value'] ) ) . "\n";
		}
		echo "\n";
		return;
	}
	echo '<h2 style="font-family:Georgia,serif;font-weight:400;margin:24px 0 8px">' . esc_html__( 'Delivery', 'yalla-flora' ) . '</h2>';
	echo '<table cellspacing="0" cellpadding="8" border="0" style="width:100%;border-top:1px solid #e5dccf;margin-bottom:24px">';
	foreach ( $details as $d ) {
		$value = isset( $d['url'] ) ? '<a href="' . esc_url( $d['url'] ) . '">' . esc_html__( 'Open the map', 'yalla-flora' ) . '</a>' : yf_delivery_detail_html( $d['value'], true );
		echo '<tr><th scope="row" style="text-align:start;vertical-align:top;width:34%;border-bottom:1px solid #efe7dc;font-weight:600">' . esc_html( $d['label'] ) . '</th><td style="vertical-align:top;border-bottom:1px solid #efe7dc">' . $value . '</td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
	}
	echo '</table>';
}
add_action( 'woocommerce_email_order_meta', 'yf_delivery_email', 15, 3 );

/**
 * The order screen's id (HPOS or legacy).
 *
 * @return string
 */
function yf_delivery_order_screen() {
	if ( function_exists( 'wc_get_page_screen_id' ) ) {
		return wc_get_page_screen_id( 'shop-order' );
	}
	return 'shop_order';
}

/**
 * Adds the meta box.
 */
function yf_delivery_meta_box() {
	if ( ! yf_wc() ) {
		return;
	}
	add_meta_box( 'yf-delivery', __( 'Delivery', 'yalla-flora' ), 'yf_delivery_meta_box_html', yf_delivery_order_screen(), 'side', 'high' );
}
add_action( 'add_meta_boxes', 'yf_delivery_meta_box' );

/**
 * The meta box.
 *
 * @param WP_Post|WC_Order $obj Post (legacy) or order (HPOS).
 */
function yf_delivery_meta_box_html( $obj ) {
	$order = $obj instanceof WP_Post ? wc_get_order( $obj->ID ) : $obj;
	if ( ! $order instanceof WC_Order ) {
		return;
	}
	$date  = (string) $order->get_meta( '_yallapp_delivery_date' );
	$slot  = (string) $order->get_meta( '_yallapp_delivery_slot' );
	$slots = '' !== $date ? yf_delivery_slots_for( $date ) : array();
	wp_nonce_field( 'yf_delivery_order', 'yf_delivery_order_nonce' );
	echo '<div class="yf-dlv-box">';
	foreach ( yf_delivery_order_details( $order ) as $k => $d ) {
		if ( 'date' === $k ) {
			continue;
		}
		$value = isset( $d['url'] ) ? '<a href="' . esc_url( $d['url'] ) . '" target="_blank" rel="noopener">' . esc_html__( 'Open the map', 'yalla-flora' ) . '</a>' : yf_delivery_detail_html( $d['value'] );
		echo '<p><strong>' . esc_html( $d['label'] ) . '</strong><br>' . $value . '</p>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
	}
	?>
	<p>
		<label for="yf-dlv-date"><strong><?php esc_html_e( 'Delivery day', 'yalla-flora' ); ?></strong></label><br>
		<input type="date" id="yf-dlv-date" name="yf_dlv_date" value="<?php echo esc_attr( $date ); ?>" style="width:100%">
	</p>
	<p>
		<label for="yf-dlv-slot"><strong><?php esc_html_e( 'Delivery time', 'yalla-flora' ); ?></strong></label><br>
		<input type="text" id="yf-dlv-slot" name="yf_dlv_slot" value="<?php echo esc_attr( $slot ); ?>" placeholder="10:00-13:00" pattern="([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d" style="width:100%" list="yf-dlv-slots">
		<datalist id="yf-dlv-slots">
			<?php foreach ( $slots as $s ) : ?>
				<option value="<?php echo esc_attr( $s['id'] ); ?>"></option>
			<?php endforeach; ?>
		</datalist>
	</p>
	<?php
	echo '</div>';
}

/**
 * Saves the meta box (legacy: post id; HPOS: order id and order).
 *
 * @param int $order_id Order id.
 */
function yf_delivery_meta_box_save( $order_id ) {
	if ( ! isset( $_POST['yf_delivery_order_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['yf_delivery_order_nonce'] ) ), 'yf_delivery_order' ) ) {
		return;
	}
	if ( ! current_user_can( 'edit_shop_orders' ) && ! current_user_can( 'manage_woocommerce' ) ) {
		return;
	}
	$order = wc_get_order( $order_id );
	if ( ! $order ) {
		return;
	}
	$old  = (string) $order->get_meta( '_yallapp_delivery_date' );
	$date = isset( $_POST['yf_dlv_date'] ) ? sanitize_text_field( wp_unslash( $_POST['yf_dlv_date'] ) ) : '';
	$slot = isset( $_POST['yf_dlv_slot'] ) ? sanitize_text_field( wp_unslash( $_POST['yf_dlv_slot'] ) ) : '';
	if ( '' === $date ) {
		$order->delete_meta_data( '_yallapp_delivery_date' );
	} elseif ( yf_delivery_date_obj( $date ) ) {
		$order->update_meta_data( '_yallapp_delivery_date', $date );
	}
	if ( '' === $slot ) {
		$order->delete_meta_data( '_yallapp_delivery_slot' );
		$order->delete_meta_data( '_yallapp_delivery_slot_label' );
	} elseif ( preg_match( '/^(([01]\d|2[0-3]):[0-5]\d)-(([01]\d|2[0-3]):[0-5]\d)$/', $slot, $m ) ) {
		$order->update_meta_data( '_yallapp_delivery_slot', $slot );
		$order->update_meta_data( '_yallapp_delivery_slot_label', $m[1] . '–' . $m[3] );
	}
	if ( $old !== $date ) {
		/* translators: 1: old day, 2: new day. */
		$order->add_order_note( sprintf( __( 'Delivery day changed from %1$s to %2$s.', 'yalla-flora' ), '' !== $old ? $old : '—', '' !== $date ? $date : '—' ), false, true );
	}
	$order->save();
	yf_delivery_forget_counts( $old );
	yf_delivery_forget_counts( $date );
}
add_action( 'woocommerce_process_shop_order_meta', 'yf_delivery_meta_box_save', 50 );

/**
 * Orders list: the "Delivery" column (legacy and HPOS).
 *
 * @param array $cols Columns.
 * @return array
 */
function yf_delivery_list_columns( $cols ) {
	$out = array();
	foreach ( $cols as $k => $v ) {
		$out[ $k ] = $v;
		if ( 'order_status' === $k ) {
			$out['yf_delivery'] = __( 'Delivery', 'yalla-flora' );
		}
	}
	if ( ! isset( $out['yf_delivery'] ) ) {
		$out['yf_delivery'] = __( 'Delivery', 'yalla-flora' );
	}
	return $out;
}
add_filter( 'manage_edit-shop_order_columns', 'yf_delivery_list_columns', 20 );
add_filter( 'manage_woocommerce_page_wc-orders_columns', 'yf_delivery_list_columns', 20 );

/**
 * The column's cell.
 *
 * @param WC_Order $order Order.
 */
function yf_delivery_list_cell_html( $order ) {
	if ( ! $order instanceof WC_Order ) {
		return;
	}
	$date = (string) $order->get_meta( '_yallapp_delivery_date' );
	if ( '' === $date ) {
		echo '<span aria-hidden="true">–</span>';
		return;
	}
	$slot = (string) $order->get_meta( '_yallapp_delivery_slot_label' );
	$zone = (string) $order->get_meta( '_yf_zone' );
	$area = '';
	if ( '' !== $zone ) {
		$nodes = yf_delivery_zone_nodes( $zone );
		$leaf  = $nodes ? end( $nodes ) : null;
		$area  = $leaf ? yf_pick( $leaf['name'], yf_default_lang() ) : '';
	}
	$today = yf_now()->format( 'Y-m-d' );
	$style = $date === $today ? 'font-weight:600;color:#8e2c48' : '';
	echo '<span style="' . esc_attr( $style ) . '">' . esc_html( yf_delivery_date_label( $date ) ) . '</span>';
	if ( '' !== $slot ) {
		echo '<br><small>' . esc_html( $slot ) . '</small>';
	}
	if ( '' !== $area ) {
		echo '<br><small style="color:#787c82">' . esc_html( $area ) . '</small>';
	}
}

/**
 * Legacy list cell.
 *
 * @param string $column  Column.
 * @param int    $post_id Order id.
 */
function yf_delivery_list_cell_legacy( $column, $post_id ) {
	if ( 'yf_delivery' === $column ) {
		yf_delivery_list_cell_html( wc_get_order( $post_id ) );
	}
}
add_action( 'manage_shop_order_posts_custom_column', 'yf_delivery_list_cell_legacy', 20, 2 );

/**
 * HPOS list cell.
 *
 * @param string   $column Column.
 * @param WC_Order $order  Order.
 */
function yf_delivery_list_cell_hpos( $column, $order ) {
	if ( 'yf_delivery' === $column ) {
		yf_delivery_list_cell_html( $order );
	}
}
add_action( 'manage_woocommerce_page_wc-orders_custom_column', 'yf_delivery_list_cell_hpos', 20, 2 );

/**
 * The filter's value from the address.
 *
 * @return string Y-m-d, "today", "tomorrow" or ''.
 */
function yf_delivery_list_filter_value() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- a read-only list filter.
	$v = isset( $_GET['yf_delivery_date'] ) ? sanitize_text_field( wp_unslash( $_GET['yf_delivery_date'] ) ) : '';
	if ( 'today' === $v ) {
		return yf_now()->format( 'Y-m-d' );
	}
	if ( 'tomorrow' === $v ) {
		return yf_now()->modify( '+1 day' )->format( 'Y-m-d' );
	}
	return preg_match( '/^\d{4}-\d{2}-\d{2}$/', $v ) ? $v : '';
}

/**
 * The filter's input.
 */
function yf_delivery_list_filter_html() {
	$v = yf_delivery_list_filter_value();
	echo '<label class="screen-reader-text" for="yf-delivery-date-filter">' . esc_html__( 'Delivery day', 'yalla-flora' ) . '</label>';
	echo '<input type="date" id="yf-delivery-date-filter" name="yf_delivery_date" value="' . esc_attr( $v ) . '" title="' . esc_attr__( 'Delivery day', 'yalla-flora' ) . '" style="float:none;vertical-align:middle;margin-inline-end:6px">';
}

/**
 * Legacy list: the filter input.
 *
 * @param string $post_type Post type.
 */
function yf_delivery_list_filter_legacy( $post_type ) {
	if ( 'shop_order' === $post_type ) {
		yf_delivery_list_filter_html();
	}
}
add_action( 'restrict_manage_posts', 'yf_delivery_list_filter_legacy', 20 );

/**
 * HPOS list: the filter input.
 *
 * @param string $order_type Order type.
 * @param string $which      top | bottom.
 */
function yf_delivery_list_filter_hpos( $order_type = 'shop_order', $which = 'top' ) {
	if ( 'shop_order' === $order_type && 'top' === $which ) {
		yf_delivery_list_filter_html();
	}
}
add_action( 'woocommerce_order_list_table_restrict_manage_orders', 'yf_delivery_list_filter_hpos', 20, 2 );

/**
 * Legacy list: applies the filter.
 *
 * @param WP_Query $q Query.
 */
function yf_delivery_list_query_legacy( $q ) {
	if ( ! is_admin() || ! $q->is_main_query() || 'shop_order' !== $q->get( 'post_type' ) ) {
		return;
	}
	$v = yf_delivery_list_filter_value();
	if ( '' === $v ) {
		return;
	}
	$mq   = (array) $q->get( 'meta_query' );
	$mq[] = array(
		'key'   => '_yallapp_delivery_date',
		'value' => $v,
	);
	$q->set( 'meta_query', $mq );
}
add_action( 'pre_get_posts', 'yf_delivery_list_query_legacy' );

/**
 * HPOS list: applies the filter.
 *
 * @param array $args wc_get_orders() arguments.
 * @return array
 */
function yf_delivery_list_query_hpos( $args ) {
	$v = yf_delivery_list_filter_value();
	if ( '' === $v ) {
		return $args;
	}
	$args['meta_query']   = isset( $args['meta_query'] ) ? (array) $args['meta_query'] : array(); // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- the shop filters by day.
	$args['meta_query'][] = array(
		'key'   => '_yallapp_delivery_date',
		'value' => $v,
	);
	return $args;
}
add_filter( 'woocommerce_order_list_table_prepare_items_query_args', 'yf_delivery_list_query_hpos' );
