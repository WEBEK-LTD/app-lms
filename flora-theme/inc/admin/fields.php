<?php
/**
 * Flora Admin fields: one definition draws the field (yf_field()) and
 * sanitises what was posted (yf_field_values()).
 *
 * Field definition:
 *   key         Dotted setting key (required except for note/html).
 *   type        toggle | text | textarea | richtext | number | select | seg | multi |
 *               color | image | gallery | time | date | url | email | secret | code |
 *               page | i18n (one text per language) | i18n_area | rows | note | html
 *   label, desc
 *   options     select/seg/multi: value => label.
 *   unit, min, max, step, placeholder, mono, wide, rows (textarea height)
 *   if          Key of a toggle: the field stays out of sight until that is on.
 *   cols        rows type: [ [ 'key' => 'name', 'label' => …, 'type' => text|number|select|toggle|time|i18n, 'options' => … ], … ]
 *   render      html type: callable( $f ) that echoes safe HTML.
 *
 * Values of the "rows" type are saved as a list of associative rows.
 * Values of "i18n" types are saved as key (main language) and key@<lang>.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Field id attribute.
 *
 * @param string $key Key.
 * @return string
 */
function yf_field_id( $key ) {
	return 'yf-' . preg_replace( '/[^a-z0-9_-]/i', '-', (string) $key );
}

/**
 * Field name attribute.
 *
 * @param string $key Key.
 * @return string
 */
function yf_field_name( $key ) {
	return 's[' . $key . ']';
}

/**
 * Draws a field.
 *
 * @param array $f Definition.
 */
function yf_field( array $f ) {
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
			'if'          => '',
		)
	);
	$type = $f['type'];
	$key  = $f['key'];
	$id   = yf_field_id( $key );
	$name = yf_field_name( $key );
	$val  = '' !== $key ? yf_opt( $key, '' ) : '';
	$wide = $f['wide'] || in_array( $type, array( 'rows', 'i18n_area', 'richtext', 'gallery', 'note', 'code' ), true );
	$lb   = '<div class="lb"><b>' . esc_html( $f['label'] ) . '</b>' . ( '' !== $f['desc'] && 'note' !== $type ? '<span>' . esc_html( $f['desc'] ) . '</span>' : '' ) . '</div>';
	$k    = esc_attr( wp_strip_all_tags( $f['label'] . ' ' . $f['desc'] ) );
	$ph   = '' !== $f['placeholder'] ? ' placeholder="' . esc_attr( $f['placeholder'] ) . '"' : '';
	$aria = ' aria-label="' . esc_attr( $f['label'] ) . '"';

	$if   = '' !== $f['if'] ? ' data-yf-if="' . esc_attr( yf_field_id( $f['if'] ) ) . '"' : '';

	echo '<div class="yl-f' . ( $wide ? ' wide' : '' ) . ( '' !== $if && ! yf_on( $f['if'] ) ? ' is-off' : '' ) . '" data-k="' . $k . '"' . $if . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
	if ( 'note' !== $type ) {
		echo $lb; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
	}
	switch ( $type ) {
		case 'toggle':
			echo '<input type="hidden" name="' . esc_attr( $name ) . '" value="0"><input class="yl-tg" type="checkbox" role="switch" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="1" ' . checked( (bool) $val, true, false ) . $aria . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'select':
		case 'page':
			$opts = 'page' === $type ? yf_field_pages() : (array) $f['options'];
			echo '<select class="yl-field" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '"' . $aria . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			foreach ( $opts as $ov => $ol ) {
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
		case 'multi':
			$val = (array) $val;
			echo '<div class="yl-chips"><input type="hidden" name="' . esc_attr( $name ) . '[]" value="">';
			foreach ( (array) $f['options'] as $ov => $ol ) {
				echo '<label><input type="checkbox" name="' . esc_attr( $name ) . '[]" value="' . esc_attr( $ov ) . '"' . checked( in_array( (string) $ov, array_map( 'strval', $val ), true ), true, false ) . '><span>' . esc_html( $ol ) . '</span></label>';
			}
			echo '</div>';
			break;
		case 'number':
			echo '<div class="yl-unit"><input class="yl-field" type="number" step="' . esc_attr( isset( $f['step'] ) ? $f['step'] : 'any' ) . '" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $val ) . '"' . ( isset( $f['min'] ) ? ' min="' . esc_attr( $f['min'] ) . '"' : '' ) . ( isset( $f['max'] ) ? ' max="' . esc_attr( $f['max'] ) . '"' : '' ) . $aria . $ph . '>' . ( '' !== $f['unit'] ? '<span>' . esc_html( $f['unit'] ) . '</span>' : '' ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'textarea':
			echo '<textarea class="yl-field" rows="' . (int) ( $f['rows'] ?? 4 ) . '" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '"' . $aria . $ph . '>' . esc_textarea( (string) $val ) . '</textarea>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'code':
			echo '<textarea class="yl-field mono" rows="' . (int) ( $f['rows'] ?? 8 ) . '" spellcheck="false" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '"' . $aria . $ph . '>' . esc_textarea( (string) $val ) . '</textarea>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'richtext':
			echo '<div class="yf-rich">';
			wp_editor(
				(string) $val,
				str_replace( '-', '_', $id ),
				array(
					'textarea_name' => $name,
					'textarea_rows' => (int) ( $f['rows'] ?? 8 ),
					'media_buttons' => false,
					'teeny'         => true,
				)
			);
			echo '</div>';
			break;
		case 'color':
			echo '<div class="yl-unit"><input type="color" value="' . esc_attr( $val ) . '" data-yl-color="' . esc_attr( $id ) . '"' . $aria . ' style="width:44px;height:40px;border:0;background:none;padding:0"><input class="yl-field mono" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $val ) . '" pattern="#[0-9A-Fa-f]{6}"' . $aria . '></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'image':
			$img = (int) $val;
			$src = $img ? wp_get_attachment_image_url( $img, 'medium' ) : '';
			echo '<div data-yl-img class="yf-img"><input type="hidden" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $img ? $img : '' ) . '"><img data-yl-img-view alt="" src="' . esc_url( (string) $src ) . '"' . ( $src ? '' : ' hidden' ) . '><button class="yl-btn" type="button" data-yl-img-pick data-title="' . esc_attr( $f['label'] ) . '">' . yf_ui_icon( 'image', 16 ) . esc_html__( 'Choose image', 'yalla-flora' ) . '</button><button class="yl-btn ghost" type="button" data-yl-img-rm' . ( $img ? '' : ' hidden' ) . '>' . esc_html__( 'Remove', 'yalla-flora' ) . '</button></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'gallery':
			$ids = array_filter( array_map( 'absint', is_array( $val ) ? $val : explode( ',', (string) $val ) ) );
			echo '<div data-yf-gallery class="yf-gallery"><input type="hidden" name="' . esc_attr( $name ) . '" value="' . esc_attr( implode( ',', $ids ) ) . '"><div class="yf-gallery__list">';
			foreach ( $ids as $gid ) {
				echo '<img src="' . esc_url( (string) wp_get_attachment_image_url( $gid, 'thumbnail' ) ) . '" alt="" data-id="' . (int) $gid . '">';
			}
			echo '</div><button class="yl-btn" type="button" data-yf-gallery-pick data-title="' . esc_attr( $f['label'] ) . '">' . yf_ui_icon( 'image', 16 ) . esc_html__( 'Choose images', 'yalla-flora' ) . '</button></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'secret':
			$masked = '' !== (string) $val ? str_repeat( '•', 10 ) . substr( (string) $val, -4 ) : '';
			echo '<input class="yl-field mono" autocomplete="off" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $masked ) . '" placeholder="' . esc_attr__( 'Paste key', 'yalla-flora' ) . '"' . $aria . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'i18n':
		case 'i18n_area':
			echo yf_field_i18n( $f ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			break;
		case 'rows':
			echo yf_field_rows( $f, is_array( $val ) ? $val : array() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			break;
		case 'note':
			echo '<div class="yl-alert" style="margin:0;align-items:center">' . yf_ui_icon( 'info', 17 ) . '<span style="flex:1"><b>' . esc_html( $f['label'] ) . '</b> ' . esc_html( $f['desc'] ) . '</span></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			break;
		case 'html':
			if ( isset( $f['render'] ) && is_callable( $f['render'] ) ) {
				echo '<div>';
				call_user_func( $f['render'], $f );
				echo '</div>';
			}
			break;
		default: // text, url, email, time, date.
			$it = in_array( $type, array( 'url', 'email', 'time', 'date' ), true ) ? $type : 'text';
			echo '<input class="yl-field' . ( ! empty( $f['mono'] ) ? ' mono' : '' ) . '" type="' . esc_attr( $it ) . '" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( (string) $val ) . '"' . $aria . $ph . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
	echo '</div>';
}

/**
 * Pages for a "page" field.
 *
 * @return array<string,string>
 */
function yf_field_pages() {
	$out = array( '0' => __( '— None —', 'yalla-flora' ) );
	foreach ( get_pages( array( 'sort_column' => 'post_title' ) ) as $p ) {
		$out[ (string) $p->ID ] = $p->post_title;
	}
	return $out;
}

/**
 * One input per language, with language tabs.
 *
 * @param array $f Definition.
 * @return string Safe HTML.
 */
function yf_field_i18n( array $f ) {
	$area  = 'i18n_area' === $f['type'];
	$langs = yf_langs();
	$main  = yf_default_lang();
	$raw   = yf_settings_raw();
	$d     = yf_defaults();
	$out   = '<div class="yf-i18n" data-yf-i18n><div class="yf-i18n__tabs" role="tablist">';
	$first = true;
	foreach ( $langs as $code => $l ) {
		$out  .= '<button type="button" role="tab" class="' . ( $first ? 'on' : '' ) . '" data-yf-lang="' . esc_attr( $code ) . '" aria-selected="' . ( $first ? 'true' : 'false' ) . '">' . esc_html( strtoupper( $code ) ) . '</button>';
		$first = false;
	}
	$out  .= '</div>';
	$first = true;
	foreach ( $langs as $code => $l ) {
		$k     = $code === $main ? $f['key'] : $f['key'] . '@' . $code;
		$v     = array_key_exists( $k, $raw ) ? $raw[ $k ] : ( $d[ $k ] ?? '' );
		$attrs = ' name="' . esc_attr( yf_field_name( $k ) ) . '" dir="' . esc_attr( $l['dir'] ) . '" lang="' . esc_attr( $code ) . '" data-yf-pane="' . esc_attr( $code ) . '"' . ( $first ? '' : ' hidden' ) . ' aria-label="' . esc_attr( $f['label'] . ' (' . $l['name'] . ')' ) . '"' . ( '' !== $f['placeholder'] ? ' placeholder="' . esc_attr( $f['placeholder'] ) . '"' : '' );
		$out  .= $area ? '<textarea class="yl-field" rows="' . (int) ( $f['rows'] ?? 4 ) . '"' . $attrs . '>' . esc_textarea( (string) $v ) . '</textarea>' : '<input class="yl-field" value="' . esc_attr( (string) $v ) . '"' . $attrs . '>';
		$first = false;
	}
	return $out . '</div>';
}

/**
 * An editable table (rows added and removed in the browser).
 *
 * @param array $f    Definition.
 * @param array $rows Saved rows.
 * @return string Safe HTML.
 */
function yf_field_rows( array $f, array $rows ) {
	$cols = (array) ( $f['cols'] ?? array() );
	$name = yf_field_name( $f['key'] );
	$cell = function ( $col, $ri, $val ) use ( $name ) {
		$n    = $name . '[' . $ri . '][' . $col['key'] . ']';
		$type = $col['type'] ?? 'text';
		$aria = ' aria-label="' . esc_attr( $col['label'] ) . '"';
		switch ( $type ) {
			case 'select':
				$o = '';
				foreach ( (array) ( $col['options'] ?? array() ) as $ov => $ol ) {
					$o .= '<option value="' . esc_attr( $ov ) . '"' . selected( (string) $val, (string) $ov, false ) . '>' . esc_html( $ol ) . '</option>';
				}
				return '<td><select class="yl-field" name="' . esc_attr( $n ) . '"' . $aria . '>' . $o . '</select></td>';
			case 'toggle':
				return '<td><input type="hidden" name="' . esc_attr( $n ) . '" value="0"><input class="yl-tg" type="checkbox" name="' . esc_attr( $n ) . '" value="1"' . checked( (bool) $val, true, false ) . $aria . '></td>';
			case 'number':
				return '<td><input class="yl-field" type="number" step="any" name="' . esc_attr( $n ) . '" value="' . esc_attr( (string) $val ) . '"' . $aria . '></td>';
			case 'time':
			case 'date':
				return '<td><input class="yl-field" type="' . esc_attr( $type ) . '" name="' . esc_attr( $n ) . '" value="' . esc_attr( (string) $val ) . '"' . $aria . '></td>';
			case 'i18n':
				$h = '<td class="yf-cell-i18n">';
				foreach ( yf_langs() as $code => $l ) {
					$v  = is_array( $val ) ? ( $val[ $code ] ?? '' ) : ( yf_default_lang() === $code ? (string) $val : '' );
					$h .= '<input class="yl-field" name="' . esc_attr( $n . '[' . $code . ']' ) . '" value="' . esc_attr( (string) $v ) . '" dir="' . esc_attr( $l['dir'] ) . '" placeholder="' . esc_attr( strtoupper( $code ) ) . '" aria-label="' . esc_attr( $col['label'] . ' (' . $l['name'] . ')' ) . '">';
				}
				return $h . '</td>';
			default:
				return '<td><input class="yl-field" name="' . esc_attr( $n ) . '" value="' . esc_attr( (string) $val ) . '"' . $aria . '></td>';
		}
	};
	$rm   = '<td class="yf-rm"><button class="yl-btn ghost yl-icon-btn" type="button" data-yl-row-rm aria-label="' . esc_attr__( 'Remove row', 'yalla-flora' ) . '">' . yf_ui_icon( 'x', 16 ) . '</button></td>';
	$out  = '<div data-yl-rows class="yf-rows"><input type="hidden" name="' . esc_attr( $name ) . '[]" value=""><div class="yf-rows__wrap"><table class="yf-rows__tbl"><thead><tr>';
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
 * Sanitises a scalar by field type.
 *
 * @param string $type  Type.
 * @param mixed  $v     Raw.
 * @param array  $f     Definition.
 * @return mixed
 */
function yf_field_clean( $type, $v, array $f = array() ) {
	switch ( $type ) {
		case 'toggle':
			return '1' === (string) $v || true === $v;
		case 'number':
			if ( '' === trim( (string) $v ) ) {
				return '';
			}
			$n = (float) str_replace( ',', '.', (string) $v );
			if ( isset( $f['min'] ) ) {
				$n = max( (float) $f['min'], $n );
			}
			if ( isset( $f['max'] ) ) {
				$n = min( (float) $f['max'], $n );
			}
			return $n;
		case 'textarea':
		case 'i18n_area':
			return sanitize_textarea_field( (string) $v );
		case 'richtext':
			return wp_kses_post( (string) $v );
		case 'code':
			return current_user_can( 'unfiltered_html' ) ? (string) $v : wp_kses_post( (string) $v );
		case 'color':
			$c = sanitize_hex_color( (string) $v );
			return $c ? $c : '';
		case 'image':
		case 'page':
			return absint( $v );
		case 'gallery':
			return implode( ',', array_filter( array_map( 'absint', explode( ',', (string) $v ) ) ) );
		case 'url':
			return esc_url_raw( (string) $v );
		case 'email':
			return sanitize_email( (string) $v );
		case 'time':
			return preg_match( '/^([01]\d|2[0-3]):[0-5]\d$/', (string) $v ) ? (string) $v : '';
		case 'date':
			return preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $v ) ? (string) $v : '';
		case 'select':
		case 'seg':
			$opts = isset( $f['options'] ) ? array_map( 'strval', array_keys( (array) $f['options'] ) ) : array();
			return in_array( (string) $v, $opts, true ) ? (string) $v : ( $opts ? $opts[0] : '' );
		default:
			return sanitize_text_field( (string) $v );
	}
}

/**
 * The values a field posts, sanitised: key => value (several for i18n).
 *
 * @param array $f  Definition.
 * @param array $in Posted s[] array.
 * @return array<string,mixed>
 */
function yf_field_values( array $f, array $in ) {
	$type = $f['type'] ?? 'text';
	$key  = $f['key'] ?? '';
	if ( '' === $key || in_array( $type, array( 'note', 'html' ), true ) ) {
		return array();
	}
	if ( 'i18n' === $type || 'i18n_area' === $type ) {
		$out = array();
		foreach ( yf_langs() as $code => $l ) {
			$k = yf_default_lang() === $code ? $key : $key . '@' . $code;
			if ( array_key_exists( $k, $in ) ) {
				$out[ $k ] = yf_field_clean( 'i18n' === $type ? 'text' : 'textarea', $in[ $k ] );
			}
		}
		return $out;
	}
	if ( ! array_key_exists( $key, $in ) ) {
		return array();
	}
	$raw = $in[ $key ];
	if ( 'secret' === $type ) {
		$raw = trim( (string) $raw );
		if ( false !== strpos( $raw, '•' ) ) {
			return array(); // Unchanged mask: keep the saved secret.
		}
		return array( $key => sanitize_text_field( $raw ) );
	}
	if ( 'multi' === $type ) {
		$opts = array_map( 'strval', array_keys( (array) ( $f['options'] ?? array() ) ) );
		return array( $key => array_values( array_intersect( array_map( 'strval', (array) $raw ), $opts ) ) );
	}
	if ( 'rows' === $type ) {
		$rows = array();
		foreach ( (array) $raw as $r ) {
			if ( ! is_array( $r ) ) {
				continue;
			}
			$clean = array();
			$any   = false;
			foreach ( (array) ( $f['cols'] ?? array() ) as $c ) {
				$ct = $c['type'] ?? 'text';
				$v  = $r[ $c['key'] ] ?? '';
				if ( 'i18n' === $ct ) {
					$m = array();
					foreach ( yf_langs() as $code => $l ) {
						$m[ $code ] = sanitize_text_field( (string) ( is_array( $v ) ? ( $v[ $code ] ?? '' ) : '' ) );
					}
					$clean[ $c['key'] ] = $m;
					$any                = $any || '' !== implode( '', $m );
				} else {
					$clean[ $c['key'] ] = yf_field_clean( $ct, $v, $c );
					$any                = $any || ( 'toggle' !== $ct && '' !== (string) $clean[ $c['key'] ] );
				}
			}
			if ( $any ) {
				$rows[] = $clean;
			}
		}
		return array( $key => $rows );
	}
	return array( $key => yf_field_clean( $type, $raw, $f ) );
}
