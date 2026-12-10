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
	$d['herbier.tod']        = 'auto';   // auto | off | dawn | day | dusk | night.
	$d['herbier.grid']       = true;     // The visible 12-column grid on wide screens.
	$d['herbier.motion']     = true;     // Scroll choreography (always off with reduced motion).
	$d['herbier.clock']      = true;     // The living clock in the header.
	$d['herbier.view']       = 'plates'; // Default shop view: plates | index.
	$d['herbier.per_page']   = 48;
	$d['herbier.botanical']  = true;     // Botanical names on the plates.
	$d['herbier.accent']     = '#c2381a';
	$d['herbier.night']      = false;    // The dark night palette. Off: the shop stays on light paper after dark.
	$d['herbier.ink']        = false;    // Dark bands (ink sections, footer). Off: they are drawn on deep cream.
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
