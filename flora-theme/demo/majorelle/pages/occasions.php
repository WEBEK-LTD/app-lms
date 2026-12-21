<?php
/**
 * Majorelle demo page: Occasions (hub for the occasion pages).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'occasions',
	'title'    => array(
		'en' => 'Occasions',
		'fr' => 'Occasions',
		'ar' => 'المناسبات',
	),
	'slug'     => array(
		'en' => 'occasions',
		'fr' => 'occasions',
		'ar' => 'المناسبات',
	),
	'excerpt'  => array(
		'en' => 'Birthdays, love, new babies, get-well wishes, condolences, Ramadan and Eid: flowers and gifts for every moment of the year, with advice on what to choose and what to write.',
		'fr' => 'Anniversaires, amour, naissances, rétablissement, condoléances, Ramadan et Aïd : des fleurs et des cadeaux pour chaque moment de l’année, avec nos conseils pour choisir et pour écrire la carte.',
		'ar' => 'أعياد الميلاد، والحب، والمواليد، والتمنيات بالشفاء، والتعزية، ورمضان والعيد: زهور وهدايا لكل لحظات السنة، مع نصائح لما تختاره وما تكتبه.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Flowers for every occasion, delivered in Marrakech',
			'fr' => 'Des fleurs pour chaque occasion, livrées à Marrakech',
			'ar' => 'زهور لكل مناسبة مع التوصيل في مراكش',
		),
		'desc'  => array(
			'en' => 'Birthday, love, anniversary, new baby, get well, sympathy, Ramadan and Eid: flowers and gifts hand-delivered in Marrakech, same day before 15:00.',
			'fr' => 'Anniversaire, amour, naissance, rétablissement, condoléances, Ramadan et Aïd : fleurs et cadeaux livrés à Marrakech, le jour même avant 15 h.',
			'ar' => 'عيد ميلاد، حب، ذكرى، مولود، شفاء، تعزية، رمضان والعيد: زهور وهدايا تُسلَّم يداً بيد في مراكش، في اليوم نفسه قبل 15:00.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'split',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 00 — Occasions', 'fr' => 'N° 00 — Occasions', 'ar' => 'رقم 00 — المناسبات' ),
			'title'   => array(
				'en' => 'Flowers for {every} moment',
				'fr' => 'Des fleurs pour {chaque} moment',
				'ar' => 'زهور {لكل} لحظة',
			),
			'lead'    => array(
				'en' => 'A first birthday and a last goodbye, a new job and a new baby, the fourteenth of February and the first morning of Eid. Choose the moment; we help you choose the flowers, the words and the hour.',
				'fr' => 'Un premier anniversaire et un dernier adieu, un nouveau poste et un nouveau-né, le 14 février et le premier matin de l’Aïd. Choisissez le moment ; nous vous aidons à choisir les fleurs, les mots et l’heure.',
				'ar' => 'عيد ميلاد أول ووداع أخير، عمل جديد ومولود جديد، الرابع عشر من فبراير وأول صباح في العيد. اختر اللحظة، ونساعدك في اختيار الزهور والكلمات والساعة.',
			),
			'images'  => array(
				'product:multicolored-100-roses-in-basket',
				'product:welcome-a-new-life',
				'product:heart-box-passion',
			),
			'cta'     => array(
				array( 'label' => array( 'en' => 'What flowers mean', 'fr' => 'Le langage des fleurs', 'ar' => 'معاني الزهور' ), 'link' => 'page:flower-meanings' ),
				array( 'label' => array( 'en' => 'Shop all gifts', 'fr' => 'Tous les cadeaux', 'ar' => 'كل الهدايا' ), 'link' => 'wc:shop' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — How to choose', 'fr' => 'N° 01 — Comment choisir', 'ar' => 'رقم 01 — كيف تختار' ),
			'title'   => array(
				'en' => 'Start with the {person}, not the flower',
				'fr' => 'Partez de la {personne}, pas de la fleur',
				'ar' => 'ابدأ {بالشخص} لا بالزهرة',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Every occasion has its habits. Red roses for love, white for sympathy, something to share for Ramadan, something soft for a newborn. The habits are useful, and each page below explains them, but the best gift always starts with the person who will open the door.</p>
<p>Ask three questions. <strong>Where will it live?</strong> A hospital room, an office desk, a riad terrace and a family table call for different things: a vase, a box, a plant, a basket. <strong>How long should it last?</strong> Fresh roses are at their best for about a week, chrysanthemums for two, preserved and satin roses for months. <strong>What do you want to say?</strong> The card, written by hand in ink, carries the words; the flowers carry the tone.</p>
<p>For each occasion we have written a page: what suits, what to avoid, when to deliver, and six to eight lines for the card in English, French and Arabic. Our delivery promise is the same on every page: order before 15:00 for delivery today in Marrakech, every day from 10:00 to 21:00, and next day by courier to Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Chaque occasion a ses habitudes. Des roses rouges pour l’amour, du blanc pour les condoléances, quelque chose à partager pour le Ramadan, quelque chose de doux pour un nouveau-né. Ces habitudes sont utiles, et chaque page ci-dessous les explique, mais le meilleur cadeau part toujours de la personne qui ouvrira la porte.</p>
<p>Posez-vous trois questions. <strong>Où vivra-t-il ?</strong> Une chambre d’hôpital, un bureau, une terrasse de riad ou une table de famille n’appellent pas la même chose : un vase, une boîte, une plante, un panier. <strong>Combien de temps doit-il durer ?</strong> Les roses fraîches sont à leur meilleur une semaine environ, les chrysanthèmes deux, les roses stabilisées et en satin des mois. <strong>Que voulez-vous dire ?</strong> La carte, écrite à la main à l’encre, porte les mots ; les fleurs portent le ton.</p>
<p>Pour chaque occasion, nous avons écrit une page : ce qui convient, ce qu’il vaut mieux éviter, quand livrer, et six à huit phrases pour la carte en français, en anglais et en arabe. Notre promesse de livraison est la même partout : commandez avant 15 h pour une livraison aujourd’hui à Marrakech, tous les jours de 10 h à 21 h, et le lendemain par transporteur à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>لكل مناسبة عاداتها: ورود حمراء للحب، وأبيض للتعزية، وشيء يُقتسم في رمضان، وشيء ناعم للمولود. هذه العادات مفيدة، وكل صفحة أدناه تشرحها، لكن أجمل هدية تبدأ دائماً بالشخص الذي سيفتح الباب.</p>
<p>اطرح ثلاثة أسئلة. <strong>أين ستعيش الهدية؟</strong> غرفة المستشفى، ومكتب العمل، وسطح الرياض، ومائدة العائلة، لكلٍّ منها ما يناسبه: مزهرية، أو علبة، أو نبتة، أو سلة. <strong>كم يجب أن تدوم؟</strong> الورود الطبيعية في أجمل حالاتها نحو أسبوع، والأقحوان أسبوعين، والورود المحفوظة وورود الساتان شهوراً. <strong>ماذا تريد أن تقول؟</strong> البطاقة المكتوبة باليد وبالحبر تحمل الكلمات، والزهور تحمل النبرة.</p>
<p>لكل مناسبة كتبنا صفحة: ما يناسب، وما يُستحسن تجنّبه، ومتى يكون التوصيل، وستة إلى ثمانية أسطر للبطاقة بالعربية والفرنسية والإنجليزية. ووعد التوصيل واحد في كل الصفحات: اطلب قبل 15:00 للتوصيل اليوم في مراكش، كل يوم من 10:00 إلى 21:00، وفي اليوم التالي عبر شركة النقل إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'occasions',
			'id'      => 'all',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 02 — The occasions', 'fr' => 'N° 02 — Les occasions', 'ar' => 'رقم 02 — المناسبات' ),
			'title'   => array(
				'en' => 'Choose the {moment}',
				'fr' => 'Choisissez le {moment}',
				'ar' => 'اختر {اللحظة}',
			),
			'lead'    => array(
				'en' => 'Twelve occasions, each with its own page of advice, gifts and card ideas.',
				'fr' => 'Douze occasions, chacune avec sa page de conseils, de cadeaux et d’idées de carte.',
				'ar' => 'اثنتا عشرة مناسبة، لكل منها صفحة من النصائح والهدايا وأفكار البطاقات.',
			),
			'items'   => array(
				array( 'title' => array( 'en' => 'Birthday', 'fr' => 'Anniversaire', 'ar' => 'عيد ميلاد' ), 'image' => 'product:chocolate-crunch-delight-cake', 'link' => 'page:birthday' ),
				array( 'title' => array( 'en' => 'Love & romance', 'fr' => 'Amour & romantisme', 'ar' => 'حب ورومانسية' ), 'image' => 'product:heart-box-passion', 'link' => 'page:love' ),
				array( 'title' => array( 'en' => 'Anniversary', 'fr' => 'Anniversaire de couple', 'ar' => 'ذكرى سنوية' ), 'image' => 'product:pink-and-white-roses-initial-flower-box', 'link' => 'page:anniversary' ),
				array( 'title' => array( 'en' => 'New baby', 'fr' => 'Naissance', 'ar' => 'مولود جديد' ), 'image' => 'product:welcome-a-new-life', 'link' => 'page:new-baby' ),
				array( 'title' => array( 'en' => 'Get well', 'fr' => 'Prompt rétablissement', 'ar' => 'تمنيات بالشفاء' ), 'image' => 'cat:get-well', 'link' => 'page:get-well' ),
				array( 'title' => array( 'en' => 'Sympathy', 'fr' => 'Condoléances', 'ar' => 'تعزية' ), 'image' => 'product:with-all-our-sympathy-lily-arrangement', 'link' => 'page:sympathy' ),
				array( 'title' => array( 'en' => 'Thank you', 'fr' => 'Merci', 'ar' => 'شكراً' ), 'image' => 'product:12-pink-roses-in-vase', 'link' => 'page:thank-you' ),
				array( 'title' => array( 'en' => 'Congratulations', 'fr' => 'Félicitations', 'ar' => 'تهانٍ' ), 'image' => 'product:multicolored-100-roses-in-basket', 'link' => 'page:congratulations' ),
				array( 'title' => array( 'en' => 'Mother’s Day', 'fr' => 'Fête des Mères', 'ar' => 'عيد الأم' ), 'image' => 'product:white-and-pink-roses-box', 'link' => 'page:mothers-day' ),
				array( 'title' => array( 'en' => 'Valentine’s Day', 'fr' => 'Saint-Valentin', 'ar' => 'عيد الحب' ), 'image' => 'product:luxury-heart-box', 'link' => 'page:valentines-day' ),
				array( 'title' => array( 'en' => 'Ramadan & Eid', 'fr' => 'Ramadan & Aïd', 'ar' => 'رمضان والعيد' ), 'image' => 'product:healthy-drynuts-fruits', 'link' => 'page:ramadan-eid' ),
				array( 'title' => array( 'en' => 'Graduation', 'fr' => 'Diplôme', 'ar' => 'التخرج' ), 'image' => 'product:chocobloom-bouquet', 'link' => 'page:graduation' ),
			),
		),

		array(
			'type'    => 'split',
			'eyebrow' => array( 'en' => 'No. 03 — The glossary', 'fr' => 'N° 03 — Le glossaire', 'ar' => 'رقم 03 — الدليل' ),
			'title'   => array(
				'en' => 'What does a {yellow} rose mean?',
				'fr' => 'Que dit une rose {jaune} ?',
				'ar' => 'ماذا تعني الوردة {الصفراء}؟',
			),
			'body'    => array(
				'en' => '<p>Red for love, pink for gratitude, white for respect, yellow for friendship, and chrysanthemums that mean joy in one country and mourning in another. Our flower glossary covers every flower we sell, with its meaning, its season and a care hint, so you can choose with intent.</p><p>It also explains why we suggest white for condolences, roses rather than chrysanthemums for a French recipient, and how many roses make a declaration.</p>',
				'fr' => '<p>Le rouge pour l’amour, le rose pour la gratitude, le blanc pour le respect, le jaune pour l’amitié, et le chrysanthème qui dit la joie dans un pays et le deuil dans un autre. Notre glossaire couvre chaque fleur que nous vendons, avec son sens, sa saison et un conseil d’entretien, pour choisir en connaissance de cause.</p><p>Il explique aussi pourquoi nous conseillons le blanc pour les condoléances, les roses plutôt que les chrysanthèmes pour un destinataire français, et combien de roses font une déclaration.</p>',
				'ar' => '<p>الأحمر للحب، والوردي للامتنان، والأبيض للاحترام، والأصفر للصداقة، والأقحوان الذي يعني الفرح في بلد والحداد في بلد آخر. يشمل دليل الزهور كل زهرة نبيعها، بمعناها وموسمها ونصيحة للعناية بها، لتختار عن قصد.</p><p>ويشرح أيضاً لماذا ننصح بالأبيض للتعزية، وبالورود بدل الأقحوان لمستلم فرنسي، وكم وردة تكفي لاعتراف بالحب.</p>',
			),
			'image'   => 'product:flower-delights',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Read the glossary', 'fr' => 'Lire le glossaire', 'ar' => 'اقرأ الدليل' ), 'link' => 'page:flower-meanings' ),
			),
		),

		array(
			'type'    => 'products',
			'eyebrow' => array( 'en' => 'No. 04 — Best sellers', 'fr' => 'N° 04 — Meilleures ventes', 'ar' => 'رقم 04 — الأكثر طلباً' ),
			'title'   => array(
				'en' => 'Gifts that suit {many} moments',
				'fr' => 'Des cadeaux pour {bien} des moments',
				'ar' => 'هدايا تليق {بلحظات} كثيرة',
			),
			'lead'    => array(
				'en' => 'Our best-selling roses, boxes and sets, each delivered with a card written by hand.',
				'fr' => 'Nos meilleures ventes en roses, boîtes et coffrets, chacune livrée avec une carte écrite à la main.',
				'ar' => 'الأكثر مبيعاً من ورودنا وعلبنا ومجموعاتنا، وكلها تصل مع بطاقة مكتوبة باليد.',
			),
			'source'  => 'best',
			'limit'   => 8,
			'layout'  => 'carousel',
		),

		array(
			'type'    => 'features',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 05 — Every occasion', 'fr' => 'N° 05 — Pour chaque occasion', 'ar' => 'رقم 05 — لكل مناسبة' ),
			'title'   => array(
				'en' => 'What never {changes}',
				'fr' => 'Ce qui ne {change} jamais',
				'ar' => 'ما لا {يتغير} أبداً',
			),
			'items'   => array(
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Same day before 15:00', 'fr' => 'Le jour même avant 15 h', 'ar' => 'في اليوم نفسه قبل 15:00' ),
					'body'  => array( 'en' => 'Delivery in Marrakech every day from 10:00 to 21:00, in the slot you choose.', 'fr' => 'Livraison à Marrakech tous les jours de 10 h à 21 h, dans le créneau choisi.', 'ar' => 'توصيل في مراكش كل يوم من 10:00 إلى 21:00، في الموعد الذي تختاره.' ),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'A card in ink', 'fr' => 'Une carte à l’encre', 'ar' => 'بطاقة بالحبر' ),
					'body'  => array( 'en' => 'Free, written by hand, in English, French or Arabic.', 'fr' => 'Offerte, écrite à la main, en français, anglais ou arabe.', 'ar' => 'مجانية، مكتوبة باليد، بالعربية أو الفرنسية أو الإنجليزية.' ),
				),
				array(
					'icon'  => 'local_florist',
					'title' => array( 'en' => 'Equal or better', 'fr' => 'Égal ou mieux', 'ar' => 'بالقيمة نفسها أو أعلى' ),
					'body'  => array( 'en' => 'If a flower is missing, we replace it with one of equal or higher value and keep the style.', 'fr' => 'Si une fleur manque, nous la remplaçons par une fleur de valeur égale ou supérieure, en gardant le style.', 'ar' => 'إن نقصت زهرة، نعوّضها بأخرى بقيمة مساوية أو أعلى، مع الحفاظ على الطابع.' ),
				),
				array(
					'icon'  => 'verified',
					'title' => array( 'en' => '24-hour promise', 'fr' => 'Garantie 24 heures', 'ar' => 'ضمان 24 ساعة' ),
					'body'  => array( 'en' => 'A problem? Send a photo within 24 hours and we replace the gift or refund you.', 'fr' => 'Un souci ? Une photo sous 24 heures, et nous remplaçons le cadeau ou vous remboursons.', 'ar' => 'هناك مشكلة؟ أرسل صورة خلال 24 ساعة ونستبدل الهدية أو نعيد لك المبلغ.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 06 — Questions', 'fr' => 'N° 06 — Questions', 'ar' => 'رقم 06 — أسئلة' ),
			'title'   => array(
				'en' => 'Questions about {occasions}',
				'fr' => 'Vos questions sur les {occasions}',
				'ar' => 'أسئلة عن {المناسبات}',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'I don’t know what to choose. Can you help?', 'fr' => 'Je ne sais pas quoi choisir. Pouvez-vous m’aider ?', 'ar' => 'لا أعرف ماذا أختار، هل تساعدونني؟' ),
					'a' => array(
						'en' => 'Yes. Write to us on WhatsApp[yf_store_if field="whatsapp"] at [yf_store field="whatsapp" link="1"][/yf_store_if] with the occasion, the person and your budget in MAD, and we suggest two or three gifts.',
						'fr' => 'Oui. Écrivez-nous sur WhatsApp[yf_store_if field="whatsapp"] au [yf_store field="whatsapp" link="1"][/yf_store_if] en précisant l’occasion, la personne et votre budget en MAD : nous vous proposons deux ou trois cadeaux.',
						'ar' => 'نعم. راسلنا على واتساب[yf_store_if field="whatsapp"] على [yf_store field="whatsapp" link="1"][/yf_store_if] واذكر المناسبة والشخص وميزانيتك بالدرهم، ونقترح عليك هديتين أو ثلاثاً.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I order today for delivery on a later date?', 'fr' => 'Puis-je commander aujourd’hui pour une date ultérieure ?', 'ar' => 'هل يمكنني الطلب اليوم للتوصيل في تاريخ لاحق؟' ),
					'a' => array(
						'en' => 'Yes. Choose the date and the slot at checkout: 10:00–13:00, 13:00–16:00, 16:00–19:00 or 19:00–21:00. For Valentine’s Day and Mother’s Day, booking a few days ahead is wise.',
						'fr' => 'Oui. Choisissez la date et le créneau au paiement : 10 h–13 h, 13 h–16 h, 16 h–19 h ou 19 h–21 h. Pour la Saint-Valentin et la fête des Mères, mieux vaut réserver quelques jours avant.',
						'ar' => 'نعم. اختر التاريخ والموعد عند الدفع: 10:00–13:00، أو 13:00–16:00، أو 16:00–19:00، أو 19:00–21:00. ولعيد الحب وعيد الأم، يُستحسن الحجز قبل بضعة أيام.',
					),
				),
				array(
					'q' => array( 'en' => 'Is the card really written by hand?', 'fr' => 'La carte est-elle vraiment écrite à la main ?', 'ar' => 'هل البطاقة مكتوبة باليد فعلاً؟' ),
					'a' => array(
						'en' => 'Yes, in ink, word for word, in English, French or Arabic. It is free with every order, and you can sign it or keep it anonymous.',
						'fr' => 'Oui, à l’encre, mot pour mot, en français, anglais ou arabe. Elle est offerte avec chaque commande, signée ou anonyme.',
						'ar' => 'نعم، بالحبر وكلمةً كلمة، بالعربية أو الفرنسية أو الإنجليزية. وهي مجانية مع كل طلب، موقّعة أو مجهولة.',
					),
				),
				array(
					'q' => array( 'en' => 'Do you deliver outside Marrakech?', 'fr' => 'Livrez-vous hors de Marrakech ?', 'ar' => 'هل توصلون خارج مراكش؟' ),
					'a' => array(
						'en' => 'Yes, the next day by courier to Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira, during the day and without a time slot. Prices are shown at checkout.',
						'fr' => 'Oui, le lendemain par transporteur à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira, en journée et sans créneau. Les prix sont affichés au paiement.',
						'ar' => 'نعم، في اليوم التالي عبر شركة النقل إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة، خلال النهار ودون موعد محدد. وتظهر الأسعار عند الدفع.',
					),
				),
				array(
					'q' => array( 'en' => 'What if something is wrong with the gift?', 'fr' => 'Et si le cadeau pose problème ?', 'ar' => 'وماذا لو كان في الهدية خلل؟' ),
					'a' => array(
						'en' => 'Send us a photo within 24 hours of delivery with your order number. If the flowers are damaged, wilted or clearly different from your order, we replace them or refund you.',
						'fr' => 'Envoyez-nous une photo dans les 24 heures suivant la livraison, avec votre numéro de commande. Si les fleurs sont abîmées, fanées ou nettement différentes de votre commande, nous les remplaçons ou vous remboursons.',
						'ar' => 'أرسل لنا صورة خلال 24 ساعة من التسليم مع رقم طلبك. وإن كانت الزهور تالفة أو ذابلة أو مختلفة بوضوح عن طلبك، نستبدلها أو نعيد لك المبلغ.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'majorelle',
			'title'   => array(
				'en' => 'Whatever the {moment}, today',
				'fr' => 'Quel que soit le {moment}, aujourd’hui',
				'ar' => 'مهما كانت {اللحظة}، اليوم',
			),
			'body'    => array(
				'en' => 'Order before 15:00 and we deliver by hand anywhere in Marrakech today, with your card written by hand.',
				'fr' => 'Commandez avant 15 h et nous livrons en main propre partout à Marrakech aujourd’hui, avec votre carte écrite à la main.',
				'ar' => 'اطلب قبل 15:00 ونسلّم يداً بيد في أي مكان بمراكش اليوم، مع بطاقتك مكتوبة باليد.',
			),
			'image'   => 'banner:home-promo',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Shop all gifts', 'fr' => 'Tous les cadeaux', 'ar' => 'كل الهدايا' ), 'link' => 'wc:shop' ),
				array( 'label' => array( 'en' => 'Same-day delivery', 'fr' => 'Livraison le jour même', 'ar' => 'التوصيل في اليوم نفسه' ), 'link' => 'page:same-day-delivery' ),
			),
		),
	),
);
