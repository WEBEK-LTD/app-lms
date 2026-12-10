<?php
/**
 * Delivery: default settings and the small readers every other file uses.
 *
 * Every key lives under "delivery." in yf_settings. Zones are structured
 * data (yf_data( 'zones' )), see zones.php.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Default card suggestions, per occasion, in the three languages.
 *
 * @return array<int,array{occasion:array,message:array}>
 */
function yf_delivery_default_suggestions() {
	$row = static function ( $occ, $msg ) {
		return array(
			'occasion' => $occ,
			'message'  => $msg,
		);
	};
	$birthday = array( 'en' => 'Birthday', 'fr' => 'Anniversaire', 'ar' => 'عيد ميلاد' );
	$love     = array( 'en' => 'Love', 'fr' => 'Amour', 'ar' => 'حب' );
	$thanks   = array( 'en' => 'Thank you', 'fr' => 'Merci', 'ar' => 'شكر' );
	$sympathy = array( 'en' => 'Sympathy', 'fr' => 'Condoléances', 'ar' => 'تعزية' );
	$congrats = array( 'en' => 'Congratulations', 'fr' => 'Félicitations', 'ar' => 'تهنئة' );
	$well     = array( 'en' => 'Get well', 'fr' => 'Bon rétablissement', 'ar' => 'الشفاء العاجل' );
	$baby     = array( 'en' => 'New baby', 'fr' => 'Naissance', 'ar' => 'مولود جديد' );
	return array(
		$row( $birthday, array( 'en' => 'Happy birthday. May this year bloom as beautifully as you do.', 'fr' => 'Joyeux anniversaire. Que cette année fleurisse aussi joliment que toi.', 'ar' => 'عيد ميلاد سعيد. لتزهر هذه السنة بجمالك.' ) ),
		$row( $birthday, array( 'en' => 'A few flowers for your day, and all my love with them.', 'fr' => 'Quelques fleurs pour ton jour, et tout mon amour avec.', 'ar' => 'بعض الورود ليومك، ومعها كل حبي.' ) ),
		$row( $love, array( 'en' => 'Every day with you feels like spring.', 'fr' => 'Chaque jour avec toi a un air de printemps.', 'ar' => 'كل يوم معك يشبه الربيع.' ) ),
		$row( $love, array( 'en' => 'Thinking of you, always.', 'fr' => 'Je pense à toi, toujours.', 'ar' => 'أفكر فيك دائماً.' ) ),
		$row( $thanks, array( 'en' => 'Thank you, from the bottom of my heart.', 'fr' => 'Merci, du fond du cœur.', 'ar' => 'شكراً من أعماق قلبي.' ) ),
		$row( $sympathy, array( 'en' => 'With deepest sympathy. We are thinking of you and your family.', 'fr' => 'Avec nos plus sincères condoléances. Nos pensées vous accompagnent, vous et votre famille.', 'ar' => 'أحرّ التعازي. قلوبنا معكم ومع عائلتكم.' ) ),
		$row( $congrats, array( 'en' => 'Congratulations. So proud of you.', 'fr' => 'Félicitations. Tellement fier de toi.', 'ar' => 'مبروك. فخور بك جداً.' ) ),
		$row( $well, array( 'en' => 'Get well soon. Sending you sunshine and fresh flowers.', 'fr' => 'Bon rétablissement. Un peu de soleil et des fleurs fraîches pour toi.', 'ar' => 'أتمنى لك الشفاء العاجل، مع باقة من الورد والضياء.' ) ),
		$row( $baby, array( 'en' => 'Welcome to the world, little one. Congratulations to you both.', 'fr' => 'Bienvenue au monde, petit trésor. Félicitations à vous deux.', 'ar' => 'أهلاً بالمولود الجديد. ألف مبروك لكما.' ) ),
	);
}

/**
 * Module defaults.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_delivery_defaults( $d ) {
	return array_merge(
		$d,
		array(
			// Days & times.
			'delivery.enabled'                => true,
			'delivery.same_day'               => true,
			'delivery.next_day'               => true,
			'delivery.pick_date'              => true,
			'delivery.days_ahead'             => 45,
			'delivery.cutoff'                 => '15:00',
			'delivery.prep_minutes'           => 120,
			'delivery.closed_weekdays'        => array(),
			'delivery.slots'                  => array(
				array( 'day' => '*', 'start' => '10:00', 'end' => '13:00', 'capacity' => 20, 'fee' => '' ),
				array( 'day' => '*', 'start' => '13:00', 'end' => '16:00', 'capacity' => 20, 'fee' => '' ),
				array( 'day' => '*', 'start' => '16:00', 'end' => '19:00', 'capacity' => 20, 'fee' => '' ),
				array( 'day' => '*', 'start' => '19:00', 'end' => '21:00', 'capacity' => 10, 'fee' => 30 ),
			),
			'delivery.slots_import'           => '',
			'delivery.special_days'           => array(
				array(
					'date'  => '2027-01-01',
					'kind'  => 'closed',
					'label' => array( 'en' => 'New Year’s Day', 'fr' => 'Jour de l’an', 'ar' => 'رأس السنة' ),
					'fee'   => '',
					'slots' => '',
				),
				array(
					'date'  => '2027-02-14',
					'kind'  => 'special',
					'label' => array( 'en' => 'Valentine’s Day', 'fr' => 'Saint-Valentin', 'ar' => 'عيد الحب' ),
					'fee'   => 50,
					'slots' => '09:00-12:00 | 40 | 0; 12:00-15:00 | 40 | 0; 15:00-18:00 | 40 | 0; 18:00-21:00 | 30 | 30',
				),
				array(
					'date'  => '2027-05-30',
					'kind'  => 'special',
					'label' => array( 'en' => 'Mother’s Day', 'fr' => 'Fête des mères', 'ar' => 'عيد الأم' ),
					'fee'   => 30,
					'slots' => '',
				),
			),
			'delivery.only_flora'             => true,
			'delivery.promise'                => true,
			'delivery.promise_zone'           => 'ma/marrakech',
			'delivery.checker'                => true,
			// Checkout.
			'delivery.checkout_mode'          => 'gift',
			'delivery.force_classic'          => true,
			'delivery.sender_last_name'       => 'optional',
			'delivery.recipient_phone'        => 'required',
			'delivery.recipient_email'        => 'optional',
			'delivery.landmark'               => true,
			'delivery.map_link'               => true,
			'delivery.instructions'           => true,
			'delivery.card'                   => true,
			'delivery.card_required'          => false,
			'delivery.card_max'               => 250,
			'delivery.anonymous'              => true,
			'delivery.suggestions'            => yf_delivery_default_suggestions(),
			'delivery.consent'                => true,
			'delivery.consent_text'           => 'Send me news of seasonal flowers and offers on WhatsApp and by email.',
			'delivery.consent_text@fr'        => 'Recevoir les nouvelles fleurs de saison et nos offres sur WhatsApp et par e-mail.',
			'delivery.consent_text@ar'        => 'أرغب في تلقي أخبار ورود الموسم والعروض عبر واتساب والبريد الإلكتروني.',
		)
	);
}
add_filter( 'yf_defaults', 'yf_delivery_defaults' );

/**
 * Is the theme's delivery checkout on (and WooCommerce running)?
 *
 * @return bool
 */
function yf_delivery_on() {
	return yf_wc() && yf_on( 'delivery.enabled' );
}

/**
 * The gift checkout (sender + recipient) or the standard one.
 *
 * @return bool
 */
function yf_delivery_gift_mode() {
	return 'standard' !== yf_opt( 'delivery.checkout_mode', 'gift' );
}

/**
 * Is the Yallapp plugin's checkout running too? Then it already prints the
 * shared delivery details on the thank-you page and in emails.
 *
 * @return bool
 */
function yf_delivery_yallapp_active() {
	return class_exists( '\Yallapp\Store\Checkout' );
}

/**
 * The longest card message.
 *
 * @return int
 */
function yf_delivery_card_max() {
	return max( 20, min( 500, (int) yf_opt( 'delivery.card_max', 250 ) ) );
}

/**
 * Weekday names, Sunday = 0 (PHP's "w").
 *
 * @return array<string,string>
 */
function yf_delivery_weekdays() {
	return array(
		'1' => __( 'Monday', 'yalla-flora' ),
		'2' => __( 'Tuesday', 'yalla-flora' ),
		'3' => __( 'Wednesday', 'yalla-flora' ),
		'4' => __( 'Thursday', 'yalla-flora' ),
		'5' => __( 'Friday', 'yalla-flora' ),
		'6' => __( 'Saturday', 'yalla-flora' ),
		'0' => __( 'Sunday', 'yalla-flora' ),
	);
}

/**
 * A money amount in the base currency for display (the currency module
 * converts when it is there).
 *
 * @param float $amount Base-currency amount.
 * @return string HTML.
 */
function yf_delivery_money( $amount ) {
	if ( function_exists( 'yf_money' ) ) {
		return yf_money( (float) $amount );
	}
	return function_exists( 'wc_price' ) ? wc_price( (float) $amount ) : esc_html( number_format_i18n( (float) $amount, 2 ) );
}

/**
 * A money amount as plain text (for JSON and labels).
 *
 * @param float $amount Base-currency amount.
 * @return string
 */
function yf_delivery_money_text( $amount ) {
	return trim( html_entity_decode( wp_strip_all_tags( yf_delivery_money( $amount ) ), ENT_QUOTES, 'UTF-8' ) );
}
