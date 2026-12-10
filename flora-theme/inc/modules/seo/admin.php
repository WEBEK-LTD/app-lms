<?php
/**
 * Flora Admin › SEO: settings tabs (saved by the framework) and the screens
 * drawn by the module (redirects, 404 log, tools), in admin-screens.php.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * A notice section shown on every tab while another SEO plugin runs.
 *
 * @return array[] Sections (empty when none is active).
 */
function yf_seo_admin_notice_section() {
	$other = yf_seo_other_plugin();
	if ( '' === $other ) {
		return array();
	}
	return array(
		array(
			'fields' => array(
				array(
					'type'  => 'note',
					'label' => sprintf( /* translators: %s: plugin name */ __( '%s is active.', 'yalla-flora' ), $other ),
					'desc'  => __( 'The theme’s SEO steps aside: no titles, meta tags, structured data, sitemaps or robots rules are printed, so nothing is doubled. Redirects and the 404 log keep working. Deactivate the plugin to use these settings.', 'yalla-flora' ),
				),
			),
		),
	);
}

/**
 * Prepends the notice to a tab's sections.
 *
 * @param array $sections Sections.
 * @return array
 */
function yf_seo_with_notice( array $sections ) {
	return array_merge( yf_seo_admin_notice_section(), $sections );
}

/**
 * Public post types and taxonomies for the sitemap choices.
 *
 * @return array{0:array,1:array}
 */
function yf_seo_admin_type_options() {
	$types = array();
	foreach ( get_post_types( array( 'public' => true ), 'objects' ) as $pt ) {
		if ( in_array( $pt->name, array( 'attachment', 'elementor_library', 'e-landing-page', 'e-floating-buttons', 'yalla_template' ), true ) ) {
			continue;
		}
		$types[ $pt->name ] = $pt->labels->name;
	}
	$tax = array();
	foreach ( get_taxonomies( array( 'public' => true ), 'objects' ) as $t ) {
		if ( in_array( $t->name, array( 'post_format', 'product_shipping_class', 'product_visibility' ), true ) || 0 === strpos( $t->name, 'pa_' ) ) {
			continue;
		}
		$tax[ $t->name ] = $t->labels->name;
	}
	return array( $types, $tax );
}

/**
 * Registers the view.
 */
function yf_seo_admin_view() {
	list( $types, $taxes ) = yf_seo_admin_type_options();
	$tokens = implode( '  ', array_keys( yf_seo_token_help() ) );

	$title_fields = array();
	foreach ( yf_seo_title_types() as $k => $label ) {
		$title_fields[] = array(
			'key'         => 'seo.tpl_' . $k,
			'type'        => 'i18n',
			'label'       => $label,
			'placeholder' => '%title% %sep% %sitename%',
		);
	}

	$days = array(
		'Mo-Sa' => __( 'Monday to Saturday', 'yalla-flora' ),
		'Mo-Fr' => __( 'Monday to Friday', 'yalla-flora' ),
		'Mo-Su' => __( 'Every day', 'yalla-flora' ),
		'Sa-Su' => __( 'Weekend', 'yalla-flora' ),
		'Mo'    => __( 'Monday', 'yalla-flora' ),
		'Tu'    => __( 'Tuesday', 'yalla-flora' ),
		'We'    => __( 'Wednesday', 'yalla-flora' ),
		'Th'    => __( 'Thursday', 'yalla-flora' ),
		'Fr'    => __( 'Friday', 'yalla-flora' ),
		'Sa'    => __( 'Saturday', 'yalla-flora' ),
		'Su'    => __( 'Sunday', 'yalla-flora' ),
	);

	yf_admin_view(
		'seo',
		array(
			'title' => __( 'SEO', 'yalla-flora' ),
			'icon'  => 'scan-search',
			'group' => 'site',
			'order' => 40,
			'intro' => __( 'How the shop appears in Google, on WhatsApp and on social networks: titles, descriptions, structured data, sitemaps, redirects and an audit of every product and page in every language.', 'yalla-flora' ),
			'tabs'  => array(
				'general'  => array(
					'title'    => __( 'General', 'yalla-flora' ),
					'icon'     => 'settings',
					'sections' => yf_seo_with_notice(
						array(
							array(
								'title'  => __( 'Search appearance', 'yalla-flora' ),
								'fields' => array(
									array(
										'key'   => 'seo.enabled',
										'type'  => 'toggle',
										'label' => __( 'Theme SEO', 'yalla-flora' ),
										'desc'  => __( 'Titles, meta tags, structured data, sitemaps and robots.txt. Turn off only if you use an SEO plugin.', 'yalla-flora' ),
									),
									array(
										'key'     => 'seo.sep',
										'type'    => 'seg',
										'label'   => __( 'Title separator', 'yalla-flora' ),
										'desc'    => __( 'Between the page name and the shop name: “Garden roses – Kech Flora”.', 'yalla-flora' ),
										'options' => array(
											'–' => '–',
											'—' => '—',
											'|' => '|',
											'·' => '·',
											'•' => '•',
											'~' => '~',
										),
									),
									array(
										'key'   => 'seo.crumb_home',
										'type'  => 'i18n',
										'label' => __( 'First breadcrumb', 'yalla-flora' ),
										'placeholder' => __( 'Home', 'yalla-flora' ),
									),
									array(
										'key'   => 'seo.skip_untranslated',
										'type'  => 'toggle',
										'label' => __( 'Keep untranslated pages out of the other languages', 'yalla-flora' ),
										'desc'  => __( 'A product without a French title points search engines to its English page and stays out of the French sitemap, so Google never sees English text on a French address.', 'yalla-flora' ),
									),
								),
							),
							array(
								'title'  => __( 'Pages search engines should skip', 'yalla-flora' ),
								'desc'   => __( 'Cart, checkout, account and “page not found” are always hidden.', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.noindex_filtered', 'type' => 'toggle', 'label' => __( 'Filtered and sorted shop listings', 'yalla-flora' ), 'desc' => __( 'Price filters, sorting and colours make thousands of copies of one listing. They point to the clean listing instead.', 'yalla-flora' ) ),
									array( 'key' => 'seo.noindex_search', 'type' => 'toggle', 'label' => __( 'Search results', 'yalla-flora' ) ),
									array( 'key' => 'seo.noindex_empty_terms', 'type' => 'toggle', 'label' => __( 'Empty categories', 'yalla-flora' ) ),
									array( 'key' => 'seo.noindex_product_tag', 'type' => 'toggle', 'label' => __( 'Product tags', 'yalla-flora' ) ),
									array( 'key' => 'seo.noindex_post_tag', 'type' => 'toggle', 'label' => __( 'Journal tags', 'yalla-flora' ) ),
									array( 'key' => 'seo.noindex_author', 'type' => 'toggle', 'label' => __( 'Author pages', 'yalla-flora' ) ),
									array( 'key' => 'seo.noindex_date', 'type' => 'toggle', 'label' => __( 'Date archives', 'yalla-flora' ) ),
									array( 'key' => 'seo.noindex_paged', 'type' => 'toggle', 'label' => __( 'Page 2 and later of listings', 'yalla-flora' ), 'desc' => __( 'Usually off: later pages help Google reach every product.', 'yalla-flora' ) ),
								),
							),
							array(
								'title'  => __( 'Automation', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.auto_redirect', 'type' => 'toggle', 'label' => __( 'Redirect old addresses', 'yalla-flora' ), 'desc' => __( 'When a product, page or category changes its address (in any language), visitors and Google are sent to the new one.', 'yalla-flora' ) ),
									array( 'key' => 'seo.log_404', 'type' => 'toggle', 'label' => __( 'Log missing pages', 'yalla-flora' ), 'desc' => __( 'Counts addresses that answer “not found”, to redirect them.', 'yalla-flora' ) ),
									array( 'key' => 'seo.auto_alt', 'type' => 'toggle', 'label' => __( 'Alt text from the product name', 'yalla-flora' ), 'desc' => __( 'Images without alt text use the product’s name in the visitor’s language.', 'yalla-flora' ) ),
									array( 'key' => 'seo.attachment_redirect', 'type' => 'toggle', 'label' => __( 'Send attachment pages to their product', 'yalla-flora' ), 'desc' => __( 'WordPress makes a thin page for every image; it leads to the product or page instead.', 'yalla-flora' ) ),
								),
							),
						)
					),
				),
				'business' => array(
					'title'    => __( 'Knowledge graph', 'yalla-flora' ),
					'icon'     => 'shopping-bag',
					'sections' => yf_seo_with_notice(
						array(
							array(
								'title'  => __( 'Your shop', 'yalla-flora' ),
								'desc'   => __( 'What Google shows in the shop’s panel and in Maps. Use the same name, address and phone as your Google Business Profile.', 'yalla-flora' ),
								'fields' => array(
									array(
										'key'     => 'seo.org_type',
										'type'    => 'select',
										'label'   => __( 'Kind of business', 'yalla-flora' ),
										'options' => array(
											'Florist'       => __( 'Florist (a shop with an address)', 'yalla-flora' ),
											'Store'         => __( 'Store', 'yalla-flora' ),
											'LocalBusiness' => __( 'Local business', 'yalla-flora' ),
											'Organization'  => __( 'Online only (organization)', 'yalla-flora' ),
										),
									),
									array( 'key' => 'seo.org_name', 'type' => 'i18n', 'label' => __( 'Name', 'yalla-flora' ), 'desc' => __( 'Empty: the shop name from General.', 'yalla-flora' ) ),
									array( 'key' => 'seo.org_legal', 'type' => 'text', 'label' => __( 'Legal name', 'yalla-flora' ), 'placeholder' => 'Kech Flora SARL' ),
									array( 'key' => 'seo.org_desc', 'type' => 'i18n_area', 'label' => __( 'About the shop', 'yalla-flora' ), 'rows' => 3 ),
									array( 'key' => 'seo.org_logo', 'type' => 'image', 'label' => __( 'Logo', 'yalla-flora' ), 'desc' => __( 'Square or wide, at least 112 px. Empty: the header logo.', 'yalla-flora' ) ),
									array( 'key' => 'seo.org_image', 'type' => 'image', 'label' => __( 'Shop photo', 'yalla-flora' ), 'desc' => __( 'The shopfront or the atelier.', 'yalla-flora' ) ),
									array( 'key' => 'seo.org_founded', 'type' => 'text', 'label' => __( 'Founded', 'yalla-flora' ), 'placeholder' => '2016' ),
								),
							),
							array(
								'title'  => __( 'Address and contact', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.org_street', 'type' => 'i18n', 'label' => __( 'Street', 'yalla-flora' ), 'placeholder' => '12 Rue de la Liberté, Guéliz' ),
									array( 'key' => 'seo.org_city', 'type' => 'i18n', 'label' => __( 'City', 'yalla-flora' ), 'desc' => __( 'Also the %city% token in titles.', 'yalla-flora' ) ),
									array( 'key' => 'seo.org_region', 'type' => 'i18n', 'label' => __( 'Region', 'yalla-flora' ) ),
									array( 'key' => 'seo.org_zip', 'type' => 'text', 'label' => __( 'Postal code', 'yalla-flora' ), 'placeholder' => '40000' ),
									array( 'key' => 'seo.org_country', 'type' => 'text', 'label' => __( 'Country code', 'yalla-flora' ), 'mono' => true, 'placeholder' => 'MA' ),
									array( 'key' => 'seo.org_lat', 'type' => 'text', 'label' => __( 'Latitude', 'yalla-flora' ), 'mono' => true, 'placeholder' => '31.6295' ),
									array( 'key' => 'seo.org_lng', 'type' => 'text', 'label' => __( 'Longitude', 'yalla-flora' ), 'mono' => true, 'placeholder' => '-7.9811' ),
									array( 'key' => 'seo.org_map', 'type' => 'url', 'label' => __( 'Google Maps link', 'yalla-flora' ) ),
									array( 'key' => 'seo.org_phone', 'type' => 'text', 'label' => __( 'Phone', 'yalla-flora' ), 'desc' => __( 'Empty: the phone from General.', 'yalla-flora' ) ),
									array( 'key' => 'seo.org_email', 'type' => 'email', 'label' => __( 'Email', 'yalla-flora' ) ),
									array( 'key' => 'seo.org_price', 'type' => 'text', 'label' => __( 'Price range', 'yalla-flora' ), 'placeholder' => 'MAD 250 – 2500' ),
									array( 'key' => 'seo.org_payment', 'type' => 'text', 'label' => __( 'Payments accepted', 'yalla-flora' ), 'placeholder' => 'Cash, Credit Card' ),
								),
							),
							array(
								'title'  => __( 'Opening hours', 'yalla-flora' ),
								'fields' => array(
									array(
										'key'       => 'seo.org_hours',
										'type'      => 'rows',
										'label'     => __( 'Hours', 'yalla-flora' ),
										'add_label' => __( 'Add hours', 'yalla-flora' ),
										'cols'      => array(
											array( 'key' => 'day', 'label' => __( 'Days', 'yalla-flora' ), 'type' => 'select', 'options' => $days ),
											array( 'key' => 'opens', 'label' => __( 'Opens', 'yalla-flora' ), 'type' => 'time' ),
											array( 'key' => 'closes', 'label' => __( 'Closes', 'yalla-flora' ), 'type' => 'time' ),
										),
									),
								),
							),
							array(
								'title'  => __( 'Where you deliver', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.org_area_zones', 'type' => 'toggle', 'label' => __( 'Cities from the delivery zones', 'yalla-flora' ), 'desc' => __( 'Every city switched on in Delivery is listed as served.', 'yalla-flora' ) ),
									array( 'key' => 'seo.org_area', 'type' => 'text', 'label' => __( 'More cities', 'yalla-flora' ), 'placeholder' => 'Ourika, Amizmiz', 'desc' => __( 'Separated by commas.', 'yalla-flora' ) ),
								),
							),
						)
					),
				),
				'titles'   => array(
					'title'    => __( 'Titles & meta', 'yalla-flora' ),
					'icon'     => 'type',
					'sections' => yf_seo_with_notice(
						array(
							array(
								'fields' => array(
									array(
										'type'  => 'note',
										'label' => __( 'Tokens', 'yalla-flora' ),
										'desc'  => $tokens . '. ' . __( 'A product’s own SEO title (in its SEO box) wins over these.', 'yalla-flora' ),
									),
								),
							),
							array(
								'title'  => __( 'Titles', 'yalla-flora' ),
								'desc'   => __( 'Keep them under 60 characters, the words that matter first.', 'yalla-flora' ),
								'fields' => $title_fields,
							),
							array(
								'title'  => __( 'Descriptions', 'yalla-flora' ),
								'desc'   => __( 'Used when a page has no description of its own and no short description. Under 158 characters.', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.front_desc', 'type' => 'i18n_area', 'label' => __( 'Home page', 'yalla-flora' ), 'rows' => 2 ),
									array( 'key' => 'seo.dtpl_shop', 'type' => 'i18n_area', 'label' => __( 'Shop page', 'yalla-flora' ), 'rows' => 2 ),
									array( 'key' => 'seo.dtpl_product', 'type' => 'i18n_area', 'label' => __( 'Products', 'yalla-flora' ), 'rows' => 2 ),
									array( 'key' => 'seo.dtpl_product_cat', 'type' => 'i18n_area', 'label' => __( 'Product categories', 'yalla-flora' ), 'rows' => 2 ),
								),
							),
						)
					),
				),
				'social'   => array(
					'title'    => __( 'Social', 'yalla-flora' ),
					'icon'     => 'globe',
					'sections' => yf_seo_with_notice(
						array(
							array(
								'title'  => __( 'Sharing', 'yalla-flora' ),
								'desc'   => __( 'What WhatsApp, Facebook, Instagram, Pinterest and X show when someone shares a link.', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.og', 'type' => 'toggle', 'label' => __( 'Open Graph tags', 'yalla-flora' ) ),
									array( 'key' => 'seo.twitter', 'type' => 'toggle', 'label' => __( 'X (Twitter) cards', 'yalla-flora' ) ),
									array( 'key' => 'seo.og_image', 'type' => 'image', 'label' => __( 'Default image', 'yalla-flora' ), 'desc' => __( 'For pages without a photo. 1200 × 630.', 'yalla-flora' ) ),
									array( 'key' => 'seo.twitter_site', 'type' => 'text', 'label' => __( 'X account', 'yalla-flora' ), 'placeholder' => '@kechflora' ),
									array( 'key' => 'seo.fb_page', 'type' => 'url', 'label' => __( 'Facebook page', 'yalla-flora' ), 'desc' => __( 'Empty: the Facebook link from General › Social links.', 'yalla-flora' ) ),
									array( 'key' => 'seo.fb_app', 'type' => 'text', 'label' => __( 'Facebook app ID', 'yalla-flora' ), 'mono' => true ),
									array( 'key' => 'seo.theme_color', 'type' => 'color', 'label' => __( 'Browser colour', 'yalla-flora' ), 'desc' => __( 'The colour of the address bar on phones.', 'yalla-flora' ) ),
								),
							),
							array(
								'title'  => __( 'Profiles', 'yalla-flora' ),
								'desc'   => __( 'The links in General › Social links are listed for Google automatically. Add other profiles here (Google Business, TripAdvisor…), one per line.', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.same_as', 'type' => 'textarea', 'label' => __( 'Other profiles', 'yalla-flora' ), 'rows' => 3, 'wide' => true ),
								),
							),
						)
					),
				),
				'schema'   => array(
					'title'    => __( 'Schema', 'yalla-flora' ),
					'icon'     => 'layers',
					'sections' => yf_seo_with_notice(
						array(
							array(
								'title'  => __( 'Structured data', 'yalla-flora' ),
								'desc'   => __( 'One graph per page, in the visitor’s language, for rich results: price, stock, stars, delivery and breadcrumbs.', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.schema', 'type' => 'toggle', 'label' => __( 'Structured data', 'yalla-flora' ) ),
									array( 'key' => 'seo.schema_product', 'type' => 'toggle', 'label' => __( 'Products', 'yalla-flora' ), 'desc' => __( 'Price, currency, stock, photos, SKU and flash-sale end dates. Replaces WooCommerce’s own markup.', 'yalla-flora' ) ),
									array( 'key' => 'seo.schema_reviews', 'type' => 'toggle', 'label' => __( 'Ratings and reviews', 'yalla-flora' ) ),
									array( 'key' => 'seo.schema_breadcrumbs', 'type' => 'toggle', 'label' => __( 'Breadcrumbs', 'yalla-flora' ) ),
									array( 'key' => 'seo.schema_itemlist', 'type' => 'toggle', 'label' => __( 'Product lists on categories', 'yalla-flora' ) ),
									array( 'key' => 'seo.schema_article', 'type' => 'toggle', 'label' => __( 'Journal posts', 'yalla-flora' ) ),
									array( 'key' => 'seo.schema_faq', 'type' => 'toggle', 'label' => __( 'Questions and answers', 'yalla-flora' ), 'desc' => __( 'From the FAQ sections placed on a page.', 'yalla-flora' ) ),
									array( 'key' => 'seo.brand', 'type' => 'text', 'label' => __( 'Brand', 'yalla-flora' ), 'desc' => __( 'Empty: the shop name.', 'yalla-flora' ) ),
								),
							),
							array(
								'title'  => __( 'Delivery and returns', 'yalla-flora' ),
								'desc'   => __( 'Google shows delivery cost and time beside the price.', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.ship_schema', 'type' => 'toggle', 'label' => __( 'Delivery details', 'yalla-flora' ) ),
									array( 'key' => 'seo.ship_rate', 'type' => 'number', 'label' => __( 'Delivery price', 'yalla-flora' ), 'unit' => function_exists( 'get_woocommerce_currency' ) ? get_woocommerce_currency() : '', 'min' => 0, 'desc' => __( 'Empty: the cheapest delivery zone.', 'yalla-flora' ) ),
									array( 'key' => 'seo.ship_handling', 'type' => 'number', 'label' => __( 'Days to prepare', 'yalla-flora' ), 'min' => 0, 'max' => 10, 'step' => 1, 'unit' => __( 'days', 'yalla-flora' ) ),
									array( 'key' => 'seo.ship_transit', 'type' => 'number', 'label' => __( 'Days on the way (longest)', 'yalla-flora' ), 'min' => 0, 'max' => 10, 'step' => 1, 'unit' => __( 'days', 'yalla-flora' ), 'desc' => __( 'Same-day zones count as 0.', 'yalla-flora' ) ),
									array(
										'key'     => 'seo.return_policy',
										'type'    => 'seg',
										'label'   => __( 'Returns', 'yalla-flora' ),
										'options' => array(
											'not_permitted' => __( 'No returns (fresh flowers)', 'yalla-flora' ),
											'finite'        => __( 'Within some days', 'yalla-flora' ),
											'off'           => __( 'Don’t say', 'yalla-flora' ),
										),
									),
									array( 'key' => 'seo.return_days', 'type' => 'number', 'label' => __( 'Return window', 'yalla-flora' ), 'min' => 1, 'max' => 365, 'step' => 1, 'unit' => __( 'days', 'yalla-flora' ) ),
								),
							),
						)
					),
				),
				'sitemaps' => array(
					'title'    => __( 'Sitemaps', 'yalla-flora' ),
					'icon'     => 'list',
					'sections' => yf_seo_with_notice(
						array(
							array(
								'fields' => array(
									array(
										'type'   => 'html',
										'label'  => __( 'Your sitemaps', 'yalla-flora' ),
										'wide'   => true,
										'render' => 'yf_seo_admin_sitemap_overview',
									),
								),
							),
							array(
								'title'  => __( 'XML sitemaps', 'yalla-flora' ),
								'desc'   => __( 'One file per kind of page and language, with photos and the addresses in the other languages. Submit the index in Google Search Console once.', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.sitemap', 'type' => 'toggle', 'label' => __( 'Sitemaps', 'yalla-flora' ) ),
									array( 'key' => 'seo.sitemap_types', 'type' => 'multi', 'label' => __( 'Content', 'yalla-flora' ), 'options' => $types ),
									array( 'key' => 'seo.sitemap_tax', 'type' => 'multi', 'label' => __( 'Categories and tags', 'yalla-flora' ), 'options' => $taxes ),
									array( 'key' => 'seo.sitemap_images', 'type' => 'toggle', 'label' => __( 'Photos', 'yalla-flora' ), 'desc' => __( 'Product photos and galleries, for Google Images.', 'yalla-flora' ) ),
									array( 'key' => 'seo.sitemap_exclude', 'type' => 'text', 'label' => __( 'Leave out', 'yalla-flora' ), 'desc' => __( 'IDs of products or pages, separated by commas.', 'yalla-flora' ), 'mono' => true ),
								),
							),
							array(
								'title'  => __( 'Instant indexing', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.indexnow', 'type' => 'toggle', 'label' => __( 'IndexNow', 'yalla-flora' ), 'desc' => __( 'Tells Bing, Yandex, Seznam and Naver the moment a product is published, changed or removed. Google reads the sitemap.', 'yalla-flora' ) ),
								),
							),
						)
					),
				),
				'robots'   => array(
					'title'    => __( 'Robots', 'yalla-flora' ),
					'icon'     => 'shield',
					'sections' => yf_seo_with_notice(
						array(
							array(
								'fields' => array(
									array(
										'type'   => 'html',
										'label'  => __( 'robots.txt now', 'yalla-flora' ),
										'wide'   => true,
										'render' => 'yf_seo_admin_robots_preview',
									),
								),
							),
							array(
								'title'  => __( 'robots.txt', 'yalla-flora' ),
								'desc'   => __( 'Tells crawlers which addresses to skip. Cart, checkout, account, add-to-cart links and search results are always left out.', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.robots_filters', 'type' => 'toggle', 'label' => __( 'Skip filtered and sorted listings', 'yalla-flora' ), 'desc' => __( 'Saves Google’s time for your real pages.', 'yalla-flora' ) ),
									array( 'key' => 'seo.robots_training', 'type' => 'toggle', 'label' => __( 'Turn away AI training crawlers', 'yalla-flora' ), 'desc' => __( 'GPTBot, CCBot, Google-Extended… Search results do not change.', 'yalla-flora' ) ),
									array( 'key' => 'seo.robots_extra', 'type' => 'code', 'label' => __( 'Extra lines', 'yalla-flora' ), 'rows' => 4, 'placeholder' => 'Disallow: /private/' ),
									array( 'key' => 'seo.robots_override', 'type' => 'toggle', 'label' => __( 'Write the whole file myself', 'yalla-flora' ) ),
									array( 'key' => 'seo.robots_custom', 'type' => 'code', 'label' => __( 'Custom robots.txt', 'yalla-flora' ), 'rows' => 10 ),
								),
							),
						)
					),
				),
				'redirects' => array(
					'title'  => __( 'Redirects', 'yalla-flora' ),
					'icon'   => 'repeat',
					'render' => 'yf_seo_screen_redirects',
				),
				'notfound' => array(
					'title'  => __( '404 log', 'yalla-flora' ),
					'icon'   => 'triangle-alert',
					'render' => 'yf_seo_screen_404',
				),
				'tools'    => array(
					'title'  => __( 'Audit & tools', 'yalla-flora' ),
					'icon'   => 'clipboard-check',
					'render' => 'yf_seo_screen_tools',
				),
				'verify'   => array(
					'title'    => __( 'Verification', 'yalla-flora' ),
					'icon'     => 'shield-check',
					'sections' => yf_seo_with_notice(
						array(
							array(
								'title'  => __( 'Site verification', 'yalla-flora' ),
								'desc'   => __( 'Paste the code, or the whole meta tag, each service gives you.', 'yalla-flora' ),
								'fields' => array(
									array( 'key' => 'seo.verify_google', 'type' => 'text', 'label' => __( 'Google Search Console', 'yalla-flora' ), 'mono' => true ),
									array( 'key' => 'seo.verify_bing', 'type' => 'text', 'label' => __( 'Bing Webmaster Tools', 'yalla-flora' ), 'mono' => true ),
									array( 'key' => 'seo.verify_yandex', 'type' => 'text', 'label' => __( 'Yandex Webmaster', 'yalla-flora' ), 'mono' => true ),
									array( 'key' => 'seo.verify_pinterest', 'type' => 'text', 'label' => __( 'Pinterest', 'yalla-flora' ), 'mono' => true ),
									array( 'key' => 'seo.verify_facebook', 'type' => 'text', 'label' => __( 'Facebook domain', 'yalla-flora' ), 'mono' => true ),
									array( 'key' => 'seo.verify_baidu', 'type' => 'text', 'label' => __( 'Baidu', 'yalla-flora' ), 'mono' => true ),
								),
							),
						)
					),
				),
			),
		)
	);
}
add_action( 'yf_admin_views', 'yf_seo_admin_view' );

/**
 * Assets on the SEO view.
 *
 * @param string $view View.
 */
function yf_seo_admin_view_assets( $view ) {
	if ( 'seo' === $view ) {
		yf_seo_enqueue_admin_assets();
	}
}
add_action( 'yf_admin_assets', 'yf_seo_admin_view_assets' );

/**
 * Sitemap overview (inside the Sitemaps tab).
 */
function yf_seo_admin_sitemap_overview() {
	$index = home_url( '/sitemap_index.xml' );
	if ( ! yf_seo_on() || ! yf_opt( 'seo.sitemap', true ) ) {
		echo '<p class="yl-mut">' . esc_html__( 'Sitemaps are off.', 'yalla-flora' ) . '</p>';
		return;
	}
	$rows = array();
	foreach ( yf_seo_sitemap_types() as $type => $t ) {
		foreach ( yf_seo_langs() as $lang ) {
			$rows[] = array( $t['label'], $lang, yf_seo_sitemap_count( $type, $t['kind'], $lang ), home_url( '/sitemap-' . $type . '-' . $lang . '.xml' ) );
		}
	}
	?>
	<div class="yf-seo-sm">
		<p class="yf-seo-sm__index"><a class="yl-btn" href="<?php echo esc_url( $index ); ?>" target="_blank" rel="noopener"><?php yf_ui_e_icon( 'external-link', 15 ); ?><?php echo esc_html( $index ); ?></a>
		<?php if ( ! yf_seo_public() ) : ?>
			<span class="yf-pill b"><?php esc_html_e( 'Search engines are discouraged in Settings › Reading', 'yalla-flora' ); ?></span>
		<?php endif; ?>
		</p>
		<div class="yl-tbl-wrap"><table class="yl-tbl yl-tbl-min">
			<thead><tr><th><?php esc_html_e( 'Content', 'yalla-flora' ); ?></th><th><?php esc_html_e( 'Language', 'yalla-flora' ); ?></th><th class="r"><?php esc_html_e( 'Addresses', 'yalla-flora' ); ?></th><th></th></tr></thead>
			<tbody>
			<?php foreach ( $rows as $r ) : ?>
				<tr><td><?php echo esc_html( $r[0] ); ?></td><td><span class="yl-tag"><?php echo esc_html( strtoupper( $r[1] ) ); ?></span></td><td class="r num"><?php echo esc_html( number_format_i18n( $r[2] ) ); ?></td><td class="r"><a href="<?php echo esc_url( $r[3] ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Open', 'yalla-flora' ); ?></a></td></tr>
			<?php endforeach; ?>
			</tbody>
		</table></div>
	</div>
	<?php
}

/**
 * robots.txt preview (inside the Robots tab).
 */
function yf_seo_admin_robots_preview() {
	if ( yf_seo_robots_file_exists() ) {
		echo '<div class="yl-alert w" style="margin:0 0 10px">' . yf_ui_icon( 'triangle-alert', 17 ) . '<span>' . esc_html__( 'A robots.txt file sits in the site’s folder, so the one below is not served. Delete that file to use these settings.', 'yalla-flora' ) . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static icon.
	}
	if ( ! yf_seo_public() ) {
		echo '<div class="yl-alert w" style="margin:0 0 10px">' . yf_ui_icon( 'triangle-alert', 17 ) . '<span>' . esc_html__( 'Search engines are discouraged in Settings › Reading: robots.txt blocks everything until you change it.', 'yalla-flora' ) . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
	echo '<pre class="yf-seo-pre">' . esc_html( yf_seo_robots_text() ) . '</pre>';
	echo '<p><a href="' . esc_url( home_url( '/robots.txt' ) ) . '" target="_blank" rel="noopener">' . esc_html( home_url( '/robots.txt' ) ) . '</a></p>';
}

/**
 * Settings saved on the SEO view: refresh rewrite-dependent caches.
 *
 * @param string $view View.
 */
function yf_seo_admin_saved( $view ) {
	if ( 'seo' === $view ) {
		yf_seo_bump();
	}
}
add_action( 'yf_admin_saved', 'yf_seo_admin_saved' );
