<?php
/**
 * The email studio: what its scripts start with. The email or design being
 * made, the blocks with the names of their settings, what a new block begins
 * with, the shop's coming days, and every word of its screens.
 *
 * The page itself: assets/js/mail-editor.js (the canvas), mail-panels.js (the
 * panels) and mail-steps.js (people, sending, previews).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * What the address asks for: an email (id) or one of the shop's designs (design).
 *
 * @return array|null kind, id, name, stamp, design, and for an email status, audience, send_at, repeats, started_at.
 */
function yf_cmp_studio_item() {
	static $item = false;
	if ( false !== $item ) {
		return $item;
	}
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read only.
	$own  = isset( $_GET['design'] ) ? absint( $_GET['design'] ) : 0;
	$id   = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0;
	// phpcs:enable
	$item = null;
	if ( $own ) {
		$d    = yf_cmp_design_get( $own );
		$item = $d ? array(
			'kind'   => 'design',
			'id'     => $d['id'],
			'name'   => $d['name'],
			'stamp'  => $d['updated_at'],
			'design' => yf_cmp_design_clean( $d['design'] ),
		) : null;
	} elseif ( $id ) {
		$c    = yf_cmp_get( $id );
		$item = $c ? array(
			'kind'       => 'email',
			'id'         => $c['id'],
			'name'       => $c['name'],
			'stamp'      => $c['updated_at'],
			'design'     => yf_cmp_design_clean( $c['design'] ),
			'status'     => $c['status'],
			'audience'   => yf_cmp_audience( $c['audience'] ),
			'send_at'    => (string) $c['send_at'],
			'repeats'    => $c['repeats'],
			'started_at' => $c['started_at'],
		) : null;
	}
	return $item;
}

/**
 * The names of the settings: block.field (or row.field), or .field for all blocks.
 *
 * label, hint, unit, empty (what stands in an empty box), of (value => label, or label and icon).
 *
 * @return array<string,array>
 */
function yf_cmp_studio_labels() {
	$start = is_rtl() ? 'align-right' : 'align-left';
	$end   = is_rtl() ? 'align-left' : 'align-right';
	$side  = array(
		'start'  => array( __( 'Where a line begins', 'yalla-flora' ), $start ),
		'center' => array( __( 'In the middle', 'yalla-flora' ), 'align-center' ),
		'end'    => array( __( 'Where a line ends', 'yalla-flora' ), $end ),
	);
	$ratio = array(
		''     => __( 'As it is', 'yalla-flora' ),
		'1:1'  => __( 'Square', 'yalla-flora' ),
		'4:5'  => __( 'Tall', 'yalla-flora' ),
		'3:4'  => __( 'Taller', 'yalla-flora' ),
		'4:3'  => __( 'Wide', 'yalla-flora' ),
		'3:2'  => __( 'Wider', 'yalla-flora' ),
		'16:9' => __( 'Very wide', 'yalla-flora' ),
	);
	$leads = __( 'Where it leads', 'yalla-flora' );
	$size  = __( 'Size', 'yalla-flora' );
	$color = __( 'Colour', 'yalla-flora' );
	$out   = array(
		'.align'          => array(
			'label' => __( 'Side', 'yalla-flora' ),
			'of'    => array( '' => array( __( 'Like its row', 'yalla-flora' ), 'sections' ) ) + $side,
		),
		'.mb'             => array(
			'label' => __( 'Space under it', 'yalla-flora' ),
			'unit'  => 'px',
		),
		'.size'           => array(
			'label' => $size,
			'unit'  => 'px',
		),
		'.color'          => array( 'label' => $color ),
		'.url'            => array(
			'label' => $leads,
			'empty' => __( 'Nowhere', 'yalla-flora' ),
		),

		'logo.w'          => array(
			'label' => __( 'Width', 'yalla-flora' ),
			'unit'  => 'px',
		),
		'heading.text'    => array( 'label' => __( 'Words', 'yalla-flora' ) ),
		'heading.up'      => array(
			'label' => __( 'Capital letters', 'yalla-flora' ),
			'hint'  => __( 'Arabic has none and stays as it is.', 'yalla-flora' ),
		),
		'text.text'       => array( 'label' => __( 'Words', 'yalla-flora' ) ),

		'button.text'     => array( 'label' => __( 'What it says', 'yalla-flora' ) ),
		'button.url'      => array(
			'label' => $leads,
			'empty' => __( 'Your shop', 'yalla-flora' ),
		),
		'button.kind'     => array(
			'label' => __( 'Look', 'yalla-flora' ),
			'of'    => array(
				'solid'   => __( 'Filled', 'yalla-flora' ),
				'outline' => __( 'Outlined', 'yalla-flora' ),
				'link'    => __( 'Underlined', 'yalla-flora' ),
			),
		),
		'button.size'     => array(
			'label' => $size,
			'of'    => array(
				's' => __( 'Small', 'yalla-flora' ),
				'm' => __( 'Medium', 'yalla-flora' ),
				'l' => _x( 'Large', 'a button', 'yalla-flora' ),
			),
		),
		'button.wide'     => array( 'label' => __( 'From side to side', 'yalla-flora' ) ),
		'button.arrow'    => array( 'label' => __( 'With an arrow', 'yalla-flora' ) ),

		'scene.flower'    => array( 'label' => __( 'The flowers', 'yalla-flora' ) ),
		'scene.shape'     => array(
			'label' => __( 'The stage', 'yalla-flora' ),
			'of'    => array(
				'halo'   => __( 'Halo', 'yalla-flora' ),
				'sun'    => _x( 'Sun', 'a shape', 'yalla-flora' ),
				'bloom'  => __( 'Bloom', 'yalla-flora' ),
				'ribbon' => __( 'Ribbon', 'yalla-flora' ),
				'steps'  => _x( 'Steps', 'a shape', 'yalla-flora' ),
				'orbit'  => __( 'Orbit', 'yalla-flora' ),
			),
		),
		'scene.ratio'     => array(
			'label' => __( 'Format', 'yalla-flora' ),
			'of'    => $ratio,
		),
		'scene.zoom'      => array(
			'label' => __( 'Size of the flowers', 'yalla-flora' ),
			'unit'  => '%',
		),
		'scene.side'      => array(
			'label' => __( 'Where they stand', 'yalla-flora' ),
			'of'    => $side,
		),
		'scene.c1'        => array( 'label' => __( 'Colour of the stage', 'yalla-flora' ) ),
		'scene.c2'        => array( 'label' => __( 'Colour of the petals', 'yalla-flora' ) ),
		'scene.url'       => array(
			'label' => $leads,
			'empty' => __( 'The page of this bouquet', 'yalla-flora' ),
		),
		'scene.r'         => array( 'label' => __( 'Rounded corners', 'yalla-flora' ) ),

		'image.img'       => array( 'label' => __( 'Picture', 'yalla-flora' ) ),
		'image.alt'       => array(
			'label' => __( 'What it shows', 'yalla-flora' ),
			'hint'  => __( 'Read aloud to people who cannot see it, and shown where a mailbox hides pictures.', 'yalla-flora' ),
		),
		'image.ratio'     => array(
			'label' => __( 'Format', 'yalla-flora' ),
			'of'    => $ratio,
		),
		'image.w'         => array(
			'label' => __( 'Width', 'yalla-flora' ),
			'unit'  => '%',
		),
		'image.r'         => array(
			'label' => __( 'Corners', 'yalla-flora' ),
			'of'    => array(
				'none'  => __( 'Square', 'yalla-flora' ),
				'look'  => __( 'Like the look', 'yalla-flora' ),
				'round' => __( 'Round', 'yalla-flora' ),
			),
		),

		'petals.h'        => array(
			'label' => __( 'Height', 'yalla-flora' ),
			'unit'  => 'px',
		),
		'petals.n'        => array(
			'label' => __( 'How many', 'yalla-flora' ),
			'of'    => array(
				's' => __( 'A few', 'yalla-flora' ),
				'm' => __( 'Some', 'yalla-flora' ),
				'l' => __( 'Many', 'yalla-flora' ),
			),
		),

		'products.src'    => array(
			'label' => __( 'Which ones', 'yalla-flora' ),
			'of'    => array(
				'best' => __( 'Best sellers', 'yalla-flora' ),
				'new'  => __( 'Newest', 'yalla-flora' ),
				'sale' => __( 'On sale', 'yalla-flora' ),
				'cat'  => __( 'One category', 'yalla-flora' ),
				'pick' => __( 'I choose', 'yalla-flora' ),
			),
			'hint'  => __( 'They are looked up when the email leaves, so names and prices are always right.', 'yalla-flora' ),
		),
		'products.cat'    => array( 'label' => __( 'Category', 'yalla-flora' ) ),
		'products.ids'    => array( 'label' => __( 'Your choice', 'yalla-flora' ) ),
		'products.n'      => array( 'label' => __( 'How many', 'yalla-flora' ) ),
		'products.look'   => array(
			'label' => __( 'Arrangement', 'yalla-flora' ),
			'of'    => array(
				'pair' => __( 'Two by two', 'yalla-flora' ),
				'trio' => __( 'Three by three', 'yalla-flora' ),
				'rows' => __( 'Side to side', 'yalla-flora' ),
				'one'  => __( 'One, very large', 'yalla-flora' ),
			),
		),
		'products.pic'    => array(
			'label' => __( 'Pictures', 'yalla-flora' ),
			'of'    => array(
				'stage' => __( 'Cut out, on a stage', 'yalla-flora' ),
				'photo' => __( 'The photo', 'yalla-flora' ),
			),
		),
		'products.price'  => array( 'label' => __( 'Show prices', 'yalla-flora' ) ),
		'products.button' => array(
			'label' => __( 'Button under each', 'yalla-flora' ),
			'empty' => __( 'No button', 'yalla-flora' ),
		),

		'coupon.code'     => array( 'label' => __( 'Coupon', 'yalla-flora' ) ),
		'coupon.label'    => array( 'label' => __( 'Above the discount', 'yalla-flora' ) ),
		'coupon.text'     => array( 'label' => __( 'Under the discount', 'yalla-flora' ) ),
		'coupon.button'   => array(
			'label' => __( 'Button', 'yalla-flora' ),
			'empty' => __( 'No button', 'yalla-flora' ),
			'hint'  => __( 'One tap, and the code is already in their basket.', 'yalla-flora' ),
		),
		'coupon.until'    => array( 'label' => __( 'Say its last day', 'yalla-flora' ) ),
		'coupon.bg'       => array( 'label' => __( 'Colour of the ticket', 'yalla-flora' ) ),

		'count.until'     => array(
			'label' => __( 'It runs until', 'yalla-flora' ),
			'hint'  => __( 'The clock is drawn at the moment the email is opened, so it is right each time.', 'yalla-flora' ),
		),
		'count.text'      => array( 'label' => __( 'Above the clock', 'yalla-flora' ) ),
		'count.color'     => array( 'label' => __( 'Colour of the numbers', 'yalla-flora' ) ),

		'date.day'        => array( 'label' => __( 'Day', 'yalla-flora' ) ),
		'date.text'       => array( 'label' => __( 'Words beside it', 'yalla-flora' ) ),
		'date.look'       => array(
			'label' => __( 'Arrangement', 'yalla-flora' ),
			'of'    => array(
				'big'  => __( 'Very large', 'yalla-flora' ),
				'side' => __( 'Beside the words', 'yalla-flora' ),
			),
		),
		'date.color'      => array( 'label' => __( 'Colour of the number', 'yalla-flora' ) ),

		'card.text'       => array( 'label' => __( 'Message', 'yalla-flora' ) ),
		'card.sign'       => array( 'label' => __( 'Signed', 'yalla-flora' ) ),
		'card.bg'         => array( 'label' => __( 'Colour of the card', 'yalla-flora' ) ),

		'review.rv'       => array( 'label' => __( 'Review', 'yalla-flora' ) ),

		'app.qr'          => array(
			'label' => __( 'QR code', 'yalla-flora' ),
			'hint'  => __( 'Whoever reads on a computer points their phone at it. Phones do not show it.', 'yalla-flora' ),
		),

		'line.kind'       => array(
			'label' => __( 'Look', 'yalla-flora' ),
			'of'    => array(
				'hair'  => __( 'Fine', 'yalla-flora' ),
				'bold'  => _x( 'Bold', 'a line', 'yalla-flora' ),
				'dots'  => __( 'Three dots', 'yalla-flora' ),
				'short' => __( 'Short', 'yalla-flora' ),
			),
		),
		'space.h'         => array(
			'label' => __( 'Height', 'yalla-flora' ),
			'unit'  => 'px',
		),
		'html.html'       => array(
			'label' => __( 'HTML', 'yalla-flora' ),
			'hint'  => __( 'Scripts, forms and styles from elsewhere are taken out: mailboxes refuse them.', 'yalla-flora' ),
		),

		'row.bg'          => array( 'label' => $color ),
		'row.bg2'         => array(
			'label' => __( 'Melts into', 'yalla-flora' ),
			'hint'  => __( 'Outlook shows the first colour alone.', 'yalla-flora' ),
		),
		'row.img'         => array(
			'label' => __( 'Picture behind it', 'yalla-flora' ),
			'hint'  => __( 'Outlook shows the colour instead: choose one the words can be read on.', 'yalla-flora' ),
		),
		'row.full'        => array(
			'label' => __( 'From edge to edge', 'yalla-flora' ),
			'hint'  => __( 'The colour fills the whole width of the screen.', 'yalla-flora' ),
		),
		'row.r'           => array(
			'label' => __( 'Rounded corners', 'yalla-flora' ),
			'of'    => array(
				''       => __( 'None', 'yalla-flora' ),
				'top'    => __( 'Above', 'yalla-flora' ),
				'bottom' => __( 'Below', 'yalla-flora' ),
				'all'    => __( 'All', 'yalla-flora' ),
			),
		),
		'row.pt'          => array(
			'label' => __( 'Above', 'yalla-flora' ),
			'unit'  => 'px',
		),
		'row.pb'          => array(
			'label' => __( 'Below', 'yalla-flora' ),
			'unit'  => 'px',
		),
		'row.px'          => array(
			'label' => __( 'At the sides', 'yalla-flora' ),
			'unit'  => 'px',
		),
		'row.gap'         => array(
			'label' => __( 'Between the columns', 'yalla-flora' ),
			'unit'  => 'px',
		),
		'row.align'       => array(
			'label' => __( 'Everything in it', 'yalla-flora' ),
			'of'    => $side,
		),
		'row.va'          => array(
			'label' => __( 'The columns meet', 'yalla-flora' ),
			'of'    => array(
				'top'    => array( __( 'At the top', 'yalla-flora' ), 'align-top' ),
				'middle' => array( __( 'In the middle', 'yalla-flora' ), 'align-middle' ),
				'bottom' => array( __( 'At the bottom', 'yalla-flora' ), 'align-bottom' ),
			),
		),
		'row.stack'       => array( 'label' => __( 'One under the other on phones', 'yalla-flora' ) ),
		'row.flip'        => array( 'label' => __( 'On phones, the last column first', 'yalla-flora' ) ),
		'row.hm'          => array(
			'label' => __( 'Not on phones', 'yalla-flora' ),
			'hint'  => __( 'Only computers show it.', 'yalla-flora' ),
		),
	);
	$nth = array( __( 'First link', 'yalla-flora' ), __( 'Second link', 'yalla-flora' ), __( 'Third link', 'yalla-flora' ), __( 'Fourth link', 'yalla-flora' ) );
	foreach ( $nth as $i => $name ) {
		$out[ 'links.t' . ( $i + 1 ) ] = array( 'label' => $name );
		$out[ 'links.u' . ( $i + 1 ) ] = array(
			'label' => $leads,
			'empty' => 'https://',
		);
	}
	return $out;
}

/**
 * A field as the panels read it.
 *
 * @param string $where Block, or "row".
 * @param string $k     Field.
 * @param array  $f     Its definition: type, default, limits.
 * @param array  $names Labels.
 * @return array
 */
function yf_cmp_studio_field( $where, $k, array $f, array $names ) {
	$x   = $names[ $where . '.' . $k ] ?? ( 'row' !== $where && isset( $names[ '.' . $k ] ) ? $names[ '.' . $k ] : array() );
	$out = array(
		'k'    => $k,
		'type' => $f[0],
		'def'  => $f[1],
	);
	if ( 'int' === $f[0] ) {
		$out['min'] = $f[2];
		$out['max'] = $f[3];
	}
	if ( 'pick' === $f[0] ) {
		$out['of'] = array();
		foreach ( $f[2] as $v ) {
			$say         = $x['of'][ $v ] ?? $v;
			$out['of'][] = is_array( $say ) ? array( $v, $say[0], $say[1] ) : array( $v, $say );
		}
	}
	foreach ( array( 'label', 'hint', 'unit', 'empty' ) as $p ) {
		if ( isset( $x[ $p ] ) ) {
			$out[ $p ] = $x[ $p ];
		}
	}
	return $out;
}

/**
 * The blocks, with what the shop still lacks for some of them.
 *
 * @return array<string,array>
 */
function yf_cmp_studio_blocks() {
	$names = yf_cmp_studio_labels();
	$hints = array(
		'logo'   => (int) get_theme_mod( 'custom_logo' ) ? '' : __( 'Your site has no logo yet, so the name of the shop stands here.', 'yalla-flora' ),
		'app'    => function_exists( 'yf_app_links' ) && yf_app_links() ? '' : __( 'Add the addresses of your app first, in Flora Admin › App. Until then nobody sees this block.', 'yalla-flora' ),
		'social' => yf_cmp_base()['social'] ? '' : __( 'Add your social addresses first, in the shop’s settings. Until then nobody sees this block.', 'yalla-flora' ),
		'html'   => __( 'For those who know how to write it. Mailboxes each read HTML their own way: send yourself a test.', 'yalla-flora' ),
	);
	$out   = array();
	foreach ( yf_cmp_blocks() as $id => $b ) {
		$list = array();
		foreach ( $b['f'] as $k => $f ) {
			$list[] = yf_cmp_studio_field( $id, $k, $f, $names );
		}
		$out[ $id ] = array(
			'name' => $b['name'],
			'icon' => $b['icon'],
			'set'  => $b['set'],
			'hint' => $hints[ $id ] ?? '',
			'f'    => $list,
		);
	}
	return $out;
}

/**
 * The fields of a row.
 *
 * @return array[]
 */
function yf_cmp_studio_row() {
	$names = yf_cmp_studio_labels();
	$out   = array();
	foreach ( yf_cmp_row_fields() as $k => $f ) {
		$out[] = yf_cmp_studio_field( 'row', $k, $f, $names );
	}
	return $out;
}

/**
 * The next days of the shop's calendar.
 *
 * @return array[] Y-m-d, name, the date in words.
 */
function yf_cmp_studio_days() {
	$out = array();
	if ( ! function_exists( 'yf_festive_ids' ) ) {
		return $out;
	}
	$today = wp_date( 'Y-m-d' );
	foreach ( yf_festive_ids() as $id ) {
		$o  = yf_festive_get( $id );
		$at = $o ? (string) yf_festive_status( $o )['start'] : '';
		if ( $at > $today ) {
			$out[] = array( $at, yf_cmp_plain( (string) $o['name'] ), yf_festive_human_date( $at ) );
		}
	}
	usort(
		$out,
		function ( $a, $b ) {
			return strcmp( $a[0], $b[0] );
		}
	);
	return array_slice( $out, 0, 12 );
}

/**
 * What new blocks begin with, so that none of them opens empty where the shop
 * already knows the answer.
 *
 * @param array[] $days Coming days.
 * @return array<string,array>
 */
function yf_cmp_studio_start( array $days ) {
	$langs = array_keys( yf_all_langs() );
	$out   = array(
		'button' => array(
			'text' => yf_cmp_say( 'See the bouquets', 'Voir les bouquets', 'مشاهدة الباقات' ),
			'mb'   => 20,
		),
		'coupon' => array( 'button' => yf_cmp_say( 'Use my code', 'Utiliser mon code', 'استعمال الرمز' ) ),
		'count'  => array( 'until' => wp_date( 'Y-m-d', time() + 3 * DAY_IN_SECONDS ) . 'T18:00' ),
		'date'   => array( 'day' => $days ? $days[0][0] : wp_date( 'Y-m-d', time() + 14 * DAY_IN_SECONDS ) ),
		'card'   => array( 'sign' => array() ),
	);
	foreach ( $langs as $l ) {
		$out['card']['sign'][ $l ] = yf_mail_site_name( $l );
	}
	$said = yf_cmp_find_reviews( '' );
	if ( $said ) {
		$out['review'] = array( 'rv' => $said[0]['id'] );
	}
	// Links in a row: the three categories with the most bouquets.
	$cats = taxonomy_exists( 'product_cat' ) ? get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => true,
			'orderby'    => 'count',
			'order'      => 'DESC',
			'number'     => 3,
			'exclude'    => array( (int) get_option( 'default_product_cat' ) ),
		)
	) : array();
	if ( is_array( $cats ) && $cats ) {
		$out['links'] = array();
		foreach ( array_values( $cats ) as $i => $c ) {
			$url = get_term_link( $c );
			if ( is_wp_error( $url ) ) {
				continue;
			}
			$say = array();
			foreach ( $langs as $l ) {
				$name      = yf_cmp_plain( (string) yf_tr_term( $c->term_id, 'name', $l ) );
				$say[ $l ] = '' !== $name ? $name : yf_cmp_plain( $c->name );
			}
			$out['links'][ 't' . ( $i + 1 ) ] = $say;
			$out['links'][ 'u' . ( $i + 1 ) ] = yf_url( $url, yf_default_lang() );
		}
	}
	return $out;
}

/**
 * The families of ready sections.
 *
 * @return array<string,string>
 */
function yf_cmp_section_groups() {
	return array(
		'open'  => __( 'Openings', 'yalla-flora' ),
		'words' => __( 'Words', 'yalla-flora' ),
		'shop'  => __( 'Bouquets', 'yalla-flora' ),
		'offer' => __( 'Offers and dates', 'yalla-flora' ),
		'end'   => __( 'Endings', 'yalla-flora' ),
	);
}

/**
 * The ready sections: pieces of the ready designs, in the shop's own words.
 *
 * @return array[] name, g (family), rows.
 */
function yf_cmp_sections() {
	$list = array(
		array( 'season', array( 1 ), 'open', __( 'A very large title', 'yalla-flora' ) ),
		array( 'season', array( 2 ), 'open', __( 'Flowers in full bloom', 'yalla-flora' ) ),
		array( 'offer', array( 1, 2 ), 'open', __( 'A gift, and the sun', 'yalla-flora' ) ),
		array( 'best', array( 1, 2 ), 'open', __( 'One strong colour', 'yalla-flora' ) ),
		array( 'miss', array( 1, 2 ), 'open', __( 'A ribbon around it', 'yalla-flora' ) ),
		array( 'welcome', array( 1, 2 ), 'open', __( 'Flowers first, then hello', 'yalla-flora' ) ),
		array( 'arrivals', array( 1, 2 ), 'open', __( 'On the steps', 'yalla-flora' ) ),
		array( 'occasion', array( 1, 2 ), 'offer', __( 'One date, very large', 'yalla-flora' ) ),
		array( 'offer', array( 3 ), 'offer', __( 'A ticket with a code', 'yalla-flora' ) ),
		array( 'lastcall', array( 1, 2 ), 'offer', __( 'A clock that runs', 'yalla-flora' ) ),
		array( 'app', array( 1, 2 ), 'offer', __( 'Your app', 'yalla-flora' ) ),
		array( 'season', array( 3 ), 'shop', __( 'Four new bouquets', 'yalla-flora' ) ),
		array( 'offer', array( 4 ), 'shop', __( 'Three favourites', 'yalla-flora' ) ),
		array( 'best', array( 3 ), 'shop', __( 'From side to side', 'yalla-flora' ) ),
		array( 'occasion', array( 4 ), 'shop', __( 'Four favourites', 'yalla-flora' ) ),
		array( 'arrivals', array( 3 ), 'shop', __( 'Six on their plinths', 'yalla-flora' ) ),
		array( 'occasion', array( 3 ), 'words', __( 'Say it, then a button', 'yalla-flora' ) ),
		array( 'story', array( 3 ), 'words', __( 'Picture and words', 'yalla-flora' ) ),
		array( 'story', array( 4 ), 'words', __( 'Words and picture', 'yalla-flora' ) ),
		array( 'welcome', array( 3 ), 'words', __( 'Three columns', 'yalla-flora' ) ),
		array( 'miss', array( 3 ), 'words', __( 'A handwritten card', 'yalla-flora' ) ),
		array( 'words', array( 1, 2 ), 'words', __( 'A customer’s words', 'yalla-flora' ) ),
		array( 'letter', array( 1 ), 'words', __( 'A letter', 'yalla-flora' ) ),
		array( 'story', array( 5 ), 'end', __( 'One last invitation', 'yalla-flora' ) ),
		array( 'season', array( 4 ), 'end', __( 'Petals to finish', 'yalla-flora' ) ),
	);
	$said = yf_cmp_find_reviews( '' );
	$all  = array();
	$out  = array();
	foreach ( $list as $x ) {
		if ( ! isset( $all[ $x[0] ] ) ) {
			$all[ $x[0] ] = yf_cmp_starter( $x[0] );
		}
		$rows = array_values( array_intersect_key( $all[ $x[0] ]['rows'], array_flip( $x[1] ) ) );
		$lack = false;
		foreach ( $rows as &$r ) {
			foreach ( $r['cells'] as &$cell ) {
				foreach ( $cell as &$b ) {
					if ( 'review' === $b['t'] ) {
						$b['rv'] = '' !== $b['rv'] || ! $said ? $b['rv'] : $said[0]['id'];
						$lack    = $lack || '' === $b['rv'];
					}
					$lack = $lack || ( 'app' === $b['t'] && ! yf_cmp_base()['app']['links'] );
				}
				unset( $b );
			}
			unset( $cell );
		}
		unset( $r );
		if ( $rows && ! $lack ) {
			$out[] = array(
				'name' => $x[3],
				'g'    => $x[2],
				'rows' => $rows,
			);
		}
	}
	return $out;
}

/**
 * Everything the studio starts with.
 *
 * @return array Empty when there is nothing to open.
 */
function yf_cmp_studio_data() {
	$it = yf_cmp_studio_item();
	if ( ! $it ) {
		return array();
	}
	$data = yf_cmp_kit();
	$days = yf_cmp_studio_days();
	$me   = wp_get_current_user();
	$to   = (string) get_user_meta( $me->ID, 'yf_cmp_test_to', true );
	$zone = wp_timezone_string();
	$from = array(
		'name'  => yf_mail_from_name( '' ),
		'email' => apply_filters( 'wp_mail_from', 'wordpress@' . preg_replace( '/^www\./', '', (string) wp_parse_url( network_home_url(), PHP_URL_HOST ) ) ),
	);
	$data['page']     = 'studio';
	$data['get']      = yf_cmp_known( array( $it['design'] ) );
	$data['studio']   = array(
		'kind'     => $it['kind'],
		'id'       => $it['id'],
		'name'     => $it['name'],
		'stamp'    => $it['stamp'],
		'locked'   => 'email' === $it['kind'] && 'draft' !== $it['status'],
		'when'     => ! empty( $it['send_at'] ) ? yf_cmp_when( $it['send_at'] ) : '',
		'design'   => $it['design'],
		'audience' => $it['audience'] ?? null,
		'plan'     => array(
			'at'      => ! empty( $it['send_at'] ) ? get_date_from_gmt( $it['send_at'], 'Y-m-d\TH:i' ) : '',
			'repeats' => (string) ( $it['repeats'] ?? '' ),
		),
		'blocks'   => yf_cmp_studio_blocks(),
		'row'      => yf_cmp_studio_row(),
		'columns'  => yf_cmp_columns(),
		'start'    => yf_cmp_studio_start( $days ),
		'now'      => wp_date( 'Y-m-d\TH:i' ),
		'zone'     => preg_match( '/^[+-]/', $zone ) ? 'UTC' . $zone : str_replace( '_', ' ', $zone ),
		'days'     => $days,
		'from'     => $from,
		'testTo'   => '' !== $to ? $to : $me->user_email,
		'groups'   => array_map( null, array_keys( yf_cmp_section_groups() ), array_values( yf_cmp_section_groups() ) ),
		'money'    => function_exists( 'get_woocommerce_currency_symbol' ) ? html_entity_decode( get_woocommerce_currency_symbol( yf_currency_base() ), ENT_QUOTES, 'UTF-8' ) : '',
	);
	$data['words']   += yf_cmp_studio_words() + yf_cmp_import_words();
	$data['plurals'] += yf_cmp_studio_plurals() + yf_cmp_import_plurals();
	$icons            = array( 'x', 'check', 'triangle-alert', 'circle-check', 'info', 'search', 'align-bottom', 'align-center', 'align-left', 'align-middle', 'align-right', 'align-top', 'arrow-down', 'arrow-left', 'arrow-right', 'arrow-up', 'bold', 'bookmark', 'brush', 'click', 'clock', 'copy', 'ellipsis', 'external-link', 'eye', 'file-up', 'flower', 'folder', 'grip-vertical', 'image-up', 'keyboard', 'laptop', 'layers', 'lightbulb', 'link', 'link-off', 'list', 'list-ordered', 'mail', 'mail-open', 'mail-send', 'monitor-smartphone', 'moon', 'no-phone', 'palette', 'plus', 'redo', 'refresh-cw', 'rotate-ccw', 'sections', 'select-parent', 'send', 'send-later', 'settings', 'shopping-bag', 'signature', 'sliders-horizontal', 'smartphone', 'sparkles', 'star', 'strike', 'sun', 'text-color', 'ticket', 'trash-2', 'underline', 'undo', 'user', 'user-plus', 'users' );
	$data['icons']    = yf_cmp_icons( array_unique( array_merge( $icons, wp_list_pluck( yf_cmp_blocks(), 'icon' ) ) ) );
	return $data;
}

/**
 * The studio. The scripts draw all of it.
 */
function yf_cmp_screen_studio() {
	if ( yf_cmp_studio_item() ) {
		echo '<div id="yf-cmp"><i class="ym-wait" aria-hidden="true"></i>' . yf_cmp_no_script() . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped where it is made.
		return;
	}
	?>
	<div class="yl-empty yl-empty-lg ys-gone">
		<div class="yl-empty-ic"><?php yf_ui_e_icon( 'mail', 26 ); ?></div>
		<b><?php esc_html_e( 'This email is no longer there', 'yalla-flora' ); ?></b>
		<p><?php esc_html_e( 'It may have been deleted. Your other emails are where you left them.', 'yalla-flora' ); ?></p>
		<a class="yl-btn pri" href="<?php echo esc_url( yf_admin_url( 'campaigns' ) ); ?>"><?php esc_html_e( 'All emails', 'yalla-flora' ); ?></a>
	</div>
	<?php
}

/* --------------------------------------------------------------- the words */

/**
 * Every word of the studio.
 *
 * @return array<string,string>
 */
function yf_cmp_studio_words() {
	return array(
		/* the bar */
		'name'                => __( 'Name of the email', 'yalla-flora' ),
		'name_hint'           => __( 'Only you see this name', 'yalla-flora' ),
		'saved_all'           => _x( 'Saved', 'the work', 'yalla-flora' ),
		'saved'               => __( 'Saved.', 'yalla-flora' ),
		'saving'              => __( 'Saving…', 'yalla-flora' ),
		'not_saved'           => __( 'Not saved. Try again', 'yalla-flora' ),
		'undo'                => __( 'Undo', 'yalla-flora' ),
		'redo'                => __( 'Redo', 'yalla-flora' ),
		'steps'               => __( 'Steps', 'yalla-flora' ),
		'step_design'         => _x( 'Design', 'a step', 'yalla-flora' ),
		'step_people'         => _x( 'People', 'a step', 'yalla-flora' ),
		'step_send'           => _x( 'Send', 'a step', 'yalla-flora' ),
		'all_emails'          => __( 'All emails', 'yalla-flora' ),
		'all_designs'         => __( 'All designs', 'yalla-flora' ),
		'more'                => __( 'More', 'yalla-flora' ),
		'use_in_email'        => __( 'Write an email with it', 'yalla-flora' ),
		'keep_design'         => __( 'Keep as one of my designs', 'yalla-flora' ),
		'copy_design'         => __( 'Copy this design', 'yalla-flora' ),
		'keep_text'           => __( 'It waits in your designs, ready for the next email.', 'yalla-flora' ),
		'keep'                => __( 'Keep', 'yalla-flora' ),
		'kept_design'         => __( 'Kept in your designs.', 'yalla-flora' ),
		'duplicate_email'     => __( 'Duplicate this email', 'yalla-flora' ),
		'go_dark'             => __( 'Dark studio', 'yalla-flora' ),
		'go_light'            => __( 'Light studio', 'yalla-flora' ),
		'duplicate'           => __( 'Duplicate', 'yalla-flora' ),
		'delete'              => __( 'Delete', 'yalla-flora' ),
		/* translators: %s: name of the email */
		'delete_email'        => __( 'Delete “%s”?', 'yalla-flora' ),
		'delete_draft'        => __( 'This draft goes away for good.', 'yalla-flora' ),
		/* translators: %s: name of the design */
		'delete_design'       => __( 'Delete the design “%s”?', 'yalla-flora' ),
		'delete_design_text'  => __( 'Emails already made from it stay as they are.', 'yalla-flora' ),
		/* translators: %s: day and time */
		'locked_bar'          => __( 'It leaves by itself: %s. Until then you can look at it, or take it back to change it.', 'yalla-flora' ),
		'locked_say'          => __( 'This email is scheduled. Take it back to draft to change it.', 'yalla-flora' ),
		'unschedule'          => __( 'Back to draft', 'yalla-flora' ),
		'screen'              => __( 'Screen', 'yalla-flora' ),
		'computer'            => __( 'Computer', 'yalla-flora' ),
		'phone'               => __( 'Phone', 'yalla-flora' ),
		'both'                => __( 'Both', 'yalla-flora' ),
		'language'            => __( 'Language', 'yalla-flora' ),
		'languages'           => __( 'Languages', 'yalla-flora' ),
		'add_language'        => __( 'Add a language', 'yalla-flora' ),
		'clash_title'         => __( 'This email has changed elsewhere', 'yalla-flora' ),
		'clash_text'          => __( 'Another tab, or someone else, has saved it since you opened it. Which one stays?', 'yalla-flora' ),
		'clash_mine'          => __( 'Keep mine', 'yalla-flora' ),
		'clash_theirs'        => __( 'Open the other one', 'yalla-flora' ),
		'lost_title'          => __( 'Changes from last time', 'yalla-flora' ),
		'lost_text'           => __( 'Some of your last changes never reached the shop. This browser kept them. Bring them back?', 'yalla-flora' ),
		'lost_yes'            => __( 'Bring them back', 'yalla-flora' ),
		'lost_no'             => __( 'Leave them out', 'yalla-flora' ),

		/* the page */
		'the_email'           => __( 'The email', 'yalla-flora' ),
		'tools'               => __( 'Tools', 'yalla-flora' ),
		'settings'            => __( 'Settings', 'yalla-flora' ),
		'row'                 => __( 'Row', 'yalla-flora' ),
		/* translators: %s: number of the row */
		'row_n'               => __( 'Row %s', 'yalla-flora' ),
		/* translators: %s: widths of its columns, such as "50 / 50" */
		'row_of'              => __( 'A row of %s', 'yalla-flora' ),
		/* translators: %s: number of the column */
		'column_n'            => __( 'Column %s', 'yalla-flora' ),
		'columns'             => __( 'Columns', 'yalla-flora' ),
		'foot'                => __( 'The end of the email', 'yalla-flora' ),
		'add_here'            => __( 'Add a row here', 'yalla-flora' ),
		'hello'               => __( 'What comes first?', 'yalla-flora' ),
		'hello_text'          => __( 'Drag anything onto the page, or begin with one of these.', 'yalla-flora' ),
		'hello_ready'         => __( 'Choose a ready section', 'yalla-flora' ),
		'drag'                => __( 'Drag to move it', 'yalla-flora' ),
		/* translators: %s: name of the block */
		'drag_x'              => __( 'Move “%s”: drag it, or use the arrow keys', 'yalla-flora' ),
		'up'                  => __( 'Move up', 'yalla-flora' ),
		'down'                => __( 'Move down', 'yalla-flora' ),
		'pick_row'            => __( 'Choose its row', 'yalla-flora' ),
		'copied_say'          => __( 'Copied. Paste it here or in another email.', 'yalla-flora' ),
		'full_say'            => __( 'An email this long would be cut off. Take a row out first.', 'yalla-flora' ),
		'empty'               => __( 'Empty', 'yalla-flora' ),
		'now'                 => __( 'now', 'yalla-flora' ),
		'fmt_b'               => __( 'Bold', 'yalla-flora' ),
		'fmt_e'               => __( 'Accent', 'yalla-flora' ),
		'fmt_u'               => __( 'Underlined', 'yalla-flora' ),
		'fmt_s'               => __( 'Crossed out', 'yalla-flora' ),
		'fmt_a'               => __( 'Link', 'yalla-flora' ),
		'fmt_k'               => __( 'Colour of the words', 'yalla-flora' ),
		'fmt_ul'              => __( 'List', 'yalla-flora' ),
		'fmt_ol'              => __( 'Numbered list', 'yalla-flora' ),
		'fmt_tag'             => __( 'Their name', 'yalla-flora' ),
		'tag_hello'           => __( 'Hello, with their first name', 'yalla-flora' ),
		'tag_first'           => __( 'First name', 'yalla-flora' ),
		'tag_last'            => __( 'Last name', 'yalla-flora' ),
		'tag_email'           => __( 'Email address', 'yalla-flora' ),
		'address'             => __( 'Address of the link', 'yalla-flora' ),
		'unlink'              => __( 'Remove the link', 'yalla-flora' ),
		'no_color'            => __( 'Its own colour', 'yalla-flora' ),
		'own_color'           => __( 'Another colour', 'yalla-flora' ),
		'f_pt'                => __( 'Space above', 'yalla-flora' ),
		'f_pb'                => __( 'Space below', 'yalla-flora' ),
		'f_mb'                => __( 'Space under it', 'yalla-flora' ),
		'f_h'                 => __( 'Height', 'yalla-flora' ),
		'f_w'                 => __( 'Width', 'yalla-flora' ),
		'f_split'             => __( 'Width of the columns', 'yalla-flora' ),
		'ed_drop'             => __( 'Drop a block here', 'yalla-flora' ),
		'ed_heading'          => __( 'Write a title', 'yalla-flora' ),
		'ed_text'             => __( 'Write here', 'yalla-flora' ),
		'ed_button'           => __( 'Button', 'yalla-flora' ),
		'ed_nothing'          => __( 'Nobody sees this block yet', 'yalla-flora' ),
		'ed_loading'          => __( 'On its way…', 'yalla-flora' ),
		'ed_image'            => __( 'Choose a picture', 'yalla-flora' ),
		'ed_products'         => __( 'Choose the bouquets', 'yalla-flora' ),
		'ed_coupon'           => __( 'Choose a coupon', 'yalla-flora' ),
		'ed_count'            => __( 'Say when it ends', 'yalla-flora' ),
		'ed_date'             => __( 'Choose the day', 'yalla-flora' ),
		'ed_review'           => __( 'Choose a review', 'yalla-flora' ),
		'ed_app'              => __( 'Add the addresses of your app first', 'yalla-flora' ),
		'ed_social'           => __( 'Add your social addresses first', 'yalla-flora' ),
		'ed_links'            => __( 'Write the first link', 'yalla-flora' ),
		'ed_html'             => __( 'Write your HTML', 'yalla-flora' ),
		'ed_scene'            => __( 'Choose the flowers', 'yalla-flora' ),

		/* the panels */
		'tab_blocks'          => __( 'Blocks', 'yalla-flora' ),
		'tab_sections'        => __( 'Sections', 'yalla-flora' ),
		'tab_look'            => __( 'Look', 'yalla-flora' ),
		'tab_layers'          => __( 'Layers', 'yalla-flora' ),
		'set_words'           => __( 'Words', 'yalla-flora' ),
		'set_pictures'        => __( 'Pictures', 'yalla-flora' ),
		'set_shop'            => __( 'From your shop', 'yalla-flora' ),
		'set_space'           => __( 'Space and more', 'yalla-flora' ),
		'blocks_hint'         => __( 'Drag one into the email, or click it: it goes after what is chosen.', 'yalla-flora' ),
		'ready_section'       => __( 'A ready section', 'yalla-flora' ),
		'ready_sections'      => __( 'Ready sections', 'yalla-flora' ),
		/* translators: %s: name of the section */
		'add_section'         => __( 'Add “%s”', 'yalla-flora' ),
		'all'                 => __( 'All', 'yalla-flora' ),
		'look'                => __( 'Look', 'yalla-flora' ),
		'colours'             => __( 'Colours', 'yalla-flora' ),
		'letters'             => _x( 'Letters', 'typefaces', 'yalla-flora' ),
		'corners'             => __( 'Corners', 'yalla-flora' ),
		'back_to_look'        => __( 'Back to the look’s own', 'yalla-flora' ),
		'from_bouquet'        => __( 'Take the colours of a bouquet', 'yalla-flora' ),
		'from_bouquet_title'  => __( 'Whose colours?', 'yalla-flora' ),
		/* translators: %s: name of the bouquet */
		'from_bouquet_done'   => __( 'The email now wears the colours of %s.', 'yalla-flora' ),
		'font_head'           => __( 'Titles', 'yalla-flora' ),
		'font_text'           => __( 'Text', 'yalla-flora' ),
		'em'                  => __( 'Accent words', 'yalla-flora' ),
		'em_italic'           => __( 'Slanted', 'yalla-flora' ),
		'em_light'            => _x( 'Light', 'weight of letters', 'yalla-flora' ),
		'em_colour'           => __( 'Coloured', 'yalla-flora' ),
		'em_hint'             => __( 'The words of a title marked with the flower.', 'yalla-flora' ),
		'look_r'              => __( 'Cards and pictures', 'yalla-flora' ),
		'look_br'             => __( 'Buttons', 'yalla-flora' ),
		'c_none'              => __( 'No colour', 'yalla-flora' ),
		'c_auto'              => __( 'Chosen by the look', 'yalla-flora' ),
		'c_bg'                => __( 'Around the email', 'yalla-flora' ),
		'c_paper'             => __( 'Paper', 'yalla-flora' ),
		'c_soft'              => __( 'Soft', 'yalla-flora' ),
		'c_tint'              => __( 'Tint', 'yalla-flora' ),
		'c_ink'               => __( 'Titles', 'yalla-flora' ),
		'c_ink2'              => __( 'Text', 'yalla-flora' ),
		'c_line'              => __( 'Lines', 'yalla-flora' ),
		'c_accent'            => __( 'Main colour', 'yalla-flora' ),
		'c_acct'              => __( 'Accent words', 'yalla-flora' ),
		'c_btn'               => __( 'Buttons', 'yalla-flora' ),
		'c_btnt'              => __( 'Words on buttons', 'yalla-flora' ),
		'no_rows'             => __( 'Nothing yet. Add a section or a block.', 'yalla-flora' ),
		'close'               => __( 'Close', 'yalla-flora' ),

		/* the settings */
		'email_note'          => __( 'Click anything in the email to change it. Here is what belongs to the whole of it.', 'yalla-flora' ),
		'in_inbox'            => __( 'In the inbox', 'yalla-flora' ),
		'subject'             => __( 'Subject', 'yalla-flora' ),
		'subject_hint'        => __( 'Six to nine words. {first_name} puts their name in it.', 'yalla-flora' ),
		'subject_empty'       => __( 'No subject yet', 'yalla-flora' ),
		'pre'                 => __( 'The line after it', 'yalla-flora' ),
		'pre_hint'            => __( 'Most inboxes show it beside the subject.', 'yalla-flora' ),
		'pre_empty'           => __( 'A reason to open it', 'yalla-flora' ),
		'from'                => _x( 'From', 'an email', 'yalla-flora' ),
		/* translators: %s: email address */
		'from_hint'           => __( 'It leaves from %s.', 'yalla-flora' ),
		'languages_hint'      => __( 'Each person receives it in their own language. A text you leave empty shows the first language that has one.', 'yalla-flora' ),
		'one_language'        => __( 'An email needs one language at least.', 'yalla-flora' ),
		'motion'              => __( 'Falling petals', 'yalla-flora' ),
		'motion_hint'         => __( 'Petals drift over the flowers in Apple Mail and Samsung Mail. Other mailboxes show the picture, still.', 'yalla-flora' ),
		'place'               => __( 'Its place', 'yalla-flora' ),
		'ground'              => __( 'Ground', 'yalla-flora' ),
		'spacing'             => __( 'Space', 'yalla-flora' ),
		'hide_phone'          => __( 'Not on phones', 'yalla-flora' ),
		'hide_phone_text'     => __( 'Only computers show it.', 'yalla-flora' ),
		'foot_note'           => __( 'A last word', 'yalla-flora' ),
		'foot_note_hint'      => __( 'Opening hours, a phone number, a thank you.', 'yalla-flora' ),
		'foot_social'         => __( 'Social links', 'yalla-flora' ),
		'foot_social_none'    => __( 'You have not added any social address yet.', 'yalla-flora' ),
		'foot_always'         => __( 'Always there', 'yalla-flora' ),
		'foot_always_text'    => __( 'Your name and address, why they receive it, and the link to unsubscribe. The law asks for them, and mailboxes trust emails that have them.', 'yalla-flora' ),
		'foot_settings'       => __( 'Change these words', 'yalla-flora' ),
		'from_shop'           => __( 'From the shop', 'yalla-flora' ),
		'where_to'            => __( 'Where should it lead?', 'yalla-flora' ),
		'find_link'           => __( 'Search bouquets, categories and pages', 'yalla-flora' ),
		'find_product'        => __( 'Search bouquets', 'yalla-flora' ),
		'find_coupon'         => __( 'Search coupons', 'yalla-flora' ),
		'which_flowers'       => __( 'Which flowers?', 'yalla-flora' ),
		'which_bouquets'      => __( 'Which bouquets?', 'yalla-flora' ),
		'which_coupon'        => __( 'Which coupon?', 'yalla-flora' ),
		'which_review'        => __( 'Whose words?', 'yalla-flora' ),
		'choose_picture'      => __( 'Choose a picture', 'yalla-flora' ),
		'other_picture'       => __( 'Another picture', 'yalla-flora' ),
		'choose_bouquets'     => __( 'Choose the bouquets', 'yalla-flora' ),
		'change_bouquets'     => __( 'Change the bouquets', 'yalla-flora' ),
		'choose_coupon'       => __( 'Choose', 'yalla-flora' ),
		'choose_review'       => __( 'Choose a review', 'yalla-flora' ),
		'auto_flower'         => __( 'Your best flowers', 'yalla-flora' ),
		'auto_flower_text'    => __( 'Chosen by themselves', 'yalla-flora' ),
		'no_cut'              => __( 'No bouquet found with a picture that can be cut out.', 'yalla-flora' ),
		'no_coupons'          => __( 'No coupon that still works. Make a new one.', 'yalla-flora' ),
		'no_reviews'          => __( 'No reviews yet. Customers’ words appear here once you publish them.', 'yalla-flora' ),
		'all_cats'            => __( 'All bouquets', 'yalla-flora' ),
		'sold_out'            => __( 'sold out', 'yalla-flora' ),
		'take_out'            => __( 'Take it out', 'yalla-flora' ),
		'cancel'              => __( 'Cancel', 'yalla-flora' ),
		'in_a_day'            => __( 'In a day', 'yalla-flora' ),
		'in_3_days'           => __( 'In 3 days', 'yalla-flora' ),
		'in_a_week'           => __( 'In a week', 'yalla-flora' ),
		'new_coupon'          => __( 'New coupon', 'yalla-flora' ),
		'coupon_code'         => __( 'Code', 'yalla-flora' ),
		'coupon_code_hint'    => __( 'Short, and easy to type on a phone.', 'yalla-flora' ),
		'coupon_type'         => __( 'What it gives', 'yalla-flora' ),
		'by_percent'          => __( 'A percentage', 'yalla-flora' ),
		'by_amount'           => __( 'An amount', 'yalla-flora' ),
		'by_ship'             => __( 'Free delivery', 'yalla-flora' ),
		'how_much'            => __( 'How much', 'yalla-flora' ),
		'last_day'            => __( 'Last day', 'yalla-flora' ),
		'least_order'         => __( 'From an order of', 'yalla-flora' ),
		'once_each'           => __( 'Once for each customer', 'yalla-flora' ),
		'make_coupon'         => __( 'Make it', 'yalla-flora' ),
		/* translators: %s: coupon code */
		'coupon_made'         => __( 'The coupon %s works from now on.', 'yalla-flora' ),
		'coupon_gone'         => __( 'no longer works', 'yalla-flora' ),
		'coupon_none'         => __( 'not found in your shop', 'yalla-flora' ),

		/* previews, the test, the keyboard */
		'preview'             => __( 'Preview', 'yalla-flora' ),
		'preview_note'        => __( 'Your name stands where each person’s own will be. Links lead nowhere here.', 'yalla-flora' ),
		'test'                => __( 'Send a test', 'yalla-flora' ),
		'test_title'          => __( 'Send yourself a test', 'yalla-flora' ),
		'test_text'           => __( 'It arrives exactly as it will for everyone. Open it on your phone too.', 'yalla-flora' ),
		'test_to'             => __( 'To', 'yalla-flora' ),
		'test_hint'           => __( 'Up to five addresses, with a comma between them.', 'yalla-flora' ),
		'test_langs'          => __( 'In', 'yalla-flora' ),
		'test_send'           => __( 'Send the test', 'yalla-flora' ),
		/* translators: %s: email addresses */
		'test_sent'           => __( 'On its way to %s. If it does not come, look in the spam folder.', 'yalla-flora' ),
		'sending_settings'    => __( 'Open the sending settings', 'yalla-flora' ),
		'shortcuts'           => __( 'Keyboard shortcuts', 'yalla-flora' ),
		'key_save'            => __( 'Save now', 'yalla-flora' ),
		'key_enter'           => __( 'Write in what is chosen', 'yalla-flora' ),
		'key_esc'             => __( 'Out of the text, then to its row', 'yalla-flora' ),
		'key_walk'            => __( 'The block before or after', 'yalla-flora' ),
		'key_move'            => __( 'Move it up or down', 'yalla-flora' ),
		'key_copy'            => __( 'Copy', 'yalla-flora' ),
		'key_cut'             => __( 'Cut', 'yalla-flora' ),
		'key_paste'           => __( 'Paste, in another email too', 'yalla-flora' ),
		'k_shift'             => _x( 'Shift', 'a key', 'yalla-flora' ),
		'k_enter'             => _x( 'Enter', 'a key', 'yalla-flora' ),
		'k_esc'               => _x( 'Esc', 'a key', 'yalla-flora' ),
		'k_delete'            => _x( 'Delete', 'a key', 'yalla-flora' ),
		'key_note'            => __( 'Hold Shift with the arrow keys on a slider to go ten by ten. Double-click it to go back.', 'yalla-flora' ),

		/* the people */
		'who_title'           => __( 'Who receives it?', 'yalla-flora' ),
		'who_text'            => __( 'Choose as many as you like. Someone who is in several receives it once, and whoever unsubscribed never does.', 'yalla-flora' ),
		'groups'              => __( 'Everyone', 'yalla-flora' ),
		'members'             => __( 'Members', 'yalla-flora' ),
		'members_text'        => __( 'Have an account in the shop', 'yalla-flora' ),
		'customers'           => __( 'Customers', 'yalla-flora' ),
		'customers_text'      => __( 'Have ordered, with or without an account', 'yalla-flora' ),
		'signups'             => __( 'Sign-ups', 'yalla-flora' ),
		'signups_text'        => __( 'Asked for your news in a form or a popup', 'yalla-flora' ),
		'contacts'            => __( 'All contacts', 'yalla-flora' ),
		'contacts_text'       => __( 'Everyone in People, from files too', 'yalla-flora' ),
		'few'                 => __( 'One person, or a few', 'yalla-flora' ),
		'few_text'            => __( 'Write a name to find someone, or an address.', 'yalla-flora' ),
		'few_hint'            => __( 'Name or address', 'yalla-flora' ),
		/* translators: %s: name or address */
		'take_off'            => __( 'Take %s off', 'yalla-flora' ),
		'lists'               => __( 'Your lists', 'yalla-flora' ),
		'lists_text'          => __( 'Addresses from a file, or groups you made in People.', 'yalla-flora' ),
		'add_file'            => __( 'Add a file of addresses', 'yalla-flora' ),
		'add_file_text'       => __( 'Excel, CSV, contacts, or pasted', 'yalla-flora' ),
		'earlier'             => __( 'From an earlier email', 'yalla-flora' ),
		'earlier_text'        => __( 'Write again to those who did not open it, or to those it interested.', 'yalla-flora' ),
		'which_email'         => __( 'Which email', 'yalla-flora' ),
		'did_opened'          => __( 'Opened it', 'yalla-flora' ),
		'did_unopened'        => __( 'Did not open it', 'yalla-flora' ),
		'did_clicked'         => __( 'Clicked', 'yalla-flora' ),
		'narrow'              => __( 'Among them, only…', 'yalla-flora' ),
		'by_orders'           => __( 'By their orders', 'yalla-flora' ),
		'orders_any'          => __( 'Any', 'yalla-flora' ),
		'orders_buyers'       => __( 'Have ordered', 'yalla-flora' ),
		'orders_repeat'       => __( 'Have ordered more than once', 'yalla-flora' ),
		'orders_never'        => __( 'Have never ordered', 'yalla-flora' ),
		'orders_recent'       => __( 'Have ordered lately', 'yalla-flora' ),
		'orders_lapsed'       => __( 'Have not ordered for a while', 'yalla-flora' ),
		'in_last'             => __( 'In the last', 'yalla-flora' ),
		'not_since'           => __( 'Not in the last', 'yalla-flora' ),
		'days'                => _x( 'days', 'after a number', 'yalla-flora' ),
		'who_read'            => __( 'Who read', 'yalla-flora' ),
		'give_rest'           => __( 'Give people a rest', 'yalla-flora' ),
		'give_rest_text'      => __( 'Leaves out whoever has just received another of your emails.', 'yalla-flora' ),
		'who_had'             => __( 'In the last', 'yalla-flora' ),
		/* translators: %s: language */
		'read_in'             => __( 'in %s', 'yalla-flora' ),
		/* translators: %s: time, such as "about 2 hours" */
		'eta'                 => __( 'All of it takes %s', 'yalla-flora' ),
		'to_send'             => __( 'On to sending', 'yalla-flora' ),

		/* the sending */
		'send_heading'        => __( 'Ready to leave?', 'yalla-flora' ),
		'send_heading_text'   => __( 'Say when, and let the shop look it over once more.', 'yalla-flora' ),
		'when'                => __( 'When', 'yalla-flora' ),
		'when_now'            => __( 'Now', 'yalla-flora' ),
		'when_now_text'       => __( 'It leaves as soon as you say so', 'yalla-flora' ),
		'when_later'          => __( 'Later', 'yalla-flora' ),
		'when_later_text'     => __( 'Choose the day and the hour', 'yalla-flora' ),
		'day'                 => __( 'Day', 'yalla-flora' ),
		'hour'                => __( 'Hour', 'yalla-flora' ),
		/* translators: %s: time zone, such as "Africa/Casablanca" */
		'zone'                => __( 'The shop’s own time (%s).', 'yalla-flora' ),
		'tonight'             => __( 'Tonight', 'yalla-flora' ),
		/* translators: %s: hour, such as "10:00" */
		'tomorrow_at'         => __( 'Tomorrow, %s', 'yalla-flora' ),
		/* translators: %s: name of an occasion */
		'before_day'          => __( 'Three days before %s', 'yalla-flora' ),
		'repeat'              => __( 'Again', 'yalla-flora' ),
		'once'                => __( 'Once', 'yalla-flora' ),
		'every_week'          => __( 'Every week', 'yalla-flora' ),
		'every_month'         => __( 'Every month', 'yalla-flora' ),
		'every_year'          => __( 'Every year', 'yalla-flora' ),
		'repeat_text'         => __( 'Each time, bouquets and prices are looked up afresh, and new people receive it too.', 'yalla-flora' ),
		'before'              => __( 'Before it leaves', 'yalla-flora' ),
		'look_again'          => __( 'Look again', 'yalla-flora' ),
		'all_good'            => __( 'Everything is in order', 'yalla-flora' ),
		'all_good_text'       => __( 'Words, links, pictures, people and sending: all looked over.', 'yalla-flora' ),
		'fix'                 => __( 'Fix it', 'yalla-flora' ),
		'open'                => __( 'Open', 'yalla-flora' ),
		'choose_people'       => __( 'Choose people', 'yalla-flora' ),
		'test_first'          => __( 'Send yourself a test first', 'yalla-flora' ),
		'test_first_text'     => __( 'What you see on your own phone is what they will see.', 'yalla-flora' ),
		'send'                => __( 'Send', 'yalla-flora' ),
		'schedule'            => _x( 'Schedule', 'a button', 'yalla-flora' ),
		'send_text'           => __( 'Once it has left, it cannot be called back.', 'yalla-flora' ),
		'send_yes'            => __( 'Yes, send it', 'yalla-flora' ),
		'not_yet'             => __( 'Not yet', 'yalla-flora' ),
		'go_hint'             => __( 'You can watch it leave, pause it, and see who opens it.', 'yalla-flora' ),
		'scheduled_title'     => __( 'It is waiting for its hour', 'yalla-flora' ),
		/* translators: 1: day and time, 2: how many people, such as "340 people" */
		'scheduled_text'      => __( 'It leaves by itself: %1$s, to %2$s. Until then you can still take it back.', 'yalla-flora' ),
		'another'             => __( 'Another email', 'yalla-flora' ),
	);
}

/**
 * Counted words of the studio.
 *
 * @return array<string,string[]>
 */
function yf_cmp_studio_plurals() {
	return array(
		'people'       => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number */
				return _n( '%s person', '%s people', $n, 'yalla-flora' );
			}
		),
		'receive'      => yf_cmp_forms(
			function ( $n ) {
				/* translators: the number itself stands above it */
				return _n( 'person receives it', 'people receive it', $n, 'yalla-flora' );
			}
		),
		'and_more'     => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number */
				return _n( 'and %s more', 'and %s more', $n, 'yalla-flora' );
			}
		),
		'out_filtered' => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of people */
				return _n( '%s left out by your choices', '%s left out by your choices', $n, 'yalla-flora' );
			}
		),
		'out_rest'     => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of people */
				return _n( '%s is resting', '%s are resting', $n, 'yalla-flora' );
			}
		),
		'out_unsub'    => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of people */
				return _n( '%s unsubscribed and stays out', '%s unsubscribed and stay out', $n, 'yalla-flora' );
			}
		),
		'out_bad'      => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of addresses */
				return _n( '%s address no longer exists', '%s addresses no longer exist', $n, 'yalla-flora' );
			}
		),
		'out_invalid'  => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of addresses */
				return _n( '%s address is not complete', '%s addresses are not complete', $n, 'yalla-flora' );
			}
		),
		'send_n'       => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of people */
				return _n( 'Send to %s person', 'Send to %s people', $n, 'yalla-flora' );
			}
		),
		'schedule_n'   => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of people */
				return _n( 'Schedule for %s person', 'Schedule for %s people', $n, 'yalla-flora' );
			}
		),
		'send_title'   => yf_cmp_forms(
			function ( $n ) {
				/* translators: %s: number of people */
				return _n( 'Send it to %s person now?', 'Send it to %s people now?', $n, 'yalla-flora' );
			}
		),
	);
}
