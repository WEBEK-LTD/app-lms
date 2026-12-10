<?php
/**
 * Majorelle demo page: Thank you (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'thank-you',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Thank you flowers',
		'fr' => 'Fleurs pour dire merci',
		'ar' => 'زهور للشكر',
	),
	'slug'     => array(
		'en' => 'thank-you-flowers',
		'fr' => 'fleurs-remerciement',
		'ar' => 'زهور-الشكر',
	),
	'excerpt'  => array(
		'en' => 'For a host, a teacher, a colleague or a neighbour: pink roses, long-lasting chrysanthemums, coffee and chocolate baskets, delivered by hand in Marrakech.',
		'fr' => 'Pour un hôte, un enseignant, un collègue ou un voisin : roses roses, chrysanthèmes qui durent, paniers café et chocolat, livrés en main propre à Marrakech.',
		'ar' => 'لمضيف أو معلّم أو زميل أو جار: ورود وردية، وأقحوان يدوم، وسلال قهوة وشوكولاتة، تُسلَّم يداً بيد في مراكش.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Thank you flowers & gifts delivered in Marrakech',
			'fr' => 'Fleurs et cadeaux de remerciement à Marrakech',
			'ar' => 'زهور وهدايا الشكر مع التوصيل في مراكش',
		),
		'desc'  => array(
			'en' => 'Say thank you with pink roses, chrysanthemums or a coffee and chocolate basket, delivered in Marrakech the same day before 15:00, card in ink.',
			'fr' => 'Dites merci avec des roses roses, des chrysanthèmes ou un panier café et chocolat, livrés à Marrakech le jour même avant 15 h, carte écrite à la main.',
			'ar' => 'قل شكراً بورود وردية أو أقحوان أو سلة قهوة وشوكولاتة، تُوصَل في مراكش في اليوم نفسه قبل 15:00، مع بطاقة مكتوبة باليد.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'split',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'Occasions — Thank you', 'fr' => 'Occasions — Merci', 'ar' => 'المناسبات — شكراً' ),
			'title'   => array(
				'en' => 'Two words, {well} delivered',
				'fr' => 'Un mot, {bien} livré',
				'ar' => 'كلمة واحدة، {تصل} كما يجب',
			),
			'lead'    => array(
				'en' => 'For the friend who hosted you, the teacher at the end of the year, the colleague who covered for you. Flowers or a basket to share, with a card written by hand.',
				'fr' => 'Pour l’amie qui vous a reçu, l’enseignante en fin d’année, le collègue qui vous a remplacé. Des fleurs ou un panier à partager, avec une carte écrite à la main.',
				'ar' => 'للصديقة التي استضافتك، وللمعلّمة في نهاية العام، وللزميل الذي ناب عنك. زهور أو سلة للمشاركة، مع بطاقة مكتوبة باليد.',
			),
			'image'   => 'product:12-pink-roses-in-vase',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See thank-you gifts', 'fr' => 'Voir les cadeaux', 'ar' => 'شاهد الهدايا' ), 'link' => 'product:12-pink-roses-in-vase' ),
				array( 'label' => array( 'en' => 'Ask us on WhatsApp', 'fr' => 'Nous écrire sur WhatsApp', 'ar' => 'راسلنا على واتساب' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — Gratitude', 'fr' => 'N° 01 — La gratitude', 'ar' => 'رقم 01 — الامتنان' ),
			'title'   => array(
				'en' => 'The most {underrated} occasion',
				'fr' => 'L’occasion la plus {oubliée}',
				'ar' => 'المناسبة الأكثر {نسياناً}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Birthdays and anniversaries come with a date. Gratitude doesn’t, which is why it is so often left at a quick message. Yet a thank-you that arrives at the door, unexpected, on an ordinary afternoon, is often the gift people remember longest.</p>
<p>A thank-you should be generous without being heavy. It should not look like an apology or a declaration. Pink roses are the classic answer: their colour has long meant admiration and appreciation, and our <strong>13 pink roses in a vase</strong> arrive ready to put on a table. <strong>Chrysanthemums</strong> say the same with a little more cheer, and last up to two weeks. <strong>Golden Bloom Delight</strong> sets cream and coral roses with Ferrero Rocher in a round pink box: thanks with something sweet.</p>
<p>When the thanks is for a whole household or an office, think of what can be shared. The <strong>Gourmet Coffee & Chocolate Basket</strong> holds two packs of coffee and four boxes of chocolates; the <strong>Fancy Assorted Nuts</strong> arrive in a handcrafted wooden tray that stays after the nuts are gone. A plant does the same over months: a <strong>Kentia palm</strong> in a hallway is a thank-you that grows.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Les anniversaires ont une date. La gratitude n’en a pas, et c’est pour cela qu’elle se limite si souvent à un message rapide. Pourtant, un merci qui sonne à la porte, sans prévenir, un après-midi ordinaire, est souvent le cadeau dont on se souvient le plus longtemps.</p>
<p>Un remerciement doit être généreux sans être lourd. Il ne doit ressembler ni à des excuses, ni à une déclaration. Les roses roses sont la réponse classique : leur couleur dit depuis longtemps l’admiration et la reconnaissance, et nos <strong>13 roses roses en vase</strong> arrivent prêtes à poser sur une table. Les <strong>chrysanthèmes</strong> disent la même chose avec un peu plus de gaieté, et tiennent jusqu’à deux semaines. <strong>Golden Bloom Delight</strong> associe roses crème et corail et Ferrero Rocher dans une boîte ronde rose : un merci avec une douceur.</p>
<p>Quand le merci s’adresse à toute une maison ou à un bureau, pensez à ce qui se partage. Le <strong>panier gourmet café et chocolat</strong> réunit deux paquets de café et quatre boîtes de chocolats ; l’<strong>assortiment de fruits secs</strong> arrive sur un plateau en bois artisanal qui reste une fois les fruits secs terminés. Une plante fait de même pendant des mois : un <strong>palmier Kentia</strong> dans une entrée, c’est un merci qui grandit.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>لأعياد الميلاد والذكريات تواريخ، أما الامتنان فلا تاريخ له، ولذلك كثيراً ما يُختصر في رسالة سريعة. ومع ذلك، فإن الشكر الذي يطرق الباب على غير موعد، في عصر يوم عادي، هو غالباً الهدية التي تبقى في الذاكرة أطول.</p>
<p>الشكر ينبغي أن يكون كريماً دون أن يكون ثقيلاً، وألا يشبه اعتذاراً ولا اعترافاً بالحب. والورد الوردي هو الجواب الكلاسيكي: فلونه يعني منذ زمن الإعجاب والتقدير، و<strong>13 وردة وردية في مزهرية</strong> تصل جاهزة لتوضع على الطاولة. و<strong>الأقحوان</strong> يقول الشيء نفسه بمرح أكثر، ويدوم حتى أسبوعين. و<strong>Golden Bloom Delight</strong> يجمع وروداً كريمية ومرجانية مع Ferrero Rocher في علبة وردية مستديرة: شكر مع شيء حلو.</p>
<p>وحين يكون الشكر لأهل بيت كامل أو لمكتب، فكّر فيما يُقتسم. <strong>سلة القهوة والشوكولاتة الفاخرة</strong> فيها علبتا قهوة وأربع علب شوكولاتة، و<strong>تشكيلة المكسرات الفاخرة</strong> تصل في صينية خشبية مصنوعة يدوياً تبقى بعد أن تنفد المكسرات. والنبتة تفعل الشيء نفسه لشهور: <strong>نخلة الكنتية</strong> في المدخل شكرٌ ينمو.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'cards',
			'tone'    => 'ivory',
			'columns' => 3,
			'eyebrow' => array( 'en' => 'No. 02 — Who to thank', 'fr' => 'N° 02 — Qui remercier', 'ar' => 'رقم 02 — لمن الشكر' ),
			'title'   => array(
				'en' => 'Three thank-yous we {often} send',
				'fr' => 'Trois mercis que l’on envoie {souvent}',
				'ar' => 'ثلاثة أنواع من الشكر {نرسلها} كثيراً',
			),
			'lead'    => array(
				'en' => 'A few ideas, matched to the person and the place.',
				'fr' => 'Quelques idées, selon la personne et le lieu.',
				'ar' => 'بعض الأفكار، حسب الشخص والمكان.',
			),
			'items'   => array(
				array(
					'title' => array( 'en' => 'For a host', 'fr' => 'Pour un hôte', 'ar' => 'للمضيف' ),
					'body'  => array( 'en' => 'After a dinner, a stay in a riad or a family lunch: pink roses in a vase, delivered the next morning.', 'fr' => 'Après un dîner, un séjour en riad ou un déjeuner de famille : des roses roses en vase, livrées le lendemain matin.', 'ar' => 'بعد عشاء أو إقامة في رياض أو غداء عائلي: ورود وردية في مزهرية تصل صباح اليوم التالي.' ),
					'image' => 'product:12-pink-roses-in-vase',
					'link'  => 'product:12-pink-roses-in-vase',
				),
				array(
					'title' => array( 'en' => 'For a teacher', 'fr' => 'Pour un enseignant', 'ar' => 'للمعلّم' ),
					'body'  => array( 'en' => 'At the end of the school year: a cheerful chrysanthemum bouquet that lasts through the last weeks of class.', 'fr' => 'En fin d’année scolaire : un bouquet de chrysanthèmes joyeux qui tient jusqu’aux dernières semaines de classe.', 'ar' => 'في نهاية العام الدراسي: باقة أقحوان مبهجة تدوم حتى آخر أسابيع الدراسة.' ),
					'image' => 'product:chrysanthemum-bouquet',
					'link'  => 'product:chrysanthemum-bouquet',
				),
				array(
					'title' => array( 'en' => 'For a team', 'fr' => 'Pour une équipe', 'ar' => 'لفريق العمل' ),
					'body'  => array( 'en' => 'Coffee and chocolate for the whole office, in a basket tied with ribbon. For several addresses, see corporate gifts.', 'fr' => 'Café et chocolat pour tout le bureau, dans un panier noué d’un ruban. Pour plusieurs adresses, voyez nos cadeaux d’entreprise.', 'ar' => 'قهوة وشوكولاتة للمكتب كله، في سلة مربوطة بشريط. ولعدة عناوين، اطّلع على هدايا الشركات.' ),
					'image' => 'product:gourmet-coffee-chocolate-basket',
					'link'  => 'page:corporate',
				),
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'gifts',
			'eyebrow' => array( 'en' => 'No. 03 — Gifts', 'fr' => 'N° 03 — Cadeaux', 'ar' => 'رقم 03 — الهدايا' ),
			'title'   => array(
				'en' => 'Thanks, in {flowers} and treats',
				'fr' => 'Merci, en {fleurs} et en douceurs',
				'ar' => 'الشكر {بالزهور} والحلوى',
			),
			'lead'    => array(
				'en' => 'Pink roses, chrysanthemums, coffee and chocolate, nuts in a wooden tray, and a palm that lasts.',
				'fr' => 'Roses roses, chrysanthèmes, café et chocolat, fruits secs sur plateau de bois, et un palmier qui dure.',
				'ar' => 'ورود وردية، وأقحوان، وقهوة وشوكولاتة، ومكسرات في صينية خشبية، ونخلة تدوم.',
			),
			'source'  => array(
				'slugs' => array(
					'12-pink-roses-in-vase',
					'chrysanthemum-bouquet',
					'golden-bloom-delight',
					'gourmet-coffee-chocolate-basket',
					'sweet-coffee-gift-basket',
					'fancy-assorted-nuts-in-a-wood-tray',
					'lindt-lindor-assorti-chocolat-au-lait-noir-blanc-200g',
					'plante-kentia',
				),
			),
			'limit'   => 8,
			'layout'  => 'grid',
		),

		array(
			'type'    => 'prose',
			'id'      => 'card',
			'tone'    => 'blush',
			'eyebrow' => array( 'en' => 'No. 04 — The card', 'fr' => 'N° 04 — La carte', 'ar' => 'رقم 04 — البطاقة' ),
			'title'   => array(
				'en' => 'Say {what} you are thankful for',
				'fr' => 'Dites {pourquoi} vous dites merci',
				'ar' => 'قل {لماذا} تشكر',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>“Thank you” is good. “Thank you for the couscous on Friday” is better. Name the thing, keep it short, and we will copy it by hand, in ink.</p>
<ul>
<li>Thank you for a wonderful evening. The terrace, the tagine, the company: all perfect.</li>
<li>For everything you did this year. Our daughter will never forget you.</li>
<li>You saved my week. Coffee’s on me, for a while.</li>
<li>Thank you for opening your home to us. We already miss Marrakech.</li>
<li>To the best neighbours: the plants survived, thanks to you.</li>
<li>Thank you for being there when it mattered.</li>
<li>With gratitude, from all of us at the office.</li>
</ul>
HTML
				,
				'fr' => <<<'HTML'
<p>« Merci », c’est bien. « Merci pour le couscous de vendredi », c’est mieux. Nommez la chose, faites court, et nous la recopions à la main, à l’encre.</p>
<ul>
<li>Merci pour cette belle soirée. La terrasse, le tajine, la compagnie : tout était parfait.</li>
<li>Pour tout ce que vous avez fait cette année. Notre fille ne vous oubliera pas.</li>
<li>Tu m’as sauvé la semaine. Les cafés sont pour moi, pendant un moment.</li>
<li>Merci de nous avoir ouvert votre maison. Marrakech nous manque déjà.</li>
<li>Aux meilleurs voisins : les plantes ont survécu, grâce à vous.</li>
<li>Merci d’avoir été là quand il le fallait.</li>
<li>Avec toute notre reconnaissance, de la part de toute l’équipe.</li>
</ul>
HTML
				,
				'ar' => <<<'HTML'
<p>«شكراً» جميلة، و«شكراً على كسكس الجمعة» أجمل. سمِّ الشيء، واجعلها قصيرة، وننسخها نحن باليد وبالحبر.</p>
<ul>
<li>شكراً على سهرة لا تُنسى: السطح والطاجين والصحبة، كل شيء كان رائعاً.</li>
<li>جزاك الله خيراً على كل ما قدّمته لابنتنا هذا العام.</li>
<li>أنقذت أسبوعي، والقهوة على حسابي لمدة طويلة.</li>
<li>شكراً لأنكم فتحتم لنا بيتكم، اشتقنا إلى مراكش من الآن.</li>
<li>إلى أطيب جيران: النباتات بخير بفضلكم.</li>
<li>شكراً لأنك كنت حاضراً حين احتجت إليك.</li>
<li>مع خالص الامتنان والتقدير، من فريق العمل كله.</li>
</ul>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'eyebrow' => array( 'en' => 'No. 05 — Thanks that grow', 'fr' => 'N° 05 — Un merci qui pousse', 'ar' => 'رقم 05 — شكر ينمو' ),
			'title'   => array(
				'en' => 'A palm instead of a {bouquet}',
				'fr' => 'Un palmier plutôt qu’un {bouquet}',
				'ar' => 'نخلة بدل {الباقة}',
			),
			'body'    => array(
				'en' => '<p>For a doctor’s practice, a new office, or a host who already has every vase filled, a plant is a thank-you that stays. The <strong>Kentia palm</strong> (699 MAD) is elegant and forgiving: bright, indirect light and water when the top of the soil is dry. The <strong>Palm plant</strong> (499 MAD) has the same easy temper, with lush foliage that fills a corner.</p><p>Both arrive ready to place, and both are said to help freshen indoor air.</p>',
				'fr' => '<p>Pour un cabinet médical, de nouveaux bureaux, ou un hôte dont tous les vases sont déjà pleins, une plante est un merci qui reste. Le <strong>palmier Kentia</strong> (699 MAD) est élégant et peu exigeant : lumière vive mais indirecte, arrosage quand le dessus de la terre est sec. Le <strong>palmier</strong> (499 MAD) a le même tempérament facile, avec un feuillage généreux qui habille un coin.</p><p>Tous deux arrivent prêts à placer, et ont la réputation d’aider à rafraîchir l’air intérieur.</p>',
				'ar' => '<p>لعيادة طبيب، أو مكتب جديد، أو مضيف امتلأت كل مزهرياته، النبتة شكر يبقى. <strong>نخلة الكنتية</strong> (699 MAD) أنيقة وقليلة المطالب: ضوء ساطع غير مباشر، وسقي حين تجفّ التربة من الأعلى. و<strong>نبتة النخيل</strong> (499 MAD) بالطبع السهل نفسه، بأوراق كثيفة تملأ الركن.</p><p>تصل الاثنتان جاهزتين للوضع، ويُقال إنهما تساعدان على تنقية هواء الداخل.</p>',
			),
			'image'   => 'product:plante-kentia',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Plants & greenery', 'fr' => 'Plantes & verdure', 'ar' => 'نباتات وخضرة' ), 'link' => 'cat:plants-greenery' ),
			),
		),

		array(
			'type'    => 'features',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 06 — Good to know', 'fr' => 'N° 06 — Bon à savoir', 'ar' => 'رقم 06 — من المفيد أن تعرف' ),
			'title'   => array(
				'en' => 'Thanking from {afar}',
				'fr' => 'Remercier de {loin}',
				'ar' => 'الشكر من {بعيد}',
			),
			'items'   => array(
				array(
					'icon'  => 'redeem',
					'title' => array( 'en' => 'After your stay', 'fr' => 'Après votre séjour', 'ar' => 'بعد إقامتك' ),
					'body'  => array( 'en' => 'Back home? Order online and we deliver to your riad or your hosts in Marrakech.', 'fr' => 'Rentré chez vous ? Commandez en ligne, nous livrons votre riad ou vos hôtes à Marrakech.', 'ar' => 'عدت إلى بلدك؟ اطلب عبر الإنترنت ونوصل إلى رياضك أو مضيفيك في مراكش.' ),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'Any language', 'fr' => 'Dans leur langue', 'ar' => 'بلغتهم' ),
					'body'  => array( 'en' => 'Write the card in English, French or Arabic. We copy it by hand, in ink.', 'fr' => 'Écrivez la carte en français, anglais ou arabe. Nous la recopions à la main, à l’encre.', 'ar' => 'اكتب البطاقة بالعربية أو الفرنسية أو الإنجليزية، وننسخها نحن باليد وبالحبر.' ),
				),
				array(
					'icon'  => 'mail',
					'title' => array( 'en' => 'Delivery confirmed', 'fr' => 'Livraison confirmée', 'ar' => 'تأكيد التسليم' ),
					'body'  => array( 'en' => 'We email you as soon as the gift has been handed over.', 'fr' => 'Nous vous écrivons dès que le cadeau a été remis.', 'ar' => 'نراسلك بالبريد الإلكتروني فور تسليم الهدية.' ),
				),
				array(
					'icon'  => 'local_shipping',
					'title' => array( 'en' => 'Other cities', 'fr' => 'Autres villes', 'ar' => 'مدن أخرى' ),
					'body'  => array( 'en' => 'Next-day courier delivery to Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira.', 'fr' => 'Livraison le lendemain par transporteur à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira.', 'ar' => 'توصيل في اليوم التالي عبر شركة النقل إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 07 — Questions', 'fr' => 'N° 07 — Questions', 'ar' => 'رقم 07 — أسئلة' ),
			'title'   => array(
				'en' => 'Thank-you {questions}',
				'fr' => 'Vos {questions}',
				'ar' => '{أسئلة} شائعة',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Which flowers say thank you?', 'fr' => 'Quelles fleurs disent merci ?', 'ar' => 'ما الزهور التي تقول شكراً؟' ),
					'a' => array(
						'en' => 'Pink roses (appreciation), chrysanthemums (cheer and sincerity) and mixed bright roses. Deep red roses read as romantic: keep them for someone you love.',
						'fr' => 'Les roses roses (reconnaissance), les chrysanthèmes (gaieté et sincérité) et les roses de couleurs vives mélangées. Le rouge profond se lit comme une déclaration : gardez-le pour l’être aimé.',
						'ar' => 'الورود الوردية (التقدير)، والأقحوان (البهجة والصدق)، والورود الزاهية المتنوعة. أما الأحمر الداكن فيُفهم حباً: احتفظ به لمن تحب.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I send a thank-you to a riad or a hotel?', 'fr' => 'Puis-je envoyer un merci à un riad ou un hôtel ?', 'ar' => 'هل يمكنني إرسال شكر إلى رياض أو فندق؟' ),
					'a' => array(
						'en' => 'Yes. Give the name of the place, the person to thank and a phone number. In the medina, add the nearest gate or landmark.',
						'fr' => 'Oui. Indiquez le nom du lieu, la personne à remercier et un numéro de téléphone. Dans la médina, ajoutez la porte ou le repère le plus proche.',
						'ar' => 'نعم. أعطنا اسم المكان واسم الشخص المراد شكره ورقم هاتف. وفي المدينة القديمة، أضف أقرب باب أو علامة مميزة.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I thank several people at once?', 'fr' => 'Puis-je remercier plusieurs personnes à la fois ?', 'ar' => 'هل يمكنني شكر عدة أشخاص دفعة واحدة؟' ),
					'a' => array(
						'en' => 'For a few addresses, place one order per address. For a team or many recipients, our corporate service prepares everything with one invoice.',
						'fr' => 'Pour quelques adresses, passez une commande par adresse. Pour une équipe ou de nombreux destinataires, notre service entreprises prépare tout avec une seule facture.',
						'ar' => 'لعدد قليل من العناوين، اطلب طلباً لكل عنوان. ولفريق أو لعدد كبير من المستلمين، تتولى خدمة الشركات تحضير كل شيء بفاتورة واحدة.',
					),
				),
				array(
					'q' => array( 'en' => 'Is a fruit or chocolate basket appropriate?', 'fr' => 'Un panier de fruits ou de chocolats, est-ce approprié ?', 'ar' => 'هل تليق سلة فواكه أو شوكولاتة؟' ),
					'a' => array(
						'en' => 'Very much so, especially for a family or a team: it is shared, and in Morocco a gift to share is always welcome.',
						'fr' => 'Tout à fait, surtout pour une famille ou une équipe : il se partage, et au Maroc, un cadeau à partager est toujours bienvenu.',
						'ar' => 'تماماً، خاصة لعائلة أو فريق: فهي تُقتسم، وفي المغرب الهدية التي تُقتسم مرحّب بها دائماً.',
					),
				),
				array(
					'q' => array( 'en' => 'How soon can it arrive?', 'fr' => 'Dans quel délai ?', 'ar' => 'متى يمكن أن تصل؟' ),
					'a' => array(
						'en' => 'Today in Marrakech if you order before 15:00, any day from 10:00 to 21:00 in the slot you choose.',
						'fr' => 'Aujourd’hui à Marrakech si vous commandez avant 15 h, n’importe quel jour de 10 h à 21 h dans le créneau choisi.',
						'ar' => 'اليوم في مراكش إذا طلبت قبل 15:00، وفي أي يوم من 10:00 إلى 21:00 في الموعد الذي تختاره.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'majorelle',
			'title'   => array(
				'en' => 'It is never too {late} to say it',
				'fr' => 'Il n’est jamais trop {tard} pour le dire',
				'ar' => 'لم يفت {الأوان} لقولها',
			),
			'body'    => array(
				'en' => 'Choose the gift, write the card, and we carry your thanks to the door anywhere in Marrakech.',
				'fr' => 'Choisissez le cadeau, écrivez la carte, et nous portons votre merci jusqu’à la porte, partout à Marrakech.',
				'ar' => 'اختر الهدية، واكتب البطاقة، ونحمل شكرك إلى الباب في أي مكان بمراكش.',
			),
			'image'   => 'product:golden-bloom-delight',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Shop the selection', 'fr' => 'Voir la sélection', 'ar' => 'تسوّق المجموعة' ), 'link' => 'wc:shop' ),
				array( 'label' => array( 'en' => 'Corporate gifts', 'fr' => 'Cadeaux d’entreprise', 'ar' => 'هدايا الشركات' ), 'link' => 'page:corporate' ),
			),
		),
	),
);
