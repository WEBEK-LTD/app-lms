<?php
/**
 * Majorelle demo page: Love & romance (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'love',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Love & romance',
		'fr' => 'Amour & romantisme',
		'ar' => 'حب ورومانسية',
	),
	'slug'     => array(
		'en' => 'love-and-romance',
		'fr' => 'amour-et-romantisme',
		'ar' => 'حب-ورومانسية',
	),
	'excerpt'  => array(
		'en' => 'Red roses by the dozen, a single stem, a heart box with chocolates: flowers for the days you want to say it, delivered by hand in Marrakech.',
		'fr' => 'Des roses rouges à la douzaine, une seule tige, un cœur de roses et de chocolats : des fleurs pour les jours où vous voulez le dire, livrées en main propre à Marrakech.',
		'ar' => 'ورود حمراء بالدزينة، أو وردة واحدة، أو قلب من الورد والشوكولاتة: زهور للأيام التي تريد أن تقولها فيها، تُسلَّم يداً بيد في مراكش.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Romantic flowers & red roses delivered in Marrakech',
			'fr' => 'Fleurs romantiques et roses rouges livrées à Marrakech',
			'ar' => 'زهور رومانسية وورود حمراء مع التوصيل في مراكش',
		),
		'desc'  => array(
			'en' => 'Red roses, heart boxes and roses with chocolates, hand-delivered in Marrakech the same day before 15:00. Every gift comes with a card written by hand.',
			'fr' => 'Roses rouges, cœurs de roses et roses avec chocolats, livrés à Marrakech le jour même avant 15 h. Chaque cadeau part avec une carte écrite à la main.',
			'ar' => 'ورود حمراء وعلب قلوب وورود مع الشوكولاتة، تُوصَل في مراكش في اليوم نفسه قبل 15:00، ومع كل هدية بطاقة مكتوبة باليد.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'split',
			'tone'    => 'blush',
			'eyebrow' => array( 'en' => 'Occasions — Love', 'fr' => 'Occasions — Amour', 'ar' => 'المناسبات — الحب' ),
			'title'   => array(
				'en' => 'Say it with {red} roses',
				'fr' => 'Dites-le en roses {rouges}',
				'ar' => 'قُلها بالورد {الأحمر}',
			),
			'lead'    => array(
				'en' => 'No date needed. A Tuesday, a long week, a quarrel to mend: roses tied by hand, carried to the door, with three lines in ink that only the two of you will understand.',
				'fr' => 'Pas besoin de date. Un mardi, une longue semaine, une dispute à réparer : des roses nouées à la main, portées jusqu’à la porte, avec trois lignes à l’encre que vous serez seuls à comprendre.',
				'ar' => 'لا حاجة إلى مناسبة. يوم ثلاثاء، أو أسبوع طويل، أو خصام يحتاج إلى صلح: ورود تُربط باليد وتُحمل إلى الباب، مع ثلاثة أسطر بالحبر لا يفهمها غيركما.',
			),
			'image'   => 'product:heart-box-passion',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Shop romantic gifts', 'fr' => 'Voir les cadeaux romantiques', 'ar' => 'تسوّق الهدايا الرومانسية' ), 'link' => 'cat:romanticgifts' ),
				array( 'label' => array( 'en' => 'Ask us on WhatsApp', 'fr' => 'Nous écrire sur WhatsApp', 'ar' => 'راسلنا على واتساب' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — Why roses', 'fr' => 'N° 01 — Pourquoi des roses', 'ar' => 'رقم 01 — لماذا الورد' ),
			'title'   => array(
				'en' => 'The oldest {language} still works',
				'fr' => 'Le plus vieux {langage} fonctionne toujours',
				'ar' => 'أقدم {لغة} ما زالت تعمل',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Some gifts need explaining. A red rose never has. It has carried the same message for centuries, in every language spoken in this city, and it still lands the same way when the door opens and someone is standing there holding it.</p>
<p>How many is a matter of voice rather than rules. A <strong>single rose with Ferrero Rocher</strong> is a whisper, the gesture of someone who knows that less can say more. Twelve deep red stems, wrapped and tied, is the classic declaration. Twenty-four in black paper is the same sentence said with intent. Thirty in the <strong>I Love You Box</strong>, or a hundred and twenty in the trio box in the colours you choose, is something you will both remember.</p>
<p>Red is passion, pink is tenderness, white is a promise. Mixed, they tell a longer story: the <strong>Hues of Love</strong> heart sets red and white roses together, with Lindt chocolates and a small bear. If your love is more chocolate than flower, several of our heart boxes are half roses, half Ferrero Rocher or Raffaello; and if they travel often, satin roses keep their colour for months without a drop of water.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Certains cadeaux demandent une explication. La rose rouge, jamais. Elle porte le même message depuis des siècles, dans toutes les langues parlées dans cette ville, et il arrive toujours de la même façon quand la porte s’ouvre et que quelqu’un se tient là, la rose à la main.</p>
<p>Combien ? C’est une question de ton plus que de règle. Une <strong>rose seule avec Ferrero Rocher</strong>, c’est un murmure, le geste de qui sait que moins peut dire plus. Douze roses rouge profond, emballées et nouées, c’est la déclaration classique. Vingt-quatre dans un papier noir, la même phrase dite avec aplomb. Trente dans la <strong>boîte I Love You</strong>, ou cent vingt dans la boîte trio aux couleurs de votre choix, c’est un souvenir pour deux.</p>
<p>Le rouge dit la passion, le rose la tendresse, le blanc la promesse. Mêlées, elles racontent une histoire plus longue : le cœur <strong>Hues of Love</strong> réunit roses rouges et blanches, chocolats Lindt et un petit ourson. Si votre amour est plus chocolat que fleur, plusieurs de nos cœurs sont moitié roses, moitié Ferrero Rocher ou Raffaello ; et pour qui voyage souvent, les roses en satin gardent leur couleur des mois durant, sans une goutte d’eau.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>بعض الهدايا تحتاج إلى شرح، أما الوردة الحمراء فلا. حملت الرسالة نفسها منذ قرون، بكل اللغات التي تُحكى في هذه المدينة، وما زالت تصل بالطريقة نفسها حين يُفتح الباب ويقف أحدهم حاملاً إياها.</p>
<p>أما العدد فمسألة نبرة لا قاعدة. <strong>وردة واحدة مع Ferrero Rocher</strong> همسة، لفتة من يعرف أن القليل قد يقول الكثير. واثنتا عشرة وردة حمراء داكنة، ملفوفة ومربوطة، هي الاعتراف الكلاسيكي. وأربع وعشرون في ورق أسود هي الجملة نفسها بنبرة واثقة. وثلاثون في <strong>علبة I Love You</strong>، أو مئة وعشرون في العلبة الثلاثية بالألوان التي تختارها، ذكرى تبقى لكما معاً.</p>
<p>الأحمر شغف، والوردي حنان، والأبيض وعد. وحين تجتمع تحكي قصة أطول: قلب <strong>Hues of Love</strong> يجمع الورود الحمراء والبيضاء مع شوكولاتة Lindt ودبدوب صغير. وإن كان حبكما شوكولاتة أكثر منه زهوراً، فعدد من علب القلوب لدينا نصفها ورود ونصفها Ferrero Rocher أو Raffaello؛ ولمن يكثر السفر، تحتفظ ورود الساتان بلونها شهوراً دون قطرة ماء.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'gifts',
			'eyebrow' => array( 'en' => 'No. 02 — Romantic gifts', 'fr' => 'N° 02 — Cadeaux romantiques', 'ar' => 'رقم 02 — هدايا رومانسية' ),
			'title'   => array(
				'en' => 'Roses, hearts and {sweet} things',
				'fr' => 'Des roses, des cœurs et des {douceurs}',
				'ar' => 'ورود وقلوب وأشياء {حلوة}',
			),
			'lead'    => array(
				'en' => 'From a single stem to a hundred and twenty, all tied or boxed in Marrakech on the day of delivery.',
				'fr' => 'D’une seule tige à cent vingt, toutes nouées ou mises en boîte à Marrakech le jour de la livraison.',
				'ar' => 'من ساق واحدة إلى مئة وعشرين، كلها تُربط أو تُوضع في العلب في مراكش يوم التوصيل.',
			),
			'source'  => array( 'cat' => 'romanticgifts' ),
			'limit'   => 12,
			'layout'  => 'grid',
		),

		array(
			'type'    => 'prose',
			'id'      => 'card',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 03 — The card', 'fr' => 'N° 03 — La carte', 'ar' => 'رقم 03 — البطاقة' ),
			'title'   => array(
				'en' => 'Three lines, {no} more',
				'fr' => 'Trois lignes, pas {plus}',
				'ar' => 'ثلاثة أسطر، لا {أكثر}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A love note on a florist’s card is read standing in a doorway, often in front of someone else. Keep it short, keep it yours. We copy it by hand, in ink. Some starting points:</p>
<ul>
<li>No reason. Just you.</li>
<li>I still choose you, every morning.</li>
<li>For the way you laugh at my jokes, even the bad ones.</li>
<li>Sorry. You were right. (Don’t get used to it.)</li>
<li>Counting the days until I’m home. Until then, these.</li>
<li>You make this city feel like home.</li>
<li>Same table as our first dinner, tonight at eight?</li>
<li>Twelve roses, one for every month I’ve loved you more.</li>
</ul>
<p>You can sign with your name, an initial, a private nickname, or leave it unsigned and let them guess.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Un mot d’amour sur une carte de fleuriste se lit debout, sur le pas de la porte, souvent devant quelqu’un. Faites court, faites vrai. Nous le recopions à la main, à l’encre. Quelques points de départ :</p>
<ul>
<li>Sans raison. Juste toi.</li>
<li>Je te choisis encore, chaque matin.</li>
<li>Pour ton rire à mes blagues, même les mauvaises.</li>
<li>Pardon. Tu avais raison. (N’en prends pas l’habitude.)</li>
<li>Je compte les jours avant de rentrer. En attendant, celles-ci.</li>
<li>Avec toi, cette ville a un goût de maison.</li>
<li>Même table que notre premier dîner, ce soir à 20 h ?</li>
<li>Douze roses, une pour chaque mois où je t’ai aimé(e) davantage.</li>
</ul>
<p>Signez de votre prénom, d’une initiale, d’un surnom à vous deux, ou ne signez pas et laissez deviner.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>رسالة الحب على بطاقة الورد تُقرأ واقفاً عند الباب، وأحياناً أمام الآخرين. اجعلها قصيرة، واجعلها تشبهك. ننسخها نحن باليد وبالحبر. إليك بدايات:</p>
<ul>
<li>بلا مناسبة… فقط لأنك أنت.</li>
<li>ما زلت أختارك، كل صباح.</li>
<li>أنت الوطن حين تضيق المدن.</li>
<li>آسف، كنتِ على حق. والورد شاهد.</li>
<li>أعدّ الأيام حتى أعود، وإلى ذلك الحين هذا الورد.</li>
<li>معك صار لكل يوم طعم العيد.</li>
<li>الطاولة نفسها التي تعشّينا عليها أول مرة، الليلة في الثامنة؟</li>
<li>لو كان للقلب لسان، لقال ما تقوله هذه الورود.</li>
</ul>
<p>وقّع باسمك، أو بحرفك الأول، أو بلقب لا يعرفه غيركما، أو اتركها دون توقيع ودعهم يخمّنون.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'flip'    => true,
			'eyebrow' => array( 'en' => 'No. 04 — Roses that stay', 'fr' => 'N° 04 — Des roses qui restent', 'ar' => 'رقم 04 — ورود تبقى' ),
			'title'   => array(
				'en' => 'When love is {long} distance',
				'fr' => 'Quand l’amour est à {distance}',
				'ar' => 'حين يكون الحب {عن بُعد}',
			),
			'body'    => array(
				'en' => '<p>Ordering from Paris, London or Montréal for someone in Marrakech? Fresh roses are at their best for a week; satin and preserved roses last for months. The <strong>Ruby Chocolate Heart</strong> and <strong>Scarlet Romance</strong> set deep red satin roses around golden Ferrero Rocher; the <strong>White preserved rose box</strong> holds 24 white roses treated to keep their shape and colour.</p><p>They need no water, only a place out of direct sun. A good choice when the person you love is about to travel, or when you want the gift to still be there when you finally arrive.</p>',
				'fr' => '<p>Vous commandez depuis Paris, Londres ou Montréal pour quelqu’un à Marrakech ? Les roses fraîches sont à leur plus beau pendant une semaine ; les roses en satin et les roses stabilisées durent des mois. Le <strong>Ruby Chocolate Heart</strong> et <strong>Scarlet Romance</strong> disposent des roses en satin rouge profond autour de Ferrero Rocher dorés ; la <strong>boîte de roses blanches stabilisées</strong> réunit 24 roses traitées pour garder forme et couleur.</p><p>Pas d’eau, seulement une place à l’abri du soleil direct. Un bon choix quand la personne aimée s’apprête à voyager, ou quand vous voulez que le cadeau soit encore là à votre arrivée.</p>',
				'ar' => '<p>تطلب من باريس أو لندن أو مونتريال لشخص في مراكش؟ الورود الطبيعية في أجمل حالاتها لأسبوع، أما ورود الساتان والورود المحفوظة فتدوم شهوراً. <strong>Ruby Chocolate Heart</strong> و<strong>Scarlet Romance</strong> يجمعان ورود ساتان حمراء داكنة حول حبات Ferrero Rocher الذهبية، و<strong>علبة الورود البيضاء المحفوظة</strong> تضم 24 وردة بيضاء عولجت لتحتفظ بشكلها ولونها.</p><p>لا تحتاج إلى ماء، بل إلى مكان بعيد عن الشمس المباشرة فقط. خيار موفّق حين يستعد من تحب للسفر، أو حين تريد أن تبقى الهدية في مكانها إلى أن تصل أنت.</p>',
			),
			'image'   => 'product:ruby-chocolate-heart',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Satin rose collection', 'fr' => 'Collection roses en satin', 'ar' => 'مجموعة ورود الساتان' ), 'link' => 'cat:satin-rose-collection' ),
			),
		),

		array(
			'type'    => 'features',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 05 — With every gift', 'fr' => 'N° 05 — Avec chaque cadeau', 'ar' => 'رقم 05 — مع كل هدية' ),
			'title'   => array(
				'en' => 'What comes with the {roses}',
				'fr' => 'Ce qui accompagne les {roses}',
				'ar' => 'ما يرافق {الورود}',
			),
			'items'   => array(
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'A card in ink', 'fr' => 'Une carte à l’encre', 'ar' => 'بطاقة بالحبر' ),
					'body'  => array( 'en' => 'Written by hand, free, in English, French or Arabic, signed or anonymous.', 'fr' => 'Écrite à la main, offerte, en français, anglais ou arabe, signée ou anonyme.', 'ar' => 'مكتوبة باليد ومجانية، بالعربية أو الفرنسية أو الإنجليزية، موقّعة أو مجهولة.' ),
				),
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Today before 15:00', 'fr' => 'Aujourd’hui avant 15 h', 'ar' => 'اليوم قبل 15:00' ),
					'body'  => array( 'en' => 'Same-day delivery in Marrakech, every day from 10:00 to 21:00, in the slot you choose.', 'fr' => 'Livraison le jour même à Marrakech, tous les jours de 10 h à 21 h, dans le créneau choisi.', 'ar' => 'توصيل في اليوم نفسه في مراكش، كل يوم من 10:00 إلى 21:00، في الموعد الذي تختاره.' ),
				),
				array(
					'icon'  => 'volunteer_activism',
					'title' => array( 'en' => 'Hand delivery', 'fr' => 'En main propre', 'ar' => 'تسليم يداً بيد' ),
					'body'  => array( 'en' => 'Our driver calls first and hands the gift over in person, at the door or the nearest medina gate.', 'fr' => 'Notre livreur appelle d’abord et remet le cadeau en personne, à la porte ou à la porte de médina la plus proche.', 'ar' => 'يتصل سائقنا أولاً ويسلّم الهدية بنفسه، عند الباب أو عند أقرب باب من أبواب المدينة القديمة.' ),
				),
				array(
					'icon'  => 'verified',
					'title' => array( 'en' => '24-hour promise', 'fr' => 'Garantie 24 heures', 'ar' => 'ضمان 24 ساعة' ),
					'body'  => array( 'en' => 'A problem? Send a photo within 24 hours and we replace the gift or refund you.', 'fr' => 'Un souci ? Envoyez une photo sous 24 heures : nous remplaçons le cadeau ou vous remboursons.', 'ar' => 'هناك مشكلة؟ أرسل صورة خلال 24 ساعة ونستبدل الهدية أو نعيد لك المبلغ.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 06 — Questions', 'fr' => 'N° 06 — Questions', 'ar' => 'رقم 06 — أسئلة' ),
			'title'   => array(
				'en' => 'Before you {send} them',
				'fr' => 'Avant de les {envoyer}',
				'ar' => 'قبل أن {ترسلها}',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'How many roses should I send?', 'fr' => 'Combien de roses envoyer ?', 'ar' => 'كم وردة أرسل؟' ),
					'a' => array(
						'en' => 'There is no wrong answer. One says “I thought of you”, twelve is the classic declaration, twenty-four and more is a celebration. Our boxes go from a single stem (349 MAD with Ferrero) to 120 stems in the trio box.',
						'fr' => 'Il n’y a pas de mauvaise réponse. Une rose dit « j’ai pensé à toi », douze, c’est la déclaration classique, vingt-quatre et plus, c’est une fête. Nos créations vont d’une seule tige (349 MAD avec Ferrero) à 120 tiges dans la boîte trio.',
						'ar' => 'لا توجد إجابة خاطئة. الوردة الواحدة تقول «فكّرت فيك»، والاثنتا عشرة اعتراف كلاسيكي، وأربع وعشرون فما فوق احتفال. تبدأ هدايانا من ساق واحدة (349 MAD مع Ferrero) وتصل إلى 120 ساقاً في العلبة الثلاثية.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I keep the gift anonymous?', 'fr' => 'Puis-je rester anonyme ?', 'ar' => 'هل يمكنني إخفاء اسمي؟' ),
					'a' => array(
						'en' => 'Yes. Leave the signature empty or write “Guess who”. We never tell the recipient who sent it.',
						'fr' => 'Oui. Laissez la signature vide ou écrivez « Devine qui ». Nous ne révélons jamais l’expéditeur.',
						'ar' => 'نعم. اترك خانة التوقيع فارغة أو اكتب «خمّن من أنا». لا نكشف اسم المرسل أبداً.',
					),
				),
				array(
					'q' => array( 'en' => 'Can you deliver to a hotel or an office?', 'fr' => 'Livrez-vous à l’hôtel ou au bureau ?', 'ar' => 'هل توصلون إلى فندق أو مكتب؟' ),
					'a' => array(
						'en' => 'Yes. Give us the room number or the company name and a phone number. At a hotel, reception usually takes the gift up; tell us if you would rather we hand it over in person.',
						'fr' => 'Oui. Indiquez le numéro de chambre ou le nom de l’entreprise et un numéro de téléphone. À l’hôtel, la réception monte en général le cadeau ; dites-nous si vous préférez une remise en main propre.',
						'ar' => 'نعم. أعطنا رقم الغرفة أو اسم الشركة ورقم هاتف. في الفندق، يتولى الاستقبال عادةً إيصال الهدية إلى الغرفة؛ أخبرنا إن كنت تفضّل أن نسلّمها شخصياً.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I choose the colour of the roses?', 'fr' => 'Puis-je choisir la couleur des roses ?', 'ar' => 'هل يمكنني اختيار لون الورود؟' ),
					'a' => array(
						'en' => 'Eternity Love and the I Love You Trio box are made in the colours you choose: write them in the order notes. For other designs, the colour is the one shown; if a shade is unavailable we use the closest one, of equal or higher value.',
						'fr' => 'Eternity Love et la boîte trio I Love You sont composées dans les couleurs de votre choix : précisez-les dans les notes de commande. Pour les autres créations, la couleur est celle de la photo ; si une nuance manque, nous prenons la plus proche, de valeur égale ou supérieure.',
						'ar' => 'علبة Eternity Love والعلبة الثلاثية I Love You تُحضَّران بالألوان التي تختارها: اكتبها في ملاحظات الطلب. أما بقية التصاميم فبلون الصورة؛ وإن لم تتوفر درجة ما، نستعمل الأقرب إليها بقيمة مساوية أو أعلى.',
					),
				),
				array(
					'q' => array( 'en' => 'How long will fresh roses last?', 'fr' => 'Combien de temps tiennent les roses fraîches ?', 'ar' => 'كم تدوم الورود الطبيعية؟' ),
					'a' => array(
						'en' => 'About a week with a little care: recut the stems at an angle, use clean cool water, change it every two days, and keep the vase away from sun and fruit. In boxes, water the foam every other day.',
						'fr' => 'Une semaine environ avec un peu de soin : recoupez les tiges en biais, eau propre et fraîche changée tous les deux jours, vase loin du soleil et des fruits. En boîte, arrosez la mousse un jour sur deux.',
						'ar' => 'نحو أسبوع مع قليل من العناية: قصّ السيقان بشكل مائل، واستعمل ماءً نظيفاً بارداً وغيّره كل يومين، وأبعد المزهرية عن الشمس والفواكه. وفي العلب، اسقِ الإسفنج كل يومين.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'ink',
			'title'   => array(
				'en' => 'Some things are better {said} with roses',
				'fr' => 'Certaines choses se disent {mieux} en roses',
				'ar' => 'بعض الكلام {أجمل} بالورد',
			),
			'body'    => array(
				'en' => 'Order before 15:00 for delivery today in Marrakech. Planning for 14 February? See our Valentine’s Day page.',
				'fr' => 'Commandez avant 15 h pour une livraison aujourd’hui à Marrakech. Vous pensez déjà au 14 février ? Voyez notre page Saint-Valentin.',
				'ar' => 'اطلب قبل 15:00 للتوصيل اليوم في مراكش. وتفكر في 14 فبراير؟ اطّلع على صفحة عيد الحب.',
			),
			'image'   => 'product:i-love-you-box-fresh-roses',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Shop romantic gifts', 'fr' => 'Voir les cadeaux romantiques', 'ar' => 'تسوّق الهدايا الرومانسية' ), 'link' => 'cat:romanticgifts' ),
				array( 'label' => array( 'en' => 'Valentine’s Day', 'fr' => 'Saint-Valentin', 'ar' => 'عيد الحب' ), 'link' => 'page:valentines-day' ),
			),
		),
	),
);
