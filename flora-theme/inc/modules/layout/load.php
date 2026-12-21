<?php
/**
 * Module "layout": the design system, the header and footer builders, the
 * global design settings (Flora Admin › Design, Header, Footer), the
 * newsletter list and the base templates.
 *
 * Public API (see docs/ARCHITECTURE.md › Layout):
 *   yf_design_css()                 Inline CSS of the Design settings.
 *   yf_seal( $text, $args )         Wax seal badge (SVG textPath).
 *   yf_stem( $args )                Hand-drawn stem divider.
 *   yf_botanical( $name, $args )    Line drawing: rose, eucalyptus, peony, olive.
 *   yf_newsletter_form( $args )     Newsletter form (sections, footer, popups).
 *   yf_store_tags( $text )          The [yf_store] and [yf_store_if] tags of a
 *                                   section text (the shop's own details).
 *   Hooks: yf_header_tools, yf_preload_images, yf_newsletter_subscribed.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_LAYOUT_DIR', YF_DIR . 'inc/modules/layout/' );

require YF_LAYOUT_DIR . 'defaults.php';
require YF_LAYOUT_DIR . 'components.php';
require YF_LAYOUT_DIR . 'store-tags.php';
require YF_LAYOUT_DIR . 'design.php';
require YF_LAYOUT_DIR . 'assets.php';
require YF_LAYOUT_DIR . 'menus.php';
require YF_LAYOUT_DIR . 'header.php';
require YF_LAYOUT_DIR . 'footer.php';
require YF_LAYOUT_DIR . 'newsletter.php';
require YF_LAYOUT_DIR . 'templates.php';
if ( is_admin() ) {
	require YF_LAYOUT_DIR . 'admin.php';
}
