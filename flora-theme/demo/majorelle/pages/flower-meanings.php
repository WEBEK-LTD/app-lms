<?php
/**
 * Majorelle demo page: Flower meanings (child of Occasions).
 *
 * A glossary of the flowers the catalogue actually sells.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'flower-meanings',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Flower meanings',
		'fr' => 'Le langage des fleurs',
		'ar' => 'معاني الزهور',
	),
	'slug'     => array(
		'en' => 'flower-meanings',
		'fr' => 'langage-des-fleurs',
		'ar' => 'معاني-الزهور',
	),
	'excerpt'  => array(
		'en' => 'What roses say colour by colour, what lilies, chrysanthemums, baby’s breath and eucalyptus mean, when they are in season and how to keep them: a glossary of the flowers we sell.',
		'fr' => 'Ce que disent les roses couleur par couleur, ce que signifient lys, chrysanthèmes, gypsophile et eucalyptus, leur saison et leur entretien : le glossaire des fleurs que nous vendons.',
		'ar' => 'ما تقوله الورود لوناً لوناً، وما تعنيه الزنابق والأقحوان ونفَس الطفل والأوكالبتوس، ومواسمها، وكيف تعتني بها: دليل الزهور التي نبيعها.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Flower meanings: roses by colour, lilies and more',
			'fr' => 'Langage des fleurs : roses par couleur, lys et plus',
			'ar' => 'معاني الزهور: الورود حسب اللون والزنابق وغيرها',
		),
		'desc'  => array(
			'en' => 'What red, pink, white, yellow and coral roses mean, plus lilies, chrysanthemums and baby’s breath: meaning, season and care for each flower we sell.',
			'fr' => 'Ce que disent les roses rouges, roses, blanches, jaunes et corail, mais aussi lys, chrysanthèmes et gypsophile : sens, saison et entretien de nos fleurs.',
			'ar' => 'ماذا تعني الورود الحمراء والوردية والبيضاء والصفراء والمرجانية، والزنابق والأقحوان ونفَس الطفل: المعنى والموسم والعناية لكل زهرة نبيعها.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'minimal',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'Glossary — Flower meanings', 'fr' => 'Glossaire — Le langage des fleurs', 'ar' => 'دليل — معاني الزهور' ),
			'title'   => array(
				'en' => 'What your flowers {say}',
				'fr' => 'Ce que {disent} vos fleurs',
				'ar' => 'ماذا {تقول} زهورك',
			),
			'lead'    => array(
				'en' => 'Every flower we sell, what it has meant over the centuries, when it is at its best and how to keep it. A short glossary, written by florists, for choosing with intent.',
				'fr' => 'Chaque fleur que nous vendons, ce qu’elle a voulu dire au fil des siècles, quand elle est à son meilleur et comment la garder. Un petit glossaire de fleuristes, pour choisir en connaissance de cause.',
				'ar' => 'كل زهرة نبيعها، وما عنته عبر القرون، ومتى تكون في أجمل حالاتها، وكيف تحافظ عليها. دليل قصير كتبه بائعو زهور، لتختار عن قصد.',
			),
			'image'   => 'product:flower-delights',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Roses by colour', 'fr' => 'Les roses par couleur', 'ar' => 'الورود حسب اللون' ), 'link' => 'cat:roses' ),
				array( 'label' => array( 'en' => 'Care guide', 'fr' => 'Guide d’entretien', 'ar' => 'دليل العناية' ), 'link' => 'page:care-guide' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — Before you read', 'fr' => 'N° 01 — Avant de lire', 'ar' => 'رقم 01 — قبل أن تقرأ' ),
			'title'   => array(
				'en' => 'A language, not a {rulebook}',
				'fr' => 'Un langage, pas un {règlement}',
				'ar' => 'لغة، لا {كتاب} قواعد',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>The idea that every flower carries a message is very old. Persian and Ottoman poets wrote with roses long before nineteenth-century Europe turned it into a fashion, with little dictionaries that told a suitor which bloom meant hope and which meant regret. The dictionaries often disagreed with each other, and they still do.</p>
<p>So read what follows as a language rather than a set of rules. Most people who receive flowers do not look up their meaning; they notice the colour, the scent, the care in the wrapping and the words on the card. Meaning matters most at the edges: deep red roses read as romance almost everywhere, white flowers suit sympathy, and in France and Belgium chrysanthemums belong to All Saints’ Day and the cemetery.</p>
<p>This glossary lists only the flowers we actually sell, so that every line leads to something you can order today. You will not find peonies, orchids, tulips, carnations, gerberas or sunflowers here: they are not in our shop at the moment. What you will find is the rose in all its colours, the white lily, the chrysanthemum, the two companions that soften a bouquet, baby’s breath and eucalyptus, and the roses that never fade.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>L’idée que chaque fleur porte un message est très ancienne. Les poètes persans et ottomans écrivaient déjà avec des roses bien avant que l’Europe du XIXᵉ siècle n’en fasse une mode, avec de petits dictionnaires qui indiquaient au soupirant quelle fleur disait l’espoir et laquelle le regret. Ces dictionnaires se contredisaient souvent, et c’est toujours le cas.</p>
<p>Lisez donc ce qui suit comme un langage, pas comme un règlement. La plupart des personnes qui reçoivent des fleurs n’en cherchent pas le sens : elles remarquent la couleur, le parfum, le soin de l’emballage et les mots de la carte. Le sens compte surtout aux extrémités : les roses rouge profond se lisent comme une déclaration presque partout, les fleurs blanches conviennent aux condoléances, et en France comme en Belgique, le chrysanthème appartient à la Toussaint et au cimetière.</p>
<p>Ce glossaire ne présente que les fleurs que nous vendons réellement, pour que chaque ligne mène à quelque chose que vous pouvez commander aujourd’hui. Vous n’y trouverez ni pivoines, ni orchidées, ni tulipes, ni œillets, ni gerberas, ni tournesols : ils ne sont pas dans notre boutique pour le moment. Vous y trouverez la rose dans toutes ses couleurs, le lys blanc, le chrysanthème, les deux compagnons qui adoucissent un bouquet, gypsophile et eucalyptus, et les roses qui ne fanent jamais.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>فكرة أن لكل زهرة رسالة فكرة قديمة جداً. كتب الشعراء الفرس والعثمانيون بالورد قبل أن تجعلها أوروبا في القرن التاسع عشر موضة، بقواميس صغيرة تخبر العاشق أي زهرة تعني الأمل وأيها تعني الندم. وكثيراً ما تناقضت تلك القواميس، وما زالت.</p>
<p>لذلك اقرأ ما يلي على أنه لغة لا مجموعة قواعد. معظم من يتلقون الزهور لا يبحثون عن معناها، بل يلاحظون اللون والعطر والعناية بالتغليف والكلمات على البطاقة. ويهمّ المعنى أكثر عند الأطراف: الورد الأحمر الداكن يُفهم حباً في كل مكان تقريباً، والزهور البيضاء تليق بالتعزية، وفي فرنسا وبلجيكا يرتبط الأقحوان بعيد جميع القديسين وبالمقابر.</p>
<p>لا يضم هذا الدليل إلا الزهور التي نبيعها فعلاً، ليقودك كل سطر فيه إلى شيء يمكنك طلبه اليوم. لن تجد هنا الفاوانيا ولا الأوركيد ولا التوليب ولا القرنفل ولا الجربيرا ولا عبّاد الشمس، فهي ليست في متجرنا حالياً. ستجد الوردة بكل ألوانها، والزنبق الأبيض، والأقحوان، والرفيقين اللذين يليّنان الباقة، نفَس الطفل والأوكالبتوس، والورود التي لا تذبل.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'table',
			'id'      => 'glossary',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 02 — The glossary', 'fr' => 'N° 02 — Le glossaire', 'ar' => 'رقم 02 — الدليل' ),
			'title'   => array(
				'en' => 'Meaning, season, {care}',
				'fr' => 'Sens, saison, {entretien}',
				'ar' => 'المعنى، والموسم، و{العناية}',
			),
			'lead'    => array(
				'en' => 'Roses and lilies reach us all year from growers; the natural season is when they are most generous.',
				'fr' => 'Roses et lys nous parviennent toute l’année de chez les producteurs ; la saison naturelle est celle où ils sont le plus généreux.',
				'ar' => 'تصلنا الورود والزنابق طوال السنة من المزارعين، والموسم الطبيعي هو الوقت الذي تكون فيه في أوج سخائها.',
			),
			'head'    => array(
				array( 'en' => 'Flower', 'fr' => 'Fleur', 'ar' => 'الزهرة' ),
				array( 'en' => 'Meaning', 'fr' => 'Sens', 'ar' => 'المعنى' ),
				array( 'en' => 'Season', 'fr' => 'Saison', 'ar' => 'الموسم' ),
				array( 'en' => 'Care hint', 'fr' => 'Conseil d’entretien', 'ar' => 'نصيحة للعناية' ),
			),
			'rows'    => array(
				array(
					array( 'en' => 'Red rose', 'fr' => 'Rose rouge', 'ar' => 'الوردة الحمراء' ),
					array( 'en' => 'Love, passion, “I love you”', 'fr' => 'Amour, passion, « je t’aime »', 'ar' => 'الحب والشغف، «أحبك»' ),
					array( 'en' => 'All year; most generous in spring', 'fr' => 'Toute l’année ; plus généreuse au printemps', 'ar' => 'طوال السنة، وأسخى في الربيع' ),
					array( 'en' => 'Recut 2 cm at an angle, water every two days', 'fr' => 'Recouper 2 cm en biais, eau tous les deux jours', 'ar' => 'قصّ 2 سم بشكل مائل، وغيّر الماء كل يومين' ),
				),
				array(
					array( 'en' => 'Deep red rose', 'fr' => 'Rose rouge profond', 'ar' => 'الوردة الحمراء الداكنة' ),
					array( 'en' => 'Devotion, a love that has lasted', 'fr' => 'Dévotion, un amour qui dure', 'ar' => 'الإخلاص، وحبّ دام طويلاً' ),
					array( 'en' => 'All year', 'fr' => 'Toute l’année', 'ar' => 'طوال السنة' ),
					array( 'en' => 'Keep away from sun: dark petals mark easily', 'fr' => 'À l’abri du soleil : les pétales foncés marquent vite', 'ar' => 'أبعدها عن الشمس، فالبتلات الداكنة تتأثر بسرعة' ),
				),
				array(
					array( 'en' => 'Pink rose', 'fr' => 'Rose rose', 'ar' => 'الوردة الوردية' ),
					array( 'en' => 'Admiration, gratitude, tenderness', 'fr' => 'Admiration, gratitude, tendresse', 'ar' => 'الإعجاب والامتنان والحنان' ),
					array( 'en' => 'All year', 'fr' => 'Toute l’année', 'ar' => 'طوال السنة' ),
					array( 'en' => 'Remove leaves below the waterline', 'fr' => 'Retirer les feuilles sous la ligne d’eau', 'ar' => 'أزل الأوراق التي تحت سطح الماء' ),
				),
				array(
					array( 'en' => 'White rose', 'fr' => 'Rose blanche', 'ar' => 'الوردة البيضاء' ),
					array( 'en' => 'Purity, respect, new beginnings, remembrance', 'fr' => 'Pureté, respect, nouveaux départs, souvenir', 'ar' => 'النقاء والاحترام والبدايات الجديدة والذكرى' ),
					array( 'en' => 'All year', 'fr' => 'Toute l’année', 'ar' => 'طوال السنة' ),
					array( 'en' => 'Handle by the stem: petals bruise brown', 'fr' => 'Tenir par la tige : les pétales brunissent au toucher', 'ar' => 'أمسكها من الساق، فالبتلات تسمرّ عند اللمس' ),
				),
				array(
					array( 'en' => 'Cream and ivory rose', 'fr' => 'Rose crème et ivoire', 'ar' => 'الوردة الكريمية والعاجية' ),
					array( 'en' => 'Charm, thoughtfulness, quiet elegance', 'fr' => 'Charme, délicatesse, élégance discrète', 'ar' => 'الجاذبية واللطف والأناقة الهادئة' ),
					array( 'en' => 'All year', 'fr' => 'Toute l’année', 'ar' => 'طوال السنة' ),
					array( 'en' => 'Cool water, away from fruit', 'fr' => 'Eau fraîche, loin des fruits', 'ar' => 'ماء بارد، بعيداً عن الفواكه' ),
				),
				array(
					array( 'en' => 'Coral and peach rose', 'fr' => 'Rose corail et pêche', 'ar' => 'الوردة المرجانية والخوخية' ),
					array( 'en' => 'Gratitude, sincerity, warmth', 'fr' => 'Gratitude, sincérité, chaleur', 'ar' => 'الامتنان والصدق والدفء' ),
					array( 'en' => 'All year; best in spring and autumn', 'fr' => 'Toute l’année ; au mieux au printemps et à l’automne', 'ar' => 'طوال السنة، وأجملها في الربيع والخريف' ),
					array( 'en' => 'Opens fast in warmth: keep in a cool room', 'fr' => 'S’ouvre vite à la chaleur : pièce fraîche', 'ar' => 'تتفتح بسرعة في الحرّ، فضعها في غرفة باردة' ),
				),
				array(
					array( 'en' => 'Yellow rose', 'fr' => 'Rose jaune', 'ar' => 'الوردة الصفراء' ),
					array( 'en' => 'Friendship, joy, good wishes', 'fr' => 'Amitié, joie, vœux de bonheur', 'ar' => 'الصداقة والفرح والتمنيات الطيبة' ),
					array( 'en' => 'All year', 'fr' => 'Toute l’année', 'ar' => 'طوال السنة' ),
					array( 'en' => 'Recut every few days', 'fr' => 'Recouper tous les deux ou trois jours', 'ar' => 'قصّ الساق كل بضعة أيام' ),
				),
				array(
					array( 'en' => 'Orange rose', 'fr' => 'Rose orange', 'ar' => 'الوردة البرتقالية' ),
					array( 'en' => 'Enthusiasm, energy, congratulations', 'fr' => 'Enthousiasme, énergie, félicitations', 'ar' => 'الحماس والطاقة والتهنئة' ),
					array( 'en' => 'All year', 'fr' => 'Toute l’année', 'ar' => 'طوال السنة' ),
					array( 'en' => 'Fresh water every two days', 'fr' => 'Eau fraîche tous les deux jours', 'ar' => 'ماء نظيف كل يومين' ),
				),
				array(
					array( 'en' => 'Purple rose', 'fr' => 'Rose mauve', 'ar' => 'الوردة البنفسجية' ),
					array( 'en' => 'Enchantment, love at first sight', 'fr' => 'Enchantement, coup de foudre', 'ar' => 'الافتتان والحب من النظرة الأولى' ),
					array( 'en' => 'All year, in mixed boxes', 'fr' => 'Toute l’année, dans les boîtes mélangées', 'ar' => 'طوال السنة، في العلب المتنوعة' ),
					array( 'en' => 'In a box: water the foam every other day', 'fr' => 'En boîte : arroser la mousse un jour sur deux', 'ar' => 'في العلبة: اسقِ الإسفنج كل يومين' ),
				),
				array(
					array( 'en' => 'White lily', 'fr' => 'Lys blanc', 'ar' => 'الزنبق الأبيض' ),
					array( 'en' => 'Purity, respect, sympathy; also celebration', 'fr' => 'Pureté, respect, condoléances ; aussi la fête', 'ar' => 'النقاء والاحترام والمواساة، والاحتفال أيضاً' ),
					array( 'en' => 'All year; naturally summer', 'fr' => 'Toute l’année ; naturellement l’été', 'ar' => 'طوال السنة، وموسمه الطبيعي الصيف' ),
					array( 'en' => 'Pinch off the pollen anthers as buds open', 'fr' => 'Retirer les étamines à l’ouverture des boutons', 'ar' => 'انزع الأسدية عند تفتح البراعم' ),
				),
				array(
					array( 'en' => 'Chrysanthemum', 'fr' => 'Chrysanthème', 'ar' => 'الأقحوان' ),
					array( 'en' => 'Joy, long life, sincerity (mourning in France and Belgium)', 'fr' => 'Joie, longévité, sincérité (deuil en France et en Belgique)', 'ar' => 'الفرح وطول العمر والصدق (والحداد في فرنسا وبلجيكا)' ),
					array( 'en' => 'All year; naturally autumn', 'fr' => 'Toute l’année ; naturellement l’automne', 'ar' => 'طوال السنة، وموسمه الطبيعي الخريف' ),
					array( 'en' => 'Long-lived: often two weeks in fresh water', 'fr' => 'Longue tenue : souvent deux semaines en eau fraîche', 'ar' => 'طويل العمر: غالباً أسبوعان في ماء نظيف' ),
				),
				array(
					array( 'en' => 'Baby’s breath', 'fr' => 'Gypsophile', 'ar' => 'نفَس الطفل' ),
					array( 'en' => 'Innocence, everlasting love', 'fr' => 'Innocence, amour éternel', 'ar' => 'البراءة والحب الدائم' ),
					array( 'en' => 'All year', 'fr' => 'Toute l’année', 'ar' => 'طوال السنة' ),
					array( 'en' => 'Dries beautifully: hang it upside down', 'fr' => 'Sèche très bien : suspendre tête en bas', 'ar' => 'يجفّ بشكل جميل: علّقه مقلوباً' ),
				),
				array(
					array( 'en' => 'Eucalyptus', 'fr' => 'Eucalyptus', 'ar' => 'الأوكالبتوس' ),
					array( 'en' => 'Calm, freshness, protection', 'fr' => 'Calme, fraîcheur, protection', 'ar' => 'الهدوء والانتعاش والحماية' ),
					array( 'en' => 'All year', 'fr' => 'Toute l’année', 'ar' => 'طوال السنة' ),
					array( 'en' => 'Keeps its scent; dries well too', 'fr' => 'Garde son parfum ; sèche bien aussi', 'ar' => 'يحتفظ بعطره، ويجفّ جيداً أيضاً' ),
				),
				array(
					array( 'en' => 'Preserved rose', 'fr' => 'Rose stabilisée', 'ar' => 'الوردة المحفوظة' ),
					array( 'en' => 'Lasting love, a moment kept', 'fr' => 'Amour durable, un moment gardé', 'ar' => 'حب يدوم، ولحظة محفوظة' ),
					array( 'en' => 'Any time', 'fr' => 'À tout moment', 'ar' => 'في أي وقت' ),
					array( 'en' => 'No water; away from sun and humidity', 'fr' => 'Pas d’eau ; loin du soleil et de l’humidité', 'ar' => 'دون ماء، بعيداً عن الشمس والرطوبة' ),
				),
				array(
					array( 'en' => 'Satin rose', 'fr' => 'Rose en satin', 'ar' => 'وردة الساتان' ),
					array( 'en' => 'A keepsake, a promise that does not fade', 'fr' => 'Un souvenir, une promesse qui ne fane pas', 'ar' => 'تذكار، ووعد لا يذبل' ),
					array( 'en' => 'Any time', 'fr' => 'À tout moment', 'ar' => 'في أي وقت' ),
					array( 'en' => 'Dust with a soft brush', 'fr' => 'Dépoussiérer au pinceau doux', 'ar' => 'أزل الغبار بفرشاة ناعمة' ),
				),
				array(
					array( 'en' => 'Kentia and palm', 'fr' => 'Kentia et palmier', 'ar' => 'الكنتية والنخيل' ),
					array( 'en' => 'Welcome, growth, a lasting thank-you', 'fr' => 'Accueil, croissance, un merci qui dure', 'ar' => 'الترحيب والنماء، وشكر يدوم' ),
					array( 'en' => 'All year, indoors', 'fr' => 'Toute l’année, en intérieur', 'ar' => 'طوال السنة، داخل البيت' ),
					array( 'en' => 'Bright indirect light; water when the topsoil is dry', 'fr' => 'Lumière vive indirecte ; arroser quand le dessus est sec', 'ar' => 'ضوء ساطع غير مباشر، واسقِ حين يجفّ سطح التربة' ),
				),
			),
			'note'    => array(
				'en' => 'Meanings follow European and Middle Eastern traditions. Other cultures may read a colour differently.',
				'fr' => 'Les sens suivent les traditions européennes et moyen-orientales. D’autres cultures lisent parfois une couleur autrement.',
				'ar' => 'تتبع هذه المعاني التقاليد الأوروبية والمشرقية، وقد تقرأ ثقافات أخرى اللون بشكل مختلف.',
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 03 — The rose', 'fr' => 'N° 03 — La rose', 'ar' => 'رقم 03 — الوردة' ),
			'title'   => array(
				'en' => 'Roses, {colour} by colour',
				'fr' => 'Les roses, {couleur} par couleur',
				'ar' => 'الورود، {لوناً} لوناً',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Morocco has its own long story with the rose. Every May, the valley around Kelaat M’Gouna, beyond the High Atlas, harvests its pink Damask roses for rose water, and Marrakech kitchens and hammams have used that water for generations. The roses in our bouquets are cut roses, grown for the vase rather than the still, but they carry some of that inheritance.</p>
<h3>Red</h3>
<p>The clearest message in the language of flowers. One red rose says “I thought of you”; twelve, as in our <strong>12-Stem Deep Red Roses</strong>, is the classic declaration; twenty-four or twenty-five, as in the <strong>Bouquet of 25 red roses</strong>, is a celebration. Deep red adds gravity: a love that has lasted.</p>
<h3>Pink</h3>
<p>Softer and wider than red. Pale pink is tenderness and gratitude; brighter pink is admiration and joy. It is the safest colour when you are not sure: right for a mother, a friend, a teacher or a new love. See <strong>Cherish Dearly</strong>, 35 pink roses, or the <strong>13 pink roses in a vase</strong>.</p>
<h3>White and cream</h3>
<p>Purity and respect, which is why white suits both weddings and condolences. Paired with red, as in the <strong>Red and White Roses Box</strong>, it reads as union: passion beside promise. Cream is the warmer cousin, gentle rather than solemn.</p>
<h3>Yellow, orange, coral and purple</h3>
<p>The cheerful end of the palette. Yellow is friendship and good wishes; orange is energy and congratulation; coral and peach say thanks with warmth; purple is enchantment. Together they make the <strong>Multicolored 100 Roses in Basket</strong> and <strong>Flower Delights</strong>, for when one message is not enough.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Le Maroc a sa propre histoire avec la rose. Chaque mois de mai, la vallée de Kelaat M’Gouna, au-delà du Haut Atlas, récolte ses roses de Damas pour l’eau de rose, que les cuisines et les hammams de Marrakech utilisent depuis des générations. Les roses de nos bouquets sont des roses coupées, cultivées pour le vase plutôt que pour l’alambic, mais elles portent un peu de cet héritage.</p>
<h3>Rouge</h3>
<p>Le message le plus clair du langage des fleurs. Une rose rouge dit « j’ai pensé à toi » ; douze, comme nos <strong>12 roses rouge profond</strong>, c’est la déclaration classique ; vingt-quatre ou vingt-cinq, comme le <strong>bouquet de 25 roses rouges</strong>, c’est une fête. Le rouge profond ajoute de la gravité : un amour qui a duré.</p>
<h3>Rose</h3>
<p>Plus doux et plus large que le rouge. Le rose pâle dit la tendresse et la gratitude ; le rose vif, l’admiration et la joie. C’est la couleur la plus sûre quand on hésite : juste pour une mère, une amie, une enseignante ou un amour naissant. Voyez <strong>Cherish Dearly</strong>, 35 roses roses, ou les <strong>13 roses roses en vase</strong>.</p>
<h3>Blanc et crème</h3>
<p>Pureté et respect : c’est pourquoi le blanc convient aux mariages comme aux condoléances. Associé au rouge, comme dans la <strong>boîte de roses rouges et blanches</strong>, il dit l’union : la passion à côté de la promesse. Le crème en est le cousin plus chaleureux, doux plutôt que solennel.</p>
<h3>Jaune, orange, corail et mauve</h3>
<p>Le côté joyeux de la palette. Le jaune dit l’amitié et les vœux ; l’orange, l’énergie et les félicitations ; le corail et la pêche, un merci chaleureux ; le mauve, l’enchantement. Ensemble, ils composent le <strong>panier de 100 roses multicolores</strong> et <strong>Flower Delights</strong>, quand un seul message ne suffit pas.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>للمغرب حكايته الطويلة مع الوردة. ففي كل شهر مايو، يقطف الوادي المحيط بقلعة مكونة، خلف الأطلس الكبير، ورودها الدمشقية لصنع ماء الورد، الذي تستعمله مطابخ مراكش وحمّاماتها منذ أجيال. أما ورود باقاتنا فهي ورود قطف، تُزرع للمزهرية لا للقطّارة، لكنها تحمل شيئاً من ذلك الإرث.</p>
<h3>الأحمر</h3>
<p>أوضح رسالة في لغة الزهور. وردة حمراء واحدة تقول «فكّرت فيك»، واثنتا عشرة، كما في <strong>12 وردة حمراء داكنة</strong>، اعتراف كلاسيكي، وأربع أو خمس وعشرون، كما في <strong>باقة الـ25 وردة حمراء</strong>، احتفال. والأحمر الداكن يضيف وقاراً: حبّ دام طويلاً.</p>
<h3>الوردي</h3>
<p>أنعم من الأحمر وأوسع معنى. الوردي الفاتح حنان وامتنان، والوردي الزاهي إعجاب وفرح. وهو اللون الأضمن حين تتردد: يليق بالأم والصديقة والمعلّمة والحب الناشئ. انظر <strong>Cherish Dearly</strong> بورودها الوردية الخمس والثلاثين، أو <strong>13 وردة وردية في مزهرية</strong>.</p>
<h3>الأبيض والكريمي</h3>
<p>النقاء والاحترام، ولهذا يليق الأبيض بالأعراس وبالتعزية معاً. ومع الأحمر، كما في <strong>علبة الورود الحمراء والبيضاء</strong>، يعني الاتحاد: الشغف بجانب الوعد. أما الكريمي فقريبه الأدفأ، لطيف لا مهيب.</p>
<h3>الأصفر والبرتقالي والمرجاني والبنفسجي</h3>
<p>الطرف المبهج من اللوحة. الأصفر صداقة وتمنيات طيبة، والبرتقالي طاقة وتهنئة، والمرجاني والخوخي شكر دافئ، والبنفسجي افتتان. ومعاً تصنع <strong>سلة الـ100 وردة الملوّنة</strong> و<strong>Flower Delights</strong>، حين لا تكفي رسالة واحدة.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 04 — The lily', 'fr' => 'N° 04 — Le lys', 'ar' => 'رقم 04 — الزنبق' ),
			'title'   => array(
				'en' => 'The white lily, {quiet} and tall',
				'fr' => 'Le lys blanc, {calme} et élancé',
				'ar' => 'الزنبق الأبيض، {هادئ} وشامخ',
			),
			'body'    => array(
				'en' => '<p>Few flowers carry as much dignity as a white lily. It has stood for purity and respect for centuries, which is why it belongs in sympathy arrangements such as <strong>With All Our Sympathy</strong>; yet the same flower, beside pink roses in <strong>Serenity and Bliss</strong>, reads as pure celebration.</p><p>Lilies arrive with closed buds that open one by one over a week or more. As each opens, pinch off the orange anthers with a tissue: the pollen stains fabric and shortens the bloom’s life. Their scent is strong, wonderful in a hall, less so in a small bedroom or a hospital room.</p>',
				'fr' => '<p>Peu de fleurs portent autant de dignité qu’un lys blanc. Il symbolise la pureté et le respect depuis des siècles, et c’est pourquoi il a sa place dans les compositions de condoléances comme <strong>With All Our Sympathy</strong> ; pourtant, la même fleur, à côté de roses roses dans <strong>Serenity and Bliss</strong>, devient pure fête.</p><p>Les lys arrivent en boutons fermés qui s’ouvrent un à un sur une semaine ou plus. À chaque ouverture, retirez les étamines orange avec un mouchoir : le pollen tache les tissus et raccourcit la vie de la fleur. Leur parfum est puissant, superbe dans une entrée, moins dans une petite chambre ou une chambre d’hôpital.</p>',
				'ar' => '<p>قليلة هي الزهور التي تحمل وقار الزنبق الأبيض. رمز للنقاء والاحترام منذ قرون، ولذلك مكانه في تنسيقات التعزية مثل <strong>With All Our Sympathy</strong>؛ ومع ذلك فالزهرة نفسها، بجانب الورود الوردية في <strong>Serenity and Bliss</strong>، تصبح احتفالاً خالصاً.</p><p>تصل الزنابق ببراعم مغلقة تتفتح واحداً تلو الآخر خلال أسبوع أو أكثر. ومع تفتح كل برعم، انزع الأسدية البرتقالية بمنديل: فالطلع يترك بقعاً على القماش ويقصّر عمر الزهرة. وعطرها قوي، رائع في مدخل البيت، وأقل ملاءمة في غرفة نوم صغيرة أو غرفة مستشفى.</p>',
			),
			'image'   => 'product:ethereal-elegance-with-3-white-lilies',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Lilies & arrangements', 'fr' => 'Lys & compositions', 'ar' => 'الزنابق والتنسيقات' ), 'link' => 'cat:lilies' ),
			),
		),

		array(
			'type'    => 'cards',
			'tone'    => 'ivory',
			'columns' => 3,
			'eyebrow' => array( 'en' => 'No. 05 — The others', 'fr' => 'N° 05 — Les autres', 'ar' => 'رقم 05 — زهور أخرى' ),
			'title'   => array(
				'en' => 'Three flowers worth {knowing}',
				'fr' => 'Trois fleurs à {connaître}',
				'ar' => 'ثلاث زهور {تستحق} أن تعرفها',
			),
			'lead'    => array(
				'en' => 'Less famous than the rose, and sometimes better suited.',
				'fr' => 'Moins célèbres que la rose, et parfois mieux adaptées.',
				'ar' => 'أقل شهرة من الوردة، وأنسب منها أحياناً.',
			),
			'items'   => array(
				array(
					'title' => array( 'en' => 'Chrysanthemum', 'fr' => 'Chrysanthème', 'ar' => 'الأقحوان' ),
					'body'  => array( 'en' => 'Joy and long life in much of the world, and one of the longest-lasting cut flowers. In France and Belgium, though, it is the flower of graves: choose roses for a French recipient.', 'fr' => 'Joie et longévité dans une grande partie du monde, et l’une des fleurs coupées les plus durables. En France et en Belgique, c’est pourtant la fleur des tombes : pour un destinataire français, préférez les roses.', 'ar' => 'رمز الفرح وطول العمر في معظم أنحاء العالم، ومن أطول الزهور المقطوفة عمراً. لكنه في فرنسا وبلجيكا زهرة المقابر، فاختر الورود لمستلم فرنسي.' ),
					'image' => 'product:chrysanthemum-bouquet',
					'link'  => 'product:chrysanthemum-bouquet',
				),
				array(
					'title' => array( 'en' => 'Baby’s breath', 'fr' => 'Gypsophile', 'ar' => 'نفَس الطفل' ),
					'body'  => array( 'en' => 'The white cloud around roses in the Choco Bloom Bouquet and Golden Bloom Delight. Innocence and everlasting love; it also dries beautifully.', 'fr' => 'Le nuage blanc autour des roses du Choco Bloom Bouquet et de Golden Bloom Delight. Innocence et amour éternel ; il sèche aussi très joliment.', 'ar' => 'السحابة البيضاء حول الورود في Choco Bloom Bouquet وGolden Bloom Delight. رمز البراءة والحب الدائم، ويجفّ بشكل جميل أيضاً.' ),
					'image' => 'product:golden-bloom-delight',
					'link'  => 'product:golden-bloom-delight',
				),
				array(
					'title' => array( 'en' => 'Eucalyptus', 'fr' => 'Eucalyptus', 'ar' => 'الأوكالبتوس' ),
					'body'  => array( 'en' => 'Silver-green leaves with a clean scent, used in With All Our Sympathy. Calm and freshness; it keeps its fragrance even once dry.', 'fr' => 'Des feuilles vert argenté au parfum net, dans With All Our Sympathy. Calme et fraîcheur ; il garde son parfum même une fois sec.', 'ar' => 'أوراق خضراء فضية بعطر نقي، نستعملها في With All Our Sympathy. رمز الهدوء والانتعاش، ويحتفظ بعطره حتى بعد أن يجفّ.' ),
					'image' => 'product:with-all-our-sympathy-lily-arrangement',
					'link'  => 'product:with-all-our-sympathy-lily-arrangement',
				),
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'flowers',
			'eyebrow' => array( 'en' => 'No. 06 — In the shop', 'fr' => 'N° 06 — En boutique', 'ar' => 'رقم 06 — في المتجر' ),
			'title'   => array(
				'en' => 'Every flower on this {page}',
				'fr' => 'Toutes les fleurs de cette {page}',
				'ar' => 'كل زهور هذه {الصفحة}',
			),
			'lead'    => array(
				'en' => 'Roses in every colour, lilies, chrysanthemums, and roses that last.',
				'fr' => 'Des roses de toutes les couleurs, des lys, des chrysanthèmes, et des roses qui durent.',
				'ar' => 'ورود بكل الألوان، وزنابق، وأقحوان، وورود تدوم.',
			),
			'source'  => array(
				'slugs' => array(
					'12-stem-deep-red-roses-bouquet-timeless-elegance',
					'cherishdearly35pinkyroses',
					'red-and-white-roses-box',
					'multicolored-100-roses-in-basket',
					'ethereal-elegance-with-3-white-lilies',
					'chrysanthemum-bouquet',
					'white-preserved-rose-box',
					'satin-blush-roses',
				),
			),
			'limit'   => 8,
			'layout'  => 'grid',
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 07 — Questions', 'fr' => 'N° 07 — Questions', 'ar' => 'رقم 07 — أسئلة' ),
			'title'   => array(
				'en' => 'Flower {questions}',
				'fr' => 'Vos {questions} sur les fleurs',
				'ar' => '{أسئلة} عن الزهور',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Do yellow roses mean jealousy?', 'fr' => 'La rose jaune, c’est la jalousie ?', 'ar' => 'هل تعني الوردة الصفراء الغيرة؟' ),
					'a' => array(
						'en' => 'In some old European flower dictionaries, yes. Today almost everyone reads yellow as friendship and joy. If you are worried, mix it with other colours.',
						'fr' => 'Dans certains vieux dictionnaires européens, oui. Aujourd’hui, presque tout le monde y lit l’amitié et la joie. Si vous hésitez, mélangez-la à d’autres couleurs.',
						'ar' => 'في بعض قواميس الزهور الأوروبية القديمة نعم. أما اليوم فيقرؤها الجميع تقريباً صداقةً وفرحاً. وإن ترددت، فامزجها بألوان أخرى.',
					),
				),
				array(
					'q' => array( 'en' => 'Does the number of roses matter?', 'fr' => 'Le nombre de roses a-t-il un sens ?', 'ar' => 'هل لعدد الورود معنى؟' ),
					'a' => array(
						'en' => 'By florists’ custom: one is “you”, twelve is “be mine”, twenty-four or more is a celebration. Some cultures avoid even numbers in bouquets; boxes and baskets are not counted the same way.',
						'fr' => 'Selon l’usage des fleuristes : une, c’est « toi », douze, « sois à moi », vingt-quatre et plus, une fête. Certaines cultures évitent les nombres pairs en bouquet ; les boîtes et paniers ne se comptent pas de la même façon.',
						'ar' => 'حسب عرف بائعي الزهور: الواحدة «أنت»، والاثنتا عشرة «كوني لي»، وأربع وعشرون فما فوق احتفال. وبعض الثقافات تتجنب الأعداد الزوجية في الباقات، أما العلب والسلال فلا تُعدّ بالطريقة نفسها.',
					),
				),
				array(
					'q' => array( 'en' => 'Do you sell peonies, orchids or tulips?', 'fr' => 'Vendez-vous des pivoines, des orchidées ou des tulipes ?', 'ar' => 'هل تبيعون الفاوانيا أو الأوركيد أو التوليب؟' ),
					'a' => array(
						'en' => 'Not in the shop at the moment. For a wedding or an event, ask us: if a flower you love is not available on your date, we suggest the closest alternative.',
						'fr' => 'Pas en boutique pour le moment. Pour un mariage ou un événement, demandez-nous : si une fleur que vous aimez n’est pas disponible à votre date, nous proposons l’alternative la plus proche.',
						'ar' => 'ليس في المتجر حالياً. ولعرس أو مناسبة، اسألنا: إن لم تتوفر زهرتك المفضلة في تاريخك، نقترح أقرب بديل لها.',
					),
				),
				array(
					'q' => array( 'en' => 'What is the difference between preserved and satin roses?', 'fr' => 'Quelle différence entre roses stabilisées et roses en satin ?', 'ar' => 'ما الفرق بين الورود المحفوظة وورود الساتان؟' ),
					'a' => array(
						'en' => 'Preserved roses are real roses treated to keep their look for a long time; satin roses are handmade from fabric. Neither needs water; both should stay out of direct sun.',
						'fr' => 'Les roses stabilisées sont de vraies roses traitées pour garder longtemps leur allure ; les roses en satin sont faites main, en tissu. Aucune n’a besoin d’eau ; toutes deux restent à l’abri du soleil direct.',
						'ar' => 'الورود المحفوظة ورود حقيقية عولجت لتحتفظ بمظهرها طويلاً، أما ورود الساتان فمصنوعة يدوياً من القماش. ولا تحتاج أيٌّ منهما إلى الماء، ويجب إبعادهما عن الشمس المباشرة.',
					),
				),
				array(
					'q' => array( 'en' => 'Which flowers last longest?', 'fr' => 'Quelles fleurs durent le plus longtemps ?', 'ar' => 'ما الزهور الأطول عمراً؟' ),
					'a' => array(
						'en' => 'Among fresh flowers, chrysanthemums and lilies, often well over a week. Roses last about a week with fresh water every two days. Preserved and satin roses last for months.',
						'fr' => 'Parmi les fleurs fraîches, les chrysanthèmes et les lys, souvent bien plus d’une semaine. Les roses tiennent environ une semaine avec une eau changée tous les deux jours. Roses stabilisées et en satin : des mois.',
						'ar' => 'من الزهور الطبيعية: الأقحوان والزنابق، وغالباً أكثر من أسبوع. وتدوم الورود نحو أسبوع إذا تغيّر ماؤها كل يومين. أما المحفوظة وورود الساتان فتدوم شهوراً.',
					),
				),
				array(
					'q' => array( 'en' => 'Which colour is right for sympathy?', 'fr' => 'Quelle couleur pour des condoléances ?', 'ar' => 'ما اللون المناسب للتعزية؟' ),
					'a' => array(
						'en' => 'White, with green: white lilies, white roses, eucalyptus. Our sympathy page explains what suits a home, a mosque or a funeral service.',
						'fr' => 'Le blanc, avec du vert : lys blancs, roses blanches, eucalyptus. Notre page condoléances explique ce qui convient à une maison, une mosquée ou des obsèques.',
						'ar' => 'الأبيض مع الأخضر: زنابق بيضاء، وورود بيضاء، وأوكالبتوس. وتشرح صفحة التعزية ما يناسب البيت أو المسجد أو مراسم الجنازة.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'majorelle',
			'title'   => array(
				'en' => 'Now say it with {flowers}',
				'fr' => 'À vous de le dire avec des {fleurs}',
				'ar' => 'والآن قلها {بالزهور}',
			),
			'body'    => array(
				'en' => 'Choose the colour that carries your message, write the card, and we deliver it by hand in Marrakech, the same day before 15:00.',
				'fr' => 'Choisissez la couleur qui porte votre message, écrivez la carte, et nous la livrons en main propre à Marrakech, le jour même avant 15 h.',
				'ar' => 'اختر اللون الذي يحمل رسالتك، واكتب البطاقة، ونسلّمها يداً بيد في مراكش، في اليوم نفسه قبل 15:00.',
			),
			'image'   => 'product:multicolored-100-roses-in-basket',
			'cta'     => array(
				array( 'label' => array( 'en' => 'All occasions', 'fr' => 'Toutes les occasions', 'ar' => 'كل المناسبات' ), 'link' => 'page:occasions' ),
				array( 'label' => array( 'en' => 'Sympathy flowers', 'fr' => 'Fleurs de condoléances', 'ar' => 'زهور التعزية' ), 'link' => 'page:sympathy' ),
			),
		),
	),
);
