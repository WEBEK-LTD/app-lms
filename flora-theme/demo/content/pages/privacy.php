<?php
/**
 * Demo page: Privacy policy (Moroccan Law 09-08, with a GDPR section).
 *
 * The shop's legal and contact details come from Flora Admin › General ›
 * Shop details ([yf_store] tags): what is left empty is left out, and the
 * CNDP declaration is mentioned only once its number is filled in. Have the
 * text checked by a lawyer. Set as the WordPress privacy policy page on
 * import.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'en' => array(
		'title'   => 'Privacy policy',
		'slug'    => 'privacy',
		'excerpt' => 'What personal data Kech Flora collects, why, how long we keep it and your rights under Moroccan Law 09-08 and the GDPR.',
		'desc'    => 'How Kech Flora handles your personal data and your recipient’s: Moroccan Law 09-08 and the CNDP, GDPR rights for visitors from the EU.',
		'content' => <<<'HTML'
<p><em>Last updated: 10 December 2026</em></p>

<p>This policy explains how [yf_store field="legal_name"] ([yf_store_if field="legal_name"]“[yf_store field="name"]”, [/yf_store_if]“we”) collects and uses personal data when you visit this website, place an order or contact us. We process personal data in accordance with Moroccan Law No. 09-08 on the protection of individuals with regard to the processing of personal data, and, for visitors in the European Union, with the General Data Protection Regulation (EU) 2016/679 (“GDPR”).</p>

<h2>1. Who is responsible</h2>
<p>The data controller is [yf_store field="legal_name"][yf_store_if field="legal_form"], [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"], registered at the Trade Register under number [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"], ICE [yf_store field="ice"][/yf_store_if][yf_store_if field="address"], located at [yf_store field="address"][/yf_store_if].[yf_store_if field="email|phone"] Contact: [yf_store field="email,phone" link="1"].[/yf_store_if]</p>
[yf_store_if field="cndp"]<p>Our processing has been declared to the Moroccan data protection authority, the Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP), under number [yf_store field="cndp"].</p>[/yf_store_if]

<h2>2. What we collect</h2>
<ul>
<li><strong>About you, the customer:</strong> name, email address, phone number, billing address, order history, and your messages to us.</li>
<li><strong>About the recipient:</strong> name, delivery address, phone number and any delivery instructions you give us, plus the message for the card.</li>
<li><strong>Payment:</strong> payment status and a reference from our payment provider. Card numbers are entered on the provider’s secure page; we never see or store them.</li>
<li><strong>Technical data:</strong> IP address, browser type, pages viewed and the cookies described in our Cookie policy.</li>
<li><strong>Newsletter:</strong> your email address and the date of your consent, if you subscribe.</li>
</ul>
<p>We do not collect sensitive data. Please do not include health or other sensitive information in a card message unless you are comfortable with our florists and drivers reading it.</p>

<h2>3. Why we use it, and on what basis</h2>
<table>
<thead><tr><th>Purpose</th><th>Legal basis</th></tr></thead>
<tbody>
<tr><td>Preparing and delivering your order, writing the card, contacting you or the recipient about the delivery</td><td>Performance of the contract</td></tr>
<tr><td>Customer account, order history, customer service</td><td>Performance of the contract</td></tr>
<tr><td>Invoices and accounting records</td><td>Legal obligation</td></tr>
<tr><td>Preventing fraud and securing the website</td><td>Legitimate interest</td></tr>
<tr><td>Newsletter and offers by email</td><td>Your consent, which you can withdraw at any time</td></tr>
<tr><td>Audience measurement and marketing cookies, if enabled</td><td>Your consent</td></tr>
</tbody>
</table>

<h2>4. About the recipient</h2>
<p>When you send a gift, you give us someone else’s details. Please only do so for the purpose of the delivery. We use the recipient’s data only to deliver the order and contact them about it; we never add recipients to our mailing list.</p>

<h2>5. Who receives your data</h2>
<p>Only the people who need it: our florists and drivers; our courier partners for deliveries outside Marrakech; [yf_store field="payment_provider" fallback="our payment provider"] for payments; [yf_store field="host_provider" fallback="our hosting provider"], which hosts the website; [yf_store field="messaging_provider" fallback="our messaging provider"] for emails and messages; and our accountant. They act on our instructions and are bound to confidentiality. We may also disclose data when the law requires it. We never sell personal data.</p>

<h2>6. Transfers outside Morocco</h2>
<p>Some of our providers may store data outside Morocco. Where this happens, we make sure the transfer is permitted under Law 09-08, with the authorisation of the CNDP where required, and protected by appropriate safeguards.</p>

<h2>7. How long we keep it</h2>
<ul>
<li>Order and invoice data: 10 years, as required for accounting records.</li>
<li>Customer account: until you close it, then archived for the periods above.</li>
<li>Recipient details: 3 years after the delivery, to answer questions about the order and allow you to reorder.</li>
<li>Newsletter: until you unsubscribe.</li>
<li>Messages to customer service: 3 years after the last exchange.</li>
</ul>

<h2>8. Your rights</h2>
<p>Under Law 09-08, you have the right to be informed, to access your data, to have it corrected or deleted, and to object to its processing for legitimate reasons, including, at any time and free of charge, to object to marketing. To exercise these rights, write to us[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if] with proof of identity. We answer within the time limits set by law. You may also lodge a complaint with the CNDP (www.cndp.ma).</p>

<h2>9. Visitors in the European Union (GDPR)</h2>
<p>If you are in the European Union, the GDPR also applies when we offer you our services. The legal bases are those in section 3: contract (Art. 6(1)(b)), legal obligation (Art. 6(1)(c)), legitimate interest (Art. 6(1)(f)) and consent (Art. 6(1)(a)). In addition to the rights above, you have the right to restrict processing, to data portability and to withdraw consent at any time without affecting earlier processing. Your data is processed in Morocco, which does not have an EU adequacy decision; we transfer it because it is necessary to perform the contract you ask for (Art. 49(1)(b)) and protect it as described in this policy. You may lodge a complaint with the supervisory authority of the country where you live.</p>

<h2>10. Security</h2>
<p>The website uses an encrypted connection (HTTPS). Access to orders is limited to the people who need it, with personal accounts. No system is perfectly secure: if a breach affects your data, we will inform you and the authorities as required by law.</p>

<h2>11. Children</h2>
<p>Our services are intended for adults. We do not knowingly collect data from children under 16.</p>

<h2>12. Changes</h2>
<p>We may update this policy. The date at the top shows the latest version; significant changes will be announced on the website or by email.</p>
HTML
		,
	),
	'fr' => array(
		'title'   => 'Politique de confidentialité',
		'slug'    => 'confidentialite',
		'excerpt' => 'Les données personnelles que Kech Flora collecte, pourquoi, combien de temps nous les conservons et vos droits selon la loi 09-08 et le RGPD.',
		'desc'    => 'Comment Kech Flora traite vos données personnelles et celles du destinataire : loi marocaine 09-08 et la CNDP, droits RGPD pour les visiteurs de l’UE.',
		'content' => <<<'HTML'
<p><em>Dernière mise à jour : 10 décembre 2026</em></p>

<p>Cette politique explique comment [yf_store field="legal_name"] ([yf_store_if field="legal_name"]« [yf_store field="name"] », [/yf_store_if]« nous ») collecte et utilise des données personnelles lorsque vous visitez ce site, passez commande ou nous contactez. Nous traitons les données personnelles conformément à la loi marocaine n° 09-08 relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel et, pour les visiteurs situés dans l’Union européenne, au Règlement général sur la protection des données (UE) 2016/679 (« RGPD »).</p>

<h2>1. Responsable du traitement</h2>
<p>Le responsable du traitement est [yf_store field="legal_name"][yf_store_if field="legal_form"], [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"], immatriculée au registre du commerce sous le numéro [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"], ICE [yf_store field="ice"][/yf_store_if][yf_store_if field="address"], dont l’adresse est [yf_store field="address"][/yf_store_if].[yf_store_if field="email|phone"] Contact : [yf_store field="email,phone" link="1"].[/yf_store_if]</p>
[yf_store_if field="cndp"]<p>Nos traitements ont été déclarés à la Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP) sous le numéro [yf_store field="cndp"].</p>[/yf_store_if]

<h2>2. Données collectées</h2>
<ul>
<li><strong>Vous, le client :</strong> nom, adresse e-mail, téléphone, adresse de facturation, historique de commandes et vos messages.</li>
<li><strong>Le destinataire :</strong> nom, adresse de livraison, téléphone et instructions de livraison que vous nous donnez, ainsi que le message de la carte.</li>
<li><strong>Paiement :</strong> statut du paiement et référence fournie par notre prestataire de paiement. Le numéro de carte est saisi sur la page sécurisée du prestataire ; nous ne le voyons ni ne le conservons jamais.</li>
<li><strong>Données techniques :</strong> adresse IP, type de navigateur, pages consultées et cookies décrits dans notre politique cookies.</li>
<li><strong>Newsletter :</strong> votre adresse e-mail et la date de votre consentement, si vous vous inscrivez.</li>
</ul>
<p>Nous ne collectons pas de données sensibles. Évitez d’indiquer dans le message de la carte des informations de santé ou d’autres données sensibles, sauf si vous acceptez que nos fleuristes et livreurs les lisent.</p>

<h2>3. Finalités et bases légales</h2>
<table>
<thead><tr><th>Finalité</th><th>Base légale</th></tr></thead>
<tbody>
<tr><td>Préparer et livrer votre commande, écrire la carte, vous contacter ou contacter le destinataire au sujet de la livraison</td><td>Exécution du contrat</td></tr>
<tr><td>Compte client, historique des commandes, service client</td><td>Exécution du contrat</td></tr>
<tr><td>Factures et pièces comptables</td><td>Obligation légale</td></tr>
<tr><td>Prévention de la fraude et sécurité du site</td><td>Intérêt légitime</td></tr>
<tr><td>Newsletter et offres par e-mail</td><td>Votre consentement, révocable à tout moment</td></tr>
<tr><td>Mesure d’audience et cookies marketing, s’ils sont activés</td><td>Votre consentement</td></tr>
</tbody>
</table>

<h2>4. Le destinataire</h2>
<p>Lorsque vous offrez un cadeau, vous nous transmettez les coordonnées d’une autre personne. Merci de ne le faire que pour la livraison. Nous utilisons ces données uniquement pour livrer la commande et contacter le destinataire à ce sujet ; nous ne l’inscrivons jamais à notre newsletter.</p>

<h2>5. Destinataires des données</h2>
<p>Seules les personnes qui en ont besoin : nos fleuristes et livreurs ; nos transporteurs partenaires pour les livraisons hors de Marrakech ; [yf_store field="payment_provider" fallback="notre prestataire de paiement"] pour les paiements ; [yf_store field="host_provider" fallback="notre hébergeur"], qui héberge le site ; [yf_store field="messaging_provider" fallback="notre prestataire de messagerie"] pour les e-mails et messages ; et notre comptable. Ils agissent sur nos instructions et sont tenus à la confidentialité. Nous pouvons aussi communiquer des données lorsque la loi l’exige. Nous ne vendons jamais de données personnelles.</p>

<h2>6. Transferts hors du Maroc</h2>
<p>Certains prestataires peuvent stocker des données hors du Maroc. Dans ce cas, nous veillons à ce que le transfert soit permis par la loi 09-08, avec l’autorisation de la CNDP lorsqu’elle est requise, et encadré par des garanties appropriées.</p>

<h2>7. Durées de conservation</h2>
<ul>
<li>Commandes et factures : 10 ans, comme l’exigent les obligations comptables.</li>
<li>Compte client : jusqu’à sa fermeture, puis archivage pour les durées ci-dessus.</li>
<li>Coordonnées du destinataire : 3 ans après la livraison, pour répondre aux questions sur la commande et vous permettre de commander à nouveau.</li>
<li>Newsletter : jusqu’à votre désinscription.</li>
<li>Échanges avec le service client : 3 ans après le dernier échange.</li>
</ul>

<h2>8. Vos droits</h2>
<p>Selon la loi 09-08, vous disposez d’un droit d’information, d’accès, de rectification et de suppression, ainsi que du droit de vous opposer au traitement pour des motifs légitimes et, à tout moment et gratuitement, à la prospection commerciale. Pour exercer ces droits, écrivez-nous[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if] en joignant un justificatif d’identité. Nous répondons dans les délais prévus par la loi. Vous pouvez également saisir la CNDP (www.cndp.ma).</p>

<h2>9. Visiteurs situés dans l’Union européenne (RGPD)</h2>
<p>Si vous vous trouvez dans l’Union européenne, le RGPD s’applique également lorsque nous vous proposons nos services. Les bases légales sont celles de la section 3 : contrat (art. 6, 1, b), obligation légale (art. 6, 1, c), intérêt légitime (art. 6, 1, f) et consentement (art. 6, 1, a). En plus des droits ci-dessus, vous disposez du droit à la limitation du traitement, du droit à la portabilité et du droit de retirer votre consentement à tout moment, sans effet sur les traitements antérieurs. Vos données sont traitées au Maroc, qui ne bénéficie pas d’une décision d’adéquation de l’UE ; nous les transférons parce que c’est nécessaire à l’exécution du contrat que vous demandez (art. 49, 1, b) et les protégeons comme décrit ici. Vous pouvez introduire une réclamation auprès de l’autorité de contrôle de votre pays de résidence.</p>

<h2>10. Sécurité</h2>
<p>Le site utilise une connexion chiffrée (HTTPS). L’accès aux commandes est limité aux personnes qui en ont besoin, avec des comptes personnels. Aucun système n’est infaillible : si une violation touche vos données, nous vous en informerons, ainsi que les autorités, comme la loi l’exige.</p>

<h2>11. Mineurs</h2>
<p>Nos services s’adressent aux adultes. Nous ne collectons pas sciemment de données concernant des enfants de moins de 16 ans.</p>

<h2>12. Modifications</h2>
<p>Nous pouvons mettre à jour cette politique. La date en haut de page indique la dernière version ; les changements importants seront annoncés sur le site ou par e-mail.</p>
HTML
		,
	),
	'ar' => array(
		'title'   => 'سياسة الخصوصية',
		'slug'    => 'سياسة-الخصوصية',
		'excerpt' => 'البيانات الشخصية التي تجمعها Kech Flora، ولماذا، ومدة الاحتفاظ بها، وحقوقك بموجب القانون المغربي 09-08 واللائحة الأوروبية العامة لحماية البيانات.',
		'desc'    => 'كيف تعالج Kech Flora بياناتك الشخصية وبيانات المستلم: القانون المغربي 09-08 واللجنة الوطنية، وحقوق زوار الاتحاد الأوروبي.',
		'content' => <<<'HTML'
<p><em>آخر تحديث: 10 ديسمبر 2026</em></p>

<p>توضح هذه السياسة كيف تجمع [yf_store field="legal_name"] ([yf_store_if field="legal_name"]«[yf_store field="name"]» أو [/yf_store_if]«نحن») البيانات الشخصية وتستعملها حين تزور هذا الموقع أو تطلب منه أو تتواصل معنا. نعالج البيانات الشخصية وفقاً للقانون المغربي رقم 09-08 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي، وبالنسبة للزوار المقيمين في الاتحاد الأوروبي، وفقاً للائحة العامة لحماية البيانات (الاتحاد الأوروبي) 2016/679.</p>

<h2>1. المسؤول عن المعالجة</h2>
<p>المسؤول عن المعالجة هو [yf_store field="legal_name"][yf_store_if field="legal_form"]، [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"]، المسجلة في السجل التجاري تحت رقم [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"]، رقم التعريف الموحد [yf_store field="ice"][/yf_store_if][yf_store_if field="address"]، وعنوانها [yf_store field="address"][/yf_store_if].[yf_store_if field="email|phone"] للتواصل: [yf_store field="email,phone" link="1"].[/yf_store_if]</p>
[yf_store_if field="cndp"]<p>صرّحنا بمعالجاتنا لدى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي تحت رقم [yf_store field="cndp"].</p>[/yf_store_if]

<h2>2. البيانات التي نجمعها</h2>
<ul>
<li><strong>بياناتك بصفتك زبوناً:</strong> الاسم، والبريد الإلكتروني، ورقم الهاتف، وعنوان الفوترة، وسجل الطلبات، ورسائلك إلينا.</li>
<li><strong>بيانات المستلم:</strong> الاسم، وعنوان التوصيل، ورقم الهاتف، وتعليمات التوصيل التي تعطينا إياها، ونص البطاقة.</li>
<li><strong>الدفع:</strong> حالة الدفع ومرجع من مزوّد خدمة الدفع. يُدخَل رقم البطاقة في صفحة المزوّد الآمنة، ولا نراه ولا نحتفظ به أبداً.</li>
<li><strong>بيانات تقنية:</strong> عنوان IP، ونوع المتصفح، والصفحات التي تزورها، وملفات تعريف الارتباط الموضحة في سياسة ملفات تعريف الارتباط.</li>
<li><strong>النشرة البريدية:</strong> بريدك الإلكتروني وتاريخ موافقتك، إن اشتركت.</li>
</ul>
<p>لا نجمع بيانات حساسة. نرجو ألا تكتب في البطاقة معلومات صحية أو غيرها من المعلومات الحساسة، إلا إن كنت لا تمانع أن يقرأها باعة الزهور والسائقون لدينا.</p>

<h2>3. أغراض الاستعمال وأساسه القانوني</h2>
<table>
<thead><tr><th>الغرض</th><th>الأساس القانوني</th></tr></thead>
<tbody>
<tr><td>تحضير طلبك وتوصيله، وكتابة البطاقة، والتواصل معك أو مع المستلم بشأن التوصيل</td><td>تنفيذ العقد</td></tr>
<tr><td>حساب الزبون، وسجل الطلبات، وخدمة الزبناء</td><td>تنفيذ العقد</td></tr>
<tr><td>الفواتير والوثائق المحاسبية</td><td>التزام قانوني</td></tr>
<tr><td>منع الاحتيال وتأمين الموقع</td><td>المصلحة المشروعة</td></tr>
<tr><td>النشرة البريدية والعروض عبر البريد الإلكتروني</td><td>موافقتك، ويمكنك سحبها في أي وقت</td></tr>
<tr><td>قياس عدد الزوار وملفات التسويق، إن فُعّلت</td><td>موافقتك</td></tr>
</tbody>
</table>

<h2>4. بشأن المستلم</h2>
<p>حين ترسل هدية، فأنت تعطينا بيانات شخص آخر، فنرجو أن يكون ذلك لغرض التوصيل فقط. لا نستعمل بيانات المستلم إلا لتوصيل الطلب والتواصل معه بشأنه، ولا نضيفه أبداً إلى قائمتنا البريدية.</p>

<h2>5. من يتلقى بياناتك</h2>
<p>من يحتاجها فقط: باعة الزهور والسائقون لدينا؛ وشركاء النقل للتوصيل خارج مراكش؛ و[yf_store field="payment_provider" fallback="مزوّد الدفع لدينا"] لمعالجة المدفوعات؛ و[yf_store field="host_provider" fallback="مزوّد الاستضافة لدينا"] الذي يستضيف الموقع؛ و[yf_store field="messaging_provider" fallback="مزوّد خدمة المراسلة لدينا"] للرسائل الإلكترونية؛ ومحاسبنا. يعملون وفق تعليماتنا وهم ملزمون بالسرية. وقد نكشف عن بيانات إذا اقتضى القانون ذلك. لا نبيع البيانات الشخصية أبداً.</p>

<h2>6. نقل البيانات خارج المغرب</h2>
<p>قد يخزّن بعض مزوّدينا البيانات خارج المغرب. في هذه الحالة نتأكد من أن النقل مسموح به وفق القانون 09-08، بإذن من اللجنة الوطنية حين يكون ذلك مطلوباً، ومحمي بضمانات مناسبة.</p>

<h2>7. مدة الاحتفاظ</h2>
<ul>
<li>بيانات الطلبات والفواتير: 10 سنوات، كما تقتضي الالتزامات المحاسبية.</li>
<li>حساب الزبون: إلى أن تغلقه، ثم يُؤرشف للمدد المذكورة أعلاه.</li>
<li>بيانات المستلم: 3 سنوات بعد التوصيل، للإجابة عن الأسئلة المتعلقة بالطلب ولتمكينك من إعادة الطلب.</li>
<li>النشرة البريدية: إلى أن تلغي اشتراكك.</li>
<li>المراسلات مع خدمة الزبناء: 3 سنوات بعد آخر تواصل.</li>
</ul>

<h2>8. حقوقك</h2>
<p>بموجب القانون 09-08، لك الحق في الإخبار، والولوج إلى بياناتك، وتصحيحها أو حذفها، والاعتراض على معالجتها لأسباب مشروعة، والاعتراض في أي وقت ومجاناً على الاستعمال لأغراض تسويقية. لممارسة هذه الحقوق، راسلنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if] مع ما يثبت هويتك، ونجيبك داخل الآجال القانونية. ويمكنك أيضاً تقديم شكاية إلى اللجنة الوطنية (www.cndp.ma).</p>

<h2>9. زوار الاتحاد الأوروبي</h2>
<p>إذا كنت مقيماً في الاتحاد الأوروبي، تسري عليك أيضاً اللائحة العامة لحماية البيانات حين نعرض عليك خدماتنا. الأسس القانونية هي المذكورة في الفقرة 3: العقد (المادة 6(1)(ب))، والالتزام القانوني (المادة 6(1)(ج))، والمصلحة المشروعة (المادة 6(1)(و))، والموافقة (المادة 6(1)(أ)). وإضافة إلى الحقوق السابقة، لك الحق في تقييد المعالجة، وفي نقل بياناتك، وفي سحب موافقتك في أي وقت دون أن يمس ذلك المعالجة السابقة. تُعالَج بياناتك في المغرب، الذي لا يحظى بقرار كفاية من الاتحاد الأوروبي، وننقلها لأن ذلك ضروري لتنفيذ العقد الذي تطلبه (المادة 49(1)(ب))، ونحميها كما هو موضح في هذه السياسة. يمكنك تقديم شكاية إلى سلطة الرقابة في بلد إقامتك.</p>

<h2>10. الأمان</h2>
<p>يستعمل الموقع اتصالاً مشفّراً (HTTPS). يقتصر الولوج إلى الطلبات على من يحتاجه، بحسابات شخصية. لا يوجد نظام آمن تماماً، وإذا تعرضت بياناتك لاختراق فسنخبرك ونخبر السلطات كما يقتضي القانون.</p>

<h2>11. القاصرون</h2>
<p>خدماتنا موجهة للراشدين، ولا نجمع عن قصد بيانات أطفال دون 16 سنة.</p>

<h2>12. التعديلات</h2>
<p>قد نحدّث هذه السياسة. يشير التاريخ أعلى الصفحة إلى آخر نسخة، وسنعلن التغييرات المهمة على الموقع أو عبر البريد الإلكتروني.</p>
HTML
		,
	),
);
