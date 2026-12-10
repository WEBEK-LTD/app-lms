<?php
/**
 * Majorelle demo page: Mother's Day (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'mothers-day',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Mother’s Day flowers',
		'fr' => 'Fleurs pour la fête des Mères',
		'ar' => 'زهور عيد الأم',
	),
	'slug'     => array(
		'en' => 'mothers-day-flowers',
		'fr' => 'fleurs-fete-des-meres',
		'ar' => 'زهور-عيد-الأم',
	),
	'excerpt'  => array(
		'en' => 'Pink and white roses, lilies in a ginger jar, a perfume she would never buy herself: Mother’s Day gifts delivered by hand in Marrakech, on the date your family keeps.',
		'fr' => 'Des roses roses et blanches, des lys dans un pot à gingembre, un parfum qu’elle ne s’offrirait jamais : des cadeaux de fête des Mères livrés à Marrakech, à la date que votre famille fête.',
		'ar' => 'ورود وردية وبيضاء، وزنابق في جرّة خزفية، وعطر لن تشتريه لنفسها أبداً: هدايا عيد الأم تُسلَّم يداً بيد في مراكش، في التاريخ الذي تحتفل به عائلتك.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Mother’s Day flowers delivered in Marrakech',
			'fr' => 'Fleurs de fête des Mères livrées à Marrakech',
			'ar' => 'زهور عيد الأم مع التوصيل في مراكش',
		),
		'desc'  => array(
			'en' => 'Pink roses, lilies, satin roses and perfume for Mother’s Day, hand-delivered in Marrakech on 21 March or the May date you keep, with a card in ink.',
			'fr' => 'Roses roses, lys, roses en satin et parfums pour la fête des Mères, livrés à Marrakech le 21 mars ou à la date de mai que vous fêtez, carte à l’encre.',
			'ar' => 'ورود وردية وزنابق وورود ساتان وعطور لعيد الأم، تُوصَل في مراكش يوم 21 مارس أو في تاريخ مايو الذي تحتفلون به، مع بطاقة بالحبر.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'stage',
			'tone'    => 'blush',
			'eyebrow' => array( 'en' => 'Occasions — Mother’s Day', 'fr' => 'Occasions — Fête des Mères', 'ar' => 'المناسبات — عيد الأم' ),
			'title'   => array(
				'en' => 'For the one who {taught} you everything',
				'fr' => 'Pour celle qui vous a tout {appris}',
				'ar' => 'إلى من {علّمتك} كل شيء',
			),
			'lead'    => array(
				'en' => 'Soft pink roses, white lilies, a perfume she would never buy for herself. Delivered by hand to her door in Marrakech, with a card in your words and our ink.',
				'fr' => 'Des roses rose tendre, des lys blancs, un parfum qu’elle ne s’offrirait jamais. Livrés en main propre à sa porte à Marrakech, avec une carte écrite de vos mots, de notre encre.',
				'ar' => 'ورود وردية ناعمة، وزنابق بيضاء، وعطر لن تشتريه لنفسها أبداً. تصل يداً بيد إلى بابها في مراكش، مع بطاقة بكلماتك وبحبرنا.',
			),
			'image'   => 'product:white-and-pink-roses-box',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See Mother’s Day gifts', 'fr' => 'Voir les cadeaux', 'ar' => 'شاهد هدايا عيد الأم' ), 'link' => 'product:white-and-pink-roses-box' ),
				array( 'label' => array( 'en' => 'Ask us on WhatsApp', 'fr' => 'Nous écrire sur WhatsApp', 'ar' => 'راسلنا على واتساب' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — For her', 'fr' => 'N° 01 — Pour elle', 'ar' => 'رقم 01 — لها' ),
			'title'   => array(
				'en' => 'Flowers that {look} like her',
				'fr' => 'Des fleurs qui lui {ressemblent}',
				'ar' => 'زهور {تشبهها}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Every year, the same question: what do you give the person who never asks for anything? Flowers are the easy answer, and still the right one, as long as they look like her rather than like every other Mother’s Day bouquet on the road that morning.</p>
<p>If she keeps a tidy house and a vase on the hall table, send <strong>Serenity and Bliss</strong>: pink and white roses with lilies in a ginger jar, which stays once the flowers are gone. If she loves abundance, <strong>Cherish Dearly</strong> gathers 35 pink roses in full bloom. The <strong>White and Pink Roses Box</strong> says love and respect in one gesture, white for purity, pink for admiration. If she lives far from the family, or simply forgets to change the water, <strong>Satin Blush Roses</strong> keep their colour for months.</p>
<p>And for the mother who already has a garden, think of what she would not buy herself. Our perfume shelf holds a few great names: <strong>L’Interdit</strong> by Givenchy, with its white flowers and mimosa, or <strong>Divine</strong> by Jean Paul Gaultier, with lily and frangipani. A bottle beside a bouquet, and the card on top.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Chaque année, la même question : qu’offrir à celle qui ne demande jamais rien ? Les fleurs sont la réponse facile, et pourtant la bonne, pourvu qu’elles lui ressemblent, et non à tous les bouquets de fête des Mères qui circulent ce matin-là.</p>
<p>Si sa maison est bien tenue et qu’un vase attend sur la console de l’entrée, envoyez <strong>Serenity and Bliss</strong> : roses roses et blanches et lys dans un pot à gingembre, qui reste une fois les fleurs fanées. Si elle aime l’abondance, <strong>Cherish Dearly</strong> réunit 35 roses roses bien épanouies. La <strong>boîte de roses blanches et roses</strong> dit l’amour et le respect d’un même geste : le blanc pour la pureté, le rose pour l’admiration. Si elle vit loin de la famille, ou oublie tout simplement de changer l’eau, les <strong>Satin Blush Roses</strong> gardent leur couleur des mois durant.</p>
<p>Et pour la maman qui a déjà un jardin, pensez à ce qu’elle ne s’achèterait pas. Notre étagère de parfums réunit quelques grands noms : <strong>L’Interdit</strong> de Givenchy, ses fleurs blanches et son mimosa, ou <strong>Divine</strong> de Jean Paul Gaultier, au lys et au frangipanier. Un flacon à côté d’un bouquet, et la carte par-dessus.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>كل عام السؤال نفسه: ماذا نهدي لمن لا تطلب شيئاً أبداً؟ الزهور هي الجواب السهل، وتبقى الجواب الصحيح، بشرط أن تشبهها هي، لا أن تشبه كل باقات عيد الأم التي تجوب الطرقات ذلك الصباح.</p>
<p>إن كان بيتها مرتباً وفي مدخله طاولة تنتظر مزهرية، فأرسل <strong>Serenity and Bliss</strong>: ورود وردية وبيضاء مع زنابق في جرّة خزفية تبقى بعد ذبول الزهور. وإن كانت تحب الوفرة، فـ<strong>Cherish Dearly</strong> تجمع 35 وردة وردية متفتحة. و<strong>علبة الورود البيضاء والوردية</strong> تقول الحب والاحترام في لفتة واحدة: الأبيض للنقاء والوردي للإعجاب. وإن كانت تعيش بعيداً عن العائلة، أو تنسى ببساطة تغيير الماء، فـ<strong>Satin Blush Roses</strong> تحتفظ بلونها شهوراً.</p>
<p>وللأم التي تملك حديقة أصلاً، فكّر فيما لن تشتريه لنفسها. في رفّ العطور لدينا أسماء كبيرة: <strong>L’Interdit</strong> من Givenchy بأزهاره البيضاء والميموزا، أو <strong>Divine</strong> من Jean Paul Gaultier بالزنبق والياسمين الهندي. قارورة بجانب الباقة، والبطاقة فوقهما.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'table',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 02 — Which date', 'fr' => 'N° 02 — Quelle date', 'ar' => 'رقم 02 — أي تاريخ' ),
			'title'   => array(
				'en' => 'One mother, {several} dates',
				'fr' => 'Une maman, {plusieurs} dates',
				'ar' => 'أمّ واحدة، و{تواريخ} عدة',
			),
			'lead'    => array(
				'en' => 'Mother’s Day is not on the same day everywhere. Families in Marrakech keep different ones; tell us yours and we deliver on that day.',
				'fr' => 'La fête des Mères ne tombe pas le même jour partout. À Marrakech, les familles n’ont pas toutes la même ; dites-nous la vôtre et nous livrons ce jour-là.',
				'ar' => 'لا يصادف عيد الأم اليوم نفسه في كل مكان. والعائلات في مراكش لا تحتفل كلها في التاريخ نفسه؛ أخبرنا بتاريخك ونوصل في ذلك اليوم.',
			),
			'head'    => array(
				array( 'en' => 'Where it is kept', 'fr' => 'Où on la fête', 'ar' => 'أين يُحتفل به' ),
				array( 'en' => 'Date', 'fr' => 'Date', 'ar' => 'التاريخ' ),
			),
			'rows'    => array(
				array(
					array( 'en' => 'Much of the Arab world', 'fr' => 'Une grande partie du monde arabe', 'ar' => 'معظم البلدان العربية' ),
					array( 'en' => '21 March', 'fr' => '21 mars', 'ar' => '21 مارس' ),
				),
				array(
					array( 'en' => 'France', 'fr' => 'France', 'ar' => 'فرنسا' ),
					array( 'en' => 'Last Sunday of May (first Sunday of June when it falls on Pentecost)', 'fr' => 'Dernier dimanche de mai (premier dimanche de juin s’il tombe à la Pentecôte)', 'ar' => 'آخر أحد من مايو (وأول أحد من يونيو إذا صادف عيد العنصرة)' ),
				),
				array(
					array( 'en' => 'United Kingdom', 'fr' => 'Royaume-Uni', 'ar' => 'المملكة المتحدة' ),
					array( 'en' => 'Mothering Sunday, the fourth Sunday of Lent (March or early April)', 'fr' => 'Mothering Sunday, quatrième dimanche du carême (mars ou début avril)', 'ar' => 'الأحد الرابع من الصوم الكبير (مارس أو أوائل أبريل)' ),
				),
				array(
					array( 'en' => 'Spain', 'fr' => 'Espagne', 'ar' => 'إسبانيا' ),
					array( 'en' => 'First Sunday of May', 'fr' => 'Premier dimanche de mai', 'ar' => 'أول أحد من مايو' ),
				),
				array(
					array( 'en' => 'United States, Canada, Germany, Italy, Belgium', 'fr' => 'États-Unis, Canada, Allemagne, Italie, Belgique', 'ar' => 'الولايات المتحدة وكندا وألمانيا وإيطاليا وبلجيكا' ),
					array( 'en' => 'Second Sunday of May', 'fr' => 'Deuxième dimanche de mai', 'ar' => 'الأحد الثاني من مايو' ),
				),
			),
			'note'    => array(
				'en' => 'On the busiest Mother’s Day dates, the delivery slots change and a small supplement applies, shown at checkout. Order a few days ahead.',
				'fr' => 'Aux dates les plus chargées de la fête des Mères, les créneaux changent et un petit supplément s’applique, affiché au paiement. Commandez quelques jours à l’avance.',
				'ar' => 'في أكثر تواريخ عيد الأم ازدحاماً، تتغير مواعيد التوصيل ويُضاف مبلغ بسيط يظهر عند الدفع. اطلب قبل بضعة أيام.',
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'gifts',
			'eyebrow' => array( 'en' => 'No. 03 — Gifts', 'fr' => 'N° 03 — Cadeaux', 'ar' => 'رقم 03 — الهدايا' ),
			'title'   => array(
				'en' => 'Pink, white and {tender}',
				'fr' => 'Rose, blanc et {tendre}',
				'ar' => 'وردي وأبيض و{حنون}',
			),
			'lead'    => array(
				'en' => 'Roses in soft colours, lilies, satin roses that stay, and a perfume for the shelf.',
				'fr' => 'Des roses aux couleurs douces, des lys, des roses en satin qui restent, et un parfum pour l’étagère.',
				'ar' => 'ورود بألوان ناعمة، وزنابق، وورود ساتان تبقى، وعطر للرف.',
			),
			'source'  => array(
				'slugs' => array(
					'white-and-pink-roses-box',
					'cherishdearly35pinkyroses',
					'serenity-and-bliss',
					'pink-lush',
					'satin-blush-roses',
					'heart-of-roses-chocolate-delight',
					'roses-and-lilies-vase',
					'l-interdit-parfum',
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
				'en' => 'What she will {keep}',
				'fr' => 'Ce qu’elle {gardera}',
				'ar' => 'ما {ستحتفظ} به',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Mothers keep cards: in a drawer, in a book, behind a frame. Write something she will want to find again. We copy your words by hand, in ink.</p>
<ul>
<li>Happy Mother’s Day, Mama. Everything good in me started with you.</li>
<li>For all the lunches, the lifts, the late-night calls. Thank you.</li>
<li>I’m far, but I’m still your little one. I love you.</li>
<li>You were right about almost everything. Happy Mother’s Day.</li>
<li>To the strongest woman I know, with all my love.</li>
<li>From your three favourite troublemakers.</li>
<li>Happy first Mother’s Day. He chose well.</li>
</ul>
HTML
				,
				'fr' => <<<'HTML'
<p>Les mamans gardent les cartes : dans un tiroir, dans un livre, derrière un cadre. Écrivez quelque chose qu’elle aura envie de retrouver. Nous recopions vos mots à la main, à l’encre.</p>
<ul>
<li>Bonne fête, maman. Tout ce qu’il y a de bon en moi vient de toi.</li>
<li>Pour tous les déjeuners, les trajets, les appels tard le soir. Merci.</li>
<li>Je suis loin, mais je reste ton petit. Je t’aime.</li>
<li>Tu avais raison sur presque tout. Bonne fête des Mères.</li>
<li>À la femme la plus forte que je connaisse, avec tout mon amour.</li>
<li>De la part de tes trois chenapans préférés.</li>
<li>Bonne première fête des Mères. Il a bien choisi sa maman.</li>
</ul>
HTML
				,
				'ar' => <<<'HTML'
<p>الأمهات يحتفظن بالبطاقات: في درج، أو بين صفحات كتاب، أو خلف إطار. اكتب شيئاً ستودّ أن تجده من جديد. ننسخ كلماتك نحن باليد وبالحبر.</p>
<ul>
<li>كل عام وأنتِ بخير يا أمي، يا نبع الحنان.</li>
<li>كل ما هو جميل فيّ بدأ منكِ.</li>
<li>شكراً على كل لقمة، وكل مشوار، وكل اتصال في آخر الليل.</li>
<li>أنا بعيد، لكني ما زلت صغيركِ. أحبكِ.</li>
<li>الجنة تحت قدميكِ، والورد بين يديكِ.</li>
<li>إلى أقوى امرأة عرفتها، مع كل حبي.</li>
<li>أول عيد أمّ لكِ، وأجمل بداية. صغيركِ محظوظ بكِ.</li>
</ul>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'flip'    => true,
			'eyebrow' => array( 'en' => 'No. 05 — From abroad', 'fr' => 'N° 05 — De l’étranger', 'ar' => 'رقم 05 — من الخارج' ),
			'title'   => array(
				'en' => 'When you can’t be {there}',
				'fr' => 'Quand vous ne pouvez pas être {là}',
				'ar' => 'حين لا تستطيع أن تكون {هناك}',
			),
			'body'    => array(
				'en' => '<p>You live in Paris, Brussels, Montréal or Dubai, and she is in Marrakech? You order online in English, French or Arabic, pay by card in MAD, and we email you once she has the flowers in her hands.</p><p>Add her landline or a sibling’s number in the delivery note: our driver calls before arriving, and some mothers do not answer unknown mobiles.</p>',
				'fr' => '<p>Vous vivez à Paris, Bruxelles, Montréal ou Dubaï, et elle est à Marrakech ? Vous commandez en ligne en français, anglais ou arabe, payez par carte en MAD, et nous vous écrivons dès qu’elle a les fleurs entre les mains.</p><p>Ajoutez son fixe ou le numéro d’un frère ou d’une sœur dans la note de livraison : notre livreur appelle avant d’arriver, et certaines mamans ne répondent pas aux numéros inconnus.</p>',
				'ar' => '<p>تعيش في باريس أو بروكسل أو مونتريال أو دبي، وأمك في مراكش؟ تطلب عبر الإنترنت بالعربية أو الفرنسية أو الإنجليزية، وتدفع بالبطاقة بالدرهم، ونراسلك فور أن تصبح الزهور بين يديها.</p><p>أضف رقم هاتفها الثابت أو رقم أحد إخوتك في ملاحظة التوصيل: يتصل سائقنا قبل الوصول، وبعض الأمهات لا يجبن على الأرقام المجهولة.</p>',
			),
			'image'   => 'product:serenity-and-bliss',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See Serenity and Bliss', 'fr' => 'Voir Serenity and Bliss', 'ar' => 'شاهد Serenity and Bliss' ), 'link' => 'product:serenity-and-bliss' ),
			),
		),

		array(
			'type'    => 'steps',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 06 — Plan ahead', 'fr' => 'N° 06 — Anticiper', 'ar' => 'رقم 06 — خطط مسبقاً' ),
			'title'   => array(
				'en' => 'Mother’s Day without the {rush}',
				'fr' => 'La fête des Mères sans la {course}',
				'ar' => 'عيد الأم دون {عجلة}',
			),
			'lead'    => array(
				'en' => 'It is one of the busiest dates of the year. A little planning makes all the difference.',
				'fr' => 'C’est l’un des jours les plus chargés de l’année. Un peu d’anticipation change tout.',
				'ar' => 'إنه من أكثر أيام السنة ازدحاماً، وقليل من التخطيط يصنع الفرق كله.',
			),
			'items'   => array(
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Order early', 'fr' => 'Commandez tôt', 'ar' => 'اطلب مبكراً' ),
					'body'  => array( 'en' => 'A few days ahead. We close orders for a date when it is full.', 'fr' => 'Quelques jours avant. Nous fermons les commandes pour une date quand elle est complète.', 'ar' => 'قبل بضعة أيام، فنحن نغلق الطلبات لأي تاريخ حين يكتمل.' ),
				),
				array(
					'icon'  => 'local_florist',
					'title' => array( 'en' => 'Choose a style', 'fr' => 'Choisissez un style', 'ar' => 'اختر طابعاً' ),
					'body'  => array( 'en' => 'Vase, box or bouquet. If a shade runs short, we keep the colours and the value.', 'fr' => 'Vase, boîte ou bouquet. Si une nuance manque, nous gardons les couleurs et la valeur.', 'ar' => 'مزهرية أو علبة أو باقة. وإن نقصت درجة لون، نحافظ على الألوان وعلى القيمة.' ),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'Write the card', 'fr' => 'Écrivez la carte', 'ar' => 'اكتب البطاقة' ),
					'body'  => array( 'en' => 'Sign it from all the children, with every name.', 'fr' => 'Signez de la part de tous les enfants, avec chaque prénom.', 'ar' => 'وقّعها باسم كل الأبناء، اسماً اسماً.' ),
				),
				array(
					'icon'  => 'mail',
					'title' => array( 'en' => 'Wait for the email', 'fr' => 'Attendez l’e-mail', 'ar' => 'انتظر الرسالة' ),
					'body'  => array( 'en' => 'We tell you when it is delivered. Then call her.', 'fr' => 'Nous vous prévenons à la livraison. Ensuite, appelez-la.', 'ar' => 'نخبرك حين تُسلَّم الهدية، ثم اتصل بها.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 07 — Questions', 'fr' => 'N° 07 — Questions', 'ar' => 'رقم 07 — أسئلة' ),
			'title'   => array(
				'en' => 'Mother’s Day {questions}',
				'fr' => 'Vos {questions}',
				'ar' => '{أسئلة} عن عيد الأم',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Which date do you deliver for Mother’s Day?', 'fr' => 'À quelle date livrez-vous pour la fête des Mères ?', 'ar' => 'في أي تاريخ توصلون هدايا عيد الأم؟' ),
					'a' => array(
						'en' => 'The date you choose at checkout. Whether your family keeps 21 March or a Sunday in May, we deliver on that day.',
						'fr' => 'La date que vous choisissez au paiement. Que votre famille fête le 21 mars ou un dimanche de mai, nous livrons ce jour-là.',
						'ar' => 'في التاريخ الذي تختاره عند الدفع. سواء احتفلت عائلتك يوم 21 مارس أو في أحد أيام الأحد من مايو، نوصل في ذلك اليوم.',
					),
				),
				array(
					'q' => array( 'en' => 'Is there a supplement on Mother’s Day?', 'fr' => 'Y a-t-il un supplément ce jour-là ?', 'ar' => 'هل هناك رسوم إضافية يوم عيد الأم؟' ),
					'a' => array(
						'en' => 'On the busiest dates, the slots change and a small supplement applies. It is shown at checkout, before you pay.',
						'fr' => 'Aux dates les plus chargées, les créneaux changent et un petit supplément s’applique. Il est affiché au paiement, avant de payer.',
						'ar' => 'في أكثر التواريخ ازدحاماً تتغير المواعيد ويُضاف مبلغ بسيط، يظهر عند الدفع قبل أن تؤدي.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I add a perfume to the flowers?', 'fr' => 'Puis-je ajouter un parfum aux fleurs ?', 'ar' => 'هل يمكنني إضافة عطر إلى الزهور؟' ),
					'a' => array(
						'en' => 'Yes. Add it to the same order and we deliver both together, with one card.',
						'fr' => 'Oui. Ajoutez-le à la même commande et nous livrons le tout ensemble, avec une seule carte.',
						'ar' => 'نعم. أضفه إلى الطلب نفسه ونوصلهما معاً، مع بطاقة واحدة.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I sign for all the brothers and sisters?', 'fr' => 'Puis-je signer pour tous les frères et sœurs ?', 'ar' => 'هل يمكنني التوقيع باسم كل الإخوة والأخوات؟' ),
					'a' => array(
						'en' => 'Of course. Write every name in the signature field; we fit them all on the card.',
						'fr' => 'Bien sûr. Écrivez tous les prénoms dans le champ de signature ; nous les faisons tenir sur la carte.',
						'ar' => 'بالطبع. اكتب كل الأسماء في خانة التوقيع، ونجعلها كلها على البطاقة.',
					),
				),
				array(
					'q' => array( 'en' => 'What if she isn’t home?', 'fr' => 'Et si elle n’est pas chez elle ?', 'ar' => 'وإن لم تكن في البيت؟' ),
					'a' => array(
						'en' => 'We call before going. If no one is there, we leave the gift with a neighbour or the building’s guard when that is safe and she agrees, or we agree a new time with you.',
						'fr' => 'Nous appelons avant de partir. Si personne n’est là, nous laissons le cadeau à un voisin ou au gardien quand c’est sûr et qu’elle est d’accord, ou nous convenons d’un autre moment avec vous.',
						'ar' => 'نتصل قبل الانطلاق. وإن لم يكن أحد هناك، نترك الهدية عند جار أو عند حارس العمارة إذا كان ذلك آمناً ووافقت، أو نتفق معك على موعد آخر.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'majorelle',
			'title'   => array(
				'en' => 'Tell her {today}',
				'fr' => 'Dites-le-lui {aujourd’hui}',
				'ar' => 'قلها لها {اليوم}',
			),
			'body'    => array(
				'en' => 'Before 15:00, we deliver today anywhere in Marrakech. For Mother’s Day itself, book your date a few days ahead.',
				'fr' => 'Avant 15 h, nous livrons aujourd’hui partout à Marrakech. Pour la fête des Mères elle-même, réservez votre date quelques jours avant.',
				'ar' => 'قبل 15:00 نوصل اليوم إلى أي مكان في مراكش. ولعيد الأم نفسه، احجز تاريخك قبل بضعة أيام.',
			),
			'image'   => 'product:cherishdearly35pinkyroses',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Roses & bouquets', 'fr' => 'Roses & bouquets', 'ar' => 'ورود وباقات' ), 'link' => 'cat:roses' ),
				array( 'label' => array( 'en' => 'Perfumes', 'fr' => 'Parfums', 'ar' => 'العطور' ), 'link' => 'cat:collection-parfums-1' ),
			),
		),
	),
);
