<?php
/**
 * Majorelle demo page: Terms & conditions of sale (Morocco: Law 31-08 on
 * consumer protection, Law 53-05 on electronic contracts, Law 09-08).
 *
 * Built on the Atelier terms (demo/content/pages/terms.php): same rules,
 * same store tags (the details of Flora Admin › General › Shop details,
 * left out while empty). Have the text checked by a lawyer. Set as the
 * WooCommerce terms page on import.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'terms',
	'title'    => array(
		'en' => 'Terms & conditions',
		'fr' => 'Conditions générales de vente',
		'ar' => 'الشروط والأحكام',
	),
	'slug'     => array(
		'en' => 'terms',
		'fr' => 'conditions-generales',
		'ar' => 'الشروط-والأحكام',
	),
	'excerpt'  => array(
		'en' => 'The terms that apply to every order placed with Kech Flora: products, prices in MAD, payment, delivery, cancellation, withdrawal, complaints and the law that governs them.',
		'fr' => 'Les conditions qui s’appliquent à chaque commande passée chez Kech Flora : produits, prix en MAD, paiement, livraison, annulation, rétractation, réclamations et droit applicable.',
		'ar' => 'الشروط التي تسري على كل طلب لدى Kech Flora: المنتجات، والأسعار بالدرهم، والدفع، والتوصيل، والإلغاء، والتراجع، والشكايات، والقانون الواجب التطبيق.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Terms & conditions of sale | Kech Flora',
			'fr' => 'Conditions générales de vente | Kech Flora',
			'ar' => 'الشروط العامة للبيع | Kech Flora',
		),
		'desc'  => array(
			'en' => 'Kech Flora terms of sale, Marrakech: orders, prices in MAD incl. VAT, payment, delivery, substitutions, cancellation, withdrawal and complaints.',
			'fr' => 'CGV de Kech Flora, Marrakech : commande, prix TTC en MAD, paiement, livraison, substitutions, annulation, rétractation et réclamations.',
			'ar' => 'شروط البيع لدى Kech Flora بمراكش: الطلب، والأسعار بالدرهم شاملة الضريبة، والدفع، والتوصيل، والاستبدال، والإلغاء، والتراجع، والشكايات.',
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
				'en' => 'Terms & {conditions} of sale',
				'fr' => 'Conditions {générales} de vente',
				'ar' => 'الشروط {العامة} للبيع',
			),
			'lead'    => array(
				'en' => 'What we promise when you order, and what we ask of you in return. Written to be read, not skimmed: a bouquet is a small contract, and a gift is someone else’s day.',
				'fr' => 'Ce que nous promettons lorsque vous commandez, et ce que nous vous demandons en retour. Écrit pour être lu : un bouquet est un petit contrat, et un cadeau, la journée de quelqu’un d’autre.',
				'ar' => 'ما نلتزم به حين تطلب، وما نطلبه منك في المقابل. كُتب ليُقرأ لا ليُتصفّح: فالباقة عقد صغير، والهدية يوم شخص آخر.',
			),
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Refund & replacement', 'fr' => 'Remboursement et remplacement', 'ar' => 'الاسترداد والاستبدال' ),
					'link'  => 'page:refund',
				),
				array(
					'label' => array( 'en' => 'Delivery policy', 'fr' => 'Politique de livraison', 'ar' => 'سياسة التوصيل' ),
					'link'  => 'page:shipping',
				),
			),
		),

		/* ----------------------------------------------------------- legal */
		array(
			'type'    => 'legal',
			'id'      => 'terms',
			'toc'     => true,
			'updated' => '2026-12-10',
			'body'    => array(
				'en' => <<<'HTML'
<h3>1. Who we are</h3>
<p>This website is operated by [yf_store field="legal_name"][yf_store_if field="legal_form"], [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"], registered at the Trade Register under number [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"], ICE [yf_store field="ice"][/yf_store_if][yf_store_if field="if"], IF [yf_store field="if"][/yf_store_if][yf_store_if field="address"], located at [yf_store field="address"][/yf_store_if] ([yf_store_if field="legal_name"]“[yf_store field="name"]”, [/yf_store_if]“we”, “us”).</p>
[yf_store_if field="email|phone"]<p>Contact: [yf_store field="email,phone" link="1"].</p>[/yf_store_if]

<h3>2. Definitions</h3>
<ul>
<li><strong>Customer</strong> (“you”): the person who places and pays for an order.</li>
<li><strong>Recipient</strong>: the person to whom the order is delivered, who may be you or someone else.</li>
<li><strong>Products</strong>: fresh flower arrangements, plants, and the gifts we sell with or without flowers (chocolates, cakes, fruit and nut baskets, perfumes, plush toys, balloons and similar items).</li>
<li><strong>Order</strong>: your purchase of one or more products with a delivery, confirmed by us in writing.</li>
<li><strong>Consumer</strong>: a customer acting for purposes outside their trade or profession, within the meaning of Law No. 31-08.</li>
</ul>

<h3>3. Scope</h3>
<p>These terms apply to every order placed on this website, and to orders placed by WhatsApp, phone or email, for delivery to yourself or to a recipient. By placing an order you accept them. The version that applies is the one online on the day you confirm your order.</p>
<p>They apply together with our Delivery &amp; shipping policy, our Refund &amp; replacement policy, our Privacy policy and our Cookie policy. Orders for weddings, events and corporate gifts are also governed by the quote we send you; where the quote and these terms differ, the quote prevails.</p>
<p>These terms are available in English, French and Arabic. The three versions have the same value.</p>

<h3>4. Information before you order</h3>
<p>Before you confirm, the website shows you, for each product, its main characteristics and its price in Moroccan dirhams, then, at checkout, the delivery fee, the available dates and time slots, the total amount to pay, the payment methods and a link to these terms. You can check and correct every detail of your order before confirming it.</p>

<h3>5. Our products</h3>
<p>Our flowers are natural products, prepared by hand on the day of delivery. Photographs show a design as we usually make it. The shade, size and opening of the flowers, the number of leaves and the colour of the wrapping may vary with the season and the market, without changing the style, the main colours or the value of the design.</p>
<p>When a flower or an item is not available, we replace it with one of the same style and colour and of equal or higher value, as described in our Delivery &amp; shipping policy. Chocolates, cakes, perfumes and other products are subject to availability; we may replace them with a product of equal or higher value and similar type, and we tell you before delivery if the difference is significant.</p>
<p>Cut flowers open and fade over the days that follow delivery: this is their nature, not a defect. Our care guide explains how to make them last.</p>

<h3>6. Prices and VAT</h3>
<ul>
<li>Prices are in Moroccan dirhams (MAD) and include all taxes, including value added tax (VAT) at the rate in force.</li>
<li>Delivery fees depend on the delivery area, date and time slot. They are added at checkout and shown before you pay.</li>
<li>Prices shown in another currency are for information only. The amount charged is the amount in MAD, converted by your bank or card issuer, which may add its own fees.</li>
<li>We may change our prices at any time. The price that applies is the one shown when you confirm your order.</li>
<li>If a price is obviously wrong because of a technical or typing error (for example, a bouquet shown at 1 MAD), we will contact you before preparing the order: you may confirm it at the correct price or cancel it with a full refund.</li>
</ul>

<h3>7. Offers, codes and gifts</h3>
<p>Offers and discount codes are valid for the period and under the conditions shown with them. Unless stated otherwise, only one code can be used per order, codes cannot be exchanged for cash, and they do not apply to delivery fees. A gift offered with a purchase is subject to availability and is not refunded separately. If an order that received an offer is refunded in part, the refund takes the discount into account.</p>

<h3>8. Placing an order online</h3>
<ol>
<li>You choose your products and their options.</li>
<li>You choose the delivery date and, in Marrakech, the time slot.</li>
<li>You enter the recipient’s details, the delivery instructions and the message for the card.</li>
<li>You check the summary of your order and correct it if needed.</li>
<li>You accept these terms and confirm the order with an obligation to pay.</li>
</ol>
<p>The contract is formed when we send you the order confirmation by email, in accordance with Law No. 53-05 on the electronic exchange of legal data. The confirmation sets out the products, the price, the delivery details and a link to these terms. We keep a record of your order, which you can find in your account if you have one, or obtain by writing to us.</p>
<p>We may refuse or cancel an order, with a full refund, if the delivery address is outside our areas, if a product is unavailable with no reasonable substitute, if payment is refused, or in case of a suspected fraud.</p>
<p>You are responsible for the accuracy of the details you give us, in particular the recipient’s name, address and phone number.</p>

<h3>9. Orders by WhatsApp, phone or email</h3>
<p>When you order through one of these channels, we send you a written summary of the order with its total amount, and, where applicable, a secure payment link. The contract is formed when you confirm that summary and the payment is received, or, for cash on delivery, when we confirm the order in writing. These terms apply in the same way.</p>

<h3>10. Your account</h3>
<p>You may order as a guest or create an account. You sign in with a one-time code sent by WhatsApp or email, or with a password, depending on the methods offered. Keep your access private: actions taken from your account are presumed to be yours. We may suspend an account in case of misuse, fraud or a breach of these terms, after telling you why where the law allows.</p>

<h3>11. Payment</h3>
<p>Payment is made online through the payment methods shown at checkout, processed by [yf_store field="payment_provider" fallback="our payment provider"]. Your bank may ask you to confirm the payment (for example, by a code sent to your phone). Your order is prepared once payment is confirmed. If payment fails, the order is not confirmed and the time slot is not reserved.</p>
<p>Where cash on delivery is offered, it is shown at checkout with its conditions. The amount is then paid to the driver in dirhams when the order is handed over.</p>
<p>An invoice is sent by email with your order confirmation or once the order is delivered. If you order for a company, give us its name and ICE number when you order (by email or WhatsApp, before delivery) so that they appear on the invoice: we cannot change an invoice once it has been issued.</p>

<h3>12. Delivery</h3>
<p>We deliver in Marrakech the same day for orders placed before 15:00 (13:00 for some outer areas), every day from 10:00 to 21:00, and the next day in other Moroccan cities served by our courier partners. Dates, slots, fees, and the absent-recipient and wrong-address rules are set out in our Delivery &amp; shipping policy.</p>
<p>Delivery times are respected as far as possible. A short delay caused by traffic, weather or events outside our control does not give right to compensation, but we will always keep you informed. The products are under our responsibility until they are handed to the recipient or to the person who accepts them on the recipient’s behalf.</p>

<h3>13. The card</h3>
<p>Every order can carry a card, written by hand, free of charge. We copy the message you give us as it is, within the length allowed at checkout. We do not correct its wording unless you ask us to. We may decline to write a message that is unlawful, insulting or threatening; in that case we contact you before delivery.</p>

<h3>14. Cancellation and changes</h3>
<p>You can cancel or change your order free of charge until we start preparing it, by writing to us with your order number. We then refund it in full. Once preparation has started, the order can no longer be cancelled, but we will try to change the card message or the delivery slot when the route allows.</p>

<h3>15. Right of withdrawal</h3>
<p>Under Article 38 of Law No. 31-08 on consumer protection, the right of withdrawal does not apply to:</p>
<ul>
<li>goods that are likely to deteriorate or expire rapidly, such as fresh flowers, plants, cakes, fruit and other food;</li>
<li>goods made to your specifications or clearly personalised, such as an arrangement composed to your request, or a box with initials, a name or numbers.</li>
</ul>
<p>For other non-perishable products that have not been opened or used, such as a sealed perfume or a plush toy, you may withdraw within 7 days of delivery by writing to us, without having to give a reason. The product must be returned complete, in its original packaging and in its original condition. Return costs are at your expense, and we refund the product within 15 days of receiving it back.</p>

<h3>16. Complaints and replacements</h3>
<p>If a product arrives damaged, not fresh or clearly different from your order, tell us within 24 hours of delivery with a photo. We will replace it or refund you as set out in our Refund &amp; replacement policy. This does not affect your statutory rights, including the legal guarantee against hidden defects.</p>

<h3>17. Weddings, events and custom orders</h3>
<p>For events and custom work, we send you a written quote. The booking is confirmed by a deposit of 50% of the quote; the balance is due no later than 3 days before the event. If you cancel more than 30 days before the event, the deposit is refunded minus any costs already incurred; if you cancel later, the deposit is kept. Changes in the number of pieces are possible until 7 days before the event.</p>
<p>Corporate orders (several deliveries, gifts for clients or staff) follow the quote we send you and, for the rest, these terms.</p>

<h3>18. Liability</h3>
<p>We are responsible for the proper performance of your order. We are not responsible for delays or failures caused by incorrect information you gave us, by the recipient’s absence or refusal, or by events beyond our reasonable control (force majeure).</p>
<p>Some flowers and plants can be harmful to pets or cause allergies; please let us know when you order if this is a concern, and we will choose the flowers accordingly. We are not responsible for the condition of flowers that have not been looked after as recommended once delivered.</p>
<p>Except in case of fraud or gross negligence, and within the limits allowed by the law that protects consumers, our liability for an order is limited to the amount paid for that order.</p>

<h3>19. Force majeure</h3>
<p>Neither party is liable for a failure caused by an event beyond its control that it could not reasonably foresee or avoid, such as extreme weather, floods, road closures, strikes, public events, an epidemic or a decision of the authorities. We will tell you as soon as possible and agree a new delivery with you or, if that is not possible, refund the part of the order that could not be performed.</p>

<h3>20. Intellectual property</h3>
<p>The website, its texts, photographs and designs belong to Kech Flora or its partners and may not be reproduced without our permission. You may share a link to a page or a photograph of a bouquet you received.</p>

<h3>21. Reviews</h3>
<p>You may publish a review of a product you bought. It must be honest, about the product or the service, and must not contain insults, personal data of others or advertising. We may refuse or remove a review that does not meet these rules. We do not edit reviews and do not publish invented ones.</p>

<h3>22. Personal data</h3>
<p>We process your personal data and the recipient’s as described in our Privacy policy, in accordance with Law No. 09-08.</p>

<h3>23. Changes to these terms</h3>
<p>We may change these terms at any time. The terms that apply to an order are those online on the day it is confirmed.</p>

<h3>24. Validity</h3>
<p>If a clause of these terms is held invalid, the other clauses remain in force. Our not enforcing a clause at a given time does not mean we waive it.</p>

<h3>25. Applicable law and disputes</h3>
<p>These terms are governed by Moroccan law. In case of a dispute, please contact us first[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] or[/yf_store_if][yf_store_if field="whatsapp"] on WhatsApp at [yf_store field="whatsapp" link="1"][/yf_store_if]: most problems are solved with a message, and we answer every written complaint.</p>
<p>Failing an amicable solution, the competent courts of Marrakech will have jurisdiction, without prejudice to the protective rules that apply to consumers: a consumer may bring the matter before the court of their domicile or residence, or of the place where the damage occurred, as provided by Law No. 31-08, and a consumer resident in the European Union keeps the protection of the mandatory rules of the country where they live.</p>
HTML
				,
				'fr' => <<<'HTML'
<h3>1. Qui sommes-nous</h3>
<p>Ce site est exploité par [yf_store field="legal_name"][yf_store_if field="legal_form"], [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"], immatriculée au registre du commerce sous le numéro [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"], ICE [yf_store field="ice"][/yf_store_if][yf_store_if field="if"], IF [yf_store field="if"][/yf_store_if][yf_store_if field="address"], dont l’adresse est [yf_store field="address"][/yf_store_if] ([yf_store_if field="legal_name"]« [yf_store field="name"] », [/yf_store_if]« nous »).</p>
[yf_store_if field="email|phone"]<p>Contact : [yf_store field="email,phone" link="1"].</p>[/yf_store_if]

<h3>2. Définitions</h3>
<ul>
<li><strong>Client</strong> (« vous ») : la personne qui passe et paie la commande.</li>
<li><strong>Destinataire</strong> : la personne à qui la commande est livrée, qui peut être vous-même ou un tiers.</li>
<li><strong>Produits</strong> : les compositions de fleurs fraîches, les plantes et les cadeaux vendus avec ou sans fleurs (chocolats, gâteaux, paniers de fruits et de fruits secs, parfums, peluches, ballons et articles similaires).</li>
<li><strong>Commande</strong> : votre achat d’un ou plusieurs produits avec une livraison, confirmé par écrit par nos soins.</li>
<li><strong>Consommateur</strong> : le client qui agit à des fins étrangères à son activité commerciale ou professionnelle, au sens de la loi n° 31-08.</li>
</ul>

<h3>3. Champ d’application</h3>
<p>Ces conditions s’appliquent à toute commande passée sur ce site, ainsi qu’aux commandes passées par WhatsApp, par téléphone ou par e-mail, pour une livraison à vous-même ou à un destinataire. En passant commande, vous les acceptez. La version applicable est celle en ligne le jour où vous confirmez votre commande.</p>
<p>Elles s’appliquent avec notre Politique de livraison, notre Politique de remboursement et de remplacement, notre Politique de confidentialité et notre Politique cookies. Les commandes pour mariages, événements et cadeaux d’entreprise sont également régies par le devis que nous vous adressons ; en cas de différence, le devis prévaut.</p>
<p>Ces conditions existent en français, en anglais et en arabe. Les trois versions ont la même valeur.</p>

<h3>4. Information avant la commande</h3>
<p>Avant que vous ne confirmiez, le site vous présente, pour chaque produit, ses caractéristiques essentielles et son prix en dirhams, puis, au moment du paiement, les frais de livraison, les dates et créneaux disponibles, le montant total à payer, les moyens de paiement et un lien vers ces conditions. Vous pouvez vérifier et corriger chaque élément de votre commande avant de la confirmer.</p>

<h3>5. Nos produits</h3>
<p>Nos fleurs sont des produits naturels, préparés à la main le jour de la livraison. Les photographies montrent une composition telle que nous la réalisons habituellement. La nuance, la taille et l’ouverture des fleurs, le nombre de feuillages et la couleur de l’emballage peuvent varier selon la saison et le marché, sans changer le style, les couleurs dominantes ni la valeur de la composition.</p>
<p>Lorsqu’une fleur ou un article n’est pas disponible, nous le remplaçons par un autre de même style et de même couleur, d’une valeur égale ou supérieure, comme le prévoit notre Politique de livraison. Les chocolats, gâteaux, parfums et autres produits sont proposés dans la limite des stocks disponibles ; nous pouvons les remplacer par un produit de même nature et d’une valeur égale ou supérieure, et nous vous prévenons avant la livraison si la différence est importante.</p>
<p>Les fleurs coupées s’ouvrent puis fanent dans les jours qui suivent la livraison : c’est leur nature, non un défaut. Notre guide d’entretien explique comment les faire durer.</p>

<h3>6. Prix et TVA</h3>
<ul>
<li>Les prix sont indiqués en dirhams marocains (MAD), toutes taxes comprises, TVA incluse au taux en vigueur.</li>
<li>Les frais de livraison dépendent de la zone, de la date et du créneau. Ils sont ajoutés au moment du paiement et affichés avant que vous ne payiez.</li>
<li>Les prix affichés dans une autre devise sont donnés à titre indicatif. Le montant débité est le montant en MAD, converti par votre banque ou l’émetteur de votre carte, qui peut appliquer ses propres frais.</li>
<li>Nous pouvons modifier nos prix à tout moment. Le prix applicable est celui affiché lors de la confirmation de votre commande.</li>
<li>Si un prix est manifestement erroné à la suite d’une erreur technique ou de saisie (un bouquet affiché à 1 MAD, par exemple), nous vous contactons avant de préparer la commande : vous pouvez la confirmer au prix correct ou l’annuler avec un remboursement intégral.</li>
</ul>

<h3>7. Offres, codes et cadeaux</h3>
<p>Les offres et codes de réduction sont valables pendant la période et aux conditions indiquées. Sauf mention contraire, un seul code est utilisable par commande, les codes ne sont pas échangeables contre de l’argent et ne s’appliquent pas aux frais de livraison. Un cadeau offert pour un achat est proposé dans la limite des stocks et n’est pas remboursé séparément. Si une commande ayant bénéficié d’une offre est remboursée en partie, le remboursement tient compte de la réduction.</p>

<h3>8. Commander sur le site</h3>
<ol>
<li>Vous choisissez vos produits et leurs options.</li>
<li>Vous choisissez la date de livraison et, à Marrakech, le créneau.</li>
<li>Vous indiquez les coordonnées du destinataire, les instructions de livraison et le message de la carte.</li>
<li>Vous vérifiez le récapitulatif de votre commande et le corrigez si nécessaire.</li>
<li>Vous acceptez ces conditions et confirmez la commande avec obligation de paiement.</li>
</ol>
<p>Le contrat est formé lorsque nous vous envoyons la confirmation de commande par e-mail, conformément à la loi n° 53-05 relative à l’échange électronique de données juridiques. La confirmation reprend les produits, le prix, les informations de livraison et un lien vers ces conditions. Nous archivons votre commande : vous la retrouvez dans votre compte si vous en avez un, ou sur simple demande écrite.</p>
<p>Nous pouvons refuser ou annuler une commande, avec remboursement intégral, si l’adresse de livraison est hors de nos zones, si un produit est indisponible sans remplacement raisonnable, si le paiement est refusé ou en cas de suspicion de fraude.</p>
<p>Vous êtes responsable de l’exactitude des informations transmises, en particulier le nom, l’adresse et le numéro de téléphone du destinataire.</p>

<h3>9. Commandes par WhatsApp, téléphone ou e-mail</h3>
<p>Lorsque vous commandez par l’un de ces canaux, nous vous adressons un récapitulatif écrit de la commande avec son montant total et, le cas échéant, un lien de paiement sécurisé. Le contrat est formé lorsque vous confirmez ce récapitulatif et que le paiement est reçu ou, en cas de paiement à la livraison, lorsque nous confirmons la commande par écrit. Ces conditions s’appliquent de la même façon.</p>

<h3>10. Votre compte</h3>
<p>Vous pouvez commander sans compte ou en créer un. Vous vous connectez avec un code à usage unique envoyé par WhatsApp ou par e-mail, ou avec un mot de passe, selon les moyens proposés. Gardez vos accès pour vous : les actions effectuées depuis votre compte sont présumées être les vôtres. Nous pouvons suspendre un compte en cas d’usage abusif, de fraude ou de manquement à ces conditions, en vous en indiquant la raison lorsque la loi le permet.</p>

<h3>11. Paiement</h3>
<p>Le paiement s’effectue en ligne par les moyens proposés au moment de la commande, traités par [yf_store field="payment_provider" fallback="notre prestataire de paiement"]. Votre banque peut vous demander de confirmer le paiement (par un code reçu sur votre téléphone, par exemple). Votre commande est préparée dès la confirmation du paiement. Si le paiement échoue, la commande n’est pas confirmée et le créneau n’est pas réservé.</p>
<p>Lorsque le paiement à la livraison est proposé, il apparaît au moment de la commande avec ses conditions. Le montant est alors réglé en dirhams au livreur, à la remise de la commande.</p>
<p>Une facture vous est envoyée par e-mail avec la confirmation de commande ou après la livraison. Si vous commandez pour une société, indiquez-nous sa raison sociale et son ICE lors de la commande (par e-mail ou WhatsApp, avant la livraison) afin qu’ils figurent sur la facture : une facture émise ne peut plus être modifiée.</p>

<h3>12. Livraison</h3>
<p>Nous livrons à Marrakech le jour même pour les commandes passées avant 15 h 00 (13 h 00 pour certaines zones périphériques), tous les jours de 10 h 00 à 21 h 00, et le lendemain dans les autres villes marocaines desservies par nos transporteurs partenaires. Les dates, créneaux, frais et les règles en cas d’absence du destinataire ou d’adresse erronée figurent dans notre Politique de livraison.</p>
<p>Les horaires de livraison sont respectés dans toute la mesure du possible. Un léger retard dû à la circulation, à la météo ou à des événements indépendants de notre volonté n’ouvre pas droit à indemnisation, mais nous vous tenons toujours informé. Les produits restent sous notre responsabilité jusqu’à leur remise au destinataire ou à la personne qui les accepte pour lui.</p>

<h3>13. La carte</h3>
<p>Chaque commande peut être accompagnée d’une carte écrite à la main, gratuitement. Nous recopions votre message tel quel, dans la limite de longueur permise lors de la commande, sans en corriger la formulation sauf si vous nous le demandez. Nous pouvons refuser d’écrire un message illicite, injurieux ou menaçant ; nous vous contactons alors avant la livraison.</p>

<h3>14. Annulation et modification</h3>
<p>Vous pouvez annuler ou modifier votre commande gratuitement tant que nous n’avons pas commencé à la préparer, en nous écrivant avec votre numéro de commande. Nous la remboursons alors intégralement. Une fois la préparation commencée, la commande ne peut plus être annulée, mais nous essayons de modifier le message de la carte ou le créneau de livraison lorsque la tournée le permet.</p>

<h3>15. Droit de rétractation</h3>
<p>Conformément à l’article 38 de la loi n° 31-08 édictant des mesures de protection du consommateur, le droit de rétractation ne s’applique pas :</p>
<ul>
<li>aux biens susceptibles de se détériorer ou de se périmer rapidement, comme les fleurs fraîches, les plantes, les gâteaux, les fruits et autres denrées alimentaires ;</li>
<li>aux biens confectionnés selon vos spécifications ou nettement personnalisés, comme une composition réalisée à votre demande ou une boîte avec des initiales, un prénom ou des chiffres.</li>
</ul>
<p>Pour les autres produits non périssables qui n’ont été ni ouverts ni utilisés, comme un parfum sous blister ou une peluche, vous pouvez vous rétracter dans un délai de 7 jours à compter de la livraison en nous écrivant, sans avoir à vous justifier. Le produit doit être retourné complet, dans son emballage et son état d’origine. Les frais de retour sont à votre charge, et nous remboursons le produit dans les 15 jours suivant sa réception.</p>

<h3>16. Réclamations et remplacements</h3>
<p>Si un produit arrive abîmé, défraîchi ou nettement différent de votre commande, prévenez-nous dans les 24 heures suivant la livraison avec une photo. Nous le remplaçons ou vous remboursons selon notre Politique de remboursement et de remplacement. Cela ne porte pas atteinte à vos droits légaux, notamment la garantie légale des vices cachés.</p>

<h3>17. Mariages, événements et commandes sur mesure</h3>
<p>Pour les événements et les créations sur mesure, nous vous adressons un devis écrit. La réservation est confirmée par un acompte de 50 % du devis ; le solde est dû au plus tard 3 jours avant l’événement. En cas d’annulation plus de 30 jours avant l’événement, l’acompte est remboursé, déduction faite des frais déjà engagés ; au-delà, l’acompte reste acquis. Le nombre de pièces peut être modifié jusqu’à 7 jours avant l’événement.</p>
<p>Les commandes d’entreprise (plusieurs livraisons, cadeaux pour des clients ou des collaborateurs) suivent le devis que nous vous adressons et, pour le reste, ces conditions.</p>

<h3>18. Responsabilité</h3>
<p>Nous sommes responsables de la bonne exécution de votre commande. Nous ne sommes pas responsables des retards ou échecs dus à des informations inexactes que vous nous avez fournies, à l’absence ou au refus du destinataire, ou à des événements échappant à notre contrôle raisonnable (force majeure).</p>
<p>Certaines fleurs et plantes peuvent être nocives pour les animaux ou provoquer des allergies ; signalez-le-nous lors de la commande et nous choisirons les fleurs en conséquence. Nous ne sommes pas responsables de l’état de fleurs qui n’ont pas été entretenues selon nos conseils après la livraison.</p>
<p>Sauf fraude ou faute lourde, et dans les limites permises par la loi protégeant les consommateurs, notre responsabilité au titre d’une commande est limitée au montant payé pour cette commande.</p>

<h3>19. Force majeure</h3>
<p>Aucune partie n’est responsable d’un manquement causé par un événement échappant à son contrôle, qu’elle ne pouvait raisonnablement ni prévoir ni éviter : intempéries exceptionnelles, inondations, fermetures de routes, grèves, manifestations publiques, épidémie ou décision des autorités. Nous vous prévenons dès que possible et convenons avec vous d’une nouvelle livraison ou, si ce n’est pas possible, remboursons la partie de la commande qui n’a pu être exécutée.</p>

<h3>20. Propriété intellectuelle</h3>
<p>Le site, ses textes, photographies et créations appartiennent à Kech Flora ou à ses partenaires et ne peuvent être reproduits sans notre autorisation. Vous pouvez partager le lien d’une page ou la photo d’un bouquet que vous avez reçu.</p>

<h3>21. Avis</h3>
<p>Vous pouvez publier un avis sur un produit acheté. Il doit être sincère, porter sur le produit ou le service, et ne contenir ni injure, ni données personnelles de tiers, ni publicité. Nous pouvons refuser ou retirer un avis qui ne respecte pas ces règles. Nous ne modifions pas les avis et n’en publions aucun de fictif.</p>

<h3>22. Données personnelles</h3>
<p>Nous traitons vos données personnelles et celles du destinataire comme le décrit notre Politique de confidentialité, conformément à la loi n° 09-08.</p>

<h3>23. Modification des conditions</h3>
<p>Nous pouvons modifier ces conditions à tout moment. Les conditions applicables à une commande sont celles en ligne le jour de sa confirmation.</p>

<h3>24. Validité</h3>
<p>Si une clause de ces conditions est déclarée nulle, les autres clauses restent en vigueur. Le fait de ne pas se prévaloir d’une clause à un moment donné ne vaut pas renonciation à celle-ci.</p>

<h3>25. Droit applicable et litiges</h3>
<p>Ces conditions sont régies par le droit marocain. En cas de litige, contactez-nous d’abord[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] ou[/yf_store_if][yf_store_if field="whatsapp"] sur WhatsApp au [yf_store field="whatsapp" link="1"][/yf_store_if] : la plupart des problèmes se règlent par un simple message, et nous répondons à chaque réclamation écrite.</p>
<p>À défaut de solution amiable, les tribunaux compétents de Marrakech seront seuls compétents, sans préjudice des règles protectrices applicables aux consommateurs : le consommateur peut saisir le tribunal de son domicile ou de sa résidence, ou du lieu du fait dommageable, comme le prévoit la loi n° 31-08, et le consommateur résidant dans l’Union européenne conserve la protection des règles impératives du pays où il réside.</p>
HTML
				,
				'ar' => <<<'HTML'
<h3>1. من نحن</h3>
<p>تستغل هذا الموقع [yf_store field="legal_name"][yf_store_if field="legal_form"]، [yf_store field="legal_form"][/yf_store_if][yf_store_if field="rc"]، المسجلة في السجل التجاري تحت رقم [yf_store field="rc"][/yf_store_if][yf_store_if field="ice"]، رقم التعريف الموحد [yf_store field="ice"][/yf_store_if][yf_store_if field="if"]، والتعريف الضريبي [yf_store field="if"][/yf_store_if][yf_store_if field="address"]، وعنوانها [yf_store field="address"][/yf_store_if] ([yf_store_if field="legal_name"]«[yf_store field="name"]» أو [/yf_store_if]«نحن»).</p>
[yf_store_if field="email|phone"]<p>للتواصل: [yf_store field="email,phone" link="1"].</p>[/yf_store_if]

<h3>2. تعريفات</h3>
<ul>
<li><strong>الزبون</strong> («أنت»): الشخص الذي يقوم بالطلب ويدفع ثمنه.</li>
<li><strong>المستلم</strong>: الشخص الذي يُسلَّم إليه الطلب، وقد تكون أنت أو شخصاً آخر.</li>
<li><strong>المنتجات</strong>: تنسيقات الزهور الطبيعية، والنباتات، والهدايا التي نبيعها مع الزهور أو بدونها (الشوكولاتة، والكعك، وسلال الفواكه والمكسرات، والعطور، والدمى القطيفة، والبالونات وما شابهها).</li>
<li><strong>الطلب</strong>: شراؤك لمنتج أو أكثر مع التوصيل، بعد تأكيده منا كتابةً.</li>
<li><strong>المستهلك</strong>: الزبون الذي يتصرف لأغراض لا علاقة لها بنشاطه التجاري أو المهني، بمفهوم القانون رقم 31-08.</li>
</ul>

<h3>3. نطاق التطبيق</h3>
<p>تسري هذه الشروط على كل طلب يتم عبر هذا الموقع، وعلى الطلبات التي تتم عبر WhatsApp أو الهاتف أو البريد الإلكتروني، سواء كان التوصيل إليك أو إلى مستلم آخر. بإتمامك الطلب فإنك تقبلها. والنسخة المعتمدة هي المنشورة على الموقع يوم تأكيد طلبك.</p>
<p>وتسري إلى جانب سياسة التوصيل، وسياسة الاسترداد والاستبدال، وسياسة الخصوصية، وسياسة ملفات تعريف الارتباط. أما طلبات الأعراس والمناسبات وهدايا الشركات فيحكمها أيضاً عرض السعر الذي نرسله إليك، وعند الاختلاف يُعمل بعرض السعر.</p>
<p>هذه الشروط متاحة بالعربية والفرنسية والإنجليزية، وللنسخ الثلاث القيمة نفسها.</p>

<h3>4. المعلومات قبل الطلب</h3>
<p>قبل أن تؤكد طلبك، يعرض عليك الموقع المميزات الأساسية لكل منتج وثمنه بالدرهم، ثم عند إتمام الطلب رسوم التوصيل، والتواريخ والفترات المتاحة، والمبلغ الإجمالي، ووسائل الدفع، ورابطاً إلى هذه الشروط. ويمكنك مراجعة كل تفاصيل طلبك وتصحيحها قبل تأكيده.</p>

<h3>5. منتجاتنا</h3>
<p>زهورنا منتجات طبيعية تُحضَّر باليد يوم التوصيل. تُظهر الصور التنسيق كما نُعدّه عادةً، وقد تختلف درجة لون الزهور وحجمها وتفتّحها وعدد الأوراق ولون التغليف حسب الموسم والسوق، دون أن يتغير طابع التنسيق أو ألوانه الأساسية أو قيمته.</p>
<p>حين لا تتوفر زهرة أو قطعة ما، نستبدلها بأخرى من الطابع واللون نفسيهما وبقيمة مساوية أو أعلى، كما توضح سياسة التوصيل. أما الشوكولاتة والكعك والعطور وغيرها فمتوفرة في حدود المخزون، وقد نستبدلها بمنتج من النوع نفسه وبقيمة مساوية أو أعلى، ونخبرك قبل التوصيل إن كان الفرق كبيراً.</p>
<p>تتفتح الزهور المقطوفة ثم تذبل في الأيام التي تلي التوصيل، وهذه طبيعتها لا عيب فيها. ويشرح دليل العناية لدينا كيف تدوم أطول.</p>

<h3>6. الأسعار والضريبة على القيمة المضافة</h3>
<ul>
<li>الأسعار بالدرهم المغربي وتشمل جميع الضرائب، بما فيها الضريبة على القيمة المضافة بالسعر الجاري به العمل.</li>
<li>تتوقف رسوم التوصيل على المنطقة والتاريخ والفترة، وتُضاف عند إتمام الطلب وتظهر قبل الدفع.</li>
<li>الأسعار المعروضة بعملة أخرى للإعلام فقط، والمبلغ المقتطع هو المبلغ بالدرهم بعد تحويله من طرف بنكك أو مُصدر بطاقتك، الذي قد يضيف رسومه.</li>
<li>يمكننا تغيير أسعارنا في أي وقت، والسعر المعتمد هو المعروض عند تأكيد طلبك.</li>
<li>إذا كان السعر خاطئاً بشكل واضح بسبب خطأ تقني أو خطأ في الكتابة (باقة معروضة بدرهم واحد مثلاً)، نتواصل معك قبل تحضير الطلب، فإما أن تؤكده بالسعر الصحيح أو تلغيه مع ردّ المبلغ كاملاً.</li>
</ul>

<h3>7. العروض والرموز والهدايا</h3>
<p>العروض ورموز التخفيض صالحة خلال المدة وبالشروط المبيّنة معها. وما لم يُذكر خلاف ذلك، لا يُستعمل إلا رمز واحد في كل طلب، ولا تُستبدل الرموز بالنقود، ولا تسري على رسوم التوصيل. والهدية المقدّمة مع الشراء متوفرة في حدود المخزون ولا يُردّ ثمنها منفصلة. وإذا رُدّ جزء من مبلغ طلب استفاد من عرض، يُراعى التخفيض في المبلغ المردود.</p>

<h3>8. الطلب عبر الموقع</h3>
<ol>
<li>تختار منتجاتك وخياراتها.</li>
<li>تختار تاريخ التوصيل، وفترته إن كان التوصيل في مراكش.</li>
<li>تُدخل بيانات المستلم وتعليمات التوصيل ونص البطاقة.</li>
<li>تراجع ملخص طلبك وتصححه عند الحاجة.</li>
<li>تقبل هذه الشروط وتؤكد الطلب مع التزامك بالدفع.</li>
</ol>
<p>ينعقد العقد عند إرسالنا تأكيد الطلب عبر البريد الإلكتروني، وفقاً للقانون رقم 53-05 المتعلق بالتبادل الإلكتروني للمعطيات القانونية. يتضمن التأكيد المنتجات والسعر وبيانات التوصيل ورابطاً إلى هذه الشروط. ونحتفظ بسجل طلبك، وتجده في حسابك إن كان لديك حساب، أو تحصل عليه بطلب كتابي.</p>
<p>يحق لنا رفض طلب أو إلغاؤه مع ردّ المبلغ كاملاً إذا كان العنوان خارج مناطقنا، أو إذا لم يتوفر منتج دون بديل معقول، أو إذا رُفض الدفع، أو عند الاشتباه في احتيال.</p>
<p>أنت مسؤول عن صحة البيانات التي تقدمها، ولا سيما اسم المستلم وعنوانه ورقم هاتفه.</p>

<h3>9. الطلب عبر WhatsApp أو الهاتف أو البريد الإلكتروني</h3>
<p>حين تطلب عبر إحدى هذه القنوات، نرسل إليك ملخصاً مكتوباً للطلب بمبلغه الإجمالي، ورابط دفع آمناً عند الاقتضاء. ينعقد العقد حين تؤكد هذا الملخص ويصلنا الدفع، أو حين نؤكد الطلب كتابةً إن كان الدفع عند التسليم. وتسري هذه الشروط بالطريقة نفسها.</p>

<h3>10. حسابك</h3>
<p>يمكنك الطلب دون حساب أو إنشاء حساب. تدخل إليه برمز لمرة واحدة يصلك عبر WhatsApp أو البريد الإلكتروني، أو بكلمة مرور، حسب الوسائل المتاحة. احتفظ بوسائل دخولك لنفسك، فكل ما يتم من حسابك يُفترض أنه صادر عنك. ويحق لنا تعليق أي حساب عند سوء الاستعمال أو الاحتيال أو الإخلال بهذه الشروط، مع إخبارك بالسبب حين يسمح القانون بذلك.</p>

<h3>11. الدفع</h3>
<p>يتم الدفع عبر الإنترنت بوسائل الدفع المعروضة عند إتمام الطلب، ويتولى [yf_store field="payment_provider" fallback="مزوّد الدفع لدينا"] معالجته. وقد يطلب منك بنكك تأكيد العملية (برمز يصلك على هاتفك مثلاً). نبدأ تحضير طلبك بعد تأكيد الدفع. وإذا فشل الدفع، لا يُؤكَّد الطلب ولا تُحجز فترة التوصيل.</p>
<p>وحين يُتاح الدفع عند التسليم، يظهر عند إتمام الطلب مع شروطه، ويُدفع المبلغ حينها بالدرهم للسائق عند تسليم الطلب.</p>
<p>تصلك فاتورة عبر البريد الإلكتروني مع تأكيد الطلب أو بعد التوصيل. وإذا كنت تطلب لحساب شركة، فأعطنا اسمها ورقم تعريفها الموحد عند الطلب (عبر البريد الإلكتروني أو WhatsApp، قبل التوصيل) لتظهر في الفاتورة، إذ لا يمكن تعديل الفاتورة بعد إصدارها.</p>

<h3>12. التوصيل</h3>
<p>نوصل في مراكش في اليوم نفسه للطلبات قبل الساعة 15:00 (13:00 لبعض المناطق البعيدة)، كل يوم من 10:00 إلى 21:00، وفي اليوم التالي إلى المدن المغربية الأخرى التي يخدمها شركاؤنا في النقل. التواريخ والفترات والرسوم وقواعد غياب المستلم والعنوان الخاطئ مبيّنة في سياسة التوصيل.</p>
<p>نحترم مواعيد التوصيل قدر الإمكان، ولا يخوّل تأخير بسيط بسبب حركة السير أو الطقس أو أحداث خارجة عن إرادتنا الحق في تعويض، لكننا نبقيك على اطلاع دائماً. وتبقى المنتجات تحت مسؤوليتنا إلى أن تُسلَّم إلى المستلم أو إلى من يقبلها نيابةً عنه.</p>

<h3>13. البطاقة</h3>
<p>يمكن أن ترافق كل طلب بطاقة مكتوبة بخط اليد مجاناً. ننقل رسالتك كما هي، في حدود الطول المسموح به عند الطلب، ولا نغيّر صياغتها إلا إن طلبت ذلك. ويحق لنا الامتناع عن كتابة رسالة مخالفة للقانون أو مسيئة أو تتضمن تهديداً، وفي هذه الحالة نتواصل معك قبل التوصيل.</p>

<h3>14. الإلغاء والتعديل</h3>
<p>يمكنك إلغاء طلبك أو تعديله دون مقابل ما دمنا لم نبدأ تحضيره، بمراسلتنا مع رقم الطلب، ونردّ لك حينها المبلغ كاملاً. بعد بدء التحضير لا يمكن إلغاء الطلب، لكننا نحاول تغيير نص البطاقة أو فترة التوصيل إن سمحت الجولة.</p>

<h3>15. حق التراجع</h3>
<p>وفقاً للمادة 38 من القانون رقم 31-08 القاضي بتحديد تدابير لحماية المستهلك، لا يسري حق التراجع على:</p>
<ul>
<li>السلع القابلة للتلف أو لانتهاء الصلاحية بسرعة، كالزهور الطبيعية والنباتات والكعك والفواكه وسائر المواد الغذائية؛</li>
<li>السلع المصنوعة حسب مواصفاتك أو ذات الطابع الشخصي الواضح، كتنسيق أُعدّ بطلب منك أو علبة تحمل حروفاً أو اسماً أو أرقاماً.</li>
</ul>
<p>أما المنتجات الأخرى غير القابلة للتلف، غير المفتوحة وغير المستعملة، كعطر مغلّف أو دمية قطيفة، فيمكنك التراجع عنها خلال 7 أيام من التوصيل بمراسلتنا، دون الحاجة إلى ذكر السبب. ويجب إرجاع المنتج كاملاً في غلافه الأصلي وبحالته الأصلية. وتكون مصاريف الإرجاع على نفقتك، ونردّ ثمن المنتج خلال 15 يوماً من استلامه.</p>

<h3>16. الشكايات والاستبدال</h3>
<p>إذا وصل منتج تالفاً أو غير طازج أو مختلفاً بوضوح عن طلبك، أخبرنا خلال 24 ساعة من التوصيل مع صورة، فنستبدله أو نردّ لك المبلغ وفق سياسة الاسترداد والاستبدال. ولا يمس هذا بحقوقك القانونية، ومنها الضمان القانوني للعيوب الخفية.</p>

<h3>17. الأعراس والمناسبات والطلبات الخاصة</h3>
<p>للمناسبات والأعمال حسب الطلب نرسل لك عرض سعر مكتوباً. يُؤكَّد الحجز بعربون قدره 50% من العرض، ويُدفع الباقي قبل المناسبة بثلاثة أيام على الأقل. إذا ألغيت قبل المناسبة بأكثر من 30 يوماً، يُردّ العربون بعد خصم المصاريف التي صُرفت، وبعد ذلك يبقى العربون مكتسباً. يمكن تعديل عدد القطع حتى 7 أيام قبل المناسبة.</p>
<p>وتخضع طلبات الشركات (توصيلات متعددة، أو هدايا للزبناء أو للموظفين) لعرض السعر الذي نرسله إليك، ولهذه الشروط فيما عدا ذلك.</p>

<h3>18. المسؤولية</h3>
<p>نحن مسؤولون عن حسن تنفيذ طلبك، ولسنا مسؤولين عن التأخير أو التعذر الناتج عن بيانات غير صحيحة قدمتها، أو عن غياب المستلم أو رفضه، أو عن أحداث خارجة عن سيطرتنا المعقولة (القوة القاهرة).</p>
<p>بعض الزهور والنباتات قد تضر الحيوانات الأليفة أو تسبب الحساسية، فأخبرنا عند الطلب إن كان ذلك يهمك لنختار الزهور تبعاً لذلك. ولسنا مسؤولين عن حالة زهور لم يُعتنَ بها وفق نصائحنا بعد التوصيل.</p>
<p>باستثناء حالات الغش أو الخطأ الجسيم، وفي الحدود التي يسمح بها القانون الحامي للمستهلك، تنحصر مسؤوليتنا عن أي طلب في المبلغ المدفوع مقابله.</p>

<h3>19. القوة القاهرة</h3>
<p>لا يُسأل أي طرف عن إخلال ناتج عن حدث خارج عن إرادته لم يكن بوسعه توقعه أو تفاديه بشكل معقول، كالأحوال الجوية القصوى، أو الفيضانات، أو إغلاق الطرق، أو الإضرابات، أو التظاهرات العامة، أو الأوبئة، أو قرارات السلطات. نخبرك في أقرب وقت، ونتفق معك على توصيل جديد، أو نردّ ثمن الجزء الذي تعذّر تنفيذه إن لم يكن ذلك ممكناً.</p>

<h3>20. الملكية الفكرية</h3>
<p>الموقع ونصوصه وصوره وتصاميمه ملك لـ Kech Flora أو لشركائها، ولا يجوز نسخها دون إذننا. ويمكنك مشاركة رابط أي صفحة أو صورة باقة تلقيتها.</p>

<h3>21. التقييمات</h3>
<p>يمكنك نشر تقييم لمنتج اشتريته، على أن يكون صادقاً ومتعلقاً بالمنتج أو الخدمة، وخالياً من الإساءة ومن البيانات الشخصية للغير ومن الإشهار. ويحق لنا رفض أو حذف أي تقييم لا يحترم هذه القواعد. لا نعدّل التقييمات ولا ننشر تقييمات مختلقة.</p>

<h3>22. البيانات الشخصية</h3>
<p>نعالج بياناتك الشخصية وبيانات المستلم كما توضح سياسة الخصوصية، وفقاً للقانون رقم 09-08.</p>

<h3>23. تعديل الشروط</h3>
<p>يمكننا تعديل هذه الشروط في أي وقت، والشروط المطبقة على أي طلب هي المنشورة يوم تأكيده.</p>

<h3>24. صحة البنود</h3>
<p>إذا اعتُبر أحد بنود هذه الشروط باطلاً، تبقى البنود الأخرى سارية. وعدم تمسكنا ببند ما في وقت معيّن لا يعني تنازلنا عنه.</p>

<h3>25. القانون المطبق والنزاعات</h3>
<p>تخضع هذه الشروط للقانون المغربي. في حال نزاع، تواصل معنا أولاً[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] أو[/yf_store_if][yf_store_if field="whatsapp"] عبر WhatsApp على [yf_store field="whatsapp" link="1"][/yf_store_if]، فمعظم المشاكل تُحل برسالة، ونجيب عن كل شكاية مكتوبة.</p>
<p>وإن تعذر الحل الودي، تختص المحاكم المختصة بمراكش، دون الإخلال بالقواعد الحمائية التي تسري على المستهلكين: إذ يمكن للمستهلك رفع دعواه أمام محكمة موطنه أو محل إقامته أو المكان الذي وقع فيه الضرر، كما ينص القانون رقم 31-08، ويحتفظ المستهلك المقيم في الاتحاد الأوروبي بحماية القواعد الآمرة في بلد إقامته.</p>
HTML
				,
			),
		),

		/* ------------------------------------------------------------- faq */
		array(
			'type'  => 'faq',
			'tone'  => 'paper',
			'title' => array(
				'en' => 'The terms, {in plain words}',
				'fr' => 'Les conditions, {en clair}',
				'ar' => 'الشروط {بكلمات بسيطة}',
			),
			'lead'  => array(
				'en' => 'Short answers to the questions customers ask before they order. The terms above are the text that applies.',
				'fr' => 'Des réponses courtes aux questions posées avant de commander. Le texte qui s’applique reste celui des conditions ci-dessus.',
				'ar' => 'أجوبة قصيرة عن الأسئلة التي يطرحها الزبناء قبل الطلب. والنص المعتمد هو الشروط أعلاه.',
			),
			'items' => array(
				array(
					'q' => array(
						'en' => 'When is my order confirmed?',
						'fr' => 'Quand ma commande est-elle confirmée ?',
						'ar' => 'متى يُؤكَّد طلبي؟',
					),
					'a' => array(
						'en' => '<p>When you receive our confirmation email. If it has not arrived within a few minutes, check your spam folder, then write to us on WhatsApp with your name.</p>',
						'fr' => '<p>Dès que vous recevez notre e-mail de confirmation. S’il n’est pas arrivé après quelques minutes, vérifiez vos courriers indésirables, puis écrivez-nous sur WhatsApp avec votre nom.</p>',
						'ar' => '<p>حين تصلك رسالة التأكيد عبر البريد الإلكتروني. إن لم تصلك خلال دقائق، تحقق من مجلد الرسائل غير المرغوب فيها، ثم راسلنا على WhatsApp باسمك.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Do your prices include VAT?',
						'fr' => 'Vos prix incluent-ils la TVA ?',
						'ar' => 'هل تشمل أسعاركم الضريبة على القيمة المضافة؟',
					),
					'a' => array(
						'en' => '<p>Yes. Every price is in MAD, all taxes included. The only amount added at checkout is the delivery fee, shown before you pay.</p>',
						'fr' => '<p>Oui. Tous nos prix sont en MAD, toutes taxes comprises. Seuls les frais de livraison s’ajoutent au moment du paiement, et ils sont affichés avant que vous ne payiez.</p>',
						'ar' => '<p>نعم. كل الأسعار بالدرهم وتشمل جميع الضرائب. المبلغ الوحيد الذي يُضاف عند إتمام الطلب هو رسوم التوصيل، وتظهر قبل الدفع.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Why can’t I return flowers like other purchases?',
						'fr' => 'Pourquoi ne puis-je pas retourner des fleurs comme un autre achat ?',
						'ar' => 'لماذا لا يمكنني إرجاع الزهور كأي مشتريات أخرى؟',
					),
					'a' => array(
						'en' => '<p>Law 31-08 excludes perishable goods from the 7-day withdrawal right: fresh flowers cannot be resold. Instead, if something is wrong, send us a photo within 24 hours and we replace or refund.</p>',
						'fr' => '<p>La loi 31-08 exclut les biens périssables du droit de rétractation de 7 jours : des fleurs fraîches ne peuvent pas être revendues. En revanche, en cas de problème, envoyez-nous une photo dans les 24 heures et nous remplaçons ou remboursons.</p>',
						'ar' => '<p>يستثني القانون 31-08 السلع القابلة للتلف من حق التراجع خلال 7 أيام، فالزهور الطبيعية لا يمكن إعادة بيعها. لكن إن كان هناك خلل، أرسل إلينا صورة خلال 24 ساعة فنستبدل الطلب أو نردّ المبلغ.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I cancel my order?',
						'fr' => 'Puis-je annuler ma commande ?',
						'ar' => 'هل يمكنني إلغاء طلبي؟',
					),
					'a' => array(
						'en' => '<p>Yes, free of charge and with a full refund, until we start preparing it. Write to us with your order number as early as you can.</p>',
						'fr' => '<p>Oui, gratuitement et avec remboursement intégral, tant que nous n’avons pas commencé à la préparer. Écrivez-nous au plus tôt avec votre numéro de commande.</p>',
						'ar' => '<p>نعم، دون مقابل ومع ردّ المبلغ كاملاً، ما دمنا لم نبدأ تحضيره. راسلنا في أقرب وقت مع رقم الطلب.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I get an invoice in my company’s name?',
						'fr' => 'Puis-je obtenir une facture au nom de ma société ?',
						'ar' => 'هل يمكنني الحصول على فاتورة باسم شركتي؟',
					),
					'a' => array(
						'en' => '<p>Yes. Send us the company name and its ICE number by email or WhatsApp when you order, before delivery. An invoice cannot be changed once issued, so please send them with your order.</p>',
						'fr' => '<p>Oui. Envoyez-nous la raison sociale et l’ICE de la société par e-mail ou WhatsApp lors de la commande, avant la livraison. Une facture émise ne pouvant plus être modifiée, transmettez-les avec votre commande.</p>',
						'ar' => '<p>نعم. أرسل إلينا اسم الشركة ورقم تعريفها الموحد عبر البريد الإلكتروني أو WhatsApp عند الطلب، قبل التوصيل. ولأن الفاتورة لا تُعدّل بعد إصدارها، أرسلهما مع طلبك.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'I live abroad. Can I pay in euros?',
						'fr' => 'J’habite à l’étranger. Puis-je payer en euros ?',
						'ar' => 'أقيم خارج المغرب، فهل يمكنني الدفع باليورو؟',
					),
					'a' => array(
						'en' => '<p>You can display prices in another currency, but the payment is always taken in MAD. Your bank converts it and may add its own fee.</p>',
						'fr' => '<p>Vous pouvez afficher les prix dans une autre devise, mais le paiement est toujours débité en MAD. Votre banque effectue la conversion et peut appliquer ses propres frais.</p>',
						'ar' => '<p>يمكنك عرض الأسعار بعملة أخرى، لكن الدفع يتم دائماً بالدرهم، ويحوّله بنكك وقد يضيف رسومه.</p>',
					),
				),
			),
		),

		/* ------------------------------------------------------------- cta */
		array(
			'type'  => 'cta',
			'tone'  => 'majorelle',
			'title' => array(
				'en' => 'Ask us {before} you order',
				'fr' => 'Posez-nous vos questions {avant} de commander',
				'ar' => 'اسألنا {قبل} أن تطلب',
			),
			'body'  => array(
				'en' => '<p>A delivery to a riad in the medina, an invoice for your company, an event date: tell us what you need and we answer in writing, so you know exactly what you are agreeing to.</p>',
				'fr' => '<p>Une livraison dans un riad de la médina, une facture pour votre société, une date d’événement : dites-nous ce dont vous avez besoin, nous vous répondons par écrit pour que vous sachiez exactement à quoi vous vous engagez.</p>',
				'ar' => '<p>توصيل إلى رياض في المدينة العتيقة، أو فاتورة لشركتك، أو موعد مناسبة: أخبرنا بما تحتاجه ونجيبك كتابةً، لتعرف بالضبط ما توافق عليه.</p>',
			),
			'cta'   => array(
				array(
					'label' => array( 'en' => 'WhatsApp', 'fr' => 'WhatsApp', 'ar' => 'WhatsApp' ),
					'link'  => 'wa',
				),
				array(
					'label' => array( 'en' => 'Contact page', 'fr' => 'Page contact', 'ar' => 'صفحة الاتصال' ),
					'link'  => 'page:contact',
				),
			),
			'image' => 'product:classic-red-roses-in-white-box',
		),
	),
);
