<?php
/**
 * Herbier — the third template of Yalla Flora (docs/HERBIER.md).
 *
 * The shop as a living herbarium and a precise instrument: every product is
 * a specimen plate with its catalogue number, stems and the colours taken
 * from its own photograph. Herbier draws the same content as Majorelle
 * (demo/catalog-full.json, demo/majorelle/) with its own renderers.
 *
 * Everything here is inert unless Herbier is the active template
 * (yf_hb_active()). The template switch itself is shared: Herbier registers
 * itself on the "yf_templates" filter and reads the choice through
 * yf_template() when the shared switch exists, or through the
 * "design.template" setting otherwise.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_HB_DIR', __DIR__ . '/' );
define( 'YF_HB_PARTS', 'herbier/' );

require YF_HB_DIR . 'switch.php';
require YF_HB_DIR . 'helpers.php';
require YF_HB_DIR . 'specimen.php';
require YF_HB_DIR . 'spectrum.php';
require YF_HB_DIR . 'upgrade.php';
require YF_HB_DIR . 'greenhouse.php';
require YF_HB_DIR . 'clock.php';
require YF_HB_DIR . 'routing.php';
require YF_HB_DIR . 'assets.php';
require YF_HB_DIR . 'layout.php';
require YF_HB_DIR . 'shop.php';
require YF_HB_DIR . 'sections.php';
require YF_HB_DIR . 'app.php'; // The app section (module app) as the Greenhouse draws it.
require YF_HB_DIR . 'woocommerce.php';
require YF_HB_DIR . 'editors.php';

if ( is_admin() ) {
	require YF_HB_DIR . 'admin.php';
	require YF_HB_DIR . 'demo.php';
}
