<?php
/**
 * The shop's phone app: Flora Admin › App, the /app smart link (phones go
 * to their store, desktops see the app section and its QR code), the smart
 * banner on phones and the "app" section. Nothing shows until the shop sets
 * at least one store link.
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
