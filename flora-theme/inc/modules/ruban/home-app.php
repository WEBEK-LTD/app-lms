<?php
/**
 * Ruban: the app (docs/RUBAN.md §6.18–6.19, §7). Everything comes from the
 * core app module (Flora Admin › App): the store links, the owner's perks,
 * the /app smart link and its QR. The section shows only with a store link;
 * without one, the shop's managers see a hint in its place.
 *
 * Ruban adds three texts per language: the heading, the lead (empty: none)
 * and the sample notification on the phone (empty: hidden). Nothing about
 * the app is invented.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The section's texts.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_rb_app_defaults( $d ) {
	$d['ruban.app_title'] = '';
	$d['ruban.app_lead']  = '';
	$d['ruban.app_note']  = '';
	return $d;
}
add_filter( 'yf_defaults', 'yf_rb_app_defaults' );

/**
 * Is the app section drawn?
 *
 * @return bool
 */
function yf_rb_app_on() {
	return function_exists( 'yf_app_has_store' ) && yf_app_has_store();
}

/**
 * The page ribbon's run down the left of the app panel, which ends where the
 * footer's bow is tied.
 *
 * @param array $runs Runs.
 * @return array
 */
function yf_rb_app_runs( $runs ) {
	if ( yf_rb_app_on() && is_front_page() ) {
		$runs['app'] = array( 'notch' => 'none' );
	}
	return $runs;
}
add_filter( 'yf_rb_runs', 'yf_rb_app_runs' );

/**
 * What the section shows: texts, perks, stores, the QR and the phone.
 *
 * @return array
 */
function yf_rb_app_data() {
	$title = trim( (string) yf_opt_t( 'ruban.app_title', '' ) );
	$url   = yf_app_url();
	$short = preg_replace( '#^https?://(www\.)?#i', '', untrailingslashit( $url ) );
	return array(
		'name'  => yf_app_name(),
		/* translators: the app section's heading; the words in {braces} are set in italic. */
		'title' => '' !== $title ? $title : __( 'Send flowers {from your phone}', 'yalla-flora' ),
		'lead'  => trim( (string) yf_opt_t( 'ruban.app_lead', '' ) ),
		'note'  => trim( (string) yf_opt_t( 'ruban.app_note', '' ) ),
		'perks' => yf_app_perks(),
		'url'   => $url,
		'short' => (string) $short,
		'qr'    => function_exists( 'yf_app_qr_svg' ) ? yf_app_qr_svg(
			$url,
			array(
				'class' => 'rb-qr__svg',
				'label' => __( 'QR code to download the app', 'yalla-flora' ),
				'fg'    => '#2B1633',
			)
		) : '',
	);
}

/**
 * The phone's sentence: the visitor's answers, or the example name and the
 * blanks' words, one clause per line.
 *
 * @param array $st Ruban state (yf_rb_state()).
 * @return array<int,array{before:string,key:string,value:string,after:string,empty:bool}>
 */
function yf_rb_app_sentence( array $st ) {
	$names = yf_rb_names();
	$vals  = array(
		'name'   => (string) $st['intent']['name'],
		'moment' => (string) $st['moment'],
		'area'   => (string) $st['area'],
		'when'   => (string) $st['when'],
	);
	$ph    = array(
		'name'   => $names ? $names[0] : __( 'their name', 'yalla-flora' ),
		'moment' => __( 'anything', 'yalla-flora' ),
		'area'   => __( 'which area', 'yalla-flora' ),
		'when'   => __( 'which day', 'yalla-flora' ),
	);
	$out   = array();
	foreach ( yf_rb_sentence_lines() as $line ) {
		$k     = $line['key'];
		$out[] = array(
			'before' => $line['before'],
			'key'    => $k,
			'value'  => '' !== $vals[ $k ] ? $vals[ $k ] : $ph[ $k ],
			'after'  => $line['after'],
			'empty'  => '' === $vals[ $k ],
		);
	}
	return $out;
}
