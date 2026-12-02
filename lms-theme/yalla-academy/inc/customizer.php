<?php
/**
 * Yalla Academy settings: Customizer › Yalla Academy. Every value has one
 * default here (yalla_ac_defaults()), used by the Customizer and the templates.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Default value of every Yalla Academy setting (without the yac_ prefix).
 *
 * @return array<string,mixed>
 */
function yalla_ac_defaults() {
	static $d = null;
	if ( null !== $d ) {
		return $d;
	}
	$d = array(
		// Brand.
		'brand_line1'               => __( 'YALLA', 'yalla' ),
		'brand_line2'               => __( 'ACADEMY', 'yalla' ),
		// Header.
		'login_label'               => __( 'Log in', 'yalla' ),
		'login_url'                 => '',
		'account_label'             => __( 'My Dashboard', 'yalla' ),
		'show_cart'                 => true,
		'lang_header'               => true,
		'lang_footer'               => true,
		// Prices.
		'show_second'               => true,
		'price_label'               => '',
		'charged_note'              => '',
		// Footer.
		'footer_cta_title'          => __( 'Build your app,', 'yalla' ),
		'footer_cta_highlight'      => __( 'publish it with confidence.', 'yalla' ),
		'footer_btn1_label'         => __( 'Browse the courses', 'yalla' ),
		'footer_btn1_url'           => '',
		'footer_btn2_label'         => __( 'Talk to the team', 'yalla' ),
		'footer_btn2_url'           => '',
		'footer_show_cta'           => true,
		'footer_about'              => __( 'Free courses and step-by-step guides for building, publishing and growing your app.', 'yalla' ),
		'footer_col1'               => __( 'Learn', 'yalla' ),
		'footer_col2'               => __( 'Academy', 'yalla' ),
		'footer_col3'               => __( 'Help', 'yalla' ),
		'footer_contact'            => '',
		/* translators: {year} is replaced with the current year. */
		'footer_copyright'          => __( '© {year} Yalla Academy', 'yalla' ),
		'footer_note'               => '',
		// Apps.
		'app_title'                 => __( 'GET THE APP', 'yalla' ),
		'app_ios'                   => '',
		'app_android'               => '',
		// Journal.
		'blog_kicker'               => __( 'THE JOURNAL', 'yalla' ),
		'blog_title'                => __( 'Guides and notes,', 'yalla' ),
		'blog_highlight'            => __( 'written for builders.', 'yalla' ),
		'blog_newsletter_title'     => __( 'New guides in your inbox.', 'yalla' ),
		'blog_newsletter_text'      => __( 'One guide a fortnight. No spam.', 'yalla' ),
		'blog_newsletter_shortcode' => '',
		'promo1_title'              => __( 'Build your first app', 'yalla' ),
		'promo1_text'               => __( 'From a demo to an app ready for the stores, in short lessons with screenshots.', 'yalla' ),
		'promo1_btn'                => __( 'Start the course', 'yalla' ),
		'promo1_url'                => '',
		'promo2_title'              => __( 'Publish to the stores', 'yalla' ),
		'promo2_text'               => __( 'Developer accounts, store listings and your first release, step by step.', 'yalla' ),
		'promo2_btn'                => __( 'See the courses', 'yalla' ),
		'promo2_url'                => '',
		// Checkout.
		'co_postcode'               => false,
		'co_state'                  => false,
		'co_company'                => false,
		'co_notes'                  => false,
	);
	foreach ( yalla_ac_dashboard_items_defaults() as $slug => $def ) {
		$d[ "dash_{$slug}_label" ] = $def['label'];
		$d[ "dash_{$slug}_page" ]  = 0;
		$d[ "dash_{$slug}_on" ]    = false;
	}
	return $d;
}

/**
 * Read a Yalla Academy setting, with its default.
 *
 * @param string $key     Option key without the prefix.
 * @param mixed  $fallback Default for keys without one in yalla_ac_defaults().
 * @return mixed
 */
function yalla_ac_opt( $key, $fallback = '' ) {
	$d = yalla_ac_defaults();
	return get_theme_mod( 'yac_' . $key, array_key_exists( $key, $d ) ? $d[ $key ] : $fallback );
}

/**
 * Extra student dashboard sections: each shows a WordPress page (for example
 * one holding an exam shortcode) inside the Yalla LMS dashboard.
 *
 * @return array<string,array{label:string,icon:string,slugs:string[]}>
 */
function yalla_ac_dashboard_items_defaults() {
	return array(
		'practice' => array(
			'label' => __( 'Practice exams', 'yalla' ),
			'icon'  => 'clipboard-check',
			'slugs' => array( 'practice-exams' ),
		),
		'results'  => array(
			'label' => __( 'My past results', 'yalla' ),
			'icon'  => 'chart-line',
			'slugs' => array( 'my-past-results' ),
		),
		'free'     => array(
			'label' => __( 'Free lessons', 'yalla' ),
			'icon'  => 'play',
			'slugs' => array( 'free-lessons' ),
		),
	);
}

add_action(
	'customize_register',
	function ( WP_Customize_Manager $wp ) {
		$d = yalla_ac_defaults();

		$wp->add_panel(
			'yac',
			array(
				'title'       => __( 'Yalla Academy', 'yalla' ),
				'description' => __( 'Settings of the Yalla Academy look. They apply when Yalla theme › Style is Yalla Academy (or the Yalla Academy template is in use).', 'yalla' ),
				'priority'    => 21,
			)
		);

		$add = function ( $section, $key, $label, $type = 'text', $extra = array() ) use ( $wp, $d ) {
			$sanitize = 'sanitize_text_field';
			if ( 'url' === $type ) {
				$sanitize = 'esc_url_raw';
			} elseif ( 'textarea' === $type ) {
				$sanitize = 'wp_kses_post';
			} elseif ( 'checkbox' === $type ) {
				$sanitize = 'wp_validate_boolean';
			} elseif ( 'dropdown-pages' === $type ) {
				$sanitize = 'absint';
			}
			$wp->add_setting(
				'yac_' . $key,
				array(
					'default'           => isset( $d[ $key ] ) ? $d[ $key ] : '',
					'sanitize_callback' => $sanitize,
					'transport'         => 'refresh',
				)
			);
			$wp->add_control(
				'yac_' . $key,
				array_merge(
					array(
						'label'   => $label,
						'section' => $section,
						'type'    => $type,
					),
					$extra
				)
			);
		};

		/* Brand. */
		$wp->add_section(
			'yalla_ac_brand',
			array(
				'title'       => __( 'Brand', 'yalla' ),
				'panel'       => 'yac',
				'description' => __( 'The two lines beside the crest. With a logo (Site Identity › Logo) the logo replaces the crest; leave both lines empty to show the logo alone.', 'yalla' ),
			)
		);
		$add( 'yalla_ac_brand', 'brand_line1', __( 'Wordmark line 1', 'yalla' ) );
		$add( 'yalla_ac_brand', 'brand_line2', __( 'Wordmark line 2', 'yalla' ) );

		/* Header. */
		$wp->add_section(
			'yac_header',
			array(
				'title' => __( 'Header', 'yalla' ),
				'panel' => 'yac',
			)
		);
		$add( 'yac_header', 'login_label', __( 'Log in button text', 'yalla' ) );
		$add( 'yac_header', 'login_url', __( 'Log in button link', 'yalla' ), 'text', array( 'description' => __( 'Leave empty for the sign-in page of Yalla LMS. A link that starts with / is on this site.', 'yalla' ) ) );
		$add( 'yac_header', 'account_label', __( 'Button text when signed in', 'yalla' ), 'text', array( 'description' => __( 'Shown when the account menu is off; signed-in students otherwise see their name and the account menu.', 'yalla' ) ) );
		$add( 'yac_header', 'show_cart', __( 'Show cart icon', 'yalla' ), 'checkbox' );
		$add( 'yac_header', 'lang_header', __( 'Language switcher in the header', 'yalla' ), 'checkbox', array( 'description' => __( 'Shown when the site has two languages or more (Yalla theme › Languages, Polylang or WPML).', 'yalla' ) ) );
		$add( 'yac_header', 'lang_footer', __( 'Language switcher in the footer', 'yalla' ), 'checkbox' );

		/* Prices. */
		$wp->add_section(
			'yac_pricing',
			array(
				'title'       => __( 'Prices', 'yalla' ),
				'panel'       => 'yac',
				'description' => __( 'Prices show in the store currency. The second currency line (for example "≈ US$91") uses the symbol and rate under Yalla theme › Shop and prices.', 'yalla' ),
			)
		);
		$add( 'yac_pricing', 'show_second', __( 'Show the second currency under prices', 'yalla' ), 'checkbox' );
		$add( 'yac_pricing', 'price_label', __( 'Label after the price', 'yalla' ), 'text', array( 'description' => __( 'For example the currency code. Empty for none.', 'yalla' ) ) );
		$add( 'yac_pricing', 'charged_note', __( 'Note in the enrol box, cart and checkout', 'yalla' ), 'text', array( 'description' => __( 'For example "charged in USD". Empty for none.', 'yalla' ) ) );

		/* Footer. */
		$wp->add_section(
			'yac_footer',
			array(
				'title'       => __( 'Footer', 'yalla' ),
				'panel'       => 'yac',
				'description' => __( 'Column links come from the menus "Yalla Academy footer: column 1 to 3" (Appearance › Menus). Empty links go to the course list and the contact page.', 'yalla' ),
			)
		);
		$add( 'yac_footer', 'footer_show_cta', __( 'Show the banner above the footer links', 'yalla' ), 'checkbox' );
		$add( 'yac_footer', 'footer_cta_title', __( 'Banner title', 'yalla' ) );
		$add( 'yac_footer', 'footer_cta_highlight', __( 'Banner title (blue part)', 'yalla' ) );
		$add( 'yac_footer', 'footer_btn1_label', __( 'Red button text', 'yalla' ) );
		$add( 'yac_footer', 'footer_btn1_url', __( 'Red button link', 'yalla' ) );
		$add( 'yac_footer', 'footer_btn2_label', __( 'Outline button text', 'yalla' ) );
		$add( 'yac_footer', 'footer_btn2_url', __( 'Outline button link', 'yalla' ) );
		$add( 'yac_footer', 'footer_about', __( 'Short text under the logo', 'yalla' ), 'textarea' );
		$add( 'yac_footer', 'footer_col1', __( 'Column 1 title', 'yalla' ) );
		$add( 'yac_footer', 'footer_col2', __( 'Column 2 title', 'yalla' ) );
		$add( 'yac_footer', 'footer_col3', __( 'Column 3 title', 'yalla' ) );
		$add( 'yac_footer', 'footer_contact', __( 'Contact details (one per line)', 'yalla' ), 'textarea' );
		$add( 'yac_footer', 'footer_copyright', __( 'Copyright text', 'yalla' ), 'text', array( 'description' => __( '{year} becomes the current year.', 'yalla' ) ) );
		$add( 'yac_footer', 'footer_note', __( 'Right-hand note (when there is no bottom-bar menu)', 'yalla' ) );

		/* Apps. */
		$wp->add_section(
			'yac_apps',
			array(
				'title' => __( 'Mobile app links', 'yalla' ),
				'panel' => 'yac',
			)
		);
		$add( 'yac_apps', 'app_title', __( 'Label above the badges', 'yalla' ) );
		$add( 'yac_apps', 'app_ios', __( 'App Store link', 'yalla' ), 'url' );
		$add( 'yac_apps', 'app_android', __( 'Google Play link', 'yalla' ), 'url' );

		/* Journal. */
		$wp->add_section(
			'yac_blog',
			array(
				'title' => __( 'Journal (blog)', 'yalla' ),
				'panel' => 'yac',
			)
		);
		$add( 'yac_blog', 'blog_kicker', __( 'Small label', 'yalla' ) );
		$add( 'yac_blog', 'blog_title', __( 'Title', 'yalla' ) );
		$add( 'yac_blog', 'blog_highlight', __( 'Title (blue part)', 'yalla' ) );
		$add( 'yac_blog', 'blog_newsletter_title', __( 'Newsletter title', 'yalla' ) );
		$add( 'yac_blog', 'blog_newsletter_text', __( 'Newsletter text', 'yalla' ) );
		$add( 'yac_blog', 'blog_newsletter_shortcode', __( 'Newsletter form shortcode (optional)', 'yalla' ), 'text', array( 'description' => __( 'Paste the shortcode of your email plugin form. Leave empty to hide the band.', 'yalla' ) ) );
		foreach ( array( 1, 2 ) as $n ) {
			/* translators: %d: 1 or 2 */
			$add( 'yac_blog', "promo{$n}_title", sprintf( __( 'Article sidebar promo %d: title', 'yalla' ), $n ) );
			/* translators: %d: 1 or 2 */
			$add( 'yac_blog', "promo{$n}_text", sprintf( __( 'Article sidebar promo %d: text', 'yalla' ), $n ) );
			/* translators: %d: 1 or 2 */
			$add( 'yac_blog', "promo{$n}_btn", sprintf( __( 'Article sidebar promo %d: button text', 'yalla' ), $n ) );
			/* translators: %d: 1 or 2 */
			$add( 'yac_blog', "promo{$n}_url", sprintf( __( 'Article sidebar promo %d: link', 'yalla' ), $n ), 'text', array( 'description' => __( 'Empty: the course list.', 'yalla' ) ) );
		}

		/* Student dashboard. */
		$wp->add_section(
			'yac_dashboard',
			array(
				'title'       => __( 'Student dashboard pages', 'yalla' ),
				'panel'       => 'yac',
				'description' => __( 'Extra sections in the Yalla LMS student dashboard. Each one shows the content of the WordPress page you choose (for example a page holding an exam shortcode), inside the dashboard.', 'yalla' ),
			)
		);
		foreach ( yalla_ac_dashboard_items_defaults() as $slug => $def ) {
			/* translators: %s: section name */
			$add( 'yac_dashboard', "dash_{$slug}_on", sprintf( __( 'Show "%s"', 'yalla' ), $def['label'] ), 'checkbox' );
			/* translators: %s: section name */
			$add( 'yac_dashboard', "dash_{$slug}_label", sprintf( __( '%s: menu label', 'yalla' ), $def['label'] ) );
			/* translators: %s: section name */
			$add( 'yac_dashboard', "dash_{$slug}_page", sprintf( __( '%s: content page', 'yalla' ), $def['label'] ), 'dropdown-pages' );
		}

		/* Checkout. */
		$wp->add_section(
			'yac_checkout',
			array(
				'title'       => __( 'Checkout fields', 'yalla' ),
				'panel'       => 'yac',
				'description' => __( 'Checkout asks only for first name, last name, email, phone, country, city and address. Switch a field back on here if your payment provider needs it.', 'yalla' ),
			)
		);
		$add( 'yac_checkout', 'co_postcode', __( 'Ask for postcode', 'yalla' ), 'checkbox' );
		$add( 'yac_checkout', 'co_state', __( 'Ask for state', 'yalla' ), 'checkbox' );
		$add( 'yac_checkout', 'co_company', __( 'Ask for company', 'yalla' ), 'checkbox' );
		$add( 'yac_checkout', 'co_notes', __( 'Show order notes', 'yalla' ), 'checkbox' );
	}
);
