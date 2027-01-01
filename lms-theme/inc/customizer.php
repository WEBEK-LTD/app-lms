<?php
/**
 * Customizer: style, colours, front page sections and copy, footer and contact.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Sanitizes a checkbox.
 *
 * @param mixed $v Value.
 * @return bool
 */
function yalla_theme_sanitize_bool( $v ) {
	return (bool) $v;
}

/**
 * Sanitizes a select against the control's choices.
 *
 * @param string               $v       Value.
 * @param WP_Customize_Setting $setting Setting.
 * @return string
 */
function yalla_theme_sanitize_choice( $v, $setting ) {
	$control = $setting->manager->get_control( $setting->id );
	$choices = $control && isset( $control->choices ) ? $control->choices : array();
	return array_key_exists( $v, $choices ) ? $v : $setting->default;
}

/**
 * Sanitizes a colour that may be empty.
 *
 * @param string $v Value.
 * @return string
 */
function yalla_theme_sanitize_color( $v ) {
	$v = (string) $v;
	return '' === $v ? '' : (string) sanitize_hex_color( $v );
}

/**
 * Sanitizes a positive decimal number that may be empty (exchange rate).
 *
 * @param mixed $v Value.
 * @return string
 */
function yalla_theme_sanitize_decimal( $v ) {
	$v = str_replace( ',', '.', trim( (string) $v ) );
	return is_numeric( $v ) && (float) $v > 0 ? (string) (float) $v : '';
}

/**
 * Social networks the footer can link to: key => name.
 *
 * @return array<string,string>
 */
function yalla_theme_social_networks() {
	return array(
		'facebook'  => 'Facebook',
		'instagram' => 'Instagram',
		'youtube'   => 'YouTube',
		'tiktok'    => 'TikTok',
		'x'         => 'X',
		'linkedin'  => 'LinkedIn',
		'telegram'  => 'Telegram',
	);
}

/**
 * Registers Customizer settings.
 *
 * @param WP_Customize_Manager $wp Manager.
 */
function yalla_theme_customize( $wp ) {
	require_once YALLA_THEME_DIR . 'inc/class-yalla-theme-checks-control.php';
	$synced = __( 'Also in Yalla LMS › Settings › Theme & Store.', 'yalla' );
	$wp->add_panel(
		'yalla',
		array(
			'title'    => __( 'Yalla theme', 'yalla' ),
			'priority' => 30,
		)
	);

	$add = function ( $id, $section, $label, $type = 'text', $fallback = '', $extra = array() ) use ( $wp ) {
		$sanitize = 'sanitize_text_field';
		if ( 'checkbox' === $type ) {
			$sanitize = 'yalla_theme_sanitize_bool';
		} elseif ( 'select' === $type || 'radio' === $type ) {
			$sanitize = 'yalla_theme_sanitize_choice';
		} elseif ( 'url' === $type ) {
			$sanitize = 'esc_url_raw';
		} elseif ( 'textarea' === $type ) {
			$sanitize = 'sanitize_textarea_field';
		} elseif ( 'number' === $type || 'media' === $type || 'dropdown-pages' === $type ) {
			$sanitize = 'absint';
		} elseif ( 'color' === $type ) {
			$sanitize = 'yalla_theme_sanitize_color';
		} elseif ( 'decimal' === $type ) {
			$sanitize = 'yalla_theme_sanitize_decimal';
			$type     = 'text';
		} elseif ( 'checks' === $type ) {
			$sanitize = 'yalla_theme_sanitize_list';
		}
		$wp->add_setting(
			'yalla_' . $id,
			array(
				'default'           => $fallback,
				'sanitize_callback' => $sanitize,
				'transport'         => 'refresh',
			)
		);
		$args = array_merge(
			array(
				'label'   => $label,
				'section' => 'yalla_' . $section,
			),
			$extra
		);
		if ( 'color' === $type ) {
			$wp->add_control( new WP_Customize_Color_Control( $wp, 'yalla_' . $id, $args ) );
		} elseif ( 'checks' === $type ) {
			$wp->add_control( new Yalla_Theme_Checks_Control( $wp, 'yalla_' . $id, $args ) );
		} elseif ( 'media' === $type ) {
			$args['mime_type'] = 'image';
			$wp->add_control( new WP_Customize_Media_Control( $wp, 'yalla_' . $id, $args ) );
		} else {
			$args['type'] = $type;
			$wp->add_control( 'yalla_' . $id, $args );
		}
	};

	/* Style and colours */
	$wp->add_section(
		'yalla_style',
		array(
			'title'       => __( 'Style and colours', 'yalla' ),
			'panel'       => 'yalla',
			'description' => __( 'Empty fields follow the Yalla LMS design settings (brand colour, light or dark, fonts, corners), then the style’s own defaults.', 'yalla' ),
		)
	);
	$add(
		'style',
		'style',
		__( 'Style', 'yalla' ),
		'radio',
		'academy',
		array(
			'choices' => array(
				'academy'       => __( 'Academy: light editorial, dark rounded panels', 'yalla' ),
				'noir'          => __( 'Noir: cinematic, full-bleed and dark-first', 'yalla' ),
				'yalla-academy' => __( 'Yalla Academy: navy and red, rounded panels, with its own header, pages, shop and checkout (settings under Yalla Academy)', 'yalla' ),
				'fluent'        => __( 'Fluent: white and cobalt blue, for language schools, with its own front page, placement test and levels (settings under Fluent)', 'yalla' ),
			),
		)
	);
	$add(
		'mode',
		'style',
		__( 'Colour mode', 'yalla' ),
		'select',
		'',
		array(
			'choices' => array(
				''      => __( 'Follow Yalla LMS (Default theme)', 'yalla' ),
				'light' => __( 'Light', 'yalla' ),
				'dark'  => __( 'Dark', 'yalla' ),
				'auto'  => __( 'Auto (follows the device)', 'yalla' ),
			),
		)
	);
	$add( 'mode_toggle', 'style', __( 'Let visitors switch light and dark', 'yalla' ), 'checkbox', true );
	$add( 'brand', 'style', __( 'Brand colour (buttons and highlights)', 'yalla' ), 'color', '' );
	$add( 'panel', 'style', __( 'Academy panel colour (header and footer panels)', 'yalla' ), 'color', '' );
	$fonts = array( '' => __( 'Follow Yalla LMS', 'yalla' ) );
	foreach ( array( 'Schibsted Grotesk', 'Plus Jakarta Sans', 'Hanken Grotesk', 'Alexandria', 'Readex Pro' ) as $f ) {
		$fonts[ $f ] = $f;
	}
	$add( 'font_latin', 'style', __( 'Latin font', 'yalla' ), 'select', '', array( 'choices' => $fonts ) );
	$ar = array( '' => __( 'Follow Yalla LMS', 'yalla' ) );
	foreach ( array( 'IBM Plex Sans Arabic', 'Alexandria', 'Noto Kufi Arabic', 'Readex Pro' ) as $f ) {
		$ar[ $f ] = $f;
	}
	$add( 'font_arabic', 'style', __( 'Arabic font', 'yalla' ), 'select', '', array( 'choices' => $ar ) );
	$add(
		'corners',
		'style',
		__( 'Corners', 'yalla' ),
		'select',
		'',
		array(
			'choices' => array(
				''      => __( 'Follow Yalla LMS', 'yalla' ),
				'Sharp' => __( 'Sharp', 'yalla' ),
				'Soft'  => __( 'Soft', 'yalla' ),
				'Round' => __( 'Round', 'yalla' ),
			),
		)
	);
	$add( 'google_fonts', 'style', __( 'Load fonts from Google Fonts', 'yalla' ), 'checkbox', true, array( 'description' => __( 'Off uses the visitor’s system fonts.', 'yalla' ) ) );
	$add(
		'header',
		'style',
		__( 'Header style', 'yalla' ),
		'radio',
		'floating',
		array(
			'description' => $synced,
			'choices'     => array(
				'floating' => __( 'Floating: an inset bar with rounded corners', 'yalla' ),
				'solid'    => __( 'Solid: a full-width bar', 'yalla' ),
				'overlay'  => __( 'Over the hero: on the front page hero, solid once the page scrolls', 'yalla' ),
			),
		)
	);
	$add( 'sticky', 'style', __( 'Sticky header', 'yalla' ), 'checkbox', true, array( 'description' => $synced ) );
	$add( 'lang_switch', 'style', __( 'Language switcher in the header', 'yalla' ), 'checkbox', true, array( 'description' => __( 'Shown with two or more site languages (Languages below), or with WPML, Polylang or TranslatePress.', 'yalla' ) . ' ' . $synced ) );
	$add( 'crumbs', 'style', __( 'Show breadcrumbs', 'yalla' ), 'checkbox', true );
	$add( 'logo_text', 'style', __( 'Show the site name next to the logo image', 'yalla' ), 'checkbox', false );
	$add( 'paths', 'style', __( 'Enable learning paths', 'yalla' ), 'checkbox', true );

	/* Front page */
	$wp->add_section(
		'yalla_home',
		array(
			'title'       => __( 'Front page sections', 'yalla' ),
			'panel'       => 'yalla',
			'description' => __( 'Turn sections on or off and set their order (lower numbers first). Sections without content (no paths, products or posts yet) hide themselves.', 'yalla' ) . ' ' . __( 'Yalla LMS › Settings › Theme & Store has the same list to drag into order.', 'yalla' ),
		)
	);
	$add(
		'home_mode',
		'home',
		__( 'A static front page shows', 'yalla' ),
		'select',
		'sections',
		array(
			'choices' => array(
				'sections' => __( 'The theme sections', 'yalla' ),
				'content'  => __( 'The page content (block editor or Elementor)', 'yalla' ),
			),
		)
	);
	$add( 'why_image', 'home', __( '“Why us” image (Academy)', 'yalla' ), 'media', 0, array( 'description' => __( 'Empty uses a popular course’s image.', 'yalla' ) ) );
	$i = 0;
	foreach ( yalla_theme_home_registry() as $key => $label ) {
		++$i;
		/* translators: %s: section name */
		$add( 'home_' . $key, 'home', sprintf( __( 'Show: %s', 'yalla' ), $label ), 'checkbox', ! in_array( $key, yalla_theme_home_off(), true ) );
		$add(
			'home_' . $key . '_order',
			'home',
			/* translators: %s: section name */
			sprintf( __( 'Order: %s', 'yalla' ), $label ),
			'number',
			$i,
			array(
				'input_attrs' => array(
					'min' => 1,
					'max' => 20,
				),
			)
		);
	}

	/* Hero */
	$wp->add_section(
		'yalla_hero',
		array(
			'title'       => __( 'Front page hero', 'yalla' ),
			'panel'       => 'yalla',
			'description' => __( 'Wrap words in {braces} to give them the accent colour. Numbers come from your courses unless you type your own.', 'yalla' ),
		)
	);
	$d = yalla_theme_copy_defaults();
	$add( 'hero_chip_tag', 'hero', __( 'Announcement tag', 'yalla' ), 'text', $d['hero_chip_tag'] );
	$add( 'hero_chip', 'hero', __( 'Announcement', 'yalla' ), 'text', $d['hero_chip'] );
	$add( 'hero_title', 'hero', __( 'Headline', 'yalla' ), 'text', $d['hero_title'] );
	$add( 'hero_lead', 'hero', __( 'Intro', 'yalla' ), 'textarea', $d['hero_lead'] );
	$add( 'hero_btn1', 'hero', __( 'First button', 'yalla' ), 'text', $d['hero_btn1'] );
	$add( 'hero_btn1_url', 'hero', __( 'First button link (empty: course catalogue)', 'yalla' ), 'url', '' );
	$add( 'hero_btn2', 'hero', __( 'Second button', 'yalla' ), 'text', $d['hero_btn2'] );
	$add( 'hero_btn2_url', 'hero', __( 'Second button link (empty: free lessons page)', 'yalla' ), 'url', '' );
	$add( 'hero_image', 'hero', __( 'Hero image', 'yalla' ), 'media', 0, array( 'description' => __( 'Empty uses the most popular course’s image, or a plain tone.', 'yalla' ) ) );
	for ( $s = 1; $s <= 4; $s++ ) {
		/* translators: %d: number position */
		$add( 'stat' . $s . '_value', 'hero', sprintf( __( 'Number %d (empty: automatic)', 'yalla' ), $s ), 'text', '' );
		/* translators: %d: number position */
		$add( 'stat' . $s . '_label', 'hero', sprintf( __( 'Number %d label', 'yalla' ), $s ), 'text', '' );
	}

	/* Section headings */
	$wp->add_section(
		'yalla_copy',
		array(
			'title'       => __( 'Section headings', 'yalla' ),
			'panel'       => 'yalla',
			'description' => __( 'Wrap the second half of a heading in {braces} for the softer colour.', 'yalla' ),
		)
	);
	$sections = yalla_theme_home_registry();
	$parts    = array(
		'eyebrow' => __( 'small heading', 'yalla' ),
		'title'   => __( 'headline', 'yalla' ),
		'lead'    => __( 'intro', 'yalla' ),
	);
	foreach ( $d as $key => $value ) {
		if ( 0 === strpos( $key, 'hero_' ) || 0 === strpos( $key, 'cta_' ) || 'footer_about' === $key ) {
			continue;
		}
		$at      = strrpos( $key, '_' );
		$section = substr( $key, 0, $at );
		$part    = substr( $key, $at + 1 );
		$label   = sprintf(
			/* translators: 1: front page section, 2: which text (headline, intro ...) */
			__( '%1$s: %2$s', 'yalla' ),
			isset( $sections[ $section ] ) ? $sections[ $section ] : $section,
			isset( $parts[ $part ] ) ? $parts[ $part ] : $part
		);
		$add( $key, 'copy', $label, 'lead' === $part ? 'textarea' : 'text', $value );
	}
	$add( 'courses_lead', 'copy', __( 'Course catalogue: intro', 'yalla' ), 'textarea', __( 'Self-paced lessons, live classes and exams with certificates you can verify.', 'yalla' ) );
	$add( 'about_title', 'copy', __( 'About page: headline (empty: the page title)', 'yalla' ), 'text', '' );
	$add( 'contact_title', 'copy', __( 'Contact page: headline', 'yalla' ), 'text', __( 'We’re here to {help.}', 'yalla' ) );
	$add( 'faq_page', 'copy', __( 'Home questions come from this page (Details blocks)', 'yalla' ), 'dropdown-pages', 0 );

	/* Footer */
	$wp->add_section(
		'yalla_footer',
		array(
			'title' => __( 'Footer', 'yalla' ),
			'panel' => 'yalla',
		)
	);
	$add( 'footer_about', 'footer', __( 'About text', 'yalla' ), 'textarea', $d['footer_about'] );
	$add( 'cta_show', 'footer', __( 'Show the call to action (Academy)', 'yalla' ), 'checkbox', true );
	$add( 'cta_title', 'footer', __( 'Call to action headline', 'yalla' ), 'text', $d['cta_title'] );
	$add( 'cta_btn1', 'footer', __( 'First button', 'yalla' ), 'text', $d['cta_btn1'] );
	$add( 'cta_btn2', 'footer', __( 'Second button', 'yalla' ), 'text', $d['cta_btn2'] );
	$add( 'cta_btn2_url', 'footer', __( 'Second button link (empty: contact page)', 'yalla' ), 'url', '' );
	$add( 'app_ios', 'footer', __( 'App Store link', 'yalla' ), 'url', '' );
	$add( 'app_android', 'footer', __( 'Google Play link', 'yalla' ), 'url', '' );
	$add( 'newsletter_shortcode', 'footer', __( 'Newsletter form shortcode (from your email plugin)', 'yalla' ), 'text', '' );
	$add( 'newsletter_action', 'footer', __( 'Or: newsletter form address (receives “email”)', 'yalla' ), 'url', '' );
	$add( 'copyright', 'footer', __( 'Copyright line (empty: © year and site name)', 'yalla' ), 'text', '' );
	$add( 'footer_contact', 'footer', __( 'Show WhatsApp, phone and email in the footer', 'yalla' ), 'checkbox', true, array( 'description' => __( 'From Contact details.', 'yalla' ) ) );
	foreach ( yalla_theme_social_networks() as $net => $name ) {
		/* translators: %s: social network */
		$add( 'social_' . $net, 'footer', sprintf( __( '%s link', 'yalla' ), $name ), 'url', '' );
	}

	/* Shop and prices */
	$wp->add_section(
		'yalla_shop',
		array(
			'title' => __( 'Shop and prices', 'yalla' ),
			'panel' => 'yalla',
		)
	);
	if ( class_exists( 'WooCommerce' ) ) {
		$add( 'woo', 'shop', __( 'Use the Yalla look for the shop, product, cart, checkout and My Account pages', 'yalla' ), 'checkbox', true, array( 'description' => __( 'Off uses WooCommerce’s own templates.', 'yalla' ) . ' ' . $synced ) );
		$add( 'one_cart', 'shop', __( 'Courses and products in one cart', 'yalla' ), 'checkbox', true, array( 'description' => __( 'Off: a course and a physical product are checked out separately; the shopper chooses which comes first and the rest waits in the cart.', 'yalla' ) ) );
		$add( 'offers', 'shop', __( '“Better together” offers', 'yalla' ), 'checkbox', true, array( 'description' => __( 'Items bought together, with a discount you set on each product (Product data › Better together).', 'yalla' ) ) );
		$add(
			'minicart',
			'shop',
			__( 'Mini cart', 'yalla' ),
			'select',
			'drawer',
			array(
				'choices' => array(
					'drawer'   => __( 'Side drawer', 'yalla' ),
					'dropdown' => __( 'Dropdown', 'yalla' ),
					'page'     => __( 'Cart page only', 'yalla' ),
				),
			)
		);
		$add(
			'checkout_fields',
			'shop',
			__( 'Checkout fields', 'yalla' ),
			'checks',
			'name,email,phone,country,address,city',
			array(
				'description' => __( 'Billing fields asked for, on the classic and the block checkout. Carts with physical products always ask for the name and the full address. Phone and Company are WooCommerce’s own settings and change there too.', 'yalla' ),
				'choices'     => array(
					'name'     => __( 'Name', 'yalla' ),
					'email'    => __( 'Email', 'yalla' ),
					'phone'    => __( 'Phone', 'yalla' ),
					'country'  => __( 'Country', 'yalla' ),
					'address'  => __( 'Address', 'yalla' ),
					'city'     => __( 'City', 'yalla' ),
					'postcode' => __( 'Postcode', 'yalla' ),
					'company'  => __( 'Company', 'yalla' ),
				),
			)
		);
		$add( 'cod_physical', 'shop', __( 'Cash on delivery for physical products', 'yalla' ), 'checkbox', true, array( 'description' => __( 'Cash on delivery shows only for carts with physical products. Off: WooCommerce’s own Cash on delivery settings decide.', 'yalla' ) ) );
	}
	$add( 'second_on', 'shop', __( 'Show a second currency beside prices', 'yalla' ), 'checkbox', yalla_theme_second_on(), array( 'description' => $synced ) );
	$add( 'second_currency', 'shop', __( 'Second currency shown beside prices', 'yalla' ), 'text', '', array( 'description' => __( 'Its symbol, for example US$. Empty: off.', 'yalla' ) ) );
	$add( 'second_rate', 'shop', __( 'Exchange rate', 'yalla' ), 'decimal', '', array( 'description' => __( 'How much of your store currency makes 1 of the second currency.', 'yalla' ) ) );

	/* Languages */
	$wp->add_section(
		'yalla_lang',
		array(
			'title'       => __( 'Languages', 'yalla' ),
			'panel'       => 'yalla',
			'description' => __( 'With two or more languages, visitors switch the site’s language from the header; WPML, Polylang and TranslatePress take over when one of them is active.', 'yalla' ) . ' ' . $synced,
		)
	);
	$langs = array();
	foreach ( yalla_theme_language_table() as $key => $l ) {
		$langs[ $key ] = $l[1];
	}
	$add( 'languages', 'lang', __( 'Site languages', 'yalla' ), 'checks', 'en,ar', array( 'choices' => $langs ) );
	$add( 'rtl', 'lang', __( 'Arabic uses the right-to-left layout', 'yalla' ), 'checkbox', true );
	$add(
		'translation',
		'lang',
		__( 'Translation plugins', 'yalla' ),
		'checks',
		'wpml,polylang',
		array(
			'description' => __( 'Works with these plugins when they are active: their language switcher in the header, the texts above in their string translations, and a menu per language.', 'yalla' ),
			'choices'     => array(
				'wpml'           => 'WPML',
				'polylang'       => 'Polylang',
				'translatepress' => 'TranslatePress',
			),
		)
	);

	/* Page builders */
	$wp->add_section(
		'yalla_builders',
		array(
			'title' => __( 'Page builders', 'yalla' ),
			'panel' => 'yalla',
		)
	);
	$add(
		'builders',
		'builders',
		__( 'Page builders', 'yalla' ),
		'checks',
		'gutenberg,elementor,yalla',
		array(
			'description' => __( 'Block editor: the Yalla block patterns and the full-width template. Elementor: the Yalla widgets, ready-made Elementor pages and the Yalla sections in its library. Yalla Editor: the theme’s own page builder (with the theme licence). Unticked integrations are off.', 'yalla' ) . ' ' . $synced,
			'choices'     => array(
				'gutenberg' => __( 'Block editor (Gutenberg)', 'yalla' ),
				'elementor' => 'Elementor',
				'yalla'     => __( 'Yalla Editor', 'yalla' ),
			),
		)
	);

	/* Contact */
	$wp->add_section(
		'yalla_contact',
		array(
			'title'       => __( 'Contact details', 'yalla' ),
			'panel'       => 'yalla',
			'description' => __( 'Used by the Contact page template and the footer.', 'yalla' ),
		)
	);
	$add( 'whatsapp', 'contact', __( 'WhatsApp number (international format)', 'yalla' ), 'text', '' );
	$add( 'phone', 'contact', __( 'Phone', 'yalla' ), 'text', '' );
	$add( 'email', 'contact', __( 'Email', 'yalla' ), 'text', get_option( 'admin_email' ) );
	$add( 'address', 'contact', __( 'Address', 'yalla' ), 'textarea', '' );
	$add( 'map_url', 'contact', __( 'Directions link (maps)', 'yalla' ), 'url', '' );
	$add( 'hours', 'contact', __( 'Opening hours, one per line as “Days: hours”', 'yalla' ), 'textarea', '' );
	$add( 'contact_form', 'contact', __( 'Contact form shortcode (empty: the theme’s form, sent to the email above)', 'yalla' ), 'text', '' );
}
add_action( 'customize_register', 'yalla_theme_customize' );

/**
 * Keeps the hidden field of each checkbox list in step with its boxes.
 */
function yalla_theme_checks_control_script() {
	$js = '(function(){document.addEventListener("change",function(e){var box=e.target.closest&&e.target.closest("[data-yalla-checks]");if(!box||e.target.type!=="checkbox")return;var v=[];box.querySelectorAll("input[type=checkbox]").forEach(function(c){if(c.checked)v.push(c.value);});var h=box.querySelector("input[type=hidden]");h.value=v.join(",");h.dispatchEvent(new Event("change",{bubbles:true}));});})();';
	wp_print_inline_script_tag( $js );
}
add_action( 'customize_controls_print_footer_scripts', 'yalla_theme_checks_control_script' );
