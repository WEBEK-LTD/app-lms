<?php
/**
 * Yalla Editor pages on the site: the page drawn from its layout in place of
 * its content, with its styles, and the editor's live preview.
 *
 * A page shows its Yalla Editor layout whether or not the theme licence is
 * active: only editing needs it.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The page being previewed in the editor on this request (0 for none).
 *
 * @return int
 */
function yalla_editor_preview_id() {
	static $id = null;
	if ( null !== $id ) {
		return $id;
	}
	$id = 0;
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- the nonce is the value itself.
	if ( isset( $_GET['ye-preview'], $_GET['ye-post'] ) ) {
		$post  = absint( $_GET['ye-post'] );
		$nonce = sanitize_text_field( wp_unslash( $_GET['ye-preview'] ) );
		// phpcs:enable
		if ( $post && wp_verify_nonce( $nonce, 'yalla_editor_preview_' . $post ) && current_user_can( 'edit_post', $post ) ) {
			$id = $post;
		}
	}
	return $id;
}

/**
 * Whether a page is drawn from its Yalla Editor layout on this request.
 *
 * @param int|null $post_id Post (the current one when null).
 * @return bool
 */
function yalla_editor_shows( $post_id = null ) {
	$post_id = $post_id ? (int) $post_id : (int) get_the_ID();
	if ( ! $post_id ) {
		return false;
	}
	return yalla_editor_preview_id() === $post_id || yalla_editor_is_built( $post_id );
}

/**
 * A page's layout as HTML (for the content, or a page shown inside another).
 *
 * @param int  $post_id Post.
 * @param bool $edit    For the editor's preview.
 * @return string
 */
function yalla_editor_content_for( $post_id, $edit = false ) {
	if ( yalla_editor_depth() > 2 ) {
		return '';
	}
	// Each page drawn on its own gets the full number of lists.
	if ( 0 === yalla_editor_depth( 1 ) - 1 ) {
		yalla_editor_query_ok( true );
	}
	$ctx  = array(
		'edit' => $edit,
		'post' => (int) $post_id,
	);
	$html = yalla_editor_render_page( yalla_editor_output_data( $post_id ), $ctx );
	yalla_editor_depth( -1 );
	return $html;
}

/**
 * How many pages are being drawn inside each other right now.
 *
 * @param int $change 1 when one starts, -1 when it ends.
 * @return int
 */
function yalla_editor_depth( $change = 0 ) {
	static $depth = 0;

	$depth += (int) $change;
	return $depth;
}

/**
 * The content of a Yalla Editor page.
 *
 * @param string $content Content.
 * @return string
 */
function yalla_editor_the_content( $content ) {
	if ( ! in_the_loop() || ! is_main_query() || ! is_singular() ) {
		return $content;
	}
	// Text filtered while the page is being drawn (an excerpt in a card of
	// posts, say) belongs to something else: never the page drawn again.
	if ( yalla_editor_depth() > 0 ) {
		return $content;
	}
	$id = (int) get_the_ID();
	if ( (int) get_queried_object_id() !== $id || ! yalla_editor_shows( $id ) || post_password_required( $id ) ) {
		return $content;
	}
	return yalla_editor_content_for( $id, yalla_editor_preview_id() === $id );
}
add_filter( 'the_content', 'yalla_editor_the_content', 999999 );

/**
 * The page's styles and, when needed, the small front-end script.
 */
function yalla_editor_front_assets() {
	if ( ! is_singular() ) {
		return;
	}
	$id = (int) get_queried_object_id();
	if ( ! yalla_editor_shows( $id ) ) {
		return;
	}
	$uri = YALLA_THEME_URI . 'yalla-editor/assets/';
	wp_enqueue_style( 'yalla-editor', $uri . 'front.css', array(), YALLA_THEME_VERSION );
	$preview = yalla_editor_preview_id() === $id;
	wp_add_inline_style( 'yalla-editor', yalla_editor_kit_css() . yalla_editor_output_css( $id ) );
	$script = '' !== yalla_editor_trust( $id ) ? '1' === (string) get_post_meta( $id, YALLA_EDITOR_JS, true ) : yalla_editor_needs_script( yalla_editor_output_data( $id )['els'] );
	if ( $preview || $script ) {
		wp_enqueue_script( 'yalla-editor-front', $uri . 'front.js', array(), YALLA_THEME_VERSION, array( 'strategy' => 'defer' ) );
	}
	if ( $preview ) {
		wp_enqueue_style( 'yalla-editor-canvas', $uri . 'canvas.css', array( 'yalla-editor' ), YALLA_THEME_VERSION );
	}
}
add_action( 'wp_enqueue_scripts', 'yalla_editor_front_assets', 30 );

/**
 * The preview: no admin bar, not cached, marked for the editor.
 */
function yalla_editor_preview_setup() {
	if ( ! yalla_editor_preview_id() ) {
		return;
	}
	show_admin_bar( false );
	nocache_headers();
	add_filter(
		'body_class',
		function ( $classes ) {
			$classes[] = 'ye-editing';
			return $classes;
		}
	);
}
// Before WordPress sets up its admin bar (template_redirect, 0).
add_action( 'wp', 'yalla_editor_preview_setup', 1 );

/**
 * The page template: the canvas (no header or footer), and the layout
 * chosen in the editor while previewing.
 *
 * @param string $template Template.
 * @return string
 */
function yalla_editor_template( $template ) {
	// Pages and posts only: other types (a course, say) keep their own template, with the layout in their content.
	if ( ! is_singular( array( 'page', 'post' ) ) ) {
		return $template;
	}
	$id     = (int) get_queried_object_id();
	$layout = '';
	if ( yalla_editor_preview_id() === $id && isset( $_GET['ye-layout'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- checked in yalla_editor_preview_id().
		$layout = sanitize_key( wp_unslash( $_GET['ye-layout'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	} elseif ( yalla_editor_shows( $id ) ) {
		$layout = yalla_editor_layout_of( $id );
	}
	if ( 'canvas' === $layout ) {
		return YALLA_THEME_DIR . 'yalla-editor/canvas.php';
	}
	// The Yalla Academy look has its own page template for built pages.
	if ( function_exists( 'yalla_ac_active' ) && yalla_ac_active() ) {
		return $template;
	}
	if ( 'full' === $layout ) {
		$file = locate_template( 'page-templates/full-width.php' );
		return $file ? $file : $template;
	}
	// Previewing the default layout of a page saved with another.
	if ( 'default' === $layout && '' !== (string) get_page_template_slug( $id ) ) {
		$file = locate_template( is_page() ? array( 'page.php', 'singular.php', 'index.php' ) : array( 'single.php', 'singular.php', 'index.php' ) );
		return $file ? $file : $template;
	}
	return $template;
}
add_filter( 'template_include', 'yalla_editor_template', 99999 );

/**
 * The canvas template in the page template list.
 *
 * @param array $templates Templates.
 * @return array
 */
function yalla_editor_page_templates( $templates ) {
	$templates['yalla-editor/canvas.php'] = __( 'Yalla Editor canvas (no header or footer)', 'yalla' );
	return $templates;
}
add_filter( 'theme_page_templates', 'yalla_editor_page_templates' );
add_filter( 'theme_post_templates', 'yalla_editor_page_templates' );
