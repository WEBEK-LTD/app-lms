<?php
/**
 * The ready designs. Each is written in English, French and Arabic, takes its
 * flowers from the shop, and is a starting point: everything in it can be
 * changed in the editor. The words promise nothing a shop may not do.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The same text in three languages.
 *
 * @param string $en English.
 * @param string $fr French.
 * @param string $ar Arabic.
 * @return array
 */
function yf_cmp_say( $en, $fr, $ar ) {
	return array(
		'en' => $en,
		'fr' => $fr,
		'ar' => $ar,
	);
}

/**
 * A row of one column.
 *
 * @param array   $row    Its ground and spacing.
 * @param array[] $blocks Blocks: type first, then its fields.
 * @return array
 */
function yf_cmp_line_of( array $row, array ...$blocks ) {
	return $row + array(
		'cols'  => array( 100 ),
		'cells' => array( array_map( 'yf_cmp_a_block', $blocks ) ),
	);
}

/**
 * A block written short: array( 'heading', 'text' => … ).
 *
 * @param array $b Block.
 * @return array
 */
function yf_cmp_a_block( array $b ) {
	$b['t'] = $b[0];
	unset( $b[0] );
	return $b;
}

/**
 * The ready designs.
 *
 * @return array<string,array> name, for (what it is good for), look, who (audience), make.
 */
function yf_cmp_starters() {
	return array(
		'season'   => array(
			'name' => __( 'New season', 'yalla-flora' ),
			'for'  => __( 'Open a season with its newest bouquets', 'yalla-flora' ),
			'look' => 'peony',
		),
		'offer'    => array(
			'name' => __( 'A gift with a code', 'yalla-flora' ),
			'for'  => __( 'A discount on a ticket people can use at once', 'yalla-flora' ),
			'look' => 'greenhouse',
		),
		'occasion' => array(
			'name' => __( 'The day is near', 'yalla-flora' ),
			'for'  => __( 'Valentine’s, Mother’s Day, Eid: one date, very large', 'yalla-flora' ),
			'look' => 'stage',
		),
		'lastcall' => array(
			'name' => __( 'Last call', 'yalla-flora' ),
			'for'  => __( 'A clock that really runs, down to the last order', 'yalla-flora' ),
			'look' => 'sky',
		),
		'best'     => array(
			'name' => __( 'Everyone’s favourites', 'yalla-flora' ),
			'for'  => __( 'Your best sellers, always up to date', 'yalla-flora' ),
			'look' => 'citrus',
		),
		'miss'     => array(
			'name' => __( 'We miss you', 'yalla-flora' ),
			'for'  => __( 'For those who have not ordered for a while', 'yalla-flora' ),
			'look' => 'ribbon',
			'who'  => array(
				'who'    => array( 'customers' ),
				'orders' => 'lapsed',
				'days'   => 90,
			),
		),
		'welcome'  => array(
			'name' => __( 'Welcome', 'yalla-flora' ),
			'for'  => __( 'A first hello to new members', 'yalla-flora' ),
			'look' => 'eucalyptus',
			'who'  => array( 'who' => array( 'signups' ) ),
		),
		'arrivals' => array(
			'name' => __( 'Just arrived', 'yalla-flora' ),
			'for'  => __( 'Three or six new bouquets on their plinths', 'yalla-flora' ),
			'look' => 'stage',
		),
		'words'    => array(
			'name' => __( 'In their words', 'yalla-flora' ),
			'for'  => __( 'A customer’s review tells it better', 'yalla-flora' ),
			'look' => 'atelier',
		),
		'app'      => array(
			'name' => __( 'The app', 'yalla-flora' ),
			'for'  => __( 'Bring people to your iPhone and Android app', 'yalla-flora' ),
			'look' => 'sky',
		),
		'letter'   => array(
			'name' => __( 'A letter', 'yalla-flora' ),
			'for'  => __( 'A few personal words, almost no pictures', 'yalla-flora' ),
			'look' => 'paper',
		),
		'story'    => array(
			'name' => __( 'A story', 'yalla-flora' ),
			'for'  => __( 'Pictures and text, like a page of a magazine', 'yalla-flora' ),
			'look' => 'ribbon',
		),
	);
}

/**
 * A ready design, clean and complete.
 *
 * @param string $id   Which.
 * @param string $look Look, '' for its own.
 * @return array|null
 */
function yf_cmp_starter( $id, $look = '' ) {
	$all = yf_cmp_starters();
	if ( ! isset( $all[ $id ] ) ) {
		return null;
	}
	$d          = call_user_func( 'yf_cmp_starter_' . $id );
	$d['look']  = '' !== $look ? $look : $all[ $id ]['look'];
	$d['langs'] = array_keys( yf_langs() );
	return yf_cmp_design_clean( $d );
}

/**
 * One of the shop's best flowers, so that no two designs open with the same.
 *
 * @param int $n Which.
 * @return int Product, 0 when the shop has none yet.
 */
function yf_cmp_starter_flower( $n ) {
	static $ids = null;
	if ( null === $ids ) {
		$ids = function_exists( 'yf_popup_best_flowers' ) ? array_values( yf_popup_best_flowers( 12 ) ) : array();
	}
	return $ids ? $ids[ $n % count( $ids ) ] : 0;
}

/* ------------------------------------------------------------- the designs */

function yf_cmp_starter_season() {
	return array(
		'subject' => yf_cmp_say( 'A new season has opened', 'Une nouvelle saison s’ouvre', 'موسم جديد يفتّح' ),
		'pre'     => yf_cmp_say( 'New colours, new shapes. See them first.', 'De nouvelles couleurs, de nouvelles formes. À voir en premier.', 'ألوان جديدة وأشكال جديدة، شاهدوها قبل الجميع.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'none', 'pt' => 34, 'pb' => 0 ), array( 'logo', 'w' => 104 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'none', 'pt' => 40, 'pb' => 0, 'px' => 20 ),
				array( 'heading', 'size' => 108, 'mb' => 18, 'text' => yf_cmp_say( 'A new season <em>opens</em>', 'La saison <em>s’ouvre</em>', 'موسم جديد <em>يفتّح</em>' ) ),
				array( 'text', 'size' => 19, 'color' => 'ink', 'text' => yf_cmp_say( 'New colours, new shapes, and that first scent when the box is opened.', 'De nouvelles couleurs, de nouvelles formes, et ce premier parfum quand on ouvre la boîte.', 'ألوان جديدة، أشكال جديدة، وتلك الرائحة الأولى حين تُفتح العلبة.' ) )
			),
			yf_cmp_line_of( array( 'bg' => 'none', 'pt' => 0, 'pb' => 0, 'px' => 0 ), array( 'scene', 'flower' => yf_cmp_starter_flower( 1 ), 'shape' => 'bloom', 'ratio' => '1:1', 'zoom' => 104 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'r' => 'all', 'pt' => 60, 'pb' => 60, 'px' => 36 ),
				array( 'heading', 'size' => 58, 'mb' => 30, 'text' => yf_cmp_say( 'Fresh on the <em>table</em>', 'Tout juste <em>composés</em>', 'وصلت <em>للتو</em>' ) ),
				array( 'products', 'src' => 'new', 'n' => 4, 'look' => 'pair', 'mb' => 34 ),
				array( 'button', 'size' => 'l', 'arrow' => true, 'text' => yf_cmp_say( 'See the whole season', 'Voir toute la saison', 'شاهدوا الموسم كاملاً' ) )
			),
			yf_cmp_line_of( array( 'bg' => 'none', 'pt' => 18, 'pb' => 0, 'px' => 0 ), array( 'petals', 'h' => 110, 'n' => 'l' ) ),
		),
	);
}

function yf_cmp_starter_offer() {
	return array(
		'subject' => yf_cmp_say( 'A little something for you', 'Un petit quelque chose pour vous', 'شيء صغير لأجلكم' ),
		'pre'     => yf_cmp_say( 'Your code is inside.', 'Votre code est à l’intérieur.', 'رمزكم في الداخل.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'tint', 'full' => true, 'pt' => 36, 'pb' => 0 ), array( 'logo', 'w' => 104 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'tint', 'full' => true, 'pt' => 38, 'pb' => 0, 'px' => 24 ),
				array( 'heading', 'size' => 96, 'mb' => 14, 'text' => yf_cmp_say( 'This one is on <em>us</em>', 'Celui-ci, c’est <em>pour vous</em>', 'هذه <em>منّا</em> لكم' ) ),
				array( 'text', 'size' => 19, 'color' => 'ink', 'text' => yf_cmp_say( '{hello} here is a small thank you. Use it on any bouquet you like.', '{hello} voici un petit merci. À utiliser sur le bouquet de votre choix.', '{hello} هذه هدية شكر صغيرة، استعملوها على الباقة التي تحبونها.' ) )
			),
			yf_cmp_line_of( array( 'bg' => 'tint', 'bg2' => 'paper', 'full' => true, 'pt' => 0, 'pb' => 0, 'px' => 0 ), array( 'scene', 'flower' => yf_cmp_starter_flower( 4 ), 'shape' => 'sun', 'ratio' => '4:3', 'zoom' => 100, 'c1' => 'accent' ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'full' => true, 'pt' => 20, 'pb' => 64, 'px' => 44 ),
				array(
					'coupon',
					'bg'     => 'soft',
					'label'  => yf_cmp_say( 'Yours until you use it', 'À vous, quand vous voulez', 'لكم، متى شئتم' ),
					'button' => yf_cmp_say( 'Use my code', 'Utiliser mon code', 'استعمال الرمز' ),
					'mb'     => 0,
				)
			),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'full' => true, 'pt' => 0, 'pb' => 60, 'px' => 44 ),
				array( 'heading', 'size' => 46, 'mb' => 26, 'text' => yf_cmp_say( 'Where to <em>begin</em>', 'Par où <em>commencer</em>', 'من أين <em>تبدؤون</em>' ) ),
				array( 'products', 'src' => 'best', 'n' => 3, 'look' => 'trio', 'mb' => 0 )
			),
		),
	);
}

function yf_cmp_starter_occasion() {
	$day = wp_date( 'Y-m-d', time() + 21 * DAY_IN_SECONDS );
	return array(
		'subject' => yf_cmp_say( 'The day is near', 'Le grand jour approche', 'اليوم المنتظر يقترب' ),
		'pre'     => yf_cmp_say( 'Choose now, and let it arrive on the day itself.', 'Choisissez maintenant, pour une arrivée le jour même.', 'اختاروا الآن، لتصل في اليوم نفسه.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'none', 'pt' => 34, 'pb' => 24 ), array( 'logo', 'w' => 104 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'r' => 'top', 'pt' => 50, 'pb' => 18 ),
				array( 'date', 'day' => $day, 'look' => 'big', 'mb' => 6 )
			),
			yf_cmp_line_of( array( 'bg' => 'paper', 'bg2' => 'soft', 'pt' => 0, 'pb' => 0, 'px' => 0 ), array( 'scene', 'flower' => yf_cmp_starter_flower( 0 ), 'shape' => 'halo', 'ratio' => '4:3', 'zoom' => 100 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'soft', 'pt' => 26, 'pb' => 60 ),
				array( 'heading', 'size' => 60, 'mb' => 14, 'text' => yf_cmp_say( 'Say it with something <em>alive</em>', 'Dites-le avec du <em>vivant</em>', 'قولوها بشيء <em>حيّ</em>' ) ),
				array( 'text', 'size' => 18, 'mb' => 28, 'text' => yf_cmp_say( 'Choose the bouquet, write the card, pick the day. The rest is our work.', 'Choisissez le bouquet, écrivez la carte, prenez le jour. Le reste est notre travail.', 'اختاروا الباقة، اكتبوا البطاقة، وحدّدوا اليوم، والباقي علينا.' ) ),
				array( 'button', 'size' => 'l', 'text' => yf_cmp_say( 'Choose the bouquet', 'Choisir le bouquet', 'اختيار الباقة' ) )
			),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'r' => 'bottom', 'pt' => 56, 'pb' => 56, 'px' => 36 ),
				array( 'products', 'src' => 'best', 'n' => 4, 'look' => 'pair', 'mb' => 0 )
			),
		),
	);
}

function yf_cmp_starter_lastcall() {
	$till = wp_date( 'Y-m-d', time() + 3 * DAY_IN_SECONDS ) . 'T18:00';
	return array(
		'subject' => yf_cmp_say( 'Last call for flowers', 'Dernier appel pour les fleurs', 'النداء الأخير للورد' ),
		'pre'     => yf_cmp_say( 'The clock inside is running.', 'L’horloge tourne à l’intérieur.', 'الساعة تدور في الداخل.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'none', 'pt' => 34, 'pb' => 24 ), array( 'logo', 'w' => 104 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'r' => 'top', 'pt' => 56, 'pb' => 10, 'px' => 36 ),
				array( 'heading', 'size' => 88, 'mb' => 34, 'text' => yf_cmp_say( 'There is still <em>time</em>', 'Il est encore <em>temps</em>', 'ما زال هناك <em>وقت</em>' ) ),
				array( 'count', 'until' => $till, 'text' => array(), 'mb' => 30 ),
				array( 'text', 'size' => 18, 'mb' => 28, 'text' => yf_cmp_say( 'When the clock stops, orders for this date close.', 'Quand l’horloge s’arrête, les commandes pour cette date sont closes.', 'حين تتوقف الساعة، يُغلق باب الطلب لهذا الموعد.' ) ),
				array( 'button', 'size' => 'l', 'text' => yf_cmp_say( 'Order in time', 'Commander à temps', 'الطلب في الوقت' ) )
			),
			yf_cmp_line_of( array( 'bg' => 'paper', 'bg2' => 'tint', 'r' => 'bottom', 'pt' => 0, 'pb' => 0, 'px' => 0 ), array( 'scene', 'flower' => yf_cmp_starter_flower( 3 ), 'shape' => 'orbit', 'ratio' => '4:3', 'zoom' => 100 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'none', 'pt' => 48, 'pb' => 8, 'px' => 24 ),
				array( 'heading', 'size' => 40, 'mb' => 26, 'text' => yf_cmp_say( 'Quick to choose', 'Vite choisis', 'سريعة الاختيار' ) ),
				array( 'products', 'src' => 'best', 'n' => 3, 'look' => 'trio', 'mb' => 0 )
			),
		),
	);
}

function yf_cmp_starter_best() {
	return array(
		'subject' => yf_cmp_say( 'The bouquets everyone sends', 'Les bouquets que tout le monde offre', 'الباقات التي يرسلها الجميع' ),
		'pre'     => yf_cmp_say( 'This week’s favourites, in order.', 'Les préférés de la semaine, dans l’ordre.', 'المفضّلة هذا الأسبوع، بالترتيب.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'accent', 'full' => true, 'pt' => 34, 'pb' => 0 ), array( 'logo', 'w' => 104 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'accent', 'full' => true, 'pt' => 40, 'pb' => 0, 'px' => 20 ),
				array( 'heading', 'size' => 104, 'mb' => 0, 'text' => yf_cmp_say( 'The ones <em>everyone</em> sends', 'Ceux que <em>tout le monde</em> offre', 'التي يرسلها <em>الجميع</em>' ) )
			),
			yf_cmp_line_of( array( 'bg' => 'accent', 'full' => true, 'pt' => 0, 'pb' => 0, 'px' => 0 ), array( 'scene', 'flower' => yf_cmp_starter_flower( 5 ), 'shape' => 'steps', 'ratio' => '4:3', 'zoom' => 104, 'c1' => 'accent' ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'full' => true, 'pt' => 60, 'pb' => 30, 'px' => 40 ),
				array( 'products', 'src' => 'best', 'n' => 5, 'look' => 'rows', 'button' => yf_cmp_say( 'Send this one', 'Offrir celui-ci', 'إرسال هذه' ), 'mb' => 40 ),
				array( 'button', 'kind' => 'outline', 'text' => yf_cmp_say( 'See them all', 'Tout voir', 'مشاهدة الكل' ) )
			),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'full' => true, 'pt' => 40, 'pb' => 64, 'px' => 60 ),
				array( 'review', 'size' => 26, 'mb' => 0 )
			),
		),
	);
}

function yf_cmp_starter_miss() {
	return array(
		'subject' => yf_cmp_say( '{first_name|Hello}, it has been a while', '{first_name|Bonjour}, cela fait un moment', '{first_name|مرحباً}، مضى وقت طويل' ),
		'pre'     => yf_cmp_say( 'The flowers asked about you.', 'Les fleurs ont demandé de vos nouvelles.', 'الورد يسأل عنكم.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'none', 'pt' => 34, 'pb' => 24 ), array( 'logo', 'w' => 104 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'r' => 'top', 'pt' => 56, 'pb' => 0, 'px' => 30 ),
				array( 'heading', 'size' => 100, 'mb' => 0, 'text' => yf_cmp_say( 'It has been <em>a while</em>', 'Cela fait <em>un moment</em>', 'مضى <em>وقت طويل</em>' ) )
			),
			yf_cmp_line_of( array( 'bg' => 'paper', 'bg2' => 'tint', 'pt' => 0, 'pb' => 0, 'px' => 0 ), array( 'scene', 'flower' => yf_cmp_starter_flower( 2 ), 'shape' => 'ribbon', 'ratio' => '4:3', 'zoom' => 96 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'tint', 'r' => 'bottom', 'pt' => 10, 'pb' => 56, 'px' => 44 ),
				array(
					'card',
					'size' => 25,
					'text' => yf_cmp_say( '{hello}<br><br>Someone you love would be happy to hear a knock at the door this week. Shall we go together?', '{hello}<br><br>Quelqu’un que vous aimez serait heureux qu’on frappe à sa porte cette semaine. On y va ensemble ?', '{hello}<br><br>هناك من يسعده أن يُطرق بابه هذا الأسبوع. هل نذهب معاً؟' ),
					'sign' => yf_cmp_say( 'The shop', 'La boutique', 'المتجر' ),
					'mb'   => 32,
				),
				array( 'button', 'size' => 'l', 'text' => yf_cmp_say( 'Send a bouquet', 'Offrir un bouquet', 'إرسال باقة' ) )
			),
			yf_cmp_line_of(
				array( 'bg' => 'none', 'pt' => 52, 'pb' => 6, 'px' => 24 ),
				array( 'heading', 'size' => 44, 'mb' => 28, 'text' => yf_cmp_say( 'New since your <em>last visit</em>', 'Nouveau depuis votre <em>dernière visite</em>', 'جديد منذ <em>زيارتكم الأخيرة</em>' ) ),
				array( 'products', 'src' => 'new', 'n' => 2, 'look' => 'pair', 'mb' => 0 )
			),
		),
	);
}

function yf_cmp_starter_welcome() {
	$small = function ( $h, $t ) {
		return array(
			yf_cmp_a_block( array( 'heading', 'size' => 28, 'mb' => 6, 'text' => $h ) ),
			yf_cmp_a_block( array( 'text', 'size' => 15, 'mb' => 0, 'text' => $t ) ),
		);
	};
	return array(
		'subject' => yf_cmp_say( 'Welcome among the flowers', 'Bienvenue parmi les fleurs', 'أهلاً بكم بين الزهور' ),
		'pre'     => yf_cmp_say( 'What to expect from our letters.', 'Ce que nos lettres vous réservent.', 'ما الذي ستحمله رسائلنا إليكم.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'none', 'pt' => 34, 'pb' => 24 ), array( 'logo', 'w' => 104 ) ),
			yf_cmp_line_of( array( 'bg' => 'paper', 'r' => 'top', 'pt' => 0, 'pb' => 0, 'px' => 0 ), array( 'scene', 'flower' => yf_cmp_starter_flower( 7 ), 'shape' => 'orbit', 'ratio' => '1:1', 'zoom' => 96 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'pt' => 6, 'pb' => 52, 'px' => 40 ),
				array( 'heading', 'size' => 84, 'mb' => 18, 'text' => yf_cmp_say( 'Welcome among the <em>flowers</em>', 'Bienvenue parmi les <em>fleurs</em>', 'أهلاً بكم بين <em>الزهور</em>' ) ),
				array( 'text', 'size' => 19, 'mb' => 30, 'text' => yf_cmp_say( '{hello} we are glad you are here. We write when there is something worth opening, and never more.', '{hello} nous sommes heureux de vous compter parmi nous. Nous écrivons quand cela vaut la peine d’ouvrir, jamais plus.', '{hello} يسعدنا أنكم هنا. نكتب إليكم حين يكون هناك ما يستحق أن يُفتح، لا أكثر.' ) ),
				array( 'button', 'size' => 'l', 'text' => yf_cmp_say( 'Walk into the shop', 'Entrer dans la boutique', 'الدخول إلى المتجر' ) )
			),
			array(
				'bg'    => 'soft',
				'r'     => 'bottom',
				'pt'    => 46,
				'pb'    => 48,
				'px'    => 40,
				'gap'   => 26,
				'align' => 'start',
				'cols'  => array( 34, 33, 33 ),
				'cells' => array(
					$small( yf_cmp_say( 'First to see', 'Les premiers', 'قبل الجميع' ), yf_cmp_say( 'New bouquets reach you before anyone else.', 'Les nouveaux bouquets vous arrivent en premier.', 'الباقات الجديدة تصلكم أولاً.' ) ),
					$small( yf_cmp_say( 'Dates in mind', 'Les dates', 'المواعيد' ), yf_cmp_say( 'A word before the days that matter.', 'Un mot avant les jours qui comptent.', 'كلمة قبل الأيام المهمة.' ) ),
					$small( yf_cmp_say( 'Only for you', 'Rien que pour vous', 'لكم وحدكم' ), yf_cmp_say( 'From time to time, a small surprise.', 'De temps en temps, une petite surprise.', 'من حين لآخر، مفاجأة صغيرة.' ) ),
				),
			),
		),
	);
}

function yf_cmp_starter_arrivals() {
	return array(
		'subject' => yf_cmp_say( 'Just arrived', 'Tout juste arrivés', 'وصلت للتو' ),
		'pre'     => yf_cmp_say( 'New bouquets, fresh from the table.', 'De nouveaux bouquets, à peine composés.', 'باقات جديدة، خرجت للتو من أيدينا.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'paper', 'full' => true, 'pt' => 34, 'pb' => 0 ), array( 'logo', 'w' => 104 ) ),
			yf_cmp_line_of( array( 'bg' => 'paper', 'full' => true, 'pt' => 0, 'pb' => 0, 'px' => 0 ), array( 'scene', 'flower' => yf_cmp_starter_flower( 6 ), 'shape' => 'steps', 'ratio' => '1:1', 'zoom' => 100 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'full' => true, 'pt' => 26, 'pb' => 50, 'px' => 30 ),
				array( 'heading', 'size' => 100, 'mb' => 16, 'text' => yf_cmp_say( 'Just <em>arrived</em>', 'Tout juste <em>arrivés</em>', 'وصلت <em>للتو</em>' ) ),
				array( 'text', 'size' => 19, 'mb' => 28, 'text' => yf_cmp_say( 'Nobody has sent these yet. Be the first.', 'Personne ne les a encore offerts. Soyez les premiers.', 'لم يرسلها أحد بعد. كونوا أول من يفعل.' ) ),
				array( 'button', 'size' => 'l', 'arrow' => true, 'text' => yf_cmp_say( 'Discover them', 'Les découvrir', 'اكتشفوها' ) )
			),
			yf_cmp_line_of(
				array( 'bg' => 'soft', 'full' => true, 'pt' => 54, 'pb' => 54, 'px' => 24 ),
				array( 'products', 'src' => 'new', 'n' => 6, 'look' => 'trio', 'mb' => 0 )
			),
		),
	);
}

function yf_cmp_starter_words() {
	return array(
		'subject' => yf_cmp_say( 'They say it better than we do', 'Ils le disent mieux que nous', 'يقولونها أفضل منا' ),
		'pre'     => yf_cmp_say( 'A few words from someone who received flowers.', 'Quelques mots de quelqu’un qui a reçu des fleurs.', 'كلمات ممن وصلته الزهور.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'none', 'pt' => 34, 'pb' => 24 ), array( 'logo', 'w' => 104 ) ),
			yf_cmp_line_of( array( 'bg' => 'tint', 'r' => 'top', 'pt' => 56, 'pb' => 10, 'px' => 40 ), array( 'review', 'size' => 44, 'mb' => 0 ) ),
			yf_cmp_line_of( array( 'bg' => 'tint', 'bg2' => 'paper', 'pt' => 0, 'pb' => 0, 'px' => 0 ), array( 'scene', 'flower' => yf_cmp_starter_flower( 3 ), 'shape' => 'halo', 'ratio' => '4:3', 'zoom' => 100, 'c1' => 'tint' ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'r' => 'bottom', 'pt' => 30, 'pb' => 60, 'px' => 40 ),
				array( 'heading', 'size' => 60, 'mb' => 16, 'text' => yf_cmp_say( 'Your turn to make someone’s <em>day</em>', 'À vous de faire <em>plaisir</em>', 'دوركم لتُسعدوا <em>أحداً</em>' ) ),
				array( 'text', 'size' => 18, 'mb' => 28, 'text' => yf_cmp_say( 'It takes a minute to choose, and they will talk about it for days.', 'Une minute pour choisir, et on en parlera des jours.', 'دقيقة للاختيار، وأيام من الحديث عنها.' ) ),
				array( 'button', 'size' => 'l', 'text' => yf_cmp_say( 'Choose a bouquet', 'Choisir un bouquet', 'اختيار باقة' ) )
			),
		),
	);
}

function yf_cmp_starter_app() {
	return array(
		'subject' => yf_cmp_say( 'The shop in your pocket', 'La boutique dans votre poche', 'المتجر في جيبكم' ),
		'pre'     => yf_cmp_say( 'Our app is ready for your phone.', 'Notre application est prête pour votre téléphone.', 'تطبيقنا جاهز لهاتفكم.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'none', 'pt' => 34, 'pb' => 24 ), array( 'logo', 'w' => 104 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'r' => 'top', 'pt' => 56, 'pb' => 0, 'px' => 30 ),
				array( 'heading', 'size' => 100, 'mb' => 16, 'text' => yf_cmp_say( 'Flowers, in your <em>pocket</em>', 'Des fleurs dans <em>la poche</em>', 'الورد في <em>جيبكم</em>' ) ),
				array( 'text', 'size' => 19, 'mb' => 30, 'text' => yf_cmp_say( 'The same bouquets, a tap away.', 'Les mêmes bouquets, à portée de doigt.', 'الباقات نفسها، بلمسة واحدة.' ) ),
				array( 'app', 'qr' => true, 'mb' => 0 )
			),
			yf_cmp_line_of( array( 'bg' => 'paper', 'bg2' => 'soft', 'r' => 'bottom', 'pt' => 10, 'pb' => 0, 'px' => 0 ), array( 'scene', 'flower' => yf_cmp_starter_flower( 5 ), 'shape' => 'halo', 'ratio' => '1:1', 'zoom' => 104, 'c1' => '#a9c5ff' ) ),
		),
	);
}

function yf_cmp_starter_letter() {
	return array(
		'subject' => yf_cmp_say( 'A few words, just for you', 'Quelques mots, rien que pour vous', 'بضع كلمات، لكم وحدكم' ),
		'pre'     => yf_cmp_say( 'No offer today. Only a thank you.', 'Pas d’offre aujourd’hui. Juste un merci.', 'لا عروض اليوم، شكرٌ فقط.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'paper', 'pt' => 48, 'pb' => 0, 'px' => 0 ), array( 'petals', 'h' => 120, 'n' => 'm' ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'pt' => 30, 'pb' => 56, 'px' => 76, 'align' => 'start' ),
				array( 'heading', 'size' => 62, 'mb' => 26, 'text' => yf_cmp_say( 'Thank <em>you</em>', '<em>Merci</em>', '<em>شكراً</em> لكم' ) ),
				array( 'text', 'size' => 19, 'mb' => 26, 'color' => 'ink', 'text' => yf_cmp_say( '{hello}<br><br>We tie bouquets every morning without knowing the faces that will open the door. You send us their names, and a few words for the card.<br><br>We wanted to write a card of our own, for once. This one is for you.', '{hello}<br><br>Chaque matin, nous nouons des bouquets sans connaître les visages qui ouvriront la porte. Vous nous confiez leurs prénoms, et quelques mots pour la carte.<br><br>Pour une fois, nous voulions écrire la nôtre. Celle-ci est pour vous.', '{hello}<br><br>كل صباح نربط باقات من غير أن نعرف الوجوه التي ستفتح لها الباب. أنتم ترسلون إلينا الأسماء، وبضع كلمات للبطاقة.<br><br>أردنا هذه المرة أن نكتب بطاقة منّا نحن. هذه لكم.' ) ),
				array( 'line', 'kind' => 'short', 'mb' => 20 ),
				array( 'text', 'size' => 16, 'mb' => 0, 'text' => yf_cmp_say( 'Everyone at the shop', 'Toute la boutique', 'كل من في المتجر' ) )
			),
		),
	);
}

function yf_cmp_starter_story() {
	return array(
		'subject' => yf_cmp_say( 'From the stem to the ribbon', 'De la tige au ruban', 'من الساق إلى الشريط' ),
		'pre'     => yf_cmp_say( 'A morning at the shop, told slowly.', 'Une matinée à la boutique, racontée lentement.', 'صباح في المتجر، نحكيه على مهل.' ),
		'rows'    => array(
			yf_cmp_line_of( array( 'bg' => 'none', 'pt' => 34, 'pb' => 24 ), array( 'logo', 'w' => 104 ) ),
			yf_cmp_line_of( array( 'bg' => 'paper', 'r' => 'top', 'pt' => 0, 'pb' => 0, 'px' => 0 ), array( 'scene', 'flower' => yf_cmp_starter_flower( 0 ), 'shape' => 'ribbon', 'ratio' => '4:5', 'zoom' => 112, 'mb' => 0 ) ),
			yf_cmp_line_of(
				array( 'bg' => 'paper', 'pt' => 50, 'pb' => 20, 'align' => 'start' ),
				array( 'heading', 'size' => 92, 'mb' => 22, 'text' => yf_cmp_say( 'From the stem to the <em>ribbon</em>', 'De la tige au <em>ruban</em>', 'من الساق إلى <em>الشريط</em>' ) ),
				array( 'text', 'size' => 20, 'mb' => 0, 'color' => 'ink', 'text' => yf_cmp_say( 'It begins before the street wakes up: buckets, cold water, and the first stems on the table.', 'Tout commence avant que la rue ne s’éveille : des seaux, de l’eau fraîche, et les premières tiges sur la table.', 'يبدأ الأمر قبل أن يستيقظ الشارع: دلاء وماء بارد، وأول السيقان على الطاولة.' ) )
			),
			array(
				'bg'    => 'paper',
				'pt'    => 34,
				'pb'    => 20,
				'gap'   => 28,
				'va'    => 'middle',
				'align' => 'start',
				'cols'  => array( 40, 60 ),
				'cells' => array(
					array( yf_cmp_a_block( array( 'scene', 'flower' => yf_cmp_starter_flower( 6 ), 'shape' => 'sun', 'ratio' => '4:5', 'zoom' => 108, 'r' => true, 'mb' => 0 ) ) ),
					array(
						yf_cmp_a_block( array( 'heading', 'size' => 40, 'mb' => 10, 'text' => yf_cmp_say( 'Choosing', 'Choisir', 'الاختيار' ) ) ),
						yf_cmp_a_block( array( 'text', 'size' => 16, 'mb' => 0, 'text' => yf_cmp_say( 'We turn each flower in the light, and keep the ones with something to say.', 'Nous tournons chaque fleur dans la lumière, et gardons celles qui ont quelque chose à dire.', 'ندير كل زهرة في الضوء، ونُبقي التي عندها ما تقوله.' ) ) ),
					),
				),
			),
			array(
				'bg'    => 'paper',
				'pt'    => 20,
				'pb'    => 44,
				'gap'   => 28,
				'flip'  => true,
				'va'    => 'middle',
				'align' => 'start',
				'cols'  => array( 60, 40 ),
				'cells' => array(
					array(
						yf_cmp_a_block( array( 'heading', 'size' => 40, 'mb' => 10, 'text' => yf_cmp_say( 'Tying', 'Nouer', 'الربط' ) ) ),
						yf_cmp_a_block( array( 'text', 'size' => 16, 'mb' => 0, 'text' => yf_cmp_say( 'Then paper, ribbon, one last look, and your words on the card.', 'Puis le papier, le ruban, un dernier regard, et vos mots sur la carte.', 'ثم الورق والشريط ونظرة أخيرة، وكلماتكم على البطاقة.' ) ) ),
					),
					array( yf_cmp_a_block( array( 'scene', 'flower' => yf_cmp_starter_flower( 1 ), 'shape' => 'steps', 'ratio' => '4:5', 'zoom' => 96, 'r' => true, 'c1' => 'accent', 'mb' => 0 ) ) ),
				),
			),
			yf_cmp_line_of(
				array( 'bg' => 'tint', 'r' => 'bottom', 'pt' => 48, 'pb' => 50 ),
				array( 'heading', 'size' => 56, 'mb' => 24, 'text' => yf_cmp_say( 'The next one could be <em>yours</em>', 'Le prochain peut être <em>le vôtre</em>', 'التالية قد تكون <em>لكم</em>' ) ),
				array( 'button', 'size' => 'l', 'text' => yf_cmp_say( 'Choose a bouquet', 'Choisir un bouquet', 'اختيار باقة' ) )
			),
		),
	);
}
