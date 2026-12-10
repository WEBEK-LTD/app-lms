<?php
/**
 * Module "delivery": where the shop delivers (zones country › city › area),
 * when (same day, next day, a chosen date, time slots with capacity), how
 * much it costs (the "Flora delivery" shipping method) and the gift
 * checkout (sender, recipient, address, day and time, the card).
 *
 * The order meta it writes is shared with the Yallapp plugin
 * (wp-plugin/yallapp/includes/store/class-checkout.php), so orders placed
 * on the site show their delivery in the Yallapp apps.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_DELIVERY_DIR', __DIR__ . '/' );

require YF_DELIVERY_DIR . 'settings.php';
require YF_DELIVERY_DIR . 'zones.php';
require YF_DELIVERY_DIR . 'availability.php';
require YF_DELIVERY_DIR . 'rest.php';
require YF_DELIVERY_DIR . 'promise.php';
require YF_DELIVERY_DIR . 'admin.php';
require YF_DELIVERY_DIR . 'admin-zones.php';
// WooCommerce parts: they only hook into WooCommerce actions, so they stay inert without it.
require YF_DELIVERY_DIR . 'shipping.php';
require YF_DELIVERY_DIR . 'checkout.php';
require YF_DELIVERY_DIR . 'orders.php';
require YF_DELIVERY_DIR . 'status.php';
