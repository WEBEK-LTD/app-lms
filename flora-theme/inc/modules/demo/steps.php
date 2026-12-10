<?php
/**
 * Demo: the import plan and the step runner (one short request per step or
 * batch, so nothing runs long enough to time out).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/** Products per request. */
const YF_DEMO_PRODUCT_BATCH = 8;

/** Products whose photographs are fetched per request. */
const YF_DEMO_IMAGE_BATCH = 3;

/**
 * The import modes.
 *
 * @return array<string,string>
 */
function yf_demo_modes() {
	$modes = array(
		'all'  => __( 'Everything', 'yalla-flora' ),
		'site' => __( 'Pages and settings only', 'yalla-flora' ),
		'shop' => __( 'Products only', 'yalla-flora' ),
	);
	/**
	 * Import modes (a template adds its own demo here).
	 *
	 * @param array $modes mode => label.
	 */
	return (array) apply_filters( 'yf_demo_modes', $modes );
}

/**
 * The steps of an import: id => label, total units, units per request.
 *
 * @param string $mode all | site | shop.
 * @return array<string,array{label:string,total:int,batch:int}>
 */
function yf_demo_plan( $mode ) {
	$mode     = isset( yf_demo_modes()[ $mode ] ) ? $mode : 'all';
	$products = count( yf_demo_products() );
	$shop     = array(
		'terms'    => array(
			'label' => __( 'Categories and occasions', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
		'products' => array(
			'label' => __( 'Products', 'yalla-flora' ),
			'total' => $products,
			'batch' => YF_DEMO_PRODUCT_BATCH,
		),
		'images'   => array(
			'label' => __( 'Photographs', 'yalla-flora' ),
			'total' => yf_demo_image_units(),
			'batch' => YF_DEMO_IMAGE_BATCH,
		),
	);
	$site     = array(
		'pages'     => array(
			'label' => __( 'Pages', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
		'menus'     => array(
			'label' => __( 'Menus', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
		'settings'  => array(
			'label' => __( 'Settings, delivery zones and home page', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
		'marketing' => array(
			'label' => __( 'Popups, flash sale and offers', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
	);
	$finish   = array(
		'finish' => array(
			'label' => __( 'Finishing', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
	);
	if ( ! yf_wc() ) {
		$shop = array();
	}
	if ( 'shop' === $mode ) {
		$plan = $shop + $finish;
	} elseif ( 'site' === $mode ) {
		$plan = $site + $finish;
	} else {
		$plan = $shop + $site + $finish;
	}
	/**
	 * The steps of an import mode.
	 *
	 * @param array  $plan step => [label, total, batch].
	 * @param string $mode Mode.
	 */
	return (array) apply_filters( 'yf_demo_plan', $plan, $mode );
}

/**
 * Runs one step (or one batch of a step).
 *
 * @param string $step   Step id.
 * @param int    $offset First unit.
 * @param string $mode   Mode.
 * @return array{step:string,next:int,total:int,done:int,notes:string[]}|WP_Error next is -1 when the step is complete.
 */
function yf_demo_run_step( $step, $offset, $mode ) {
	$plan = yf_demo_plan( $mode );
	if ( ! isset( $plan[ $step ] ) ) {
		return new WP_Error( 'yf_demo_step', __( 'Unknown import step.', 'yalla-flora' ) );
	}
	$def    = $plan[ $step ];
	$offset = max( 0, (int) $offset );
	/**
	 * Runs a step a template added (return null to leave it to the theme).
	 *
	 * @param array|null $result {done, notes} or null.
	 * @param string     $step   Step.
	 * @param int        $offset First unit.
	 * @param array      $def    Step definition.
	 * @param string     $mode   Mode.
	 */
	$r   = apply_filters( 'yf_demo_run_step', null, $step, $offset, $def, $mode );
	$run = null === $r ? $step : '_done';
	switch ( $run ) {
		case '_done':
			break;
		case 'terms':
			$r = yf_demo_import_terms();
			break;
		case 'products':
			$r = yf_demo_import_products( $offset, $def['batch'] );
			break;
		case 'images':
			$r = yf_demo_import_images( $offset, $def['batch'] );
			break;
		case 'pages':
			$r = yf_demo_import_pages();
			break;
		case 'menus':
			$r = yf_demo_import_menus();
			break;
		case 'settings':
			$r = yf_demo_import_settings();
			break;
		case 'marketing':
			$r = yf_demo_import_marketing();
			break;
		default:
			$r = yf_demo_finish( $mode );
	}
	yf_demo_log_commit();
	$next = $offset + $def['batch'];
	return array(
		'step'  => $step,
		'next'  => $next < $def['total'] ? $next : -1,
		'total' => $def['total'],
		'done'  => min( $def['total'], $next ),
		'notes' => array_values( array_map( 'strval', (array) $r['notes'] ) ),
	);
}
