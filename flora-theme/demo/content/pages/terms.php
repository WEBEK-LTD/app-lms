<?php
/**
 * Demo page: Terms & conditions of sale (Morocco, Law 31-08).
 *
 * The shop's legal and contact details come from Flora Admin › General ›
 * Shop details ([yf_store] tags): what is left empty is left out. Have the
 * text checked by a lawyer.
 * Set as the WooCommerce terms page on import.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'en' => array(
		'title'   => 'Terms & conditions',
		'slug'    => 'terms',
		'excerpt' => 'The terms that apply to every order placed on the Kech Flora website.',
		'desc'    => 'Terms and conditions of sale of Kech Flora, Marrakech: orders, prices in MAD, payment, delivery, substitutions, cancellation and complaints.',
		'content' => <<<'HTML'
<p><em>Last updated: 10 December 2026</em></p>

<h2>1. Who we are</h2>
<p>This website is operated by [yf_store field="legal_name"][yf_store_if field="legal_form"], [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"], registered at the Trade Register under number [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"], ICE [yf_store field="ice"][/yf_store_if][yf_store_if field="if"], IF [yf_store field="if"][/yf_store_if][yf_store_if field="address"], located at [yf_store field="address"][/yf_store_if] ([yf_store_if field="legal_name"]“[yf_store field="name"]”, [/yf_store_if]“we”).[yf_store_if field="email|phone"] Contact: [yf_store field="email,phone" link="1"].[/yf_store_if]</p>

<h2>2. Scope</h2>
<p>These terms apply to every order placed on this website by a customer (“you”), for delivery to yourself or to another person (the “recipient”). By placing an order you accept them. They apply together with our Delivery &amp; shipping policy, our Refund &amp; replacement policy and our Privacy policy. Orders for weddings and events are also governed by the quote we send you.</p>

<h2>3. Our products</h2>
<p>Our flowers are natural products, prepared by hand on the day of delivery. Photos show a design as we usually make it; the shade, size and opening of the flowers, and the colour of the wrapping, may vary with the season and the market. When a flower or an item is not available, we replace it with one of the same style and colour and of equal or higher value, as described in our Delivery &amp; shipping policy. Chocolates, cakes, perfumes and other products are subject to availability; we may replace them with a product of equal or higher value and similar type, and we will tell you if the difference is significant.</p>

<h2>4. Prices</h2>
<p>Prices are in Moroccan dirhams (MAD) and include all taxes. Delivery fees depend on the delivery area, date and time slot and are shown before you pay. Prices shown in another currency are for information; the amount charged is the amount in MAD, converted by your bank or card issuer, who may add its own fees. We may change our prices at any time; the price that applies is the one shown when you confirm your order.</p>

<h2>5. Placing an order</h2>
<p>You choose your products, the delivery date and slot, enter the recipient’s details and the card message, and confirm the order with an obligation to pay. The contract is formed when we send you the order confirmation by email. We may refuse or cancel an order, with a full refund, if the delivery address is outside our areas, if a product is unavailable with no reasonable substitute, if payment is refused, or in case of a suspected fraud.</p>
<p>You are responsible for the accuracy of the details you give us, in particular the recipient’s name, address and phone number.</p>

<h2>6. Payment</h2>
<p>Payment is made online through the payment methods shown at checkout, processed by [yf_store field="payment_provider" fallback="our payment provider"]. Your order is prepared once payment is confirmed. Where cash on delivery is offered, it is shown at checkout with its conditions.</p>

<h2>7. Delivery</h2>
<p>We deliver in Marrakech the same day for orders placed before 15:00 (13:00 for some outer areas), and the next day in other Moroccan cities served by our courier partners. Dates, slots, the absent-recipient and wrong-address rules are set out in our Delivery &amp; shipping policy. Delivery times are respected as far as possible; a short delay caused by traffic, weather or events outside our control does not give right to compensation, but we will always keep you informed.</p>

<h2>8. Cancellation and changes</h2>
<p>You can cancel or change your order free of charge until we start preparing it, by writing to us with your order number. Once preparation has started, the order can no longer be cancelled, but we will try to change the card message or the delivery slot when the route allows.</p>

<h2>9. Right of withdrawal</h2>
<p>Under Article 38 of Law No. 31-08 on consumer protection, the right of withdrawal does not apply to goods that are likely to deteriorate or expire rapidly, such as fresh flowers, cakes and food, nor to goods made to your specifications or clearly personalised. For other non-perishable products that have not been opened or used, such as a sealed perfume or a plush toy, you may withdraw within 7 days of delivery by writing to us; return costs are at your expense and we refund the product within 15 days of receiving it back.</p>

<h2>10. Complaints and replacements</h2>
<p>If a product arrives damaged, not fresh or clearly different from your order, tell us within 24 hours of delivery with a photo. We will replace it or refund you as set out in our Refund &amp; replacement policy. This does not affect your statutory rights.</p>

<h2>11. Weddings, events and custom orders</h2>
<p>For events and custom work, we send you a written quote. The booking is confirmed by a deposit of 50% of the quote; the balance is due no later than 3 days before the event. If you cancel more than 30 days before the event, the deposit is refunded minus any costs already incurred; if you cancel later, the deposit is kept. Changes in the number of pieces are possible until 7 days before the event.</p>

<h2>12. Liability</h2>
<p>We are responsible for the proper performance of your order. We are not responsible for delays or failures caused by incorrect information you gave us, by the recipient’s absence or refusal, or by events beyond our reasonable control (force majeure). Some flowers and plants can be harmful to pets or cause allergies; please let us know when you order if this is a concern.</p>

<h2>13. Intellectual property</h2>
<p>The website, its texts, photographs and designs belong to Kech Flora or its partners and may not be reproduced without our permission.</p>

<h2>14. Personal data</h2>
<p>We process your personal data and the recipient’s as described in our Privacy policy, in accordance with Law No. 09-08.</p>

<h2>15. Applicable law and disputes</h2>
<p>These terms are governed by Moroccan law. In case of a dispute, please contact us first: most problems are solved with a message. Failing an amicable solution, the competent courts of Marrakech will have jurisdiction, without prejudice to the protective rules that apply to consumers, including those of the country where you live if you are a consumer resident in the European Union.</p>
HTML
		,
	),
	'fr' => array(
		'title'   => 'Conditions générales de vente',
		'slug'    => 'conditions-generales',
		'excerpt' => 'Les conditions qui s’appliquent à toute commande passée sur le site Kech Flora.',
		'desc'    => 'Conditions générales de vente de Kech Flora, Marrakech : commandes, prix en MAD, paiement, livraison, remplacements, annulation et réclamations.',
		'content' => <<<'HTML'
<p><em>Dernière mise à jour : 10 décembre 2026</em></p>

<h2>1. Qui sommes-nous</h2>
<p>Ce site est exploité par [yf_store field="legal_name"][yf_store_if field="legal_form"], [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"], immatriculée au registre du commerce sous le numéro [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"], ICE [yf_store field="ice"][/yf_store_if][yf_store_if field="if"], IF [yf_store field="if"][/yf_store_if][yf_store_if field="address"], dont l’adresse est [yf_store field="address"][/yf_store_if] ([yf_store_if field="legal_name"]« [yf_store field="name"] », [/yf_store_if]« nous »).[yf_store_if field="email|phone"] Contact : [yf_store field="email,phone" link="1"].[/yf_store_if]</p>

<h2>2. Champ d’application</h2>
<p>Les présentes conditions s’appliquent à toute commande passée sur ce site par un client (« vous »), livrée à vous-même ou à une autre personne (le « destinataire »). En passant commande, vous les acceptez. Elles s’appliquent avec notre politique de livraison, notre politique de remboursement et de remplacement et notre politique de confidentialité. Les commandes pour mariages et événements sont également régies par le devis que nous vous adressons.</p>

<h2>3. Nos produits</h2>
<p>Nos fleurs sont des produits naturels, préparés à la main le jour de la livraison. Les photos montrent une composition telle que nous la réalisons habituellement ; la teinte, la taille et l’ouverture des fleurs, ainsi que la couleur de l’emballage, peuvent varier selon la saison et le marché. Lorsqu’une fleur ou un article n’est pas disponible, nous le remplaçons par un équivalent de même style et de même couleur, de valeur égale ou supérieure, comme décrit dans notre politique de livraison. Chocolats, gâteaux, parfums et autres produits sont proposés dans la limite des stocks ; nous pouvons les remplacer par un produit de même type et de valeur égale ou supérieure, et nous vous prévenons si la différence est importante.</p>

<h2>4. Prix</h2>
<p>Les prix sont indiqués en dirhams marocains (MAD), toutes taxes comprises. Les frais de livraison dépendent de la zone, de la date et du créneau, et s’affichent avant le paiement. Les prix affichés dans une autre devise sont indicatifs ; le montant débité est le montant en MAD, converti par votre banque ou l’émetteur de votre carte, qui peut appliquer ses propres frais. Nous pouvons modifier nos prix à tout moment ; le prix applicable est celui affiché lors de la validation de votre commande.</p>

<h2>5. Commande</h2>
<p>Vous choisissez vos produits, la date et le créneau de livraison, saisissez les coordonnées du destinataire et le message de la carte, puis validez la commande avec obligation de paiement. Le contrat est conclu à l’envoi de la confirmation de commande par e-mail. Nous pouvons refuser ou annuler une commande, avec remboursement intégral, si l’adresse est hors de nos zones, si un produit est indisponible sans remplacement raisonnable, si le paiement est refusé ou en cas de suspicion de fraude.</p>
<p>Vous êtes responsable de l’exactitude des informations fournies, en particulier du nom, de l’adresse et du téléphone du destinataire.</p>

<h2>6. Paiement</h2>
<p>Le paiement s’effectue en ligne par les moyens proposés à la commande, traités par [yf_store field="payment_provider" fallback="notre prestataire de paiement"]. Votre commande est préparée une fois le paiement confirmé. Lorsque le paiement à la livraison est proposé, il apparaît à la commande avec ses conditions.</p>

<h2>7. Livraison</h2>
<p>Nous livrons à Marrakech le jour même pour toute commande passée avant 15 h (13 h pour certaines zones éloignées), et le lendemain dans les autres villes du Maroc desservies par nos transporteurs partenaires. Dates, créneaux, règles en cas d’absence du destinataire ou d’adresse erronée figurent dans notre politique de livraison. Les horaires sont respectés autant que possible ; un léger retard dû à la circulation, à la météo ou à un événement indépendant de notre volonté ne donne pas droit à indemnisation, mais nous vous tenons toujours informé.</p>

<h2>8. Annulation et modification</h2>
<p>Vous pouvez annuler ou modifier votre commande sans frais tant que nous n’avons pas commencé à la préparer, en nous écrivant avec votre numéro de commande. Une fois la préparation commencée, la commande ne peut plus être annulée, mais nous essayons de modifier le message de la carte ou le créneau lorsque la tournée le permet.</p>

<h2>9. Droit de rétractation</h2>
<p>Conformément à l’article 38 de la loi n° 31-08 édictant des mesures de protection du consommateur, le droit de rétractation ne s’applique pas aux biens susceptibles de se détériorer ou de se périmer rapidement, comme les fleurs fraîches, les gâteaux et les denrées alimentaires, ni aux biens confectionnés selon vos spécifications ou nettement personnalisés. Pour les autres produits non périssables, non ouverts et non utilisés, comme un parfum sous blister ou une peluche, vous pouvez vous rétracter dans les 7 jours suivant la livraison en nous écrivant ; les frais de retour sont à votre charge et nous remboursons le produit dans les 15 jours suivant sa réception.</p>

<h2>10. Réclamations et remplacements</h2>
<p>Si un produit arrive abîmé, défraîchi ou nettement différent de votre commande, prévenez-nous dans les 24 heures suivant la livraison, photo à l’appui. Nous le remplaçons ou vous remboursons selon notre politique de remboursement et de remplacement. Ceci ne porte pas atteinte à vos droits légaux.</p>

<h2>11. Mariages, événements et commandes sur mesure</h2>
<p>Pour les événements et les créations sur mesure, nous vous adressons un devis écrit. La réservation est confirmée par un acompte de 50 % du devis ; le solde est dû au plus tard 3 jours avant l’événement. En cas d’annulation plus de 30 jours avant l’événement, l’acompte est remboursé, déduction faite des frais déjà engagés ; au-delà, il reste acquis. Le nombre de pièces peut être modifié jusqu’à 7 jours avant l’événement.</p>

<h2>12. Responsabilité</h2>
<p>Nous sommes responsables de la bonne exécution de votre commande. Nous ne sommes pas responsables des retards ou échecs dus à des informations inexactes que vous nous avez fournies, à l’absence ou au refus du destinataire, ou à des événements échappant à notre contrôle raisonnable (force majeure). Certaines fleurs et plantes peuvent être nocives pour les animaux ou provoquer des allergies : signalez-le-nous à la commande si nécessaire.</p>

<h2>13. Propriété intellectuelle</h2>
<p>Le site, ses textes, photographies et créations appartiennent à Kech Flora ou à ses partenaires et ne peuvent être reproduits sans notre autorisation.</p>

<h2>14. Données personnelles</h2>
<p>Nous traitons vos données personnelles et celles du destinataire comme décrit dans notre politique de confidentialité, conformément à la loi n° 09-08.</p>

<h2>15. Droit applicable et litiges</h2>
<p>Les présentes conditions sont régies par le droit marocain. En cas de litige, contactez-nous d’abord : la plupart des problèmes se règlent par un simple message. À défaut de solution amiable, les tribunaux compétents de Marrakech seront saisis, sans préjudice des règles protectrices applicables aux consommateurs, y compris celles de votre pays de résidence si vous êtes un consommateur résidant dans l’Union européenne.</p>
HTML
		,
	),
	'ar' => array(
		'title'   => 'الشروط والأحكام',
		'slug'    => 'الشروط-والأحكام',
		'excerpt' => 'الشروط التي تسري على كل طلب يتم عبر موقع Kech Flora.',
		'desc'    => 'الشروط العامة للبيع لدى Kech Flora في مراكش: الطلبات، والأسعار بالدرهم، والدفع، والتوصيل، والاستبدال، والإلغاء، والشكايات.',
		'content' => <<<'HTML'
<p><em>آخر تحديث: 10 ديسمبر 2026</em></p>

<h2>1. من نحن</h2>
<p>تستغل هذا الموقع [yf_store field="legal_name"][yf_store_if field="legal_form"]، [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"]، المسجلة في السجل التجاري تحت رقم [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"]، رقم التعريف الموحد [yf_store field="ice"][/yf_store_if][yf_store_if field="if"]، والتعريف الضريبي [yf_store field="if"][/yf_store_if][yf_store_if field="address"]، وعنوانها [yf_store field="address"][/yf_store_if] ([yf_store_if field="legal_name"]«[yf_store field="name"]» أو [/yf_store_if]«نحن»).[yf_store_if field="email|phone"] للتواصل: [yf_store field="email,phone" link="1"].[/yf_store_if]</p>

<h2>2. نطاق التطبيق</h2>
<p>تسري هذه الشروط على كل طلب يتم عبر هذا الموقع من طرف زبون («أنت»)، سواء كان التوصيل إليك أو إلى شخص آخر («المستلم»). بإتمامك الطلب فإنك تقبلها. وتسري إلى جانب سياسة التوصيل، وسياسة الاسترداد والاستبدال، وسياسة الخصوصية. أما طلبات الأعراس والمناسبات فيحكمها أيضاً عرض السعر الذي نرسله إليك.</p>

<h2>3. منتجاتنا</h2>
<p>زهورنا منتجات طبيعية تُحضَّر باليد يوم التوصيل. تُظهر الصور التنسيق كما نُعدّه عادةً، وقد تختلف درجة لون الزهور وحجمها وتفتّحها ولون التغليف حسب الموسم والسوق. حين لا تتوفر زهرة أو قطعة ما، نستبدلها بأخرى من الطابع واللون نفسيهما وبقيمة مساوية أو أعلى، كما توضح سياسة التوصيل. أما الشوكولاتة والكعك والعطور وغيرها فمتوفرة في حدود المخزون، وقد نستبدلها بمنتج من النوع نفسه وبقيمة مساوية أو أعلى، ونخبرك إن كان الفرق كبيراً.</p>

<h2>4. الأسعار</h2>
<p>الأسعار بالدرهم المغربي وتشمل جميع الضرائب. تتوقف رسوم التوصيل على المنطقة والتاريخ والفترة، وتظهر قبل الدفع. الأسعار المعروضة بعملة أخرى للإعلام فقط، والمبلغ المقتطع هو المبلغ بالدرهم بعد تحويله من طرف بنكك أو مُصدر بطاقتك، الذي قد يضيف رسومه. يمكننا تغيير أسعارنا في أي وقت، والسعر المعتمد هو المعروض عند تأكيد طلبك.</p>

<h2>5. الطلب</h2>
<p>تختار منتجاتك وتاريخ التوصيل وفترته، وتُدخل بيانات المستلم ونص البطاقة، ثم تؤكد الطلب مع التزامك بالدفع. ينعقد العقد عند إرسالنا تأكيد الطلب عبر البريد الإلكتروني. يحق لنا رفض طلب أو إلغاؤه مع ردّ المبلغ كاملاً إذا كان العنوان خارج مناطقنا، أو إذا لم يتوفر منتج دون بديل معقول، أو إذا رُفض الدفع، أو عند الاشتباه في احتيال.</p>
<p>أنت مسؤول عن صحة البيانات التي تقدمها، ولا سيما اسم المستلم وعنوانه ورقم هاتفه.</p>

<h2>6. الدفع</h2>
<p>يتم الدفع عبر الإنترنت بوسائل الدفع المعروضة عند إتمام الطلب، ويتولى [yf_store field="payment_provider" fallback="مزوّد الدفع لدينا"] معالجته. نبدأ تحضير طلبك بعد تأكيد الدفع. وحين يُتاح الدفع عند التسليم، يظهر عند إتمام الطلب مع شروطه.</p>

<h2>7. التوصيل</h2>
<p>نوصل في مراكش في اليوم نفسه للطلبات قبل الساعة 15:00 (13:00 لبعض المناطق البعيدة)، وفي اليوم التالي إلى المدن المغربية الأخرى التي يخدمها شركاؤنا في النقل. التواريخ والفترات وقواعد غياب المستلم والعنوان الخاطئ مبيّنة في سياسة التوصيل. نحترم المواعيد قدر الإمكان، ولا يخوّل تأخير بسيط بسبب حركة السير أو الطقس أو أحداث خارجة عن إرادتنا الحق في تعويض، لكننا نبقيك على اطلاع دائماً.</p>

<h2>8. الإلغاء والتعديل</h2>
<p>يمكنك إلغاء طلبك أو تعديله دون مقابل ما دمنا لم نبدأ تحضيره، بمراسلتنا مع رقم الطلب. بعد بدء التحضير لا يمكن إلغاء الطلب، لكننا نحاول تغيير نص البطاقة أو فترة التوصيل إن سمحت الجولة.</p>

<h2>9. حق التراجع</h2>
<p>وفقاً للمادة 38 من القانون رقم 31-08 القاضي بتحديد تدابير لحماية المستهلك، لا يسري حق التراجع على السلع القابلة للتلف أو لانتهاء الصلاحية بسرعة، كالزهور الطازجة والكعك والمواد الغذائية، ولا على السلع المصنوعة حسب مواصفاتك أو ذات الطابع الشخصي الواضح. أما المنتجات الأخرى غير القابلة للتلف، غير المفتوحة وغير المستعملة، كعطر مغلّف أو دمية قطيفة، فيمكنك التراجع عنها خلال 7 أيام من التوصيل بمراسلتنا، وتكون مصاريف الإرجاع على نفقتك، ونردّ ثمن المنتج خلال 15 يوماً من استلامه.</p>

<h2>10. الشكايات والاستبدال</h2>
<p>إذا وصل منتج تالفاً أو غير طازج أو مختلفاً بوضوح عن طلبك، أخبرنا خلال 24 ساعة من التوصيل مع صورة، فنستبدله أو نردّ لك المبلغ وفق سياسة الاسترداد والاستبدال. ولا يمس هذا بحقوقك القانونية.</p>

<h2>11. الأعراس والمناسبات والطلبات الخاصة</h2>
<p>للمناسبات والأعمال حسب الطلب نرسل لك عرض سعر مكتوباً. يُؤكَّد الحجز بعربون قدره 50% من العرض، ويُدفع الباقي قبل المناسبة بثلاثة أيام على الأقل. إذا ألغيت قبل المناسبة بأكثر من 30 يوماً، يُردّ العربون بعد خصم المصاريف التي صُرفت، وبعد ذلك يبقى العربون مكتسباً. يمكن تعديل عدد القطع حتى 7 أيام قبل المناسبة.</p>

<h2>12. المسؤولية</h2>
<p>نحن مسؤولون عن حسن تنفيذ طلبك، ولسنا مسؤولين عن التأخير أو التعذر الناتج عن بيانات غير صحيحة قدمتها، أو عن غياب المستلم أو رفضه، أو عن أحداث خارجة عن سيطرتنا المعقولة (القوة القاهرة). بعض الزهور والنباتات قد تضر الحيوانات الأليفة أو تسبب الحساسية، فأخبرنا عند الطلب إن كان ذلك يهمك.</p>

<h2>13. الملكية الفكرية</h2>
<p>الموقع ونصوصه وصوره وتصاميمه ملك لـ Kech Flora أو لشركائها، ولا يجوز نسخها دون إذننا.</p>

<h2>14. البيانات الشخصية</h2>
<p>نعالج بياناتك الشخصية وبيانات المستلم كما توضح سياسة الخصوصية، وفقاً للقانون رقم 09-08.</p>

<h2>15. القانون المطبق والنزاعات</h2>
<p>تخضع هذه الشروط للقانون المغربي. في حال نزاع، تواصل معنا أولاً، فمعظم المشاكل تُحل برسالة. وإن تعذر الحل الودي، تختص محاكم مراكش المختصة، دون الإخلال بالقواعد الحمائية التي تسري على المستهلكين، بما فيها قواعد بلد إقامتك إن كنت مستهلكاً مقيماً في الاتحاد الأوروبي.</p>
HTML
		,
	),
);
