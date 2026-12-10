<?php
/**
 * Majorelle demo page: Delivery & shipping policy (the binding rules; the
 * friendly version with live areas and prices is the Delivery page).
 *
 * Built on the Atelier policy (demo/content/pages/shipping.php): same rules,
 * cut-offs, slots and fees (they follow the delivery module's preset; if
 * you change Flora Admin › Delivery, update this page too).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'shipping',
	'title'    => array(
		'en' => 'Delivery & shipping policy',
		'fr' => 'Politique de livraison',
		'ar' => 'سياسة التوصيل',
	),
	'slug'     => array(
		'en' => 'delivery-policy',
		'fr' => 'politique-de-livraison',
		'ar' => 'سياسة-التوصيل',
	),
	'excerpt'  => array(
		'en' => 'Delivery areas, order deadlines, time slots and fees, substitutions, deliveries in the medina, and what happens if the recipient is absent or the address is wrong.',
		'fr' => 'Zones de livraison, heures limites, créneaux et frais, substitutions, livraisons dans la médina, et ce qui se passe si le destinataire est absent ou l’adresse erronée.',
		'ar' => 'مناطق التوصيل، وآخر آجال الطلب، والفترات والرسوم، والاستبدال، والتوصيل داخل المدينة العتيقة، وما يحدث إذا غاب المستلم أو كان العنوان خاطئاً.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Delivery & shipping policy | Kech Flora',
			'fr' => 'Politique de livraison | Kech Flora Marrakech',
			'ar' => 'سياسة التوصيل | Kech Flora مراكش',
		),
		'desc'  => array(
			'en' => 'Same-day delivery in Marrakech for orders before 15:00, 10:00–21:00 slots, next-day courier in Morocco, substitutions, absent recipients, wrong addresses.',
			'fr' => 'Livraison le jour même à Marrakech avant 15 h, créneaux de 10 h à 21 h, le lendemain ailleurs au Maroc, substitutions, destinataire absent.',
			'ar' => 'توصيل في اليوم نفسه بمراكش للطلبات قبل 15:00، فترات من 10:00 إلى 21:00، وفي اليوم التالي لباقي المدن، والاستبدال، وغياب المستلم.',
		),
	),
	'sections' => array(

		/* ------------------------------------------------------------ hero */
		array(
			'type'    => 'hero',
			'style'   => 'minimal',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'Policies',
				'fr' => 'Informations légales',
				'ar' => 'السياسات',
			),
			'title'   => array(
				'en' => 'From our workshop {to their door}',
				'fr' => 'De notre atelier {jusqu’à leur porte}',
				'ar' => 'من محلّنا {إلى بابهم}',
			),
			'lead'    => array(
				'en' => 'Order before 15:00 and we deliver by hand in Marrakech the same day, between 10:00 and 21:00. Here are the rules behind that promise, including the ones for riads, hospitals and absent recipients.',
				'fr' => 'Commandez avant 15 h et nous livrons en main propre à Marrakech le jour même, entre 10 h et 21 h. Voici les règles qui accompagnent cette promesse, y compris pour les riads, les hôpitaux et les destinataires absents.',
				'ar' => 'اطلب قبل الساعة 15:00 ونوصل باليد في مراكش في اليوم نفسه، بين 10:00 و21:00. هذه هي القواعد التي تقوم عليها هذه الخدمة، بما فيها ما يخص الرياضات والمستشفيات وغياب المستلم.',
			),
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Areas, prices and times', 'fr' => 'Zones, tarifs et horaires', 'ar' => 'المناطق والأسعار والأوقات' ),
					'link'  => 'page:delivery',
				),
			),
		),

		/* ----------------------------------------------------------- legal */
		array(
			'type'    => 'legal',
			'id'      => 'policy',
			'toc'     => true,
			'updated' => '2026-12-10',
			'body'    => array(
				'en' => <<<'HTML'
<p>This policy sets out how we deliver your orders. It completes our Terms &amp; conditions. The areas, fees and slots offered for a given address and date are always those shown at checkout.</p>

<h3>1. Delivery areas</h3>
<p>We deliver by hand everywhere in Marrakech and its surrounding areas listed at checkout. We deliver the next day, through courier partners, to Casablanca, Rabat, Tangier, Agadir, Fez, Essaouira and other cities offered at checkout. If your address is not offered, write to us before ordering.</p>
<p>We deliver in Morocco only. You can order from anywhere in the world for a recipient in Morocco.</p>

<h3>2. Days, hours and deadlines</h3>
<ul>
<li>We deliver every day of the week from 10:00 to 21:00, except on the days announced as closed (for example 1 January).</li>
<li><strong>Same day in Marrakech:</strong> orders placed and paid before <strong>15:00</strong> (Morocco time) can be delivered the same day. For some outer areas, such as Route de l’Ourika and Tamansourt, the deadline is <strong>13:00</strong>. The checkout only offers the dates and slots still available.</li>
<li><strong>Other cities:</strong> next-day delivery during the day, without a choice of time slot, for orders placed before 15:00.</li>
<li>On busy dates (Valentine’s Day, Mother’s Day and others announced on the site), the slots, deadlines and fees may change; they are shown at checkout. Ordering a few days ahead is the best way to secure a slot.</li>
<li>You can also order up to several weeks in advance for a chosen date.</li>
</ul>

<h3>3. Time slots</h3>
<p>In Marrakech, you choose a slot at checkout: 10:00–13:00, 13:00–16:00, 16:00–19:00 or 19:00–21:00. We deliver within the slot chosen. We may arrive slightly outside it in case of traffic or unusual circumstances; we will call if we expect a delay. Each slot has a limited number of deliveries: when it is full, the checkout no longer offers it.</p>
<p>We cannot promise an exact time within a slot. If the moment matters (a birthday breakfast, a hotel check-in), tell us in the delivery instructions and we will do our best to plan the route around it.</p>

<h3>4. Delivery fees</h3>
<table>
<thead><tr><th>Delivery</th><th>Fee</th></tr></thead>
<tbody>
<tr><td>Marrakech and surrounding areas, by hand</td><td>30 to 80 MAD depending on the area</td></tr>
<tr><td>Marrakech, orders from 600 MAD of products</td><td>Free</td></tr>
<tr><td>Evening slot, 19:00–21:00</td><td>Supplement of 30 MAD</td></tr>
<tr><td>Other cities, by courier, next day</td><td>90 to 150 MAD, minimum order of 250 to 300 MAD depending on the city</td></tr>
</tbody>
</table>
<p>Fees depend on the area, the date and the slot, and are always shown before you pay. Prices are in MAD, all taxes included.</p>

<h3>5. How your order is prepared</h3>
<p>Every arrangement is made by hand on the day of delivery, then checked against your order before it leaves the workshop. The card is written by hand, free of charge, with the message you gave us.</p>

<h3>6. Substitutions</h3>
<p>Flowers are seasonal and the market changes every day. If a flower, a colour of wrapping or an item is not available, we replace it with one of the <strong>same style and colour and of equal or higher value</strong>, without extra charge. If the substitution changes the design significantly (for example a different main flower or colour), we contact you before delivery and you may choose another product or cancel with a full refund.</p>

<h3>7. Recipient’s details</h3>
<p>You must give the recipient’s full name, a complete address and a phone number that will be answered. A complete address includes:</p>
<ul>
<li>in the medina: the derb, the house or riad name, the nearest gate or a well-known landmark;</li>
<li>in a residence: the residence name, the building, the floor and the apartment number;</li>
<li>for a villa or an address outside the city: the road, a landmark and, if possible, a location shared on WhatsApp;</li>
<li>for a hotel or a riad: its name and the guest’s name as booked.</li>
</ul>
<p>We call the recipient to confirm their presence. If you want a surprise, tell us and we will not say why we are calling.</p>

<h3>8. Deliveries in the medina</h3>
<p>Many lanes of the medina cannot be reached by car or scooter. Our driver then continues on foot from the nearest access point, or calls the recipient to meet at a landmark nearby. For a riad or a guest house, the order is handed to the reception or the person in charge, unless you ask for it to be given to the guest in person. Please allow for this when you choose the slot.</p>

<h3>9. Absent or unreachable recipient</h3>
<ul>
<li>If no one answers at the address, the driver calls the recipient, then you.</li>
<li>With the recipient’s agreement, we may leave the order with a neighbour, a receptionist or a guard.</li>
<li>If no one can be reached, we bring the flowers back to the workshop, keep them in water, and contact you to agree a new delivery the same day or the next day.</li>
<li>A second delivery is charged at the delivery fee for the area. If no new delivery can be agreed within 24 hours, the order is considered delivered and is not refunded, as fresh flowers cannot be kept.</li>
</ul>

<h3>10. Refusal</h3>
<p>If the recipient refuses the order, we tell you and keep it for 24 hours in case you want to send it to someone else (second delivery fee applies). A refused order is not refunded, except where the refusal is due to a problem with the product.</p>

<h3>11. Wrong or incomplete address</h3>
<p>If the address is wrong or incomplete, we try to reach the recipient and you to correct it. A delivery delayed or made impossible by a wrong address is not our responsibility; a new delivery to a corrected address is charged at the delivery fee for that area, and the rules of section 9 apply.</p>

<h3>12. Hospitals, hotels, offices and events</h3>
<p>We deliver to the reception desk unless the recipient comes to collect the order. Some hospitals and clinics do not accept flowers in certain wards; in that case we call you to agree another solution, such as a delivery to the patient’s home or a gift without flowers. Offices are delivered during their opening hours. For events, the delivery time is agreed in the quote.</p>

<h3>13. Deliveries to other cities</h3>
<p>Orders for other cities are prepared in Marrakech and entrusted to our courier partners, who deliver the next day during the day, without a choice of slot. The courier contacts the recipient by phone to arrange the hand-over. The arrangement is packed for transport; the flowers may arrive slightly less open than when they left, and open within a day in water. If the courier cannot hand over the order, the rules on absent recipients, refusal and wrong addresses in this policy apply.</p>

<h3>14. Hand-over</h3>
<p>The order is delivered when it is handed to the recipient or to the person who accepts it on their behalf (a member of the household, a neighbour, a receptionist or a guard). Until then, it remains under our responsibility.</p>

<h3>15. Proof of delivery</h3>
<p>When an order is delivered, we mark it as completed and you receive an email. On request, we can send you a photo of the delivery when the recipient agrees.</p>

<h3>16. Changing a delivery</h3>
<p>You can change the date, slot or address free of charge until we start preparing the order, by writing to us with your order number. If the new address is in a different area, the difference in delivery fee applies. After preparation has started, we try to accommodate a change when the route allows.</p>

<h3>17. Delays and force majeure</h3>
<p>We are not responsible for delays caused by events beyond our control, such as extreme weather, road closures, strikes or public events. We will always inform you and agree a new time with you.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Cette politique décrit nos modalités de livraison. Elle complète nos Conditions générales de vente. Les zones, frais et créneaux proposés pour une adresse et une date données sont toujours ceux affichés au moment de la commande.</p>

<h3>1. Zones de livraison</h3>
<p>Nous livrons en main propre dans tout Marrakech et dans les environs proposés à la commande. Nous livrons le lendemain, par transporteur partenaire, à Casablanca, Rabat, Tanger, Agadir, Fès, Essaouira et dans les autres villes proposées à la commande. Si votre adresse n’est pas proposée, écrivez-nous avant de commander.</p>
<p>Nous livrons uniquement au Maroc. Vous pouvez commander depuis n’importe quel pays pour un destinataire au Maroc.</p>

<h3>2. Jours, horaires et heures limites</h3>
<ul>
<li>Nous livrons tous les jours de la semaine de 10 h à 21 h, sauf les jours annoncés comme fermés (le 1er janvier, par exemple).</li>
<li><strong>Le jour même à Marrakech :</strong> les commandes passées et payées avant <strong>15 h</strong> (heure du Maroc) peuvent être livrées le jour même. Pour certaines zones périphériques, comme la route de l’Ourika et Tamansourt, l’heure limite est <strong>13 h</strong>. La commande ne propose que les dates et créneaux encore disponibles.</li>
<li><strong>Autres villes :</strong> livraison le lendemain en journée, sans choix de créneau, pour les commandes passées avant 15 h.</li>
<li>Les jours de forte affluence (Saint-Valentin, fête des Mères et autres dates annoncées sur le site), les créneaux, heures limites et frais peuvent changer ; ils sont affichés au moment de la commande. Commander quelques jours à l’avance reste le meilleur moyen d’obtenir un créneau.</li>
<li>Vous pouvez aussi commander plusieurs semaines à l’avance pour une date choisie.</li>
</ul>

<h3>3. Créneaux horaires</h3>
<p>À Marrakech, vous choisissez un créneau à la commande : 10 h – 13 h, 13 h – 16 h, 16 h – 19 h ou 19 h – 21 h. Nous livrons dans le créneau choisi. Nous pouvons arriver légèrement en dehors en cas de circulation ou de circonstances inhabituelles ; nous appelons si nous prévoyons un retard. Chaque créneau compte un nombre limité de livraisons : lorsqu’il est complet, il n’est plus proposé.</p>
<p>Nous ne pouvons pas garantir une heure précise à l’intérieur d’un créneau. Si le moment compte (un petit-déjeuner d’anniversaire, une arrivée à l’hôtel), précisez-le dans les instructions de livraison et nous ferons de notre mieux pour organiser la tournée en conséquence.</p>

<h3>4. Frais de livraison</h3>
<table>
<thead><tr><th>Livraison</th><th>Frais</th></tr></thead>
<tbody>
<tr><td>Marrakech et environs, en main propre</td><td>De 30 à 80 MAD selon la zone</td></tr>
<tr><td>Marrakech, commandes dès 600 MAD d’achats</td><td>Offerte</td></tr>
<tr><td>Créneau du soir, 19 h – 21 h</td><td>Supplément de 30 MAD</td></tr>
<tr><td>Autres villes, par transporteur, le lendemain</td><td>De 90 à 150 MAD, minimum de commande de 250 à 300 MAD selon la ville</td></tr>
</tbody>
</table>
<p>Les frais dépendent de la zone, de la date et du créneau, et sont toujours affichés avant le paiement. Les prix sont en MAD, toutes taxes comprises.</p>

<h3>5. Préparation de votre commande</h3>
<p>Chaque composition est réalisée à la main le jour de la livraison, puis vérifiée au regard de votre commande avant de quitter l’atelier. La carte est écrite à la main, gratuitement, avec le message que vous nous avez confié.</p>

<h3>6. Substitutions</h3>
<p>Les fleurs suivent les saisons et le marché change chaque jour. Si une fleur, une couleur d’emballage ou un article n’est pas disponible, nous le remplaçons par un autre de <strong>même style et de même couleur, d’une valeur égale ou supérieure</strong>, sans supplément. Si la substitution modifie sensiblement la composition (une autre fleur principale ou une autre couleur, par exemple), nous vous contactons avant la livraison et vous pouvez choisir un autre produit ou annuler avec un remboursement intégral.</p>

<h3>7. Coordonnées du destinataire</h3>
<p>Vous devez indiquer le nom complet du destinataire, une adresse complète et un numéro de téléphone qui répondra. Une adresse complète comprend :</p>
<ul>
<li>dans la médina : le derb, le nom de la maison ou du riad, la porte la plus proche ou un repère connu ;</li>
<li>dans une résidence : le nom de la résidence, l’immeuble, l’étage et le numéro d’appartement ;</li>
<li>pour une villa ou une adresse hors de la ville : la route, un repère et, si possible, une localisation partagée sur WhatsApp ;</li>
<li>pour un hôtel ou un riad : son nom et le nom du client tel qu’il figure sur la réservation.</li>
</ul>
<p>Nous appelons le destinataire pour confirmer sa présence. Si vous souhaitez une surprise, dites-le-nous : nous ne dirons pas pourquoi nous appelons.</p>

<h3>8. Livraisons dans la médina</h3>
<p>De nombreuses ruelles de la médina ne sont accessibles ni en voiture ni en scooter. Notre livreur poursuit alors à pied depuis l’accès le plus proche, ou appelle le destinataire pour le retrouver à un repère voisin. Pour un riad ou une maison d’hôtes, la commande est remise à la réception ou au responsable, sauf si vous demandez qu’elle soit remise au client en personne. Tenez-en compte en choisissant le créneau.</p>

<h3>9. Destinataire absent ou injoignable</h3>
<ul>
<li>Si personne ne répond à l’adresse, le livreur appelle le destinataire, puis vous.</li>
<li>Avec l’accord du destinataire, nous pouvons laisser la commande à un voisin, à une réception ou à un gardien.</li>
<li>Si personne n’est joignable, nous rapportons les fleurs à l’atelier, les gardons dans l’eau et vous contactons pour convenir d’une nouvelle livraison le jour même ou le lendemain.</li>
<li>Une seconde livraison est facturée au tarif de la zone. Si aucune nouvelle livraison ne peut être convenue dans les 24 heures, la commande est considérée comme livrée et n’est pas remboursée, des fleurs fraîches ne pouvant être conservées.</li>
</ul>

<h3>10. Refus</h3>
<p>Si le destinataire refuse la commande, nous vous prévenons et la gardons 24 heures au cas où vous souhaiteriez l’envoyer à quelqu’un d’autre (frais de seconde livraison applicables). Une commande refusée n’est pas remboursée, sauf si le refus est dû à un problème du produit.</p>

<h3>11. Adresse erronée ou incomplète</h3>
<p>Si l’adresse est erronée ou incomplète, nous essayons de joindre le destinataire et vous-même pour la corriger. Une livraison retardée ou rendue impossible par une adresse erronée n’engage pas notre responsabilité ; une nouvelle livraison à l’adresse corrigée est facturée au tarif de la zone concernée, et les règles de la section 9 s’appliquent.</p>

<h3>12. Hôpitaux, hôtels, bureaux et événements</h3>
<p>Nous livrons à l’accueil, sauf si le destinataire vient récupérer la commande. Certains hôpitaux et cliniques n’acceptent pas les fleurs dans certains services ; nous vous appelons alors pour convenir d’une autre solution, comme une livraison au domicile du patient ou un cadeau sans fleurs. Les bureaux sont livrés pendant leurs heures d’ouverture. Pour les événements, l’heure de livraison est fixée dans le devis.</p>

<h3>13. Livraisons dans les autres villes</h3>
<p>Les commandes pour les autres villes sont préparées à Marrakech et confiées à nos transporteurs partenaires, qui livrent le lendemain en journée, sans choix de créneau. Le transporteur contacte le destinataire par téléphone pour organiser la remise. La composition est emballée pour le transport ; les fleurs peuvent arriver un peu moins ouvertes qu’au départ et s’ouvrent en une journée dans l’eau. Si le transporteur ne peut pas remettre la commande, les règles de cette politique relatives à l’absence, au refus et à l’adresse erronée s’appliquent.</p>

<h3>14. Remise</h3>
<p>La commande est livrée lorsqu’elle est remise au destinataire ou à la personne qui l’accepte pour lui (un membre du foyer, un voisin, une réception ou un gardien). Jusque-là, elle reste sous notre responsabilité.</p>

<h3>15. Preuve de livraison</h3>
<p>Lorsqu’une commande est livrée, nous la marquons comme terminée et vous recevez un e-mail. Sur demande, nous pouvons vous envoyer une photo de la livraison si le destinataire l’accepte.</p>

<h3>16. Modifier une livraison</h3>
<p>Vous pouvez modifier la date, le créneau ou l’adresse gratuitement tant que nous n’avons pas commencé à préparer la commande, en nous écrivant avec votre numéro de commande. Si la nouvelle adresse se trouve dans une autre zone, la différence de frais de livraison s’applique. Une fois la préparation commencée, nous essayons d’accepter le changement lorsque la tournée le permet.</p>

<h3>17. Retards et force majeure</h3>
<p>Nous ne sommes pas responsables des retards dus à des événements indépendants de notre volonté, comme des intempéries exceptionnelles, des fermetures de routes, des grèves ou des manifestations publiques. Nous vous tenons toujours informé et convenons avec vous d’un nouvel horaire.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>توضح هذه السياسة كيف نوصل طلباتك، وهي مكمّلة للشروط والأحكام. والمناطق والرسوم والفترات المتاحة لعنوان وتاريخ معيّنين هي دائماً تلك التي تظهر عند إتمام الطلب.</p>

<h3>1. مناطق التوصيل</h3>
<p>نوصل باليد في كل أنحاء مراكش وضواحيها المذكورة عند إتمام الطلب. ونوصل في اليوم التالي، عبر شركاء النقل، إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة وغيرها من المدن المعروضة عند إتمام الطلب. إن لم يكن عنوانك ضمنها، فراسلنا قبل الطلب.</p>
<p>نوصل داخل المغرب فقط، ويمكنك الطلب من أي بلد في العالم لمستلم في المغرب.</p>

<h3>2. الأيام والساعات وآخر الآجال</h3>
<ul>
<li>نوصل كل أيام الأسبوع من 10:00 إلى 21:00، باستثناء الأيام التي نعلن إغلاقنا فيها (كفاتح يناير مثلاً).</li>
<li><strong>في اليوم نفسه بمراكش:</strong> يمكن توصيل الطلبات المؤكدة والمدفوعة قبل الساعة <strong>15:00</strong> (بتوقيت المغرب) في اليوم نفسه. أما بعض المناطق البعيدة، كطريق أوريكا وتامنصورت، فآخر أجل فيها هو <strong>13:00</strong>. ولا تعرض صفحة الطلب إلا التواريخ والفترات التي لا تزال متاحة.</li>
<li><strong>المدن الأخرى:</strong> توصيل في اليوم التالي خلال النهار، دون اختيار الفترة، للطلبات قبل الساعة 15:00.</li>
<li>في أيام الذروة (عيد الحب، وعيد الأم، وغيرها مما نعلن عنه على الموقع)، قد تتغير الفترات وآخر الآجال والرسوم، وتظهر عند إتمام الطلب. والطلب قبل بضعة أيام هو أفضل طريقة لضمان فترة توصيل.</li>
<li>ويمكنك أيضاً الطلب قبل أسابيع لتاريخ تختاره.</li>
</ul>

<h3>3. فترات التوصيل</h3>
<p>في مراكش تختار فترة عند إتمام الطلب: 10:00–13:00 أو 13:00–16:00 أو 16:00–19:00 أو 19:00–21:00، ونوصل خلال الفترة المختارة. قد نصل خارجها بقليل بسبب حركة السير أو ظروف استثنائية، ونتصل بك إن توقعنا تأخيراً. ولكل فترة عدد محدود من التوصيلات، وحين تمتلئ لا تعود متاحة.</p>
<p>لا يمكننا الالتزام بساعة محددة داخل الفترة. وإن كان التوقيت مهماً (فطور عيد ميلاد، أو وصول إلى فندق)، فاذكره في تعليمات التوصيل وسنبذل جهدنا لتنظيم الجولة على أساسه.</p>

<h3>4. رسوم التوصيل</h3>
<table>
<thead><tr><th>التوصيل</th><th>الرسوم</th></tr></thead>
<tbody>
<tr><td>مراكش وضواحيها، باليد</td><td>من 30 إلى 80 درهماً حسب المنطقة</td></tr>
<tr><td>مراكش، للطلبات ابتداءً من 600 درهم من المشتريات</td><td>مجاناً</td></tr>
<tr><td>الفترة المسائية، 19:00–21:00</td><td>زيادة قدرها 30 درهماً</td></tr>
<tr><td>المدن الأخرى، عبر شركاء النقل، في اليوم التالي</td><td>من 90 إلى 150 درهماً، مع حد أدنى للطلب من 250 إلى 300 درهم حسب المدينة</td></tr>
</tbody>
</table>
<p>تتوقف الرسوم على المنطقة والتاريخ والفترة، وتظهر دائماً قبل الدفع. والأسعار بالدرهم وتشمل جميع الضرائب.</p>

<h3>5. تحضير طلبك</h3>
<p>يُصنع كل تنسيق باليد يوم التوصيل، ثم يُراجَع مقارنةً بطلبك قبل أن يغادر المحل. وتُكتب البطاقة بخط اليد مجاناً بالرسالة التي أعطيتنا إياها.</p>

<h3>6. الاستبدال</h3>
<p>الزهور موسمية والسوق يتغير كل يوم. إذا لم تتوفر زهرة أو لون تغليف أو قطعة ما، نستبدلها بأخرى من <strong>الطابع واللون نفسيهما وبقيمة مساوية أو أعلى</strong>، دون أي زيادة. وإذا غيّر الاستبدال التنسيق بشكل كبير (زهرة أساسية أو لون مختلف مثلاً)، نتواصل معك قبل التوصيل، ويمكنك اختيار منتج آخر أو الإلغاء مع ردّ المبلغ كاملاً.</p>

<h3>7. بيانات المستلم</h3>
<p>يجب أن تعطينا الاسم الكامل للمستلم، وعنواناً كاملاً، ورقم هاتف يُجاب عليه. ويشمل العنوان الكامل:</p>
<ul>
<li>في المدينة العتيقة: الدرب، واسم الدار أو الرياض، وأقرب باب أو علامة معروفة؛</li>
<li>في إقامة سكنية: اسم الإقامة، والعمارة، والطابق، ورقم الشقة؛</li>
<li>لفيلا أو عنوان خارج المدينة: الطريق، وعلامة مميزة، وإن أمكن موقعاً مشاركاً عبر WhatsApp؛</li>
<li>لفندق أو رياض: اسمه واسم النزيل كما هو في الحجز.</li>
</ul>
<p>نتصل بالمستلم للتأكد من وجوده. وإن أردت أن تكون الهدية مفاجأة، فأخبرنا ولن نذكر سبب الاتصال.</p>

<h3>8. التوصيل داخل المدينة العتيقة</h3>
<p>كثير من أزقة المدينة العتيقة لا تصلها السيارات ولا الدراجات النارية. يواصل سائقنا حينها سيراً على الأقدام من أقرب مدخل، أو يتصل بالمستلم ليلتقيه عند علامة قريبة. وفي الرياضات ودور الضيافة يُسلَّم الطلب إلى الاستقبال أو المسؤول، إلا إذا طلبت تسليمه للنزيل شخصياً. فخذ ذلك في الحسبان عند اختيار الفترة.</p>

<h3>9. غياب المستلم أو تعذّر الاتصال به</h3>
<ul>
<li>إذا لم يُجب أحد في العنوان، يتصل السائق بالمستلم ثم بك.</li>
<li>بموافقة المستلم، يمكننا ترك الطلب لدى جار أو في الاستقبال أو لدى الحارس.</li>
<li>إذا تعذّر الوصول إلى أي أحد، نعيد الزهور إلى المحل ونضعها في الماء، ونتواصل معك للاتفاق على توصيل جديد في اليوم نفسه أو في اليوم التالي.</li>
<li>يُحتسب التوصيل الثاني برسوم التوصيل الخاصة بالمنطقة. وإذا تعذّر الاتفاق على توصيل جديد خلال 24 ساعة، يُعتبر الطلب مُسلَّماً ولا يُردّ مبلغه، لأن الزهور الطبيعية لا يمكن حفظها.</li>
</ul>

<h3>10. الرفض</h3>
<p>إذا رفض المستلم الطلب، نخبرك ونحتفظ به 24 ساعة في حال أردت إرساله إلى شخص آخر (تُحتسب رسوم التوصيل الثاني). ولا يُردّ مبلغ الطلب المرفوض، إلا إذا كان الرفض بسبب مشكلة في المنتج.</p>

<h3>11. العنوان الخاطئ أو الناقص</h3>
<p>إذا كان العنوان خاطئاً أو ناقصاً، نحاول الوصول إلى المستلم وإليك لتصحيحه. ولا نتحمل مسؤولية تأخر التوصيل أو تعذّره بسبب عنوان خاطئ، ويُحتسب التوصيل الجديد إلى العنوان المصحَّح برسوم المنطقة المعنية، وتسري قواعد الفقرة 9.</p>

<h3>12. المستشفيات والفنادق والمكاتب والمناسبات</h3>
<p>نوصل إلى مكتب الاستقبال، إلا إذا جاء المستلم لتسلّم الطلب. بعض المستشفيات والمصحات لا تقبل الزهور في بعض الأقسام، وفي هذه الحالة نتصل بك للاتفاق على حل آخر، كالتوصيل إلى بيت المريض أو هدية دون زهور. ونوصل إلى المكاتب خلال ساعات عملها. أما المناسبات فيُحدَّد وقت التوصيل في عرض السعر.</p>

<h3>13. التوصيل إلى المدن الأخرى</h3>
<p>تُحضَّر طلبات المدن الأخرى في مراكش وتُسلَّم إلى شركائنا في النقل، الذين يوصلونها في اليوم التالي خلال النهار، دون اختيار الفترة. يتصل الناقل بالمستلم هاتفياً لترتيب التسليم. يُغلَّف التنسيق للنقل، وقد تصل الزهور أقل تفتّحاً بقليل مما كانت عليه عند خروجها، ثم تتفتح خلال يوم في الماء. وإذا تعذّر على الناقل تسليم الطلب، تسري قواعد هذه السياسة المتعلقة بغياب المستلم ورفضه والعنوان الخاطئ.</p>

<h3>14. التسليم</h3>
<p>يُعتبر الطلب مُسلَّماً حين يُسلَّم إلى المستلم أو إلى من يقبله نيابةً عنه (أحد أفراد الأسرة، أو جار، أو الاستقبال، أو الحارس). وإلى ذلك الحين يبقى تحت مسؤوليتنا.</p>

<h3>15. إثبات التوصيل</h3>
<p>حين يُسلَّم الطلب، نسجّله مكتملاً وتصلك رسالة عبر البريد الإلكتروني. ويمكننا عند الطلب أن نرسل إليك صورة للتسليم إذا وافق المستلم.</p>

<h3>16. تعديل التوصيل</h3>
<p>يمكنك تغيير التاريخ أو الفترة أو العنوان دون مقابل ما دمنا لم نبدأ تحضير الطلب، بمراسلتنا مع رقم الطلب. وإن كان العنوان الجديد في منطقة أخرى، يُحتسب فرق رسوم التوصيل. وبعد بدء التحضير نحاول تلبية التغيير إن سمحت الجولة.</p>

<h3>17. التأخير والقوة القاهرة</h3>
<p>لسنا مسؤولين عن التأخير الناتج عن أحداث خارجة عن إرادتنا، كالأحوال الجوية القصوى أو إغلاق الطرق أو الإضرابات أو التظاهرات العامة. ونبقيك دائماً على اطلاع ونتفق معك على موعد جديد.</p>
HTML
				,
			),
		),

		/* ------------------------------------------------------------- faq */
		array(
			'type'  => 'faq',
			'tone'  => 'paper',
			'title' => array(
				'en' => 'Delivery, {briefly}',
				'fr' => 'La livraison, {en bref}',
				'ar' => 'التوصيل {باختصار}',
			),
			'lead'  => array(
				'en' => 'Quick answers before you choose a date and a slot. The policy above is the text that applies.',
				'fr' => 'Des réponses rapides avant de choisir une date et un créneau. Le texte qui s’applique reste la politique ci-dessus.',
				'ar' => 'أجوبة سريعة قبل أن تختار التاريخ والفترة. والنص المعتمد هو السياسة أعلاه.',
			),
			'items' => array(
				array(
					'q' => array(
						'en' => 'It is past 15:00. Can you still deliver today?',
						'fr' => 'Il est plus de 15 h. Pouvez-vous encore livrer aujourd’hui ?',
						'ar' => 'تجاوزت الساعة 15:00، فهل يمكنكم التوصيل اليوم؟',
					),
					'a' => array(
						'en' => '<p>The checkout then offers tomorrow as the first date. Write to us on WhatsApp: when a slot is still free on the route, we tell you.</p>',
						'fr' => '<p>La commande propose alors le lendemain comme première date. Écrivez-nous sur WhatsApp : si un créneau reste libre sur la tournée, nous vous le disons.</p>',
						'ar' => '<p>تعرض صفحة الطلب حينها الغد كأقرب تاريخ. راسلنا عبر WhatsApp، وإن بقيت فترة متاحة في الجولة نخبرك بذلك.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can you deliver to a riad in the medina?',
						'fr' => 'Livrez-vous dans un riad de la médina ?',
						'ar' => 'هل توصلون إلى رياض في المدينة العتيقة؟',
					),
					'a' => array(
						'en' => '<p>Yes. Give us the riad’s name, the derb and the nearest gate. Where cars cannot pass, our driver walks the last part of the way.</p>',
						'fr' => '<p>Oui. Indiquez-nous le nom du riad, le derb et la porte la plus proche. Là où les voitures ne passent pas, notre livreur termine le trajet à pied.</p>',
						'ar' => '<p>نعم. أعطنا اسم الرياض والدرب وأقرب باب، وحيث لا تمر السيارات يكمل سائقنا الطريق سيراً على الأقدام.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can it stay a surprise?',
						'fr' => 'Peut-on garder la surprise ?',
						'ar' => 'هل يمكن أن تبقى الهدية مفاجأة؟',
					),
					'a' => array(
						'en' => '<p>Yes. Tell us in the delivery instructions. We still call the recipient to make sure they are there, without saying why.</p>',
						'fr' => '<p>Oui. Précisez-le dans les instructions de livraison. Nous appelons tout de même le destinataire pour nous assurer de sa présence, sans dire pourquoi.</p>',
						'ar' => '<p>نعم. اذكر ذلك في تعليمات التوصيل. نتصل بالمستلم مع ذلك للتأكد من وجوده، دون أن نذكر السبب.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'What happens if nobody is home?',
						'fr' => 'Que se passe-t-il si personne n’est là ?',
						'ar' => 'ماذا يحدث إن لم يكن أحد في البيت؟',
					),
					'a' => array(
						'en' => '<p>We call the recipient, then you. The flowers can be left with a neighbour or a guard with their agreement, or come back to the workshop in water until a new delivery, charged at the area’s fee.</p>',
						'fr' => '<p>Nous appelons le destinataire, puis vous. Les fleurs peuvent être laissées à un voisin ou à un gardien avec son accord, ou revenir à l’atelier dans l’eau jusqu’à une nouvelle livraison, facturée au tarif de la zone.</p>',
						'ar' => '<p>نتصل بالمستلم ثم بك. يمكن ترك الزهور لدى جار أو حارس بموافقته، أو إعادتها إلى المحل في الماء إلى حين توصيل جديد برسوم المنطقة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Do you deliver outside Marrakech?',
						'fr' => 'Livrez-vous en dehors de Marrakech ?',
						'ar' => 'هل توصلون خارج مراكش؟',
					),
					'a' => array(
						'en' => '<p>Yes, the next day by courier to Casablanca, Rabat, Tangier, Agadir, Fez, Essaouira and the other cities offered at checkout, without a choice of slot.</p>',
						'fr' => '<p>Oui, le lendemain par transporteur à Casablanca, Rabat, Tanger, Agadir, Fès, Essaouira et dans les autres villes proposées à la commande, sans choix de créneau.</p>',
						'ar' => '<p>نعم، في اليوم التالي عبر شركاء النقل إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة وغيرها من المدن المعروضة عند الطلب، دون اختيار الفترة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'I live abroad. Can I send flowers to my mother in Marrakech?',
						'fr' => 'J’habite à l’étranger. Puis-je envoyer des fleurs à ma mère à Marrakech ?',
						'ar' => 'أقيم خارج المغرب، فهل يمكنني إرسال زهور إلى أمي في مراكش؟',
					),
					'a' => array(
						'en' => '<p>Yes. Order online from anywhere, pay in MAD by card, and we deliver by hand with your message written on the card.</p>',
						'fr' => '<p>Oui. Commandez en ligne depuis n’importe quel pays, payez en MAD par carte, et nous livrons en main propre avec votre message écrit sur la carte.</p>',
						'ar' => '<p>نعم. اطلب عبر الموقع من أي بلد، وادفع بالدرهم ببطاقتك، ونوصل الطلب باليد مع رسالتك مكتوبة على البطاقة.</p>',
					),
				),
			),
		),

		/* ------------------------------------------------------------- cta */
		array(
			'type'  => 'cta',
			'tone'  => 'majorelle',
			'title' => array(
				'en' => 'Before {15:00}, today',
				'fr' => 'Avant {15 h}, aujourd’hui',
				'ar' => 'قبل {15:00}، اليوم نفسه',
			),
			'body'  => array(
				'en' => '<p>Choose the bouquet, the slot and the words for the card. We prepare it by hand and bring it to the door, anywhere in Marrakech, between 10:00 and 21:00.</p>',
				'fr' => '<p>Choisissez le bouquet, le créneau et les mots de la carte. Nous le préparons à la main et le portons jusqu’à la porte, partout à Marrakech, entre 10 h et 21 h.</p>',
				'ar' => '<p>اختر الباقة والفترة وكلمات البطاقة، فنحضّرها باليد ونوصلها إلى الباب في أي مكان بمراكش، بين 10:00 و21:00.</p>',
			),
			'cta'   => array(
				array(
					'label' => array( 'en' => 'Shop the flowers', 'fr' => 'Voir les fleurs', 'ar' => 'تصفّح الزهور' ),
					'link'  => 'wc:shop',
				),
				array(
					'label' => array( 'en' => 'Ask on WhatsApp', 'fr' => 'Demander sur WhatsApp', 'ar' => 'اسأل عبر WhatsApp' ),
					'link'  => 'wa',
				),
			),
			'image' => 'product:bouquet-of-25-red-roses',
		),
	),
);
