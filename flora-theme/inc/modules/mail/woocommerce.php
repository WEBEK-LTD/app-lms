<?php
/**
 * WooCommerce emails in the theme's design, the shop's new-order
 * notification (delivery date in the subject, extra recipients), and the
 * order emails of the module: recipient "on the way", delivery photo, review
 * request.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/* ---------------------------------------------------------------- frame */

/**
 * With "Use this design for WooCommerce emails" off, WooCommerce's own
 * header, footer and styles are used instead of the theme's overrides.
 *
 * @param string $template      Found template.
 * @param string $template_name Template name.
 * @return string
 */
function yf_mail_wc_locate( $template, $template_name ) {
	if ( yf_on( 'mail.wc_wrap' ) || ! function_exists( 'WC' ) ) {
		return $template;
	}
	if ( in_array( $template_name, array( 'emails/email-header.php', 'emails/email-footer.php', 'emails/email-styles.php' ), true ) ) {
		$own = trailingslashit( WC()->plugin_path() ) . 'templates/' . $template_name;
		if ( is_readable( $own ) ) {
			return $own;
		}
	}
	return $template;
}
add_filter( 'woocommerce_locate_template', 'yf_mail_wc_locate', 20, 2 );

/**
 * The WooCommerce email being built now (set when its header is printed).
 *
 * @param WC_Email|null|false $set Email, null to clear, false to read.
 * @return WC_Email|null
 */
function yf_mail_wc_current( $set = false ) {
	static $email = null;
	if ( false !== $set ) {
		$email = $set;
	}
	return $email;
}

/**
 * Remembers the email whose header is about to print.
 *
 * @param string        $heading Heading.
 * @param WC_Email|null $email   Email.
 */
function yf_mail_wc_header_hook( $heading, $email = null ) {
	if ( is_object( $email ) ) {
		yf_mail_wc_current( $email );
	}
}
add_action( 'woocommerce_email_header', 'yf_mail_wc_header_hook', 1, 2 );

/**
 * The language of an order (saved by the i18n module as "_yf_lang").
 *
 * @param WC_Order|null $order Order.
 * @return string
 */
function yf_mail_order_lang( $order ) {
	if ( $order instanceof WC_Order && function_exists( 'yf_i18n_order_lang' ) ) {
		return yf_i18n_order_lang( $order );
	}
	if ( $order instanceof WC_Order ) {
		$lang = (string) $order->get_meta( '_yf_lang' );
		if ( isset( yf_all_langs()[ $lang ] ) ) {
			return $lang;
		}
	}
	return yf_lang();
}

/**
 * Language of a WooCommerce email.
 *
 * @param WC_Email|null $email Email.
 * @return string
 */
function yf_mail_wc_lang( $email = null ) {
	$email = is_object( $email ) ? $email : yf_mail_wc_current();
	if ( is_object( $email ) && isset( $email->object ) ) {
		if ( $email->object instanceof WC_Order ) {
			return yf_mail_order_lang( $email->object );
		}
		if ( $email->object instanceof WP_User ) {
			return yf_mail_recipient_lang( $email->object->user_email );
		}
	}
	return yf_lang();
}

/**
 * Prints the theme's email header for WooCommerce (woocommerce/emails/email-header.php).
 *
 * @param string        $email_heading Heading.
 * @param WC_Email|null $email         Email.
 */
function yf_mail_wc_header( $email_heading, $email = null ) {
	if ( is_object( $email ) ) {
		yf_mail_wc_current( $email );
	}
	$lang = yf_mail_wc_lang( $email );
	$d    = yf_mail_design( $lang );
	echo yf_mail_open( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built with escaping.
		array(
			'lang'    => $lang,
			'title'   => wp_strip_all_tags( (string) $email_heading ),
			'heading' => yf_mail_accent( esc_html( (string) $email_heading ), $d ),
		)
	);
}

/**
 * Prints the theme's email footer for WooCommerce.
 *
 * @param WC_Email|null $email Email.
 */
function yf_mail_wc_footer( $email = null ) {
	$lang  = yf_mail_wc_lang( $email );
	$extra = '';
	if ( '' === trim( (string) yf_opt_t( 'mail.footer', '', $lang ) ) ) {
		$extra = wpautop( wptexturize( (string) apply_filters( 'woocommerce_email_footer_text', get_option( 'woocommerce_email_footer_text' ) ) ) );
	}
	echo yf_mail_close( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built with escaping.
		array(
			'lang'         => $lang,
			'extra_footer' => $extra,
		)
	);
}

/**
 * Log context for a WooCommerce email (set right before wp_mail()).
 *
 * @param array    $params wp_mail() arguments.
 * @param WC_Email $email  Email.
 * @return array
 */
function yf_mail_wc_context( $params, $email = null ) {
	if ( is_object( $email ) && isset( $email->id ) ) {
		$order = isset( $email->object ) && $email->object instanceof WC_Order ? $email->object : null;
		yf_mail_context(
			array(
				'template'  => 'wc:' . sanitize_key( $email->id ),
				'lang'      => yf_mail_wc_lang( $email ),
				'object_id' => $order ? $order->get_id() : 0,
			)
		);
	}
	return $params;
}
add_filter( 'woocommerce_mail_callback_params', 'yf_mail_wc_context', 10, 2 );

/**
 * Clears the context after a WooCommerce email.
 */
function yf_mail_wc_sent() {
	yf_mail_context( null );
	yf_mail_wc_current( null );
}
add_action( 'woocommerce_email_sent', 'yf_mail_wc_sent', 99 );

/* ------------------------------------------------------- shop notification */

/**
 * The order's delivery date (and slot) as words, from the delivery meta.
 *
 * @param WC_Order $order Order.
 * @param bool     $slot  Add the time slot.
 * @return string '' when the order has no delivery date.
 */
function yf_mail_order_delivery_when( $order, $slot = true ) {
	$date = (string) $order->get_meta( '_yallapp_delivery_date' );
	if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) ) {
		return '';
	}
	$dt  = DateTimeImmutable::createFromFormat( '!Y-m-d', $date, wp_timezone() );
	$out = $dt ? wp_date( (string) get_option( 'date_format' ), $dt->getTimestamp() ) : $date;
	if ( $slot ) {
		$label = trim( (string) $order->get_meta( '_yallapp_delivery_slot_label' ) );
		if ( '' === $label ) {
			$label = trim( (string) $order->get_meta( '_yallapp_delivery_slot' ) );
		}
		if ( '' !== $label ) {
			$out .= ' · ' . $label;
		}
	}
	return $out;
}

/**
 * Adds the delivery date to the shop's new-order subject.
 *
 * @param string   $subject Subject.
 * @param WC_Order $order   Order.
 * @return string
 */
function yf_mail_admin_subject( $subject, $order = null ) {
	if ( ! yf_on( 'mail.admin_date_subject' ) || ! $order instanceof WC_Order ) {
		return $subject;
	}
	$when = yf_mail_order_delivery_when( $order );
	if ( '' === $when ) {
		return $subject;
	}
	/* translators: 1: original subject, 2: delivery date and slot */
	return sprintf( __( '%1$s — deliver %2$s', 'yalla-flora' ), $subject, $when );
}
add_filter( 'woocommerce_email_subject_new_order', 'yf_mail_admin_subject', 20, 2 );

/**
 * Extra recipients of the shop's new-order email.
 *
 * @param string $recipient Recipients.
 * @return string
 */
function yf_mail_admin_recipients( $recipient ) {
	$extra = array_filter( array_map( 'trim', explode( ',', (string) yf_opt( 'mail.admin_recipients', '' ) ) ), 'is_email' );
	if ( ! $extra ) {
		return $recipient;
	}
	$all = array_filter( array_map( 'trim', explode( ',', (string) $recipient ) ) );
	return implode( ',', array_unique( array_merge( $all, $extra ) ) );
}
add_filter( 'woocommerce_email_recipient_new_order', 'yf_mail_admin_recipients', 20 );

/* -------------------------------------------------------- order variables */

/**
 * Merge values of an order.
 *
 * @param WC_Order $order Order.
 * @return array
 */
function yf_mail_order_vars( $order ) {
	$sender    = (array) $order->get_meta( '_yallapp_sender' );
	$recipient = (array) $order->get_meta( '_yallapp_recipient' );
	$date      = (string) $order->get_meta( '_yallapp_delivery_date' );
	$when_date = yf_mail_order_delivery_when( $order, false );
	$slot      = trim( (string) $order->get_meta( '_yallapp_delivery_slot_label' ) );
	return array(
		'order_id'       => $order->get_id(),
		'order_number'   => $order->get_order_number(),
		'order_total'    => html_entity_decode( wp_strip_all_tags( wc_price( $order->get_total(), array( 'currency' => $order->get_currency() ) ) ), ENT_QUOTES, 'UTF-8' ),
		'order_url'      => $order->get_view_order_url(),
		'customer_name'  => $order->get_billing_first_name(),
		'sender_name'    => ! empty( $sender['name'] ) ? (string) $sender['name'] : trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() ),
		'recipient_name' => ! empty( $recipient['name'] ) ? (string) $recipient['name'] : trim( $order->get_shipping_first_name() . ' ' . $order->get_shipping_last_name() ),
		'delivery_date'  => '' !== $when_date ? $when_date : $date,
		'delivery_slot'  => $slot,
		'delivery_when'  => yf_mail_order_delivery_when( $order ),
	);
}

/**
 * The sender's email of an order (gift sender, else billing).
 *
 * @param WC_Order $order Order.
 * @return string
 */
function yf_mail_order_sender_email( $order ) {
	$sender = (array) $order->get_meta( '_yallapp_sender' );
	$email  = ! empty( $sender['email'] ) ? sanitize_email( (string) $sender['email'] ) : '';
	return is_email( $email ) ? $email : (string) $order->get_billing_email();
}

/* ---------------------------------------------------- recipient on the way */

/**
 * Emails the recipient that the flowers are on their way.
 *
 * @param WC_Order|int $order Order.
 * @param bool         $note  Add an order note.
 * @return bool
 */
function yf_mail_send_on_the_way( $order, $note = true ) {
	$order = $order instanceof WC_Order ? $order : wc_get_order( $order );
	if ( ! $order || ! yf_mail_template_on( 'recipient_on_the_way' ) ) {
		return false;
	}
	$recipient = (array) $order->get_meta( '_yallapp_recipient' );
	$to        = ! empty( $recipient['email'] ) ? sanitize_email( (string) $recipient['email'] ) : '';
	if ( ! is_email( $to ) ) {
		if ( $note ) {
			$order->add_order_note( __( 'Recipient not emailed: no recipient email address on this order.', 'yalla-flora' ) );
		}
		return false;
	}
	if ( $order->get_meta( '_yf_on_the_way_sent' ) ) {
		return false;
	}
	$lang = yf_mail_order_lang( $order );
	$vars = yf_mail_order_vars( $order );
	if ( wc_string_to_bool( (string) $order->get_meta( '_yallapp_gift_anonymous' ) ) ) {
		$vars['sender_name'] = yf_mail_word( 'anonymous', $lang );
	}
	$vars['customer_name'] = $vars['recipient_name'];
	unset( $vars['order_url'], $vars['order_total'] );
	$ok = yf_mail( $to, 'recipient_on_the_way', $vars, $lang );
	if ( $ok ) {
		$order->update_meta_data( '_yf_on_the_way_sent', time() );
		$order->save();
	}
	if ( $note ) {
		/* translators: %s: email address */
		$order->add_order_note( $ok ? sprintf( __( 'Recipient emailed at %s: flowers on the way.', 'yalla-flora' ), $to ) : __( 'The “on the way” email to the recipient could not be sent. See Flora Admin › Emails › Log.', 'yalla-flora' ) );
	}
	return $ok;
}

/**
 * The order action in the order screen.
 *
 * @param array $actions Actions.
 * @return array
 */
function yf_mail_order_actions( $actions ) {
	if ( yf_mail_template_on( 'recipient_on_the_way' ) ) {
		$actions['yf_mail_on_the_way'] = __( 'Email the recipient: flowers on the way', 'yalla-flora' );
	}
	return $actions;
}
add_filter( 'woocommerce_order_actions', 'yf_mail_order_actions' );

/**
 * Runs the order action.
 *
 * @param WC_Order $order Order.
 */
function yf_mail_order_action_on_the_way( $order ) {
	if ( $order instanceof WC_Order ) {
		$order->delete_meta_data( '_yf_on_the_way_sent' );
		yf_mail_send_on_the_way( $order );
	}
}
add_action( 'woocommerce_order_action_yf_mail_on_the_way', 'yf_mail_order_action_on_the_way' );

/**
 * Automatic sending when the order goes "Out for delivery" (a status the
 * delivery module may register) or when the delivery module says so.
 *
 * @param int|WC_Order $order Order or id.
 */
function yf_mail_auto_on_the_way( $order ) {
	yf_mail_send_on_the_way( $order, true );
}
add_action( 'woocommerce_order_status_out-for-delivery', 'yf_mail_auto_on_the_way' );
add_action( 'yf_delivery_out_for_delivery', 'yf_mail_auto_on_the_way' );

/* ------------------------------------------------------------ review request */

/**
 * Schedules the review request when an order is completed.
 *
 * @param int $order_id Order id.
 */
function yf_mail_schedule_review( $order_id ) {
	if ( ! yf_mail_template_on( 'review_request' ) ) {
		return;
	}
	$days = max( 0, (int) yf_opt( 'mail.review_days', 3 ) );
	if ( ! wp_next_scheduled( 'yf_mail_review_request', array( (int) $order_id ) ) ) {
		wp_schedule_single_event( time() + max( 1, $days ) * DAY_IN_SECONDS, 'yf_mail_review_request', array( (int) $order_id ) );
	}
}
add_action( 'woocommerce_order_status_completed', 'yf_mail_schedule_review' );

/**
 * Sends a scheduled review request.
 *
 * @param int $order_id Order id.
 */
function yf_mail_review_request( $order_id ) {
	$order = wc_get_order( $order_id );
	if ( ! $order || ! yf_mail_template_on( 'review_request' ) || 'completed' !== $order->get_status() || $order->get_meta( '_yf_review_sent' ) ) {
		return;
	}
	$to = (string) $order->get_billing_email();
	if ( ! is_email( $to ) || yf_mail_is_unsub( $to ) ) {
		return;
	}
	$link = $order->get_view_order_url();
	foreach ( $order->get_items() as $item ) {
		$product = is_callable( array( $item, 'get_product' ) ) ? $item->get_product() : null;
		if ( $product ) {
			$parent = $product->get_parent_id() ? wc_get_product( $product->get_parent_id() ) : $product;
			if ( $parent && $parent->get_reviews_allowed() ) {
				$link = get_permalink( $parent->get_id() ) . '#reviews';
				break;
			}
		}
	}
	$lang = yf_mail_order_lang( $order );
	if ( function_exists( 'yf_url' ) ) {
		$link = yf_url( $link, $lang );
	}
	$vars                = yf_mail_order_vars( $order );
	$vars['link']        = $link;
	$vars['unsubscribe'] = yf_mail_unsub_url( $to );
	if ( yf_mail( $to, 'review_request', $vars, $lang ) ) {
		$order->update_meta_data( '_yf_review_sent', time() );
		$order->save();
	}
}
add_action( 'yf_mail_review_request', 'yf_mail_review_request' );

/* ------------------------------------------------------------ delivery photo */

/**
 * Order screens (classic and HPOS).
 *
 * @return string[]
 */
function yf_mail_order_screens() {
	$screens = array( 'shop_order', 'woocommerce_page_wc-orders' );
	if ( function_exists( 'wc_get_page_screen_id' ) ) {
		$screens[] = wc_get_page_screen_id( 'shop-order' );
	}
	return array_values( array_unique( $screens ) );
}

/**
 * Adds the delivery photo box.
 */
function yf_mail_photo_box() {
	if ( ! yf_wc() ) {
		return;
	}
	add_meta_box( 'yf-delivery-photo', __( 'Delivery photo', 'yalla-flora' ), 'yf_mail_photo_box_html', yf_mail_order_screens(), 'side', 'default' );
}
add_action( 'add_meta_boxes', 'yf_mail_photo_box', 30 );

/**
 * Draws the delivery photo box.
 *
 * @param WP_Post|WC_Order $object Post (classic) or order (HPOS).
 */
function yf_mail_photo_box_html( $object ) {
	$order = $object instanceof WC_Order ? $object : wc_get_order( $object->ID );
	if ( ! $order ) {
		return;
	}
	$photo = (int) $order->get_meta( '_yf_delivery_photo' );
	$src   = $photo ? (string) wp_get_attachment_image_url( $photo, 'medium' ) : '';
	$sent  = (int) $order->get_meta( '_yf_delivery_photo_sent' );
	$on    = yf_mail_template_on( 'order_delivered_photo' );
	wp_nonce_field( 'yf_mail_photo', 'yf_mail_photo_nonce' );
	?>
	<div class="yfm-photo" data-yfm-photo>
		<input type="hidden" name="yf_delivery_photo" value="<?php echo esc_attr( $photo ? (string) $photo : '' ); ?>" data-yfm-photo-id>
		<img src="<?php echo esc_url( $src ); ?>" alt="" data-yfm-photo-view style="display:<?php echo $src ? 'block' : 'none'; ?>;width:100%;height:auto;border-radius:6px;margin-bottom:8px">
		<p style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px">
			<button type="button" class="button" data-yfm-photo-pick data-title="<?php esc_attr_e( 'Delivery photo', 'yalla-flora' ); ?>"><?php echo $photo ? esc_html__( 'Change photo', 'yalla-flora' ) : esc_html__( 'Add photo', 'yalla-flora' ); ?></button>
			<button type="button" class="button-link-delete" data-yfm-photo-rm style="display:<?php echo $photo ? 'inline-block' : 'none'; ?>"><?php esc_html_e( 'Remove', 'yalla-flora' ); ?></button>
		</p>
		<?php if ( $on ) : ?>
			<label style="display:flex;gap:6px;align-items:flex-start">
				<input type="checkbox" name="yf_delivery_photo_send" value="1">
				<span>
					<?php
					/* translators: %s: email address */
					echo esc_html( sprintf( __( 'Email this photo to the sender (%s) when I save', 'yalla-flora' ), yf_mail_order_sender_email( $order ) ) );
					?>
				</span>
			</label>
		<?php else : ?>
			<p class="description"><?php esc_html_e( 'The “Delivered, with a photo” email is off (Flora Admin › Emails › Automations).', 'yalla-flora' ); ?></p>
		<?php endif; ?>
		<?php if ( $sent ) : ?>
			<p class="description">
				<?php
				/* translators: %s: date and time */
				echo esc_html( sprintf( __( 'Photo emailed on %s.', 'yalla-flora' ), wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $sent ) ) );
				?>
			</p>
		<?php endif; ?>
	</div>
	<?php
}

/**
 * Saves the delivery photo and sends it when asked.
 *
 * @param int $order_id Order id.
 */
function yf_mail_photo_save( $order_id ) {
	if ( ! isset( $_POST['yf_mail_photo_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['yf_mail_photo_nonce'] ) ), 'yf_mail_photo' ) ) {
		return;
	}
	if ( ! current_user_can( 'edit_shop_orders' ) && ! current_user_can( 'manage_woocommerce' ) ) {
		return;
	}
	$order = wc_get_order( $order_id );
	if ( ! $order ) {
		return;
	}
	$photo = isset( $_POST['yf_delivery_photo'] ) ? absint( wp_unslash( $_POST['yf_delivery_photo'] ) ) : 0;
	if ( $photo && ! wp_attachment_is_image( $photo ) ) {
		$photo = 0;
	}
	if ( $photo ) {
		$order->update_meta_data( '_yf_delivery_photo', $photo );
	} else {
		$order->delete_meta_data( '_yf_delivery_photo' );
	}
	$order->save_meta_data();

	if ( $photo && ! empty( $_POST['yf_delivery_photo_send'] ) && yf_mail_template_on( 'order_delivered_photo' ) ) {
		$to                = yf_mail_order_sender_email( $order );
		$vars              = yf_mail_order_vars( $order );
		$vars['photo_url'] = (string) wp_get_attachment_image_url( $photo, 'large' );
		$ok                = is_email( $to ) && yf_mail( $to, 'order_delivered_photo', $vars, yf_mail_order_lang( $order ) );
		if ( $ok ) {
			$order->update_meta_data( '_yf_delivery_photo_sent', time() );
			$order->save_meta_data();
			/* translators: %s: email address */
			$order->add_order_note( sprintf( __( 'Delivery photo emailed to %s.', 'yalla-flora' ), $to ) );
		} else {
			$order->add_order_note( __( 'The delivery photo email could not be sent. See Flora Admin › Emails › Log.', 'yalla-flora' ) );
		}
	}
}
add_action( 'woocommerce_process_shop_order_meta', 'yf_mail_photo_save', 40 );

/**
 * Media library and the box script on order screens.
 */
function yf_mail_order_assets() {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( ! $screen || ! in_array( $screen->id, yf_mail_order_screens(), true ) ) {
		return;
	}
	wp_enqueue_media();
	wp_enqueue_script( 'yf-admin-mail', yf_asset( 'js/admin-mail.js' ), array(), YF_VERSION, true );
}
add_action( 'admin_enqueue_scripts', 'yf_mail_order_assets' );

/**
 * The delivery photo in the customer's order view.
 *
 * @param WC_Order $order Order.
 */
function yf_mail_photo_in_account( $order ) {
	$photo = $order instanceof WC_Order ? (int) $order->get_meta( '_yf_delivery_photo' ) : 0;
	if ( ! $photo ) {
		return;
	}
	echo '<section class="yf-delivery-photo"><h2 class="yf-h4">' . esc_html__( 'Delivered, by hand', 'yalla-flora' ) . '</h2><div class="yf-arch">' . wp_get_attachment_image( $photo, 'yf-arch', false, array( 'alt' => esc_attr__( 'Photo of the delivery', 'yalla-flora' ) ) ) . '</div></section>';
}
add_action( 'woocommerce_order_details_after_order_table', 'yf_mail_photo_in_account', 30 );
