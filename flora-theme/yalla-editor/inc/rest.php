<?php
/**
 * Yalla Editor REST routes (namespace yalla-editor/v1), for the editor only:
 *
 * - POST render  {post, els, all}   the HTML of some elements (YALLA_EDITOR_DRAW_ELS
 *                                   at most) and, when all is sent, the page CSS;
 * - POST save    {post, data, status, title} saves the page;
 * - POST clean   {post, html}      markup typed in a rich text box, made safe
 *                                   to show in the editor's visual box;
 * - GET  history {post}             the saved versions; GET history/item {post, i};
 * - POST mode    {post, on}         shows the page's layout, or its content again;
 * - POST restore {post}             puts back what the page showed before its
 *                                   layout (kept on the first save): its content
 *                                   and template; the layout is turned off, its
 *                                   data and saved versions stay;
 * - POST kit     {colors}           the site's global colours.
 *
 * Every route needs the theme licence, Yalla Editor on, and the right to
 * edit that page (the colours: to edit the theme's options).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the routes.
 */
function yalla_editor_rest_routes() {
	$post = array(
		'required'          => true,
		'type'              => 'integer',
		'sanitize_callback' => 'absint',
	);
	register_rest_route(
		'yalla-editor/v1',
		'/render',
		array(
			'methods'             => 'POST',
			'callback'            => 'yalla_editor_rest_render',
			'permission_callback' => 'yalla_editor_rest_can',
			'args'                => array( 'post' => $post ),
		)
	);
	register_rest_route(
		'yalla-editor/v1',
		'/save',
		array(
			'methods'             => 'POST',
			'callback'            => 'yalla_editor_rest_save',
			'permission_callback' => 'yalla_editor_rest_can',
			'args'                => array( 'post' => $post ),
		)
	);
	register_rest_route(
		'yalla-editor/v1',
		'/clean',
		array(
			'methods'             => 'POST',
			'callback'            => 'yalla_editor_rest_clean',
			'permission_callback' => 'yalla_editor_rest_can',
			'args'                => array( 'post' => $post ),
		)
	);
	register_rest_route(
		'yalla-editor/v1',
		'/history',
		array(
			'methods'             => 'GET',
			'callback'            => function ( WP_REST_Request $r ) {
				return rest_ensure_response( yalla_editor_history( (int) $r['post'] ) );
			},
			'permission_callback' => 'yalla_editor_rest_can',
			'args'                => array( 'post' => $post ),
		)
	);
	register_rest_route(
		'yalla-editor/v1',
		'/history/item',
		array(
			'methods'             => 'GET',
			'callback'            => function ( WP_REST_Request $r ) {
				$data = yalla_editor_history_item( (int) $r['post'], absint( $r['i'] ) );
				return $data ? rest_ensure_response( $data ) : new WP_Error( 'yalla_editor_missing', __( 'That version was not found.', 'yalla' ), array( 'status' => 404 ) );
			},
			'permission_callback' => 'yalla_editor_rest_can',
			'args'                => array(
				'post' => $post,
				'i'    => array(
					'type'              => 'integer',
					'sanitize_callback' => 'absint',
				),
			),
		)
	);
	register_rest_route(
		'yalla-editor/v1',
		'/mode',
		array(
			'methods'             => 'POST',
			'callback'            => function ( WP_REST_Request $r ) {
				$id = (int) $r['post'];
				if ( $r['on'] ) {
					update_post_meta( $id, YALLA_EDITOR_META, '1' );
				} else {
					delete_post_meta( $id, YALLA_EDITOR_META );
				}
				return rest_ensure_response( array( 'on' => yalla_editor_is_built( $id ) ) );
			},
			'permission_callback' => 'yalla_editor_rest_can',
			'args'                => array(
				'post' => $post,
				'on'   => array(
					'type'    => 'boolean',
					'default' => true,
				),
			),
		)
	);
	register_rest_route(
		'yalla-editor/v1',
		'/restore',
		array(
			'methods'             => 'POST',
			'callback'            => 'yalla_editor_rest_restore',
			'permission_callback' => 'yalla_editor_rest_can',
			'args'                => array( 'post' => $post ),
		)
	);
	register_rest_route(
		'yalla-editor/v1',
		'/kit',
		array(
			'methods'             => 'POST',
			'callback'            => function ( WP_REST_Request $r ) {
				yalla_editor_save_kit( $r['colors'] );
				return rest_ensure_response( array( 'colors' => yalla_editor_kit_colors() ) );
			},
			'permission_callback' => function () {
				return yalla_editor_available() && current_user_can( 'edit_theme_options' );
			},
		)
	);
}
add_action( 'rest_api_init', 'yalla_editor_rest_routes' );

/**
 * Whether the current user may edit this page with Yalla Editor.
 *
 * @param WP_REST_Request $r Request.
 * @return bool|WP_Error
 */
function yalla_editor_rest_can( WP_REST_Request $r ) {
	$can = yalla_editor_can_edit( (int) $r['post'] );
	if ( is_wp_error( $can ) ) {
		$can->add_data( array( 'status' => rest_authorization_required_code() ) );
	}
	return $can;
}

/**
 * Some elements drawn for the preview, and the page's CSS.
 *
 * @param WP_REST_Request $r Request.
 * @return WP_REST_Response
 */
function yalla_editor_rest_render( WP_REST_Request $r ) {
	$big = yalla_editor_rest_too_big( $r );
	if ( $big ) {
		return $big;
	}
	$id   = (int) $r['post'];
	$els  = is_array( $r['els'] ) ? $r['els'] : array();
	$seen = array();
	$n    = 0;
	// Elements may be widgets inside a container: cleaned as such.
	$els = yalla_editor_clean_els( $els, 1, $n, $seen, YALLA_EDITOR_DRAW_ELS );

	global $post;
	$was  = $post;
	$post = get_post( $id ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the page being edited, for widgets that read it; restored below.
	setup_postdata( $post );
	$html = array();
	foreach ( $els as $node ) {
		$ctx                 = array(
			'edit' => true,
			'post' => $id,
		);
		$html[ $node['id'] ] = yalla_editor_render_node( $node, $ctx );
	}
	$post = $was; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
	if ( $was ) {
		setup_postdata( $was );
	}
	$out = array( 'html' => (object) $html );
	if ( is_array( $r['all'] ) ) {
		$out['css'] = yalla_editor_kit_css() . yalla_editor_page_css( yalla_editor_clean_data( array( 'els' => $r['all'] ) ) );
	}
	return rest_ensure_response( $out );
}

/**
 * An error when a request from the editor is too big.
 *
 * @param WP_REST_Request $r Request.
 * @return WP_Error|null
 */
function yalla_editor_rest_too_big( WP_REST_Request $r ) {
	if ( strlen( (string) $r->get_body() ) <= YALLA_EDITOR_MAX_BODY ) {
		return null;
	}
	return new WP_Error( 'yalla_editor_too_big', __( 'This page is too big. Split it into smaller pages.', 'yalla' ), array( 'status' => 413 ) );
}

/**
 * Saves the page.
 *
 * @param WP_REST_Request $r Request.
 * @return WP_REST_Response|WP_Error
 */
function yalla_editor_rest_save( WP_REST_Request $r ) {
	$big = yalla_editor_rest_too_big( $r );
	if ( $big ) {
		return $big;
	}
	$id     = (int) $r['post'];
	$status = in_array( $r['status'], array( 'publish', 'draft' ), true ) ? $r['status'] : '';
	$args   = array( 'status' => $status );
	if ( is_string( $r['title'] ) ) {
		$args['title'] = $r['title'];
	}
	$clean = yalla_editor_save( $id, $r['data'], $args );
	if ( is_wp_error( $clean ) ) {
		return $clean;
	}
	$post = get_post( $id );
	return rest_ensure_response(
		array(
			'data'    => $clean,
			'status'  => $post ? $post->post_status : '',
			'link'    => get_permalink( $id ),
			'history' => yalla_editor_history( $id ),
		)
	);
}

/**
 * Markup typed in a rich text box's HTML view, made safe for its visual view
 * (inside the editor's own screen, so always cleaned, whoever is signed in).
 *
 * @param WP_REST_Request $r Request.
 * @return WP_REST_Response|WP_Error
 */
function yalla_editor_rest_clean( WP_REST_Request $r ) {
	$big = yalla_editor_rest_too_big( $r );
	if ( $big ) {
		return $big;
	}
	$html = is_scalar( $r['html'] ) ? substr( (string) $r['html'], 0, YALLA_EDITOR_MAX_TEXT ) : '';
	// Script and style blocks go whole, not only their tags.
	$html = (string) preg_replace( '#<(script|style)\b[^>]*>.*?</\1\s*>#is', '', $html );
	return rest_ensure_response( array( 'html' => wp_kses_post( $html ) ) );
}

/**
 * Puts back what a page showed before its Yalla Editor layout: the content
 * and template kept on the first save. The layout is turned off; its data
 * and saved versions stay, so it can be opened and turned on again.
 * Elementor's data was never touched, so an Elementor page is Elementor's
 * again.
 *
 * @param WP_REST_Request $r Request.
 * @return WP_REST_Response|WP_Error
 */
function yalla_editor_rest_restore( WP_REST_Request $r ) {
	$id   = (int) $r['post'];
	$keep = yalla_editor_original( $id );
	if ( ! $keep ) {
		return new WP_Error( 'yalla_editor_no_original', __( 'There is no earlier version of this page to restore.', 'yalla' ), array( 'status' => 404 ) );
	}
	$GLOBALS['yalla_editor_saving'] = true;
	$done                           = wp_update_post(
		wp_slash(
			array(
				'ID'           => $id,
				'post_content' => $keep['content'],
			)
		),
		true
	);
	$GLOBALS['yalla_editor_saving'] = false;
	if ( is_wp_error( $done ) ) {
		return $done;
	}
	$tpl = isset( $keep['template'] ) && is_string( $keep['template'] ) ? $keep['template'] : '';
	if ( '' === $tpl || 'default' === $tpl ) {
		delete_post_meta( $id, '_wp_page_template' );
	} else {
		update_post_meta( $id, '_wp_page_template', sanitize_text_field( $tpl ) );
	}
	delete_post_meta( $id, YALLA_EDITOR_META );
	$elementor = '';
	if ( ! empty( $keep['elementor'] ) && 'builder' === get_post_meta( $id, '_elementor_edit_mode', true ) && did_action( 'elementor/loaded' ) ) {
		$elementor = add_query_arg(
			array(
				'post'   => $id,
				'action' => 'elementor',
			),
			admin_url( 'post.php' )
		);
	}
	/**
	 * After a page's original content was put back in place of its Yalla Editor layout.
	 *
	 * @param int   $post_id Post.
	 * @param array $keep    What was kept: content, template, kind, elementor.
	 */
	do_action( 'yalla_editor_restored', $id, $keep );
	return rest_ensure_response(
		array(
			'restored'  => true,
			'built'     => yalla_editor_is_built( $id ),
			'kind'      => isset( $keep['kind'] ) ? (string) $keep['kind'] : '',
			'edit'      => get_edit_post_link( $id, 'raw' ),
			'link'      => get_permalink( $id ),
			'elementor' => $elementor,
			'reload'    => yalla_editor_url( $id ),
		)
	);
}
