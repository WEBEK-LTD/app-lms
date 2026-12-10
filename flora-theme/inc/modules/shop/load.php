<?php
/**
 * Shop module: every WooCommerce page except the checkout and the emails.
 *
 * - Product card (yf_product_card(), yf_product_grid()) and the shop grid.
 * - Shop and category pages with chip filters, a bottom sheet on phones and "Load more".
 * - Product page: gallery, swatches, Buy now, sticky bar, accordions, pairs and recently viewed.
 * - Cart page, mini cart drawer (fragments without jQuery), quick view.
 * - Wishlist without a plugin, My Account pages.
 * - Flora Admin › Shop.
 *
 * Public API (see docs/ARCHITECTURE.md › Shop): yf_product_card(), yf_product_grid(),
 * yf_mini_cart_button(), yf_wishlist_ids(), and the yf_product_*, yf_cart_*,
 * yf_mini_cart_* hooks.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_SHOP_DIR', YF_DIR . 'inc/modules/shop/' );

// Settings and the admin screen are registered even while WooCommerce is off,
// so the admin can prepare the shop before installing it.
require YF_SHOP_DIR . 'settings.php';

if ( ! yf_wc() ) {
	return;
}

require YF_SHOP_DIR . 'functions.php';
require YF_SHOP_DIR . 'setup.php';
require YF_SHOP_DIR . 'card.php';
require YF_SHOP_DIR . 'archive.php';
require YF_SHOP_DIR . 'single.php';
require YF_SHOP_DIR . 'cart.php';
require YF_SHOP_DIR . 'quick-view.php';
require YF_SHOP_DIR . 'wishlist.php';
require YF_SHOP_DIR . 'account.php';

if ( is_admin() ) {
	require YF_SHOP_DIR . 'product-admin.php';
}
