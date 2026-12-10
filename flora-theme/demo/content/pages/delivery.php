<?php
/**
 * Demo page: Delivery information (the friendly version; the binding
 * rules are in the Delivery & shipping policy).
 *
 * Times and prices follow the delivery module's preset; update them here
 * if you change Flora Admin › Delivery.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'en' => array(
		'title'   => 'Delivery information',
		'slug'    => 'delivery',
		'excerpt' => 'Same-day delivery across Marrakech for orders placed before 15:00, and next-day delivery to the main cities of Morocco.',
		'desc'    => 'Flower delivery in Marrakech the same day for orders before 15:00, every day from 10:00 to 21:00, and next day to Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira.',
		'content' => <<<'HTML'
<p class="has-large-font-size">We deliver every day of the week, from 10:00 to 21:00. Order before 15:00 and your flowers can arrive in Marrakech the same day.</p>

<h2>Check your address</h2>
<p>Type the area or the city to see the price and the earliest delivery day.</p>
<p>[yf_delivery_checker]</p>

<h2>In Marrakech: the same day</h2>
<ul>
<li><strong>Order before 15:00</strong> for delivery today in most areas: Guéliz, Hivernage, the medina, the Palmeraie, Targa, Massira, Agdal and more.</li>
<li><strong>Order before 13:00</strong> for the outer areas, such as Route de l’Ourika and Tamansourt.</li>
<li><strong>Price:</strong> from 30 to 80 MAD depending on the area, shown at checkout before you pay. Delivery in Marrakech is free from 600 MAD.</li>
<li>Our drivers deliver by hand. In the narrow streets of the medina, they meet the recipient at the nearest gate or square: add a landmark at checkout.</li>
</ul>

<h2>Time slots</h2>
<table>
<thead><tr><th>Slot</th><th>Supplement</th></tr></thead>
<tbody>
<tr><td>10:00 – 13:00</td><td>None</td></tr>
<tr><td>13:00 – 16:00</td><td>None</td></tr>
<tr><td>16:00 – 19:00</td><td>None</td></tr>
<tr><td>19:00 – 21:00</td><td>30 MAD</td></tr>
</tbody>
</table>
<p>Each slot takes a limited number of deliveries. When one is full, choose the next one or another day.</p>

<h2>Other cities: the next day</h2>
<p>We send your gift to Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira with a courier partner, in a cooled box, for delivery the next day. Prices range from 90 to 150 MAD, with a minimum order of 250 to 300 MAD depending on the city. Courier deliveries are made during the day; the time slot cannot be chosen.</p>

<h2>Busy dates</h2>
<p>On Valentine’s Day and Mother’s Day, the slots change and a small supplement applies, shown at checkout. Order a few days ahead: we close orders for a date when it is full. We are closed on 1 January.</p>

<h2>What we need from you</h2>
<ul>
<li>The recipient’s full name and a phone number we can call.</li>
<li>A precise address, with a landmark for the medina or a residence.</li>
<li>For a hotel, a hospital or an office: the room, the department or the company name.</li>
</ul>
<p>If you want it to be a surprise, tell us: we will call only to check that the recipient is there, without saying why.</p>

<p>The full rules (absent recipient, wrong address, substitutions) are in our Delivery &amp; shipping policy.</p>
HTML
		,
	),
	'fr' => array(
		'title'   => 'Informations de livraison',
		'slug'    => 'livraison',
		'excerpt' => 'Livraison le jour même partout à Marrakech pour toute commande avant 15 h, et le lendemain dans les grandes villes du Maroc.',
		'desc'    => 'Livraison de fleurs à Marrakech le jour même pour toute commande avant 15 h, tous les jours de 10 h à 21 h, et le lendemain à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira.',
		'content' => <<<'HTML'
<p class="has-large-font-size">Nous livrons tous les jours de la semaine, de 10 h à 21 h. Commandez avant 15 h et vos fleurs peuvent arriver à Marrakech le jour même.</p>

<h2>Vérifiez votre adresse</h2>
<p>Indiquez le quartier ou la ville pour voir le prix et le premier jour de livraison possible.</p>
<p>[yf_delivery_checker]</p>

<h2>À Marrakech : le jour même</h2>
<ul>
<li><strong>Commandez avant 15 h</strong> pour une livraison aujourd’hui dans la plupart des quartiers : Guéliz, Hivernage, la médina, la Palmeraie, Targa, Massira, Agdal et d’autres.</li>
<li><strong>Commandez avant 13 h</strong> pour les zones éloignées, comme la route de l’Ourika et Tamansourt.</li>
<li><strong>Prix :</strong> de 30 à 80 MAD selon le quartier, affiché à la commande avant le paiement. Livraison offerte à Marrakech dès 600 MAD.</li>
<li>Nos livreurs remettent les fleurs en main propre. Dans les ruelles de la médina, ils retrouvent le destinataire à la porte ou sur la place la plus proche : ajoutez un point de repère à la commande.</li>
</ul>

<h2>Créneaux horaires</h2>
<table>
<thead><tr><th>Créneau</th><th>Supplément</th></tr></thead>
<tbody>
<tr><td>10 h – 13 h</td><td>Aucun</td></tr>
<tr><td>13 h – 16 h</td><td>Aucun</td></tr>
<tr><td>16 h – 19 h</td><td>Aucun</td></tr>
<tr><td>19 h – 21 h</td><td>30 MAD</td></tr>
</tbody>
</table>
<p>Chaque créneau accepte un nombre limité de livraisons. S’il est complet, choisissez le suivant ou un autre jour.</p>

<h2>Autres villes : le lendemain</h2>
<p>Nous expédions votre cadeau à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira avec un transporteur partenaire, dans une boîte réfrigérée, pour une livraison le lendemain. Les prix vont de 90 à 150 MAD, avec un minimum de commande de 250 à 300 MAD selon la ville. Ces livraisons ont lieu en journée, sans choix de créneau.</p>

<h2>Dates chargées</h2>
<p>Pour la Saint-Valentin et la fête des Mères, les créneaux changent et un petit supplément s’applique, affiché à la commande. Commandez quelques jours à l’avance : nous fermons les commandes pour une date lorsqu’elle est complète. Nous sommes fermés le 1er janvier.</p>

<h2>Ce dont nous avons besoin</h2>
<ul>
<li>Le nom complet du destinataire et un numéro de téléphone joignable.</li>
<li>Une adresse précise, avec un point de repère pour la médina ou une résidence.</li>
<li>Pour un hôtel, un hôpital ou un bureau : la chambre, le service ou le nom de l’entreprise.</li>
</ul>
<p>Si c’est une surprise, dites-le-nous : nous appellerons seulement pour vérifier que le destinataire est là, sans dire pourquoi.</p>

<p>Les règles complètes (destinataire absent, adresse erronée, remplacements) figurent dans notre politique de livraison.</p>
HTML
		,
	),
	'ar' => array(
		'title'   => 'معلومات التوصيل',
		'slug'    => 'التوصيل',
		'excerpt' => 'توصيل في اليوم نفسه إلى كل أنحاء مراكش للطلبات قبل الساعة 15:00، وفي اليوم التالي إلى المدن المغربية الكبرى.',
		'desc'    => 'توصيل الزهور في مراكش في اليوم نفسه للطلبات قبل الساعة 15:00، كل يوم من 10:00 إلى 21:00، وفي اليوم التالي إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة.',
		'content' => <<<'HTML'
<p class="has-large-font-size">نوصل كل أيام الأسبوع من الساعة 10:00 إلى 21:00. اطلب قبل الساعة 15:00 ويمكن أن تصل زهورك في مراكش في اليوم نفسه.</p>

<h2>تحقق من عنوانك</h2>
<p>اكتب اسم الحي أو المدينة لترى السعر وأقرب يوم للتوصيل.</p>
<p>[yf_delivery_checker]</p>

<h2>في مراكش: في اليوم نفسه</h2>
<ul>
<li><strong>اطلب قبل الساعة 15:00</strong> للتوصيل اليوم في معظم الأحياء: جليز، والحي الشتوي، والمدينة القديمة، والنخيل، وتاركة، والمسيرة، وأكدال وغيرها.</li>
<li><strong>اطلب قبل الساعة 13:00</strong> للمناطق البعيدة مثل طريق أوريكا وتامنصورت.</li>
<li><strong>السعر:</strong> من 30 إلى 80 درهماً حسب الحي، ويظهر عند إتمام الطلب قبل الدفع. التوصيل مجاني داخل مراكش ابتداءً من 600 درهم.</li>
<li>يسلّم سائقونا الزهور يداً بيد. وفي دروب المدينة القديمة الضيقة، يلتقون المستلم عند أقرب باب أو ساحة، فأضف علامة مميزة عند إتمام الطلب.</li>
</ul>

<h2>فترات التوصيل</h2>
<table>
<thead><tr><th>الفترة</th><th>الزيادة</th></tr></thead>
<tbody>
<tr><td>10:00 – 13:00</td><td>لا شيء</td></tr>
<tr><td>13:00 – 16:00</td><td>لا شيء</td></tr>
<tr><td>16:00 – 19:00</td><td>لا شيء</td></tr>
<tr><td>19:00 – 21:00</td><td>30 درهماً</td></tr>
</tbody>
</table>
<p>لكل فترة عدد محدود من التوصيلات. إذا امتلأت، اختر الفترة التالية أو يوماً آخر.</p>

<h2>المدن الأخرى: في اليوم التالي</h2>
<p>نرسل هديتك إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة مع شريك نقل، في علبة مبرّدة، لتصل في اليوم التالي. تتراوح الأسعار بين 90 و150 درهماً، مع حد أدنى للطلب من 250 إلى 300 درهم حسب المدينة. تتم هذه التوصيلات خلال النهار دون اختيار الفترة.</p>

<h2>المواعيد المزدحمة</h2>
<p>في عيد الحب وعيد الأم تتغير فترات التوصيل وتُطبَّق زيادة بسيطة تظهر عند إتمام الطلب. اطلب قبل أيام، فنحن نغلق الطلبات لتاريخ ما حين يمتلئ. نغلق يوم فاتح يناير.</p>

<h2>ما نحتاجه منك</h2>
<ul>
<li>الاسم الكامل للمستلم ورقم هاتف يمكننا الاتصال به.</li>
<li>عنوان دقيق، مع علامة مميزة إن كان في المدينة القديمة أو في إقامة سكنية.</li>
<li>للفندق أو المستشفى أو المكتب: رقم الغرفة أو اسم القسم أو اسم الشركة.</li>
</ul>
<p>إن كانت مفاجأة فأخبرنا، وسنتصل فقط للتأكد من وجود المستلم دون أن نذكر السبب.</p>

<p>القواعد الكاملة (غياب المستلم، العنوان الخاطئ، استبدال الزهور) موجودة في سياسة التوصيل.</p>
HTML
		,
	),
);
