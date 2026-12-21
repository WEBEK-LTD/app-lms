<?php
/**
 * The Ruban demo (Flora Admin › Demo, modes rb-all, rb-site, rb-shop): the
 * full Kech Flora catalogue (demo/catalog-full.json, every product), every
 * page and journal entry of demo/majorelle/, its menus and settings, the
 * cut-outs and colours, then the shop switched to Ruban.
 *
 * Pages, journal, menus, settings and cut-outs are the Majorelle demo's own
 * steps (one content source for every template; pages also keep their text
 * as plain content, which is what Ruban's pages draw). Ruban adds its
 * template step; its hero and its best sellers' cut-outs follow on
 * yf_demo_imported (demo.php). Without the Majorelle module the modes are
 * not offered.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_RB_DEMO_PREFIX = 'rb-';

/**
 * Is a Ruban demo import running in this request?
 *
 * @param bool|null $set Set the flag.
 * @return bool
 */
function yf_rb_demo_running( $set = null ) {
	static $on = false;
	if ( null !== $set ) {
		$on = (bool) $set;
	}
	return $on;
}

/**
 * Whether the Ruban modes can run (they use the Majorelle demo's steps).
 *
 * @return bool
 */
function yf_rb_demo_available() {
	return function_exists( 'yf_mj_demo_plan_steps' ) && function_exists( 'yf_mj_demo_step' ) && function_exists( 'yf_mj_demo_running' );
}

/**
 * The full catalogue while the Ruban demo runs.
 *
 * @param string $file Catalogue file.
 * @return string
 */
function yf_rb_demo_catalog_file( $file ) {
	if ( yf_rb_demo_running() && is_readable( YF_DIR . 'demo/catalog-full.json' ) ) {
		return YF_DIR . 'demo/catalog-full.json';
	}
	return $file;
}
add_filter( 'yf_demo_catalog_file', 'yf_rb_demo_catalog_file', 20 );

/**
 * The Ruban modes.
 *
 * @param array $modes Modes.
 * @return array
 */
function yf_rb_demo_modes( $modes ) {
	if ( ! yf_rb_demo_available() ) {
		return $modes;
	}
	$modes['rb-all']  = __( 'Ruban demo — everything (every product, every page and the journal)', 'yalla-flora' );
	$modes['rb-site'] = __( 'Ruban demo — pages, journal, menus and settings', 'yalla-flora' );
	$modes['rb-shop'] = __( 'Ruban demo — every product, photograph and cut-out', 'yalla-flora' );
	return $modes;
}
add_filter( 'yf_demo_modes', 'yf_rb_demo_modes' );

/**
 * The plan of a Ruban mode: Majorelle's steps with the full catalogue
 * counted, and the Ruban template step after the settings.
 *
 * @param array|null $plan Plan.
 * @param string     $mode Mode.
 * @return array|null
 */
function yf_rb_demo_plan( $plan, $mode ) {
	if ( 0 !== strpos( (string) $mode, YF_RB_DEMO_PREFIX ) || ! yf_rb_demo_available() ) {
		return $plan;
	}
	yf_rb_demo_running( true );
	$kind = substr( (string) $mode, strlen( YF_RB_DEMO_PREFIX ) );
	$was  = yf_mj_demo_running();
	yf_mj_demo_running( true );
	$base = yf_mj_demo_plan_steps( 'mj-' . $kind );
	yf_mj_demo_running( $was );
	unset( $base['finish'] );
	$out = array();
	foreach ( $base as $k => $v ) {
		$out[ $k ] = $v;
		if ( 'mj_settings' === $k ) {
			// The next step switches to Ruban: don't name Majorelle here.
			$out[ $k ]['label'] = __( 'Settings and delivery zones', 'yalla-flora' );
			$out['rb_settings'] = array(
				'label' => __( 'The Ruban template', 'yalla-flora' ),
				'total' => 1,
				'batch' => 1,
			);
		}
	}
	$out['finish'] = array(
		'label' => __( 'Finishing', 'yalla-flora' ),
		'total' => 1,
		'batch' => 1,
	);
	return $out;
}
add_filter( 'yf_demo_plan', 'yf_rb_demo_plan', 10, 2 );

/**
 * Runs a Ruban step; Majorelle's content steps and the theme's shared steps
 * run as they are, with the full catalogue switched on.
 *
 * @param array|null $r      Result.
 * @param string     $step   Step.
 * @param int        $offset First unit.
 * @param array      $def    Definition.
 * @param string     $mode   Mode.
 * @return array|null
 */
function yf_rb_demo_step( $r, $step, $offset, $def, $mode ) {
	if ( 0 !== strpos( (string) $mode, YF_RB_DEMO_PREFIX ) || ! yf_rb_demo_available() ) {
		return $r;
	}
	yf_rb_demo_running( true );
	yf_mj_demo_running( true );
	if ( 0 === strpos( (string) $step, 'mj_' ) ) {
		return yf_mj_demo_step( $r, $step, $offset, $def, 'mj-' . substr( (string) $mode, strlen( YF_RB_DEMO_PREFIX ) ) );
	}
	switch ( $step ) {
		case 'rb_settings':
			return yf_rb_demo_settings();
		case 'finish':
			$res = yf_demo_finish( $mode );
			if ( function_exists( 'yf_mj_demo_finish' ) ) {
				yf_mj_demo_finish();
			}
			return $res;
	}
	return $r; // terms, products, images, marketing: the demo module's own.
}
add_filter( 'yf_demo_step', 'yf_rb_demo_step', 9, 5 );

/**
 * Ruban on, and the shop's time zone set to Morocco's when the site still
 * runs on UTC (the cut-off countdown and the slots tell the shop's time).
 *
 * @return array{done:int,notes:string[]}
 */
function yf_rb_demo_settings() {
	yf_demo_set_opts( array( 'design.template' => 'ruban' ) );
	$tz = (string) get_option( 'timezone_string' );
	if ( '' === $tz || 'UTC' === $tz ) {
		yf_demo_set_option( 'timezone_string', 'Africa/Casablanca' );
	}
	return array(
		'done'  => 1,
		'notes' => array(),
	);
}
