<?php
/**
 * The shop's phone app: Flora Admin › App, the /app smart link (phones go
 * to their store, desktops see the app section and its QR code), the smart
 * banner on phones and the "app" section. Visitors see nothing until the shop
 * sets a store link or marks a store as coming soon; its managers see the
 * finished section meanwhile, with a note that says so.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_APP_DIR', __DIR__ . '/' );

require YF_APP_DIR . 'qr.php';
require YF_APP_DIR . 'api.php';
require YF_APP_DIR . 'route.php';
require YF_APP_DIR . 'banner.php';
require YF_APP_DIR . 'section.php';

if ( is_admin() ) {
	require YF_APP_DIR . 'admin.php';
}
