<?php
/**
 * Majorelle demo page: Graduation (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'graduation',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Graduation gifts',
		'fr' => 'Cadeaux de réussite et de diplôme',
		'ar' => 'هدايا النجاح والتخرج',
	),
	'slug'     => array(
		'en' => 'graduation-gifts',
		'fr' => 'cadeaux-remise-de-diplome',
		'ar' => 'هدايا-التخرج',
	),
	'excerpt'  => array(
		'en' => 'For the baccalaureate, a degree or a doctorate: roses in every colour, chocolate bouquets, a first grown-up perfume, delivered by hand in Marrakech on results day.',
		'fr' => 'Pour le bac, une licence ou un doctorat : des roses de toutes les couleurs, des bouquets de chocolats, un premier parfum de grand, livrés en main propre à Marrakech le jour des résultats.',
		'ar' => 'للباكالوريا أو الإجازة أو الدكتوراه: ورود بكل الألوان، وباقات شوكولاتة، وأول عطر للكبار، تُسلَّم يداً بيد في مراكش يوم النتائج.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Graduation & bac results gifts in Marrakech',
			'fr' => 'Cadeaux pour le bac et les diplômes à Marrakech',
			'ar' => 'هدايا الباكالوريا والتخرج في مراكش',
		),
		'desc'  => array(
			'en' => 'Roses, chocolate bouquets, teddy bears and perfume to celebrate the bac or a degree, delivered in Marrakech the same day before 15:00, card in ink.',
			'fr' => 'Roses, bouquets de chocolats, oursons et parfums pour fêter le bac ou un diplôme, livrés à Marrakech le jour même avant 15 h, carte écrite à l’encre.',
			'ar' => 'ورود وباقات شوكولاتة ودباديب وعطور للاحتفال بالباكالوريا أو الشهادة، تُوصَل في مراكش في اليوم نفسه قبل 15:00، مع بطاقة بالحبر.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'stage',
			'tone'    => 'majorelle',
			'eyebrow' => array( 'en' => 'Occasions — Graduation', 'fr' => 'Occasions — Diplôme', 'ar' => 'المناسبات — التخرج' ),
			'title'   => array(
				'en' => 'All those nights, {worth} it',
				'fr' => 'Toutes ces nuits, ça {valait} le coup',
				'ar' => 'كل تلك الليالي {لم تذهب} سدى',
			),
			'lead'    => array(
				'en' => 'The bac results are out, the thesis is defended, the gown is on. Send a hundred roses, a bouquet of chocolate bars, or a first perfume, on the day the name appears on the list.',
				'fr' => 'Les résultats du bac sont tombés, la thèse est soutenue, la toge est enfilée. Envoyez cent roses, un bouquet de barres chocolatées ou un premier parfum, le jour où le nom apparaît sur la liste.',
				'ar' => 'ظهرت نتائج الباكالوريا، ونوقشت الأطروحة، ولُبست عباءة التخرج. أرسل مئة وردة، أو باقة من ألواح الشوكولاتة، أو أول عطر، يوم يظهر الاسم في القائمة.',
			),
			'image'   => 'product:chocobloom-bouquet',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See graduation gifts', 'fr' => 'Voir les cadeaux', 'ar' => 'شاهد الهدايا' ), 'link' => 'product:chocobloom-bouquet' ),
				array( 'label' => array( 'en' => 'Ask us on WhatsApp', 'fr' => 'Nous écrire sur WhatsApp', 'ar' => 'راسلنا على واتساب' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — Results day', 'fr' => 'N° 01 — Le jour des résultats', 'ar' => 'رقم 01 — يوم النتائج' ),
			'title'   => array(
				'en' => 'A gift as {proud} as you are',
				'fr' => 'Un cadeau aussi {fier} que vous',
				'ar' => 'هدية {فخورة} مثلك',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>In Morocco, few days are as loud as baccalaureate results day. The results come out in June, phones ring across every family, mothers ululate from balconies, and someone is sent out for pastries. A gift that arrives that same afternoon becomes part of the story they will tell for years.</p>
<p>For an eighteen-year-old, think fun as much as flowers. The <strong>Choco Bloom Bouquet</strong> mixes red roses and baby’s breath with KitKat, Snickers, Mars and Twix in black polka-dot paper: it is eaten before the roses fade. <strong>Prefer To Be Pink</strong> is twenty pink roses tied by hand. A <strong>big teddy bear</strong>, up to 120 cm, soon finds its corner in a student’s room.</p>
<p>For a degree, a master’s or a doctorate, something more grown-up. <strong>Multicolored 100 Roses in Basket</strong> is a celebration in itself, red, yellow, white, orange and pink. <strong>Golden Bloom Delight</strong> pairs cream and coral roses with Ferrero Rocher in a round pink box. And for a first job interview after the diploma, a first perfume of one’s own: our shelf holds Jean Paul Gaultier, Givenchy, Nina Ricci and Dolce&Gabbana.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Au Maroc, peu de jours sont aussi bruyants que celui des résultats du bac. Ils tombent en juin, les téléphones sonnent dans toutes les familles, les mamans lancent des youyous depuis les balcons, et quelqu’un file chercher des gâteaux. Un cadeau qui arrive l’après-midi même entre dans l’histoire qu’on racontera pendant des années.</p>
<p>Pour un bachelier de dix-huit ans, pensez plaisir autant que fleurs. Le <strong>Choco Bloom Bouquet</strong> mêle roses rouges et gypsophile à des KitKat, Snickers, Mars et Twix dans un papier noir à pois : on le dévore avant que les roses ne fanent. <strong>Prefer To Be Pink</strong>, ce sont vingt roses roses nouées à la main. Un <strong>grand ourson</strong>, jusqu’à 120 cm, trouve vite sa place dans un coin de chambre d’étudiant.</p>
<p>Pour une licence, un master ou un doctorat, quelque chose de plus adulte. Le <strong>panier de 100 roses multicolores</strong> est une fête à lui seul : rouge, jaune, blanc, orange et rose. <strong>Golden Bloom Delight</strong> associe roses crème et corail et Ferrero Rocher dans une boîte ronde rose. Et pour le premier entretien d’embauche après le diplôme, un premier parfum à soi : notre étagère réunit Jean Paul Gaultier, Givenchy, Nina Ricci et Dolce&Gabbana.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>في المغرب، قليلة هي الأيام التي تضجّ بالفرح مثل يوم نتائج الباكالوريا. تظهر النتائج في يونيو، فترنّ الهواتف في كل العائلات، وتعلو الزغاريد من الشرفات، ويُرسَل أحدهم لشراء الحلويات. والهدية التي تصل في عصر ذلك اليوم نفسه تصبح جزءاً من الحكاية التي ستُروى سنوات.</p>
<p>لابن الثامنة عشرة، فكّر في المرح بقدر ما تفكر في الزهور. <strong>Choco Bloom Bouquet</strong> يمزج الورود الحمراء ونفَس الطفل مع KitKat وSnickers وMars وTwix في ورق أسود منقّط: يُؤكل قبل أن تذبل الورود. و<strong>Prefer To Be Pink</strong> عشرون وردة وردية مربوطة باليد. و<strong>الدبدوب الكبير</strong>، حتى 120 سم، يجد مكانه سريعاً في ركن غرفة الطالب.</p>
<p>أما للإجازة أو الماستر أو الدكتوراه، فشيء أنضج. <strong>سلة الـ100 وردة الملوّنة</strong> احتفال قائم بذاته: أحمر وأصفر وأبيض وبرتقالي ووردي. و<strong>Golden Bloom Delight</strong> يجمع وروداً كريمية ومرجانية مع Ferrero Rocher في علبة وردية مستديرة. ولأول مقابلة عمل بعد الشهادة، أول عطر خاص: في رفّنا Jean Paul Gaultier وGivenchy وNina Ricci وDolce&Gabbana.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'gifts',
			'eyebrow' => array( 'en' => 'No. 02 — Gifts', 'fr' => 'N° 02 — Cadeaux', 'ar' => 'رقم 02 — الهدايا' ),
			'title'   => array(
				'en' => 'From the bac to the {doctorate}',
				'fr' => 'Du bac au {doctorat}',
				'ar' => 'من الباكالوريا إلى {الدكتوراه}',
			),
			'lead'    => array(
				'en' => 'Chocolate bouquets, roses in every colour, bears, and a first perfume.',
				'fr' => 'Bouquets chocolatés, roses de toutes les couleurs, oursons, et un premier parfum.',
				'ar' => 'باقات شوكولاتة، وورود بكل الألوان، ودباديب، وأول عطر.',
			),
			'source'  => array(
				'slugs' => array(
					'chocobloom-bouquet',
					'multicolored-100-roses-in-basket',
					'prefer-to-be-pink-bouquet',
					'golden-bloom-delight',
					'big-teddy-bears',
					'flower-delights',
					'white-and-red-roses-box-with-numbers',
					'nina-rouge-crush',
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
				'en' => 'Say it {loud}',
				'fr' => 'Dites-le {haut} et fort',
				'ar' => 'قلها {بصوت} عالٍ',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A graduation card can be proud, funny or a little emotional; it is the one day nobody minds all three. We copy it by hand, in ink.</p>
<ul>
<li>Congratulations, graduate! All those late nights were worth it.</li>
<li>Bac in the pocket. The world is next.</li>
<li>Dr. Benali. We like the sound of that.</li>
<li>So proud of you we told the whole street.</li>
<li>You did it. Now sleep for a week.</li>
<li>To the first doctor in the family, with all our love.</li>
<li>From your little brother, who will need help with his maths.</li>
<li>Onwards and upwards. We’ll be cheering at every step.</li>
</ul>
HTML
				,
				'fr' => <<<'HTML'
<p>Une carte de diplôme peut être fière, drôle ou un peu émue : c’est le seul jour où personne ne vous en voudra d’être les trois. Nous la recopions à la main, à l’encre.</p>
<ul>
<li>Félicitations, jeune diplômé ! Toutes ces nuits blanches valaient le coup.</li>
<li>Le bac en poche. Maintenant, le monde.</li>
<li>Docteure Benali. Ça sonne bien.</li>
<li>Si fiers de toi qu’on l’a dit à tout le quartier.</li>
<li>Tu l’as fait. Maintenant, dors une semaine.</li>
<li>Mention très bien, et toujours aussi modeste. Bravo.</li>
<li>De la part de ton petit frère, qui aura besoin d’aide en maths.</li>
<li>Toujours plus loin. Nous applaudirons à chaque étape.</li>
</ul>
HTML
				,
				'ar' => <<<'HTML'
<p>بطاقة التخرج يمكن أن تكون فخورة أو مضحكة أو مؤثرة قليلاً، وهو اليوم الوحيد الذي لا يمانع فيه أحد أن تكون الثلاثة معاً. ننسخها نحن باليد وبالحبر.</p>
<ul>
<li>ألف مبروك النجاح، وعقبال أعلى الشهادات.</li>
<li>مبروك الباكالوريا، والقادم أجمل بإذن الله.</li>
<li>الدكتورة بنعلي… ما أجمل وقعها!</li>
<li>فخورون بك لدرجة أننا أخبرنا الحي كله.</li>
<li>تعبك ما ضاع، وسهرك أثمر. هنيئاً لك.</li>
<li>إلى أول طبيب في العائلة، مع كل حبنا.</li>
<li>من أخيك الصغير، الذي سيحتاج مساعدتك في الرياضيات.</li>
<li>إلى الأمام دائماً، وسنصفّق لك في كل خطوة.</li>
</ul>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'eyebrow' => array( 'en' => 'No. 04 — A number to remember', 'fr' => 'N° 04 — Un chiffre à retenir', 'ar' => 'رقم 04 — رقم لا يُنسى' ),
			'title'   => array(
				'en' => 'The grade, in {roses}',
				'fr' => 'La note, en {roses}',
				'ar' => 'المعدّل، {بالورد}',
			),
			'body'    => array(
				'en' => '<p>Did they get 18 out of 20? Put it in roses. The <strong>White and Red Roses Box with Numbers</strong> (1,199 MAD) is made to order in the figure you choose: the grade, the class year, or simply their initials. At checkout, start the message field with “Number: 18”, then write your card underneath.</p><p>Because the box is shaped by hand, order it as early as you can on results day, and before 15:00 for delivery the same day in Marrakech.</p>',
				'fr' => '<p>Un 18 sur 20 ? Écrivez-le en roses. La <strong>boîte de roses blanches et rouges en chiffres</strong> (1 199 MAD) est faite sur commande dans le chiffre de votre choix : la note, l’année de la promotion, ou simplement les initiales. Au paiement, commencez le champ du message par « Chiffre : 18 », puis écrivez votre carte en dessous.</p><p>La boîte étant façonnée à la main, commandez-la le plus tôt possible le jour des résultats, et avant 15 h pour une livraison le jour même à Marrakech.</p>',
				'ar' => '<p>حصل على 18 من 20؟ اكتبها بالورد. <strong>علبة الورود البيضاء والحمراء بالأرقام</strong> (1199 MAD) تُصنع حسب الطلب بالرقم الذي تختاره: المعدّل، أو سنة الدفعة، أو ببساطة الحروف الأولى. عند الدفع، ابدأ خانة الرسالة بـ«الرقم: 18»، ثم اكتب البطاقة تحتها.</p><p>ولأن العلبة تُشكَّل باليد، اطلبها في أبكر وقت ممكن يوم النتائج، وقبل 15:00 للتوصيل في اليوم نفسه بمراكش.</p>',
			),
			'image'   => 'product:white-and-red-roses-box-with-numbers',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Order the numbers box', 'fr' => 'Commander la boîte en chiffres', 'ar' => 'اطلب علبة الأرقام' ), 'link' => 'product:white-and-red-roses-box-with-numbers' ),
			),
		),

		array(
			'type'    => 'features',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 05 — Where to send', 'fr' => 'N° 05 — Où livrer', 'ar' => 'رقم 05 — إلى أين ترسل' ),
			'title'   => array(
				'en' => 'Home, party or {ceremony}',
				'fr' => 'Maison, fête ou {cérémonie}',
				'ar' => 'البيت أو الحفل أو {المراسم}',
			),
			'items'   => array(
				array(
					'icon'  => 'apartment',
					'title' => array( 'en' => 'At home', 'fr' => 'À la maison', 'ar' => 'في البيت' ),
					'body'  => array( 'en' => 'The surest address: the family is there, the pastries too. Afternoon slots work well.', 'fr' => 'L’adresse la plus sûre : la famille est là, les gâteaux aussi. Les créneaux de l’après-midi conviennent bien.', 'ar' => 'العنوان الأضمن: العائلة هناك والحلويات أيضاً. ومواعيد بعد الظهر مناسبة.' ),
				),
				array(
					'icon'  => 'celebration',
					'title' => array( 'en' => 'At the party', 'fr' => 'À la fête', 'ar' => 'في الحفل' ),
					'body'  => array( 'en' => 'Give the venue, the host’s name and a phone number; choose the slot before the guests arrive.', 'fr' => 'Indiquez le lieu, le nom de l’hôte et un numéro ; choisissez le créneau avant l’arrivée des invités.', 'ar' => 'أعطنا المكان واسم المضيف ورقم هاتف، واختر الموعد الذي يسبق وصول الضيوف.' ),
				),
				array(
					'icon'  => 'workspace_premium',
					'title' => array( 'en' => 'At the ceremony', 'fr' => 'À la cérémonie', 'ar' => 'في حفل التخرج' ),
					'body'  => array( 'en' => 'Campuses are crowded on the day. We suggest handing it to a relative at the gate (give us their number), or delivering home afterwards.', 'fr' => 'Les campus sont bondés ce jour-là. Nous conseillons une remise à un proche joignable à l’entrée, ou à la maison après.', 'ar' => 'تكون الجامعات مزدحمة في ذلك اليوم. ننصح بالتسليم لقريب يمكن الاتصال به عند البوابة، أو في البيت بعد ذلك.' ),
				),
				array(
					'icon'  => 'local_shipping',
					'title' => array( 'en' => 'Studying elsewhere', 'fr' => 'Études ailleurs', 'ar' => 'الدراسة في مدينة أخرى' ),
					'body'  => array( 'en' => 'Next-day courier delivery to Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira.', 'fr' => 'Livraison le lendemain par transporteur à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira.', 'ar' => 'توصيل في اليوم التالي عبر شركة النقل إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 06 — Questions', 'fr' => 'N° 06 — Questions', 'ar' => 'رقم 06 — أسئلة' ),
			'title'   => array(
				'en' => 'Graduation {questions}',
				'fr' => 'Vos {questions}',
				'ar' => '{أسئلة} عن هدايا التخرج',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Can you deliver on results day itself?', 'fr' => 'Pouvez-vous livrer le jour même des résultats ?', 'ar' => 'هل يمكنكم التوصيل يوم النتائج نفسه؟' ),
					'a' => array(
						'en' => 'Yes, in Marrakech, if you order before 15:00. If the results come out in the evening, choose the next morning: the celebration lasts.',
						'fr' => 'Oui, à Marrakech, si vous commandez avant 15 h. Si les résultats tombent le soir, choisissez le lendemain matin : la fête continue.',
						'ar' => 'نعم، في مراكش، إذا طلبت قبل 15:00. وإن ظهرت النتائج مساءً، فاختر صباح اليوم التالي: الفرحة تدوم.',
					),
				),
				array(
					'q' => array( 'en' => 'Is a perfume a good graduation gift?', 'fr' => 'Un parfum, bon cadeau de diplôme ?', 'ar' => 'هل العطر هدية تخرج مناسبة؟' ),
					'a' => array(
						'en' => 'For a degree or a first job, often the best one. Add it to the same order as flowers and we deliver both together, with one card.',
						'fr' => 'Pour un diplôme ou un premier emploi, souvent le meilleur. Ajoutez-le à la même commande que les fleurs : nous livrons le tout ensemble, avec une seule carte.',
						'ar' => 'للشهادة الجامعية أو أول عمل، غالباً هو الأفضل. أضفه إلى طلب الزهور نفسه ونوصلهما معاً مع بطاقة واحدة.',
					),
				),
				array(
					'q' => array( 'en' => 'What do you suggest for a boy who doesn’t want flowers?', 'fr' => 'Que proposer à un garçon qui ne veut pas de fleurs ?', 'ar' => 'ماذا تقترحون لشاب لا يريد زهوراً؟' ),
					'a' => array(
						'en' => 'A coffee and chocolate basket, the nuts tray, a giant bear for laughs, or the Choco Bloom Bouquet, where the chocolate bars outnumber the roses.',
						'fr' => 'Un panier café et chocolat, le plateau de fruits secs, un ourson géant pour rire, ou le Choco Bloom Bouquet, où les barres chocolatées sont plus nombreuses que les roses.',
						'ar' => 'سلة قهوة وشوكولاتة، أو صينية المكسرات، أو دبدوب عملاق للضحك، أو Choco Bloom Bouquet حيث ألواح الشوكولاتة أكثر من الورود.',
					),
				),
				array(
					'q' => array( 'en' => 'Can the card be signed by the whole family?', 'fr' => 'La carte peut-elle être signée par toute la famille ?', 'ar' => 'هل يمكن أن يوقّع البطاقة كل أفراد العائلة؟' ),
					'a' => array(
						'en' => 'Of course. Write every name in the signature; we fit them on the card.',
						'fr' => 'Bien sûr. Écrivez tous les prénoms dans la signature ; nous les faisons tenir sur la carte.',
						'ar' => 'بالطبع. اكتب كل الأسماء في التوقيع، ونجعلها كلها على البطاقة.',
					),
				),
				array(
					'q' => array( 'en' => 'I’m abroad. Can I pay in euros?', 'fr' => 'Je suis à l’étranger. Puis-je payer en euros ?', 'ar' => 'أنا في الخارج، هل يمكنني الدفع باليورو؟' ),
					'a' => array(
						'en' => 'Prices are in MAD and you pay by card from any country; your bank converts the amount. We email you when the gift has been delivered.',
						'fr' => 'Les prix sont en MAD et vous payez par carte depuis n’importe quel pays ; votre banque convertit le montant. Nous vous écrivons quand le cadeau est livré.',
						'ar' => 'الأسعار بالدرهم، وتدفع بالبطاقة من أي بلد، ويحوّل بنكك المبلغ. ونراسلك حين تُسلَّم الهدية.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'blush',
			'title'   => array(
				'en' => 'Celebrate the {name} on the list',
				'fr' => 'Fêtez le {nom} sur la liste',
				'ar' => 'احتفل {بالاسم} في القائمة',
			),
			'body'    => array(
				'en' => 'Order before 15:00 and we deliver today anywhere in Marrakech, with your card written by hand.',
				'fr' => 'Commandez avant 15 h et nous livrons aujourd’hui partout à Marrakech, avec votre carte écrite à la main.',
				'ar' => 'اطلب قبل 15:00 ونوصل اليوم إلى أي مكان في مراكش، مع بطاقتك مكتوبة باليد.',
			),
			'image'   => 'product:multicolored-100-roses-in-basket',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Perfumes', 'fr' => 'Parfums', 'ar' => 'العطور' ), 'link' => 'cat:collection-parfums-1' ),
				array( 'label' => array( 'en' => 'Congratulations', 'fr' => 'Félicitations', 'ar' => 'التهاني' ), 'link' => 'page:congratulations' ),
			),
		),
	),
);
