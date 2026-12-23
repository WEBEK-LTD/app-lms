<?php
/**
 * Ruban's home sections in the builders (docs/RUBAN.md §12): each one is
 * registered with the theme's section registry as "rb-<type>", so it is a
 * Yalla Editor widget and an Elementor widget, "flora-rb-<type>" (category
 * "Flower shop"), with the same controls.
 *
 * - Every control is a per-instance override: empty means "the Design ›
 *   Ruban setting, else automatic". The settings keep their one set of
 *   keys and defaults (yf_defaults, switch.php; edited in Design › Ruban,
 *   admin.php): ruban.hero, ruban.pattern, ruban.names, ruban.tags,
 *   ruban.flash_band, ruban.podium, ruban.pull, ruban.app_title,
 *   ruban.app_lead, ruban.app_note. A widget's overrides are
 *   applied to those keys while it draws (the option_yf_settings filter),
 *   so the section parts read them as they read the settings.
 * - A widget draws its section's own part (template-parts/ruban/home/<id>),
 *   in a ribbon root of its own without the home's long run: bows tie, tags
 *   hang from their line, and nothing crosses text.
 * - Outside the Ruban template it still draws: Ruban's modules are loaded
 *   when needed, its tokens and the section's stylesheet and script come
 *   with it, and the markup sits in a scope (.rb) that carries them.
 * - Without WooCommerce, the product sections draw nothing.
 *
 * Reviews and the app draw Ruban's own parts (home/reviews.php, app.php),
 * from the core reviews and app modules' data, as on the home.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/* ------------------------------------------------------------------ */
/* The section types                                                   */
/* ------------------------------------------------------------------ */

/**
 * The types: id => [ title, description, icon, Elementor icon, needs WooCommerce ].
 *
 * @return array
 */
function yf_rb_editor_types() {
	return array(
		'hero'    => array( __( 'Ruban sentence and hero', 'yalla-flora' ), __( 'The send sentence the visitor completes, the live count in its seal, and the hero product in a leaf tied with a bow. Use one per page: only the first answers.', 'yalla-flora' ), 'redeem', 'eicon-header', false ),
		'today'   => array( __( 'Ruban arriving today', 'yalla-flora' ), __( 'What can reach the recipient on the chosen day, with the same-day countdown, as a rail of leaf cards. Use one per page: only the first answers.', 'yalla-flora' ), 'bolt', 'eicon-slider-push', true ),
		'moments' => array( __( 'Ruban moments and the card', 'yalla-flora' ), __( 'The occasions as phrases to say, with their real counts, and the card that writes itself.', 'yalla-flora' ), 'favorite', 'eicon-bullet-list', false ),
		'tags'    => array( __( 'Ruban collection tags', 'yalla-flora' ), __( 'The collections as paper gift tags hanging from a satin ribbon, with their real counts.', 'yalla-flora' ), 'sell', 'eicon-product-categories', true ),
		'flash'   => array( __( 'Ruban flash band and offers', 'yalla-flora' ), __( 'The flash sale on a satin band with its countdown and products, and the offers as paper cards. Hidden when there is nothing.', 'yalla-flora' ), 'timer', 'eicon-countdown', true ),
		'best'    => array( __( 'Ruban best sellers', 'yalla-flora' ), __( 'The three most sent gifts on hatbox pedestals, then the next six.', 'yalla-flora' ), 'workspace_premium', 'eicon-rating', true ),
		'shop'    => array( __( 'Ruban all gifts', 'yalla-flora' ), __( 'Every gift in leaf cards, with filter chips, sorting by arrival and the pull tab that loads more.', 'yalla-flora' ), 'storefront', 'eicon-products', true ),
		'reviews' => array( __( 'Ruban reviews', 'yalla-flora' ), __( 'The shop’s real reviews: the average, the bars and the sources, and the notes as a deck of cards. Hidden with no review.', 'yalla-flora' ), 'star', 'eicon-testimonial', false ),
		'app'     => array( __( 'Ruban app', 'yalla-flora' ), __( 'The app with its store buttons and QR, and a phone showing the visitor’s sentence, tied with a bow. Visitors see it once a store link is set or a store is marked as coming soon.', 'yalla-flora' ), 'smartphone', 'eicon-device-mobile', true ),
	);
}

/**
 * The controls of a type. Empty values keep the setting (or automatic).
 *
 * @param string $type Type.
 * @return array
 */
function yf_rb_editor_controls( $type ) {
	$c = static function ( $kind, $label, $default = '', array $extra = array() ) {
		return array_merge(
			array(
				'type'    => $kind,
				'label'   => $label,
				'default' => $default,
			),
			$extra
		);
	};
	$out = array();
	switch ( $type ) {
		case 'hero':
			$out = array(
				'hero'    => $c( 'number', __( 'Hero product (ID)', 'yalla-flora' ), '', array( 'help' => __( 'Empty: Design › Ruban, else the flowers that can arrive soonest for the visitor’s answers.', 'yalla-flora' ) ) ),
				'pattern' => $c( 'text', __( 'The sentence', 'yalla-flora' ), '', array( 'i18n' => true, 'help' => __( 'Keep {name}, {moment}, {area} and {when}. Empty: Design › Ruban, else the translated default.', 'yalla-flora' ) ) ),
				'names'   => $c( 'text', __( 'Example names, comma-separated', 'yalla-flora' ), '', array( 'i18n' => true, 'help' => __( 'Typed one after the other in the empty name. Empty: Design › Ruban.', 'yalla-flora' ) ) ),
			);
			break;
		case 'tags':
			$out = array(
				'tags' => $c( 'text', __( 'Collections (category IDs, comma-separated)', 'yalla-flora' ), '', array( 'help' => __( 'Up to eight. Empty: Design › Ruban, else the eight largest collections.', 'yalla-flora' ) ) ),
			);
			break;
		case 'flash':
			$out = array(
				'flash_band' => $c(
					'select',
					__( 'With no flash sale', 'yalla-flora' ),
					'',
					array(
						'options' => array(
							''      => __( 'As in Design › Ruban', 'yalla-flora' ),
							'offer' => __( 'The strongest offer runs on the band', 'yalla-flora' ),
							'none'  => __( 'No band, only the offers', 'yalla-flora' ),
						),
					)
				),
			);
			break;
		case 'best':
			$out = array(
				'podium' => $c(
					'select',
					__( 'Podium', 'yalla-flora' ),
					'',
					array(
						'options' => array(
							''         => __( 'As in Design › Ruban', 'yalla-flora' ),
							'auto'     => __( 'Sales, then the best sellers category', 'yalla-flora' ),
							'sales'    => __( 'Sales only', 'yalla-flora' ),
							'category' => __( 'The best sellers category only', 'yalla-flora' ),
						),
					)
				),
			);
			break;
		case 'app':
			$out = array(
				'app_title' => $c( 'text', __( 'Title', 'yalla-flora' ), '', array( 'i18n' => true, 'help' => __( 'Empty: Design › Ruban, else the default title.', 'yalla-flora' ) ) ),
				'app_lead'  => $c( 'textarea', __( 'Lead', 'yalla-flora' ), '', array( 'i18n' => true, 'help' => __( 'Empty: Design › Ruban, else none.', 'yalla-flora' ) ) ),
				'app_note'  => $c( 'text', __( 'Notification on the phone', 'yalla-flora' ), '', array( 'i18n' => true, 'help' => __( 'Empty: Design › Ruban, else none.', 'yalla-flora' ) ) ),
			);
			break;
		case 'shop':
			$out = array(
				'pull' => $c( 'number', __( 'Products per pull', 'yalla-flora' ), '', array( 'min' => 6, 'max' => 48, 'help' => __( 'Empty: Design › Ruban (24).', 'yalla-flora' ) ) ),
			);
			break;
	}
	$out['anchor'] = $c( 'text', __( 'Anchor (for links to #anchor)', 'yalla-flora' ), '', array( 'tab' => 'style' ) );
	return $out;
}

/**
 * A widget's overrides as settings: control => setting key, only the
 * ones that are not empty.
 *
 * @param string $type Type.
 * @param array  $s    Widget settings.
 * @return array<string,mixed>
 */
function yf_rb_editor_overrides( $type, array $s ) {
	$out  = array();
	$lang = function_exists( 'yf_lang' ) ? yf_lang() : 'en';
	$text = static function ( $v ) use ( $lang ) {
		if ( is_array( $v ) ) {
			$v = function_exists( 'yf_pick' ) ? yf_pick( $v, $lang ) : reset( $v );
		}
		return trim( (string) $v );
	};
	switch ( $type ) {
		case 'hero':
			if ( absint( $s['hero'] ?? 0 ) ) {
				$out['ruban.hero'] = absint( $s['hero'] );
			}
			foreach ( array( 'pattern', 'names' ) as $k ) {
				$v = $text( $s[ $k ] ?? '' );
				if ( '' !== $v && ( 'pattern' !== $k || ( false !== strpos( $v, '{name}' ) && false !== strpos( $v, '{when}' ) ) ) ) {
					$out[ 'ruban.' . $k ]             = $v;
					$out[ 'ruban.' . $k . '@' . $lang ] = $v;
				}
			}
			break;
		case 'tags':
			$ids = array_values( array_filter( array_map( 'absint', explode( ',', (string) ( $s['tags'] ?? '' ) ) ) ) );
			if ( $ids ) {
				$out['ruban.tags'] = array_slice( $ids, 0, 8 );
			}
			break;
		case 'flash':
			if ( in_array( $s['flash_band'] ?? '', array( 'offer', 'none' ), true ) ) {
				$out['ruban.flash_band'] = $s['flash_band'];
			}
			break;
		case 'best':
			if ( in_array( $s['podium'] ?? '', array( 'auto', 'sales', 'category' ), true ) ) {
				$out['ruban.podium'] = $s['podium'];
			}
			break;
		case 'app':
			foreach ( array( 'app_title', 'app_lead', 'app_note' ) as $k ) {
				$v = $text( $s[ $k ] ?? '' );
				if ( '' !== $v ) {
					$out[ 'ruban.' . $k ]             = $v;
					$out[ 'ruban.' . $k . '@' . $lang ] = $v;
				}
			}
			break;
		case 'shop':
			$n = absint( $s['pull'] ?? 0 );
			if ( $n ) {
				$out['ruban.pull'] = max( 6, min( 48, $n ) );
			}
			break;
	}
	return $out;
}

/* ------------------------------------------------------------------ */
/* Ruban's modules where Ruban is not the template                       */
/* ------------------------------------------------------------------ */

/**
 * Loads Ruban's modules when the template did not (a Ruban widget on
 * another template's page, or the REST routes its sections call):
 * front.php (with data.php and layout.php) and the sections' modules.
 * The page around the widget keeps its own body classes, assets and strip.
 */
function yf_rb_editor_boot() {
	static $done = false;
	if ( $done || ( function_exists( 'yf_rb_active' ) && yf_rb_active() && did_action( 'yf_rb_loaded' ) ) ) {
		return;
	}
	$done = true;
	if ( ! function_exists( 'yf_rb_js_config' ) ) {
		require_once YF_RB_DIR . 'front.php';
		remove_filter( 'body_class', 'yf_rb_body_class' );
		remove_action( 'wp_enqueue_scripts', 'yf_rb_assets', 30 );
		remove_action( 'wp_head', 'yf_rb_preload_fonts', 2 );
		if ( function_exists( 'yf_layout_promise_strip' ) && ! did_action( 'yf_after_header' ) ) {
			add_action( 'yf_after_header', 'yf_layout_promise_strip' );
		}
	}
	foreach ( array( 'moments', 'tags', 'flash', 'best', 'shop', 'reviews', 'app' ) as $sec ) {
		if ( is_readable( YF_RB_DIR . 'home-' . $sec . '.php' ) ) {
			require_once YF_RB_DIR . 'home-' . $sec . '.php';
		}
	}
}

/**
 * REST requests: the sections' routes exist whatever the template.
 */
function yf_rb_editor_rest_boot() {
	if ( ! ( function_exists( 'yf_rb_active' ) && yf_rb_active() ) ) {
		yf_rb_editor_boot();
	}
}
add_action( 'rest_api_init', 'yf_rb_editor_rest_boot', 1 );

/**
 * Whether this request draws a page that assets can load into (not an
 * admin, Ajax or REST render of one widget).
 *
 * @return bool
 */
function yf_rb_editor_can_enqueue() {
	return ! ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) );
}

/**
 * A Ruban widget's assets: the fonts, the tokens and base styles, the
 * ribbon engine and Ruban's script, and the section's own stylesheet and
 * script.
 *
 * @param string $type Type.
 */
function yf_rb_editor_assets( $type ) {
	// An admin, Ajax or REST render (a builder drawing one widget) has no page
	// to load into: the page around it loaded them (see the Elementor preview).
	if ( ! yf_rb_editor_can_enqueue() ) {
		return;
	}
	$active = function_exists( 'yf_rb_active' ) && yf_rb_active();
	if ( ! $active ) {
		wp_enqueue_style( 'yf-rb-fonts', YF_URI . 'assets/ruban/css/rb-fonts.css', array(), YF_VERSION );
		wp_enqueue_style( 'yf-rb', YF_URI . 'assets/ruban/css/rb-base.css', array( 'yf-base', 'yf-rb-fonts' ), YF_VERSION );
		if ( function_exists( 'yf_rb_tokens_css' ) && ! wp_style_is( 'yf-rb', 'done' ) ) {
			$tok = yf_rb_tokens_css();
			if ( '' !== $tok ) {
				wp_add_inline_style( 'yf-rb', $tok );
			}
		}
		wp_enqueue_script( 'yf-rb-ribbon', YF_URI . 'assets/js/ruban/ribbon.js', array(), YF_VERSION, true );
		if ( ! wp_script_is( 'yf-rb', 'enqueued' ) ) {
			wp_enqueue_script( 'yf-rb', YF_URI . 'assets/ruban/js/ruban.js', array( 'yf-rb-ribbon' ), YF_VERSION, true );
			if ( function_exists( 'yf_rb_js_config' ) ) {
				wp_localize_script( 'yf-rb', 'yfRb', yf_rb_js_config() );
			}
		}
	}
	wp_enqueue_style( 'yf-rb-editors', YF_URI . 'assets/ruban/css/rb-editors.css', array( 'yf-rb' ), YF_VERSION );
	if ( is_readable( YF_DIR . 'assets/ruban/css/rb-' . $type . '.css' ) ) {
		wp_enqueue_style( 'yf-rb-' . $type, YF_URI . 'assets/ruban/css/rb-' . $type . '.css', array( 'yf-rb' ), YF_VERSION );
	}
	if ( is_readable( YF_DIR . 'assets/ruban/js/rb-' . $type . '.js' ) && ! wp_script_is( 'yf-rb-' . $type, 'enqueued' ) ) {
		wp_enqueue_script( 'yf-rb-' . $type, YF_URI . 'assets/ruban/js/rb-' . $type . '.js', array( 'yf-rb' ), YF_VERSION, true );
		if ( 'shop' === $type && function_exists( 'yf_rb_shop_script_data' ) ) {
			yf_rb_shop_script_data();
		}
		if ( 'reviews' === $type && function_exists( 'yf_rb_reviews_script_data' ) ) {
			yf_rb_reviews_script_data();
		}
	}
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

/**
 * Applies a widget's overrides to the settings while it draws.
 *
 * @param array|null $over Overrides, or null to read them.
 * @return array
 */
function yf_rb_editor_current( $over = null ) {
	static $cur = array();
	if ( null !== $over ) {
		$cur = $over;
	}
	return $cur;
}

/**
 * The option filter that carries the overrides.
 *
 * @param mixed $v The saved settings.
 * @return mixed
 */
function yf_rb_editor_option( $v ) {
	$over = yf_rb_editor_current();
	return $over && is_array( $v ) ? array_merge( $v, $over ) : ( $over ? $over : $v );
}

/**
 * Gives the ids of a second (third…) widget of the same type their own
 * suffix, with the references that point at them.
 *
 * @param string     $html  Markup.
 * @param int|string $count How many of this type were drawn before, or
 *                          (in a builder's canvas) the widget's own id.
 * @return string
 */
function yf_rb_editor_unique_ids( $html, $count ) {
	if ( is_string( $count ) && '' !== $count ) {
		$sfx = '-' . sanitize_html_class( $count );
	} elseif ( (int) $count < 1 ) {
		return $html;
	} else {
		$sfx = '-' . ( (int) $count + 1 );
	}
	preg_match_all( '/\sid="([A-Za-z][\w-]*)"/', $html, $m );
	foreach ( array_unique( $m[1] ) as $id ) {
		$q    = preg_quote( $id, '/' );
		$html = (string) preg_replace( '/(\s(?:id|for|aria-labelledby|aria-controls|aria-describedby)="(?:[^"]*\s)?)' . $q . '(?=[\s"])/', '${1}' . $id . $sfx, $html );
		$html = str_replace( 'url(#' . $id . ')', 'url(#' . $id . $sfx . ')', $html );
		$html = str_replace( 'href="#' . $id . '"', 'href="#' . $id . $sfx . '"', $html );
	}
	return $html;
}

/**
 * Draws a Ruban section typed in a builder.
 *
 * @param string $type Type.
 * @param array  $args Registry arguments (s, ctx, uid).
 * @return string
 */
function yf_rb_editor_render( $type, array $args ) {
	$types = yf_rb_editor_types();
	if ( ! isset( $types[ $type ] ) || ( $types[ $type ][4] && ! yf_wc() ) ) {
		return '';
	}
	static $drawn = array();
	$s    = (array) ( $args['s'] ?? array() );
	$ctx  = (array) ( $args['ctx'] ?? array() );
	$edit = ! empty( $ctx['edit'] );
	yf_rb_editor_boot();
	if ( ! function_exists( 'yf_rb_state' ) ) {
		return '';
	}
	// The section's script first: a part may hand it data while it draws
	// (wp_localize_script in home/moments.php).
	yf_rb_editor_assets( $type );
	yf_rb_editor_current( yf_rb_editor_overrides( $type, $s ) );
	add_filter( 'option_' . YF_OPTION, 'yf_rb_editor_option', 99 );
	$st = yf_rb_state();
	ob_start();
	yf_part( 'ruban/home/' . $type, array( 'state' => $st ) );
	$html = trim( (string) ob_get_clean() );
	remove_filter( 'option_' . YF_OPTION, 'yf_rb_editor_option', 99 );
	yf_rb_editor_current( array() );
	if ( '' === $html ) {
		return '';
	}
	// A canvas draws one widget per request when it changes: its ids take
	// the widget's own id there, so they stay unique on the page.
	$el               = (string) ( $ctx['el'] ?? '' );
	$html             = yf_rb_editor_unique_ids( $html, $edit && '' !== $el ? $el : (int) ( $drawn[ $type ] ?? 0 ) );
	$drawn[ $type ] = (int) ( $drawn[ $type ] ?? 0 ) + 1;
	$anchor = sanitize_html_class( (string) ( $s['anchor'] ?? '' ) );
	$away   = ! ( function_exists( 'yf_rb_active' ) && yf_rb_active() );
	$out    = '<div class="rb rb-ed rb-ed--' . esc_attr( $type ) . ( $edit ? ' rb-ed--edit' : '' ) . ( $away ? ' rb-ed--away' : '' ) . '"' . ( '' !== $anchor ? ' id="' . esc_attr( $anchor ) . '"' : '' ) . ' data-rb-ribbon-root data-rb-runs="' . esc_attr( (string) wp_json_encode( array( 'main' => array( 'media' => 'not all' ) ) ) ) . '"' . ( $edit ? ' data-rb-ed-edit' : '' ) . '>';
	$out   .= $html . '</div>';
	if ( $edit && yf_rb_editor_can_enqueue() && ! wp_script_is( 'yf-rb-editors', 'enqueued' ) ) {
		// In a builder's canvas everything shows its final state.
		wp_enqueue_script( 'yf-rb-editors', YF_URI . 'assets/ruban/js/rb-editors.js', array( 'yf-rb-ribbon' ), YF_VERSION, false );
	}
	return $out;
}

/**
 * Registers the Ruban sections with the theme's registry.
 */
function yf_rb_register_sections() {
	if ( ! function_exists( 'yf_register_section' ) ) {
		return;
	}
	foreach ( yf_rb_editor_types() as $type => $d ) {
		yf_register_section(
			'rb-' . $type,
			array(
				'title'    => $d[0],
				'desc'     => $d[1],
				'icon'     => $d[2],
				'eicon'    => $d[3],
				'keywords' => array( 'ruban', 'ribbon', $type ),
				'common'   => false,
				'home'     => false,
				'controls' => yf_rb_editor_controls( $type ),
				'render'   => static function ( $args ) use ( $type ) {
					return yf_rb_editor_render( $type, (array) $args );
				},
			)
		);
	}
}
add_action( 'yf_sections_register', 'yf_rb_register_sections', 20 );

/**
 * A builder's canvas draws a widget dropped in (or changed) later over Ajax
 * or REST, where nothing can be enqueued: the canvas loads every Ruban
 * widget's assets up front, and shows them settled (rb-editors.js).
 */
function yf_rb_editor_canvas_assets() {
	yf_rb_editor_boot();
	foreach ( yf_rb_editor_types() as $type => $d ) {
		if ( ! $d[4] || yf_wc() ) {
			yf_rb_editor_assets( $type );
		}
	}
	wp_enqueue_script( 'yf-rb-editors', YF_URI . 'assets/ruban/js/rb-editors.js', array( 'yf-rb-ribbon' ), YF_VERSION, false );
}

/**
 * In Elementor's preview, after the template's own assets (Ruban's at 30).
 */
function yf_rb_editor_elementor_preview_init() {
	add_action( 'wp_enqueue_scripts', 'yf_rb_editor_canvas_assets', 35 );
}
add_action( 'elementor/preview/init', 'yf_rb_editor_elementor_preview_init' );

/**
 * In the Yalla Editor's canvas, likewise.
 */
function yf_rb_editor_yalla_preview() {
	if ( function_exists( 'yalla_editor_preview_id' ) && yalla_editor_preview_id() ) {
		yf_rb_editor_canvas_assets();
	}
}
add_action( 'wp_enqueue_scripts', 'yf_rb_editor_yalla_preview', 35 );
