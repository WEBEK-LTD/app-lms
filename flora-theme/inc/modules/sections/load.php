<?php
/**
 * Module "sections": the page sections the home page and landing pages are
 * built from. One registry (yf_register_section()) describes each section's
 * controls once; adapters turn that schema into Yalla Editor widgets
 * (group "flora", names "flora-<id>") and Elementor widgets (category
 * "Flower shop"), with the same keys and defaults, so a page moves between
 * builders. Every section draws template-parts/sections/<id>.php.
 *
 * Public API:
 *   yf_register_section( $id, $def )      add a section (on `yf_sections_register`).
 *   yf_sections()                         every section definition.
 *   yf_section( $id, $settings, $ctx )    echoes a section (defaults merged).
 *   yf_get_section( $id, $settings, $ctx ) the same, returned.
 *   yf_sections_home()                    echoes the home sections (Flora Admin › Pages).
 *   yf_sections_home_needed( $post_id )   true when the home page has no builder content.
 *
 * Hooks:
 *   action yf_sections_register           register sections here.
 *   filter yf_section_settings            ( $settings, $id, $ctx ) before drawing.
 *   filter yf_seo_faq_items               the FAQ sections add their questions (see faq.php).
 *   action yf_seo_faq_printed             fire it when the SEO module printed the FAQPage schema.
 *   action yf_home_sections               echoes the home sections (for front-page.php).
 *   action yf_newsletter_subscribe        ( $email, $lang, $source ) from the fallback form.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_sections_dir = YF_DIR . 'inc/modules/sections/';
require $yf_sections_dir . 'registry.php';
require $yf_sections_dir . 'helpers.php';
require $yf_sections_dir . 'art.php';
require $yf_sections_dir . 'data.php';
require $yf_sections_dir . 'faq.php';
require $yf_sections_dir . 'forms.php';
require $yf_sections_dir . 'defs.php';
require $yf_sections_dir . 'assets.php';
require $yf_sections_dir . 'yalla.php';
require $yf_sections_dir . 'elementor.php';
require $yf_sections_dir . 'home.php';
require $yf_sections_dir . 'admin.php';
unset( $yf_sections_dir );
