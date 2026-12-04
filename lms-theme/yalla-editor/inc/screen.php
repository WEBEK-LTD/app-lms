<?php
/**
 * The Yalla Editor screen (post.php?post=ID&action=yalla_editor) and the
 * ways in: "Edit with Yalla Editor" in the page lists, the admin bar and the
 * block editor.
 *
 * Editing needs the Yalla theme licence (active, or in its grace days) and
 * Yalla Editor ticked in Customizer › Yalla theme › Page builders. Without
 * the licence the buttons say why; the pages stay as they are on the site.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Whether Yalla Editor is ticked in the page builders.
 *
 * @return bool
 */
function yalla_editor_enabled() {
	return yalla_theme_builder_on( 'yalla' );
}

/**
 * Whether editing is open: Yalla Editor ticked and the theme licensed.
 *
 * @return bool
 */
function yalla_editor_available() {
	return yalla_editor_enabled() && yalla_theme_licensed();
}

/**
 * Post types that can be built with Yalla Editor.
 *
 * @return string[]
 */
function yalla_editor_post_types() {
	/**
	 * Post types Yalla Editor can build.
	 *
	 * @param string[] $types Post types.
	 */
	return (array) apply_filters( 'yalla_editor_post_types', array( 'page', 'post' ) );
}

/**
 * Whether the current user may edit a post with Yalla Editor (true) or why not.
 *
 * @param int $post_id Post.
 * @return true|WP_Error
 */
function yalla_editor_can_edit( $post_id ) {
	$post = get_post( (int) $post_id );
	if ( ! $post || ! in_array( $post->post_type, yalla_editor_post_types(), true ) ) {
		return new WP_Error( 'yalla_editor_type', __( 'This can’t be edited with Yalla Editor.', 'yalla' ) );
	}
	if ( ! current_user_can( 'edit_post', $post->ID ) ) {
		return new WP_Error( 'yalla_editor_cap', __( 'You can’t edit this page.', 'yalla' ) );
	}
	if ( ! yalla_editor_enabled() ) {
		return new WP_Error( 'yalla_editor_off', __( 'Yalla Editor is turned off in Customizer › Yalla theme › Page builders.', 'yalla' ) );
	}
	if ( ! yalla_theme_licensed() ) {
		return new WP_Error( 'yalla_editor_licence', yalla_editor_locked_text() );
	}
	return true;
}

/**
 * Why editing is closed without the licence.
 *
 * @return string
 */
function yalla_editor_locked_text() {
	return __( 'Yalla Editor comes with the Yalla theme licence. Activate or renew it to edit pages; the pages you built stay on the site as they are.', 'yalla' );
}

/**
 * The editor's address for a post.
 *
 * @param int $post_id Post.
 * @return string
 */
function yalla_editor_url( $post_id ) {
	return add_query_arg(
		array(
			'post'   => (int) $post_id,
			'action' => 'yalla_editor',
		),
		admin_url( 'post.php' )
	);
}

/**
 * The editor screen.
 *
 * @param int $post_id Post.
 */
function yalla_editor_screen( $post_id ) {
	$can = yalla_editor_can_edit( $post_id );
	if ( is_wp_error( $can ) ) {
		$back = 'yalla_editor_licence' === $can->get_error_code() && current_user_can( 'manage_options' )
			? '<p><a class="button button-primary" href="' . esc_url( admin_url( 'themes.php?page=' . YALLA_THEME_LIC_PAGE ) ) . '">' . esc_html__( 'Open the theme licence', 'yalla' ) . '</a></p>'
			: '';
		wp_die( '<p>' . esc_html( $can->get_error_message() ) . '</p>' . $back, esc_html__( 'Yalla Editor', 'yalla' ), array( 'response' => 403 ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
	}
	$post = get_post( $post_id );
	$uri  = YALLA_THEME_URI . 'yalla-editor/assets/';
	wp_enqueue_media( array( 'post' => $post->ID ) );
	wp_enqueue_style( 'yalla-editor-app', $uri . 'editor.css', array(), YALLA_THEME_VERSION );
	wp_enqueue_script( 'yalla-editor-app', $uri . 'editor.js', array( 'wp-i18n', 'media-views' ), YALLA_THEME_VERSION, true );
	wp_set_script_translations( 'yalla-editor-app', 'yalla', YALLA_THEME_DIR . 'languages' );
	wp_add_inline_script( 'yalla-editor-app', 'window.yallaEditor = ' . wp_json_encode( yalla_editor_boot( $post ), JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE ) . ';', 'before' );

	nocache_headers();
	header( 'Content-Type: text/html; charset=' . get_option( 'blog_charset' ) );
	?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>
	<?php
	/* translators: %s: page title. */
	echo esc_html( sprintf( __( 'Yalla Editor: %s', 'yalla' ), get_the_title( $post ) ) );
	?>
</title>
	<?php
	wp_print_styles();
	print_head_scripts();
	?>
</head>
<body class="ye-app-body<?php echo is_rtl() ? ' rtl' : ''; ?>">
<div id="ye-app" aria-busy="true"><p class="ye-loading"><?php esc_html_e( 'Opening Yalla Editor…', 'yalla' ); ?></p></div>
	<?php
	wp_print_media_templates();
	print_footer_scripts();
	?>
</body>
</html>
	<?php
	exit;
}
add_action( 'post_action_yalla_editor', 'yalla_editor_screen' );

/**
 * What the editor starts with. Besides the page and its data:
 * - imported:    '' or where the data was made from when the page had no
 *                layout yet (template | blocks | elementor | classic);
 * - canRestore:  the page shows its layout and what it showed before was
 *                kept (POST restore puts it back);
 * - restoreKind: what was kept (template | blocks | elementor | classic).
 *
 * @param WP_Post $post Post.
 * @return array
 */
function yalla_editor_boot( WP_Post $post ) {
	// As it may be shown: a layout something else wrote starts cleaned.
	$data  = yalla_editor_output_data( $post->ID );
	$built = yalla_editor_is_built( $post->ID );
	// A page without a layout yet opens with its own content made into one
	// (nothing is written: the page shows what it shows until the first save).
	$from = '';
	if ( ! $built && empty( $data['els'] ) ) {
		$found = yalla_editor_import( $post->ID );
		if ( $found ) {
			$data = $found['data'];
			$from = $found['from'];
		}
	}
	$original = $built ? yalla_editor_original( $post->ID ) : array();
	if ( empty( $data['page']['layout'] ) ) {
		$data['page']['layout'] = $data['els'] || '' !== (string) get_page_template_slug( $post->ID ) ? yalla_editor_layout_of( $post->ID ) : 'full';
	}
	$type   = get_post_type_object( $post->post_type );
	$groups = array(
		'layout'  => __( 'Layout', 'yalla' ),
		'basic'   => __( 'Basic', 'yalla' ),
		'general' => __( 'General', 'yalla' ),
		'yalla'   => __( 'Yalla sections', 'yalla' ),
	);
	/**
	 * Groups of the widget panel (key => label). Plugins add their own group
	 * here and use its key as their widgets' 'group'.
	 *
	 * @param array<string,string> $groups Groups.
	 */
	$groups  = array_merge( $groups, array_map( 'strval', (array) apply_filters( 'yalla_editor_groups', array() ) ) );
	$preview = add_query_arg(
		array(
			'ye-preview' => wp_create_nonce( 'yalla_editor_preview_' . $post->ID ),
			'ye-post'    => $post->ID,
		),
		'publish' === $post->post_status ? get_permalink( $post ) : get_preview_post_link( $post )
	);
	/**
	 * Where the editor leads back to: the post's own edit screen and its list.
	 *
	 * @param array   $links array( 'edit' => URL, 'list' => URL ).
	 * @param WP_Post $post  The post.
	 */
	$links = (array) apply_filters(
		'yalla_editor_links',
		array(
			'edit' => get_edit_post_link( $post->ID, 'raw' ),
			'list' => admin_url( 'edit.php?post_type=' . $post->post_type ),
		),
		$post
	);
	return array(
		'post'        => array(
			'id'         => $post->ID,
			'title'      => get_the_title( $post ),
			'type'       => $type ? $type->labels->singular_name : $post->post_type,
			'status'     => $post->post_status,
			'link'       => get_permalink( $post ),
			'preview'    => $preview,
			'edit'       => isset( $links['edit'] ) ? esc_url_raw( (string) $links['edit'] ) : '',
			'list'       => isset( $links['list'] ) ? esc_url_raw( (string) $links['list'] ) : '',
			'canPublish' => $type && current_user_can( $type->cap->publish_posts ),
			'built'      => $built,
			// Pages and posts choose their page layout; other types keep their own template.
			'layouts'    => in_array( $post->post_type, array( 'page', 'post' ), true ),
		),
		'data'        => $data,
		'imported'    => $from,
		'canRestore'  => (bool) $original,
		'restoreKind' => $original && isset( $original['kind'] ) ? (string) $original['kind'] : '',
		'defs'        => yalla_editor_defs_for_js(),
		'groups'      => $groups,
		'icons'       => yalla_theme_icons(),
		'ui'          => require YALLA_THEME_DIR . 'yalla-editor/inc/ui-icons.php',
		'colors'      => yalla_editor_kit_colors(),
		'canKit'      => current_user_can( 'edit_theme_options' ),
		'fonts'       => array_map(
			function ( $f ) {
				return $f[0];
			},
			yalla_editor_fonts()
		),
		'rest'        => esc_url_raw( rest_url( 'yalla-editor/v1/' ) ),
		'drawMax'     => YALLA_EDITOR_DRAW_ELS,
		'nonce'       => wp_create_nonce( 'wp_rest' ),
		'history'     => yalla_editor_history( $post->ID ),
		'rtl'         => is_rtl(),
		'html'        => current_user_can( 'unfiltered_html' ),
		'tablet'      => YALLA_EDITOR_TABLET,
		'mobile'      => YALLA_EDITOR_MOBILE,
		'units'       => yalla_editor_units(),
		'customize'   => admin_url( 'customize.php' ),
	);
}

/**
 * "Edit with Yalla Editor" in the page and post lists.
 *
 * @param array   $actions Row actions.
 * @param WP_Post $post    Post.
 * @return array
 */
function yalla_editor_row_action( $actions, $post ) {
	if ( ! yalla_editor_enabled() || ! in_array( $post->post_type, yalla_editor_post_types(), true ) || ! current_user_can( 'edit_post', $post->ID ) || 'trash' === $post->post_status ) {
		return $actions;
	}
	if ( yalla_theme_licensed() ) {
		$actions['yalla_editor'] = '<a href="' . esc_url( yalla_editor_url( $post->ID ) ) . '">' . esc_html__( 'Edit with Yalla Editor', 'yalla' ) . '</a>';
	} else {
		$actions['yalla_editor'] = '<span class="ye-locked" title="' . esc_attr( yalla_editor_locked_text() ) . '">' . esc_html__( 'Yalla Editor (licence needed)', 'yalla' ) . '</span>';
	}
	return $actions;
}
add_filter( 'page_row_actions', 'yalla_editor_row_action', 10, 2 );
add_filter( 'post_row_actions', 'yalla_editor_row_action', 10, 2 );

/**
 * "Yalla Editor" next to the titles of built pages.
 *
 * @param array   $states States.
 * @param WP_Post $post   Post.
 * @return array
 */
function yalla_editor_post_state( $states, $post ) {
	if ( yalla_editor_is_built( $post->ID ) ) {
		$states['yalla_editor'] = __( 'Yalla Editor', 'yalla' );
	}
	return $states;
}
add_filter( 'display_post_states', 'yalla_editor_post_state', 10, 2 );

/**
 * "Edit with Yalla Editor" in the admin bar on the site.
 *
 * @param WP_Admin_Bar $bar Admin bar.
 */
function yalla_editor_admin_bar( $bar ) {
	if ( is_admin() || ! is_singular() || ! yalla_editor_available() ) {
		return;
	}
	$id = (int) get_queried_object_id();
	if ( is_wp_error( yalla_editor_can_edit( $id ) ) ) {
		return;
	}
	$bar->add_node(
		array(
			'id'    => 'yalla-editor',
			'title' => esc_html__( 'Edit with Yalla Editor', 'yalla' ),
			'href'  => yalla_editor_url( $id ),
		)
	);
}
add_action( 'admin_bar_menu', 'yalla_editor_admin_bar', 81 );

/**
 * The block editor: a panel with the button to open Yalla Editor, or (for a
 * built page) to go back to the page's own content.
 */
function yalla_editor_block_editor() {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	$post   = get_post();
	if ( ! $screen || ! $post || ! yalla_editor_enabled() || ! in_array( $post->post_type, yalla_editor_post_types(), true ) ) {
		return;
	}
	wp_enqueue_script( 'yalla-editor-gutenberg', YALLA_THEME_URI . 'yalla-editor/assets/gutenberg.js', array( 'wp-plugins', 'wp-edit-post', 'wp-editor', 'wp-element', 'wp-components', 'wp-data', 'wp-i18n', 'wp-api-fetch' ), YALLA_THEME_VERSION, true );
	wp_set_script_translations( 'yalla-editor-gutenberg', 'yalla', YALLA_THEME_DIR . 'languages' );
	wp_add_inline_script(
		'yalla-editor-gutenberg',
		'window.yallaEditorGb = ' . wp_json_encode(
			array(
				'url'      => yalla_editor_url( $post->ID ),
				'built'    => yalla_editor_is_built( $post->ID ),
				'licensed' => yalla_theme_licensed(),
				'locked'   => yalla_editor_locked_text(),
				'post'     => $post->ID,
			),
			JSON_HEX_TAG | JSON_HEX_AMP
		) . ';',
		'before'
	);
}
add_action( 'enqueue_block_editor_assets', 'yalla_editor_block_editor' );
