<?php
/**
 * Majorelle demo page: Frequently asked questions (complete).
 *
 * Nine faq sections, grouped by topic. Business rules follow the Atelier
 * demo's policies (docs/CONTENT.md): 15:00 cut-off, 10:00–21:00, card by
 * hand, substitutions of equal or higher value, 24-hour photo claims,
 * refunds within 15 days, corporate quantity prices.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'faq',
	'title'    => array(
		'en' => 'Frequently asked questions',
		'fr' => 'Questions fréquentes',
		'ar' => 'الأسئلة الشائعة',
	),
	'slug'     => array(
		'en' => 'faq',
		'fr' => 'questions-frequentes',
		'ar' => 'الأسئلة-الشائعة',
	),
	'excerpt'  => array(
		'en' => 'Every question about ordering, delivery, the handwritten card, payment, freshness, substitutions, refunds, corporate orders and sending flowers from abroad.',
		'fr' => 'Toutes les questions sur la commande, la livraison, la carte écrite à la main, le paiement, la fraîcheur, les remplacements, les remboursements, les entreprises et l’envoi depuis l’étranger.',
		'ar' => 'كل الأسئلة عن الطلب والتوصيل والبطاقة المكتوبة باليد والدفع ونضارة الزهور والاستبدال والاسترداد وطلبات الشركات والإرسال من الخارج.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Questions – flower delivery in Marrakech | Kech Flora',
			'fr' => 'Questions – livraison de fleurs à Marrakech | Kech Flora',
			'ar' => 'أسئلة شائعة – توصيل الزهور في مراكش | Kech Flora',
		),
		'desc'  => array(
			'en' => 'Answers on same-day flower delivery in Marrakech: order times, areas, the handwritten card, payment, care, substitutions, refunds and orders from abroad.',
			'fr' => 'Réponses sur la livraison de fleurs le jour même à Marrakech : horaires, zones, carte manuscrite, paiement, entretien, remplacements, remboursements.',
			'ar' => 'إجابات عن توصيل الزهور في اليوم نفسه بمراكش: المواعيد والمناطق والبطاقة المكتوبة باليد والدفع والعناية والاستبدال والاسترداد والطلب من الخارج.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'minimal',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'Questions',
				'fr' => 'Questions',
				'ar' => 'أسئلة',
			),
			'title'   => array(
				'en' => 'Everything you might {ask}',
				'fr' => 'Tout ce que vous pourriez {demander}',
				'ar' => 'كل ما قد {تسألون} عنه',
			),
			'lead'    => array(
				'en' => 'Ordering, delivery, the card, payment, freshness and care, substitutions, refunds, corporate orders and sending from abroad. If your question is not here, a florist answers on WhatsApp every day from 10:00 to 21:00.',
				'fr' => 'La commande, la livraison, la carte, le paiement, la fraîcheur et l’entretien, les remplacements, les remboursements, les entreprises et l’envoi depuis l’étranger. Si votre question n’y est pas, un fleuriste répond sur WhatsApp tous les jours de 10 h à 21 h.',
				'ar' => 'الطلب، والتوصيل، والبطاقة، والدفع، والنضارة والعناية، والاستبدال، والاسترداد، وطلبات الشركات، والإرسال من الخارج. وإن لم تجدوا سؤالكم هنا، يجيبكم منسّق زهور على واتساب كل يوم من 10:00 إلى 21:00.',
			),
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Ask on WhatsApp', 'fr' => 'Demander sur WhatsApp', 'ar' => 'اسألوا على واتساب' ),
					'link'  => 'wa',
				),
			),
		),

		// 1. Ordering.
		array(
			'type'    => 'faq',
			'id'      => 'ordering',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 01 — Ordering', 'fr' => 'N° 01 — Commander', 'ar' => 'رقم 01 — الطلب' ),
			'title'   => array( 'en' => '{Ordering}', 'fr' => '{Commander}', 'ar' => '{الطلب}' ),
			'lead'    => array(
				'en' => 'Times, changes and cancellations.',
				'fr' => 'Horaires, modifications et annulations.',
				'ar' => 'المواعيد والتعديل والإلغاء.',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'Until what time can I order for delivery today?',
						'fr' => 'Jusqu’à quelle heure puis-je commander pour aujourd’hui ?',
						'ar' => 'حتى أي ساعة يمكنني الطلب للتوصيل اليوم؟',
					),
					'a' => array(
						'en' => '<p>Until 15:00 for most of Marrakech, and until 13:00 for the outer areas such as Route de l’Ourika and Tamansourt. After that, we deliver the next day or on the date you choose.</p>',
						'fr' => '<p>Jusqu’à 15 h pour la plupart de Marrakech, et jusqu’à 13 h pour les zones éloignées comme la route de l’Ourika et Tamansourt. Après, nous livrons le lendemain ou à la date de votre choix.</p>',
						'ar' => '<p>حتى الساعة 15:00 لمعظم مراكش، وحتى الساعة 13:00 للمناطق البعيدة مثل طريق أوريكا وتامنصورت. وبعد ذلك نوصل في اليوم التالي أو في التاريخ الذي تختارونه.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How far ahead can I order?',
						'fr' => 'Combien de temps à l’avance puis-je commander ?',
						'ar' => 'كم من الوقت مسبقًا يمكنني الطلب؟',
					),
					'a' => array(
						'en' => '<p>Up to about six weeks ahead: choose the date at checkout. For Valentine’s Day, Mother’s Day and other busy dates, order a few days early, because slots fill up and we close a date when it is full.</p>',
						'fr' => '<p>Jusqu’à six semaines environ : choisissez la date à la commande. Pour la Saint-Valentin, la fête des Mères et les autres dates chargées, commandez quelques jours avant, car les créneaux se remplissent et nous fermons une date quand elle est complète.</p>',
						'ar' => '<p>حتى ستة أسابيع تقريبًا: اختاروا التاريخ عند الطلب. ولعيد الحب وعيد الأم وغيرها من المواعيد المزدحمة، اطلبوا قبلها بأيام، لأن الفترات تمتلئ ونغلق التاريخ حين يكتمل.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Do I need an account to order?',
						'fr' => 'Faut-il un compte pour commander ?',
						'ar' => 'هل أحتاج إلى حساب لأطلب؟',
					),
					'a' => array(
						'en' => '<p>No. You can order as a guest. An account simply keeps your addresses and past orders for next time.</p>',
						'fr' => '<p>Non. Vous pouvez commander sans compte. Un compte garde simplement vos adresses et vos commandes pour la prochaine fois.</p>',
						'ar' => '<p>لا. يمكنكم الطلب كضيوف. والحساب يحفظ فقط عناوينكم وطلباتكم السابقة للمرة القادمة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I change or cancel my order?',
						'fr' => 'Puis-je modifier ou annuler ma commande ?',
						'ar' => 'هل يمكنني تعديل طلبي أو إلغاؤه؟',
					),
					'a' => array(
						'en' => '<p>Yes, free of charge, until we start preparing it; a cancellation is then refunded in full. Write to us on WhatsApp with your order number as soon as possible. Once the flowers are prepared, we can still change the card or the delivery time when the route allows.</p>',
						'fr' => '<p>Oui, gratuitement, tant que nous n’avons pas commencé à la préparer ; une annulation est alors remboursée en totalité. Écrivez-nous sur WhatsApp avec votre numéro de commande au plus vite. Une fois les fleurs préparées, nous pouvons encore changer la carte ou l’heure de livraison si la tournée le permet.</p>',
						'ar' => '<p>نعم، مجانًا ما دمنا لم نبدأ تحضيره، ويُستردّ المبلغ كاملًا عند الإلغاء. راسلونا على واتساب برقم الطلب في أقرب وقت. وبعد تحضير الزهور، يمكننا مع ذلك تغيير البطاقة أو وقت التوصيل إن سمح خط السير.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I order something that is not in the shop?',
						'fr' => 'Puis-je commander quelque chose qui n’est pas en boutique ?',
						'ar' => 'هل يمكنني طلب شيء غير موجود في المتجر؟',
					),
					'a' => array(
						'en' => '<p>Write to us on WhatsApp with what you have in mind, a photo if you have one, the date and a budget. We will tell you honestly what is possible that day.</p>',
						'fr' => '<p>Écrivez-nous sur WhatsApp avec ce que vous avez en tête, une photo si vous en avez une, la date et un budget. Nous vous dirons franchement ce qui est possible ce jour-là.</p>',
						'ar' => '<p>راسلونا على واتساب بما تفكرون فيه، مع صورة إن وُجدت، والتاريخ والميزانية. ونخبركم بصراحة بما هو ممكن في ذلك اليوم.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Will I get a confirmation?',
						'fr' => 'Vais-je recevoir une confirmation ?',
						'ar' => 'هل سيصلني تأكيد؟',
					),
					'a' => array(
						'en' => '<p>Yes, by email as soon as the order is paid, with its number. Keep it: it is the quickest way for us to find your order if you write to us.</p>',
						'fr' => '<p>Oui, par e-mail dès que la commande est payée, avec son numéro. Gardez-le : c’est le moyen le plus rapide pour nous de retrouver votre commande si vous nous écrivez.</p>',
						'ar' => '<p>نعم، بالبريد الإلكتروني بمجرد دفع الطلب، مع رقمه. احتفظوا به، فهو أسرع وسيلة لنجد طلبكم إن راسلتمونا.</p>',
					),
				),
			),
		),

		// 2. Delivery.
		array(
			'type'    => 'faq',
			'id'      => 'delivery',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 02 — Delivery', 'fr' => 'N° 02 — Livraison', 'ar' => 'رقم 02 — التوصيل' ),
			'title'   => array( 'en' => '{Delivery}', 'fr' => '{Livraison}', 'ar' => '{التوصيل}' ),
			'lead'    => array(
				'en' => 'Areas, prices, slots and absent recipients. The full tables are on the delivery page.',
				'fr' => 'Zones, tarifs, créneaux et destinataires absents. Les tableaux complets sont sur la page livraison.',
				'ar' => 'المناطق والأسعار والفترات وغياب المستلم. والجداول الكاملة في صفحة التوصيل.',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'Where do you deliver?',
						'fr' => 'Où livrez-vous ?',
						'ar' => 'إلى أين توصلون؟',
					),
					'a' => array(
						'en' => '<p>Everywhere in Marrakech, the same day, by our own drivers. The next day in Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira, by courier, in a cooled box.</p>',
						'fr' => '<p>Partout à Marrakech, le jour même, par nos propres livreurs. Le lendemain à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira, par transporteur, en boîte réfrigérée.</p>',
						'ar' => '<p>إلى كل أنحاء مراكش في اليوم نفسه مع سائقينا. وفي اليوم التالي إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة عبر شركة نقل، في علبة مبرّدة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How much does delivery cost?',
						'fr' => 'Combien coûte la livraison ?',
						'ar' => 'كم يكلّف التوصيل؟',
					),
					'a' => array(
						'en' => '<p>In Marrakech, 30 to 80 MAD depending on the area, and free from 600 MAD. To other cities, 90 to 150 MAD, with a minimum order of 250 to 300 MAD. The price is shown at checkout, before you pay.</p>',
						'fr' => '<p>À Marrakech, de 30 à 80 MAD selon le quartier, et offerte dès 600 MAD. Vers les autres villes, de 90 à 150 MAD, avec un minimum de commande de 250 à 300 MAD. Le prix s’affiche à la commande, avant le paiement.</p>',
						'ar' => '<p>في مراكش من 30 إلى 80 درهمًا حسب الحي، ومجانًا ابتداءً من 600 درهم. وإلى المدن الأخرى من 90 إلى 150 درهمًا، بحد أدنى للطلب من 250 إلى 300 درهم. ويظهر السعر عند الطلب قبل الدفع.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I choose a delivery time?',
						'fr' => 'Puis-je choisir l’heure de livraison ?',
						'ar' => 'هل يمكنني اختيار وقت التوصيل؟',
					),
					'a' => array(
						'en' => '<p>In Marrakech, yes: 10:00–13:00, 13:00–16:00, 16:00–19:00 or 19:00–21:00 (the evening slot adds 30 MAD). We cannot promise an exact minute, but the driver calls before arriving. Courier deliveries to other cities are made during the day, without a slot.</p>',
						'fr' => '<p>À Marrakech, oui : 10 h – 13 h, 13 h – 16 h, 16 h – 19 h ou 19 h – 21 h (le créneau du soir ajoute 30 MAD). Nous ne pouvons pas garantir une minute précise, mais le livreur appelle avant d’arriver. Les livraisons par transporteur dans les autres villes ont lieu en journée, sans créneau.</p>',
						'ar' => '<p>في مراكش نعم: 10:00–13:00، أو 13:00–16:00، أو 16:00–19:00، أو 19:00–21:00 (تضيف الفترة المسائية 30 درهمًا). لا نعد بدقيقة محددة، لكن السائق يتصل قبل الوصول. أما التوصيل عبر شركة النقل إلى المدن الأخرى فيتم نهارًا دون اختيار فترة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Do you deliver in the medina?',
						'fr' => 'Livrez-vous dans la médina ?',
						'ar' => 'هل توصلون داخل المدينة القديمة؟',
					),
					'a' => array(
						'en' => '<p>Yes. Where the derbs are too narrow for a car, our driver meets the recipient at the nearest gate or square. Add a landmark at checkout: a mosque, a hammam, a fountain or the riad’s name.</p>',
						'fr' => '<p>Oui. Là où les derbs sont trop étroits pour une voiture, notre livreur retrouve le destinataire à la porte ou sur la place la plus proche. Ajoutez un repère à la commande : une mosquée, un hammam, une fontaine ou le nom du riad.</p>',
						'ar' => '<p>نعم. حيث الدروب أضيق من أن تمرّ بها سيارة، يلتقي سائقنا المستلم عند أقرب باب أو ساحة. أضيفوا علامة مميزة عند الطلب: مسجدًا أو حمّامًا أو سقاية أو اسم الرياض.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'What if the recipient is not at home?',
						'fr' => 'Et si le destinataire n’est pas chez lui ?',
						'ar' => 'ماذا لو لم يكن المستلم في البيت؟',
					),
					'a' => array(
						'en' => '<p>We call the recipient before going. If no one is there, we leave the flowers with a neighbour, a receptionist or the building’s guard when that is safe and the recipient agrees, or we agree a new time with you. A second delivery may be charged when the first could not take place because of a wrong address or an absent recipient.</p>',
						'fr' => '<p>Nous appelons le destinataire avant de partir. S’il n’y a personne, nous laissons les fleurs à un voisin, à l’accueil ou au gardien quand c’est sûr et que le destinataire est d’accord, ou nous convenons d’un autre moment avec vous. Une seconde livraison peut être facturée si la première n’a pas pu avoir lieu à cause d’une adresse erronée ou d’une absence.</p>',
						'ar' => '<p>نتصل بالمستلم قبل الانطلاق. وإن لم يكن أحد هناك، نترك الزهور عند جار أو في الاستقبال أو عند حارس العمارة متى كان ذلك آمنًا ووافق المستلم، أو نتفق معكم على موعد آخر. وقد يُحتسب توصيل ثانٍ إذا تعذّر الأول بسبب عنوان خاطئ أو غياب المستلم.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can you deliver to a hospital, a hotel or an office?',
						'fr' => 'Livrez-vous dans un hôpital, un hôtel ou un bureau ?',
						'ar' => 'هل توصلون إلى مستشفى أو فندق أو مكتب؟',
					),
					'a' => array(
						'en' => '<p>Yes. Give us the department, room or company name and a phone number. Some hospitals do not accept flowers in certain wards: we check with reception and tell you if there is a problem.</p>',
						'fr' => '<p>Oui. Indiquez-nous le service, la chambre ou le nom de l’entreprise, et un numéro de téléphone. Certains hôpitaux n’acceptent pas les fleurs dans tous les services : nous vérifions auprès de l’accueil et vous prévenons en cas de souci.</p>',
						'ar' => '<p>نعم. أعطونا اسم القسم أو رقم الغرفة أو اسم الشركة ورقم هاتف. بعض المستشفيات لا تقبل الزهور في أقسام معيّنة، فنتحقق من الاستقبال ونخبركم إن كانت هناك مشكلة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can the delivery be a surprise?',
						'fr' => 'La livraison peut-elle rester une surprise ?',
						'ar' => 'هل يمكن أن يكون التوصيل مفاجأة؟',
					),
					'a' => array(
						'en' => '<p>Yes. Tell us at checkout. We call only to check that the recipient is there, without saying why.</p>',
						'fr' => '<p>Oui. Dites-le-nous à la commande. Nous appelons seulement pour vérifier que le destinataire est là, sans dire pourquoi.</p>',
						'ar' => '<p>نعم. أخبرونا عند الطلب. نتصل فقط لنتأكد من وجود المستلم، دون أن نذكر السبب.</p>',
					),
				),
			),
		),

		// 3. The card.
		array(
			'type'    => 'faq',
			'id'      => 'the-card',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 03 — The card', 'fr' => 'N° 03 — La carte', 'ar' => 'رقم 03 — البطاقة' ),
			'title'   => array( 'en' => 'The {card}', 'fr' => 'La {carte}', 'ar' => '{البطاقة}' ),
			'lead'    => array(
				'en' => 'Written by hand, in ink, with every order.',
				'fr' => 'Écrite à la main, à l’encre, avec chaque commande.',
				'ar' => 'تُكتب باليد وبالحبر مع كل طلب.',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'Is the card free?',
						'fr' => 'La carte est-elle gratuite ?',
						'ar' => 'هل البطاقة مجانية؟',
					),
					'a' => array(
						'en' => '<p>Yes. Every order comes with a card written by hand, in ink, by one of our florists.</p>',
						'fr' => '<p>Oui. Chaque commande est accompagnée d’une carte écrite à la main, à l’encre, par l’un de nos fleuristes.</p>',
						'ar' => '<p>نعم. يرافق كل طلب بطاقةٌ مكتوبة باليد وبالحبر، يكتبها أحد منسّقي الزهور لدينا.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'In which languages can you write it?',
						'fr' => 'Dans quelles langues pouvez-vous l’écrire ?',
						'ar' => 'بأي لغات يمكنكم كتابتها؟',
					),
					'a' => array(
						'en' => '<p>English, French or Arabic. Write your message at checkout in the language the recipient reads, and we copy it exactly.</p>',
						'fr' => '<p>En français, en anglais ou en arabe. Écrivez votre message à la commande dans la langue que lit le destinataire, et nous le recopions à l’identique.</p>',
						'ar' => '<p>بالعربية أو الفرنسية أو الإنجليزية. اكتبوا رسالتكم عند الطلب باللغة التي يقرؤها المستلم، وننسخها كما هي.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How long can my message be?',
						'fr' => 'Quelle longueur pour mon message ?',
						'ar' => 'ما الطول المسموح لرسالتي؟',
					),
					'a' => array(
						'en' => '<p>Up to 250 characters, which is what fits beautifully on the card. A few true words carry further than a long text.</p>',
						'fr' => '<p>Jusqu’à 250 caractères, ce qui tient joliment sur la carte. Quelques mots justes portent plus loin qu’un long texte.</p>',
						'ar' => '<p>حتى 250 حرفًا، وهو ما يتّسع له وجه البطاقة بأناقة. وكلمات قليلة صادقة تبلغ أبعد من نص طويل.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I send the flowers anonymously?',
						'fr' => 'Puis-je envoyer les fleurs anonymement ?',
						'ar' => 'هل يمكنني إرسال الزهور دون ذكر اسمي؟',
					),
					'a' => array(
						'en' => '<p>Yes. Tick the anonymous option at checkout: your name will not appear on the card, and our driver will not give it if asked.</p>',
						'fr' => '<p>Oui. Cochez l’option anonyme à la commande : votre nom n’apparaîtra pas sur la carte, et notre livreur ne le donnera pas si on le lui demande.</p>',
						'ar' => '<p>نعم. اختاروا خيار الإرسال دون اسم عند الطلب، فلن يظهر اسمكم على البطاقة، ولن يذكره سائقنا إن سُئل.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Is the price shown on the card or in the box?',
						'fr' => 'Le prix figure-t-il sur la carte ou dans la boîte ?',
						'ar' => 'هل يظهر السعر على البطاقة أو داخل العلبة؟',
					),
					'a' => array(
						'en' => '<p>Never. The recipient receives the flowers and your card, not the invoice. The invoice is sent to you by email.</p>',
						'fr' => '<p>Jamais. Le destinataire reçoit les fleurs et votre carte, pas la facture. La facture vous est envoyée par e-mail.</p>',
						'ar' => '<p>أبدًا. يتسلّم المستلم الزهور وبطاقتكم، لا الفاتورة. أما الفاتورة فتصلكم بالبريد الإلكتروني.</p>',
					),
				),
			),
		),

		// 4. Payment.
		array(
			'type'    => 'faq',
			'id'      => 'payment',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 04 — Payment', 'fr' => 'N° 04 — Paiement', 'ar' => 'رقم 04 — الدفع' ),
			'title'   => array( 'en' => '{Payment}', 'fr' => '{Paiement}', 'ar' => '{الدفع}' ),
			'lead'    => array(
				'en' => 'Methods, currency and security.',
				'fr' => 'Moyens, devise et sécurité.',
				'ar' => 'الوسائل والعملة والأمان.',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'How can I pay?',
						'fr' => 'Comment puis-je payer ?',
						'ar' => 'كيف يمكنني الدفع؟',
					),
					'a' => array(
						'en' => '<p>The payment methods open to your order are shown at checkout. Online card payments are processed by [yf_store field="payment_provider" fallback="our payment provider"].</p>',
						'fr' => '<p>Les moyens de paiement disponibles pour votre commande s’affichent à la commande. Les paiements par carte en ligne sont traités par [yf_store field="payment_provider" fallback="notre prestataire de paiement"].</p>',
						'ar' => '<p>تظهر وسائل الدفع المتاحة لطلبكم عند إتمامه. وتُعالَج المدفوعات بالبطاقة عبر الإنترنت من طرف [yf_store field="payment_provider" fallback="مزوّد الدفع لدينا"].</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Is it safe to pay by card on your site?',
						'fr' => 'Est-ce sûr de payer par carte sur votre site ?',
						'ar' => 'هل الدفع بالبطاقة على موقعكم آمن؟',
					),
					'a' => array(
						'en' => '<p>Yes. Your card details go directly to [yf_store field="payment_provider" fallback="our payment provider"] over a secure connection. We never see or store your card number.</p>',
						'fr' => '<p>Oui. Vos données de carte sont transmises directement à [yf_store field="payment_provider" fallback="notre prestataire de paiement"] par une connexion sécurisée. Nous ne voyons ni ne conservons jamais votre numéro de carte.</p>',
						'ar' => '<p>نعم. تذهب بيانات بطاقتكم مباشرة إلى [yf_store field="payment_provider" fallback="مزوّد الدفع لدينا"] عبر اتصال آمن، ولا نرى رقم بطاقتكم ولا نحتفظ به أبدًا.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'In which currency will I be charged?',
						'fr' => 'Dans quelle devise suis-je débité ?',
						'ar' => 'بأي عملة يُخصم المبلغ؟',
					),
					'a' => array(
						'en' => '<p>Prices are in Moroccan dirhams (MAD) and include taxes. If your card is in another currency, your bank converts the amount and may add its own fee.</p>',
						'fr' => '<p>Les prix sont en dirhams marocains (MAD), taxes comprises. Si votre carte est dans une autre devise, votre banque convertit le montant et peut ajouter ses propres frais.</p>',
						'ar' => '<p>الأسعار بالدرهم المغربي وتشمل الضرائب. وإن كانت بطاقتكم بعملة أخرى، يحوّل البنك المبلغ وقد يضيف رسومه الخاصة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I get an invoice?',
						'fr' => 'Puis-je obtenir une facture ?',
						'ar' => 'هل يمكنني الحصول على فاتورة؟',
					),
					'a' => array(
						'en' => '<p>Yes. It is sent with your confirmation. For an invoice in your company’s name with its ICE number, send us the company name and ICE by email.</p>',
						'fr' => '<p>Oui. Elle accompagne votre confirmation. Pour une facture au nom de votre entreprise avec son ICE, envoyez-nous la raison sociale et l’ICE par e-mail.</p>',
						'ar' => '<p>نعم. ترافق رسالة التأكيد. ولفاتورة باسم شركتكم مع رقم ICE، أرسلوا إلينا اسم الشركة ورقم ICE بالبريد الإلكتروني.</p>',
					),
				),
			),
		),

		// 5. Freshness & care.
		array(
			'type'    => 'faq',
			'id'      => 'freshness-care',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 05 — Freshness & care', 'fr' => 'N° 05 — Fraîcheur & entretien', 'ar' => 'رقم 05 — النضارة والعناية' ),
			'title'   => array( 'en' => 'Freshness & {care}', 'fr' => 'Fraîcheur & {entretien}', 'ar' => 'النضارة {والعناية}' ),
			'lead'    => array(
				'en' => 'How to keep them longer, especially in the Marrakech heat.',
				'fr' => 'Comment les garder plus longtemps, surtout dans la chaleur de Marrakech.',
				'ar' => 'كيف تدوم أطول، خصوصًا في حرّ مراكش.',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'When are the flowers prepared?',
						'fr' => 'Quand les fleurs sont-elles préparées ?',
						'ar' => 'متى تُحضَّر الزهور؟',
					),
					'a' => array(
						'en' => '<p>On the day they are delivered. Nothing is made the night before and left waiting.</p>',
						'fr' => '<p>Le jour de leur livraison. Rien n’est préparé la veille pour attendre.</p>',
						'ar' => '<p>في يوم توصيلها. لا شيء يُحضَّر في الليلة السابقة ليبقى منتظرًا.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How do I make a bouquet last?',
						'fr' => 'Comment faire durer un bouquet ?',
						'ar' => 'كيف أجعل الباقة تدوم؟',
					),
					'a' => array(
						'en' => '<p>Remove the paper, keep the binding, cut the stems a centimetre or two at an angle and put them in clean, cool water. Keep the vase away from direct sun, heaters and fruit. Change the water and recut the stems every two days.</p>',
						'fr' => '<p>Retirez le papier, gardez le lien, recoupez les tiges d’un ou deux centimètres en biais et mettez-les dans une eau propre et fraîche. Éloignez le vase du soleil direct, des sources de chaleur et des fruits. Changez l’eau et recoupez les tiges tous les deux jours.</p>',
						'ar' => '<p>انزعوا الورق واتركوا الرباط، وقصّوا السيقان سنتيمترًا أو اثنين بشكل مائل، وضعوها في ماء نظيف بارد. أبعدوا المزهرية عن الشمس المباشرة ومصادر الحرارة والفاكهة. وغيّروا الماء وأعيدوا قصّ السيقان كل يومين.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How do I look after a flower box?',
						'fr' => 'Comment entretenir une boîte de fleurs ?',
						'ar' => 'كيف أعتني بعلبة الزهور؟',
					),
					'a' => array(
						'en' => '<p>Flower boxes hold wet foam: add a little water to the foam every other day, without flooding the box, and keep it out of direct sun.</p>',
						'fr' => '<p>Les boîtes de fleurs contiennent une mousse humide : ajoutez un peu d’eau dans la mousse tous les deux jours, sans noyer la boîte, et gardez-la à l’abri du soleil direct.</p>',
						'ar' => '<p>تحتوي علب الزهور على إسفنج مبلّل: أضيفوا قليلًا من الماء إلى الإسفنج كل يومين دون إغراق العلبة، وأبعدوها عن الشمس المباشرة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Why are some roses still closed when they arrive?',
						'fr' => 'Pourquoi certaines roses sont-elles encore fermées ?',
						'ar' => 'لماذا تصل بعض الورود مغلقة؟',
					),
					'a' => array(
						'en' => '<p>We choose heads that are opening, not open, so that they open in the vase over the next day or two and last longer. In the heat, a fully open rose would be past its best by evening.</p>',
						'fr' => '<p>Nous choisissons des têtes qui s’ouvrent, pas des têtes ouvertes, pour qu’elles s’épanouissent dans le vase le lendemain ou le surlendemain et durent plus longtemps. Avec la chaleur, une rose déjà ouverte serait fanée le soir.</p>',
						'ar' => '<p>نختار رؤوسًا في طور التفتّح لا متفتحة، كي تتفتح في المزهرية خلال يوم أو يومين وتدوم أطول. ففي الحرّ تذبل الوردة المتفتحة تمامًا بحلول المساء.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Do satin and preserved roses need care?',
						'fr' => 'Les roses en satin et éternelles demandent-elles un entretien ?',
						'ar' => 'هل تحتاج ورود الساتان والورود المحفوظة إلى عناية؟',
					),
					'a' => array(
						'en' => '<p>No water, ever. Keep them out of direct sun and damp, dust them gently, and they keep for months.</p>',
						'fr' => '<p>Jamais d’eau. Gardez-les à l’abri du soleil direct et de l’humidité, dépoussiérez-les doucement, et elles se gardent des mois.</p>',
						'ar' => '<p>لا ماء أبدًا. أبعدوها عن الشمس المباشرة والرطوبة، وأزيلوا عنها الغبار برفق، فتدوم شهورًا.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How long will my flowers last?',
						'fr' => 'Combien de temps mes fleurs vont-elles durer ?',
						'ar' => 'كم ستدوم زهوري؟',
					),
					'a' => array(
						'en' => '<p>It depends on the flower, the season and the room. Kept as above, roses and lilies stay fresh for several days. Our care guide has the details flower by flower.</p>',
						'fr' => '<p>Cela dépend de la fleur, de la saison et de la pièce. Entretenues comme indiqué, roses et lys restent frais plusieurs jours. Notre guide d’entretien donne le détail fleur par fleur.</p>',
						'ar' => '<p>يتوقف ذلك على نوع الزهرة والموسم والغرفة. ومع العناية المذكورة، تبقى الورود والزنابق نضرة عدة أيام. وفي دليل العناية لدينا التفاصيل زهرةً زهرة.</p>',
					),
				),
			),
		),

		// 6. Substitutions.
		array(
			'type'    => 'faq',
			'id'      => 'substitutions',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 06 — Substitutions', 'fr' => 'N° 06 — Remplacements', 'ar' => 'رقم 06 — الاستبدال' ),
			'title'   => array( 'en' => '{Substitutions}', 'fr' => '{Remplacements}', 'ar' => '{الاستبدال}' ),
			'lead'    => array(
				'en' => 'Flowers are natural and seasonal. Here is what we do when the day does not have everything.',
				'fr' => 'Les fleurs sont naturelles et saisonnières. Voici ce que nous faisons quand la journée n’a pas tout.',
				'ar' => 'الزهور طبيعية وموسمية. وهذا ما نفعله حين لا يتوفر كل شيء في يوم ما.',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'Will my bouquet look exactly like the photo?',
						'fr' => 'Mon bouquet sera-t-il exactement comme sur la photo ?',
						'ar' => 'هل ستكون باقتي مطابقة للصورة تمامًا؟',
					),
					'a' => array(
						'en' => '<p>As close as the season allows. Shades, sizes and opening vary from day to day; the style, the colours and the number of stems stay the same.</p>',
						'fr' => '<p>Autant que la saison le permet. Nuances, tailles et ouverture varient d’un jour à l’autre ; le style, les couleurs et le nombre de tiges restent les mêmes.</p>',
						'ar' => '<p>بقدر ما يسمح به الموسم. تتفاوت الدرجات والأحجام والتفتّح من يوم لآخر، أما الأسلوب والألوان وعدد السيقان فتبقى كما هي.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'What happens if a flower is not available?',
						'fr' => 'Que se passe-t-il si une fleur n’est pas disponible ?',
						'ar' => 'ماذا يحدث إن لم تتوفر زهرة ما؟',
					),
					'a' => array(
						'en' => '<p>We replace it with a flower of the same colour and equal or higher value, and keep the style of the design. You never receive less than you paid for.</p>',
						'fr' => '<p>Nous la remplaçons par une fleur de même couleur et de valeur égale ou supérieure, en gardant le style de la composition. Vous ne recevez jamais moins que ce que vous avez payé.</p>',
						'ar' => '<p>نستبدلها بزهرة من اللون نفسه وبقيمة مساوية أو أعلى، مع الحفاظ على أسلوب التصميم. فلا تحصلون أبدًا على أقل مما دفعتم.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Will you tell me before changing something?',
						'fr' => 'Me préviendrez-vous avant de changer quelque chose ?',
						'ar' => 'هل ستخبرونني قبل تغيير شيء؟',
					),
					'a' => array(
						'en' => '<p>If the change is significant, a different main flower or colour, yes: we write to you before delivery. Small changes in a filler or a ribbon we make ourselves, within the rule above.</p>',
						'fr' => '<p>Si le changement est important, une autre fleur principale ou une autre couleur, oui : nous vous écrivons avant la livraison. Les petits changements de feuillage ou de ruban, nous les faisons nous-mêmes, dans la règle ci-dessus.</p>',
						'ar' => '<p>إن كان التغيير كبيرًا، كزهرة رئيسية أو لون مختلف، نعم: نراسلكم قبل التوصيل. أما التغييرات الصغيرة في أوراق التزيين أو الشريط فنقوم بها بأنفسنا وفق القاعدة أعلاه.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'What about chocolates, teddy bears and other gifts?',
						'fr' => 'Et pour les chocolats, les oursons et les autres cadeaux ?',
						'ar' => 'وماذا عن الشوكولاتة والدببة والهدايا الأخرى؟',
					),
					'a' => array(
						'en' => '<p>The same rule applies: if a brand or a size is missing, we offer one of equal or higher value, and ask you first if the difference is noticeable.</p>',
						'fr' => '<p>La même règle s’applique : si une marque ou une taille manque, nous proposons un article de valeur égale ou supérieure, et nous vous demandons d’abord si la différence se remarque.</p>',
						'ar' => '<p>تنطبق القاعدة نفسها: إن غابت علامة تجارية أو مقاس، نقدّم بديلًا بقيمة مساوية أو أعلى، ونسألكم أولًا إن كان الفرق ملحوظًا.</p>',
					),
				),
			),
		),

		// 7. Refunds.
		array(
			'type'    => 'faq',
			'id'      => 'refunds',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 07 — Refunds & replacements', 'fr' => 'N° 07 — Remboursements & remplacements', 'ar' => 'رقم 07 — الاسترداد والاستبدال' ),
			'title'   => array( 'en' => 'If something goes {wrong}', 'fr' => 'Si quelque chose ne va {pas}', 'ar' => 'إن حدث {خطأ}' ),
			'lead'    => array(
				'en' => 'Fresh flowers cannot be sent back, so a photo is all we need.',
				'fr' => 'Des fleurs fraîches ne se renvoient pas : une photo nous suffit.',
				'ar' => 'الزهور الطبيعية لا تُعاد، لذلك تكفينا صورة.',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'The flowers arrived damaged. What do I do?',
						'fr' => 'Les fleurs sont arrivées abîmées. Que faire ?',
						'ar' => 'وصلت الزهور تالفة. ماذا أفعل؟',
					),
					'a' => array(
						'en' => '<p>Send us a photo within 24 hours of delivery, with your order number, on WhatsApp or by email. Keep the flowers and the packaging until we reply.</p>',
						'fr' => '<p>Envoyez-nous une photo dans les 24 heures suivant la livraison, avec votre numéro de commande, sur WhatsApp ou par e-mail. Gardez les fleurs et l’emballage jusqu’à notre réponse.</p>',
						'ar' => '<p>أرسلوا لنا صورة خلال 24 ساعة من التوصيل مع رقم الطلب، على واتساب أو بالبريد الإلكتروني. واحتفظوا بالزهور والتغليف حتى نردّ عليكم.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Will you replace them or refund me?',
						'fr' => 'Allez-vous les remplacer ou me rembourser ?',
						'ar' => 'هل ستستبدلونها أم تعيدون المبلغ؟',
					),
					'a' => array(
						'en' => '<p>Our first choice is a replacement, delivered free at a time agreed with the recipient, usually the same or the next day, because the gift still arrives. If you prefer, or if a replacement is not possible, we refund you in full or in part depending on the problem.</p>',
						'fr' => '<p>Notre premier choix est le remplacement, livré gratuitement à un moment convenu avec le destinataire, en général le jour même ou le lendemain, car le cadeau arrive quand même. Si vous préférez, ou si ce n’est pas possible, nous vous remboursons en totalité ou en partie selon le problème.</p>',
						'ar' => '<p>خيارنا الأول هو الاستبدال، يُوصَل مجانًا في وقت يُتفق عليه مع المستلم، غالبًا في اليوم نفسه أو التالي، لأن الهدية تصل في كل الأحوال. وإن فضّلتم، أو تعذّر الاستبدال، نعيد إليكم المبلغ كاملًا أو جزءًا منه حسب المشكلة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'What is not covered?',
						'fr' => 'Qu’est-ce qui n’est pas couvert ?',
						'ar' => 'ما الذي لا يشمله الضمان؟',
					),
					'a' => array(
						'en' => '<p>Natural variations and substitutions of equal or higher value; flowers not kept as recommended; claims made more than 24 hours after delivery; a failed delivery caused by a wrong address or an absent recipient; a change of mind once the order is prepared.</p>',
						'fr' => '<p>Les variations naturelles et les remplacements de valeur égale ou supérieure ; les fleurs non entretenues comme recommandé ; les réclamations faites plus de 24 heures après la livraison ; une livraison échouée à cause d’une adresse erronée ou d’une absence ; un changement d’avis une fois la commande préparée.</p>',
						'ar' => '<p>التفاوت الطبيعي والاستبدال بقيمة مساوية أو أعلى، والزهور التي لم يُعتنَ بها كما ننصح، والمطالبات بعد أكثر من 24 ساعة من التوصيل، والتوصيل المتعذّر بسبب عنوان خاطئ أو غياب المستلم، وتغيير الرأي بعد تحضير الطلب.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How long does a refund take?',
						'fr' => 'Combien de temps prend un remboursement ?',
						'ar' => 'كم يستغرق استرداد المبلغ؟',
					),
					'a' => array(
						'en' => '<p>We refund with the payment method used, within 15 days of our agreement. A card refund can take a few more days to appear, depending on your bank. If you paid cash on delivery, we refund by bank transfer to an account in your name.</p>',
						'fr' => '<p>Nous remboursons avec le moyen de paiement utilisé, dans les 15 jours suivant notre accord. Un remboursement par carte peut mettre quelques jours de plus à apparaître, selon votre banque. Si vous avez payé à la livraison, nous remboursons par virement sur un compte à votre nom.</p>',
						'ar' => '<p>نعيد المبلغ بوسيلة الدفع نفسها خلال 15 يومًا من اتفاقنا. وقد يتأخر ظهور الاسترداد على البطاقة بضعة أيام حسب البنك. وإن دفعتم نقدًا عند التسليم، نعيد المبلغ بتحويل بنكي إلى حساب باسمكم.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I return a perfume or a teddy bear?',
						'fr' => 'Puis-je retourner un parfum ou un ours en peluche ?',
						'ar' => 'هل يمكنني إرجاع عطر أو دبدوب؟',
					),
					'a' => array(
						'en' => '<p>Yes, if it is unopened and unused, within 7 days of delivery. Write to us first; return costs are at your expense, and we refund within 15 days of receiving the item. See our Refund &amp; replacement policy.</p>',
						'fr' => '<p>Oui, s’il n’est ni ouvert ni utilisé, dans les 7 jours suivant la livraison. Écrivez-nous d’abord ; les frais de retour sont à votre charge, et nous remboursons dans les 15 jours suivant la réception de l’article. Voir notre politique de remboursement.</p>',
						'ar' => '<p>نعم، إن لم يُفتح ولم يُستعمل، خلال 7 أيام من التوصيل. راسلونا أولًا، وتكاليف الإرجاع على حسابكم، ونعيد المبلغ خلال 15 يومًا من استلام المنتج. راجعوا سياسة الاسترداد والاستبدال.</p>',
					),
				),
			),
		),

		// 8. Corporate.
		array(
			'type'    => 'faq',
			'id'      => 'corporate',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 08 — Corporate orders', 'fr' => 'N° 08 — Entreprises', 'ar' => 'رقم 08 — طلبات الشركات' ),
			'title'   => array( 'en' => 'For {companies}', 'fr' => 'Pour les {entreprises}', 'ar' => 'للشركات {والمؤسسات}' ),
			'lead'    => array(
				'en' => 'Client gifts, team thank-yous and office flowers.',
				'fr' => 'Cadeaux clients, remerciements d’équipe et fleurs de bureau.',
				'ar' => 'هدايا العملاء، وشكر فرق العمل، وزهور المكاتب.',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'Do you offer quantity prices?',
						'fr' => 'Proposez-vous des prix par quantité ?',
						'ar' => 'هل لديكم أسعار خاصة بالكميات؟',
					),
					'a' => array(
						'en' => '<p>Yes: 5% off from 5 corporate gifts, 10% from 10 and 15% from 20, applied automatically in the cart. For larger orders, ask us for a quote.</p>',
						'fr' => '<p>Oui : 5 % de remise dès 5 cadeaux d’entreprise, 10 % dès 10 et 15 % dès 20, appliqués automatiquement dans le panier. Pour les plus grosses commandes, demandez-nous un devis.</p>',
						'ar' => '<p>نعم: خصم 5% ابتداءً من 5 هدايا شركات، و10% من 10، و15% من 20، يُطبَّق تلقائيًا في السلة. وللطلبات الأكبر، اطلبوا منا عرض سعر.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can you deliver to many addresses on the same day?',
						'fr' => 'Pouvez-vous livrer plusieurs adresses le même jour ?',
						'ar' => 'هل يمكنكم التوصيل إلى عناوين عديدة في اليوم نفسه؟',
					),
					'a' => array(
						'en' => '<p>Yes. Send us the list of recipients and addresses; we plan the route with you. Or we deliver everything to your office for you to hand out.</p>',
						'fr' => '<p>Oui. Envoyez-nous la liste des destinataires et des adresses ; nous planifions la tournée avec vous. Ou nous livrons tout à votre bureau pour que vous distribuiez vous-même.</p>',
						'ar' => '<p>نعم. أرسلوا إلينا قائمة المستلمين وعناوينهم، ونخطط خط السير معكم. أو نوصل كل شيء إلى مكتبكم لتوزعوه بأنفسكم.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can each gift have its own card?',
						'fr' => 'Chaque cadeau peut-il avoir sa propre carte ?',
						'ar' => 'هل يمكن أن تكون لكل هدية بطاقتها؟',
					),
					'a' => array(
						'en' => '<p>Yes. Each card is written by hand with the recipient’s name, your message and your company’s name.</p>',
						'fr' => '<p>Oui. Chaque carte est écrite à la main avec le nom du destinataire, votre message et le nom de votre entreprise.</p>',
						'ar' => '<p>نعم. تُكتب كل بطاقة باليد باسم المستلم ورسالتكم واسم شركتكم.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How early should we order for the end of the year?',
						'fr' => 'Quand commander pour la fin d’année ?',
						'ar' => 'متى نطلب لهدايا نهاية السنة؟',
					),
					'a' => array(
						'en' => '<p>Up to 10 gifts, we can usually deliver within one or two days. For larger orders and the end-of-year period, write to us two to three weeks ahead so we can reserve the products.</p>',
						'fr' => '<p>Jusqu’à 10 cadeaux, nous livrons en général sous un ou deux jours. Pour les commandes plus importantes et la fin d’année, écrivez-nous deux à trois semaines à l’avance afin que nous réservions les produits.</p>',
						'ar' => '<p>حتى 10 هدايا، نوصل عادةً خلال يوم أو يومين. وللطلبات الأكبر وفترة نهاية السنة، راسلونا قبل أسبوعين إلى ثلاثة أسابيع لنحجز المنتجات.</p>',
					),
				),
			),
		),

		// 9. International senders.
		array(
			'type'    => 'faq',
			'id'      => 'from-abroad',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 09 — Sending from abroad', 'fr' => 'N° 09 — Depuis l’étranger', 'ar' => 'رقم 09 — الإرسال من الخارج' ),
			'title'   => array( 'en' => 'From {far away}', 'fr' => 'De {loin}', 'ar' => 'من {بعيد}' ),
			'lead'    => array(
				'en' => 'For everyone sending flowers to Marrakech from another country.',
				'fr' => 'Pour tous ceux qui envoient des fleurs à Marrakech depuis un autre pays.',
				'ar' => 'لكل من يرسل الزهور إلى مراكش من بلد آخر.',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'Can I order from outside Morocco?',
						'fr' => 'Puis-je commander depuis l’étranger ?',
						'ar' => 'هل يمكنني الطلب من خارج المغرب؟',
					),
					'a' => array(
						'en' => '<p>Yes. The site is in English, French and Arabic, and you pay online by card from any country. Enter the recipient’s address and phone number in Morocco.</p>',
						'fr' => '<p>Oui. Le site est en français, en anglais et en arabe, et vous payez en ligne par carte depuis n’importe quel pays. Indiquez l’adresse et le téléphone du destinataire au Maroc.</p>',
						'ar' => '<p>نعم. الموقع بالعربية والفرنسية والإنجليزية، وتدفعون بالبطاقة عبر الإنترنت من أي بلد. أدخلوا عنوان المستلم ورقم هاتفه في المغرب.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Which time zone does the 15:00 cut-off follow?',
						'fr' => 'Sur quel fuseau horaire se base l’heure limite de 15 h ?',
						'ar' => 'بأي توقيت يُحسب موعد 15:00؟',
					),
					'a' => array(
						'en' => '<p>Morocco time. The checkout only offers the dates and slots still available, so you cannot pick one that has passed.</p>',
						'fr' => '<p>L’heure du Maroc. La commande ne propose que les dates et créneaux encore disponibles : vous ne pouvez pas en choisir un déjà passé.</p>',
						'ar' => '<p>بتوقيت المغرب. ولا تعرض صفحة الطلب إلا التواريخ والفترات المتاحة، فلا يمكنكم اختيار ما فات وقته.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How will I know the flowers were delivered?',
						'fr' => 'Comment saurai-je que les fleurs ont été livrées ?',
						'ar' => 'كيف أعرف أن الزهور وصلت؟',
					),
					'a' => array(
						'en' => '<p>We send you an email once the flowers have been delivered. If you have a question on the day, write to us on WhatsApp.</p>',
						'fr' => '<p>Nous vous envoyons un e-mail dès que les fleurs ont été livrées. Pour toute question le jour même, écrivez-nous sur WhatsApp.</p>',
						'ar' => '<p>نرسل إليكم بريدًا إلكترونيًا حين تُسلَّم الزهور. ولأي سؤال في يوم التوصيل، راسلونا على واتساب.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'The recipient does not speak my language. Is that a problem?',
						'fr' => 'Le destinataire ne parle pas ma langue. Est-ce un problème ?',
						'ar' => 'المستلم لا يتكلم لغتي. هل هذه مشكلة؟',
					),
					'a' => array(
						'en' => '<p>No. We can write the card in Arabic, French or English, whatever language you order in. If you write it in one language and would like it in another, ask us and we will help with the wording.</p>',
						'fr' => '<p>Non. Nous pouvons écrire la carte en arabe, en français ou en anglais, quelle que soit la langue de votre commande. Si vous l’écrivez dans une langue et la voulez dans une autre, demandez-nous : nous vous aiderons à la formuler.</p>',
						'ar' => '<p>لا. يمكننا كتابة البطاقة بالعربية أو الفرنسية أو الإنجليزية، أيًّا كانت لغة طلبكم. وإن كتبتموها بلغة وأردتموها بأخرى، اسألونا ونساعدكم في الصياغة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I send flowers to a hotel where someone is on holiday?',
						'fr' => 'Puis-je envoyer des fleurs dans l’hôtel où quelqu’un est en vacances ?',
						'ar' => 'هل يمكنني إرسال زهور إلى فندق يقضي فيه أحدهم عطلته؟',
					),
					'a' => array(
						'en' => '<p>Yes, to hotels and riads across Marrakech. Give us the name of the hotel or riad, the guest’s full name as booked and, if you know it, the room. Satin roses or a box travel home more easily than a bouquet.</p>',
						'fr' => '<p>Oui, dans les hôtels et riads de tout Marrakech. Indiquez le nom de l’hôtel ou du riad, le nom complet du client tel qu’il a réservé et, si vous la connaissez, la chambre. Des roses en satin ou une boîte voyagent plus facilement qu’un bouquet au retour.</p>',
						'ar' => '<p>نعم، إلى الفنادق والرياضات في كل مراكش. أعطونا اسم الفندق أو الرياض، والاسم الكامل للنزيل كما في الحجز، ورقم الغرفة إن عرفتموه. وورود الساتان أو العلبة أسهل في السفر عند العودة من الباقة.</p>',
					),
				),
			),
		),

		array(
			'type'  => 'cta',
			'tone'  => 'ink',
			'title' => array(
				'en' => 'Still a {question}?',
				'fr' => 'Encore une {question} ?',
				'ar' => 'ما زال لديكم {سؤال}؟',
			),
			'body'  => array(
				'en' => '<p>A florist answers on WhatsApp every day from 10:00 to 21:00, in English, French or Arabic.[yf_store_if field="email"] Or write to [yf_store field="email" link="1"].[/yf_store_if]</p>',
				'fr' => '<p>Un fleuriste répond sur WhatsApp tous les jours de 10 h à 21 h, en français, en anglais ou en arabe.[yf_store_if field="email"] Ou écrivez à [yf_store field="email" link="1"].[/yf_store_if]</p>',
				'ar' => '<p>يجيبكم منسّق زهور على واتساب كل يوم من 10:00 إلى 21:00، بالعربية أو الفرنسية أو الإنجليزية.[yf_store_if field="email"] أو اكتبوا إلى [yf_store field="email" link="1"].[/yf_store_if]</p>',
			),
			'image' => 'product:prefer-to-be-pink-bouquet',
			'cta'   => array(
				array(
					'label' => array( 'en' => 'Write on WhatsApp', 'fr' => 'Écrire sur WhatsApp', 'ar' => 'راسلونا على واتساب' ),
					'link'  => 'wa',
				),
				array(
					'label' => array( 'en' => 'Contact', 'fr' => 'Contact', 'ar' => 'اتصل بنا' ),
					'link'  => 'page:contact',
				),
			),
		),
	),
);
