<?php
/**
 * Appearance › Yalla Academy pages: creates the missing pages, menus and photos
 * in one click (never touching existing pages), rebuilds one page on request,
 * and keeps the contact details the pages and policies use.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/** The screen, under Appearance. */
add_action(
	'admin_menu',
	function () {
		add_theme_page( __( 'Yalla Academy pages', 'yalla' ), __( 'Yalla Academy pages', 'yalla' ), 'manage_options', 'yac-pages', 'yacp_render_screen' );
	}
);

add_action( 'admin_post_yac_setup', 'yacp_handle' );

/**
 * Handle a setup action, then go back to the screen with the results.
 */
function yacp_handle() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to do this.', 'yalla' ), 403 );
	}
	check_admin_referer( 'yac_setup' );
	$do   = isset( $_POST['do'] ) ? sanitize_key( wp_unslash( $_POST['do'] ) ) : '';
	$msgs = array();
	$ok   = true;

	if ( function_exists( 'set_time_limit' ) ) {
		@set_time_limit( 120 ); // phpcs:ignore WordPress.PHP.NoSilencedErrors
	}

	switch ( $do ) {
		case 'create':
			$r    = yacp_media_run();
			$msgs = array_merge( $r['msgs'], yacp_create_missing() );
			update_option( 'yac_setup_last_run', time(), false );
			break;
		case 'rebuild':
			$key = isset( $_POST['key'] ) ? sanitize_key( wp_unslash( $_POST['key'] ) ) : '';
			if ( isset( yacp_pages()[ $key ] ) ) {
				if ( 'designed' === yacp_pages()[ $key ]['layout'] ) {
					$m = yacp_media_import();
					foreach ( $m['errors'] as $err ) {
						$msgs[] = $err;
					}
				}
				$r      = yacp_create( $key, true );
				$ok     = $r['ok'];
				$msgs[] = $r['msg'];
			}
			break;
		case 'media':
			$r    = yacp_media_run();
			$ok   = $r['ok'];
			$msgs = $r['msgs'];
			break;
		case 'menus':
			$msgs = yacp_setup_menus( false, true );
			if ( ! $msgs ) {
				$msgs[] = __( 'Menus already up to date.', 'yalla' );
			}
			break;
		case 'refill_menus':
			$msgs = yacp_setup_menus( true, true );
			break;
		case 'contact':
			$in    = isset( $_POST['contact'] ) && is_array( $_POST['contact'] ) ? wp_unslash( $_POST['contact'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
			$clean = array();
			foreach ( array_keys( yacp_contact() ) as $field ) {
				$v               = isset( $in[ $field ] ) ? (string) $in[ $field ] : '';
				$clean[ $field ] = 'email' === $field ? sanitize_email( $v ) : ( false !== strpos( $field, 'url' ) || in_array( $field, array( 'facebook', 'instagram', 'youtube', 'telegram', 'website' ), true ) ? esc_url_raw( $v ) : sanitize_text_field( $v ) );
			}
			update_option( 'yac_setup_contact', $clean, false );
			$msgs[] = __( 'Contact details saved. Rebuild the Contact page and the policies to use them.', 'yalla' );
			break;
		default:
			$ok     = false;
			$msgs[] = __( 'Unknown action.', 'yalla' );
	}

	// The site's other language comes with the pages and menus.
	if ( $ok && in_array( $do, array( 'create', 'rebuild', 'menus', 'refill_menus' ), true ) && function_exists( 'yalla_theme_fill_after_starter' ) ) {
		yalla_theme_fill_after_starter();
	}

	set_transient(
		'yac_setup_result_' . get_current_user_id(),
		array(
			'ok'   => $ok,
			'msgs' => $msgs,
		),
		5 * MINUTE_IN_SECONDS
	);
	wp_safe_redirect( admin_url( 'themes.php?page=yac-pages' ) );
	exit;
}

/**
 * Hidden fields of every setup form.
 *
 * @param string $act       Action.
 * @param string $key       Page key.
 * @param string $css_class Form class.
 * @return string
 */
function yacp_form_open( $act, $key = '', $css_class = 'yacp-inline' ) {
	return '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" class="' . esc_attr( $css_class ) . '" style="display:inline">' . wp_nonce_field( 'yac_setup', '_wpnonce', true, false ) . '<input type="hidden" name="action" value="yac_setup"><input type="hidden" name="do" value="' . esc_attr( $act ) . '">' . ( $key ? '<input type="hidden" name="key" value="' . esc_attr( $key ) . '">' : '' );
}

/** Appearance › Yalla Academy pages. */
function yacp_render_screen() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$defs = yacp_pages();
	echo '<div class="wrap"><h1 class="wp-heading-inline">' . esc_html__( 'Yalla Academy pages', 'yalla' ) . '</h1> ';
	echo yacp_form_open( 'create' ) . '<button type="submit" class="page-title-action">' . esc_html__( 'Create missing pages and menus', 'yalla' ) . '</button></form>'; // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<hr class="wp-header-end">';
	if ( ! yalla_ac_active() ) {
		echo '<div class="notice notice-warning"><p>' . esc_html__( 'The Yalla Academy look is not active. Choose it under Appearance › Yalla Templates, or Customizer › Yalla theme › Style.', 'yalla' ) . '</p></div>';
	}
	$res = get_transient( 'yac_setup_result_' . get_current_user_id() );
	if ( $res ) {
		delete_transient( 'yac_setup_result_' . get_current_user_id() );
		echo '<div class="notice notice-' . ( $res['ok'] ? 'success' : 'error' ) . '"><ul>';
		foreach ( (array) $res['msgs'] as $m ) {
			echo '<li>' . esc_html( $m ) . '</li>';
		}
		echo '</ul></div>';
	}
	echo '<p>' . esc_html__( '“Create missing pages and menus” only adds what is missing: existing pages are never changed. Rebuild replaces one page with the Yalla Academy version (the old version stays in its revisions).', 'yalla' ) . ' ';
	echo esc_html( yacp_elementor_on() ? __( 'Designed pages are built with Elementor.', 'yalla' ) : __( 'Designed pages are built with blocks (Elementor is off).', 'yalla' ) ) . '</p>';

	echo '<table class="widefat striped"><thead><tr><th>' . esc_html__( 'Page', 'yalla' ) . '</th><th>' . esc_html__( 'Address', 'yalla' ) . '</th><th>' . esc_html__( 'Status', 'yalla' ) . '</th><th>' . esc_html__( 'Built with', 'yalla' ) . '</th><th>' . esc_html__( 'Actions', 'yalla' ) . '</th></tr></thead><tbody>';
	$group = '';
	foreach ( $defs as $key => $def ) {
		if ( ! empty( $def['group'] ) && $def['group'] !== $group ) {
			$group = $def['group'];
			echo '<tr><th colspan="5"><b>' . esc_html( $group ) . '</b></th></tr>';
		}
		$st  = yacp_status( $key );
		$p   = $st['post'];
		$url = $p ? get_permalink( $p ) : home_url( '/' . $def['slug'] . '/' );
		echo '<tr><td><b>' . esc_html( $p ? get_the_title( $p ) : $def['title'] ) . '</b>' . ( ! empty( $def['note'] ) ? '<br><small>' . esc_html( $def['note'] ) . '</small>' : '' ) . '</td>';
		echo '<td><code>' . esc_html( wp_make_link_relative( $url ) ) . '</code></td>';
		echo '<td>' . esc_html( $st['label'] ) . '</td><td>' . esc_html( $st['builder'] ? $st['builder'] : '—' ) . '</td><td>';
		if ( $p ) {
			echo '<a class="button button-small" href="' . esc_url( $url ) . '" target="_blank" rel="noopener">' . esc_html__( 'View', 'yalla' ) . '</a> ';
			$edit = 'Elementor' === $st['builder'] && yacp_elementor_on() ? admin_url( 'post.php?post=' . $p->ID . '&action=elementor' ) : get_edit_post_link( $p->ID, 'raw' );
			echo '<a class="button button-small" href="' . esc_url( $edit ) . '">' . esc_html__( 'Edit', 'yalla' ) . '</a> ';
		}
		if ( 'skip' !== $st['state'] && 'dashboard' !== $key && in_array( $def['layout'], array( 'designed', 'simple', 'policy', 'woo' ), true ) ) {
			if ( $p && 'wpdraft' !== $st['state'] ) {
				/* translators: %s: page title. */
				$confirm = sprintf( __( 'Rebuild “%s”? Its current content will be replaced (the old version stays in its revisions).', 'yalla' ), $def['title'] );
				echo yacp_form_open( 'rebuild', $key ) . '<button type="submit" class="button button-small" onclick="return confirm(this.getAttribute(\'data-ask\'))" data-ask="' . esc_attr( $confirm ) . '">' . esc_html__( 'Rebuild', 'yalla' ) . '</button></form>'; // phpcs:ignore WordPress.Security.EscapeOutput
			} else {
				echo yacp_form_open( 'rebuild', $key ) . '<button type="submit" class="button button-small button-primary">' . esc_html__( 'Create', 'yalla' ) . '</button></form>'; // phpcs:ignore WordPress.Security.EscapeOutput
			}
		}
		echo '</td></tr>';
	}
	echo '</tbody></table>';

	/* Menus. */
	echo '<h2>' . esc_html__( 'Menus', 'yalla' ) . '</h2><p>';
	echo yacp_form_open( 'menus' ) . '<button type="submit" class="button">' . esc_html__( 'Assign the Yalla Academy menus to every location', 'yalla' ) . '</button></form> '; // phpcs:ignore WordPress.Security.EscapeOutput
	echo yacp_form_open( 'refill_menus' ) . '<button type="submit" class="button" onclick="return confirm(this.getAttribute(\'data-ask\'))" data-ask="' . esc_attr__( 'Empty the Yalla Academy menus and add the default items again?', 'yalla' ) . '">' . esc_html__( 'Reset the Yalla Academy menus', 'yalla' ) . '</button></form>'; // phpcs:ignore WordPress.Security.EscapeOutput
	echo '</p>';

	/* Photos. */
	$ms = yacp_media_status();
	echo '<h2>' . esc_html__( 'Photos', 'yalla' ) . '</h2><p>' . esc_html( sprintf( /* translators: 1: imported, 2: total */ __( '%1$d of %2$d Yalla Academy photos are in the Media Library.', 'yalla' ), (int) $ms['imported'], (int) $ms['total'] ) ) . ' ';
	echo yacp_form_open( 'media' ) . '<button type="submit" class="button">' . esc_html__( 'Import photos', 'yalla' ) . '</button></form></p>'; // phpcs:ignore WordPress.Security.EscapeOutput

	/* Contact details. */
	echo '<h2>' . esc_html__( 'Contact details', 'yalla' ) . '</h2><p>' . esc_html__( 'Used on the Contact page and in the policies. Rebuild those pages after a change.', 'yalla' ) . '</p>';
	echo yacp_form_open( 'contact', '', 'yacp-form' ) . '<table class="form-table"><tbody>'; // phpcs:ignore WordPress.Security.EscapeOutput
	foreach ( yacp_contact() as $field => $value ) {
		$labels = array(
			'email'         => __( 'Email', 'yalla' ),
			'whatsapp'      => __( 'WhatsApp number (with the country code)', 'yalla' ),
			'phone'         => __( 'Phone', 'yalla' ),
			'community_url' => __( 'Community link', 'yalla' ),
			'youtube'       => __( 'YouTube link', 'yalla' ),
			'facebook'      => __( 'Facebook link', 'yalla' ),
			'instagram'     => __( 'Instagram link', 'yalla' ),
			'company'       => __( 'Company name (shown in the policies)', 'yalla' ),
		);
		$label  = isset( $labels[ $field ] ) ? $labels[ $field ] : ucwords( str_replace( '_', ' ', $field ) );
		echo '<tr><th scope="row"><label for="yacp-c-' . esc_attr( $field ) . '">' . esc_html( $label ) . '</label></th><td><input class="regular-text" id="yacp-c-' . esc_attr( $field ) . '" type="text" name="contact[' . esc_attr( $field ) . ']" value="' . esc_attr( (string) $value ) . '"></td></tr>';
	}
	echo '</tbody></table><p><button type="submit" class="button button-primary">' . esc_html__( 'Save details', 'yalla' ) . '</button></p></form></div>';
}
