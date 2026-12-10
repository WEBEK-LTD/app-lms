<?php
/**
 * Majorelle demo page: Congratulations (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'congratulations',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Congratulations',
		'fr' => 'Félicitations',
		'ar' => 'التهاني',
	),
	'slug'     => array(
		'en' => 'congratulations-flowers',
		'fr' => 'fleurs-felicitations',
		'ar' => 'زهور-التهنئة',
	),
	'excerpt'  => array(
		'en' => 'A new job, a new home, an engagement, a shop opening its doors: bright roses, lilies and palms to celebrate good news, delivered by hand in Marrakech.',
		'fr' => 'Un nouveau poste, une nouvelle maison, des fiançailles, une boutique qui ouvre : roses éclatantes, lys et palmiers pour fêter une bonne nouvelle, livrés à Marrakech.',
		'ar' => 'عمل جديد، أو بيت جديد، أو خطوبة، أو متجر يفتح أبوابه: ورود زاهية وزنابق ونخيل للاحتفال بالأخبار السعيدة، تُسلَّم يداً بيد في مراكش.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Congratulations flowers & gifts in Marrakech',
			'fr' => 'Fleurs de félicitations livrées à Marrakech',
			'ar' => 'زهور وهدايا التهنئة مع التوصيل في مراكش',
		),
		'desc'  => array(
			'en' => 'Congratulate a new job, a new home, an engagement or an opening with roses, lilies or a palm, delivered in Marrakech the same day before 15:00.',
			'fr' => 'Félicitez un nouveau poste, une nouvelle maison, des fiançailles ou une ouverture avec roses, lys ou palmier, livrés à Marrakech le jour même avant 15 h.',
			'ar' => 'هنّئ بعمل جديد أو بيت جديد أو خطوبة أو افتتاح بالورود أو الزنابق أو نبتة نخيل، مع التوصيل في مراكش في اليوم نفسه قبل 15:00.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'full',
			'tone'    => 'majorelle',
			'eyebrow' => array( 'en' => 'Occasions — Congratulations', 'fr' => 'Occasions — Félicitations', 'ar' => 'المناسبات — التهاني' ),
			'title'   => array(
				'en' => 'Good news {deserves} flowers',
				'fr' => 'Une bonne nouvelle {mérite} des fleurs',
				'ar' => 'الخبر السعيد {يستحق} الورد',
			),
			'lead'    => array(
				'en' => 'The contract is signed, the keys are handed over, she said yes. Send a hundred roses in every colour, or a palm for the new office, before the news is a day old.',
				'fr' => 'Le contrat est signé, les clés sont remises, elle a dit oui. Envoyez cent roses de toutes les couleurs, ou un palmier pour le nouveau bureau, avant que la nouvelle ait un jour.',
				'ar' => 'وُقّع العقد، وسُلّمت المفاتيح، وقالت نعم. أرسل مئة وردة بكل الألوان، أو نخلة للمكتب الجديد، قبل أن يمضي على الخبر يوم.',
			),
			'image'   => 'product:multicolored-100-roses-in-basket',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See congratulations gifts', 'fr' => 'Voir les cadeaux', 'ar' => 'شاهد هدايا التهنئة' ), 'link' => 'product:multicolored-100-roses-in-basket' ),
				array( 'label' => array( 'en' => 'Ask us on WhatsApp', 'fr' => 'Nous écrire sur WhatsApp', 'ar' => 'راسلنا على واتساب' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — Celebrate', 'fr' => 'N° 01 — Célébrer', 'ar' => 'رقم 01 — احتفل' ),
			'title'   => array(
				'en' => 'Match the gift to the {news}',
				'fr' => 'Accorder le cadeau à la {nouvelle}',
				'ar' => 'هدية على قدر {الخبر}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Congratulations are about timing. Flowers that arrive the day the news breaks feel like part of the celebration; the same flowers a week later feel like a catch-up. Order before 15:00 and we deliver today anywhere in Marrakech, from 10:00 to 21:00.</p>
<p>Then think about where the gift will live. A <strong>new job or a promotion</strong> means an office: something upright and tidy that sits well on a desk or a reception counter, such as <strong>Vase of roses and Lilies</strong> or the three white lilies of <strong>Ethereal Elegance</strong>. A <strong>new home</strong> wants something that belongs there for longer: a <strong>Kentia palm</strong> by the window, or a basket of fruit for the first guests. An <strong>engagement</strong> is a family affair, often celebrated at home with tea and pastries, and calls for generosity: <strong>Multicolored 100 Roses in Basket</strong> is exactly that, red, yellow, white, orange and pink in one wicker basket.</p>
<p>A <strong>shop or restaurant opening</strong> is the one time flowers are meant to be seen from the street. Send something tall and bright for the morning of the first day, and write the card so that customers can read it too.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Les félicitations sont une affaire de moment. Des fleurs qui arrivent le jour de la nouvelle font partie de la fête ; les mêmes une semaine plus tard ressemblent à un rattrapage. Commandez avant 15 h et nous livrons aujourd’hui partout à Marrakech, de 10 h à 21 h.</p>
<p>Pensez ensuite à l’endroit où vivra le cadeau. Un <strong>nouveau poste ou une promotion</strong>, c’est un bureau : quelque chose de droit et net qui trouve sa place sur un bureau ou un comptoir d’accueil, comme le <strong>vase de roses et de lys</strong> ou les trois lys blancs d’<strong>Ethereal Elegance</strong>. Une <strong>nouvelle maison</strong> appelle quelque chose qui reste : un <strong>palmier Kentia</strong> près de la fenêtre, ou un panier de fruits pour les premiers invités. Des <strong>fiançailles</strong> sont une fête de famille, souvent célébrée à la maison autour du thé et des gâteaux, et demandent de la générosité : le <strong>panier de 100 roses multicolores</strong> est exactement cela, rouge, jaune, blanc, orange et rose dans une même corbeille d’osier.</p>
<p>L’<strong>ouverture d’une boutique ou d’un restaurant</strong> est le seul moment où les fleurs sont faites pour être vues depuis la rue. Envoyez quelque chose de haut et lumineux pour le matin du premier jour, et rédigez la carte pour que les clients puissent la lire aussi.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>التهنئة مسألة توقيت. الزهور التي تصل يوم الخبر تصبح جزءاً من الفرحة، والزهور نفسها بعد أسبوع تبدو تداركاً متأخراً. اطلب قبل 15:00 ونوصل اليوم إلى أي مكان في مراكش، من 10:00 إلى 21:00.</p>
<p>ثم فكّر في المكان الذي ستعيش فيه الهدية. <strong>العمل الجديد أو الترقية</strong> يعني مكتباً: شيء قائم ومرتب يجد مكانه على مكتب أو على طاولة الاستقبال، مثل <strong>مزهرية الورود والزنابق</strong> أو الزنابق البيضاء الثلاث في <strong>Ethereal Elegance</strong>. و<strong>البيت الجديد</strong> يحتاج إلى شيء يبقى فيه أطول: <strong>نخلة كنتية</strong> بجانب النافذة، أو سلة فواكه لأول الضيوف. و<strong>الخطوبة</strong> شأن عائلي، يُحتفل به غالباً في البيت مع الشاي والحلويات، ويستحق الكرم: <strong>سلة الـ100 وردة الملوّنة</strong> هي ذلك بالضبط، أحمر وأصفر وأبيض وبرتقالي ووردي في سلة خوص واحدة.</p>
<p>أما <strong>افتتاح متجر أو مطعم</strong> فهو المرة الوحيدة التي تُصنع فيها الزهور لتُرى من الشارع. أرسل شيئاً طويلاً زاهياً لصباح اليوم الأول، واكتب البطاقة بحيث يستطيع الزبائن قراءتها أيضاً.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'gifts',
			'eyebrow' => array( 'en' => 'No. 02 — Gifts', 'fr' => 'N° 02 — Cadeaux', 'ar' => 'رقم 02 — الهدايا' ),
			'title'   => array(
				'en' => 'For every kind of {good} news',
				'fr' => 'Pour toutes les {bonnes} nouvelles',
				'ar' => 'لكل خبر {سعيد}',
			),
			'lead'    => array(
				'en' => 'Generous roses, upright lilies, palms for new rooms and baskets for the first guests.',
				'fr' => 'Des roses généreuses, des lys élancés, des palmiers pour les nouveaux lieux et des paniers pour les premiers invités.',
				'ar' => 'ورود سخية، وزنابق شامخة، ونخيل للأماكن الجديدة، وسلال لأول الضيوف.',
			),
			'source'  => array(
				'slugs' => array(
					'multicolored-100-roses-in-basket',
					'roses-and-lilies-vase',
					'ethereal-elegance-with-3-white-lilies',
					'flower-delights',
					'chrysanthemum-bouquet',
					'plante-kentia',
					'plante-de-palmier',
					'sweet-delights-gift-basket',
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
				'en' => 'Words that {cheer}',
				'fr' => 'Des mots qui {applaudissent}',
				'ar' => 'كلمات {تصفّق}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Congratulations can be loud. This is the one card where enthusiasm is welcome, so say it plainly. We copy it by hand, in ink.</p>
<ul>
<li>Congratulations! Nobody deserved it more.</li>
<li>New desk, new title, same brilliant you. Well done.</li>
<li>Welcome home. May these walls hold many happy years.</li>
<li>She said yes! We are so happy for you both.</li>
<li>To a successful opening, and a long line at the door.</li>
<li>You worked so hard for this. Enjoy every minute.</li>
<li>Proud of you, today and always.</li>
<li>Here’s to the next chapter. Call us when you’ve unpacked.</li>
</ul>
HTML
				,
				'fr' => <<<'HTML'
<p>Les félicitations peuvent être bruyantes. C’est la seule carte où l’enthousiasme est bienvenu : dites-le simplement. Nous la recopions à la main, à l’encre.</p>
<ul>
<li>Félicitations ! Personne ne le méritait plus que toi.</li>
<li>Nouveau bureau, nouveau titre, et toujours aussi brillante. Bravo.</li>
<li>Bienvenue chez vous. Que ces murs abritent de longues années heureuses.</li>
<li>Elle a dit oui ! Tous nos vœux de bonheur à vous deux.</li>
<li>À une belle ouverture, et à une longue file devant la porte.</li>
<li>Tu as tant travaillé pour cela. Savoure chaque instant.</li>
<li>Fiers de toi, aujourd’hui et toujours.</li>
<li>Au prochain chapitre. Appelle-nous quand les cartons seront vidés.</li>
</ul>
HTML
				,
				'ar' => <<<'HTML'
<p>التهنئة تحتمل الحماس، وهي البطاقة الوحيدة التي يُستحب فيها، فقلها بوضوح. ننسخها نحن باليد وبالحبر.</p>
<ul>
<li>ألف مبروك، لا أحد يستحقها أكثر منك.</li>
<li>مبارك المنصب الجديد، وإلى مزيد من النجاح والتوفيق.</li>
<li>مبروك البيت الجديد، جعله الله دار سعادة وبركة.</li>
<li>مبارك الخطوبة، وبالرفاء والبنين، وعقبال الفرح.</li>
<li>افتتاح موفّق، ورزق واسع، وزبائن على الباب دائماً.</li>
<li>تعبت كثيراً من أجل هذا، فاستمتع بكل لحظة.</li>
<li>فخورون بك اليوم وكل يوم.</li>
<li>إلى فصل جديد مليء بالخير، واتصل بنا حين تنتهي من ترتيب الصناديق.</li>
</ul>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'flip'    => true,
			'eyebrow' => array( 'en' => 'No. 04 — Openings', 'fr' => 'N° 04 — Inaugurations', 'ar' => 'رقم 04 — الافتتاحات' ),
			'title'   => array(
				'en' => 'Flowers for the {first} day',
				'fr' => 'Des fleurs pour le {premier} jour',
				'ar' => 'زهور لليوم {الأول}',
			),
			'body'    => array(
				'en' => '<p>A new office in Guéliz, a boutique in the medina, a restaurant in Hivernage: on opening day, the door is open, the team is nervous and the room needs life. Choose the 10:00–13:00 slot so the flowers are there before the first visitors, and give us the company name and a contact on site.</p><p>For something that outlasts the opening week, choose a palm. For several gifts to partners or clients on the same day, our corporate service handles the list and sends one invoice.</p>',
				'fr' => '<p>De nouveaux bureaux à Guéliz, une boutique dans la médina, un restaurant à l’Hivernage : le jour de l’ouverture, la porte est ouverte, l’équipe est tendue et la pièce a besoin de vie. Choisissez le créneau 10 h–13 h pour que les fleurs soient là avant les premiers visiteurs, et indiquez-nous le nom de l’entreprise et un contact sur place.</p><p>Pour un cadeau qui dure au-delà de la semaine d’ouverture, choisissez un palmier. Pour plusieurs cadeaux à des partenaires ou clients le même jour, notre service entreprises gère la liste et envoie une seule facture.</p>',
				'ar' => '<p>مكتب جديد في جليز، أو متجر في المدينة القديمة، أو مطعم في الحي الشتوي: يوم الافتتاح يكون الباب مفتوحاً، والفريق متوتراً، والمكان بحاجة إلى حياة. اختر موعد 10:00–13:00 لتكون الزهور هناك قبل أول الزوار، وأعطنا اسم الشركة وشخصاً للتواصل في المكان.</p><p>ولهدية تدوم بعد أسبوع الافتتاح، اختر نخلة. ولعدة هدايا لشركاء أو عملاء في اليوم نفسه، تتولى خدمة الشركات القائمة كلها وترسل فاتورة واحدة.</p>',
			),
			'image'   => 'product:roses-and-lilies-vase',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Corporate gifts', 'fr' => 'Cadeaux d’entreprise', 'ar' => 'هدايا الشركات' ), 'link' => 'page:corporate' ),
			),
		),

		array(
			'type'    => 'steps',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 05 — Timing', 'fr' => 'N° 05 — Le bon moment', 'ar' => 'رقم 05 — التوقيت' ),
			'title'   => array(
				'en' => 'When to {send} what',
				'fr' => 'Quoi envoyer, et {quand}',
				'ar' => 'ماذا ترسل، و{متى}',
			),
			'lead'    => array(
				'en' => 'A rough calendar for the most common good news.',
				'fr' => 'Un petit calendrier pour les bonnes nouvelles les plus courantes.',
				'ar' => 'تقويم تقريبي لأكثر الأخبار السعيدة شيوعاً.',
			),
			'items'   => array(
				array(
					'icon'  => 'workspace_premium',
					'title' => array( 'en' => 'New job', 'fr' => 'Nouveau poste', 'ar' => 'عمل جديد' ),
					'body'  => array( 'en' => 'To the office on the first day, or home on the evening the offer is signed.', 'fr' => 'Au bureau le premier jour, ou à la maison le soir où l’offre est signée.', 'ar' => 'إلى المكتب في اليوم الأول، أو إلى البيت مساء توقيع العقد.' ),
				),
				array(
					'icon'  => 'apartment',
					'title' => array( 'en' => 'New home', 'fr' => 'Nouvelle maison', 'ar' => 'بيت جديد' ),
					'body'  => array( 'en' => 'A few days after the move, when the boxes are open: a plant or fruit for the first guests.', 'fr' => 'Quelques jours après le déménagement, une fois les cartons ouverts : une plante, ou des fruits pour les premiers invités.', 'ar' => 'بعد الانتقال ببضعة أيام، حين تُفتح الصناديق: نبتة، أو فواكه لأول الضيوف.' ),
				),
				array(
					'icon'  => 'favorite',
					'title' => array( 'en' => 'Engagement', 'fr' => 'Fiançailles', 'ar' => 'خطوبة' ),
					'body'  => array( 'en' => 'On the day of the family gathering, in the morning, so the roses are on the table when the guests arrive.', 'fr' => 'Le jour de la réunion de famille, le matin, pour que les roses soient sur la table à l’arrivée des invités.', 'ar' => 'يوم اجتماع العائلتين، صباحاً، لتكون الورود على المائدة حين يصل الضيوف.' ),
				),
				array(
					'icon'  => 'celebration',
					'title' => array( 'en' => 'Opening', 'fr' => 'Ouverture', 'ar' => 'افتتاح' ),
					'body'  => array( 'en' => 'The morning of opening day, before the doors open. Tall, bright, readable from the street.', 'fr' => 'Le matin de l’ouverture, avant que les portes ne s’ouvrent. Haut, lumineux, visible depuis la rue.', 'ar' => 'صباح يوم الافتتاح، قبل فتح الأبواب. طويل، زاهٍ، يُرى من الشارع.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 06 — Questions', 'fr' => 'N° 06 — Questions', 'ar' => 'رقم 06 — أسئلة' ),
			'title'   => array(
				'en' => 'Congratulations, {answered}',
				'fr' => 'Vos questions, nos {réponses}',
				'ar' => 'أسئلتكم و{أجوبتنا}',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Can you deliver to an office?', 'fr' => 'Livrez-vous au bureau ?', 'ar' => 'هل توصلون إلى مكتب؟' ),
					'a' => array(
						'en' => 'Yes. Give the company name, the floor or department, the recipient’s name and a phone number. Reception can sign for it if the person is in a meeting.',
						'fr' => 'Oui. Indiquez le nom de l’entreprise, l’étage ou le service, le nom de la personne et un numéro de téléphone. L’accueil peut réceptionner si la personne est en réunion.',
						'ar' => 'نعم. أعطنا اسم الشركة والطابق أو القسم واسم المستلم ورقم هاتف. ويمكن للاستقبال أن يستلم الهدية إن كان الشخص في اجتماع.',
					),
				),
				array(
					'q' => array( 'en' => 'What do you suggest for a new home?', 'fr' => 'Que conseillez-vous pour une nouvelle maison ?', 'ar' => 'ماذا تقترحون لبيت جديد؟' ),
					'a' => array(
						'en' => 'A Kentia palm or a palm plant, which stay for years, or a fruit basket for the first visitors. Flowers in a vase are lovely too, if the vase is part of the gift.',
						'fr' => 'Un palmier Kentia ou un palmier, qui restent des années, ou un panier de fruits pour les premières visites. Des fleurs en vase aussi, puisque le vase fait partie du cadeau.',
						'ar' => 'نخلة كنتية أو نبتة نخيل تبقيان سنوات، أو سلة فواكه لأول الزوار. والزهور في مزهرية جميلة أيضاً، ما دامت المزهرية جزءاً من الهدية.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I send flowers to an engagement party?', 'fr' => 'Puis-je envoyer des fleurs pour des fiançailles ?', 'ar' => 'هل يمكنني إرسال زهور لحفل خطوبة؟' ),
					'a' => array(
						'en' => 'Yes, to the home or the venue. For decoration of the whole evening, see our weddings and events page: we design and set up on the day.',
						'fr' => 'Oui, à la maison ou sur le lieu de la fête. Pour la décoration de toute la soirée, voyez notre page mariages et événements : nous concevons et installons le jour même.',
						'ar' => 'نعم، إلى البيت أو إلى مكان الحفل. ولتزيين السهرة كلها، اطّلع على صفحة الأعراس والمناسبات: نصمّم ونركّب يوم المناسبة.',
					),
				),
				array(
					'q' => array( 'en' => 'Can the card be read by customers at an opening?', 'fr' => 'La carte peut-elle être lue par les clients lors d’une ouverture ?', 'ar' => 'هل يمكن أن يقرأ الزبائن البطاقة في الافتتاح؟' ),
					'a' => array(
						'en' => 'Yes: write it as a public message and sign with your company name. We write it clearly, in ink, and attach it where it can be seen.',
						'fr' => 'Oui : rédigez-la comme un message public et signez du nom de votre entreprise. Nous l’écrivons lisiblement, à l’encre, et l’attachons bien en vue.',
						'ar' => 'نعم: اكتبها رسالةً عامة ووقّع باسم شركتك. نكتبها بخط واضح وبالحبر، ونعلّقها حيث تُرى.',
					),
				),
				array(
					'q' => array( 'en' => 'The news came late in the day. Is it too late?', 'fr' => 'La nouvelle est tombée tard. Est-ce trop tard ?', 'ar' => 'جاء الخبر في آخر النهار، هل فات الأوان؟' ),
					'a' => array(
						'en' => 'Before 15:00, we deliver today. After that, choose the 10:00–13:00 slot tomorrow: the flowers will be there with the morning coffee.',
						'fr' => 'Avant 15 h, nous livrons aujourd’hui. Après, choisissez le créneau 10 h–13 h le lendemain : les fleurs seront là avec le café du matin.',
						'ar' => 'قبل 15:00 نوصل اليوم. وبعدها، اختر موعد 10:00–13:00 غداً: تكون الزهور هناك مع قهوة الصباح.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'blush',
			'title'   => array(
				'en' => 'Send it while the news is {fresh}',
				'fr' => 'Envoyez-les tant que la nouvelle est {fraîche}',
				'ar' => 'أرسلها والخبر ما زال {طازجاً}',
			),
			'body'    => array(
				'en' => 'Order before 15:00 and we deliver today in Marrakech, with your card written by hand.',
				'fr' => 'Commandez avant 15 h, nous livrons aujourd’hui à Marrakech, avec votre carte écrite à la main.',
				'ar' => 'اطلب قبل 15:00 ونوصل اليوم في مراكش، مع بطاقتك مكتوبة باليد.',
			),
			'image'   => 'product:flower-delights',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Shop all flowers', 'fr' => 'Toutes les fleurs', 'ar' => 'كل الزهور' ), 'link' => 'cat:roses' ),
				array( 'label' => array( 'en' => 'Graduation gifts', 'fr' => 'Cadeaux de diplôme', 'ar' => 'هدايا التخرج' ), 'link' => 'page:graduation' ),
			),
		),
	),
);
