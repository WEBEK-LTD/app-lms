<?php
/**
 * Majorelle home page (docs/LIGHT-STAGE.md §6): the header and footer are
 * the layout; between them the ten stage sections and the app, in the order
 * and with the visibility chosen in Flora Admin › Pages › Majorelle home
 * (setting "mj.home": a list of array( id, on )), plus "page": the front
 * page's own text sections (story, promises, questions…) at the place chosen.
 *
 * Titles and kickers come from Flora Admin › Pages › Majorelle texts
 * (mj.title_<id>, mj.kick_<id>, mj.lead_<id>, in each language), else from
 * the theme's own words below. %count%, %cats%, %addons% are replaced by
 * live numbers, and %app% by the app's name.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The home sections: id => [ name, description ].
 *
 * @return array<string,array>
 */
function yf_mj_home_defs() {
	return array(
		'stage'     => array( __( 'Hero stage', 'yalla-flora' ), __( 'The giant word, the bouquet on its turning floor, petals, the round slider and the glass card.', 'yalla-flora' ) ),
		'bento'     => array( __( 'Categories', 'yalla-flora' ), __( 'Every kind of gift as a lit tile with its real count and lowest price, then a moving line of the others.', 'yalla-flora' ) ),
		'flash'     => array( __( 'Flash sale', 'yalla-flora' ), __( 'The running flash sale of Marketing with its countdown and a deck of its products; hidden when none runs.', 'yalla-flora' ) ),
		'ring'      => array( __( 'The ring', 'yalla-flora' ), __( 'Every product on a turning 3D ring.', 'yalla-flora' ) ),
		'ranks'     => array( __( 'Best sellers', 'yalla-flora' ), __( 'The ten most sent, ranked from real orders: this week, this month, all time.', 'yalla-flora' ) ),
		'scene'     => array( __( 'Product scene', 'yalla-flora' ), __( 'One bouquet in a scene of its own with its facts drawn around it.', 'yalla-flora' ) ),
		'spectrum'  => array( __( 'Shop by colour', 'yalla-flora' ), __( 'One light per product in the colour read from its photo.', 'yalla-flora' ) ),
		'catalogue' => array( __( 'All products', 'yalla-flora' ), __( 'Every product with filters that work without reloading.', 'yalla-flora' ) ),
		'addons'    => array( __( 'Gift add-ons', 'yalla-flora' ), __( 'Little extras on a curved shelf, with the free-gift meter.', 'yalla-flora' ) ),
		'panels'    => array( __( 'Occasions', 'yalla-flora' ), __( 'Occasions as tilted panels with their counts.', 'yalla-flora' ) ),
		'app'       => array( __( 'The app', 'yalla-flora' ), __( 'A phone lies on the stage and your gifts stand up from its screen, beside the store buttons (Flora Admin › App). Visitors see it once a store link is set or a store is marked as coming soon.', 'yalla-flora' ) ),
		'page'      => array( __( 'This page’s own sections', 'yalla-flora' ), __( 'The story, promises, questions and journal of your home page.', 'yalla-flora' ) ),
	);
}

/**
 * The theme's words for each section: kicker, title ({…} is the hairline
 * second line), lead.
 *
 * @param string $id Section.
 * @return array{kick:string,title:string,lead:string}
 */
function yf_mj_home_words( $id ) {
	$w = array(
		'stage'     => array( '', __( 'Hand-tied every morning, {delivered by hand.}', 'yalla-flora' ), __( '%count% gifts, tied by hand. Turn one, read it stem by stem, and send it today.', 'yalla-flora' ) ),
		'bento'     => array( __( '%cats% collections · %count% gifts', 'yalla-flora' ), __( 'Every kind of gift, {one tap away.}', 'yalla-flora' ), '' ),
		'flash'     => array( __( 'Offer of the week', 'yalla-flora' ), '', __( 'Prices drop by themselves when the sale starts and go back when it ends.', 'yalla-flora' ) ),
		'ring'      => array( '', __( 'The whole shop, {on one stage.}', 'yalla-flora' ), __( 'Every bouquet stands on a turning ring. Drag to spin it, tap one to bring it forward: its price and stems lift into view.', 'yalla-flora' ) ),
		'ranks'     => array( __( 'Best sellers · 10 gifts', 'yalla-flora' ), __( 'The ten most sent, {this week.}', 'yalla-flora' ), '' ),
		'scene'     => array( '', __( 'Every detail, {measured.}', 'yalla-flora' ), __( 'On the product page the bouquet sits in a scene of its own. Its facts orbit around it and draw themselves in as you scroll.', 'yalla-flora' ) ),
		'spectrum'  => array( '', __( 'Shop by colour, {lit from within.}', 'yalla-flora' ), __( 'Each light is one bouquet, its colour read from its own photo. Move the lens: it magnifies and names the colour. Tap to see those bouquets.', 'yalla-flora' ) ),
		'catalogue' => array( __( 'The full shop', 'yalla-flora' ), __( 'All %count% gifts. {Every single one.}', 'yalla-flora' ), '' ),
		'addons'    => array( __( 'Gift add-ons · %addons%', 'yalla-flora' ), __( 'Make it {a little sweeter.}', 'yalla-flora' ), __( 'Small extras that ride along with any bouquet, in the same delivery. One tap and they fly into the basket.', 'yalla-flora' ) ),
		'panels'    => array( '', __( 'Send it {for a reason.}', 'yalla-flora' ), '' ),
		'app'       => array( sprintf( /* translators: %s: the app's name */ __( 'The %s app', 'yalla-flora' ), '%app%' ), __( 'The flower shop, {in your hand.}', 'yalla-flora' ), '' ),
	);
	$r = $w[ $id ] ?? array( '', '', '' );
	return array(
		'kick'  => $r[0],
		'title' => $r[1],
		'lead'  => $r[2],
	);
}

/**
 * Defaults.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_mj_home_defaults( $d ) {
	$d['mj.home']    = array();
	$d['mj.slides']  = array();
	$d['mj.scene']   = 0;
	$d['mj.addons']  = 'add-to-gifts';
	$d['mj.grain']   = true;
	$d['mj.glass']   = 20;
	$d['mj.motion']  = 'full';
	$d['mj.fonts']   = true;
	$d['mj.accent']  = '';
	$d['mj.bg']      = '';
	$d['mj.blush']   = '';
	foreach ( array_keys( yf_mj_home_defs() ) as $id ) {
		$d[ 'mj.kick_' . $id ]  = '';
		$d[ 'mj.title_' . $id ] = '';
		$d[ 'mj.lead_' . $id ]  = '';
	}
	return $d;
}
add_filter( 'yf_defaults', 'yf_mj_home_defaults' );

/**
 * The home rows in order: array( id, on ). Sections a saved order doesn't
 * know come at the end, hidden; the app comes in at its place, shown: it
 * hides itself until the shop has an app to show.
 *
 * @return array[]
 */
function yf_mj_home_rows() {
	$defs  = yf_mj_home_defs();
	$saved = yf_opt( 'mj.home', array() );
	$rows  = array();
	$seen  = array();
	foreach ( is_array( $saved ) ? $saved : array() as $r ) {
		$id = is_array( $r ) && isset( $r['id'] ) ? sanitize_key( $r['id'] ) : '';
		if ( '' === $id || ! isset( $defs[ $id ] ) || isset( $seen[ $id ] ) ) {
			continue;
		}
		$seen[ $id ] = true;
		$rows[]      = array(
			'id' => $id,
			'on' => ! empty( $r['on'] ),
		);
	}
	foreach ( array_keys( $defs ) as $id ) {
		if ( isset( $seen[ $id ] ) ) {
			continue;
		}
		if ( 'app' === $id && $saved && function_exists( 'yf_sections_home_insert' ) ) {
			$rows = yf_sections_home_insert( $rows, $id, array_keys( $defs ) );
			continue;
		}
		$rows[] = array(
			'id' => $id,
			'on' => ! $saved,
		);
	}
	return $rows;
}

/**
 * Live numbers for the words.
 *
 * @return array<string,string>
 */
function yf_mj_home_tokens() {
	static $t = null;
	if ( null === $t ) {
		$addons = yf_mj_term( (string) yf_opt( 'mj.addons', 'add-to-gifts' ) );
		$t      = array(
			'%count%'  => (string) count( yf_mj_all_ids() ),
			'%cats%'   => (string) count( yf_mj_cats() ),
			'%addons%' => (string) ( $addons ? (int) $addons->count : 0 ),
			'%app%'    => function_exists( 'yf_app_name' ) ? yf_app_name() : (string) get_bloginfo( 'name' ),
		);
	}
	return $t;
}

/**
 * A section's words as a contract section (eyebrow, title, lead) in the
 * visitor's language, with the live numbers.
 *
 * @param string $id Section.
 * @return array
 */
function yf_mj_home_section( $id ) {
	$w   = yf_mj_home_words( $id );
	$own = array(
		'kick'  => trim( (string) yf_opt_t( 'mj.kick_' . $id, '' ) ),
		'title' => trim( (string) yf_opt_t( 'mj.title_' . $id, '' ) ),
		'lead'  => trim( (string) yf_opt_t( 'mj.lead_' . $id, '' ) ),
	);
	$tok = yf_mj_home_tokens();
	$out = array( 'type' => $id );
	foreach ( array( 'kick' => 'eyebrow', 'title' => 'title', 'lead' => 'lead' ) as $k => $to ) {
		$out[ $to ] = strtr( '' !== $own[ $k ] ? $own[ $k ] : $w[ $k ], $tok );
	}
	return $out;
}

/**
 * Is the Majorelle home drawn on this request?
 *
 * @return bool
 */
function yf_mj_home_on() {
	return yf_mj_active() && is_front_page() && (bool) apply_filters( 'yf_mj_home_on', true );
}

/**
 * The visible rows.
 *
 * @return string[]
 */
function yf_mj_home_visible() {
	$ids = array();
	foreach ( yf_mj_home_rows() as $r ) {
		if ( $r['on'] ) {
			$ids[] = $r['id'];
		}
	}
	return $ids;
}

/**
 * Draws the home page between the header and the footer.
 */
function yf_mj_home() {
	$front = 'page' === get_option( 'show_on_front' ) ? (int) get_option( 'page_on_front' ) : 0;
	$i     = 0;
	foreach ( yf_mj_home_visible() as $id ) {
		if ( 'page' === $id ) {
			$own = $front ? yf_mj_page_sections( $front ) : array();
			// The stage already says what these said.
			$skip = array( 'hero', 'categories', 'products', 'occasions', 'newsletter' );
			foreach ( $own as $s ) {
				if ( ! in_array( $s['type'] ?? '', $skip, true ) ) {
					yf_mj_section( $s, array( 'index' => $i++ ) );
				}
			}
			continue;
		}
		if ( 'app' === $id ) {
			// The registry's section, drawn by template-parts/majorelle/sections/app.php: the same on the home, on /app and in the editors.
			if ( function_exists( 'yf_section' ) ) {
				yf_section( 'app', array_intersect_key( yf_mj_home_section( $id ), array_flip( array( 'title', 'lead' ) ) ), array( 'builder' => 'majorelle' ) );
			}
			continue;
		}
		yf_mj_section( yf_mj_home_section( $id ), array( 'index' => $i++ ) );
	}
}

/**
 * The app section on this template: the heading it starts with in the
 * editors (Majorelle texts, else the theme's words).
 *
 * @param string $title Heading.
 * @return string
 */
function yf_mj_app_title( $title ) {
	if ( ! yf_mj_active() ) {
		return $title;
	}
	$own = trim( (string) yf_opt_t( 'mj.title_app', '' ) );
	return '' !== $own ? $own : yf_mj_home_words( 'app' )['title'];
}
add_filter( 'yf_app_section_title', 'yf_mj_app_title' );

/**
 * Its stylesheet and script.
 *
 * @param array $files Files.
 * @return array
 */
function yf_mj_app_files( $files ) {
	return yf_mj_active() ? array(
		'css'       => yf_mj_asset( 'css/mj-app.css' ),
		'js'        => yf_mj_asset( 'js/mj-app.js' ),
		'css_after' => array( 'yf-app', 'yf-sections', 'yf-mj-stage' ),
		'js_after'  => array( 'yf-mj' ),
	) : $files;
}
add_filter( 'yf_app_section_files', 'yf_mj_app_files' );

/**
 * Whether Majorelle's home shows it.
 *
 * @param bool $on On.
 * @return bool
 */
function yf_mj_app_on_home( $on ) {
	return yf_mj_active() ? in_array( 'app', yf_mj_home_visible(), true ) : $on;
}
add_filter( 'yf_app_on_home', 'yf_mj_app_on_home' );
