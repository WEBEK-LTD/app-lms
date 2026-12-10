<?php
/**
 * Majorelle demo page: Birthday flowers (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'birthday',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Birthday flowers',
		'fr' => 'Fleurs d’anniversaire',
		'ar' => 'زهور عيد الميلاد',
	),
	'slug'     => array(
		'en' => 'birthday-flowers',
		'fr' => 'fleurs-anniversaire',
		'ar' => 'زهور-عيد-الميلاد',
	),
	'excerpt'  => array(
		'en' => 'Roses in their colours, a cake to cut, a bear to keep: birthday gifts hand-delivered in Marrakech, the same day when you order before 15:00.',
		'fr' => 'Des roses à leurs couleurs, un gâteau à partager, un ourson à garder : des cadeaux d’anniversaire livrés en main propre à Marrakech, le jour même avant 15 h.',
		'ar' => 'ورود بألوانهم المفضلة، وكعكة تُقطع، ودبدوب يبقى: هدايا عيد الميلاد تُسلَّم يداً بيد في مراكش، في اليوم نفسه إذا طلبتها قبل الساعة 15:00.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Birthday flowers & gifts delivered in Marrakech',
			'fr' => 'Fleurs et cadeaux d’anniversaire livrés à Marrakech',
			'ar' => 'زهور وهدايا عيد الميلاد مع التوصيل في مراكش',
		),
		'desc'  => array(
			'en' => 'Birthday roses, cakes, teddy bears and number boxes, hand-delivered in Marrakech the same day before 15:00, with a card written by hand.',
			'fr' => 'Roses, gâteaux, oursons et boîtes en chiffres pour un anniversaire, livrés à Marrakech le jour même avant 15 h, avec une carte écrite à la main.',
			'ar' => 'ورود وكعكات ودباديب وعلب أرقام لعيد الميلاد، تُوصَل في مراكش في اليوم نفسه قبل 15:00، مع بطاقة مكتوبة بخط اليد.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'stage',
			'tone'    => 'blush',
			'eyebrow' => array( 'en' => 'Occasions — Birthday', 'fr' => 'Occasions — Anniversaire', 'ar' => 'المناسبات — عيد الميلاد' ),
			'title'   => array(
				'en' => 'Another year, {more} roses',
				'fr' => 'Une année de plus, des roses en {plus}',
				'ar' => 'عام جديد، وورود {أكثر}',
			),
			'lead'    => array(
				'en' => 'Hand-tied bouquets, boxes shaped into their age, a cake for the table and a bear for the shelf. Order before 15:00 and we ring their door in Marrakech today, with a card written by hand.',
				'fr' => 'Des bouquets noués à la main, des boîtes qui dessinent leur âge, un gâteau pour la table et un ourson pour l’étagère. Commandez avant 15 h : nous sonnons chez eux à Marrakech aujourd’hui, avec une carte écrite à la main.',
				'ar' => 'باقات تُربط باليد، وعلب ترسم عمرهم بالورود، وكعكة للمائدة، ودبدوب للرفّ. اطلب قبل الساعة 15:00 ونطرق بابهم في مراكش اليوم، مع بطاقة مكتوبة باليد.',
			),
			'image'   => 'product:multicolored-100-roses-in-basket',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Shop birthday gifts', 'fr' => 'Voir les cadeaux d’anniversaire', 'ar' => 'تسوّق هدايا عيد الميلاد' ), 'link' => 'cat:birthday' ),
				array( 'label' => array( 'en' => 'Ask us on WhatsApp', 'fr' => 'Nous écrire sur WhatsApp', 'ar' => 'راسلنا على واتساب' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — The idea', 'fr' => 'N° 01 — L’idée', 'ar' => 'رقم 01 — الفكرة' ),
			'title'   => array(
				'en' => 'A birthday gift that {arrives} on the day',
				'fr' => 'Un cadeau qui {arrive} le jour même',
				'ar' => 'هدية {تصل} في يومها',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A birthday has one date, and the gift should land on it. That is the whole craft of a birthday delivery: the right flowers, ready on time, carried to the door by someone who knows the city. Order before 15:00 and we deliver the same day anywhere in Marrakech, from Guéliz to the Palmeraie; for the medina, our driver meets the recipient at the nearest gate or square. Courier delivery reaches Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira the next day.</p>
<p>Start with what they love rather than what is expected. Someone who wears colour will smile at the <strong>Multicolored 100 Roses in Basket</strong>, red, yellow, white, orange and pink in one wicker basket. Someone who prefers calm will keep the <strong>13 pink roses in a vase</strong> on the table for a week. For a sweet tooth, pair roses with a <strong>chocolate cake</strong>, one or two kilos, or with a heart of Ferrero Rocher. For a child, or for anyone who still hugs a pillow, add a bear: our soft teddies come in 30, 60, 90 and 120 cm.</p>
<p>And because a birthday is about a number, some of our boxes can wear it. Red and white, or pink and white roses, set into the shape of an age or an initial: 18, 40, 70, or the first letter of a name.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Un anniversaire n’a qu’une date, et le cadeau doit tomber ce jour-là. Tout le métier tient là : les bonnes fleurs, prêtes à l’heure, portées jusqu’à la porte par quelqu’un qui connaît la ville. Commandez avant 15 h et nous livrons le jour même partout à Marrakech, de Guéliz à la Palmeraie ; dans la médina, notre livreur retrouve la personne à la porte ou sur la place la plus proche. Par transporteur, nous livrons le lendemain à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira.</p>
<p>Partez de ce qu’elle aime, pas de ce qu’on attend. Une personne qui ose la couleur sourira devant le <strong>panier de 100 roses multicolores</strong> : rouge, jaune, blanc, orange et rose dans une seule corbeille d’osier. Une personne plus discrète gardera une semaine sur sa table les <strong>13 roses roses en vase</strong>. Pour les gourmands, associez les roses à un <strong>gâteau au chocolat</strong> d’un ou deux kilos, ou à un cœur de Ferrero Rocher. Pour un enfant, ou pour qui serre encore un coussin contre soi, ajoutez un ourson : nos peluches existent en 30, 60, 90 et 120 cm.</p>
<p>Et parce qu’un anniversaire, c’est un chiffre, certaines de nos boîtes peuvent le porter. Des roses rouges et blanches, ou roses et blanches, disposées en forme d’âge ou d’initiale : 18, 40, 70, ou la première lettre d’un prénom.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>لعيد الميلاد تاريخ واحد، وعلى الهدية أن تصل فيه. وهنا كل الحرفة: الزهور المناسبة، جاهزة في وقتها، يحملها إلى الباب من يعرف المدينة جيداً. اطلب قبل الساعة 15:00 ونوصل في اليوم نفسه إلى أي مكان في مراكش، من جليز إلى النخيل؛ وفي المدينة القديمة يلتقي سائقنا بالمستلم عند أقرب باب أو ساحة. ويصل التوصيل عبر شركة النقل إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة في اليوم التالي.</p>
<p>ابدأ بما يحبه هو، لا بما يُنتظر عادةً. من يحب الألوان سيبتسم أمام <strong>سلة الـ100 وردة الملوّنة</strong>: أحمر وأصفر وأبيض وبرتقالي ووردي في سلة خوص واحدة. ومن يفضّل الهدوء سيحتفظ بـ<strong>13 وردة وردية في مزهرية</strong> على طاولته أسبوعاً كاملاً. ولمحبّي الحلوى، أضف إلى الورود <strong>كعكة شوكولاتة</strong> بكيلو أو كيلوين، أو قلباً من Ferrero Rocher. وللأطفال، ولكل من لا يزال يحتضن وسادته، أضف دبدوباً: دباديبنا الناعمة متوفرة بمقاسات 30 و60 و90 و120 سم.</p>
<p>ولأن عيد الميلاد رقمٌ قبل كل شيء، يمكن لبعض علبنا أن تحمله. ورود حمراء وبيضاء، أو وردية وبيضاء، تُرتَّب على شكل عمر أو حرف أول: 18 أو 40 أو 70، أو أول حرف من الاسم.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'gifts',
			'eyebrow' => array( 'en' => 'No. 02 — The gifts', 'fr' => 'N° 02 — Les cadeaux', 'ar' => 'رقم 02 — الهدايا' ),
			'title'   => array(
				'en' => 'Birthday gifts we {deliver} today',
				'fr' => 'Les cadeaux d’anniversaire que nous {livrons} aujourd’hui',
				'ar' => 'هدايا عيد ميلاد {نوصلها} اليوم',
			),
			'lead'    => array(
				'en' => 'Roses, cakes, bears and chocolates from our birthday collection. Each one leaves with a card written by hand.',
				'fr' => 'Roses, gâteaux, oursons et chocolats de notre sélection anniversaire. Chacun part avec une carte écrite à la main.',
				'ar' => 'ورود وكعكات ودباديب وشوكولاتة من مجموعة عيد الميلاد. وكل هدية تخرج مع بطاقة مكتوبة باليد.',
			),
			'source'  => array( 'cat' => 'birthday' ),
			'limit'   => 8,
			'layout'  => 'grid',
		),

		array(
			'type'    => 'prose',
			'id'      => 'card',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 03 — The card', 'fr' => 'N° 03 — La carte', 'ar' => 'رقم 03 — البطاقة' ),
			'title'   => array(
				'en' => 'What to {write} on the card',
				'fr' => 'Quoi {écrire} sur la carte',
				'ar' => 'ماذا {تكتب} على البطاقة',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>The card is free and written by hand, in ink, in English, French or Arabic. Two or three lines are enough; a nickname does more than a long sentence. A few to borrow or to bend:</p>
<ul>
<li>Happy birthday. The roses are for today; the rest of the year is for us.</li>
<li>Thirty looks good on you. So do flowers.</li>
<li>I couldn’t be there to sing, so I sent the loudest bouquet I could find.</li>
<li>To my favourite person on my favourite date of the year.</li>
<li>Another year of you. Lucky us.</li>
<li>Cut the cake, keep the bear, call me tonight.</li>
<li>From across the sea, with all my love. Happy birthday, Mama.</li>
<li>For the friend who never forgets mine. This time I remembered first.</li>
</ul>
<p>Sign with your name, a nickname or nothing at all: anonymous cards are fine, we never reveal the sender.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>La carte est offerte et écrite à la main, à l’encre, en français, en anglais ou en arabe. Deux ou trois lignes suffisent ; un surnom en dit plus qu’une longue phrase. Quelques idées à reprendre ou à détourner :</p>
<ul>
<li>Joyeux anniversaire. Les roses, c’est pour aujourd’hui ; le reste de l’année, c’est pour nous.</li>
<li>Trente ans te vont bien. Les fleurs aussi.</li>
<li>Je ne pouvais pas être là pour chanter, alors j’ai envoyé le bouquet le plus bavard.</li>
<li>À la personne que je préfère, le jour que je préfère.</li>
<li>Une année de plus à tes côtés : quelle chance.</li>
<li>Coupe le gâteau, garde l’ourson, et appelle-moi ce soir.</li>
<li>De l’autre côté de la mer, avec tout mon amour. Bon anniversaire, maman.</li>
<li>Toi qui n’oublies jamais le mien : cette fois, j’ai été le premier.</li>
</ul>
<p>Signez de votre prénom, d’un surnom ou pas du tout : une carte anonyme reste anonyme, nous ne révélons jamais l’expéditeur.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>البطاقة مجانية ومكتوبة باليد، بالحبر، بالعربية أو الفرنسية أو الإنجليزية. يكفي سطران أو ثلاثة، واسم الدلع أبلغ من جملة طويلة. إليك بعض الأفكار:</p>
<ul>
<li>كل عام وأنت بخير، وكل أيامك ورد.</li>
<li>عيد ميلاد سعيد يا أجمل ما في عامي.</li>
<li>لم أستطع أن أكون معك اليوم، فأرسلت الورد ينوب عني.</li>
<li>عقبال مئة سنة، وأنت بيننا بصحتك وضحكتك.</li>
<li>سنة جديدة من عمرك، وسنة جديدة من حظّي بك.</li>
<li>اقطع الكعكة، واحتفظ بالدبدوب، وكلّمني الليلة.</li>
<li>من بعيد، بكل الحب: عيد ميلاد سعيد يا أمي الغالية.</li>
<li>إلى من لا ينسى عيد ميلادي أبداً: هذه المرة سبقتك.</li>
</ul>
<p>وقّع باسمك أو بلقبك أو اتركها دون توقيع: البطاقة المجهولة تبقى مجهولة، ولا نكشف اسم المرسل أبداً.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'eyebrow' => array( 'en' => 'No. 04 — Say it in roses', 'fr' => 'N° 04 — En toutes roses', 'ar' => 'رقم 04 — قُلها بالورد' ),
			'title'   => array(
				'en' => 'Their age, {spelled} in roses',
				'fr' => 'Leur âge, {écrit} en roses',
				'ar' => 'عمرهم، {مكتوباً} بالورد',
			),
			'body'    => array(
				'en' => '<p>The <strong>White and Red Roses Box with Numbers</strong> (1,199 MAD) and the <strong>Pink and White Roses Initial Flower Box</strong> (799 MAD) are set stem by stem into the figure you choose. At checkout, start the “Your message” field with the number or the initials, for example “Number: 25” or “Initials: S & Y”, then write your card below. The roses may arrive half-closed: they open over the following days.</p><p>Add a little water to the foam every other day and the box stays fresh for about a week.</p>',
				'fr' => '<p>La <strong>boîte de roses blanches et rouges en chiffres</strong> (1 199 MAD) et la <strong>boîte de roses roses et blanches en initiales</strong> (799 MAD) sont garnies tige par tige selon le chiffre ou la lettre de votre choix. Au paiement, commencez le champ « Votre message » par le chiffre ou les initiales, par exemple « Chiffre : 25 » ou « Initiales : S & Y », puis écrivez votre carte en dessous. Les roses peuvent arriver mi-closes : elles s’ouvrent les jours suivants.</p><p>Ajoutez un peu d’eau dans la mousse un jour sur deux et la boîte reste fraîche une semaine environ.</p>',
				'ar' => '<p><strong>علبة الورود البيضاء والحمراء بالأرقام</strong> (1199 MAD) و<strong>علبة الورود الوردية والبيضاء بالحروف</strong> (799 MAD) تُرتَّب ساقاً بساق على شكل الرقم أو الحرف الذي تختاره. عند الدفع، ابدأ خانة «رسالتك» بالرقم أو الحروف، مثل «الرقم: 25» أو «الحروف: S و Y»، ثم اكتب نص البطاقة تحتها. قد تصل الورود نصف مغلقة، ثم تتفتح في الأيام التالية.</p><p>أضف قليلاً من الماء إلى الإسفنج كل يومين، وتبقى العلبة نضرة نحو أسبوع.</p>',
			),
			'image'   => 'product:white-and-red-roses-box-with-numbers',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See the numbers box', 'fr' => 'Voir la boîte en chiffres', 'ar' => 'شاهد علبة الأرقام' ), 'link' => 'product:white-and-red-roses-box-with-numbers' ),
			),
		),

		array(
			'type'    => 'steps',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 05 — Planning a surprise', 'fr' => 'N° 05 — Préparer la surprise', 'ar' => 'رقم 05 — تحضير المفاجأة' ),
			'title'   => array(
				'en' => 'Four steps to a {good} surprise',
				'fr' => 'Quatre étapes pour une {belle} surprise',
				'ar' => 'أربع خطوات لمفاجأة {جميلة}',
			),
			'lead'    => array(
				'en' => 'A birthday delivery works best when we know a little about the day.',
				'fr' => 'Une livraison d’anniversaire réussit mieux quand nous en savons un peu sur la journée.',
				'ar' => 'ينجح توصيل عيد الميلاد أكثر حين نعرف قليلاً عن تفاصيل اليوم.',
			),
			'items'   => array(
				array(
					'icon'  => 'local_florist',
					'title' => array( 'en' => 'Choose for them', 'fr' => 'Choisissez pour elle', 'ar' => 'اختر على ذوقهم' ),
					'body'  => array(
						'en' => 'Their favourite colour, a cake if there is a party, a bear for a child. If you hesitate, write to us and we help you choose.',
						'fr' => 'Sa couleur préférée, un gâteau s’il y a une fête, un ourson pour un enfant. Vous hésitez ? Écrivez-nous, nous vous aidons à choisir.',
						'ar' => 'لونهم المفضل، وكعكة إن كان هناك احتفال، ودبدوب للطفل. وإن ترددت، راسلنا ونساعدك في الاختيار.',
					),
				),
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Pick the slot', 'fr' => 'Choisissez le créneau', 'ar' => 'اختر الموعد' ),
					'body'  => array(
						'en' => '10:00–13:00 to start the day with it, 19:00–21:00 to arrive before dinner. Same day if you order before 15:00.',
						'fr' => '10 h–13 h pour bien commencer la journée, 19 h–21 h pour arriver avant le dîner. Le jour même si vous commandez avant 15 h.',
						'ar' => 'من 10:00 إلى 13:00 ليبدأ يومهم بها، أو من 19:00 إلى 21:00 لتصل قبل العشاء. في اليوم نفسه إذا طلبت قبل 15:00.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'Write the card', 'fr' => 'Écrivez la carte', 'ar' => 'اكتب البطاقة' ),
					'body'  => array(
						'en' => 'Type it at checkout. We copy it by hand in ink, word for word, and sign it as you ask.',
						'fr' => 'Saisissez-la au paiement. Nous la recopions à la main, à l’encre, mot pour mot, et la signons comme vous le souhaitez.',
						'ar' => 'اكتبها عند الدفع، وننسخها نحن باليد وبالحبر كلمةً كلمة، ونوقّعها كما تريد.',
					),
				),
				array(
					'icon'  => 'call',
					'title' => array( 'en' => 'Keep the secret', 'fr' => 'Gardez le secret', 'ar' => 'احفظ السر' ),
					'body'  => array(
						'en' => 'Our driver calls before arriving. For a true surprise, add a second number in the delivery note: a sister, a colleague, the riad’s reception.',
						'fr' => 'Notre livreur appelle avant d’arriver. Pour une vraie surprise, ajoutez un second numéro dans la note de livraison : une sœur, un collègue, la réception du riad.',
						'ar' => 'يتصل سائقنا قبل الوصول. ولمفاجأة حقيقية، أضف رقماً ثانياً في ملاحظة التوصيل: أخت، أو زميل، أو استقبال الرياض.',
					),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 06 — Questions', 'fr' => 'N° 06 — Questions', 'ar' => 'رقم 06 — أسئلة' ),
			'title'   => array(
				'en' => 'Birthday {questions}',
				'fr' => 'Vos {questions} d’anniversaire',
				'ar' => '{أسئلة} عن هدايا عيد الميلاد',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Can you deliver a birthday gift today?', 'fr' => 'Pouvez-vous livrer un cadeau d’anniversaire aujourd’hui ?', 'ar' => 'هل يمكنكم توصيل هدية عيد ميلاد اليوم؟' ),
					'a' => array(
						'en' => 'Yes, in Marrakech, for orders placed before 15:00 (13:00 for outer areas such as Route de l’Ourika and Tamansourt). We deliver every day from 10:00 to 21:00. Other cities receive courier deliveries the next day.',
						'fr' => 'Oui, à Marrakech, pour toute commande passée avant 15 h (13 h pour les zones éloignées comme la route de l’Ourika et Tamansourt). Nous livrons tous les jours de 10 h à 21 h. Les autres villes sont livrées le lendemain par transporteur.',
						'ar' => 'نعم، في مراكش، للطلبات قبل الساعة 15:00 (و13:00 للمناطق البعيدة مثل طريق أوريكا وتامنصورت). نوصل كل يوم من 10:00 إلى 21:00، وتصل الطلبات إلى المدن الأخرى في اليوم التالي عبر شركة النقل.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I add a cake to the flowers?', 'fr' => 'Puis-je ajouter un gâteau aux fleurs ?', 'ar' => 'هل يمكنني إضافة كعكة إلى الزهور؟' ),
					'a' => array(
						'en' => 'Yes. Add a chocolate cake or the Chocolate Crunch Delight Cake (1 or 2 kg) to your cart, or choose a set that already pairs roses and cake, such as 12 Red Roses with 1 kg chocolate cake. The decoration may vary slightly from the photo; the style stays the same.',
						'fr' => 'Oui. Ajoutez un gâteau au chocolat ou le Chocolate Crunch Delight (1 ou 2 kg) à votre panier, ou choisissez un ensemble qui associe déjà roses et gâteau, comme les 12 roses rouges avec gâteau au chocolat d’un kilo. La décoration peut varier légèrement par rapport à la photo ; le style reste le même.',
						'ar' => 'نعم. أضف كعكة شوكولاتة أو كعكة Chocolate Crunch Delight (كيلو أو كيلوان) إلى سلتك، أو اختر مجموعة تجمع الورود والكعكة، مثل 12 وردة حمراء مع كعكة شوكولاتة بكيلو. قد يختلف التزيين قليلاً عن الصورة، ويبقى الطابع نفسه.',
					),
				),
				array(
					'q' => array( 'en' => 'How do I order a box with a number?', 'fr' => 'Comment commander une boîte avec un chiffre ?', 'ar' => 'كيف أطلب علبة على شكل رقم؟' ),
					'a' => array(
						'en' => 'Choose the numbers or initials box, and at the card step start your message with the figure, for example “Number: 60”.',
						'fr' => 'Choisissez la boîte en chiffres ou en initiales, et à l’étape de la carte, commencez votre message par le chiffre, par exemple « Chiffre : 60 ».',
						'ar' => 'اختر علبة الأرقام أو الحروف، وفي خطوة البطاقة ابدأ رسالتك بالرقم، مثل «الرقم: 60».',
					),
				),
				array(
					'q' => array( 'en' => 'They live in the medina. Can you find them?', 'fr' => 'La personne habite la médina. Pouvez-vous la trouver ?', 'ar' => 'يسكنون في المدينة القديمة، هل ستجدونهم؟' ),
					'a' => array(
						'en' => 'Yes. Give us a landmark (a gate, a mosque, a hammam, a shop) and the recipient’s phone number. Where the lanes are too narrow, our driver meets them at the nearest gate or square.',
						'fr' => 'Oui. Donnez-nous un repère (une porte, une mosquée, un hammam, une boutique) et le numéro de la personne. Là où les ruelles sont trop étroites, notre livreur la retrouve à la porte ou sur la place la plus proche.',
						'ar' => 'نعم. أعطنا علامة مميزة (باب، أو مسجد، أو حمّام، أو دكان) ورقم هاتف المستلم. وحيث تضيق الأزقة، يلتقي بهم سائقنا عند أقرب باب أو ساحة.',
					),
				),
				array(
					'q' => array( 'en' => 'What if the roses look different from the photo?', 'fr' => 'Et si les roses ne ressemblent pas à la photo ?', 'ar' => 'وماذا لو اختلفت الورود عن الصورة؟' ),
					'a' => array(
						'en' => 'Shades vary a little with the season. If a flower is missing, we replace it with one of the same colour and equal or higher value. If something is wrong, send us a photo within 24 hours and we replace the gift or refund you.',
						'fr' => 'Les nuances varient un peu selon la saison. Si une fleur manque, nous la remplaçons par une fleur de même couleur et de valeur égale ou supérieure. En cas de problème, envoyez-nous une photo dans les 24 heures : nous remplaçons le cadeau ou vous remboursons.',
						'ar' => 'تختلف الدرجات قليلاً حسب الموسم. وإن نقصت زهرة، نعوّضها بأخرى من اللون نفسه وبقيمة مساوية أو أعلى. وإن كان هناك خلل، أرسل لنا صورة خلال 24 ساعة ونستبدل الهدية أو نعيد لك المبلغ.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I order from abroad?', 'fr' => 'Puis-je commander depuis l’étranger ?', 'ar' => 'هل يمكنني الطلب من خارج المغرب؟' ),
					'a' => array(
						'en' => 'Yes. You pay online in MAD by card from any country, enter the recipient’s address in Morocco, and we email you once the gift has been delivered.',
						'fr' => 'Oui. Vous payez en ligne en MAD par carte depuis n’importe quel pays, vous indiquez l’adresse au Maroc, et nous vous écrivons par e-mail une fois le cadeau livré.',
						'ar' => 'نعم. تدفع عبر الإنترنت بالدرهم بالبطاقة من أي بلد، وتُدخل عنوان المستلم في المغرب، ونراسلك بالبريد الإلكتروني فور تسليم الهدية.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'majorelle',
			'title'   => array(
				'en' => 'Before 15:00, it is still {today}',
				'fr' => 'Avant 15 h, c’est encore {aujourd’hui}',
				'ar' => 'قبل 15:00، ما زال الوقت {اليوم}',
			),
			'body'    => array(
				'en' => 'Choose the gift, write the card, pick the slot. We tie the bouquet and bring it to their door in Marrakech.',
				'fr' => 'Choisissez le cadeau, écrivez la carte, choisissez le créneau. Nous nouons le bouquet et le portons jusqu’à leur porte à Marrakech.',
				'ar' => 'اختر الهدية، واكتب البطاقة، وحدّد الموعد. نربط الباقة ونحملها إلى بابهم في مراكش.',
			),
			'image'   => 'product:chocolate-crunch-delight-cake',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Shop birthday gifts', 'fr' => 'Voir les cadeaux', 'ar' => 'تسوّق الهدايا' ), 'link' => 'cat:birthday' ),
				array( 'label' => array( 'en' => 'All occasions', 'fr' => 'Toutes les occasions', 'ar' => 'كل المناسبات' ), 'link' => 'page:occasions' ),
			),
		),
	),
);
