<?php
/**
 * Herbier and the template switch (Flora Admin › Design › Template).
 *
 * The switch is shared by the three templates. Until a shared switch is
 * present, Herbier provides the minimum itself: the "design.template"
 * setting (atelier | majorelle | herbier), the list on the "yf_templates"
 * filter and a Template tab in Flora Admin › Design. When a shared
 * yf_template() exists, Herbier only registers itself and reads it.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Herbier's entry in the template list.
 *
 * @param array $templates id => [ label, desc, demo ].
 * @return array
 */
function yf_hb_register_template( $templates ) {
	$templates = (array) $templates;
	if ( ! isset( $templates['atelier'] ) ) {
		$templates = array(
			'atelier' => array(
				'label' => __( 'Atelier', 'yalla-flora' ),
				'desc'  => __( 'The first template: arched frames, serif headlines, paper and ribbon.', 'yalla-flora' ),
			),
		) + $templates;
	}
	$templates['herbier'] = array(
		'label' => __( 'Herbier', 'yalla-flora' ),
		'desc'  => __( 'A living herbarium: every bouquet as a numbered specimen plate, colours taken from its photograph, a live clock with the same-day cut-off.', 'yalla-flora' ),
		'demo'  => 'herbier',
	);
	return $templates;
}
add_filter( 'yf_templates', 'yf_hb_register_template', 30 );

/**
 * Every template the shop can choose.
 *
 * @return array id => [ label, desc ].
 */
function yf_hb_templates() {
	/**
	 * The templates of the shop (Flora Admin › Design › Template).
	 *
	 * @param array $templates id => [ label, desc, demo ].
	 */
	return (array) apply_filters( 'yf_templates', array() );
}

/**
 * The active template id.
 *
 * @return string atelier | majorelle | herbier | …
 */
function yf_hb_template() {
	if ( function_exists( 'yf_template' ) ) {
		return (string) yf_template();
	}
	$t = (string) yf_opt( 'design.template', 'atelier' );
	/**
	 * The active template (a preview may change it for one request).
	 *
	 * @param string $template Template id.
	 */
	return (string) apply_filters( 'yf_active_template', $t );
}

/**
 * Is Herbier the template drawing this request?
 *
 * @return bool
 */
function yf_hb_active() {
	static $on = null;
	if ( null !== $on ) {
		return $on;
	}
	$v = 'herbier' === yf_hb_template();
	// The preview depends on the user: remember the answer once they are known.
	if ( did_action( 'set_current_user' ) ) {
		$on = $v;
	}
	return $v;
}

/**
 * Lets an administrator look at a template before switching to it:
 * ?yf_template=herbier on any front-end address (only for users who can
 * change the design; nobody else ever sees it).
 *
 * @param string $t Template.
 * @return string
 */
function yf_hb_preview_template( $t ) {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only preview for administrators.
	if ( isset( $_GET['yf_template'] ) && ! is_admin() && function_exists( 'current_user_can' ) && did_action( 'set_current_user' ) && current_user_can( 'edit_theme_options' ) ) {
		$want = sanitize_key( wp_unslash( $_GET['yf_template'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( isset( yf_hb_templates()[ $want ] ) ) {
			return $want;
		}
	}
	return $t;
}
add_filter( 'yf_active_template', 'yf_hb_preview_template' );

/**
 * Default of the shared setting and Herbier's own settings.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_hb_defaults( $d ) {
	if ( ! isset( $d['design.template'] ) ) {
		$d['design.template'] = 'atelier';
	}
	$d['herbier.tod']        = 'auto';   // auto | off | dawn | day | dusk | night.
	$d['herbier.grid']       = true;     // The visible 12-column grid on wide screens.
	$d['herbier.motion']     = true;     // Scroll choreography (always off with reduced motion).
	$d['herbier.clock']      = true;     // The living clock in the header.
	$d['herbier.view']       = 'plates'; // Default shop view: plates | index.
	$d['herbier.per_page']   = 48;
	$d['herbier.botanical']  = true;     // Botanical names on the plates.
	$d['herbier.accent']     = '#d8401f';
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
