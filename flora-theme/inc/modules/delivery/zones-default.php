<?php
/**
 * The default delivery zones: Morocco, Kech Flora's Marrakech in detail
 * (same day, by the shop's own drivers) and the big cities by courier the
 * next day. Prices in MAD (the base currency). Returned raw; zones.php
 * sanitises it.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_n = static function ( $id, $en, $fr, $ar, array $extra = array(), array $children = array() ) {
	return array_merge(
		array(
			'id'       => $id,
			'name'     => array(
				'en' => $en,
				'fr' => $fr,
				'ar' => $ar,
			),
			'enabled'  => true,
			'children' => $children,
		),
		$extra
	);
};
$yf_p = static function ( $price, array $more = array() ) {
	return array_merge( array( 'price' => $price ), $more );
};

$yf_courier_note = array(
	'en' => 'Delivered the next day by our courier partner, in a cooled box.',
	'fr' => 'Livré le lendemain par notre transporteur partenaire, en boîte réfrigérée.',
	'ar' => 'يتم التوصيل في اليوم التالي عبر شريكنا في الشحن، داخل علبة مبرّدة.',
);

return array(
	$yf_n(
		'ma',
		'Morocco',
		'Maroc',
		'المغرب',
		array(
			'code'         => 'MA',
			'price'        => 150,
			'min_order'    => 0,
			'lead_minutes' => 1200,
			'same_day'     => false,
			'next_day'     => true,
		),
		array(
			$yf_n(
				'marrakech',
				'Marrakech',
				'Marrakech',
				'مراكش',
				array(
					'price'        => 40,
					'free_over'    => 600,
					'lead_minutes' => 120,
					'same_day'     => true,
					'next_day'     => true,
					'note'         => array(
						'en' => 'Hand-delivered by our own drivers, wrapped in kraft and ribbon.',
						'fr' => 'Livré en main propre par nos chauffeurs, emballé de kraft et de ruban.',
						'ar' => 'يوصلها سائقونا يداً بيد، ملفوفة بورق الكرافت والشريط.',
					),
				),
				array(
					$yf_n( 'gueliz', 'Guéliz', 'Guéliz', 'جليز', $yf_p( 30 ) ),
					$yf_n( 'hivernage', 'Hivernage', 'Hivernage', 'الحي الشتوي', $yf_p( 30 ) ),
					$yf_n( 'semlalia', 'Semlalia', 'Semlalia', 'السملالية', $yf_p( 35 ) ),
					$yf_n(
						'medina',
						'Médina',
						'Médina',
						'المدينة القديمة',
						$yf_p(
							40,
							array(
								'note' => array(
									'en' => 'In the narrow derbs our driver meets the recipient at the nearest gate or square. Add a landmark.',
									'fr' => 'Dans les derbs étroits, notre chauffeur retrouve le destinataire à la porte ou la place la plus proche. Ajoutez un repère.',
									'ar' => 'في الدروب الضيقة يلتقي سائقنا بالمستلم عند أقرب باب أو ساحة. أضف علامة مميزة.',
								),
							)
						)
					),
					$yf_n( 'agdal', 'Agdal', 'Agdal', 'أكدال', $yf_p( 40 ) ),
					$yf_n( 'daoudiate', 'Daoudiate', 'Daoudiate', 'الداوديات', $yf_p( 40 ) ),
					$yf_n( 'menara', 'Ménara', 'Ménara', 'المنارة', $yf_p( 40 ) ),
					$yf_n( 'amerchich', 'Amerchich', 'Amerchich', 'أمرشيش', $yf_p( 45 ) ),
					$yf_n( 'targa', 'Targa', 'Targa', 'تاركة', $yf_p( 50 ) ),
					$yf_n( 'sidi-youssef-ben-ali', 'Sidi Youssef Ben Ali', 'Sidi Youssef Ben Ali', 'سيدي يوسف بن علي', $yf_p( 50 ) ),
					$yf_n( 'massira', 'Massira', 'Massira', 'المسيرة', $yf_p( 60 ) ),
					$yf_n( 'mhamid', 'M’hamid', 'M’hamid', 'المحاميد', $yf_p( 60 ) ),
					$yf_n( 'sidi-ghanem', 'Sidi Ghanem', 'Sidi Ghanem', 'سيدي غانم', $yf_p( 60 ) ),
					$yf_n( 'azli', 'Azli', 'Azli', 'أزلي', $yf_p( 60 ) ),
					$yf_n( 'route-de-casablanca', 'Route de Casablanca', 'Route de Casablanca', 'طريق الدار البيضاء', $yf_p( 60 ) ),
					$yf_n( 'palmeraie', 'Palmeraie', 'Palmeraie', 'النخيل', $yf_p( 70, array( 'lead_minutes' => 180 ) ) ),
					$yf_n( 'route-de-fes', 'Route de Fès', 'Route de Fès', 'طريق فاس', $yf_p( 70, array( 'lead_minutes' => 180 ) ) ),
					$yf_n( 'route-de-l-ourika', 'Route de l’Ourika', 'Route de l’Ourika', 'طريق أوريكا', $yf_p( 80, array( 'lead_minutes' => 180, 'cutoff' => '13:00' ) ) ),
					$yf_n( 'tamansourt', 'Tamansourt', 'Tamansourt', 'تامنصورت', $yf_p( 80, array( 'lead_minutes' => 180, 'cutoff' => '13:00' ) ) ),
					$yf_n( 'other-marrakech', 'Another neighbourhood', 'Autre quartier', 'حي آخر', $yf_p( 80, array( 'lead_minutes' => 180 ) ) ),
				)
			),
			$yf_n(
				'casablanca',
				'Casablanca',
				'Casablanca',
				'الدار البيضاء',
				array( 'price' => 120, 'min_order' => 300, 'note' => $yf_courier_note ),
				array(
					$yf_n( 'maarif', 'Maârif', 'Maârif', 'المعاريف' ),
					$yf_n( 'anfa', 'Anfa', 'Anfa', 'أنفا' ),
					$yf_n( 'gauthier', 'Gauthier', 'Gauthier', 'غوتييه' ),
					$yf_n( 'ain-diab', 'Aïn Diab', 'Aïn Diab', 'عين الذئاب' ),
					$yf_n( 'bourgogne', 'Bourgogne', 'Bourgogne', 'بوركون' ),
					$yf_n( 'californie', 'Californie', 'Californie', 'كاليفورنيا', $yf_p( 140 ) ),
				)
			),
			$yf_n(
				'rabat',
				'Rabat',
				'Rabat',
				'الرباط',
				array( 'price' => 120, 'min_order' => 300, 'note' => $yf_courier_note ),
				array(
					$yf_n( 'agdal-rabat', 'Agdal', 'Agdal', 'أكدال' ),
					$yf_n( 'hassan', 'Hassan', 'Hassan', 'حسان' ),
					$yf_n( 'souissi', 'Souissi', 'Souissi', 'السويسي' ),
					$yf_n( 'hay-riad', 'Hay Riad', 'Hay Riad', 'حي الرياض' ),
				)
			),
			$yf_n(
				'tangier',
				'Tangier',
				'Tanger',
				'طنجة',
				array( 'price' => 150, 'min_order' => 300, 'note' => $yf_courier_note ),
				array(
					$yf_n( 'tangier-centre', 'City centre', 'Centre-ville', 'وسط المدينة' ),
					$yf_n( 'malabata', 'Malabata', 'Malabata', 'مالاباطا' ),
					$yf_n( 'marshan', 'Marshan', 'Marshan', 'مرشان' ),
				)
			),
			$yf_n(
				'agadir',
				'Agadir',
				'Agadir',
				'أكادير',
				array( 'price' => 110, 'min_order' => 300, 'note' => $yf_courier_note ),
				array(
					$yf_n( 'founty', 'Founty', 'Founty', 'فونتي' ),
					$yf_n( 'talborjt', 'Talborjt', 'Talborjt', 'تالبرجت' ),
					$yf_n( 'hay-mohammadi', 'Hay Mohammadi', 'Hay Mohammadi', 'الحي المحمدي' ),
				)
			),
			$yf_n(
				'fes',
				'Fez',
				'Fès',
				'فاس',
				array( 'price' => 130, 'min_order' => 300, 'note' => $yf_courier_note ),
				array(
					$yf_n( 'ville-nouvelle', 'Ville Nouvelle', 'Ville Nouvelle', 'المدينة الجديدة' ),
					$yf_n( 'fes-el-bali', 'Fès el-Bali', 'Fès el-Bali', 'فاس البالي' ),
					$yf_n( 'route-d-imouzzer', 'Route d’Imouzzer', 'Route d’Imouzzer', 'طريق إيموزار' ),
				)
			),
			$yf_n(
				'essaouira',
				'Essaouira',
				'Essaouira',
				'الصويرة',
				array( 'price' => 90, 'min_order' => 250, 'lead_minutes' => 1080, 'note' => $yf_courier_note ),
				array(
					$yf_n( 'essaouira-medina', 'Médina', 'Médina', 'المدينة القديمة' ),
					$yf_n( 'diabat', 'Diabat', 'Diabat', 'الديابات' ),
				)
			),
		)
	),
);
