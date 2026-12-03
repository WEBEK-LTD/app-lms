<?php
/**
 * Yalla Editor page data: reading, cleaning and saving it, the saved
 * versions (history), and the site's global colours.
 *
 * Post meta: _yalla_editor ('1' when the page shows its Yalla Editor
 * layout), _yalla_editor_data (JSON), _yalla_editor_css (the page's CSS),
 * _yalla_editor_js ('1' when it needs the front-end script) and
 * _yalla_editor_history (the last saved versions).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

const YALLA_EDITOR_META     = '_yalla_editor';
const YALLA_EDITOR_DATA     = '_yalla_editor_data';
const YALLA_EDITOR_CSS      = '_yalla_editor_css';
const YALLA_EDITOR_JS       = '_yalla_editor_js';
const YALLA_EDITOR_HISTORY  = '_yalla_editor_history';
const YALLA_EDITOR_KIT      = 'yalla_editor_kit';
const YALLA_EDITOR_KEEP     = 10;
const YALLA_EDITOR_MAX_ELS  = 3000;
const YALLA_EDITOR_MAX_DEEP = 10;

/**
 * Registers the meta keys (not shown in the REST API: the editor has its own routes).
 */
function yalla_editor_register_meta() {
	foreach ( array( YALLA_EDITOR_META, YALLA_EDITOR_DATA, YALLA_EDITOR_CSS, YALLA_EDITOR_JS, YALLA_EDITOR_HISTORY ) as $key ) {
		register_meta(
			'post',
			$key,
			array(
				'single'        => true,
				'show_in_rest'  => false,
				// Written only through Yalla Editor's own save, which cleans every
				// value: never directly (custom fields, XML-RPC, REST).
				'auth_callback' => '__return_false',
			)
		);
	}
}
add_action( 'init', 'yalla_editor_register_meta' );

/**
 * A post's page data (empty when it has none).
 *
 * @param int $post_id Post.
 * @return array
 */
function yalla_editor_get( $post_id ) {
	$raw  = (string) get_post_meta( (int) $post_id, YALLA_EDITOR_DATA, true );
	$data = '' !== $raw ? json_decode( $raw, true ) : null;
	if ( ! is_array( $data ) ) {
		$data = array();
	}
	return array(
		'v'    => 1,
		'els'  => isset( $data['els'] ) && is_array( $data['els'] ) ? $data['els'] : array(),
		'page' => isset( $data['page'] ) && is_array( $data['page'] ) ? $data['page'] : array(),
	);
}

/**
 * Whether a post shows its Yalla Editor layout.
 *
 * @param int $post_id Post.
 * @return bool
 */
function yalla_editor_is_built( $post_id ) {
	return $post_id && '1' === (string) get_post_meta( (int) $post_id, YALLA_EDITOR_META, true );
}

/**
 * Cleans page data sent by the editor.
 *
 * @param mixed $data Data.
 * @return array
 */
function yalla_editor_clean_data( $data ) {
	$data  = is_array( $data ) ? $data : array();
	$count = 0;
	$seen  = array();
	return array(
		'v'    => 1,
		'els'  => yalla_editor_clean_els( isset( $data['els'] ) && is_array( $data['els'] ) ? $data['els'] : array(), 0, $count, $seen ),
		'page' => yalla_editor_clean_page( isset( $data['page'] ) && is_array( $data['page'] ) ? $data['page'] : array() ),
	);
}

/**
 * Page settings: the page layout.
 *
 * @param array $page Settings.
 * @return array
 */
function yalla_editor_clean_page( array $page ) {
	$layout = isset( $page['layout'] ) && in_array( $page['layout'], array( 'default', 'full', 'canvas' ), true ) ? $page['layout'] : 'full';
	return array( 'layout' => $layout );
}

/**
 * Cleans elements: known kinds only, unique ids, settings through their
 * controls; widgets only inside containers.
 *
 * @param array $els   Elements.
 * @param int   $depth Nesting depth.
 * @param int   $count Elements so far.
 * @param array $seen  Ids so far.
 * @return array
 */
function yalla_editor_clean_els( array $els, $depth, &$count, array &$seen ) {
	$out = array();
	if ( $depth > YALLA_EDITOR_MAX_DEEP ) {
		return $out;
	}
	foreach ( $els as $node ) {
		if ( ! is_array( $node ) || $count >= YALLA_EDITOR_MAX_ELS ) {
			continue;
		}
		$t = isset( $node['t'] ) && 'w' === $node['t'] ? 'w' : 'c';
		// The page holds containers; a widget on its own gets one.
		if ( 'w' === $t && 0 === $depth ) {
			$node = array(
				't' => 'c',
				's' => array(),
				'c' => array( $node ),
			);
			$t    = 'c';
		}
		$clean = array( 't' => $t );
		if ( 'w' === $t ) {
			$name = isset( $node['w'] ) && is_string( $node['w'] ) ? sanitize_key( $node['w'] ) : '';
			$all  = yalla_editor_widgets();
			if ( ! isset( $all[ $name ] ) ) {
				continue;
			}
			$clean['w'] = $name;
		}
		$id = isset( $node['id'] ) && is_string( $node['id'] ) ? strtolower( preg_replace( '/[^a-zA-Z0-9]/', '', $node['id'] ) ) : '';
		$id = substr( $id, 0, 12 );
		if ( '' === $id || isset( $seen[ $id ] ) ) {
			do {
				$id = strtolower( wp_generate_password( 7, false ) );
			} while ( isset( $seen[ $id ] ) );
		}
		$seen[ $id ] = true;
		$clean       = array( 'id' => $id ) + $clean;
		$def         = yalla_editor_def( $clean );
		$clean['s']  = yalla_editor_clean_settings( $def['controls'], isset( $node['s'] ) && is_array( $node['s'] ) ? $node['s'] : array() );
		++$count;
		if ( 'c' === $t ) {
			$clean['c'] = yalla_editor_clean_els( isset( $node['c'] ) && is_array( $node['c'] ) ? $node['c'] : array(), $depth + 1, $count, $seen );
		}
		$out[] = $clean;
	}
	return $out;
}

/**
 * Cleans an element's settings: only its controls (and their tablet and
 * mobile values), each through its type; values equal to the default are
 * not stored.
 *
 * @param array $controls Controls.
 * @param array $s        Settings.
 * @return array
 */
function yalla_editor_clean_settings( array $controls, array $s ) {
	$out = array();
	foreach ( $controls as $id => $c ) {
		$keys = array( $id );
		if ( ! empty( $c['responsive'] ) ) {
			$keys[] = $id . '__t';
			$keys[] = $id . '__m';
		}
		foreach ( $keys as $key ) {
			if ( ! array_key_exists( $key, $s ) ) {
				continue;
			}
			$v = 'hidden' === $c['type'] ? yalla_editor_clean_hidden( $id, $s[ $key ] ) : yalla_editor_clean_value( $c, $s[ $key ] );
			// A device value of nothing follows the bigger screen; the main one keeps an explicit nothing.
			if ( $key !== $id && yalla_editor_blank( $v ) ) {
				continue;
			}
			$out[ $key ] = $v;
		}
	}
	return $out;
}

/**
 * The Advanced tab's attributes.
 *
 * @param string $id Setting.
 * @param mixed  $v  Value.
 * @return string
 */
function yalla_editor_clean_hidden( $id, $v ) {
	$v = is_scalar( $v ) ? trim( (string) $v ) : '';
	if ( '_cssid' === $id ) {
		return preg_match( '/^[A-Za-z][\w-]{0,63}$/', $v ) ? $v : '';
	}
	if ( '_class' === $id ) {
		return implode( ' ', array_filter( array_map( 'sanitize_html_class', preg_split( '/\s+/', $v ) ) ) );
	}
	return substr( sanitize_text_field( $v ), 0, 80 );
}

/**
 * Saves a post's page data: the data, its CSS, a plain copy of the page in
 * the post content (for search, feeds and a site without the theme) and the
 * previous version in the history.
 *
 * @param int   $post_id Post.
 * @param array $data    Page data (from the editor).
 * @param array $args    status (publish | draft | ''), title, on (bool, default true).
 * @return array|WP_Error Clean data.
 */
function yalla_editor_save( $post_id, $data, array $args = array() ) {
	$post = get_post( (int) $post_id );
	if ( ! $post ) {
		return new WP_Error( 'yalla_editor_missing', __( 'That page was not found.', 'yalla' ) );
	}
	$clean = yalla_editor_clean_data( $data );
	$json  = (string) wp_json_encode( $clean );
	$old   = (string) get_post_meta( $post->ID, YALLA_EDITOR_DATA, true );
	if ( '' !== $old && $old !== $json ) {
		$hist = get_post_meta( $post->ID, YALLA_EDITOR_HISTORY, true );
		$hist = is_array( $hist ) ? $hist : array();
		array_unshift(
			$hist,
			array(
				't' => time(),
				'u' => get_current_user_id(),
				'd' => $old,
			)
		);
		update_post_meta( $post->ID, YALLA_EDITOR_HISTORY, wp_slash( array_slice( $hist, 0, YALLA_EDITOR_KEEP ) ) );
	}
	update_post_meta( $post->ID, YALLA_EDITOR_DATA, wp_slash( $json ) );
	update_post_meta( $post->ID, YALLA_EDITOR_CSS, wp_slash( yalla_editor_page_css( $clean ) ) );
	update_post_meta( $post->ID, YALLA_EDITOR_JS, yalla_editor_needs_script( $clean['els'] ) ? '1' : '' );
	if ( ! isset( $args['on'] ) || $args['on'] ) {
		update_post_meta( $post->ID, YALLA_EDITOR_META, '1' );
	}
	yalla_editor_apply_layout( $post->ID, $clean['page']['layout'] );

	$ctx    = array(
		'edit' => false,
		'post' => $post->ID,
	);
	$update = array(
		'ID'           => $post->ID,
		'post_content' => yalla_editor_plain_copy( yalla_editor_render_page( $clean, $ctx ) ),
	);
	if ( isset( $args['title'] ) && is_string( $args['title'] ) && '' !== trim( $args['title'] ) ) {
		$update['post_title'] = sanitize_text_field( $args['title'] );
	}
	$status = isset( $args['status'] ) ? (string) $args['status'] : '';
	if ( 'publish' === $status && 'publish' !== $post->post_status ) {
		$type = get_post_type_object( $post->post_type );
		if ( $type && current_user_can( $type->cap->publish_posts ) ) {
			$update['post_status'] = 'publish';
		} else {
			$update['post_status'] = 'pending';
		}
	} elseif ( 'draft' === $status && in_array( $post->post_status, array( 'auto-draft', 'draft' ), true ) ) {
		$update['post_status'] = 'draft';
	}
	$GLOBALS['yalla_editor_saving'] = true;
	$r                              = wp_update_post( wp_slash( $update ), true );
	$GLOBALS['yalla_editor_saving'] = false;
	if ( is_wp_error( $r ) ) {
		return $r;
	}
	/**
	 * After a page was saved from Yalla Editor.
	 *
	 * @param int   $post_id Post.
	 * @param array $clean   Page data.
	 */
	do_action( 'yalla_editor_saved', $post->ID, $clean );
	return $clean;
}

/**
 * The page's markup kept in the post content: the text, links and pictures,
 * without the editor's styles.
 *
 * @param string $html Rendered page.
 * @return string
 */
function yalla_editor_plain_copy( $html ) {
	$html = preg_replace( '#<(script|style)\b[^>]*>.*?</\1>#is', '', (string) $html );
	$html = preg_replace( '#<svg\b[^>]*>.*?</svg>#is', '', (string) $html );
	return trim( wp_kses_post( (string) $html ) );
}

/**
 * Sets the page template for the page layout.
 *
 * @param int    $post_id Post.
 * @param string $layout  default | full | canvas.
 */
function yalla_editor_apply_layout( $post_id, $layout ) {
	if ( ! in_array( get_post_type( $post_id ), array( 'page', 'post' ), true ) ) {
		return;
	}
	$map = array(
		'default' => '',
		'full'    => 'page-templates/full-width.php',
		'canvas'  => 'yalla-editor/canvas.php',
	);
	$tpl = isset( $map[ $layout ] ) ? $map[ $layout ] : '';
	if ( '' === $tpl ) {
		delete_post_meta( $post_id, '_wp_page_template' );
	} else {
		update_post_meta( $post_id, '_wp_page_template', $tpl );
	}
}

/**
 * The page layout from the page template.
 *
 * @param int $post_id Post.
 * @return string
 */
function yalla_editor_layout_of( $post_id ) {
	$tpl = (string) get_post_meta( $post_id, '_wp_page_template', true );
	if ( 'yalla-editor/canvas.php' === $tpl ) {
		return 'canvas';
	}
	if ( 'page-templates/full-width.php' === $tpl ) {
		return 'full';
	}
	return 'default';
}

/**
 * The saved versions of a page (newest first): time, author's name.
 *
 * @param int $post_id Post.
 * @return array
 */
function yalla_editor_history( $post_id ) {
	$hist = get_post_meta( (int) $post_id, YALLA_EDITOR_HISTORY, true );
	$out  = array();
	foreach ( is_array( $hist ) ? $hist : array() as $i => $h ) {
		$user  = get_userdata( (int) $h['u'] );
		$out[] = array(
			'i'    => $i,
			't'    => (int) $h['t'],
			'when' => wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), (int) $h['t'] ),
			'who'  => $user ? $user->display_name : '',
		);
	}
	return $out;
}

/**
 * One saved version's data.
 *
 * @param int $post_id Post.
 * @param int $i       Index.
 * @return array|null
 */
function yalla_editor_history_item( $post_id, $i ) {
	$hist = get_post_meta( (int) $post_id, YALLA_EDITOR_HISTORY, true );
	if ( ! is_array( $hist ) || ! isset( $hist[ $i ]['d'] ) ) {
		return null;
	}
	$data = json_decode( (string) $hist[ $i ]['d'], true );
	return is_array( $data ) ? yalla_editor_clean_data( $data ) : null;
}

/**
 * The global colours: the theme's (fixed, following the Customizer) and the
 * site's own. Each: k (key), n (name), v (value), own (bool).
 *
 * @return array
 */
function yalla_editor_kit_colors() {
	$out = array(
		array(
			'k' => 'primary',
			'n' => __( 'Brand', 'yalla' ),
			'v' => 'var(--brand)',
		),
		array(
			'k' => 'accent',
			'n' => __( 'Brand text', 'yalla' ),
			'v' => 'var(--brand-t)',
		),
		array(
			'k' => 'text',
			'n' => __( 'Text', 'yalla' ),
			'v' => 'var(--ink)',
		),
		array(
			'k' => 'muted',
			'n' => __( 'Muted text', 'yalla' ),
			'v' => 'var(--mut)',
		),
		array(
			'k' => 'panel',
			'n' => __( 'Panel', 'yalla' ),
			'v' => 'var(--panel)',
		),
		array(
			'k' => 'soft',
			'n' => __( 'Soft background', 'yalla' ),
			'v' => 'var(--soft)',
		),
		array(
			'k' => 'surface',
			'n' => __( 'Surface', 'yalla' ),
			'v' => 'var(--surface)',
		),
		array(
			'k' => 'line',
			'n' => __( 'Lines', 'yalla' ),
			'v' => 'var(--line)',
		),
	);
	$kit = get_option( YALLA_EDITOR_KIT, array() );
	foreach ( is_array( $kit ) && isset( $kit['colors'] ) && is_array( $kit['colors'] ) ? $kit['colors'] : array() as $c ) {
		if ( isset( $c['k'], $c['n'], $c['v'] ) ) {
			$out[] = array(
				'k'   => (string) $c['k'],
				'n'   => (string) $c['n'],
				'v'   => (string) $c['v'],
				'own' => true,
			);
		}
	}
	return $out;
}

/**
 * Saves the site's own global colours.
 *
 * @param mixed $colors List of {k, n, v}.
 * @return array The colours kept.
 */
function yalla_editor_save_kit( $colors ) {
	$keep = array();
	$seen = array();
	foreach ( is_array( $colors ) ? array_slice( $colors, 0, 40 ) : array() as $c ) {
		if ( ! is_array( $c ) ) {
			continue;
		}
		$v = isset( $c['v'] ) ? yalla_editor_clean_color( $c['v'] ) : '';
		$n = isset( $c['n'] ) && is_scalar( $c['n'] ) ? substr( sanitize_text_field( (string) $c['n'] ), 0, 40 ) : '';
		$k = isset( $c['k'] ) && is_string( $c['k'] ) && preg_match( '/^c[a-z0-9]{1,12}$/', $c['k'] ) ? $c['k'] : 'c' . strtolower( wp_generate_password( 6, false ) );
		if ( '' === $v || 0 === strpos( $v, 'g:' ) || '' === $n || isset( $seen[ $k ] ) ) {
			continue;
		}
		$seen[ $k ] = true;
		$keep[]     = array(
			'k' => $k,
			'n' => $n,
			'v' => $v,
		);
	}
	update_option( YALLA_EDITOR_KIT, array( 'colors' => $keep ), false );
	return $keep;
}
