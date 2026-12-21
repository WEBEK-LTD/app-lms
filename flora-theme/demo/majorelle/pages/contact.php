<?php
/**
 * Majorelle demo page: Contact.
 *
 * The shop's details come from Flora Admin › General › Shop details
 * ([yf_store] tags, left out while empty); the 'contact' section prints the
 * channels set there too.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'contact',
	'title'    => array(
		'en' => 'Contact',
		'fr' => 'Contact',
		'ar' => 'اتصل بنا',
	),
	'slug'     => array(
		'en' => 'contact',
		'fr' => 'contact',
		'ar' => 'اتصل-بنا',
	),
	'excerpt'  => array(
		'en' => 'Write to us on WhatsApp, call or email: a florist answers every day from 10:00 to 21:00, in English, French or Arabic.',
		'fr' => 'Écrivez-nous sur WhatsApp, appelez-nous ou envoyez un e-mail : un fleuriste répond tous les jours de 10 h à 21 h, en français, en anglais ou en arabe.',
		'ar' => 'راسلونا على واتساب أو اتصلوا بنا أو اكتبوا إلينا بالبريد الإلكتروني: يجيبكم منسّق زهور كل يوم من 10:00 إلى 21:00، بالعربية أو الفرنسية أو الإنجليزية.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Contact Kech Flora – florist in Marrakech',
			'fr' => 'Contacter Kech Flora – fleuriste à Marrakech',
			'ar' => 'اتصلوا بـKech Flora – بائع زهور في مراكش',
		),
		'desc'  => array(
			'en' => 'Contact Kech Flora in Marrakech by WhatsApp, phone or email about an order, a delivery, a wedding or a corporate gift. Every day, 10:00–21:00.',
			'fr' => 'Contactez Kech Flora à Marrakech par WhatsApp, téléphone ou e-mail : commande, livraison, mariage ou cadeau d’entreprise. Tous les jours, 10 h – 21 h.',
			'ar' => 'تواصلوا مع Kech Flora في مراكش عبر واتساب أو الهاتف أو البريد بشأن طلب أو توصيل أو عرس أو هدية شركة. كل يوم من 10:00 إلى 21:00.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'minimal',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'Contact',
				'fr' => 'Contact',
				'ar' => 'اتصل بنا',
			),
			'title'   => array(
				'en' => 'A florist {answers}',
				'fr' => 'Un fleuriste vous {répond}',
				'ar' => 'منسّق زهور {يجيبكم}',
			),
			'lead'    => array(
				'en' => 'Not a call centre: the people who prepare the flowers. The quickest way to reach us is WhatsApp, every day from 10:00 to 21:00, in English, French or Arabic.',
				'fr' => 'Pas un centre d’appels : les personnes qui préparent les fleurs. Le plus rapide est WhatsApp, tous les jours de 10 h à 21 h, en français, en anglais ou en arabe.',
				'ar' => 'لسنا مركز اتصال، بل الأشخاص الذين يُحضّرون الزهور. أسرع طريقة للوصول إلينا هي واتساب، كل يوم من 10:00 إلى 21:00، بالعربية أو الفرنسية أو الإنجليزية.',
			),
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Write on WhatsApp', 'fr' => 'Écrire sur WhatsApp', 'ar' => 'راسلونا على واتساب' ),
					'link'  => 'wa',
				),
				array(
					'label' => array( 'en' => 'Call us', 'fr' => 'Nous appeler', 'ar' => 'اتصلوا بنا' ),
					'link'  => 'tel',
				),
			),
		),

		array(
			'type'    => 'contact',
			'id'      => 'write',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 01 — Write or call',
				'fr' => 'N° 01 — Écrire ou appeler',
				'ar' => 'رقم 01 — راسلونا أو اتصلوا',
			),
			'title'   => array(
				'en' => 'Tell us what you {need}',
				'fr' => 'Dites-nous ce qu’il vous {faut}',
				'ar' => 'أخبرونا بما {تحتاجون}',
			),
			'lead'    => array(
				'en' => 'Use the form, or the channel you prefer. For an order already placed, give us its number: it is in your confirmation email.',
				'fr' => 'Utilisez le formulaire, ou le canal que vous préférez. Pour une commande déjà passée, donnez-nous son numéro : il figure dans votre e-mail de confirmation.',
				'ar' => 'استعملوا الاستمارة أو الوسيلة التي تفضّلونها. ولطلب تم بالفعل، أعطونا رقمه، فهو في رسالة التأكيد التي وصلتكم.',
			),
		),

		array(
			'type'    => 'features',
			'id'      => 'channels',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 02 — Channels',
				'fr' => 'N° 02 — Nos canaux',
				'ar' => 'رقم 02 — وسائل التواصل',
			),
			'title'   => array(
				'en' => 'Four ways to {reach} us',
				'fr' => 'Quatre façons de nous {joindre}',
				'ar' => 'أربع طرق {للوصول} إلينا',
			),
			'items'   => array(
				array(
					'icon'  => 'chat',
					'title' => array( 'en' => 'WhatsApp', 'fr' => 'WhatsApp', 'ar' => 'واتساب' ),
					'body'  => array(
						'en' => '[yf_store_if field="whatsapp"][yf_store field="whatsapp" link="1"]. [/yf_store_if]The fastest. Send photos, a voice note, the address pin.',
						'fr' => '[yf_store_if field="whatsapp"][yf_store field="whatsapp" link="1"]. [/yf_store_if]Le plus rapide. Envoyez des photos, un message vocal, la localisation.',
						'ar' => '[yf_store_if field="whatsapp"][yf_store field="whatsapp" link="1"]. [/yf_store_if]الأسرع. أرسلوا الصور أو رسالة صوتية أو موقع العنوان.',
					),
				),
				array(
					'icon'  => 'call',
					'title' => array( 'en' => 'Phone', 'fr' => 'Téléphone', 'ar' => 'الهاتف' ),
					'body'  => array(
						'en' => '[yf_store_if field="phone"][yf_store field="phone" link="1"]. [/yf_store_if]For something urgent on the day of delivery.',
						'fr' => '[yf_store_if field="phone"][yf_store field="phone" link="1"]. [/yf_store_if]Pour une urgence le jour de la livraison.',
						'ar' => '[yf_store_if field="phone"][yf_store field="phone" link="1"]. [/yf_store_if]لأمر عاجل في يوم التوصيل.',
					),
				),
				array(
					'icon'  => 'mail',
					'title' => array( 'en' => 'Email', 'fr' => 'E-mail', 'ar' => 'البريد الإلكتروني' ),
					'body'  => array(
						'en' => '[yf_store_if field="email"][yf_store field="email" link="1"]. [/yf_store_if]For quotes, invoices and anything with attachments.',
						'fr' => '[yf_store_if field="email"][yf_store field="email" link="1"]. [/yf_store_if]Pour les devis, les factures et tout ce qui a des pièces jointes.',
						'ar' => '[yf_store_if field="email"][yf_store field="email" link="1"]. [/yf_store_if]لعروض الأسعار والفواتير وكل ما فيه مرفقات.',
					),
				),
				array(
					'icon'  => 'location_on',
					'title' => array( 'en' => 'The atelier', 'fr' => 'L’atelier', 'ar' => 'المشغل' ),
					'body'  => array(
						'en' => '[yf_store_if field="address"][yf_store field="address"]. [/yf_store_if]Write to us before coming: our florists are at the workbench and our drivers on the road.',
						'fr' => '[yf_store_if field="address"][yf_store field="address"]. [/yf_store_if]Écrivez-nous avant de passer : nos fleuristes sont à l’établi et nos livreurs sur la route.',
						'ar' => '[yf_store_if field="address"][yf_store field="address"]. [/yf_store_if]راسلونا قبل المجيء: فمنسّقونا على طاولة العمل وسائقونا على الطريق.',
					),
				),
			),
		),

		array(
			'type'    => 'table',
			'id'      => 'hours',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 03 — Hours',
				'fr' => 'N° 03 — Horaires',
				'ar' => 'رقم 03 — المواعيد',
			),
			'title'   => array(
				'en' => 'When we {answer}',
				'fr' => 'Quand nous {répondons}',
				'ar' => 'متى {نجيب}',
			),
			'head'    => array(
				array( 'en' => 'What', 'fr' => 'Quoi', 'ar' => 'ماذا' ),
				array( 'en' => 'When', 'fr' => 'Quand', 'ar' => 'متى' ),
			),
			'rows'    => array(
				array(
					array( 'en' => 'Deliveries in Marrakech', 'fr' => 'Livraisons à Marrakech', 'ar' => 'التوصيل في مراكش' ),
					array( 'en' => 'Every day, 10:00 – 21:00', 'fr' => 'Tous les jours, 10 h – 21 h', 'ar' => 'كل يوم، 10:00 – 21:00' ),
				),
				array(
					array( 'en' => 'Same-day orders', 'fr' => 'Commandes pour le jour même', 'ar' => 'طلبات اليوم نفسه' ),
					array( 'en' => 'Before 15:00 (13:00 for Route de l’Ourika and Tamansourt)', 'fr' => 'Avant 15 h (13 h pour la route de l’Ourika et Tamansourt)', 'ar' => 'قبل 15:00 (13:00 لطريق أوريكا وتامنصورت)' ),
				),
				array(
					array( 'en' => 'WhatsApp and phone', 'fr' => 'WhatsApp et téléphone', 'ar' => 'واتساب والهاتف' ),
					array( 'en' => 'Every day, 10:00 – 21:00', 'fr' => 'Tous les jours, 10 h – 21 h', 'ar' => 'كل يوم، 10:00 – 21:00' ),
				),
				array(
					array( 'en' => 'A problem with a delivery', 'fr' => 'Un problème de livraison', 'ar' => 'مشكلة في التوصيل' ),
					array( 'en' => 'Reply the same day, during opening hours', 'fr' => 'Réponse le jour même, aux heures d’ouverture', 'ar' => 'نردّ في اليوم نفسه خلال ساعات العمل' ),
				),
				array(
					array( 'en' => 'Wedding, event or corporate quote', 'fr' => 'Devis mariage, événement ou entreprise', 'ar' => 'عرض سعر لعرس أو مناسبة أو شركة' ),
					array( 'en' => 'Usually within one working day', 'fr' => 'En général sous un jour ouvré', 'ar' => 'عادةً خلال يوم عمل واحد' ),
				),
				array(
					array( 'en' => 'Closed', 'fr' => 'Fermé', 'ar' => 'مغلق' ),
					array( 'en' => '1 January', 'fr' => 'Le 1er janvier', 'ar' => '1 يناير' ),
				),
			),
			'note'    => array(
				'en' => 'All times are Morocco time.',
				'fr' => 'Tous les horaires sont à l’heure du Maroc.',
				'ar' => 'كل المواعيد بتوقيت المغرب.',
			),
		),

		array(
			'type'    => 'cards',
			'id'      => 'topics',
			'tone'    => 'paper',
			'columns' => 4,
			'eyebrow' => array(
				'en' => 'No. 04 — Your question',
				'fr' => 'N° 04 — Votre question',
				'ar' => 'رقم 04 — سؤالكم',
			),
			'title'   => array(
				'en' => 'Perhaps the answer is {here}',
				'fr' => 'La réponse est peut-être {ici}',
				'ar' => 'ربما الجواب {هنا}',
			),
			'items'   => array(
				array(
					'title' => array( 'en' => 'About an order', 'fr' => 'Une commande', 'ar' => 'بخصوص طلب' ),
					'body'  => array(
						'en' => 'Delivery times, the card, changing a date or an address.',
						'fr' => 'Horaires, carte, changement de date ou d’adresse.',
						'ar' => 'مواعيد التوصيل، والبطاقة، وتغيير التاريخ أو العنوان.',
					),
					'image' => 'product:12-pink-roses-in-vase',
					'link'  => 'page:faq',
				),
				array(
					'title' => array( 'en' => 'Something went wrong', 'fr' => 'Un problème', 'ar' => 'حدث خطأ' ),
					'body'  => array(
						'en' => 'Send a photo within 24 hours: we replace the flowers or refund you.',
						'fr' => 'Envoyez une photo dans les 24 heures : nous remplaçons ou remboursons.',
						'ar' => 'أرسلوا صورة خلال 24 ساعة، فنستبدل الزهور أو نعيد المبلغ.',
					),
					'image' => 'product:white-preserved-rose-box',
					'link'  => 'page:refund',
				),
				array(
					'title' => array( 'en' => 'A wedding or event', 'fr' => 'Un mariage ou un événement', 'ar' => 'عرس أو مناسبة' ),
					'body'  => array(
						'en' => 'Send the date, the place and a rough budget; we reply with a proposal.',
						'fr' => 'Envoyez la date, le lieu et un budget indicatif ; nous répondons avec une proposition.',
						'ar' => 'أرسلوا التاريخ والمكان وميزانية تقريبية، ونردّ بمقترح.',
					),
					'image' => 'product:multicolored-100-roses-in-basket',
					'link'  => 'page:weddings',
				),
				array(
					'title' => array( 'en' => 'A company', 'fr' => 'Une entreprise', 'ar' => 'شركة' ),
					'body'  => array(
						'en' => 'Client gifts, team thank-yous, office flowers, one invoice.',
						'fr' => 'Cadeaux clients, remerciements d’équipe, fleurs de bureau, une seule facture.',
						'ar' => 'هدايا العملاء، وشكر فرق العمل، وزهور المكاتب، بفاتورة واحدة.',
					),
					'image' => 'product:gourmet-coffee-chocolate-basket',
					'link'  => 'page:corporate',
				),
			),
		),

		array(
			'type'    => 'split',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 05 — Before you write',
				'fr' => 'N° 05 — Avant d’écrire',
				'ar' => 'رقم 05 — قبل أن تكتبوا',
			),
			'title'   => array(
				'en' => 'What helps us help you {faster}',
				'fr' => 'Ce qui nous aide à vous aider plus {vite}',
				'ar' => 'ما يساعدنا على خدمتكم {أسرع}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<ul>
<li><strong>Your order number</strong>, from the confirmation email, if you have already ordered.</li>
<li><strong>The delivery date and the neighbourhood</strong>, if you are asking whether something is possible.</li>
<li><strong>A photo</strong>, if something is not right with a delivery. Within 24 hours, please.</li>
<li><strong>A budget and a few words about the person</strong>, if you would like us to suggest something.</li>
</ul>
<p>We answer in the language you write in: English, French or Arabic.</p>
HTML
				,
				'fr' => <<<'HTML'
<ul>
<li><strong>Votre numéro de commande</strong>, indiqué dans l’e-mail de confirmation, si vous avez déjà commandé.</li>
<li><strong>La date et le quartier de livraison</strong>, si vous voulez savoir si quelque chose est possible.</li>
<li><strong>Une photo</strong>, si quelque chose ne va pas avec une livraison. Dans les 24 heures, s’il vous plaît.</li>
<li><strong>Un budget et quelques mots sur la personne</strong>, si vous souhaitez que nous vous conseillions.</li>
</ul>
<p>Nous répondons dans la langue dans laquelle vous écrivez : français, anglais ou arabe.</p>
HTML
				,
				'ar' => <<<'HTML'
<ul>
<li><strong>رقم الطلب</strong> من رسالة التأكيد، إن كنتم قد طلبتم بالفعل.</li>
<li><strong>تاريخ التوصيل والحي</strong>، إن كنتم تسألون عن إمكانية أمر ما.</li>
<li><strong>صورة</strong>، إن لم يكن شيء على ما يرام في التوصيل. خلال 24 ساعة من فضلكم.</li>
<li><strong>ميزانية وبضع كلمات عن الشخص</strong>، إن أردتم أن نقترح عليكم شيئًا.</li>
</ul>
<p>نجيب باللغة التي تكتبون بها: العربية أو الفرنسية أو الإنجليزية.</p>
HTML
				,
			),
			'image'   => 'product:elegant-whisper-box',
		),

		array(
			'type'    => 'faq',
			'id'      => 'questions',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 06 — Questions',
				'fr' => 'N° 06 — Questions',
				'ar' => 'رقم 06 — أسئلة',
			),
			'title'   => array(
				'en' => 'Before you {write}',
				'fr' => 'Avant de nous {écrire}',
				'ar' => 'قبل أن {تكتبوا} إلينا',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'How quickly do you reply on WhatsApp?',
						'fr' => 'En combien de temps répondez-vous sur WhatsApp ?',
						'ar' => 'ما سرعة ردّكم على واتساب؟',
					),
					'a' => array(
						'en' => 'Between 10:00 and 21:00 a florist reads messages throughout the day, and anything about today’s deliveries comes first. Messages sent at night are answered the next morning.',
						'fr' => 'Entre 10 h et 21 h, un fleuriste lit les messages tout au long de la journée, et ce qui concerne les livraisons du jour passe en premier. Les messages envoyés la nuit reçoivent une réponse le lendemain matin.',
						'ar' => 'بين 10:00 و21:00 يقرأ منسّق زهور الرسائل طوال اليوم، وتأتي أولًا كل رسالة تخص توصيلات اليوم. أما الرسائل الليلية فنجيب عنها صباح اليوم التالي.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I order by WhatsApp instead of the website?',
						'fr' => 'Puis-je commander par WhatsApp plutôt que sur le site ?',
						'ar' => 'هل يمكنني الطلب عبر واتساب بدل الموقع؟',
					),
					'a' => array(
						'en' => 'The website is the surest way: you see the price, the slots still open and pay securely. If you need something that is not in the shop, write to us and we will tell you what is possible.',
						'fr' => 'Le site est le plus sûr : vous voyez le prix, les créneaux encore libres et vous payez en toute sécurité. Si vous cherchez quelque chose qui n’est pas en boutique, écrivez-nous et nous vous dirons ce qui est possible.',
						'ar' => 'الموقع هو الطريق الأضمن: ترون السعر والفترات المتاحة وتدفعون بأمان. وإن احتجتم شيئًا غير موجود في المتجر، راسلونا ونخبركم بما هو ممكن.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I change the address or the date after ordering?',
						'fr' => 'Puis-je changer l’adresse ou la date après la commande ?',
						'ar' => 'هل يمكنني تغيير العنوان أو التاريخ بعد الطلب؟',
					),
					'a' => array(
						'en' => 'Yes, free of charge until we start preparing your order. Write to us on WhatsApp with the order number as soon as possible.',
						'fr' => 'Oui, gratuitement tant que nous n’avons pas commencé à préparer votre commande. Écrivez-nous sur WhatsApp avec le numéro de commande au plus vite.',
						'ar' => 'نعم، مجانًا ما دمنا لم نبدأ تحضير طلبكم. راسلونا على واتساب برقم الطلب في أقرب وقت.',
					),
				),
				array(
					'q' => array(
						'en' => 'I am abroad. Which channel should I use?',
						'fr' => 'Je suis à l’étranger. Quel canal utiliser ?',
						'ar' => 'أنا في الخارج. أي وسيلة أستعمل؟',
					),
					'a' => array(
						'en' => 'WhatsApp or email: both work from anywhere and cost you nothing extra. Remember that our hours are Morocco time.',
						'fr' => 'WhatsApp ou e-mail : les deux fonctionnent de partout, sans frais supplémentaires. Pensez que nos horaires sont à l’heure du Maroc.',
						'ar' => 'واتساب أو البريد الإلكتروني: كلاهما يعمل من أي مكان دون تكلفة إضافية. وتذكّروا أن مواعيدنا بتوقيت المغرب.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I pick up an order myself?',
						'fr' => 'Puis-je retirer une commande moi-même ?',
						'ar' => 'هل يمكنني استلام الطلب بنفسي؟',
					),
					'a' => array(
						'en' => 'Write to us first on WhatsApp with the order number and the time you would like to come, and we will confirm.',
						'fr' => 'Écrivez-nous d’abord sur WhatsApp avec le numéro de commande et l’heure à laquelle vous souhaitez passer : nous vous confirmerons.',
						'ar' => 'راسلونا أولًا على واتساب برقم الطلب والوقت الذي تودّون المجيء فيه، ونؤكد لكم.',
					),
				),
				array(
					'q' => array(
						'en' => 'Who do I contact for a wedding or a large order?',
						'fr' => 'Qui contacter pour un mariage ou une grosse commande ?',
						'ar' => 'بمن أتصل لعرس أو طلب كبير؟',
					),
					'a' => array(
						'en' => 'The same team. Send the date, the place, the number of guests or gifts and a rough budget[yf_store_if field="email"] to [yf_store field="email" link="1"] or[/yf_store_if] on WhatsApp; we usually reply within one working day.',
						'fr' => 'La même équipe. Envoyez la date, le lieu, le nombre d’invités ou de cadeaux et un budget indicatif[yf_store_if field="email"] à [yf_store field="email" link="1"] ou[/yf_store_if] sur WhatsApp ; nous répondons en général sous un jour ouvré.',
						'ar' => 'الفريق نفسه. أرسلوا التاريخ والمكان وعدد الضيوف أو الهدايا وميزانية تقريبية[yf_store_if field="email"] إلى [yf_store field="email" link="1"] أو[/yf_store_if] على واتساب، ونردّ عادةً خلال يوم عمل واحد.',
					),
				),
			),
		),

		array(
			'type'  => 'cta',
			'tone'  => 'ink',
			'title' => array(
				'en' => 'Or simply {choose}',
				'fr' => 'Ou choisissez {simplement}',
				'ar' => 'أو {اختاروا} ببساطة',
			),
			'body'  => array(
				'en' => '<p>You rarely need to write: the shop shows the price, the delivery slots and your card, all on one page.</p>',
				'fr' => '<p>Vous aurez rarement besoin d’écrire : la boutique montre le prix, les créneaux et votre carte, sur une seule page.</p>',
				'ar' => '<p>نادرًا ما تحتاجون إلى المراسلة: فالمتجر يعرض السعر وفترات التوصيل وبطاقتكم، في صفحة واحدة.</p>',
			),
			'image' => 'product:golden-bloom-delight',
			'cta'   => array(
				array(
					'label' => array( 'en' => 'Shop the flowers', 'fr' => 'Voir les fleurs', 'ar' => 'تسوّقوا الزهور' ),
					'link'  => 'wc:shop',
				),
				array(
					'label' => array( 'en' => 'All questions', 'fr' => 'Toutes les questions', 'ar' => 'كل الأسئلة' ),
					'link'  => 'page:faq',
				),
			),
		),
	),
);
