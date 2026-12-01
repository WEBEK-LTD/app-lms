<?php
/**
 * Starter template: Yalla Academy, an academy for building, publishing and
 * growing apps. Uses the Yalla Academy look (yalla-academy/): its own header,
 * home page, course pages, shop, cart, checkout, journal, contact page and
 * footer, with its settings under Customizer › Yalla Academy. The designed
 * pages are built after the content import (yalla-academy/inc/pages.php).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Yalla Academy',
	'niche'       => __( 'App building academy', 'yalla' ),
	'description' => __( 'Free courses and step-by-step guides for building, publishing and growing an app. Navy and red, rounded panels, with designed home, Studio, Publishing, About and Contact pages, a full shop and checkout.', 'yalla' ),
	'content'     => 'yalla-academy',
	'design'      => array(
		'style'       => 'yalla-academy',
		'mode'        => 'light',
		'brand'       => '#d4202b',
		'panel'       => '#0a2a47',
		'font_latin'  => 'Plus Jakarta Sans',
		'font_arabic' => '',
		'corners'     => 'Round',
	),
	// The Yalla Academy look draws its own pages; the theme's home sections are not used.
	'sections'    => array(),
	'copy'        => array(
		'en' => array(
			'footer_about' => 'Free courses and step-by-step guides for building, publishing and growing your app.',
		),
		'ar' => array(
			'footer_about' => 'كورسات مجانية وشروحات خطوة بخطوة لبناء تطبيقك ونشره وتنميته.',
		),
	),
);
