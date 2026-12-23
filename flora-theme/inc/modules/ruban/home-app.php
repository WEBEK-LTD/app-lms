<?php
/**
 * Ruban: the app (docs/RUBAN.md §6.18–6.19, §7). Everything comes from the
 * core app module (Flora Admin › App): the store links or the coming stores,
 * the owner's perks, rating and screenshots, the /app smart link and its QR.
 * With nothing set, visitors see nothing and the shop's managers see the
 * finished section with a note that says so (yf_app_state()).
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
 * Is the app section drawn for whoever is looking? Flora Admin › App can take
 * it off the home page; it then stays on /app and where the shop placed it.
 *
 * @return bool
 */
function yf_rb_app_on() {
	return function_exists( 'yf_app_state' ) && '' !== yf_app_state() && ( ! is_front_page() || yf_on( 'app.home' ) );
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
 * The section's heading: Design › Ruban, else the theme's words.
 *
 * @return string
 */
function yf_rb_app_title() {
	$own = trim( (string) yf_opt_t( 'ruban.app_title', '' ) );
	/* translators: the app section's heading; the words in {braces} are set in italic. */
	return '' !== $own ? $own : __( 'Send flowers {from your phone}', 'yalla-flora' );
}

/**
 * The same heading where the core "app" section stands on Ruban (/app, a
 * widget in a page).
 *
 * @param string $title Heading.
 * @return string
 */
function yf_rb_app_section_title( $title ) {
	return yf_rb_active() ? yf_rb_app_title() : $title;
}
add_filter( 'yf_app_section_title', 'yf_rb_app_section_title' );

/**
 * On Ruban the core section is drawn by Ruban's own files, wherever it
 * stands: the same handles as the home's (yf_rb_assets()), so they load once.
 *
 * @param array $files Files.
 * @return array
 */
function yf_rb_app_files( $files ) {
	if ( ! yf_rb_active() ) {
		return $files;
	}
	wp_enqueue_style( 'yf-rb-app', YF_URI . 'assets/ruban/css/rb-app.css', array( 'yf-rb', 'yf-app' ), YF_VERSION );
	wp_enqueue_script( 'yf-rb-app', YF_URI . 'assets/ruban/js/rb-app.js', array( 'yf-rb' ), YF_VERSION, true );
	return array();
}
add_filter( 'yf_app_section_files', 'yf_rb_app_files' );

/**
 * What the section shows: texts, perks, stores, the QR and the phone.
 *
 * @return array
 */
function yf_rb_app_data() {
	$url = yf_app_url();
	/**
	 * Filters what Ruban's app section shows.
	 *
	 * @param array $data name, title, lead, note, perks, rating, downloads, shots, url, short, qr.
	 */
	return (array) apply_filters(
		'yf_rb_app_data',
		array(
			'name'      => yf_app_name(),
			'title'     => yf_rb_app_title(),
			'lead'      => trim( (string) yf_opt_t( 'ruban.app_lead', '' ) ),
			'note'      => trim( (string) yf_opt_t( 'ruban.app_note', '' ) ),
			'perks'     => yf_app_perks(),
			'rating'    => trim( (string) yf_opt_t( 'app.rating_text', '' ) ),
			'downloads' => trim( (string) yf_opt_t( 'app.downloads_text', '' ) ),
			'shots'     => yf_app_shots(),
			'url'       => $url,
			'short'     => yf_app_short_url(),
			'qr'        => yf_app_section_qr(
				array(
					'class' => 'rb-qr__svg',
					'label' => __( 'QR code to download the app', 'yalla-flora' ),
					'fg'    => '#2B1633',
				)
			),
		)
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
