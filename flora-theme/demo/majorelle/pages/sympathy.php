<?php
/**
 * Majorelle demo page: Sympathy & condolences (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'sympathy',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Sympathy & condolences',
		'fr' => 'Condoléances',
		'ar' => 'التعزية والمواساة',
	),
	'slug'     => array(
		'en' => 'sympathy-flowers',
		'fr' => 'fleurs-condoleances',
		'ar' => 'زهور-التعزية',
	),
	'excerpt'  => array(
		'en' => 'White flowers, fruit for the family home and a few careful words: how to send condolences in Marrakech, and what suits a home, a mosque or a funeral service.',
		'fr' => 'Des fleurs blanches, des fruits pour la maison de la famille et quelques mots choisis : comment présenter ses condoléances à Marrakech, et ce qui convient à une maison, une mosquée ou des obsèques.',
		'ar' => 'زهور بيضاء، وفواكه لبيت العائلة، وكلمات قليلة مختارة: كيف تقدّم التعزية في مراكش، وما يناسب البيت أو المسجد أو مراسم الجنازة.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Sympathy flowers & condolence gifts in Marrakech',
			'fr' => 'Fleurs de condoléances à Marrakech',
			'ar' => 'زهور وهدايا التعزية في مراكش',
		),
		'desc'  => array(
			'en' => 'White lilies, white roses and fruit trays for a grieving family in Marrakech, with advice on where to send them and what to write on the card.',
			'fr' => 'Lys blancs, roses blanches et plateaux de fruits pour une famille en deuil à Marrakech, avec nos conseils sur le lieu de livraison et les mots de la carte.',
			'ar' => 'زنابق بيضاء وورود بيضاء وصواني فواكه لعائلة في حداد بمراكش، مع نصائح حول مكان الإرسال وما يُكتب على البطاقة.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'minimal',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'Occasions — Sympathy', 'fr' => 'Occasions — Condoléances', 'ar' => 'المناسبات — التعزية' ),
			'title'   => array(
				'en' => 'When words are {hard} to find',
				'fr' => 'Quand les mots {manquent}',
				'ar' => 'حين {تعجز} الكلمات',
			),
			'lead'    => array(
				'en' => 'White flowers, a tray of fruit for the visitors, a card written by hand. A quiet way to be present for a family in mourning in Marrakech.',
				'fr' => 'Des fleurs blanches, un plateau de fruits pour les visites, une carte écrite à la main. Une manière discrète d’être présent auprès d’une famille en deuil à Marrakech.',
				'ar' => 'زهور بيضاء، وصينية فواكه للمعزّين، وبطاقة مكتوبة باليد. طريقة هادئة لتكون حاضراً مع عائلة في حداد بمراكش.',
			),
			'image'   => 'product:with-all-our-sympathy-lily-arrangement',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See sympathy flowers', 'fr' => 'Voir les compositions', 'ar' => 'شاهد تنسيقات التعزية' ), 'link' => 'product:with-all-our-sympathy-lily-arrangement' ),
				array( 'label' => array( 'en' => 'Write to us', 'fr' => 'Nous écrire', 'ar' => 'راسلنا' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — Being present', 'fr' => 'N° 01 — Être présent', 'ar' => 'رقم 01 — أن تكون حاضراً' ),
			'title'   => array(
				'en' => 'A gesture, not a {display}',
				'fr' => 'Un geste, pas une {démonstration}',
				'ar' => 'لفتة، لا {استعراض}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>When someone loses a person they love, what matters is that you are there, in whatever way you can be. If you are far away, or cannot reach the house in time, flowers or food sent to the family say what a visit would have said: we know, we are thinking of you.</p>
<p>The right gift depends on the family and its tradition, and in Marrakech that can mean very different things. In a Muslim family, the burial usually takes place quickly, often the same day, after the funeral prayer at the mosque. Flowers are not brought to the mosque and are not part of the burial itself. The family then receives condolences at home, traditionally for three days, and the house fills with relatives and neighbours. That is where a gift belongs, and the most useful one is often not flowers at all but something to offer the visitors: a <strong>basket of seasonal fruit</strong> or a <strong>tray of dried fruit and nuts</strong>.</p>
<p>For a Christian service, flowers are part of the farewell and can be sent to the church or the funeral home ahead of the ceremony. In Jewish tradition, as in Muslim tradition, flowers are not usual at the funeral; fruit or food sent to the family home is the familiar gesture. When you are unsure, write to us before ordering: we will help you choose something that fits.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Quand quelqu’un perd un être cher, ce qui compte, c’est d’être là, de la manière dont on le peut. Si vous êtes loin, ou ne pouvez pas rejoindre la maison à temps, des fleurs ou des fruits envoyés à la famille disent ce qu’une visite aurait dit : nous savons, nous pensons à vous.</p>
<p>Le bon cadeau dépend de la famille et de sa tradition, et à Marrakech, cela peut vouloir dire des choses très différentes. Dans une famille musulmane, l’enterrement a lieu en général rapidement, souvent le jour même, après la prière funéraire à la mosquée. On n’apporte pas de fleurs à la mosquée, et elles ne font pas partie de l’inhumation. La famille reçoit ensuite les condoléances à la maison, traditionnellement pendant trois jours, et la maison se remplit de proches et de voisins. C’est là qu’un cadeau a sa place, et le plus utile n’est souvent pas un bouquet mais de quoi recevoir : un <strong>panier de fruits de saison</strong> ou un <strong>plateau de fruits secs</strong>.</p>
<p>Pour une cérémonie chrétienne, les fleurs font partie de l’adieu et peuvent être envoyées à l’église ou au funérarium avant la cérémonie. Dans la tradition juive, comme dans la tradition musulmane, les fleurs ne sont pas d’usage aux obsèques ; des fruits ou un plateau envoyés à la maison de la famille sont le geste habituel. En cas de doute, écrivez-nous avant de commander : nous vous aiderons à choisir ce qui convient.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>حين يفقد أحدهم عزيزاً عليه، فالمهم أن تكون حاضراً، بأي طريقة تستطيعها. وإن كنت بعيداً، أو لا تستطيع الوصول إلى البيت في الوقت المناسب، فالزهور أو الطعام المرسل إلى العائلة يقول ما كانت الزيارة ستقوله: نحن نعلم، ونحن معكم.</p>
<p>والهدية المناسبة تتوقف على العائلة وتقاليدها، وفي مراكش قد يعني ذلك أموراً مختلفة جداً. في العائلة المسلمة يكون الدفن عادةً سريعاً، وكثيراً في اليوم نفسه، بعد صلاة الجنازة في المسجد. ولا تُحمل الزهور إلى المسجد، وليست جزءاً من الدفن. ثم تستقبل العائلة المعزّين في البيت، ثلاثة أيام في العادة، ويمتلئ البيت بالأقارب والجيران. هناك مكان الهدية، وأنفعها في الغالب ليس الزهور بل ما يُقدَّم للمعزّين: <strong>سلة من فواكه الموسم</strong> أو <strong>صينية من الفواكه الجافة والمكسرات</strong>.</p>
<p>أما في المراسم المسيحية، فالزهور جزء من الوداع، ويمكن إرسالها إلى الكنيسة أو إلى دار الجنازة قبل المراسم. وفي التقاليد اليهودية، كما في التقاليد الإسلامية، ليست الزهور من عادات الجنازة؛ والمألوف إرسال الفواكه أو الطعام إلى بيت العائلة. وإن ترددت، راسلنا قبل الطلب ونساعدك في اختيار ما يليق.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'table',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 02 — Where to send', 'fr' => 'N° 02 — Où envoyer', 'ar' => 'رقم 02 — إلى أين ترسل' ),
			'title'   => array(
				'en' => 'Home, mosque or {service}',
				'fr' => 'Maison, mosquée ou {cérémonie}',
				'ar' => 'البيت أو المسجد أو {المراسم}',
			),
			'lead'    => array(
				'en' => 'A simple guide. Every family is different: when in doubt, send to the home.',
				'fr' => 'Un repère simple. Chaque famille est différente : dans le doute, envoyez à la maison.',
				'ar' => 'دليل بسيط. لكل عائلة خصوصيتها: وإن ترددت، فأرسل إلى البيت.',
			),
			'head'    => array(
				array( 'en' => 'Place', 'fr' => 'Lieu', 'ar' => 'المكان' ),
				array( 'en' => 'What suits', 'fr' => 'Ce qui convient', 'ar' => 'ما يناسب' ),
				array( 'en' => 'When', 'fr' => 'Quand', 'ar' => 'متى' ),
			),
			'rows'    => array(
				array(
					array( 'en' => 'Muslim family home', 'fr' => 'Maison d’une famille musulmane', 'ar' => 'بيت عائلة مسلمة' ),
					array( 'en' => 'Fruit basket, dried fruit and nuts, or a sober white arrangement', 'fr' => 'Panier de fruits, fruits secs, ou une composition blanche et sobre', 'ar' => 'سلة فواكه، أو فواكه جافة ومكسرات، أو تنسيق أبيض بسيط' ),
					array( 'en' => 'During the three days of condolences, in the morning or afternoon', 'fr' => 'Pendant les trois jours de condoléances, le matin ou l’après-midi', 'ar' => 'خلال أيام العزاء الثلاثة، صباحاً أو بعد الظهر' ),
				),
				array(
					array( 'en' => 'Mosque', 'fr' => 'Mosquée', 'ar' => 'المسجد' ),
					array( 'en' => 'Nothing: flowers are not brought to the mosque', 'fr' => 'Rien : on n’apporte pas de fleurs à la mosquée', 'ar' => 'لا شيء: لا تُحمل الزهور إلى المسجد' ),
					array( 'en' => 'Send to the family home instead', 'fr' => 'Envoyez plutôt à la maison de la famille', 'ar' => 'أرسل إلى بيت العائلة بدلاً من ذلك' ),
				),
				array(
					array( 'en' => 'Church or funeral home', 'fr' => 'Église ou funérarium', 'ar' => 'الكنيسة أو دار الجنازة' ),
					array( 'en' => 'White lilies and roses, a vase arrangement', 'fr' => 'Lys et roses blancs, une composition en vase', 'ar' => 'زنابق وورود بيضاء، أو تنسيق في مزهرية' ),
					array( 'en' => 'A slot that ends well before the ceremony', 'fr' => 'Un créneau qui se termine bien avant la cérémonie', 'ar' => 'موعد ينتهي قبل المراسم بوقت كافٍ' ),
				),
				array(
					array( 'en' => 'Jewish family home', 'fr' => 'Maison d’une famille juive', 'ar' => 'بيت عائلة يهودية' ),
					array( 'en' => 'Fruit or a tray of dried fruit rather than flowers', 'fr' => 'Des fruits ou un plateau de fruits secs plutôt que des fleurs', 'ar' => 'فواكه أو صينية فواكه جافة بدل الزهور' ),
					array( 'en' => 'During the week of mourning', 'fr' => 'Pendant la semaine de deuil', 'ar' => 'خلال أسبوع الحداد' ),
				),
				array(
					array( 'en' => 'Later, to a friend', 'fr' => 'Plus tard, à un proche', 'ar' => 'لاحقاً، إلى صديق' ),
					array( 'en' => 'A plant or preserved white roses, something that stays', 'fr' => 'Une plante ou des roses blanches stabilisées, quelque chose qui reste', 'ar' => 'نبتة أو ورود بيضاء محفوظة، شيء يبقى' ),
					array( 'en' => 'A few weeks after, when the visits have stopped', 'fr' => 'Quelques semaines après, quand les visites ont cessé', 'ar' => 'بعد بضعة أسابيع، حين تتوقف الزيارات' ),
				),
			),
			'note'    => array(
				'en' => 'Customs vary between families and regions. This table is a starting point, not a rule.',
				'fr' => 'Les usages varient d’une famille et d’une région à l’autre. Ce tableau est un point de départ, pas une règle.',
				'ar' => 'تختلف العادات من عائلة إلى أخرى ومن منطقة إلى أخرى. هذا الجدول نقطة انطلاق، لا قاعدة.',
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'flowers',
			'eyebrow' => array( 'en' => 'No. 03 — Our choice', 'fr' => 'N° 03 — Notre sélection', 'ar' => 'رقم 03 — اختيارنا' ),
			'title'   => array(
				'en' => 'White flowers and {gifts} to share',
				'fr' => 'Fleurs blanches et {présents} à partager',
				'ar' => 'زهور بيضاء و{هدايا} للمشاركة',
			),
			'lead'    => array(
				'en' => 'Lilies, white roses and eucalyptus; fruit and nuts for the visitors; a plant or preserved roses for later.',
				'fr' => 'Lys, roses blanches et eucalyptus ; fruits et fruits secs pour les visites ; une plante ou des roses stabilisées pour plus tard.',
				'ar' => 'زنابق وورود بيضاء وأوكالبتوس؛ وفواكه ومكسرات للمعزّين؛ ونبتة أو ورود محفوظة لما بعد.',
			),
			'source'  => array(
				'slugs' => array(
					'with-all-our-sympathy-lily-arrangement',
					'ethereal-elegance-with-3-white-lilies',
					'pure-serenity',
					'elegant-whisper-box',
					'traditional-fruit-basket-a-fresh-thoughtful-gift',
					'healthy-drynuts-fruits',
					'white-preserved-rose-box',
					'plante-kentia',
				),
			),
			'limit'   => 8,
			'layout'  => 'grid',
		),

		array(
			'type'    => 'prose',
			'id'      => 'card',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 04 — The card', 'fr' => 'N° 04 — La carte', 'ar' => 'رقم 04 — البطاقة' ),
			'title'   => array(
				'en' => 'A few {careful} words',
				'fr' => 'Quelques mots {choisis}',
				'ar' => 'كلمات {مختارة}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A condolence card does not need to explain or console. It needs to say you are there, and to make clear who sent it: the family will want to thank you later, so sign with your full name. We copy your words by hand, in ink.</p>
<ul>
<li>With our deepest sympathy. We are thinking of you all.</li>
<li>So sorry for your loss. He will be greatly missed.</li>
<li>Holding you close in our thoughts during these difficult days.</li>
<li>She brought so much kindness into our lives. With love and sympathy.</li>
<li>No words are enough. We are here for whatever you need.</li>
<li>In loving memory, and with all our thoughts for the family.</li>
<li>May his memory be a blessing.</li>
</ul>
<p>For a Muslim family, the Arabic formulas below are always appropriate, even on a card otherwise written in English or French.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Une carte de condoléances n’a pas à expliquer ni à consoler. Elle dit que vous êtes là, et doit montrer clairement qui l’envoie : la famille voudra vous remercier plus tard, signez donc de votre nom complet. Nous recopions vos mots à la main, à l’encre.</p>
<ul>
<li>Avec toute notre sympathie. Nos pensées vous accompagnent.</li>
<li>Sincères condoléances. Il nous manquera beaucoup.</li>
<li>Nous partageons votre peine et restons à vos côtés.</li>
<li>Elle a mis tant de douceur dans nos vies. Avec toute notre affection.</li>
<li>Aucun mot ne suffit. Nous sommes là, pour tout ce dont vous aurez besoin.</li>
<li>Que Dieu ait son âme et vous donne la force de traverser cette épreuve.</li>
<li>En sa mémoire, et de tout cœur avec la famille.</li>
</ul>
<p>Pour une famille musulmane, les formules arabes ci-dessous sont toujours appropriées, même sur une carte écrite par ailleurs en français.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>بطاقة التعزية لا تحتاج إلى شرح ولا إلى مواساة طويلة. يكفي أن تقول إنك حاضر، وأن يُعرف بوضوح من أرسلها: ستودّ العائلة أن تشكرك لاحقاً، فوقّع باسمك الكامل. ننسخ كلماتك نحن باليد وبالحبر.</p>
<ul>
<li>إنا لله وإنا إليه راجعون.</li>
<li>عظّم الله أجركم، وأحسن عزاءكم، وغفر لميتكم.</li>
<li>البقاء لله، ولا أراكم الله مكروهاً بعده.</li>
<li>تغمّده الله بواسع رحمته، وأسكنه فسيح جناته، وألهمكم الصبر والسلوان.</li>
<li>رحمها الله رحمة واسعة، وجعل قبرها روضة من رياض الجنة.</li>
<li>قلوبنا معكم في هذا المصاب، ونحن إلى جانبكم في كل ما تحتاجونه.</li>
<li>أحرّ التعازي وأصدق المواساة للعائلة الكريمة.</li>
</ul>
<p>هذه الصيغ مناسبة دائماً للعائلات المسلمة، حتى على بطاقة مكتوبة في باقيها بالفرنسية أو الإنجليزية.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'flip'    => true,
			'eyebrow' => array( 'en' => 'No. 05 — The arrangement', 'fr' => 'N° 05 — La composition', 'ar' => 'رقم 05 — التنسيق' ),
			'title'   => array(
				'en' => 'White, green, and {nothing} more',
				'fr' => 'Du blanc, du vert, et {rien} de plus',
				'ar' => 'أبيض وأخضر، و{لا} شيء غيرهما',
			),
			'body'    => array(
				'en' => '<p><strong>With All Our Sympathy</strong> (799 MAD) gathers white lilies, white roses and eucalyptus in a calm, upright arrangement. <strong>Ethereal Elegance</strong> (349 MAD) is simpler still: three white lilies. <strong>Pure Serenity</strong> (799 MAD) sets mixed white flowers in a clear vase, and the <strong>Elegant Whisper Box</strong> (559 MAD) holds creamy white roses and chrysanthemums.</p><p>White says respect without saying too much. Leave aside bright ribbons, balloons and heart shapes: here, the plainer the better.</p>',
				'fr' => '<p><strong>With All Our Sympathy</strong> (799 MAD) réunit lys blancs, roses blanches et eucalyptus dans une composition droite et calme. <strong>Ethereal Elegance</strong> (349 MAD) est plus simple encore : trois lys blancs. <strong>Pure Serenity</strong> (799 MAD) dispose des fleurs blanches variées dans un vase transparent, et l’<strong>Elegant Whisper Box</strong> (559 MAD) accueille roses crème et chrysanthèmes.</p><p>Le blanc dit le respect sans en dire trop. Laissez de côté rubans vifs, ballons et formes de cœur : ici, plus c’est sobre, mieux c’est.</p>',
				'ar' => '<p><strong>With All Our Sympathy</strong> (799 MAD) يجمع الزنابق البيضاء والورود البيضاء والأوكالبتوس في تنسيق هادئ قائم. و<strong>Ethereal Elegance</strong> (349 MAD) أبسط منه: ثلاث زنابق بيضاء. و<strong>Pure Serenity</strong> (799 MAD) زهور بيضاء متنوعة في مزهرية شفافة، و<strong>Elegant Whisper Box</strong> (559 MAD) ورود كريمية وأقحوان.</p><p>الأبيض يقول الاحترام دون أن يقول أكثر من اللازم. فاترك جانباً الأشرطة الزاهية والبالونات وأشكال القلوب: هنا، كلما كان أبسط كان أفضل.</p>',
			),
			'image'   => 'product:ethereal-elegance-with-3-white-lilies',
		),

		array(
			'type'    => 'features',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 06 — Practical', 'fr' => 'N° 06 — En pratique', 'ar' => 'رقم 06 — عملياً' ),
			'title'   => array(
				'en' => 'Before you {order}',
				'fr' => 'Avant de {commander}',
				'ar' => 'قبل أن {تطلب}',
			),
			'items'   => array(
				array(
					'icon'  => 'call',
					'title' => array( 'en' => 'Name a contact', 'fr' => 'Indiquez un contact', 'ar' => 'حدّد شخصاً للتواصل' ),
					'body'  => array( 'en' => 'A relative or neighbour who can receive the gift, so the closest family is not disturbed.', 'fr' => 'Un proche ou un voisin qui peut recevoir le cadeau, pour ne pas déranger la famille la plus proche.', 'ar' => 'قريب أو جار يستلم الهدية، حتى لا تُزعَج العائلة الأقرب.' ),
				),
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Give the hour', 'fr' => 'Précisez l’heure', 'ar' => 'حدّد الساعة' ),
					'body'  => array( 'en' => 'For a ceremony, tell us its time in the delivery note and pick the slot before. Same day if ordered before 15:00.', 'fr' => 'Pour une cérémonie, indiquez son heure dans la note de livraison et choisissez le créneau précédent. Le jour même si vous commandez avant 15 h.', 'ar' => 'للمراسم، اكتب موعدها في ملاحظة التوصيل واختر الموعد الذي يسبقها. في اليوم نفسه إذا طلبت قبل 15:00.' ),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'Sign in full', 'fr' => 'Signez en entier', 'ar' => 'وقّع باسمك الكامل' ),
					'body'  => array( 'en' => 'First and last name, or the name of the company, so the family knows whom to thank.', 'fr' => 'Prénom et nom, ou le nom de l’entreprise, pour que la famille sache qui remercier.', 'ar' => 'الاسم واللقب، أو اسم الشركة، لتعرف العائلة من تشكر.' ),
				),
				array(
					'icon'  => 'eco',
					'title' => array( 'en' => 'Something that stays', 'fr' => 'Quelque chose qui reste', 'ar' => 'شيء يبقى' ),
					'body'  => array( 'en' => 'A Kentia palm or preserved white roses keep the thought alive long after the visits end.', 'fr' => 'Un palmier Kentia ou des roses blanches stabilisées prolongent la pensée bien après la fin des visites.', 'ar' => 'نخلة الكنتية أو الورود البيضاء المحفوظة تُبقي الذكرى حيّة بعد انتهاء الزيارات بزمن.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 07 — Questions', 'fr' => 'N° 07 — Questions', 'ar' => 'رقم 07 — أسئلة' ),
			'title'   => array(
				'en' => 'Questions, {answered} gently',
				'fr' => 'Vos questions, {simplement}',
				'ar' => 'أسئلتكم، {بهدوء}',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Is it appropriate to send flowers to a Muslim family?', 'fr' => 'Peut-on envoyer des fleurs à une famille musulmane ?', 'ar' => 'هل يليق إرسال الزهور إلى عائلة مسلمة؟' ),
					'a' => array(
						'en' => 'To the home, a sober white arrangement is accepted by many families, especially in the city. Fruit or a tray of dried fruit and nuts is always appropriate and useful for the many visitors. Flowers are not taken to the mosque or the burial.',
						'fr' => 'À la maison, une composition blanche et sobre est acceptée par de nombreuses familles, surtout en ville. Des fruits ou un plateau de fruits secs sont toujours appropriés, et utiles pour les nombreuses visites. On n’apporte pas de fleurs à la mosquée ni à l’enterrement.',
						'ar' => 'إلى البيت، يقبل كثير من العائلات تنسيقاً أبيض بسيطاً، خاصة في المدينة. أما الفواكه أو صينية الفواكه الجافة والمكسرات فمناسبة دائماً، ونافعة لكثرة المعزّين. ولا تُحمل الزهور إلى المسجد ولا إلى الدفن.',
					),
				),
				array(
					'q' => array( 'en' => 'Can you deliver today?', 'fr' => 'Pouvez-vous livrer aujourd’hui ?', 'ar' => 'هل يمكنكم التوصيل اليوم؟' ),
					'a' => array(
						'en' => 'Yes, in Marrakech, for orders placed before 15:00 (13:00 for outer areas). We deliver every day from 10:00 to 21:00.',
						'fr' => 'Oui, à Marrakech, pour toute commande avant 15 h (13 h pour les zones éloignées). Nous livrons tous les jours de 10 h à 21 h.',
						'ar' => 'نعم، في مراكش، للطلبات قبل 15:00 (و13:00 للمناطق البعيدة). نوصل كل يوم من 10:00 إلى 21:00.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I send flowers to a church service?', 'fr' => 'Puis-je faire livrer des fleurs pour une messe ?', 'ar' => 'هل يمكنني إرسال زهور إلى قدّاس في الكنيسة؟' ),
					'a' => array(
						'en' => 'Yes. Give us the address, the time of the service and the name of a contact on site, and choose a slot that ends well before it begins.',
						'fr' => 'Oui. Indiquez l’adresse, l’heure de la cérémonie et le nom d’un contact sur place, et choisissez un créneau qui se termine bien avant le début.',
						'ar' => 'نعم. أعطنا العنوان وموعد المراسم واسم شخص للتواصل في المكان، واختر موعداً ينتهي قبل بدايتها بوقت كافٍ.',
					),
				),
				array(
					'q' => array( 'en' => 'Should the card be signed?', 'fr' => 'Faut-il signer la carte ?', 'ar' => 'هل يجب توقيع البطاقة؟' ),
					'a' => array(
						'en' => 'Yes. Unlike a romantic gift, condolences should never be anonymous: the family keeps the cards and often thanks each sender afterwards.',
						'fr' => 'Oui. Contrairement à un cadeau romantique, des condoléances ne sont jamais anonymes : la famille garde les cartes et remercie souvent chacun ensuite.',
						'ar' => 'نعم. بخلاف الهدايا الرومانسية، لا تكون التعزية مجهولة أبداً: تحتفظ العائلة بالبطاقات، وكثيراً ما تشكر كل مرسل بعد ذلك.',
					),
				),
				array(
					'q' => array( 'en' => 'I live abroad. Can I still send something?', 'fr' => 'J’habite à l’étranger. Puis-je quand même envoyer quelque chose ?', 'ar' => 'أعيش خارج المغرب، هل يمكنني إرسال شيء؟' ),
					'a' => array(
						'en' => 'Yes. You order and pay online from any country, and we email you once the gift has been delivered. Many families abroad send a fruit basket to the house during the days of condolences.',
						'fr' => 'Oui. Vous commandez et payez en ligne depuis n’importe quel pays, et nous vous prévenons par e-mail une fois le cadeau livré. Beaucoup de proches à l’étranger envoient un panier de fruits à la maison pendant les jours de condoléances.',
						'ar' => 'نعم. تطلب وتدفع عبر الإنترنت من أي بلد، ونراسلك بالبريد الإلكتروني فور التسليم. ويرسل كثير من الأقارب في الخارج سلة فواكه إلى البيت خلال أيام العزاء.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'moss',
			'title'   => array(
				'en' => 'We are here to {help}',
				'fr' => 'Nous sommes là pour vous {aider}',
				'ar' => 'نحن هنا {لمساعدتك}',
			),
			'body'    => array(
				'en' => 'Not sure what suits the family? Write to us on WhatsApp[yf_store_if field="whatsapp"] at [yf_store field="whatsapp" link="1"][/yf_store_if] and tell us a little about them. We will suggest something fitting.',
				'fr' => 'Vous ne savez pas ce qui conviendra à la famille ? Écrivez-nous sur WhatsApp[yf_store_if field="whatsapp"] au [yf_store field="whatsapp" link="1"][/yf_store_if] en nous parlant un peu d’elle : nous vous proposerons ce qui convient.',
				'ar' => 'لا تعرف ما يناسب العائلة؟ راسلنا على واتساب[yf_store_if field="whatsapp"] على [yf_store field="whatsapp" link="1"][/yf_store_if] وحدّثنا قليلاً عنها، ونقترح عليك ما يليق.',
			),
			'image'   => 'product:pure-serenity',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Write to us', 'fr' => 'Nous écrire', 'ar' => 'راسلنا' ), 'link' => 'wa' ),
				array( 'label' => array( 'en' => 'See white arrangements', 'fr' => 'Voir les compositions blanches', 'ar' => 'شاهد التنسيقات البيضاء' ), 'link' => 'cat:vase-arrangements' ),
			),
		),
	),
);
