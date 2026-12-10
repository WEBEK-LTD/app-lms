<?php
/**
 * Majorelle demo page: Valentine's Day (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'valentines-day',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Valentine’s Day',
		'fr' => 'Saint-Valentin',
		'ar' => 'عيد الحب',
	),
	'slug'     => array(
		'en' => 'valentines-day-flowers',
		'fr' => 'fleurs-saint-valentin',
		'ar' => 'زهور-عيد-الحب',
	),
	'excerpt'  => array(
		'en' => 'Red roses, heart boxes and chocolates for 14 February, hand-delivered across Marrakech. Order a few days ahead: slots fill up and close when they are full.',
		'fr' => 'Roses rouges, cœurs de roses et chocolats pour le 14 février, livrés en main propre dans tout Marrakech. Commandez quelques jours avant : les créneaux se remplissent puis ferment.',
		'ar' => 'ورود حمراء وعلب قلوب وشوكولاتة ليوم 14 فبراير، تُسلَّم يداً بيد في كل أنحاء مراكش. اطلب قبل بضعة أيام: المواعيد تمتلئ ثم تُغلق.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Valentine’s Day roses delivered in Marrakech',
			'fr' => 'Roses de Saint-Valentin livrées à Marrakech',
			'ar' => 'ورود عيد الحب مع التوصيل في مراكش',
		),
		'desc'  => array(
			'en' => 'Red roses, heart boxes and roses with chocolate for 14 February, hand-delivered in Marrakech. Prices in MAD, card written by hand, order a few days ahead.',
			'fr' => 'Roses rouges, cœurs de roses et chocolats pour le 14 février, livrés à Marrakech. Prix en MAD, carte écrite à la main : commandez quelques jours avant.',
			'ar' => 'ورود حمراء وعلب قلوب وورود مع الشوكولاتة ليوم 14 فبراير، تُوصَل في مراكش. الأسعار بالدرهم، والبطاقة بخط اليد، فاطلب قبل أيام.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'full',
			'tone'    => 'ink',
			'eyebrow' => array( 'en' => 'Occasions — 14 February', 'fr' => 'Occasions — 14 février', 'ar' => 'المناسبات — 14 فبراير' ),
			'title'   => array(
				'en' => 'Fourteen February, {red} roses',
				'fr' => 'Le 14 février, des roses {rouges}',
				'ar' => 'الرابع عشر من فبراير، وورود {حمراء}',
			),
			'lead'    => array(
				'en' => 'The busiest day of the florist’s year, and the one where timing matters most. Choose now, write the card, book your slot: we bring the roses to the door on the day.',
				'fr' => 'Le jour le plus chargé de l’année pour un fleuriste, et celui où le moment compte le plus. Choisissez maintenant, écrivez la carte, réservez votre créneau : nous portons les roses à la porte le jour J.',
				'ar' => 'أكثر أيام السنة ازدحاماً عند بائع الورد، واليوم الذي يهمّ فيه التوقيت أكثر من أي يوم. اختر الآن، واكتب البطاقة، واحجز موعدك: نحمل الورود إلى الباب في يومها.',
			),
			'image'   => 'product:luxury-heart-box',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Choose your roses', 'fr' => 'Choisir vos roses', 'ar' => 'اختر ورودك' ), 'link' => 'cat:romanticgifts' ),
				array( 'label' => array( 'en' => 'Ask us on WhatsApp', 'fr' => 'Nous écrire sur WhatsApp', 'ar' => 'راسلنا على واتساب' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — The day', 'fr' => 'N° 01 — Le jour J', 'ar' => 'رقم 01 — اليوم' ),
			'title'   => array(
				'en' => 'One day, {every} rose in the city',
				'fr' => 'Un seul jour, {toutes} les roses de la ville',
				'ar' => 'يوم واحد، و{كل} ورود المدينة',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>On 14 February, the whole city wants red roses at the same moment. Florists everywhere work from dawn, roads in Guéliz and Hivernage slow down by late afternoon, and the evening slots go first. The roses are the same as any other day; what changes is everything around them.</p>
<p>So the best advice we can give is simple: <strong>order a few days ahead</strong>. On Valentine’s Day our delivery slots change, a small supplement applies (shown at checkout before you pay), and we close orders for the date once it is full. If you book early, you choose the slot; if you wait, the slot chooses you.</p>
<p>Then choose the gesture. A <strong>single red rose with Ferrero Rocher</strong> is discreet and sure of itself. <strong>Twelve deep red roses</strong>, wrapped and tied, is the classic. <strong>Heart Box “Passion”</strong> sets 15 red roses beside 16 Ferrero Rocher; the <strong>Luxury Heart Box</strong> does the same in a black heart tied with red satin. For a grand gesture, the <strong>I Love You Box</strong> holds thirty roses, and the <strong>Trio Luxury Box</strong> up to a hundred and twenty in the colours you choose.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Le 14 février, toute la ville veut des roses rouges au même moment. Les fleuristes travaillent dès l’aube, la circulation ralentit à Guéliz et à l’Hivernage en fin d’après-midi, et les créneaux du soir partent les premiers. Les roses sont les mêmes que n’importe quel autre jour ; c’est tout le reste qui change.</p>
<p>Notre meilleur conseil est donc simple : <strong>commandez quelques jours à l’avance</strong>. À la Saint-Valentin, nos créneaux de livraison changent, un petit supplément s’applique (affiché au paiement, avant de payer), et nous fermons les commandes pour la date quand elle est complète. Si vous réservez tôt, vous choisissez le créneau ; si vous attendez, c’est le créneau qui vous choisit.</p>
<p>Choisissez ensuite le geste. Une <strong>rose rouge seule avec Ferrero Rocher</strong>, c’est discret et sûr de soi. <strong>Douze roses rouge profond</strong>, emballées et nouées, c’est le classique. Le <strong>Heart Box « Passion »</strong> place 15 roses rouges à côté de 16 Ferrero Rocher ; la <strong>Luxury Heart Box</strong> fait de même dans un cœur noir noué de satin rouge. Pour un grand geste, la <strong>boîte I Love You</strong> réunit trente roses, et la <strong>Trio Luxury Box</strong> jusqu’à cent vingt, dans les couleurs de votre choix.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>في 14 فبراير، تريد المدينة كلها الورد الأحمر في اللحظة نفسها. يعمل بائعو الورد منذ الفجر، وتبطؤ حركة السير في جليز والحي الشتوي مع آخر العصر، وتنفد مواعيد المساء أولاً. الورد هو نفسه كأي يوم آخر، أما كل ما حوله فيتغير.</p>
<p>لذلك فنصيحتنا بسيطة: <strong>اطلب قبل بضعة أيام</strong>. في عيد الحب تتغير مواعيد التوصيل لدينا، ويُضاف مبلغ بسيط يظهر عند الدفع قبل أن تؤدي، ونغلق الطلبات لذلك التاريخ حين يكتمل. إن حجزت مبكراً اخترت أنت الموعد، وإن تأخرت اختارك الموعد.</p>
<p>ثم اختر اللفتة. <strong>وردة حمراء واحدة مع Ferrero Rocher</strong> هادئة وواثقة. و<strong>اثنتا عشرة وردة حمراء داكنة</strong> ملفوفة ومربوطة هي الكلاسيكية. و<strong>Heart Box «Passion»</strong> يضع 15 وردة حمراء بجانب 16 حبة Ferrero Rocher، و<strong>Luxury Heart Box</strong> يفعل الشيء نفسه في قلب أسود مربوط بساتان أحمر. ولّفتة كبيرة، تضم <strong>علبة I Love You</strong> ثلاثين وردة، و<strong>Trio Luxury Box</strong> حتى مئة وعشرين بالألوان التي تختارها.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'gifts',
			'eyebrow' => array( 'en' => 'No. 02 — For the 14th', 'fr' => 'N° 02 — Pour le 14', 'ar' => 'رقم 02 — ليوم 14' ),
			'title'   => array(
				'en' => 'Our Valentine’s {favourites}',
				'fr' => 'Nos {préférés} de la Saint-Valentin',
				'ar' => '{مفضّلاتنا} لعيد الحب',
			),
			'lead'    => array(
				'en' => 'Red roses in every quantity, heart boxes with Ferrero or Raffaello, and roses with a bear.',
				'fr' => 'Des roses rouges en toutes quantités, des cœurs avec Ferrero ou Raffaello, et des roses avec un ourson.',
				'ar' => 'ورود حمراء بكل الكميات، وعلب قلوب مع Ferrero أو Raffaello، وورود مع دبدوب.',
			),
			'source'  => array(
				'slugs' => array(
					'heart-box-passion',
					'luxury-heart-box',
					'red-roses-raffaello-chocolate-heart-box',
					'valentine-elegance-in-red-roses-teddy',
					'24-red-roses-bouquet-with-black-wrapping',
					'single-rose-with-ferrero-elegant-sweet',
					'i-love-you-box-fresh-roses',
					'i-love-you-trio-luxury-box',
				),
			),
			'limit'   => 8,
			'layout'  => 'grid',
		),

		array(
			'type'    => 'table',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 03 — By budget', 'fr' => 'N° 03 — Selon le budget', 'ar' => 'رقم 03 — حسب الميزانية' ),
			'title'   => array(
				'en' => 'Red roses at {every} price',
				'fr' => 'Des roses rouges à {tous} les prix',
				'ar' => 'ورود حمراء {بكل} الأسعار',
			),
			'lead'    => array(
				'en' => 'A few of our red-rose gifts, from the simplest to the grandest. Prices in MAD, taxes included.',
				'fr' => 'Quelques-uns de nos cadeaux en roses rouges, du plus simple au plus grand. Prix en MAD, taxes comprises.',
				'ar' => 'بعض هدايانا من الورود الحمراء، من الأبسط إلى الأفخم. الأسعار بالدرهم وتشمل الضرائب.',
			),
			'head'    => array(
				array( 'en' => 'Gift', 'fr' => 'Cadeau', 'ar' => 'الهدية' ),
				array( 'en' => 'What is inside', 'fr' => 'Ce qu’il contient', 'ar' => 'ما بداخلها' ),
				array( 'en' => 'Price', 'fr' => 'Prix', 'ar' => 'السعر' ),
			),
			'rows'    => array(
				array(
					array( 'en' => '12-Stem Deep Red Roses', 'fr' => '12 roses rouge profond', 'ar' => '12 وردة حمراء داكنة' ),
					array( 'en' => '12 deep red roses, wrapped and tied', 'fr' => '12 roses rouge profond, emballées et nouées', 'ar' => '12 وردة حمراء داكنة، ملفوفة ومربوطة' ),
					array( 'en' => '299 MAD', 'fr' => '299 MAD', 'ar' => '299 MAD' ),
				),
				array(
					array( 'en' => 'Single Rose with Ferrero', 'fr' => 'Rose seule avec Ferrero', 'ar' => 'وردة واحدة مع Ferrero' ),
					array( 'en' => 'One red rose with Ferrero Rocher', 'fr' => 'Une rose rouge et des Ferrero Rocher', 'ar' => 'وردة حمراء واحدة مع Ferrero Rocher' ),
					array( 'en' => '349 MAD', 'fr' => '349 MAD', 'ar' => '349 MAD' ),
				),
				array(
					array( 'en' => '24 Red Roses, black wrapping', 'fr' => '24 roses rouges, papier noir', 'ar' => '24 وردة حمراء بورق أسود' ),
					array( 'en' => '24 red roses in black paper', 'fr' => '24 roses rouges dans un papier noir', 'ar' => '24 وردة حمراء في ورق أسود' ),
					array( 'en' => '499 MAD', 'fr' => '499 MAD', 'ar' => '499 MAD' ),
				),
				array(
					array( 'en' => 'Valentine Elegance', 'fr' => 'Valentine Elegance', 'ar' => 'Valentine Elegance' ),
					array( 'en' => '15 red roses, 16 Ferrero Rocher, a teddy bear', 'fr' => '15 roses rouges, 16 Ferrero Rocher, un ourson', 'ar' => '15 وردة حمراء و16 حبة Ferrero Rocher ودبدوب' ),
					array( 'en' => '559 MAD', 'fr' => '559 MAD', 'ar' => '559 MAD' ),
				),
				array(
					array( 'en' => 'Heart Box “Passion”', 'fr' => 'Heart Box « Passion »', 'ar' => 'Heart Box «Passion»' ),
					array( 'en' => '15 red roses and 16 Ferrero Rocher in a heart box', 'fr' => '15 roses rouges et 16 Ferrero Rocher dans un cœur', 'ar' => '15 وردة حمراء و16 حبة Ferrero Rocher في علبة قلب' ),
					array( 'en' => '799 MAD', 'fr' => '799 MAD', 'ar' => '799 MAD' ),
				),
				array(
					array( 'en' => 'Luxury Heart Box', 'fr' => 'Luxury Heart Box', 'ar' => 'Luxury Heart Box' ),
					array( 'en' => 'Black heart, half red roses, half Ferrero Rocher', 'fr' => 'Cœur noir, moitié roses rouges, moitié Ferrero Rocher', 'ar' => 'قلب أسود، نصفه ورود حمراء ونصفه Ferrero Rocher' ),
					array( 'en' => '899 MAD', 'fr' => '899 MAD', 'ar' => '899 MAD' ),
				),
				array(
					array( 'en' => 'I Love You Trio Luxury Box', 'fr' => 'I Love You Trio Luxury Box', 'ar' => 'I Love You Trio Luxury Box' ),
					array( 'en' => 'Roses in the colours you choose; pictured, the 120-stem size', 'fr' => 'Roses aux couleurs de votre choix ; en photo, la taille 120 tiges', 'ar' => 'ورود بالألوان التي تختارها؛ وفي الصورة حجم 120 ساقاً' ),
					array( 'en' => '2,199 MAD', 'fr' => '2 199 MAD', 'ar' => '2199 MAD' ),
				),
			),
			'note'    => array(
				'en' => 'Catalogue prices. On 14 February a small delivery supplement applies, shown at checkout.',
				'fr' => 'Prix du catalogue. Le 14 février, un petit supplément de livraison s’applique, affiché au paiement.',
				'ar' => 'أسعار الكتالوج. ويوم 14 فبراير يُضاف مبلغ بسيط على التوصيل، يظهر عند الدفع.',
			),
		),

		array(
			'type'    => 'prose',
			'id'      => 'card',
			'tone'    => 'blush',
			'eyebrow' => array( 'en' => 'No. 04 — The card', 'fr' => 'N° 04 — La carte', 'ar' => 'رقم 04 — البطاقة' ),
			'title'   => array(
				'en' => 'Your words, {our} ink',
				'fr' => 'Vos mots, {notre} encre',
				'ar' => 'كلماتك، و{حبرنا}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>On Valentine’s Day, the roses look like everyone else’s. The card is what makes them yours. We copy it by hand, in ink, exactly as you write it.</p>
<ul>
<li>Be my Valentine. Again. Every year.</li>
<li>Of all the roses in Marrakech today, these are the only ones that matter.</li>
<li>Still you. Always you.</li>
<li>Our first Valentine’s Day. Many more, I hope.</li>
<li>Dinner is booked. Wear the red dress.</li>
<li>I’m terrible at saying it, so the roses will: I love you.</li>
<li>From the one who still can’t believe his luck.</li>
<li>Guess who. (You know who.)</li>
</ul>
HTML
				,
				'fr' => <<<'HTML'
<p>À la Saint-Valentin, les roses ressemblent à celles de tout le monde. C’est la carte qui les rend vôtres. Nous la recopions à la main, à l’encre, telle que vous l’écrivez.</p>
<ul>
<li>Veux-tu être ma Valentine ? Encore. Chaque année.</li>
<li>De toutes les roses de Marrakech aujourd’hui, ce sont les seules qui comptent.</li>
<li>Toujours toi.</li>
<li>Notre première Saint-Valentin. La première d’une longue série, j’espère.</li>
<li>La table est réservée. Mets la robe rouge.</li>
<li>Je ne sais pas le dire, alors les roses le diront : je t’aime.</li>
<li>De celui qui n’en revient toujours pas de sa chance.</li>
<li>Devine qui. (Tu sais très bien qui.)</li>
</ul>
HTML
				,
				'ar' => <<<'HTML'
<p>في عيد الحب، تشبه الورود ورود الجميع، والبطاقة هي ما يجعلها لك وحدك. ننسخها نحن باليد وبالحبر كما كتبتها تماماً.</p>
<ul>
<li>كل عام وأنتِ حبيبتي.</li>
<li>من بين كل ورود مراكش اليوم، هذه وحدها تعنيني.</li>
<li>أنتِ، دائماً أنتِ.</li>
<li>أول عيد حب لنا، وعقبال العمر كله.</li>
<li>الطاولة محجوزة، والبسي الفستان الأحمر.</li>
<li>لا أجيد قولها، فليقلها الورد: أحبكِ.</li>
<li>من الذي ما زال لا يصدّق حظّه بكِ.</li>
<li>خمّني من أنا… وأنتِ تعرفين.</li>
</ul>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'flip'    => true,
			'eyebrow' => array( 'en' => 'No. 05 — Not only roses', 'fr' => 'N° 05 — Pas seulement des roses', 'ar' => 'رقم 05 — ليس الورد وحده' ),
			'title'   => array(
				'en' => 'Half roses, half {chocolate}',
				'fr' => 'Moitié roses, moitié {chocolat}',
				'ar' => 'نصفه ورد، ونصفه {شوكولاتة}',
			),
			'body'    => array(
				'en' => '<p>Our heart boxes are made for this day. The <strong>Raffaello Chocolate Heart Box</strong> (799 MAD) is a red heart in two halves: red roses packed tight on one side, Ferrero Raffaello coconut chocolates on the other. The <strong>Luxury Heart Box</strong> (899 MAD) does it in black and gold with Ferrero Rocher. Satin-rose hearts, <strong>Ruby Chocolate Heart</strong> and <strong>Scarlet Romance</strong>, keep their colour long after the day itself.</p><p>Fresh roses in a box need only a little water poured into the foam every other day.</p>',
				'fr' => '<p>Nos cœurs sont faits pour ce jour-là. Le <strong>Raffaello Chocolate Heart Box</strong> (799 MAD) est un cœur rouge en deux moitiés : roses rouges serrées d’un côté, Raffaello à la noix de coco de l’autre. La <strong>Luxury Heart Box</strong> (899 MAD) joue la même partition en noir et or, avec des Ferrero Rocher. Les cœurs en roses de satin, <strong>Ruby Chocolate Heart</strong> et <strong>Scarlet Romance</strong>, gardent leur couleur bien après le jour J.</p><p>Les roses fraîches en boîte ne demandent qu’un peu d’eau versée dans la mousse un jour sur deux.</p>',
				'ar' => '<p>علب القلوب لدينا صُنعت لهذا اليوم. <strong>Raffaello Chocolate Heart Box</strong> (799 MAD) قلب أحمر بنصفين: ورود حمراء متراصّة في جهة، وشوكولاتة Raffaello بجوز الهند في الجهة الأخرى. و<strong>Luxury Heart Box</strong> (899 MAD) يفعل ذلك بالأسود والذهبي مع Ferrero Rocher. أما قلوب ورود الساتان، <strong>Ruby Chocolate Heart</strong> و<strong>Scarlet Romance</strong>، فتحتفظ بلونها بعد العيد بزمن طويل.</p><p>والورود الطبيعية في العلب لا تحتاج إلا إلى قليل من الماء يُصبّ في الإسفنج كل يومين.</p>',
			),
			'image'   => 'product:red-roses-raffaello-chocolate-heart-box',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See the heart boxes', 'fr' => 'Voir les cœurs', 'ar' => 'شاهد علب القلوب' ), 'link' => 'cat:box-flowers' ),
			),
		),

		array(
			'type'    => 'steps',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 06 — How it works', 'fr' => 'N° 06 — Comment ça marche', 'ar' => 'رقم 06 — كيف يتم ذلك' ),
			'title'   => array(
				'en' => 'Four steps to the {door}',
				'fr' => 'Quatre étapes jusqu’à la {porte}',
				'ar' => 'أربع خطوات حتى {الباب}',
			),
			'lead'    => array(
				'en' => 'The earlier the first step, the easier the last.',
				'fr' => 'Plus la première étape est tôt, plus la dernière est simple.',
				'ar' => 'كلما بكّرت في الخطوة الأولى، سهلت الأخيرة.',
			),
			'items'   => array(
				array(
					'icon'  => 'local_florist',
					'title' => array( 'en' => 'Choose', 'fr' => 'Choisir', 'ar' => 'اختر' ),
					'body'  => array( 'en' => 'Roses, a heart box, roses with a bear. If a shade runs short, we keep the colour and the value.', 'fr' => 'Des roses, un cœur, des roses avec un ourson. Si une nuance manque, nous gardons la couleur et la valeur.', 'ar' => 'ورود، أو علبة قلب، أو ورود مع دبدوب. وإن نقصت درجة لون، نحافظ على اللون وعلى القيمة.' ),
				),
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Book the slot', 'fr' => 'Réserver le créneau', 'ar' => 'احجز الموعد' ),
					'body'  => array( 'en' => 'Pick 14 February at checkout. Evening slots fill first.', 'fr' => 'Choisissez le 14 février au paiement. Les créneaux du soir partent en premier.', 'ar' => 'اختر 14 فبراير عند الدفع، فمواعيد المساء تمتلئ أولاً.' ),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'Write the card', 'fr' => 'Écrire la carte', 'ar' => 'اكتب البطاقة' ),
					'body'  => array( 'en' => 'Signed, initialled or anonymous. We copy it by hand.', 'fr' => 'Signée, paraphée ou anonyme. Nous la recopions à la main.', 'ar' => 'موقّعة، أو بالحرف الأول، أو مجهولة. وننسخها نحن باليد.' ),
				),
				array(
					'icon'  => 'volunteer_activism',
					'title' => array( 'en' => 'We deliver', 'fr' => 'Nous livrons', 'ar' => 'نوصل' ),
					'body'  => array( 'en' => 'By hand, after a call. You get an email once it is delivered.', 'fr' => 'En main propre, après un appel. Vous recevez un e-mail une fois livré.', 'ar' => 'يداً بيد بعد اتصال، وتصلك رسالة بالبريد الإلكتروني بعد التسليم.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 07 — Questions', 'fr' => 'N° 07 — Questions', 'ar' => 'رقم 07 — أسئلة' ),
			'title'   => array(
				'en' => 'Valentine’s {questions}',
				'fr' => 'Vos {questions} de Saint-Valentin',
				'ar' => '{أسئلة} عن عيد الحب',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Can I still order on 14 February?', 'fr' => 'Puis-je encore commander le 14 février ?', 'ar' => 'هل يمكنني الطلب يوم 14 فبراير نفسه؟' ),
					'a' => array(
						'en' => 'Before 15:00, if the date is not yet full. We close orders for the day when every slot is taken, so it is safer to order a few days before.',
						'fr' => 'Avant 15 h, si la date n’est pas encore complète. Nous fermons les commandes du jour quand tous les créneaux sont pris : mieux vaut commander quelques jours avant.',
						'ar' => 'قبل 15:00، إن لم يكتمل التاريخ بعد. نغلق طلبات اليوم حين تُحجز كل المواعيد، لذا فالأضمن أن تطلب قبل بضعة أيام.',
					),
				),
				array(
					'q' => array( 'en' => 'Is there a supplement on Valentine’s Day?', 'fr' => 'Y a-t-il un supplément à la Saint-Valentin ?', 'ar' => 'هل هناك رسوم إضافية في عيد الحب؟' ),
					'a' => array(
						'en' => 'Yes, a small delivery supplement, shown at checkout before you pay. The slots are also different on that day.',
						'fr' => 'Oui, un petit supplément de livraison, affiché au paiement avant de payer. Les créneaux sont aussi différents ce jour-là.',
						'ar' => 'نعم، مبلغ بسيط على التوصيل يظهر عند الدفع قبل أن تؤدي. وتختلف المواعيد أيضاً في ذلك اليوم.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I choose an exact time?', 'fr' => 'Puis-je choisir une heure précise ?', 'ar' => 'هل يمكنني اختيار ساعة محددة؟' ),
					'a' => array(
						'en' => 'You choose a slot, not a minute. On the busiest day of the year, a narrow time cannot be promised; our driver calls before arriving.',
						'fr' => 'Vous choisissez un créneau, pas une minute. Le jour le plus chargé de l’année, une heure précise ne peut être promise ; notre livreur appelle avant d’arriver.',
						'ar' => 'تختار موعداً لا دقيقة بعينها. وفي أكثر أيام السنة ازدحاماً لا يمكن الوعد بوقت دقيق؛ ويتصل سائقنا قبل الوصول.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I send roses to a restaurant for dinner?', 'fr' => 'Puis-je faire livrer des roses au restaurant pour le dîner ?', 'ar' => 'هل يمكنني إرسال الورود إلى مطعم للعشاء؟' ),
					'a' => array(
						'en' => 'Yes. Give the restaurant’s name, the name on the booking and a phone number, and choose a slot before your table time.',
						'fr' => 'Oui. Indiquez le nom du restaurant, le nom de la réservation et un numéro de téléphone, et choisissez un créneau avant l’heure de votre table.',
						'ar' => 'نعم. أعطنا اسم المطعم والاسم المسجّل في الحجز ورقم هاتف، واختر موعداً يسبق موعد طاولتك.',
					),
				),
				array(
					'q' => array( 'en' => 'Can the gift stay anonymous?', 'fr' => 'Le cadeau peut-il rester anonyme ?', 'ar' => 'هل يمكن أن تبقى الهدية مجهولة المصدر؟' ),
					'a' => array(
						'en' => 'Yes. Leave the signature empty and we never reveal the sender.',
						'fr' => 'Oui. Laissez la signature vide : nous ne révélons jamais l’expéditeur.',
						'ar' => 'نعم. اترك التوقيع فارغاً، ولا نكشف اسم المرسل أبداً.',
					),
				),
				array(
					'q' => array( 'en' => 'Do you deliver outside Marrakech on Valentine’s Day?', 'fr' => 'Livrez-vous hors de Marrakech pour la Saint-Valentin ?', 'ar' => 'هل توصلون خارج مراكش في عيد الحب؟' ),
					'a' => array(
						'en' => 'Courier delivery reaches Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira the next day, during the day and without a slot. Order so that it arrives on the 14th.',
						'fr' => 'Par transporteur, nous livrons le lendemain à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira, en journée et sans créneau. Commandez pour une arrivée le 14.',
						'ar' => 'يصل التوصيل عبر شركة النقل إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة في اليوم التالي، خلال النهار ودون موعد محدد. فاطلب بحيث تصل يوم 14.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'blush',
			'title'   => array(
				'en' => 'Book the 14th {now}',
				'fr' => 'Réservez le 14 {dès maintenant}',
				'ar' => 'احجز يوم 14 {الآن}',
			),
			'body'    => array(
				'en' => 'Choose your roses, pick 14 February at checkout and write the card. We take care of the rest.',
				'fr' => 'Choisissez vos roses, sélectionnez le 14 février au paiement et écrivez la carte. Nous nous occupons du reste.',
				'ar' => 'اختر ورودك، وحدّد 14 فبراير عند الدفع، واكتب البطاقة. ونحن نتكفّل بالباقي.',
			),
			'image'   => 'product:24-red-roses-bouquet-with-black-wrapping',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Romantic gifts', 'fr' => 'Cadeaux romantiques', 'ar' => 'هدايا رومانسية' ), 'link' => 'cat:romanticgifts' ),
				array( 'label' => array( 'en' => 'Love & romance', 'fr' => 'Amour & romantisme', 'ar' => 'حب ورومانسية' ), 'link' => 'page:love' ),
			),
		),
	),
);
