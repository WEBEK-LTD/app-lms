<?php
/**
 * Demo page: Contact.
 *
 * The shop's contact details come from Flora Admin › General › Shop details
 * ([yf_store] tags): a detail left empty is left out.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'en' => array(
		'title'   => 'Contact',
		'slug'    => 'contact',
		'excerpt' => 'Write to us on WhatsApp or by email: a florist answers every day from 10:00 to 21:00.',
		'desc'    => 'Contact Kech Flora in Marrakech by WhatsApp, phone or email about an order, a delivery, a wedding or a corporate gift.',
		'content' => <<<'HTML'
<p class="has-large-font-size">The quickest way to reach us is WhatsApp. A florist answers every day from 10:00 to 21:00, in English, French or Arabic.</p>

[yf_store_if field="whatsapp|phone|email|address"]<h2>Write or call</h2>[/yf_store_if]
<ul>
[yf_store_if field="whatsapp"]<li><strong>WhatsApp:</strong> [yf_store field="whatsapp" link="1"]</li>[/yf_store_if]
[yf_store_if field="phone"]<li><strong>Phone:</strong> [yf_store field="phone" link="1"]</li>[/yf_store_if]
[yf_store_if field="email"]<li><strong>Email:</strong> [yf_store field="email" link="1"]</li>[/yf_store_if]
[yf_store_if field="address"]<li><strong>Address:</strong> [yf_store field="address"]</li>[/yf_store_if]
</ul>

<h2>About an order</h2>
<p>Please give us your order number (it is in your confirmation email) and the delivery date. If something is wrong with a delivery, send a photo within 24 hours: see our Refund &amp; replacement policy.</p>

<h2>Weddings, events and companies</h2>
<p>For a wedding, a dinner, a hotel or a corporate order, write to us with the date, the place and a rough budget. We reply with ideas and a quote, usually within one working day.</p>
HTML
		,
	),
	'fr' => array(
		'title'   => 'Contact',
		'slug'    => 'nous-contacter',
		'excerpt' => 'Écrivez-nous sur WhatsApp ou par e-mail : un fleuriste répond tous les jours de 10 h à 21 h.',
		'desc'    => 'Contactez Kech Flora à Marrakech par WhatsApp, téléphone ou e-mail pour une commande, une livraison, un mariage ou un cadeau d’entreprise.',
		'content' => <<<'HTML'
<p class="has-large-font-size">Le plus rapide pour nous joindre, c’est WhatsApp. Un fleuriste répond tous les jours de 10 h à 21 h, en français, en anglais ou en arabe.</p>

[yf_store_if field="whatsapp|phone|email|address"]<h2>Écrire ou appeler</h2>[/yf_store_if]
<ul>
[yf_store_if field="whatsapp"]<li><strong>WhatsApp :</strong> [yf_store field="whatsapp" link="1"]</li>[/yf_store_if]
[yf_store_if field="phone"]<li><strong>Téléphone :</strong> [yf_store field="phone" link="1"]</li>[/yf_store_if]
[yf_store_if field="email"]<li><strong>E-mail :</strong> [yf_store field="email" link="1"]</li>[/yf_store_if]
[yf_store_if field="address"]<li><strong>Adresse :</strong> [yf_store field="address"]</li>[/yf_store_if]
</ul>

<h2>À propos d’une commande</h2>
<p>Indiquez-nous votre numéro de commande (il figure dans l’e-mail de confirmation) et la date de livraison. Si une livraison pose problème, envoyez une photo sous 24 heures : voir notre politique de remboursement et de remplacement.</p>

<h2>Mariages, événements et entreprises</h2>
<p>Pour un mariage, un dîner, un hôtel ou une commande d’entreprise, écrivez-nous en précisant la date, le lieu et un budget approximatif. Nous répondons avec des idées et un devis, en général sous un jour ouvré.</p>
HTML
		,
	),
	'ar' => array(
		'title'   => 'اتصل بنا',
		'slug'    => 'اتصل-بنا',
		'excerpt' => 'راسلنا على واتساب أو بالبريد الإلكتروني، ويجيبك أحد باعة الزهور كل يوم من 10:00 إلى 21:00.',
		'desc'    => 'تواصل مع Kech Flora في مراكش عبر واتساب أو الهاتف أو البريد الإلكتروني بخصوص طلب أو توصيل أو عرس أو هدية شركة.',
		'content' => <<<'HTML'
<p class="has-large-font-size">أسرع طريقة للتواصل معنا هي واتساب. يجيبك أحد باعة الزهور كل يوم من الساعة 10:00 إلى 21:00، بالعربية أو الفرنسية أو الإنجليزية.</p>

[yf_store_if field="whatsapp|phone|email|address"]<h2>راسلنا أو اتصل بنا</h2>[/yf_store_if]
<ul>
[yf_store_if field="whatsapp"]<li><strong>واتساب:</strong> [yf_store field="whatsapp" link="1"]</li>[/yf_store_if]
[yf_store_if field="phone"]<li><strong>الهاتف:</strong> [yf_store field="phone" link="1"]</li>[/yf_store_if]
[yf_store_if field="email"]<li><strong>البريد الإلكتروني:</strong> [yf_store field="email" link="1"]</li>[/yf_store_if]
[yf_store_if field="address"]<li><strong>العنوان:</strong> [yf_store field="address"]</li>[/yf_store_if]
</ul>

<h2>بخصوص طلب</h2>
<p>أعطنا رقم الطلب (تجده في رسالة التأكيد) وتاريخ التوصيل. إن كانت هناك مشكلة في التوصيل، أرسل صورة خلال 24 ساعة، واطّلع على سياسة الاسترداد والاستبدال.</p>

<h2>الأعراس والمناسبات والشركات</h2>
<p>لعرس أو عشاء أو فندق أو طلب لشركة، راسلنا مع التاريخ والمكان وميزانية تقريبية، ونردّ عليك بأفكار وعرض سعر، عادةً خلال يوم عمل واحد.</p>
HTML
		,
	),
);
