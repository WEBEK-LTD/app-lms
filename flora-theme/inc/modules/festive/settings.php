<?php
/**
 * Festive: the occasions, their effects and every default.
 *
 * Settings keys (yf_settings, see inc/core/options.php):
 *   festive.enabled, festive.hijri_offset, festive.hijri_overrides,
 *   festive.stop_after, festive.product_light, festive.pause_control,
 *   festive.veil, festive.custom (rows)
 *   festive.<occasion>.on | before | after | intensity | where | mobile |
 *                     test | ribbon | accent | greeting (+ greeting@fr, @ar)
 *   festive.yennayer.day, festive.mothers.rule | date,
 *   festive.fathers.rule | date, festive.spring.from | to,
 *   festive.christmas.from | to
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The effects the engine (assets/js/festive.js) can play.
 *
 * @return array<string,string> id => label.
 */
function yf_festive_effects() {
	return array(
		'foil'       => __( 'Gold foil and bokeh', 'yalla-flora' ),
		'yennayer'   => __( 'Yaz drawn in light, saffron threads', 'yalla-flora' ),
		'petals'     => __( 'Rose petals', 'yalla-flora' ),
		'mimosa'     => __( 'Mimosa and leaves', 'yalla-flora' ),
		'lanterns'   => __( 'Hanging light forms and crescent', 'yalla-flora' ),
		'eid'        => __( 'Gold sequins and light forms', 'yalla-flora' ),
		'adha'       => __( 'Green and gold facets, lines of light', 'yalla-flora' ),
		'newmoon'    => __( 'New moon and shooting stars', 'yalla-flora' ),
		'blooms'     => __( 'Blossoms of light', 'yalla-flora' ),
		'candles'    => __( 'Soft glows and stars', 'yalla-flora' ),
		'hearts'     => __( 'Blush petals and paper hearts', 'yalla-flora' ),
		'eucalyptus' => __( 'Eucalyptus leaves', 'yalla-flora' ),
		'breeze'     => __( 'Petals on spring gusts', 'yalla-flora' ),
		'national'   => __( 'Red silk ribbon, green star and confetti', 'yalla-flora' ),
		'snow'       => __( 'Snow', 'yalla-flora' ),
	);
}

/**
 * The built-in occasions.
 *
 * Date rules: fixed (md), range (from, to: month-day, may cross the new
 * year), weekday (month, nth: 1–4 or -1 for the last, dow: 0 = Sunday),
 * hijri (event: muharram | mawlid | ramadan | shawwal | adha, days, or
 * until: the day before another event).
 *
 * @return array<string,array>
 */
function yf_festive_occasions() {
	// National days play by default when the shop is in Morocco.
	$ma       = 0 === strpos( (string) get_option( 'woocommerce_default_country', 'MA' ), 'MA' );
	$national = __( 'A red silk ribbon rippling along the header, the green star drawn in light at its middle, and red and green confetti.', 'yalla-flora' );
	$list     = array(
		'newyear'       => array(
			'name'      => __( 'New Year', 'yalla-flora' ),
			'about'     => __( 'Gold-foil flecks that catch the light as they turn, soft bokeh, and fireworks in gold and rose that bloom every few seconds.', 'yalla-flora' ),
			'effect'    => 'foil',
			'date'      => array( 'type' => 'fixed', 'md' => '01-01' ),
			'before'    => 1,
			'after'     => 1,
			'on'        => true,
			'ribbon'    => true,
			'prio'      => 70,
			'accent'    => '#c9a24a',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Happy New Year', 'fr' => 'Bonne année', 'ar' => 'سنة سعيدة' ),
		),
		'manifesto'     => array(
			'name'      => __( 'Independence Manifesto Day', 'yalla-flora' ),
			'about'     => $national,
			'effect'    => 'national',
			'date'      => array( 'type' => 'fixed', 'md' => '01-11' ),
			'before'    => 0,
			'after'     => 0,
			'on'        => $ma,
			'ribbon'    => false,
			'prio'      => 76,
			'accent'    => '#c1272d',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Anniversary of the Independence Manifesto', 'fr' => 'Anniversaire du Manifeste de l’Indépendance', 'ar' => 'ذكرى تقديم وثيقة المطالبة بالاستقلال' ),
		),
		'yennayer'      => array(
			'name'      => __( 'Yennayer, Amazigh New Year', 'yalla-flora' ),
			'about'     => __( 'The yaz sign drawn in light at the middle of the header, saffron threads tumbling down and settling along it, and warm grains rising.', 'yalla-flora' ),
			'effect'    => 'yennayer',
			'date'      => array( 'type' => 'yennayer' ),
			'before'    => 0,
			'after'     => 1,
			'on'        => true,
			'ribbon'    => true,
			'prio'      => 72,
			'accent'    => '#e39b2d',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Asseggas Ameggaz, happy Yennayer', 'fr' => 'Asseggas Ameggaz, bonne année amazighe', 'ar' => 'أسكاس أمكاز، سنة أمازيغية سعيدة' ),
		),
		'valentine'     => array(
			'name'      => __( 'Valentine’s Day', 'yalla-flora' ),
			'about'     => __( 'Garden-rose petals tumbling in three dimensions, stirred by the pointer; some come to rest along the header.', 'yalla-flora' ),
			'effect'    => 'petals',
			'date'      => array( 'type' => 'fixed', 'md' => '02-14' ),
			'before'    => 4,
			'after'     => 0,
			'on'        => true,
			'ribbon'    => false,
			'prio'      => 80,
			'accent'    => '#a3173a',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Happy Valentine’s Day', 'fr' => 'Joyeuse Saint-Valentin', 'ar' => 'عيد حب سعيد' ),
		),
		'women'         => array(
			'name'      => __( 'International Women’s Day', 'yalla-flora' ),
			'about'     => __( 'Mimosa pom-poms and feathery leaves drifting down; the pom-poms gather along the header.', 'yalla-flora' ),
			'effect'    => 'mimosa',
			'date'      => array( 'type' => 'fixed', 'md' => '03-08' ),
			'before'    => 1,
			'after'     => 0,
			'on'        => true,
			'ribbon'    => false,
			'prio'      => 78,
			'accent'    => '#e7b416',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Happy International Women’s Day', 'fr' => 'Belle Journée internationale des femmes', 'ar' => 'يوم عالمي سعيد للمرأة' ),
		),
		'ramadan'       => array(
			'name'      => __( 'Ramadan', 'yalla-flora' ),
			'about'     => __( 'Slim geometric light forms hung on spring physics wherever they cover no words, a crescent outlined in light, slow stars and fine gold dust. Very calm.', 'yalla-flora' ),
			'effect'    => 'lanterns',
			'date'      => array( 'type' => 'hijri', 'event' => 'ramadan', 'until' => 'shawwal' ),
			'before'    => 0,
			'after'     => 0,
			'on'        => true,
			'ribbon'    => true,
			'prio'      => 50,
			'accent'    => '#e7a53c',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Ramadan Kareem', 'fr' => 'Ramadan Moubarak', 'ar' => 'رمضان كريم' ),
		),
		'eid_fitr'      => array(
			'name'      => __( 'Eid al-Fitr', 'yalla-flora' ),
			'about'     => __( 'Gold, champagne and rose sequins turning and flashing as they fall and settle along the header, golden light forms hung where they cover nothing, and an “Eid Mubarak” greeting.', 'yalla-flora' ),
			'effect'    => 'eid',
			'date'      => array( 'type' => 'hijri', 'event' => 'shawwal', 'days' => 3 ),
			'before'    => 0,
			'after'     => 0,
			'on'        => true,
			'ribbon'    => true,
			'prio'      => 90,
			'accent'    => '#d4a44a',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Eid Mubarak', 'fr' => 'Aïd Moubarak', 'ar' => 'عيد مبارك سعيد' ),
		),
		'eid_adha'      => array(
			'name'      => __( 'Eid al-Adha', 'yalla-flora' ),
			'about'     => __( 'Cut facets in deep green and gold tumbling and catching the light, figures drawn in lines of light at the sides, and a greeting.', 'yalla-flora' ),
			'effect'    => 'adha',
			'date'      => array( 'type' => 'hijri', 'event' => 'adha', 'days' => 3 ),
			'before'    => 1,
			'after'     => 0,
			'on'        => true,
			'ribbon'    => true,
			'prio'      => 90,
			'accent'    => '#0f5c3f',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Eid al-Adha Mubarak', 'fr' => 'Aïd al-Adha Moubarak', 'ar' => 'عيد أضحى مبارك' ),
		),
		'hijri_newyear' => array(
			'name'      => __( 'Islamic New Year', 'yalla-flora' ),
			'about'     => __( 'A new moon drawn in light, then filled with it, gold stars drifting down and settling along the header, and shooting stars with a trail of sparkling dust.', 'yalla-flora' ),
			'effect'    => 'newmoon',
			'date'      => array( 'type' => 'hijri', 'event' => 'muharram', 'days' => 1 ),
			'before'    => 0,
			'after'     => 0,
			'on'        => true,
			'ribbon'    => false,
			'prio'      => 74,
			'accent'    => '#e2b25c',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Happy Islamic New Year', 'fr' => 'Bonne année de l’Hégire', 'ar' => 'سنة هجرية سعيدة' ),
		),
		'mawlid'        => array(
			'name'      => __( 'Mawlid', 'yalla-flora' ),
			'about'     => __( 'Blossoms of light opening petal by petal wherever the page is free, gold and green, with fine golden motes rising.', 'yalla-flora' ),
			'effect'    => 'blooms',
			'date'      => array( 'type' => 'hijri', 'event' => 'mawlid', 'days' => 2 ),
			'before'    => 0,
			'after'     => 0,
			'on'        => true,
			'ribbon'    => false,
			'prio'      => 74,
			'accent'    => '#3f8a5c',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Mawlid Mubarak', 'fr' => 'Mawlid Moubarak', 'ar' => 'مولد نبوي مبارك' ),
		),
		'mothers'       => array(
			'name'      => __( 'Mother’s Day', 'yalla-flora' ),
			'about'     => __( 'Soft pink petals falling and settling along the header, and light paper hearts floating up.', 'yalla-flora' ),
			'effect'    => 'hearts',
			'date'      => array( 'type' => 'rule', 'key' => 'mothers' ),
			'before'    => 4,
			'after'     => 0,
			'on'        => true,
			'ribbon'    => false,
			'prio'      => 85,
			'accent'    => '#e58fa3',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Happy Mother’s Day', 'fr' => 'Bonne fête des mères', 'ar' => 'عيد أم سعيد' ),
		),
		'fathers'       => array(
			'name'      => __( 'Father’s Day', 'yalla-flora' ),
			'about'     => __( 'Round and long eucalyptus leaves gliding down like real leaves and coming to rest along the header.', 'yalla-flora' ),
			'effect'    => 'eucalyptus',
			'date'      => array( 'type' => 'rule', 'key' => 'fathers' ),
			'before'    => 3,
			'after'     => 0,
			'on'        => true,
			'ribbon'    => false,
			'prio'      => 84,
			'accent'    => '#6f8f86',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Happy Father’s Day', 'fr' => 'Bonne fête des pères', 'ar' => 'عيد أب سعيد' ),
		),
		'spring'        => array(
			'name'      => __( 'Rose season', 'yalla-flora' ),
			'about'     => __( 'Pale rose petals carried across the page by spring gusts, some coming to rest along the header.', 'yalla-flora' ),
			'effect'    => 'breeze',
			'date'      => array( 'type' => 'range', 'key' => 'spring', 'from' => '05-01', 'to' => '05-31' ),
			'before'    => 0,
			'after'     => 0,
			'on'        => true,
			'ribbon'    => false,
			'prio'      => 20,
			'accent'    => '#e17d9b',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'The rose season is here', 'fr' => 'La saison des roses est là', 'ar' => 'حلّ موسم الورد' ),
		),
		'throne'        => array(
			'name'      => __( 'Throne Day', 'yalla-flora' ),
			'about'     => $national,
			'effect'    => 'national',
			'date'      => array( 'type' => 'fixed', 'md' => '07-30' ),
			'before'    => 0,
			'after'     => 0,
			'on'        => $ma,
			'ribbon'    => false,
			'prio'      => 76,
			'accent'    => '#c1272d',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Happy Throne Day', 'fr' => 'Bonne fête du Trône', 'ar' => 'عيد عرش مجيد' ),
		),
		'oued_eddahab'  => array(
			'name'      => __( 'Oued Eddahab Day', 'yalla-flora' ),
			'about'     => $national,
			'effect'    => 'national',
			'date'      => array( 'type' => 'fixed', 'md' => '08-14' ),
			'before'    => 0,
			'after'     => 0,
			'on'        => $ma,
			'ribbon'    => false,
			'prio'      => 76,
			'accent'    => '#c1272d',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Anniversary of the recovery of Oued Eddahab', 'fr' => 'Anniversaire de la récupération d’Oued Eddahab', 'ar' => 'ذكرى استرجاع إقليم وادي الذهب' ),
		),
		'revolution'    => array(
			'name'      => __( 'Revolution of the King and the People', 'yalla-flora' ),
			'about'     => $national,
			'effect'    => 'national',
			'date'      => array( 'type' => 'fixed', 'md' => '08-20' ),
			'before'    => 0,
			'after'     => 0,
			'on'        => $ma,
			'ribbon'    => false,
			'prio'      => 76,
			'accent'    => '#c1272d',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Anniversary of the Revolution of the King and the People', 'fr' => 'Anniversaire de la Révolution du Roi et du Peuple', 'ar' => 'ذكرى ثورة الملك والشعب' ),
		),
		'youth'         => array(
			'name'      => __( 'Youth Day', 'yalla-flora' ),
			'about'     => $national,
			'effect'    => 'national',
			'date'      => array( 'type' => 'fixed', 'md' => '08-21' ),
			'before'    => 0,
			'after'     => 0,
			'on'        => $ma,
			'ribbon'    => false,
			'prio'      => 76,
			'accent'    => '#c1272d',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Happy Youth Day', 'fr' => 'Bonne fête de la Jeunesse', 'ar' => 'عيد شباب سعيد' ),
		),
		'unity'         => array(
			'name'      => __( 'Unity Day', 'yalla-flora' ),
			'about'     => $national,
			'effect'    => 'national',
			'date'      => array( 'type' => 'fixed', 'md' => '10-31' ),
			'before'    => 0,
			'after'     => 0,
			'on'        => $ma,
			'ribbon'    => false,
			'prio'      => 76,
			'accent'    => '#c1272d',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Happy Unity Day', 'fr' => 'Bonne fête de l’Unité', 'ar' => 'عيد وحدة مجيد' ),
		),
		'green_march'   => array(
			'name'      => __( 'Green March', 'yalla-flora' ),
			'about'     => $national,
			'effect'    => 'national',
			'date'      => array( 'type' => 'fixed', 'md' => '11-06' ),
			'before'    => 0,
			'after'     => 0,
			'on'        => $ma,
			'ribbon'    => false,
			'prio'      => 76,
			'accent'    => '#c1272d',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Green March anniversary', 'fr' => 'Anniversaire de la Marche verte', 'ar' => 'ذكرى المسيرة الخضراء المظفرة' ),
		),
		'independence'  => array(
			'name'      => __( 'Independence Day', 'yalla-flora' ),
			'about'     => $national,
			'effect'    => 'national',
			'date'      => array( 'type' => 'fixed', 'md' => '11-18' ),
			'before'    => 0,
			'after'     => 0,
			'on'        => $ma,
			'ribbon'    => false,
			'prio'      => 76,
			'accent'    => '#c1272d',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Happy Independence Day', 'fr' => 'Bonne fête de l’Indépendance', 'ar' => 'عيد استقلال مجيد' ),
		),
		'christmas'     => array(
			'name'      => __( 'Christmas and winter', 'yalla-flora' ),
			'about'     => __( 'Snow in three depths with bokeh, wind that follows the pointer, and snow settling along the header.', 'yalla-flora' ),
			'effect'    => 'snow',
			'date'      => array( 'type' => 'range', 'key' => 'christmas', 'from' => '12-20', 'to' => '12-31' ),
			'before'    => 0,
			'after'     => 0,
			'on'        => true,
			'ribbon'    => false,
			'prio'      => 40,
			'accent'    => '#b9cfe6',
			'intensity' => 'medium',
			'greeting'  => array( 'en' => 'Season’s greetings', 'fr' => 'Joyeuses fêtes', 'ar' => 'أعياد سعيدة' ),
		),
	);
	/**
	 * Filters the built-in occasions (a template may add or tune one).
	 *
	 * @param array $list id => definition (see above).
	 */
	return (array) apply_filters( 'yf_festive_occasions', $list );
}

/**
 * Settings defaults.
 *
 * @param array $d Defaults so far.
 * @return array
 */
function yf_festive_defaults( $d ) {
	$d['festive.enabled']         = true;
	$d['festive.hijri_offset']    = '1';
	$d['festive.hijri_overrides'] = array();
	$d['festive.stop_after']      = 25;
	$d['festive.product_light']   = true;
	$d['festive.pause_control']   = true;
	$d['festive.veil']            = true;
	$d['festive.custom']          = array();
	$d['festive.yennayer.day']    = '14';
	$d['festive.mothers.rule']    = 'last-sun-may';
	$d['festive.mothers.date']    = '';
	$d['festive.fathers.rule']    = 'third-sun-jun';
	$d['festive.fathers.date']    = '';
	$d['festive.spring.from']     = '05-01';
	$d['festive.spring.to']       = '05-31';
	$d['festive.christmas.from']  = '12-20';
	$d['festive.christmas.to']    = '12-31';
	foreach ( yf_festive_occasions() as $id => $o ) {
		$k                    = 'festive.' . $id . '.';
		$d[ $k . 'on' ]        = ! empty( $o['on'] );
		$d[ $k . 'before' ]    = (int) ( $o['before'] ?? 0 );
		$d[ $k . 'after' ]     = (int) ( $o['after'] ?? 0 );
		$d[ $k . 'intensity' ] = $o['intensity'] ?? 'medium';
		$d[ $k . 'where' ]     = 'site';
		$d[ $k . 'mobile' ]    = true;
		$d[ $k . 'test' ]      = false;
		$d[ $k . 'dates' ]     = array();
		if ( 'fixed' === ( $o['date']['type'] ?? '' ) ) {
			$d[ $k . 'md' ] = (string) $o['date']['md'];
		}
		$d[ $k . 'ribbon' ]    = ! empty( $o['ribbon'] );
		$d[ $k . 'accent' ]    = $o['accent'] ?? '';
		foreach ( (array) ( $o['greeting'] ?? array() ) as $lang => $text ) {
			$d[ $k . 'greeting' . ( 'en' === $lang ? '' : '@' . $lang ) ] = $text;
		}
	}
	return $d;
}
add_filter( 'yf_defaults', 'yf_festive_defaults' );

/**
 * Mother's Day date rules.
 *
 * @return array<string,string>
 */
function yf_festive_mothers_rules() {
	return array(
		'last-sun-may'   => __( 'Last Sunday of May (Morocco, France)', 'yalla-flora' ),
		'second-sun-may' => __( 'Second Sunday of May (US, Canada, Belgium…)', 'yalla-flora' ),
		'mar-21'         => __( '21 March (Egypt and most Arab countries)', 'yalla-flora' ),
		'custom'         => __( 'A date I choose', 'yalla-flora' ),
	);
}

/**
 * Father's Day date rules.
 *
 * @return array<string,string>
 */
function yf_festive_fathers_rules() {
	return array(
		'third-sun-jun' => __( 'Third Sunday of June (Morocco, France, US…)', 'yalla-flora' ),
		'jun-21'        => __( '21 June (Egypt, Lebanon, Jordan…)', 'yalla-flora' ),
		'custom'        => __( 'A date I choose', 'yalla-flora' ),
	);
}

/**
 * Intensity choices.
 *
 * @return array<string,string>
 */
function yf_festive_intensities() {
	return array(
		'light'  => _x( 'Light', 'how much falls', 'yalla-flora' ),
		'medium' => _x( 'Medium', 'how much falls', 'yalla-flora' ),
		'rich'   => __( 'Rich', 'yalla-flora' ),
	);
}

/**
 * Where an occasion shows.
 *
 * @return array<string,string>
 */
function yf_festive_places() {
	return array(
		'site' => __( 'Whole site', 'yalla-flora' ),
		'home' => __( 'Home page only', 'yalla-flora' ),
		'hero' => __( 'Home page hero only', 'yalla-flora' ),
	);
}

/**
 * A month-day setting ("05-31"), checked.
 *
 * @param string $key      Setting key.
 * @param string $fallback Used when the saved value isn't a real date.
 * @return string
 */
function yf_festive_md( $key, $fallback ) {
	$v = trim( (string) yf_opt( $key, $fallback ) );
	if ( preg_match( '/^(\d{1,2})-(\d{1,2})$/', $v, $m ) && checkdate( (int) $m[1], (int) $m[2], 2024 ) ) {
		return sprintf( '%02d-%02d', (int) $m[1], (int) $m[2] );
	}
	return $fallback;
}

/**
 * The custom occasions, cleaned, keyed "custom-<n>".
 *
 * @return array<string,array>
 */
function yf_festive_custom_occasions() {
	$out     = array();
	$effects = yf_festive_effects();
	foreach ( (array) yf_opt( 'festive.custom', array() ) as $i => $row ) {
		if ( ! is_array( $row ) ) {
			continue;
		}
		$from = (string) ( $row['from'] ?? '' );
		$to   = (string) ( $row['to'] ?? '' );
		if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $from ) ) {
			continue;
		}
		if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $to ) || $to < $from ) {
			$to = $from;
		}
		$name   = is_array( $row['name'] ?? null ) ? $row['name'] : array();
		$greet  = is_array( $row['greeting'] ?? null ) ? $row['greeting'] : array();
		$effect = isset( $effects[ $row['effect'] ?? '' ] ) ? $row['effect'] : 'petals';
		$accent = sanitize_hex_color( (string) ( $row['accent'] ?? '' ) );
		$label  = yf_pick( $name, yf_default_lang() );
		$out[ 'custom-' . (int) $i ] = array(
			'name'      => '' !== trim( (string) $label ) ? $label : __( 'Custom occasion', 'yalla-flora' ),
			'names'     => $name,
			'about'     => $effects[ $effect ],
			'effect'    => $effect,
			'date'      => array(
				'type'   => 'custom',
				'from'   => $from,
				'to'     => $to,
				'yearly' => ! empty( $row['yearly'] ),
			),
			'before'    => 0,
			'after'     => 0,
			'on'        => ! empty( $row['on'] ),
			'ribbon'    => '' !== trim( implode( '', array_map( 'strval', $greet ) ) ),
			'prio'      => 95,
			'accent'    => $accent ? $accent : '',
			'intensity' => isset( yf_festive_intensities()[ $row['intensity'] ?? '' ] ) ? $row['intensity'] : 'medium',
			'where'     => 'site',
			'mobile'    => true,
			'test'      => false,
			'greetings' => $greet,
			'custom'    => true,
		);
	}
	return $out;
}

/**
 * One occasion with its saved settings resolved.
 *
 * @param string      $id   Occasion id (built-in or custom-<n>).
 * @param string|null $lang Language for the greeting; current when null.
 * @return array|null
 */
function yf_festive_get( $id, $lang = null ) {
	$lang = null === $lang ? yf_lang() : $lang;
	$all  = yf_festive_occasions();
	if ( isset( $all[ $id ] ) ) {
		$o        = $all[ $id ];
		$k        = 'festive.' . $id . '.';
		$places   = yf_festive_places();
		$levels   = yf_festive_intensities();
		$accent   = sanitize_hex_color( (string) yf_opt( $k . 'accent', $o['accent'] ?? '' ) );
		$where    = (string) yf_opt( $k . 'where', 'site' );
		$level    = (string) yf_opt( $k . 'intensity', $o['intensity'] ?? 'medium' );
		$o        = array_merge(
			$o,
			array(
				'on'        => yf_on( $k . 'on' ),
				'before'    => max( 0, min( 30, (int) yf_opt( $k . 'before', 0 ) ) ),
				'after'     => max( 0, min( 30, (int) yf_opt( $k . 'after', 0 ) ) ),
				'intensity' => isset( $levels[ $level ] ) ? $level : 'medium',
				'where'     => isset( $places[ $where ] ) ? $where : 'site',
				'mobile'    => yf_on( $k . 'mobile' ),
				'test'      => yf_on( $k . 'test' ),
				'ribbon'    => yf_on( $k . 'ribbon' ),
				'accent'    => $accent ? $accent : ( $o['accent'] ?? '' ),
				'greeting'  => (string) yf_opt_t( $k . 'greeting', '', $lang ),
			)
		);
		$o['id'] = $id;
		return $o;
	}
	$custom = yf_festive_custom_occasions();
	if ( isset( $custom[ $id ] ) ) {
		$o             = $custom[ $id ];
		$o['id']       = $id;
		$o['greeting'] = (string) yf_pick( $o['greetings'], $lang );
		$o['name']     = (string) yf_pick( $o['names'], $lang );
		$o['name']     = '' !== $o['name'] ? $o['name'] : __( 'Custom occasion', 'yalla-flora' );
		return $o;
	}
	return null;
}

/**
 * Every occasion id, built-in first, then custom.
 *
 * @return string[]
 */
function yf_festive_ids() {
	return array_merge( array_keys( yf_festive_occasions() ), array_keys( yf_festive_custom_occasions() ) );
}
