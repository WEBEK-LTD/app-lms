<?php
/**
 * Majorelle demo page: Gift guide (by recipient, by budget, by occasion).
 *
 * Every price is the catalogue's regular price in MAD (demo/catalog.json).
 * "From" marks products with sizes. Update the texts if prices change.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'gift-guide',
	'title'    => array(
		'en' => 'Gift guide',
		'fr' => 'Guide des cadeaux',
		'ar' => 'دليل الهدايا',
	),
	'slug'     => array(
		'en' => 'gift-guide',
		'fr' => 'guide-des-cadeaux',
		'ar' => 'دليل-الهدايا',
	),
	'excerpt'  => array(
		'en' => 'What to send, and to whom: flowers and gifts chosen by recipient, by budget in dirhams and by occasion, from 99 MAD to grand gestures.',
		'fr' => 'Quoi offrir, et à qui : fleurs et cadeaux choisis par destinataire, par budget en dirhams et par occasion, de 99 MAD aux grands gestes.',
		'ar' => 'ماذا تُهدون ولمن: زهور وهدايا مختارة حسب المستلم والميزانية بالدرهم والمناسبة، من 99 درهمًا إلى الهدايا الكبيرة.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Flower gift guide – Marrakech, by budget in MAD',
			'fr' => 'Guide des cadeaux fleuris – Marrakech, budget en MAD',
			'ar' => 'دليل هدايا الزهور – مراكش، حسب الميزانية بالدرهم',
		),
		'desc'  => array(
			'en' => 'Flowers and gifts to send in Marrakech, chosen by recipient, by budget from 99 MAD and by occasion. Same-day delivery before 15:00.',
			'fr' => 'Fleurs et cadeaux à offrir à Marrakech, par destinataire, par budget dès 99 MAD et par occasion. Livrés le jour même avant 15 h.',
			'ar' => 'زهور وهدايا تُرسل في مراكش حسب المستلم والميزانية ابتداءً من 99 درهمًا والمناسبة. توصيل في اليوم نفسه قبل 15:00.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'split',
			'tone'    => 'blush',
			'eyebrow' => array(
				'en' => 'The gift guide',
				'fr' => 'Le guide des cadeaux',
				'ar' => 'دليل الهدايا',
			),
			'title'   => array(
				'en' => 'Start with the {person}',
				'fr' => 'Commencez par la {personne}',
				'ar' => 'ابدؤوا {بالشخص}',
			),
			'lead'    => array(
				'en' => 'Who is it for, how much would you like to spend, and what is the day? Three questions, three ways through our shop. Every price below is in dirhams, delivery not included.',
				'fr' => 'Pour qui, pour quel budget, et pour quel jour ? Trois questions, trois chemins dans notre boutique. Tous les prix ci-dessous sont en dirhams, hors livraison.',
				'ar' => 'لمن الهدية، وكم تريدون أن تنفقوا، وما المناسبة؟ ثلاثة أسئلة وثلاث طرق في متجرنا. كل الأسعار أدناه بالدرهم، دون احتساب التوصيل.',
			),
			'image'   => 'product:flowers-chocolate-and-balloon-arrangement',
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Best sellers', 'fr' => 'Meilleures ventes', 'ar' => 'الأكثر طلبًا' ),
					'link'  => 'cat:best-sellers',
				),
				array(
					'label' => array( 'en' => 'Ask a florist', 'fr' => 'Demander à un fleuriste', 'ar' => 'اسألوا منسّق زهور' ),
					'link'  => 'wa',
				),
			),
		),

		// By recipient.
		array(
			'type'    => 'cards',
			'id'      => 'by-recipient',
			'tone'    => 'paper',
			'columns' => 4,
			'eyebrow' => array(
				'en' => 'No. 01 — By recipient',
				'fr' => 'N° 01 — Par destinataire',
				'ar' => 'رقم 01 — حسب المستلم',
			),
			'title'   => array(
				'en' => 'Who is it {for}?',
				'fr' => 'Pour {qui} ?',
				'ar' => '{لمن} الهدية؟',
			),
			'lead'    => array(
				'en' => 'Eight people you might be sending flowers to, and what we would choose for each.',
				'fr' => 'Huit personnes à qui vous pourriez offrir des fleurs, et ce que nous choisirions pour chacune.',
				'ar' => 'ثمانية أشخاص قد تُهدونهم الزهور، وما نختاره لكل واحد منهم.',
			),
			'items'   => array(
				array(
					'title' => array( 'en' => 'Your partner', 'fr' => 'Votre moitié', 'ar' => 'شريك حياتكم' ),
					'body'  => array(
						'en' => '15 red roses and 16 Ferrero Rocher in a heart box, the Heart Box “Passion”, 799 MAD. Or simply 25 red roses, 499 MAD.',
						'fr' => '15 roses rouges et 16 Ferrero Rocher dans une boîte en cœur, la Heart Box « Passion », 799 MAD. Ou simplement 25 roses rouges, 499 MAD.',
						'ar' => '15 وردة حمراء و16 فيريرو روشيه في علبة على شكل قلب، Heart Box «Passion» بـ799 درهمًا. أو ببساطة 25 وردة حمراء بـ499 درهمًا.',
					),
					'image' => 'product:heart-box-passion',
					'link'  => 'product:heart-box-passion',
				),
				array(
					'title' => array( 'en' => 'Your mother', 'fr' => 'Votre mère', 'ar' => 'أمّكم' ),
					'body'  => array(
						'en' => 'Roses and lilies in white and pink in a ginger jar vase, Serenity and Bliss, 799 MAD. Nothing to arrange, and a vase she keeps.',
						'fr' => 'Roses et lys blancs et roses dans un vase-jarre, Serenity and Bliss, 799 MAD. Rien à arranger, et un vase qu’elle garde.',
						'ar' => 'ورود وزنابق بالأبيض والوردي في مزهرية على شكل جرّة، Serenity and Bliss بـ799 درهمًا. لا شيء ترتّبه، ومزهرية تحتفظ بها.',
					),
					'image' => 'product:serenity-and-bliss',
					'link'  => 'product:serenity-and-bliss',
				),
				array(
					'title' => array( 'en' => 'New parents', 'fr' => 'Les jeunes parents', 'ar' => 'الوالدان الجديدان' ),
					'body'  => array(
						'en' => 'A soft pastel bouquet in a blue or pink box, New Baby Arrival, 599 MAD. Add a teddy bear, from 449 MAD.',
						'fr' => 'Un bouquet pastel dans une boîte bleue ou rose, New Baby Arrival, 599 MAD. Ajoutez un ours en peluche, à partir de 449 MAD.',
						'ar' => 'باقة بألوان هادئة في علبة زرقاء أو وردية، New Baby Arrival بـ599 درهمًا. وأضيفوا دبدوبًا ابتداءً من 449 درهمًا.',
					),
					'image' => 'product:welcome-a-new-life',
					'link'  => 'page:new-baby',
				),
				array(
					'title' => array( 'en' => 'A friend who is unwell', 'fr' => 'Un ami souffrant', 'ar' => 'صديق مريض' ),
					'body'  => array(
						'en' => 'Three white lilies, light and quiet, 349 MAD. For a hospital stay, a fruit basket of 2.5 kg, 399 MAD, often travels better than flowers.',
						'fr' => 'Trois lys blancs, légers et discrets, 349 MAD. Pour un séjour à l’hôpital, un panier de 2,5 kg de fruits, 399 MAD, passe souvent mieux que des fleurs.',
						'ar' => 'ثلاث زنابق بيضاء، خفيفة وهادئة، بـ349 درهمًا. وللإقامة في المستشفى، سلة فاكهة بوزن 2.5 كلغ بـ399 درهمًا كثيرًا ما تكون أنسب من الزهور.',
					),
					'image' => 'product:ethereal-elegance-with-3-white-lilies',
					'link'  => 'page:get-well',
				),
				array(
					'title' => array( 'en' => 'A client or colleague', 'fr' => 'Un client ou un collègue', 'ar' => 'عميل أو زميل' ),
					'body'  => array(
						'en' => 'Imported chocolates with almonds and cashews in a cane basket, 699 MAD. For a whole team, the Gourmet Coffee & Chocolate Basket, 1,299 MAD.',
						'fr' => 'Chocolats importés, amandes et noix de cajou dans un panier en rotin, 699 MAD. Pour toute une équipe, le Gourmet Coffee & Chocolate Basket, 1 299 MAD.',
						'ar' => 'شوكولاتة مستوردة مع اللوز والكاجو في سلة من القصب بـ699 درهمًا. ولفريق كامل، سلة Gourmet Coffee & Chocolate بـ1299 درهمًا.',
					),
					'image' => 'product:premium-chocolate-nut-basket',
					'link'  => 'page:corporate',
				),
				array(
					'title' => array( 'en' => 'A family in mourning', 'fr' => 'Une famille en deuil', 'ar' => 'عائلة في حداد' ),
					'body'  => array(
						'en' => 'White lilies, white roses and eucalyptus, 799 MAD. Or creamy white roses and chrysanthemums in a black box, 559 MAD.',
						'fr' => 'Lys blancs, roses blanches et eucalyptus, 799 MAD. Ou des roses crème et des chrysanthèmes dans une boîte noire, 559 MAD.',
						'ar' => 'زنابق بيضاء وورود بيضاء وأوكالبتوس بـ799 درهمًا. أو ورود بلون الكريم وأقحوان في علبة سوداء بـ559 درهمًا.',
					),
					'image' => 'product:with-all-our-sympathy-lily-arrangement',
					'link'  => 'page:sympathy',
				),
				array(
					'title' => array( 'en' => 'A child', 'fr' => 'Un enfant', 'ar' => 'طفل' ),
					'body'  => array(
						'en' => 'A teddy bear with a freshly made cake, 799 MAD. Or a 60 cm Stitch plush, 999 MAD, for the one who has everything.',
						'fr' => 'Un ours en peluche avec un gâteau frais, 799 MAD. Ou une peluche Stitch de 60 cm, 999 MAD, pour celui qui a déjà tout.',
						'ar' => 'دبدوب مع كعكة طازجة بـ799 درهمًا. أو دمية Stitch بطول 60 سم بـ999 درهمًا، لمن يملك كل شيء.',
					),
					'image' => 'product:teddy-bear-cake-combo-sweet-surprise',
					'link'  => 'product:teddy-bear-cake-combo-sweet-surprise',
				),
				array(
					'title' => array( 'en' => 'A new home or office', 'fr' => 'Une nouvelle maison ou un bureau', 'ar' => 'بيت جديد أو مكتب' ),
					'body'  => array(
						'en' => 'Something green that stays: an indoor palm, 499 MAD, or a Kentia palm, 699 MAD. Both easy to care for.',
						'fr' => 'Du vert qui reste : un palmier d’intérieur, 499 MAD, ou un Kentia, 699 MAD. Faciles à entretenir l’un comme l’autre.',
						'ar' => 'خضرة تبقى: نخلة داخلية بـ499 درهمًا، أو نخلة كنتيا بـ699 درهمًا. وكلتاهما سهلة العناية.',
					),
					'image' => 'product:plante-de-palmier',
					'link'  => 'cat:plants-greenery',
				),
			),
		),

		// By budget: overview.
		array(
			'type'    => 'table',
			'id'      => 'by-budget',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 02 — By budget',
				'fr' => 'N° 02 — Par budget',
				'ar' => 'رقم 02 — حسب الميزانية',
			),
			'title'   => array(
				'en' => 'What your budget {buys}',
				'fr' => 'Ce que votre budget {permet}',
				'ar' => 'ماذا {تشتري} ميزانيتكم',
			),
			'lead'    => array(
				'en' => 'Catalogue prices in Moroccan dirhams, taxes included. Delivery in Marrakech is 30 to 80 MAD depending on the area, and free from 600 MAD.',
				'fr' => 'Prix du catalogue en dirhams marocains, taxes comprises. La livraison à Marrakech coûte de 30 à 80 MAD selon le quartier, et elle est offerte dès 600 MAD.',
				'ar' => 'أسعار الكتالوج بالدرهم المغربي، شاملة الضرائب. التوصيل داخل مراكش من 30 إلى 80 درهمًا حسب الحي، ومجاني ابتداءً من 600 درهم.',
			),
			'head'    => array(
				array( 'en' => 'Budget', 'fr' => 'Budget', 'ar' => 'الميزانية' ),
				array( 'en' => 'What it buys', 'fr' => 'Ce qu’il permet', 'ar' => 'ماذا تشتري' ),
				array( 'en' => 'From our shop', 'fr' => 'Dans notre boutique', 'ar' => 'من متجرنا' ),
			),
			'rows'    => array(
				array(
					array( 'en' => 'Under 300 MAD', 'fr' => 'Moins de 300 MAD', 'ar' => 'أقل من 300 درهم' ),
					array( 'en' => 'A small attention, or something to add to flowers', 'fr' => 'Une petite attention, ou de quoi accompagner des fleurs', 'ar' => 'لفتة صغيرة، أو ما يُضاف إلى الزهور' ),
					array( 'en' => 'Ferrero 8 pieces, 99 · Ferrero Rocher 16 pieces, 180 · Lindt Lindor milk 200 g, 280 · 12 deep red roses, 299 · Chocolate heart, from 299', 'fr' => 'Ferrero 8 pièces, 99 · Ferrero Rocher 16 pièces, 180 · Lindt Lindor lait 200 g, 280 · 12 roses rouge profond, 299 · Cœur en chocolat, dès 299', 'ar' => 'فيريرو 8 قطع، 99 · فيريرو روشيه 16 قطعة، 180 · ليندت ليندور بالحليب 200 غ، 280 · 12 وردة حمراء داكنة، 299 · قلب الشوكولاتة، من 299' ),
				),
				array(
					array( 'en' => '300 – 500 MAD', 'fr' => '300 – 500 MAD', 'ar' => '300 – 500 درهم' ),
					array( 'en' => 'A real bouquet, or roses with chocolates', 'fr' => 'Un vrai bouquet, ou des roses avec des chocolats', 'ar' => 'باقة حقيقية، أو ورود مع شوكولاتة' ),
					array( 'en' => '3 white lilies, 349 · Single rose with Ferrero, 349 · 20 pink roses, 380 · 13 pink roses in vase, 399 · 12 red roses and chocolates, 449 · 25 red roses, 499', 'fr' => '3 lys blancs, 349 · Une rose et ses Ferrero, 349 · 20 roses roses, 380 · 13 roses roses en vase, 399 · 12 roses rouges et chocolats, 449 · 25 roses rouges, 499', 'ar' => '3 زنابق بيضاء، 349 · وردة واحدة مع فيريرو، 349 · 20 وردة وردية، 380 · 13 وردة وردية في مزهرية، 399 · 12 وردة حمراء مع شوكولاتة، 449 · 25 وردة حمراء، 499' ),
				),
				array(
					array( 'en' => '500 – 800 MAD', 'fr' => '500 – 800 MAD', 'ar' => '500 – 800 درهم' ),
					array( 'en' => 'A box, a vase or a gift set', 'fr' => 'Une boîte, un vase ou un coffret', 'ar' => 'علبة أو مزهرية أو مجموعة هدايا' ),
					array( 'en' => 'Valentine Elegance, 559 · 18 red roses in a box with Ferrero, 599 · Satin blush roses, 600 · Choco Bloom, 649 · 35 pink roses, 699 · Serenity and Bliss, 799', 'fr' => 'Valentine Elegance, 559 · 18 roses rouges en boîte avec Ferrero, 599 · Roses en satin blush, 600 · Choco Bloom, 649 · 35 roses roses, 699 · Serenity and Bliss, 799', 'ar' => 'Valentine Elegance، 559 · 18 وردة حمراء في علبة مع فيريرو، 599 · ورود ساتان وردية، 600 · Choco Bloom، 649 · 35 وردة وردية، 699 · Serenity and Bliss، 799' ),
				),
				array(
					array( 'en' => '800 – 1,200 MAD', 'fr' => '800 – 1 200 MAD', 'ar' => '800 – 1200 درهم' ),
					array( 'en' => 'A statement: hearts, initials, flowers with cake', 'fr' => 'Un geste marquant : cœurs, initiales, fleurs et gâteau', 'ar' => 'هدية لافتة: قلوب، وحروف، وزهور مع كعكة' ),
					array( 'en' => 'Luxury Heart Box, 899 · Heart of Roses & Chocolate, 899 · Flower Delights, 999 · 12 red roses with 1 kg chocolate cake, 999 · Roses box with numbers, 1,199', 'fr' => 'Luxury Heart Box, 899 · Cœur de roses et chocolats, 899 · Flower Delights, 999 · 12 roses rouges et gâteau au chocolat de 1 kg, 999 · Boîte de roses en chiffres, 1 199', 'ar' => 'Luxury Heart Box، 899 · قلب الورود والشوكولاتة، 899 · Flower Delights، 999 · 12 وردة حمراء مع كعكة شوكولاتة 1 كلغ، 999 · علبة ورود على شكل أرقام، 1199' ),
				),
				array(
					array( 'en' => 'Over 1,200 MAD', 'fr' => 'Plus de 1 200 MAD', 'ar' => 'أكثر من 1200 درهم' ),
					array( 'en' => 'The grand gesture', 'fr' => 'Le grand geste', 'ar' => 'الهدية الكبرى' ),
					array( 'en' => 'Gourmet coffee & chocolate basket, 1,299 · 100 roses in a basket, 1,399 · Sweet Moments basket, 1,399 · Giant red teddy bear 140 cm, 1,999 · I Love You Trio Luxury Box, 2,199', 'fr' => 'Panier café & chocolats gourmet, 1 299 · 100 roses en panier, 1 399 · Panier Sweet Moments, 1 399 · Ours géant rouge de 140 cm, 1 999 · I Love You Trio Luxury Box, 2 199', 'ar' => 'سلة القهوة والشوكولاتة الفاخرة، 1299 · 100 وردة في سلة، 1399 · سلة Sweet Moments، 1399 · دبدوب أحمر عملاق 140 سم، 1999 · I Love You Trio Luxury Box، 2199' ),
				),
			),
			'note'    => array(
				'en' => 'Prices in MAD as listed in the shop. Products with sizes show their smallest size; the product page shows the others.',
				'fr' => 'Prix en MAD tels qu’affichés en boutique. Pour les produits en plusieurs tailles, le prix indiqué est celui de la plus petite ; la fiche produit montre les autres.',
				'ar' => 'الأسعار بالدرهم كما تظهر في المتجر. للمنتجات المتعددة المقاسات يُذكر سعر أصغر مقاس، وتعرض صفحة المنتج المقاسات الأخرى.',
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'under-400',
			'tone'    => 'paper',
			'layout'  => 'grid',
			'source'  => array(
				'slugs' => array(
					'12-stem-deep-red-roses-bouquet-timeless-elegance',
					'ethereal-elegance-with-3-white-lilies',
					'single-rose-with-ferrero-elegant-sweet',
					'prefer-to-be-pink-bouquet',
					'12-pink-roses-in-vase',
					'eternity-love',
					'chrysanthemum-bouquet',
					'chocolate-heart',
				),
			),
			'limit'   => 8,
			'eyebrow' => array(
				'en' => 'Under 400 MAD',
				'fr' => 'Moins de 400 MAD',
				'ar' => 'أقل من 400 درهم',
			),
			'title'   => array(
				'en' => 'Small budget, real {flowers}',
				'fr' => 'Petit budget, vraies {fleurs}',
				'ar' => 'ميزانية صغيرة وزهور {حقيقية}',
			),
			'lead'    => array(
				'en' => 'Twelve deep red roses at 299 MAD, three white lilies at 349 MAD, twenty pink roses hand-tied at 380 MAD. Prepared with the same care as the largest basket.',
				'fr' => 'Douze roses rouge profond à 299 MAD, trois lys blancs à 349 MAD, vingt roses roses nouées à la main à 380 MAD. Préparés avec le même soin que le plus grand panier.',
				'ar' => 'اثنتا عشرة وردة حمراء داكنة بـ299 درهمًا، وثلاث زنابق بيضاء بـ349 درهمًا، وعشرون وردة وردية منسّقة باليد بـ380 درهمًا. تُحضَّر بالعناية نفسها التي تُحضَّر بها أكبر سلة.',
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'from-400-to-800',
			'tone'    => 'ivory',
			'layout'  => 'carousel',
			'source'  => array(
				'slugs' => array(
					'pink-lush',
					'24-red-roses-bouquet-with-black-wrapping',
					'bouquet-of-25-red-roses',
					'valentine-elegance-in-red-roses-teddy',
					'classic-red-roses-in-white-box',
					'roses-and-lilies-vase',
					'satin-blush-roses',
					'chocobloom-bouquet',
					'cherishdearly35pinkyroses',
					'golden-bloom-delight',
				),
			),
			'limit'   => 10,
			'eyebrow' => array(
				'en' => '400 to 700 MAD',
				'fr' => 'De 400 à 700 MAD',
				'ar' => 'من 400 إلى 700 درهم',
			),
			'title'   => array(
				'en' => 'Where most gifts {land}',
				'fr' => 'Là où tombent la plupart des {cadeaux}',
				'ar' => 'حيث تقع معظم {الهدايا}',
			),
			'lead'    => array(
				'en' => '24 red roses in black paper for 499 MAD, 35 full pink roses for 699 MAD, 20 handmade satin roses that never fade for 600 MAD.',
				'fr' => '24 roses rouges dans un papier noir pour 499 MAD, 35 roses roses bien ouvertes pour 699 MAD, 20 roses en satin faites main qui ne fanent jamais pour 600 MAD.',
				'ar' => '24 وردة حمراء في ورق أسود بـ499 درهمًا، و35 وردة وردية متفتحة بـ699 درهمًا، و20 وردة ساتان مصنوعة يدويًا لا تذبل بـ600 درهم.',
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'from-700-to-1000',
			'tone'    => 'paper',
			'layout'  => 'grid',
			'source'  => array(
				'slugs' => array(
					'heart-box-passion',
					'serenity-and-bliss',
					'red-roses-raffaello-chocolate-heart-box',
					'luxury-heart-box',
					'heart-of-roses-chocolate-delight',
					'flower-delights',
					'hues-of-love-heart-shape-roses-box-with-chocolates-teddy',
					'12-red-roses-with-1kg-chocolate-cake',
				),
			),
			'limit'   => 8,
			'eyebrow' => array(
				'en' => '700 to 1,000 MAD',
				'fr' => 'De 700 à 1 000 MAD',
				'ar' => 'من 700 إلى 1000 درهم',
			),
			'title'   => array(
				'en' => 'Hearts, vases and {cake}',
				'fr' => 'Cœurs, vases et {gâteau}',
				'ar' => 'قلوب ومزهريات {وكعك}',
			),
			'lead'    => array(
				'en' => 'Heart boxes shared between roses and chocolates, 35 red and white roses with Lindt and a teddy bear, twelve red roses with a 1 kg chocolate cake.',
				'fr' => 'Des boîtes en cœur partagées entre roses et chocolats, 35 roses rouges et blanches avec des Lindt et un ourson, douze roses rouges avec un gâteau au chocolat de 1 kg.',
				'ar' => 'علب قلوب تتقاسمها الورود والشوكولاتة، و35 وردة حمراء وبيضاء مع ليندت ودبدوب، واثنتا عشرة وردة حمراء مع كعكة شوكولاتة وزنها 1 كلغ.',
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'grand-gestures',
			'tone'    => 'ivory',
			'layout'  => 'editorial',
			'source'  => array(
				'slugs' => array(
					'multicolored-100-roses-in-basket',
					'white-and-red-roses-box-with-numbers',
					'sweetmomentsgiftbasket',
					'gourmet-coffee-chocolate-basket',
					'i-love-you-trio-luxury-box',
				),
			),
			'limit'   => 5,
			'eyebrow' => array(
				'en' => 'Over 1,000 MAD',
				'fr' => 'Plus de 1 000 MAD',
				'ar' => 'أكثر من 1000 درهم',
			),
			'title'   => array(
				'en' => 'The grand {gesture}',
				'fr' => 'Le grand {geste}',
				'ar' => 'الهدية {الكبرى}',
			),
			'lead'    => array(
				'en' => 'A hundred roses in five colours in a wicker basket, 1,399 MAD. Roses shaped into a date or initials, 1,199 MAD. The I Love You Trio Luxury Box, in the colours you choose, 2,199 MAD.',
				'fr' => 'Cent roses de cinq couleurs dans un panier en osier, 1 399 MAD. Des roses formant une date ou des initiales, 1 199 MAD. L’I Love You Trio Luxury Box, dans les couleurs de votre choix, 2 199 MAD.',
				'ar' => 'مئة وردة بخمسة ألوان في سلة من الخوص بـ1399 درهمًا. وورود تُشكّل تاريخًا أو حروفًا بـ1199 درهمًا. وعلبة I Love You Trio Luxury بالألوان التي تختارونها بـ2199 درهمًا.',
			),
		),

		// By occasion.
		array(
			'type'    => 'occasions',
			'id'      => 'by-occasion',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 03 — By occasion',
				'fr' => 'N° 03 — Par occasion',
				'ar' => 'رقم 03 — حسب المناسبة',
			),
			'title'   => array(
				'en' => 'What is the {day}?',
				'fr' => 'Quel est le {jour} ?',
				'ar' => 'ما {المناسبة}؟',
			),
			'lead'    => array(
				'en' => 'Each occasion has its own page, with the flowers that suit it, what to write and when to order.',
				'fr' => 'Chaque occasion a sa page, avec les fleurs qui lui conviennent, quoi écrire et quand commander.',
				'ar' => 'لكل مناسبة صفحتها، فيها الزهور التي تناسبها، وما يُكتب، ومتى يُطلب.',
			),
			'items'   => array(
				array(
					'title' => array( 'en' => 'Birthday', 'fr' => 'Anniversaire', 'ar' => 'عيد ميلاد' ),
					'image' => 'product:chocolate-crunch-delight-cake',
					'link'  => 'page:birthday',
				),
				array(
					'title' => array( 'en' => 'Love', 'fr' => 'Amour', 'ar' => 'الحب' ),
					'image' => 'product:luxury-heart-box',
					'link'  => 'page:love',
				),
				array(
					'title' => array( 'en' => 'Anniversary', 'fr' => 'Anniversaire de couple', 'ar' => 'ذكرى سنوية' ),
					'image' => 'product:white-and-red-roses-box-with-numbers',
					'link'  => 'page:anniversary',
				),
				array(
					'title' => array( 'en' => 'New baby', 'fr' => 'Naissance', 'ar' => 'مولود جديد' ),
					'image' => 'product:welcome-a-new-life',
					'link'  => 'page:new-baby',
				),
				array(
					'title' => array( 'en' => 'Get well', 'fr' => 'Prompt rétablissement', 'ar' => 'تمنيات بالشفاء' ),
					'image' => 'product:traditional-fruit-basket-a-fresh-thoughtful-gift',
					'link'  => 'page:get-well',
				),
				array(
					'title' => array( 'en' => 'Sympathy', 'fr' => 'Condoléances', 'ar' => 'التعزية' ),
					'image' => 'product:elegant-whisper-box',
					'link'  => 'page:sympathy',
				),
				array(
					'title' => array( 'en' => 'Thank you', 'fr' => 'Merci', 'ar' => 'شكرًا' ),
					'image' => 'product:12-pink-roses-in-vase',
					'link'  => 'page:thank-you',
				),
				array(
					'title' => array( 'en' => 'Congratulations', 'fr' => 'Félicitations', 'ar' => 'تهانينا' ),
					'image' => 'product:golden-bloom-delight',
					'link'  => 'page:congratulations',
				),
				array(
					'title' => array( 'en' => 'Mother’s Day', 'fr' => 'Fête des mères', 'ar' => 'عيد الأم' ),
					'image' => 'product:serenity-and-bliss',
					'link'  => 'page:mothers-day',
				),
				array(
					'title' => array( 'en' => 'Valentine’s Day', 'fr' => 'Saint-Valentin', 'ar' => 'عيد الحب' ),
					'image' => 'product:24-red-roses-bouquet-with-black-wrapping',
					'link'  => 'page:valentines-day',
				),
				array(
					'title' => array( 'en' => 'Ramadan & Eid', 'fr' => 'Ramadan & Aïd', 'ar' => 'رمضان والعيد' ),
					'image' => 'product:healthy-drynuts-fruits',
					'link'  => 'page:ramadan-eid',
				),
				array(
					'title' => array( 'en' => 'Graduation', 'fr' => 'Remise de diplôme', 'ar' => 'التخرّج' ),
					'image' => 'product:multicolored-100-roses-in-basket',
					'link'  => 'page:graduation',
				),
			),
		),

		array(
			'type'    => 'split',
			'id'      => 'little-extras',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 04 — Little extras',
				'fr' => 'N° 04 — Petites attentions',
				'ar' => 'رقم 04 — إضافات صغيرة',
			),
			'title'   => array(
				'en' => 'Something {beside} the flowers',
				'fr' => 'Quelque chose à {côté} des fleurs',
				'ar' => 'شيء {بجانب} الزهور',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Add them to any bouquet in the cart; they travel with it and arrive in the same hands.</p>
<ul>
<li><strong>Ferrero, 8 pieces</strong>: 99 MAD</li>
<li><strong>Ferrero Rocher, 16 pieces</strong>: 180 MAD</li>
<li><strong>Lindt Lindor milk chocolate, 200 g</strong>: 280 MAD</li>
<li><strong>Lindt Lindor milk, dark and white, 200 g</strong>: 299 MAD</li>
<li><strong>A rich chocolate cake</strong>: 449 MAD</li>
<li><strong>A big teddy bear</strong>: from 449 MAD (30 cm) to 1,799 MAD (120 cm)</li>
</ul>
HTML
				,
				'fr' => <<<'HTML'
<p>Ajoutez-les à n’importe quel bouquet dans le panier : elles voyagent avec lui et arrivent dans les mêmes mains.</p>
<ul>
<li><strong>Ferrero, 8 pièces</strong> : 99 MAD</li>
<li><strong>Ferrero Rocher, 16 pièces</strong> : 180 MAD</li>
<li><strong>Lindt Lindor chocolat au lait, 200 g</strong> : 280 MAD</li>
<li><strong>Lindt Lindor lait, noir et blanc, 200 g</strong> : 299 MAD</li>
<li><strong>Un gâteau au chocolat fondant</strong> : 449 MAD</li>
<li><strong>Un grand ours en peluche</strong> : de 449 MAD (30 cm) à 1 799 MAD (120 cm)</li>
</ul>
HTML
				,
				'ar' => <<<'HTML'
<p>أضيفوها إلى أي باقة في السلة، فتسافر معها وتصل إلى اليدين نفسيهما.</p>
<ul>
<li><strong>فيريرو، 8 قطع</strong>: 99 درهمًا</li>
<li><strong>فيريرو روشيه، 16 قطعة</strong>: 180 درهمًا</li>
<li><strong>ليندت ليندور بالحليب، 200 غ</strong>: 280 درهمًا</li>
<li><strong>ليندت ليندور بالحليب والداكنة والبيضاء، 200 غ</strong>: 299 درهمًا</li>
<li><strong>كعكة شوكولاتة غنية</strong>: 449 درهمًا</li>
<li><strong>دبدوب كبير</strong>: من 449 درهمًا (30 سم) إلى 1799 درهمًا (120 سم)</li>
</ul>
HTML
				,
			),
			'image'   => 'product:ferrero-rocher-chocolates-16-pieces',
			'cta'     => array(
				array(
					'label' => array( 'en' => 'All little extras', 'fr' => 'Toutes les petites attentions', 'ar' => 'كل الإضافات الصغيرة' ),
					'link'  => 'cat:add-to-gifts',
				),
			),
		),

		array(
			'type'    => 'split',
			'id'      => 'the-card',
			'flip'    => true,
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 05 — The card',
				'fr' => 'N° 05 — La carte',
				'ar' => 'رقم 05 — البطاقة',
			),
			'title'   => array(
				'en' => 'A few words, in {ink}',
				'fr' => 'Quelques mots, à l’{encre}',
				'ar' => 'كلمات قليلة {بالحبر}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>The card is free with every order and we write it by hand. Short is better than long; a detail only the two of you know is better than anything general. If you are stuck, these are a start:</p>
<ul>
<li><em>For a birthday:</em> “Another year, and you still make every room brighter. Happy birthday.”</li>
<li><em>For a new baby:</em> “Welcome to the world, little one. We cannot wait to meet you.”</li>
<li><em>To get well:</em> “No need to answer. Just rest, and know we are thinking of you.”</li>
<li><em>In sympathy:</em> “With you in your sorrow, and in the memory of all the good days.”</li>
<li><em>To say thank you:</em> “You did more than you know. Thank you.”</li>
</ul>
HTML
				,
				'fr' => <<<'HTML'
<p>La carte est offerte avec chaque commande et nous l’écrivons à la main. Court vaut mieux que long ; un détail que vous seuls connaissez vaut mieux que n’importe quelle formule. Si l’inspiration manque, voici de quoi commencer :</p>
<ul>
<li><em>Pour un anniversaire :</em> « Une année de plus, et tu illumines toujours chaque pièce. Joyeux anniversaire. »</li>
<li><em>Pour une naissance :</em> « Bienvenue au monde, petit trésor. Nous avons hâte de te rencontrer. »</li>
<li><em>Pour un prompt rétablissement :</em> « Pas besoin de répondre. Repose-toi, et sache que nous pensons à toi. »</li>
<li><em>Pour des condoléances :</em> « Avec vous dans votre peine, et dans le souvenir de tous les beaux jours. »</li>
<li><em>Pour remercier :</em> « Tu as fait plus que tu ne le crois. Merci. »</li>
</ul>
HTML
				,
				'ar' => <<<'HTML'
<p>البطاقة مجانية مع كل طلب، ونكتبها باليد. القصير أفضل من الطويل، وتفصيل لا يعرفه سواكما أفضل من أي عبارة عامة. وإن احترتم، فهذه بداية:</p>
<ul>
<li><em>لعيد ميلاد:</em> «عام آخر، وما زلتِ تملئين كل مكان نورًا. عيد ميلاد سعيد.»</li>
<li><em>لمولود جديد:</em> «أهلًا بك في الدنيا يا صغيري. ننتظر لقاءك بشوق.»</li>
<li><em>للتمني بالشفاء:</em> «لا داعي للرد. استرح فقط، واعلم أننا نفكر فيك.»</li>
<li><em>للتعزية:</em> «معكم في مصابكم، وفي ذكرى كل الأيام الجميلة.»</li>
<li><em>للشكر:</em> «فعلتَ أكثر مما تظن. شكرًا لك.»</li>
</ul>
HTML
				,
			),
			'image'   => 'product:single-rose-with-ferrero-elegant-sweet',
		),

		array(
			'type'    => 'faq',
			'id'      => 'questions',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 06 — Questions',
				'fr' => 'N° 06 — Questions',
				'ar' => 'رقم 06 — أسئلة',
			),
			'title'   => array(
				'en' => 'Still {hesitating}?',
				'fr' => 'Vous {hésitez} encore ?',
				'ar' => 'ما زلتم {مترددين}؟',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'Fresh roses or satin roses?',
						'fr' => 'Roses fraîches ou roses en satin ?',
						'ar' => 'ورود طبيعية أم ورود ساتان؟',
					),
					'a' => array(
						'en' => 'Fresh roses for the scent and the moment. Satin or preserved roses when the recipient is travelling, lives somewhere very hot, or when you want the gift to stay on a shelf for months.',
						'fr' => 'Des roses fraîches pour le parfum et l’instant. Des roses en satin ou éternelles quand le destinataire voyage, vit dans un endroit très chaud, ou quand vous voulez que le cadeau reste des mois sur une étagère.',
						'ar' => 'الورود الطبيعية للعطر وللّحظة. وورود الساتان أو الورود المحفوظة حين يكون المستلم مسافرًا، أو يسكن مكانًا شديد الحرارة، أو حين تريدون أن تبقى الهدية على الرف شهورًا.',
					),
				),
				array(
					'q' => array(
						'en' => 'How many roses should I send?',
						'fr' => 'Combien de roses offrir ?',
						'ar' => 'كم وردة أُرسل؟',
					),
					'a' => array(
						'en' => 'There is no rule. A single rose says a lot on its own. Twelve is the classic declaration, twenty-four or more says it out loud, and a hundred is for the day you want nobody to forget.',
						'fr' => 'Il n’y a pas de règle. Une seule rose en dit déjà beaucoup. Douze, c’est la déclaration classique ; vingt-quatre ou plus, on le dit à voix haute ; et cent, c’est pour le jour que personne ne doit oublier.',
						'ar' => 'لا قاعدة لذلك. وردة واحدة تقول الكثير وحدها. واثنتا عشرة هي البوح التقليدي، وأربع وعشرون أو أكثر تقولها بصوت عالٍ، أما المئة فليوم لا يُراد لأحد أن ينساه.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I see what you would suggest for my budget?',
						'fr' => 'Pouvez-vous me conseiller selon mon budget ?',
						'ar' => 'هل تقترحون عليّ شيئًا حسب ميزانيتي؟',
					),
					'a' => array(
						'en' => 'Yes. Write to us on WhatsApp with the budget, the occasion and a few words about the person, and a florist will suggest two or three pieces from the shop.',
						'fr' => 'Oui. Écrivez-nous sur WhatsApp avec le budget, l’occasion et quelques mots sur la personne : un fleuriste vous proposera deux ou trois pièces de la boutique.',
						'ar' => 'نعم. راسلونا على واتساب بالميزانية والمناسبة وبضع كلمات عن الشخص، فيقترح عليكم منسّق زهور قطعتين أو ثلاثًا من المتجر.',
					),
				),
				array(
					'q' => array(
						'en' => 'Is delivery included in the prices?',
						'fr' => 'La livraison est-elle comprise dans les prix ?',
						'ar' => 'هل التوصيل مشمول في الأسعار؟',
					),
					'a' => array(
						'en' => 'No. In Marrakech it is 30 to 80 MAD depending on the area, and free from 600 MAD. To other cities, 90 to 150 MAD by courier. The exact amount is shown at checkout before you pay.',
						'fr' => 'Non. À Marrakech, elle coûte de 30 à 80 MAD selon le quartier, et elle est offerte dès 600 MAD. Vers les autres villes, de 90 à 150 MAD par transporteur. Le montant exact s’affiche avant le paiement.',
						'ar' => 'لا. في مراكش من 30 إلى 80 درهمًا حسب الحي، ومجاني ابتداءً من 600 درهم. وإلى المدن الأخرى من 90 إلى 150 درهمًا عبر شركة النقل. ويظهر المبلغ الدقيق قبل الدفع.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I send a gift without flowers?',
						'fr' => 'Puis-je offrir un cadeau sans fleurs ?',
						'ar' => 'هل يمكنني إرسال هدية دون زهور؟',
					),
					'a' => array(
						'en' => 'Yes: gift baskets, chocolates, perfumes, plants and teddy bears can all be sent on their own, with the same handwritten card.',
						'fr' => 'Oui : paniers garnis, chocolats, parfums, plantes et ours en peluche peuvent partir seuls, avec la même carte écrite à la main.',
						'ar' => 'نعم: سلال الهدايا والشوكولاتة والعطور والنباتات والدببة يمكن إرسالها وحدها، مع البطاقة نفسها المكتوبة باليد.',
					),
				),
			),
		),

		array(
			'type'  => 'cta',
			'tone'  => 'ink',
			'title' => array(
				'en' => 'Found it? It can be there {today}',
				'fr' => 'Trouvé ? Ce peut être livré {aujourd’hui}',
				'ar' => 'وجدتموها؟ يمكن أن تصل {اليوم}',
			),
			'body'  => array(
				'en' => '<p>Order before 15:00 for delivery today in Marrakech, with your card written by hand.</p>',
				'fr' => '<p>Commandez avant 15 h pour une livraison aujourd’hui à Marrakech, avec votre carte écrite à la main.</p>',
				'ar' => '<p>اطلبوا قبل الساعة 15:00 للتوصيل اليوم في مراكش، مع بطاقتكم مكتوبة باليد.</p>',
			),
			'image' => 'product:cherishdearly35pinkyroses',
			'cta'   => array(
				array(
					'label' => array( 'en' => 'Delivered today', 'fr' => 'Livré aujourd’hui', 'ar' => 'توصيل اليوم' ),
					'link'  => 'cat:same-day-delivery',
				),
				array(
					'label' => array( 'en' => 'All flowers & gifts', 'fr' => 'Toutes les fleurs & cadeaux', 'ar' => 'كل الزهور والهدايا' ),
					'link'  => 'wc:shop',
				),
			),
		),
	),
);
