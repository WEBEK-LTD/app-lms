<?php
/**
 * The mail module's own templates, with their default texts in English,
 * French and Arabic. (Sign-in emails are registered by the auth module.)
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the built-in templates.
 *
 * @param array $t Templates.
 * @return array
 */
function yf_mail_builtin_templates( $t ) {
	$t['newsletter_confirm'] = array(
		'title'      => __( 'Newsletter: confirm subscription', 'yalla-flora' ),
		'desc'       => __( 'Sent when someone signs up to the newsletter, to confirm the address (double opt-in).', 'yalla-flora' ),
		'group'      => 'marketing',
		'vars'       => array( 'link' => __( 'The confirmation link', 'yalla-flora' ) ),
		'button_url' => '{link}',
		'resend'     => false,
		'subject'    => array(
			'en' => 'Please confirm your subscription to {site_name}',
			'fr' => 'Confirmez votre inscription à {site_name}',
			'ar' => 'أكّدوا اشتراككم في {site_name}',
		),
		'preheader'  => array(
			'en' => 'One tap and you’re on our list.',
			'fr' => 'Un geste et vous êtes sur notre liste.',
			'ar' => 'نقرة واحدة وتنضمّون إلى قائمتنا.',
		),
		'heading'    => array(
			'en' => 'One last {tap}',
			'fr' => 'Un dernier {geste}',
			'ar' => 'خطوة {أخيرة}',
		),
		'body'       => array(
			'en' => "{hello}\n\nPlease confirm that you’d like to hear from us. We write when the season turns: the first peonies of spring, new bouquets from the workbench, and a reminder before Mother’s Day and Valentine’s Day. Two letters a month at most.\n\nIf you didn’t ask for this, simply ignore this email and you won’t hear from us.",
			'fr' => "{hello}\n\nConfirmez-nous que vous souhaitez recevoir nos nouvelles. Nous écrivons quand la saison change : les premières pivoines du printemps, les nouveaux bouquets de l’atelier, un rappel avant la fête des Mères et la Saint-Valentin. Deux lettres par mois, pas plus.\n\nSi vous n’êtes pas à l’origine de cette demande, ignorez simplement cet e-mail.",
			'ar' => "{hello}\n\nنرجو تأكيد رغبتكم في تلقّي رسائلنا. نكتب لكم كلما تغيّر الموسم: أولى زهور الفاوانيا في الربيع، وباقات جديدة من المشغل، وتذكير قبل عيد الأم وعيد الحب. رسالتان في الشهر على الأكثر.\n\nإن لم تطلبوا ذلك، تجاهلوا هذه الرسالة ولن نراسلكم.",
		),
		'button'     => array(
			'en' => 'Yes, keep me posted',
			'fr' => 'Oui, je m’inscris',
			'ar' => 'نعم، أريد الاشتراك',
		),
	);

	$t['recipient_on_the_way'] = array(
		'title'      => __( 'Recipient: flowers on the way', 'yalla-flora' ),
		'desc'       => __( 'Sent to the person receiving the flowers when the order leaves the shop, only if the sender gave their email. Use the order action “Email the recipient: on the way”, or the “Out for delivery” status.', 'yalla-flora' ),
		'group'      => 'orders',
		'toggle'     => 'mail.on_the_way',
		'vars'       => array(
			'recipient_name' => __( 'The recipient’s name', 'yalla-flora' ),
			'sender_name'    => __( 'The sender’s name (or “Someone who thinks of you” for anonymous gifts)', 'yalla-flora' ),
			'delivery_date'  => __( 'Delivery date', 'yalla-flora' ),
			'delivery_slot'  => __( 'Delivery time slot', 'yalla-flora' ),
			'delivery_when'  => __( 'Date and slot together', 'yalla-flora' ),
		),
		'subject'    => array(
			'en' => 'Flowers are on their way to you',
			'fr' => 'Des fleurs sont en route pour vous',
			'ar' => 'زهور في طريقها إليكم',
		),
		'preheader'  => array(
			'en' => 'Keep your phone close: our courier calls before ringing.',
			'fr' => 'Gardez votre téléphone près de vous : notre livreur appelle avant de sonner.',
			'ar' => 'أبقوا هاتفكم قريباً: يتصل بكم المندوب قبل أن يطرق الباب.',
		),
		'heading'    => array(
			'en' => 'Something lovely is on its {way}',
			'fr' => 'Quelque chose de beau est en {route}',
			'ar' => 'شيء جميل في {الطريق} إليكم',
		),
		'body'       => array(
			'en' => "{hello}\n\n{sender_name} has sent you flowers from {site_name}. They left our atelier a few minutes ago, hand-tied and wrapped, and our courier is on the way.\n\nExpected: {delivery_when}.\n\nPlease keep your phone close: we call before ringing the bell. When they arrive, trim the stems a finger’s width on a slant and change the water every second day.",
			'fr' => "{hello}\n\n{sender_name} vous offre des fleurs de {site_name}. Elles viennent de quitter notre atelier, liées à la main et emballées, et notre livreur est en chemin.\n\nArrivée prévue : {delivery_when}.\n\nGardez votre téléphone près de vous : nous appelons avant de sonner. À leur arrivée, recoupez les tiges en biais, d’un doigt, et changez l’eau tous les deux jours.",
			'ar' => "{hello}\n\nأرسل لكم {sender_name} زهوراً من {site_name}. غادرت الباقة مشغلنا قبل دقائق، منسّقة يدوياً ومغلّفة بعناية، والمندوب في طريقه إليكم.\n\nالموعد المتوقّع: {delivery_when}.\n\nأبقوا هاتفكم قريباً، فنحن نتصل قبل أن نطرق الباب. عند وصولها، قصّوا السيقان بشكل مائل بمقدار إصبع وغيّروا الماء كل يومين.",
		),
		'sample'     => array( 'customer_name' => 'Nadia' ),
	);

	$t['order_delivered_photo'] = array(
		'title'      => __( 'Delivered, with a photo', 'yalla-flora' ),
		'desc'       => __( 'Sent to the sender when you add the delivery photo in the order screen and tick “Email this photo”.', 'yalla-flora' ),
		'group'      => 'orders',
		'toggle'     => 'mail.delivered_photo',
		'vars'       => array(
			'order_number'   => __( 'Order number', 'yalla-flora' ),
			'recipient_name' => __( 'The recipient’s name', 'yalla-flora' ),
			'photo_url'      => __( 'The delivery photo', 'yalla-flora' ),
			'order_url'      => __( 'The order in the customer’s account', 'yalla-flora' ),
			'delivery_date'  => __( 'Delivery date', 'yalla-flora' ),
		),
		'button_url' => '{order_url}',
		'image'      => '{photo_url}',
		'subject'    => array(
			'en' => 'Delivered: your flowers for {recipient_name}',
			'fr' => 'Livré : vos fleurs pour {recipient_name}',
			'ar' => 'تم التوصيل: زهوركم إلى {recipient_name}',
		),
		'preheader'  => array(
			'en' => 'A photo from the doorstep, just before we handed them over.',
			'fr' => 'Une photo prise sur le pas de la porte, juste avant la remise.',
			'ar' => 'صورة من عند الباب، قبل التسليم بلحظة.',
		),
		'heading'    => array(
			'en' => 'Delivered, by {hand}',
			'fr' => 'Livré, en {mains propres}',
			'ar' => 'وصلت الباقة {يداً بيد}',
		),
		'body'       => array(
			'en' => "{hello}\n\nYour bouquet for {recipient_name} (order #{order_number}) has been delivered by hand. Here is the photo our courier took at the door, just before handing it over.\n\nThank you for letting us carry your words. We hope to arrange flowers for you again soon.",
			'fr' => "{hello}\n\nVotre bouquet pour {recipient_name} (commande n° {order_number}) a été remis en mains propres. Voici la photo prise par notre livreur sur le pas de la porte, juste avant la remise.\n\nMerci de nous avoir confié vos mots. Nous serons heureux de composer à nouveau pour vous.",
			'ar' => "{hello}\n\nوصلت باقتكم إلى {recipient_name} (الطلب رقم {order_number}) وسُلّمت يداً بيد. هذه الصورة التقطها المندوب عند الباب قبل التسليم بلحظة.\n\nشكراً لأنكم ائتمنتمونا على كلماتكم. يسعدنا أن ننسّق لكم الزهور مرة أخرى قريباً.",
		),
		'button'     => array(
			'en' => 'View your order',
			'fr' => 'Voir ma commande',
			'ar' => 'عرض طلبكم',
		),
	);

	$t['abandoned_cart'] = array(
		'title'      => __( 'Basket left at checkout', 'yalla-flora' ),
		'desc'       => __( 'One reminder, sent a few hours after a visitor typed their email at checkout and left without ordering.', 'yalla-flora' ),
		'group'      => 'marketing',
		'toggle'     => 'mail.cart',
		'vars'       => array(
			'link'        => __( 'Link that refills the basket and opens checkout', 'yalla-flora' ),
			'unsubscribe' => __( 'Unsubscribe link (shown in the footer)', 'yalla-flora' ),
		),
		'button_url' => '{link}',
		'resend'     => false,
		'subject'    => array(
			'en' => 'Your bouquet is still waiting',
			'fr' => 'Votre bouquet vous attend toujours',
			'ar' => 'باقتكم ما زالت بانتظاركم',
		),
		'preheader'  => array(
			'en' => 'We kept it aside: choose the day and hour of delivery in a minute.',
			'fr' => 'Nous l’avons mis de côté : choisissez le jour et l’heure de livraison en une minute.',
			'ar' => 'احتفظنا بها لكم؛ اختاروا يوم التوصيل وساعته في دقيقة.',
		),
		'heading'    => array(
			'en' => 'We kept your bouquet {aside}',
			'fr' => 'Votre bouquet est mis de {côté}',
			'ar' => 'احتفظنا بباقتكم {جانباً}',
		),
		'body'       => array(
			'en' => "{hello}\n\nYou left a few stems in your basket at {site_name}. We kept them aside: finish your order in a minute and choose the delivery day and hour that suit you.\n\nOur flowers are cut fresh each morning, so what is on the workbench changes with the season.",
			'fr' => "{hello}\n\nVous avez laissé quelques tiges dans votre panier chez {site_name}. Nous les avons mises de côté : terminez votre commande en une minute et choisissez le jour et l’heure de livraison qui vous conviennent.\n\nNos fleurs sont coupées chaque matin : ce qui se trouve sur l’établi change au fil des saisons.",
			'ar' => "{hello}\n\nتركتم بعض الزهور في سلّتكم لدى {site_name}، وقد احتفظنا بها لكم. أكملوا طلبكم في دقيقة واختاروا يوم التوصيل والساعة التي تناسبكم.\n\nنقطف زهورنا طازجة كل صباح، لذا تتغيّر تشكيلتنا مع تغيّر المواسم.",
		),
		'button'     => array(
			'en' => 'Finish my order',
			'fr' => 'Terminer ma commande',
			'ar' => 'إكمال الطلب',
		),
	);

	$t['review_request'] = array(
		'title'      => __( 'Review request', 'yalla-flora' ),
		'desc'       => __( 'Sent a few days after an order is completed, asking how the flowers were received.', 'yalla-flora' ),
		'group'      => 'orders',
		'toggle'     => 'mail.review',
		'vars'       => array(
			'order_number' => __( 'Order number', 'yalla-flora' ),
			'link'         => __( 'Link to the review form of the first product', 'yalla-flora' ),
			'unsubscribe'  => __( 'Unsubscribe link (shown in the footer)', 'yalla-flora' ),
		),
		'button_url' => '{link}',
		'subject'    => array(
			'en' => 'How were the flowers?',
			'fr' => 'Comment étaient les fleurs ?',
			'ar' => 'كيف كانت الزهور؟',
		),
		'preheader'  => array(
			'en' => 'Two lines are enough, and they help us choose next season’s flowers.',
			'fr' => 'Deux lignes suffisent, et elles nous aident à choisir les fleurs de la saison prochaine.',
			'ar' => 'سطران يكفيان، ويساعداننا على اختيار زهور الموسم القادم.',
		),
		'heading'    => array(
			'en' => 'How were the {flowers}?',
			'fr' => 'Comment étaient les {fleurs} ?',
			'ar' => 'كيف كانت {الزهور}؟',
		),
		'body'       => array(
			'en' => "{hello}\n\nA few days ago our florists prepared order #{order_number} for you. We would love to know how the bouquet was received, and how long it lasted in its vase.\n\nTwo lines are enough. Every review is read at the atelier and helps us choose next season’s flowers.",
			'fr' => "{hello}\n\nIl y a quelques jours, nos fleuristes ont préparé la commande n° {order_number} pour vous. Nous aimerions savoir comment le bouquet a été reçu, et combien de temps il a tenu en vase.\n\nDeux lignes suffisent. Chaque avis est lu à l’atelier et nous aide à choisir les fleurs de la saison prochaine.",
			'ar' => "{hello}\n\nقبل أيام حضّر منسّقو الزهور لدينا الطلب رقم {order_number} من أجلكم. يسعدنا أن نعرف كيف استُقبلت الباقة، وكم دامت في المزهرية.\n\nسطران يكفيان. نقرأ كل رأي في المشغل، وهو يساعدنا على اختيار زهور الموسم القادم.",
		),
		'button'     => array(
			'en' => 'Write a review',
			'fr' => 'Donner mon avis',
			'ar' => 'اكتبوا رأيكم',
		),
	);

	return $t;
}
add_filter( 'yf_mail_templates', 'yf_mail_builtin_templates', 5 );
