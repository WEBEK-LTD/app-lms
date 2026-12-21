<?php
/**
 * Defaults of the Design, Header and Footer settings.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The layout module's defaults.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_layout_defaults( $d ) {
	return array_merge(
		$d,
		array(
			// Design.
			'design.rose'                  => '#8e2c48',
			'design.moss'                  => '#34483a',
			'design.pollen'                => '#c08a4a',
			'design.paper'                 => '#faf6f0',
			'design.ink'                   => '#1f1a17',
			'design.wine'                  => '#4a1427',
			'design.blush'                 => '#f2d8d0',
			'design.fonts'                 => 'atelier',
			'design.radius'                => 'soft',
			'design.buttons'               => 'pill',
			'design.card_ratio'            => '4-5',
			'design.wrap'                  => 1320,
			'design.grain'                 => true,
			'design.motion'                => true,
			'design.css'                   => '',

			// Header.
			'header.layout'                => 'atelier',
			'header.logo'                  => 0,
			'design.template'              => 'atelier',
			'header.logo_width'            => 150,
			'header.logo_width_m'          => 112,
			'header.height'                => 84,
			'header.height_stuck'          => 64,
			'header.sticky'                => true,
			'header.shrink'                => true,
			'header.transparent'           => true,
			'header.bg'                    => '',
			'header.fg'                    => '',
			'header.nav_bg'                => '',
			'header.topbar'                => true,
			'header.topbar_bg'             => '',
			'header.topbar_fg'             => '',
			'header.topbar_interval'       => 6,
			'header.topbar_dismiss'        => true,
			'header.topbar_menu'           => true,
			'header.announcements'         => array(
				array(
					'on'   => true,
					'text' => array(
						'en' => 'Order before 3 pm, delivered today in Marrakech',
						'fr' => 'Commandez avant 15 h, livré aujourd’hui à Marrakech',
						'ar' => 'اطلبوا قبل الساعة الثالثة، يصلكم الطلب اليوم في مراكش',
					),
					'link' => '',
				),
				array(
					'on'   => true,
					'text' => array(
						'en' => 'Hand-tied every morning, delivered by hand',
						'fr' => 'Bouquets noués à la main chaque matin, livrés en main propre',
						'ar' => 'باقات تُنسَّق يدويًا كل صباح وتُسلَّم يدًا بيد',
					),
					'link' => '',
				),
				array(
					'on'   => true,
					'text' => array(
						'en' => 'Add a card: we write your message by hand',
						'fr' => 'Ajoutez une carte : nous écrivons votre message à la main',
						'ar' => 'أضيفوا بطاقة: نكتب رسالتكم بخط اليد',
					),
					'link' => '',
				),
			),
			'header.promise'               => 'strip',
			'header.switchers'             => 'topbar',
			'header.search'                => true,
			'header.account'               => true,
			'header.wishlist'              => true,
			'header.wishlist_page'         => 0,
			'header.cart'                  => true,
			'header.lang'                  => true,
			'header.currency'              => true,
			'header.whatsapp'              => false,
			'header.drawer_contact'        => true,

			// Footer.
			'footer.layout'                => 'columns',
			'footer.bg'                    => '',
			'footer.fg'                    => '',
			'footer.newsletter'            => true,
			'footer.nl_title'              => 'Letters from the {atelier}',
			'footer.nl_title@fr'           => 'Lettres de l’{atelier}',
			'footer.nl_title@ar'           => 'رسائل من {المشغل}',
			'footer.nl_text'               => 'What is in season, new bouquets and a few stories from the workbench. Once a month, never more.',
			'footer.nl_text@fr'            => 'Les fleurs de saison, les nouveaux bouquets et quelques histoires de l’atelier. Une fois par mois, pas plus.',
			'footer.nl_text@ar'            => 'زهور الموسم والباقات الجديدة وبعض الحكايات من طاولة العمل. مرة في الشهر، لا أكثر.',
			'footer.nl_double'             => true,
			'footer.about'                 => 'A small flower atelier in Marrakech. Garden roses, ranunculus and eucalyptus, hand-tied each morning and delivered across the city.',
			'footer.about@fr'              => 'Un petit atelier floral à Marrakech. Roses de jardin, renoncules et eucalyptus, noués à la main chaque matin et livrés dans toute la ville.',
			'footer.about@ar'              => 'مشغل زهور صغير في مراكش. ورود الحدائق والحوذان والأوكالبتوس، تُنسَّق يدويًا كل صباح وتُوصَّل في أنحاء المدينة.',
			'footer.columns'               => array(
				array(
					'type'  => 'menu',
					'title' => array(
						'en' => 'The shop',
						'fr' => 'La boutique',
						'ar' => 'المتجر',
					),
					'menu'  => 'loc:footer',
				),
				array(
					'type'  => 'contact',
					'title' => array(
						'en' => 'Visit the atelier',
						'fr' => 'Visiter l’atelier',
						'ar' => 'زوروا المشغل',
					),
					'menu'  => '',
				),
				array(
					'type'  => 'cities',
					'title' => array(
						'en' => 'We deliver to',
						'fr' => 'Nous livrons à',
						'ar' => 'نوصل إلى',
					),
					'menu'  => '',
				),
			),
			'footer.cities'                => "Guéliz\nHivernage\nMédina\nPalmeraie\nAgdal\nM’Hamid",
			'footer.cities@fr'             => "Guéliz\nHivernage\nMédina\nPalmeraie\nAgdal\nM’Hamid",
			'footer.cities@ar'             => "جليز\nالحي الشتوي\nالمدينة القديمة\nالنخيل\nأكدال\nالمحاميد",
			'footer.hours'                 => '',
			'footer.social'                => true,
			'footer.payments_from'         => 'shop',
			'footer.payments'              => array( 'visa', 'mastercard', 'apple-pay', 'cash' ),
			'footer.legal'                 => true,
			'footer.copyright'             => '© {year} {site}. All rights reserved.',
			'footer.copyright@fr'          => '© {year} {site}. Tous droits réservés.',
			'footer.copyright@ar'          => '© {year} {site}. جميع الحقوق محفوظة.',
			'footer.wordmark'              => '',
			'footer.top'                   => true,
			'footer.wa'                    => true,
			'footer.wa_pos'                => 'end',
			'footer.wa_msg'                => 'Hello, I would like to order flowers.',
			'footer.wa_msg@fr'             => 'Bonjour, je souhaite commander des fleurs.',
			'footer.wa_msg@ar'             => 'مرحبًا، أود طلب باقة زهور.',
		)
	);
}
add_filter( 'yf_defaults', 'yf_layout_defaults' );
