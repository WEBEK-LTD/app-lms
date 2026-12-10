<?php
/**
 * SEO defaults (yf_settings keys "seo.*"). Visitor-facing templates carry
 * French and Arabic defaults under "key@fr" / "key@ar".
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Page types that have a title template.
 *
 * @return array<string,string> type => label.
 */
function yf_seo_title_types() {
	return array(
		'front'       => __( 'Home page', 'yalla-flora' ),
		'shop'        => __( 'Shop page', 'yalla-flora' ),
		'product'     => __( 'Products', 'yalla-flora' ),
		'product_cat' => __( 'Product categories', 'yalla-flora' ),
		'product_tag' => __( 'Product tags', 'yalla-flora' ),
		'page'        => __( 'Pages', 'yalla-flora' ),
		'post'        => __( 'Journal posts', 'yalla-flora' ),
		'term'        => __( 'Post categories and tags', 'yalla-flora' ),
		'archive'     => __( 'Other archives', 'yalla-flora' ),
		'author'      => __( 'Author pages', 'yalla-flora' ),
		'date'        => __( 'Date archives', 'yalla-flora' ),
		'search'      => __( 'Search results', 'yalla-flora' ),
		'404'         => __( 'Page not found', 'yalla-flora' ),
	);
}

/**
 * Adds the module's defaults.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_seo_defaults( $d ) {
	$t = array(
		// General.
		'seo.enabled'               => true,
		'seo.sep'                   => '–',
		'seo.skip_untranslated'     => true,
		'seo.noindex_filtered'      => true,
		'seo.noindex_search'        => true,
		'seo.noindex_date'          => true,
		'seo.noindex_author'        => true,
		'seo.noindex_post_tag'      => false,
		'seo.noindex_product_tag'   => false,
		'seo.noindex_empty_terms'   => true,
		'seo.noindex_paged'         => false,
		'seo.auto_redirect'         => true,
		'seo.log_404'               => true,
		'seo.attachment_redirect'   => true,
		'seo.auto_alt'              => true,

		// Titles (English) with French and Arabic defaults.
		'seo.tpl_front'             => '%sitename% %sep% Florist in %city%, same-day flower delivery',
		'seo.tpl_front@fr'          => '%sitename% %sep% Fleuriste à %city%, livraison de fleurs le jour même',
		'seo.tpl_front@ar'          => '%sitename% %sep% محل زهور في %city%، توصيل الورود في نفس اليوم',
		'seo.tpl_shop'              => 'Flowers to order online %page% %sep% %sitename%',
		'seo.tpl_shop@fr'           => 'Commander des fleurs en ligne %page% %sep% %sitename%',
		'seo.tpl_shop@ar'           => 'اطلب الزهور عبر الإنترنت %page% %sep% %sitename%',
		'seo.tpl_product'           => '%title% %sep% %sitename%',
		'seo.tpl_product_cat'       => '%title% %page% %sep% Flower delivery in %city%',
		'seo.tpl_product_cat@fr'    => '%title% %page% %sep% Livraison de fleurs à %city%',
		'seo.tpl_product_cat@ar'    => '%title% %page% %sep% توصيل الزهور في %city%',
		'seo.tpl_product_tag'       => '%title% %page% %sep% %sitename%',
		'seo.tpl_page'              => '%title% %sep% %sitename%',
		'seo.tpl_post'              => '%title% %sep% %sitename%',
		'seo.tpl_term'              => '%title% %page% %sep% %sitename%',
		'seo.tpl_archive'           => '%title% %page% %sep% %sitename%',
		'seo.tpl_author'            => '%title% %page% %sep% %sitename%',
		'seo.tpl_date'              => '%date% %page% %sep% %sitename%',
		'seo.tpl_search'            => 'Search: %search% %sep% %sitename%',
		'seo.tpl_search@fr'         => 'Recherche : %search% %sep% %sitename%',
		'seo.tpl_search@ar'         => 'بحث: %search% %sep% %sitename%',
		'seo.tpl_404'               => 'Page not found %sep% %sitename%',
		'seo.tpl_404@fr'            => 'Page introuvable %sep% %sitename%',
		'seo.tpl_404@ar'            => 'الصفحة غير موجودة %sep% %sitename%',

		// Descriptions used when a page has none of its own.
		'seo.front_desc'            => '',
		'seo.dtpl_product'          => '%title% – %price%. Hand-tied in our %city% atelier and delivered by our own florists.',
		'seo.dtpl_product@fr'       => '%title% – %price%. Composé à la main dans notre atelier de %city% et livré par nos fleuristes.',
		'seo.dtpl_product@ar'       => '%title% – %price%. باقة منسّقة يدويًا في مشغلنا في %city% ويوصلها فريقنا.',
		'seo.dtpl_product_cat'      => '%title%: fresh bouquets hand-tied in %city%, delivered the same day. Order online from %sitename%.',
		'seo.dtpl_product_cat@fr'   => '%title% : bouquets frais composés à %city%, livrés le jour même. Commandez en ligne chez %sitename%.',
		'seo.dtpl_product_cat@ar'   => '%title%: باقات طازجة منسّقة في %city% وتوصيل في نفس اليوم. اطلب عبر الإنترنت من %sitename%.',
		'seo.dtpl_shop'             => 'Garden roses, peonies and seasonal bouquets from our %city% atelier, delivered the same day.',
		'seo.dtpl_shop@fr'          => 'Roses de jardin, pivoines et bouquets de saison de notre atelier de %city%, livrés le jour même.',
		'seo.dtpl_shop@ar'          => 'ورود الحدائق والفاوانيا وباقات الموسم من مشغلنا في %city%، مع التوصيل في نفس اليوم.',

		// Knowledge graph.
		'seo.org_type'              => 'Florist',
		'seo.org_name'              => '',
		'seo.org_legal'             => '',
		'seo.org_logo'              => 0,
		'seo.org_image'             => 0,
		'seo.org_desc'              => '',
		'seo.org_street'            => '',
		'seo.org_city'              => 'Marrakech',
		'seo.org_city@fr'           => 'Marrakech',
		'seo.org_city@ar'           => 'مراكش',
		'seo.org_region'            => 'Marrakech-Safi',
		'seo.org_region@ar'         => 'مراكش آسفي',
		'seo.org_zip'               => '',
		'seo.org_country'           => 'MA',
		'seo.org_lat'               => '',
		'seo.org_lng'               => '',
		'seo.org_phone'             => '',
		'seo.org_email'             => '',
		'seo.org_price'             => '$$',
		'seo.org_payment'           => 'Cash, Credit Card',
		'seo.org_founded'           => '',
		'seo.org_map'               => '',
		'seo.org_hours'             => array(
			array(
				'day'    => 'Mo-Sa',
				'opens'  => '09:00',
				'closes' => '20:00',
			),
			array(
				'day'    => 'Su',
				'opens'  => '10:00',
				'closes' => '14:00',
			),
		),
		'seo.org_area_zones'        => true,
		'seo.org_area'              => '',
		'seo.same_as'               => '',

		// Social.
		'seo.og'                    => true,
		'seo.og_image'              => 0,
		'seo.twitter'               => true,
		'seo.twitter_site'          => '',
		'seo.fb_app'                => '',
		'seo.fb_page'               => '',
		'seo.theme_color'           => '#faf6f0',

		// Schema.
		'seo.schema'                => true,
		'seo.schema_product'        => true,
		'seo.schema_reviews'        => true,
		'seo.schema_itemlist'       => true,
		'seo.schema_article'        => true,
		'seo.schema_faq'            => true,
		'seo.schema_breadcrumbs'    => true,
		'seo.brand'                 => '',
		'seo.ship_schema'           => true,
		'seo.ship_rate'             => '',
		'seo.ship_handling'         => 0,
		'seo.ship_transit'          => 1,
		'seo.return_policy'         => 'not_permitted',
		'seo.return_days'           => 1,

		// Sitemaps and indexing.
		'seo.sitemap'               => true,
		'seo.sitemap_types'         => array( 'page', 'post', 'product' ),
		'seo.sitemap_tax'           => array( 'product_cat', 'category' ),
		'seo.sitemap_images'        => true,
		'seo.sitemap_exclude'       => '',
		'seo.indexnow'              => true,

		// robots.txt.
		'seo.robots_filters'        => true,
		'seo.robots_training'       => false,
		'seo.robots_extra'          => '',
		'seo.robots_override'       => false,
		'seo.robots_custom'         => '',

		// Verification.
		'seo.verify_google'         => '',
		'seo.verify_bing'           => '',
		'seo.verify_yandex'         => '',
		'seo.verify_pinterest'      => '',
		'seo.verify_facebook'       => '',
		'seo.verify_baidu'          => '',
	);
	return array_merge( $d, $t );
}
add_filter( 'yf_defaults', 'yf_seo_defaults' );
