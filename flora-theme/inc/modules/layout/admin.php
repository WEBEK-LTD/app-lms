<?php
/**
 * Flora Admin screens: Design (30), Header (32), Footer (34, with the
 * newsletter subscribers).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the three views.
 */
function yf_layout_admin_views() {
	$pairs = array();
	foreach ( yf_layout_font_pairs() as $k => $p ) {
		$pairs[ $k ] = $p['label'];
	}

	yf_admin_view(
		'design',
		array(
			'title' => __( 'Design', 'yalla-flora' ),
			'icon'  => 'palette',
			'group' => 'site',
			'order' => 30,
			'intro' => __( 'The colours, type and shapes of the whole shop. The atelier palette is already balanced: change a colour only to match your brand.', 'yalla-flora' ),
			'tabs'  => array(
				'template' => array(
					'title'    => __( 'Template', 'yalla-flora' ),
					'icon'     => 'layers',
					'sections' => array(
						array(
							'title'  => __( 'Template', 'yalla-flora' ),
							'desc'   => __( 'Atelier: warm paper, garden rose and arched frames. Majorelle: a light stage where every product stands as a cut-out, with glass, giant type and motion. Herbier: a sunlit greenhouse whose sky follows the hour, with every product in one colour bloom. Ruban: lilac mist and one apricot satin ribbon that ties every page together, starting from who the flowers are for. Your products, pages and settings stay the same when you switch.', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'     => 'design.template',
									'type'    => 'seg',
									'label'   => __( 'Template', 'yalla-flora' ),
									'options' => function_exists( 'yf_templates' ) ? wp_list_pluck( yf_templates(), 'label' ) : array( 'atelier' => __( 'Atelier', 'yalla-flora' ) ),
								),
							),
						),
					),
				),
				'colours' => array(
					'title'    => __( 'Colours', 'yalla-flora' ),
					'icon'     => 'palette',
					'sections' => array(
						array(
							'title'  => __( 'Palette', 'yalla-flora' ),
							'desc'   => __( 'Hover tones, hairlines and softer text are worked out from these.', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'design.rose', 'type' => 'color', 'label' => __( 'Primary — garden rose', 'yalla-flora' ), 'desc' => __( 'The one main button of each page, links, prices on sale.', 'yalla-flora' ) ),
								array( 'key' => 'design.moss', 'type' => 'color', 'label' => __( 'Secondary — stem green', 'yalla-flora' ), 'desc' => __( 'Secondary bands and quiet actions.', 'yalla-flora' ) ),
								array( 'key' => 'design.pollen', 'type' => 'color', 'label' => __( 'Accent — pollen gold', 'yalla-flora' ), 'desc' => __( 'Tiny doses: stars, wax seals, one underline.', 'yalla-flora' ) ),
								array( 'key' => 'design.paper', 'type' => 'color', 'label' => __( 'Paper', 'yalla-flora' ), 'desc' => __( 'Page background. Keep it warm and light.', 'yalla-flora' ) ),
								array( 'key' => 'design.ink', 'type' => 'color', 'label' => __( 'Ink', 'yalla-flora' ), 'desc' => __( 'Text. Never pure black.', 'yalla-flora' ) ),
								array( 'key' => 'design.wine', 'type' => 'color', 'label' => __( 'Dark band', 'yalla-flora' ), 'desc' => __( 'Footer and dark sections.', 'yalla-flora' ) ),
								array( 'key' => 'design.blush', 'type' => 'color', 'label' => __( 'Soft band', 'yalla-flora' ), 'desc' => __( 'Newsletter and gentle highlights.', 'yalla-flora' ) ),
							),
						),
					),
				),
				'type'    => array(
					'title'    => __( 'Type', 'yalla-flora' ),
					'icon'     => 'type',
					'sections' => array(
						array(
							'title'  => __( 'Fonts', 'yalla-flora' ),
							'desc'   => __( 'Every font is stored on your site: nothing is loaded from Google. Arabic pages use Amiri and IBM Plex Sans Arabic.', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'     => 'design.fonts',
									'type'    => 'select',
									'label'   => __( 'Font pair', 'yalla-flora' ),
									'options' => $pairs,
								),
							),
						),
					),
				),
				'shape'   => array(
					'title'    => __( 'Shapes and motion', 'yalla-flora' ),
					'icon'     => 'sliders-horizontal',
					'sections' => array(
						array(
							'title'  => __( 'Shapes', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'     => 'design.radius',
									'type'    => 'seg',
									'label'   => __( 'Corners', 'yalla-flora' ),
									'desc'    => __( 'Arched frames stay arched.', 'yalla-flora' ),
									'options' => array(
										'soft'  => __( 'Soft', 'yalla-flora' ),
										'sharp' => __( 'Sharp', 'yalla-flora' ),
									),
								),
								array(
									'key'     => 'design.buttons',
									'type'    => 'seg',
									'label'   => __( 'Buttons', 'yalla-flora' ),
									'options' => array(
										'pill'    => __( 'Pill', 'yalla-flora' ),
										'rounded' => __( 'Rounded', 'yalla-flora' ),
										'square'  => __( 'Square', 'yalla-flora' ),
									),
								),
								array(
									'key'     => 'design.card_ratio',
									'type'    => 'seg',
									'label'   => __( 'Product photos', 'yalla-flora' ),
									'desc'    => __( 'Shape of the photos in product grids.', 'yalla-flora' ),
									'options' => array(
										'4-5' => __( 'Portrait 4:5', 'yalla-flora' ),
										'3-4' => __( 'Tall 3:4', 'yalla-flora' ),
										'1-1' => __( 'Square', 'yalla-flora' ),
									),
								),
								array( 'key' => 'design.wrap', 'type' => 'number', 'label' => __( 'Page width', 'yalla-flora' ), 'unit' => 'px', 'min' => 960, 'max' => 1760, 'step' => 10 ),
							),
						),
						array(
							'title'  => __( 'Texture and motion', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'design.grain', 'type' => 'toggle', 'label' => __( 'Paper grain', 'yalla-flora' ), 'desc' => __( 'A barely visible paper texture on the coloured bands.', 'yalla-flora' ) ),
								array( 'key' => 'design.motion', 'type' => 'toggle', 'label' => __( 'Gentle motion', 'yalla-flora' ), 'desc' => __( 'Photos rise softly into view, seals turn slowly. Always off for visitors who ask their device for less motion.', 'yalla-flora' ) ),
							),
						),
					),
				),
				'css'     => array(
					'title'    => __( 'Custom CSS', 'yalla-flora' ),
					'icon'     => 'text-cursor-input',
					'sections' => array(
						array(
							'title'  => __( 'Custom CSS', 'yalla-flora' ),
							'desc'   => __( 'Added after the theme’s styles on every page.', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'design.css', 'type' => 'code', 'label' => __( 'CSS', 'yalla-flora' ), 'rows' => 14 ),
							),
						),
					),
				),
			),
		)
	);

	$layouts = yf_layout_header_layouts();
	yf_admin_view(
		'header',
		array(
			'title' => __( 'Header', 'yalla-flora' ),
			'icon'  => 'layout-dashboard',
			'group' => 'site',
			'order' => 32,
			'intro' => __( 'The top of every page: logo, menu, the tools (search, account, wishlist, basket) and the announcement bar.', 'yalla-flora' ),
			'tabs'  => array(
				'layout'  => array(
					'title'    => __( 'Layout', 'yalla-flora' ),
					'icon'     => 'layout-dashboard',
					'sections' => array(
						array(
							'title'  => __( 'Layout', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'     => 'header.layout',
									'type'    => 'seg',
									'label'   => __( 'Header layout', 'yalla-flora' ),
									'desc'    => __( 'Atelier: logo, centred menu, tools. Maison: logo in the middle, menu split on both sides. Boutique: logo, search bar and tools, menu on a row below. Minimal: logo and a menu button.', 'yalla-flora' ),
									'options' => $layouts,
									'wide'    => true,
								),
								array( 'key' => 'header.logo', 'type' => 'image', 'label' => __( 'Logo', 'yalla-flora' ), 'desc' => __( 'Without a logo, the shop name is set as a wordmark. The light logo for photos is in General › Shop details.', 'yalla-flora' ) ),
								array( 'key' => 'header.logo_width', 'type' => 'number', 'label' => __( 'Logo width', 'yalla-flora' ), 'unit' => 'px', 'min' => 60, 'max' => 360 ),
								array( 'key' => 'header.logo_width_m', 'type' => 'number', 'label' => __( 'Logo width on phones', 'yalla-flora' ), 'unit' => 'px', 'min' => 50, 'max' => 260 ),
								array( 'key' => 'header.height', 'type' => 'number', 'label' => __( 'Height', 'yalla-flora' ), 'unit' => 'px', 'min' => 56, 'max' => 140 ),
							),
						),
						array(
							'title'  => __( 'Behaviour', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'header.sticky', 'type' => 'toggle', 'label' => __( 'Stay at the top when scrolling', 'yalla-flora' ) ),
								array( 'key' => 'header.shrink', 'type' => 'toggle', 'label' => __( 'Shrink when scrolling', 'yalla-flora' ) ),
								array( 'key' => 'header.height_stuck', 'type' => 'number', 'label' => __( 'Height when shrunk', 'yalla-flora' ), 'unit' => 'px', 'min' => 48, 'max' => 120 ),
								array( 'key' => 'header.transparent', 'type' => 'toggle', 'label' => __( 'Transparent over the home page photo', 'yalla-flora' ), 'desc' => __( 'For a home page that starts with a full-width photo (hero). Uses the light logo.', 'yalla-flora' ) ),
								array( 'key' => 'header.drawer_contact', 'type' => 'toggle', 'label' => __( 'Contact details in the phone menu', 'yalla-flora' ) ),
							),
						),
					),
				),
				'topbar'  => array(
					'title'    => __( 'Announcement bar', 'yalla-flora' ),
					'icon'     => 'megaphone',
					'sections' => array(
						array(
							'title'  => __( 'Announcements', 'yalla-flora' ),
							'desc'   => __( 'Short lines that take turns above the header. Write them like a florist talks: “Order before 3 pm, delivered today”.', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'header.topbar', 'type' => 'toggle', 'label' => __( 'Show the bar', 'yalla-flora' ) ),
								array(
									'key'       => 'header.announcements',
									'type'      => 'rows',
									'label'     => __( 'Messages', 'yalla-flora' ),
									'add_label' => __( 'Add a message', 'yalla-flora' ),
									'cols'      => array(
										array( 'key' => 'on', 'label' => __( 'On', 'yalla-flora' ), 'type' => 'toggle', 'default' => '1' ),
										array( 'key' => 'text', 'label' => __( 'Text', 'yalla-flora' ), 'type' => 'i18n' ),
										array( 'key' => 'link', 'label' => __( 'Link (optional)', 'yalla-flora' ), 'type' => 'url' ),
									),
								),
								array( 'key' => 'header.topbar_interval', 'type' => 'number', 'label' => __( 'Seconds per message', 'yalla-flora' ), 'min' => 3, 'max' => 30, 'unit' => 's' ),
								array( 'key' => 'header.topbar_dismiss', 'type' => 'toggle', 'label' => __( 'Visitors can close it', 'yalla-flora' ), 'desc' => __( 'It comes back when you change the messages.', 'yalla-flora' ) ),
								array( 'key' => 'header.topbar_menu', 'type' => 'toggle', 'label' => __( 'Show the “Top bar menu”', 'yalla-flora' ) ),
								array(
									'key'     => 'header.switchers',
									'type'    => 'seg',
									'label'   => __( 'Language and currency', 'yalla-flora' ),
									'options' => array(
										'topbar' => __( 'In the bar', 'yalla-flora' ),
										'tools'  => __( 'With the tools', 'yalla-flora' ),
									),
								),
								array(
									'key'     => 'header.promise',
									'type'    => 'seg',
									'label'   => __( 'Delivery promise', 'yalla-flora' ),
									'desc'    => __( '“Order within 2 h 10 min for delivery today”, from your delivery settings.', 'yalla-flora' ),
									'options' => array(
										'strip'  => __( 'Strip under the header', 'yalla-flora' ),
										'topbar' => __( 'In the bar', 'yalla-flora' ),
										'off'    => __( 'Hidden', 'yalla-flora' ),
									),
								),
							),
						),
					),
				),
				'tools'   => array(
					'title'    => __( 'Tools', 'yalla-flora' ),
					'icon'     => 'shopping-bag',
					'sections' => array(
						array(
							'title'  => __( 'Header tools', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'header.search', 'type' => 'toggle', 'label' => __( 'Search', 'yalla-flora' ), 'desc' => __( 'Opens a search with live bouquet suggestions.', 'yalla-flora' ) ),
								array( 'key' => 'header.account', 'type' => 'toggle', 'label' => __( 'Account', 'yalla-flora' ) ),
								array( 'key' => 'header.wishlist', 'type' => 'toggle', 'label' => __( 'Wishlist', 'yalla-flora' ) ),
								array( 'key' => 'header.wishlist_page', 'type' => 'page', 'label' => __( 'Wishlist page', 'yalla-flora' ), 'desc' => __( 'Only needed if the wishlist has its own page.', 'yalla-flora' ) ),
								array( 'key' => 'header.cart', 'type' => 'toggle', 'label' => __( 'Basket', 'yalla-flora' ) ),
								array( 'key' => 'header.lang', 'type' => 'toggle', 'label' => __( 'Language switcher', 'yalla-flora' ) ),
								array( 'key' => 'header.currency', 'type' => 'toggle', 'label' => __( 'Currency switcher', 'yalla-flora' ) ),
								array( 'key' => 'header.whatsapp', 'type' => 'toggle', 'label' => __( 'WhatsApp button', 'yalla-flora' ), 'desc' => __( 'Uses the WhatsApp number in General.', 'yalla-flora' ) ),
							),
						),
					),
				),
				'colours' => array(
					'title'    => __( 'Colours', 'yalla-flora' ),
					'icon'     => 'palette',
					'sections' => array(
						array(
							'title'  => __( 'Colours', 'yalla-flora' ),
							'desc'   => __( 'Leave empty to follow the Design palette.', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'header.bg', 'type' => 'color', 'label' => __( 'Header background', 'yalla-flora' ) ),
								array( 'key' => 'header.fg', 'type' => 'color', 'label' => __( 'Header text', 'yalla-flora' ) ),
								array( 'key' => 'header.nav_bg', 'type' => 'color', 'label' => __( 'Menu row background (Boutique)', 'yalla-flora' ) ),
								array( 'key' => 'header.topbar_bg', 'type' => 'color', 'label' => __( 'Announcement bar background', 'yalla-flora' ) ),
								array( 'key' => 'header.topbar_fg', 'type' => 'color', 'label' => __( 'Announcement bar text', 'yalla-flora' ) ),
							),
						),
					),
				),
			),
		)
	);

	$col_types = yf_layout_footer_col_types();
	yf_admin_view(
		'footer',
		array(
			'title' => __( 'Footer', 'yalla-flora' ),
			'icon'  => 'rectangle',
			'group' => 'site',
			'order' => 34,
			'intro' => __( 'The bottom of every page: the newsletter, your links and details, payment marks and the WhatsApp button.', 'yalla-flora' ),
			'tabs'  => array(
				'layout'      => array(
					'title'    => __( 'Layout', 'yalla-flora' ),
					'icon'     => 'layout-dashboard',
					'sections' => array(
						array(
							'title'  => __( 'Layout', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'     => 'footer.layout',
									'type'    => 'seg',
									'label'   => __( 'Footer layout', 'yalla-flora' ),
									'desc'    => __( 'Columns: your details and links in columns. Editorial: the shop name set very large, columns above it. Minimal: one centred line.', 'yalla-flora' ),
									'options' => yf_layout_footer_layouts(),
									'wide'    => true,
								),
								array( 'key' => 'footer.wordmark', 'type' => 'i18n', 'label' => __( 'Large wordmark (Editorial)', 'yalla-flora' ), 'desc' => __( 'Empty uses the shop name. Put a word in {braces} to set it in italic.', 'yalla-flora' ) ),
								array( 'key' => 'footer.about', 'type' => 'i18n_area', 'label' => __( 'About the shop', 'yalla-flora' ), 'rows' => 3 ),
							),
						),
						array(
							'title'  => __( 'Columns', 'yalla-flora' ),
							'desc'   => __( 'Shown after the logo and the text above. Widget areas are filled in Appearance › Widgets.', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'       => 'footer.columns',
									'type'      => 'rows',
									'label'     => __( 'Columns', 'yalla-flora' ),
									'add_label' => __( 'Add a column', 'yalla-flora' ),
									'cols'      => array(
										array( 'key' => 'type', 'label' => __( 'Shows', 'yalla-flora' ), 'type' => 'select', 'options' => $col_types ),
										array( 'key' => 'title', 'label' => __( 'Title', 'yalla-flora' ), 'type' => 'i18n' ),
										array( 'key' => 'menu', 'label' => __( 'Menu', 'yalla-flora' ), 'type' => 'select', 'options' => yf_layout_menu_choices() ),
										array( 'key' => 'text', 'label' => __( 'Text', 'yalla-flora' ), 'type' => 'i18n' ),
									),
								),
								array( 'key' => 'footer.cities', 'type' => 'i18n_area', 'label' => __( 'Delivery cities', 'yalla-flora' ), 'desc' => __( 'One per line. Your delivery zones are used instead when they list cities.', 'yalla-flora' ), 'rows' => 5 ),
								array( 'key' => 'footer.hours', 'type' => 'i18n_area', 'label' => __( 'Opening hours', 'yalla-flora' ), 'desc' => __( 'One line per day or group of days; two spaces between the days and the hours.', 'yalla-flora' ), 'rows' => 4, 'placeholder' => 'Monday – Saturday  9:00 – 20:00' ),
							),
						),
						array(
							'title'  => __( 'Colours', 'yalla-flora' ),
							'desc'   => __( 'Leave empty for the dark band of the Design palette.', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'footer.bg', 'type' => 'color', 'label' => __( 'Background', 'yalla-flora' ) ),
								array( 'key' => 'footer.fg', 'type' => 'color', 'label' => __( 'Text', 'yalla-flora' ) ),
							),
						),
					),
				),
				'bottom'      => array(
					'title'    => __( 'Bottom row', 'yalla-flora' ),
					'icon'     => 'horizontal-rule',
					'sections' => array(
						array(
							'title'  => __( 'Bottom row', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'footer.social', 'type' => 'toggle', 'label' => __( 'Social links', 'yalla-flora' ), 'desc' => __( 'The addresses are in General › Social links.', 'yalla-flora' ) ),
								array(
									'key'     => 'footer.payments_from',
									'type'    => 'select',
									'label'   => __( 'Ways to pay shown', 'yalla-flora' ),
									'desc'    => __( 'From WooCommerce: a card gateway such as Stripe shows the Visa and Mastercard marks. Cash on delivery is never shown in the footer.', 'yalla-flora' ),
									'options' => array(
										'shop'   => __( 'What WooCommerce takes', 'yalla-flora' ),
										'manual' => __( 'The marks ticked below', 'yalla-flora' ),
									),
								),
								array(
									'key'     => 'footer.payments',
									'type'    => 'multi',
									'label'   => __( 'Payment marks', 'yalla-flora' ),
									'desc'    => __( 'Shown when “The marks ticked below” is chosen, or when WooCommerce is not active.', 'yalla-flora' ),
									'options' => array(
										'visa'       => 'Visa',
										'mastercard' => 'Mastercard',
										'apple-pay'  => 'Apple Pay',
									),
								),
								array( 'key' => 'footer.legal', 'type' => 'toggle', 'label' => __( 'Legal links', 'yalla-flora' ), 'desc' => __( 'The menu in the “Legal links” location.', 'yalla-flora' ) ),
								array( 'key' => 'footer.copyright', 'type' => 'i18n', 'label' => __( 'Copyright', 'yalla-flora' ), 'desc' => __( '{year} and {site} are replaced.', 'yalla-flora' ) ),
								array( 'key' => 'footer.top', 'type' => 'toggle', 'label' => __( 'Back-to-top button', 'yalla-flora' ) ),
							),
						),
					),
				),
				'newsletter'  => array(
					'title'    => __( 'Newsletter', 'yalla-flora' ),
					'icon'     => 'mail',
					'sections' => array(
						array(
							'title'  => __( 'Newsletter band', 'yalla-flora' ),
							'desc'   => __( 'Addresses are kept in your site with the visitor’s consent. Sections and popups can show the same form.', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'footer.newsletter', 'type' => 'toggle', 'label' => __( 'Show above the footer', 'yalla-flora' ) ),
								array( 'key' => 'footer.nl_title', 'type' => 'i18n', 'label' => __( 'Title', 'yalla-flora' ), 'desc' => __( 'Put one word in {braces} to set it in italic.', 'yalla-flora' ) ),
								array( 'key' => 'footer.nl_text', 'type' => 'i18n_area', 'label' => __( 'Text', 'yalla-flora' ), 'rows' => 3 ),
								array( 'key' => 'footer.nl_double', 'type' => 'toggle', 'label' => __( 'Ask to confirm by email (double opt-in)', 'yalla-flora' ), 'desc' => __( 'Recommended: only confirmed addresses become active.', 'yalla-flora' ) ),
							),
						),
					),
				),
				'whatsapp'    => array(
					'title'    => __( 'WhatsApp button', 'yalla-flora' ),
					'icon'     => 'message-circle',
					'sections' => array(
						array(
							'title'  => __( 'Floating WhatsApp button', 'yalla-flora' ),
							'desc'   => __( 'Uses the WhatsApp number in General › Shop details.', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'footer.wa', 'type' => 'toggle', 'label' => __( 'Show the button', 'yalla-flora' ) ),
								array(
									'key'     => 'footer.wa_pos',
									'type'    => 'seg',
									'label'   => __( 'Corner', 'yalla-flora' ),
									'options' => array(
										'start' => __( 'Start', 'yalla-flora' ),
										'end'   => __( 'End', 'yalla-flora' ),
									),
								),
								array( 'key' => 'footer.wa_msg', 'type' => 'i18n', 'label' => __( 'First message', 'yalla-flora' ), 'desc' => __( 'Written for the visitor in the chat, ready to send.', 'yalla-flora' ) ),
							),
						),
					),
				),
				'subscribers' => array(
					'title'  => __( 'Subscribers', 'yalla-flora' ),
					'icon'   => 'users',
					'render' => 'yf_layout_admin_subscribers',
				),
			),
		)
	);
}
add_action( 'yf_admin_views', 'yf_layout_admin_views' );

/**
 * The subscribers list.
 */
function yf_layout_admin_subscribers() {
	global $wpdb;
	yf_layout_nl_maybe_install();
	$table  = yf_layout_nl_table();
	$labels = array(
		'active'       => __( 'Active', 'yalla-flora' ),
		'pending'      => __( 'Waiting for confirmation', 'yalla-flora' ),
		'unsubscribed' => __( 'Unsubscribed', 'yalla-flora' ),
	);
	$counts = array_fill_keys( array_keys( $labels ), 0 );
	foreach ( (array) $wpdb->get_results( "SELECT status, COUNT(*) AS n FROM {$table} GROUP BY status" ) as $r ) { // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery
		$counts[ $r->status ] = (int) $r->n;
	}
	?>
	<div class="yl-tile yl-card">
		<h2 class="yl-h2"><?php esc_html_e( 'Newsletter subscribers', 'yalla-flora' ); ?></h2>
		<p class="yl-mut">
			<?php
			foreach ( $labels as $k => $l ) {
				echo '<span class="yf-pill" style="margin-inline-end:8px">' . esc_html( $l ) . ': <b>' . esc_html( number_format_i18n( $counts[ $k ] ) ) . '</b></span>';
			}
			?>
		</p>
		<p><?php esc_html_e( 'Everyone who signs up in the footer, a section or a popup joins your contacts. Search, sort into lists, export and delete them there, and write to them from Email campaigns.', 'yalla-flora' ); ?></p>
		<p style="margin-block-end:0"><a class="yl-btn pri" href="<?php echo esc_url( yf_admin_url( 'campaigns', array( 'tab' => 'people' ) ) ); ?>"><?php yf_ui_e_icon( 'users', 16 ); ?><?php esc_html_e( 'Open the contacts', 'yalla-flora' ); ?></a></p>
	</div>
	<?php
}
