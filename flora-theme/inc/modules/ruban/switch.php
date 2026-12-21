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
		'desc'  => __( 'Starts with one sentence: who the flowers are for, where, when and why. The shop answers with what can arrive then. (Preview: its look is on its way.)', 'yalla-flora' ),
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
