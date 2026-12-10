<?php
/**
 * Module "majorelle": the second template of Yalla Flora (docs/MAJORELLE.md).
 *
 * A maison de fleurs in Marrakech: bone paper and deep ink, Majorelle blue
 * as a rare signature, Bodoni Moda and Instrument Sans (Aref Ruqaa and IBM
 * Plex Sans Arabic in Arabic), editorial grids, arches and thin zellige
 * lines. Chosen in Flora Admin › Design › Template.
 *
 * While it is active:
 *   - template-parts/majorelle/<path>.php replaces template-parts/<path>.php
 *     (yf_part() goes through the `yf_part_slug` filter);
 *   - template-parts/majorelle/templates/<file>.php replaces a theme template
 *     (front-page.php, page.php, single.php…);
 *   - template-parts/majorelle/woocommerce/<path>.php replaces a WooCommerce
 *     template (wc_get_template, wc_get_template_part and the page templates);
 *   - assets/majorelle/ adds its tokens, fonts, styles (one file per page type)
 *     and scripts on top of the base styles, so every module's markup
 *     (checkout, sign-in, popups…) takes the Majorelle look.
 *
 * Pages hold their sections in the post meta `_yf_mj_sections` (the section
 * list of docs/MAJORELLE.md, every text a language map). The same section
 * types are Yalla Editor and Elementor widgets ("flora-mj-<type>").
 *
 * Public API:
 *   yf_mj_active()                 is Majorelle the template of this request?
 *   yf_mj_t( $v )                  text of a language map (or a plain string).
 *   yf_mj_link( $ref )             address of a link reference (page:about, cat:roses, wc:shop…).
 *   yf_mj_image_id( $ref )         attachment of an image reference (product:slug, banner:name, cat:slug, id, media array).
 *   yf_mj_section( $section )      echoes one section.
 *   yf_mj_sections( $list )        echoes a list of sections.
 *   yf_mj_page_sections( $id )     the sections stored on a page.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_MJ_DIR', __DIR__ . '/' );

require YF_MJ_DIR . 'core.php';
require YF_MJ_DIR . 'links.php';
require YF_MJ_DIR . 'assets.php';
require YF_MJ_DIR . 'menus.php';
require YF_MJ_DIR . 'stage.php';
require YF_MJ_DIR . 'home.php';
require YF_MJ_DIR . 'sections.php';
require YF_MJ_DIR . 'rest.php';
require YF_MJ_DIR . 'shop.php';
require YF_MJ_DIR . 'product.php';
require YF_MJ_DIR . 'forms.php';

if ( is_admin() ) {
	require YF_MJ_DIR . 'admin.php';
	require YF_MJ_DIR . 'demo.php';
}
