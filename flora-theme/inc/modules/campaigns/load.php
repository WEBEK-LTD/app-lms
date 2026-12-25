<?php
/**
 * Email marketing (Flora Admin › Campaigns): emails the shop designs in its
 * own editor and sends now, later or again and again, to its members, its
 * customers, its sign-ups, its own lists or one person.
 *
 * For other modules:
 *   yf_cmp_create( $args )            A new campaign (draft); returns its id.
 *   yf_cmp_get( $id )                 A campaign.
 *   yf_cmp_people( $audience )        The people an audience reaches.
 *   yf_cmp_launch( $id, $when )       Sends or schedules it.
 *   yf_cmp_contact_save( $email, … )  Adds or updates a contact.
 *
 * Tables: {prefix}yf_campaigns, yf_campaign_people, yf_campaign_clicks,
 * yf_lists, yf_list_people, yf_email_designs. The contacts themselves are the
 * newsletter's (yf_subscribers).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_CMP_DB_VERSION = '1';

require __DIR__ . '/store.php';
require __DIR__ . '/people.php';
require __DIR__ . '/queue.php';
require __DIR__ . '/track.php';
require __DIR__ . '/unsubscribe.php';
require __DIR__ . '/coupon.php';

if ( is_admin() ) {
	yf_cmp_lib();
	require __DIR__ . '/import.php';
	require __DIR__ . '/starters.php';
	require __DIR__ . '/report.php';
	require __DIR__ . '/admin.php';
	require __DIR__ . '/admin-people.php';
	require __DIR__ . '/admin-studio.php';
	require __DIR__ . '/admin-ajax.php';
}

/**
 * Loads what draws the emails. Only the admin, a send and the address that
 * draws a countdown need it, so an ordinary page of the shop does not.
 */
function yf_cmp_lib() {
	require_once __DIR__ . '/looks.php';
	require_once __DIR__ . '/design.php';
	require_once __DIR__ . '/pictures.php';
	require_once __DIR__ . '/gif.php';
	require_once __DIR__ . '/data.php';
	require_once __DIR__ . '/render.php';
	require_once __DIR__ . '/compile.php';
}

/**
 * Defaults of the module.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_cmp_defaults( $d ) {
	return array_merge(
		$d,
		array(
			'cmp.per_hour' => 200,
			'cmp.opens'    => true,
			'cmp.clicks'   => true,
			'cmp.fonts'    => true,
			'cmp.why'      => 'You receive this email because you are a customer of {site_name} or asked for our letters.',
			'cmp.why@fr'   => 'Vous recevez cet e-mail car vous êtes client de {site_name} ou avez demandé nos lettres.',
			'cmp.why@ar'   => 'تصلك هذه الرسالة لأنك من عملاء {site_name} أو طلبت رسائلنا.',
		)
	);
}
add_filter( 'yf_defaults', 'yf_cmp_defaults' );
