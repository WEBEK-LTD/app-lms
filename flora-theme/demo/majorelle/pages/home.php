<?php
/**
 * Majorelle demo page: Home.
 *
 * Section shapes: docs/MAJORELLE.md. Product, category and page keys exist
 * in demo/catalog.json and the Majorelle page list.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'home',
	'title'    => array(
		'en' => 'Home',
		'fr' => 'Accueil',
		'ar' => 'الرئيسية',
	),
	'slug'     => array(
		'en' => 'home',
		'fr' => 'accueil',
		'ar' => 'الرئيسية',
	),
	'excerpt'  => array(
		'en' => 'A florist in Marrakech: roses, flower boxes and gift baskets prepared the day they leave and delivered by hand, the same day when you order before 15:00.',
		'fr' => 'Un fleuriste à Marrakech : roses, fleurs en boîte et paniers cadeaux préparés le jour de leur départ et livrés en main propre, le jour même pour toute commande avant 15 h.',
		'ar' => 'بائع زهور في مراكش: ورود وزهور في علب وسلال هدايا تُحضَّر يوم خروجها وتُسلَّم يدًا بيد، في اليوم نفسه إذا طلبتم قبل الساعة 15:00.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Kech Flora – Florist in Marrakech, same-day delivery',
			'fr' => 'Kech Flora – Fleuriste à Marrakech, livré le jour même',
			'ar' => 'Kech Flora – بائع زهور في مراكش، توصيل في اليوم نفسه',
		),
		'desc'  => array(
			'en' => 'Roses, flower boxes and gift baskets from a Marrakech florist. Order before 15:00 for delivery by hand today, with a card written in ink.',
			'fr' => 'Roses, fleurs en boîte et paniers cadeaux d’un fleuriste de Marrakech. Avant 15 h, livrés en main propre le jour même, carte écrite à l’encre.',
			'ar' => 'ورود وزهور في علب وسلال هدايا من بائع زهور في مراكش. اطلبوا قبل 15:00 لتصل يدًا بيد اليوم، مع بطاقة مكتوبة بالحبر.',
		),
	),
	'sections' => array(

		// 1. Hero slideshow.
		array(
			'type'    => 'hero',
			'id'      => 'welcome',
			'style'   => 'full',
			'tone'    => 'ink',
			'eyebrow' => array(
				'en' => 'Florist in Marrakech — delivered by hand',
				'fr' => 'Fleuriste à Marrakech — livré en main propre',
				'ar' => 'بائع زهور في مراكش — تسليم يدًا بيد',
			),
			'title'   => array(
				'en' => 'Flowers tied by hand, in {Marrakech}',
				'fr' => 'Des fleurs nouées à la main, à {Marrakech}',
				'ar' => 'زهور تُنسَّق باليد في {مراكش}',
			),
			'lead'    => array(
				'en' => 'Roses, flower boxes and gift baskets prepared on the day they leave, with your card written in ink. Order before 15:00 and we take them to the door today, from Guéliz to the gates of the medina.',
				'fr' => 'Roses, fleurs en boîte et paniers cadeaux préparés le jour de leur départ, avec votre carte écrite à l’encre. Commandez avant 15 h : nous les portons à la porte aujourd’hui même, de Guéliz aux portes de la médina.',
				'ar' => 'ورود وزهور في علب وسلال هدايا تُحضَّر في يوم خروجها، مع بطاقتكم مكتوبة بالحبر. اطلبوا قبل الساعة 15:00 ونحملها إلى الباب اليوم، من جليز إلى أبواب المدينة القديمة.',
			),
			'images'  => array(
				'product:bouquet-of-25-red-roses',
				'product:cherishdearly35pinkyroses',
				'product:serenity-and-bliss',
				'product:flower-delights',
				'product:golden-bloom-delight',
			),
			'cta'     => array(
				array(
					'label' => array(
						'en' => 'Choose the flowers',
						'fr' => 'Choisir les fleurs',
						'ar' => 'اختاروا الزهور',
					),
					'link'  => 'wc:shop',
				),
				array(
					'label' => array(
						'en' => 'Delivered today',
						'fr' => 'Livré aujourd’hui',
						'ar' => 'توصيل اليوم',
					),
					'link'  => 'cat:same-day-delivery',
				),
			),
		),

		// 2. Categories rail.
		array(
			'type'    => 'categories',
			'id'      => 'categories',
			'tone'    => 'paper',
			'layout'  => 'rail',
			'eyebrow' => array(
				'en' => 'No. 01 — The shop',
				'fr' => 'N° 01 — La boutique',
				'ar' => 'رقم 01 — المتجر',
			),
			'title'   => array(
				'en' => 'Start with the {stems}',
				'fr' => 'Tout commence par les {tiges}',
				'ar' => 'كل شيء يبدأ من {السيقان}',
			),
			'lead'    => array(
				'en' => 'A hand-tied bouquet, roses set in a box, a vase that is ready to put on the table, or a basket that holds more than flowers.',
				'fr' => 'Un bouquet noué à la main, des roses posées dans une boîte, un vase prêt à trouver sa place sur la table, ou un panier qui porte plus que des fleurs.',
				'ar' => 'باقة منسّقة باليد، أو ورود مصفوفة في علبة، أو مزهرية جاهزة لتوضع على المائدة، أو سلة تحمل أكثر من الزهور.',
			),
			'slugs'   => array(
				'roses',
				'box-flowers',
				'vase-arrangements',
				'gift-baskets-hampers',
				'satin-rose-collection',
				'flowers-chocolate-combinations',
				'flowers-teddy-bears',
				'flower-cake',
				'plants-greenery',
				'collection-parfums-1',
			),
		),

		// 3. Best sellers.
		array(
			'type'    => 'products',
			'id'      => 'best-sellers',
			'tone'    => 'ivory',
			'layout'  => 'carousel',
			'source'  => 'best',
			'limit'   => 8,
			'eyebrow' => array(
				'en' => 'No. 02 — Most sent',
				'fr' => 'N° 02 — Les plus offerts',
				'ar' => 'رقم 02 — الأكثر إهداءً',
			),
			'title'   => array(
				'en' => 'The ones Marrakech {sends}',
				'fr' => 'Ceux que Marrakech {offre}',
				'ar' => 'ما {تُهديه} مراكش',
			),
			'lead'    => array(
				'en' => 'Red roses in black paper, heart boxes half roses and half Ferrero Rocher, a vase of pink roses for a quiet thank-you. Each one is made the day it is delivered.',
				'fr' => 'Des roses rouges dans un papier noir, des boîtes en cœur mi-roses mi-Ferrero Rocher, un vase de roses roses pour un merci discret. Chacun est composé le jour de sa livraison.',
				'ar' => 'ورود حمراء في ورق أسود، وعلب على شكل قلب نصفها ورود ونصفها فيريرو روشيه، ومزهرية ورود وردية لشكرٍ هادئ. كل واحدة تُحضَّر في يوم توصيلها.',
			),
		),

		// 4. Occasions.
		array(
			'type'    => 'occasions',
			'id'      => 'occasions',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 03 — Occasions',
				'fr' => 'N° 03 — Les occasions',
				'ar' => 'رقم 03 — المناسبات',
			),
			'title'   => array(
				'en' => 'What would you like to {say}?',
				'fr' => 'Que voulez-vous {dire} ?',
				'ar' => 'ماذا تريدون أن {تقولوا}؟',
			),
			'lead'    => array(
				'en' => 'Happy birthday, I love you, welcome to the world, get well soon, we are thinking of you. Start with the words; we will find the flowers.',
				'fr' => 'Joyeux anniversaire, je t’aime, bienvenue au monde, rétablis-toi vite, nous pensons à vous. Commencez par les mots, nous trouverons les fleurs.',
				'ar' => 'عيد ميلاد سعيد، أحبك، أهلًا بك في الدنيا، شفاك الله، نحن معكم. ابدؤوا بالكلمات، ونحن نجد لها الزهور.',
			),
			'items'   => array(
				array(
					'title' => array( 'en' => 'Birthday', 'fr' => 'Anniversaire', 'ar' => 'عيد ميلاد' ),
					'image' => 'product:golden-bloom-delight',
					'link'  => 'page:birthday',
				),
				array(
					'title' => array( 'en' => 'Love', 'fr' => 'Amour', 'ar' => 'الحب' ),
					'image' => 'product:heart-box-passion',
					'link'  => 'page:love',
				),
				array(
					'title' => array( 'en' => 'Anniversary', 'fr' => 'Anniversaire de couple', 'ar' => 'ذكرى سنوية' ),
					'image' => 'product:hues-of-love-heart-shape-roses-box-with-chocolates-teddy',
					'link'  => 'page:anniversary',
				),
				array(
					'title' => array( 'en' => 'New baby', 'fr' => 'Naissance', 'ar' => 'مولود جديد' ),
					'image' => 'product:welcome-a-new-life',
					'link'  => 'page:new-baby',
				),
				array(
					'title' => array( 'en' => 'Get well', 'fr' => 'Prompt rétablissement', 'ar' => 'تمنيات بالشفاء' ),
					'image' => 'product:ethereal-elegance-with-3-white-lilies',
					'link'  => 'page:get-well',
				),
				array(
					'title' => array( 'en' => 'Sympathy', 'fr' => 'Condoléances', 'ar' => 'التعزية' ),
					'image' => 'product:with-all-our-sympathy-lily-arrangement',
					'link'  => 'page:sympathy',
				),
				array(
					'title' => array( 'en' => 'Thank you', 'fr' => 'Merci', 'ar' => 'شكرًا' ),
					'image' => 'product:12-pink-roses-in-vase',
					'link'  => 'page:thank-you',
				),
				array(
					'title' => array( 'en' => 'Congratulations', 'fr' => 'Félicitations', 'ar' => 'تهانينا' ),
					'image' => 'product:multicolored-100-roses-in-basket',
					'link'  => 'page:congratulations',
				),
			),
		),

		// 5. How we work.
		array(
			'type'    => 'split',
			'id'      => 'how-we-work',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 04 — How we work',
				'fr' => 'N° 04 — Notre façon de faire',
				'ar' => 'رقم 04 — طريقتنا في العمل',
			),
			'title'   => array(
				'en' => 'Nothing waits on a {shelf}',
				'fr' => 'Rien n’attend sur une {étagère}',
				'ar' => 'لا شيء ينتظر على {رفّ}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>We do not make bouquets in advance. When your order comes in, a florist reads it, chooses the stems, strips the lower leaves, cuts each stem at an angle and lets the flowers drink before anything is tied.</p>
<p>Then the work you can see: the spiral of stems held in one hand, the binding, the paper folded around the bouquet, the ribbon. Boxes are filled rose by rose. Baskets are packed so nothing moves in the car.</p>
<p>Your card is written last, by hand, in ink, in English, French or Arabic. We check the whole order once more against what you asked for, and it leaves the atelier.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Nous ne préparons aucun bouquet à l’avance. Quand votre commande arrive, un fleuriste la lit, choisit les tiges, retire les feuilles du bas, coupe chaque tige en biais et laisse les fleurs boire avant de nouer quoi que ce soit.</p>
<p>Vient ensuite le travail que l’on voit : la spirale des tiges tenue d’une main, le lien, le papier plié autour du bouquet, le ruban. Les boîtes se remplissent rose après rose. Les paniers sont calés pour que rien ne bouge en voiture.</p>
<p>Votre carte est écrite en dernier, à la main et à l’encre, en français, en anglais ou en arabe. Nous vérifions une dernière fois la commande avec ce que vous avez demandé, puis elle quitte l’atelier.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>لا نُحضّر أي باقة مسبقًا. حين يصل طلبكم، يقرؤه منسّق الزهور، ويختار السيقان، وينزع الأوراق السفلى، ويقصّ كل ساق قصًّا مائلًا، ويترك الزهور ترتوي قبل أن يربط شيئًا.</p>
<p>ثم يأتي العمل الذي ترونه: السيقان ملتفّة حلزونيًا في يد واحدة، والرباط، والورق المطويّ حول الباقة، والشريط. تُملأ العلب وردةً وردة، وتُرتَّب السلال بإحكام حتى لا يتحرك شيء في السيارة.</p>
<p>تُكتب بطاقتكم في النهاية، باليد وبالحبر، بالعربية أو الفرنسية أو الإنجليزية. نراجع الطلب مرة أخيرة مقارنةً بما طلبتم، ثم يغادر المشغل.</p>
HTML
				,
			),
			'image'   => 'product:pure-serenity',
			'cta'     => array(
				array(
					'label' => array(
						'en' => 'Inside the atelier',
						'fr' => 'Dans l’atelier',
						'ar' => 'داخل المشغل',
					),
					'link'  => 'page:atelier',
				),
			),
		),

		// 6. Same-day features.
		array(
			'type'    => 'features',
			'id'      => 'same-day',
			'tone'    => 'majorelle',
			'eyebrow' => array(
				'en' => 'No. 05 — Same day',
				'fr' => 'N° 05 — Le jour même',
				'ar' => 'رقم 05 — في اليوم نفسه',
			),
			'title'   => array(
				'en' => 'Ordered this morning, on the table {tonight}',
				'fr' => 'Commandé ce matin, sur la table {ce soir}',
				'ar' => 'طلبتموه صباحًا، فكان على المائدة {مساءً}',
			),
			'items'   => array(
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Before 15:00', 'fr' => 'Avant 15 h', 'ar' => 'قبل الساعة 15:00' ),
					'body'  => array(
						'en' => 'Order before 15:00 and it is delivered today in most of Marrakech. For Route de l’Ourika and Tamansourt, before 13:00.',
						'fr' => 'Commandez avant 15 h, c’est livré aujourd’hui dans la plupart de Marrakech. Pour la route de l’Ourika et Tamansourt, avant 13 h.',
						'ar' => 'اطلبوا قبل الساعة 15:00 يصل الطلب اليوم في معظم أحياء مراكش. ولطريق أوريكا وتامنصورت، قبل الساعة 13:00.',
					),
				),
				array(
					'icon'  => 'local_shipping',
					'title' => array( 'en' => '10:00 to 21:00, every day', 'fr' => 'De 10 h à 21 h, tous les jours', 'ar' => 'من 10:00 إلى 21:00، كل يوم' ),
					'body'  => array(
						'en' => 'Four time slots, the last one until 21:00. Our own drivers, who call the recipient before they arrive.',
						'fr' => 'Quatre créneaux, le dernier jusqu’à 21 h. Nos propres livreurs, qui appellent le destinataire avant d’arriver.',
						'ar' => 'أربع فترات، آخرها حتى الساعة 21:00. سائقونا أنفسهم، ويتصلون بالمستلم قبل الوصول.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'A card in ink', 'fr' => 'Une carte à l’encre', 'ar' => 'بطاقة بالحبر' ),
					'body'  => array(
						'en' => 'Free with every order. Your words, written by hand, signed as you ask, or left anonymous.',
						'fr' => 'Offerte avec chaque commande. Vos mots, écrits à la main, signés comme vous le souhaitez, ou anonymes.',
						'ar' => 'مجانية مع كل طلب. كلماتكم مكتوبة باليد، موقّعة كما تريدون، أو دون توقيع.',
					),
				),
				array(
					'icon'  => 'verified',
					'title' => array( 'en' => '24 hours to tell us', 'fr' => '24 h pour nous le dire', 'ar' => '24 ساعة لإخبارنا' ),
					'body'  => array(
						'en' => 'If something is not right, send a photo within 24 hours. We replace the flowers or refund you.',
						'fr' => 'Si quelque chose ne va pas, envoyez une photo dans les 24 heures. Nous remplaçons les fleurs ou nous vous remboursons.',
						'ar' => 'إذا لم يكن شيء على ما يرام، أرسلوا صورة خلال 24 ساعة، فنستبدل الزهور أو نعيد إليكم المبلغ.',
					),
				),
			),
		),

		// 7. Roses, editorial layout.
		array(
			'type'    => 'products',
			'id'      => 'roses',
			'tone'    => 'paper',
			'layout'  => 'editorial',
			'source'  => array( 'cat' => 'roses' ),
			'limit'   => 5,
			'eyebrow' => array(
				'en' => 'No. 06 — Roses',
				'fr' => 'N° 06 — Les roses',
				'ar' => 'رقم 06 — الورود',
			),
			'title'   => array(
				'en' => 'Twelve, twenty-five, or a {hundred}',
				'fr' => 'Douze, vingt-cinq ou {cent}',
				'ar' => 'اثنتا عشرة، أو خمس وعشرون، أو {مئة}',
			),
			'lead'    => array(
				'en' => 'From 12 deep red stems wrapped with care to 100 roses in five colours set in a wicker basket. Red for love, pink for tenderness, white for respect: tell us who it is for and we will help you choose.',
				'fr' => 'De 12 tiges rouge profond emballées avec soin à 100 roses de cinq couleurs dans un panier en osier. Le rouge pour l’amour, le rose pour la tendresse, le blanc pour le respect : dites-nous à qui vous l’offrez, nous vous aiderons à choisir.',
				'ar' => 'من 12 ساقًا حمراء داكنة ملفوفة بعناية إلى 100 وردة بخمسة ألوان في سلة من الخوص. الأحمر للحب، والوردي للحنان، والأبيض للاحترام: أخبرونا لمن الهدية، ونساعدكم في الاختيار.',
			),
		),

		// 8. Quote.
		array(
			'type'  => 'quote',
			'id'    => 'quote',
			'tone'  => 'blush',
			'text'  => array(
				'en' => 'A bouquet is a letter that arrives before you do. So we read every card twice before the ribbon goes on.',
				'fr' => 'Un bouquet est une lettre qui arrive avant vous. Alors nous relisons chaque carte deux fois avant de poser le ruban.',
				'ar' => 'الباقة رسالة تصل قبلكم. لذلك نقرأ كل بطاقة مرتين قبل أن نعقد الشريط.',
			),
			'by'    => array(
				'en' => 'The florists of Kech Flora',
				'fr' => 'Les fleuristes de Kech Flora',
				'ar' => 'منسّقو الزهور في Kech Flora',
			),
			'image' => 'product:24-red-roses-bouquet-with-black-wrapping',
		),

		// 9. Gift guide cards.
		array(
			'type'    => 'cards',
			'id'      => 'gift-guide',
			'tone'    => 'ivory',
			'columns' => 4,
			'eyebrow' => array(
				'en' => 'No. 07 — The gift guide',
				'fr' => 'N° 07 — Le guide des cadeaux',
				'ar' => 'رقم 07 — دليل الهدايا',
			),
			'title'   => array(
				'en' => 'Not sure what to {send}?',
				'fr' => 'Vous hésitez sur quoi {offrir} ?',
				'ar' => 'لم تقرّروا بعد ماذا {تُهدون}؟',
			),
			'lead'    => array(
				'en' => 'Four ways in: by budget, by the person, from far away, or for something that keeps.',
				'fr' => 'Quatre façons de choisir : selon le budget, selon la personne, de loin, ou pour un cadeau qui dure.',
				'ar' => 'أربعة مداخل: حسب الميزانية، أو حسب الشخص، أو من بعيد، أو لهدية تدوم.',
			),
			'items'   => array(
				array(
					'title' => array( 'en' => 'Under 400 MAD', 'fr' => 'Moins de 400 MAD', 'ar' => 'أقل من 400 درهم' ),
					'body'  => array(
						'en' => '12 deep red roses for 299 MAD, three white lilies for 349 MAD, 20 pink roses hand-tied for 380 MAD.',
						'fr' => '12 roses rouge profond pour 299 MAD, trois lys blancs pour 349 MAD, 20 roses roses nouées à la main pour 380 MAD.',
						'ar' => '12 وردة حمراء داكنة بـ299 درهمًا، وثلاث زنابق بيضاء بـ349 درهمًا، و20 وردة وردية منسّقة باليد بـ380 درهمًا.',
					),
					'image' => 'product:12-stem-deep-red-roses-bouquet-timeless-elegance',
					'link'  => 'page:gift-guide',
				),
				array(
					'title' => array( 'en' => 'For your mother', 'fr' => 'Pour votre mère', 'ar' => 'لأمّكم' ),
					'body'  => array(
						'en' => 'Roses and lilies in white and pink, in a ginger jar vase she will keep long after the flowers.',
						'fr' => 'Roses et lys blancs et roses, dans un vase-jarre qu’elle gardera bien après les fleurs.',
						'ar' => 'ورود وزنابق بالأبيض والوردي في مزهرية على شكل جرّة، ستحتفظ بها طويلًا بعد الزهور.',
					),
					'image' => 'product:serenity-and-bliss',
					'link'  => 'page:gift-guide',
				),
				array(
					'title' => array( 'en' => 'Sending from abroad', 'fr' => 'Depuis l’étranger', 'ar' => 'من الخارج' ),
					'body'  => array(
						'en' => 'Pay by card from anywhere, write the card in your language, and receive a message once the flowers are in their hands.',
						'fr' => 'Payez par carte où que vous soyez, écrivez la carte dans votre langue et recevez un message dès que les fleurs sont entre ses mains.',
						'ar' => 'ادفعوا بالبطاقة من أي بلد، واكتبوا البطاقة بلغتكم، وتصلكم رسالة حين تصبح الزهور بين يديه.',
					),
					'image' => 'product:valentine-elegance-in-red-roses-teddy',
					'link'  => 'page:gift-guide',
				),
				array(
					'title' => array( 'en' => 'Something that lasts', 'fr' => 'Un cadeau qui dure', 'ar' => 'هدية تدوم' ),
					'body'  => array(
						'en' => 'Satin roses made by hand and preserved roses keep for months without water.',
						'fr' => 'Les roses en satin faites main et les roses éternelles se gardent des mois, sans eau.',
						'ar' => 'ورود الساتان المصنوعة يدويًا والورود المحفوظة تدوم شهورًا دون ماء.',
					),
					'image' => 'product:satin-blush-roses',
					'link'  => 'cat:satin-rose-collection',
				),
			),
		),

		// 10. Delivery zones.
		array(
			'type'    => 'zones',
			'id'      => 'zones',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 08 — Where we deliver',
				'fr' => 'N° 08 — Où nous livrons',
				'ar' => 'رقم 08 — أين نوصل',
			),
			'title'   => array(
				'en' => 'From Guéliz to the {Palmeraie}',
				'fr' => 'De Guéliz à la {Palmeraie}',
				'ar' => 'من جليز إلى {النخيل}',
			),
			'lead'    => array(
				'en' => 'Every neighbourhood of Marrakech the same day, by our own drivers; free from 600 MAD. In the medina’s narrow derbs we meet the recipient at the nearest gate or square. Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira the next day, by courier, in a cooled box.',
				'fr' => 'Tous les quartiers de Marrakech le jour même, par nos propres livreurs ; offert dès 600 MAD. Dans les derbs étroits de la médina, nous retrouvons le destinataire à la porte ou sur la place la plus proche. Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira le lendemain, par transporteur, en boîte réfrigérée.',
				'ar' => 'كل أحياء مراكش في اليوم نفسه مع سائقينا، ومجانًا ابتداءً من 600 درهم. وفي دروب المدينة القديمة الضيقة نلتقي المستلم عند أقرب باب أو ساحة. والدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة في اليوم التالي عبر شركة نقل، في علبة مبرّدة.',
			),
		),

		// 11. FAQ.
		array(
			'type'    => 'faq',
			'id'      => 'questions',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 09 — Questions',
				'fr' => 'N° 09 — Questions',
				'ar' => 'رقم 09 — أسئلة',
			),
			'title'   => array(
				'en' => 'Before you {order}',
				'fr' => 'Avant de {commander}',
				'ar' => 'قبل أن {تطلبوا}',
			),
			'lead'    => array(
				'en' => 'The questions we hear most on WhatsApp. All the others are on the questions page.',
				'fr' => 'Les questions que l’on nous pose le plus sur WhatsApp. Toutes les autres sont sur la page des questions.',
				'ar' => 'الأسئلة التي تصلنا أكثر على واتساب. وباقي الأسئلة في صفحة الأسئلة الشائعة.',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'Until what time can I order for delivery today?',
						'fr' => 'Jusqu’à quelle heure puis-je commander pour aujourd’hui ?',
						'ar' => 'حتى أي ساعة يمكنني الطلب للتوصيل اليوم؟',
					),
					'a' => array(
						'en' => 'Until 15:00 for most of Marrakech, and until 13:00 for Route de l’Ourika and Tamansourt. Later orders go out the next day, or on the date you choose.',
						'fr' => 'Jusqu’à 15 h pour la plupart de Marrakech, et jusqu’à 13 h pour la route de l’Ourika et Tamansourt. Après, nous livrons le lendemain ou à la date de votre choix.',
						'ar' => 'حتى الساعة 15:00 لمعظم أحياء مراكش، وحتى الساعة 13:00 لطريق أوريكا وتامنصورت. أما الطلبات المتأخرة فتخرج في اليوم التالي أو في التاريخ الذي تختارونه.',
					),
				),
				array(
					'q' => array(
						'en' => 'How much is delivery in Marrakech?',
						'fr' => 'Combien coûte la livraison à Marrakech ?',
						'ar' => 'كم يكلّف التوصيل داخل مراكش؟',
					),
					'a' => array(
						'en' => 'From 30 to 80 MAD depending on the neighbourhood, shown at checkout before you pay. It is free from 600 MAD. The 19:00–21:00 slot adds 30 MAD.',
						'fr' => 'De 30 à 80 MAD selon le quartier, affiché avant le paiement. Elle est offerte dès 600 MAD. Le créneau 19 h – 21 h ajoute 30 MAD.',
						'ar' => 'من 30 إلى 80 درهمًا حسب الحي، ويظهر السعر قبل الدفع. ويصبح مجانيًا ابتداءً من 600 درهم. وتضيف فترة 19:00–21:00 مبلغ 30 درهمًا.',
					),
				),
				array(
					'q' => array(
						'en' => 'Is the card really written by hand?',
						'fr' => 'La carte est-elle vraiment écrite à la main ?',
						'ar' => 'هل تُكتب البطاقة باليد فعلًا؟',
					),
					'a' => array(
						'en' => 'Yes, in ink, by one of our florists, in English, French or Arabic. It is free. Sign it as you like, or leave it anonymous.',
						'fr' => 'Oui, à l’encre, par l’un de nos fleuristes, en français, en anglais ou en arabe. Elle est offerte. Signez comme vous voulez, ou restez anonyme.',
						'ar' => 'نعم، بالحبر، بيد أحد منسّقي الزهور لدينا، بالعربية أو الفرنسية أو الإنجليزية. وهي مجانية. وقّعوها كما تشاؤون أو اتركوها دون اسم.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I order from outside Morocco?',
						'fr' => 'Puis-je commander depuis l’étranger ?',
						'ar' => 'هل يمكنني الطلب من خارج المغرب؟',
					),
					'a' => array(
						'en' => 'Yes. Order in English, French or Arabic and pay online by card from any country. We let you know by email once the flowers have been delivered.',
						'fr' => 'Oui. Commandez en français, en anglais ou en arabe et payez en ligne par carte depuis n’importe quel pays. Nous vous prévenons par e-mail dès que les fleurs sont livrées.',
						'ar' => 'نعم. اطلبوا بالعربية أو الفرنسية أو الإنجليزية وادفعوا بالبطاقة عبر الإنترنت من أي بلد. ونخبركم بالبريد الإلكتروني حين تُسلَّم الزهور.',
					),
				),
				array(
					'q' => array(
						'en' => 'Will the bouquet look like the photo?',
						'fr' => 'Le bouquet ressemblera-t-il à la photo ?',
						'ar' => 'هل ستشبه الباقة الصورة؟',
					),
					'a' => array(
						'en' => 'As close as the season allows. If a flower is missing that day, we use one of the same colour and equal or higher value, and keep the style. If the change is significant, we tell you first.',
						'fr' => 'Autant que la saison le permet. S’il manque une fleur ce jour-là, nous en mettons une de même couleur et de valeur égale ou supérieure, dans le même style. Si le changement est important, nous vous prévenons d’abord.',
						'ar' => 'بقدر ما يسمح به الموسم. إذا غابت زهرة في ذلك اليوم وضعنا مكانها زهرة من اللون نفسه وبقيمة مساوية أو أعلى، مع الحفاظ على الأسلوب. وإذا كان التغيير كبيرًا أخبرناكم أولًا.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can you deliver to a riad in the medina?',
						'fr' => 'Livrez-vous dans un riad de la médina ?',
						'ar' => 'هل توصلون إلى رياض في المدينة القديمة؟',
					),
					'a' => array(
						'en' => 'Yes. Where a car cannot pass, our driver meets the recipient or the riad’s staff at the nearest gate or square. Add a landmark and a phone number at checkout.',
						'fr' => 'Oui. Là où la voiture ne passe pas, notre livreur retrouve le destinataire ou le personnel du riad à la porte ou sur la place la plus proche. Ajoutez un repère et un numéro de téléphone à la commande.',
						'ar' => 'نعم. حيث لا تمرّ السيارة، يلتقي سائقنا المستلم أو العاملين في الرياض عند أقرب باب أو ساحة. أضيفوا علامة مميزة ورقم هاتف عند الطلب.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can it be a surprise?',
						'fr' => 'Est-ce que ça peut rester une surprise ?',
						'ar' => 'هل يمكن أن تبقى مفاجأة؟',
					),
					'a' => array(
						'en' => 'Yes. Tell us at checkout. We call the recipient only to check they are there, without saying why.',
						'fr' => 'Oui. Dites-le-nous à la commande. Nous appelons le destinataire seulement pour vérifier sa présence, sans dire pourquoi.',
						'ar' => 'نعم. أخبرونا عند الطلب. نتصل بالمستلم فقط لنتأكد من وجوده، دون أن نذكر السبب.',
					),
				),
				array(
					'q' => array(
						'en' => 'What if the flowers arrive damaged?',
						'fr' => 'Et si les fleurs arrivent abîmées ?',
						'ar' => 'ماذا لو وصلت الزهور تالفة؟',
					),
					'a' => array(
						'en' => 'Send us a photo within 24 hours with your order number. We replace them free of charge, usually the same or the next day, or refund you.',
						'fr' => 'Envoyez-nous une photo dans les 24 heures avec votre numéro de commande. Nous les remplaçons gratuitement, en général le jour même ou le lendemain, ou nous vous remboursons.',
						'ar' => 'أرسلوا لنا صورة خلال 24 ساعة مع رقم الطلب. نستبدلها مجانًا، غالبًا في اليوم نفسه أو التالي، أو نعيد إليكم المبلغ.',
					),
				),
			),
		),

		// 12. Journal.
		array(
			'type'    => 'journal',
			'id'      => 'journal',
			'tone'    => 'paper',
			'limit'   => 3,
			'eyebrow' => array(
				'en' => 'No. 10 — The journal',
				'fr' => 'N° 10 — Le journal',
				'ar' => 'رقم 10 — المدوّنة',
			),
			'title'   => array(
				'en' => 'Notes from the {workbench}',
				'fr' => 'Notes de l’{établi}',
				'ar' => 'ملاحظات من {طاولة العمل}',
			),
			'lead'    => array(
				'en' => 'What each flower means, how to keep roses longer in the Marrakech heat, and what to write when you cannot find the words.',
				'fr' => 'Ce que dit chaque fleur, comment garder des roses plus longtemps dans la chaleur de Marrakech, et quoi écrire quand les mots manquent.',
				'ar' => 'ماذا تعني كل زهرة، وكيف تدوم الورود أطول في حرّ مراكش، وماذا نكتب حين تخوننا الكلمات.',
			),
		),

		// 13. Newsletter.
		array(
			'type'    => 'newsletter',
			'id'      => 'letters',
			'tone'    => 'blush',
			'eyebrow' => array(
				'en' => 'Once a month',
				'fr' => 'Une fois par mois',
				'ar' => 'مرة في الشهر',
			),
			'title'   => array(
				'en' => 'Letters from {Marrakech}',
				'fr' => 'Lettres de {Marrakech}',
				'ar' => 'رسائل من {مراكش}',
			),
			'lead'    => array(
				'en' => 'The flowers of the month, new bouquets before they reach the shop, and a reminder a few days before Mother’s Day and Valentine’s Day, when the slots fill up.',
				'fr' => 'Les fleurs du mois, les nouveaux bouquets avant tout le monde, et un rappel quelques jours avant la fête des Mères et la Saint-Valentin, quand les créneaux se remplissent.',
				'ar' => 'زهور الشهر، والباقات الجديدة قبل غيركم، وتذكير قبل عيد الأم وعيد الحب بأيام، حين تمتلئ فترات التوصيل.',
			),
		),

		// 14. Call to action.
		array(
			'type'    => 'cta',
			'id'      => 'talk-to-us',
			'tone'    => 'ink',
			'title'   => array(
				'en' => 'Tell us who it is {for}',
				'fr' => 'Dites-nous à qui c’est {destiné}',
				'ar' => 'أخبرونا {لمن} الهدية',
			),
			'body'    => array(
				'en' => '<p>A mother turning seventy, a colleague leaving, a friend in hospital in Guéliz. Write to us on WhatsApp with a budget and a few words about the person: a florist answers every day from 10:00 to 21:00.</p>',
				'fr' => '<p>Une mère qui fête ses soixante-dix ans, un collègue qui s’en va, une amie hospitalisée à Guéliz. Écrivez-nous sur WhatsApp avec un budget et quelques mots sur la personne : un fleuriste vous répond tous les jours de 10 h à 21 h.</p>',
				'ar' => '<p>أمّ تُتمّ عامها السبعين، أو زميل يغادر، أو صديقة في المستشفى بجليز. راسلونا على واتساب بميزانيتكم وبضع كلمات عن الشخص، فيجيبكم منسّق زهور كل يوم من 10:00 إلى 21:00.</p>',
			),
			'image'   => 'product:roses-and-lilies-vase',
			'cta'     => array(
				array(
					'label' => array(
						'en' => 'Write on WhatsApp',
						'fr' => 'Écrire sur WhatsApp',
						'ar' => 'راسلونا على واتساب',
					),
					'link'  => 'wa',
				),
				array(
					'label' => array(
						'en' => 'Read the gift guide',
						'fr' => 'Lire le guide des cadeaux',
						'ar' => 'اقرؤوا دليل الهدايا',
					),
					'link'  => 'page:gift-guide',
				),
			),
		),
	),
);
