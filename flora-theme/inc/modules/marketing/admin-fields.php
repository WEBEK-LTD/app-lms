<?php
/**
 * Marketing admin fields: like inc/admin/fields.php, but for one item of a
 * collection (names item[<key>]) instead of the theme settings. The markup
 * reuses Flora Admin's classes and behaviours (language tabs, editable rows,
 * image picker), plus a product/coupon/page search picker and conditional
 * fields (show => [ key, [values] ]).
 *
 * Field types: text | url | textarea | number | money | toggle | select | seg |
 * multi | i18n | i18n_area | datetime | image | posts | cats | rows | note.
 *
 * Also loaded on the front end for popup previews, so it only defines functions.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Field name attribute.
 *
 * @param string $key Key.
 * @return string
 */
function yf_mk_name( $key ) {
	return 'item[' . $key . ']';
}

/**
 * Draws a field for an item.
 *
 * @param array $f    Definition.
 * @param array $item Item values.
 */
function yf_mk_field( array $f, array $item ) {
	$f    = wp_parse_args(
		$f,
		array(
			'key'         => '',
			'type'        => 'text',
			'label'       => '',
			'desc'        => '',
			'options'     => array(),
			'placeholder' => '',
			'unit'        => '',
			'wide'        => false,
			'show'        => null,
			'default'     => '',
		)
	);
	$type = $f['type'];
	$key  = $f['key'];
	$id   = 'yf-mk-' . preg_replace( '/[^a-z0-9_-]/i', '-', (string) $key );
	$name = yf_mk_name( $key );
	$val  = array_key_exists( $key, $item ) ? $item[ $key ] : $f['default'];
	$wide = $f['wide'] || in_array( $type, array( 'rows', 'i18n_area', 'posts', 'note', 'cats', 'multi', 'look' ), true );
	$aria = ' aria-label="' . esc_attr( wp_strip_all_tags( $f['label'] ) ) . '"';
	$ph   = '' !== $f['placeholder'] ? ' placeholder="' . esc_attr( $f['placeholder'] ) . '"' : '';
	$show = '';
	if ( is_array( $f['show'] ) && 2 === count( $f['show'] ) ) {
		$show = ' data-mk-show="' . esc_attr( $f['show'][0] ) . '" data-mk-in="' . esc_attr( implode( '|', (array) $f['show'][1] ) ) . '"';
	}
	echo '<div class="yl-f' . ( $wide ? ' wide' : '' ) . ' yf-mk-f yf-mk-f--' . esc_attr( $type ) . '" data-k="' . esc_attr( wp_strip_all_tags( $f['label'] . ' ' . $f['desc'] ) ) . '"' . $show . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
	if ( 'note' !== $type ) {
		echo '<div class="lb"><b>' . esc_html( $f['label'] ) . '</b>' . ( '' !== $f['desc'] ? '<span>' . esc_html( $f['desc'] ) . '</span>' : '' ) . '</div>';
	}
	switch ( $type ) {
		case 'toggle':
			echo '<input type="hidden" name="' . esc_attr( $name ) . '" value="0"><input class="yl-tg" type="checkbox" role="switch" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="1"' . checked( (bool) $val, true, false ) . $aria . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'select':
			echo '<select class="yl-field" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '"' . $aria . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			foreach ( (array) $f['options'] as $ov => $ol ) {
				echo '<option value="' . esc_attr( $ov ) . '"' . selected( (string) $val, (string) $ov, false ) . '>' . esc_html( $ol ) . '</option>';
			}
			echo '</select>';
			break;
		case 'seg':
			echo '<div class="yl-seg" role="radiogroup"' . $aria . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			foreach ( (array) $f['options'] as $ov => $ol ) {
				echo '<label><input type="radio" name="' . esc_attr( $name ) . '" value="' . esc_attr( $ov ) . '"' . checked( (string) $val, (string) $ov, false ) . '><span>' . esc_html( $ol ) . '</span></label>';
			}
			echo '</div>';
			break;
		case 'look':
			echo '<div class="yf-mk-looks" role="radiogroup"' . $aria . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			foreach ( (array) $f['options'] as $ov => $ol ) {
				echo '<label class="yf-mk-look"><input type="radio" name="' . esc_attr( $name ) . '" value="' . esc_attr( $ov ) . '"' . checked( (string) $val, (string) $ov, false ) . '><span class="yf-mk-look__pic yf-mk-look__pic--' . esc_attr( $ov ) . '" aria-hidden="true"><i></i><b></b></span><span class="yf-mk-look__t">' . esc_html( $ol ) . '</span></label>';
			}
			echo '</div>';
			break;
		case 'multi':
			$vals = array_map( 'strval', (array) $val );
			echo '<div class="yl-chips" role="group"' . $aria . '><input type="hidden" name="' . esc_attr( $name ) . '[]" value="">'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			foreach ( (array) $f['options'] as $ov => $ol ) {
				echo '<label><input type="checkbox" name="' . esc_attr( $name ) . '[]" value="' . esc_attr( $ov ) . '"' . checked( in_array( (string) $ov, $vals, true ), true, false ) . '><span>' . esc_html( $ol ) . '</span></label>';
			}
			echo '</div>';
			break;
		case 'cats':
			$vals  = array_map( 'intval', (array) $val );
			$terms = get_terms(
				array(
					'taxonomy'   => 'product_cat',
					'hide_empty' => false,
					'number'     => 200,
				)
			);
			echo '<div class="yl-chips yf-mk-cats" role="group"' . $aria . '><input type="hidden" name="' . esc_attr( $name ) . '[]" value="">'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			if ( is_wp_error( $terms ) || ! $terms ) {
				echo '<span class="yl-mut">' . esc_html__( 'No product categories yet.', 'yalla-flora' ) . '</span>';
			} else {
				foreach ( $terms as $t ) {
					echo '<label><input type="checkbox" name="' . esc_attr( $name ) . '[]" value="' . (int) $t->term_id . '"' . checked( in_array( (int) $t->term_id, $vals, true ), true, false ) . '><span>' . esc_html( ( $t->parent ? '— ' : '' ) . $t->name ) . '</span></label>';
				}
			}
			echo '</div>';
			break;
		case 'number':
		case 'money':
			$unit = 'money' === $type ? ( function_exists( 'get_woocommerce_currency' ) ? get_woocommerce_currency() : '' ) : $f['unit'];
			$step = isset( $f['step'] ) ? $f['step'] : ( 'money' === $type ? '0.01' : '1' );
			echo '<div class="yl-unit"><input class="yl-field" type="number" step="' . esc_attr( $step ) . '" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( '' === $val ? '' : (string) ( 0 + $val ) ) . '"' . ( isset( $f['min'] ) ? ' min="' . esc_attr( $f['min'] ) . '"' : '' ) . ( isset( $f['max'] ) ? ' max="' . esc_attr( $f['max'] ) . '"' : '' ) . $aria . $ph . '>' . ( '' !== $unit ? '<span>' . esc_html( $unit ) . '</span>' : '' ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'textarea':
			echo '<textarea class="yl-field" rows="' . (int) ( $f['rows'] ?? 3 ) . '" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '"' . $aria . $ph . '>' . esc_textarea( (string) $val ) . '</textarea>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'datetime':
			echo '<div class="yf-mk-dt"><input class="yl-field" type="datetime-local" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $val ) . '"' . $aria . '><button type="button" class="yl-btn ghost yl-icon-btn" data-mk-clear="' . esc_attr( $id ) . '" aria-label="' . esc_attr__( 'Clear', 'yalla-flora' ) . '">' . yf_ui_icon( 'x', 15 ) . '</button></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'image':
			$img = (int) $val;
			$src = $img ? wp_get_attachment_image_url( $img, 'medium' ) : '';
			echo '<div data-yl-img class="yf-img"><input type="hidden" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $img ? (string) $img : '' ) . '"><img data-yl-img-view alt="" src="' . esc_url( (string) $src ) . '"' . ( $src ? '' : ' hidden' ) . '><button class="yl-btn" type="button" data-yl-img-pick data-title="' . esc_attr( $f['label'] ) . '">' . yf_ui_icon( 'image', 16 ) . esc_html__( 'Choose image', 'yalla-flora' ) . '</button><button class="yl-btn ghost" type="button" data-yl-img-rm' . ( $img ? '' : ' hidden' ) . '>' . esc_html__( 'Remove', 'yalla-flora' ) . '</button></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'i18n':
		case 'i18n_area':
			echo yf_mk_field_i18n( $f, is_array( $val ) ? $val : array( yf_default_lang() => (string) $val ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			break;
		case 'posts':
			echo yf_mk_field_posts( $f, (array) $val ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			break;
		case 'rows':
			echo yf_mk_field_rows( $f, is_array( $val ) ? $val : array() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			break;
		case 'note':
			echo '<div class="yl-alert" style="margin:0;align-items:center">' . yf_ui_icon( 'info', 17 ) . '<span style="flex:1">' . ( '' !== $f['label'] ? '<b>' . esc_html( $f['label'] ) . '</b> ' : '' ) . esc_html( $f['desc'] ) . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		default:
			$it = 'url' === $type ? 'url' : 'text';
			echo '<input class="yl-field' . ( ! empty( $f['mono'] ) ? ' mono' : '' ) . '" type="' . esc_attr( $it ) . '" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $val ) . '"' . $aria . $ph . ( isset( $f['maxlength'] ) ? ' maxlength="' . (int) $f['maxlength'] . '"' : '' ) . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
	echo '</div>';
}

/**
 * One input per language with language tabs (Flora Admin's [data-yf-i18n]).
 *
 * @param array $f   Definition.
 * @param array $val lang => text.
 * @return string Safe HTML.
 */
function yf_mk_field_i18n( array $f, array $val ) {
	$area  = 'i18n_area' === $f['type'];
	$langs = yf_langs();
	$out   = '<div class="yf-i18n" data-yf-i18n><div class="yf-i18n__tabs" role="tablist">';
	$first = true;
	foreach ( $langs as $code => $l ) {
		$out  .= '<button type="button" role="tab" class="' . ( $first ? 'on' : '' ) . '" data-yf-lang="' . esc_attr( $code ) . '" aria-selected="' . ( $first ? 'true' : 'false' ) . '" title="' . esc_attr( $l['name'] ) . '">' . esc_html( strtoupper( $code ) ) . '</button>';
		$first = false;
	}
	$out  .= '</div>';
	$first = true;
	foreach ( $langs as $code => $l ) {
		$v     = isset( $val[ $code ] ) ? (string) $val[ $code ] : '';
		$attrs = ' name="' . esc_attr( yf_mk_name( $f['key'] ) . '[' . $code . ']' ) . '" dir="' . esc_attr( $l['dir'] ) . '" lang="' . esc_attr( $code ) . '" data-yf-pane="' . esc_attr( $code ) . '"' . ( $first ? '' : ' hidden' ) . ' aria-label="' . esc_attr( $f['label'] . ' (' . $l['name'] . ')' ) . '"' . ( '' !== $f['placeholder'] && $first ? ' placeholder="' . esc_attr( $f['placeholder'] ) . '"' : '' );
		$out  .= $area ? '<textarea class="yl-field" rows="' . (int) ( $f['rows'] ?? 3 ) . '"' . $attrs . '>' . esc_textarea( $v ) . '</textarea>' : '<input class="yl-field" value="' . esc_attr( $v ) . '"' . $attrs . '>';
		$first = false;
	}
	return $out . '</div>';
}

/**
 * The selected items of a picker, for drawing.
 *
 * @param string $source product | coupon | page.
 * @param int[]  $ids    Ids.
 * @return array<int,array{id:int,name:string,meta:string,image:string}>
 */
function yf_mk_picked( $source, array $ids ) {
	$out = array();
	foreach ( array_filter( array_map( 'absint', $ids ) ) as $id ) {
		$post = get_post( $id );
		if ( ! $post ) {
			continue;
		}
		$row = array(
			'id'    => $id,
			'name'  => get_the_title( $post ),
			'meta'  => '',
			'image' => '',
		);
		if ( 'product' === $source && function_exists( 'wc_get_product' ) ) {
			$p = wc_get_product( $id );
			if ( $p ) {
				$row['name']  = $p->get_name();
				$row['meta']  = yf_marketing_plain( $p->get_price_html() ) . ( yf_marketing_is_gift_only( $id ) ? ' · ' . __( 'gift only', 'yalla-flora' ) : '' );
				$row['image'] = (string) get_the_post_thumbnail_url( $p->get_parent_id() ? $p->get_parent_id() : $id, 'thumbnail' );
			}
		} elseif ( 'coupon' === $source && class_exists( 'WC_Coupon' ) ) {
			$c           = new WC_Coupon( $id );
			$row['name'] = strtoupper( $c->get_code() );
			$row['meta'] = 'percent' === $c->get_discount_type() ? yf_num( (float) $c->get_amount() ) . '%' : yf_marketing_plain( wc_price( (float) $c->get_amount() ) );
		}
		$out[] = $row;
	}
	return $out;
}

/**
 * A search picker for products, coupons or pages.
 *
 * @param array $f   Definition (source, max).
 * @param array $ids Selected ids.
 * @return string Safe HTML.
 */
function yf_mk_field_posts( array $f, array $ids ) {
	$source = isset( $f['source'] ) && in_array( $f['source'], array( 'product', 'coupon', 'page' ), true ) ? $f['source'] : 'product';
	$max    = (int) ( $f['max'] ?? 0 );
	$name   = yf_mk_name( $f['key'] ) . '[]';
	$rid    = 'yf-mk-res-' . preg_replace( '/[^a-z0-9_-]/i', '-', $f['key'] );
	$ph     = array(
		'product' => __( 'Search bouquets and products…', 'yalla-flora' ),
		'coupon'  => __( 'Search coupons by code…', 'yalla-flora' ),
		'page'    => __( 'Search pages…', 'yalla-flora' ),
	);
	$out    = '<div class="yf-mk-pick" data-mk-pick data-source="' . esc_attr( $source ) . '" data-max="' . esc_attr( (string) $max ) . '" data-name="' . esc_attr( $name ) . '"><input type="hidden" name="' . esc_attr( $name ) . '" value=""><ul class="yf-mk-pick__list" data-mk-pick-list>';
	foreach ( yf_mk_picked( $source, $ids ) as $r ) {
		$out .= '<li class="yf-mk-pick__item" data-id="' . (int) $r['id'] . '">'
			. ( $r['image'] ? '<img src="' . esc_url( $r['image'] ) . '" alt="">' : '<span class="yf-mk-pick__ph">' . yf_ui_icon( 'coupon' === $source ? 'ticket' : ( 'page' === $source ? 'file-text' : 'package' ), 16 ) . '</span>' )
			. '<span class="t"><b>' . esc_html( $r['name'] ) . '</b>' . ( '' !== $r['meta'] ? '<small>' . esc_html( $r['meta'] ) . '</small>' : '' ) . '</span>'
			. '<input type="hidden" name="' . esc_attr( $name ) . '" value="' . (int) $r['id'] . '">'
			. '<button type="button" class="yl-btn ghost yl-icon-btn" data-mk-pick-rm aria-label="' . esc_attr__( 'Remove', 'yalla-flora' ) . '">' . yf_ui_icon( 'x', 15 ) . '</button></li>';
	}
	$out .= '</ul><div class="yf-mk-pick__search"' . ( $max && count( $ids ) >= $max ? ' hidden' : '' ) . '>' . yf_ui_icon( 'search', 16 ) . '<input type="search" class="yl-field" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="' . esc_attr( $rid ) . '" placeholder="' . esc_attr( $ph[ $source ] ) . '" aria-label="' . esc_attr( $f['label'] ) . '" data-mk-pick-q autocomplete="off">'
		. '<ul class="yf-mk-pick__res" id="' . esc_attr( $rid ) . '" role="listbox" hidden data-mk-pick-res></ul></div>'
		. ( $max > 1 ? '<p class="yf-mk-pick__max">' . esc_html( sprintf( /* translators: %d: maximum */ _n( 'Up to %d item.', 'Up to %d items.', $max, 'yalla-flora' ), $max ) ) . '</p>' : '' )
		. '</div>';
	return $out;
}

/**
 * An editable table (Flora Admin's [data-yl-rows]).
 *
 * @param array $f    Definition (cols, add_label).
 * @param array $rows Rows.
 * @return string Safe HTML.
 */
function yf_mk_field_rows( array $f, array $rows ) {
	$cols = (array) ( $f['cols'] ?? array() );
	$name = yf_mk_name( $f['key'] );
	$cell = function ( $col, $ri, $val ) use ( $name ) {
		$n    = $name . '[' . $ri . '][' . $col['key'] . ']';
		$aria = ' aria-label="' . esc_attr( $col['label'] ) . '"';
		if ( 'select' === ( $col['type'] ?? '' ) ) {
			$o = '';
			foreach ( (array) ( $col['options'] ?? array() ) as $ov => $ol ) {
				$o .= '<option value="' . esc_attr( $ov ) . '"' . selected( (string) $val, (string) $ov, false ) . '>' . esc_html( $ol ) . '</option>';
			}
			return '<td><select class="yl-field" name="' . esc_attr( $n ) . '"' . $aria . '>' . $o . '</select></td>';
		}
		$num = 'number' === ( $col['type'] ?? '' );
		return '<td><div class="yl-unit"><input class="yl-field" type="' . ( $num ? 'number' : 'text' ) . '"' . ( $num ? ' step="any" min="0"' : '' ) . ' name="' . esc_attr( $n ) . '" value="' . esc_attr( (string) $val ) . '"' . $aria . '>' . ( ! empty( $col['unit'] ) ? '<span>' . esc_html( $col['unit'] ) . '</span>' : '' ) . '</div></td>';
	};
	$rm  = '<td class="yf-rm"><button class="yl-btn ghost yl-icon-btn" type="button" data-yl-row-rm aria-label="' . esc_attr__( 'Remove row', 'yalla-flora' ) . '">' . yf_ui_icon( 'x', 16 ) . '</button></td>';
	$out = '<div data-yl-rows class="yf-rows"><input type="hidden" name="' . esc_attr( $name ) . '[]" value=""><div class="yf-rows__wrap"><table class="yf-rows__tbl"><thead><tr>';
	foreach ( $cols as $c ) {
		$out .= '<th>' . esc_html( $c['label'] ) . '</th>';
	}
	$out .= '<th></th></tr></thead><tbody>';
	$ri   = 0;
	foreach ( $rows as $row ) {
		if ( ! is_array( $row ) ) {
			continue;
		}
		$out .= '<tr>';
		foreach ( $cols as $c ) {
			$out .= $cell( $c, (string) $ri, $row[ $c['key'] ] ?? '' );
		}
		$out .= $rm . '</tr>';
		++$ri;
	}
	$blank = '';
	foreach ( $cols as $c ) {
		$blank .= $cell( $c, '__i__', $c['default'] ?? '' );
	}
	return $out . '</tbody></table></div><template><tr>' . $blank . $rm . '</tr></template><button class="yl-btn" type="button" data-yl-row-add>' . yf_ui_icon( 'plus', 16 ) . esc_html( $f['add_label'] ?? __( 'Add row', 'yalla-flora' ) ) . '</button></div>';
}

/**
 * Cleans one posted field value.
 *
 * @param array $f   Definition.
 * @param mixed $raw Posted value (null when absent).
 * @return mixed
 */
function yf_mk_field_clean( array $f, $raw ) {
	$type = $f['type'] ?? 'text';
	switch ( $type ) {
		case 'toggle':
			return '1' === (string) $raw;
		case 'number':
		case 'money':
			if ( null === $raw || '' === trim( (string) $raw ) ) {
				return '' === ( $f['default'] ?? '' ) ? 0 : $f['default'];
			}
			$n = (float) str_replace( ',', '.', (string) $raw );
			if ( isset( $f['min'] ) ) {
				$n = max( (float) $f['min'], $n );
			}
			if ( isset( $f['max'] ) ) {
				$n = min( (float) $f['max'], $n );
			}
			return ( ( $f['step'] ?? '' ) === '1' || 'number' === $type && ! isset( $f['step'] ) ) ? (int) round( $n ) : $n;
		case 'select':
		case 'seg':
		case 'look':
			$opts = array_map( 'strval', array_keys( (array) ( $f['options'] ?? array() ) ) );
			if ( in_array( (string) $raw, $opts, true ) ) {
				return (string) $raw;
			}
			return in_array( (string) ( $f['default'] ?? '' ), $opts, true ) ? (string) $f['default'] : ( $opts ? $opts[0] : '' );
		case 'multi':
			$opts = array_map( 'strval', array_keys( (array) ( $f['options'] ?? array() ) ) );
			return array_values( array_intersect( array_map( 'strval', (array) $raw ), $opts ) );
		case 'cats':
		case 'posts':
			$ids = array_values( array_unique( array_filter( array_map( 'absint', (array) $raw ) ) ) );
			return ! empty( $f['max'] ) ? array_slice( $ids, 0, (int) $f['max'] ) : $ids;
		case 'image':
			return absint( $raw );
		case 'url':
			return esc_url_raw( (string) $raw );
		case 'textarea':
			return sanitize_textarea_field( (string) $raw );
		case 'datetime':
			return preg_match( '/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/', substr( (string) $raw, 0, 16 ) ) ? substr( (string) $raw, 0, 16 ) : '';
		case 'i18n':
		case 'i18n_area':
			$map = array();
			foreach ( yf_langs() as $code => $l ) {
				$v            = is_array( $raw ) ? ( $raw[ $code ] ?? '' ) : '';
				$map[ $code ] = 'i18n' === $type ? sanitize_text_field( (string) $v ) : sanitize_textarea_field( (string) $v );
			}
			return $map;
		case 'rows':
			$rows = array();
			foreach ( (array) $raw as $r ) {
				if ( ! is_array( $r ) ) {
					continue;
				}
				$clean = array();
				$any   = false;
				foreach ( (array) ( $f['cols'] ?? array() ) as $c ) {
					$v = $r[ $c['key'] ] ?? '';
					if ( 'number' === ( $c['type'] ?? '' ) ) {
						$v = '' === trim( (string) $v ) ? '' : max( 0, (float) str_replace( ',', '.', (string) $v ) );
					} elseif ( 'select' === ( $c['type'] ?? '' ) ) {
						$opts = array_map( 'strval', array_keys( (array) ( $c['options'] ?? array() ) ) );
						$v    = in_array( (string) $v, $opts, true ) ? (string) $v : ( $opts ? $opts[0] : '' );
					} else {
						$v = sanitize_text_field( (string) $v );
					}
					$clean[ $c['key'] ] = $v;
					if ( 'select' !== ( $c['type'] ?? '' ) && '' !== (string) $v ) {
						$any = true;
					}
				}
				if ( $any ) {
					$rows[] = $clean;
				}
			}
			return $rows;
		default:
			return sanitize_text_field( (string) $raw );
	}
}
