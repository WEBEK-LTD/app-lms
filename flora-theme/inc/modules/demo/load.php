<?php
/**
 * Module "demo": imports the Kech Flora demo shop (categories, products,
 * photographs, pages in English, French and Arabic, menus, settings and
 * marketing samples) in small steps, and removes exactly what it created.
 *
 * Sources:
 *   demo/catalog.json        the Kech Flora catalogue (products, categories, banners).
 *   demo/images/…            local photographs (optional; otherwise the catalogue's remote images).
 *   demo/content/*.php       pages, category texts, home sections, menus, marketing texts.
 *
 * Everything the import creates carries the meta `_yf_demo` (posts, terms,
 * attachments, menus) and is listed in yf_data( 'demo_log' ), with the
 * previous value of every option and setting it changed, so "Remove demo
 * content" deletes only that and puts the old values back.
 *
 * Public API:
 *   yf_demo_plan( $mode )          the steps of an import (all | site | shop).
 *   yf_demo_run_step( $step, $offset, $mode ) one step; returns progress.
 *   yf_demo_remove_batch( $budget ) removes a batch of demo content.
 *   yf_demo_imported()             true when demo content is installed.
 * Hooks:
 *   action yf_demo_imported ( $mode )  after an import finished.
 *   action yf_demo_removed            after the demo content was removed.
 *   filter yf_demo_catalog ( $catalog ) the catalogue before it is imported.
 *   filter yf_section_settings (used): the home stack shows the demo texts in the visitor's language.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_DEMO_DIR', __DIR__ . '/' );

require YF_DEMO_DIR . 'helpers.php';
require YF_DEMO_DIR . 'home.php';

if ( is_admin() ) {
	require YF_DEMO_DIR . 'import-shop.php';
	require YF_DEMO_DIR . 'import-site.php';
	require YF_DEMO_DIR . 'import-marketing.php';
	require YF_DEMO_DIR . 'remove.php';
	require YF_DEMO_DIR . 'steps.php';
	require YF_DEMO_DIR . 'admin.php';
}
