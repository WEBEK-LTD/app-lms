<?php
/**
 * Ruban in the shared template registry (inc/core/templates.php).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Ruban's entry: files in template-parts/ruban/, demo modes "rb-" (none yet).
 * Name and description are placeholders until the art direction is approved.
 *
 * @param array $list Templates.
 * @return array
 */
function yf_rb_register_template( $list ) {
	$list['ruban'] = array(
		'label' => __( 'Ruban', 'yalla-flora' ),
		'desc'  => __( 'Starts with one sentence: who the flowers are for, where, when and why. The shop answers with what can arrive then, and one satin ribbon ties every page together.', 'yalla-flora' ),
		'dir'   => 'ruban',
		'demo'  => 'rb-',
	);
	return $list;
}
add_filter( 'yf_templates', 'yf_rb_register_template', 40 );

/**
 * Is Ruban the template drawing this request?
 *
 * @return bool
 */
function yf_rb_active() {
	return function_exists( 'yf_template' ) ? 'ruban' === yf_template() : 'ruban' === (string) yf_opt( 'design.template', 'atelier' );
}

/**
 * Ruban's settings and their defaults (Flora Admin › Design › Ruban edits
 * them in stage 5). Colours are the tokens of docs/RUBAN.md §2.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_rb_defaults( $d ) {
	$d['ruban.bg']          = '#F6F2FA';
	$d['ruban.bg2']         = '#FCFAFE';
	$d['ruban.bg3']         = '#EDE5F6';
	$d['ruban.ink']         = '#2B1633';
	$d['ruban.ink2']        = '#5B4766';
	$d['ruban.mute']        = '#7A6886';
	$d['ruban.apricot']     = '#FF8A5B';
	$d['ruban.apricot_deep'] = '#E25F37';
	$d['ruban.apricot_text'] = '#B8401F';
	$d['ruban.berry']       = '#B4235F';
	$d['ruban.ok']          = '#13774B';
	$d['ruban.ribbon']      = true;   // The page ribbon.
	$d['ruban.ribbon_w']    = 30;     // Its width on desktop, px.
	$d['ruban.hero']        = 0;      // Hero product (0: the best seller that matches the intent and arrives soonest).
	$d['ruban.pattern']     = '';     // The sentence (per language: ruban.pattern@fr…); empty: the translated default.
	$d['ruban.names']       = '';     // Placeholder names, comma-separated (per language); empty: the translated default.
	$d['ruban.moments']     = array(); // Rows {slug, say (per language)}: the "to say" phrase of each occasion.
	$d['ruban.pull']        = 24;     // Products per pull.
	$d['ruban.flash_band']  = 'offer'; // With no sale running, the band carries the first offer (offer) or stays off (none).
	$d['ruban.podium']      = 'auto';  // Best sellers: by sales then the category (auto), sales, or category.
	return $d;
}
add_filter( 'yf_defaults', 'yf_rb_defaults' );

/**
 * Ruban's own French and Arabic strings (languages/ruban-<locale>.mo) join
 * the theme's text domain whenever the theme's file for that locale loads.
 *
 * @param string $domain Text domain.
 * @param string $mofile File being loaded.
 */
function yf_rb_load_translations( $domain, $mofile ) {
	static $busy = false;
	if ( 'yalla-flora' !== $domain || $busy ) {
		return;
	}
	$locale = (string) preg_replace( '/^yalla-flora-/', '', basename( (string) $mofile, '.mo' ) );
	if ( preg_match( '/^(herbier|ruban)-/', $locale ) ) {
		return;
	}
	$file = YF_DIR . 'languages/ruban-' . $locale . '.mo';
	if ( ! is_readable( $file ) ) {
		return;
	}
	$busy = true;
	yf_load_template_words( 'ruban', $file, (string) $mofile );
	$busy = false;
}
add_action( 'load_textdomain', 'yf_rb_load_translations', 10, 2 );
