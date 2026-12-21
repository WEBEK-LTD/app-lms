<?php
/**
 * Majorelle demo page: Weddings & events.
 *
 * The deposit and planning rules repeat the Atelier demo's weddings page and
 * section 11 of the Terms & conditions. Change all three together.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'weddings',
	'title'    => array(
		'en' => 'Weddings & events',
		'fr' => 'Mariages & événements',
		'ar' => 'الأعراس والمناسبات',
	),
	'slug'     => array(
		'en' => 'weddings-events',
		'fr' => 'mariages-evenements',
		'ar' => 'الأعراس-والمناسبات',
	),
	'excerpt'  => array(
		'en' => 'Bridal bouquets, ceremony flowers, tables and henna nights in Marrakech, designed with you, quoted within one working day and set up on the day.',
		'fr' => 'Bouquets de mariée, fleurs de cérémonie, tables et soirées henné à Marrakech, imaginés avec vous, chiffrés sous un jour ouvré et installés le jour J.',
		'ar' => 'باقات العروس وزهور الحفل والطاولات وليالي الحناء في مراكش، نصمّمها معك ونرسل عرض سعرها خلال يوم عمل واحد ونركّبها يوم المناسبة.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Wedding & event flowers in Marrakech',
			'fr' => 'Fleurs de mariage et d’événement à Marrakech',
			'ar' => 'زهور الأعراس والمناسبات في مراكش',
		),
		'desc'  => array(
			'en' => 'Bridal bouquets, ceremony arches, table flowers and henna nights in riads and hotels across Marrakech. A proposal within one working day.',
			'fr' => 'Bouquets de mariée, arches, fleurs de table et soirées henné dans les riads et hôtels de Marrakech. Une proposition sous un jour ouvré.',
			'ar' => 'باقات العروس وأقواس الحفل وزهور الطاولات وليالي الحناء في رياضات وفنادق مراكش، مع اقتراح خلال يوم عمل واحد.',
		),
	),
	'sections' => array(

		/* Hero */
		array(
			'type'    => 'hero',
			'style'   => 'full',
			'tone'    => 'ink',
			'eyebrow' => array(
				'en' => 'Weddings & events',
				'fr' => 'Mariages & événements',
				'ar' => 'الأعراس والمناسبات',
			),
			'title'   => array(
				'en' => 'Flowers for the day you will {remember}',
				'fr' => 'Des fleurs pour un jour {inoubliable}',
				'ar' => 'زهور ليوم {لا يُنسى}',
			),
			'lead'    => array(
				'en' => 'A wedding in a riad, a henna night at home, an engagement dinner under the palms: we design the flowers with you, send a proposal within one working day, and set every piece up ourselves on the day, anywhere in Marrakech and the surrounding area.',
				'fr' => 'Un mariage dans un riad, une soirée henné à la maison, un dîner de fiançailles sous les palmiers : nous imaginons les fleurs avec vous, envoyons une proposition sous un jour ouvré et installons nous-mêmes chaque pièce le jour J, partout à Marrakech et dans ses environs.',
				'ar' => 'عرس في رياض، أو ليلة حناء في البيت، أو عشاء خطوبة تحت النخيل: نصمّم الزهور معك، ونرسل اقتراحنا خلال يوم عمل واحد، ونركّب كل قطعة بأنفسنا يوم المناسبة، في أي مكان في مراكش ونواحيها.',
			),
			'images'  => array(
				'product:white-and-pink-roses-box',
				'product:serenity-and-bliss',
				'product:multicolored-100-roses-in-basket',
			),
			'cta'     => array(
				array(
					'label' => array(
						'en' => 'Ask for a proposal',
						'fr' => 'Demander une proposition',
						'ar' => 'اطلب اقتراحاً',
					),
					'link'  => 'wa',
				),
				array(
					'label' => array(
						'en' => 'Write to us by email',
						'fr' => 'Nous écrire par e-mail',
						'ar' => 'راسلنا بالبريد الإلكتروني',
					),
					'link'  => 'mail',
				),
			),
		),

		/* Key facts */
		array(
			'type'  => 'features',
			'title' => array(
				'en' => 'How we {work} with couples',
				'fr' => 'Notre façon de {travailler} avec les mariés',
				'ar' => 'كيف {نعمل} مع العرسان',
			),
			'items' => array(
				array(
					'icon'  => 'mail',
					'title' => array(
						'en' => 'A proposal within one working day',
						'fr' => 'Une proposition sous un jour ouvré',
						'ar' => 'اقتراح خلال يوم عمل واحد',
					),
					'body'  => array(
						'en' => 'Every piece listed with its price, then adjusted with you until it feels right.',
						'fr' => 'Chaque pièce listée avec son prix, puis ajustée avec vous jusqu’à ce qu’elle vous ressemble.',
						'ar' => 'كل قطعة مع سعرها، ثم نعدّل الاقتراح معك حتى يناسبك.',
					),
				),
				array(
					'icon'  => 'local_shipping',
					'title' => array(
						'en' => 'Set up by our team',
						'fr' => 'Installé par notre équipe',
						'ar' => 'يركّبه فريقنا',
					),
					'body'  => array(
						'en' => 'We bring, place and check every piece, and can collect vases and stands afterwards.',
						'fr' => 'Nous apportons, plaçons et vérifions chaque pièce, et pouvons reprendre vases et supports ensuite.',
						'ar' => 'نحضر كل قطعة ونضعها ونتحقق منها، ويمكننا استرجاع المزهريات والحوامل بعد ذلك.',
					),
				),
				array(
					'icon'  => 'apartment',
					'title' => array(
						'en' => 'Riads, hotels and homes',
						'fr' => 'Riads, hôtels et maisons',
						'ar' => 'رياضات وفنادق وبيوت',
					),
					'body'  => array(
						'en' => 'From a medina courtyard to a garden in the Palmeraie. Outside Marrakech, quoted separately.',
						'fr' => 'D’un patio de la médina à un jardin de la Palmeraie. Hors de Marrakech, sur devis séparé.',
						'ar' => 'من فناء في المدينة القديمة إلى حديقة في النخيل. وخارج مراكش بعرض سعر منفصل.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array(
						'en' => 'A card with every gift',
						'fr' => 'Une carte avec chaque cadeau',
						'ar' => 'بطاقة مع كل هدية',
					),
					'body'  => array(
						'en' => 'Thank-you bouquets and boxes for guests each carry a card written by hand.',
						'fr' => 'Les bouquets et boîtes offerts aux invités portent chacun une carte écrite à la main.',
						'ar' => 'لكل باقة أو علبة شكر للضيوف بطاقتها المكتوبة باليد.',
					),
				),
			),
		),

		/* What we prepare */
		array(
			'type'    => 'cards',
			'id'      => 'what-we-prepare',
			'eyebrow' => array(
				'en' => 'No. 01 — What we prepare',
				'fr' => 'N° 01 — Ce que nous préparons',
				'ar' => 'رقم 01 — ما نحضّره',
			),
			'title'   => array(
				'en' => 'From the bouquet to the last {table}',
				'fr' => 'Du bouquet à la dernière {table}',
				'ar' => 'من الباقة إلى آخر {طاولة}',
			),
			'lead'    => array(
				'en' => 'Choose one piece or the whole celebration. Everything is made for your date, never taken from stock.',
				'fr' => 'Choisissez une seule pièce ou toute la fête. Tout est préparé pour votre date, jamais sorti d’un stock.',
				'ar' => 'اختر قطعة واحدة أو الاحتفال كله. كل شيء يُحضَّر لتاريخك، ولا شيء يُؤخذ من المخزون.',
			),
			'columns' => 3,
			'items'   => array(
				array(
					'title' => array(
						'en' => 'For the couple',
						'fr' => 'Pour les mariés',
						'ar' => 'للعروسين',
					),
					'body'  => array(
						'en' => 'The bride’s bouquet, a matching buttonhole, flowers for the hair, and lighter flowers for each change of outfit.',
						'fr' => 'Le bouquet de la mariée, une boutonnière assortie, des fleurs pour la coiffure, et des fleurs plus légères pour chaque changement de tenue.',
						'ar' => 'باقة العروس، وزهرة صدر متناسقة، وزهور للشعر، وزهور أخفّ لكل تغيير في اللباس.',
					),
					'image' => 'product:prefer-to-be-pink-bouquet',
				),
				array(
					'title' => array(
						'en' => 'For the ceremony',
						'fr' => 'Pour la cérémonie',
						'ar' => 'للحفل',
					),
					'body'  => array(
						'en' => 'An arch or a floral backdrop, the aisle, the couple’s seat and the table where you sign or cut the cake.',
						'fr' => 'Une arche ou un fond fleuri, l’allée, le siège des mariés et la table où vous signez ou coupez le gâteau.',
						'ar' => 'قوس أو خلفية من الزهور، والممر، ومقعد العروسين، والطاولة التي توقّعان عليها أو تقطعان عندها الكعكة.',
					),
					'image' => 'product:roses-and-lilies-vase',
				),
				array(
					'title' => array(
						'en' => 'For the reception',
						'fr' => 'Pour la réception',
						'ar' => 'للاستقبال',
					),
					'body'  => array(
						'en' => 'Table centrepieces, the buffet, the entrance, the stairs, and rose petals for the fountain.',
						'fr' => 'Les centres de table, le buffet, l’entrée, l’escalier, et des pétales de rose pour la fontaine.',
						'ar' => 'زينة الطاولات، والبوفيه، والمدخل، والدرج، وبتلات الورد للنافورة.',
					),
					'image' => 'product:pure-serenity',
				),
				array(
					'title' => array(
						'en' => 'For the henna night',
						'fr' => 'Pour la soirée henné',
						'ar' => 'لليلة الحناء',
					),
					'body'  => array(
						'en' => 'Roses around the henna tray and the bride’s seat, in the colours of the evening.',
						'fr' => 'Des roses autour du plateau de henné et du siège de la mariée, aux couleurs de la soirée.',
						'ar' => 'ورود حول صينية الحناء ومقعد العروس، بألوان السهرة.',
					),
					'image' => 'product:golden-bloom-delight',
				),
				array(
					'title' => array(
						'en' => 'For the guests',
						'fr' => 'Pour les invités',
						'ar' => 'للضيوف',
					),
					'body'  => array(
						'en' => 'Small bouquets, boxes of roses or satin roses as a thank-you, each with its own handwritten card.',
						'fr' => 'De petits bouquets, des boîtes de roses ou de roses en satin en remerciement, chacun avec sa carte écrite à la main.',
						'ar' => 'باقات صغيرة أو علب ورود طبيعية أو ساتان للشكر، لكل منها بطاقتها المكتوبة باليد.',
					),
					'image' => 'product:satin-blush-roses',
				),
				array(
					'title' => array(
						'en' => 'Engagements and family dinners',
						'fr' => 'Fiançailles et dîners de famille',
						'ar' => 'الخطوبة وعشاءات العائلة',
					),
					'body'  => array(
						'en' => 'Rose arrangements for the table and the gifts carried to the family, from a single basket to a whole room.',
						'fr' => 'Des compositions de roses pour la table et les cadeaux portés à la famille, d’un seul panier à toute une pièce.',
						'ar' => 'تنسيقات ورود للمائدة وللهدايا التي تُحمل إلى العائلة، من سلة واحدة إلى قاعة كاملة.',
					),
					'image' => 'product:multicolored-100-roses-in-basket',
				),
			),
		),

		/* Bridal bouquets */
		array(
			'type'    => 'split',
			'id'      => 'bridal',
			'eyebrow' => array(
				'en' => 'No. 02 — The bride',
				'fr' => 'N° 02 — La mariée',
				'ar' => 'رقم 02 — العروس',
			),
			'title'   => array(
				'en' => 'The bridal {bouquet}',
				'fr' => 'Le bouquet de la {mariée}',
				'ar' => 'باقة {العروس}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A bridal bouquet is the one piece that will be in every photograph, so we start from the dress, not from the flowers. Send us a picture of it, or describe the fabric, the colour and the neckline, and tell us how tall you are: a bouquet should sit comfortably at the waist, never hide the dress.</p>
<ul>
<li><strong>The shape.</strong> A round, hand-tied bouquet of roses; a looser, garden-style bunch with trailing greenery; or a single variety, all ivory or all blush, for a very clean look.</li>
<li><strong>The colours.</strong> White, ivory and cream with a white dress; soft pink and peach for warmth; deep red for a bold evening. We match the buttonhole to the bouquet.</li>
<li><strong>Each outfit.</strong> Many Moroccan brides change outfits several times during the night. We can prepare lighter flowers for each change, chosen with the colours of each caftan or takchita, and work alongside your negafa so that nothing clashes.</li>
<li><strong>The morning.</strong> The bouquet arrives at your house or hotel on the day, standing in water, with a note on how to keep it fresh until you leave.</li>
</ul>
<p>Hold it a little below the waist, stems pointing down, elbows relaxed. And keep it in water whenever you put it down: a bouquet that drinks between photographs looks as fresh at midnight as it did at noon.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Le bouquet de la mariée est la seule pièce présente sur toutes les photos : nous partons donc de la robe, pas des fleurs. Envoyez-nous une photo, ou décrivez-nous le tissu, la couleur et l’encolure, et dites-nous votre taille : un bouquet doit se tenir naturellement à hauteur de taille, sans jamais cacher la robe.</p>
<ul>
<li><strong>La forme.</strong> Un bouquet rond de roses noué main ; une botte plus libre, façon jardin, avec un feuillage retombant ; ou une seule variété, tout ivoire ou tout rose poudré, pour une ligne très épurée.</li>
<li><strong>Les couleurs.</strong> Blanc, ivoire et crème avec une robe blanche ; rose tendre et pêche pour plus de chaleur ; rouge profond pour une soirée affirmée. La boutonnière est assortie au bouquet.</li>
<li><strong>Chaque tenue.</strong> Beaucoup de mariées marocaines changent plusieurs fois de tenue pendant la nuit. Nous pouvons préparer des fleurs plus légères pour chaque changement, choisies avec les couleurs de chaque caftan ou takchita, en lien avec votre négafa pour que rien ne jure.</li>
<li><strong>Le matin.</strong> Le bouquet arrive chez vous ou à votre hôtel le jour même, dans l’eau, avec une note pour le garder frais jusqu’au départ.</li>
</ul>
<p>Tenez-le un peu sous la taille, tiges vers le bas, coudes détendus. Et remettez-le dans l’eau chaque fois que vous le posez : un bouquet qui boit entre deux photos est aussi frais à minuit qu’à midi.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>باقة العروس هي القطعة الوحيدة التي تظهر في كل الصور، لذلك نبدأ من الفستان لا من الزهور. أرسلي لنا صورته، أو صفي لنا القماش واللون وفتحة العنق، وأخبرينا بطولك: فالباقة يجب أن تستقرّ براحة عند الخصر، ولا تخفي الفستان أبداً.</p>
<ul>
<li><strong>الشكل.</strong> باقة ورود مستديرة مربوطة باليد، أو حزمة أكثر حرية على طراز الحديقة مع أوراق متدلية، أو صنف واحد، عاجي كله أو وردي فاتح كله، لمظهر نقيّ جداً.</li>
<li><strong>الألوان.</strong> الأبيض والعاجي والكريمي مع فستان أبيض، والوردي الهادئ والخوخي لدفء أكثر، والأحمر القاني لسهرة جريئة. ونجعل زهرة الصدر متناسقة مع الباقة.</li>
<li><strong>كل لباس.</strong> كثير من العرائس المغربيات يغيّرن لباسهن مرات عدة خلال الليلة. يمكننا تحضير زهور أخفّ لكل تغيير، تُختار بألوان كل قفطان أو تكشيطة، بالتنسيق مع النكّافة حتى لا يتنافر شيء.</li>
<li><strong>الصباح.</strong> تصل الباقة إلى بيتك أو فندقك يوم العرس، قائمة في الماء، مع ملاحظة عن كيفية الحفاظ على نضارتها حتى موعد الخروج.</li>
</ul>
<p>أمسكيها أسفل الخصر بقليل، والسيقان إلى الأسفل، والمرفقان مسترخيان. وأعيديها إلى الماء كلما وضعتها: فالباقة التي تشرب بين الصور تبقى نضرة عند منتصف الليل كما كانت عند الظهر.</p>
HTML
				,
			),
			'image'   => 'product:prefer-to-be-pink-bouquet',
		),

		/* Ceremony */
		array(
			'type'    => 'split',
			'id'      => 'ceremony',
			'flip'    => true,
			'eyebrow' => array(
				'en' => 'No. 03 — The ceremony',
				'fr' => 'N° 03 — La cérémonie',
				'ar' => 'رقم 03 — الحفل',
			),
			'title'   => array(
				'en' => 'Arches, aisles and the couple’s {seat}',
				'fr' => 'Arches, allées et {siège} des mariés',
				'ar' => 'الأقواس والممرات و{مقعد} العروسين',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>The ceremony is where guests look longest, so it is where the flowers do the most work. We plan it from where people will sit and where the photographer will stand.</p>
<ul>
<li><strong>An arch or a backdrop.</strong> A full arch of roses and greenery, a half-arch that leaves the view open, or a wall of flowers behind the couple. In a riad, we build it in sections so that it passes through the doors of the medina.</li>
<li><strong>The aisle.</strong> Low arrangements at the end of each row, lanterns dressed with flowers, or a path of petals. Low is better than tall here: nobody wants to look at a wedding through stems.</li>
<li><strong>The couple’s seat.</strong> Flowers around the sofa or throne where the couple receives their guests, in the colours of the evening and the outfits.</li>
<li><strong>The small tables.</strong> The table for the cake, the signing, the welcome drinks: each gets a smaller piece from the same family as the rest.</li>
</ul>
<p>Outdoors, we choose heavier vases and secure each piece, because the evening breeze across a rooftop or a garden is stronger than it looks at four in the afternoon.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>La cérémonie est l’endroit que les invités regardent le plus longtemps : c’est là que les fleurs travaillent le plus. Nous la pensons depuis les places des invités et l’endroit où se tiendra le photographe.</p>
<ul>
<li><strong>Une arche ou un fond fleuri.</strong> Une arche pleine de roses et de feuillage, une demi-arche qui laisse la vue dégagée, ou un mur de fleurs derrière les mariés. Dans un riad, nous la montons en plusieurs éléments pour qu’elle passe les portes de la médina.</li>
<li><strong>L’allée.</strong> De petites compositions au bout de chaque rang, des lanternes habillées de fleurs, ou un chemin de pétales. Ici, bas vaut mieux que haut : personne ne veut regarder un mariage à travers des tiges.</li>
<li><strong>Le siège des mariés.</strong> Des fleurs autour du canapé ou du trône où les mariés reçoivent leurs invités, aux couleurs de la soirée et des tenues.</li>
<li><strong>Les petites tables.</strong> La table du gâteau, de la signature, de l’accueil : chacune reçoit une pièce plus petite, de la même famille que le reste.</li>
</ul>
<p>En extérieur, nous choisissons des vases plus lourds et fixons chaque pièce, car la brise du soir sur une terrasse ou dans un jardin est plus forte qu’elle n’en a l’air à seize heures.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>الحفل هو المكان الذي يطيل الضيوف النظر إليه، ولذلك تعمل فيه الزهور أكثر من أي مكان آخر. نخطّط له انطلاقاً من أماكن جلوس الضيوف والموضع الذي سيقف فيه المصوّر.</p>
<ul>
<li><strong>قوس أو خلفية.</strong> قوس كامل من الورود والخضرة، أو نصف قوس يترك المنظر مفتوحاً، أو جدار من الزهور خلف العروسين. وفي الرياض نبنيه على أجزاء حتى يمرّ من أبواب المدينة القديمة.</li>
<li><strong>الممر.</strong> تنسيقات منخفضة عند طرف كل صف، أو فوانيس مزيّنة بالزهور، أو طريق من البتلات. والمنخفض هنا أفضل من العالي: لا أحد يريد أن يشاهد عرساً من خلال السيقان.</li>
<li><strong>مقعد العروسين.</strong> زهور حول الأريكة أو العرش الذي يستقبل فيه العروسان ضيوفهما، بألوان السهرة والأزياء.</li>
<li><strong>الطاولات الصغيرة.</strong> طاولة الكعكة والتوقيع والاستقبال: لكل منها قطعة أصغر من العائلة نفسها التي ينتمي إليها باقي الزينة.</li>
</ul>
<p>وفي الهواء الطلق نختار مزهريات أثقل ونثبّت كل قطعة، فنسيم المساء على السطح أو في الحديقة أقوى مما يبدو في الرابعة بعد الظهر.</p>
HTML
				,
			),
			'image'   => 'product:roses-and-lilies-vase',
		),

		/* Tables */
		array(
			'type'    => 'split',
			'id'      => 'tables',
			'eyebrow' => array(
				'en' => 'No. 04 — The tables',
				'fr' => 'N° 04 — Les tables',
				'ar' => 'رقم 04 — الطاولات',
			),
			'title'   => array(
				'en' => 'Tables where people can {talk}',
				'fr' => 'Des tables où l’on peut {parler}',
				'ar' => 'طاولات يمكن {الحديث} حولها',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A centrepiece has one rule: guests must be able to see each other across it. Everything else follows from the shape of the tables and the length of the evening.</p>
<ul>
<li><strong>Round tables:</strong> a low, generous arrangement in the centre, under the line of sight, with room around it for plates, glasses and the tea service.</li>
<li><strong>Long tables:</strong> a line of small vases and bowls along the middle, or a few tall pieces on slender stands that rise above the guests’ eyes.</li>
<li><strong>The buffet and the entrance:</strong> larger arrangements that can be seen from across the room, and that do not mind being looked at for five hours.</li>
<li><strong>The fountain:</strong> rose petals on the water of a riad’s fountain, added just before guests arrive so that they are still fresh.</li>
</ul>
<p>Tell us the colour of the tablecloths, the china and the chairs. Flowers chosen against a white cloth can look quite different on gold or burgundy, and we would rather know before than discover it at set-up.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Un centre de table n’a qu’une règle : les invités doivent pouvoir se voir par-dessus. Tout le reste découle de la forme des tables et de la longueur de la soirée.</p>
<ul>
<li><strong>Tables rondes :</strong> une composition basse et généreuse au centre, sous la ligne du regard, avec de la place autour pour les assiettes, les verres et le service à thé.</li>
<li><strong>Tables longues :</strong> une ligne de petits vases et de coupes au milieu, ou quelques grandes pièces sur des pieds fins qui s’élèvent au-dessus des yeux des invités.</li>
<li><strong>Le buffet et l’entrée :</strong> des compositions plus grandes, visibles de l’autre bout de la salle, et qui supportent d’être regardées pendant cinq heures.</li>
<li><strong>La fontaine :</strong> des pétales de rose sur l’eau de la fontaine du riad, déposés juste avant l’arrivée des invités pour qu’ils restent frais.</li>
</ul>
<p>Dites-nous la couleur des nappes, de la vaisselle et des chaises. Des fleurs choisies sur une nappe blanche peuvent paraître bien différentes sur du doré ou du bordeaux, et nous préférons le savoir avant que de le découvrir à l’installation.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>لزينة الطاولة قاعدة واحدة: أن يرى الضيوف بعضهم بعضاً من فوقها. وكل ما عدا ذلك يتبع شكل الطاولات وطول السهرة.</p>
<ul>
<li><strong>الطاولات المستديرة:</strong> تنسيق منخفض وسخيّ في الوسط، تحت مستوى النظر، مع مساحة حوله للصحون والكؤوس وصينية الشاي.</li>
<li><strong>الطاولات الطويلة:</strong> صفّ من المزهريات والأوعية الصغيرة على امتداد الوسط، أو بعض القطع الطويلة على حوامل رفيعة ترتفع فوق مستوى أعين الضيوف.</li>
<li><strong>البوفيه والمدخل:</strong> تنسيقات أكبر تُرى من الطرف الآخر للقاعة، وتحتمل أن تُتأمَّل خمس ساعات.</li>
<li><strong>النافورة:</strong> بتلات ورد على ماء نافورة الرياض، تُنثر قبيل وصول الضيوف لتبقى نضرة.</li>
</ul>
<p>أخبرنا بلون مفارش الطاولات والأواني والكراسي. فالزهور المختارة على مفرش أبيض قد تبدو مختلفة تماماً على الذهبي أو العنّابي، ونفضّل أن نعرف ذلك مسبقاً على أن نكتشفه أثناء التركيب.</p>
HTML
				,
			),
			'image'   => 'product:pure-serenity',
		),

		/* Henna night */
		array(
			'type'    => 'split',
			'id'      => 'henna',
			'flip'    => true,
			'tone'    => 'blush',
			'eyebrow' => array(
				'en' => 'No. 05 — The henna night',
				'fr' => 'N° 05 — La soirée henné',
				'ar' => 'رقم 05 — ليلة الحناء',
			),
			'title'   => array(
				'en' => 'An evening for the {henna}',
				'fr' => 'Une soirée pour le {henné}',
				'ar' => 'سهرة {الحناء}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>The henna night is more intimate than the wedding: the bride, the women of both families, music, and the henna drawn slowly on her hands. The flowers should feel close and warm rather than grand.</p>
<ul>
<li><strong>The henna tray.</strong> Roses and small blooms around the tray, the candles and the bowls, so that the moment the henna is applied looks as beautiful in photographs as it feels in the room.</li>
<li><strong>The bride’s seat.</strong> Flowers framing the place where she sits, chosen with the colour of her outfit for the evening, often green and gold, sometimes pink or white.</li>
<li><strong>Around the room.</strong> Low arrangements on the side tables and the tea trays, nothing that blocks the dancing.</li>
<li><strong>For the women who came.</strong> Small boxes of roses or satin roses to thank them, each with a card in the hand of the family.</li>
</ul>
<p>We also prepare the gifts carried to the bride’s family before the wedding: a basket of roses or a box of flowers alongside the trays of sweets, in the colours you choose.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>La soirée henné est plus intime que le mariage : la mariée, les femmes des deux familles, la musique, et le henné dessiné lentement sur ses mains. Les fleurs doivent être proches et chaleureuses plutôt que grandioses.</p>
<ul>
<li><strong>Le plateau de henné.</strong> Des roses et de petites fleurs autour du plateau, des bougies et des coupelles, pour que l’instant où l’on pose le henné soit aussi beau en photo qu’il l’est dans la pièce.</li>
<li><strong>Le siège de la mariée.</strong> Des fleurs qui encadrent la place où elle s’assoit, choisies avec la couleur de sa tenue du soir, souvent vert et or, parfois rose ou blanc.</li>
<li><strong>Autour de la pièce.</strong> Des compositions basses sur les tables d’appoint et les plateaux à thé, rien qui gêne la danse.</li>
<li><strong>Pour les femmes venues.</strong> De petites boîtes de roses ou de roses en satin pour les remercier, chacune avec une carte écrite de la main de la famille.</li>
</ul>
<p>Nous préparons aussi les cadeaux portés à la famille de la mariée avant le mariage : un panier de roses ou une boîte de fleurs aux côtés des plateaux de douceurs, dans les couleurs de votre choix.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>ليلة الحناء أكثر حميمية من العرس: العروس ونساء العائلتين والموسيقى، والحناء تُنقش ببطء على يديها. لذلك ينبغي أن تكون الزهور قريبة ودافئة لا فخمة.</p>
<ul>
<li><strong>صينية الحناء.</strong> ورود وزهور صغيرة حول الصينية والشموع والأوعية، حتى تكون لحظة وضع الحناء جميلة في الصور كما هي في القاعة.</li>
<li><strong>مقعد العروس.</strong> زهور تؤطّر المكان الذي تجلس فيه، تُختار بلون لباسها في تلك الليلة، وكثيراً ما يكون أخضر وذهبياً، وأحياناً وردياً أو أبيض.</li>
<li><strong>في أرجاء القاعة.</strong> تنسيقات منخفضة على الطاولات الجانبية وصواني الشاي، ولا شيء يعيق الرقص.</li>
<li><strong>للنساء الحاضرات.</strong> علب صغيرة من الورود الطبيعية أو الساتان لشكرهن، لكل منها بطاقة بخطّ العائلة.</li>
</ul>
<p>ونحضّر أيضاً الهدايا التي تُحمل إلى عائلة العروس قبل العرس: سلة ورود أو علبة زهور إلى جانب أطباق الحلويات، بالألوان التي تختارها.</p>
HTML
				,
			),
			'image'   => 'product:golden-bloom-delight',
		),

		/* Venues */
		array(
			'type'    => 'split',
			'id'      => 'venues',
			'eyebrow' => array(
				'en' => 'No. 06 — Venues',
				'fr' => 'N° 06 — Les lieux',
				'ar' => 'رقم 06 — الأماكن',
			),
			'title'   => array(
				'en' => 'Riads, hotels and {gardens}',
				'fr' => 'Riads, hôtels et {jardins}',
				'ar' => 'رياضات وفنادق و{حدائق}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Every venue in Marrakech asks for something different, and we plan the set-up around it before we plan a single flower.</p>
<ul>
<li><strong>Riads in the medina.</strong> Cars stop at the nearest gate; from there, everything is carried by hand through the lanes. We allow for that time, build large pieces in sections that pass through narrow doors, and ask the riad which hours we can work in the courtyard.</li>
<li><strong>Hotels and palaces.</strong> We work with the hotel’s events team on access, the service entrance, set-up times and where we can prepare. Send us their contact and we arrange the rest directly.</li>
<li><strong>Villas and gardens</strong> in the Palmeraie or on the Route de l’Ourika. Space is generous, but the sun and the evening wind are too: we choose flowers and vases that hold up outside.</li>
<li><strong>Your own home.</strong> For an engagement or a henna night, we come the afternoon before or the morning of, and leave the house as we found it.</li>
</ul>
<p>Delivery and set-up outside Marrakech are quoted separately. Tell us the place and we include it in the proposal.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Chaque lieu de Marrakech demande quelque chose de différent, et nous organisons l’installation autour de lui avant de penser à la première fleur.</p>
<ul>
<li><strong>Les riads de la médina.</strong> Les voitures s’arrêtent à la porte la plus proche ; de là, tout est porté à la main dans les ruelles. Nous prévoyons ce temps, montons les grandes pièces en éléments qui passent les portes étroites, et demandons au riad à quelles heures nous pouvons travailler dans le patio.</li>
<li><strong>Les hôtels et palais.</strong> Nous voyons avec l’équipe événementielle de l’hôtel l’accès, l’entrée de service, les horaires d’installation et l’endroit où nous pouvons préparer. Transmettez-nous leur contact, nous organisons le reste directement.</li>
<li><strong>Les villas et jardins</strong> de la Palmeraie ou de la route de l’Ourika. L’espace est généreux, mais le soleil et le vent du soir aussi : nous choisissons des fleurs et des vases qui tiennent dehors.</li>
<li><strong>Chez vous.</strong> Pour des fiançailles ou une soirée henné, nous venons la veille après-midi ou le matin même, et laissons la maison comme nous l’avons trouvée.</li>
</ul>
<p>La livraison et l’installation hors de Marrakech font l’objet d’un devis séparé. Indiquez-nous le lieu, nous l’intégrons à la proposition.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>لكل مكان في مراكش متطلباته الخاصة، ونخطّط للتركيب حوله قبل أن نفكّر في أول زهرة.</p>
<ul>
<li><strong>رياضات المدينة القديمة.</strong> تتوقف السيارات عند أقرب باب، ومن هناك يُحمل كل شيء باليد عبر الأزقة. نحسب حساب هذا الوقت، ونبني القطع الكبيرة على أجزاء تمرّ من الأبواب الضيقة، ونسأل الرياض عن الساعات التي يمكننا العمل فيها في الفناء.</li>
<li><strong>الفنادق والقصور.</strong> ننسّق مع فريق المناسبات في الفندق بشأن الدخول ومدخل الخدمة ومواعيد التركيب والمكان الذي يمكننا التحضير فيه. أرسل لنا جهة الاتصال لديهم، ونتكفّل بالباقي مباشرة.</li>
<li><strong>الفيلات والحدائق</strong> في النخيل أو على طريق أوريكا. المساحة واسعة، لكن الشمس وريح المساء كذلك: نختار زهوراً ومزهريات تصمد في الخارج.</li>
<li><strong>بيتك.</strong> لخطوبة أو ليلة حناء، نأتي عصر اليوم السابق أو صباح اليوم نفسه، ونترك البيت كما وجدناه.</li>
</ul>
<p>التوصيل والتركيب خارج مراكش لهما عرض سعر منفصل. أخبرنا بالمكان وسنضمّنه في الاقتراح.</p>
HTML
				,
			),
			'image'   => 'product:multicolored-100-roses-in-basket',
		),

		/* How a project works */
		array(
			'type'    => 'steps',
			'id'      => 'how-it-works',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 07 — Step by step',
				'fr' => 'N° 07 — Étape par étape',
				'ar' => 'رقم 07 — خطوة بخطوة',
			),
			'title'   => array(
				'en' => 'How a project {works}',
				'fr' => 'Comment se déroule un {projet}',
				'ar' => 'كيف يسير {المشروع}',
			),
			'lead'    => array(
				'en' => 'From your first message to the last vase collected, this is the path every wedding and event follows.',
				'fr' => 'De votre premier message au dernier vase repris, voici le chemin que suit chaque mariage et chaque événement.',
				'ar' => 'من رسالتك الأولى إلى آخر مزهرية نستردّها، هذا هو المسار الذي يتّبعه كل عرس وكل مناسبة.',
			),
			'items'   => array(
				array(
					'icon'  => 'chat',
					'title' => array(
						'en' => 'Tell us about the event',
						'fr' => 'Parlez-nous de l’événement',
						'ar' => 'حدّثنا عن المناسبة',
					),
					'body'  => array(
						'en' => 'The date, the place, the number of guests, your colours and a rough budget. Photos you like help a great deal.',
						'fr' => 'La date, le lieu, le nombre d’invités, vos couleurs et un budget approximatif. Des photos qui vous plaisent nous aident beaucoup.',
						'ar' => 'التاريخ والمكان وعدد الضيوف وألوانك وميزانية تقريبية. والصور التي تعجبك تساعدنا كثيراً.',
					),
				),
				array(
					'icon'  => 'mail',
					'title' => array(
						'en' => 'We send a proposal',
						'fr' => 'Nous envoyons une proposition',
						'ar' => 'نرسل اقتراحاً',
					),
					'body'  => array(
						'en' => 'A list of pieces with their prices, usually within one working day. We adjust it with you until it feels right.',
						'fr' => 'La liste des pièces avec leurs prix, en général sous un jour ouvré. Nous l’ajustons avec vous jusqu’à ce qu’elle vous ressemble.',
						'ar' => 'قائمة بالقطع وأسعارها، عادةً خلال يوم عمل واحد، ونعدّلها معك حتى تناسبك.',
					),
				),
				array(
					'icon'  => 'verified',
					'title' => array(
						'en' => 'You confirm with a deposit',
						'fr' => 'Vous confirmez avec un acompte',
						'ar' => 'تؤكّد بدفع عربون',
					),
					'body'  => array(
						'en' => 'A deposit of 50% of the written quote reserves the date and the flowers.',
						'fr' => 'Un acompte de 50 % du devis écrit réserve la date et les fleurs.',
						'ar' => 'عربون قدره 50% من عرض السعر المكتوب يحجز التاريخ والزهور.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array(
						'en' => 'We fix the final details',
						'fr' => 'Nous arrêtons les derniers détails',
						'ar' => 'نحسم التفاصيل الأخيرة',
					),
					'body'  => array(
						'en' => 'The number of pieces can change until 7 days before the event. The balance is due no later than 3 days before.',
						'fr' => 'Le nombre de pièces peut changer jusqu’à 7 jours avant l’événement. Le solde est dû au plus tard 3 jours avant.',
						'ar' => 'يمكن تعديل عدد القطع حتى 7 أيام قبل المناسبة، ويُدفع الباقي قبلها بثلاثة أيام على الأقل.',
					),
				),
				array(
					'icon'  => 'local_florist',
					'title' => array(
						'en' => 'We set up on the day',
						'fr' => 'Nous installons le jour J',
						'ar' => 'نركّب يوم المناسبة',
					),
					'body'  => array(
						'en' => 'Our team brings, places and checks every piece at the time agreed with the venue.',
						'fr' => 'Notre équipe apporte, place et vérifie chaque pièce à l’heure convenue avec le lieu.',
						'ar' => 'يحضر فريقنا كل قطعة ويضعها ويتحقق منها في الموعد المتفق عليه مع المكان.',
					),
				),
				array(
					'icon'  => 'redeem',
					'title' => array(
						'en' => 'We collect afterwards',
						'fr' => 'Nous reprenons ensuite',
						'ar' => 'نسترجع بعد ذلك',
					),
					'body'  => array(
						'en' => 'Vases and stands can be collected after the event, at a time agreed in advance.',
						'fr' => 'Vases et supports peuvent être repris après l’événement, à une heure convenue à l’avance.',
						'ar' => 'يمكن استرجاع المزهريات والحوامل بعد المناسبة، في موعد يُتفق عليه مسبقاً.',
					),
				),
			),
		),

		/* Timeline */
		array(
			'type'  => 'table',
			'id'    => 'timeline',
			'title' => array(
				'en' => 'Your {timeline}',
				'fr' => 'Votre {calendrier}',
				'ar' => 'جدولك {الزمني}',
			),
			'lead'  => array(
				'en' => 'The dates that matter, counted back from the day of the event.',
				'fr' => 'Les dates qui comptent, à rebours depuis le jour de l’événement.',
				'ar' => 'التواريخ المهمة، معدودةً رجوعاً من يوم المناسبة.',
			),
			'head'  => array(
				array( 'en' => 'When', 'fr' => 'Quand', 'ar' => 'متى' ),
				array( 'en' => 'What happens', 'fr' => 'Ce qui se passe', 'ar' => 'ما يحدث' ),
			),
			'rows'  => array(
				array(
					array( 'en' => 'As early as you can', 'fr' => 'Le plus tôt possible', 'ar' => 'في أبكر وقت ممكن' ),
					array( 'en' => 'Write to us. For spring and autumn weekends, two to three months ahead is ideal.', 'fr' => 'Écrivez-nous. Pour les week-ends de printemps et d’automne, deux à trois mois à l’avance, c’est idéal.', 'ar' => 'راسلنا. لعطل نهاية الأسبوع في الربيع والخريف، الأفضل قبل شهرين إلى ثلاثة.' ),
				),
				array(
					array( 'en' => 'Within one working day', 'fr' => 'Sous un jour ouvré', 'ar' => 'خلال يوم عمل واحد' ),
					array( 'en' => 'You receive our proposal: every piece and its price.', 'fr' => 'Vous recevez notre proposition : chaque pièce et son prix.', 'ar' => 'يصلك اقتراحنا: كل قطعة وسعرها.' ),
				),
				array(
					array( 'en' => 'On confirmation', 'fr' => 'À la confirmation', 'ar' => 'عند التأكيد' ),
					array( 'en' => 'A deposit of 50% of the quote reserves the date and the flowers.', 'fr' => 'Un acompte de 50 % du devis réserve la date et les fleurs.', 'ar' => 'عربون قدره 50% من عرض السعر يحجز التاريخ والزهور.' ),
				),
				array(
					array( 'en' => 'More than 30 days before', 'fr' => 'Plus de 30 jours avant', 'ar' => 'قبل أكثر من 30 يوماً' ),
					array( 'en' => 'If you cancel, the deposit is refunded minus any costs already incurred. After that, the deposit is kept.', 'fr' => 'En cas d’annulation, l’acompte est remboursé, déduction faite des frais déjà engagés. Au-delà, il reste acquis.', 'ar' => 'إذا ألغيت، يُردّ العربون بعد خصم المصاريف التي صُرفت. وبعد ذلك يبقى العربون مكتسباً.' ),
				),
				array(
					array( 'en' => '7 days before', 'fr' => '7 jours avant', 'ar' => 'قبل 7 أيام' ),
					array( 'en' => 'Last day to change the number of pieces.', 'fr' => 'Dernier jour pour modifier le nombre de pièces.', 'ar' => 'آخر يوم لتعديل عدد القطع.' ),
				),
				array(
					array( 'en' => '3 days before, at the latest', 'fr' => '3 jours avant, au plus tard', 'ar' => 'قبل 3 أيام على الأكثر' ),
					array( 'en' => 'The balance is due.', 'fr' => 'Le solde est dû.', 'ar' => 'يُستحقّ دفع الباقي.' ),
				),
				array(
					array( 'en' => 'The day', 'fr' => 'Le jour J', 'ar' => 'يوم المناسبة' ),
					array( 'en' => 'Flowers prepared that day, delivered and set up at the time agreed with the venue.', 'fr' => 'Les fleurs sont préparées le jour même, livrées et installées à l’heure convenue avec le lieu.', 'ar' => 'تُحضَّر الزهور في اليوم نفسه، وتُوصَّل وتُركَّب في الموعد المتفق عليه مع المكان.' ),
				),
				array(
					array( 'en' => 'After the event', 'fr' => 'Après l’événement', 'ar' => 'بعد المناسبة' ),
					array( 'en' => 'Vases and stands collected, if agreed in the quote.', 'fr' => 'Vases et supports repris, si c’est prévu au devis.', 'ar' => 'استرجاع المزهريات والحوامل، إن نصّ على ذلك عرض السعر.' ),
				),
			),
			'note'  => array(
				'en' => 'These rules are those of our Terms & conditions, section 11 (Weddings, events and custom orders). Your written quote also applies.',
				'fr' => 'Ces règles sont celles de nos conditions générales, article 11 (Mariages, événements et créations sur mesure). Votre devis écrit s’applique également.',
				'ar' => 'هذه القواعد هي قواعد الشروط والأحكام، البند 11 (الأعراس والمناسبات والأعمال حسب الطلب)، ويسري عليك كذلك عرض السعر المكتوب.',
			),
		),

		/* What we need from you */
		array(
			'type'  => 'features',
			'id'    => 'what-we-need',
			'title' => array(
				'en' => 'What we {need} from you',
				'fr' => 'Ce dont nous avons {besoin}',
				'ar' => 'ما {نحتاجه} منك',
			),
			'items' => array(
				array(
					'icon'  => 'schedule',
					'title' => array(
						'en' => 'The date and the times',
						'fr' => 'La date et les horaires',
						'ar' => 'التاريخ والمواعيد',
					),
					'body'  => array(
						'en' => 'When guests arrive, and when the venue lets us in to set up.',
						'fr' => 'L’heure d’arrivée des invités, et celle à laquelle le lieu nous laisse installer.',
						'ar' => 'موعد وصول الضيوف، والموعد الذي يسمح لنا فيه المكان بالتركيب.',
					),
				),
				array(
					'icon'  => 'apartment',
					'title' => array(
						'en' => 'The venue and a contact there',
						'fr' => 'Le lieu et un contact sur place',
						'ar' => 'المكان وجهة اتصال فيه',
					),
					'body'  => array(
						'en' => 'The address, the nearest gate for a riad, and the name of the events manager or planner.',
						'fr' => 'L’adresse, la porte la plus proche pour un riad, et le nom du responsable événementiel ou de l’organisateur.',
						'ar' => 'العنوان، وأقرب باب إن كان رياضاً، واسم مسؤول المناسبات أو منظّم الحفل.',
					),
				),
				array(
					'icon'  => 'celebration',
					'title' => array(
						'en' => 'Guests and tables',
						'fr' => 'Invités et tables',
						'ar' => 'الضيوف والطاولات',
					),
					'body'  => array(
						'en' => 'How many people, how many tables, round or long, and the colour of the cloths.',
						'fr' => 'Combien de personnes, combien de tables, rondes ou longues, et la couleur des nappes.',
						'ar' => 'عدد الأشخاص وعدد الطاولات، مستديرة أم طويلة، ولون المفارش.',
					),
				),
				array(
					'icon'  => 'favorite',
					'title' => array(
						'en' => 'Your colours and pictures',
						'fr' => 'Vos couleurs et vos images',
						'ar' => 'ألوانك وصورك',
					),
					'body'  => array(
						'en' => 'Photos you love, the dress, the outfits, and anything you would rather avoid.',
						'fr' => 'Les photos que vous aimez, la robe, les tenues, et ce que vous préférez éviter.',
						'ar' => 'الصور التي تحبها، والفستان، والأزياء، وما تفضّل تجنّبه.',
					),
				),
				array(
					'icon'  => 'workspace_premium',
					'title' => array(
						'en' => 'A budget',
						'fr' => 'Un budget',
						'ar' => 'ميزانية',
					),
					'body'  => array(
						'en' => 'Even a rough one. It lets us propose what will look generous rather than stretched.',
						'fr' => 'Même approximatif. Il nous permet de proposer ce qui paraîtra généreux plutôt que tendu.',
						'ar' => 'ولو تقريبية، فهي تتيح لنا اقتراح ما يبدو سخيّاً لا متكلّفاً.',
					),
				),
				array(
					'icon'  => 'healing',
					'title' => array(
						'en' => 'Allergies and pets',
						'fr' => 'Allergies et animaux',
						'ar' => 'الحساسية والحيوانات',
					),
					'body'  => array(
						'en' => 'Tell us if a guest is allergic or if there are cats at the venue: we will leave out lilies and strong scents.',
						'fr' => 'Prévenez-nous si un invité est allergique ou s’il y a des chats sur place : nous écarterons les lys et les parfums forts.',
						'ar' => 'أخبرنا إن كان أحد الضيوف يعاني حساسية أو كانت في المكان قطط، فنستبعد الزنابق والروائح القوية.',
					),
				),
			),
		),

		/* Deposit and planning rules */
		array(
			'type'    => 'prose',
			'id'      => 'rules',
			'eyebrow' => array(
				'en' => 'No. 08 — The rules',
				'fr' => 'N° 08 — Les règles',
				'ar' => 'رقم 08 — القواعد',
			),
			'title'   => array(
				'en' => 'Deposit and {planning}',
				'fr' => 'Acompte et {organisation}',
				'ar' => 'العربون و{التخطيط}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>We keep the rules short and the same for everyone, so that you know exactly where you stand from the first message.</p>
<ul>
<li><strong>A written quote.</strong> For every event and custom order, we send you a written quote listing each piece and its price.</li>
<li><strong>A 50% deposit.</strong> The booking is confirmed by a deposit of 50% of the quote. It reserves the date and the flowers.</li>
<li><strong>The balance.</strong> The remaining 50% is due no later than 3 days before the event.</li>
<li><strong>Cancelling.</strong> If you cancel more than 30 days before the event, the deposit is refunded minus any costs already incurred. If you cancel later, the deposit is kept.</li>
<li><strong>Changes.</strong> The number of pieces can be changed until 7 days before the event.</li>
<li><strong>Seasonal flowers.</strong> Some flowers are seasonal. If one you love is not available on your date, we suggest the closest alternative.</li>
<li><strong>Outside Marrakech.</strong> Delivery and set-up outside Marrakech are quoted separately.</li>
<li><strong>Booking early.</strong> Write to us as early as you can: for spring and autumn weekends, two to three months ahead is ideal.</li>
</ul>
<p>These rules are set out in our Terms &amp; conditions (section 11, Weddings, events and custom orders). Orders for weddings and events are also governed by the quote we send you.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Nos règles sont courtes et les mêmes pour tous, pour que vous sachiez exactement où vous en êtes dès le premier message.</p>
<ul>
<li><strong>Un devis écrit.</strong> Pour chaque événement et chaque création sur mesure, nous vous adressons un devis écrit qui détaille chaque pièce et son prix.</li>
<li><strong>Un acompte de 50 %.</strong> La réservation est confirmée par un acompte de 50 % du devis. Il réserve la date et les fleurs.</li>
<li><strong>Le solde.</strong> Les 50 % restants sont dus au plus tard 3 jours avant l’événement.</li>
<li><strong>L’annulation.</strong> En cas d’annulation plus de 30 jours avant l’événement, l’acompte est remboursé, déduction faite des frais déjà engagés ; au-delà, il reste acquis.</li>
<li><strong>Les modifications.</strong> Le nombre de pièces peut être modifié jusqu’à 7 jours avant l’événement.</li>
<li><strong>Les fleurs de saison.</strong> Certaines fleurs sont saisonnières. Si celle que vous aimez n’est pas disponible à votre date, nous proposons l’alternative la plus proche.</li>
<li><strong>Hors de Marrakech.</strong> La livraison et l’installation hors de Marrakech font l’objet d’un devis séparé.</li>
<li><strong>Réserver tôt.</strong> Écrivez-nous le plus tôt possible : pour les week-ends de printemps et d’automne, deux à trois mois à l’avance, c’est idéal.</li>
</ul>
<p>Ces règles figurent dans nos conditions générales (article 11, Mariages, événements et créations sur mesure). Les commandes de mariage et d’événement sont aussi régies par le devis que nous vous adressons.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>نُبقي قواعدنا قصيرة وواحدة للجميع، حتى تعرف موقفك بدقة منذ الرسالة الأولى.</p>
<ul>
<li><strong>عرض سعر مكتوب.</strong> لكل مناسبة ولكل عمل حسب الطلب، نرسل لك عرض سعر مكتوباً يفصّل كل قطعة وسعرها.</li>
<li><strong>عربون 50%.</strong> يُؤكَّد الحجز بعربون قدره 50% من عرض السعر، وهو يحجز التاريخ والزهور.</li>
<li><strong>الباقي.</strong> تُدفع الـ50% المتبقية قبل المناسبة بثلاثة أيام على الأقل.</li>
<li><strong>الإلغاء.</strong> إذا ألغيت قبل المناسبة بأكثر من 30 يوماً، يُردّ العربون بعد خصم المصاريف التي صُرفت، وبعد ذلك يبقى العربون مكتسباً.</li>
<li><strong>التعديلات.</strong> يمكن تعديل عدد القطع حتى 7 أيام قبل المناسبة.</li>
<li><strong>الزهور الموسمية.</strong> بعض الزهور موسمية، وإن لم تتوفر زهرتك المفضلة في تاريخك، نقترح أقرب بديل لها.</li>
<li><strong>خارج مراكش.</strong> التوصيل والتركيب خارج مراكش لهما عرض سعر منفصل.</li>
<li><strong>الحجز المبكر.</strong> راسلنا في أبكر وقت ممكن: لعطل نهاية الأسبوع في الربيع والخريف، الأفضل قبل شهرين إلى ثلاثة.</li>
</ul>
<p>هذه القواعد واردة في الشروط والأحكام (البند 11، الأعراس والمناسبات والأعمال حسب الطلب)، وتخضع طلبات الأعراس والمناسبات أيضاً لعرض السعر الذي نرسله لك.</p>
HTML
				,
			),
		),

		/* Quote */
		array(
			'type'  => 'quote',
			'tone'  => 'majorelle',
			'text'  => array(
				'en' => 'A wedding is not a catalogue order. We start from the place, the light and the people, and the flowers follow.',
				'fr' => 'Un mariage n’est pas une commande sur catalogue. Nous partons du lieu, de la lumière et des gens, et les fleurs suivent.',
				'ar' => 'العرس ليس طلباً من كتالوج. نبدأ من المكان والضوء والناس، ثم تأتي الزهور.',
			),
			'by'    => array(
				'en' => 'The Kech Flora atelier, Marrakech',
				'fr' => 'L’atelier Kech Flora, Marrakech',
				'ar' => 'مشغل Kech Flora، مراكش',
			),
			'image' => 'product:white-and-pink-roses-box',
		),

		/* Products */
		array(
			'type'   => 'products',
			'title'  => array(
				'en' => 'For the {wedding} week',
				'fr' => 'Pour la semaine du {mariage}',
				'ar' => 'لأسبوع {العرس}',
			),
			'lead'   => array(
				'en' => 'Pieces from the shop that families order around a wedding: boxes with the couple’s initials, baskets for the family visit, roses that last for the guests.',
				'fr' => 'Des pièces de la boutique que les familles commandent autour d’un mariage : boîtes aux initiales des mariés, paniers pour la visite à la famille, roses qui durent pour les invités.',
				'ar' => 'قطع من المتجر تطلبها العائلات حول العرس: علب بالأحرف الأولى لاسمي العروسين، وسلال لزيارة العائلة، وورود تدوم للضيوف.',
			),
			'source' => array(
				'slugs' => array(
					'pink-and-white-roses-initial-flower-box',
					'white-and-red-roses-box-with-numbers',
					'white-and-pink-roses-box',
					'multicolored-100-roses-in-basket',
					'serenity-and-bliss',
					'satin-blush-roses',
					'i-love-you-trio-luxury-box',
					'chocolate-heart',
				),
			),
			'limit'  => 8,
			'layout' => 'carousel',
		),

		/* FAQ */
		array(
			'type'  => 'faq',
			'title' => array(
				'en' => 'Wedding {questions}',
				'fr' => 'Vos {questions} de mariage',
				'ar' => 'أسئلة {الأعراس}',
			),
			'items' => array(
				array(
					'q' => array(
						'en' => 'How far ahead should we write to you?',
						'fr' => 'Combien de temps à l’avance faut-il vous écrire ?',
						'ar' => 'قبل كم من الوقت ينبغي أن نراسلكم؟',
					),
					'a' => array(
						'en' => '<p>As early as you can. For spring and autumn weekends, two to three months ahead is ideal. For a smaller event or a henna night at home, a few weeks is often enough: ask us, and we will tell you honestly whether the date is still open.</p>',
						'fr' => '<p>Le plus tôt possible. Pour les week-ends de printemps et d’automne, deux à trois mois à l’avance, c’est idéal. Pour un événement plus petit ou une soirée henné à la maison, quelques semaines suffisent souvent : demandez-nous, nous vous dirons franchement si la date est encore libre.</p>',
						'ar' => '<p>في أبكر وقت ممكن. لعطل نهاية الأسبوع في الربيع والخريف، الأفضل قبل شهرين إلى ثلاثة. ولمناسبة أصغر أو ليلة حناء في البيت، تكفي في الغالب بضعة أسابيع: اسألنا وسنخبرك بصراحة إن كان التاريخ ما زال متاحاً.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How much is the deposit, and when is the balance due?',
						'fr' => 'Quel est le montant de l’acompte, et quand le solde est-il dû ?',
						'ar' => 'كم العربون، ومتى يُدفع الباقي؟',
					),
					'a' => array(
						'en' => '<p>The deposit is 50% of the written quote and confirms the booking. The balance is due no later than 3 days before the event.</p>',
						'fr' => '<p>L’acompte est de 50 % du devis écrit et confirme la réservation. Le solde est dû au plus tard 3 jours avant l’événement.</p>',
						'ar' => '<p>العربون 50% من عرض السعر المكتوب، وبه يُؤكَّد الحجز. ويُدفع الباقي قبل المناسبة بثلاثة أيام على الأقل.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'What happens if we have to cancel?',
						'fr' => 'Que se passe-t-il si nous devons annuler ?',
						'ar' => 'ماذا يحدث إن اضطررنا إلى الإلغاء؟',
					),
					'a' => array(
						'en' => '<p>If you cancel more than 30 days before the event, we refund the deposit minus any costs already incurred. If you cancel later, the deposit is kept, because by then the flowers have been reserved for you.</p>',
						'fr' => '<p>Si vous annulez plus de 30 jours avant l’événement, nous remboursons l’acompte, déduction faite des frais déjà engagés. Si vous annulez plus tard, l’acompte reste acquis, car les fleurs ont alors été réservées pour vous.</p>',
						'ar' => '<p>إذا ألغيت قبل المناسبة بأكثر من 30 يوماً، نردّ العربون بعد خصم المصاريف التي صُرفت. وإن ألغيت بعد ذلك يبقى العربون مكتسباً، لأن الزهور تكون قد حُجزت لك.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can we change the number of tables after confirming?',
						'fr' => 'Pouvons-nous changer le nombre de tables après confirmation ?',
						'ar' => 'هل يمكننا تغيير عدد الطاولات بعد التأكيد؟',
					),
					'a' => array(
						'en' => '<p>Yes, the number of pieces can change until 7 days before the event. We update the quote and the balance accordingly.</p>',
						'fr' => '<p>Oui, le nombre de pièces peut changer jusqu’à 7 jours avant l’événement. Nous mettons à jour le devis et le solde en conséquence.</p>',
						'ar' => '<p>نعم، يمكن تغيير عدد القطع حتى 7 أيام قبل المناسبة، ونحدّث عرض السعر والمبلغ المتبقي تبعاً لذلك.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'What if the flower we want is not in season?',
						'fr' => 'Et si la fleur que nous voulons n’est pas de saison ?',
						'ar' => 'وإن لم تكن الزهرة التي نريدها في موسمها؟',
					),
					'a' => array(
						'en' => '<p>We tell you when we send the proposal, and suggest the closest alternative in colour and shape. Flowers are natural, and an honest substitute chosen early is far better than a surprise on the day.</p>',
						'fr' => '<p>Nous vous le disons dès la proposition et suggérons l’alternative la plus proche en couleur et en forme. Les fleurs sont naturelles, et un remplacement honnête choisi tôt vaut bien mieux qu’une surprise le jour J.</p>',
						'ar' => '<p>نخبرك بذلك حين نرسل الاقتراح، ونقترح أقرب بديل في اللون والشكل. فالزهور طبيعية، والبديل الصادق الذي يُختار مبكراً أفضل بكثير من مفاجأة يوم العرس.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Do you work with wedding planners and hotels?',
						'fr' => 'Travaillez-vous avec les organisateurs de mariage et les hôtels ?',
						'ar' => 'هل تعملون مع منظّمي الأعراس والفنادق؟',
					),
					'a' => array(
						'en' => '<p>Yes. Give us the contact of your planner, your negafa or the hotel’s events team, and we coordinate access, set-up times and colours with them directly.</p>',
						'fr' => '<p>Oui. Transmettez-nous le contact de votre organisateur, de votre négafa ou de l’équipe événementielle de l’hôtel, et nous coordonnons directement avec eux l’accès, les horaires d’installation et les couleurs.</p>',
						'ar' => '<p>نعم. أرسل لنا جهة الاتصال لدى منظّم العرس أو النكّافة أو فريق المناسبات في الفندق، وننسّق معهم مباشرة الدخول ومواعيد التركيب والألوان.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Do you set up outside Marrakech?',
						'fr' => 'Installez-vous hors de Marrakech ?',
						'ar' => 'هل تركّبون خارج مراكش؟',
					),
					'a' => array(
						'en' => '<p>We work across Marrakech and the surrounding area. Delivery and set-up outside Marrakech are quoted separately: tell us the place and we include it in the proposal.</p>',
						'fr' => '<p>Nous intervenons dans tout Marrakech et ses environs. La livraison et l’installation hors de Marrakech font l’objet d’un devis séparé : indiquez-nous le lieu, nous l’intégrons à la proposition.</p>',
						'ar' => '<p>نعمل في كل أنحاء مراكش ونواحيها. أما التوصيل والتركيب خارج مراكش فلهما عرض سعر منفصل: أخبرنا بالمكان وسنضمّنه في الاقتراح.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'In which language can we plan with you?',
						'fr' => 'Dans quelle langue pouvons-nous organiser avec vous ?',
						'ar' => 'بأي لغة يمكننا التخطيط معكم؟',
					),
					'a' => array(
						'en' => '<p>In Arabic, French or English, by WhatsApp or email, whichever is easiest for you and your family. Cards for guests can be written in any of the three.</p>',
						'fr' => '<p>En arabe, en français ou en anglais, sur WhatsApp ou par e-mail, comme c’est le plus simple pour vous et votre famille. Les cartes des invités peuvent être écrites dans l’une des trois langues.</p>',
						'ar' => '<p>بالعربية أو الفرنسية أو الإنجليزية، عبر واتساب أو البريد الإلكتروني، بحسب ما هو أيسر لك ولعائلتك. ويمكن كتابة بطاقات الضيوف بأي من اللغات الثلاث.</p>',
					),
				),
			),
		),

		/* CTA */
		array(
			'type'  => 'cta',
			'tone'  => 'ink',
			'title' => array(
				'en' => 'Tell us about your {day}',
				'fr' => 'Parlez-nous de votre {journée}',
				'ar' => 'حدّثنا عن {يومك}',
			),
			'body'  => array(
				'en' => '<p>Write to us[yf_store_if field="whatsapp"] on WhatsApp at [yf_store field="whatsapp" link="1"][/yf_store_if][yf_store_if field="whatsapp,email"] or[/yf_store_if][yf_store_if field="email"] by email at [yf_store field="email" link="1"][/yf_store_if] with the date, the venue, the number of guests, your colours and a rough budget. A florist answers, and the proposal follows within one working day.</p>',
				'fr' => '<p>Écrivez-nous[yf_store_if field="whatsapp"] sur WhatsApp au [yf_store field="whatsapp" link="1"][/yf_store_if][yf_store_if field="whatsapp,email"] ou[/yf_store_if][yf_store_if field="email"] par e-mail à [yf_store field="email" link="1"][/yf_store_if] en indiquant la date, le lieu, le nombre d’invités, vos couleurs et un budget approximatif. Un fleuriste vous répond, et la proposition suit sous un jour ouvré.</p>',
				'ar' => '<p>راسلنا[yf_store_if field="whatsapp"] على واتساب على [yf_store field="whatsapp" link="1"][/yf_store_if][yf_store_if field="whatsapp,email"] أو[/yf_store_if][yf_store_if field="email"] بالبريد الإلكتروني على [yf_store field="email" link="1"][/yf_store_if] مع التاريخ والمكان وعدد الضيوف وألوانك وميزانية تقريبية. يجيبك بائع زهور، ويصلك الاقتراح خلال يوم عمل واحد.</p>',
			),
			'cta'   => array(
				array(
					'label' => array(
						'en' => 'WhatsApp',
						'fr' => 'WhatsApp',
						'ar' => 'واتساب',
					),
					'link'  => 'wa',
				),
				array(
					'label' => array(
						'en' => 'Email',
						'fr' => 'E-mail',
						'ar' => 'البريد الإلكتروني',
					),
					'link'  => 'mail',
				),
				array(
					'label' => array(
						'en' => 'All contact details',
						'fr' => 'Toutes nos coordonnées',
						'ar' => 'كل بيانات التواصل',
					),
					'link'  => 'page:contact',
				),
			),
			'image' => 'product:white-and-pink-roses-box',
		),
	),
);
