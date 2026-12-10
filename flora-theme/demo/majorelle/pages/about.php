<?php
/**
 * Majorelle demo page: About us.
 *
 * Only facts the shop states: made to order on the day, card written by
 * hand, delivery 10:00–21:00 in Marrakech, same day before 15:00, next day
 * by courier elsewhere, replacement or refund on a photo within 24 hours.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'about',
	'title'    => array(
		'en' => 'About us',
		'fr' => 'À propos',
		'ar' => 'من نحن',
	),
	'slug'     => array(
		'en' => 'about',
		'fr' => 'a-propos',
		'ar' => 'من-نحن',
	),
	'excerpt'  => array(
		'en' => 'Kech Flora is a florist in Marrakech. We prepare roses, flower boxes and gift baskets to order and take them to the door ourselves, every day.',
		'fr' => 'Kech Flora est un fleuriste de Marrakech. Nous préparons roses, fleurs en boîte et paniers cadeaux à la commande et les portons nous-mêmes jusqu’à la porte, tous les jours.',
		'ar' => 'Kech Flora بائع زهور في مراكش. نُحضّر الورود والزهور في العلب وسلال الهدايا حسب الطلب، ونحملها بأنفسنا إلى الباب كل يوم.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'About Kech Flora, florist in Marrakech',
			'fr' => 'À propos de Kech Flora, fleuriste à Marrakech',
			'ar' => 'عن Kech Flora، بائع زهور في مراكش',
		),
		'desc'  => array(
			'en' => 'Kech Flora prepares bouquets, flower boxes and gift baskets to order in Marrakech and delivers them by hand every day, with a card written by hand.',
			'fr' => 'Kech Flora prépare bouquets, fleurs en boîte et paniers cadeaux à la commande à Marrakech et les livre en main propre chaque jour, carte écrite à la main.',
			'ar' => 'تُحضّر Kech Flora الباقات والزهور في العلب وسلال الهدايا حسب الطلب في مراكش، وتسلّمها يدًا بيد كل يوم مع بطاقة مكتوبة باليد.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'stage',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'About us',
				'fr' => 'À propos',
				'ar' => 'من نحن',
			),
			'title'   => array(
				'en' => 'A florist, a workbench and the streets of {Marrakech}',
				'fr' => 'Un fleuriste, un établi et les rues de {Marrakech}',
				'ar' => 'منسّق زهور وطاولة عمل وشوارع {مراكش}',
			),
			'lead'    => array(
				'en' => 'We prepare roses, flower boxes and gift baskets to order, on the day they leave, and take them to the door ourselves. Every day of the week, from 10:00 to 21:00.',
				'fr' => 'Nous préparons roses, fleurs en boîte et paniers cadeaux à la commande, le jour même de leur départ, et nous les portons nous-mêmes jusqu’à la porte. Tous les jours de la semaine, de 10 h à 21 h.',
				'ar' => 'نُحضّر الورود والزهور في العلب وسلال الهدايا حسب الطلب، في يوم خروجها، ونحملها بأنفسنا إلى الباب. كل أيام الأسبوع، من 10:00 إلى 21:00.',
			),
			'image'   => 'product:cherishdearly35pinkyroses',
			'cta'     => array(
				array(
					'label' => array( 'en' => 'See the flowers', 'fr' => 'Voir les fleurs', 'ar' => 'شاهدوا الزهور' ),
					'link'  => 'wc:shop',
				),
			),
		),

		array(
			'type'    => 'prose',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 01 — Who we are',
				'fr' => 'N° 01 — Qui nous sommes',
				'ar' => 'رقم 01 — من نحن',
			),
			'title'   => array(
				'en' => 'Flowers are a {message}',
				'fr' => 'Les fleurs sont un {message}',
				'ar' => 'الزهور {رسالة}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Most of the flowers we prepare are not for the person who orders them. They are for a mother in Daoudiate on her birthday, for a new baby in a clinic in Guéliz, for a friend who has just moved into a riad near Bab Doukkala, for a colleague whose father has died. The person who orders is often far away: in Casablanca, in Paris, in Montreal. The flowers go where they cannot.</p>
<p>That is how we think about our work. A bouquet has to say the right thing, arrive at the right door, at the right time, and look on arrival the way it looked when it left the workbench. Everything we do is built around those four things.</p>
<p>So the bouquet is prepared on the day it is delivered, never the night before. The card is written by hand, in ink, with the words you chose. The driver calls before arriving, and in the medina walks the last metres from the nearest gate. And if, despite all this, something is not right, a photo sent within 24 hours is enough for us to replace the flowers or refund you.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>La plupart des fleurs que nous préparons ne sont pas pour la personne qui les commande. Elles sont pour une mère à Daoudiate le jour de son anniversaire, pour un nouveau-né dans une clinique de Guéliz, pour une amie qui vient de s’installer dans un riad près de Bab Doukkala, pour un collègue qui vient de perdre son père. Celui ou celle qui commande est souvent loin : à Casablanca, à Paris, à Montréal. Les fleurs vont là où il ne peut pas aller.</p>
<p>C’est ainsi que nous voyons notre métier. Un bouquet doit dire la bonne chose, arriver à la bonne porte, au bon moment, et être à l’arrivée tel qu’il était en quittant l’établi. Tout notre travail s’organise autour de ces quatre exigences.</p>
<p>Le bouquet est donc préparé le jour de sa livraison, jamais la veille. La carte est écrite à la main, à l’encre, avec les mots que vous avez choisis. Le livreur appelle avant d’arriver et, dans la médina, fait à pied les derniers mètres depuis la porte la plus proche. Et si, malgré tout, quelque chose ne va pas, une photo envoyée dans les 24 heures suffit pour que nous remplacions les fleurs ou que nous vous remboursions.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>معظم الزهور التي نُحضّرها ليست لمن يطلبها. إنها لأمّ في الداوديات يوم عيد ميلادها، ولمولود جديد في مصحّة بجليز، ولصديقة انتقلت للتوّ إلى رياض قرب باب دكالة، ولزميل فقد والده. ومن يطلب كثيرًا ما يكون بعيدًا: في الدار البيضاء أو باريس أو مونتريال. فتذهب الزهور حيث لا يستطيع هو أن يذهب.</p>
<p>هكذا نرى عملنا. على الباقة أن تقول الشيء الصحيح، وأن تصل إلى الباب الصحيح في الوقت الصحيح، وأن تكون عند وصولها كما كانت حين غادرت طاولة العمل. وكل ما نفعله مبنيّ حول هذه الأمور الأربعة.</p>
<p>لذلك تُحضَّر الباقة في يوم توصيلها، لا في الليلة السابقة أبدًا. وتُكتب البطاقة باليد وبالحبر بالكلمات التي اخترتموها. ويتصل السائق قبل الوصول، وفي المدينة القديمة يمشي الأمتار الأخيرة من أقرب باب. وإن لم يكن شيء على ما يرام رغم ذلك كله، تكفي صورة تُرسل خلال 24 ساعة لنستبدل الزهور أو نعيد إليكم المبلغ.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 02 — Made the same day',
				'fr' => 'N° 02 — Fait le jour même',
				'ar' => 'رقم 02 — يُحضَّر في اليوم نفسه',
			),
			'title'   => array(
				'en' => 'Your order starts a {bouquet}',
				'fr' => 'Votre commande fait naître un {bouquet}',
				'ar' => 'طلبكم يبدأ {باقة}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Nothing is made in advance and left waiting. When your order comes in, a florist chooses the stems for it, trims them, lets them drink and ties the bouquet the day it goes out.</p>
<p>Boxes are filled by hand, rose by rose, so the heads sit close and level. Baskets are packed so that nothing moves on the way, whether it holds fruit, coffee or Ferrero Rocher. Each order is checked against what you asked for before it leaves.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Rien n’est préparé à l’avance pour attendre. Quand votre commande arrive, un fleuriste choisit les tiges, les recoupe, les laisse boire et noue le bouquet le jour même de son départ.</p>
<p>Les boîtes sont garnies à la main, rose après rose, pour que les têtes soient serrées et bien alignées. Les paniers sont calés pour que rien ne bouge en route, qu’ils contiennent des fruits, du café ou des Ferrero Rocher. Chaque commande est vérifiée avec ce que vous avez demandé avant de partir.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>لا شيء يُحضَّر مسبقًا ليبقى في الانتظار. حين يصل طلبكم، يختار منسّق الزهور سيقانه، ويقصّها، ويتركها ترتوي، ثم يربط الباقة في يوم خروجها.</p>
<p>تُملأ العلب باليد وردةً وردة، كي تتقارب الرؤوس وتستوي. وتُرتَّب السلال بإحكام حتى لا يتحرك شيء في الطريق، سواء حملت فاكهة أو قهوة أو فيريرو روشيه. ويُراجَع كل طلب مقارنةً بما طلبتم قبل أن يخرج.</p>
HTML
				,
			),
			'image'   => 'product:pink-and-white-roses-initial-flower-box',
			'cta'     => array(
				array(
					'label' => array( 'en' => 'How a bouquet is made', 'fr' => 'Comment naît un bouquet', 'ar' => 'كيف تُصنع الباقة' ),
					'link'  => 'page:atelier',
				),
			),
		),

		array(
			'type'    => 'features',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 03 — Our promise',
				'fr' => 'N° 03 — Notre promesse',
				'ar' => 'رقم 03 — وعدنا',
			),
			'title'   => array(
				'en' => 'Four things we {always} do',
				'fr' => 'Quatre choses que nous faisons {toujours}',
				'ar' => 'أربعة أمور نفعلها {دائمًا}',
			),
			'items'   => array(
				array(
					'icon'  => 'local_florist',
					'title' => array( 'en' => 'Prepared on the day', 'fr' => 'Préparé le jour même', 'ar' => 'يُحضَّر في يومه' ),
					'body'  => array(
						'en' => 'Your flowers are prepared on the day they are delivered.',
						'fr' => 'Vos fleurs sont préparées le jour de leur livraison.',
						'ar' => 'تُحضَّر زهوركم في يوم توصيلها.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'A card in ink, free', 'fr' => 'Une carte à l’encre, offerte', 'ar' => 'بطاقة بالحبر، مجانًا' ),
					'body'  => array(
						'en' => 'Every order carries a card written by hand, with exactly the words you sent.',
						'fr' => 'Chaque commande porte une carte écrite à la main, avec exactement vos mots.',
						'ar' => 'كل طلب يحمل بطاقة مكتوبة باليد، بكلماتكم كما أرسلتموها.',
					),
				),
				array(
					'icon'  => 'eco',
					'title' => array( 'en' => 'Equal or better', 'fr' => 'Égal ou mieux', 'ar' => 'بقيمة مساوية أو أعلى' ),
					'body'  => array(
						'en' => 'If a flower is out of season, we replace it with one of the same colour and equal or higher value.',
						'fr' => 'Si une fleur n’est pas de saison, nous la remplaçons par une fleur de même couleur et de valeur égale ou supérieure.',
						'ar' => 'إذا لم تكن زهرة في موسمها، نستبدلها بزهرة من اللون نفسه وبقيمة مساوية أو أعلى.',
					),
				),
				array(
					'icon'  => 'verified',
					'title' => array( 'en' => '24 hours, one photo', 'fr' => '24 heures, une photo', 'ar' => '24 ساعة وصورة واحدة' ),
					'body'  => array(
						'en' => 'If something is not right on arrival, send a photo within 24 hours: we replace it or refund you.',
						'fr' => 'Si quelque chose ne va pas à l’arrivée, envoyez une photo dans les 24 heures : nous remplaçons ou remboursons.',
						'ar' => 'إذا لم يكن شيء على ما يرام عند الوصول، أرسلوا صورة خلال 24 ساعة، فنستبدل أو نعيد المبلغ.',
					),
				),
			),
		),

		array(
			'type'    => 'cards',
			'tone'    => 'ivory',
			'columns' => 3,
			'eyebrow' => array(
				'en' => 'No. 04 — What we make',
				'fr' => 'N° 04 — Ce que nous faisons',
				'ar' => 'رقم 04 — ما نصنعه',
			),
			'title'   => array(
				'en' => 'Roses first, and what goes {with} them',
				'fr' => 'Les roses d’abord, et ce qui va {avec}',
				'ar' => 'الورود أولًا، وما {يرافقها}',
			),
			'lead'    => array(
				'en' => 'Roses are at the heart of what we do. Around them: lilies, chrysanthemums, plants, and the gifts people like to send with flowers.',
				'fr' => 'Les roses sont au cœur de notre travail. Autour d’elles : des lys, des chrysanthèmes, des plantes, et les cadeaux que l’on aime joindre aux fleurs.',
				'ar' => 'الورود في قلب عملنا. ومن حولها: الزنابق والأقحوان والنباتات، والهدايا التي يحب الناس إرسالها مع الزهور.',
			),
			'items'   => array(
				array(
					'title' => array( 'en' => 'Hand-tied bouquets', 'fr' => 'Bouquets noués main', 'ar' => 'باقات منسّقة باليد' ),
					'body'  => array(
						'en' => 'From 12 deep red roses to 35 full pink blooms, wrapped in paper and ribbon.',
						'fr' => 'De 12 roses rouge profond à 35 roses roses bien ouvertes, emballées de papier et de ruban.',
						'ar' => 'من 12 وردة حمراء داكنة إلى 35 وردة وردية متفتحة، ملفوفة بالورق والشريط.',
					),
					'image' => 'product:bouquet-of-25-red-roses',
					'link'  => 'cat:roses',
				),
				array(
					'title' => array( 'en' => 'Flower boxes', 'fr' => 'Fleurs en boîte', 'ar' => 'زهور في علب' ),
					'body'  => array(
						'en' => 'Roses set close in round boxes, heart boxes, and boxes shaped into initials or numbers.',
						'fr' => 'Des roses serrées dans des boîtes rondes, des boîtes en cœur, et des boîtes en forme d’initiales ou de chiffres.',
						'ar' => 'ورود متراصّة في علب مستديرة، وعلب على شكل قلب، وعلب تُشكَّل حروفًا أو أرقامًا.',
					),
					'image' => 'product:white-and-red-roses-box-with-numbers',
					'link'  => 'cat:box-flowers',
				),
				array(
					'title' => array( 'en' => 'Vases', 'fr' => 'Compositions en vase', 'ar' => 'مزهريات' ),
					'body'  => array(
						'en' => 'Ready for the table the moment they arrive: nothing to cut, nothing to find.',
						'fr' => 'Prêtes pour la table dès leur arrivée : rien à couper, rien à chercher.',
						'ar' => 'جاهزة للمائدة لحظة وصولها: لا شيء يُقصّ ولا شيء يُبحث عنه.',
					),
					'image' => 'product:roses-and-lilies-vase',
					'link'  => 'cat:vase-arrangements',
				),
				array(
					'title' => array( 'en' => 'Satin & preserved roses', 'fr' => 'Roses en satin & éternelles', 'ar' => 'ورود الساتان والورود المحفوظة' ),
					'body'  => array(
						'en' => 'Roses that need no water and keep for months.',
						'fr' => 'Des roses qui n’ont pas besoin d’eau et se gardent des mois.',
						'ar' => 'ورود لا تحتاج إلى ماء وتدوم شهورًا.',
					),
					'image' => 'product:white-preserved-rose-box',
					'link'  => 'cat:satin-rose-collection',
				),
				array(
					'title' => array( 'en' => 'Baskets & hampers', 'fr' => 'Paniers garnis', 'ar' => 'سلال الهدايا' ),
					'body'  => array(
						'en' => 'Seasonal fruit, coffee, chocolates, dried fruit and nuts, packed to travel.',
						'fr' => 'Fruits de saison, café, chocolats, fruits secs, calés pour voyager.',
						'ar' => 'فاكهة الموسم والقهوة والشوكولاتة والفواكه الجافة، مرتّبة لتتحمل الطريق.',
					),
					'image' => 'product:gourmet-coffee-chocolate-basket',
					'link'  => 'cat:gift-baskets-hampers',
				),
				array(
					'title' => array( 'en' => 'Plants', 'fr' => 'Plantes', 'ar' => 'نباتات' ),
					'body'  => array(
						'en' => 'An indoor palm or a Kentia, for a new home or an office that needs green.',
						'fr' => 'Un palmier d’intérieur ou un Kentia, pour une nouvelle maison ou un bureau qui manque de vert.',
						'ar' => 'نخلة داخلية أو نخلة كنتيا، لبيت جديد أو مكتب ينقصه الأخضر.',
					),
					'image' => 'product:plante-kentia',
					'link'  => 'cat:plants-greenery',
				),
			),
		),

		array(
			'type'    => 'split',
			'flip'    => true,
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 05 — Marrakech, and further',
				'fr' => 'N° 05 — Marrakech, et au-delà',
				'ar' => 'رقم 05 — مراكش وما بعدها',
			),
			'title'   => array(
				'en' => 'To the {gate}, and the last metres on foot',
				'fr' => 'Jusqu’à la {porte}, et les derniers mètres à pied',
				'ar' => 'حتى {الباب}، والأمتار الأخيرة مشيًا',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Our drivers deliver across Marrakech from 10:00 to 21:00: Guéliz and the Hivernage, Agdal and Targa, the Palmeraie and Route de l’Ourika. In the medina, where the derbs are too narrow for a car, they meet the recipient at the nearest gate or square.</p>
<p>Order before 15:00 and it can arrive the same day. For Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira, we send your gift the next day with a courier partner, in a cooled box.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Nos livreurs sillonnent Marrakech de 10 h à 21 h : Guéliz et l’Hivernage, Agdal et Targa, la Palmeraie et la route de l’Ourika. Dans la médina, où les derbs sont trop étroits pour une voiture, ils retrouvent le destinataire à la porte ou sur la place la plus proche.</p>
<p>Commandez avant 15 h et la livraison peut avoir lieu le jour même. Pour Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira, nous confions votre cadeau le lendemain à un transporteur partenaire, dans une boîte réfrigérée.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>يوصل سائقونا في أنحاء مراكش من 10:00 إلى 21:00: جليز والحي الشتوي، وأكدال وتاركة، والنخيل وطريق أوريكا. وفي المدينة القديمة، حيث الدروب أضيق من أن تمرّ بها سيارة، يلتقون المستلم عند أقرب باب أو ساحة.</p>
<p>اطلبوا قبل الساعة 15:00 ويمكن أن يصل الطلب في اليوم نفسه. أما الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة، فنرسل إليها هديتكم في اليوم التالي مع شريك نقل، في علبة مبرّدة.</p>
HTML
				,
			),
			'image'   => 'product:sweet-cuddly-gift-basket',
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Areas and prices', 'fr' => 'Zones et tarifs', 'ar' => 'المناطق والأسعار' ),
					'link'  => 'page:delivery',
				),
			),
		),

		array(
			'type'    => 'steps',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 06 — From far away',
				'fr' => 'N° 06 — De loin',
				'ar' => 'رقم 06 — من بعيد',
			),
			'title'   => array(
				'en' => 'When you cannot be {there}',
				'fr' => 'Quand vous ne pouvez pas y {être}',
				'ar' => 'حين لا تستطيعون {الحضور}',
			),
			'lead'    => array(
				'en' => 'Many people send flowers to Marrakech from another country: for a mother’s birthday, a new baby in the family, a friend who is unwell. This is how it works.',
				'fr' => 'Beaucoup de gens envoient des fleurs à Marrakech depuis l’étranger : pour l’anniversaire d’une mère, une naissance dans la famille, un ami souffrant. Voici comment cela se passe.',
				'ar' => 'كثيرون يرسلون الزهور إلى مراكش من بلد آخر: لعيد ميلاد أمّ، أو لمولود جديد في العائلة، أو لصديق مريض. وهكذا يجري الأمر.',
			),
			'items'   => array(
				array(
					'icon'  => 'redeem',
					'title' => array( 'en' => 'Choose, in your language', 'fr' => 'Choisissez, dans votre langue', 'ar' => 'اختاروا بلغتكم' ),
					'body'  => array(
						'en' => 'The shop is in English, French and Arabic. Prices are in dirhams; you pay online by card from any country.',
						'fr' => 'La boutique est en français, en anglais et en arabe. Les prix sont en dirhams ; vous payez en ligne par carte depuis n’importe quel pays.',
						'ar' => 'المتجر بالعربية والفرنسية والإنجليزية. الأسعار بالدرهم، وتدفعون بالبطاقة عبر الإنترنت من أي بلد.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'Write the card', 'fr' => 'Écrivez la carte', 'ar' => 'اكتبوا البطاقة' ),
					'body'  => array(
						'en' => 'In the language the recipient reads. We copy it by hand, in ink.',
						'fr' => 'Dans la langue que lit le destinataire. Nous la recopions à la main, à l’encre.',
						'ar' => 'باللغة التي يقرؤها المستلم، وننسخها باليد بالحبر.',
					),
				),
				array(
					'icon'  => 'call',
					'title' => array( 'en' => 'We call ahead', 'fr' => 'Nous appelons avant', 'ar' => 'نتصل مسبقًا' ),
					'body'  => array(
						'en' => 'Our driver calls the recipient before arriving, without spoiling a surprise.',
						'fr' => 'Notre livreur appelle le destinataire avant d’arriver, sans gâcher la surprise.',
						'ar' => 'يتصل سائقنا بالمستلم قبل الوصول، دون أن يُفسد المفاجأة.',
					),
				),
				array(
					'icon'  => 'mail',
					'title' => array( 'en' => 'You hear from us', 'fr' => 'Vous avez de nos nouvelles', 'ar' => 'يصلكم خبرنا' ),
					'body'  => array(
						'en' => 'We let you know by email once the flowers have been delivered.',
						'fr' => 'Nous vous prévenons par e-mail dès que les fleurs ont été livrées.',
						'ar' => 'نخبركم بالبريد الإلكتروني حين تُسلَّم الزهور.',
					),
				),
			),
		),

		array(
			'type'  => 'quote',
			'tone'  => 'blush',
			'text'  => array(
				'en' => 'We write exactly what you ask. If you sign with a nickname only the two of you understand, that is the name that goes on the card.',
				'fr' => 'Nous écrivons exactement ce que vous demandez. Si vous signez d’un surnom que vous seuls comprenez, c’est ce nom-là qui figurera sur la carte.',
				'ar' => 'نكتب ما تطلبونه بالضبط. وإن وقّعتم باسم دلع لا يفهمه سواكما، فذلك هو الاسم الذي يُكتب على البطاقة.',
			),
			'by'    => array(
				'en' => 'The florists of Kech Flora',
				'fr' => 'Les fleuristes de Kech Flora',
				'ar' => 'منسّقو الزهور في Kech Flora',
			),
			'image' => 'product:single-rose-with-ferrero-elegant-sweet',
		),

		array(
			'type'    => 'cards',
			'tone'    => 'paper',
			'columns' => 3,
			'eyebrow' => array(
				'en' => 'No. 07 — Beyond the bouquet',
				'fr' => 'N° 07 — Au-delà du bouquet',
				'ar' => 'رقم 07 — ما بعد الباقة',
			),
			'title'   => array(
				'en' => 'For a wedding, a company, a {question}',
				'fr' => 'Pour un mariage, une entreprise, une {question}',
				'ar' => 'لعرس أو شركة أو {سؤال}',
			),
			'items'   => array(
				array(
					'title' => array( 'en' => 'Weddings & events', 'fr' => 'Mariages & événements', 'ar' => 'الأعراس والمناسبات' ),
					'body'  => array(
						'en' => 'Bridal bouquets, tables, arches and riad decoration, designed with you and set up on the day.',
						'fr' => 'Bouquets de mariée, tables, arches et décoration de riad, imaginés avec vous et installés le jour J.',
						'ar' => 'باقات العروس والموائد والأقواس وتزيين الرياض، نصمّمها معكم ونركّبها في اليوم نفسه.',
					),
					'image' => 'product:multicolored-100-roses-in-basket',
					'link'  => 'page:weddings',
				),
				array(
					'title' => array( 'en' => 'Corporate gifts', 'fr' => 'Cadeaux d’entreprise', 'ar' => 'هدايا الشركات' ),
					'body'  => array(
						'en' => 'Baskets and flowers for clients and teams, one card per person and one invoice.',
						'fr' => 'Paniers et fleurs pour clients et équipes, une carte par personne et une seule facture.',
						'ar' => 'سلال وزهور للعملاء وفرق العمل، بطاقة لكل شخص وفاتورة واحدة.',
					),
					'image' => 'product:sweetmomentsgiftbasket',
					'link'  => 'page:corporate',
				),
				array(
					'title' => array( 'en' => 'Questions', 'fr' => 'Questions', 'ar' => 'أسئلة' ),
					'body'  => array(
						'en' => 'Delivery times, the card, payment, substitutions and refunds, answered plainly.',
						'fr' => 'Horaires, carte, paiement, remplacements et remboursements, expliqués simplement.',
						'ar' => 'مواعيد التوصيل والبطاقة والدفع والاستبدال والاسترداد، بإجابات واضحة.',
					),
					'image' => 'product:12-pink-roses-in-vase',
					'link'  => 'page:faq',
				),
			),
		),

		array(
			'type'  => 'cta',
			'tone'  => 'ink',
			'title' => array(
				'en' => 'Questions before you {order}?',
				'fr' => 'Une question avant de {commander} ?',
				'ar' => 'سؤال قبل أن {تطلبوا}؟',
			),
			'body'  => array(
				'en' => '<p>Write to us on WhatsApp or by email. A florist answers every day from 10:00 to 21:00, in English, French or Arabic.</p>',
				'fr' => '<p>Écrivez-nous sur WhatsApp ou par e-mail. Un fleuriste vous répond tous les jours de 10 h à 21 h, en français, en anglais ou en arabe.</p>',
				'ar' => '<p>راسلونا على واتساب أو بالبريد الإلكتروني. يجيبكم منسّق زهور كل يوم من 10:00 إلى 21:00، بالعربية أو الفرنسية أو الإنجليزية.</p>',
			),
			'image' => 'product:serenity-and-bliss',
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
