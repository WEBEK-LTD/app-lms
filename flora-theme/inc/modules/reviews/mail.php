<?php
/**
 * "Ask for a review": an optional email (off by default), sent N days after
 * an order is completed, in the order's language, with a link to each
 * product's review form. Uses the mail module's design and editor
 * (Flora Admin › Emails › "Ask for a review").
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the email template.
 *
 * @param array $t Templates.
 * @return array
 */
function yf_reviews_mail_template( $t ) {
	$t['review_request'] = array(
		'title'      => __( 'Ask for a review', 'yalla-flora' ),
		'desc'       => __( 'Sent to the customer a few days after an order is completed (Flora Admin › Reviews › Settings), with a link to each product’s review form.', 'yalla-flora' ),
		'group'      => 'orders',
		'toggle'     => 'reviews.ask_on',
		'vars'       => array(
			'order_number' => __( 'Order number', 'yalla-flora' ),
			'products'     => __( 'Each product with the address of its review form, one per line', 'yalla-flora' ),
			'review_url'   => __( 'The review form of the first product', 'yalla-flora' ),
		),
		'button_url' => '{review_url}',
		'subject'    => array(
			'en' => 'How were the flowers? A word from you helps us',
			'fr' => 'Les fleurs vous ont-elles plu ? Votre avis nous aide',
			'ar' => 'هل أعجبتكم الزهور؟ رأيكم يساعدنا',
		),
		'preheader'  => array(
			'en' => 'Two minutes, a few stars, and the next customer knows what to expect.',
			'fr' => 'Deux minutes, quelques étoiles, et le prochain client sait à quoi s’attendre.',
			'ar' => 'دقيقتان وبضع نجوم، ويعرف الزبون التالي ما ينتظره.',
		),
		'heading'    => array(
			'en' => 'Tell us how it {went}',
			'fr' => 'Dites-nous comment ça s’est {passé}',
			'ar' => 'أخبرونا كيف {كانت}',
		),
		'body'       => array(
			'en' => "{hello}\n\nThank you again for order #{order_number}. We hope the flowers said exactly what you wanted.\n\nIf you have two minutes, a short review helps other customers choose, and tells our florists what to keep doing:\n\n{products}\n\nThank you for your time.",
			'fr' => "{hello}\n\nMerci encore pour la commande n° {order_number}. Nous espérons que les fleurs ont dit exactement ce que vous vouliez.\n\nSi vous avez deux minutes, un court avis aide les autres clients à choisir et dit à nos fleuristes quoi continuer à faire :\n\n{products}\n\nMerci pour votre temps.",
			'ar' => "{hello}\n\nشكراً مرة أخرى على الطلب رقم {order_number}. نأمل أن تكون الزهور قد قالت تماماً ما أردتم.\n\nإن كانت لديكم دقيقتان، فرأي قصير يساعد الزبائن الآخرين على الاختيار، ويخبر منسّقي الزهور لدينا بما يجب أن يستمرّوا فيه:\n\n{products}\n\nشكراً على وقتكم.",
		),
		'button'     => array(
			'en' => 'Write a review',
			'fr' => 'Laisser un avis',
			'ar' => 'اكتبوا رأيكم',
		),
		'sample'     => array(
			'customer_name' => 'Salma',
			'order_number'  => '1042',
			'products'      => 'Scarlet Romance: ' . home_url( '/product/scarlet-romance/#reviews' ),
			'review_url'    => home_url( '/product/scarlet-romance/#reviews' ),
		),
	);
	return $t;
}
add_filter( 'yf_mail_templates', 'yf_reviews_mail_template', 30 );

/**
 * An order is completed: plan the email.
 *
 * @param int $order_id Order id.
 */
function yf_reviews_order_completed( $order_id ) {
	if ( ! yf_on( 'reviews.ask_on' ) || ! yf_reviews_woo_enabled() ) {
		return;
	}
	$order = wc_get_order( $order_id );
	if ( ! $order || $order->get_meta( '_yf_review_asked' ) ) {
		return;
	}
	$days = max( 0, min( 60, (int) yf_opt( 'reviews.ask_days', 7 ) ) );
	$args = array( (int) $order_id );
	if ( ! wp_next_scheduled( 'yf_reviews_ask', $args ) ) {
		wp_schedule_single_event( time() + $days * DAY_IN_SECONDS, 'yf_reviews_ask', $args );
	}
}
add_action( 'woocommerce_order_status_completed', 'yf_reviews_order_completed' );

/**
 * The products of an order that can be reviewed: id => [ name, review address ].
 *
 * @param WC_Order $order Order.
 * @param string   $lang  Language.
 * @return array<int,array{0:string,1:string}>
 */
function yf_reviews_order_products( $order, $lang ) {
	$out = array();
	foreach ( $order->get_items() as $item ) {
		if ( ! is_callable( array( $item, 'get_product_id' ) ) ) {
			continue;
		}
		$pid = (int) $item->get_product_id();
		if ( ! $pid || isset( $out[ $pid ] ) || 'publish' !== get_post_status( $pid ) || ! comments_open( $pid ) ) {
			continue;
		}
		if ( (float) $item->get_total() <= 0 && $order->get_item_count() > 1 ) {
			continue; // A free gift added by an offer: ask about what they chose.
		}
		list( $name, $url ) = yf_reviews_product( $pid, $lang );
		if ( '' !== $name ) {
			$out[ $pid ] = array( $name, $url . '#reviews' );
		}
	}
	return $out;
}

/**
 * Sends the email for an order (cron), once.
 *
 * @param int $order_id Order id.
 */
function yf_reviews_ask( $order_id ) {
	if ( ! yf_on( 'reviews.ask_on' ) || ! yf_reviews_woo_enabled() || ! function_exists( 'yf_mail' ) ) {
		return;
	}
	$order = wc_get_order( $order_id );
	if ( ! $order || 'completed' !== $order->get_status() || $order->get_meta( '_yf_review_asked' ) ) {
		return;
	}
	$email = (string) $order->get_billing_email();
	if ( ! is_email( $email ) ) {
		return;
	}
	$lang     = function_exists( 'yf_i18n_order_lang' ) ? yf_i18n_order_lang( $order ) : yf_default_lang();
	$products = yf_reviews_order_products( $order, $lang );
	if ( ! $products ) {
		return;
	}
	$lines = array();
	foreach ( $products as $p ) {
		$lines[] = $p[0] . ': ' . $p[1];
	}
	$first = reset( $products );
	$sent  = yf_mail(
		$email,
		'review_request',
		array(
			'customer_name' => (string) $order->get_billing_first_name(),
			'order_number'  => (string) $order->get_order_number(),
			'order_id'      => (string) $order->get_id(),
			'products'      => implode( "\n", $lines ),
			'review_url'    => $first[1],
		),
		$lang
	);
	if ( $sent ) {
		$order->update_meta_data( '_yf_review_asked', time() );
		$order->save();
	}
}
add_action( 'yf_reviews_ask', 'yf_reviews_ask' );
