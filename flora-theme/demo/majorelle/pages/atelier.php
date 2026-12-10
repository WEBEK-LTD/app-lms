<?php
/**
 * Majorelle demo page: The atelier (how a bouquet is made, step by step).
 *
 * Describes the florist's craft without inventing facts about the shop
 * (no suppliers, staff names or figures).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'atelier',
	'title'    => array(
		'en' => 'The atelier',
		'fr' => 'L’atelier',
		'ar' => 'المشغل',
	),
	'slug'     => array(
		'en' => 'atelier',
		'fr' => 'atelier',
		'ar' => 'المشغل',
	),
	'excerpt'  => array(
		'en' => 'How a bouquet is made at Kech Flora, from the order to the door: choosing the stems, conditioning, tying, wrapping, the card in ink and the drive across Marrakech.',
		'fr' => 'Comment naît un bouquet chez Kech Flora, de la commande à la porte : le choix des tiges, la mise en eau, le nouage, l’emballage, la carte à l’encre et la route dans Marrakech.',
		'ar' => 'كيف تُصنع الباقة في Kech Flora، من الطلب إلى الباب: اختيار السيقان، والترطيب، والربط، والتغليف، والبطاقة بالحبر، والطريق عبر مراكش.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'How a bouquet is made – the Kech Flora atelier',
			'fr' => 'Comment naît un bouquet – l’atelier Kech Flora',
			'ar' => 'كيف تُصنع الباقة – مشغل Kech Flora',
		),
		'desc'  => array(
			'en' => 'From the order to the door: how our florists in Marrakech choose, condition, tie and wrap each bouquet, and write your card by hand.',
			'fr' => 'De la commande à la porte : comment nos fleuristes de Marrakech choisissent, préparent, nouent et emballent chaque bouquet, carte écrite main.',
			'ar' => 'من الطلب إلى الباب: كيف يختار منسّقونا في مراكش كل باقة ويُرطّبونها ويربطونها ويغلّفونها، ويكتبون بطاقتكم باليد.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'split',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'The atelier',
				'fr' => 'L’atelier',
				'ar' => 'المشغل',
			),
			'title'   => array(
				'en' => 'How a bouquet is {made}',
				'fr' => 'Comment naît un {bouquet}',
				'ar' => 'كيف {تُصنع} الباقة',
			),
			'lead'    => array(
				'en' => 'Between your order and the moment someone opens the door, a bouquet goes through twelve steps. Here they are, in order.',
				'fr' => 'Entre votre commande et l’instant où quelqu’un ouvre la porte, un bouquet passe par douze étapes. Les voici, dans l’ordre.',
				'ar' => 'بين طلبكم واللحظة التي يفتح فيها أحدهم الباب، تمرّ الباقة باثنتي عشرة خطوة. ها هي بالترتيب.',
			),
			'image'   => 'product:24-red-roses-bouquet-with-black-wrapping',
			'cta'     => array(
				array(
					'label' => array( 'en' => 'See the bouquets', 'fr' => 'Voir les bouquets', 'ar' => 'شاهدوا الباقات' ),
					'link'  => 'cat:roses',
				),
			),
		),

		array(
			'type'    => 'prose',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 01 — Why it matters',
				'fr' => 'N° 01 — Pourquoi c’est important',
				'ar' => 'رقم 01 — لماذا يهمّ ذلك',
			),
			'title'   => array(
				'en' => 'Fresh is a matter of {hours}',
				'fr' => 'La fraîcheur se compte en {heures}',
				'ar' => 'النضارة تُقاس {بالساعات}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A cut rose keeps living on the water it can draw up its stem. Every hour it spends dry, out of the cold, or with a stem sealed by air, is an hour taken from the days it will last in a vase. That is why we never prepare bouquets the night before and leave them waiting: a bouquet is made on the day it is delivered, from stems that have been given time to drink.</p>
<p>The rest is care in small things. The leaves that would sit under water are removed, because they rot and cloud it. Thorns that would catch a hand are taken off. Heads are turned so the best face of each flower looks outwards. Paper is folded so it protects the petals in the car and still opens like a gift. None of this shows in a photo. All of it shows on the third day.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Une rose coupée continue de vivre de l’eau qu’elle peut aspirer par sa tige. Chaque heure passée au sec, loin de la fraîcheur, ou avec une tige obstruée par l’air, est une heure retirée aux jours qu’elle passera dans un vase. C’est pourquoi nous ne préparons jamais les bouquets la veille pour les laisser attendre : un bouquet est composé le jour de sa livraison, avec des tiges auxquelles on a laissé le temps de boire.</p>
<p>Le reste tient aux petits soins. Les feuilles qui baigneraient dans l’eau sont retirées, parce qu’elles pourrissent et la troublent. Les épines qui accrocheraient une main sont ôtées. Les têtes sont tournées pour que chaque fleur montre son plus beau profil. Le papier est plié pour protéger les pétales dans la voiture tout en s’ouvrant comme un cadeau. Rien de tout cela ne se voit sur une photo. Tout se voit le troisième jour.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>تظلّ الوردة المقطوفة حيّة بالماء الذي تستطيع أن تسحبه عبر ساقها. وكل ساعة تقضيها جافّة، أو بعيدة عن البرودة، أو بساق سدّها الهواء، هي ساعة تُقتطع من الأيام التي ستعيشها في المزهرية. لذلك لا نُحضّر الباقات في الليلة السابقة لتنتظر أبدًا: تُصنع الباقة في يوم توصيلها، من سيقان أُعطيت وقتها لترتوي.</p>
<p>والباقي عناية بالتفاصيل الصغيرة. تُنزع الأوراق التي قد تغمرها المياه لأنها تتعفّن وتعكّر الماء. وتُزال الأشواك التي قد تجرح اليد. وتُدار الرؤوس كي تُظهر كل زهرة أجمل وجوهها. ويُطوى الورق ليحمي البتلات في السيارة، ثم يُفتح كما تُفتح الهدية. لا شيء من هذا يظهر في الصورة، لكنه كله يظهر في اليوم الثالث.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'steps',
			'id'      => 'steps',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 02 — Step by step',
				'fr' => 'N° 02 — Étape par étape',
				'ar' => 'رقم 02 — خطوة بخطوة',
			),
			'title'   => array(
				'en' => 'From the order to the {door}',
				'fr' => 'De la commande à la {porte}',
				'ar' => 'من الطلب إلى {الباب}',
			),
			'lead'    => array(
				'en' => 'Twelve steps, the same for a single rose with Ferrero or a basket of a hundred stems.',
				'fr' => 'Douze étapes, les mêmes pour une rose seule avec ses Ferrero ou pour un panier de cent tiges.',
				'ar' => 'اثنتا عشرة خطوة، هي نفسها لوردة واحدة مع فيريرو أو لسلة من مئة ساق.',
			),
			'items'   => array(
				array(
					'icon'  => 'receipt_long',
					'title' => array( 'en' => 'Reading the order', 'fr' => 'Lire la commande', 'ar' => 'قراءة الطلب' ),
					'body'  => array(
						'en' => 'The florist reads everything before touching a stem: the product, the size, the delivery slot, the neighbourhood, the occasion, the words on the card. A bouquet for a hospital is not tied like a bouquet for a first date.',
						'fr' => 'Le fleuriste lit tout avant de toucher une tige : le produit, la taille, le créneau, le quartier, l’occasion, les mots de la carte. Un bouquet pour un hôpital ne se noue pas comme un bouquet pour un premier rendez-vous.',
						'ar' => 'يقرأ منسّق الزهور كل شيء قبل أن يلمس ساقًا: المنتج، والحجم، وفترة التوصيل، والحي، والمناسبة، وكلمات البطاقة. فباقة المستشفى لا تُربط كباقة الموعد الأول.',
					),
				),
				array(
					'icon'  => 'local_florist',
					'title' => array( 'en' => 'Choosing the stems', 'fr' => 'Choisir les tiges', 'ar' => 'اختيار السيقان' ),
					'body'  => array(
						'en' => 'Each rose is chosen for its head, its colour and its stem: firm petals, no bruising, a head that is opening but not open. If one flower of the design is not there that day, we pick one of the same colour and equal or higher value.',
						'fr' => 'Chaque rose est choisie pour sa tête, sa couleur et sa tige : pétales fermes, sans marque, une tête qui s’ouvre sans être ouverte. Si une fleur du modèle manque ce jour-là, nous en prenons une de même couleur et de valeur égale ou supérieure.',
						'ar' => 'تُختار كل وردة لرأسها ولونها وساقها: بتلات متماسكة بلا كدمات، ورأس يتفتّح دون أن يكتمل تفتّحه. وإذا غابت زهرة من التصميم في ذلك اليوم، اخترنا زهرة من اللون نفسه وبقيمة مساوية أو أعلى.',
					),
				),
				array(
					'icon'  => 'content_cut',
					'title' => array( 'en' => 'Cleaning', 'fr' => 'Nettoyer', 'ar' => 'التنظيف' ),
					'body'  => array(
						'en' => 'Lower leaves are stripped so nothing will sit in the water. Thorns are removed. The outer guard petals, which protect the rose on its way to us, come off if they are marked.',
						'fr' => 'Les feuilles du bas sont retirées pour que rien ne trempe dans l’eau. Les épines sont ôtées. Les pétales de garde extérieurs, qui protègent la rose pendant son voyage, sont enlevés s’ils sont marqués.',
						'ar' => 'تُنزع الأوراق السفلى كي لا يبقى شيء في الماء، وتُزال الأشواك. أما البتلات الخارجية الواقية التي تحمي الوردة في طريقها إلينا، فتُنزع إن كان عليها أثر.',
					),
				),
				array(
					'icon'  => 'water_drop',
					'title' => array( 'en' => 'Letting them drink', 'fr' => 'Les laisser boire', 'ar' => 'تركها ترتوي' ),
					'body'  => array(
						'en' => 'Each stem is cut at an angle with a clean blade, so it has more surface to draw water and does not sit flat on the bottom of a vase. Then the flowers stand in clean, cool water before they are worked.',
						'fr' => 'Chaque tige est coupée en biais avec une lame propre, pour offrir plus de surface à l’eau et ne pas reposer à plat au fond du vase. Puis les fleurs se reposent dans une eau propre et fraîche avant d’être travaillées.',
						'ar' => 'تُقصّ كل ساق قصًّا مائلًا بشفرة نظيفة، كي تتسع مساحة امتصاص الماء ولا تستقرّ مسطّحة في قاع المزهرية. ثم تقف الزهور في ماء نظيف بارد قبل أن يبدأ العمل عليها.',
					),
				),
				array(
					'icon'  => 'spa',
					'title' => array( 'en' => 'Building the spiral', 'fr' => 'Monter la spirale', 'ar' => 'بناء الحلزون' ),
					'body'  => array(
						'en' => 'A hand-tied bouquet is built in one hand, each stem laid at the same angle and the bunch turned a little after each one. The stems cross at a single point, the binding point, and the heads open into a dome.',
						'fr' => 'Un bouquet noué main se monte dans une seule main, chaque tige posée au même angle, la gerbe tournée un peu après chacune. Les tiges se croisent en un seul point, le point de nouage, et les têtes s’ouvrent en dôme.',
						'ar' => 'تُبنى الباقة المنسّقة باليد في يد واحدة، توضع كل ساق بالزاوية نفسها وتُدار الحزمة قليلًا بعد كل ساق. تتقاطع السيقان في نقطة واحدة هي نقطة الربط، وتنفتح الرؤوس على شكل قبّة.',
					),
				),
				array(
					'icon'  => 'gesture',
					'title' => array( 'en' => 'Tying', 'fr' => 'Nouer', 'ar' => 'الربط' ),
					'body'  => array(
						'en' => 'The bouquet is tied firmly at the binding point, never so tight that it crushes the stems. Tied this way, it stands on its own and keeps its shape in a vase.',
						'fr' => 'Le bouquet est lié fermement au point de nouage, sans jamais écraser les tiges. Noué ainsi, il tient debout seul et garde sa forme dans un vase.',
						'ar' => 'تُربط الباقة بإحكام عند نقطة الربط، دون أن تُضغط السيقان أبدًا. وحين تُربط هكذا، تقف وحدها وتحافظ على شكلها في المزهرية.',
					),
				),
				array(
					'icon'  => 'content_cut',
					'title' => array( 'en' => 'The final cut', 'fr' => 'La dernière coupe', 'ar' => 'القصّة الأخيرة' ),
					'body'  => array(
						'en' => 'All the stems are cut again together, at the length that suits the bouquet, so they meet the water evenly.',
						'fr' => 'Toutes les tiges sont recoupées ensemble, à la longueur qui convient au bouquet, pour qu’elles touchent l’eau de façon égale.',
						'ar' => 'تُقصّ السيقان كلها مرة أخرى معًا، بالطول المناسب للباقة، كي تلامس الماء بالتساوي.',
					),
				),
				array(
					'icon'  => 'redeem',
					'title' => array( 'en' => 'Wrapping', 'fr' => 'Emballer', 'ar' => 'التغليف' ),
					'body'  => array(
						'en' => 'Paper is folded around the bouquet in layers, black for 24 red roses, soft pastel for a newborn, and closed with ribbon. It frames the flowers and protects the petals on the way.',
						'fr' => 'Le papier est plié autour du bouquet en plusieurs couches, noir pour 24 roses rouges, pastel pour une naissance, puis fermé d’un ruban. Il encadre les fleurs et protège les pétales en chemin.',
						'ar' => 'يُطوى الورق حول الباقة في طبقات، أسود لأربع وعشرين وردة حمراء، وبألوان هادئة لمولود جديد، ثم يُغلق بشريط. إنه يؤطّر الزهور ويحمي البتلات في الطريق.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'Writing the card', 'fr' => 'Écrire la carte', 'ar' => 'كتابة البطاقة' ),
					'body'  => array(
						'en' => 'Your message is copied by hand, in ink, exactly as you wrote it, in English, French or Arabic. We read it twice. If you asked for no name, there is no name.',
						'fr' => 'Votre message est recopié à la main, à l’encre, exactement comme vous l’avez écrit, en français, en anglais ou en arabe. Nous le relisons deux fois. Si vous avez demandé l’anonymat, il n’y a pas de nom.',
						'ar' => 'تُنسخ رسالتكم باليد وبالحبر كما كتبتموها تمامًا، بالعربية أو الفرنسية أو الإنجليزية. نقرؤها مرتين. وإن طلبتم ألا يُذكر اسم، فلن يُذكر.',
					),
				),
				array(
					'icon'  => 'verified',
					'title' => array( 'en' => 'Checking', 'fr' => 'Vérifier', 'ar' => 'المراجعة' ),
					'body'  => array(
						'en' => 'The whole order is checked against what you asked for: the flowers, the size, the extras, the card, the address and the slot.',
						'fr' => 'Toute la commande est comparée à ce que vous avez demandé : les fleurs, la taille, les extras, la carte, l’adresse et le créneau.',
						'ar' => 'يُراجَع الطلب كاملًا مقارنةً بما طلبتم: الزهور، والحجم، والإضافات، والبطاقة، والعنوان، والفترة.',
					),
				),
				array(
					'icon'  => 'local_shipping',
					'title' => array( 'en' => 'The drive', 'fr' => 'La route', 'ar' => 'الطريق' ),
					'body'  => array(
						'en' => 'Our driver carries the flowers upright, out of the sun, and calls the recipient before arriving. In the medina, the last metres are on foot from the nearest gate.',
						'fr' => 'Notre livreur transporte les fleurs debout, à l’abri du soleil, et appelle le destinataire avant d’arriver. Dans la médina, les derniers mètres se font à pied depuis la porte la plus proche.',
						'ar' => 'يحمل سائقنا الزهور واقفة بعيدًا عن الشمس، ويتصل بالمستلم قبل الوصول. وفي المدينة القديمة تُقطع الأمتار الأخيرة مشيًا من أقرب باب.',
					),
				),
				array(
					'icon'  => 'volunteer_activism',
					'title' => array( 'en' => 'Into their hands', 'fr' => 'Entre ses mains', 'ar' => 'بين يديه' ),
					'body'  => array(
						'en' => 'The bouquet is handed over in person. We let you know by email once it has been delivered.',
						'fr' => 'Le bouquet est remis en main propre. Nous vous prévenons par e-mail dès qu’il a été livré.',
						'ar' => 'تُسلَّم الباقة يدًا بيد، ونخبركم بالبريد الإلكتروني حين يتم التسليم.',
					),
				),
			),
		),

		array(
			'type'    => 'split',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 03 — Boxes',
				'fr' => 'N° 03 — Les boîtes',
				'ar' => 'رقم 03 — العلب',
			),
			'title'   => array(
				'en' => 'Rose by {rose}',
				'fr' => 'Rose après {rose}',
				'ar' => 'وردةً {وردة}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A flower box is filled differently. The roses are cut short and set one by one into wet foam, heads touching, so that the surface is level and closed. In a heart box shared with Ferrero Rocher or Raffaello, the line between the roses and the chocolates is drawn by hand, rose by rose.</p>
<p>Boxes shaped into initials or numbers are planned before the first stem goes in, so that the letter reads clearly from across a room.</p>
<p>At home, a box needs no vase: add a little water to the foam every other day, keep it out of direct sun, and the roses stay fresh for days.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Une boîte de fleurs se compose autrement. Les roses sont coupées court et piquées une à une dans une mousse humide, têtes serrées, pour que la surface soit plane et fermée. Dans une boîte en cœur partagée avec des Ferrero Rocher ou des Raffaello, la ligne entre les roses et les chocolats est tracée à la main, rose après rose.</p>
<p>Les boîtes en forme d’initiales ou de chiffres sont dessinées avant que la première tige soit posée, pour que la lettre se lise clairement d’un bout à l’autre de la pièce.</p>
<p>À la maison, une boîte n’a pas besoin de vase : ajoutez un peu d’eau dans la mousse tous les deux jours, gardez-la à l’abri du soleil direct, et les roses restent fraîches plusieurs jours.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>تُملأ علبة الزهور بطريقة مختلفة. تُقصّ الورود قصيرة وتُغرس واحدةً واحدة في إسفنج مبلّل، والرؤوس متلاصقة، كي يكون السطح مستويًا ومغلقًا. وفي علبة القلب التي تتقاسمها الورود مع فيريرو روشيه أو رافاييلو، يُرسم الخط بين الورود والشوكولاتة باليد، وردةً وردة.</p>
<p>أما العلب التي تُشكَّل حروفًا أو أرقامًا، فتُخطَّط قبل غرس الساق الأولى، كي يُقرأ الحرف بوضوح من طرف الغرفة الآخر.</p>
<p>في البيت، لا تحتاج العلبة إلى مزهرية: أضيفوا قليلًا من الماء إلى الإسفنج كل يومين، وأبعدوها عن الشمس المباشرة، فتبقى الورود نضرة أيامًا.</p>
HTML
				,
			),
			'image'   => 'product:red-roses-raffaello-chocolate-heart-box',
		),

		array(
			'type'    => 'split',
			'flip'    => true,
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 04 — Baskets',
				'fr' => 'N° 04 — Les paniers',
				'ar' => 'رقم 04 — السلال',
			),
			'title'   => array(
				'en' => 'Packed so nothing {moves}',
				'fr' => 'Calés pour que rien ne {bouge}',
				'ar' => 'مرتّبة كي لا {يتحرك} شيء',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A basket travels through traffic, speed bumps and the cobbles near the medina. So it is packed from the bottom up: the heaviest things first, fruit or coffee, then boxes of chocolates wedged so they cannot slide, then the lighter pieces on top. Ribbon goes on last.</p>
<p>Fruit is chosen on the day, by the piece. In season, strawberries go in at the very end, so they arrive as they left.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Un panier traverse les embouteillages, les dos-d’âne et les pavés aux abords de la médina. Il se remplit donc par le bas : d’abord le plus lourd, les fruits ou le café, puis les boîtes de chocolats calées pour ne pas glisser, enfin les pièces légères sur le dessus. Le ruban vient en dernier.</p>
<p>Les fruits sont choisis le jour même, pièce par pièce. En saison, les fraises sont posées tout à la fin, pour arriver telles qu’elles sont parties.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>تعبر السلة زحمة السير والمطبّات وحجارة الطرق قرب المدينة القديمة. لذلك تُملأ من الأسفل إلى الأعلى: الأثقل أولًا، الفاكهة أو القهوة، ثم علب الشوكولاتة مثبّتة كي لا تنزلق، ثم القطع الخفيفة في الأعلى. والشريط يأتي في النهاية.</p>
<p>تُختار الفاكهة في اليوم نفسه، حبّةً حبّة. وفي موسمها، توضع الفراولة في آخر لحظة، كي تصل كما خرجت.</p>
HTML
				,
			),
			'image'   => 'product:premium-fruit-basket',
		),

		array(
			'type'    => 'features',
			'tone'    => 'majorelle',
			'eyebrow' => array(
				'en' => 'No. 05 — Before it leaves',
				'fr' => 'N° 05 — Avant le départ',
				'ar' => 'رقم 05 — قبل الخروج',
			),
			'title'   => array(
				'en' => 'Four questions at the {door}',
				'fr' => 'Quatre questions sur le {seuil}',
				'ar' => 'أربعة أسئلة عند {الباب}',
			),
			'items'   => array(
				array(
					'icon'  => 'local_florist',
					'title' => array( 'en' => 'Is it what they ordered?', 'fr' => 'Est-ce ce qui a été commandé ?', 'ar' => 'هل هو ما طُلب؟' ),
					'body'  => array(
						'en' => 'The flowers, the colours, the size and every extra.',
						'fr' => 'Les fleurs, les couleurs, la taille et chaque extra.',
						'ar' => 'الزهور والألوان والحجم وكل إضافة.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'Is the card right?', 'fr' => 'La carte est-elle juste ?', 'ar' => 'هل البطاقة صحيحة؟' ),
					'body'  => array(
						'en' => 'The words, the spelling of the names, the signature.',
						'fr' => 'Les mots, l’orthographe des prénoms, la signature.',
						'ar' => 'الكلمات، وكتابة الأسماء، والتوقيع.',
					),
				),
				array(
					'icon'  => 'water_drop',
					'title' => array( 'en' => 'Will it travel?', 'fr' => 'Supportera-t-il la route ?', 'ar' => 'هل سيتحمّل الطريق؟' ),
					'body'  => array(
						'en' => 'Stems watered, heads protected, nothing loose in a box or basket.',
						'fr' => 'Tiges hydratées, têtes protégées, rien de libre dans une boîte ou un panier.',
						'ar' => 'سيقان مرتوية، ورؤوس محمية، ولا شيء سائب في علبة أو سلة.',
					),
				),
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Will it be on time?', 'fr' => 'Sera-t-il à l’heure ?', 'ar' => 'هل سيصل في موعده؟' ),
					'body'  => array(
						'en' => 'The address, the landmark, the phone number and the slot are checked once more.',
						'fr' => 'L’adresse, le repère, le téléphone et le créneau sont vérifiés une dernière fois.',
						'ar' => 'يُراجَع العنوان والعلامة المميزة ورقم الهاتف والفترة مرة أخيرة.',
					),
				),
			),
		),

		array(
			'type'    => 'gallery',
			'tone'    => 'paper',
			'layout'  => 'mosaic',
			'eyebrow' => array(
				'en' => 'No. 06 — From the workbench',
				'fr' => 'N° 06 — Sur l’établi',
				'ar' => 'رقم 06 — من طاولة العمل',
			),
			'title'   => array(
				'en' => 'Made this {week}',
				'fr' => 'Composés cette {semaine}',
				'ar' => 'صُنعت هذا {الأسبوع}',
			),
			'images'  => array(
				'product:prefer-to-be-pink-bouquet',
				'product:serenity-and-bliss',
				'product:luxury-heart-box',
				'product:chocobloom-bouquet',
				'product:with-all-our-sympathy-lily-arrangement',
				'product:golden-bloom-delight',
				'product:multicolored-100-roses-in-basket',
				'product:elegant-whisper-box',
			),
		),

		array(
			'type'  => 'quote',
			'tone'  => 'blush',
			'text'  => array(
				'en' => 'Nothing we do to a stem shows in a photograph. All of it shows on the third day, in the vase.',
				'fr' => 'Rien de ce que nous faisons à une tige ne se voit sur une photo. Tout se voit le troisième jour, dans le vase.',
				'ar' => 'لا شيء مما نفعله بالساق يظهر في الصورة. لكنه كله يظهر في اليوم الثالث، في المزهرية.',
			),
			'by'    => array(
				'en' => 'At the Kech Flora workbench',
				'fr' => 'À l’établi de Kech Flora',
				'ar' => 'على طاولة عمل Kech Flora',
			),
			'image' => 'product:12-stem-deep-red-roses-bouquet-timeless-elegance',
		),

		array(
			'type'    => 'faq',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 07 — About the craft',
				'fr' => 'N° 07 — Sur le métier',
				'ar' => 'رقم 07 — عن الحرفة',
			),
			'title'   => array(
				'en' => 'What people ask the {florist}',
				'fr' => 'Ce qu’on demande au {fleuriste}',
				'ar' => 'ما يسأله الناس {لمنسّق الزهور}',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'Why are my roses still closed when they arrive?',
						'fr' => 'Pourquoi mes roses sont-elles encore fermées à l’arrivée ?',
						'ar' => 'لماذا تصل ورودي مغلقة؟',
					),
					'a' => array(
						'en' => 'Because we choose heads that are opening, not open. They open in the vase over the next day or two, and last longer for it. In the Marrakech heat a fully open rose would be past its best by the evening.',
						'fr' => 'Parce que nous choisissons des têtes qui s’ouvrent, pas des têtes ouvertes. Elles s’épanouissent dans le vase le lendemain ou le surlendemain, et durent plus longtemps. Avec la chaleur de Marrakech, une rose déjà ouverte serait fanée le soir même.',
						'ar' => 'لأننا نختار رؤوسًا في طور التفتّح لا رؤوسًا متفتحة. فتتفتح في المزهرية خلال يوم أو يومين، وتدوم أطول بذلك. وفي حرّ مراكش، تذبل الوردة المتفتحة تمامًا بحلول المساء.',
					),
				),
				array(
					'q' => array(
						'en' => 'Do I need to cut the stems again at home?',
						'fr' => 'Faut-il recouper les tiges à la maison ?',
						'ar' => 'هل يجب أن أقصّ السيقان مجددًا في البيت؟',
					),
					'a' => array(
						'en' => 'Yes, a centimetre or two at an angle, with a clean knife or secateurs, before you put the bouquet in water. Then again every two days when you change the water.',
						'fr' => 'Oui, un ou deux centimètres en biais, avec un couteau ou un sécateur propre, avant de mettre le bouquet dans l’eau. Puis tous les deux jours en changeant l’eau.',
						'ar' => 'نعم، سنتيمترًا أو اثنين بشكل مائل، بسكين أو مقصّ نظيف، قبل وضع الباقة في الماء. ثم كل يومين عند تغيير الماء.',
					),
				),
				array(
					'q' => array(
						'en' => 'Should I take the bouquet out of its paper?',
						'fr' => 'Faut-il retirer le papier du bouquet ?',
						'ar' => 'هل أنزع ورق التغليف عن الباقة؟',
					),
					'a' => array(
						'en' => 'Yes, before it goes in the vase. Keep the binding: it holds the spiral, and the bouquet will stand as it was tied.',
						'fr' => 'Oui, avant de le mettre dans le vase. Gardez le lien : il tient la spirale, et le bouquet restera tel qu’il a été noué.',
						'ar' => 'نعم، قبل وضعها في المزهرية. واتركوا الرباط، فهو يمسك الحلزون وتبقى الباقة كما رُبطت.',
					),
				),
				array(
					'q' => array(
						'en' => 'Are the satin roses made by hand?',
						'fr' => 'Les roses en satin sont-elles faites à la main ?',
						'ar' => 'هل ورود الساتان مصنوعة يدويًا؟',
					),
					'a' => array(
						'en' => 'Yes. They need no water and keep for months, which makes them a good choice when the recipient is travelling or for a gift that should last.',
						'fr' => 'Oui. Elles n’ont pas besoin d’eau et se gardent des mois : un bon choix quand le destinataire voyage, ou pour un cadeau qui doit durer.',
						'ar' => 'نعم. لا تحتاج إلى ماء وتدوم شهورًا، ولذلك فهي خيار جيد حين يكون المستلم مسافرًا أو لهدية يُراد لها أن تدوم.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I ask for a different colour of paper or ribbon?',
						'fr' => 'Puis-je demander une autre couleur de papier ou de ruban ?',
						'ar' => 'هل يمكنني طلب لون آخر للورق أو الشريط؟',
					),
					'a' => array(
						'en' => 'Write it in the order notes or tell us on WhatsApp. We follow it when we have it that day; if not, we choose the closest.',
						'fr' => 'Indiquez-le dans les notes de commande ou dites-le-nous sur WhatsApp. Nous le suivons si nous l’avons ce jour-là ; sinon, nous choisissons le plus proche.',
						'ar' => 'اكتبوا ذلك في ملاحظات الطلب أو أخبرونا على واتساب. نلتزم به إن توفّر في ذلك اليوم، وإلا اخترنا الأقرب إليه.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I visit the atelier?',
						'fr' => 'Puis-je visiter l’atelier ?',
						'ar' => 'هل يمكنني زيارة المشغل؟',
					),
					'a' => array(
						'en' => 'Write to us first on WhatsApp: most of the day our florists are at the workbench or our drivers on the road, and we would rather welcome you properly.',
						'fr' => 'Écrivez-nous d’abord sur WhatsApp : la plupart du temps nos fleuristes sont à l’établi et nos livreurs sur la route, et nous préférons vous recevoir comme il se doit.',
						'ar' => 'راسلونا أولًا على واتساب: فمنسّقو الزهور لدينا يكونون معظم اليوم على طاولة العمل والسائقون على الطريق، ونفضّل أن نستقبلكم كما يليق.',
					),
				),
			),
		),

		array(
			'type'  => 'cta',
			'tone'  => 'ink',
			'title' => array(
				'en' => 'Choose the flowers, we do the {rest}',
				'fr' => 'Choisissez les fleurs, nous faisons le {reste}',
				'ar' => 'اختاروا الزهور، ونحن نتكفّل {بالباقي}',
			),
			'body'  => array(
				'en' => '<p>Order before 15:00 and the twelve steps above happen today, in Marrakech.</p>',
				'fr' => '<p>Commandez avant 15 h et les douze étapes ci-dessus ont lieu aujourd’hui même, à Marrakech.</p>',
				'ar' => '<p>اطلبوا قبل الساعة 15:00 فتجري الخطوات الاثنتا عشرة أعلاه اليوم، في مراكش.</p>',
			),
			'image' => 'product:bouquet-of-25-red-roses',
			'cta'   => array(
				array(
					'label' => array( 'en' => 'Shop the flowers', 'fr' => 'Voir les fleurs', 'ar' => 'تسوّقوا الزهور' ),
					'link'  => 'wc:shop',
				),
				array(
					'label' => array( 'en' => 'Flower care guide', 'fr' => 'Guide d’entretien', 'ar' => 'دليل العناية بالزهور' ),
					'link'  => 'page:care-guide',
				),
			),
		),
	),
);
