<?php
/**
 * Herbier and the template switch (Flora Admin › Design › Template).
 *
 * The switch is shared by the three templates (inc/core/templates.php):
 * Herbier registers itself and reads yf_template().
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Herbier in the shared template registry (inc/core/templates.php): its
 * files are in template-parts/herbier/, its demo modes start with "hb-".
 *
 * @param array $list Templates.
 * @return array
 */
function yf_hb_register_template( $list ) {
	$list['herbier'] = array(
		'label' => __( 'Herbier', 'yalla-flora' ),
		'dir'   => 'herbier',
		'demo'  => 'hb-',
	);
	return $list;
}
add_filter( 'yf_templates', 'yf_hb_register_template', 30 );

/**
 * The active template id.
 *
 * @return string
 */
function yf_hb_template() {
	if ( function_exists( 'yf_template' ) ) {
		return (string) yf_template();
	}
	return (string) yf_opt( 'design.template', 'atelier' );
}

/**
 * Is Herbier the template drawing this request?
 *
 * @return bool
 */
function yf_hb_active() {
	return 'herbier' === yf_hb_template();
}

/**
 * Default of the shared setting and Herbier's own settings.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_hb_defaults( $d ) {
	$d['herbier.tod']        = 'auto';    // Sky: auto | off (always day) | dawn | day | dusk | night.
	$d['herbier.night']      = false;     // Dark night (off: night is a dim lavender-blue and cream sky).
	$d['herbier.motion']     = true;      // Scroll choreography (always off with reduced motion).
	$d['herbier.clock']      = true;      // The sun-clock in the header.
	$d['herbier.view']       = 'index';   // First shop view: index | panes.
	$d['herbier.per_page']   = 48;
	$d['herbier.botanical']  = true;      // Botanical names where a product's name says which flowers it holds.
	$d['herbier.word']       = 'BLOOM';   // The hero's giant word (per language: herbier.word@fr, herbier.word@ar).
	$d['herbier.hero']       = array();   // Hero products (empty: best sellers that have cut-outs).
	$d['herbier.pin']        = true;      // The greenhouse corridor is pinned while you walk it.
	$d['herbier.index_sort'] = 'best';    // The Index: best | no | name | price.
	// Colours (§2 of docs/GREENHOUSE.md).
	$d['herbier.c_bg']       = '#F3F5EF';
	$d['herbier.c_ink']      = '#15201A';
	$d['herbier.c_mute']     = '#7A867E';
	$d['herbier.c_poppy']    = '#FF4D2E';
	$d['herbier.c_leaf']     = '#2E6B4E';
	return $d;
}
add_filter( 'yf_defaults', 'yf_hb_defaults' );

/**
 * Body classes while Herbier draws the page.
 *
 * @param string[] $c Classes.
 * @return string[]
 */
function yf_hb_body_class( $c ) {
	if ( ! yf_hb_active() ) {
		return $c;
	}
	$c[] = 'hb';
	if ( is_front_page() ) {
		$c[] = 'hb-home';
	}
	$c   = array_values(
		array_filter(
			$c,
			function ( $x ) {
				// Atelier's header classes do not apply.
				return 0 !== strpos( (string) $x, 'yf-header-' );
			}
		)
	);
	return $c;
}
add_filter( 'body_class', 'yf_hb_body_class', 30 );
