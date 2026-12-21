<?php
/**
 * Structured data: one JSON-LD @graph per page, in the visitor's language.
 *
 * Florist (or the chosen LocalBusiness / Organization type) with address,
 * geo, opening hours, phone, price range, areaServed from the delivery
 * zones and sameAs from the social links; WebSite with SearchAction;
 * WebPage; BreadcrumbList; Product with offers (price, currency,
 * availability, priceValidUntil for flash sales, shipping details, return
 * policy), aggregateRating and reviews; ItemList on listings; BlogPosting
 * on posts; FAQPage from the questions the page's sections collected.
 *
 * The graph is printed in the footer (so the FAQ sections drawn in the page
 * body are known) and cached per object, language, currency and change.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/** @var array<int,array{q:string,a:string}> Questions added with yf_seo_add_faq(). */
$GLOBALS['yf_seo_faq'] = array();

/**
 * Adds a question to the page's FAQPage.
 *
 * @param string $question Question.
 * @param string $answer   Answer (HTML allowed).
 */
function yf_seo_add_faq( $question, $answer ) {
	$GLOBALS['yf_seo_faq'][] = array(
		'q' => (string) $question,
		'a' => (string) $answer,
	);
}

/**
 * Schema day groups for opening hours rows.
 *
 * @return array<string,string[]>
 */
function yf_seo_day_groups() {
	$d = array(
		'Mo' => 'Monday',
		'Tu' => 'Tuesday',
		'We' => 'Wednesday',
		'Th' => 'Thursday',
		'Fr' => 'Friday',
		'Sa' => 'Saturday',
		'Su' => 'Sunday',
	);
	$g = array();
	foreach ( $d as $k => $v ) {
		$g[ $k ] = array( $v );
	}
	$g['Mo-Fr'] = array_slice( array_values( $d ), 0, 5 );
	$g['Mo-Sa'] = array_slice( array_values( $d ), 0, 6 );
	$g['Mo-Su'] = array_values( $d );
	$g['Sa-Su'] = array( 'Saturday', 'Sunday' );
	return $g;
}

/**
 * Removes empty values from a node, recursively.
 *
 * @param mixed $node Node.
 * @return mixed
 */
function yf_seo_prune( $node ) {
	if ( ! is_array( $node ) ) {
		return $node;
	}
	foreach ( $node as $k => $v ) {
		$v = yf_seo_prune( $v );
		if ( null === $v || '' === $v || array() === $v ) {
			unset( $node[ $k ] );
		} else {
			$node[ $k ] = $v;
		}
	}
	return $node;
}

/**
 * The cities the shop delivers to (delivery zones), in a language.
 *
 * @param string $lang Language.
 * @return array{cities:string[],country:string,min:float|null,same_day:bool}
 */
function yf_seo_zone_summary( $lang ) {
	$tree = function_exists( 'yf_delivery_zones' ) ? yf_delivery_zones() : yf_data( 'zones', array() );
	$out  = array(
		'cities'   => array(),
		'country'  => strtoupper( (string) yf_opt( 'seo.org_country', yf_opt( 'store.country', 'MA' ) ) ),
		'min'      => null,
		'same_day' => false,
	);
	$walk = function ( $nodes, $depth, $inherit ) use ( &$walk, &$out, $lang ) {
		foreach ( (array) $nodes as $n ) {
			if ( ! is_array( $n ) || ( isset( $n['enabled'] ) && ! $n['enabled'] ) ) {
				continue;
			}
			$type  = isset( $n['type'] ) ? (string) $n['type'] : ( 0 === $depth ? 'country' : ( 1 === $depth ? 'city' : 'area' ) );
			$price = isset( $n['price'] ) && '' !== $n['price'] && null !== $n['price'] ? (float) $n['price'] : $inherit['price'];
			$same  = isset( $n['same_day'] ) && null !== $n['same_day'] && '' !== $n['same_day'] ? (bool) $n['same_day'] : $inherit['same_day'];
			if ( 'country' === $type && 0 === $depth && ! empty( $n['code'] ) && empty( $out['cities'] ) ) {
				$out['country'] = strtoupper( (string) $n['code'] );
			}
			if ( 'city' === $type ) {
				$name = isset( $n['name'] ) ? yf_pick( $n['name'], $lang ) : '';
				if ( '' !== $name ) {
					$out['cities'][] = $name;
				}
			}
			if ( 'country' !== $type && null !== $price ) {
				$out['min'] = null === $out['min'] ? $price : min( $out['min'], $price );
			}
			if ( 'country' !== $type && $same ) {
				$out['same_day'] = true;
			}
			if ( ! empty( $n['children'] ) ) {
				$walk(
					$n['children'],
					$depth + 1,
					array(
						'price'    => $price,
						'same_day' => $same,
					)
				);
			}
		}
	};
	$walk(
		is_array( $tree ) ? $tree : array(),
		0,
		array(
			'price'    => null,
			'same_day' => false,
		)
	);
	$out['cities'] = array_slice( array_values( array_unique( $out['cities'] ) ), 0, 50 );
	return $out;
}

/**
 * The business node (Florist / LocalBusiness / Organization).
 *
 * @param string $lang Language.
 * @return array
 */
function yf_seo_org_node( $lang ) {
	$home = yf_seo_lang_url( home_url( '/' ), $lang );
	$type = (string) yf_opt( 'seo.org_type', 'Florist' );
	$type = in_array( $type, array( 'Florist', 'Store', 'LocalBusiness', 'Organization' ), true ) ? $type : 'Florist';
	$logo = yf_seo_image( yf_seo_logo_id() );
	$node = array(
		'@type'       => 'Organization' === $type ? 'Organization' : array( $type, 'Organization' ),
		'@id'         => home_url( '/#organization' ),
		'name'        => yf_seo_site_name( $lang ),
		'legalName'   => (string) ( yf_opt( 'seo.org_legal', '' ) ? yf_opt( 'seo.org_legal', '' ) : yf_opt( 'store.legal_name', '' ) ),
		'url'         => $home,
		'description' => wp_strip_all_tags( (string) yf_opt_t( 'seo.org_desc', '', $lang ) ),
		'email'       => sanitize_email( (string) ( yf_opt( 'seo.org_email', '' ) ? yf_opt( 'seo.org_email', '' ) : yf_opt( 'store.email', '' ) ) ),
		'telephone'   => yf_seo_phone(),
		'foundingDate' => (string) yf_opt( 'seo.org_founded', '' ),
	);
	if ( $logo ) {
		$node['logo']  = array(
			'@type'      => 'ImageObject',
			'@id'        => home_url( '/#logo' ),
			'url'        => $logo['url'],
			'contentUrl' => $logo['url'],
			'width'      => $logo['w'],
			'height'     => $logo['h'],
			'caption'    => yf_seo_site_name( $lang ),
		);
		$node['image'] = array( '@id' => home_url( '/#logo' ) );
	}
	$photo = yf_seo_image( (int) yf_opt( 'seo.org_image', 0 ) );
	if ( $photo ) {
		$node['image'] = $photo['url'];
	}
	$same = array();
	foreach ( array_keys( function_exists( 'yf_social_networks' ) ? yf_social_networks() : array() ) as $k ) {
		$u = trim( (string) yf_opt( 'social.' . $k, '' ) );
		if ( 'whatsapp' !== $k && preg_match( '#^https?://#i', $u ) ) {
			$same[] = esc_url_raw( $u );
		}
	}
	foreach ( preg_split( '/[\s,]+/', (string) yf_opt( 'seo.same_as', '' ) ) as $u ) {
		if ( preg_match( '#^https?://#i', $u ) ) {
			$same[] = esc_url_raw( $u );
		}
	}
	$node['sameAs'] = array_values( array_unique( $same ) );
	if ( 'Organization' === $type ) {
		return $node;
	}
	$street = (string) yf_opt_t( 'seo.org_street', '', $lang );
	if ( '' === trim( $street ) ) {
		$street = trim( preg_replace( '/\s+/u', ' ', (string) yf_opt_t( 'store.address', '', $lang ) ) );
	}
	$node['address'] = array(
		'@type'           => 'PostalAddress',
		'streetAddress'   => $street,
		'addressLocality' => yf_seo_city( $lang ),
		'addressRegion'   => (string) yf_opt_t( 'seo.org_region', '', $lang ),
		'postalCode'      => (string) yf_opt( 'seo.org_zip', '' ),
		'addressCountry'  => strtoupper( (string) yf_opt( 'seo.org_country', 'MA' ) ),
	);
	$lat = (string) yf_opt( 'seo.org_lat', '' );
	$lng = (string) yf_opt( 'seo.org_lng', '' );
	if ( is_numeric( $lat ) && is_numeric( $lng ) ) {
		$node['geo'] = array(
			'@type'     => 'GeoCoordinates',
			'latitude'  => (float) $lat,
			'longitude' => (float) $lng,
		);
	}
	$map = (string) yf_opt( 'seo.org_map', '' );
	if ( '' === $map ) {
		$map = (string) yf_opt( 'store.map', '' );
	}
	$node['hasMap']             = '' !== $map ? esc_url_raw( $map ) : '';
	$node['priceRange']         = (string) yf_opt( 'seo.org_price', '' );
	$node['currenciesAccepted'] = function_exists( 'get_woocommerce_currency' ) ? get_woocommerce_currency() : '';
	$node['paymentAccepted']    = (string) yf_opt( 'seo.org_payment', '' );
	$groups                     = yf_seo_day_groups();
	$hours                      = array();
	foreach ( (array) yf_opt( 'seo.org_hours', array() ) as $row ) {
		if ( ! is_array( $row ) || empty( $groups[ $row['day'] ?? '' ] ) || empty( $row['opens'] ) || empty( $row['closes'] ) ) {
			continue;
		}
		$hours[] = array(
			'@type'     => 'OpeningHoursSpecification',
			'dayOfWeek' => array_map( fn( $d ) => 'https://schema.org/' . $d, $groups[ $row['day'] ] ),
			'opens'     => (string) $row['opens'],
			'closes'    => (string) $row['closes'],
		);
	}
	$node['openingHoursSpecification'] = $hours;
	$area                              = array();
	if ( yf_opt( 'seo.org_area_zones', true ) ) {
		foreach ( yf_seo_zone_summary( $lang )['cities'] as $c ) {
			$area[] = array(
				'@type' => 'City',
				'name'  => $c,
			);
		}
	}
	foreach ( array_filter( array_map( 'trim', explode( ',', (string) yf_opt( 'seo.org_area', '' ) ) ) ) as $c ) {
		$area[] = array(
			'@type' => 'City',
			'name'  => sanitize_text_field( $c ),
		);
	}
	$node['areaServed'] = $area;
	return $node;
}

/**
 * The shop's phone number for structured data (E.164 when it can be).
 *
 * @return string
 */
function yf_seo_phone() {
	$raw = (string) yf_opt( 'seo.org_phone', '' );
	if ( '' === trim( $raw ) ) {
		$raw = (string) yf_opt( 'store.phone', '' );
	}
	$e164 = '' !== trim( $raw ) && function_exists( 'yf_phone' ) ? yf_phone( $raw ) : '';
	return '' !== $e164 ? $e164 : trim( $raw );
}

/**
 * The WebSite node with its SearchAction.
 *
 * @param string $lang Language.
 * @return array
 */
function yf_seo_website_node( $lang ) {
	$info   = yf_seo_lang_info( $lang );
	$search = add_query_arg( 's', '{search_term_string}', yf_seo_lang_url( home_url( '/' ), $lang ) );
	if ( yf_wc() ) {
		$search = add_query_arg( 'post_type', 'product', $search );
	}
	$langs = array();
	foreach ( yf_seo_langs() as $c ) {
		$langs[] = yf_seo_lang_info( $c )['hreflang'];
	}
	return array(
		'@type'           => 'WebSite',
		'@id'             => home_url( '/#website' ),
		'url'             => yf_seo_lang_url( home_url( '/' ), $lang ),
		'name'            => yf_seo_site_name( $lang ),
		'description'     => yf_seo_tagline( $lang ),
		'publisher'       => array( '@id' => home_url( '/#organization' ) ),
		'inLanguage'      => $info['hreflang'],
		'availableLanguage' => count( $langs ) > 1 ? $langs : array(),
		'potentialAction' => array(
			'@type'       => 'SearchAction',
			'target'      => array(
				'@type'       => 'EntryPoint',
				'urlTemplate' => str_replace( '%7Bsearch_term_string%7D', '{search_term_string}', $search ),
			),
			'query-input' => 'required name=search_term_string',
		),
	);
}

/**
 * The BreadcrumbList node.
 *
 * @param string $url  Page address.
 * @param string $lang Language.
 * @return array|null
 */
function yf_seo_breadcrumb_node( $url, $lang ) {
	$items = function_exists( 'yf_breadcrumb_items' ) ? yf_breadcrumb_items( $lang ) : array();
	if ( count( $items ) < 2 ) {
		return null;
	}
	$list = array();
	foreach ( array_values( $items ) as $i => $it ) {
		$el = array(
			'@type'    => 'ListItem',
			'position' => $i + 1,
			'name'     => wp_strip_all_tags( $it['name'] ),
		);
		$el['item'] = '' !== $it['url'] ? $it['url'] : $url;
		$list[]     = $el;
	}
	return array(
		'@type'           => 'BreadcrumbList',
		'@id'             => $url . '#breadcrumb',
		'itemListElement' => $list,
	);
}

/**
 * The Product node.
 *
 * @param WP_Post $post Product post.
 * @param string  $url  Address.
 * @param string  $lang Language.
 * @return array|null
 */
function yf_seo_product_node( $post, $url, $lang ) {
	if ( ! function_exists( 'wc_get_product' ) ) {
		return null;
	}
	$product = wc_get_product( $post->ID );
	if ( ! $product ) {
		return null;
	}
	$images = array();
	foreach ( array_merge( array( (int) $product->get_image_id() ), array_map( 'intval', (array) $product->get_gallery_image_ids() ) ) as $id ) {
		$img = $id ? yf_seo_image( $id ) : null;
		if ( $img ) {
			$images[] = $img['url'];
		}
	}
	$desc = yf_seo_plain( yf_seo_post_text( $post, 'excerpt', $lang ) );
	$long = yf_seo_plain( yf_seo_post_text( $post, 'content', $lang ) );
	if ( mb_strlen( $desc ) < 80 && '' !== $long ) {
		$desc = trim( $desc . ' ' . $long );
	}
	$brand = (string) yf_opt( 'seo.brand', '' );
	$cat   = yf_seo_primary_term( $post );
	$node  = array(
		'@type'       => 'Product',
		'@id'         => $url . '#product',
		'name'        => wp_strip_all_tags( yf_seo_post_text( $post, 'title', $lang ) ),
		'url'         => $url,
		'description' => yf_seo_cut( $desc, 1000 ),
		'image'       => array_slice( array_values( array_unique( $images ) ), 0, 8 ),
		'sku'         => (string) $product->get_sku(),
		'brand'       => array(
			'@type' => 'Brand',
			'name'  => '' !== $brand ? $brand : yf_seo_site_name( $lang ),
		),
		'category'    => $cat ? wp_strip_all_tags( yf_seo_term_text( $cat, 'name', $lang ) ) : '',
		'mainEntityOfPage' => array( '@id' => $url . '#webpage' ),
	);
	if ( '' === $node['sku'] ) {
		$node['sku'] = (string) $product->get_id();
	}
	if ( method_exists( $product, 'get_global_unique_id' ) ) {
		$gtin = preg_replace( '/\D/', '', (string) $product->get_global_unique_id() );
		if ( in_array( strlen( $gtin ), array( 8, 12, 13, 14 ), true ) ) {
			$node[ 'gtin' . strlen( $gtin ) ] = $gtin;
		}
	}
	$offers = yf_seo_offers( $product, $url, $lang );
	if ( $offers ) {
		$node['offers'] = $offers;
	}
	if ( yf_opt( 'seo.schema_reviews', true ) && wc_review_ratings_enabled() && (int) $product->get_review_count() > 0 ) {
		$node['aggregateRating'] = array(
			'@type'       => 'AggregateRating',
			'ratingValue' => wc_format_decimal( $product->get_average_rating(), 1 ),
			'reviewCount' => (int) $product->get_review_count(),
			'bestRating'  => 5,
			'worstRating' => 1,
		);
		$reviews = get_comments(
			array(
				'post_id' => $post->ID,
				'status'  => 'approve',
				'type'    => 'review',
				'number'  => 5,
				'orderby' => 'comment_date_gmt',
				'order'   => 'DESC',
			)
		);
		$list    = array();
		foreach ( $reviews as $c ) {
			$rating = (int) get_comment_meta( $c->comment_ID, 'rating', true );
			if ( $rating < 1 ) {
				continue;
			}
			$list[] = array(
				'@type'         => 'Review',
				'reviewRating'  => array(
					'@type'       => 'Rating',
					'ratingValue' => $rating,
					'bestRating'  => 5,
					'worstRating' => 1,
				),
				'author'        => array(
					'@type' => 'Person',
					'name'  => '' !== trim( $c->comment_author ) ? wp_strip_all_tags( $c->comment_author ) : __( 'Customer', 'yalla-flora' ),
				),
				'datePublished' => (string) get_comment_date( 'c', $c ),
				'reviewBody'    => yf_seo_cut( yf_seo_plain( $c->comment_content ), 500 ),
			);
		}
		$node['review'] = $list;
	}
	return $node;
}

/**
 * The offer(s) of a product.
 *
 * @param WC_Product $product Product.
 * @param string     $url     Address.
 * @param string     $lang    Language.
 * @return array|null
 */
function yf_seo_offers( $product, $url, $lang ) {
	if ( '' === (string) $product->get_price() ) {
		return null;
	}
	$currency = function_exists( 'yf_currency' ) ? (string) yf_currency() : get_woocommerce_currency();
	$dec      = wc_get_price_decimals();
	$stock    = $product->get_stock_status();
	$avail    = 'instock' === $stock ? 'InStock' : ( 'onbackorder' === $stock ? 'BackOrder' : 'OutOfStock' );
	$until    = '';
	if ( function_exists( 'yf_flash_sale_active' ) && function_exists( 'yf_flash_sale_end' ) && yf_flash_sale_active( $product ) ) {
		$end   = yf_flash_sale_end( $product );
		$ts    = is_numeric( $end ) ? (int) $end : ( $end instanceof DateTimeInterface ? $end->getTimestamp() : strtotime( (string) $end ) );
		$until = $ts ? wp_date( 'Y-m-d', $ts ) : '';
	}
	if ( '' === $until && $product->is_on_sale() && $product->get_date_on_sale_to() ) {
		$until = $product->get_date_on_sale_to()->date( 'Y-m-d' );
	}
	if ( '' === $until ) {
		$until = wp_date( 'Y-12-31', strtotime( '+1 year' ) ); // A price is good until changed; Google wants a date.
	}
	$base = array(
		'@type'           => 'Offer',
		'url'             => $url,
		'priceCurrency'   => $currency,
		'availability'    => 'https://schema.org/' . $avail,
		'itemCondition'   => 'https://schema.org/NewCondition',
		'priceValidUntil' => $until,
		'seller'          => array( '@id' => home_url( '/#organization' ) ),
	);
	$ship = yf_seo_shipping_details( $currency );
	if ( $ship ) {
		$base['shippingDetails'] = $ship;
	}
	$ret = yf_seo_return_policy();
	if ( $ret ) {
		$base['hasMerchantReturnPolicy'] = $ret;
	}
	if ( $product->is_type( 'variable' ) ) {
		$low  = (float) $product->get_variation_price( 'min', true );
		$high = (float) $product->get_variation_price( 'max', true );
		if ( $low !== $high ) {
			unset( $base['url'] );
			return array_merge(
				$base,
				array(
					'@type'      => 'AggregateOffer',
					'lowPrice'   => wc_format_decimal( $low, $dec ),
					'highPrice'  => wc_format_decimal( $high, $dec ),
					'offerCount' => count( $product->get_children() ),
				)
			);
		}
		$base['price'] = wc_format_decimal( $low, $dec );
		return $base;
	}
	$base['price'] = wc_format_decimal( wc_get_price_to_display( $product ), $dec );
	return $base;
}

/**
 * OfferShippingDetails from the cheapest delivery zone.
 *
 * @param string $currency Currency code of the page.
 * @return array|null
 */
function yf_seo_shipping_details( $currency ) {
	if ( ! yf_opt( 'seo.ship_schema', true ) ) {
		return null;
	}
	static $cache = array();
	if ( isset( $cache[ $currency ] ) ) {
		return $cache[ $currency ];
	}
	$z    = yf_seo_zone_summary( yf_default_lang() );
	$rate = (string) yf_opt( 'seo.ship_rate', '' );
	$rate = '' !== trim( $rate ) && is_numeric( $rate ) ? (float) $rate : $z['min'];
	if ( null === $rate ) {
		$cache[ $currency ] = null;
		return null;
	}
	$amount = function_exists( 'yf_convert' ) ? (float) yf_convert( (float) $rate ) : (float) $rate;
	$handle = max( 0, (int) yf_opt( 'seo.ship_handling', 0 ) );
	$trans  = max( 0, (int) yf_opt( 'seo.ship_transit', 1 ) );

	$cache[ $currency ] = array(
		'@type'               => 'OfferShippingDetails',
		'shippingRate'        => array(
			'@type'    => 'MonetaryAmount',
			'value'    => wc_format_decimal( $amount, wc_get_price_decimals() ),
			'currency' => $currency,
		),
		'shippingDestination' => array(
			'@type'          => 'DefinedRegion',
			'addressCountry' => $z['country'],
		),
		'deliveryTime'        => array(
			'@type'        => 'ShippingDeliveryTime',
			'handlingTime' => array(
				'@type'    => 'QuantitativeValue',
				'minValue' => 0,
				'maxValue' => $handle,
				'unitCode' => 'DAY',
			),
			'transitTime'  => array(
				'@type'    => 'QuantitativeValue',
				'minValue' => $z['same_day'] ? 0 : min( 1, $trans ),
				'maxValue' => max( $z['same_day'] ? 0 : 1, $trans ),
				'unitCode' => 'DAY',
			),
		),
	);
	return $cache[ $currency ];
}

/**
 * MerchantReturnPolicy (fresh flowers: usually no returns).
 *
 * @return array|null
 */
function yf_seo_return_policy() {
	$p       = (string) yf_opt( 'seo.return_policy', 'not_permitted' );
	$country = strtoupper( (string) yf_opt( 'seo.org_country', 'MA' ) );
	if ( 'not_permitted' === $p ) {
		return array(
			'@type'                => 'MerchantReturnPolicy',
			'applicableCountry'    => $country,
			'returnPolicyCategory' => 'https://schema.org/MerchantReturnNotPermitted',
		);
	}
	if ( 'finite' === $p ) {
		return array(
			'@type'                => 'MerchantReturnPolicy',
			'applicableCountry'    => $country,
			'returnPolicyCategory' => 'https://schema.org/MerchantReturnFiniteReturnWindow',
			'merchantReturnDays'   => max( 1, (int) yf_opt( 'seo.return_days', 1 ) ),
			'returnMethod'         => 'https://schema.org/ReturnByMail',
			'returnFees'           => 'https://schema.org/FreeReturn',
		);
	}
	return null;
}

/**
 * The BlogPosting node.
 *
 * @param WP_Post $post Post.
 * @param string  $url  Address.
 * @param string  $lang Language.
 * @return array
 */
function yf_seo_article_node( $post, $url, $lang ) {
	$img    = yf_seo_image( (int) get_post_thumbnail_id( $post ) );
	$author = get_userdata( (int) $post->post_author );
	$cat    = yf_seo_primary_term( $post );
	return array(
		'@type'            => 'BlogPosting',
		'@id'              => $url . '#article',
		'headline'         => yf_seo_cut( wp_strip_all_tags( yf_seo_post_text( $post, 'title', $lang ) ), 110 ),
		'description'      => yf_seo_desc_of( yf_seo_subject( $post ), $lang ),
		'image'            => $img ? array( $img['url'] ) : array(),
		'datePublished'    => (string) get_post_time( 'c', true, $post ),
		'dateModified'     => (string) get_post_modified_time( 'c', true, $post ),
		'author'           => $author ? array(
			'@type' => 'Person',
			'name'  => $author->display_name,
			'url'   => get_author_posts_url( $author->ID ),
		) : array( '@id' => home_url( '/#organization' ) ),
		'publisher'        => array( '@id' => home_url( '/#organization' ) ),
		'mainEntityOfPage' => array( '@id' => $url . '#webpage' ),
		'isPartOf'         => array( '@id' => $url . '#webpage' ),
		'articleSection'   => $cat ? yf_seo_term_text( $cat, 'name', $lang ) : '',
		'wordCount'        => yf_seo_words( yf_seo_post_text( $post, 'content', $lang ) ),
		'inLanguage'       => yf_seo_lang_info( $lang )['hreflang'],
	);
}

/**
 * The ItemList of the products (or posts) listed on this page.
 *
 * @param string $url  Address.
 * @param string $lang Language.
 * @return array|null
 */
function yf_seo_itemlist_node( $url, $lang ) {
	global $wp_query;
	$posts = isset( $wp_query->posts ) && is_array( $wp_query->posts ) ? $wp_query->posts : array();
	if ( ! $posts ) {
		return null;
	}
	$paged = max( 1, (int) get_query_var( 'paged' ) );
	$per   = max( 1, (int) $wp_query->get( 'posts_per_page' ) );
	$items = array();
	foreach ( array_values( $posts ) as $i => $p ) {
		if ( ! $p instanceof WP_Post ) {
			continue;
		}
		$items[] = array(
			'@type'    => 'ListItem',
			'position' => ( $paged - 1 ) * $per + $i + 1,
			'url'      => yf_seo_post_url( $p, $lang ),
			'name'     => wp_strip_all_tags( yf_seo_post_text( $p, 'title', $lang ) ),
		);
	}
	return array(
		'@type'           => 'ItemList',
		'@id'             => $url . '#itemlist',
		'numberOfItems'   => isset( $wp_query->found_posts ) ? (int) $wp_query->found_posts : count( $items ),
		'itemListOrder'   => 'https://schema.org/ItemListUnordered',
		'itemListElement' => $items,
	);
}

/**
 * Builds the graph of the current view (without the FAQ).
 *
 * @param string $lang Language.
 * @return array Nodes.
 */
function yf_seo_build_graph( $lang ) {
	$ctx   = yf_seo_context();
	$url   = yf_seo_view_url( $lang );
	$url   = '' !== $url ? $url : yf_seo_lang_url( home_url( '/' ), $lang );
	$info  = yf_seo_lang_info( $lang );
	$type  = $ctx['type'];
	$nodes = array( yf_seo_org_node( $lang ), yf_seo_website_node( $lang ) );
	$page  = array(
		'@type'      => 'WebPage',
		'@id'        => $url . '#webpage',
		'url'        => $url,
		'name'       => yf_seo_title( $lang ),
		'description' => yf_seo_description( $lang ),
		'isPartOf'   => array( '@id' => home_url( '/#website' ) ),
		'inLanguage' => $info['hreflang'],
	);
	if ( in_array( $type, array( 'shop', 'product_cat', 'product_tag', 'term', 'archive', 'date', 'author' ), true ) ) {
		$page['@type'] = 'CollectionPage';
	} elseif ( 'search' === $type ) {
		$page['@type'] = 'SearchResultsPage';
	} elseif ( 'front' === $type ) {
		$page['about'] = array( '@id' => home_url( '/#organization' ) );
	} elseif ( yf_seo_is_private() && function_exists( 'is_checkout' ) && is_checkout() ) {
		$page['@type'] = 'CheckoutPage';
	}
	if ( $ctx['post'] ) {
		$page['datePublished'] = (string) get_post_time( 'c', true, $ctx['post'] );
		$page['dateModified']  = (string) get_post_modified_time( 'c', true, $ctx['post'] );
	}
	$img = yf_seo_share_image( $lang );
	if ( $img && ( $ctx['post'] || $ctx['term'] ) ) {
		$page['primaryImageOfPage'] = array(
			'@type' => 'ImageObject',
			'url'   => $img['url'],
			'width' => $img['w'],
			'height' => $img['h'],
		);
	}
	if ( yf_opt( 'seo.schema_breadcrumbs', true ) && 'front' !== $type ) {
		$bc = yf_seo_breadcrumb_node( $url, $lang );
		if ( $bc ) {
			$page['breadcrumb'] = array( '@id' => $bc['@id'] );
			$nodes[]            = $bc;
		}
	}
	if ( 'product' === $type && $ctx['post'] && yf_opt( 'seo.schema_product', true ) ) {
		$prod = yf_seo_product_node( $ctx['post'], $url, $lang );
		if ( $prod ) {
			$page['mainEntity'] = array( '@id' => $prod['@id'] );
			$nodes[]            = $prod;
		}
	} elseif ( 'post' === $type && $ctx['post'] && yf_opt( 'seo.schema_article', true ) ) {
		$nodes[] = yf_seo_article_node( $ctx['post'], $url, $lang );
	} elseif ( 'CollectionPage' === $page['@type'] && yf_opt( 'seo.schema_itemlist', true ) ) {
		$list = yf_seo_itemlist_node( $url, $lang );
		if ( $list ) {
			$page['mainEntity'] = array( '@id' => $list['@id'] );
			$nodes[]            = $list;
		}
	}
	array_splice( $nodes, 2, 0, array( $page ) );
	/**
	 * The JSON-LD nodes of a page (cached: change them with stable data only).
	 *
	 * @param array  $nodes Nodes.
	 * @param array  $ctx   yf_seo_context().
	 * @param string $lang  Language.
	 */
	return (array) apply_filters( 'yf_seo_graph', $nodes, $ctx, $lang );
}

/**
 * The graph of the current view, from the cache when nothing changed.
 *
 * @param string $lang Language.
 * @return array
 */
function yf_seo_graph( $lang ) {
	$ctx  = yf_seo_context();
	$cur  = function_exists( 'yf_currency' ) ? (string) yf_currency() : '';
	$sig  = yf_seo_ver() . '|' . $cur . '|' . $ctx['paged'];
	$key  = '';
	if ( $ctx['post'] && in_array( $ctx['type'], array( 'product', 'post', 'page', 'front' ), true ) && ! yf_seo_is_filtered() ) {
		$p    = $ctx['post'];
		$key  = 'g:p:' . $p->ID . ':' . $lang;
		$sig .= '|' . $p->post_modified_gmt . '|' . $p->comment_count;
		if ( 'product' === $p->post_type && function_exists( 'wc_get_product' ) ) {
			$prod = wc_get_product( $p->ID );
			if ( $prod ) {
				$sig .= '|' . $prod->get_price() . '|' . $prod->get_stock_status();
				if ( function_exists( 'yf_flash_sale_active' ) && yf_flash_sale_active( $prod ) ) {
					$end  = function_exists( 'yf_flash_sale_end' ) ? yf_flash_sale_end( $prod ) : '';
					$sig .= '|flash:' . ( is_scalar( $end ) ? $end : ( $end instanceof DateTimeInterface ? $end->getTimestamp() : '' ) );
				}
			}
		}
	} elseif ( $ctx['term'] && ! yf_seo_is_filtered() ) {
		global $wp_query;
		$ids  = isset( $wp_query->posts ) ? wp_list_pluck( (array) $wp_query->posts, 'ID' ) : array();
		$key  = 'g:t:' . $ctx['term']->term_id . ':' . $lang . ':' . $ctx['paged'];
		$sig .= '|' . md5( implode( ',', $ids ) );
	}
	if ( '' !== $key ) {
		$hit = yf_seo_cache_get( $key, $sig );
		if ( is_array( $hit ) ) {
			return $hit;
		}
	}
	$graph = yf_seo_build_graph( $lang );
	if ( '' !== $key ) {
		yf_seo_cache_set( $key, $sig, $graph, DAY_IN_SECONDS );
	}
	return $graph;
}

/**
 * The questions collected on this page, cleaned.
 *
 * @return array<int,array{q:string,a:string}>
 */
function yf_seo_faq_items() {
	/**
	 * Questions and answers shown on the page (the FAQ sections add theirs).
	 *
	 * @param array $items [ [ 'q' => question, 'a' => answer HTML ], … ].
	 */
	$raw = (array) apply_filters( 'yf_seo_faq_items', $GLOBALS['yf_seo_faq'] );
	$out = array();
	$seen = array();
	foreach ( $raw as $it ) {
		if ( ! is_array( $it ) ) {
			continue;
		}
		$q = yf_seo_plain( (string) ( $it['q'] ?? ( $it['question'] ?? ( $it['name'] ?? '' ) ) ) );
		$a = (string) ( $it['a'] ?? ( $it['answer'] ?? ( $it['text'] ?? '' ) ) );
		$a = trim( wp_kses( $a, array( 'a' => array( 'href' => true ), 'br' => array(), 'p' => array(), 'b' => array(), 'strong' => array(), 'em' => array(), 'i' => array(), 'ul' => array(), 'ol' => array(), 'li' => array() ) ) );
		if ( '' === $q || '' === yf_seo_plain( $a ) || isset( $seen[ $q ] ) ) {
			continue;
		}
		$seen[ $q ] = true;
		$out[]      = array(
			'q' => $q,
			'a' => $a,
		);
	}
	return $out;
}

/**
 * Prints the graph.
 */
function yf_seo_print_graph() {
	if ( is_admin() || is_feed() || is_embed() || ! yf_opt( 'seo.schema', true ) ) {
		return;
	}
	$lang  = yf_seo_lang();
	$graph = yf_seo_graph( $lang );
	$faq   = yf_opt( 'seo.schema_faq', true ) ? yf_seo_faq_items() : array();
	if ( $faq ) {
		$main = array();
		foreach ( $faq as $it ) {
			$main[] = array(
				'@type'          => 'Question',
				'name'           => $it['q'],
				'acceptedAnswer' => array(
					'@type' => 'Answer',
					'text'  => $it['a'],
				),
			);
		}
		foreach ( $graph as $i => $n ) {
			if ( is_array( $n ) && isset( $n['@id'] ) && '#webpage' === substr( (string) $n['@id'], -8 ) ) {
				$t = (array) $n['@type'];
				if ( ! in_array( 'FAQPage', $t, true ) ) {
					$t[] = 'FAQPage';
				}
				$graph[ $i ]['@type'] = $t;
				if ( isset( $graph[ $i ]['mainEntity'] ) ) {
					// The product or list stays the main entity; the questions join as parts of the page.
					$graph[ $i ]['hasPart'] = $main;
				} else {
					$graph[ $i ]['mainEntity'] = $main;
				}
			}
		}
	}
	$data = array(
		'@context' => 'https://schema.org',
		'@graph'   => array_values( array_filter( array_map( 'yf_seo_prune', $graph ) ) ),
	);
	$json = wp_json_encode( $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG );
	if ( $json ) {
		echo "\n" . '<script type="application/ld+json" class="yf-schema">' . $json . '</script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON with < and > escaped (JSON_HEX_TAG).
	}
	if ( $faq ) {
		/**
		 * The FAQPage schema of this page was printed (sections then skip their own).
		 *
		 * @param array $faq Questions.
		 */
		do_action( 'yf_seo_faq_printed', $faq );
	}
}

/**
 * Hooks the graph in and WooCommerce's own product markup out.
 */
function yf_seo_schema_hooks() {
	if ( ! yf_seo_on() ) {
		return;
	}
	add_action( 'wp_footer', 'yf_seo_print_graph', 99 );
	add_action(
		'wp',
		function () {
			if ( function_exists( 'WC' ) && WC() && isset( WC()->structured_data ) ) {
				remove_action( 'wp_footer', array( WC()->structured_data, 'output_structured_data' ), 10 );
			}
		},
		20
	);
	add_filter( 'woocommerce_structured_data_product', '__return_empty_array', 99 );
	add_filter( 'woocommerce_structured_data_website', '__return_empty_array', 99 );
	add_filter( 'woocommerce_structured_data_breadcrumblist', '__return_empty_array', 99 );
}
add_action( 'after_setup_theme', 'yf_seo_schema_hooks', 20 );
