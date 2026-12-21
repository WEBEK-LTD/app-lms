<?php
/**
 * Ruban's data: the send sentence (its pattern, placeholders, moments,
 * areas), the state of the visitor's intent with its live search, the
 * same-day cutoff and the leaf tints. Every number comes from the shop's
 * own data (docs/RUBAN.md §13).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The sentence pattern in the current language, with {name}, {moment},
 * {area} and {when}.
 *
 * @return string
 */
function yf_rb_pattern() {
	$own = trim( (string) yf_opt_t( 'ruban.pattern', '' ) );
	if ( '' !== $own && false !== strpos( $own, '{name}' ) && false !== strpos( $own, '{when}' ) ) {
		return $own;
	}
	/* translators: the send sentence. Keep {name}, {moment}, {area} and {when}; reorder them as your language needs. */
	return __( 'Flowers for {name}, to say {moment}, in {area}, {when}.', 'yalla-flora' );
}

/**
 * The sentence as lines: each line is the words before a blank, the blank
 * and the punctuation right after it.
 *
 * @return array<int,array{before:string,key:string,after:string}>
 */
function yf_rb_sentence_lines() {
	$parts = preg_split( '/\{(name|moment|area|when)\}/', yf_rb_pattern(), -1, PREG_SPLIT_DELIM_CAPTURE );
	$lines = array();
	$n     = count( $parts );
	for ( $i = 1; $i < $n; $i += 2 ) {
		$before = $parts[ $i - 1 ];
		if ( $lines ) {
			// The punctuation that follows the previous blank stays with it.
			if ( preg_match( '/^([^\p{L}\p{N}]*?)(\s.*)?$/us', $before, $m ) ) {
				$lines[ count( $lines ) - 1 ]['after'] .= $m[1];
				$before = isset( $m[2] ) ? $m[2] : '';
			}
		}
		$lines[] = array(
			'before' => trim( $before ),
			'key'    => $parts[ $i ],
			'after'  => '',
		);
	}
	if ( $lines && isset( $parts[ $n - 1 ] ) ) {
		$lines[ count( $lines ) - 1 ]['after'] .= rtrim( $parts[ $n - 1 ] );
	}
	return $lines;
}

/**
 * Example names the empty name types, one after the other.
 *
 * @return string[]
 */
function yf_rb_names() {
	$own  = trim( (string) yf_opt_t( 'ruban.names', '' ) );
	/* translators: example first names typed in the empty name of the send sentence, separated by commas. */
	$list = '' !== $own ? $own : __( 'Nadia, Mum, Sara, Dad, Yasmine', 'yalla-flora' );
	return array_values( array_filter( array_map( 'trim', preg_split( '/[,،]/u', $list ) ) ) );
}

/**
 * The default "to say" phrase of the usual occasions.
 *
 * @param string $slug Occasion slug.
 * @return string
 */
function yf_rb_say_default( $slug ) {
	$map = array(
		'love'       => __( 'I love you', 'yalla-flora' ),
		'romance'    => __( 'I love you', 'yalla-flora' ),
		'birthday'   => __( 'Happy birthday', 'yalla-flora' ),
		'get-well'   => __( 'Get well soon', 'yalla-flora' ),
		'new-baby'   => __( 'Welcome, little one', 'yalla-flora' ),
		'corporate'  => __( 'Thank you, team', 'yalla-flora' ),
		'seasonal'   => __( 'Season’s greetings', 'yalla-flora' ),
		'thank-you'  => __( 'Thank you', 'yalla-flora' ),
		'sympathy'   => __( 'With sympathy', 'yalla-flora' ),
		'congrats'   => __( 'Congratulations', 'yalla-flora' ),
		'mothers-day' => __( 'Happy Mother’s Day', 'yalla-flora' ),
	);
	return $map[ $slug ] ?? '';
}

/**
 * The occasions as moments: slug => {slug, name, say, count}. Only
 * occasions with products; the phrase is the owner's, then the default,
 * then the occasion's name.
 *
 * @return array<string,array{slug:string,name:string,say:string,count:int}>
 */
function yf_rb_moments() {
	static $cache = array();
	$lang = yf_lang();
	if ( isset( $cache[ $lang ] ) ) {
		return $cache[ $lang ];
	}
	$own = array();
	foreach ( (array) yf_opt( 'ruban.moments', array() ) as $row ) {
		if ( is_array( $row ) && ! empty( $row['slug'] ) ) {
			$say = is_array( $row['say'] ?? null ) ? yf_pick( $row['say'] ) : (string) ( $row['say'] ?? '' );
			if ( '' !== trim( $say ) ) {
				$own[ sanitize_title( (string) $row['slug'] ) ] = trim( $say );
			}
		}
	}
	$out = array();
	if ( function_exists( 'yf_send_occasions' ) && yf_wc() ) {
		foreach ( yf_send_occasions() as $slug => $name ) {
			$ids   = function_exists( 'yf_send_occasion_ids' ) ? (array) yf_send_occasion_ids( $slug ) : array();
			$count = count( $ids );
			if ( ! $count ) {
				continue;
			}
			$say = $own[ $slug ] ?? yf_rb_say_default( $slug );
			$out[ $slug ] = array(
				'slug'  => (string) $slug,
				'name'  => (string) $name,
				'say'   => '' !== $say ? $say : (string) $name,
				'count' => $count,
			);
		}
	}
	uasort(
		$out,
		static function ( $a, $b ) {
			return $b['count'] <=> $a['count'];
		}
	);
	$cache[ $lang ] = $out;
	return $out;
}

/**
 * The delivery areas grouped by city: city name => list of
 * {path, name, fee, free}. Fees in the visitor's currency, as text.
 *
 * @return array<string,array<int,array{path:string,name:string,fee:string,free:string}>>
 */
function yf_rb_areas() {
	if ( ! function_exists( 'yf_delivery_zones_public' ) ) {
		return array();
	}
	$out  = array();
	$walk = static function ( array $nodes, array $names ) use ( &$walk, &$out ) {
		foreach ( $nodes as $n ) {
			$here = array_merge( $names, array( (string) $n['name'] ) );
			if ( ! empty( $n['children'] ) ) {
				$walk( (array) $n['children'], $here );
				continue;
			}
			$city           = count( $here ) > 1 ? $here[ count( $here ) - 2 ] : $here[0];
			$out[ $city ][] = array(
				'path' => (string) $n['path'],
				'name' => (string) $n['name'],
				'fee'  => (string) ( $n['priceText'] ?? '' ),
				'free' => (string) ( $n['freeText'] ?? '' ),
			);
		}
	};
	$walk( yf_delivery_zones_public(), array() );
	return $out;
}

/**
 * Short hours of a slot: "13–16 h" (minutes when not on the hour).
 *
 * @param string $start H:i.
 * @param string $end   H:i.
 * @return string
 */
function yf_rb_hours( $start, $end ) {
	$f = static function ( $t ) {
		$t = (string) $t;
		return ':00' === substr( $t, -3 ) ? (string) (int) substr( $t, 0, 2 ) : ltrim( substr( $t, 0, 2 ), '0' ) . ':' . substr( $t, 3, 2 );
	};
	if ( '' === (string) $start ) {
		return '';
	}
	/* translators: 1: start hour, 2: end hour, e.g. "13–16 h" */
	return sprintf( __( '%1$s–%2$s h', 'yalla-flora' ), $f( $start ), $f( $end ) );
}

/**
 * The day for the sentence, starting lower-case where the language has
 * capitals ("today", "tomorrow", "Tue 22 Dec").
 *
 * @param string $date Y-m-d.
 * @return string
 */
function yf_rb_day_word( $date ) {
	$d = yf_delivery_date_obj( (string) $date );
	if ( ! $d ) {
		return '';
	}
	$diff = (int) yf_now()->setTime( 0, 0 )->diff( $d )->format( '%r%a' );
	if ( 0 === $diff ) {
		return __( 'today', 'yalla-flora' );
	}
	if ( 1 === $diff ) {
		return __( 'tomorrow', 'yalla-flora' );
	}
	/* translators: a short date in the sentence, PHP date format: "D j M" gives "Tue 22 Dec". */
	return wp_date( __( 'D j M', 'yalla-flora' ), $d->getTimestamp(), wp_timezone() );
}

/**
 * "today, 13–16 h" for the sentence.
 *
 * @param string     $date Y-m-d.
 * @param array|null $slot Slot {start, end}.
 * @return string
 */
function yf_rb_when_text( $date, $slot ) {
	$day = yf_rb_day_word( $date );
	if ( '' === $day ) {
		return '';
	}
	$h = is_array( $slot ) && ! empty( $slot['start'] ) ? yf_rb_hours( $slot['start'], $slot['end'] ?? '' ) : '';
	/* translators: 1: day ("today"), 2: hours ("13–16 h") */
	return '' !== $h ? sprintf( __( '%1$s, %2$s', 'yalla-flora' ), $day, $h ) : $day;
}

/**
 * The zone the strip and the defaults speak of: the visitor's area, else
 * the shop's promise zone (its main city).
 *
 * @param string $path Area path or ''.
 * @return array|null Resolved zone.
 */
function yf_rb_zone( $path = '' ) {
	if ( ! function_exists( 'yf_delivery_zone' ) ) {
		return null;
	}
	$z = '' !== $path ? yf_delivery_zone( $path ) : null;
	if ( $z && ! empty( $z['enabled'] ) ) {
		return $z;
	}
	return function_exists( 'yf_delivery_promise_zone' ) ? yf_delivery_promise_zone() : null;
}

/**
 * A zone's own name (its last level), in the current language.
 *
 * @param array|null $zone Resolved zone.
 * @return string
 */
function yf_rb_zone_name( $zone ) {
	if ( ! is_array( $zone ) || empty( $zone['nodes'] ) ) {
		return '';
	}
	$last = end( $zone['nodes'] );
	return is_array( $last ) ? (string) yf_pick( $last['name'] ?? '' ) : '';
}

/**
 * Same-day ordering: the timestamp it closes today for a zone, or 0 when
 * today is not (or no longer) possible.
 *
 * @param array|null $zone Resolved zone.
 * @return int
 */
function yf_rb_cutoff_ts( $zone ) {
	if ( ! function_exists( 'yf_delivery_day' ) ) {
		return 0;
	}
	$now   = yf_now();
	$today = yf_delivery_day( $now->format( 'Y-m-d' ), $zone, $now, true );
	if ( empty( $today['open'] ) ) {
		return 0;
	}
	$cut = is_array( $zone ) && ! empty( $zone['cutoff'] ) ? (string) $zone['cutoff'] : (string) ( yf_delivery_rules()['cutoff'] ?? '' );
	if ( ! preg_match( '/^\d{2}:\d{2}$/', $cut ) ) {
		return 0;
	}
	$ts = $now->setTime( (int) substr( $cut, 0, 2 ), (int) substr( $cut, 3, 2 ) )->getTimestamp();
	return $ts > $now->getTimestamp() ? $ts : 0;
}

/**
 * The visitor's send state: the intent, its live search and the words
 * every part of the page shares. Computed once per request.
 *
 * @return array
 */
function yf_rb_state() {
	static $st = null;
	if ( null !== $st ) {
		return $st;
	}
	$on     = function_exists( 'yf_send_on' ) && yf_send_on();
	$intent = $on ? (array) yf_send_intent() : array();
	$intent = wp_parse_args(
		$intent,
		array(
			'name'     => '',
			'zone'     => '',
			'date'     => '',
			'slot'     => '',
			'occasion' => '',
		)
	);
	$res    = $on ? yf_send_search(
		array(
			'zone'     => $intent['zone'],
			'date'     => $intent['date'],
			'occasion' => $intent['occasion'],
			'sort'     => 'popular',
			'per_page' => 12,
		)
	) : array();
	$zone   = yf_rb_zone( $intent['zone'] );
	$moms   = yf_rb_moments();
	$slot   = null;
	$date   = (string) ( $res['date']['date'] ?? $intent['date'] );
	if ( $on && '' !== $date ) {
		$day = yf_delivery_day( $date, $intent['zone'] ? yf_delivery_zone( $intent['zone'] ) : null, null, true );
		foreach ( (array) ( $day['slots'] ?? array() ) as $s ) {
			if ( '' !== $intent['slot'] && $s['id'] === $intent['slot'] && ! empty( $s['available'] ) ) {
				$slot = $s;
				break;
			}
		}
		if ( ! $slot && '' !== $intent['slot'] ) {
			$intent['slot'] = '';
		}
	}
	$st = array(
		'on'       => $on,
		'intent'   => $intent,
		'res'      => $res,
		'zone'     => $zone,
		'area'     => '' !== $intent['zone'] ? yf_rb_zone_name( yf_delivery_zone( $intent['zone'] ) ) : '',
		'city'     => yf_rb_zone_name( function_exists( 'yf_delivery_promise_zone' ) ? yf_delivery_promise_zone() : null ),
		'moment'   => '' !== $intent['occasion'] && isset( $moms[ $intent['occasion'] ] ) ? yf_rb_say_in_text( $moms[ $intent['occasion'] ]['say'] ) : '',
		'slot'     => $slot,
		'date'     => $date,
		'when'     => '' !== $intent['date'] ? yf_rb_when_text( $date, $slot ) : '',
		'count'    => (int) ( $res['total'] ?? 0 ),
		'cutoff'   => yf_rb_cutoff_ts( $zone ),
		'all'      => yf_rb_all_count(),
	);
	return $st;
}

/**
 * How many products the shop shows (published, visible in the catalogue).
 *
 * @return int
 */
function yf_rb_all_count() {
	if ( ! yf_wc() ) {
		return 0;
	}
	$key = 'yf_rb_all_' . ( function_exists( 'yf_send_version' ) ? yf_send_version() : '0' );
	$n   = get_transient( $key );
	if ( false === $n ) {
		$q = new WP_Query(
			array(
				'post_type'      => 'product',
				'post_status'    => 'publish',
				'posts_per_page' => 1,
				'fields'         => 'ids',
				'no_found_rows'  => false,
				'tax_query'      => WC()->query->get_tax_query(), // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- counted once, cached.
			)
		);
		$n = (int) $q->found_posts;
		set_transient( $key, $n, HOUR_IN_SECONDS );
	}
	return (int) $n;
}

/**
 * A colour mixed towards white.
 *
 * @param string $hex Colour.
 * @param float  $t   0..1 towards white.
 * @return string
 */
function yf_rb_mix_white( $hex, $t ) {
	$hex = ltrim( (string) $hex, '#' );
	if ( ! preg_match( '/^[0-9a-f]{6}$/i', $hex ) ) {
		return '';
	}
	$c = array_map( 'hexdec', str_split( $hex, 2 ) );
	$m = array_map(
		static function ( $v ) use ( $t ) {
			return (int) round( $v + ( 255 - $v ) * $t );
		},
		$c
	);
	return sprintf( '#%02x%02x%02x', $m[0], $m[1], $m[2] );
}

/**
 * The leaf tint of a product: its own colour (_yf_rgb) at 82% and 90%
 * towards white. Empty when unknown (the frame keeps the lilac).
 *
 * @param int $id Product id.
 * @return array{0:string,1:string}|array{}
 */
function yf_rb_tint( $id ) {
	$hex = (string) get_post_meta( (int) $id, '_yf_rgb', true );
	$a   = yf_rb_mix_white( $hex, .82 );
	return '' !== $a ? array( $a, yf_rb_mix_white( $hex, .9 ) ) : array();
}

/**
 * Ruban's extra fields on a product of the send answer: colour, cut-out,
 * prices as text, and whether it can go straight into the bag.
 *
 * @param int $id Product id.
 * @return array
 */
function yf_rb_product_extra( $id ) {
	if ( ! function_exists( 'wc_get_product' ) ) {
		return array();
	}
	$p = wc_get_product( (int) $id );
	if ( ! $p ) {
		return array();
	}
	$cut = function_exists( 'yf_img_product_cutout' ) ? yf_img_product_cutout( $id ) : null;
	$ok  = is_array( $cut ) && ! empty( $cut['url'] );
	$txt = static function ( $html ) {
		// WooCommerce's screen-reader words ("Price range: …") are not part of the visible price.
		$html = preg_replace( '#<span[^>]*class="[^"]*screen-reader-text[^"]*"[^>]*>.*?</span>#is', '', (string) $html );
		return trim( preg_replace( '/\s+/u', ' ', html_entity_decode( wp_strip_all_tags( (string) $html ), ENT_QUOTES, 'UTF-8' ) ) );
	};
	$sale  = $p->is_on_sale() && $p->is_type( 'simple' );
	$price = $p->is_type( 'simple' ) ? $txt( wc_price( wc_get_price_to_display( $p ) ) ) : $txt( $p->get_price_html() );
	$tint  = yf_rb_tint( $id );
	return array(
		'rgb'  => (string) get_post_meta( (int) $id, '_yf_rgb', true ),
		'tint' => $tint,
		'cut'  => $ok ? array(
			'url' => (string) ( $cut['url_sm'] ?? $cut['url'] ),
			'big' => (string) $cut['url'],
			'w'   => (int) ( $cut['w'] ?? 0 ),
			'h'   => (int) ( $cut['h'] ?? 0 ),
		) : null,
		'price' => $price,
		'old'   => $sale ? $txt( wc_price( wc_get_price_to_display( $p, array( 'price' => $p->get_regular_price() ) ) ) ) : '',
		'add'   => $p->is_type( 'simple' ) && $p->is_purchasable() && $p->is_in_stock(),
	);
}

/**
 * A delivery day as it reads inside a sentence: "today", "tomorrow", or the
 * date as the delivery module writes it.
 *
 * @param string $date  Y-m-d.
 * @param string $label The delivery module's label for it.
 * @return string
 */
function yf_rb_day_in_text( $date, $label ) {
	$d = yf_delivery_date_obj( (string) $date );
	if ( $d ) {
		$diff = (int) yf_now()->setTime( 0, 0 )->diff( $d )->format( '%r%a' );
		if ( $diff >= 0 && $diff <= 1 ) {
			return yf_rb_day_word( $date );
		}
	}
	return (string) $label;
}

/**
 * A moment's phrase inside the sentence: French and other languages write
 * it lower-case there ("pour dire je t'aime"); English keeps its capitals.
 *
 * @param string $say Phrase.
 * @return string
 */
function yf_rb_say_in_text( $say ) {
	$say = (string) $say;
	if ( '' === $say || in_array( yf_lang(), array( 'en', 'ar' ), true ) ) {
		return $say;
	}
	return mb_strtolower( mb_substr( $say, 0, 1 ) ) . mb_substr( $say, 1 );
}


/**
 * Is a product flowers? It sits in a flower category: roses, lilies,
 * tulips, orchids, peonies, vase arrangements, flower boxes… (not a
 * "flowers and chocolates" combination). Filter yf_rb_is_flowers.
 *
 * @param int $id Product id.
 * @return bool
 */
function yf_rb_is_flowers( $id ) {
	static $cache = array();
	$id = (int) $id;
	if ( ! isset( $cache[ $id ] ) ) {
		$yes = false;
		foreach ( (array) wp_get_post_terms( $id, 'product_cat', array( 'fields' => 'slugs' ) ) as $slug ) {
			if ( preg_match( '/(rose|lil(y|ies)|tulip|orchid|peon|vase|box-flower|fleur|flower(?!s?-(chocolate|cake|teddy)))/', (string) $slug ) ) {
				$yes = true;
				break;
			}
		}
		/**
		 * Filters whether a product counts as flowers (the hero is flowers first).
		 *
		 * @param bool $yes Flowers.
		 * @param int  $id  Product id.
		 */
		$cache[ $id ] = (bool) apply_filters( 'yf_rb_is_flowers', $yes, $id );
	}
	return $cache[ $id ];
}

/**
 * The hero: the owner's choice; else, among the gifts that can arrive for
 * the answers (best sellers first), the first flowers with a cut-out; else
 * any gift with a cut-out.
 *
 * @param array $st State (yf_rb_state()).
 * @return array|null Product as in the send answer.
 */
function yf_rb_hero( array $st ) {
	if ( ! yf_wc() ) {
		return null;
	}
	$prods = (array) ( $st['res']['products'] ?? array() );
	$own   = (int) yf_opt( 'ruban.hero', 0 );
	if ( $own && wc_get_product( $own ) ) {
		foreach ( $prods as $p ) {
			if ( (int) $p['id'] === $own ) {
				return $p;
			}
		}
		// Not on the first page of the answer: its own earliest arrival on the chosen day.
		$earliest = null;
		$date     = (string) ( $st['date'] ?? '' );
		if ( '' !== $date && function_exists( 'yf_delivery_day' ) ) {
			$zone = '' !== $st['intent']['zone'] ? yf_delivery_zone( $st['intent']['zone'] ) : null;
			$lead = function_exists( 'yf_delivery_product_lead' ) ? yf_delivery_product_lead( wc_get_product( $own ) ) : 0;
			$day  = yf_delivery_day( $date, $zone, null, true, false, $lead );
			if ( ! empty( $day['open'] ) && ! empty( $day['first'] ) ) {
				$earliest = array(
					'date'  => $date,
					'label' => yf_delivery_date_label( $date ),
					'slot'  => array(
						'id'    => (string) $day['first']['id'],
						'label' => (string) $day['first']['label'],
						'start' => (string) $day['first']['start'],
						'end'   => (string) $day['first']['end'],
					),
				);
			}
		}
		return array(
			'id'       => $own,
			'name'     => function_exists( 'yf_tr_post' ) && '' !== (string) yf_tr_post( $own, 'title' ) ? (string) yf_tr_post( $own, 'title' ) : get_the_title( $own ),
			'url'      => (string) get_permalink( $own ),
			'earliest' => $earliest,
		);
	}
	$has_cut = static function ( $p ) {
		$x = yf_rb_product_extra( (int) $p['id'] );
		return ! empty( $x['cut'] );
	};
	foreach ( $prods as $p ) {
		if ( yf_rb_is_flowers( (int) $p['id'] ) && $has_cut( $p ) ) {
			return $p;
		}
	}
	// Further down the same answer.
	if ( function_exists( 'yf_send_search' ) && (int) ( $st['res']['total'] ?? 0 ) > count( $prods ) ) {
		$more = yf_send_search(
			array(
				'zone'     => $st['intent']['zone'],
				'date'     => $st['intent']['date'],
				'occasion' => $st['intent']['occasion'],
				'sort'     => 'popular',
				'per_page' => 48,
			)
		);
		foreach ( (array) ( $more['products'] ?? array() ) as $p ) {
			if ( yf_rb_is_flowers( (int) $p['id'] ) && $has_cut( $p ) ) {
				return $p;
			}
		}
	}
	foreach ( $prods as $p ) {
		if ( $has_cut( $p ) ) {
			return $p;
		}
	}
	return $prods ? $prods[0] : null;
}

/**
 * When a product arrives, as the page says it: the chosen slot when the
 * product can make it (its earliest slot that day starts no later), else
 * its own earliest slot.
 *
 * @param array|null $earliest The product's {date, label, slot}.
 * @return array|null {date, label, slot}
 */
function yf_rb_arrival( $earliest ) {
	if ( ! is_array( $earliest ) || empty( $earliest['date'] ) ) {
		return $earliest;
	}
	$st   = yf_rb_state();
	$want = $st['slot'];
	$own  = $earliest['slot'] ?? null;
	if ( is_array( $want ) && $earliest['date'] === $st['date'] && is_array( $own ) && strcmp( (string) $own['start'], (string) $want['start'] ) <= 0 ) {
		$earliest['slot'] = array(
			'id'    => (string) $want['id'],
			'label' => (string) $want['label'],
			'start' => (string) $want['start'],
			'end'   => (string) $want['end'],
		);
	}
	return $earliest;
}

/**
 * The plural forms of a counted string in the current language, for the
 * script: one sample per form (English and French n = 1, 2; Arabic n = 0,
 * 1, 2, 3, 11, 100), each passed through _n() so the .po file decides.
 *
 * @param string $single Singular.
 * @param string $plural Plural.
 * @return string[]
 */
function yf_rb_plural_forms( $single, $plural ) {
	$samples = 'ar' === yf_lang() ? array( 0, 1, 2, 3, 11, 100 ) : array( 1, 2 );
	$out     = array();
	foreach ( $samples as $n ) {
		$out[] = _n( $single, $plural, $n, 'yalla-flora' ); // phpcs:ignore WordPress.WP.I18n.NonSingularStringLiteralSingular,WordPress.WP.I18n.NonSingularStringLiteralPlural -- literals are passed in by yf_rb_js_plurals().
	}
	return $out;
}

