<?php
/**
 * Majorelle demo page: Anniversary flowers (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'anniversary',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Anniversary flowers',
		'fr' => 'Fleurs pour un anniversaire de couple',
		'ar' => 'زهور الذكرى السنوية',
	),
	'slug'     => array(
		'en' => 'anniversary-flowers',
		'fr' => 'fleurs-anniversaire-de-couple',
		'ar' => 'زهور-الذكرى-السنوية',
	),
	'excerpt'  => array(
		'en' => 'Roses set into your initials or the number of years, boxes that last, bouquets for the dinner table: anniversary flowers delivered by hand in Marrakech.',
		'fr' => 'Des roses en forme de vos initiales ou du nombre d’années, des boîtes qui durent, des bouquets pour la table du dîner : des fleurs d’anniversaire de couple livrées à Marrakech.',
		'ar' => 'ورود على شكل حروفكما الأولى أو عدد السنوات، وعلب تدوم، وباقات لمائدة العشاء: زهور الذكرى السنوية تُسلَّم يداً بيد في مراكش.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Anniversary flowers & rose boxes in Marrakech',
			'fr' => 'Fleurs d’anniversaire de couple à Marrakech',
			'ar' => 'زهور وعلب ورود للذكرى السنوية في مراكش',
		),
		'desc'  => array(
			'en' => 'Rose boxes with your initials or years together, preserved roses and vase bouquets for an anniversary, delivered in Marrakech the same day before 15:00.',
			'fr' => 'Boîtes de roses à vos initiales ou à vos années, roses stabilisées et bouquets en vase pour un anniversaire de couple, livrés à Marrakech le jour même.',
			'ar' => 'علب ورود بحروفكما أو بعدد سنواتكما، وورود محفوظة، وباقات في مزهريات للذكرى السنوية، مع توصيل في مراكش في اليوم نفسه قبل 15:00.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'full',
			'tone'    => 'ink',
			'eyebrow' => array( 'en' => 'Occasions — Anniversary', 'fr' => 'Occasions — Anniversaire de couple', 'ar' => 'المناسبات — الذكرى السنوية' ),
			'title'   => array(
				'en' => 'Every year, the {same} yes',
				'fr' => 'Chaque année, le {même} oui',
				'ar' => 'كل عام، «نعم» {نفسها}',
			),
			'lead'    => array(
				'en' => 'Roses set into your initials or the number of years you have shared, white roses that keep for months, a vase for tonight’s table. Delivered by hand in Marrakech.',
				'fr' => 'Des roses qui dessinent vos initiales ou le nombre d’années partagées, des roses blanches qui se gardent des mois, un vase pour la table de ce soir. Livrés en main propre à Marrakech.',
				'ar' => 'ورود ترسم حروفكما الأولى أو عدد السنوات التي جمعتكما، وورود بيضاء تبقى شهوراً، ومزهرية لمائدة الليلة. تُسلَّم يداً بيد في مراكش.',
			),
			'image'   => 'product:hues-of-love-heart-shape-roses-box-with-chocolates-teddy',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See anniversary gifts', 'fr' => 'Voir les cadeaux', 'ar' => 'شاهد هدايا الذكرى' ), 'link' => 'product:white-and-red-roses-box-with-numbers' ),
				array( 'label' => array( 'en' => 'Ask us on WhatsApp', 'fr' => 'Nous écrire sur WhatsApp', 'ar' => 'راسلنا على واتساب' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — The date', 'fr' => 'N° 01 — La date', 'ar' => 'رقم 01 — التاريخ' ),
			'title'   => array(
				'en' => 'Flowers that {remember} with you',
				'fr' => 'Des fleurs qui se {souviennent} avec vous',
				'ar' => 'زهور {تتذكّر} معك',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>An anniversary is the one occasion where the gift is a reply. It answers a day you both remember: a wedding in a riad, a first dinner, a question asked on a rooftop. The flowers should sound like that day, not like any other.</p>
<p>So we suggest starting from a detail. If she carried white roses at the wedding, send white again: the <strong>White preserved rose box</strong> holds 24 of them, treated to keep their look for a long time, which suits a gift meant to be kept. If your first bouquet to each other was red, the <strong>Hues of Love</strong> heart answers with 35 red and white roses, chocolate and a small bear. If you want the number to speak, our initial and number boxes set roses into “10”, “25”, or into your two initials side by side.</p>
<p>And for the dinner itself, a vase rather than a box: <strong>Serenity and Bliss</strong> pairs pink and white roses with lilies in a ginger jar, low enough to talk over. We deliver in the slot you choose, from 10:00 to 21:00, so the table is ready before you are.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>L’anniversaire de couple est la seule occasion où le cadeau est une réponse. Il répond à un jour dont vous vous souvenez tous les deux : un mariage dans un riad, un premier dîner, une question posée sur une terrasse. Les fleurs doivent ressembler à ce jour-là, pas à un autre.</p>
<p>Nous vous conseillons donc de partir d’un détail. Si elle portait des roses blanches le jour du mariage, renvoyez du blanc : la <strong>boîte de roses blanches stabilisées</strong> en réunit 24, traitées pour garder longtemps leur allure, ce qui convient à un cadeau fait pour être gardé. Si votre premier bouquet était rouge, le cœur <strong>Hues of Love</strong> répond avec 35 roses rouges et blanches, du chocolat et un petit ourson. Si vous voulez que le chiffre parle, nos boîtes en initiales et en chiffres dessinent « 10 », « 25 », ou vos deux initiales côte à côte.</p>
<p>Et pour le dîner, un vase plutôt qu’une boîte : <strong>Serenity and Bliss</strong> associe roses roses et blanches et lys dans un pot à gingembre, assez bas pour se parler par-dessus. Nous livrons dans le créneau de votre choix, de 10 h à 21 h : la table est prête avant vous.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>الذكرى السنوية هي المناسبة الوحيدة التي تكون فيها الهدية جواباً. جواب عن يوم تتذكرانه معاً: عرس في رياض، أو عشاء أول، أو سؤال طُرح على سطح بيت. ويجب أن تشبه الزهور ذلك اليوم، لا أي يوم آخر.</p>
<p>لذلك ننصحك بأن تبدأ من تفصيل صغير. إن حملت ورداً أبيض يوم العرس، فأرسل الأبيض من جديد: <strong>علبة الورود البيضاء المحفوظة</strong> تضم 24 وردة عولجت لتحتفظ بمظهرها طويلاً، وهذا يليق بهدية تُحفظ. وإن كانت أول باقة بينكما حمراء، فقلب <strong>Hues of Love</strong> يجيب بـ35 وردة حمراء وبيضاء مع الشوكولاتة ودبدوب صغير. وإن أردت أن يتكلم الرقم، فعلب الحروف والأرقام لدينا ترسم بالورد «10» أو «25»، أو حرفيكما الأولين جنباً إلى جنب.</p>
<p>أما للعشاء نفسه، فالمزهرية أفضل من العلبة: <strong>Serenity and Bliss</strong> تجمع الورود الوردية والبيضاء مع الزنابق في جرّة خزفية، منخفضة بما يكفي لتتحدثا من فوقها. نوصل في الموعد الذي تختاره، من 10:00 إلى 21:00، فتكون المائدة جاهزة قبلكما.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'gifts',
			'eyebrow' => array( 'en' => 'No. 02 — Our choice', 'fr' => 'N° 02 — Notre sélection', 'ar' => 'رقم 02 — اختيارنا' ),
			'title'   => array(
				'en' => 'Gifts for {years} together',
				'fr' => 'Des cadeaux pour des {années} à deux',
				'ar' => 'هدايا لـ{سنوات} معاً',
			),
			'lead'    => array(
				'en' => 'Boxes with your initials or your years, roses that keep, and bouquets for the table.',
				'fr' => 'Des boîtes à vos initiales ou à vos années, des roses qui durent et des bouquets pour la table.',
				'ar' => 'علب بحروفكما أو بسنواتكما، وورود تدوم، وباقات للمائدة.',
			),
			'source'  => array(
				'slugs' => array(
					'white-and-red-roses-box-with-numbers',
					'pink-and-white-roses-initial-flower-box',
					'hues-of-love-heart-shape-roses-box-with-chocolates-teddy',
					'white-preserved-rose-box',
					'i-love-you-box-fresh-roses',
					'cherishdearly35pinkyroses',
					'red-and-white-roses-box',
					'serenity-and-bliss',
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
				'en' => 'Words for a {long} story',
				'fr' => 'Des mots pour une {longue} histoire',
				'ar' => 'كلمات لقصة {طويلة}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>After years together, the best card is often the one only the two of you understand. We write it by hand, in ink, exactly as you type it. Some lines to start from:</p>
<ul>
<li>Ten years, and you still steal the covers. I’d still say yes.</li>
<li>Happy anniversary to my favourite decision.</li>
<li>Same roses as the first time. Same heart, too.</li>
<li>Thank you for every ordinary Tuesday. They add up to a life.</li>
<li>Here’s to the next twenty-five. I’ll bring the flowers.</li>
<li>You, me, the terrace, eight o’clock. Dress up.</li>
<li>Still the best thing that ever happened to me.</li>
</ul>
<p>Ordering a numbers or initials box? Put “Number: 10” or “Initials: K & N” at the top of the message field, then your card underneath.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Après des années ensemble, la meilleure carte est souvent celle que vous seuls comprenez. Nous l’écrivons à la main, à l’encre, telle que vous la saisissez. Quelques lignes pour commencer :</p>
<ul>
<li>Dix ans, et tu me voles toujours la couette. Je dirais encore oui.</li>
<li>Joyeux anniversaire à ma meilleure décision.</li>
<li>Les mêmes roses que la première fois. Le même cœur aussi.</li>
<li>Merci pour chaque mardi ordinaire. Mis bout à bout, ils font une vie.</li>
<li>Aux vingt-cinq prochaines. C’est moi qui apporte les fleurs.</li>
<li>Toi, moi, la terrasse, 20 h. Mets-toi sur ton trente et un.</li>
<li>Tu restes ce qui m’est arrivé de plus beau.</li>
</ul>
<p>Vous commandez une boîte en chiffres ou en initiales ? Commencez le champ du message par « Chiffre : 10 » ou « Initiales : K & N », puis écrivez votre carte en dessous.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>بعد سنوات معاً، أجمل بطاقة هي غالباً تلك التي لا يفهمها غيركما. نكتبها نحن باليد وبالحبر كما كتبتها تماماً. بعض الأسطر للبداية:</p>
<ul>
<li>عشر سنوات، وما زلت أختارك كل يوم.</li>
<li>كل عام ونحن معاً، يا أجمل قرار في حياتي.</li>
<li>الورد نفسه الذي أهديتك أول مرة، والقلب نفسه أيضاً.</li>
<li>شكراً على كل يوم عادي معك، فمنها صنعنا عمراً.</li>
<li>إلى الخمس والعشرين القادمة، والورد عليّ.</li>
<li>أنت وأنا والسطح، في الثامنة مساءً. تأنّقي.</li>
<li>ما زلت أجمل ما حدث لي.</li>
</ul>
<p>تطلب علبة أرقام أو حروف؟ اكتب في أول خانة الرسالة «الرقم: 10» أو «الحروف: K و N»، ثم نص البطاقة تحتها.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'eyebrow' => array( 'en' => 'No. 04 — Initials', 'fr' => 'N° 04 — Initiales', 'ar' => 'رقم 04 — الحروف' ),
			'title'   => array(
				'en' => 'Two letters, {one} box',
				'fr' => 'Deux lettres, {une} boîte',
				'ar' => 'حرفان، وعلبة {واحدة}',
			),
			'body'    => array(
				'en' => '<p>The <strong>Pink and White Roses Initial Flower Box</strong> (799 MAD) and the <strong>White and Red Roses Box with Numbers</strong> (1,199 MAD) are made to order: fresh roses set close together into the letters or the figure you give us. Pink and white is soft and bright; red and white is the bolder pair, passion beside purity.</p><p>Because each box is shaped by hand, order it at least the day before if you can, and use the same-day option only before 15:00.</p>',
				'fr' => '<p>La <strong>boîte de roses roses et blanches en initiales</strong> (799 MAD) et la <strong>boîte de roses blanches et rouges en chiffres</strong> (1 199 MAD) sont faites sur commande : des roses fraîches serrées les unes contre les autres pour former les lettres ou le chiffre que vous nous donnez. Le rose et blanc est doux et lumineux ; le rouge et blanc, plus affirmé, met la passion à côté de la pureté.</p><p>Chaque boîte étant façonnée à la main, commandez-la si possible la veille, et ne comptez sur le jour même qu’avant 15 h.</p>',
				'ar' => '<p><strong>علبة الورود الوردية والبيضاء بالحروف</strong> (799 MAD) و<strong>علبة الورود البيضاء والحمراء بالأرقام</strong> (1199 MAD) تُصنعان حسب الطلب: ورود طبيعية متراصّة لتشكّل الحروف أو الرقم الذي تعطينا إياه. الوردي مع الأبيض ناعم ومشرق، والأحمر مع الأبيض أجرأ، يضع الشغف بجانب النقاء.</p><p>ولأن كل علبة تُشكَّل باليد، اطلبها إن أمكن قبل يوم، ولا تعتمد على التوصيل في اليوم نفسه إلا قبل 15:00.</p>',
			),
			'image'   => 'product:pink-and-white-roses-initial-flower-box',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Order the initials box', 'fr' => 'Commander la boîte initiales', 'ar' => 'اطلب علبة الحروف' ), 'link' => 'product:pink-and-white-roses-initial-flower-box' ),
			),
		),

		array(
			'type'    => 'steps',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 05 — An evening at home', 'fr' => 'N° 05 — Un dîner à la maison', 'ar' => 'رقم 05 — سهرة في البيت' ),
			'title'   => array(
				'en' => 'Setting the {table} for two',
				'fr' => 'Dresser la {table} pour deux',
				'ar' => 'تجهيز {المائدة} لشخصين',
			),
			'lead'    => array(
				'en' => 'A few tips for an anniversary dinner, at home or in a riad.',
				'fr' => 'Quelques conseils pour un dîner d’anniversaire réussi, à la maison ou dans un riad.',
				'ar' => 'بعض النصائح لعشاء ذكرى ناجح، في البيت أو في رياض.',
			),
			'items'   => array(
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Deliver early', 'fr' => 'Faites livrer tôt', 'ar' => 'اطلب التوصيل مبكراً' ),
					'body'  => array( 'en' => 'Choose the 16:00–19:00 slot: the flowers have time to settle and open a little before dinner.', 'fr' => 'Choisissez le créneau 16 h–19 h : les fleurs ont le temps de se poser et de s’ouvrir un peu avant le dîner.', 'ar' => 'اختر موعد 16:00–19:00: يكون للزهور وقت لتستقر وتتفتح قليلاً قبل العشاء.' ),
				),
				array(
					'icon'  => 'local_florist',
					'title' => array( 'en' => 'Keep it low', 'fr' => 'Restez bas', 'ar' => 'اجعلها منخفضة' ),
					'body'  => array( 'en' => 'On the table, a vase you can see over. Put the tall bouquet on the sideboard or the stairs.', 'fr' => 'Sur la table, un vase par-dessus lequel on se voit. Le grand bouquet, sur la console ou dans l’escalier.', 'ar' => 'على المائدة، مزهرية لا تحجب الرؤية. وضع الباقة الطويلة على الخزانة الجانبية أو عند الدرج.' ),
				),
				array(
					'icon'  => 'water_drop',
					'title' => array( 'en' => 'Fresh water', 'fr' => 'Eau fraîche', 'ar' => 'ماء بارد' ),
					'body'  => array( 'en' => 'Recut the stems by two centimetres at an angle and fill the vase with cool water before you light the candles.', 'fr' => 'Recoupez les tiges de deux centimètres en biais et remplissez le vase d’eau fraîche avant d’allumer les bougies.', 'ar' => 'قصّ السيقان سنتيمترين بشكل مائل واملأ المزهرية ماءً بارداً قبل أن تشعل الشموع.' ),
				),
				array(
					'icon'  => 'redeem',
					'title' => array( 'en' => 'Something to keep', 'fr' => 'Quelque chose à garder', 'ar' => 'شيء يُحتفظ به' ),
					'body'  => array( 'en' => 'Add a preserved or satin rose box: when the bouquet fades, the date is still on the shelf.', 'fr' => 'Ajoutez une boîte de roses stabilisées ou en satin : quand le bouquet fane, la date reste sur l’étagère.', 'ar' => 'أضف علبة ورود محفوظة أو من الساتان: حين يذبل الورد، تبقى الذكرى على الرف.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 06 — Questions', 'fr' => 'N° 06 — Questions', 'ar' => 'رقم 06 — أسئلة' ),
			'title'   => array(
				'en' => 'Anniversary {questions}',
				'fr' => 'Vos {questions}',
				'ar' => '{أسئلة} عن هدايا الذكرى',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Can I order the flowers weeks in advance?', 'fr' => 'Puis-je commander plusieurs semaines à l’avance ?', 'ar' => 'هل يمكنني الطلب قبل أسابيع؟' ),
					'a' => array(
						'en' => 'Yes. Choose the delivery date at checkout and the order waits for that day. The roses are prepared fresh for the date, not stored.',
						'fr' => 'Oui. Choisissez la date de livraison au paiement : la commande attend ce jour-là. Les roses sont préparées fraîches pour la date, pas stockées.',
						'ar' => 'نعم. اختر تاريخ التوصيل عند الدفع، ويبقى الطلب محفوظاً لذلك اليوم. وتُحضَّر الورود طازجة للتاريخ المحدد، لا تُخزَّن.',
					),
				),
				array(
					'q' => array( 'en' => 'Fresh or preserved roses?', 'fr' => 'Roses fraîches ou stabilisées ?', 'ar' => 'ورود طبيعية أم محفوظة؟' ),
					'a' => array(
						'en' => 'Fresh roses have scent and a week of life; preserved and satin roses keep for months without water. Many couples send both: a bouquet for the evening and a box for the shelf.',
						'fr' => 'Les roses fraîches ont du parfum et une semaine de vie ; les roses stabilisées et en satin se gardent des mois sans eau. Beaucoup envoient les deux : un bouquet pour le soir, une boîte pour l’étagère.',
						'ar' => 'الورود الطبيعية لها عطر وتعيش أسبوعاً، أما المحفوظة وورود الساتان فتبقى شهوراً دون ماء. وكثيرون يرسلون الاثنين: باقة للسهرة وعلبة للرف.',
					),
				),
				array(
					'q' => array( 'en' => 'Can you deliver to a restaurant or a riad?', 'fr' => 'Livrez-vous dans un restaurant ou un riad ?', 'ar' => 'هل توصلون إلى مطعم أو رياض؟' ),
					'a' => array(
						'en' => 'Yes. Give us the name of the place, the name on the booking and a phone number, and choose a slot before you arrive so the staff can set the flowers on your table.',
						'fr' => 'Oui. Indiquez le nom du lieu, le nom de la réservation et un numéro de téléphone, et choisissez un créneau avant votre arrivée pour que l’équipe puisse poser les fleurs sur votre table.',
						'ar' => 'نعم. أعطنا اسم المكان والاسم المسجّل في الحجز ورقم هاتف، واختر موعداً قبل وصولكما ليضع الطاقم الزهور على طاولتكما.',
					),
				),
				array(
					'q' => array( 'en' => 'How many digits or letters can a box hold?', 'fr' => 'Combien de chiffres ou de lettres une boîte peut-elle porter ?', 'ar' => 'كم رقماً أو حرفاً تتسع له العلبة؟' ),
					'a' => array(
						'en' => 'The boxes are designed for a number or a pair of initials. For a longer word, write to us on WhatsApp before ordering and we tell you what is possible.',
						'fr' => 'Les boîtes sont pensées pour un nombre ou deux initiales. Pour un mot plus long, écrivez-nous sur WhatsApp avant de commander : nous vous dirons ce qui est possible.',
						'ar' => 'صُمّمت العلب لرقم أو لحرفين. ولكلمة أطول، راسلنا على واتساب قبل الطلب ونخبرك بما هو ممكن.',
					),
				),
				array(
					'q' => array( 'en' => 'What if a colour is not available on the day?', 'fr' => 'Et si une couleur manque ce jour-là ?', 'ar' => 'وإن لم يتوفر لون ما في ذلك اليوم؟' ),
					'a' => array(
						'en' => 'We use the closest shade, of equal or higher value, and keep the design. If the change is significant, we tell you before delivery.',
						'fr' => 'Nous prenons la nuance la plus proche, de valeur égale ou supérieure, en gardant la composition. Si le changement est important, nous vous prévenons avant la livraison.',
						'ar' => 'نستعمل أقرب درجة، بقيمة مساوية أو أعلى، ونحافظ على التصميم. وإن كان التغيير كبيراً، نخبرك قبل التوصيل.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'blush',
			'title'   => array(
				'en' => 'Mark the date in {roses}',
				'fr' => 'Marquez la date en {roses}',
				'ar' => 'احتفل بالتاريخ {بالورد}',
			),
			'body'    => array(
				'en' => 'Choose the box, write the card, set the date. We tie, shape and deliver in Marrakech, from 10:00 to 21:00.',
				'fr' => 'Choisissez la boîte, écrivez la carte, fixez la date. Nous composons et livrons à Marrakech, de 10 h à 21 h.',
				'ar' => 'اختر العلبة، واكتب البطاقة، وحدّد التاريخ. نحن نُعدّ ونوصل في مراكش، من 10:00 إلى 21:00.',
			),
			'image'   => 'product:white-preserved-rose-box',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Romantic gifts', 'fr' => 'Cadeaux romantiques', 'ar' => 'هدايا رومانسية' ), 'link' => 'cat:romanticgifts' ),
				array( 'label' => array( 'en' => 'What the roses mean', 'fr' => 'Le langage des roses', 'ar' => 'معاني الورود' ), 'link' => 'page:flower-meanings' ),
			),
		),
	),
);
