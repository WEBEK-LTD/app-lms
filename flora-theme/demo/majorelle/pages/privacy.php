<?php
/**
 * Majorelle demo page: Privacy policy (Moroccan Law 09-08 and the CNDP,
 * with a GDPR section for visitors from the European Union).
 *
 * Built on the Atelier policy (demo/content/pages/privacy.php): same rules,
 * same store tags (the details of Flora Admin › General › Shop details,
 * left out while empty; the CNDP declaration only once its number is set).
 * Have the text checked by a lawyer before publishing. Set as the WordPress
 * privacy policy page on import.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'privacy',
	'title'    => array(
		'en' => 'Privacy policy',
		'fr' => 'Politique de confidentialité',
		'ar' => 'سياسة الخصوصية',
	),
	'slug'     => array(
		'en' => 'privacy',
		'fr' => 'confidentialite',
		'ar' => 'سياسة-الخصوصية',
	),
	'excerpt'  => array(
		'en' => 'What personal data Kech Flora collects about you and the people you send flowers to, why, how long we keep it, and your rights under Moroccan Law 09-08 and the GDPR.',
		'fr' => 'Les données personnelles que Kech Flora collecte sur vous et sur les personnes à qui vous offrez des fleurs, pourquoi, combien de temps nous les gardons, et vos droits selon la loi 09-08 et le RGPD.',
		'ar' => 'البيانات الشخصية التي تجمعها Kech Flora عنك وعن الأشخاص الذين تهديهم الزهور، ولماذا، ومدة الاحتفاظ بها، وحقوقك بموجب القانون المغربي 09-08 واللائحة الأوروبية العامة لحماية البيانات.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Privacy policy | Kech Flora, Marrakech',
			'fr' => 'Politique de confidentialité | Kech Flora',
			'ar' => 'سياسة الخصوصية | Kech Flora مراكش',
		),
		'desc'  => array(
			'en' => 'How Kech Flora handles your data and your recipient’s: Law 09-08 and the CNDP, retention periods, your rights, and the GDPR for EU visitors.',
			'fr' => 'Comment Kech Flora traite vos données et celles du destinataire : loi 09-08 et la CNDP, durées de conservation, vos droits et le RGPD.',
			'ar' => 'كيف تعالج Kech Flora بياناتك وبيانات المستلم: القانون 09-08 واللجنة الوطنية، ومدد الاحتفاظ، وحقوقك، واللائحة الأوروبية لزوار الاتحاد.',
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
				'en' => 'Your {privacy}, kept with care',
				'fr' => 'Vos {données}, traitées avec soin',
				'ar' => '{خصوصيتك} في أيدٍ أمينة',
			),
			'lead'    => array(
				'en' => 'To deliver a bouquet we need a name, an address, a phone number and the words for the card. This policy says what we do with them, who sees them, and how long we keep them.',
				'fr' => 'Pour livrer un bouquet, il nous faut un nom, une adresse, un numéro de téléphone et les mots de la carte. Cette politique explique ce que nous en faisons, qui les voit et combien de temps nous les gardons.',
				'ar' => 'لتوصيل باقة نحتاج إلى اسم وعنوان ورقم هاتف وكلمات البطاقة. توضح هذه السياسة ما نفعله بها، ومن يطّلع عليها، وكم من الوقت نحتفظ بها.',
			),
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Cookie policy', 'fr' => 'Politique cookies', 'ar' => 'سياسة ملفات تعريف الارتباط' ),
					'link'  => 'page:cookies',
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
<p>This policy explains how [yf_store field="legal_name"] ([yf_store_if field="legal_name"]“[yf_store field="name"]”, [/yf_store_if]“we”, “us”) collects and uses personal data when you visit this website, create an account, place an order, sign up for our news or contact us by email, phone or WhatsApp. We process personal data in accordance with Moroccan Law No. 09-08 of 18 February 2009 on the protection of individuals with regard to the processing of personal data and its implementing decree, and, for visitors in the European Union, with the General Data Protection Regulation (EU) 2016/679 (“GDPR”).</p>
<p>It completes our Terms &amp; conditions and our Cookie policy. Please read it before you give us your details or someone else’s.</p>

<h3>1. Who is responsible for your data</h3>
<p>The data controller is [yf_store field="legal_name"][yf_store_if field="legal_form"], [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"], registered at the Trade Register under number [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"], ICE [yf_store field="ice"][/yf_store_if][yf_store_if field="address"], located at [yf_store field="address"][/yf_store_if].</p>
<p>For any question about this policy or your data, write to us[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="whatsapp"] or contact us on WhatsApp at [yf_store field="whatsapp" link="1"][/yf_store_if]. Please mention “Personal data” in your message so that it reaches the right person.</p>
[yf_store_if field="cndp"]<p>Our processing has been declared to the Moroccan data protection authority, the Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP), under number [yf_store field="cndp"].</p>[/yf_store_if]

<h3>2. What this policy covers</h3>
<p>This policy applies to:</p>
<ul>
<li>visitors to this website, in any of its languages;</li>
<li>customers who order online, by WhatsApp, by phone or by email, for themselves or as a gift;</li>
<li>recipients of our deliveries, whose details are given to us by the customer;</li>
<li>people who subscribe to our newsletter, leave their email or WhatsApp number in a form on the website, or write a review;</li>
<li>companies and couples who ask us for a quote (weddings, events, corporate gifts), for the contact persons we deal with.</li>
</ul>
<p>It does not apply to other websites that our pages link to, which have their own policies.</p>

<h3>3. The data we collect</h3>
<h4>3.1 About you, the customer</h4>
<ul>
<li>Identity and contact details: name, email address, phone or WhatsApp number, billing address.</li>
<li>Your order: products, options, delivery date and time slot, amount, payment method chosen, order history, invoices.</li>
<li>Your account, if you create one: the means you use to sign in (phone number, email address, password stored in encrypted form), your saved addresses and your wishlist.</li>
<li>Your messages to us, by email, phone, WhatsApp or the contact form, and our replies.</li>
<li>For a quote: the date, place and nature of the event, the number of pieces, and the name of the company for corporate orders.</li>
</ul>
<h4>3.2 About the recipient</h4>
<ul>
<li>Name, delivery address (with the landmark, riad, residence or gate you give us), phone number and delivery instructions.</li>
<li>The message for the card, and the name you want signed under it.</li>
</ul>
<h4>3.3 Payment</h4>
<p>We receive the payment status and a transaction reference from our payment provider. Card numbers are entered on the provider’s secure page: we never see them and never store them. If you pay cash on delivery, the driver notes that the amount was paid.</p>
<h4>3.4 Newsletter, forms and reviews</h4>
<ul>
<li>If you subscribe, your email address or WhatsApp number, your language, the date of your consent and the sentence you agreed to.</li>
<li>If you leave a product review: the name you choose, your email address (not published), your rating and your text.</li>
</ul>
<h4>3.5 Technical data</h4>
<p>Your IP address, browser type, device type, the pages you view and the cookies and browser storage described in our Cookie policy. Your IP address is used briefly to protect our forms against abuse (for example, to limit the number of sign-in codes or sign-ups from one address).</p>
<h4>3.6 What we do not collect</h4>
<p>We do not ask for sensitive data within the meaning of Law 09-08 (such as health, religious or political information). A card message may reveal some of it, for example a get-well or condolence message: please write only what you are comfortable with our florists and drivers reading, since they handle the card.</p>

<h3>4. Why we use it, and on what legal basis</h3>
<table>
<thead><tr><th>Purpose</th><th>Legal basis</th></tr></thead>
<tbody>
<tr><td>Preparing and delivering your order, writing the card by hand, contacting you or the recipient about the delivery</td><td>Performance of the contract</td></tr>
<tr><td>Customer account, sign-in by one-time code or password, order history, wishlist, customer service</td><td>Performance of the contract</td></tr>
<tr><td>Handling complaints, replacements and refunds</td><td>Performance of the contract</td></tr>
<tr><td>Quotes for weddings, events and corporate orders</td><td>Steps taken at your request before a contract</td></tr>
<tr><td>Invoices and accounting records</td><td>Legal obligation</td></tr>
<tr><td>Preventing fraud, securing the website and protecting forms against abuse</td><td>Legitimate interest</td></tr>
<tr><td>One reminder about a basket left at checkout, where this service is active</td><td>Legitimate interest, with a one-click refusal in every reminder</td></tr>
<tr><td>Publishing your review</td><td>Your consent, given when you submit it</td></tr>
<tr><td>Newsletter and offers by email or WhatsApp</td><td>Your consent, which you can withdraw at any time</td></tr>
<tr><td>Audience measurement and marketing cookies, if we ever enable them</td><td>Your consent</td></tr>
</tbody>
</table>
<p>When the processing is needed for the contract and you do not give us the data (for example, the recipient’s address), we cannot take or deliver the order.</p>

<h3>5. About the recipient</h3>
<p>When you send a gift, you give us someone else’s details. Please only do so for the purpose of the delivery, and only details you are entitled to share. We use the recipient’s data only to prepare, deliver and follow up the order, and to contact them about it. We never add recipients to our mailing list and never send them offers.</p>
<p>Our driver usually calls the recipient before arriving. If the gift is a surprise, tell us when you order: we will not say why we are calling. The recipient may contact us at any time to know what data we hold about them and to exercise the rights described in section 11.</p>

<h3>6. The card message</h3>
<p>Your message is written by hand, in ink, by one of our florists. It is read by the florist who writes it, the person who checks the order and the driver who delivers it. We keep its text with the order, so that we can answer a question or rewrite the card if it is damaged. We may decline to write a message that is unlawful, insulting or threatening; in that case we contact you before delivery.</p>

<h3>7. Newsletter and offers</h3>
<p>We send news and offers by email or WhatsApp only to people who have agreed to receive them, as Law 09-08 requires. Every email contains an unsubscribe link, and you can reply “STOP” on WhatsApp or write to us[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if]. Once you have unsubscribed, we keep a coded trace of your address (not the address itself) so that we never write to you again by mistake.</p>
<p>Messages about an order you placed (confirmation, delivery, invoice, a question about the address) are not marketing: you receive them even if you are not subscribed.</p>

<h3>8. Who receives your data</h3>
<p>Only the people who need it, and only the data they need:</p>
<ul>
<li>our florists, drivers and customer service team;</li>
<li>our courier partners, for deliveries outside Marrakech (the recipient’s name, address and phone number);</li>
<li>[yf_store field="payment_provider" fallback="Our payment provider"], which processes card payments;</li>
<li>[yf_store field="host_provider" fallback="Our hosting provider"], which hosts the website and its database;</li>
<li>[yf_store field="messaging_provider" fallback="Our messaging provider"], which sends our emails and WhatsApp messages;</li>
<li>our accountant and auditors, for invoices and accounting records.</li>
</ul>
<p>These providers act on our instructions, under a contract that requires them to keep the data confidential and secure and not to use it for their own purposes. We may also disclose data when the law requires it, to a court or an authority acting within its powers, or to defend our rights. We never sell or rent personal data.</p>

<h3>9. Transfers outside Morocco</h3>
<p>Some of our providers may store or process data outside Morocco (for example, servers located in the European Union). Where this happens, we make sure the transfer is permitted under Law 09-08, with the authorisation of the CNDP where required, and protected by appropriate safeguards, such as contractual clauses. You can ask us for information about these transfers[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if].</p>

<h3>10. How long we keep it</h3>
<table>
<thead><tr><th>Data</th><th>Period</th></tr></thead>
<tbody>
<tr><td>Orders and invoices</td><td>10 years, as required for accounting records</td></tr>
<tr><td>Customer account</td><td>Until you close it, then archived for the periods above</td></tr>
<tr><td>Recipient details and card message</td><td>3 years after the delivery, to answer questions about the order and allow you to reorder</td></tr>
<tr><td>Messages to customer service</td><td>3 years after the last exchange</td></tr>
<tr><td>Quotes not followed by an order</td><td>3 years after the last exchange</td></tr>
<tr><td>Newsletter and form sign-ups</td><td>Until you unsubscribe</td></tr>
<tr><td>Basket left at checkout</td><td>30 days at most</td></tr>
<tr><td>One-time sign-in codes</td><td>10 minutes</td></tr>
<tr><td>Published reviews</td><td>As long as the review is online, or until you ask us to remove it</td></tr>
<tr><td>Cookies and browser storage</td><td>As set out in our Cookie policy</td></tr>
</tbody>
</table>
<p>At the end of these periods, data is deleted or made anonymous. Data may be kept longer when needed to establish or defend a legal claim, for the time of the proceedings.</p>

<h3>11. Your rights under Law 09-08</h3>
<p>You have the right:</p>
<ul>
<li>to be informed about how your data is used, as this policy does;</li>
<li>to access your data and receive a copy of it;</li>
<li>to have inaccurate or incomplete data corrected, and data that is no longer needed deleted;</li>
<li>to object to the processing of your data for legitimate reasons;</li>
<li>to object at any time and free of charge, without giving a reason, to the use of your data for marketing.</li>
</ul>
<p>To exercise these rights, write to us[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if] with proof of identity, or use the details in section 1. If you have an account, you can also update your details and addresses yourself in My account. We answer within the time limits set by law. Deleting your data does not delete the invoices we must keep under accounting law.</p>
<p>If you believe your rights have not been respected, you may lodge a complaint with the CNDP (www.cndp.ma).</p>

<h3>12. Visitors in the European Union (GDPR)</h3>
<p>If you are in the European Union, the GDPR also applies when we offer you our services. The legal bases are those in section 4: contract (Art. 6(1)(b)), legal obligation (Art. 6(1)(c)), legitimate interest (Art. 6(1)(f)) and consent (Art. 6(1)(a)).</p>
<p>In addition to the rights above, you have the right to restrict processing, to data portability, and to withdraw your consent at any time without affecting processing carried out before. You may object at any time to processing based on our legitimate interest.</p>
<p>Your data is processed in Morocco, which does not have an EU adequacy decision. We transfer it because it is necessary to perform the contract you ask for, such as delivering flowers in Marrakech (Art. 49(1)(b)), and we protect it as described in this policy. You may lodge a complaint with the supervisory authority of the country where you live or work.</p>

<h3>13. Security</h3>
<p>The website uses an encrypted connection (HTTPS). Passwords are stored in encrypted form, and sign-in codes expire after a few minutes. Access to orders is limited to the people who need it, each with a personal account. Our providers are chosen for the guarantees they offer.</p>
<p>No system is perfectly secure. If a breach affects your data and is likely to put your rights at risk, we will inform you and the authorities as required by law.</p>

<h3>14. Children</h3>
<p>Our services are intended for adults. We do not knowingly collect data from children under 16. A child may of course receive flowers: in that case we only use the data that the customer gives us for the delivery.</p>

<h3>15. Automated decisions</h3>
<p>We take no decision about you based solely on automated processing. The only automatic choice the website makes is whether to show a welcome message to a first-time or returning visitor, using information kept in your own browser, as described in our Cookie policy.</p>

<h3>16. Cookies</h3>
<p>The cookies and browser storage the website uses, and how to control them, are described in our Cookie policy.</p>

<h3>17. Changes to this policy</h3>
<p>We may update this policy, for example when we add a service or a provider. The date at the top shows the latest version. Significant changes will be announced on the website or by email before they apply.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Cette politique explique comment [yf_store field="legal_name"] ([yf_store_if field="legal_name"]« [yf_store field="name"] », [/yf_store_if]« nous ») collecte et utilise des données personnelles lorsque vous visitez ce site, créez un compte, passez commande, vous inscrivez à nos actualités ou nous contactez par e-mail, téléphone ou WhatsApp. Nous traitons les données personnelles conformément à la loi marocaine n° 09-08 du 18 février 2009 relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel et à son décret d’application, et, pour les visiteurs situés dans l’Union européenne, au Règlement général sur la protection des données (UE) 2016/679 (« RGPD »).</p>
<p>Elle complète nos Conditions générales de vente et notre Politique cookies. Lisez-la avant de nous confier vos coordonnées ou celles d’un proche.</p>

<h3>1. Responsable du traitement</h3>
<p>Le responsable du traitement est [yf_store field="legal_name"][yf_store_if field="legal_form"], [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"], immatriculée au registre du commerce sous le numéro [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"], ICE [yf_store field="ice"][/yf_store_if][yf_store_if field="address"], dont l’adresse est [yf_store field="address"][/yf_store_if].</p>
<p>Pour toute question sur cette politique ou sur vos données, écrivez-nous[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="whatsapp"] ou contactez-nous sur WhatsApp au [yf_store field="whatsapp" link="1"][/yf_store_if]. Indiquez « Données personnelles » dans votre message afin qu’il parvienne à la bonne personne.</p>
[yf_store_if field="cndp"]<p>Nos traitements ont été déclarés à la Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP) sous le numéro [yf_store field="cndp"].</p>[/yf_store_if]

<h3>2. Champ d’application</h3>
<p>Cette politique concerne :</p>
<ul>
<li>les visiteurs de ce site, quelle que soit la langue consultée ;</li>
<li>les clients qui commandent en ligne, par WhatsApp, par téléphone ou par e-mail, pour eux-mêmes ou pour offrir ;</li>
<li>les destinataires de nos livraisons, dont les coordonnées nous sont transmises par le client ;</li>
<li>les personnes qui s’inscrivent à notre newsletter, laissent leur e-mail ou leur numéro WhatsApp dans un formulaire du site ou publient un avis ;</li>
<li>les entreprises et les futurs mariés qui nous demandent un devis (mariages, événements, cadeaux d’entreprise), pour les personnes de contact avec qui nous échangeons.</li>
</ul>
<p>Elle ne s’applique pas aux autres sites vers lesquels nos pages renvoient, qui ont leurs propres politiques.</p>

<h3>3. Données collectées</h3>
<h4>3.1 Vous, le client</h4>
<ul>
<li>Identité et coordonnées : nom, adresse e-mail, numéro de téléphone ou WhatsApp, adresse de facturation.</li>
<li>Votre commande : produits, options, date et créneau de livraison, montant, moyen de paiement choisi, historique des commandes, factures.</li>
<li>Votre compte, si vous en créez un : le moyen de connexion utilisé (numéro de téléphone, adresse e-mail, mot de passe conservé sous forme chiffrée), vos adresses enregistrées et votre liste d’envies.</li>
<li>Vos messages, par e-mail, téléphone, WhatsApp ou formulaire de contact, et nos réponses.</li>
<li>Pour un devis : la date, le lieu et la nature de l’événement, le nombre de pièces et, pour les commandes d’entreprise, le nom de la société.</li>
</ul>
<h4>3.2 Le destinataire</h4>
<ul>
<li>Nom, adresse de livraison (avec le repère, le riad, la résidence ou la porte que vous nous indiquez), numéro de téléphone et instructions de livraison.</li>
<li>Le message de la carte et le nom que vous souhaitez y voir signé.</li>
</ul>
<h4>3.3 Paiement</h4>
<p>Notre prestataire de paiement nous transmet le statut du paiement et une référence de transaction. Le numéro de carte est saisi sur la page sécurisée du prestataire : nous ne le voyons jamais et ne le conservons jamais. En cas de paiement à la livraison, le livreur note que la somme a été réglée.</p>
<h4>3.4 Newsletter, formulaires et avis</h4>
<ul>
<li>Si vous vous inscrivez : votre adresse e-mail ou votre numéro WhatsApp, votre langue, la date de votre consentement et la phrase que vous avez acceptée.</li>
<li>Si vous publiez un avis sur un produit : le nom que vous choisissez, votre adresse e-mail (non publiée), votre note et votre texte.</li>
</ul>
<h4>3.5 Données techniques</h4>
<p>Votre adresse IP, le type de navigateur et d’appareil, les pages consultées, ainsi que les cookies et le stockage du navigateur décrits dans notre Politique cookies. L’adresse IP sert brièvement à protéger nos formulaires contre les abus (par exemple pour limiter le nombre de codes de connexion ou d’inscriptions depuis une même adresse).</p>
<h4>3.6 Ce que nous ne collectons pas</h4>
<p>Nous ne demandons aucune donnée sensible au sens de la loi 09-08 (santé, convictions religieuses ou opinions politiques, notamment). Un message de carte peut en révéler, par exemple des vœux de rétablissement ou des condoléances : n’écrivez que ce que vous acceptez de voir lu par nos fleuristes et nos livreurs, qui manipulent la carte.</p>

<h3>4. Finalités et bases légales</h3>
<table>
<thead><tr><th>Finalité</th><th>Base légale</th></tr></thead>
<tbody>
<tr><td>Préparer et livrer votre commande, écrire la carte à la main, vous contacter ou contacter le destinataire au sujet de la livraison</td><td>Exécution du contrat</td></tr>
<tr><td>Compte client, connexion par code à usage unique ou mot de passe, historique des commandes, liste d’envies, service client</td><td>Exécution du contrat</td></tr>
<tr><td>Traitement des réclamations, remplacements et remboursements</td><td>Exécution du contrat</td></tr>
<tr><td>Devis pour mariages, événements et commandes d’entreprise</td><td>Mesures précontractuelles prises à votre demande</td></tr>
<tr><td>Factures et pièces comptables</td><td>Obligation légale</td></tr>
<tr><td>Prévention de la fraude, sécurité du site et protection des formulaires contre les abus</td><td>Intérêt légitime</td></tr>
<tr><td>Un rappel unique pour un panier laissé au moment de payer, lorsque ce service est activé</td><td>Intérêt légitime, avec un refus en un clic dans chaque rappel</td></tr>
<tr><td>Publication de votre avis</td><td>Votre consentement, donné en l’envoyant</td></tr>
<tr><td>Newsletter et offres par e-mail ou WhatsApp</td><td>Votre consentement, révocable à tout moment</td></tr>
<tr><td>Mesure d’audience et cookies marketing, si nous les activons un jour</td><td>Votre consentement</td></tr>
</tbody>
</table>
<p>Lorsque le traitement est nécessaire au contrat et que vous ne fournissez pas la donnée (l’adresse du destinataire, par exemple), nous ne pouvons ni prendre ni livrer la commande.</p>

<h3>5. Le destinataire</h3>
<p>Lorsque vous offrez des fleurs, vous nous transmettez les coordonnées d’une autre personne. Ne le faites que pour la livraison, et seulement avec des informations que vous êtes en droit de communiquer. Nous utilisons ces données uniquement pour préparer, livrer et suivre la commande, et pour contacter le destinataire à ce sujet. Nous ne l’inscrivons jamais à notre newsletter et ne lui adressons jamais d’offres.</p>
<p>Notre livreur appelle généralement le destinataire avant d’arriver. S’il s’agit d’une surprise, signalez-le lors de la commande : nous ne dirons pas pourquoi nous appelons. Le destinataire peut nous contacter à tout moment pour savoir quelles données nous détenons sur lui et exercer les droits décrits à la section 11.</p>

<h3>6. Le message de la carte</h3>
<p>Votre message est écrit à la main, à l’encre, par l’un de nos fleuristes. Il est lu par le fleuriste qui l’écrit, la personne qui vérifie la commande et le livreur. Nous conservons son texte avec la commande, afin de répondre à une question ou de réécrire la carte si elle est abîmée. Nous pouvons refuser d’écrire un message illicite, injurieux ou menaçant ; nous vous contactons alors avant la livraison.</p>

<h3>7. Newsletter et offres</h3>
<p>Nous n’envoyons nos actualités et nos offres par e-mail ou WhatsApp qu’aux personnes qui ont accepté de les recevoir, comme l’exige la loi 09-08. Chaque e-mail contient un lien de désinscription ; vous pouvez aussi répondre « STOP » sur WhatsApp ou nous écrire[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if]. Après votre désinscription, nous conservons une trace codée de votre adresse (et non l’adresse elle-même) pour ne plus jamais vous écrire par erreur.</p>
<p>Les messages liés à une commande (confirmation, livraison, facture, question sur l’adresse) ne sont pas de la prospection : vous les recevez même sans être inscrit.</p>

<h3>8. Destinataires des données</h3>
<p>Seules les personnes qui en ont besoin, et seulement pour les données nécessaires :</p>
<ul>
<li>nos fleuristes, nos livreurs et notre service client ;</li>
<li>nos transporteurs partenaires, pour les livraisons hors de Marrakech (nom, adresse et téléphone du destinataire) ;</li>
<li>[yf_store field="payment_provider" fallback="Notre prestataire de paiement"], qui traite les paiements par carte ;</li>
<li>[yf_store field="host_provider" fallback="Notre hébergeur"], qui héberge le site et sa base de données ;</li>
<li>[yf_store field="messaging_provider" fallback="Notre prestataire de messagerie"], qui envoie nos e-mails et nos messages WhatsApp ;</li>
<li>notre comptable et nos auditeurs, pour les factures et pièces comptables.</li>
</ul>
<p>Ces prestataires agissent sur nos instructions, dans le cadre d’un contrat qui les oblige à garder les données confidentielles et sécurisées et à ne pas les utiliser pour leur propre compte. Nous pouvons aussi communiquer des données lorsque la loi l’exige, à une juridiction ou à une autorité agissant dans le cadre de ses pouvoirs, ou pour défendre nos droits. Nous ne vendons ni ne louons jamais de données personnelles.</p>

<h3>9. Transferts hors du Maroc</h3>
<p>Certains prestataires peuvent stocker ou traiter des données hors du Maroc (par exemple sur des serveurs situés dans l’Union européenne). Dans ce cas, nous veillons à ce que le transfert soit permis par la loi 09-08, avec l’autorisation de la CNDP lorsqu’elle est requise, et encadré par des garanties appropriées, comme des clauses contractuelles. Vous pouvez obtenir des informations sur ces transferts en nous écrivant[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if].</p>

<h3>10. Durées de conservation</h3>
<table>
<thead><tr><th>Données</th><th>Durée</th></tr></thead>
<tbody>
<tr><td>Commandes et factures</td><td>10 ans, comme l’exigent les obligations comptables</td></tr>
<tr><td>Compte client</td><td>Jusqu’à sa fermeture, puis archivage pour les durées ci-dessus</td></tr>
<tr><td>Coordonnées du destinataire et message de la carte</td><td>3 ans après la livraison, pour répondre aux questions sur la commande et vous permettre de commander à nouveau</td></tr>
<tr><td>Échanges avec le service client</td><td>3 ans après le dernier échange</td></tr>
<tr><td>Devis non suivis de commande</td><td>3 ans après le dernier échange</td></tr>
<tr><td>Inscriptions à la newsletter et aux formulaires</td><td>Jusqu’à votre désinscription</td></tr>
<tr><td>Panier laissé au moment de payer</td><td>30 jours au plus</td></tr>
<tr><td>Codes de connexion à usage unique</td><td>10 minutes</td></tr>
<tr><td>Avis publiés</td><td>Tant que l’avis est en ligne, ou jusqu’à votre demande de retrait</td></tr>
<tr><td>Cookies et stockage du navigateur</td><td>Selon notre Politique cookies</td></tr>
</tbody>
</table>
<p>À l’issue de ces durées, les données sont supprimées ou rendues anonymes. Elles peuvent être conservées plus longtemps lorsqu’elles sont nécessaires à la constatation ou à la défense d’un droit en justice, pour la durée de la procédure.</p>

<h3>11. Vos droits selon la loi 09-08</h3>
<p>Vous disposez :</p>
<ul>
<li>du droit d’être informé de l’usage de vos données, ce que fait cette politique ;</li>
<li>du droit d’accéder à vos données et d’en obtenir une copie ;</li>
<li>du droit de faire rectifier des données inexactes ou incomplètes, et supprimer celles qui ne sont plus nécessaires ;</li>
<li>du droit de vous opposer au traitement de vos données pour des motifs légitimes ;</li>
<li>du droit de vous opposer à tout moment, gratuitement et sans avoir à vous justifier, à l’utilisation de vos données à des fins de prospection.</li>
</ul>
<p>Pour exercer ces droits, écrivez-nous[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if] en joignant un justificatif d’identité, ou utilisez les coordonnées de la section 1. Si vous avez un compte, vous pouvez aussi modifier vous-même vos informations et vos adresses dans Mon compte. Nous répondons dans les délais prévus par la loi. La suppression de vos données n’entraîne pas celle des factures que la loi comptable nous impose de conserver.</p>
<p>Si vous estimez que vos droits n’ont pas été respectés, vous pouvez saisir la CNDP (www.cndp.ma).</p>

<h3>12. Visiteurs situés dans l’Union européenne (RGPD)</h3>
<p>Si vous vous trouvez dans l’Union européenne, le RGPD s’applique également lorsque nous vous proposons nos services. Les bases légales sont celles de la section 4 : contrat (art. 6, 1, b), obligation légale (art. 6, 1, c), intérêt légitime (art. 6, 1, f) et consentement (art. 6, 1, a).</p>
<p>En plus des droits ci-dessus, vous disposez du droit à la limitation du traitement, du droit à la portabilité de vos données et du droit de retirer votre consentement à tout moment, sans effet sur les traitements effectués auparavant. Vous pouvez vous opposer à tout moment aux traitements fondés sur notre intérêt légitime.</p>
<p>Vos données sont traitées au Maroc, qui ne bénéficie pas d’une décision d’adéquation de l’Union européenne. Nous les transférons parce que c’est nécessaire à l’exécution du contrat que vous demandez, comme la livraison de fleurs à Marrakech (art. 49, 1, b), et nous les protégeons comme décrit dans cette politique. Vous pouvez introduire une réclamation auprès de l’autorité de contrôle du pays où vous résidez ou travaillez.</p>

<h3>13. Sécurité</h3>
<p>Le site utilise une connexion chiffrée (HTTPS). Les mots de passe sont conservés sous forme chiffrée et les codes de connexion expirent au bout de quelques minutes. L’accès aux commandes est limité aux personnes qui en ont besoin, chacune avec un compte personnel. Nos prestataires sont choisis pour les garanties qu’ils offrent.</p>
<p>Aucun système n’est infaillible. Si une violation touche vos données et présente un risque pour vos droits, nous vous en informerons, ainsi que les autorités, comme la loi l’exige.</p>

<h3>14. Mineurs</h3>
<p>Nos services s’adressent aux adultes. Nous ne collectons pas sciemment de données concernant des enfants de moins de 16 ans. Un enfant peut bien sûr recevoir des fleurs : nous n’utilisons alors que les données transmises par le client pour la livraison.</p>

<h3>15. Décisions automatisées</h3>
<p>Nous ne prenons aucune décision vous concernant sur le seul fondement d’un traitement automatisé. Le seul choix automatique du site consiste à afficher ou non un message de bienvenue selon que vous êtes un nouveau visiteur ou un habitué, à partir d’informations conservées dans votre propre navigateur, comme l’explique notre Politique cookies.</p>

<h3>16. Cookies</h3>
<p>Les cookies et le stockage du navigateur utilisés par le site, et la façon de les contrôler, sont décrits dans notre Politique cookies.</p>

<h3>17. Modifications</h3>
<p>Nous pouvons mettre à jour cette politique, par exemple lorsque nous ajoutons un service ou un prestataire. La date en haut de page indique la dernière version. Les changements importants seront annoncés sur le site ou par e-mail avant leur entrée en vigueur.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>توضح هذه السياسة كيف تجمع [yf_store field="legal_name"] ([yf_store_if field="legal_name"]«[yf_store field="name"]» أو [/yf_store_if]«نحن») المعطيات ذات الطابع الشخصي وتستعملها حين تزور هذا الموقع، أو تُنشئ حساباً، أو تطلب منه، أو تشترك في أخبارنا، أو تتواصل معنا عبر البريد الإلكتروني أو الهاتف أو WhatsApp. نعالج هذه المعطيات وفقاً للقانون المغربي رقم 09-08 الصادر في 18 فبراير 2009 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي ومرسومه التطبيقي، وبالنسبة للزوار المقيمين في الاتحاد الأوروبي، وفقاً للائحة العامة لحماية البيانات (الاتحاد الأوروبي) 2016/679.</p>
<p>وهي مكمّلة للشروط والأحكام ولسياسة ملفات تعريف الارتباط. نرجو أن تقرأها قبل أن تعطينا بياناتك أو بيانات شخص آخر.</p>

<h3>1. المسؤول عن المعالجة</h3>
<p>المسؤول عن المعالجة هو [yf_store field="legal_name"][yf_store_if field="legal_form"]، [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"]، المسجلة في السجل التجاري تحت رقم [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"]، رقم التعريف الموحد [yf_store field="ice"][/yf_store_if][yf_store_if field="address"]، وعنوانها [yf_store field="address"][/yf_store_if].</p>
<p>لأي سؤال عن هذه السياسة أو عن بياناتك، راسلنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="whatsapp"] أو تواصل معنا عبر WhatsApp على [yf_store field="whatsapp" link="1"][/yf_store_if]، واكتب «معطيات شخصية» في رسالتك لتصل إلى الشخص المعني.</p>
[yf_store_if field="cndp"]<p>صرّحنا بمعالجاتنا لدى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي تحت رقم [yf_store field="cndp"].</p>[/yf_store_if]

<h3>2. نطاق هذه السياسة</h3>
<p>تسري هذه السياسة على:</p>
<ul>
<li>زوار هذا الموقع، بأي لغة تصفحوه؛</li>
<li>الزبناء الذين يطلبون عبر الموقع أو WhatsApp أو الهاتف أو البريد الإلكتروني، لأنفسهم أو هديةً لغيرهم؛</li>
<li>مستلمي طلباتنا، الذين يعطينا الزبون بياناتهم؛</li>
<li>من يشترك في نشرتنا البريدية، أو يترك بريده الإلكتروني أو رقم WhatsApp في استمارة على الموقع، أو يكتب تقييماً؛</li>
<li>الشركات والمقبلين على الزواج الذين يطلبون منا عرض سعر (أعراس، مناسبات، هدايا الشركات)، بالنسبة للأشخاص الذين نتواصل معهم.</li>
</ul>
<p>ولا تسري على المواقع الأخرى التي تحيل إليها صفحاتنا، فلكلٍّ منها سياسته.</p>

<h3>3. البيانات التي نجمعها</h3>
<h4>3.1 بياناتك بصفتك زبوناً</h4>
<ul>
<li>الهوية ووسائل الاتصال: الاسم، والبريد الإلكتروني، ورقم الهاتف أو WhatsApp، وعنوان الفوترة.</li>
<li>طلبك: المنتجات، والخيارات، وتاريخ التوصيل وفترته، والمبلغ، ووسيلة الدفع المختارة، وسجل الطلبات، والفواتير.</li>
<li>حسابك إن أنشأته: وسيلة الدخول التي تستعملها (رقم الهاتف، أو البريد الإلكتروني، أو كلمة مرور محفوظة بصيغة مشفّرة)، وعناوينك المحفوظة، وقائمة أمنياتك.</li>
<li>رسائلك إلينا عبر البريد الإلكتروني أو الهاتف أو WhatsApp أو استمارة الاتصال، وأجوبتنا عليها.</li>
<li>عند طلب عرض سعر: تاريخ المناسبة ومكانها وطبيعتها، وعدد القطع، واسم الشركة بالنسبة لطلبات الشركات.</li>
</ul>
<h4>3.2 بيانات المستلم</h4>
<ul>
<li>الاسم، وعنوان التوصيل (مع العلامة المميزة أو الرياض أو الإقامة أو الباب الذي تذكره لنا)، ورقم الهاتف، وتعليمات التوصيل.</li>
<li>نص البطاقة، والاسم الذي تريد أن يُوقَّع به.</li>
</ul>
<h4>3.3 الدفع</h4>
<p>نتلقى من مزوّد خدمة الدفع حالة الدفع ومرجع العملية. يُدخَل رقم البطاقة في صفحة المزوّد الآمنة، فلا نراه ولا نحتفظ به أبداً. وإذا دفعت عند التسليم، يسجّل السائق أن المبلغ قد سُدّد.</p>
<h4>3.4 النشرة البريدية والاستمارات والتقييمات</h4>
<ul>
<li>إن اشتركت: بريدك الإلكتروني أو رقم WhatsApp، ولغتك، وتاريخ موافقتك، والعبارة التي وافقت عليها.</li>
<li>إن كتبت تقييماً لمنتج: الاسم الذي تختاره، وبريدك الإلكتروني (لا يُنشر)، وتقييمك، ونصك.</li>
</ul>
<h4>3.5 البيانات التقنية</h4>
<p>عنوان IP، ونوع المتصفح والجهاز، والصفحات التي تزورها، وملفات تعريف الارتباط والتخزين في المتصفح الموضحة في سياسة ملفات تعريف الارتباط. يُستعمل عنوان IP لمدة قصيرة لحماية استماراتنا من سوء الاستعمال (كتحديد عدد رموز الدخول أو الاشتراكات من العنوان نفسه).</p>
<h4>3.6 ما لا نجمعه</h4>
<p>لا نطلب أي معطيات حساسة بمفهوم القانون 09-08 (كالمعلومات الصحية أو الدينية أو السياسية). وقد تكشف رسالة البطاقة شيئاً منها، كتمنيات الشفاء أو التعزية، فنرجو ألا تكتب إلا ما لا تمانع أن يقرأه باعة الزهور والسائقون لدينا، لأنهم يتعاملون مع البطاقة.</p>

<h3>4. أغراض الاستعمال وأساسه القانوني</h3>
<table>
<thead><tr><th>الغرض</th><th>الأساس القانوني</th></tr></thead>
<tbody>
<tr><td>تحضير طلبك وتوصيله، وكتابة البطاقة بخط اليد، والتواصل معك أو مع المستلم بشأن التوصيل</td><td>تنفيذ العقد</td></tr>
<tr><td>حساب الزبون، والدخول برمز لمرة واحدة أو بكلمة مرور، وسجل الطلبات، وقائمة الأمنيات، وخدمة الزبناء</td><td>تنفيذ العقد</td></tr>
<tr><td>معالجة الشكايات والاستبدال والاسترداد</td><td>تنفيذ العقد</td></tr>
<tr><td>عروض الأسعار للأعراس والمناسبات وطلبات الشركات</td><td>إجراءات سابقة للتعاقد بطلب منك</td></tr>
<tr><td>الفواتير والوثائق المحاسبية</td><td>التزام قانوني</td></tr>
<tr><td>منع الاحتيال، وتأمين الموقع، وحماية الاستمارات من سوء الاستعمال</td><td>المصلحة المشروعة</td></tr>
<tr><td>تذكير واحد بسلة تُركت عند إتمام الطلب، حين تكون هذه الخدمة مفعّلة</td><td>المصلحة المشروعة، مع إمكانية الرفض بنقرة واحدة في كل تذكير</td></tr>
<tr><td>نشر تقييمك</td><td>موافقتك، التي تعطيها عند إرساله</td></tr>
<tr><td>النشرة البريدية والعروض عبر البريد الإلكتروني أو WhatsApp</td><td>موافقتك، ويمكنك سحبها في أي وقت</td></tr>
<tr><td>قياس عدد الزوار وملفات التسويق، إن فعّلناها يوماً</td><td>موافقتك</td></tr>
</tbody>
</table>
<p>حين تكون المعالجة ضرورية لتنفيذ العقد ولا تعطينا المعلومة (كعنوان المستلم مثلاً)، لا يمكننا قبول الطلب ولا توصيله.</p>

<h3>5. بشأن المستلم</h3>
<p>حين ترسل هدية، فأنت تعطينا بيانات شخص آخر، فنرجو أن يكون ذلك لغرض التوصيل فقط، وفي حدود ما يحق لك مشاركته. لا نستعمل بيانات المستلم إلا لتحضير الطلب وتوصيله وتتبعه، وللتواصل معه بشأنه. لا نضيفه أبداً إلى قائمتنا البريدية ولا نرسل إليه أي عروض.</p>
<p>يتصل سائقنا عادةً بالمستلم قبل الوصول. إن كانت الهدية مفاجأة فأخبرنا عند الطلب، ولن نذكر سبب الاتصال. ويمكن للمستلم أن يتواصل معنا في أي وقت ليعرف البيانات التي نحتفظ بها عنه وليمارس الحقوق المذكورة في الفقرة 11.</p>

<h3>6. نص البطاقة</h3>
<p>يكتب أحد باعة الزهور لدينا رسالتك بخط اليد وبالحبر. يقرؤها من يكتبها، ومن يراجع الطلب، والسائق الذي يوصله. نحتفظ بنصها مع الطلب لنجيب عن أي سؤال أو نعيد كتابة البطاقة إن تلفت. ويحق لنا الامتناع عن كتابة رسالة مخالفة للقانون أو مسيئة أو تتضمن تهديداً، وفي هذه الحالة نتواصل معك قبل التوصيل.</p>

<h3>7. النشرة البريدية والعروض</h3>
<p>لا نرسل أخبارنا وعروضنا عبر البريد الإلكتروني أو WhatsApp إلا لمن وافق على تلقيها، كما يقتضي القانون 09-08. تتضمن كل رسالة إلكترونية رابطاً لإلغاء الاشتراك، ويمكنك أيضاً الرد بكلمة «STOP» على WhatsApp أو مراسلتنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if]. بعد إلغاء اشتراكك نحتفظ بأثر مرمّز لعنوانك (لا بالعنوان نفسه) حتى لا نراسلك مجدداً عن طريق الخطأ.</p>
<p>أما الرسائل المتعلقة بطلب قمت به (التأكيد، والتوصيل، والفاتورة، وسؤال عن العنوان) فليست رسائل تسويقية، وتصلك حتى لو لم تكن مشتركاً.</p>

<h3>8. من يتلقى بياناتك</h3>
<p>من يحتاجها فقط، وفي حدود ما يحتاجه:</p>
<ul>
<li>باعة الزهور والسائقون وفريق خدمة الزبناء لدينا؛</li>
<li>شركاء النقل، للتوصيل خارج مراكش (اسم المستلم وعنوانه ورقم هاتفه)؛</li>
<li>[yf_store field="payment_provider" fallback="مزوّد الدفع لدينا"]، الذي يعالج الدفع بالبطاقة؛</li>
<li>[yf_store field="host_provider" fallback="مزوّد الاستضافة لدينا"]، الذي يستضيف الموقع وقاعدة بياناته؛</li>
<li>[yf_store field="messaging_provider" fallback="مزوّد خدمة المراسلة لدينا"]، الذي يرسل رسائلنا الإلكترونية ورسائل WhatsApp؛</li>
<li>محاسبنا ومدققو الحسابات، للفواتير والوثائق المحاسبية.</li>
</ul>
<p>يعمل هؤلاء المزوّدون وفق تعليماتنا، بموجب عقد يلزمهم بسرية البيانات وأمنها وبعدم استعمالها لأغراضهم الخاصة. وقد نكشف عن بيانات إذا اقتضى القانون ذلك، لمحكمة أو لسلطة تتصرف في حدود صلاحياتها، أو للدفاع عن حقوقنا. لا نبيع البيانات الشخصية ولا نؤجرها أبداً.</p>

<h3>9. نقل البيانات خارج المغرب</h3>
<p>قد يخزّن بعض مزوّدينا البيانات أو يعالجونها خارج المغرب (على خوادم في الاتحاد الأوروبي مثلاً). في هذه الحالة نتأكد من أن النقل مسموح به وفق القانون 09-08، بإذن من اللجنة الوطنية حين يكون ذلك مطلوباً، ومحمي بضمانات مناسبة كالبنود التعاقدية. ويمكنك طلب معلومات عن هذا النقل بمراسلتنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if].</p>

<h3>10. مدة الاحتفاظ</h3>
<table>
<thead><tr><th>البيانات</th><th>المدة</th></tr></thead>
<tbody>
<tr><td>الطلبات والفواتير</td><td>10 سنوات، كما تقتضي الالتزامات المحاسبية</td></tr>
<tr><td>حساب الزبون</td><td>إلى أن تغلقه، ثم يُؤرشف للمدد المذكورة أعلاه</td></tr>
<tr><td>بيانات المستلم ونص البطاقة</td><td>3 سنوات بعد التوصيل، للإجابة عن الأسئلة المتعلقة بالطلب ولتمكينك من إعادة الطلب</td></tr>
<tr><td>المراسلات مع خدمة الزبناء</td><td>3 سنوات بعد آخر تواصل</td></tr>
<tr><td>عروض الأسعار التي لم يتبعها طلب</td><td>3 سنوات بعد آخر تواصل</td></tr>
<tr><td>الاشتراك في النشرة البريدية والاستمارات</td><td>إلى أن تلغي اشتراكك</td></tr>
<tr><td>السلة المتروكة عند إتمام الطلب</td><td>30 يوماً على الأكثر</td></tr>
<tr><td>رموز الدخول لمرة واحدة</td><td>10 دقائق</td></tr>
<tr><td>التقييمات المنشورة</td><td>ما دام التقييم منشوراً، أو إلى أن تطلب حذفه</td></tr>
<tr><td>ملفات تعريف الارتباط والتخزين في المتصفح</td><td>كما هو مبيّن في سياسة ملفات تعريف الارتباط</td></tr>
</tbody>
</table>
<p>عند انقضاء هذه المدد تُحذف البيانات أو تُجعل مجهولة الهوية. وقد يُحتفظ بها مدة أطول إذا كانت ضرورية لإثبات حق أمام القضاء أو الدفاع عنه، طوال مدة المسطرة.</p>

<h3>11. حقوقك بموجب القانون 09-08</h3>
<p>لك الحق في:</p>
<ul>
<li>الإخبار بكيفية استعمال بياناتك، وهو ما تقوم به هذه السياسة؛</li>
<li>الولوج إلى بياناتك والحصول على نسخة منها؛</li>
<li>تصحيح البيانات غير الدقيقة أو الناقصة، وحذف ما لم يعد ضرورياً منها؛</li>
<li>الاعتراض على معالجة بياناتك لأسباب مشروعة؛</li>
<li>الاعتراض في أي وقت ومجاناً، ودون ذكر السبب، على استعمال بياناتك لأغراض تسويقية.</li>
</ul>
<p>لممارسة هذه الحقوق، راسلنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if] مع ما يثبت هويتك، أو استعمل وسائل الاتصال المذكورة في الفقرة 1. وإن كان لديك حساب، يمكنك أيضاً تعديل بياناتك وعناوينك بنفسك في صفحة «حسابي». نجيبك داخل الآجال القانونية. ولا يؤدي حذف بياناتك إلى حذف الفواتير التي يلزمنا القانون المحاسبي بالاحتفاظ بها.</p>
<p>إذا رأيت أن حقوقك لم تُحترم، يمكنك تقديم شكاية إلى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي (www.cndp.ma).</p>

<h3>12. زوار الاتحاد الأوروبي</h3>
<p>إذا كنت مقيماً في الاتحاد الأوروبي، تسري عليك أيضاً اللائحة العامة لحماية البيانات حين نعرض عليك خدماتنا. الأسس القانونية هي المذكورة في الفقرة 4: العقد (المادة 6(1)(ب))، والالتزام القانوني (المادة 6(1)(ج))، والمصلحة المشروعة (المادة 6(1)(و))، والموافقة (المادة 6(1)(أ)).</p>
<p>وإضافة إلى الحقوق السابقة، لك الحق في تقييد المعالجة، وفي نقل بياناتك، وفي سحب موافقتك في أي وقت دون أن يمس ذلك المعالجة التي تمت قبل السحب. ويمكنك الاعتراض في أي وقت على المعالجة القائمة على مصلحتنا المشروعة.</p>
<p>تُعالَج بياناتك في المغرب، الذي لا يحظى بقرار كفاية من الاتحاد الأوروبي، وننقلها لأن ذلك ضروري لتنفيذ العقد الذي تطلبه، كتوصيل الزهور في مراكش (المادة 49(1)(ب))، ونحميها كما هو موضح في هذه السياسة. ويمكنك تقديم شكاية إلى سلطة الرقابة في البلد الذي تقيم أو تعمل فيه.</p>

<h3>13. الأمان</h3>
<p>يستعمل الموقع اتصالاً مشفّراً (HTTPS). تُحفظ كلمات المرور بصيغة مشفّرة، وتنتهي صلاحية رموز الدخول بعد دقائق معدودة. يقتصر الولوج إلى الطلبات على من يحتاجه، ولكلٍّ منهم حساب شخصي. ونختار مزوّدينا بناءً على الضمانات التي يقدمونها.</p>
<p>لا يوجد نظام آمن تماماً. وإذا تعرضت بياناتك لاختراق قد يمس حقوقك، فسنخبرك ونخبر السلطات كما يقتضي القانون.</p>

<h3>14. القاصرون</h3>
<p>خدماتنا موجهة للراشدين، ولا نجمع عن قصد بيانات أطفال دون 16 سنة. ويمكن طبعاً أن يتلقى طفل باقة زهور، وفي هذه الحالة لا نستعمل إلا البيانات التي يعطينا إياها الزبون للتوصيل.</p>

<h3>15. القرارات الآلية</h3>
<p>لا نتخذ أي قرار يخصك بناءً على معالجة آلية وحدها. الاختيار الآلي الوحيد الذي يقوم به الموقع هو عرض رسالة ترحيب أو عدمه بحسب ما إذا كنت زائراً جديداً أو عائداً، اعتماداً على معلومات محفوظة في متصفحك أنت، كما توضح سياسة ملفات تعريف الارتباط.</p>

<h3>16. ملفات تعريف الارتباط</h3>
<p>ملفات تعريف الارتباط والتخزين في المتصفح التي يستعملها الموقع، وطريقة التحكم فيها، موضحة في سياسة ملفات تعريف الارتباط.</p>

<h3>17. تعديل هذه السياسة</h3>
<p>قد نحدّث هذه السياسة، كأن نضيف خدمة أو مزوّداً جديداً. يشير التاريخ أعلى الصفحة إلى آخر نسخة، وسنعلن التغييرات المهمة على الموقع أو عبر البريد الإلكتروني قبل سريانها.</p>
HTML
				,
			),
		),

		/* ------------------------------------------------------------- faq */
		array(
			'type'  => 'faq',
			'tone'  => 'paper',
			'title' => array(
				'en' => 'Your data, {in short}',
				'fr' => 'Vos données, {en bref}',
				'ar' => 'بياناتك {باختصار}',
			),
			'lead'  => array(
				'en' => 'The questions we are asked most often. The policy above is the text that applies.',
				'fr' => 'Les questions que l’on nous pose le plus souvent. Le texte qui s’applique reste la politique ci-dessus.',
				'ar' => 'الأسئلة الأكثر تكراراً. والنص المعتمد هو السياسة أعلاه.',
			),
			'items' => array(
				array(
					'q' => array(
						'en' => 'Will the person I send flowers to receive your newsletter?',
						'fr' => 'La personne à qui j’offre des fleurs recevra-t-elle votre newsletter ?',
						'ar' => 'هل سيتلقى الشخص الذي أرسلت إليه الزهور نشرتكم البريدية؟',
					),
					'a' => array(
						'en' => '<p>No. We use the recipient’s details only to deliver the order and to call them about it. Recipients are never added to our mailing list.</p>',
						'fr' => '<p>Non. Nous utilisons les coordonnées du destinataire uniquement pour livrer la commande et l’appeler à ce sujet. Les destinataires ne sont jamais ajoutés à notre liste d’envoi.</p>',
						'ar' => '<p>لا. نستعمل بيانات المستلم لتوصيل الطلب والاتصال به بشأنه فقط، ولا نضيف المستلمين أبداً إلى قائمتنا البريدية.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Do you see or keep my card number?',
						'fr' => 'Voyez-vous ou conservez-vous mon numéro de carte ?',
						'ar' => 'هل ترون رقم بطاقتي أو تحتفظون به؟',
					),
					'a' => array(
						'en' => '<p>Never. You type it on the secure page of [yf_store field="payment_provider" fallback="our payment provider"]. We only receive the payment status and a reference.</p>',
						'fr' => '<p>Jamais. Vous le saisissez sur la page sécurisée de [yf_store field="payment_provider" fallback="notre prestataire de paiement"]. Nous ne recevons que le statut du paiement et une référence.</p>',
						'ar' => '<p>أبداً. تُدخله في الصفحة الآمنة[yf_store_if field="payment_provider"] لـ [yf_store field="payment_provider"][/yf_store_if][yf_store_if field="payment_provider" not="1"] لمزوّد الدفع لدينا[/yf_store_if]، ولا نتلقى إلا حالة الدفع ومرجعه.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Who reads the message on my card?',
						'fr' => 'Qui lit le message de ma carte ?',
						'ar' => 'من يقرأ رسالة بطاقتي؟',
					),
					'a' => array(
						'en' => '<p>The florist who writes it by hand, the person who checks the order and the driver. If the message is personal, keep in mind that they handle the card; it is not shared with anyone else.</p>',
						'fr' => '<p>Le fleuriste qui l’écrit à la main, la personne qui vérifie la commande et le livreur. Si le message est intime, gardez à l’esprit qu’ils manipulent la carte ; il n’est communiqué à personne d’autre.</p>',
						'ar' => '<p>بائع الزهور الذي يكتبها بخط يده، ومن يراجع الطلب، والسائق. إن كانت الرسالة خاصة فتذكّر أنهم يتعاملون مع البطاقة، ولا نشاركها مع أي أحد آخر.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How do I get my data deleted?',
						'fr' => 'Comment faire supprimer mes données ?',
						'ar' => 'كيف أطلب حذف بياناتي؟',
					),
					'a' => array(
						'en' => '<p>Write to us[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if] with proof of identity. We delete what we no longer need and tell you what the law requires us to keep, such as invoices for 10 years.</p>',
						'fr' => '<p>Écrivez-nous[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if] avec un justificatif d’identité. Nous supprimons ce qui n’est plus nécessaire et vous indiquons ce que la loi nous impose de garder, comme les factures pendant 10 ans.</p>',
						'ar' => '<p>راسلنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if] مع ما يثبت هويتك. نحذف ما لم نعد نحتاجه، ونخبرك بما يلزمنا القانون بالاحتفاظ به، كالفواتير لمدة 10 سنوات.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'I live in France. Does the GDPR protect me?',
						'fr' => 'J’habite en France. Le RGPD me protège-t-il ?',
						'ar' => 'أقيم في فرنسا، فهل تحميني اللائحة الأوروبية؟',
					),
					'a' => array(
						'en' => '<p>Yes. When you order from the European Union, you have the GDPR rights described in section 12, including portability and restriction, and you can complain to your own data protection authority.</p>',
						'fr' => '<p>Oui. Lorsque vous commandez depuis l’Union européenne, vous disposez des droits du RGPD décrits à la section 12, dont la portabilité et la limitation, et vous pouvez saisir votre propre autorité de protection des données.</p>',
						'ar' => '<p>نعم. حين تطلب من الاتحاد الأوروبي، تتمتع بالحقوق المذكورة في الفقرة 12، ومنها نقل البيانات وتقييد المعالجة، ويمكنك تقديم شكاية إلى سلطة حماية البيانات في بلدك.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Do you sell or share my data for advertising?',
						'fr' => 'Vendez-vous ou partagez-vous mes données à des fins publicitaires ?',
						'ar' => 'هل تبيعون بياناتي أو تشاركونها لأغراض إعلانية؟',
					),
					'a' => array(
						'en' => '<p>No. We never sell or rent personal data, and the website sets no advertising cookies by default.</p>',
						'fr' => '<p>Non. Nous ne vendons ni ne louons jamais de données personnelles, et le site ne dépose aucun cookie publicitaire par défaut.</p>',
						'ar' => '<p>لا. لا نبيع البيانات الشخصية ولا نؤجرها أبداً، ولا يضع الموقع أي ملفات إعلانية بشكل افتراضي.</p>',
					),
				),
			),
		),

		/* ------------------------------------------------------------- cta */
		array(
			'type'  => 'cta',
			'tone'  => 'majorelle',
			'title' => array(
				'en' => 'A question about {your data}?',
				'fr' => 'Une question sur {vos données} ?',
				'ar' => 'سؤال عن {بياناتك}؟',
			),
			'body'  => array(
				'en' => '<p>Write to us with “Personal data” in the subject. A real person answers, during opening hours, and within the time limits set by law.</p>',
				'fr' => '<p>Écrivez-nous en indiquant « Données personnelles » en objet. Une vraie personne vous répond, aux heures d’ouverture, dans les délais prévus par la loi.</p>',
				'ar' => '<p>راسلنا واكتب «معطيات شخصية» في الموضوع. يجيبك شخص حقيقي خلال ساعات العمل وداخل الآجال القانونية.</p>',
			),
			'cta'   => array(
				array(
					'label' => array( 'en' => 'Email us', 'fr' => 'Nous écrire', 'ar' => 'راسلنا' ),
					'link'  => 'mail',
				),
				array(
					'label' => array( 'en' => 'WhatsApp', 'fr' => 'WhatsApp', 'ar' => 'WhatsApp' ),
					'link'  => 'wa',
				),
			),
			'image' => 'product:white-preserved-rose-box',
		),
	),
);
