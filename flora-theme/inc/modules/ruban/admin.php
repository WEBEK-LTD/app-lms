<?php
/**
 * Flora Admin › Design › Ruban (docs/RUBAN.md §12): the tokens, the
 * ribbon, the hero product, the sentence and its placeholder names, the
 * "to say" phrase of each occasion, the eight collection tags, what the
 * flash band falls back to, the podium's source, the pull batch size and
 * the app's notification text. The choice of template is the shared
 * Design › Template tab.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Products to choose the hero from (0: automatic).
 *
 * @return array<string,string>
 */
function yf_rb_admin_products() {
	$out = array( '0' => __( 'Automatic: the best seller that can arrive soonest', 'yalla-flora' ) );
	if ( ! yf_wc() ) {
		return $out;
	}
	$ids = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			'fields'         => 'ids',
			'posts_per_page' => 500, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page -- an admin list.
			'orderby'        => 'title',
			'order'          => 'ASC',
		)
	);
	foreach ( $ids as $id ) {
		$out[ (string) $id ] = html_entity_decode( get_the_title( $id ), ENT_QUOTES, 'UTF-8' );
	}
	return $out;
}

/**
 * Collections to hang as tags: every product category with products.
 *
 * @return array<string,string>
 */
function yf_rb_admin_categories() {
	$out = array();
	if ( ! yf_wc() ) {
		return $out;
	}
	$terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => true,
			'orderby'    => 'count',
			'order'      => 'DESC',
		)
	);
	foreach ( is_array( $terms ) ? $terms : array() as $t ) {
		/* translators: 1: category name, 2: number of products */
		$out[ (string) $t->term_id ] = sprintf( __( '%1$s (%2$d)', 'yalla-flora' ), html_entity_decode( $t->name, ENT_QUOTES, 'UTF-8' ), (int) $t->count );
	}
	return $out;
}

/**
 * The occasions a "to say" phrase can be written for.
 *
 * @return array<string,string>
 */
function yf_rb_admin_occasions() {
	$out = array();
	if ( function_exists( 'yf_send_occasions' ) ) {
		foreach ( yf_send_occasions() as $slug => $name ) {
			$out[ (string) $slug ] = html_entity_decode( (string) $name, ENT_QUOTES, 'UTF-8' );
		}
	}
	return $out;
}

/**
 * Adds the Ruban tab to the Design view.
 */
function yf_rb_admin_tabs() {
	$view = yf_admin_view( 'design' );
	if ( ! $view ) {
		return;
	}
	$colour = static function ( $key, $label, $desc = '' ) {
		return array(
			'key'   => 'ruban.' . $key,
			'type'  => 'color',
			'label' => $label,
			'desc'  => $desc,
		);
	};
	$tabs          = (array) $view['tabs'];
	$tabs['ruban'] = array(
		'title'    => __( 'Ruban', 'yalla-flora' ),
		'icon'     => 'palette',
		'sections' => array(
			array(
				'title'  => __( 'Colours', 'yalla-flora' ),
				'desc'   => __( 'Lilac mist, plum ink and the apricot satin of the ribbon. Always light.', 'yalla-flora' ),
				'fields' => array(
					$colour( 'bg', __( 'Mist (page)', 'yalla-flora' ) ),
					$colour( 'bg2', __( 'Paper (cards)', 'yalla-flora' ) ),
					$colour( 'bg3', __( 'Lilac (tracks, bars)', 'yalla-flora' ) ),
					$colour( 'ink', __( 'Ink', 'yalla-flora' ), __( 'Text, the send bar and dark buttons.', 'yalla-flora' ) ),
					$colour( 'ink2', __( 'Soft ink', 'yalla-flora' ) ),
					$colour( 'mute', __( 'Quiet text', 'yalla-flora' ) ),
					$colour( 'apricot', __( 'Apricot (the ribbon)', 'yalla-flora' ) ),
					$colour( 'apricot_deep', __( 'Deep apricot', 'yalla-flora' ), __( 'The italic words of titles and the satin’s shade.', 'yalla-flora' ) ),
					$colour( 'apricot_text', __( 'Apricot for small text', 'yalla-flora' ), __( 'Dark enough to read on the mist.', 'yalla-flora' ) ),
					$colour( 'berry', __( 'Berry', 'yalla-flora' ), __( 'Sale rosettes and reviews’ accents.', 'yalla-flora' ) ),
					$colour( 'ok', __( 'Green (arrives today, verified)', 'yalla-flora' ) ),
				),
			),
			array(
				'title'  => __( 'The ribbon', 'yalla-flora' ),
				'fields' => array(
					array(
						'key'   => 'ruban.ribbon',
						'type'  => 'toggle',
						'label' => __( 'The page ribbon', 'yalla-flora' ),
						'desc'  => __( 'The satin ribbon that runs down the home page and ties the bows. Off: the sections stay, without it. It is never drawn on phones, where the answers, bows and tags keep their own pieces.', 'yalla-flora' ),
					),
					array(
						'key'   => 'ruban.ribbon_w',
						'type'  => 'number',
						'label' => __( 'Its width on computers (px)', 'yalla-flora' ),
						'min'   => 16,
						'max'   => 48,
						'step'  => 1,
					),
				),
			),
			array(
				'title'  => __( 'The sentence', 'yalla-flora' ),
				'desc'   => __( 'The home page opens with a sentence the visitor completes. Each answer is a ribbon they can tap.', 'yalla-flora' ),
				'fields' => array(
					array(
						'key'         => 'ruban.pattern',
						'type'        => 'i18n',
						'label'       => __( 'The sentence', 'yalla-flora' ),
						'desc'        => __( 'Keep the four answers in braces: {name}, {moment}, {area} and {when}, in any order. Empty: the sentence of each language.', 'yalla-flora' ),
						'placeholder' => __( 'Flowers for {name}, to say {moment}, in {area}, {when}.', 'yalla-flora' ),
					),
					array(
						'key'         => 'ruban.names',
						'type'        => 'i18n',
						'label'       => __( 'Names tried in the blank', 'yalla-flora' ),
						'desc'        => __( 'Before the visitor types, the name blank tries these, one after another. Separate them with commas.', 'yalla-flora' ),
						'placeholder' => __( 'Nadia, Mum, Sara', 'yalla-flora' ),
					),
					array(
						'key'       => 'ruban.moments',
						'type'      => 'rows',
						'label'     => __( 'What each occasion says', 'yalla-flora' ),
						'desc'      => __( 'The words the sentence and the moments list use for an occasion (“I love you” for Love). An occasion left out uses its translated default.', 'yalla-flora' ),
						'add_label' => __( 'Add an occasion', 'yalla-flora' ),
						'cols'      => array(
							array(
								'key'     => 'slug',
								'label'   => __( 'Occasion', 'yalla-flora' ),
								'type'    => 'select',
								'options' => yf_rb_admin_occasions(),
							),
							array(
								'key'   => 'say',
								'label' => __( 'To say', 'yalla-flora' ),
								'type'  => 'i18n',
							),
						),
					),
				),
			),
			array(
				'title'  => __( 'Home page', 'yalla-flora' ),
				'fields' => array(
					array(
						'key'     => 'ruban.hero',
						'type'    => 'select',
						'label'   => __( 'The gift on the stage', 'yalla-flora' ),
						'desc'    => __( 'Shown in the leaf frame, tied with the ribbon. Choose one with a clean cut-out.', 'yalla-flora' ),
						'options' => yf_rb_admin_products(),
					),
					array(
						'key'     => 'ruban.tags',
						'type'    => 'multi',
						'label'   => __( 'The eight collection tags', 'yalla-flora' ),
						'desc'    => __( 'In this order. None chosen: the eight largest collections that say what is inside. A tag shows the category’s own picture (Products › Categories) when it has one.', 'yalla-flora' ),
						'options' => yf_rb_admin_categories(),
					),
					array(
						'key'     => 'ruban.flash_band',
						'type'    => 'seg',
						'label'   => __( 'The satin band, with no sale running', 'yalla-flora' ),
						'desc'    => __( 'During a flash sale (Marketing › Flash sales) the band always carries the sale.', 'yalla-flora' ),
						'options' => array(
							'offer' => __( 'Carries the first offer', 'yalla-flora' ),
							'none'  => __( 'Stays off', 'yalla-flora' ),
						),
					),
					array(
						'key'     => 'ruban.podium',
						'type'    => 'seg',
						'label'   => __( 'The best sellers’ podium', 'yalla-flora' ),
						'options' => array(
							'auto'     => __( 'Sales, then the Best sellers category', 'yalla-flora' ),
							'sales'    => __( 'Sales only', 'yalla-flora' ),
							'category' => __( 'The Best sellers category', 'yalla-flora' ),
						),
					),
					array(
						'key'   => 'ruban.pull',
						'type'  => 'number',
						'label' => __( 'Gifts per pull', 'yalla-flora' ),
						'desc'  => __( 'How many more gifts each pull of the ribbon tab brings.', 'yalla-flora' ),
						'min'   => 4,
						'max'   => 48,
						'step'  => 4,
					),
				),
			),
			array(
				'title'  => __( 'The app', 'yalla-flora' ),
				'desc'   => __( 'The app section shows once a store link is set in Flora Admin › App, with your perks and store buttons.', 'yalla-flora' ),
				'fields' => array(
					array(
						'key'   => 'ruban.app_title',
						'type'  => 'i18n',
						'label' => __( 'Heading', 'yalla-flora' ),
						'desc'  => __( 'Put words in {braces} for the apricot italic. Empty: “Send flowers from your phone”.', 'yalla-flora' ),
					),
					array(
						'key'   => 'ruban.app_lead',
						'type'  => 'i18n_area',
						'label' => __( 'Text under the heading', 'yalla-flora' ),
						'desc'  => __( 'Empty: no text.', 'yalla-flora' ),
					),
					array(
						'key'   => 'ruban.app_note',
						'type'  => 'i18n_area',
						'label' => __( 'Notification on the phone', 'yalla-flora' ),
						'desc'  => __( 'A sample of a notification your app really sends, shown beside the phone. Empty: no notification.', 'yalla-flora' ),
					),
				),
			),
		),
	);
	$view['tabs'] = $tabs;
	yf_admin_view( 'design', $view );
}
add_action( 'yf_admin_views', 'yf_rb_admin_tabs', 31 );
