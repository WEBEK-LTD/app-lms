<?php
/**
 * Flora Admin › App.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Where things stand: who sees the section and why, the /app address, its QR.
 *
 * @param array $f Field.
 */
function yf_app_admin_status( $f ) {
	unset( $f );
	$names = yf_app_stores();
	$say   = static function ( array $stores ) use ( $names ) {
		return implode( yf_list_sep(), array_intersect_key( $names, array_flip( $stores ) ) );
	};
	$open  = array_keys( yf_app_links() );
	$soon  = yf_app_soon();
	$url   = yf_app_url( yf_default_lang() );
	$see   = '<br><a class="yl-btn" style="margin-block-start:12px;height:34px;font-size:13px" href="' . esc_url( $url ) . '" target="_blank" rel="noopener">' . yf_ui_icon( 'external-link', 15 ) . esc_html__( 'See the app section', 'yalla-flora' ) . '</a>';
	if ( ! $open && ! $soon ) {
		echo '<div class="yl-alert" style="margin:0">' . yf_ui_icon( 'info', 17 ) . '<span>' . esc_html__( 'Visitors see nothing about the app yet. You see the app section on the home page, with a note that says so. Add a store address below, or mark a store as coming soon, and everyone sees it.', 'yalla-flora' ) . $see . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
		return;
	}
	if ( ! $open ) {
		/* translators: %s: list of stores */
		echo '<div class="yl-alert" style="margin:0">' . yf_ui_icon( 'info', 17 ) . '<span>' . esc_html( sprintf( __( 'Visitors see the app section with “Coming soon” for: %s. The names become buttons, with the QR code and the /app link for phones, once you add a store address below.', 'yalla-flora' ), $say( $soon ) ) ) . $see . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
		return;
	}
	echo '<div style="display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap">';
	echo '<div style="inline-size:132px;flex:0 0 auto;background:#fff;padding:6px;border-radius:8px">' . yf_app_qr_svg( $url, array( 'label' => __( 'QR code of the /app link', 'yalla-flora' ), 'class' => 'yf-app-admin-qr', 'fg' => '#1c1418' ) ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	echo '<div style="flex:1;min-inline-size:220px">';
	/* translators: %s: list of stores */
	echo '<p style="margin-top:0">' . esc_html( sprintf( __( 'In: %s. The app section and the /app link are on.', 'yalla-flora' ), $say( $open ) ) );
	if ( $soon ) {
		/* translators: %s: list of stores */
		echo ' ' . esc_html( sprintf( __( 'Coming soon: %s.', 'yalla-flora' ), $say( $soon ) ) );
	}
	echo '</p><p>' . esc_html__( 'Smart link (phones go to their store, computers see the app page):', 'yalla-flora' ) . '</p><ul style="margin:0;padding:0;list-style:none">';
	foreach ( yf_langs() as $code => $l ) {
		$u = yf_app_url( $code );
		echo '<li><a class="mono" dir="ltr" href="' . esc_url( $u ) . '" target="_blank" rel="noopener">' . esc_html( $u ) . '</a></li>';
	}
	echo '</ul><p>' . esc_html__( 'The QR code opens the link in the language of the page it is printed on. Use the one here for flyers and cards.', 'yalla-flora' ) . '</p></div></div>';
}

/**
 * Registers the view.
 */
function yf_app_admin_view() {
	$icons = array( '' => __( 'No icon', 'yalla-flora' ) );
	foreach ( array_keys( yf_icons() ) as $k ) {
		if ( 0 !== strpos( $k, 'social-' ) && 0 !== strpos( $k, 'f-' ) ) {
			$icons[ $k ] = $k;
		}
	}
	$badges = array();
	foreach ( array( 'ios' => __( 'App Store badge', 'yalla-flora' ), 'android' => __( 'Google Play badge', 'yalla-flora' ), 'appgallery' => __( 'AppGallery badge', 'yalla-flora' ) ) as $store => $label ) {
		foreach ( yf_langs() as $code => $l ) {
			$badges[] = array(
				'key'   => 'app.badge_' . $store . ( yf_default_lang() === $code ? '' : '@' . $code ),
				'type'  => 'image',
				/* translators: 1: badge name, 2: language name */
				'label' => sprintf( __( '%1$s (%2$s)', 'yalla-flora' ), $label, $l['native'] ),
				'if'    => 'appgallery' === $store ? 'app.appgallery' : '',
			);
		}
	}
	$on_site = array(
		array(
			'type'   => 'html',
			'key'    => '',
			'label'  => __( 'Status', 'yalla-flora' ),
			'render' => 'yf_app_admin_status',
		),
	);
	if ( in_array( yf_template(), array( 'herbier', 'ruban' ), true ) ) { // Atelier and Majorelle switch it in the home page's own list.
		$on_site[] = array(
			'key'   => 'app.home',
			'type'  => 'toggle',
			'label' => __( 'Show the app section on the home page', 'yalla-flora' ),
			'desc'  => __( 'Switched off, it stays on the /app page and on the pages where you placed it.', 'yalla-flora' ),
		);
	}
	yf_admin_view(
		'app',
		array(
			'title' => __( 'App', 'yalla-flora' ),
			'icon'  => 'smartphone',
			'group' => 'marketing',
			'order' => 29,
			'intro' => __( 'Your phone app on the site: store buttons, a QR code, the /app link that sends each phone to its store, and a banner on phones.', 'yalla-flora' ),
			'tabs'  => array(
				'stores' => array(
					'title'    => __( 'Stores', 'yalla-flora' ),
					'icon'     => 'smartphone',
					'sections' => array(
						array(
							'title'  => __( 'On the site', 'yalla-flora' ),
							'fields' => $on_site,
						),
						array(
							'title'  => __( 'The app', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'         => 'app.name',
									'label'       => __( 'App name', 'yalla-flora' ),
									'placeholder' => (string) get_bloginfo( 'name' ),
									'desc'        => __( 'Empty: the site’s name.', 'yalla-flora' ),
								),
								array(
									'key'   => 'app.icon',
									'type'  => 'image',
									'label' => __( 'App icon', 'yalla-flora' ),
									'desc'  => __( 'Square, at least 180 × 180 pixels.', 'yalla-flora' ),
								),
							),
						),
						array(
							'title'  => __( 'Store links', 'yalla-flora' ),
							'desc'   => __( 'Copy each address from your app’s page in the store.', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'         => 'app.ios_url',
									'type'        => 'url',
									'label'       => __( 'App Store address', 'yalla-flora' ),
									'placeholder' => 'https://apps.apple.com/app/id…',
									'mono'        => true,
								),
								array(
									'key'         => 'app.ios_id',
									'label'       => __( 'App Store ID', 'yalla-flora' ),
									'desc'        => __( 'The digits after “id” in the App Store address. Needed for Safari’s banner on iPhone; it also makes the App Store address when that is empty.', 'yalla-flora' ),
									'placeholder' => '1234567890',
									'mono'        => true,
								),
								array(
									'key'         => 'app.android_url',
									'type'        => 'url',
									'label'       => __( 'Google Play address', 'yalla-flora' ),
									'placeholder' => 'https://play.google.com/store/apps/details?id=…',
									'mono'        => true,
								),
								array(
									'key'   => 'app.appgallery',
									'type'  => 'toggle',
									'label' => 'Huawei AppGallery',
									'desc'  => __( 'Off: the site shows the App Store and Google Play only. Switch it on if your app is in Huawei’s store too; its address and badge fields then appear.', 'yalla-flora' ),
								),
								array(
									'key'         => 'app.appgallery_url',
									'type'        => 'url',
									'if'          => 'app.appgallery',
									'label'       => __( 'AppGallery address', 'yalla-flora' ),
									'desc'        => __( 'Huawei phones go there; without it they go to Google Play.', 'yalla-flora' ),
									'placeholder' => 'https://appgallery.huawei.com/app/…',
									'mono'        => true,
								),
							),
						),
						array(
							'title'  => __( 'Coming soon', 'yalla-flora' ),
							'desc'   => __( 'No address yet? Mark the stores your app is on its way to: visitors see the app section with “Coming soon” on their names, and nothing to press. A store with an address above always shows as open.', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'   => 'app.soon_ios',
									'type'  => 'toggle',
									'label' => __( 'Coming soon on the App Store', 'yalla-flora' ),
								),
								array(
									'key'   => 'app.soon_android',
									'type'  => 'toggle',
									'label' => __( 'Coming soon on Google Play', 'yalla-flora' ),
								),
							),
						),
					),
				),
				'page'   => array(
					'title'    => __( 'Section', 'yalla-flora' ),
					'icon'     => 'layers',
					'sections' => array(
						array(
							'title'  => __( 'Perks', 'yalla-flora' ),
							'desc'   => __( 'What the app does for your customers, in your words.', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'       => 'app.perks',
									'type'      => 'rows',
									'label'     => __( 'Perks', 'yalla-flora' ),
									'add_label' => __( 'Add a perk', 'yalla-flora' ),
									'cols'      => array(
										array(
											'key'     => 'icon',
											'label'   => __( 'Icon', 'yalla-flora' ),
											'type'    => 'select',
											'options' => $icons,
										),
										array(
											'key'   => 'title',
											'label' => __( 'Title', 'yalla-flora' ),
											'type'  => 'i18n',
										),
										array(
											'key'   => 'text',
											'label' => __( 'Text', 'yalla-flora' ),
											'type'  => 'i18n',
										),
									),
								),
							),
						),
						array(
							'title'  => __( 'Screenshots', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'   => 'app.shots',
									'type'  => 'gallery',
									'label' => __( 'Phone screenshots', 'yalla-flora' ),
									'desc'  => __( 'Portrait screenshots of the app, in the order to show them. Fill in each image’s alternative text in the media library.', 'yalla-flora' ),
								),
							),
						),
						array(
							'title'  => __( 'Rating and downloads', 'yalla-flora' ),
							'desc'   => __( 'Optional, typed by you and shown as you type it, for example “4.8 on the App Store”. Keep it true and up to date: nothing is read from the stores.', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'   => 'app.rating_text',
									'type'  => 'i18n',
									'label' => __( 'Rating text', 'yalla-flora' ),
								),
								array(
									'key'   => 'app.downloads_text',
									'type'  => 'i18n',
									'label' => __( 'Downloads text', 'yalla-flora' ),
								),
							),
						),
					),
				),
				'badges' => array(
					'title'    => __( 'Store badges', 'yalla-flora' ),
					'icon'     => 'image',
					'sections' => array(
						array(
							'title'  => __( 'Official badges (optional)', 'yalla-flora' ),
							'desc'   => __( 'Without badges, each store button carries the store’s own logo, in your colours. To use the official badges, download them from Apple’s and Google’s marketing pages in each language, accepting their terms, and upload them here unchanged. A language without its own badge uses the main language’s.', 'yalla-flora' ),
							'fields' => $badges,
						),
					),
				),
				'banner' => array(
					'title'    => __( 'Phone banner', 'yalla-flora' ),
					'icon'     => 'bell',
					'sections' => array(
						array(
							'title'  => __( 'Banner on phones', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'   => 'app.banner',
									'type'  => 'toggle',
									'label' => __( 'Suggest the app on phones', 'yalla-flora' ),
									'desc'  => __( 'iPhone: Safari’s own banner, when the App Store ID is set. Android: a small bar the visitor can close, shown after the first screen or from the second page, and kept away for 30 days once closed. Never on the basket or checkout.', 'yalla-flora' ),
								),
							),
						),
					),
				),
			),
		)
	);
}
add_action( 'yf_admin_views', 'yf_app_admin_view' );
