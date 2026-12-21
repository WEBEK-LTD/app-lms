<?php
/**
 * Majorelle demo page: Refund & replacement policy.
 *
 * Built on the Atelier policy (demo/content/pages/refund.php): same rules
 * (24-hour window with a photo, replacement first, 7-day withdrawal for
 * unopened non-perishable products, refunds within 15 days), same store
 * tags (the contact details of Flora Admin › General › Shop details, left
 * out while empty). Have the text checked by a lawyer.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'refund',
	'title'    => array(
		'en' => 'Refund & replacement policy',
		'fr' => 'Politique de remboursement et de remplacement',
		'ar' => 'سياسة الاسترداد والاستبدال',
	),
	'slug'     => array(
		'en' => 'refund-policy',
		'fr' => 'remboursement',
		'ar' => 'الاسترداد-والاستبدال',
	),
	'excerpt'  => array(
		'en' => 'If something is wrong with your flowers, send us a photo within 24 hours: we replace them or refund you. How it works, what is covered and how refunds are paid.',
		'fr' => 'Si quelque chose ne va pas avec vos fleurs, envoyez-nous une photo dans les 24 heures : nous les remplaçons ou vous remboursons. Le fonctionnement, ce qui est couvert et le mode de remboursement.',
		'ar' => 'إن كان في زهورك ما لا يرضيك، أرسل إلينا صورة خلال 24 ساعة فنستبدلها أو نردّ لك المبلغ. كيف يتم ذلك، وما الذي يشمله، وكيف يُردّ المبلغ.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Refunds & replacements | Kech Flora',
			'fr' => 'Remboursement et remplacement | Kech Flora',
			'ar' => 'الاسترداد والاستبدال | Kech Flora',
		),
		'desc'  => array(
			'en' => 'A problem with your flowers? Send a photo within 24 hours and Kech Flora replaces or refunds. Cancellations, returns of non-perishable gifts, refund times.',
			'fr' => 'Un souci avec vos fleurs ? Une photo dans les 24 h et Kech Flora remplace ou rembourse. Annulations, retours de cadeaux non périssables, délais.',
			'ar' => 'مشكلة في زهورك؟ أرسل صورة خلال 24 ساعة وتستبدلها Kech Flora أو تردّ المبلغ. الإلغاء، وإرجاع الهدايا غير القابلة للتلف، وآجال الاسترداد.',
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
				'en' => 'If it isn’t right, {a photo} is enough',
				'fr' => 'Si ce n’est pas parfait, {une photo} suffit',
				'ar' => 'إن لم يكن كما يجب، {فصورة} تكفي',
			),
			'lead'    => array(
				'en' => 'Fresh flowers cannot be posted back, so we do it differently: tell us within 24 hours of delivery, show us what arrived, and we send new flowers or refund you.',
				'fr' => 'Des fleurs fraîches ne se renvoient pas par la poste ; nous procédons donc autrement : prévenez-nous dans les 24 heures suivant la livraison, montrez-nous ce qui est arrivé, et nous livrons de nouvelles fleurs ou vous remboursons.',
				'ar' => 'الزهور الطبيعية لا تُعاد بالبريد، لذلك نعمل بطريقة أخرى: أخبرنا خلال 24 ساعة من التوصيل، وأرنا ما وصل، فنرسل زهوراً جديدة أو نردّ لك المبلغ.',
			),
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Report a problem on WhatsApp', 'fr' => 'Signaler un problème sur WhatsApp', 'ar' => 'أبلغ عن مشكلة عبر WhatsApp' ),
					'link'  => 'wa',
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
<p>Fresh flowers cannot be sent back, so we do things differently: if something is not right, a photo is all we need. This policy completes our Terms &amp; conditions. It does not limit the rights the law gives you as a consumer.</p>

<h3>1. When we replace or refund</h3>
<p>We replace the product or refund you when:</p>
<ul>
<li>the flowers arrive damaged, wilted or not fresh;</li>
<li>the product is clearly different from what you ordered, beyond the substitutions allowed in our Delivery &amp; shipping policy;</li>
<li>an item is missing from the order;</li>
<li>the card is missing, or the message on it is not the one you gave us;</li>
<li>we delivered to the wrong address or on the wrong day because of our mistake;</li>
<li>we could not deliver at all for a reason on our side.</li>
</ul>

<h3>2. How to report a problem</h3>
<ol>
<li>Write to us within <strong>24 hours of delivery</strong>[yf_store_if field="whatsapp"] on WhatsApp at [yf_store field="whatsapp" link="1"][/yf_store_if][yf_store_if field="whatsapp,email"] or[/yf_store_if][yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if]. The recipient may write to us too.</li>
<li>Give your order number and attach one or more clear photos of the product as received.</li>
<li>Keep the flowers and the packaging until we reply: we may ask for another photo, or collect them when we replace them.</li>
</ol>
<p>We reply the same day during opening hours. For flowers, we cannot accept quality claims made after 24 hours, because the condition of cut flowers then depends on how they were kept.</p>

<h3>3. What makes a useful photo</h3>
<ul>
<li>The whole arrangement, in daylight if possible, as it was delivered (in its wrapping, box or vase).</li>
<li>A close-up of the problem: a broken stem, bruised petals, a damaged box.</li>
<li>For a missing item or a wrong card, a photo of everything that arrived, card included.</li>
</ul>
<p>The photo lets us decide quickly and fairly, and it shows our florists what went wrong so that it does not happen again.</p>

<h3>4. What we offer</h3>
<ul>
<li><strong>A replacement</strong>, delivered free of charge at a time agreed with the recipient, usually the same or the next day. This is our first choice, because the gift still arrives.</li>
<li><strong>A refund</strong>, full or partial depending on the problem, if you prefer or if a replacement is not possible. A partial refund applies when only part of the order is affected, for example a missing box of chocolates.</li>
</ul>
<p>We tell you in writing which solution we propose and, for a refund, the amount.</p>

<h3>5. How a replacement works</h3>
<p>The replacement is the same design, or, if its flowers are no longer available that day, a design of the same style and of equal or higher value, chosen with you. A new card is written by hand with the same message. Our driver may collect the first arrangement when delivering the new one. The replacement is delivered in Marrakech by our own drivers; for other cities, by our courier partners on the next possible day.</p>

<h3>6. What is not covered</h3>
<ul>
<li>Natural variations in shade, size or opening, and substitutions of equal or higher value made as described in our Delivery &amp; shipping policy.</li>
<li>Flowers that have not been looked after as recommended (water, heat, direct sun), or claims made more than 24 hours after delivery.</li>
<li>The natural end of cut flowers in the days after delivery.</li>
<li>A failed or late delivery caused by a wrong or incomplete address, an unreachable phone number, or the recipient’s absence or refusal. In these cases, the order is not refunded; a second delivery can be arranged at the delivery fee.</li>
<li>A change of mind once the order has been prepared.</li>
</ul>

<h3>7. Delivery problems</h3>
<ul>
<li><strong>Our mistake</strong> (wrong address on our side, wrong day, order not delivered): we deliver again free of charge as soon as possible or refund the whole order, delivery fee included.</li>
<li><strong>Absent or unreachable recipient, wrong or incomplete address given to us</strong>: the rules of our Delivery &amp; shipping policy apply; a second delivery is charged at the delivery fee and the order is not refunded.</li>
<li><strong>Refusal by the recipient</strong>: a refused order is not refunded, except where the refusal is due to a problem with the product.</li>
<li><strong>Delay</strong>: a short delay caused by traffic, weather or events outside our control does not give right to a refund, but we always keep you informed. If we miss the delivery date because of our own fault, tell us and we treat it as our mistake.</li>
</ul>

<h3>8. Cancellations</h3>
<p>You can cancel free of charge until we start preparing your order; we then refund it in full. Once preparation has started, the order cannot be cancelled. Event and custom orders follow the deposit rules in our Terms &amp; conditions: a deposit of 50% confirms the booking, it is refunded minus any costs already incurred if you cancel more than 30 days before the event, and kept if you cancel later.</p>

<h3>9. Non-perishable products</h3>
<p>Unopened, unused non-perishable products (for example a sealed perfume or a plush toy) can be returned within 7 days of delivery, as provided by Law No. 31-08. Write to us first; return costs are at your expense. The product must be complete, in its original packaging and in its original condition. We refund the product within 15 days of receiving it back.</p>
<p>This right does not apply to fresh flowers, plants, cakes, fruit and other food, nor to products made to your specifications or clearly personalised.</p>

<h3>10. How refunds are made</h3>
<ul>
<li>Refunds are made with the payment method used for the order, within 15 days of our agreement.</li>
<li>Card refunds may take a few more days to appear on your statement, depending on your bank.</li>
<li>If you paid cash on delivery, we refund you by bank transfer to an account in your name.</li>
<li>Refunds are made in MAD. If your card is in another currency, the amount you see may differ slightly from the amount charged, because of your bank’s exchange rate and fees.</li>
<li>Delivery fees are refunded when the whole order is refunded because of our mistake.</li>
<li>If the order received a discount, the refund is calculated on the amount actually paid.</li>
</ul>

<h3>11. Card disputes</h3>
<p>If you have a problem with a payment, please write to us before opening a dispute with your bank: we can usually solve it the same day, and a dispute can take weeks. This does not affect your right to contact your bank.</p>

<h3>12. If you are not satisfied with our answer</h3>
<p>Write to us[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if] with your order number and “Complaint” in the subject: we review the whole case again and answer in writing. If we still cannot agree, the rules on disputes in our Terms &amp; conditions apply, and you keep all your statutory rights under Moroccan law.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Des fleurs fraîches ne peuvent pas être renvoyées ; nous procédons donc autrement : si quelque chose ne va pas, une photo suffit. Cette politique complète nos Conditions générales de vente. Elle ne limite pas les droits que la loi vous reconnaît en tant que consommateur.</p>

<h3>1. Quand nous remplaçons ou remboursons</h3>
<p>Nous remplaçons le produit ou vous remboursons lorsque :</p>
<ul>
<li>les fleurs arrivent abîmées, fanées ou défraîchies ;</li>
<li>le produit est nettement différent de votre commande, au-delà des substitutions prévues par notre Politique de livraison ;</li>
<li>un article manque dans la commande ;</li>
<li>la carte manque, ou le message qui y figure n’est pas celui que vous nous avez donné ;</li>
<li>nous avons livré à une mauvaise adresse ou le mauvais jour par notre erreur ;</li>
<li>nous n’avons pas pu livrer pour une raison qui nous est imputable.</li>
</ul>

<h3>2. Signaler un problème</h3>
<ol>
<li>Écrivez-nous dans les <strong>24 heures suivant la livraison</strong>[yf_store_if field="whatsapp"] sur WhatsApp au [yf_store field="whatsapp" link="1"][/yf_store_if][yf_store_if field="whatsapp,email"] ou[/yf_store_if][yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if]. Le destinataire peut aussi nous écrire.</li>
<li>Indiquez votre numéro de commande et joignez une ou plusieurs photos nettes du produit tel qu’il a été reçu.</li>
<li>Gardez les fleurs et l’emballage jusqu’à notre réponse : nous pouvons vous demander une autre photo, ou les reprendre lors du remplacement.</li>
</ol>
<p>Nous répondons le jour même aux heures d’ouverture. Pour les fleurs, nous ne pouvons pas accepter de réclamation sur la qualité au-delà de 24 heures, car l’état des fleurs coupées dépend alors de la façon dont elles ont été conservées.</p>

<h3>3. Une photo utile</h3>
<ul>
<li>La composition entière, à la lumière du jour si possible, telle qu’elle a été livrée (dans son emballage, sa boîte ou son vase).</li>
<li>Un gros plan du problème : une tige cassée, des pétales marqués, une boîte abîmée.</li>
<li>Pour un article manquant ou une carte erronée, une photo de tout ce qui est arrivé, carte comprise.</li>
</ul>
<p>La photo nous permet de décider vite et équitablement, et elle montre à nos fleuristes ce qui n’a pas fonctionné pour que cela ne se reproduise pas.</p>

<h3>4. Ce que nous proposons</h3>
<ul>
<li><strong>Un remplacement</strong>, livré gratuitement à une heure convenue avec le destinataire, en général le jour même ou le lendemain. C’est notre premier choix, car le cadeau arrive malgré tout.</li>
<li><strong>Un remboursement</strong>, total ou partiel selon le problème, si vous le préférez ou si le remplacement n’est pas possible. Le remboursement partiel s’applique lorsqu’une partie seulement de la commande est concernée, par exemple une boîte de chocolats manquante.</li>
</ul>
<p>Nous vous indiquons par écrit la solution proposée et, pour un remboursement, son montant.</p>

<h3>5. Le remplacement</h3>
<p>Le remplacement reprend la même composition ou, si ses fleurs ne sont plus disponibles ce jour-là, une composition de même style et de valeur égale ou supérieure, choisie avec vous. Une nouvelle carte est écrite à la main avec le même message. Notre livreur peut reprendre la première composition en livrant la nouvelle. À Marrakech, le remplacement est livré par nos propres livreurs ; dans les autres villes, par nos transporteurs partenaires au premier jour possible.</p>

<h3>6. Ce qui n’est pas couvert</h3>
<ul>
<li>Les variations naturelles de nuance, de taille ou d’ouverture, et les substitutions de valeur égale ou supérieure effectuées selon notre Politique de livraison.</li>
<li>Les fleurs qui n’ont pas été entretenues selon nos conseils (eau, chaleur, plein soleil), ou les réclamations faites plus de 24 heures après la livraison.</li>
<li>La fin naturelle des fleurs coupées dans les jours qui suivent la livraison.</li>
<li>Une livraison impossible ou tardive due à une adresse erronée ou incomplète, à un numéro injoignable, ou à l’absence ou au refus du destinataire. Dans ces cas, la commande n’est pas remboursée ; une seconde livraison peut être organisée au tarif de livraison.</li>
<li>Un changement d’avis une fois la commande préparée.</li>
</ul>

<h3>7. Problèmes de livraison</h3>
<ul>
<li><strong>Notre erreur</strong> (mauvaise adresse de notre fait, mauvais jour, commande non livrée) : nous livrons à nouveau gratuitement au plus vite ou remboursons toute la commande, frais de livraison compris.</li>
<li><strong>Destinataire absent ou injoignable, adresse erronée ou incomplète fournie</strong> : les règles de notre Politique de livraison s’appliquent ; une seconde livraison est facturée au tarif de livraison et la commande n’est pas remboursée.</li>
<li><strong>Refus du destinataire</strong> : une commande refusée n’est pas remboursée, sauf si le refus est dû à un problème du produit.</li>
<li><strong>Retard</strong> : un léger retard dû à la circulation, à la météo ou à des événements indépendants de notre volonté n’ouvre pas droit à remboursement, mais nous vous tenons toujours informé. Si nous manquons la date de livraison par notre faute, dites-le-nous : nous le traitons comme notre erreur.</li>
</ul>

<h3>8. Annulations</h3>
<p>Vous pouvez annuler gratuitement tant que nous n’avons pas commencé à préparer votre commande ; nous la remboursons alors intégralement. Une fois la préparation commencée, la commande ne peut plus être annulée. Les commandes d’événements et sur mesure suivent les règles d’acompte de nos Conditions générales de vente : un acompte de 50 % confirme la réservation ; il est remboursé, déduction faite des frais engagés, en cas d’annulation plus de 30 jours avant l’événement, et reste acquis au-delà.</p>

<h3>9. Produits non périssables</h3>
<p>Les produits non périssables non ouverts et non utilisés (un parfum sous blister ou une peluche, par exemple) peuvent être retournés dans les 7 jours suivant la livraison, comme le prévoit la loi n° 31-08. Écrivez-nous d’abord ; les frais de retour sont à votre charge. Le produit doit être complet, dans son emballage et son état d’origine. Nous le remboursons dans les 15 jours suivant sa réception.</p>
<p>Ce droit ne s’applique ni aux fleurs fraîches, plantes, gâteaux, fruits et autres denrées alimentaires, ni aux produits confectionnés selon vos spécifications ou nettement personnalisés.</p>

<h3>10. Modalités de remboursement</h3>
<ul>
<li>Le remboursement est effectué par le moyen de paiement utilisé pour la commande, dans les 15 jours suivant notre accord.</li>
<li>Un remboursement sur carte peut mettre quelques jours de plus à apparaître sur votre relevé, selon votre banque.</li>
<li>Si vous avez payé à la livraison, nous vous remboursons par virement sur un compte bancaire à votre nom.</li>
<li>Les remboursements sont effectués en MAD. Si votre carte est libellée dans une autre devise, le montant affiché peut légèrement différer du montant débité, en raison du taux de change et des frais de votre banque.</li>
<li>Les frais de livraison sont remboursés lorsque toute la commande est remboursée en raison de notre erreur.</li>
<li>Si la commande a bénéficié d’une réduction, le remboursement est calculé sur le montant réellement payé.</li>
</ul>

<h3>11. Contestations de paiement</h3>
<p>En cas de problème avec un paiement, écrivez-nous avant d’ouvrir une contestation auprès de votre banque : nous pouvons généralement le régler le jour même, alors qu’une contestation peut prendre des semaines. Cela ne limite pas votre droit de vous adresser à votre banque.</p>

<h3>12. Si notre réponse ne vous satisfait pas</h3>
<p>Écrivez-nous[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if] avec votre numéro de commande et « Réclamation » en objet : nous réexaminons l’ensemble du dossier et vous répondons par écrit. Si le désaccord persiste, les règles relatives aux litiges de nos Conditions générales de vente s’appliquent, et vous conservez tous vos droits légaux selon le droit marocain.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>الزهور الطبيعية لا يمكن إرجاعها، لذلك نعمل بطريقة مختلفة: إن لم يكن الطلب كما يجب، فصورة واحدة تكفينا. هذه السياسة مكمّلة للشروط والأحكام، ولا تحدّ من الحقوق التي يمنحك إياها القانون بصفتك مستهلكاً.</p>

<h3>1. متى نستبدل أو نردّ المبلغ</h3>
<p>نستبدل المنتج أو نردّ لك المبلغ إذا:</p>
<ul>
<li>وصلت الزهور تالفة أو ذابلة أو غير طازجة؛</li>
<li>كان المنتج مختلفاً بوضوح عمّا طلبته، بما يتجاوز الاستبدالات المسموح بها في سياسة التوصيل؛</li>
<li>نقصت قطعة من الطلب؛</li>
<li>غابت البطاقة، أو لم تكن الرسالة المكتوبة عليها هي التي أعطيتنا إياها؛</li>
<li>أوصلنا الطلب إلى عنوان خاطئ أو في يوم خاطئ بسبب خطأ منا؛</li>
<li>تعذّر علينا التوصيل لسبب يعود إلينا.</li>
</ul>

<h3>2. كيف تبلّغ عن مشكلة</h3>
<ol>
<li>راسلنا خلال <strong>24 ساعة من التوصيل</strong>[yf_store_if field="whatsapp"] عبر WhatsApp على [yf_store field="whatsapp" link="1"][/yf_store_if][yf_store_if field="whatsapp,email"] أو[/yf_store_if][yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if]. ويمكن للمستلم أيضاً أن يراسلنا.</li>
<li>اذكر رقم الطلب وأرفق صورة واضحة أو أكثر للمنتج كما وصل.</li>
<li>احتفظ بالزهور والتغليف إلى أن نجيبك، فقد نطلب صورة أخرى أو نسترجعها عند الاستبدال.</li>
</ol>
<p>نجيبك في اليوم نفسه خلال ساعات العمل. أما الزهور، فلا يمكننا قبول شكاية تتعلق بجودتها بعد 24 ساعة، لأن حالة الزهور المقطوفة تتوقف حينها على طريقة الاعتناء بها.</p>

<h3>3. الصورة المفيدة</h3>
<ul>
<li>التنسيق كاملاً، في ضوء النهار إن أمكن، كما وصل (في تغليفه أو علبته أو مزهريته).</li>
<li>صورة مقرّبة للمشكلة: ساق مكسورة، أو بتلات متضررة، أو علبة تالفة.</li>
<li>عند نقص قطعة أو خطأ في البطاقة، صورة لكل ما وصل، بما فيه البطاقة.</li>
</ul>
<p>تتيح لنا الصورة أن نقرر بسرعة وإنصاف، وتُري باعة الزهور لدينا ما الذي حدث حتى لا يتكرر.</p>

<h3>4. ما نقدّمه</h3>
<ul>
<li><strong>الاستبدال</strong>، بتوصيل مجاني في وقت يُتفق عليه مع المستلم، عادةً في اليوم نفسه أو في اليوم التالي. وهو خيارنا الأول، لأن الهدية تصل رغم كل شيء.</li>
<li><strong>ردّ المبلغ</strong>، كلياً أو جزئياً حسب المشكلة، إن فضّلت ذلك أو تعذّر الاستبدال. ويُردّ المبلغ جزئياً حين لا يتعلق الأمر إلا بجزء من الطلب، كعلبة شوكولاتة ناقصة.</li>
</ul>
<p>نخبرك كتابةً بالحل الذي نقترحه، وبالمبلغ إن تعلق الأمر بالاسترداد.</p>

<h3>5. كيف يتم الاستبدال</h3>
<p>يكون البديل التنسيق نفسه، أو إن لم تعد زهوره متوفرة ذلك اليوم، تنسيقاً من الطابع نفسه وبقيمة مساوية أو أعلى نختاره معك. وتُكتب بطاقة جديدة بخط اليد بالرسالة نفسها. وقد يسترجع سائقنا التنسيق الأول عند تسليم الجديد. يوصل سائقونا البديل داخل مراكش، ويوصله شركاؤنا في النقل إلى المدن الأخرى في أقرب يوم ممكن.</p>

<h3>6. ما لا يشمله الاستبدال أو الاسترداد</h3>
<ul>
<li>الاختلافات الطبيعية في درجة اللون أو الحجم أو التفتّح، والاستبدالات بقيمة مساوية أو أعلى التي تتم وفق سياسة التوصيل.</li>
<li>الزهور التي لم يُعتنَ بها كما ننصح (الماء، والحرارة، وأشعة الشمس المباشرة)، أو الشكايات المقدمة بعد أكثر من 24 ساعة من التوصيل.</li>
<li>الذبول الطبيعي للزهور المقطوفة في الأيام التي تلي التوصيل.</li>
<li>تعذّر التوصيل أو تأخره بسبب عنوان خاطئ أو ناقص، أو رقم هاتف لا يجيب، أو غياب المستلم أو رفضه. في هذه الحالات لا يُردّ مبلغ الطلب، ويمكن ترتيب توصيل ثانٍ برسوم التوصيل.</li>
<li>تغيير رأيك بعد تحضير الطلب.</li>
</ul>

<h3>7. مشاكل التوصيل</h3>
<ul>
<li><strong>خطأ منا</strong> (عنوان خاطئ من جهتنا، أو يوم خاطئ، أو طلب لم يُوصَل): نعيد التوصيل مجاناً في أقرب وقت أو نردّ مبلغ الطلب كاملاً، بما فيه رسوم التوصيل.</li>
<li><strong>غياب المستلم أو تعذّر الاتصال به، أو عنوان خاطئ أو ناقص قُدّم إلينا</strong>: تسري قواعد سياسة التوصيل، ويُحتسب التوصيل الثاني برسوم التوصيل، ولا يُردّ مبلغ الطلب.</li>
<li><strong>رفض المستلم</strong>: لا يُردّ مبلغ الطلب المرفوض، إلا إذا كان الرفض بسبب مشكلة في المنتج.</li>
<li><strong>التأخير</strong>: لا يخوّل تأخير بسيط بسبب حركة السير أو الطقس أو أحداث خارجة عن إرادتنا الحق في الاسترداد، لكننا نبقيك على اطلاع دائماً. وإذا فاتنا تاريخ التوصيل بخطأ منا، فأخبرنا ونعامله معاملة الخطأ من جهتنا.</li>
</ul>

<h3>8. الإلغاء</h3>
<p>يمكنك الإلغاء دون مقابل ما دمنا لم نبدأ تحضير طلبك، ونردّ لك حينها المبلغ كاملاً. بعد بدء التحضير لا يمكن إلغاء الطلب. وتخضع طلبات المناسبات والطلبات الخاصة لقواعد العربون في الشروط والأحكام: يُؤكَّد الحجز بعربون قدره 50%، ويُردّ بعد خصم المصاريف التي صُرفت إن ألغيت قبل المناسبة بأكثر من 30 يوماً، ويبقى مكتسباً بعد ذلك.</p>

<h3>9. المنتجات غير القابلة للتلف</h3>
<p>يمكن إرجاع المنتجات غير القابلة للتلف، غير المفتوحة وغير المستعملة (كعطر مغلّف أو دمية قطيفة)، خلال 7 أيام من التوصيل، كما ينص القانون رقم 31-08. راسلنا أولاً، وتكون مصاريف الإرجاع على نفقتك. ويجب أن يكون المنتج كاملاً في غلافه الأصلي وبحالته الأصلية. ونردّ ثمنه خلال 15 يوماً من استلامه.</p>
<p>ولا يسري هذا الحق على الزهور الطبيعية والنباتات والكعك والفواكه وسائر المواد الغذائية، ولا على المنتجات المصنوعة حسب مواصفاتك أو ذات الطابع الشخصي الواضح.</p>

<h3>10. طريقة ردّ المبلغ</h3>
<ul>
<li>يُردّ المبلغ بوسيلة الدفع نفسها المستعملة في الطلب، خلال 15 يوماً من موافقتنا.</li>
<li>قد يستغرق ظهور المبلغ المردود على كشف حسابك بضعة أيام إضافية حسب بنكك.</li>
<li>إذا دفعت عند التسليم، نردّ لك المبلغ بتحويل بنكي إلى حساب باسمك.</li>
<li>يُردّ المبلغ بالدرهم. وإن كانت بطاقتك بعملة أخرى، فقد يختلف المبلغ الظاهر قليلاً عن المبلغ المقتطع بسبب سعر الصرف ورسوم بنكك.</li>
<li>تُردّ رسوم التوصيل حين يُردّ مبلغ الطلب كاملاً بسبب خطأ منا.</li>
<li>إذا استفاد الطلب من تخفيض، يُحتسب المبلغ المردود على أساس ما دُفع فعلاً.</li>
</ul>

<h3>11. الاعتراض على عملية الدفع</h3>
<p>إن واجهت مشكلة في عملية دفع، فراسلنا قبل تقديم اعتراض لدى بنكك: يمكننا غالباً حلها في اليوم نفسه، بينما قد يستغرق الاعتراض أسابيع. ولا يمس هذا بحقك في التوجه إلى بنكك.</p>

<h3>12. إن لم يرضك جوابنا</h3>
<p>راسلنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if] مع رقم الطلب وكلمة «شكاية» في الموضوع، فنعيد دراسة الملف كاملاً ونجيبك كتابةً. وإن استمر الخلاف، تسري قواعد النزاعات الواردة في الشروط والأحكام، وتحتفظ بجميع حقوقك القانونية وفق القانون المغربي.</p>
HTML
				,
			),
		),

		/* ------------------------------------------------------------- faq */
		array(
			'type'  => 'faq',
			'tone'  => 'paper',
			'title' => array(
				'en' => 'Before you {write to us}',
				'fr' => 'Avant de {nous écrire}',
				'ar' => 'قبل أن {تراسلنا}',
			),
			'lead'  => array(
				'en' => 'The questions that come up most after a delivery. The policy above is the text that applies.',
				'fr' => 'Les questions les plus fréquentes après une livraison. Le texte qui s’applique reste la politique ci-dessus.',
				'ar' => 'الأسئلة الأكثر تكراراً بعد التوصيل. والنص المعتمد هو السياسة أعلاه.',
			),
			'items' => array(
				array(
					'q' => array(
						'en' => 'The recipient noticed the problem. Can they contact you directly?',
						'fr' => 'C’est le destinataire qui a constaté le problème. Peut-il vous contacter directement ?',
						'ar' => 'المستلم هو من لاحظ المشكلة، فهل يمكنه التواصل معكم مباشرة؟',
					),
					'a' => array(
						'en' => '<p>Yes. They can send the photo on WhatsApp with the name on the card or the order number. We keep you informed of the solution.</p>',
						'fr' => '<p>Oui. Il peut envoyer la photo sur WhatsApp avec le nom figurant sur la carte ou le numéro de commande. Nous vous tenons informé de la solution retenue.</p>',
						'ar' => '<p>نعم. يمكنه إرسال الصورة عبر WhatsApp مع الاسم المكتوب على البطاقة أو رقم الطلب، ونطلعك على الحل المعتمد.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'The roses are not exactly the shade in the photo. Is that a defect?',
						'fr' => 'Les roses n’ont pas exactement la nuance de la photo. Est-ce un défaut ?',
						'ar' => 'الورود ليست بدرجة اللون نفسها التي في الصورة، فهل هذا عيب؟',
					),
					'a' => array(
						'en' => '<p>Usually not: shades vary with the season and the harvest. A different main flower or colour, without our call beforehand, is covered: send us a photo.</p>',
						'fr' => '<p>En général non : les nuances varient selon la saison et la récolte. En revanche, une fleur principale ou une couleur différente, sans appel préalable de notre part, est couverte : envoyez-nous une photo.</p>',
						'ar' => '<p>غالباً لا، فدرجات الألوان تختلف حسب الموسم والقطاف. أما تغيير الزهرة الأساسية أو اللون دون اتصال مسبق منا فيشمله الاستبدال، فأرسل إلينا صورة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'I noticed the problem two days later. Can you still help?',
						'fr' => 'J’ai remarqué le problème deux jours plus tard. Pouvez-vous encore m’aider ?',
						'ar' => 'لاحظت المشكلة بعد يومين، فهل يمكنكم مساعدتي؟',
					),
					'a' => array(
						'en' => '<p>For the freshness of flowers, the window is 24 hours. A missing item, a wrong card or a damaged non-perishable gift: write to us anyway, and we look at every case.</p>',
						'fr' => '<p>Pour la fraîcheur des fleurs, le délai est de 24 heures. Pour un article manquant, une carte erronée ou un cadeau non périssable abîmé, écrivez-nous quand même : nous examinons chaque cas.</p>',
						'ar' => '<p>بالنسبة لنضارة الزهور، فالأجل 24 ساعة. أما القطعة الناقصة أو البطاقة الخاطئة أو الهدية غير القابلة للتلف المتضررة، فراسلنا على كل حال، وندرس كل حالة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'How long does a refund take?',
						'fr' => 'Combien de temps prend un remboursement ?',
						'ar' => 'كم يستغرق ردّ المبلغ؟',
					),
					'a' => array(
						'en' => '<p>We make it within 15 days of our agreement, usually much sooner. A card refund can then take a few days to show on your statement.</p>',
						'fr' => '<p>Nous l’effectuons dans les 15 jours suivant notre accord, généralement bien avant. Un remboursement sur carte peut ensuite mettre quelques jours à apparaître sur votre relevé.</p>',
						'ar' => '<p>نجريه خلال 15 يوماً من موافقتنا، وغالباً قبل ذلك بكثير. وقد يستغرق ظهوره على كشف بطاقتك بضعة أيام بعد ذلك.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'The recipient was not home. Will I be refunded?',
						'fr' => 'Le destinataire était absent. Serai-je remboursé ?',
						'ar' => 'لم يكن المستلم في البيت، فهل يُردّ لي المبلغ؟',
					),
					'a' => array(
						'en' => '<p>No, but the flowers are not lost: we bring them back to the workshop and agree a new delivery with you, at the delivery fee for the area.</p>',
						'fr' => '<p>Non, mais les fleurs ne sont pas perdues : nous les ramenons à l’atelier et convenons avec vous d’une nouvelle livraison, au tarif de livraison de la zone.</p>',
						'ar' => '<p>لا، لكن الزهور لا تضيع: نعيدها إلى المحل ونتفق معك على توصيل جديد برسوم التوصيل الخاصة بالمنطقة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I return a perfume I ordered as a gift?',
						'fr' => 'Puis-je retourner un parfum commandé en cadeau ?',
						'ar' => 'هل يمكنني إرجاع عطر طلبته هدية؟',
					),
					'a' => array(
						'en' => '<p>Yes, within 7 days of delivery, if it is still sealed and unused. Write to us first; return costs are yours, and we refund within 15 days of receiving it.</p>',
						'fr' => '<p>Oui, dans les 7 jours suivant la livraison, s’il est toujours sous blister et non utilisé. Écrivez-nous d’abord ; les frais de retour sont à votre charge, et nous remboursons dans les 15 jours suivant sa réception.</p>',
						'ar' => '<p>نعم، خلال 7 أيام من التوصيل، إن كان لا يزال مغلّفاً وغير مستعمل. راسلنا أولاً، ومصاريف الإرجاع على نفقتك، ونردّ المبلغ خلال 15 يوماً من استلامه.</p>',
					),
				),
			),
		),

		/* ------------------------------------------------------------- cta */
		array(
			'type'  => 'cta',
			'tone'  => 'blush',
			'title' => array(
				'en' => 'Something not right? {Show us.}',
				'fr' => 'Quelque chose ne va pas ? {Montrez-le-nous.}',
				'ar' => 'هناك ما لا يرضيك؟ {أرِنا.}',
			),
			'body'  => array(
				'en' => '<p>Send the photo and your order number on WhatsApp, within 24 hours of delivery. We answer the same day during opening hours.</p>',
				'fr' => '<p>Envoyez la photo et votre numéro de commande sur WhatsApp, dans les 24 heures suivant la livraison. Nous répondons le jour même aux heures d’ouverture.</p>',
				'ar' => '<p>أرسل الصورة ورقم الطلب عبر WhatsApp خلال 24 ساعة من التوصيل، ونجيبك في اليوم نفسه خلال ساعات العمل.</p>',
			),
			'cta'   => array(
				array(
					'label' => array( 'en' => 'Send a photo on WhatsApp', 'fr' => 'Envoyer une photo sur WhatsApp', 'ar' => 'أرسل صورة عبر WhatsApp' ),
					'link'  => 'wa',
				),
				array(
					'label' => array( 'en' => 'Email us', 'fr' => 'Nous écrire', 'ar' => 'راسلنا' ),
					'link'  => 'mail',
				),
			),
			'image' => 'product:12-pink-roses-in-vase',
		),
	),
);
