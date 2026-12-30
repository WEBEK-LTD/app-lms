<?php
/**
 * What the campaign screens and the studio ask the server. One address
 * (admin-ajax.php?action=yf_cmp), what to do in "do", its input as JSON in
 * "in". Each yf_cmp_do_…() below answers one of them with an array, or with a
 * WP_Error whose words the screen shows.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Answers a request.
 */
function yf_cmp_ajax() {
	nocache_headers();
	if ( ! check_ajax_referer( 'yf_cmp', 'nonce', false ) || ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error(
			array(
				'code' => 'door',
				'text' => __( 'You have been signed out. Sign in again in another tab, then try once more: nothing you wrote is lost.', 'yalla-flora' ),
			),
			403
		);
	}
	$do = isset( $_POST['do'] ) ? sanitize_key( wp_unslash( $_POST['do'] ) ) : '';
	$in = isset( $_POST['in'] ) ? json_decode( wp_unslash( $_POST['in'] ), true ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON: each part is checked where it is used.
	$fn = 'yf_cmp_do_' . $do;
	if ( '' === $do || ! function_exists( $fn ) ) {
		wp_send_json_error( array( 'code' => 'unknown', 'text' => __( 'Something went wrong. Please try again.', 'yalla-flora' ) ), 400 );
	}
	$out = $fn( is_array( $in ) ? $in : array() );
	if ( is_wp_error( $out ) ) {
		wp_send_json_error(
			array_merge(
				(array) $out->get_error_data(),
				array(
					'code' => $out->get_error_code(),
					'text' => $out->get_error_message(),
				)
			)
		);
	}
	wp_send_json_success( $out );
}
add_action( 'wp_ajax_yf_cmp', 'yf_cmp_ajax' );

/**
 * A fresh key for a screen left open overnight (as WordPress does for its own editor).
 */
function yf_cmp_ajax_nonce() {
	nocache_headers();
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( '', '', array( 'response' => 403 ) );
	}
	wp_send_json_success( array( 'nonce' => wp_create_nonce( 'yf_cmp' ) ) );
}
add_action( 'wp_ajax_yf_cmp_nonce', 'yf_cmp_ajax_nonce' );

/**
 * A number from the input.
 *
 * @param array  $in Input.
 * @param string $k  Key.
 * @return int
 */
function yf_cmp_in_id( array $in, $k = 'id' ) {
	return isset( $in[ $k ] ) && is_scalar( $in[ $k ] ) ? absint( $in[ $k ] ) : 0;
}

/**
 * A word from the input.
 *
 * @param array  $in  Input.
 * @param string $k   Key.
 * @param int    $max Characters.
 * @return string
 */
function yf_cmp_in_word( array $in, $k, $max = 200 ) {
	return isset( $in[ $k ] ) && is_scalar( $in[ $k ] ) ? yf_cmp_line( (string) $in[ $k ], $max ) : '';
}

/**
 * Something the shop opened that is no longer there.
 *
 * @return WP_Error
 */
function yf_cmp_gone() {
	return new WP_Error( 'gone', __( 'It is no longer there: it may have been deleted in another tab.', 'yalla-flora' ) );
}

/* ------------------------------------------------------- making and saving */

/**
 * A new draft: from a ready design, one of the shop's own, an earlier email, or empty.
 *
 * @param array $in from (starter:<id> | design:<id> | email:<id> | blank), look, name, as (design: save it as one of the shop's own).
 * @return array|WP_Error
 */
function yf_cmp_do_create( array $in ) {
	$from = yf_cmp_in_word( $in, 'from', 60 );
	$look = yf_cmp_in_word( $in, 'look', 30 );
	$look = isset( yf_cmp_looks()[ $look ] ) ? $look : '';
	$name = yf_cmp_in_word( $in, 'name', 180 );
	$aud  = array();
	list( $what, $id ) = array_pad( explode( ':', $from, 2 ), 2, '' );
	if ( 'starter' === $what ) {
		$d = yf_cmp_starter( $id, $look );
		if ( ! $d ) {
			return yf_cmp_gone();
		}
		$s    = yf_cmp_starters()[ $id ];
		$name = '' !== $name ? $name : $s['name'];
		$aud  = $s['who'] ?? array();
	} elseif ( 'design' === $what ) {
		$row = yf_cmp_design_get( (int) $id );
		if ( ! $row ) {
			return yf_cmp_gone();
		}
		$d    = yf_cmp_design_clean( $row['design'] );
		$name = '' !== $name ? $name : $row['name'];
	} elseif ( 'email' === $what ) {
		$c = yf_cmp_get( (int) $id );
		if ( ! $c ) {
			return yf_cmp_gone();
		}
		$d = yf_cmp_design_clean( $c['design'] );
		/* translators: %s: name of the campaign copied */
		$name = '' !== $name ? $name : sprintf( __( '%s (copy)', 'yalla-flora' ), $c['name'] );
		$aud  = $c['audience'];
	} else {
		$d = yf_cmp_blank( $look );
	}
	if ( 'design' === yf_cmp_in_word( $in, 'as', 10 ) ) {
		$new = yf_cmp_design_save( $name, $d );
		return $new ? array(
			'id'  => $new,
			'url' => yf_admin_url( 'studio', array( 'design' => $new ) ),
		) : new WP_Error( 'save', __( 'It could not be saved. Please try again.', 'yalla-flora' ) );
	}
	$new = yf_cmp_create(
		array(
			'name'     => $name,
			'design'   => $d,
			'audience' => $aud,
		)
	);
	return $new ? array(
		'id'  => $new,
		'url' => yf_admin_url( 'studio', array( 'id' => $new ) ),
	) : new WP_Error( 'save', __( 'It could not be saved. Please try again.', 'yalla-flora' ) );
}

/**
 * Saves what changed in the studio.
 *
 * @param array $in id, kind (email | design), seen (the stamp it was opened with), force, and any of name, design, audience, plan (at, repeats).
 * @return array|WP_Error stamp, fix (values the server had to put right: block, field, value).
 */
function yf_cmp_do_save( array $in ) {
	global $wpdb;
	$id    = yf_cmp_in_id( $in );
	$own   = 'design' === ( $in['kind'] ?? '' );
	$tbl   = yf_cmp_table( $own ? 'designs' : 'campaigns' );
	$row   = $wpdb->get_row( $wpdb->prepare( 'SELECT id, name, updated_at' . ( $own ? '' : ', status' ) . " FROM {$tbl} WHERE id = %d", $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	$seen  = yf_cmp_in_word( $in, 'seen', 30 );
	$fix   = array();
	$clean = null;
	if ( ! $row ) {
		return yf_cmp_gone();
	}
	if ( ! $own && 'draft' !== $row->status ) {
		return new WP_Error( 'locked', __( 'This email is scheduled or has already left, so it cannot be changed any more.', 'yalla-flora' ) );
	}
	if ( '' !== $seen && $seen !== $row->updated_at && empty( $in['force'] ) ) {
		return new WP_Error( 'conflict', __( 'It was changed in another tab or by someone else since you opened it.', 'yalla-flora' ), array( 'stamp' => $row->updated_at ) );
	}
	if ( isset( $in['design'] ) && is_array( $in['design'] ) ) {
		$clean = yf_cmp_design_clean( $in['design'] );
		$fix   = yf_cmp_fixed( $in['design'], $clean );
	}
	$name = isset( $in['name'] ) ? yf_cmp_name( yf_cmp_in_word( $in, 'name', 180 ) ) : (string) $row->name;
	if ( $own ) {
		$had = null === $clean ? yf_cmp_design_get( $id ) : null;
		yf_cmp_design_save( $name, null === $clean ? $had['design'] : $clean, $id );
	} else {
		$data = array( 'name' => $name );
		if ( null !== $clean ) {
			$data['design'] = $clean;
		}
		if ( isset( $in['audience'] ) && is_array( $in['audience'] ) ) {
			$data['audience'] = yf_cmp_audience( $in['audience'] );
		}
		if ( isset( $in['plan'] ) && is_array( $in['plan'] ) ) {
			$at               = yf_cmp_to_utc( yf_cmp_in_word( $in['plan'], 'at', 20 ) );
			$every            = yf_cmp_in_word( $in['plan'], 'repeats', 10 );
			$data['send_at']  = '' !== $at ? $at : null;
			$data['repeats']  = in_array( $every, array( 'week', 'month', 'year' ), true ) ? $every : '';
		}
		if ( ! yf_cmp_update( $id, $data ) ) {
			return new WP_Error( 'save', __( 'It could not be saved. Please try again.', 'yalla-flora' ) );
		}
	}
	return array(
		'stamp' => (string) $wpdb->get_var( $wpdb->prepare( "SELECT updated_at FROM {$tbl} WHERE id = %d", $id ) ), // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		'fix'   => $fix,
	);
}

/**
 * The values the server had to put right in blocks the editor cannot clean
 * itself (own HTML, addresses), so that the screen shows what is really kept.
 *
 * @param array $sent  Design as sent.
 * @param array $clean Design as kept.
 * @return array[] id, key, value.
 */
function yf_cmp_fixed( array $sent, array $clean ) {
	$had = array();
	foreach ( (array) ( $sent['rows'] ?? array() ) as $r ) {
		foreach ( (array) ( $r['cells'] ?? array() ) as $cell ) {
			foreach ( (array) $cell as $b ) {
				if ( is_array( $b ) && isset( $b['id'] ) && is_string( $b['id'] ) ) {
					$had[ $b['id'] ] = $b;
				}
			}
		}
	}
	$out = array();
	$def = yf_cmp_blocks();
	yf_cmp_walk(
		$clean,
		function ( $b ) use ( $had, $def, &$out ) {
			foreach ( $def[ $b['t'] ]['f'] as $k => $f ) {
				if ( in_array( $f[0], array( 'html', 'url' ), true ) && isset( $had[ $b['id'] ] ) && (string) ( $had[ $b['id'] ][ $k ] ?? '' ) !== $b[ $k ] ) {
					$out[] = array( $b['id'], $k, $b[ $k ] );
				}
			}
		}
	);
	return $out;
}

/**
 * A date and time of the shop's clock in UTC.
 *
 * @param string $at Y-m-dTH:i.
 * @return string Y-m-d H:i:s, '' when it is none.
 */
function yf_cmp_to_utc( $at ) {
	$x = preg_match( '/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d$/', $at ) ? date_create_immutable( str_replace( 'T', ' ', $at ), wp_timezone() ) : null;
	return $x ? gmdate( 'Y-m-d H:i:s', $x->getTimestamp() ) : '';
}

/**
 * The shop's saved designs: a new one, a new name, or away with it.
 *
 * @param array $in act (save | rename | delete), id, name, design.
 * @return array|WP_Error
 */
function yf_cmp_do_design( array $in ) {
	$id  = yf_cmp_in_id( $in );
	$act = yf_cmp_in_word( $in, 'act', 10 );
	if ( 'delete' === $act ) {
		yf_cmp_design_delete( $id );
		return array( 'id' => $id );
	}
	if ( 'rename' === $act ) {
		$row = yf_cmp_design_get( $id );
		if ( ! $row ) {
			return yf_cmp_gone();
		}
		yf_cmp_design_save( yf_cmp_in_word( $in, 'name', 180 ), $row['design'], $id );
		return array(
			'id'   => $id,
			'name' => yf_cmp_design_get( $id )['name'],
		);
	}
	$new = yf_cmp_design_save( yf_cmp_in_word( $in, 'name', 180 ), yf_cmp_design_clean( (array) ( $in['design'] ?? array() ) ) );
	return $new ? array(
		'id'   => $new,
		'name' => yf_cmp_design_get( $new )['name'],
	) : new WP_Error( 'save', __( 'It could not be saved. Please try again.', 'yalla-flora' ) );
}

/**
 * The designs behind some cards.
 *
 * @param array $in emails, designs (ids).
 * @return array emails{}, designs{}: id => design.
 */
function yf_cmp_do_peek( array $in ) {
	$out = array(
		'emails'  => array(),
		'designs' => array(),
	);
	foreach ( array_slice( array_map( 'absint', (array) ( $in['emails'] ?? array() ) ), 0, 12 ) as $id ) {
		$c = yf_cmp_get( $id );
		if ( $c ) {
			$out['emails'][ $id ] = yf_cmp_design_clean( $c['design'] );
		}
	}
	foreach ( array_slice( array_map( 'absint', (array) ( $in['designs'] ?? array() ) ), 0, 12 ) as $id ) {
		$d = yf_cmp_design_get( $id );
		if ( $d ) {
			$out['designs'][ $id ] = yf_cmp_design_clean( $d['design'] );
		}
	}
	return array_map(
		function ( $x ) {
			return (object) $x;
		},
		$out
	);
}

/**
 * The ready sections of the studio, with the bouquets and prices they show.
 *
 * @param array $in Nothing.
 * @return array list (name, g, rows), get (what they need, already fetched).
 */
function yf_cmp_do_sections( array $in ) {
	$list = yf_cmp_sections();
	$all  = array_map(
		function ( $x ) {
			return array( 'rows' => $x['rows'] ) + yf_cmp_blank();
		},
		$list
	);
	return array(
		'list' => $list,
		'get'  => yf_cmp_known( $all ),
	);
}

/* -------------------------------------------------------- what emails show */

/**
 * Products, prices, coupons, pictures… by their keys (see data.php). What
 * takes too long is asked again.
 *
 * @param array $in keys.
 * @return array got (key => value), wait (keys left).
 */
function yf_cmp_do_get( array $in ) {
	$end  = microtime( true ) + 5;
	$got  = array();
	$wait = array();
	yf_cmp_pics_later( false );
	foreach ( array_slice( array_unique( array_filter( (array) ( $in['keys'] ?? array() ), 'is_string' ) ), 0, 80 ) as $key ) {
		if ( strlen( $key ) > 400 ) {
			$got[ $key ] = array( '', 0, 0 );
		} elseif ( $got && microtime( true ) > $end ) {
			$wait[] = $key;
		} else {
			$v           = yf_cmp_fetch( $key );
			$got[ $key ] = null !== $v ? $v : array( '', 0, 0 );
		}
	}
	return array(
		'got'  => (object) $got,
		'wait' => $wait,
	);
}

/**
 * Things to choose from: products, categories, pages, coupons, reviews.
 *
 * @param array $in what, q (search), ids (these, whatever the search).
 * @return array items.
 */
function yf_cmp_do_find( array $in ) {
	$what = yf_cmp_in_word( $in, 'what', 20 );
	$q    = yf_cmp_in_word( $in, 'q', 80 );
	$ids  = array_slice( array_filter( array_map( 'absint', (array) ( $in['ids'] ?? array() ) ) ), 0, 40 );
	$make = array(
		'products' => 'yf_cmp_find_products',
		'cats'     => 'yf_cmp_find_cats',
		'links'    => 'yf_cmp_find_links',
		'coupons'  => 'yf_cmp_find_coupons',
		'reviews'  => 'yf_cmp_find_reviews',
	);
	return array( 'items' => isset( $make[ $what ] ) ? $make[ $what ]( $q, $ids ) : array() );
}

/**
 * Products to choose from.
 *
 * @param string $q   Search.
 * @param int[]  $ids These ones only.
 * @return array[] id, name, price, img, cut (its flowers can stand on a stage), sale, off (not for sale now).
 */
function yf_cmp_find_products( $q, array $ids = array() ) {
	if ( ! function_exists( 'wc_get_products' ) ) {
		return array();
	}
	$args = array(
		'status'  => 'publish',
		'limit'   => $ids ? 40 : 30,
		'orderby' => '' !== $q ? 'relevance' : 'popularity',
		'order'   => 'DESC',
	);
	if ( $ids ) {
		$args['include'] = $ids;
	} else {
		$args['visibility'] = 'catalog';
	}
	if ( '' !== $q ) {
		$args['s'] = $q;
	}
	$out = array();
	foreach ( (array) wc_get_products( $args ) as $p ) {
		$x     = yf_cmp_fetch( 'p|' . $p->get_id() );
		$img   = $p->get_image_id() ? wp_get_attachment_image_src( $p->get_image_id(), 'thumbnail' ) : null;
		$l     = yf_cmp_admin_lang();
		$out[] = array(
			'id'    => $p->get_id(),
			'name'  => (string) ( $x['n'][ $l ] ?? $p->get_name() ),
			'price' => (string) ( $x['now'][ $l ] ?? '' ),
			'was'   => (string) ( $x['was'][ $l ] ?? '' ),
			'img'   => $img ? $img[0] : '',
			'cut'   => (int) ( $x['cut'] ?? 0 ),
			'off'   => $p->is_in_stock() ? 0 : 1,
		);
	}
	return $out;
}

/**
 * The shop's language nearest to the one this admin reads.
 *
 * @return string
 */
function yf_cmp_admin_lang() {
	$l = yf_cmp_lang( get_user_locale() );
	return '' !== $l ? $l : yf_default_lang();
}

/**
 * Product categories.
 *
 * @param string $q Search.
 * @return array[] id, name, n.
 */
function yf_cmp_find_cats( $q ) {
	$out = array();
	$l   = yf_cmp_admin_lang();
	foreach ( (array) get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => true,
			'number'     => 100,
			'search'     => $q,
		)
	) as $t ) {
		if ( $t instanceof WP_Term ) {
			$name  = (string) yf_tr_term( $t->term_id, 'name', $l );
			$out[] = array(
				'id'   => $t->term_id,
				'name' => yf_cmp_plain( '' !== $name ? $name : $t->name ),
				'n'    => (int) $t->count,
				'url'  => (string) get_term_link( $t ),
			);
		}
	}
	return $out;
}

/**
 * Places a button can lead to.
 *
 * @param string $q Search.
 * @return array[] group, name, url, img.
 */
function yf_cmp_find_links( $q ) {
	$out  = array();
	$l    = yf_cmp_admin_lang();
	$like = function ( $name ) use ( $q ) {
		return '' === $q || false !== ( function_exists( 'mb_stripos' ) ? mb_stripos( $name, $q ) : stripos( $name, $q ) );
	};
	$add  = function ( $group, $name, $url, $img = '' ) use ( &$out ) {
		$url = is_string( $url ) ? (string) yf_url( $url, yf_default_lang() ) : '';
		if ( '' !== $url ) {
			$out[] = array(
				'group' => $group,
				'name'  => yf_cmp_plain( $name ),
				'url'   => $url,
				'img'   => $img,
			);
		}
	};
	$main = array( __( 'Home', 'yalla-flora' ) => home_url( '/' ) );
	if ( function_exists( 'wc_get_page_permalink' ) ) {
		$main[ __( 'The shop', 'yalla-flora' ) ] = wc_get_page_permalink( 'shop' );
	}
	if ( function_exists( 'yf_app_url' ) ) {
		$main[ __( 'The app’s page', 'yalla-flora' ) ] = yf_app_url( yf_default_lang() );
	}
	foreach ( $main as $name => $url ) {
		if ( $like( $name ) ) {
			$add( __( 'Your shop', 'yalla-flora' ), $name, $url );
		}
	}
	foreach ( yf_cmp_find_cats( $q ) as $c ) {
		$add( _x( 'Categories', 'places to link to', 'yalla-flora' ), $c['name'], $c['url'] );
	}
	foreach ( '' !== $q ? yf_cmp_find_products( $q ) : array() as $p ) {
		$add( __( 'Bouquets', 'yalla-flora' ), $p['name'], get_permalink( $p['id'] ), $p['img'] );
	}
	foreach ( get_posts(
		array(
			'post_type'   => array( 'page', 'post' ),
			'numberposts' => 30,
			's'           => $q,
			'orderby'     => '' !== $q ? 'relevance' : 'title',
			'order'       => 'ASC',
		)
	) as $p ) {
		$name = (string) yf_tr_post( $p->ID, 'title', $l );
		$add( 'post' === $p->post_type ? __( 'Journal', 'yalla-flora' ) : __( 'Pages', 'yalla-flora' ), '' !== $name ? $name : $p->post_title, get_permalink( $p ) );
	}
	return $out;
}

/**
 * Coupons that still work.
 *
 * @param string $q Search.
 * @return array[] code, off, until, min, gone.
 */
function yf_cmp_find_coupons( $q ) {
	if ( ! class_exists( 'WC_Coupon' ) ) {
		return array();
	}
	$out = array();
	$l   = yf_cmp_admin_lang();
	foreach ( get_posts(
		array(
			'post_type'   => 'shop_coupon',
			'post_status' => 'publish',
			'numberposts' => 60,
			's'           => $q,
			'orderby'     => 'date',
			'order'       => 'DESC',
		)
	) as $p ) {
		$x = yf_cmp_fetch( 'c|' . $p->post_title );
		if ( ! empty( $x['ok'] ) ) {
			$out[] = array(
				'code'  => strtolower( $x['code'] ),
				'off'   => $x['off'][ $l ] ?? '',
				'until' => $x['until'][ $l ] ?? '',
				'min'   => $x['min'][ $l ] ?? '',
				'gone'  => $x['gone'],
			);
		}
	}
	usort(
		$out,
		function ( $a, $b ) {
			return $a['gone'] - $b['gone'];
		}
	);
	return $out;
}

/**
 * Customers' reviews.
 *
 * @param string $q Search.
 * @return array[] id, by, city, stars, text.
 */
function yf_cmp_find_reviews( $q ) {
	$out = array();
	foreach ( function_exists( 'yf_reviews' ) ? yf_reviews(
		array(
			'lang'  => yf_cmp_admin_lang(),
			'limit' => 0,
		)
	) : array() as $r ) {
		$text = yf_cmp_plain( $r['text'] );
		if ( '' === $q || false !== stripos( $text . ' ' . $r['author'], $q ) ) {
			$out[] = array(
				'id'    => (string) $r['id'],
				'by'    => yf_cmp_plain( $r['author'] ),
				'city'  => yf_cmp_plain( $r['city'] ),
				'stars' => (int) $r['rating'],
				'text'  => mb_strlen( $text ) > 160 ? mb_substr( $text, 0, 158 ) . '…' : $text,
			);
		}
	}
	return array_slice( $out, 0, 60 );
}

/**
 * A new coupon, made without leaving the email.
 *
 * @param array $in code, type (percent | amount | ship), n, until (Y-m-d), once, min.
 * @return array|WP_Error The coupon, as in the list.
 */
function yf_cmp_do_coupon( array $in ) {
	if ( ! class_exists( 'WC_Coupon' ) || ! current_user_can( 'manage_options' ) ) {
		return new WP_Error( 'coupon', __( 'Coupons need WooCommerce.', 'yalla-flora' ) );
	}
	$code = wc_format_coupon_code( preg_replace( '/[^\p{L}\p{N}_-]/u', '', yf_cmp_in_word( $in, 'code', 40 ) ) );
	$type = yf_cmp_in_word( $in, 'type', 10 );
	$n    = round( (float) str_replace( ',', '.', yf_cmp_in_word( $in, 'n', 12 ) ), 2 );
	if ( '' === $code ) {
		return new WP_Error( 'code', __( 'Write the code people will use, for example ROSES10.', 'yalla-flora' ) );
	}
	if ( wc_get_coupon_id_by_code( $code ) ) {
		return new WP_Error( 'code', __( 'You already have a coupon with this code. Choose it from the list, or write another code.', 'yalla-flora' ) );
	}
	if ( 'ship' !== $type && $n <= 0 ) {
		return new WP_Error( 'n', __( 'Write how much it takes off.', 'yalla-flora' ) );
	}
	if ( 'percent' === $type && $n > 100 ) {
		return new WP_Error( 'n', __( 'A percentage goes up to 100.', 'yalla-flora' ) );
	}
	$c = new WC_Coupon();
	$c->set_code( $code );
	$c->set_discount_type( 'percent' === $type ? 'percent' : 'fixed_cart' );
	$c->set_amount( 'ship' === $type ? 0 : $n );
	$c->set_free_shipping( 'ship' === $type );
	$until = yf_cmp_in_word( $in, 'until', 10 );
	if ( preg_match( '/^\d{4}-\d\d-\d\d$/', $until ) ) {
		// WooCommerce ends a coupon at the start of its last day; people read "until" as that whole day.
		$end = date_create_immutable( $until . ' 00:00:00', wp_timezone() );
		$c->set_date_expires( $end ? $end->modify( '+1 day' )->getTimestamp() : null );
	}
	$min = round( (float) str_replace( ',', '.', yf_cmp_in_word( $in, 'min', 12 ) ), 2 );
	if ( $min > 0 ) {
		$c->set_minimum_amount( $min );
	}
	if ( ! empty( $in['once'] ) ) {
		$c->set_usage_limit_per_user( 1 );
	}
	$c->set_description( __( 'Made for an email campaign.', 'yalla-flora' ) );
	$c->save();
	foreach ( yf_cmp_find_coupons( $code ) as $x ) {
		if ( strtolower( $x['code'] ) === strtolower( $code ) ) {
			return $x;
		}
	}
	return array(
		'code'  => $code,
		'off'   => '',
		'until' => '',
		'min'   => '',
		'gone'  => 0,
	);
}

/* ----------------------------------------------------------- who and when */

/**
 * People found by a piece of their name or address, for an email to one person or a few.
 *
 * @param array $in q.
 * @return array items: email, name, from (where they are known from, in words).
 */
function yf_cmp_do_who( array $in ) {
	global $wpdb;
	$q = yf_cmp_in_word( $in, 'q', 80 );
	if ( mb_strlen( $q ) < 2 ) {
		return array( 'items' => array() );
	}
	$out  = array();
	$stop = yf_cmp_blocked();
	$put  = function ( $email, $first, $last, $from ) use ( &$out, $stop ) {
		$email = yf_cmp_email( $email );
		if ( '' === $email || isset( $out[ $email ] ) ) {
			return;
		}
		$why           = $stop( $email );
		$out[ $email ] = array(
			'email' => $email,
			'name'  => yf_cmp_person_name( trim( $first . ' ' . $last ) ),
			'from'  => 'unsub' === $why ? __( 'Unsubscribed', 'yalla-flora' ) : ( 'bad' === $why ? __( 'No longer exists', 'yalla-flora' ) : $from ),
		);
	};
	$like = '%' . $wpdb->esc_like( $q ) . '%';
	// WooCommerce's own index of customers holds guests too.
	$tbl = $wpdb->prefix . 'wc_customer_lookup';
	if ( yf_wc() && $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $tbl ) ) ) === $tbl ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( (array) $wpdb->get_results( $wpdb->prepare( "SELECT email, first_name, last_name FROM {$tbl} WHERE email <> '' AND (email LIKE %s OR first_name LIKE %s OR last_name LIKE %s) ORDER BY customer_id DESC LIMIT 8", $like, $like, $like ) ) as $r ) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			$put( $r->email, $r->first_name, $r->last_name, __( 'Customer', 'yalla-flora' ) );
		}
	}
	$who = new WP_User_Query(
		array(
			'number'         => 8,
			'orderby'        => 'ID',
			'order'          => 'DESC',
			'search'         => '*' . $q . '*',
			'search_columns' => array( 'user_email', 'user_login', 'display_name' ),
			'count_total'    => false,
		)
	);
	foreach ( (array) $who->get_results() as $u ) {
		$first = (string) $u->first_name;
		$put( $u->user_email, '' !== $first ? $first : $u->display_name, '' !== $first ? (string) $u->last_name : '', __( 'Member', 'yalla-flora' ) );
	}
	foreach ( yf_cmp_contacts(
		array(
			'q'   => $q,
			'per' => 8,
		)
	)['rows'] as $r ) {
		$put( $r['email'], $r['first'], $r['last'], _x( 'Contact', 'a person', 'yalla-flora' ) );
	}
	// What begins with the letters written comes before what only holds them.
	$low  = mb_strtolower( $q );
	$rank = function ( $x ) use ( $low ) {
		$name = mb_strtolower( $x['name'] );
		return 0 === mb_strpos( $name, $low ) || 0 === mb_strpos( $x['email'], $low ) ? 0 : ( false !== mb_strpos( ' ' . $name, ' ' . $low ) ? 1 : 2 );
	};
	$out  = array_values( $out );
	usort(
		$out,
		function ( $a, $b ) use ( $rank ) {
			return $rank( $a ) - $rank( $b );
		}
	);
	return array( 'items' => array_slice( $out, 0, 8 ) );
}

/**
 * How many people each choice reaches on its own.
 *
 * @param array $in lists (true: those alone).
 * @return array n{members, customers, signups, contacts}, lists[], emails[] (earlier ones).
 */
function yf_cmp_do_sources( array $in ) {
	if ( ! empty( $in['lists'] ) ) {
		return array( 'lists' => array_values( yf_cmp_lists() ) );
	}
	$n = array();
	foreach ( array( 'members', 'customers', 'signups', 'contacts' ) as $w ) {
		$n[ $w ] = count( yf_cmp_people( array( 'who' => array( $w ) ) ) );
	}
	$emails = array();
	foreach ( yf_cmp_all( array( 'status' => array( 'sent', 'canceled' ), 'limit' => 20 ) ) as $c ) {
		if ( $c['sent'] ) {
			$emails[] = array(
				'id'       => $c['id'],
				'name'     => $c['name'],
				'when'     => yf_cmp_when( $c['finished_at'] ? $c['finished_at'] : $c['started_at'] ),
				'opened'   => $c['opened'],
				'clicked'  => $c['clicked'],
				'unopened' => max( 0, $c['sent'] - $c['opened'] ),
			);
		}
	}
	return array(
		'n'      => $n,
		'lists'  => array_values( yf_cmp_lists() ),
		'emails' => $emails,
	);
}

/**
 * Who an audience reaches.
 *
 * @param array $in audience.
 * @return array n, stats, sample, eta.
 */
function yf_cmp_do_people( array $in ) {
	$stats  = array();
	$aud    = yf_cmp_audience( (array) ( $in['audience'] ?? array() ) );
	$people = yf_cmp_people( $aud, $stats );
	$sample = array();
	foreach ( array_slice( $people, 0, 24, true ) as $email => $p ) {
		$sample[] = array(
			'email' => $email,
			'name'  => trim( $p[0] . ' ' . $p[1] ),
			'lang'  => $p[2],
		);
	}
	return array(
		'n'      => count( $people ),
		'stats'  => $stats,
		'sample' => $sample,
		'says'   => yf_cmp_audience_says( $aud ),
		'typed'  => $aud['typed'],
		'eta'    => yf_cmp_eta( count( $people ) ),
	);
}

/**
 * How long that many emails take at the pace the shop chose.
 *
 * @param int $n Emails.
 * @return string '' when they leave at once.
 */
function yf_cmp_eta( $n ) {
	$max = (int) yf_opt( 'cmp.per_hour', 200 );
	if ( $max < 1 || $n <= max( 5, (int) ceil( $max / 6 ) ) ) {
		return '';
	}
	return human_time_diff( time(), time() + (int) round( ( $n - ceil( $max / 6 ) ) * HOUR_IN_SECONDS / $max ) );
}

/**
 * What still needs a look before it leaves.
 *
 * @param array $in id, at (Y-m-dTH:i, '' = now), repeats.
 * @return array|WP_Error list, n, eta, kb.
 */
function yf_cmp_do_check( array $in ) {
	$c = yf_cmp_get( yf_cmp_in_id( $in ) );
	if ( ! $c ) {
		return yf_cmp_gone();
	}
	$c['send_at'] = yf_cmp_to_utc( yf_cmp_in_word( $in, 'at', 20 ) );
	$c['repeats'] = yf_cmp_in_word( $in, 'repeats', 10 );
	$list         = yf_cmp_check( $c );
	$n            = count( yf_cmp_people( $c['audience'] ) );
	return array(
		'list' => $list,
		'n'    => $n,
		'eta'  => yf_cmp_eta( $n ),
		'who'  => yf_cmp_audience_says( $c['audience'] ),
	);
}

/**
 * Sends the email to the shop itself, to see it in a real mailbox.
 *
 * @param array $in id, kind, to (addresses), langs.
 * @return array|WP_Error sent[] (address, language).
 */
function yf_cmp_do_test( array $in ) {
	$row = 'design' === ( $in['kind'] ?? '' ) ? yf_cmp_design_get( yf_cmp_in_id( $in ) ) : yf_cmp_get( yf_cmp_in_id( $in ) );
	if ( ! $row ) {
		return yf_cmp_gone();
	}
	$to = array();
	foreach ( preg_split( '/[\s,;]+/', yf_cmp_in_word( $in, 'to', 400 ) ) as $e ) {
		$e = yf_cmp_email( $e );
		if ( '' !== $e ) {
			$to[] = $e;
		}
	}
	$to = array_slice( array_unique( $to ), 0, 5 );
	if ( ! $to ) {
		return new WP_Error( 'to', __( 'Write the address the test goes to.', 'yalla-flora' ) );
	}
	update_user_meta( get_current_user_id(), 'yf_cmp_test_to', implode( ', ', $to ) );
	$design = yf_cmp_design_clean( $row['design'] );
	$want   = array_intersect( array_map( 'strval', (array) ( $in['langs'] ?? array() ) ), $design['langs'] );
	$links  = array();
	$mail   = yf_cmp_compile( $design, $links );
	if ( $want ) {
		$mail = array_intersect_key( $mail, array_flip( $want ) );
	}
	$me   = wp_get_current_user();
	$sent = array();
	foreach ( $to as $e ) {
		$u = get_user_by( 'email', $e );
		foreach ( array_keys( $mail ) as $l ) {
			if ( '' === $mail[ $l ]['subject'] ) {
				$mail[ $l ]['subject'] = $row['name'];
			}
			$err = yf_cmp_send(
				array(
					'mail'   => $mail,
					'design' => $design,
				),
				array(
					'email'      => $e,
					'first_name' => yf_cmp_person_name( $u ? $u->first_name : $me->first_name ),
					'last_name'  => yf_cmp_person_name( $u ? $u->last_name : $me->last_name ),
					'lang'       => $l,
					'token'      => '',
				),
				true
			);
			if ( '' !== $err ) {
				/* translators: 1: email address, 2: what the mail server said */
				return new WP_Error( 'send', sprintf( __( 'The test to %1$s did not leave: %2$s', 'yalla-flora' ), $e, $err ), array( 'go' => yf_admin_url( 'mail' ) ) );
			}
			$sent[] = array( $e, $l );
		}
	}
	return array( 'sent' => $sent );
}

/**
 * Sends it, or sets the day.
 *
 * @param array $in id, at (Y-m-dTH:i, '' = now).
 * @return array|WP_Error card.
 */
function yf_cmp_do_launch( array $in ) {
	$id = yf_cmp_in_id( $in );
	$at = yf_cmp_in_word( $in, 'at', 20 );
	$ok = yf_cmp_launch( $id, $at );
	if ( is_wp_error( $ok ) ) {
		return $ok;
	}
	return array( 'card' => yf_cmp_card( yf_cmp_get( $id, true ) ) );
}

/* ------------------------------------------------------------- on its way */

/**
 * Sends the next few while a screen is open, then says how far it is.
 *
 * @param array $in ids.
 * @return array cards[].
 */
function yf_cmp_do_tick( array $in ) {
	if ( session_id() ) {
		session_write_close(); // Other tabs of the shop need not wait for this one.
	}
	$done = yf_cmp_tick( 6 );
	return array( 'busy' => $done['busy'] ) + yf_cmp_do_state( $in );
}

/**
 * How far some campaigns are.
 *
 * @param array $in ids.
 * @return array cards[].
 */
function yf_cmp_do_state( array $in ) {
	$out = array();
	foreach ( array_slice( (array) ( $in['ids'] ?? array() ), 0, 60 ) as $id ) {
		$c = yf_cmp_get( absint( $id ), true );
		if ( $c ) {
			$out[] = yf_cmp_card( $c );
		}
	}
	return array( 'cards' => $out );
}

/**
 * Campaigns, filtered and page by page.
 *
 * @param array $in status, q, from (offset).
 * @return array cards[], counts, more.
 */
function yf_cmp_do_list( array $in ) {
	$from = yf_cmp_in_id( $in, 'from' );
	$show = yf_cmp_in_word( $in, 'status', 12 );
	$is   = array(
		'going' => array( 'sending', 'paused', 'scheduled' ),
		'draft' => array( 'draft' ),
		'sent'  => array( 'sent', 'canceled' ),
	);
	$rows = yf_cmp_all(
		array(
			'status' => $is[ $show ] ?? array(),
			'q'      => yf_cmp_in_word( $in, 'q', 80 ),
			'limit'  => 25,
			'offset' => $from,
		)
	);
	return array(
		'cards'  => array_map( 'yf_cmp_card', array_slice( $rows, 0, 24 ) ),
		'more'   => count( $rows ) > 24,
		'counts' => yf_cmp_counts(),
	);
}

/**
 * Pause, carry on, stop, copy, rename, delete.
 *
 * @param array $in id, act, name.
 * @return array|WP_Error card, or gone.
 */
function yf_cmp_do_act( array $in ) {
	$id  = yf_cmp_in_id( $in );
	$c   = yf_cmp_get( $id, true );
	$act = yf_cmp_in_word( $in, 'act', 12 );
	if ( ! $c ) {
		return yf_cmp_gone();
	}
	if ( 'pause' === $act ) {
		yf_cmp_pause( $id );
	} elseif ( 'resume' === $act ) {
		yf_cmp_resume( $id );
	} elseif ( 'cancel' === $act ) {
		yf_cmp_cancel( $id );
	} elseif ( 'rename' === $act ) {
		yf_cmp_update(
			$id,
			array(
				'name'       => yf_cmp_name( yf_cmp_in_word( $in, 'name', 180 ) ),
				'updated_at' => $c['updated_at'], // A name alone is no change to the email.
			)
		);
	} elseif ( 'copy' === $act ) {
		$new = yf_cmp_duplicate( $id );
		return $new ? array(
			'card' => yf_cmp_card( yf_cmp_get( $new, true ) ),
			'url'  => yf_admin_url( 'studio', array( 'id' => $new ) ),
		) : new WP_Error( 'save', __( 'It could not be saved. Please try again.', 'yalla-flora' ) );
	} elseif ( 'again' === $act ) {
		// To the ones who did not open it: the same email with a new subject to write.
		$new = yf_cmp_duplicate(
			$id,
			array(
				/* translators: %s: name of the campaign */
				'name'     => sprintf( __( '%s (second try)', 'yalla-flora' ), $c['name'] ),
				'audience' => yf_cmp_audience( array( 'who' => array( 'unopened:' . $id ) ) ),
			)
		);
		return $new ? array( 'url' => yf_admin_url( 'studio', array( 'id' => $new ) ) ) : new WP_Error( 'save', __( 'It could not be saved. Please try again.', 'yalla-flora' ) );
	} elseif ( 'delete' === $act ) {
		if ( 'sending' === $c['status'] ) {
			return new WP_Error( 'busy', __( 'It is on its way. Stop it first, then delete it.', 'yalla-flora' ) );
		}
		yf_cmp_delete( $id );
		return array( 'gone' => $id );
	}
	return array( 'card' => yf_cmp_card( yf_cmp_get( $id, true ) ) );
}

/**
 * The results of a campaign.
 *
 * @param array $in id, mail (false: without the email itself).
 * @return array|WP_Error
 */
function yf_cmp_do_report( array $in ) {
	$r = yf_cmp_report( yf_cmp_in_id( $in ) );
	if ( ! $r ) {
		return yf_cmp_gone();
	}
	if ( empty( $in['mail'] ) ) {
		unset( $r['mail'] );
	}
	return $r;
}

/**
 * The people of a campaign.
 *
 * @param array $in id, show, q, page.
 * @return array
 */
function yf_cmp_do_reached( array $in ) {
	return yf_cmp_report_people( yf_cmp_in_id( $in ), yf_cmp_in_word( $in, 'show', 12 ), yf_cmp_in_word( $in, 'q', 80 ), max( 1, yf_cmp_in_id( $in, 'page' ) ) );
}

/* ---------------------------------------------------------------- contacts */

/**
 * Contacts, filtered and page by page.
 *
 * @param array $in show (all | active | pending | left | bad), list, from (form | popup | manual | import), q, page.
 * @return array rows, n, counts, lists.
 */
function yf_cmp_do_contacts( array $in ) {
	return yf_cmp_contacts(
		array(
			'show' => yf_cmp_in_word( $in, 'show', 12 ),
			'list' => yf_cmp_in_id( $in, 'list' ),
			'from' => yf_cmp_in_word( $in, 'from', 12 ),
			'q'    => yf_cmp_in_word( $in, 'q', 80 ),
			'page' => max( 1, yf_cmp_in_id( $in, 'page' ) ),
		)
	);
}

/**
 * Adds or changes one contact.
 *
 * @param array $in id (0 = new), email, first, last, lang, lists.
 * @return array|WP_Error
 */
function yf_cmp_do_contact( array $in ) {
	$id  = yf_cmp_in_id( $in );
	$row = array(
		'first'   => yf_cmp_in_word( $in, 'first', 80 ),
		'last'    => yf_cmp_in_word( $in, 'last', 80 ),
		'lang'    => yf_cmp_in_word( $in, 'lang', 8 ),
		'source'  => 'manual',
		'consent' => __( 'Added by hand in Flora Admin.', 'yalla-flora' ),
	);
	$email = yf_cmp_email( yf_cmp_in_word( $in, 'email', 190 ) );
	if ( '' === $email ) {
		return new WP_Error( 'email', __( 'This is not a complete email address.', 'yalla-flora' ) );
	}
	$got = $id ? yf_cmp_contact_edit( $id, $email, $row ) : yf_cmp_contact_save( $email, $row );
	if ( 'unsub' === $got ) {
		return new WP_Error( 'unsub', __( 'This person unsubscribed. Only they can come back, through the sign-up form or the link in an email they received.', 'yalla-flora' ) );
	}
	if ( 'twice' === $got ) {
		return new WP_Error( 'email', __( 'Another contact already has this address.', 'yalla-flora' ) );
	}
	if ( 'invalid' === $got ) {
		return new WP_Error( 'save', __( 'It could not be saved. Please try again.', 'yalla-flora' ) );
	}
	$want = array_filter( array_map( 'absint', (array) ( $in['lists'] ?? array() ) ) );
	foreach ( yf_cmp_lists() as $l ) {
		if ( in_array( $l['id'], $want, true ) ) {
			yf_cmp_list_add( $l['id'], array( $email ) );
		} elseif ( $id ) {
			yf_cmp_list_remove( $l['id'], array( $email ) );
		}
	}
	return array( 'got' => $got );
}

/**
 * The same thing for several contacts at once.
 *
 * @param array $in act (delete | leave | list | unlist), emails, list.
 * @return array
 */
function yf_cmp_do_contacts_act( array $in ) {
	$act    = yf_cmp_in_word( $in, 'act', 12 );
	$emails = array_values( array_unique( array_filter( array_map( 'yf_cmp_email', array_slice( array_filter( (array) ( $in['emails'] ?? array() ), 'is_string' ), 0, 500 ) ) ) ) );
	if ( 'delete' === $act ) {
		yf_cmp_contact_delete( $emails );
	} elseif ( 'leave' === $act ) {
		foreach ( $emails as $e ) {
			yf_mail_unsubscribe( $e );
		}
	} elseif ( 'list' === $act ) {
		yf_cmp_list_add( yf_cmp_in_id( $in, 'list' ), $emails );
	} elseif ( 'unlist' === $act ) {
		yf_cmp_list_remove( yf_cmp_in_id( $in, 'list' ), $emails );
	}
	return array( 'n' => count( $emails ) );
}

/**
 * A list: a new one, a new name, or away with it.
 *
 * @param array $in act (save | delete), id, name.
 * @return array id, lists.
 */
function yf_cmp_do_a_list( array $in ) {
	$id = yf_cmp_in_id( $in );
	if ( 'delete' === yf_cmp_in_word( $in, 'act', 10 ) ) {
		yf_cmp_list_delete( $id );
	} else {
		$name = yf_cmp_in_word( $in, 'name', 180 );
		if ( '' === $name ) {
			return new WP_Error( 'name', __( 'Give the list a name.', 'yalla-flora' ) );
		}
		$id = yf_cmp_list_save( $name, $id );
	}
	return array(
		'id'    => $id,
		'lists' => array_values( yf_cmp_lists() ),
	);
}

/* ------------------------------------------------------------ from a file */

/**
 * The file that came with a request, or the text pasted instead.
 *
 * @param array $in text.
 * @return array|WP_Error path, text.
 */
function yf_cmp_upload( array $in ) {
	// phpcs:disable WordPress.Security.NonceVerification.Missing -- checked in yf_cmp_ajax().
	if ( ! empty( $_FILES['file'] ) ) {
		$err  = isset( $_FILES['file']['error'] ) ? (int) $_FILES['file']['error'] : UPLOAD_ERR_NO_FILE;
		$path = isset( $_FILES['file']['tmp_name'] ) ? (string) $_FILES['file']['tmp_name'] : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- PHP's own temporary name, checked below.
		if ( UPLOAD_ERR_INI_SIZE === $err || UPLOAD_ERR_FORM_SIZE === $err ) {
			/* translators: %s: size, such as "8 MB" */
			return new WP_Error( 'big', sprintf( __( 'The file is larger than your server accepts (%s). Split it in two, or keep only the columns you need.', 'yalla-flora' ), size_format( wp_max_upload_size() ) ) );
		}
		if ( UPLOAD_ERR_OK !== $err || ! is_uploaded_file( $path ) ) {
			return new WP_Error( 'file', __( 'The file did not arrive. Please try again.', 'yalla-flora' ) );
		}
		return array( $path, '' );
	}
	// phpcs:enable
	return array( '', isset( $in['text'] ) && is_string( $in['text'] ) ? $in['text'] : '' );
}

/**
 * Looks into a file: its columns, its first rows, how many people.
 *
 * @param array $in text (when pasted).
 * @return array|WP_Error
 */
function yf_cmp_do_import_look( array $in ) {
	$src = yf_cmp_upload( $in );
	$got = is_wp_error( $src ) ? $src : yf_cmp_import_look( $src[0], $src[1] );
	if ( is_wp_error( $got ) ) {
		return $got;
	}
	$cols = array();
	foreach ( $got['cols'] as $i => $what ) {
		$cols[] = array( $i, $what );
	}
	return array(
		'rows' => array_slice( $got['rows'], 0, 9 ),
		'cols' => $cols,
		'head' => $got['head'],
		'n'    => $got['n'],
		'more' => $got['more'],
	);
}

/**
 * The people of a file, ready to be added a few hundred at a time.
 *
 * @param array $in text (when pasted), cols (pairs of column and what it holds), head.
 * @return array|WP_Error
 */
function yf_cmp_do_import_take( array $in ) {
	$src = yf_cmp_upload( $in );
	if ( is_wp_error( $src ) ) {
		return $src;
	}
	$cols = array();
	foreach ( (array) ( $in['cols'] ?? array() ) as $c ) {
		if ( is_array( $c ) && isset( $c[0], $c[1] ) && in_array( $c[1], array( 'email', 'first', 'last', 'name', 'lang', 'status' ), true ) ) {
			$cols[ absint( $c[0] ) ] = $c[1];
		}
	}
	if ( ! in_array( 'email', $cols, true ) ) {
		return new WP_Error( 'cols', __( 'Say which column holds the email addresses.', 'yalla-flora' ) );
	}
	return yf_cmp_import_take( $src[0], $src[1], $cols, ! empty( $in['head'] ) );
}

/**
 * Adds a few hundred of them.
 *
 * @param array $in people, list, lang, agreed (they said yes), file (its name).
 * @return array|WP_Error added, updated, unsub, invalid.
 */
function yf_cmp_do_import_add( array $in ) {
	if ( empty( $in['agreed'] ) ) {
		return new WP_Error( 'agreed', __( 'Confirm that these people agreed to receive your emails.', 'yalla-flora' ) );
	}
	$file = yf_cmp_in_word( $in, 'file', 80 );
	$who  = wp_get_current_user()->user_login;
	return yf_cmp_import_add(
		array_filter( (array) ( $in['people'] ?? array() ), 'is_array' ),
		array(
			'list'    => yf_cmp_in_id( $in, 'list' ),
			'lang'    => yf_cmp_lang( yf_cmp_in_word( $in, 'lang', 8 ) ),
			'source'  => 'import',
			/* translators: 1: user name, 2: file name */
			'consent' => '' !== $file ? sprintf( __( '%1$s confirmed that the people in “%2$s” agreed to receive emails.', 'yalla-flora' ), $who, $file ) : sprintf( __( '%s confirmed that these people agreed to receive emails.', 'yalla-flora' ), $who ), // phpcs:ignore WordPress.WP.I18n -- two sentences, each with its own comment.
		)
	);
}

/* --------------------------------------------------------------- downloads */

/**
 * The contacts, or the people of a campaign, as a CSV file.
 */
function yf_cmp_export() {
	check_admin_referer( 'yf_cmp_export' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to do this.', 'yalla-flora' ), '', array( 'response' => 403 ) );
	}
	$id = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0;
	if ( $id ) {
		$c = yf_cmp_get( $id, true );
		if ( ! $c ) {
			wp_die( esc_html__( 'It is no longer there: it may have been deleted in another tab.', 'yalla-flora' ), '', array( 'response' => 404 ) );
		}
		$show = isset( $_GET['show'] ) ? sanitize_key( wp_unslash( $_GET['show'] ) ) : 'all';
		$out  = yf_cmp_csv_start( $c['name'] );
		yf_cmp_csv( $out, array( __( 'Email', 'yalla-flora' ), __( 'Name', 'yalla-flora' ), __( 'Language', 'yalla-flora' ), _x( 'Sent', 'date', 'yalla-flora' ), _x( 'Opened', 'date', 'yalla-flora' ), __( 'Clicks', 'yalla-flora' ), _x( 'Unsubscribed', 'date', 'yalla-flora' ), __( 'Error', 'yalla-flora' ) ) );
		for ( $page = 1; ; $page++ ) {
			$got = yf_cmp_report_people( $id, $show, '', $page, 1000 );
			foreach ( $got['rows'] as $r ) {
				yf_cmp_csv( $out, array( $r['email'], $r['name'], $r['lang'], $r['sent'], $r['opened'], $r['clicks'], $r['left'], $r['error'] ) );
			}
			if ( count( $got['rows'] ) < 1000 ) {
				break;
			}
		}
		exit;
	}
	$out = yf_cmp_csv_start( __( 'contacts', 'yalla-flora' ) . '-' . wp_date( 'Y-m-d' ) );
	yf_cmp_csv( $out, array( __( 'Email', 'yalla-flora' ), __( 'First name', 'yalla-flora' ), __( 'Last name', 'yalla-flora' ), __( 'Language', 'yalla-flora' ), __( 'Status', 'yalla-flora' ), __( 'Came from', 'yalla-flora' ), _x( 'Since', 'date', 'yalla-flora' ), __( 'Lists', 'yalla-flora' ), _x( 'Confirmed', 'date', 'yalla-flora' ), __( 'Agreed to', 'yalla-flora' ) ) );
	$args = array(
		'show' => isset( $_GET['show'] ) ? sanitize_key( wp_unslash( $_GET['show'] ) ) : '',
		'list' => isset( $_GET['list'] ) ? absint( $_GET['list'] ) : 0,
		'from' => isset( $_GET['from'] ) ? sanitize_key( wp_unslash( $_GET['from'] ) ) : '',
		'q'    => isset( $_GET['q'] ) ? yf_cmp_line( wp_unslash( $_GET['q'] ), 80 ) : '', // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- yf_cmp_line() strips it.
		'per'  => 1000,
	);
	for ( $page = 1; ; $page++ ) {
		$got = yf_cmp_contacts( $args + array( 'page' => $page ) );
		foreach ( $got['rows'] as $r ) {
			yf_cmp_csv( $out, array( $r['email'], $r['first'], $r['last'], $r['lang'], $r['label'], $r['from'], $r['day'], implode( ' | ', $r['lists'] ), $r['sure'], $r['agreed'] ) );
		}
		if ( count( $got['rows'] ) < 1000 ) {
			break;
		}
	}
	exit;
}
add_action( 'admin_post_yf_cmp_export', 'yf_cmp_export' );
