<?php
/**
 * The sign-in emails (registered with the mail module's "yf_mail_templates"
 * filter): sign-in code, one-tap link, welcome.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the sign-in templates.
 *
 * @param array $t Templates.
 * @return array
 */
function yf_auth_mail_templates( $t ) {
	$t['otp_code'] = array(
		'title'     => __( 'Sign-in code', 'yalla-flora' ),
		'desc'      => __( 'Sent when someone signs in or signs up with a code by email.', 'yalla-flora' ),
		'group'     => 'account',
		'vars'      => array(
			'code'    => __( 'The 6-digit code', 'yalla-flora' ),
			'minutes' => __( 'Minutes the code works', 'yalla-flora' ),
		),
		'highlight' => '{code}',
		'resend'    => false,
		'subject'   => array(
			'en' => '{code} is your sign-in code for {site_name}',
			'fr' => '{code} est votre code de connexion à {site_name}',
			'ar' => '{code} هو رمز الدخول إلى {site_name}',
		),
		'preheader' => array(
			'en' => 'It works for {minutes} minutes.',
			'fr' => 'Il reste valable {minutes} minutes.',
			'ar' => 'يبقى صالحاً لمدة {minutes} دقائق.',
		),
		'heading'   => array(
			'en' => 'Your key to the {atelier}',
			'fr' => 'Votre clé pour l’{atelier}',
			'ar' => 'مفتاحكم إلى {المشغل}',
		),
		'body'      => array(
			'en' => "{hello}\n\nHere is your code to sign in to {site_name}. Type it on the page you just left; it works for {minutes} minutes.\n\nIf you didn’t ask for it, you can ignore this email: nobody can sign in without the code.",
			'fr' => "{hello}\n\nVoici votre code pour vous connecter à {site_name}. Saisissez-le sur la page que vous venez de quitter ; il reste valable {minutes} minutes.\n\nSi vous n’avez rien demandé, ignorez cet e-mail : personne ne peut se connecter sans ce code.",
			'ar' => "{hello}\n\nهذا رمز الدخول إلى {site_name}. اكتبوه في الصفحة التي غادرتموها للتوّ؛ يبقى صالحاً لمدة {minutes} دقائق.\n\nإن لم تطلبوه، تجاهلوا هذه الرسالة: لا يمكن لأحد الدخول دون هذا الرمز.",
		),
	);

	$t['magic_link'] = array(
		'title'      => __( 'Sign-in link', 'yalla-flora' ),
		'desc'       => __( 'Sent instead of the plain code to people who already have an account (one-tap link and code).', 'yalla-flora' ),
		'group'      => 'account',
		'vars'       => array(
			'link'    => __( 'The one-tap sign-in link', 'yalla-flora' ),
			'code'    => __( 'The 6-digit code', 'yalla-flora' ),
			'minutes' => __( 'Minutes the link and code work', 'yalla-flora' ),
		),
		'highlight'  => '{code}',
		'button_url' => '{link}',
		'resend'     => false,
		'subject'    => array(
			'en' => 'Sign in to {site_name}',
			'fr' => 'Connexion à {site_name}',
			'ar' => 'تسجيل الدخول إلى {site_name}',
		),
		'preheader'  => array(
			'en' => 'One tap, no password. It works once, for {minutes} minutes.',
			'fr' => 'Un geste, sans mot de passe. Valable une fois, {minutes} minutes.',
			'ar' => 'نقرة واحدة دون كلمة مرور، صالحة مرة واحدة لمدة {minutes} دقائق.',
		),
		'heading'    => array(
			'en' => 'The door is {open}',
			'fr' => 'La porte est {ouverte}',
			'ar' => 'الباب {مفتوح}',
		),
		'body'       => array(
			'en' => "{hello}\n\nTo sign in to {site_name}, tap the button below or type this code on the sign-in page. Both work once, for {minutes} minutes.\n\nIf you didn’t ask for it, ignore this email: your account stays closed.",
			'fr' => "{hello}\n\nPour vous connecter à {site_name}, touchez le bouton ci-dessous ou saisissez ce code sur la page de connexion. Les deux sont valables une fois, pendant {minutes} minutes.\n\nSi vous n’avez rien demandé, ignorez cet e-mail : votre compte reste fermé.",
			'ar' => "{hello}\n\nللدخول إلى {site_name}، اضغطوا على الزر أدناه أو اكتبوا هذا الرمز في صفحة الدخول. يصلح كلاهما مرة واحدة لمدة {minutes} دقائق.\n\nإن لم تطلبوا ذلك، تجاهلوا هذه الرسالة: يبقى حسابكم مغلقاً.",
		),
		'button'     => array(
			'en' => 'Sign me in',
			'fr' => 'Me connecter',
			'ar' => 'تسجيل الدخول',
		),
	);

	$t['welcome'] = array(
		'title'      => __( 'Welcome', 'yalla-flora' ),
		'desc'       => __( 'Sent when an account is created with a WhatsApp or email code (and an email address was given).', 'yalla-flora' ),
		'group'      => 'account',
		'vars'       => array(),
		'button_url' => '{shop_url}',
		'subject'    => array(
			'en' => 'Welcome to {site_name}',
			'fr' => 'Bienvenue chez {site_name}',
			'ar' => 'أهلاً بكم في {site_name}',
		),
		'preheader'  => array(
			'en' => 'Your account is ready: orders, addresses and card messages in one place.',
			'fr' => 'Votre compte est prêt : commandes, adresses et mots doux au même endroit.',
			'ar' => 'حسابكم جاهز: الطلبات والعناوين ورسائل البطاقات في مكان واحد.',
		),
		'heading'    => array(
			'en' => 'Welcome to the {atelier}',
			'fr' => 'Bienvenue à l’{atelier}',
			'ar' => 'أهلاً بكم في {المشغل}',
		),
		'body'       => array(
			'en' => "{hello}\n\nYour account is ready. From now on you can follow each bouquet from our workbench to the door, keep your addresses and card messages for next time, and send flowers again in two taps.\n\nOur florists are at the workbench early each morning with what the season brings: garden roses, ranunculus, peonies in spring, eucalyptus all year round.",
			'fr' => "{hello}\n\nVotre compte est prêt. Vous pouvez désormais suivre chaque bouquet de notre établi jusqu’à la porte, garder vos adresses et vos mots doux pour la prochaine fois, et offrir à nouveau des fleurs en deux gestes.\n\nNos fleuristes sont à l’établi tôt chaque matin, avec ce que la saison apporte : roses de jardin, renoncules, pivoines au printemps, eucalyptus toute l’année.",
			'ar' => "{hello}\n\nحسابكم جاهز. يمكنكم الآن متابعة كل باقة من طاولة المشغل حتى باب المنزل، والاحتفاظ بعناوينكم ورسائل بطاقاتكم للمرة القادمة، وإرسال الزهور من جديد بنقرتين.\n\nيبدأ منسّقو الزهور عملهم باكراً كل صباح بما يجود به الموسم: ورود الحدائق، والحوذان، والفاوانيا في الربيع، والأوكالبتوس طوال العام.",
		),
		'button'     => array(
			'en' => 'Choose a bouquet',
			'fr' => 'Choisir un bouquet',
			'ar' => 'اختيار باقة',
		),
	);
	return $t;
}
add_filter( 'yf_mail_templates', 'yf_auth_mail_templates', 4 );
