<?php
/**
 * Majorelle demo page: Get well (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'get-well',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Get well soon',
		'fr' => 'Prompt rétablissement',
		'ar' => 'تمنيات بالشفاء',
	),
	'slug'     => array(
		'en' => 'get-well-flowers',
		'fr' => 'fleurs-prompt-retablissement',
		'ar' => 'زهور-تمنيات-الشفاء',
	),
	'excerpt'  => array(
		'en' => 'Fresh colour, fruit and small comforts for someone resting at home or in hospital in Marrakech, with a card written by hand.',
		'fr' => 'Des couleurs fraîches, des fruits et de petites attentions pour une personne au repos, à la maison ou à l’hôpital à Marrakech, avec une carte écrite à la main.',
		'ar' => 'ألوان منعشة وفواكه ولمسات صغيرة لمن يستريح في البيت أو في المستشفى بمراكش، مع بطاقة مكتوبة باليد.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Get well flowers & fruit baskets in Marrakech',
			'fr' => 'Fleurs et paniers de fruits de rétablissement',
			'ar' => 'زهور وسلال فواكه للتمني بالشفاء في مراكش',
		),
		'desc'  => array(
			'en' => 'Get well flowers, fruit baskets and satin roses for home or hospital in Marrakech, delivered the same day before 15:00 with a card written by hand.',
			'fr' => 'Fleurs, paniers de fruits et roses en satin pour un prompt rétablissement, livrés à la maison ou à l’hôpital à Marrakech, le jour même avant 15 h.',
			'ar' => 'زهور وسلال فواكه وورود ساتان لمن نتمنى له الشفاء، تُوصَل إلى البيت أو المستشفى في مراكش في اليوم نفسه قبل 15:00.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'split',
			'tone'    => 'moss',
			'eyebrow' => array( 'en' => 'Occasions — Get well', 'fr' => 'Occasions — Rétablissement', 'ar' => 'المناسبات — الشفاء' ),
			'title'   => array(
				'en' => 'A little {colour} for the bedside',
				'fr' => 'Un peu de {couleur} au chevet',
				'ar' => 'قليل من {اللون} بجانب السرير',
			),
			'lead'    => array(
				'en' => 'Chrysanthemums that last, pink roses, a basket of fruit for the visitors: gifts that ask nothing of someone who needs to rest. Delivered at home or to the hospital in Marrakech.',
				'fr' => 'Des chrysanthèmes qui durent, des roses roses, un panier de fruits pour les visites : des cadeaux qui ne demandent rien à qui doit se reposer. Livrés à la maison ou à l’hôpital à Marrakech.',
				'ar' => 'أقحوان يدوم، وورود وردية، وسلة فواكه للزوار: هدايا لا تطلب شيئاً ممن يحتاج إلى الراحة. تصل إلى البيت أو المستشفى في مراكش.',
			),
			'image'   => 'cat:get-well',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See get-well gifts', 'fr' => 'Voir les cadeaux', 'ar' => 'شاهد الهدايا' ), 'link' => 'tag:get-well' ),
				array( 'label' => array( 'en' => 'Ask us on WhatsApp', 'fr' => 'Nous écrire sur WhatsApp', 'ar' => 'راسلنا على واتساب' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — Choosing', 'fr' => 'N° 01 — Choisir', 'ar' => 'رقم 01 — الاختيار' ),
			'title'   => array(
				'en' => 'Gifts that ask for {nothing}',
				'fr' => 'Des cadeaux qui ne demandent {rien}',
				'ar' => 'هدايا لا {تطلب} شيئاً',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Someone who is ill or recovering has little energy for vases, ribbons and fragile stems. The kindest get-well gift is bright, easy and quiet: something to look at from the bed, that does not need arranging, does not fill the room with scent, and does not wilt in two days.</p>
<p>Chrysanthemums are made for that. Our <strong>Chrysanthemum Bouquet</strong> has full, textured blooms and one of the longest vase lives of any cut flower, often two weeks with fresh water. <strong>13 pink roses in a vase</strong> arrive ready to set down, vase included. And when water is a problem, as it often is in a hospital room, <strong>Satin Blush Roses</strong> keep their blush and ivory for months.</p>
<p>Then there is the Moroccan way of visiting the sick: you never arrive empty-handed, and you rarely arrive with only flowers. A <strong>fruit basket</strong>, 2.5 or 5 kg of seasonal fruit, is shared with the family and the visitors who come and go all day. The <strong>Healthy Drynuts & Fruits</strong> tray offers almonds, cashews, pistachios and dried kiwi for long afternoons. For a child, a bear: <strong>Sweet Hugs</strong> pairs one with chocolate bars.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Une personne malade ou en convalescence a peu d’énergie pour les vases, les rubans et les tiges fragiles. Le plus doux des cadeaux est lumineux, simple et discret : quelque chose à regarder depuis le lit, qui ne demande pas d’être arrangé, ne remplit pas la chambre de parfum et ne fane pas en deux jours.</p>
<p>Les chrysanthèmes sont faits pour cela. Notre <strong>bouquet de chrysanthèmes</strong> a des fleurs pleines et texturées, et l’une des plus longues tenues en vase de toutes les fleurs coupées : souvent deux semaines avec une eau fraîche. Les <strong>13 roses roses en vase</strong> arrivent prêtes à poser, vase compris. Et quand l’eau pose problème, comme souvent dans une chambre d’hôpital, les <strong>Satin Blush Roses</strong> gardent leur rose poudré et leur ivoire des mois durant.</p>
<p>Il y a aussi la façon marocaine de rendre visite à un malade : on n’arrive jamais les mains vides, et rarement avec des fleurs seulement. Un <strong>panier de fruits</strong>, 2,5 ou 5 kg de fruits de saison, se partage avec la famille et les visiteurs qui défilent toute la journée. Le plateau <strong>Healthy Drynuts & Fruits</strong> propose amandes, noix de cajou, pistaches et kiwi séché pour les longs après-midi. Pour un enfant, un ourson : <strong>Sweet Hugs</strong> l’accompagne de barres de chocolat.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>من يمرض أو يتعافى لا يملك طاقة كبيرة للمزهريات والأشرطة والسيقان الهشة. وألطف هدية للتمني بالشفاء هي المشرقة البسيطة الهادئة: شيء يُنظر إليه من السرير، لا يحتاج إلى ترتيب، ولا يملأ الغرفة بعطر قوي، ولا يذبل في يومين.</p>
<p>والأقحوان خُلق لهذا. <strong>باقة الأقحوان</strong> لدينا زهورها ممتلئة غنية الملمس، ومن أطول الزهور المقطوفة عمراً في المزهرية: غالباً أسبوعان مع ماء نظيف. و<strong>13 وردة وردية في مزهرية</strong> تصل جاهزة للوضع، والمزهرية معها. وحين يكون الماء مشكلة، كما في كثير من غرف المستشفيات، تحتفظ <strong>Satin Blush Roses</strong> بلونها الوردي والعاجي شهوراً.</p>
<p>ثم هناك الطريقة المغربية في عيادة المريض: لا يأتي أحد خالي اليدين، ونادراً ما يأتي بالزهور وحدها. <strong>سلة الفواكه</strong>، بكيلوين ونصف أو خمسة كيلوغرامات من فواكه الموسم، تُقتسم مع العائلة والزوار الذين لا ينقطعون طوال اليوم. وصينية <strong>Healthy Drynuts & Fruits</strong> فيها لوز وكاجو وفستق وكيوي مجفف للأمسيات الطويلة. وللطفل دبدوب: <strong>Sweet Hugs</strong> يجمعه مع ألواح الشوكولاتة.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'gifts',
			'eyebrow' => array( 'en' => 'No. 02 — Gifts', 'fr' => 'N° 02 — Cadeaux', 'ar' => 'رقم 02 — الهدايا' ),
			'title'   => array(
				'en' => 'Bright, easy, {quiet}',
				'fr' => 'Lumineux, simples, {discrets}',
				'ar' => 'مشرقة، بسيطة، {هادئة}',
			),
			'lead'    => array(
				'en' => 'Long-lasting flowers, fruit to share and small comforts, chosen for home and hospital.',
				'fr' => 'Des fleurs qui durent, des fruits à partager et de petites douceurs, choisis pour la maison comme pour l’hôpital.',
				'ar' => 'زهور تدوم، وفواكه للمشاركة، ولمسات صغيرة، اخترناها للبيت وللمستشفى.',
			),
			'source'  => array(
				'slugs' => array(
					'chrysanthemum-bouquet',
					'12-pink-roses-in-vase',
					'satin-blush-roses',
					'traditional-fruit-basket-a-fresh-thoughtful-gift',
					'premium-fruit-basket',
					'healthy-drynuts-fruits',
					'sweet-hugs',
					'prefer-to-be-pink-bouquet',
				),
			),
			'limit'   => 8,
			'layout'  => 'grid',
		),

		array(
			'type'    => 'prose',
			'id'      => 'card',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 03 — The card', 'fr' => 'N° 03 — La carte', 'ar' => 'رقم 03 — البطاقة' ),
			'title'   => array(
				'en' => 'Short, warm, {light}',
				'fr' => 'Court, chaleureux, {léger}',
				'ar' => 'قصيرة، دافئة، {خفيفة}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A get-well card is read by someone tired. Say you are thinking of them, add a touch of the everyday, and leave out the medical details. We copy it by hand, in ink.</p>
<ul>
<li>Get well soon. The office is far too quiet without you.</li>
<li>Rest, heal, and let everyone spoil you for once.</li>
<li>Thinking of you every day. See you on your feet very soon.</li>
<li>Something bright for the bedside, until you’re home.</li>
<li>Doctor’s orders: tea, sleep, and these flowers on the table.</li>
<li>We miss your laugh. Take all the time you need.</li>
<li>Sending all our strength to you and the family.</li>
</ul>
HTML
				,
				'fr' => <<<'HTML'
<p>Une carte de rétablissement est lue par quelqu’un de fatigué. Dites que vous pensez à la personne, ajoutez une touche de quotidien et laissez de côté les détails médicaux. Nous la recopions à la main, à l’encre.</p>
<ul>
<li>Prompt rétablissement. Le bureau est bien trop calme sans toi.</li>
<li>Repose-toi, guéris, et laisse-toi chouchouter pour une fois.</li>
<li>Nous pensons à vous chaque jour. À très vite, sur pied.</li>
<li>Un peu de lumière au chevet, en attendant le retour à la maison.</li>
<li>Ordonnance du jour : du thé, du sommeil, et ces fleurs sur la table.</li>
<li>Ton rire nous manque. Prends tout le temps qu’il faut.</li>
<li>Tout notre courage pour toi et pour ta famille.</li>
</ul>
HTML
				,
				'ar' => <<<'HTML'
<p>بطاقة التمني بالشفاء يقرؤها شخص متعب. قل إنك تفكر فيه، وأضف لمسة من الحياة اليومية، واترك التفاصيل الطبية جانباً. ننسخها نحن باليد وبالحبر.</p>
<ul>
<li>لا بأس، طهور إن شاء الله.</li>
<li>شفاك الله وعافاك، وألبسك ثوب الصحة والعافية.</li>
<li>أسأل الله العظيم رب العرش العظيم أن يشفيك.</li>
<li>المكتب هادئ أكثر من اللازم بدونك، نتمنى لك الشفاء العاجل.</li>
<li>استرح، ودع الجميع يدلّلونك هذه المرة.</li>
<li>قليل من الضوء بجانب سريرك، حتى تعود إلى البيت.</li>
<li>نفتقد ضحكتك، خذ كل الوقت الذي تحتاجه.</li>
</ul>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'eyebrow' => array( 'en' => 'No. 04 — Hospital delivery', 'fr' => 'N° 04 — Livraison à l’hôpital', 'ar' => 'رقم 04 — التوصيل إلى المستشفى' ),
			'title'   => array(
				'en' => 'Getting it to the {right} room',
				'fr' => 'Arriver dans la {bonne} chambre',
				'ar' => 'الوصول إلى الغرفة {الصحيحة}',
			),
			'body'    => array(
				'en' => '<p>Hospitals and clinics have their own rules. Give us the name of the establishment, the department, the room if you know it, the patient’s full name and a phone number for them or a relative. Some wards, intensive care in particular, do not accept flowers at all: we check with reception and tell you if there is a problem, so you can switch to a fruit basket or a delivery to the family home.</p><p>In a shared room, choose small and unscented: the 13 pink roses or the satin roses take little space on a bedside table.</p>',
				'fr' => '<p>Hôpitaux et cliniques ont leurs propres règles. Indiquez-nous le nom de l’établissement, le service, la chambre si vous la connaissez, le nom complet du patient et le téléphone de la personne ou d’un proche. Certains services, en particulier la réanimation, n’acceptent aucune fleur : nous vérifions à l’accueil et vous prévenons en cas de problème, pour que vous puissiez choisir un panier de fruits ou une livraison au domicile de la famille.</p><p>En chambre partagée, préférez petit et sans parfum : les 13 roses roses ou les roses en satin tiennent peu de place sur une table de chevet.</p>',
				'ar' => '<p>للمستشفيات والمصحات قواعدها الخاصة. أعطنا اسم المؤسسة والقسم ورقم الغرفة إن كنت تعرفه، والاسم الكامل للمريض ورقم هاتفه أو هاتف أحد أقاربه. بعض الأقسام، خاصة الإنعاش، لا تقبل الزهور إطلاقاً: نتحقق من الاستقبال ونخبرك إن كانت هناك مشكلة، لتختار سلة فواكه أو التوصيل إلى بيت العائلة.</p><p>وفي الغرفة المشتركة، اختر الصغير الخالي من العطر: الورود الوردية الثلاث عشرة أو ورود الساتان لا تأخذ مكاناً كبيراً على طاولة السرير.</p>',
			),
			'image'   => 'product:chrysanthemum-bouquet',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Delivery information', 'fr' => 'Informations de livraison', 'ar' => 'معلومات التوصيل' ), 'link' => 'page:delivery' ),
			),
		),

		array(
			'type'    => 'steps',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 05 — Care', 'fr' => 'N° 05 — Entretien', 'ar' => 'رقم 05 — العناية' ),
			'title'   => array(
				'en' => 'So they last until {recovery}',
				'fr' => 'Pour qu’elles tiennent jusqu’à la {guérison}',
				'ar' => 'لتبقى حتى {الشفاء}',
			),
			'lead'    => array(
				'en' => 'Three small gestures a visitor or a nurse can do in a minute.',
				'fr' => 'Trois petits gestes qu’un visiteur ou une infirmière peut faire en une minute.',
				'ar' => 'ثلاث لمسات صغيرة يستطيع زائر أو ممرض القيام بها في دقيقة.',
			),
			'items'   => array(
				array(
					'icon'  => 'content_cut',
					'title' => array( 'en' => 'Recut the stems', 'fr' => 'Recouper les tiges', 'ar' => 'قصّ السيقان' ),
					'body'  => array( 'en' => 'Two centimetres, at an angle, every few days.', 'fr' => 'Deux centimètres, en biais, tous les deux ou trois jours.', 'ar' => 'سنتيمتران بشكل مائل، كل بضعة أيام.' ),
				),
				array(
					'icon'  => 'water_drop',
					'title' => array( 'en' => 'Change the water', 'fr' => 'Changer l’eau', 'ar' => 'غيّر الماء' ),
					'body'  => array( 'en' => 'Clean and cool, every two days. Remove leaves below the waterline.', 'fr' => 'Propre et fraîche, tous les deux jours. Retirez les feuilles sous la ligne d’eau.', 'ar' => 'نظيف وبارد، كل يومين. وأزل الأوراق التي تحت سطح الماء.' ),
				),
				array(
					'icon'  => 'wb_sunny',
					'title' => array( 'en' => 'Away from the window', 'fr' => 'Loin de la fenêtre', 'ar' => 'بعيداً عن النافذة' ),
					'body'  => array( 'en' => 'Out of direct sun and away from the fruit basket, whose ripening shortens flower life.', 'fr' => 'À l’abri du soleil direct et loin du panier de fruits, dont le mûrissement raccourcit la vie des fleurs.', 'ar' => 'بعيداً عن الشمس المباشرة وعن سلة الفواكه، فنضجها يقصّر عمر الزهور.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 06 — Questions', 'fr' => 'N° 06 — Questions', 'ar' => 'رقم 06 — أسئلة' ),
			'title'   => array(
				'en' => 'Get-well {questions}',
				'fr' => 'Vos {questions}',
				'ar' => '{أسئلة} شائعة',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Can you deliver to a hospital today?', 'fr' => 'Pouvez-vous livrer à l’hôpital aujourd’hui ?', 'ar' => 'هل يمكنكم التوصيل إلى المستشفى اليوم؟' ),
					'a' => array(
						'en' => 'Yes, in Marrakech, for orders placed before 15:00. Give us the establishment, department, room and a phone number. Visiting hours may limit when the gift can be taken up.',
						'fr' => 'Oui, à Marrakech, pour toute commande avant 15 h. Indiquez l’établissement, le service, la chambre et un numéro de téléphone. Les heures de visite peuvent limiter le moment où le cadeau est monté.',
						'ar' => 'نعم، في مراكش، للطلبات قبل 15:00. أعطنا اسم المؤسسة والقسم والغرفة ورقم هاتف. وقد تحدّ أوقات الزيارة من موعد إيصال الهدية إلى الغرفة.',
					),
				),
				array(
					'q' => array( 'en' => 'What if the ward doesn’t accept flowers?', 'fr' => 'Et si le service refuse les fleurs ?', 'ar' => 'وإن كان القسم لا يقبل الزهور؟' ),
					'a' => array(
						'en' => 'We tell you before leaving. You can switch to a fruit basket or a tray of nuts, or have the flowers delivered to the patient’s home for their return.',
						'fr' => 'Nous vous prévenons avant de partir. Vous pouvez opter pour un panier de fruits ou un plateau de fruits secs, ou faire livrer les fleurs au domicile pour le retour du patient.',
						'ar' => 'نخبرك قبل الانطلاق. يمكنك أن تختار سلة فواكه أو صينية فواكه جافة، أو أن تُوصَل الزهور إلى بيت المريض لاستقباله عند عودته.',
					),
				),
				array(
					'q' => array( 'en' => 'Are lilies a good idea?', 'fr' => 'Les lys, bonne idée ?', 'ar' => 'هل الزنابق اختيار مناسب؟' ),
					'a' => array(
						'en' => 'At home, yes, for someone who loves them. In a hospital room, we suggest roses or chrysanthemums: lily scent is strong in a small space and their pollen can stain.',
						'fr' => 'À la maison, oui, pour qui les aime. En chambre d’hôpital, nous conseillons roses ou chrysanthèmes : le parfum du lys est fort dans un petit espace et son pollen tache.',
						'ar' => 'في البيت نعم، لمن يحبها. أما في غرفة المستشفى فننصح بالورود أو الأقحوان: عطر الزنبق قوي في المكان الضيق، وطلعه قد يترك بقعاً.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I send fruit without flowers?', 'fr' => 'Puis-je envoyer des fruits sans fleurs ?', 'ar' => 'هل يمكنني إرسال فواكه دون زهور؟' ),
					'a' => array(
						'en' => 'Of course. The fruit baskets (2.5 kg at 399 MAD, 5 kg at 599 MAD) and the Premium Fruit Basket travel alone, with their own card.',
						'fr' => 'Bien sûr. Les paniers de fruits (2,5 kg à 399 MAD, 5 kg à 599 MAD) et le Premium Fruit Basket partent seuls, avec leur propre carte.',
						'ar' => 'بالطبع. سلال الفواكه (كيلوان ونصف بـ399 MAD، وخمسة كيلوغرامات بـ599 MAD) وسلة Premium Fruit Basket تُرسل وحدها، مع بطاقتها.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I write the card in Arabic?', 'fr' => 'Puis-je écrire la carte en arabe ?', 'ar' => 'هل يمكنني كتابة البطاقة بالعربية؟' ),
					'a' => array(
						'en' => 'Yes, in Arabic, French or English. Type it at checkout and we copy it by hand, in ink.',
						'fr' => 'Oui, en arabe, en français ou en anglais. Saisissez-la au paiement et nous la recopions à la main, à l’encre.',
						'ar' => 'نعم، بالعربية أو الفرنسية أو الإنجليزية. اكتبها عند الدفع وننسخها نحن باليد وبالحبر.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'ivory',
			'title'   => array(
				'en' => 'Thinking of them {today}',
				'fr' => 'Penser à eux {aujourd’hui}',
				'ar' => 'نفكر فيهم {اليوم}',
			),
			'body'    => array(
				'en' => 'Order before 15:00 and we deliver today, at home or in hospital, anywhere in Marrakech.',
				'fr' => 'Commandez avant 15 h et nous livrons aujourd’hui, à la maison ou à l’hôpital, partout à Marrakech.',
				'ar' => 'اطلب قبل 15:00 ونوصل اليوم، إلى البيت أو المستشفى، في أي مكان بمراكش.',
			),
			'image'   => 'product:traditional-fruit-basket-a-fresh-thoughtful-gift',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See get-well gifts', 'fr' => 'Voir les cadeaux', 'ar' => 'شاهد الهدايا' ), 'link' => 'tag:get-well' ),
				array( 'label' => array( 'en' => 'Flower care guide', 'fr' => 'Guide d’entretien', 'ar' => 'دليل العناية' ), 'link' => 'page:care-guide' ),
			),
		),
	),
);
