<?php
/**
 * Majorelle demo page: Corporate & bulk gifts.
 *
 * Prices in the options table are the catalogue's regular prices
 * (demo/catalog.json). Update them if the products change.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'corporate',
	'title'    => array(
		'en' => 'Corporate & bulk gifts',
		'fr' => 'Cadeaux d’entreprise',
		'ar' => 'هدايا الشركات',
	),
	'slug'     => array(
		'en' => 'corporate-gifts',
		'fr' => 'cadeaux-entreprise',
		'ar' => 'هدايا-الشركات',
	),
	'excerpt'  => array(
		'en' => 'Flowers, plants and gift baskets for hotels, offices, events and clients, with a card written by hand for each person and one invoice in your company’s name.',
		'fr' => 'Fleurs, plantes et paniers cadeaux pour hôtels, bureaux, événements et clients, avec une carte écrite à la main pour chacun et une facture au nom de votre société.',
		'ar' => 'زهور ونباتات وسلال هدايا للفنادق والمكاتب والمناسبات والعملاء، مع بطاقة مكتوبة باليد لكل شخص وفاتورة واحدة باسم شركتك.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Corporate flowers & gift baskets in Marrakech',
			'fr' => 'Fleurs et paniers cadeaux d’entreprise à Marrakech',
			'ar' => 'زهور وسلال هدايا الشركات في مراكش',
		),
		'desc'  => array(
			'en' => 'Hotel and office flowers, weekly arrangements, client gifts and year-end baskets in Marrakech. One invoice, a handwritten card for each gift.',
			'fr' => 'Fleurs pour hôtels et bureaux, compositions hebdomadaires, cadeaux clients et paniers de fin d’année à Marrakech. Une facture, une carte par cadeau.',
			'ar' => 'زهور الفنادق والمكاتب، وتنسيقات أسبوعية، وهدايا العملاء وسلال نهاية السنة في مراكش. فاتورة واحدة وبطاقة مكتوبة باليد لكل هدية.',
		),
	),
	'sections' => array(

		/* Hero */
		array(
			'type'    => 'hero',
			'style'   => 'split',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'Corporate & bulk gifts',
				'fr' => 'Cadeaux d’entreprise',
				'ar' => 'هدايا الشركات',
			),
			'title'   => array(
				'en' => 'Gifts for clients, teams and {guests}',
				'fr' => 'Des cadeaux pour vos clients, vos équipes et vos {hôtes}',
				'ar' => 'هدايا للعملاء وفرق العمل و{الضيوف}',
			),
			'lead'    => array(
				'en' => 'A basket for each client at the end of the year, fresh flowers in the lobby every Monday, a bouquet for a colleague’s new baby: we prepare corporate gifts in Marrakech, write a card for every person, and send one invoice in your company’s name.',
				'fr' => 'Un panier pour chaque client en fin d’année, des fleurs fraîches dans le hall chaque lundi, un bouquet pour la naissance chez un collègue : nous préparons vos cadeaux d’entreprise à Marrakech, écrivons une carte pour chaque personne et envoyons une seule facture au nom de votre société.',
				'ar' => 'سلة لكل عميل في نهاية السنة، وزهور طبيعية في البهو كل اثنين، وباقة لمولود زميل جديد: نحضّر هدايا الشركات في مراكش، ونكتب بطاقة لكل شخص، ونرسل فاتورة واحدة باسم شركتك.',
			),
			'image'   => 'product:gourmet-coffee-chocolate-basket',
			'cta'     => array(
				array(
					'label' => array(
						'en' => 'Ask for a quote',
						'fr' => 'Demander un devis',
						'ar' => 'اطلب عرض سعر',
					),
					'link'  => 'mail',
				),
				array(
					'label' => array(
						'en' => 'See corporate gifts',
						'fr' => 'Voir les cadeaux d’entreprise',
						'ar' => 'تصفّح هدايا الشركات',
					),
					'link'  => 'cat:corporate-bulk-gifts',
				),
			),
		),

		/* Key facts */
		array(
			'type'  => 'features',
			'title' => array(
				'en' => 'Why it is {simple}',
				'fr' => 'Pourquoi c’est {simple}',
				'ar' => 'لماذا هو أمر {بسيط}',
			),
			'items' => array(
				array(
					'icon'  => 'verified',
					'title' => array(
						'en' => 'One contact, one invoice',
						'fr' => 'Un contact, une facture',
						'ar' => 'جهة تواصل واحدة وفاتورة واحدة',
					),
					'body'  => array(
						'en' => 'A quote and one invoice in your company’s name, with its ICE number.',
						'fr' => 'Un devis et une facture unique au nom de votre société, avec son numéro ICE.',
						'ar' => 'عرض سعر وفاتورة واحدة باسم شركتك مع رقم التعريف الموحد (ICE).',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array(
						'en' => 'A card for each person',
						'fr' => 'Une carte pour chacun',
						'ar' => 'بطاقة لكل شخص',
					),
					'body'  => array(
						'en' => 'Written by hand, in ink, with your message and your company’s name.',
						'fr' => 'Écrite à la main, à l’encre, avec votre message et le nom de votre société.',
						'ar' => 'مكتوبة باليد وبالحبر، مع رسالتك واسم شركتك.',
					),
				),
				array(
					'icon'  => 'redeem',
					'title' => array(
						'en' => 'Quantity prices',
						'fr' => 'Des prix selon la quantité',
						'ar' => 'أسعار حسب الكمية',
					),
					'body'  => array(
						'en' => '5% off from 5 corporate gifts, 10% from 10 and 15% from 20, applied in the cart.',
						'fr' => '5 % dès 5 cadeaux d’entreprise, 10 % dès 10 et 15 % dès 20, appliqués dans le panier.',
						'ar' => 'خصم 5% من 5 هدايا للشركات، و10% من 10، و15% من 20، يُطبَّق في السلة.',
					),
				),
				array(
					'icon'  => 'local_shipping',
					'title' => array(
						'en' => 'Delivery planned with you',
						'fr' => 'Une livraison organisée avec vous',
						'ar' => 'توصيل نخطط له معك',
					),
					'body'  => array(
						'en' => 'Several addresses on the same day, or a single delivery to your office.',
						'fr' => 'Plusieurs adresses le même jour, ou une seule livraison à vos bureaux.',
						'ar' => 'عدة عناوين في اليوم نفسه، أو توصيلة واحدة إلى مكتبك.',
					),
				),
			),
		),

		/* Who we work with */
		array(
			'type'    => 'cards',
			'eyebrow' => array(
				'en' => 'No. 01 — Who orders from us',
				'fr' => 'N° 01 — Qui nous commande',
				'ar' => 'رقم 01 — من يطلب منا',
			),
			'title'   => array(
				'en' => 'Four kinds of {orders}',
				'fr' => 'Quatre sortes de {commandes}',
				'ar' => 'أربعة أنواع من {الطلبات}',
			),
			'columns' => 4,
			'items'   => array(
				array(
					'title' => array(
						'en' => 'Hotels and riads',
						'fr' => 'Hôtels et riads',
						'ar' => 'الفنادق والرياضات',
					),
					'body'  => array(
						'en' => 'Reception and lobby flowers on a schedule, and flowers in the room for a guest’s birthday or honeymoon.',
						'fr' => 'Des fleurs pour l’accueil et le hall selon un calendrier, et des fleurs en chambre pour l’anniversaire ou la lune de miel d’un client.',
						'ar' => 'زهور للاستقبال والبهو وفق جدول، وزهور في الغرفة لعيد ميلاد نزيل أو شهر عسله.',
					),
					'image' => 'product:serenity-and-bliss',
				),
				array(
					'title' => array(
						'en' => 'Offices',
						'fr' => 'Bureaux',
						'ar' => 'المكاتب',
					),
					'body'  => array(
						'en' => 'Weekly flowers for the front desk, plants for a new floor, a thank-you for a team.',
						'fr' => 'Des fleurs chaque semaine pour l’accueil, des plantes pour un nouvel étage, un merci à une équipe.',
						'ar' => 'زهور أسبوعية لمكتب الاستقبال، ونباتات لطابق جديد، وشكر لفريق عمل.',
					),
					'image' => 'product:plante-kentia',
				),
				array(
					'title' => array(
						'en' => 'Events and launches',
						'fr' => 'Événements et lancements',
						'ar' => 'المناسبات وإطلاق المنتجات',
					),
					'body'  => array(
						'en' => 'Table flowers for a dinner or a seminar, bouquets for speakers, gifts for guests.',
						'fr' => 'Des fleurs de table pour un dîner ou un séminaire, des bouquets pour les intervenants, des cadeaux pour les invités.',
						'ar' => 'زهور طاولات لعشاء أو ندوة، وباقات للمتحدثين، وهدايا للضيوف.',
					),
					'image' => 'product:ethereal-elegance-with-3-white-lilies',
				),
				array(
					'title' => array(
						'en' => 'Client gifts',
						'fr' => 'Cadeaux clients',
						'ar' => 'هدايا العملاء',
					),
					'body'  => array(
						'en' => 'Baskets of coffee, chocolates, nuts and fruit for the end of the year or a signed contract.',
						'fr' => 'Des paniers de café, chocolats, fruits secs et fruits pour la fin d’année ou un contrat signé.',
						'ar' => 'سلال القهوة والشوكولاتة والمكسرات والفواكه لنهاية السنة أو لعقد موقَّع.',
					),
					'image' => 'product:sweetmomentsgiftbasket',
				),
			),
		),

		/* Hotels */
		array(
			'type'    => 'split',
			'id'      => 'hotels',
			'eyebrow' => array(
				'en' => 'No. 02 — Hotels and riads',
				'fr' => 'N° 02 — Hôtels et riads',
				'ar' => 'رقم 02 — الفنادق والرياضات',
			),
			'title'   => array(
				'en' => 'For the lobby, and for the {room}',
				'fr' => 'Pour le hall, et pour la {chambre}',
				'ar' => 'للبهو، و{للغرفة}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A guest notices the flowers at reception before they notice almost anything else. We prepare arrangements for lobbies, reception desks, restaurants and riad courtyards, sized for the space and changed on the day you choose.</p>
<ul>
<li><strong>Public spaces.</strong> A large vase arrangement for the lobby, smaller pieces for the desk and the restaurant tables, and something low and wide for a courtyard where guests look down from the galleries.</li>
<li><strong>For a guest.</strong> When a guest celebrates a birthday, an anniversary or a honeymoon, your concierge can order flowers, a box of roses or a cake for the room. Ordered before 15:00, it can arrive the same day; give us the guest’s name and room number and we deliver to reception.</li>
<li><strong>Guests ordering from abroad.</strong> Many of our orders come from people who want flowers waiting in a room in Marrakech. We call reception before delivering, and follow your rules for access.</li>
</ul>
<p>Tell us the style of the house, the colours of the walls and the light in each space. A palm-filled courtyard and a white marble lobby want very different flowers.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Un client remarque les fleurs de l’accueil avant presque tout le reste. Nous préparons des compositions pour les halls, les comptoirs de réception, les restaurants et les patios de riad, à la mesure de l’espace et renouvelées le jour de votre choix.</p>
<ul>
<li><strong>Les espaces communs.</strong> Une grande composition en vase pour le hall, des pièces plus petites pour le comptoir et les tables du restaurant, et une composition basse et large pour un patio que les clients regardent depuis les galeries.</li>
<li><strong>Pour un client.</strong> Quand un client fête un anniversaire, des noces ou une lune de miel, votre concierge peut commander des fleurs, une boîte de roses ou un gâteau pour la chambre. Commandé avant 15 h, il peut arriver le jour même ; donnez-nous le nom du client et le numéro de chambre, nous livrons à la réception.</li>
<li><strong>Les commandes venues de l’étranger.</strong> Beaucoup de nos commandes viennent de personnes qui veulent que des fleurs attendent dans une chambre à Marrakech. Nous appelons la réception avant de livrer et suivons vos règles d’accès.</li>
</ul>
<p>Décrivez-nous le style de la maison, la couleur des murs et la lumière de chaque espace. Un patio planté de palmiers et un hall de marbre blanc n’appellent pas du tout les mêmes fleurs.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>يلاحظ النزيل زهور الاستقبال قبل أي شيء آخر تقريباً. نحضّر تنسيقات للبهو ومكاتب الاستقبال والمطاعم وأفنية الرياضات، بحجم يناسب المكان، وتُجدَّد في اليوم الذي تختاره.</p>
<ul>
<li><strong>الفضاءات المشتركة.</strong> تنسيق كبير في مزهرية للبهو، وقطع أصغر لمكتب الاستقبال وطاولات المطعم، وتنسيق منخفض وعريض لفناء ينظر إليه النزلاء من الأروقة.</li>
<li><strong>لنزيل بعينه.</strong> حين يحتفل نزيل بعيد ميلاد أو ذكرى زواج أو شهر عسل، يمكن لمسؤول الكونسيرج أن يطلب زهوراً أو علبة ورود أو كعكة للغرفة. وإن طُلبت قبل 15:00 يمكن أن تصل في اليوم نفسه؛ أعطنا اسم النزيل ورقم غرفته ونوصلها إلى الاستقبال.</li>
<li><strong>الطلبات القادمة من الخارج.</strong> كثير من طلباتنا يأتي من أشخاص يريدون أن تنتظر الزهور في غرفة بمراكش. نتصل بالاستقبال قبل التوصيل ونتّبع قواعد الدخول لديكم.</li>
</ul>
<p>صف لنا طابع المكان وألوان الجدران والضوء في كل فضاء، ففناء مزروع بالنخيل وبهو من الرخام الأبيض يحتاجان إلى زهور مختلفة تماماً.</p>
HTML
				,
			),
			'image'   => 'product:pure-serenity',
		),

		/* Weekly flowers */
		array(
			'type'    => 'split',
			'id'      => 'weekly',
			'flip'    => true,
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 03 — Every week',
				'fr' => 'N° 03 — Chaque semaine',
				'ar' => 'رقم 03 — كل أسبوع',
			),
			'title'   => array(
				'en' => 'Recurring {weekly} flowers',
				'fr' => 'Des fleurs chaque {semaine}',
				'ar' => 'زهور {أسبوعية} منتظمة',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>For a reception desk, a showroom, a clinic waiting room or a restaurant, fresh flowers on a fixed day are simpler than ordering each time. We agree the arrangement once, then bring it on schedule.</p>
<ul>
<li><strong>The rhythm.</strong> Every week or every two weeks, on the day and in the delivery slot that suit your opening hours.</li>
<li><strong>The size and budget.</strong> One price per arrangement, agreed in advance, so the invoice holds no surprises.</li>
<li><strong>The flowers.</strong> We change them with the season while keeping your colours, so the space always feels looked after without ever looking the same.</li>
<li><strong>The care.</strong> We tell the person on site how to top up the water between visits. Most arrangements need only that.</li>
<li><strong>Plants instead.</strong> If cut flowers do not suit the space, an indoor palm or a Kentia gives the same welcome for months.</li>
</ul>
<p>Holidays, a closed week or a special event: tell us a few days ahead and we skip, move or enlarge that week’s delivery.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Pour un comptoir d’accueil, un showroom, la salle d’attente d’une clinique ou un restaurant, des fleurs fraîches à jour fixe sont plus simples qu’une commande à chaque fois. Nous définissons la composition une fois, puis nous l’apportons selon le calendrier.</p>
<ul>
<li><strong>Le rythme.</strong> Chaque semaine ou toutes les deux semaines, le jour et dans le créneau qui conviennent à vos horaires d’ouverture.</li>
<li><strong>La taille et le budget.</strong> Un prix par composition, convenu à l’avance, pour une facture sans surprise.</li>
<li><strong>Les fleurs.</strong> Nous les changeons avec la saison en gardant vos couleurs : l’espace paraît toujours soigné, sans jamais se ressembler.</li>
<li><strong>L’entretien.</strong> Nous expliquons à la personne sur place comment compléter l’eau entre deux passages. La plupart des compositions n’ont besoin que de cela.</li>
<li><strong>Des plantes, plutôt.</strong> Si les fleurs coupées ne conviennent pas à l’espace, un palmier d’intérieur ou un Kentia offre le même accueil pendant des mois.</li>
</ul>
<p>Vacances, semaine de fermeture ou événement particulier : prévenez-nous quelques jours avant et nous sautons, décalons ou agrandissons la livraison de la semaine.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>لمكتب استقبال أو صالة عرض أو قاعة انتظار في عيادة أو مطعم، الزهور الطبيعية في يوم ثابت أبسط من الطلب في كل مرة. نتفق على التنسيق مرة واحدة، ثم نحضره وفق الجدول.</p>
<ul>
<li><strong>الوتيرة.</strong> كل أسبوع أو كل أسبوعين، في اليوم وموعد التوصيل اللذين يناسبان ساعات عملكم.</li>
<li><strong>الحجم والميزانية.</strong> سعر واحد لكل تنسيق يُتفق عليه مسبقاً، فلا مفاجآت في الفاتورة.</li>
<li><strong>الزهور.</strong> نغيّرها مع المواسم ونحافظ على ألوانكم، فيبدو المكان دائماً معتنى به دون أن يتكرر.</li>
<li><strong>العناية.</strong> نشرح للشخص المسؤول في المكان كيف يضيف الماء بين زيارة وأخرى، ومعظم التنسيقات لا تحتاج إلى أكثر من ذلك.</li>
<li><strong>أو نباتات.</strong> إن لم تناسب الزهور المقطوفة المكان، فنخلة داخلية أو كنتيا تمنح الترحيب نفسه لشهور.</li>
</ul>
<p>عطلة، أو أسبوع إغلاق، أو مناسبة خاصة: أخبرنا قبل بضعة أيام فنلغي توصيل ذلك الأسبوع أو نؤجّله أو نكبّره.</p>
HTML
				,
			),
			'image'   => 'product:12-pink-roses-in-vase',
		),

		/* Client gifts */
		array(
			'type'    => 'split',
			'id'      => 'client-gifts',
			'eyebrow' => array(
				'en' => 'No. 04 — Client gifts',
				'fr' => 'N° 04 — Cadeaux clients',
				'ar' => 'رقم 04 — هدايا العملاء',
			),
			'title'   => array(
				'en' => 'Twenty clients, twenty {cards}',
				'fr' => 'Vingt clients, vingt {cartes}',
				'ar' => 'عشرون عميلاً، عشرون {بطاقة}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>The end of the year, a contract signed, a partner’s new office: a gift basket says thank you without a word of sales talk, as long as each one feels personal.</p>
<ul>
<li><strong>Baskets and trays.</strong> Coffee, chocolates, dried fruit and nuts, with or without flowers, from a wooden tray of nuts to a large basket of coffee and chocolates.</li>
<li><strong>A card for each.</strong> Send us the message, or one message per person. We write every card by hand, in Arabic, French or English, and sign it with your company’s name.</li>
<li><strong>Several addresses.</strong> We deliver to each recipient in Marrakech on the same day, or bring everything to your office for you to hand out.</li>
<li><strong>Other cities.</strong> For clients in Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira, we send the gift the next day with a courier partner.</li>
</ul>
<p>For up to 10 gifts, we can usually deliver within one or two days. For larger orders and the end-of-year period, write to us two to three weeks ahead so that we can reserve the products.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>La fin d’année, un contrat signé, les nouveaux bureaux d’un partenaire : un panier cadeau dit merci sans un mot de discours commercial, pourvu que chacun paraisse personnel.</p>
<ul>
<li><strong>Paniers et plateaux.</strong> Café, chocolats, fruits secs et noix, avec ou sans fleurs, du plateau en bois garni de fruits secs au grand panier de café et de chocolats.</li>
<li><strong>Une carte pour chacun.</strong> Envoyez-nous le message, ou un message par personne. Nous écrivons chaque carte à la main, en français, en arabe ou en anglais, et la signons du nom de votre société.</li>
<li><strong>Plusieurs adresses.</strong> Nous livrons chaque destinataire à Marrakech le même jour, ou apportons le tout à vos bureaux pour que vous les remettiez vous-même.</li>
<li><strong>Les autres villes.</strong> Pour vos clients à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira, nous expédions le cadeau le lendemain avec un transporteur partenaire.</li>
</ul>
<p>Jusqu’à 10 cadeaux, nous livrons en général sous un ou deux jours. Pour les commandes plus importantes et la période de fin d’année, écrivez-nous deux à trois semaines à l’avance afin que nous réservions les produits.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>نهاية السنة، أو عقد موقَّع، أو مكتب جديد لشريك: سلة الهدايا تقول شكراً دون كلمة تسويق واحدة، بشرط أن تبدو كل واحدة منها شخصية.</p>
<ul>
<li><strong>سلال وصوانٍ.</strong> قهوة وشوكولاتة وفواكه مجففة ومكسرات، مع الزهور أو بدونها، من صينية خشبية للمكسرات إلى سلة كبيرة من القهوة والشوكولاتة.</li>
<li><strong>بطاقة لكل واحد.</strong> أرسل لنا الرسالة، أو رسالة لكل شخص. نكتب كل بطاقة باليد بالعربية أو الفرنسية أو الإنجليزية، ونوقّعها باسم شركتك.</li>
<li><strong>عدة عناوين.</strong> نوصل إلى كل مستلم في مراكش في اليوم نفسه، أو نحضر كل شيء إلى مكتبك لتوزّعه بنفسك.</li>
<li><strong>المدن الأخرى.</strong> لعملائك في الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة، نرسل الهدية في اليوم التالي مع شركة نقل شريكة.</li>
</ul>
<p>حتى 10 هدايا، نوصل عادةً خلال يوم أو يومين. أما الطلبات الأكبر وفترة نهاية السنة، فراسلنا قبلها بأسبوعين إلى ثلاثة لنحجز المنتجات.</p>
HTML
				,
			),
			'image'   => 'product:sweet-delights-gift-basket',
		),

		/* Events */
		array(
			'type'    => 'split',
			'id'      => 'events',
			'flip'    => true,
			'eyebrow' => array(
				'en' => 'No. 05 — Events',
				'fr' => 'N° 05 — Événements',
				'ar' => 'رقم 05 — المناسبات',
			),
			'title'   => array(
				'en' => 'Dinners, seminars and {launches}',
				'fr' => 'Dîners, séminaires et {lancements}',
				'ar' => 'عشاءات وندوات و{إطلاقات}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A gala dinner in a palace, a seminar in a Palmeraie hotel, a product launch in a Guéliz showroom: we design the flowers around the room and the brand, then set them up on the day.</p>
<ul>
<li><strong>Tables and stage.</strong> Low centrepieces that leave guests free to talk, and larger arrangements for the stage, the lectern and the entrance.</li>
<li><strong>For speakers and guests of honour.</strong> A bouquet handed over at the end of a talk, or a box of roses waiting in their room.</li>
<li><strong>Gifts for every guest.</strong> Small boxes of chocolates or satin roses, each with a card.</li>
<li><strong>Your colours.</strong> Send us the brand guidelines: flowers can follow a palette as closely as print does.</li>
</ul>
<p>Event orders follow the same rules as weddings: a written quote, a deposit of 50% to confirm, the balance no later than 3 days before, changes in the number of pieces until 7 days before.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Un dîner de gala dans un palais, un séminaire dans un hôtel de la Palmeraie, un lancement de produit dans un showroom de Guéliz : nous concevons les fleurs autour du lieu et de la marque, puis les installons le jour même.</p>
<ul>
<li><strong>Tables et scène.</strong> Des centres de table bas qui laissent les invités converser, et des compositions plus grandes pour la scène, le pupitre et l’entrée.</li>
<li><strong>Pour les intervenants et les invités d’honneur.</strong> Un bouquet remis à la fin d’une intervention, ou une boîte de roses qui les attend dans leur chambre.</li>
<li><strong>Un cadeau pour chaque invité.</strong> De petites boîtes de chocolats ou de roses en satin, chacune avec sa carte.</li>
<li><strong>Vos couleurs.</strong> Envoyez-nous votre charte graphique : les fleurs peuvent suivre une palette d’aussi près qu’un imprimé.</li>
</ul>
<p>Les commandes d’événement suivent les mêmes règles que les mariages : un devis écrit, un acompte de 50 % pour confirmer, le solde au plus tard 3 jours avant, des modifications du nombre de pièces possibles jusqu’à 7 jours avant.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>عشاء احتفالي في قصر، أو ندوة في فندق بالنخيل، أو إطلاق منتج في صالة عرض بجليز: نصمّم الزهور حول المكان والعلامة التجارية، ثم نركّبها في اليوم نفسه.</p>
<ul>
<li><strong>الطاولات والمنصّة.</strong> زينة طاولات منخفضة تترك الضيوف أحراراً في الحديث، وتنسيقات أكبر للمنصّة والمنبر والمدخل.</li>
<li><strong>للمتحدثين وضيوف الشرف.</strong> باقة تُسلَّم في نهاية الكلمة، أو علبة ورود تنتظرهم في غرفهم.</li>
<li><strong>هدية لكل ضيف.</strong> علب صغيرة من الشوكولاتة أو ورود الساتان، لكل منها بطاقتها.</li>
<li><strong>ألوانكم.</strong> أرسلوا لنا دليل الهوية البصرية، فالزهور يمكنها أن تتبع لوحة ألوان بدقة المطبوعات.</li>
</ul>
<p>تخضع طلبات المناسبات للقواعد نفسها التي تخضع لها الأعراس: عرض سعر مكتوب، وعربون 50% للتأكيد، والباقي قبل المناسبة بثلاثة أيام على الأقل، وتعديل عدد القطع ممكن حتى 7 أيام قبلها.</p>
HTML
				,
			),
			'image'   => 'product:ethereal-elegance-with-3-white-lilies',
		),

		/* Invoices and cards */
		array(
			'type'    => 'features',
			'id'      => 'invoices',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 06 — The details',
				'fr' => 'N° 06 — Les détails',
				'ar' => 'رقم 06 — التفاصيل',
			),
			'title'   => array(
				'en' => 'Invoices, cards and {details}',
				'fr' => 'Factures, cartes et {détails}',
				'ar' => 'الفواتير والبطاقات و{التفاصيل}',
			),
			'items'   => array(
				array(
					'icon'  => 'workspace_premium',
					'title' => array(
						'en' => 'An invoice in your company’s name',
						'fr' => 'Une facture au nom de votre société',
						'ar' => 'فاتورة باسم شركتك',
					),
					'body'  => array(
						'en' => 'With your company’s name, address and ICE number. Prices are in MAD and include taxes.',
						'fr' => 'Avec la raison sociale, l’adresse et le numéro ICE de votre société. Les prix sont en MAD, toutes taxes comprises.',
						'ar' => 'باسم شركتك وعنوانها ورقم التعريف الموحد (ICE). الأسعار بالدرهم وتشمل الضرائب.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array(
						'en' => 'Handwritten cards',
						'fr' => 'Des cartes écrites à la main',
						'ar' => 'بطاقات مكتوبة باليد',
					),
					'body'  => array(
						'en' => 'One per gift, in ink, with your message and your company’s name, in Arabic, French or English.',
						'fr' => 'Une par cadeau, à l’encre, avec votre message et le nom de votre société, en arabe, en français ou en anglais.',
						'ar' => 'واحدة لكل هدية، بالحبر، مع رسالتك واسم شركتك، بالعربية أو الفرنسية أو الإنجليزية.',
					),
				),
				array(
					'icon'  => 'mail',
					'title' => array(
						'en' => 'Your own printed cards',
						'fr' => 'Vos propres cartes imprimées',
						'ar' => 'بطاقاتكم المطبوعة',
					),
					'body'  => array(
						'en' => 'Ask us about adding a card or a letter you supply, alongside the handwritten one.',
						'fr' => 'Demandez-nous pour ajouter une carte ou une lettre que vous fournissez, à côté de la carte manuscrite.',
						'ar' => 'اسألنا عن إضافة بطاقة أو رسالة تقدّمونها، إلى جانب البطاقة المكتوبة باليد.',
					),
				),
				array(
					'icon'  => 'redeem',
					'title' => array(
						'en' => 'Quantity prices',
						'fr' => 'Remises sur quantité',
						'ar' => 'خصومات الكمية',
					),
					'body'  => array(
						'en' => '5% from 5 corporate gifts, 10% from 10, 15% from 20. For larger orders, ask for a quote.',
						'fr' => '5 % dès 5 cadeaux d’entreprise, 10 % dès 10, 15 % dès 20. Pour les grandes commandes, demandez un devis.',
						'ar' => '5% من 5 هدايا للشركات، و10% من 10، و15% من 20. وللطلبات الكبيرة اطلب عرض سعر.',
					),
				),
				array(
					'icon'  => 'call',
					'title' => array(
						'en' => 'A call before each delivery',
						'fr' => 'Un appel avant chaque livraison',
						'ar' => 'اتصال قبل كل توصيل',
					),
					'body'  => array(
						'en' => 'We call each recipient before going. Give us a phone number for every address.',
						'fr' => 'Nous appelons chaque destinataire avant de partir. Donnez-nous un numéro pour chaque adresse.',
						'ar' => 'نتصل بكل مستلم قبل الانطلاق، فأعطنا رقم هاتف لكل عنوان.',
					),
				),
				array(
					'icon'  => 'verified',
					'title' => array(
						'en' => 'A replacement if something is wrong',
						'fr' => 'Un remplacement si quelque chose ne va pas',
						'ar' => 'استبدال إن كان هناك خلل',
					),
					'body'  => array(
						'en' => 'A photo within 24 hours of delivery, and we replace the gift or refund it.',
						'fr' => 'Une photo dans les 24 heures suivant la livraison, et nous remplaçons le cadeau ou le remboursons.',
						'ar' => 'صورة خلال 24 ساعة من التوصيل، فنستبدل الهدية أو نردّ ثمنها.',
					),
				),
			),
		),

		/* How ordering works */
		array(
			'type'    => 'steps',
			'id'      => 'how-to-order',
			'eyebrow' => array(
				'en' => 'No. 07 — Ordering',
				'fr' => 'N° 07 — Commander',
				'ar' => 'رقم 07 — الطلب',
			),
			'title'   => array(
				'en' => 'How ordering {works}',
				'fr' => 'Comment {commander}',
				'ar' => 'كيف يتمّ {الطلب}',
			),
			'lead'    => array(
				'en' => 'For a few gifts, order online: the quantity price applies in the cart. For a list of recipients, a recurring order or an event, write to us and we take it from there.',
				'fr' => 'Pour quelques cadeaux, commandez en ligne : la remise sur quantité s’applique dans le panier. Pour une liste de destinataires, une commande régulière ou un événement, écrivez-nous et nous nous occupons du reste.',
				'ar' => 'لبضع هدايا، اطلب عبر الموقع، فخصم الكمية يُطبَّق في السلة. ولقائمة من المستلمين أو طلب منتظم أو مناسبة، راسلنا ونتكفّل بالباقي.',
			),
			'items'   => array(
				array(
					'icon'  => 'mail',
					'title' => array(
						'en' => 'Send us the brief',
						'fr' => 'Envoyez-nous le brief',
						'ar' => 'أرسل لنا التفاصيل',
					),
					'body'  => array(
						'en' => 'The number of gifts, a budget per person, the delivery dates, and the list of recipients with an address and phone number for each.',
						'fr' => 'Le nombre de cadeaux, un budget par personne, les dates de livraison, et la liste des destinataires avec une adresse et un numéro pour chacun.',
						'ar' => 'عدد الهدايا، والميزانية لكل شخص، وتواريخ التوصيل، وقائمة المستلمين مع عنوان ورقم هاتف لكل منهم.',
					),
				),
				array(
					'icon'  => 'redeem',
					'title' => array(
						'en' => 'We propose and quote',
						'fr' => 'Nous proposons et chiffrons',
						'ar' => 'نقترح ونسعّر',
					),
					'body'  => array(
						'en' => 'Products from the shop or made to measure, with a clear quote in your company’s name.',
						'fr' => 'Des produits de la boutique ou sur mesure, avec un devis clair au nom de votre société.',
						'ar' => 'منتجات من المتجر أو مصمّمة حسب الطلب، مع عرض سعر واضح باسم شركتك.',
					),
				),
				array(
					'icon'  => 'verified',
					'title' => array(
						'en' => 'You confirm',
						'fr' => 'Vous confirmez',
						'ar' => 'تؤكّد الطلب',
					),
					'body'  => array(
						'en' => 'With the payment terms written on the quote. For events, a 50% deposit confirms the booking.',
						'fr' => 'Selon les conditions de paiement inscrites sur le devis. Pour un événement, un acompte de 50 % confirme la réservation.',
						'ar' => 'وفق شروط الدفع المكتوبة في عرض السعر. وللمناسبات، يُؤكَّد الحجز بعربون 50%.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array(
						'en' => 'We write and prepare',
						'fr' => 'Nous écrivons et préparons',
						'ar' => 'نكتب ونحضّر',
					),
					'body'  => array(
						'en' => 'Every card written by hand, every gift checked against your list before it leaves.',
						'fr' => 'Chaque carte écrite à la main, chaque cadeau vérifié avec votre liste avant le départ.',
						'ar' => 'كل بطاقة تُكتب باليد، وكل هدية تُراجع مع قائمتك قبل أن تخرج.',
					),
				),
				array(
					'icon'  => 'local_shipping',
					'title' => array(
						'en' => 'We deliver',
						'fr' => 'Nous livrons',
						'ar' => 'نوصل',
					),
					'body'  => array(
						'en' => 'Between 10:00 and 21:00 in Marrakech, the next day by courier to the other cities, and we let you know when it is done.',
						'fr' => 'Entre 10 h et 21 h à Marrakech, le lendemain par transporteur dans les autres villes, et nous vous prévenons une fois la livraison faite.',
						'ar' => 'بين 10:00 و21:00 في مراكش، وفي اليوم التالي عبر شركة النقل إلى المدن الأخرى، ونخبرك حين يتمّ ذلك.',
					),
				),
				array(
					'icon'  => 'workspace_premium',
					'title' => array(
						'en' => 'One invoice',
						'fr' => 'Une facture',
						'ar' => 'فاتورة واحدة',
					),
					'body'  => array(
						'en' => 'For the whole order, in your company’s name, with its ICE number.',
						'fr' => 'Pour toute la commande, au nom de votre société, avec son numéro ICE.',
						'ar' => 'للطلب كله، باسم شركتك ومع رقم التعريف الموحد (ICE).',
					),
				),
			),
		),

		/* Options table */
		array(
			'type'  => 'table',
			'id'    => 'options',
			'tone'  => 'ivory',
			'title' => array(
				'en' => 'Options and {prices}',
				'fr' => 'Choix et {prix}',
				'ar' => 'الخيارات و{الأسعار}',
			),
			'lead'  => array(
				'en' => 'A few starting points from the shop, at their catalogue price per gift. Quantity prices and quotes for larger orders come on top of this.',
				'fr' => 'Quelques points de départ dans la boutique, au prix catalogue par cadeau. Les remises sur quantité et les devis pour les grandes commandes s’y ajoutent.',
				'ar' => 'بعض نقاط الانطلاق من المتجر، بسعر الكتالوج لكل هدية، وتُضاف إليها خصومات الكمية وعروض الأسعار للطلبات الكبيرة.',
			),
			'head'  => array(
				array( 'en' => 'For', 'fr' => 'Pour', 'ar' => 'لـ' ),
				array( 'en' => 'From the shop', 'fr' => 'Dans la boutique', 'ar' => 'من المتجر' ),
				array( 'en' => 'What it is', 'fr' => 'Ce que c’est', 'ar' => 'ما هي' ),
				array( 'en' => 'Price', 'fr' => 'Prix', 'ar' => 'السعر' ),
			),
			'rows'  => array(
				array(
					array( 'en' => 'A small thank-you', 'fr' => 'Un petit merci', 'ar' => 'شكر صغير' ),
					array( 'en' => 'Ferrero 8 pieces', 'fr' => 'Ferrero Rocher 8 pièces', 'ar' => 'فيريرو روشيه 8 قطع' ),
					array( 'en' => '8 golden Ferrero Rocher in a gift box.', 'fr' => '8 Ferrero Rocher dorés en boîte cadeau.', 'ar' => '8 قطع Ferrero Rocher ذهبية في علبة هدية.' ),
					array( 'en' => '99 MAD', 'fr' => '99 MAD', 'ar' => '99 درهم' ),
				),
				array(
					array( 'en' => 'Speakers, suppliers', 'fr' => 'Intervenants, fournisseurs', 'ar' => 'المتحدثون والموردون' ),
					array( 'en' => 'Ferrero Rocher Chocolates – 16 Pieces', 'fr' => 'Ferrero Rocher – 16 pièces', 'ar' => 'شوكولاتة فيريرو روشيه – 16 قطعة' ),
					array( 'en' => 'A box of 16 Ferrero Rocher.', 'fr' => 'Une boîte de 16 Ferrero Rocher.', 'ar' => 'علبة من 16 قطعة Ferrero Rocher.' ),
					array( 'en' => '180 MAD', 'fr' => '180 MAD', 'ar' => '180 درهم' ),
				),
				array(
					array( 'en' => 'A reception desk', 'fr' => 'Un comptoir d’accueil', 'ar' => 'مكتب استقبال' ),
					array( 'en' => 'Ethereal Elegance – 3 White Lilies Arrangement', 'fr' => 'Élégance éthérée – 3 lys blancs', 'ar' => 'أناقة رقيقة – تنسيق 3 زنابق بيضاء' ),
					array( 'en' => 'Three white lilies in a simple arrangement.', 'fr' => 'Trois lys blancs dans une composition simple.', 'ar' => 'ثلاث زنابق بيضاء في تنسيق بسيط.' ),
					array( 'en' => '349 MAD', 'fr' => '349 MAD', 'ar' => '349 درهم' ),
				),
				array(
					array( 'en' => 'A new colleague', 'fr' => 'Un nouveau collègue', 'ar' => 'زميل جديد' ),
					array( 'en' => 'Prefer To Be Pink Bouquet', 'fr' => 'Bouquet Tout en rose', 'ar' => 'باقة بالوردي' ),
					array( 'en' => '20 pink roses, hand-tied.', 'fr' => '20 roses roses, nouées main.', 'ar' => '20 وردة وردية مربوطة باليد.' ),
					array( 'en' => '380 MAD', 'fr' => '380 MAD', 'ar' => '380 درهم' ),
				),
				array(
					array( 'en' => 'A client, a partner', 'fr' => 'Un client, un partenaire', 'ar' => 'عميل أو شريك' ),
					array( 'en' => 'Fancy Assorted Nuts in a Wood Tray', 'fr' => 'Assortiment de fruits secs sur plateau en bois', 'ar' => 'تشكيلة مكسرات فاخرة في صينية خشبية' ),
					array( 'en' => 'Premium nuts in a handcrafted wooden tray.', 'fr' => 'Des fruits secs de qualité sur un plateau en bois artisanal.', 'ar' => 'مكسرات فاخرة في صينية خشبية مصنوعة يدوياً.' ),
					array( 'en' => '449 MAD', 'fr' => '449 MAD', 'ar' => '449 درهم' ),
				),
				array(
					array( 'en' => 'A new office', 'fr' => 'De nouveaux bureaux', 'ar' => 'مكتب جديد' ),
					array( 'en' => 'PALM plant', 'fr' => 'Palmier d’intérieur', 'ar' => 'نخلة زينة داخلية' ),
					array( 'en' => 'An indoor palm, easy to care for.', 'fr' => 'Un palmier d’intérieur, facile à entretenir.', 'ar' => 'نخلة داخلية سهلة العناية.' ),
					array( 'en' => '499 MAD', 'fr' => '499 MAD', 'ar' => '499 درهم' ),
				),
				array(
					array( 'en' => 'A team to share', 'fr' => 'Une équipe, à partager', 'ar' => 'فريق للمشاركة' ),
					array( 'en' => 'Premium Fruit Basket', 'fr' => 'Panier de fruits premium', 'ar' => 'سلة فواكه مميزة' ),
					array( 'en' => 'Apples, grapes, pineapple, oranges and berries.', 'fr' => 'Pommes, raisin, ananas, oranges et fruits rouges.', 'ar' => 'تفاح وعنب وأناناس وبرتقال وتوت.' ),
					array( 'en' => '599 MAD', 'fr' => '599 MAD', 'ar' => '599 درهم' ),
				),
				array(
					array( 'en' => 'A client, a partner', 'fr' => 'Un client, un partenaire', 'ar' => 'عميل أو شريك' ),
					array( 'en' => 'Healthy Drynuts & Fruits', 'fr' => 'Plateau fruits secs et noix', 'ar' => 'صينية مكسرات وفواكه مجففة' ),
					array( 'en' => 'A wooden tray of dried fruit and nuts, gift-wrapped.', 'fr' => 'Un plateau en bois de fruits secs et de noix, emballé cadeau.', 'ar' => 'صينية خشبية من الفواكه المجففة والمكسرات، مغلّفة للهدية.' ),
					array( 'en' => '599 MAD', 'fr' => '599 MAD', 'ar' => '599 درهم' ),
				),
				array(
					array( 'en' => 'Flowers and something sweet', 'fr' => 'Des fleurs et une douceur', 'ar' => 'زهور وشيء حلو' ),
					array( 'en' => 'Choco Bloom Bouquet', 'fr' => 'Bouquet Choco Bloom', 'ar' => 'باقة شوكو بلوم' ),
					array( 'en' => 'Red roses, baby’s breath and chocolate bars.', 'fr' => 'Roses rouges, gypsophile et barres de chocolat.', 'ar' => 'ورود حمراء وجبسوفيلا وألواح شوكولاتة.' ),
					array( 'en' => '649 MAD', 'fr' => '649 MAD', 'ar' => '649 درهم' ),
				),
				array(
					array( 'en' => 'A manager’s office', 'fr' => 'Un bureau de direction', 'ar' => 'مكتب مدير' ),
					array( 'en' => 'KENTIA plant', 'fr' => 'Kentia', 'ar' => 'نبتة الكنتيا' ),
					array( 'en' => 'A sleek indoor palm with refined foliage.', 'fr' => 'Un palmier d’intérieur élancé au feuillage raffiné.', 'ar' => 'نخلة داخلية رشيقة بأوراق أنيقة.' ),
					array( 'en' => '699 MAD', 'fr' => '699 MAD', 'ar' => '699 درهم' ),
				),
				array(
					array( 'en' => 'A client, a partner', 'fr' => 'Un client, un partenaire', 'ar' => 'عميل أو شريك' ),
					array( 'en' => 'Premium Chocolate & Nut Basket', 'fr' => 'Panier chocolats et fruits secs', 'ar' => 'سلة الشوكولاتة والمكسرات الفاخرة' ),
					array( 'en' => 'Imported chocolates with almonds and cashews, in a cane basket.', 'fr' => 'Chocolats importés, amandes et noix de cajou, dans un panier en rotin.', 'ar' => 'شوكولاتة مستوردة مع اللوز والكاجو في سلة من الخيزران.' ),
					array( 'en' => '699 MAD', 'fr' => '699 MAD', 'ar' => '699 درهم' ),
				),
				array(
					array( 'en' => 'A lobby', 'fr' => 'Un hall', 'ar' => 'بهو' ),
					array( 'en' => 'Pure serenity', 'fr' => 'Pure sérénité', 'ar' => 'سكينة صافية' ),
					array( 'en' => 'Mixed white flowers in a clear vase.', 'fr' => 'Des fleurs blanches variées dans un vase transparent.', 'ar' => 'زهور بيضاء متنوعة في مزهرية شفافة.' ),
					array( 'en' => '799 MAD', 'fr' => '799 MAD', 'ar' => '799 درهم' ),
				),
				array(
					array( 'en' => 'Year-end, key clients', 'fr' => 'Fin d’année, clients clés', 'ar' => 'نهاية السنة، كبار العملاء' ),
					array( 'en' => 'Sweet Delights Gift Basket', 'fr' => 'Panier Délices sucrés', 'ar' => 'سلة هدايا الحلويات' ),
					array( 'en' => 'Chocolates and treats with a bottle of lemonade.', 'fr' => 'Chocolats et douceurs avec une bouteille de limonade.', 'ar' => 'شوكولاتة وحلويات مع قارورة ليموناضة.' ),
					array( 'en' => '1,199 MAD', 'fr' => '1 199 MAD', 'ar' => '1199 درهم' ),
				),
				array(
					array( 'en' => 'Year-end, key clients', 'fr' => 'Fin d’année, clients clés', 'ar' => 'نهاية السنة، كبار العملاء' ),
					array( 'en' => 'Gourmet Coffee & Chocolate Basket', 'fr' => 'Panier gourmet café et chocolat', 'ar' => 'سلة القهوة والشوكولاتة الفاخرة' ),
					array( 'en' => '2 packs of premium coffee, 4 boxes of chocolates and 2 fine bars.', 'fr' => '2 paquets de café premium, 4 boîtes de chocolats et 2 tablettes fines.', 'ar' => 'علبتا قهوة فاخرة، و4 علب شوكولاتة، ولوحا شوكولاتة فاخرة.' ),
					array( 'en' => '1,299 MAD', 'fr' => '1 299 MAD', 'ar' => '1299 درهم' ),
				),
				array(
					array( 'en' => 'Year-end, a whole team', 'fr' => 'Fin d’année, toute une équipe', 'ar' => 'نهاية السنة، فريق كامل' ),
					array( 'en' => 'Sweet Moments Gift Basket', 'fr' => 'Panier Doux moments', 'ar' => 'سلة هدايا «لحظات حلوة»' ),
					array( 'en' => 'A large basket of chocolates, cookies and premium coffee.', 'fr' => 'Un grand panier de chocolats, biscuits et café premium.', 'ar' => 'سلة كبيرة من الشوكولاتة والبسكويت والقهوة الفاخرة.' ),
					array( 'en' => '1,399 MAD', 'fr' => '1 399 MAD', 'ar' => '1399 درهم' ),
				),
			),
			'note'  => array(
				'en' => 'Catalogue prices per gift, in MAD, taxes included, before quantity prices and delivery. Weekly arrangements and event pieces are quoted to measure.',
				'fr' => 'Prix catalogue par cadeau, en MAD, toutes taxes comprises, avant remise sur quantité et livraison. Les compositions hebdomadaires et les pièces d’événement sont chiffrées sur mesure.',
				'ar' => 'أسعار الكتالوج لكل هدية بالدرهم، شاملة الضرائب، قبل خصومات الكمية والتوصيل. أما التنسيقات الأسبوعية وقطع المناسبات فتُسعَّر حسب الطلب.',
			),
		),

		/* Products */
		array(
			'type'   => 'products',
			'title'  => array(
				'en' => 'The corporate {collection}',
				'fr' => 'La sélection {entreprise}',
				'ar' => 'مجموعة {الشركات}',
			),
			'lead'   => array(
				'en' => 'Baskets, trays, flowers and chocolates that companies order most, all eligible for quantity prices.',
				'fr' => 'Les paniers, plateaux, fleurs et chocolats que les entreprises commandent le plus, tous éligibles aux remises sur quantité.',
				'ar' => 'السلال والصواني والزهور والشوكولاتة التي تطلبها الشركات أكثر من غيرها، وكلها مشمولة بخصومات الكمية.',
			),
			'source' => array( 'cat' => 'corporate-bulk-gifts' ),
			'limit'  => 8,
			'layout' => 'carousel',
		),

		/* FAQ */
		array(
			'type'  => 'faq',
			'title' => array(
				'en' => 'Corporate {questions}',
				'fr' => 'Questions des {entreprises}',
				'ar' => 'أسئلة {الشركات}',
			),
			'items' => array(
				array(
					'q' => array(
						'en' => 'Can you invoice our company with its ICE number?',
						'fr' => 'Pouvez-vous facturer notre société avec son numéro ICE ?',
						'ar' => 'هل يمكنكم إصدار فاتورة باسم شركتنا مع رقم ICE؟',
					),
					'a' => array(
						'en' => '<p>Yes. Send us your company’s legal name, address and ICE number with the order, and we issue one invoice for the whole order in that name. Prices are in MAD and include taxes.</p>',
						'fr' => '<p>Oui. Envoyez-nous la raison sociale, l’adresse et le numéro ICE de votre société avec la commande, et nous émettons une facture unique pour toute la commande à ce nom. Les prix sont en MAD, toutes taxes comprises.</p>',
						'ar' => '<p>نعم. أرسل لنا الاسم القانوني لشركتك وعنوانها ورقم ICE مع الطلب، ونصدر فاتورة واحدة للطلب كله بهذا الاسم. الأسعار بالدرهم وتشمل الضرائب.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How do the quantity prices work?',
						'fr' => 'Comment fonctionnent les remises sur quantité ?',
						'ar' => 'كيف تعمل خصومات الكمية؟',
					),
					'a' => array(
						'en' => '<p>On products from our Corporate &amp; bulk gifts collection: 5% off from 5 gifts, 10% from 10 and 15% from 20, applied automatically in the cart. For larger orders or a mix of products, ask us for a quote.</p>',
						'fr' => '<p>Sur les produits de notre sélection Cadeaux d’entreprise : 5 % dès 5 cadeaux, 10 % dès 10 et 15 % dès 20, appliqués automatiquement dans le panier. Pour les grandes commandes ou un assortiment de produits, demandez-nous un devis.</p>',
						'ar' => '<p>على منتجات مجموعة هدايا الشركات: خصم 5% من 5 هدايا، و10% من 10، و15% من 20، يُطبَّق تلقائياً في السلة. وللطلبات الكبيرة أو لتشكيلة من المنتجات، اطلب منا عرض سعر.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can each gift go to a different address?',
						'fr' => 'Chaque cadeau peut-il aller à une adresse différente ?',
						'ar' => 'هل يمكن أن تذهب كل هدية إلى عنوان مختلف؟',
					),
					'a' => array(
						'en' => '<p>Yes. Send us the list with a name, an address and a phone number for each recipient. In Marrakech we deliver them on the same day; in Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira, the next day by courier. Delivery is priced per address and shown on the quote.</p>',
						'fr' => '<p>Oui. Envoyez-nous la liste avec un nom, une adresse et un numéro de téléphone pour chaque destinataire. À Marrakech, nous livrons le même jour ; à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira, le lendemain par transporteur. La livraison est comptée par adresse et indiquée sur le devis.</p>',
						'ar' => '<p>نعم. أرسل لنا القائمة مع اسم وعنوان ورقم هاتف لكل مستلم. في مراكش نوصلها في اليوم نفسه، وفي الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة في اليوم التالي عبر شركة النقل. ويُحتسب التوصيل لكل عنوان ويظهر في عرض السعر.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How far ahead should we order for the end of the year?',
						'fr' => 'Combien de temps à l’avance commander pour la fin d’année ?',
						'ar' => 'قبل كم من الوقت نطلب لنهاية السنة؟',
					),
					'a' => array(
						'en' => '<p>Two to three weeks ahead, so that we can reserve the products and plan the deliveries. For up to 10 gifts at other times of the year, one or two days is usually enough.</p>',
						'fr' => '<p>Deux à trois semaines à l’avance, pour que nous puissions réserver les produits et organiser les livraisons. Jusqu’à 10 cadeaux, le reste de l’année, un ou deux jours suffisent généralement.</p>',
						'ar' => '<p>قبل أسبوعين إلى ثلاثة، حتى نحجز المنتجات ونخطط للتوصيلات. أما حتى 10 هدايا في باقي أيام السنة، فيكفي عادةً يوم أو يومان.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can we set up flowers for our reception every week?',
						'fr' => 'Pouvez-vous fleurir notre accueil chaque semaine ?',
						'ar' => 'هل يمكنكم تزويد استقبالنا بالزهور كل أسبوع؟',
					),
					'a' => array(
						'en' => '<p>Yes. We agree the size, the budget per arrangement, the day and the delivery slot once, then deliver every week or every two weeks. Tell us a few days ahead to skip or move a week.</p>',
						'fr' => '<p>Oui. Nous fixons une fois la taille, le budget par composition, le jour et le créneau, puis nous livrons chaque semaine ou toutes les deux semaines. Prévenez-nous quelques jours avant pour sauter ou décaler une semaine.</p>',
						'ar' => '<p>نعم. نتفق مرة واحدة على الحجم والميزانية لكل تنسيق واليوم وموعد التوصيل، ثم نوصل كل أسبوع أو كل أسبوعين. وأخبرنا قبل بضعة أيام لإلغاء أسبوع أو تأجيله.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can the cards carry our company name?',
						'fr' => 'Les cartes peuvent-elles porter le nom de notre société ?',
						'ar' => 'هل يمكن أن تحمل البطاقات اسم شركتنا؟',
					),
					'a' => array(
						'en' => '<p>Yes. Every card is written by hand with your message and signed with your company’s name, or with the name of the person sending it. If you would like to add a printed card or a letter of your own, ask us when you send the brief.</p>',
						'fr' => '<p>Oui. Chaque carte est écrite à la main avec votre message et signée du nom de votre société, ou de celui de la personne qui l’envoie. Si vous souhaitez ajouter une carte imprimée ou une lettre de votre part, demandez-le-nous en envoyant le brief.</p>',
						'ar' => '<p>نعم. تُكتب كل بطاقة باليد مع رسالتك وتُوقَّع باسم شركتك أو باسم الشخص المرسِل. وإن رغبت في إضافة بطاقة مطبوعة أو رسالة خاصة بكم، فاسألنا عن ذلك حين ترسل التفاصيل.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'What happens if a recipient is not there?',
						'fr' => 'Que se passe-t-il si un destinataire est absent ?',
						'ar' => 'ماذا يحدث إن لم يكن المستلم موجوداً؟',
					),
					'a' => array(
						'en' => '<p>We call before going. If no one is there, we leave the gift with a receptionist or a colleague when that is safe, or agree a new time with you. A second delivery may be charged when the first could not take place because of a wrong address or an absent recipient.</p>',
						'fr' => '<p>Nous appelons avant de partir. Si personne n’est là, nous laissons le cadeau à l’accueil ou à un collègue quand c’est sûr, ou convenons d’un nouvel horaire avec vous. Une seconde livraison peut être facturée lorsque la première n’a pas pu avoir lieu en raison d’une adresse erronée ou d’un destinataire absent.</p>',
						'ar' => '<p>نتصل قبل الانطلاق. وإن لم يكن أحد موجوداً، نترك الهدية لدى الاستقبال أو لدى زميل حين يكون ذلك آمناً، أو نتفق معك على موعد جديد. وقد يُحتسب توصيل ثانٍ إن تعذّر الأول بسبب عنوان خاطئ أو غياب المستلم.</p>',
					),
				),
			),
		),

		/* CTA */
		array(
			'type'  => 'cta',
			'tone'  => 'moss',
			'title' => array(
				'en' => 'Ask for a {quote}',
				'fr' => 'Demandez un {devis}',
				'ar' => 'اطلب {عرض سعر}',
			),
			'body'  => array(
				'en' => '<p>Write to us[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] or[/yf_store_if][yf_store_if field="whatsapp"] on WhatsApp at [yf_store field="whatsapp" link="1"][/yf_store_if] with the number of gifts, a budget per person and the delivery dates. We answer with a proposal and a quote in your company’s name.</p>',
				'fr' => '<p>Écrivez-nous[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] ou[/yf_store_if][yf_store_if field="whatsapp"] sur WhatsApp au [yf_store field="whatsapp" link="1"][/yf_store_if] en précisant le nombre de cadeaux, un budget par personne et les dates de livraison. Nous vous répondons avec une proposition et un devis au nom de votre société.</p>',
				'ar' => '<p>راسلنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] أو[/yf_store_if][yf_store_if field="whatsapp"] على واتساب على [yf_store field="whatsapp" link="1"][/yf_store_if] مع عدد الهدايا والميزانية لكل شخص وتواريخ التوصيل، ونجيبك باقتراح وعرض سعر باسم شركتك.</p>',
			),
			'cta'   => array(
				array(
					'label' => array(
						'en' => 'Email us',
						'fr' => 'Nous écrire',
						'ar' => 'راسلنا بالبريد',
					),
					'link'  => 'mail',
				),
				array(
					'label' => array(
						'en' => 'WhatsApp',
						'fr' => 'WhatsApp',
						'ar' => 'واتساب',
					),
					'link'  => 'wa',
				),
			),
			'image' => 'product:sweet-coffee-gift-basket',
		),
	),
);
