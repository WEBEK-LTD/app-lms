<?php
/**
 * FAQPage structured data for the questions sections.
 *
 * Contract with the SEO module:
 * - Every "faq" section drawn on the page adds its questions to one list
 *   (yf_sections_faq_add()). The list is handed out through the filter
 *   `yf_seo_faq_items`: apply_filters( 'yf_seo_faq_items', array() ) returns
 *   array( array( 'q' => question, 'a' => answer HTML ), … ).
 * - Sections are drawn in the page body, so the list is complete only in
 *   wp_footer. The SEO module, to print the schema itself, reads the filter
 *   in wp_footer before priority 99 and then fires
 *   do_action( 'yf_seo_faq_printed' ).
 * - Otherwise (no SEO module, or it steps aside for Yoast, Rank Math…), this
 *   file prints one FAQPage JSON-LD in wp_footer at priority 99. Turn that off
 *   with add_filter( 'yf_sections_faq_schema', '__return_false' ).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The questions collected on this request.
 *
 * @param array|null $add Questions to add: array( array( q, a ) ).
 * @return array
 */
function yf_sections_faq_add( $add = null ) {
	static $items = array();
	static $seen  = array();
	if ( is_array( $add ) ) {
		foreach ( $add as $it ) {
			$q = isset( $it['q'] ) ? trim( wp_strip_all_tags( (string) $it['q'] ) ) : '';
			$a = isset( $it['a'] ) ? trim( (string) $it['a'] ) : '';
			if ( '' === $q || '' === wp_strip_all_tags( $a ) || isset( $seen[ md5( $q ) ] ) ) {
				continue;
			}
			$seen[ md5( $q ) ] = true;
			$items[]           = array(
				'q' => $q,
				'a' => $a,
			);
		}
	}
	return $items;
}

/**
 * Hands the questions to the SEO module.
 *
 * @param array $items Questions others added.
 * @return array
 */
function yf_sections_faq_filter( $items ) {
	return array_merge( is_array( $items ) ? $items : array(), yf_sections_faq_add() );
}
add_filter( 'yf_seo_faq_items', 'yf_sections_faq_filter' );

/**
 * Prints the FAQPage schema when nobody else did.
 */
function yf_sections_faq_schema() {
	$items = yf_sections_faq_add();
	if ( ! $items || did_action( 'yf_seo_faq_printed' ) || is_admin() ) {
		return;
	}
	/**
	 * Whether the sections print the FAQPage JSON-LD themselves.
	 *
	 * @param bool  $print Print it.
	 * @param array $items Questions.
	 */
	if ( ! apply_filters( 'yf_sections_faq_schema', true, $items ) ) {
		return;
	}
	$data = array(
		'@context'   => 'https://schema.org',
		'@type'      => 'FAQPage',
		'mainEntity' => array(),
	);
	foreach ( array_slice( $items, 0, 50 ) as $it ) {
		$data['mainEntity'][] = array(
			'@type'          => 'Question',
			'name'           => $it['q'],
			'acceptedAnswer' => array(
				'@type' => 'Answer',
				'text'  => wp_kses( $it['a'], array( 'a' => array( 'href' => true ), 'b' => array(), 'strong' => array(), 'em' => array(), 'i' => array(), 'br' => array(), 'p' => array(), 'ul' => array(), 'ol' => array(), 'li' => array() ) ),
			),
		);
	}
	echo '<script type="application/ld+json">' . wp_json_encode( $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP ) . '</script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON encoded with tags hexed.
	do_action( 'yf_seo_faq_printed' );
}
add_action( 'wp_footer', 'yf_sections_faq_schema', 99 );
