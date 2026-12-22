<?php
/**
 * Ready popups: a set of finished popups in English, French and Arabic that
 * Flora Admin › Popups adds in one click. Every one arrives switched off; the
 * shop changes the words, the picture and when it opens, then switches it on.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The ready popups: id => popup (texts per language).
 *
 * @return array<string,array>
 */
function yf_popup_starters() {
	$all   = array( 'desktop', 'tablet', 'mobile' );
	$shop  = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
	$cart  = function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/' );
	$list  = array(
		'starter_welcome'  => array(
			'title'     => __( 'Seasonal letter', 'yalla-flora' ),
			'type'      => 'newsletter',
			'layout'    => 'modal',
			'trigger'   => 'delay',
			'delay'     => 12,
			'visitor'   => 'new',
			'auth'      => 'out',
			'frequency' => 'days',
			'days'      => 30,
			'texts'     => array(
				'eyebrow'      => array( 'The seasonal letter', 'La lettre de saison', 'رسالة الموسم' ),
				'heading'      => array( 'First to know when {the peonies arrive}', 'Les premiers à savoir quand {les pivoines arrivent}', 'كن أول من يعرف حين {تصل الفاوانيا}' ),
				'text'         => array( 'One short letter a season: new bouquets, the dates to order by for each occasion, and the odd private offer.', 'Une courte lettre par saison : les nouveaux bouquets, les dates à retenir pour chaque fête, et parfois une offre réservée.', 'رسالة قصيرة كل موسم: الباقات الجديدة، والمواعيد التي يُطلب قبلها لكل مناسبة، وعرض خاص بين حين وآخر.' ),
				'button'       => array( 'Keep me posted', 'Je m’inscris', 'أبقني على اطلاع' ),
				'consent'      => array( 'I agree to receive the shop’s emails and can unsubscribe at any time.', 'J’accepte de recevoir les e-mails de la boutique et peux me désinscrire à tout moment.', 'أوافق على تلقي رسائل المتجر، ويمكنني إلغاء الاشتراك في أي وقت.' ),
				'success'      => array( 'You’re on the list', 'C’est noté', 'تم تسجيلك' ),
				'success_text' => array( 'The next letter comes with the season.', 'La prochaine lettre arrive avec la saison.', 'الرسالة القادمة تصلك مع الموسم.' ),
			),
		),
		'starter_first'    => array(
			'title'       => __( 'Code for a first order', 'yalla-flora' ),
			'type'        => 'coupon',
			'layout'      => 'editorial',
			'capture'     => 'either',
			'coupon_mode' => 'unique',
			'coupon_days' => 14,
			'trigger'     => 'scroll',
			'scroll'      => 40,
			'visitor'     => 'new',
			'auth'        => 'out',
			'frequency'   => 'days',
			'days'        => 14,
			'texts'       => array(
				'eyebrow'      => array( 'Welcome', 'Bienvenue', 'أهلًا بك' ),
				'heading'      => array( '{A gift} for your first bouquet', '{Un cadeau} pour votre premier bouquet', '{هدية} مع أول باقة لك' ),
				'text'         => array( 'Leave your email or WhatsApp number and we’ll send you a code for your first order.', 'Laissez votre e-mail ou votre numéro WhatsApp, nous vous envoyons un code pour votre première commande.', 'اترك بريدك أو رقم واتساب، ونرسل لك كودًا لطلبك الأول.' ),
				'button'       => array( 'Send me my code', 'Recevoir mon code', 'أرسل لي الكود' ),
				'consent'      => array( 'I agree to receive the shop’s offers and can unsubscribe at any time.', 'J’accepte de recevoir les offres de la boutique et peux me désinscrire à tout moment.', 'أوافق على تلقي عروض المتجر، ويمكنني إلغاء الاشتراك في أي وقت.' ),
				'success'      => array( 'Here is your code', 'Voici votre code', 'هذا هو الكود' ),
				'success_text' => array( 'Type it in the basket. It is yours alone.', 'Saisissez-le dans le panier. Il n’est valable que pour vous.', 'اكتبه في السلة، وهو لك وحدك.' ),
			),
		),
		'starter_offer'    => array(
			'title'     => __( 'Offer of the week', 'yalla-flora' ),
			'type'      => 'promo',
			'layout'    => 'modal',
			'trigger'   => 'delay',
			'delay'     => 8,
			'pages'     => array( 'front', 'shop', 'category' ),
			'frequency' => 'session',
			'url'       => $shop,
			'texts'     => array(
				'eyebrow' => array( 'This week only', 'Cette semaine seulement', 'هذا الأسبوع فقط' ),
				'heading' => array( 'Roses of the week, {at a gentle price}', 'Les roses de la semaine, {à prix doux}', 'ورود الأسبوع {بسعر لطيف}' ),
				'text'    => array( 'A small selection at a special price until Sunday. Choose yours and pick the delivery time.', 'Une petite sélection à prix spécial jusqu’à dimanche. Choisissez la vôtre et votre créneau de livraison.', 'مجموعة صغيرة بسعر خاص حتى الأحد. اختر باقتك وموعد توصيلها.' ),
				'button'  => array( 'See the offer', 'Voir l’offre', 'شاهد العرض' ),
			),
		),
		'starter_picks'    => array(
			'title'     => __( 'Today’s picks', 'yalla-flora' ),
			'type'      => 'sale',
			'layout'    => 'side',
			'trigger'   => 'scroll',
			'scroll'    => 50,
			'pages'     => array( 'shop', 'category' ),
			'frequency' => 'session',
			'products'  => yf_popup_best_flowers( 4 ),
			'url'       => $shop,
			'texts'     => array(
				'eyebrow' => array( 'Most sent', 'Les plus offerts', 'الأكثر إرسالًا' ),
				'heading' => array( 'Picked for {today}', 'Choisis pour {aujourd’hui}', 'اخترناها {لليوم}' ),
				'text'    => array( 'The bouquets our clients send most.', 'Les bouquets que nos clients offrent le plus.', 'الباقات التي يرسلها عملاؤنا أكثر من غيرها.' ),
				'button'  => array( 'See them all', 'Tout voir', 'شاهدها كلها' ),
			),
		),
		'starter_announce' => array(
			'title'     => __( 'Occasion announcement', 'yalla-flora' ),
			'type'      => 'announcement',
			'layout'    => 'bar',
			'trigger'   => 'delay',
			'delay'     => 2,
			'frequency' => 'closed',
			'url'       => $shop,
			'texts'     => array(
				'eyebrow' => array( 'Mother’s Day', 'Fête des mères', 'عيد الأم' ),
				'heading' => array( 'Order early, {we deliver on the day}', 'Commandez tôt, {nous livrons le jour J}', 'اطلب مبكرًا، {ونوصل في يومها}' ),
				'text'    => array( 'Delivery times fill up in the days before. Choose yours now.', 'Les créneaux se remplissent dans les jours qui précèdent. Choisissez le vôtre dès maintenant.', 'مواعيد التوصيل تمتلئ في الأيام السابقة. اختر موعدك الآن.' ),
				'button'  => array( 'Choose a date', 'Choisir une date', 'اختر موعدًا' ),
			),
		),
		'starter_basket'   => array(
			'title'     => __( 'Basket reminder', 'yalla-flora' ),
			'type'      => 'exit_cart',
			'layout'    => 'side',
			'trigger'   => 'exit',
			'frequency' => 'session',
			'url'       => $cart,
			'texts'     => array(
				'eyebrow' => array( 'Before you go', 'Avant de partir', 'قبل أن تغادر' ),
				'heading' => array( 'Your flowers {are waiting}', 'Vos fleurs {vous attendent}', 'ورودك {في انتظارك}' ),
				'text'    => array( 'Your basket is saved. Finish your order in a minute and choose the delivery time that suits you.', 'Votre panier est gardé. Terminez votre commande en une minute et choisissez votre créneau de livraison.', 'سلتك محفوظة. أكمل طلبك في دقيقة واختر موعد التوصيل الذي يناسبك.' ),
				'button'  => array( 'Back to my basket', 'Revenir au panier', 'العودة إلى السلة' ),
			),
		),
	);
	if ( function_exists( 'yf_app_url' ) ) {
		$list['starter_app'] = array(
			'title'     => __( 'Get the app', 'yalla-flora' ),
			'type'      => 'app',
			'layout'    => 'corner',
			'trigger'   => 'scroll',
			'scroll'    => 50,
			'frequency' => 'days',
			'days'      => 21,
			'texts'     => array(
				'eyebrow' => array( 'On your phone', 'Sur votre téléphone', 'على هاتفك' ),
				'heading' => array( 'Our app, {in your pocket}', 'Notre application, {dans votre poche}', 'تطبيقنا {في جيبك}' ),
				'text'    => array( 'Download it and send flowers from your phone.', 'Téléchargez-la et envoyez des fleurs depuis votre téléphone.', 'حمّله وأرسل الورود من هاتفك.' ),
			),
		);
	}
	$langs = array( 'en', 'fr', 'ar' );
	$out   = array();
	foreach ( $list as $id => $s ) {
		$p = array(
			'id'      => $id,
			'enabled' => false,
			'pages'   => array( 'all' ),
			'devices' => $all,
			'langs'   => array(),
			'auth'    => 'any',
			'visitor' => 'any',
		);
		foreach ( $s as $k => $v ) {
			if ( 'texts' !== $k ) {
				$p[ $k ] = $v;
			}
		}
		foreach ( $s['texts'] as $k => $tr ) {
			$p[ $k ] = array_combine( $langs, $tr );
		}
		$out[ $id ] = $p;
	}
	return $out;
}

/**
 * The ready popups the shop has not added yet.
 *
 * @return array<string,array>
 */
function yf_popup_starters_missing() {
	return array_diff_key( yf_popup_starters(), yf_marketing_items( 'popups', true ) );
}

/**
 * The "ready popups" tile of the Popups list.
 */
function yf_popup_starters_tile() {
	$miss = yf_popup_starters_missing();
	if ( ! $miss || ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$types = yf_popup_types();
	?>
	<section class="yl-tile yf-mk-starters" aria-labelledby="yf-mk-starters-h">
		<div class="yf-mk-starters__head">
			<div>
				<h3 id="yf-mk-starters-h"><?php esc_html_e( 'Ready popups', 'yalla-flora' ); ?></h3>
				<p><?php esc_html_e( 'Finished popups in English, French and Arabic. They arrive switched off: change the words, the picture and when they open, then switch on the ones you want.', 'yalla-flora' ); ?></p>
			</div>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="yf_mk_starters">
				<?php wp_nonce_field( 'yf_mk_starters', 'yf_mk_nonce' ); ?>
				<button class="yl-btn brand" type="submit"><?php yf_ui_e_icon( 'plus', 16 ); ?>
					<?php
					/* translators: %s: number of popups */
					echo esc_html( sprintf( _n( 'Add %s ready popup', 'Add %s ready popups', count( $miss ), 'yalla-flora' ), yf_num( count( $miss ) ) ) );
					?>
				</button>
			</form>
		</div>
		<ul class="yf-mk-starters__list">
			<?php foreach ( $miss as $p ) : ?>
				<?php $k = isset( $types[ $p['type'] ] ) ? $types[ $p['type'] ] : array( '', '', 'megaphone' ); ?>
				<li><?php yf_ui_e_icon( $k[2], 17 ); ?><span><b><?php echo esc_html( $p['title'] ); ?></b><small><?php echo esc_html( $k[0] ); ?></small></span></li>
			<?php endforeach; ?>
		</ul>
	</section>
	<?php
}

/**
 * Adds the missing ready popups, switched off.
 */
function yf_popup_starters_add() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to change this.', 'yalla-flora' ), '', array( 'response' => 403 ) );
	}
	check_admin_referer( 'yf_mk_starters', 'yf_mk_nonce' );
	$items = yf_marketing_items( 'popups', true );
	$n     = 0;
	foreach ( yf_popup_starters_missing() as $id => $p ) {
		$p['created'] = time();
		$items[ $id ] = $p;
		++$n;
	}
	if ( $n ) {
		yf_marketing_save_items( 'popups', $items );
	}
	/* translators: %s: number of popups */
	yf_admin_flash( 'ok', sprintf( _n( '%s ready popup added. It is switched off until you switch it on.', '%s ready popups added. They are switched off until you switch them on.', $n, 'yalla-flora' ), yf_num( $n ) ) );
	wp_safe_redirect( yf_admin_url( 'popups' ) );
	exit;
}
add_action( 'admin_post_yf_mk_starters', 'yf_popup_starters_add' );
