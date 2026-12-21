<?php
/**
 * Majorelle demo page: Flower care guide.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'care-guide',
	'title'    => array(
		'en' => 'Flower care guide',
		'fr' => 'Guide d’entretien des fleurs',
		'ar' => 'دليل العناية بالزهور',
	),
	'slug'     => array(
		'en' => 'care-guide',
		'fr' => 'guide-entretien-fleurs',
		'ar' => 'دليل-العناية-بالزهور',
	),
	'excerpt'  => array(
		'en' => 'How to keep a bouquet, a flower box, preserved roses and a plant beautiful for as long as possible, written for the Marrakech climate.',
		'fr' => 'Comment garder un bouquet, une boîte de fleurs, des roses éternelles et une plante belles le plus longtemps possible, pensé pour le climat de Marrakech.',
		'ar' => 'كيف تحافظ على الباقة وعلبة الزهور والورود المحفوظة والنبتة جميلةً أطول مدة ممكنة، بنصائح مكتوبة لمناخ مراكش.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Flower care guide: keep flowers fresh in Marrakech',
			'fr' => 'Entretien des fleurs : les garder fraîches à Marrakech',
			'ar' => 'دليل العناية بالزهور: نضارة تدوم في مراكش',
		),
		'desc'  => array(
			'en' => 'The first hour, water, cutting stems, the right vase, summer heat, preserved and satin roses, plants and flower boxes: a florist’s care guide.',
			'fr' => 'La première heure, l’eau, la coupe des tiges, le vase, la chaleur, les roses éternelles et en satin, les plantes et les boîtes : le guide du fleuriste.',
			'ar' => 'الساعة الأولى، والماء، وقصّ السيقان، والمزهرية، وحرّ الصيف، والورود المحفوظة والساتان، والنباتات وعلب الزهور: دليل من بائع الزهور.',
		),
	),
	'sections' => array(

		/* Hero */
		array(
			'type'    => 'hero',
			'style'   => 'split',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'Care guide',
				'fr' => 'Guide d’entretien',
				'ar' => 'دليل العناية',
			),
			'title'   => array(
				'en' => 'Keep them {fresh} for longer',
				'fr' => 'Les garder {fraîches} plus longtemps',
				'ar' => 'لتبقى زهورك {نضرة} أطول',
			),
			'lead'    => array(
				'en' => 'A bouquet leaves our atelier the day it is tied. What happens next is in your hands: a clean vase, a sharp cut, cool water and a spot out of the sun. Here is everything we tell our own clients, adapted to the heat and dry air of Marrakech.',
				'fr' => 'Un bouquet quitte notre atelier le jour même où il est noué. La suite est entre vos mains : un vase propre, une coupe nette, de l’eau fraîche et une place à l’abri du soleil. Voici tout ce que nous disons à nos clients, adapté à la chaleur et à l’air sec de Marrakech.',
				'ar' => 'تغادر الباقة مشغلنا في اليوم نفسه الذي تُربط فيه، وما يأتي بعد ذلك بين يديك: مزهرية نظيفة، وقصّة حادة، وماء بارد، ومكان بعيد عن الشمس. هذه كل النصائح التي نقدّمها لزبائننا، مكيّفة مع حرارة مراكش وجفاف هوائها.',
			),
			'image'   => 'product:12-pink-roses-in-vase',
			'cta'     => array(
				array(
					'label' => array(
						'en' => 'Ask a florist on WhatsApp',
						'fr' => 'Demander à un fleuriste sur WhatsApp',
						'ar' => 'اسأل بائع الزهور على واتساب',
					),
					'link'  => 'wa',
				),
				array(
					'label' => array(
						'en' => 'Shop vase arrangements',
						'fr' => 'Voir les compositions en vase',
						'ar' => 'تصفّح تنسيقات المزهريات',
					),
					'link'  => 'cat:vase-arrangements',
				),
			),
		),

		/* The four rules */
		array(
			'type'  => 'features',
			'title' => array(
				'en' => 'Four rules that do most of the work',
				'fr' => 'Quatre règles qui font l’essentiel',
				'ar' => 'أربع قواعد تقوم بمعظم العمل',
			),
			'items' => array(
				array(
					'icon'  => 'content_cut',
					'title' => array(
						'en' => 'A fresh cut',
						'fr' => 'Une coupe fraîche',
						'ar' => 'قصّة جديدة',
					),
					'body'  => array(
						'en' => 'Two or three centimetres off every stem, at an angle, each time you change the water.',
						'fr' => 'Deux ou trois centimètres en biais sur chaque tige, à chaque changement d’eau.',
						'ar' => 'سنتيمتران أو ثلاثة من كل ساق، بشكل مائل، كلما غيّرت الماء.',
					),
				),
				array(
					'icon'  => 'water_drop',
					'title' => array(
						'en' => 'Clean, cool water',
						'fr' => 'Une eau propre et fraîche',
						'ar' => 'ماء نظيف وبارد',
					),
					'body'  => array(
						'en' => 'Change it every two days, and every day in summer. Wash the vase each time.',
						'fr' => 'À changer tous les deux jours, et chaque jour en été. Lavez le vase à chaque fois.',
						'ar' => 'غيّره كل يومين، وكل يوم في الصيف، واغسل المزهرية في كل مرة.',
					),
				),
				array(
					'icon'  => 'wb_sunny',
					'title' => array(
						'en' => 'Out of the sun',
						'fr' => 'À l’abri du soleil',
						'ar' => 'بعيداً عن الشمس',
					),
					'body'  => array(
						'en' => 'Away from windows, heaters, air-conditioning vents and the fruit bowl.',
						'fr' => 'Loin des fenêtres, des chauffages, des bouches de climatisation et de la corbeille de fruits.',
						'ar' => 'بعيداً عن النوافذ والمدافئ ومنافذ المكيّف وسلة الفواكه.',
					),
				),
				array(
					'icon'  => 'local_florist',
					'title' => array(
						'en' => 'Boxes drink too',
						'fr' => 'Les boîtes boivent aussi',
						'ar' => 'العلب تشرب أيضاً',
					),
					'body'  => array(
						'en' => 'Fresh flower boxes sit in wet foam: add a little water to the foam every other day.',
						'fr' => 'Les boîtes de fleurs fraîches reposent sur une mousse humide : arrosez-la un peu tous les deux jours.',
						'ar' => 'زهور العلب الطبيعية مغروسة في إسفنج مبلّل: أضف إليه قليلاً من الماء كل يومين.',
					),
				),
			),
		),

		/* The first hour */
		array(
			'type'    => 'steps',
			'id'      => 'first-hour',
			'eyebrow' => array(
				'en' => 'No. 01 — When the flowers arrive',
				'fr' => 'N° 01 — À l’arrivée des fleurs',
				'ar' => 'رقم 01 — عند وصول الزهور',
			),
			'title'   => array(
				'en' => 'The {first} hour',
				'fr' => 'La {première} heure',
				'ar' => 'الساعة {الأولى}',
			),
			'lead'    => array(
				'en' => 'Flowers have been out of water since our driver left the atelier. The sooner they drink, the longer they last. Six small gestures, in this order.',
				'fr' => 'Les fleurs sont hors de l’eau depuis que notre livreur a quitté l’atelier. Plus vite elles boivent, plus longtemps elles tiennent. Six petits gestes, dans cet ordre.',
				'ar' => 'الزهور خارج الماء منذ أن غادر سائقنا المشغل، وكلما شربت أسرع دامت أطول. ستّ خطوات صغيرة، بهذا الترتيب.',
			),
			'items'   => array(
				array(
					'icon'  => 'edit_note',
					'title' => array(
						'en' => 'Keep the card, open the paper',
						'fr' => 'Gardez la carte, ouvrez le papier',
						'ar' => 'احتفظ بالبطاقة وافتح الغلاف',
					),
					'body'  => array(
						'en' => 'Put the handwritten card somewhere safe first. Then remove the wrapping paper and any cellophane, but leave the ribbon or raffia tie on: it holds the spiral the florist built, and the bouquet will stand in the vase exactly as it was tied.',
						'fr' => 'Mettez d’abord la carte écrite à la main en lieu sûr. Retirez ensuite le papier et la cellophane, mais laissez le ruban ou le raphia : il tient la spirale montée par le fleuriste, et le bouquet se tiendra dans le vase tel qu’il a été noué.',
						'ar' => 'ضع البطاقة المكتوبة باليد في مكان آمن أولاً، ثم انزع ورق التغليف والسيلوفان، واترك الشريط أو خيط الرافيا: فهو يمسك اللفّة الحلزونية التي صنعها بائع الزهور، فتقف الباقة في المزهرية كما رُبطت.',
					),
				),
				array(
					'icon'  => 'water_drop',
					'title' => array(
						'en' => 'Fill a clean vase',
						'fr' => 'Remplissez un vase propre',
						'ar' => 'املأ مزهرية نظيفة',
					),
					'body'  => array(
						'en' => 'Wash it with hot water and a drop of washing-up liquid, rinse well, then fill it two-thirds with cool tap water. If a sachet of flower food came with the bouquet, dissolve it now.',
						'fr' => 'Lavez-le à l’eau chaude avec une goutte de liquide vaisselle, rincez bien, puis remplissez-le aux deux tiers d’eau du robinet fraîche. Si un sachet de nutriments accompagne le bouquet, dissolvez-le maintenant.',
						'ar' => 'اغسلها بماء ساخن وقطرة من سائل الجلي، واشطفها جيداً، ثم املأ ثلثيها بماء الصنبور البارد. وإن جاء مع الباقة كيس غذاء للزهور، فأذبه الآن.',
					),
				),
				array(
					'icon'  => 'content_cut',
					'title' => array(
						'en' => 'Cut the stems',
						'fr' => 'Coupez les tiges',
						'ar' => 'قصّ السيقان',
					),
					'body'  => array(
						'en' => 'With a sharp knife or secateurs, take two to three centimetres off each stem at a 45° angle. Work quickly and put each stem straight into the water.',
						'fr' => 'Avec un couteau bien aiguisé ou un sécateur, retirez deux à trois centimètres de chaque tige, en biais à 45°. Travaillez vite et plongez chaque tige aussitôt dans l’eau.',
						'ar' => 'بسكين حادة أو مقصّ تقليم، اقطع سنتيمترين إلى ثلاثة من كل ساق بزاوية 45°. اعمل بسرعة وضع كل ساق في الماء فوراً.',
					),
				),
				array(
					'icon'  => 'spa',
					'title' => array(
						'en' => 'Strip the low leaves',
						'fr' => 'Effeuillez le bas',
						'ar' => 'انزع الأوراق السفلية',
					),
					'body'  => array(
						'en' => 'No leaf should sit under the waterline. Leaves in water rot within a day or two and cloud it, and cloudy water is what shortens a bouquet’s life.',
						'fr' => 'Aucune feuille ne doit tremper. Une feuille dans l’eau pourrit en un jour ou deux et la trouble, et c’est l’eau trouble qui abrège la vie d’un bouquet.',
						'ar' => 'لا ينبغي أن تبقى أي ورقة تحت سطح الماء، فالأوراق المغمورة تتعفّن خلال يوم أو يومين وتعكّر الماء، والماء العكر هو ما يقصّر عمر الباقة.',
					),
				),
				array(
					'icon'  => 'wb_sunny',
					'title' => array(
						'en' => 'Choose the spot',
						'fr' => 'Choisissez la place',
						'ar' => 'اختر المكان',
					),
					'body'  => array(
						'en' => 'A cool room with soft light. Not a sunny windowsill, not above a radiator, not under the air-conditioning, and not beside the fruit bowl: ripening fruit gives off a gas that ages flowers.',
						'fr' => 'Une pièce fraîche, à la lumière douce. Pas un rebord de fenêtre ensoleillé, ni au-dessus d’un radiateur, ni sous la climatisation, ni à côté des fruits : en mûrissant, ils dégagent un gaz qui fait vieillir les fleurs.',
						'ar' => 'غرفة باردة بضوء هادئ. لا على حافة نافذة مشمسة، ولا فوق مدفأة، ولا تحت المكيّف، ولا قرب سلة الفواكه: فالفاكهة وهي تنضج تطلق غازاً يُسرّع ذبول الزهور.',
					),
				),
				array(
					'icon'  => 'schedule',
					'title' => array(
						'en' => 'Give them an hour',
						'fr' => 'Laissez-leur une heure',
						'ar' => 'امنحها ساعة',
					),
					'body'  => array(
						'en' => 'Roses that travelled through a warm afternoon may look tired on arrival. Leave them in deep, cool water in a quiet room: most lift their heads within the hour.',
						'fr' => 'Des roses qui ont traversé un après-midi chaud peuvent sembler lasses à l’arrivée. Laissez-les dans une eau fraîche et profonde, dans une pièce calme : la plupart relèvent la tête dans l’heure.',
						'ar' => 'قد تبدو الورود التي قطعت طريقها في عصر حارّ متعبة عند وصولها. اتركها في ماء بارد وعميق في غرفة هادئة، فمعظمها يرفع رأسه خلال ساعة.',
					),
				),
			),
		),

		/* Water */
		array(
			'type'    => 'prose',
			'id'      => 'water',
			'eyebrow' => array(
				'en' => 'No. 02 — Water',
				'fr' => 'N° 02 — L’eau',
				'ar' => 'رقم 02 — الماء',
			),
			'title'   => array(
				'en' => 'Water is {almost} everything',
				'fr' => 'L’eau fait {presque} tout',
				'ar' => 'الماء هو {كل} شيء تقريباً',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A cut flower lives on what it can drink. Stems are thin pipes: as long as they stay open and the water stays clean, the flower keeps drinking. Most of what makes a bouquet fade early is bacteria in the vase, which grow in warm, stale water and block the stems from the inside.</p>
<h3>How much, and how often</h3>
<ul>
<li><strong>Fill the vase two-thirds full</strong> for roses, lilies and chrysanthemums. Roses in particular drink a great deal on the first day: check the level that evening and top it up.</li>
<li><strong>Change the water every two days</strong>, and every day from June to September, when a vase in a warm room turns in a single afternoon.</li>
<li><strong>Wash the vase each time.</strong> A quick rinse is not enough: the film on the glass is where bacteria live. Hot water and a drop of washing-up liquid, then rinse.</li>
<li><strong>Recut the stems each time</strong>, one or two centimetres, so that they drink through fresh, open tissue.</li>
</ul>
<h3>What kind of water</h3>
<p>Ordinary tap water is fine. Use it cool, not ice-cold: very cold water slows drinking, and warm water feeds bacteria. In winter, water at room temperature is ideal. If a sachet of flower food came with the bouquet, use it in the first vase; it feeds the flowers and keeps the water clearer for longer.</p>
<p>The kitchen tricks you may have heard of (a coin, an aspirin, a spoon of sugar, a dash of lemonade) do less than clean water changed often. Sugar on its own feeds bacteria as well as flowers. If you want to do one thing, do the water change.</p>
<h3>Signs the water needs changing now</h3>
<ul>
<li>It is cloudy, or has a faint smell.</li>
<li>There is a slippery film on the stems when you lift them.</li>
<li>Small bubbles cling to the inside of the glass.</li>
<li>The level has dropped below the cut ends of the shortest stems.</li>
</ul>
<h3>Reviving a drooping rose</h3>
<p>When a rose bends at the neck while its petals are still firm, it is usually an air bubble blocking the stem, not old age. Recut the stem by two or three centimetres, ideally with the end held under water in a basin, then stand the rose in deep, cool water up to just below the head for an hour or two, in a dark, cool room. Wrapping the head loosely in paper while it drinks helps it straighten. Most roses recover; if one does not after a night, it is time to let it go.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Une fleur coupée vit de ce qu’elle boit. Ses tiges sont de fins canaux : tant qu’ils restent ouverts et que l’eau reste propre, la fleur continue de boire. Ce qui fait faner un bouquet trop tôt, ce sont surtout les bactéries du vase, qui se développent dans une eau tiède et stagnante et bouchent les tiges de l’intérieur.</p>
<h3>Combien, et à quelle fréquence</h3>
<ul>
<li><strong>Remplissez le vase aux deux tiers</strong> pour les roses, les lys et les chrysanthèmes. Les roses, surtout, boivent énormément le premier jour : vérifiez le niveau le soir même et complétez.</li>
<li><strong>Changez l’eau tous les deux jours</strong>, et chaque jour de juin à septembre, quand l’eau d’un vase dans une pièce chaude tourne en un seul après-midi.</li>
<li><strong>Lavez le vase à chaque fois.</strong> Un simple rinçage ne suffit pas : c’est dans le film déposé sur le verre que vivent les bactéries. Eau chaude, une goutte de liquide vaisselle, puis rinçage.</li>
<li><strong>Recoupez les tiges à chaque fois</strong>, d’un ou deux centimètres, pour qu’elles boivent par un tissu frais et ouvert.</li>
</ul>
<h3>Quelle eau</h3>
<p>L’eau du robinet convient très bien. Utilisez-la fraîche, pas glacée : une eau très froide ralentit l’absorption, une eau tiède nourrit les bactéries. En hiver, l’eau à température ambiante est idéale. Si un sachet de nutriments accompagne le bouquet, mettez-le dans le premier vase : il nourrit les fleurs et garde l’eau claire plus longtemps.</p>
<p>Les astuces de cuisine dont on entend parler (une pièce de monnaie, une aspirine, une cuillère de sucre, un trait de limonade) font moins qu’une eau propre souvent changée. Le sucre seul nourrit les bactéries autant que les fleurs. Si vous ne devez faire qu’une chose, changez l’eau.</p>
<h3>Les signes qu’il faut changer l’eau tout de suite</h3>
<ul>
<li>Elle est trouble, ou dégage une légère odeur.</li>
<li>Les tiges sont glissantes quand vous les sortez.</li>
<li>De petites bulles s’accrochent à l’intérieur du verre.</li>
<li>Le niveau est descendu sous l’extrémité des tiges les plus courtes.</li>
</ul>
<h3>Ranimer une rose qui penche</h3>
<p>Quand une rose plie au niveau du cou alors que ses pétales sont encore fermes, c’est le plus souvent une bulle d’air qui bloque la tige, pas la vieillesse. Recoupez la tige de deux ou trois centimètres, idéalement l’extrémité tenue sous l’eau dans une bassine, puis plongez la rose dans une eau fraîche et profonde, jusque sous la tête, pendant une ou deux heures, dans une pièce sombre et fraîche. Envelopper légèrement la tête dans du papier pendant qu’elle boit l’aide à se redresser. La plupart des roses repartent ; si l’une d’elles ne se relève pas après une nuit, il est temps de la laisser partir.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>تعيش الزهرة المقطوفة على ما تشربه. سيقانها قنوات رفيعة، وما دامت مفتوحة والماء نظيفاً تواصل الزهرة الشرب. وأكثر ما يُذبل الباقة قبل أوانها هو البكتيريا في المزهرية، فهي تتكاثر في الماء الفاتر الراكد وتسدّ السيقان من الداخل.</p>
<h3>كم من الماء، وكم مرة</h3>
<ul>
<li><strong>املأ ثلثي المزهرية</strong> للورود والزنابق والأقحوان. والورود خاصةً تشرب كثيراً في يومها الأول: تفقّد مستوى الماء في المساء نفسه وأكمله.</li>
<li><strong>غيّر الماء كل يومين</strong>، وكل يوم من يونيو إلى سبتمبر، حين يفسد ماء المزهرية في غرفة دافئة خلال ظهيرة واحدة.</li>
<li><strong>اغسل المزهرية في كل مرة.</strong> الشطف السريع لا يكفي، فالبكتيريا تعيش في الطبقة الرقيقة العالقة بالزجاج. ماء ساخن وقطرة من سائل الجلي، ثم شطف.</li>
<li><strong>أعد قصّ السيقان في كل مرة</strong> بمقدار سنتيمتر أو اثنين، لتشرب من نسيج جديد مفتوح.</li>
</ul>
<h3>أي ماء نستعمل</h3>
<p>ماء الصنبور العادي مناسب تماماً. استعمله بارداً لا مثلّجاً: فالماء شديد البرودة يُبطئ الشرب، والماء الفاتر يغذّي البكتيريا. وفي الشتاء يكون الماء بحرارة الغرفة هو الأمثل. وإن جاء مع الباقة كيس غذاء للزهور، فضعه في الماء الأول، فهو يغذّي الزهور ويُبقي الماء صافياً مدة أطول.</p>
<p>أما الحيل المنزلية التي ربما سمعت بها، كقطعة نقدية أو قرص أسبرين أو ملعقة سكر أو قليل من المشروب الغازي، فأثرها أقل من ماء نظيف يُغيَّر كثيراً. والسكر وحده يغذّي البكتيريا كما يغذّي الزهور. وإن أردت أن تفعل شيئاً واحداً، فغيّر الماء.</p>
<h3>علامات تقول إن الماء يجب أن يُغيَّر الآن</h3>
<ul>
<li>صار عكراً، أو له رائحة خفيفة.</li>
<li>تجد طبقة لزجة على السيقان حين ترفعها.</li>
<li>تلتصق فقاعات صغيرة بداخل الزجاج.</li>
<li>انخفض المستوى تحت أطراف أقصر السيقان.</li>
</ul>
<h3>إنعاش وردة منحنية</h3>
<p>حين تنحني الوردة عند عنقها وبتلاتها ما زالت متماسكة، فالسبب في الغالب فقاعة هواء تسدّ الساق، لا الشيخوخة. أعد قصّ الساق بمقدار سنتيمترين أو ثلاثة، ويُفضَّل أن يكون طرفها تحت الماء في وعاء، ثم ضع الوردة في ماء بارد وعميق يصل إلى ما تحت رأسها، ساعةً أو ساعتين، في غرفة باردة مظلمة. ولفّ رأسها بورقة لفّاً خفيفاً وهي تشرب يساعدها على الاستقامة. معظم الورود تستعيد عافيتها، وإن لم تنهض إحداها بعد ليلة، فقد حان وقت وداعها.</p>
HTML
				,
			),
		),

		/* Cutting stems */
		array(
			'type'    => 'split',
			'id'      => 'stems',
			'eyebrow' => array(
				'en' => 'No. 03 — Stems',
				'fr' => 'N° 03 — Les tiges',
				'ar' => 'رقم 03 — السيقان',
			),
			'title'   => array(
				'en' => 'Cutting stems, {properly}',
				'fr' => 'Couper les tiges, {comme il faut}',
				'ar' => 'قصّ السيقان {كما ينبغي}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Kitchen scissors pinch a stem closed at the very point where it should drink. A sharp knife or a pair of secateurs makes a clean cut that stays open.</p>
<ul>
<li><strong>At an angle, about 45°.</strong> The slanted cut gives the stem more surface to drink through, and it cannot sit flat on the bottom of the vase.</li>
<li><strong>Two to three centimetres the first time</strong>, one or two at each water change after that.</li>
<li><strong>Roses:</strong> if you can, cut with the stem end under water in a basin, so that no air gets in. Remove any thorns that would sit under water, carefully, with the back of the knife.</li>
<li><strong>Lilies:</strong> as each bud opens, pinch off the orange stamens with a tissue. The flower lasts longer, and the pollen will not stain petals, tablecloths or clothes.</li>
<li><strong>Chrysanthemums and eucalyptus:</strong> their stems are firm and woody. A slightly longer slanted cut helps them drink.</li>
</ul>
<p>As the days pass and you shorten the stems, the bouquet will need a smaller vase. That is the moment to rearrange it: fewer flowers, closer together, often more beautiful than on the first day.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Des ciseaux de cuisine pincent la tige et la referment à l’endroit même où elle devrait boire. Un couteau bien aiguisé ou un sécateur fait une coupe nette qui reste ouverte.</p>
<ul>
<li><strong>En biais, à environ 45°.</strong> La coupe en biais offre plus de surface pour boire, et la tige ne peut pas reposer à plat au fond du vase.</li>
<li><strong>Deux à trois centimètres la première fois</strong>, puis un ou deux à chaque changement d’eau.</li>
<li><strong>Les roses :</strong> si possible, coupez l’extrémité sous l’eau dans une bassine, pour qu’aucun air n’y entre. Retirez délicatement, avec le dos du couteau, les épines qui tremperaient.</li>
<li><strong>Les lys :</strong> à mesure que les boutons s’ouvrent, retirez les étamines orange avec un mouchoir en papier. La fleur dure plus longtemps et le pollen ne tache ni les pétales, ni la nappe, ni les vêtements.</li>
<li><strong>Les chrysanthèmes et l’eucalyptus :</strong> leurs tiges sont fermes et ligneuses. Une coupe en biais un peu plus longue les aide à boire.</li>
</ul>
<p>Au fil des jours, à force de raccourcir les tiges, le bouquet demandera un vase plus petit. C’est le moment de le recomposer : moins de fleurs, plus serrées, souvent plus belles que le premier jour.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>مقصّ المطبخ يضغط الساق فيغلقها في الموضع نفسه الذي يجب أن تشرب منه. أما السكين الحادة أو مقصّ التقليم فيعطي قصّة نظيفة تبقى مفتوحة.</p>
<ul>
<li><strong>بشكل مائل، بزاوية 45° تقريباً.</strong> القصّة المائلة تمنح الساق سطحاً أكبر للشرب، ولا تدعها تستقرّ مسطّحة في قاع المزهرية.</li>
<li><strong>سنتيمتران إلى ثلاثة في المرة الأولى</strong>، ثم سنتيمتر أو اثنان عند كل تغيير للماء.</li>
<li><strong>الورود:</strong> إن أمكن، اقطع طرف الساق وهو تحت الماء في وعاء حتى لا يدخله الهواء. وانزع بحذر، بظهر السكين، الأشواك التي ستغمرها المياه.</li>
<li><strong>الزنابق:</strong> كلما تفتّح برعم، انزع أسدِيته البرتقالية بمنديل ورقي. فتدوم الزهرة أطول، ولا يلطّخ غبار الطلع البتلات ولا مفرش الطاولة ولا الثياب.</li>
<li><strong>الأقحوان والأوكالبتوس:</strong> سيقانها صلبة وخشبية، وقصّة مائلة أطول قليلاً تساعدها على الشرب.</li>
</ul>
<p>ومع مرور الأيام وتقصير السيقان، ستحتاج الباقة إلى مزهرية أصغر. هذه هي لحظة إعادة تنسيقها: زهور أقل، متقاربة أكثر، وكثيراً ما تكون أجمل مما كانت في يومها الأول.</p>
HTML
				,
			),
			'image'   => 'product:12-stem-deep-red-roses-bouquet-timeless-elegance',
		),

		/* The vase */
		array(
			'type'    => 'split',
			'id'      => 'vase',
			'flip'    => true,
			'eyebrow' => array(
				'en' => 'No. 04 — The vase',
				'fr' => 'N° 04 — Le vase',
				'ar' => 'رقم 04 — المزهرية',
			),
			'title'   => array(
				'en' => 'Choosing the {vase}',
				'fr' => 'Choisir le {vase}',
				'ar' => 'اختيار {المزهرية}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>A hand-tied bouquet is built as a spiral around a single binding point. It wants a vase that holds it just below that point, so the stems can fan out underneath and the heads open on top.</p>
<ul>
<li><strong>Height:</strong> the vase should reach between a third and a half of the bouquet’s height. Too short and the bouquet tips over; too tall and the flowers disappear inside it.</li>
<li><strong>Neck:</strong> a slightly narrow neck keeps a round bouquet in shape. A wide-mouthed vase suits a looser, garden-style bunch.</li>
<li><strong>Lilies</strong> are tall and heavy as they open: choose a weighted glass cylinder or a stoneware jar that will not tip.</li>
<li><strong>Short roses</strong>, after a week of recutting, look lovely low in a tumbler, a tea glass or a small bowl.</li>
<li><strong>Glass or ceramic?</strong> Glass lets you see the water level and its clarity, which makes care easier. Ceramic and stoneware stay cooler in summer.</li>
</ul>
<p>Our vase arrangements arrive in their own vase, ready to set down. Check the water level every day: an arrangement in a warm room can drink half its vase in twenty-four hours.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Un bouquet noué main est monté en spirale autour d’un seul point d’attache. Il lui faut un vase qui le tienne juste sous ce point, pour que les tiges s’évasent en dessous et que les têtes s’ouvrent au-dessus.</p>
<ul>
<li><strong>La hauteur :</strong> le vase doit atteindre entre un tiers et la moitié de la hauteur du bouquet. Trop bas, le bouquet bascule ; trop haut, les fleurs s’y perdent.</li>
<li><strong>Le col :</strong> un col légèrement resserré garde la forme d’un bouquet rond. Un vase large convient à une botte plus libre, façon jardin.</li>
<li><strong>Les lys</strong> sont hauts et deviennent lourds en s’ouvrant : choisissez un cylindre en verre lesté ou une jarre en grès qui ne basculera pas.</li>
<li><strong>Les roses courtes</strong>, après une semaine de recoupes, sont ravissantes dans un verre bas, un verre à thé ou un petit bol.</li>
<li><strong>Verre ou céramique ?</strong> Le verre laisse voir le niveau et la clarté de l’eau, ce qui facilite l’entretien. La céramique et le grès restent plus frais en été.</li>
</ul>
<p>Nos compositions en vase arrivent dans leur propre vase, prêtes à poser. Vérifiez le niveau d’eau chaque jour : une composition dans une pièce chaude peut boire la moitié de son vase en vingt-quatre heures.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>الباقة المربوطة باليد مبنية على شكل حلزوني حول نقطة ربط واحدة، وتحتاج إلى مزهرية تمسكها تحت هذه النقطة مباشرة، لتنفرج السيقان من تحتها وتتفتح الرؤوس من فوقها.</p>
<ul>
<li><strong>الارتفاع:</strong> ينبغي أن يبلغ ارتفاع المزهرية ما بين ثلث الباقة ونصفها. إن كانت أقصر مالت الباقة، وإن كانت أطول اختفت الزهور داخلها.</li>
<li><strong>العنق:</strong> العنق الضيق قليلاً يحفظ شكل الباقة المستديرة، والمزهرية الواسعة الفم تناسب حزمة حرّة على طراز الحديقة.</li>
<li><strong>الزنابق</strong> طويلة وتثقل كلما تفتحت: اختر أسطوانة زجاجية ثقيلة القاعدة أو جرّة فخارية لا تنقلب.</li>
<li><strong>الورود القصيرة</strong>، بعد أسبوع من إعادة القصّ، تبدو جميلة في كأس منخفضة أو كأس شاي أو وعاء صغير.</li>
<li><strong>زجاج أم خزف؟</strong> الزجاج يُظهر مستوى الماء وصفاءه فيُسهّل العناية، والخزف والفخار يبقيان أبرد في الصيف.</li>
</ul>
<p>تصل تنسيقات المزهريات لدينا في مزهريتها الخاصة، جاهزة للوضع. تفقّد مستوى الماء كل يوم، فالتنسيق في غرفة دافئة قد يشرب نصف مزهريته في أربع وعشرين ساعة.</p>
HTML
				,
			),
			'image'   => 'product:serenity-and-bliss',
		),

		/* Heat and the Marrakech climate */
		array(
			'type'    => 'prose',
			'id'      => 'climate',
			'tone'    => 'blush',
			'eyebrow' => array(
				'en' => 'No. 05 — Heat',
				'fr' => 'N° 05 — La chaleur',
				'ar' => 'رقم 05 — الحرارة',
			),
			'title'   => array(
				'en' => 'Heat and the {Marrakech} climate',
				'fr' => 'La chaleur et le climat de {Marrakech}',
				'ar' => 'الحرارة ومناخ {مراكش}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Marrakech is kind to people and hard on cut flowers. Summer afternoons are very hot, the air is dry most of the year, and when the chergui blows in from the desert, a bouquet can lose a day of life in a few hours. Winter brings the opposite problem: cold nights and heaters running indoors. None of this means flowers cannot last here. It means a few habits matter more than they would in Paris or London.</p>
<h3>In a riad or a house with a courtyard</h3>
<p>The courtyard is the coolest place in the morning and the brightest by noon. Keep flowers in a shaded room off the patio rather than beside the fountain in full sun. Rooftops are beautiful for dinner, but bring the flowers back inside afterwards: a night on a roof terrace in summer, then a morning of sun, is too much for roses.</p>
<h3>In an apartment or a hotel room</h3>
<p>Air-conditioning is good for flowers when the room is cool, and bad when the cold air blows straight at them: it dries the petals at the edges. Put the vase where you feel no draught. In a hotel, ask housekeeping to leave the vase where it is and to top it up rather than move it to the balcony.</p>
<h3>In the car, and on the way home</h3>
<p>A car parked in the sun in July is an oven within minutes. If you collect flowers or carry them from one house to another, keep them on the floor of the car on the shaded side, with the air on, and never leave them in a parked car. The same goes for flower boxes with chocolates: Ferrero Rocher do not enjoy the dashboard.</p>
<h3>In winter</h3>
<p>From December to February, nights are cold and many homes run a heater or a brasero in the evening. Keep flowers at a distance from any heat source, and in a room that cools down at night. A bouquet in a cool room in January can last noticeably longer than the same bouquet in August.</p>
<h3>When the chergui blows</h3>
<p>On hot, windy days, change the water every day, keep windows on the windy side closed, and add a little extra water to flower boxes. Misting rose petals does not help them; a cool room and fresh water do.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Marrakech est douce pour les gens et rude pour les fleurs coupées. Les après-midi d’été sont très chauds, l’air est sec presque toute l’année, et quand le chergui souffle du désert, un bouquet peut perdre une journée de vie en quelques heures. L’hiver apporte le problème inverse : des nuits froides et des chauffages allumés à l’intérieur. Rien de tout cela n’empêche les fleurs de tenir ici. Simplement, quelques habitudes comptent davantage qu’à Paris ou à Londres.</p>
<h3>Dans un riad ou une maison à patio</h3>
<p>Le patio est l’endroit le plus frais le matin et le plus lumineux à midi. Placez les fleurs dans une pièce ombragée donnant sur le patio plutôt qu’à côté de la fontaine en plein soleil. Les terrasses sont superbes pour un dîner, mais rentrez les fleurs ensuite : une nuit sur le toit en été, suivie d’une matinée au soleil, c’est trop pour des roses.</p>
<h3>Dans un appartement ou une chambre d’hôtel</h3>
<p>La climatisation est bonne pour les fleurs quand la pièce est fraîche, et mauvaise quand l’air froid souffle directement sur elles : elle dessèche le bord des pétales. Posez le vase là où vous ne sentez aucun courant d’air. À l’hôtel, demandez au service d’étage de laisser le vase à sa place et de le compléter plutôt que de le sortir sur le balcon.</p>
<h3>En voiture, et sur le chemin</h3>
<p>Une voiture garée au soleil en juillet devient un four en quelques minutes. Si vous récupérez des fleurs ou les portez d’une maison à l’autre, posez-les au sol, côté ombre, climatisation allumée, et ne les laissez jamais dans une voiture garée. Il en va de même pour les boîtes de fleurs avec chocolats : les Ferrero Rocher n’aiment pas le tableau de bord.</p>
<h3>En hiver</h3>
<p>De décembre à février, les nuits sont froides et beaucoup de maisons allument un chauffage ou un brasero le soir. Gardez les fleurs à distance de toute source de chaleur, dans une pièce qui se rafraîchit la nuit. Un bouquet dans une pièce fraîche en janvier peut durer nettement plus longtemps que le même bouquet en août.</p>
<h3>Quand souffle le chergui</h3>
<p>Les jours chauds et venteux, changez l’eau chaque jour, fermez les fenêtres exposées au vent et ajoutez un peu plus d’eau dans la mousse des boîtes. Vaporiser les pétales des roses ne les aide pas ; une pièce fraîche et une eau propre, si.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>مراكش رحيمة بالناس قاسية على الزهور المقطوفة. ظهائر الصيف شديدة الحرارة، والهواء جافّ معظم أيام السنة، وحين يهبّ الشرقي من الصحراء قد تخسر الباقة يوماً من عمرها في ساعات قليلة. أما الشتاء فيأتي بالمشكلة المعاكسة: ليالٍ باردة ومدافئ مشتعلة داخل البيوت. لا يعني شيء من هذا أن الزهور لا تدوم هنا، بل يعني أن بعض العادات أهمّ هنا منها في باريس أو لندن.</p>
<h3>في رياض أو بيت بفناء</h3>
<p>الفناء أبرد مكان في الصباح وأشدّه إضاءة عند الظهر. ضع الزهور في غرفة ظليلة تطلّ على الفناء بدل أن تضعها قرب النافورة تحت الشمس. والسطوح جميلة للعشاء، لكن أعد الزهور إلى الداخل بعده: فليلة على السطح في الصيف تليها صبيحة تحت الشمس أكثر مما تحتمله الورود.</p>
<h3>في شقة أو غرفة فندق</h3>
<p>المكيّف مفيد للزهور حين تكون الغرفة باردة، ومضرّ حين يهبّ هواؤه البارد عليها مباشرة، فهو يجفّف أطراف البتلات. ضع المزهرية حيث لا تشعر بتيار هواء. وفي الفندق، اطلب من خدمة الغرف أن تترك المزهرية في مكانها وأن تضيف إليها الماء بدل نقلها إلى الشرفة.</p>
<h3>في السيارة وفي الطريق</h3>
<p>السيارة المركونة تحت الشمس في يوليو تصير فرناً في دقائق. إن حملت زهوراً من بيت إلى آخر، فضعها على أرضية السيارة في الجهة الظليلة والمكيّف يعمل، ولا تتركها أبداً في سيارة متوقفة. والأمر نفسه لعلب الزهور مع الشوكولاتة: فالـFerrero Rocher لا تحبّ لوحة القيادة.</p>
<h3>في الشتاء</h3>
<p>من ديسمبر إلى فبراير تكون الليالي باردة، وتُشعل بيوت كثيرة مدفأة أو مجمراً في المساء. أبعد الزهور عن أي مصدر حرارة، وضعها في غرفة تبرد ليلاً. فالباقة في غرفة باردة في يناير قد تدوم أطول بوضوح من الباقة نفسها في أغسطس.</p>
<h3>حين يهبّ الشرقي</h3>
<p>في الأيام الحارة العاصفة، غيّر الماء كل يوم، وأغلق النوافذ المعرّضة للريح، وأضف قليلاً من الماء الزائد إلى إسفنج العلب. رشّ بتلات الورود بالماء لا يفيدها، أما الغرفة الباردة والماء النظيف فيفيدانها.</p>
HTML
				,
			),
		),

		/* Seasons table */
		array(
			'type'  => 'table',
			'title' => array(
				'en' => 'Season by {season}',
				'fr' => 'Saison après {saison}',
				'ar' => 'موسماً {بموسم}',
			),
			'lead'  => array(
				'en' => 'What the flowers go through in Marrakech through the year, and what to change at home.',
				'fr' => 'Ce que vivent les fleurs à Marrakech au fil de l’année, et ce qu’il faut changer à la maison.',
				'ar' => 'ما تمرّ به الزهور في مراكش على مدار السنة، وما ينبغي تغييره في البيت.',
			),
			'head'  => array(
				array( 'en' => 'Season', 'fr' => 'Saison', 'ar' => 'الموسم' ),
				array( 'en' => 'What the flowers feel', 'fr' => 'Ce que ressentent les fleurs', 'ar' => 'ما تعانيه الزهور' ),
				array( 'en' => 'What to do', 'fr' => 'Ce qu’il faut faire', 'ar' => 'ما يجب فعله' ),
			),
			'rows'  => array(
				array(
					array( 'en' => 'Summer (June to September)', 'fr' => 'Été (juin à septembre)', 'ar' => 'الصيف (يونيو إلى سبتمبر)' ),
					array( 'en' => 'Strong heat in the afternoon, very dry air, hot wind on some days.', 'fr' => 'Forte chaleur l’après-midi, air très sec, vent chaud certains jours.', 'ar' => 'حرارة شديدة بعد الظهر، وهواء جافّ جداً، وريح حارة في بعض الأيام.' ),
					array( 'en' => 'Fresh water every day, the coolest room in the house, no balcony or roof terrace. Choose an evening delivery slot if the recipient is out all day.', 'fr' => 'Eau fraîche chaque jour, la pièce la plus fraîche de la maison, ni balcon ni terrasse. Choisissez un créneau du soir si le destinataire est absent toute la journée.', 'ar' => 'ماء جديد كل يوم، وأبرد غرفة في البيت، لا شرفة ولا سطح. واختر موعد توصيل مسائياً إن كان المستلم غائباً طوال اليوم.' ),
				),
				array(
					array( 'en' => 'Autumn (October and November)', 'fr' => 'Automne (octobre et novembre)', 'ar' => 'الخريف (أكتوبر ونوفمبر)' ),
					array( 'en' => 'Warm days, cooler nights. The kindest season for cut flowers.', 'fr' => 'Journées douces, nuits plus fraîches. La saison la plus clémente pour les fleurs coupées.', 'ar' => 'أيام دافئة وليالٍ أبرد، وهو أرحم المواسم بالزهور المقطوفة.' ),
					array( 'en' => 'Water every two days, a recut each time. Bouquets often last their longest now.', 'fr' => 'L’eau tous les deux jours, une recoupe à chaque fois. C’est souvent la saison où les bouquets durent le plus.', 'ar' => 'الماء كل يومين مع إعادة القصّ في كل مرة. وفي هذا الموسم تدوم الباقات غالباً أطول مدة.' ),
				),
				array(
					array( 'en' => 'Winter (December to February)', 'fr' => 'Hiver (décembre à février)', 'ar' => 'الشتاء (ديسمبر إلى فبراير)' ),
					array( 'en' => 'Mild days, cold nights, heaters and braseros indoors.', 'fr' => 'Journées douces, nuits froides, chauffages et braseros à l’intérieur.', 'ar' => 'أيام معتدلة وليالٍ باردة، ومدافئ ومجامر داخل البيوت.' ),
					array( 'en' => 'Water at room temperature. Keep the vase well away from any heater, and let the room cool at night.', 'fr' => 'De l’eau à température ambiante. Éloignez bien le vase de tout chauffage et laissez la pièce se rafraîchir la nuit.', 'ar' => 'ماء بحرارة الغرفة، وأبعد المزهرية جيداً عن أي مدفأة، واترك الغرفة تبرد ليلاً.' ),
				),
				array(
					array( 'en' => 'Spring (March to May)', 'fr' => 'Printemps (mars à mai)', 'ar' => 'الربيع (مارس إلى ماي)' ),
					array( 'en' => 'Pleasant days that warm up quickly towards May.', 'fr' => 'Des journées agréables qui se réchauffent vite vers mai.', 'ar' => 'أيام لطيفة تسخن بسرعة مع اقتراب ماي.' ),
					array( 'en' => 'Watch the water level from late April: flowers start drinking as they do in summer.', 'fr' => 'Surveillez le niveau d’eau dès la fin avril : les fleurs commencent à boire comme en été.', 'ar' => 'راقب مستوى الماء ابتداءً من أواخر أبريل، فالزهور تبدأ بالشرب كما في الصيف.' ),
				),
			),
			'note'  => array(
				'en' => 'A general guide: every home is different. If your flowers tire faster than you expected, send us a photo and we will tell you what we see.',
				'fr' => 'Un repère général : chaque maison est différente. Si vos fleurs se fatiguent plus vite que prévu, envoyez-nous une photo et nous vous dirons ce que nous voyons.',
				'ar' => 'هذا دليل عام، فلكل بيت ظروفه. وإن تعبت زهورك أسرع مما توقعت، أرسل لنا صورة وسنخبرك بما نراه.',
			),
		),

		/* How long they last */
		array(
			'type'  => 'table',
			'id'    => 'how-long',
			'title' => array(
				'en' => 'How long each {flower} lasts',
				'fr' => 'Combien de temps tient chaque {fleur}',
				'ar' => 'كم تدوم كل {زهرة}',
			),
			'lead'  => array(
				'en' => 'Typical vase life with good care at home. Heat shortens it; a cool room lengthens it.',
				'fr' => 'Durée habituelle en vase, avec un bon entretien à la maison. La chaleur la raccourcit, une pièce fraîche l’allonge.',
				'ar' => 'العمر المعتاد في المزهرية مع عناية جيدة في البيت. الحرارة تقصّره والغرفة الباردة تطيله.',
			),
			'head'  => array(
				array( 'en' => 'Flower', 'fr' => 'Fleur', 'ar' => 'الزهرة' ),
				array( 'en' => 'Usually', 'fr' => 'En général', 'ar' => 'عادةً' ),
				array( 'en' => 'The florist’s tip', 'fr' => 'Le conseil du fleuriste', 'ar' => 'نصيحة بائع الزهور' ),
			),
			'rows'  => array(
				array(
					array( 'en' => 'Roses', 'fr' => 'Roses', 'ar' => 'الورود' ),
					array( 'en' => '5 to 7 days', 'fr' => '5 à 7 jours', 'ar' => 'من 5 إلى 7 أيام' ),
					array( 'en' => 'Recut often; they drink a great deal on the first day.', 'fr' => 'Recoupez souvent ; elles boivent énormément le premier jour.', 'ar' => 'أعد قصّها كثيراً، فهي تشرب كثيراً في يومها الأول.' ),
				),
				array(
					array( 'en' => 'Lilies', 'fr' => 'Lys', 'ar' => 'الزنابق' ),
					array( 'en' => '7 to 10 days', 'fr' => '7 à 10 jours', 'ar' => 'من 7 إلى 10 أيام' ),
					array( 'en' => 'Buds open one after another. Remove the stamens as each one opens.', 'fr' => 'Les boutons s’ouvrent l’un après l’autre. Retirez les étamines à chaque ouverture.', 'ar' => 'تتفتح البراعم واحداً بعد الآخر، فانزع الأسدية كلما تفتّح أحدها.' ),
				),
				array(
					array( 'en' => 'Chrysanthemums', 'fr' => 'Chrysanthèmes', 'ar' => 'الأقحوان' ),
					array( 'en' => '10 to 14 days', 'fr' => '10 à 14 jours', 'ar' => 'من 10 إلى 14 يوماً' ),
					array( 'en' => 'Among the longest-lasting flowers; strip every leaf below the water.', 'fr' => 'Parmi les fleurs qui tiennent le plus ; retirez toutes les feuilles sous l’eau.', 'ar' => 'من أطول الزهور عمراً، فانزع كل ورقة تحت الماء.' ),
				),
				array(
					array( 'en' => 'Baby’s breath', 'fr' => 'Gypsophile', 'ar' => 'الجبسوفيلا' ),
					array( 'en' => '5 to 7 days fresh, then dries', 'fr' => '5 à 7 jours frais, puis sèche', 'ar' => 'من 5 إلى 7 أيام طرية، ثم تجفّ' ),
					array( 'en' => 'It dries beautifully: hang it upside down in a dark place.', 'fr' => 'Il sèche très joliment : suspendez-le tête en bas dans un endroit sombre.', 'ar' => 'تجفّ بشكل جميل: علّقها مقلوبة في مكان مظلم.' ),
				),
				array(
					array( 'en' => 'Eucalyptus', 'fr' => 'Eucalyptus', 'ar' => 'الأوكالبتوس' ),
					array( 'en' => '1 to 2 weeks', 'fr' => '1 à 2 semaines', 'ar' => 'من أسبوع إلى أسبوعين' ),
					array( 'en' => 'Keep it when the flowers go: on its own in a jug, it scents the room.', 'fr' => 'Gardez-le quand les fleurs s’en vont : seul dans un pichet, il parfume la pièce.', 'ar' => 'احتفظ به حين تذهب الزهور: وحده في إبريق يعطّر الغرفة.' ),
				),
				array(
					array( 'en' => 'Preserved roses', 'fr' => 'Roses éternelles', 'ar' => 'الورود المحفوظة' ),
					array( 'en' => 'Many months', 'fr' => 'De nombreux mois', 'ar' => 'شهور عديدة' ),
					array( 'en' => 'No water, ever. Keep them dry and out of the sun.', 'fr' => 'Jamais d’eau. Gardez-les au sec et à l’abri du soleil.', 'ar' => 'لا ماء أبداً، واحفظها في مكان جافّ بعيد عن الشمس.' ),
				),
				array(
					array( 'en' => 'Satin roses', 'fr' => 'Roses en satin', 'ar' => 'ورود الساتان' ),
					array( 'en' => 'They do not wilt', 'fr' => 'Elles ne fanent pas', 'ar' => 'لا تذبل' ),
					array( 'en' => 'Dust them now and then with a soft, dry brush.', 'fr' => 'Dépoussiérez-les de temps en temps avec un pinceau doux et sec.', 'ar' => 'انفض عنها الغبار من حين لآخر بفرشاة ناعمة جافة.' ),
				),
			),
			'note'  => array(
				'en' => 'Flowers are natural: two roses from the same bunch can open at different speeds. These figures are a guide, not a promise.',
				'fr' => 'Les fleurs sont naturelles : deux roses d’une même botte peuvent s’ouvrir à des rythmes différents. Ces durées sont des repères, pas une promesse.',
				'ar' => 'الزهور كائنات طبيعية، ووردتان من الحزمة نفسها قد تتفتحان بسرعتين مختلفتين. هذه المدد للاسترشاد وليست وعداً.',
			),
		),

		/* Preserved and satin roses */
		array(
			'type'    => 'split',
			'id'      => 'preserved',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 06 — Roses that last',
				'fr' => 'N° 06 — Des roses qui durent',
				'ar' => 'رقم 06 — ورود تدوم',
			),
			'title'   => array(
				'en' => 'Preserved and {satin} roses',
				'fr' => 'Roses éternelles et roses en {satin}',
				'ar' => 'الورود المحفوظة وورود {الساتان}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p><strong>Preserved roses</strong> are real roses, cut at their best and treated so that the sap is replaced by a plant-based solution. They stay soft and keep their colour for many months, with almost no care. <strong>Satin roses</strong> are made by hand from fabric, petal by petal; they never fade at all.</p>
<h4>Preserved roses: what they need</h4>
<ul>
<li><strong>No water.</strong> Never water them and never put them in a vase: water ruins the treatment.</li>
<li><strong>No direct sun.</strong> Strong light fades the colour over time, white and pale pink first.</li>
<li><strong>No humidity.</strong> Not in a bathroom, not near a kettle or a cooking pot. Damp air makes the petals translucent.</li>
<li><strong>Few touches.</strong> The petals are delicate; admire them, do not squeeze them. Dust with a soft make-up brush or a hairdryer on cold, from a distance.</li>
</ul>
<h4>Satin roses</h4>
<p>Keep them out of the sun so that the colour stays even, and dust them now and then. If a petal shifts, ease it back into place with your fingers.</p>
<h4>When there are chocolates in the box</h4>
<p>The roses will wait; the chocolates should not. Keep the box in a cool room, away from windows, and eat the Ferrero Rocher within their date. In summer, a cool cupboard is safer than the table.</p>
HTML
				,
				'fr' => <<<'HTML'
<p><strong>Les roses éternelles</strong> sont de vraies roses, coupées à leur plus belle éclosion et traitées pour que leur sève soit remplacée par une solution d’origine végétale. Elles restent souples et gardent leur couleur pendant de nombreux mois, sans presque aucun soin. <strong>Les roses en satin</strong> sont façonnées à la main dans le tissu, pétale après pétale ; elles ne fanent jamais.</p>
<h4>Les roses éternelles : ce qu’il leur faut</h4>
<ul>
<li><strong>Pas d’eau.</strong> Ne les arrosez jamais et ne les mettez jamais dans un vase : l’eau détruit le traitement.</li>
<li><strong>Pas de soleil direct.</strong> Une lumière forte fait pâlir la couleur avec le temps, le blanc et le rose pâle en premier.</li>
<li><strong>Pas d’humidité.</strong> Ni salle de bains, ni près d’une bouilloire ou d’une marmite. L’air humide rend les pétales translucides.</li>
<li><strong>Peu de contacts.</strong> Les pétales sont fragiles : admirez-les sans les serrer. Dépoussiérez-les avec un pinceau de maquillage doux, ou un sèche-cheveux en air froid, à distance.</li>
</ul>
<h4>Les roses en satin</h4>
<p>Gardez-les à l’abri du soleil pour que la couleur reste uniforme, et dépoussiérez-les de temps en temps. Si un pétale se déplace, remettez-le en place du bout des doigts.</p>
<h4>Quand la boîte contient des chocolats</h4>
<p>Les roses attendront ; les chocolats, non. Gardez la boîte dans une pièce fraîche, loin des fenêtres, et dégustez les Ferrero Rocher avant leur date. En été, un placard frais est plus sûr que la table.</p>
HTML
				,
				'ar' => <<<'HTML'
<p><strong>الورود المحفوظة</strong> ورود حقيقية، تُقطف في أجمل تفتّحها وتُعالَج ليحلّ محلّ نسغها محلول نباتي الأصل، فتبقى طرية وتحتفظ بلونها شهوراً عديدة دون عناية تُذكر. أما <strong>ورود الساتان</strong> فتُصنع يدوياً من القماش، بتلةً بتلة، ولا تذبل أبداً.</p>
<h4>ما تحتاجه الورود المحفوظة</h4>
<ul>
<li><strong>لا ماء.</strong> لا تسقها أبداً ولا تضعها في مزهرية، فالماء يُفسد المعالجة.</li>
<li><strong>لا شمس مباشرة.</strong> الضوء القوي يُبهت اللون مع الوقت، والأبيض والوردي الفاتح أولاً.</li>
<li><strong>لا رطوبة.</strong> لا في الحمّام، ولا قرب الغلّاية أو قدر الطبخ، فالهواء الرطب يجعل البتلات شفافة.</li>
<li><strong>لمسات قليلة.</strong> البتلات رقيقة: تأمّلها ولا تضغط عليها. وانفض عنها الغبار بفرشاة مكياج ناعمة، أو بمجفف شعر على الهواء البارد ومن مسافة.</li>
</ul>
<h4>ورود الساتان</h4>
<p>احفظها بعيداً عن الشمس ليبقى لونها متجانساً، وانفض عنها الغبار من حين لآخر. وإن تزحزحت بتلة، فأعدها إلى مكانها بأطراف أصابعك.</p>
<h4>حين تحتوي العلبة على شوكولاتة</h4>
<p>الورود تنتظر، أما الشوكولاتة فلا. احفظ العلبة في غرفة باردة بعيداً عن النوافذ، وتناول الـFerrero Rocher قبل انتهاء تاريخها. وفي الصيف، الخزانة الباردة أأمن من الطاولة.</p>
HTML
				,
			),
			'image'   => 'product:white-preserved-rose-box',
			'cta'     => array(
				array(
					'label' => array(
						'en' => 'The satin rose collection',
						'fr' => 'La collection de roses en satin',
						'ar' => 'مجموعة ورود الساتان',
					),
					'link'  => 'cat:satin-rose-collection',
				),
			),
		),

		/* Plants */
		array(
			'type'    => 'split',
			'id'      => 'plants',
			'flip'    => true,
			'eyebrow' => array(
				'en' => 'No. 07 — Plants',
				'fr' => 'N° 07 — Les plantes',
				'ar' => 'رقم 07 — النباتات',
			),
			'title'   => array(
				'en' => 'The palm and the {Kentia}',
				'fr' => 'Le palmier et le {Kentia}',
				'ar' => 'النخلة و{الكنتيا}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Our indoor palms are among the easiest gifts to keep alive, for a new home or an office. They ask for little, but they ask for it regularly.</p>
<ul>
<li><strong>Light:</strong> bright but indirect. Near a window with a sheer curtain is ideal; a south-facing sill in summer will scorch the leaves.</li>
<li><strong>Water:</strong> when the top two or three centimetres of soil are dry to the touch. In summer that can be twice a week, in winter every ten days or so. Always empty the saucer half an hour after watering: palms hate standing in water.</li>
<li><strong>Air:</strong> dry air and air-conditioning brown the leaf tips. A light mist on the leaves in the morning, and a spot away from vents, keep them green.</li>
<li><strong>Leaves:</strong> wipe them with a damp cloth once a month. Dust blocks light, and clean leaves shine.</li>
<li><strong>Repotting:</strong> rarely. A Kentia likes a snug pot; move it up one size every two or three years, in spring.</li>
</ul>
<p>Brown tips are almost always dry air or irregular watering, not illness. Trim them with clean scissors, following the shape of the leaf.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Nos palmiers d’intérieur comptent parmi les cadeaux les plus faciles à garder, pour une nouvelle maison ou un bureau. Ils demandent peu, mais régulièrement.</p>
<ul>
<li><strong>La lumière :</strong> vive mais indirecte. Près d’une fenêtre voilée d’un rideau léger, c’est idéal ; un rebord plein sud en été brûle les feuilles.</li>
<li><strong>L’arrosage :</strong> quand les deux ou trois premiers centimètres de terre sont secs au toucher. En été, cela peut faire deux fois par semaine ; en hiver, tous les dix jours environ. Videz toujours la soucoupe une demi-heure après l’arrosage : les palmiers détestent avoir les pieds dans l’eau.</li>
<li><strong>L’air :</strong> l’air sec et la climatisation font brunir la pointe des feuilles. Une légère brumisation le matin et une place loin des bouches d’aération les gardent verts.</li>
<li><strong>Les feuilles :</strong> passez-y un chiffon humide une fois par mois. La poussière bloque la lumière, et des feuilles propres brillent.</li>
<li><strong>Le rempotage :</strong> rarement. Le Kentia aime être un peu serré ; passez à la taille au-dessus tous les deux ou trois ans, au printemps.</li>
</ul>
<p>Des pointes brunes viennent presque toujours de l’air sec ou d’un arrosage irrégulier, pas d’une maladie. Coupez-les avec des ciseaux propres, en suivant la forme de la feuille.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>نخيلنا الداخلي من أسهل الهدايا عناية، لبيت جديد أو لمكتب. يطلب القليل، لكنه يطلبه بانتظام.</p>
<ul>
<li><strong>الضوء:</strong> ساطع لكن غير مباشر. قرب نافذة عليها ستارة خفيفة هو المكان المثالي، أما حافة نافذة جنوبية في الصيف فتحرق الأوراق.</li>
<li><strong>السقي:</strong> حين تجفّ السنتيمترات الثلاثة الأولى من التربة عند لمسها. قد يعني ذلك مرتين في الأسبوع صيفاً، وكل عشرة أيام تقريباً شتاءً. وأفرغ الصحن دائماً بعد نصف ساعة من السقي، فالنخيل يكره أن تبقى جذوره في الماء.</li>
<li><strong>الهواء:</strong> الهواء الجافّ والمكيّف يُسمّران أطراف الأوراق. ورذاذ خفيف على الأوراق صباحاً ومكان بعيد عن منافذ التهوية يحفظان خضرتها.</li>
<li><strong>الأوراق:</strong> امسحها بقطعة قماش مبللة مرة في الشهر، فالغبار يحجب الضوء، والأوراق النظيفة تلمع.</li>
<li><strong>تغيير الأصيص:</strong> نادراً. الكنتيا تحبّ أصيصاً ضيقاً، فانقلها إلى مقاس أكبر بدرجة واحدة كل سنتين أو ثلاث، في الربيع.</li>
</ul>
<p>الأطراف البنية سببها في الغالب الهواء الجافّ أو السقي غير المنتظم، لا المرض. قصّها بمقصّ نظيف متّبعاً شكل الورقة.</p>
HTML
				,
			),
			'image'   => 'product:plante-kentia',
			'cta'     => array(
				array(
					'label' => array(
						'en' => 'Plants & greenery',
						'fr' => 'Plantes et verdure',
						'ar' => 'النباتات والخضرة',
					),
					'link'  => 'cat:plants-greenery',
				),
			),
		),

		/* Flower boxes */
		array(
			'type'    => 'prose',
			'id'      => 'boxes',
			'eyebrow' => array(
				'en' => 'No. 08 — Boxes',
				'fr' => 'N° 08 — Les boîtes',
				'ar' => 'رقم 08 — العلب',
			),
			'title'   => array(
				'en' => 'Caring for a flower {box}',
				'fr' => 'Entretenir une boîte de {fleurs}',
				'ar' => 'العناية بعلبة {الزهور}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Our round boxes, heart boxes and hat boxes hold fresh roses set into florist’s foam, a sponge that holds water and feeds every stem. There is a waterproof lining under the foam, so the box itself stays dry. You do not need a vase: the box is the vase.</p>
<h3>Watering the foam</h3>
<ul>
<li><strong>Every other day</strong>, and every day in hot weather, pour a small glass of water slowly onto the foam between the roses.</li>
<li><strong>Little and slowly.</strong> The foam should be dark and heavy, not floating. If water pools on top, stop; if you tilt the box and water runs out, you have added too much.</li>
<li><strong>Do not pull the roses out</strong> to look at them or rearrange them. A stem lifted from foam leaves an air pocket and rarely drinks again.</li>
<li><strong>Keep the lid off.</strong> A closed box traps warmth and moisture around the petals.</li>
</ul>
<h3>Boxes with chocolates, teddy bears or balloons</h3>
<p>In our heart boxes with Ferrero Rocher or Raffaello, the chocolates sit in their own dry half. Water only the rose side, and lift the chocolates out first if you are unsure. A teddy bear nestled among roses should be taken out before watering and set back afterwards. Helium balloons are at their best for the first days and soften slowly after that; that is normal.</p>
<h3>When a rose fades</h3>
<p>Cut it off at the level of the foam with a small knife rather than pulling it, so that the roses around it stay firm. In a box, roses usually fade a few at a time: removing them as they go keeps the whole box looking cared for. When the last ones are gone, the box makes a good home for letters, ribbons and the card that came with it.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Nos boîtes rondes, nos cœurs et nos boîtes à chapeau contiennent des roses fraîches piquées dans une mousse florale, une éponge qui retient l’eau et nourrit chaque tige. Une doublure étanche se trouve sous la mousse : la boîte elle-même reste sèche. Pas besoin de vase : la boîte, c’est le vase.</p>
<h3>Arroser la mousse</h3>
<ul>
<li><strong>Tous les deux jours</strong>, et chaque jour par forte chaleur, versez lentement un petit verre d’eau sur la mousse, entre les roses.</li>
<li><strong>Peu et lentement.</strong> La mousse doit être foncée et lourde, pas flotter. Si l’eau stagne en surface, arrêtez ; si de l’eau s’écoule quand vous inclinez la boîte, vous en avez trop mis.</li>
<li><strong>Ne retirez pas les roses</strong> pour les regarder ou les réarranger. Une tige sortie de la mousse laisse une poche d’air et boit rarement à nouveau.</li>
<li><strong>Laissez le couvercle ouvert.</strong> Une boîte fermée enferme la chaleur et l’humidité autour des pétales.</li>
</ul>
<h3>Les boîtes avec chocolats, ours ou ballons</h3>
<p>Dans nos cœurs avec Ferrero Rocher ou Raffaello, les chocolats occupent leur propre moitié, au sec. N’arrosez que le côté des roses, et retirez d’abord les chocolats en cas de doute. Un ourson niché parmi les roses se sort avant l’arrosage et se remet ensuite. Les ballons à l’hélium sont à leur plus beau les premiers jours puis se détendent doucement ; c’est normal.</p>
<h3>Quand une rose fane</h3>
<p>Coupez-la au ras de la mousse avec un petit couteau plutôt que de la tirer, pour que les roses voisines restent bien tenues. Dans une boîte, les roses fanent souvent quelques-unes à la fois : les retirer au fur et à mesure garde l’ensemble soigné. Quand les dernières sont parties, la boîte devient un bel écrin pour les lettres, les rubans et la carte qui l’accompagnait.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>تحتوي علبنا المستديرة وعلب القلب وعلب القبعة على ورود طبيعية مغروسة في إسفنج الزهور، وهو إسفنج يحتفظ بالماء ويغذّي كل ساق. وتحت الإسفنج بطانة عازلة للماء، فتبقى العلبة نفسها جافة. لا تحتاج إلى مزهرية: العلبة هي المزهرية.</p>
<h3>سقي الإسفنج</h3>
<ul>
<li><strong>كل يومين</strong>، وكل يوم في الطقس الحار، اسكب ببطء كأساً صغيرة من الماء على الإسفنج بين الورود.</li>
<li><strong>قليلاً وببطء.</strong> يجب أن يكون الإسفنج داكناً وثقيلاً لا طافياً. إن تجمّع الماء على السطح فتوقّف، وإن سال الماء حين تميل العلبة فقد أكثرت منه.</li>
<li><strong>لا تنزع الورود</strong> لتتأملها أو تعيد ترتيبها، فالساق التي تُرفع من الإسفنج تترك جيباً هوائياً ونادراً ما تشرب بعد ذلك.</li>
<li><strong>اترك الغطاء مفتوحاً.</strong> العلبة المغلقة تحبس الحرارة والرطوبة حول البتلات.</li>
</ul>
<h3>العلب التي فيها شوكولاتة أو دبدوب أو بالونات</h3>
<p>في علب القلب مع Ferrero Rocher أو Raffaello، تأخذ الشوكولاتة نصفها الخاص الجافّ. اسقِ جهة الورود وحدها، وأخرج الشوكولاتة أولاً إن ساورك الشك. والدبدوب المستقرّ بين الورود يُخرج قبل السقي ويُعاد بعده. أما بالونات الهيليوم فتكون في أبهى حالها في الأيام الأولى ثم ترتخي ببطء، وهذا أمر طبيعي.</p>
<h3>حين تذبل وردة</h3>
<p>اقطعها عند مستوى الإسفنج بسكين صغيرة بدل أن تشدّها، لتبقى الورود المحيطة بها ثابتة. في العلبة، تذبل الورود عادةً بضع وردات في كل مرة، وإزالتها أولاً بأول تُبقي العلبة كلها أنيقة. وحين تذهب آخرها، تصير العلبة مكاناً جميلاً للرسائل والأشرطة والبطاقة التي جاءت معها.</p>
HTML
				,
			),
		),

		/* When to remove a flower */
		array(
			'type'    => 'steps',
			'id'      => 'when-to-remove',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 09 — Letting go',
				'fr' => 'N° 09 — Savoir dire au revoir',
				'ar' => 'رقم 09 — لحظة الوداع',
			),
			'title'   => array(
				'en' => 'When to {remove} a flower',
				'fr' => 'Quand {retirer} une fleur',
				'ar' => 'متى {تُزال} الزهرة',
			),
			'lead'    => array(
				'en' => 'A bouquet does not fade all at once. Take out each flower when it is done, and the others last longer and look better.',
				'fr' => 'Un bouquet ne fane pas d’un seul coup. Retirez chaque fleur quand elle a fait son temps : les autres durent plus longtemps et restent plus belles.',
				'ar' => 'لا تذبل الباقة دفعة واحدة. أزل كل زهرة حين ينتهي وقتها، فتدوم البقية أطول وتبقى أجمل.',
			),
			'items'   => array(
				array(
					'icon'  => 'local_florist',
					'title' => array(
						'en' => 'The petals brown at the edges',
						'fr' => 'Les pétales brunissent au bord',
						'ar' => 'تسمرّ أطراف البتلات',
					),
					'body'  => array(
						'en' => 'Pull off the outer petals of a rose first: there is often a fresh flower inside. When the browning reaches the heart, it is time.',
						'fr' => 'Retirez d’abord les pétales extérieurs d’une rose : il y a souvent une fleur fraîche dessous. Quand le brun atteint le cœur, il est temps.',
						'ar' => 'انزع أولاً البتلات الخارجية للوردة، فكثيراً ما تختبئ تحتها زهرة نضرة. وحين يبلغ السمار قلبها، يكون قد حان الوقت.',
					),
				),
				array(
					'icon'  => 'healing',
					'title' => array(
						'en' => 'The head stays bent after a recut',
						'fr' => 'La tête reste penchée après une recoupe',
						'ar' => 'يبقى الرأس منحنياً بعد إعادة القصّ',
					),
					'body'  => array(
						'en' => 'Try the rescue in deep water once. If the rose has not lifted by the next morning, take it out.',
						'fr' => 'Tentez une fois le sauvetage en eau profonde. Si la rose ne s’est pas relevée le lendemain matin, retirez-la.',
						'ar' => 'جرّب الإنعاش في الماء العميق مرة واحدة، فإن لم تنهض الوردة صباح اليوم التالي، فأزلها.',
					),
				),
				array(
					'icon'  => 'spa',
					'title' => array(
						'en' => 'A lily has dropped its petals',
						'fr' => 'Un lys a perdu ses pétales',
						'ar' => 'تساقطت بتلات زنبقة',
					),
					'body'  => array(
						'en' => 'Snip off the spent flower at its short stalk, not the whole stem: the buds further up will still open.',
						'fr' => 'Coupez la fleur fanée à son petit pédoncule, pas toute la tige : les boutons plus haut s’ouvriront encore.',
						'ar' => 'اقطع الزهرة الذابلة عند عنقها القصير لا الساق كلها، فالبراعم الأعلى ستتفتح بعد.',
					),
				),
				array(
					'icon'  => 'eco',
					'title' => array(
						'en' => 'Leaves turn yellow or soft',
						'fr' => 'Les feuilles jaunissent ou ramollissent',
						'ar' => 'تصفرّ الأوراق أو ترتخي',
					),
					'body'  => array(
						'en' => 'Remove the leaves, not necessarily the flower. Yellow foliage pulls the whole bouquet down visually and spoils the water faster.',
						'fr' => 'Retirez les feuilles, pas forcément la fleur. Un feuillage jauni alourdit tout le bouquet et gâte l’eau plus vite.',
						'ar' => 'أزل الأوراق لا الزهرة بالضرورة، فالأوراق الصفراء تُثقل مظهر الباقة كلها وتُفسد الماء أسرع.',
					),
				),
				array(
					'icon'  => 'water_drop',
					'title' => array(
						'en' => 'The water clouds within a day',
						'fr' => 'L’eau se trouble en un jour',
						'ar' => 'يتعكّر الماء في يوم واحد',
					),
					'body'  => array(
						'en' => 'One stem is usually rotting. Lift the bouquet, find the soft, dark stem and remove it, then wash the vase and start again.',
						'fr' => 'Une tige est généralement en train de pourrir. Sortez le bouquet, trouvez la tige molle et sombre, retirez-la, puis lavez le vase et recommencez.',
						'ar' => 'في الغالب هناك ساق تتعفّن. ارفع الباقة وابحث عن الساق الطرية الداكنة وأزلها، ثم اغسل المزهرية وابدأ من جديد.',
					),
				),
				array(
					'icon'  => 'favorite',
					'title' => array(
						'en' => 'Only a few good ones are left',
						'fr' => 'Il n’en reste que quelques belles',
						'ar' => 'لم يبقَ إلا القليل الجميل',
					),
					'body'  => array(
						'en' => 'Cut them short and put them together in a small glass by the bed or on a desk. The last days of a bouquet can be its loveliest.',
						'fr' => 'Coupez-les court et réunissez-les dans un petit verre, sur une table de chevet ou un bureau. Les derniers jours d’un bouquet peuvent être les plus beaux.',
						'ar' => 'قصّرها واجمعها في كأس صغيرة بجانب السرير أو على مكتب، فقد تكون آخر أيام الباقة أجملها.',
					),
				),
			),
		),

		/* Products */
		array(
			'type'   => 'products',
			'title'  => array(
				'en' => 'Flowers that {last}',
				'fr' => 'Des fleurs qui {durent}',
				'ar' => 'زهور {تدوم}',
			),
			'lead'   => array(
				'en' => 'Satin and preserved roses for a gift that keeps, vase arrangements that arrive ready to set down, and palms for a new home.',
				'fr' => 'Roses en satin et éternelles pour un cadeau qui reste, compositions en vase prêtes à poser, et palmiers pour une nouvelle maison.',
				'ar' => 'ورود الساتان والورود المحفوظة لهدية تبقى، وتنسيقات في مزهريات تصل جاهزة للوضع، ونخيل لبيت جديد.',
			),
			'source' => array(
				'slugs' => array(
					'white-preserved-rose-box',
					'satin-blush-roses',
					'ruby-chocolate-heart',
					'scarlet-romance',
					'pure-serenity',
					'12-pink-roses-in-vase',
					'plante-kentia',
					'plante-de-palmier',
				),
			),
			'limit'  => 8,
			'layout' => 'grid',
		),

		/* FAQ */
		array(
			'type'  => 'faq',
			'title' => array(
				'en' => 'Care {questions}',
				'fr' => 'Vos {questions} d’entretien',
				'ar' => 'أسئلة {العناية}',
			),
			'lead'  => array(
				'en' => 'What clients ask us most often once the flowers have arrived.',
				'fr' => 'Ce que nos clients nous demandent le plus souvent une fois les fleurs arrivées.',
				'ar' => 'أكثر ما يسألنا عنه زبائننا بعد وصول الزهور.',
			),
			'items' => array(
				array(
					'q' => array(
						'en' => 'Should I put my flowers in the fridge at night?',
						'fr' => 'Faut-il mettre les fleurs au réfrigérateur la nuit ?',
						'ar' => 'هل أضع الزهور في الثلاجة ليلاً؟',
					),
					'a' => array(
						'en' => '<p>There is no need, and a home fridge full of fruit and vegetables does more harm than good: ripening fruit ages flowers. A cool room at night, away from heaters, does the same job.</p>',
						'fr' => '<p>Ce n’est pas nécessaire, et un réfrigérateur rempli de fruits et légumes fait plus de mal que de bien : les fruits qui mûrissent font vieillir les fleurs. Une pièce fraîche la nuit, loin du chauffage, suffit.</p>',
						'ar' => '<p>لا حاجة إلى ذلك، وثلاجة البيت المليئة بالفواكه والخضر تضرّ أكثر مما تنفع، فالفاكهة وهي تنضج تُذبل الزهور. وتكفي غرفة باردة ليلاً بعيداً عن المدافئ.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I add ice cubes to the vase in summer?',
						'fr' => 'Puis-je ajouter des glaçons dans le vase en été ?',
						'ar' => 'هل أضيف مكعبات الثلج إلى المزهرية في الصيف؟',
					),
					'a' => array(
						'en' => '<p>Better not. Very cold water slows down how much the stems drink. Use cool tap water, change it every day in summer, and keep the vase out of the sun.</p>',
						'fr' => '<p>Mieux vaut éviter. Une eau très froide ralentit l’absorption des tiges. Utilisez de l’eau du robinet fraîche, changez-la chaque jour en été et gardez le vase à l’ombre.</p>',
						'ar' => '<p>الأفضل ألا تفعل، فالماء شديد البرودة يُبطئ شرب السيقان. استعمل ماء الصنبور البارد، وغيّره كل يوم في الصيف، وأبعد المزهرية عن الشمس.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Lily pollen has stained a tablecloth. What do I do?',
						'fr' => 'Le pollen d’un lys a taché une nappe. Que faire ?',
						'ar' => 'لطّخ غبار طلع الزنبق مفرش الطاولة، فماذا أفعل؟',
					),
					'a' => array(
						'en' => '<p>Do not rub it and do not wet it, which sets the stain. Lift the pollen off with a piece of sticky tape, then let the fabric sit in daylight. Next time, remove the stamens as each lily opens.</p>',
						'fr' => '<p>Ne frottez pas et ne mouillez pas, cela fixe la tache. Enlevez le pollen avec un morceau de ruban adhésif, puis laissez le tissu à la lumière du jour. La prochaine fois, retirez les étamines à l’ouverture de chaque lys.</p>',
						'ar' => '<p>لا تفركه ولا تبلّله، فذلك يُثبّت البقعة. ارفع غبار الطلع بقطعة من الشريط اللاصق، ثم اترك القماش في ضوء النهار. وفي المرة القادمة، انزع الأسدية كلما تفتّحت زنبقة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Are lilies safe if I have a cat?',
						'fr' => 'Les lys sont-ils sans danger si j’ai un chat ?',
						'ar' => 'هل الزنابق آمنة إن كان لديّ قطّ؟',
					),
					'a' => array(
						'en' => '<p>No. Lilies are toxic to cats, including the pollen and the water in the vase. If the recipient has a cat, choose roses or a preserved rose box instead, and tell us when you order: we will leave lilies out.</p>',
						'fr' => '<p>Non. Les lys sont toxiques pour les chats, y compris le pollen et l’eau du vase. Si le destinataire a un chat, choisissez plutôt des roses ou une boîte de roses éternelles, et prévenez-nous à la commande : nous écarterons les lys.</p>',
						'ar' => '<p>لا. الزنابق سامّة للقطط، بما في ذلك غبار الطلع وماء المزهرية. إن كان لدى المستلم قطّ، فاختر الورود أو علبة ورود محفوظة، وأخبرنا عند الطلب لنستبعد الزنابق.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I water a preserved rose box, just a little?',
						'fr' => 'Puis-je arroser une boîte de roses éternelles, juste un peu ?',
						'ar' => 'هل يمكنني سقي علبة الورود المحفوظة، ولو قليلاً؟',
					),
					'a' => array(
						'en' => '<p>Please do not. Preserved roses have no living stem to drink with, and water spoils the treatment that keeps them soft. Keep them dry, out of the sun and out of steamy rooms.</p>',
						'fr' => '<p>Surtout pas. Les roses éternelles n’ont plus de tige vivante pour boire, et l’eau abîme le traitement qui les garde souples. Gardez-les au sec, à l’abri du soleil et des pièces humides.</p>',
						'ar' => '<p>رجاءً لا تفعل. فالورود المحفوظة لم تعد لها ساق حية تشرب بها، والماء يُفسد المعالجة التي تحفظ طراوتها. أبقها جافة، بعيداً عن الشمس والغرف الرطبة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'The recipient is away for a few days. Will the flowers wait?',
						'fr' => 'Le destinataire s’absente quelques jours. Les fleurs vont-elles attendre ?',
						'ar' => 'المستلم مسافر لبضعة أيام، فهل تنتظره الزهور؟',
					),
					'a' => array(
						'en' => '<p>Fresh flowers should not wait in their wrapping. Choose a delivery date when the recipient is home, or send satin or preserved roses, which need no water and keep for months.</p>',
						'fr' => '<p>Des fleurs fraîches ne doivent pas attendre dans leur emballage. Choisissez une date de livraison où le destinataire est là, ou offrez des roses en satin ou éternelles, qui se passent d’eau et durent des mois.</p>',
						'ar' => '<p>لا ينبغي أن تنتظر الزهور الطبيعية في غلافها. اختر تاريخ توصيل يكون فيه المستلم في البيت، أو أرسل ورود الساتان أو الورود المحفوظة، فهي لا تحتاج إلى ماء وتدوم شهوراً.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'My roses have not opened after two days. Is something wrong?',
						'fr' => 'Mes roses ne se sont pas ouvertes après deux jours. Est-ce normal ?',
						'ar' => 'لم تتفتح ورودي بعد يومين، فهل هناك خلل؟',
					),
					'a' => array(
						'en' => '<p>Not at all. We send roses just before they open fully, so that they last longer with you. In a cool room they can take two or three days to open; a slightly warmer room speeds them up.</p>',
						'fr' => '<p>Pas du tout. Nous livrons les roses juste avant leur pleine ouverture, pour qu’elles durent plus longtemps chez vous. Dans une pièce fraîche, elles peuvent mettre deux ou trois jours à s’ouvrir ; une pièce un peu plus chaude les accélère.</p>',
						'ar' => '<p>إطلاقاً. نرسل الورود قبيل تفتّحها الكامل لتدوم عندك أطول. وفي غرفة باردة قد تحتاج يومين أو ثلاثة لتتفتح، والغرفة الأدفأ قليلاً تُسرّع ذلك.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Something did not look right when the flowers arrived.',
						'fr' => 'Quelque chose n’allait pas à l’arrivée des fleurs.',
						'ar' => 'لم يكن شيء ما على ما يرام عند وصول الزهور.',
					),
					'a' => array(
						'en' => '<p>Send us a photo within 24 hours of delivery, with your order number. If the flowers are damaged, wilted or clearly different from what you ordered, we replace them or refund you. The details are in our Refund &amp; replacement policy.</p>',
						'fr' => '<p>Envoyez-nous une photo dans les 24 heures suivant la livraison, avec votre numéro de commande. Si les fleurs sont abîmées, fanées ou nettement différentes de votre commande, nous les remplaçons ou vous remboursons. Tous les détails sont dans notre politique de remboursement et de remplacement.</p>',
						'ar' => '<p>أرسل لنا صورة خلال 24 ساعة من التوصيل مع رقم طلبك. إن كانت الزهور متضررة أو ذابلة أو مختلفة بوضوح عمّا طلبت، نستبدلها أو نردّ لك المبلغ. والتفاصيل في سياسة الاسترداد والاستبدال.</p>',
					),
				),
			),
		),

		/* CTA */
		array(
			'type'  => 'cta',
			'tone'  => 'moss',
			'title' => array(
				'en' => 'A question about your {flowers}?',
				'fr' => 'Une question sur vos {fleurs} ?',
				'ar' => 'سؤال عن {زهورك}؟',
			),
			'body'  => array(
				'en' => '<p>Send us a photo of the bouquet, the box or the plant on WhatsApp[yf_store_if field="whatsapp"] at [yf_store field="whatsapp" link="1"][/yf_store_if]. A florist looks at it and tells you what to do, every day from 10:00 to 21:00.</p>',
				'fr' => '<p>Envoyez-nous une photo du bouquet, de la boîte ou de la plante sur WhatsApp[yf_store_if field="whatsapp"] au [yf_store field="whatsapp" link="1"][/yf_store_if]. Un fleuriste la regarde et vous dit quoi faire, tous les jours de 10 h à 21 h.</p>',
				'ar' => '<p>أرسل لنا صورة الباقة أو العلبة أو النبتة على واتساب[yf_store_if field="whatsapp"] على [yf_store field="whatsapp" link="1"][/yf_store_if]، فيطّلع عليها بائع زهور ويخبرك بما تفعله، كل يوم من 10:00 إلى 21:00.</p>',
			),
			'cta'   => array(
				array(
					'label' => array(
						'en' => 'Write on WhatsApp',
						'fr' => 'Écrire sur WhatsApp',
						'ar' => 'راسلنا على واتساب',
					),
					'link'  => 'wa',
				),
				array(
					'label' => array(
						'en' => 'What each flower means',
						'fr' => 'Ce que dit chaque fleur',
						'ar' => 'ماذا تعني كل زهرة',
					),
					'link'  => 'page:flower-meanings',
				),
			),
			'image' => 'product:pure-serenity',
		),
	),
);
