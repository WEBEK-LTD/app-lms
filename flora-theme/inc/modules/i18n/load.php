<?php
/**
 * Module i18n: the shop in English, French and Arabic without a plugin.
 *
 * - Addresses: the main language has no prefix, the others live under
 *   /fr/… and /ar/… (or ?lang=fr with plain permalinks). The language is read
 *   from the address while the theme loads, before WordPress parses the
 *   request, and the locale is switched so every text domain speaks it.
 * - Content: translations are stored on the same post/term (meta
 *   _yf_tr_<lang>_*), so WooCommerce stock and prices stay one.
 * - WooCommerce: order language (_yf_lang), customer emails in that
 *   language, translated item names for the customer.
 * - Flora Admin › Languages: settings, translation overview, string overrides.
 *
 * Public API (see docs/ARCHITECTURE.md): yf_url(), yf_lang_urls(),
 * yf_lang_switcher(), yf_tr_post(), yf_tr_term(), plus yf_switch_lang() /
 * yf_restore_lang() for code that writes to a customer in their language.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/** Cookie that remembers the visitor's last language. */
const YF_I18N_COOKIE = 'yf_lang';

require __DIR__ . '/router.php';
require __DIR__ . '/locale.php';
require __DIR__ . '/links.php';
require __DIR__ . '/content.php';
require __DIR__ . '/strings.php';
require __DIR__ . '/woocommerce.php';
require_once __DIR__ . '/switcher-ui.php';
require __DIR__ . '/switcher.php';

if ( is_admin() ) {
	require __DIR__ . '/editor.php';
	require __DIR__ . '/admin.php';
}

// Read the language from the address now: WordPress has not parsed the request yet.
yf_i18n_boot();
