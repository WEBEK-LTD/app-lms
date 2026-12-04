<?php
/**
 * Admin screen for the floating contact button (Yalla LMS → Contact button; Appearance → Contact button without the plugin).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/* Register inside Yalla LMS when present, else under Appearance. */
add_filter(
	'yalla_ac_suite_pages',
	function ( $p ) {
		$p['yac-contact'] = array(
			'title' => __( 'Contact button', 'yalla' ),
			'cap'   => 'edit_theme_options',
			'cb'    => 'yalla_ac_contact_admin_page',
			'pos'   => 35,
		);
		return $p;
	}
);
/* Yalla LMS's side menu (Site group): a link next to Theme and Templates. */
add_filter(
	'yalla_lms_admin_nav',
	function ( $sections ) {
		if ( isset( $sections['Site'] ) && is_array( $sections['Site'] ) ) {
			// The "theme" key: shown to the people who may change the theme (edit_theme_options).
			$sections['Site'][] = array( 'theme', 'message-circle', __( 'Contact button', 'yalla' ), true, admin_url( 'themes.php?page=yac-contact' ) );
		}
		return $sections;
	}
);
add_action(
	'admin_menu',
	function () {
		if ( ! function_exists( 'yac_suite_pages' ) ) {
			add_theme_page( __( 'Contact button', 'yalla' ), __( 'Contact button', 'yalla' ), 'edit_theme_options', 'yac-contact', 'yalla_ac_contact_admin_page' );
		}
	}
);

add_action(
	'admin_enqueue_scripts',
	function () {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( ! isset( $_GET['page'] ) || 'yac-contact' !== $_GET['page'] ) {
			return;
		}
		wp_enqueue_style( 'yac-contact', YALLA_AC_URI . '/assets/css/contact.css', array(), yalla_ac_asset_ver( 'assets/css/contact.css' ) );
		wp_enqueue_style( 'yac-contact-admin', YALLA_AC_URI . '/assets/css/contact-admin.css', array(), yalla_ac_asset_ver( 'assets/css/contact-admin.css' ) );
		wp_enqueue_script( 'yac-contact-admin', YALLA_AC_URI . '/assets/js/contact-admin.js', array(), yalla_ac_asset_ver( 'assets/js/contact-admin.js' ), true );
	}
);

/**
 * Sanitise a URL for a contact link (http, https, mailto, tel; plain numbers → tel:, plain emails → mailto:).
 *
 * @param string $url URL.
 * @return string
 */
function yalla_ac_contact_clean_url( $url ) {
	$url = trim( (string) $url );
	if ( '' === $url ) {
		return '';
	}
	if ( is_email( $url ) ) {
		$url = 'mailto:' . $url;
	} elseif ( preg_match( '/^\+?[\d\s\-()]{6,}$/', $url ) ) {
		$url = 'tel:' . preg_replace( '/[^\d+]/', '', $url );
	} elseif ( ! preg_match( '#^(https?|mailto|tel):#i', $url ) ) {
		$url = 'https://' . ltrim( $url, '/' );
	}
	return esc_url_raw( $url, array( 'http', 'https', 'mailto', 'tel' ) );
}

add_action(
	'admin_post_yac_contact_save',
	function () {
		if ( ! current_user_can( 'edit_theme_options' ) ) {
			wp_die( esc_html__( 'Sorry, you are not allowed to do that.', 'yalla' ), 403 );
		}
		check_admin_referer( 'yac_contact_save' );
		$in    = isset( $_POST['c'] ) && is_array( $_POST['c'] ) ? wp_unslash( $_POST['c'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$d     = yalla_ac_contact_defaults();
		$out   = array(
			'on'       => empty( $in['on'] ) ? 0 : 1,
			'mini_wa'  => empty( $in['mini_wa'] ) ? 0 : 1,
			'mobile'   => empty( $in['mobile'] ) ? 0 : 1,
			'label'    => sanitize_text_field( $in['label'] ?? $d['label'] ),
			'title'    => sanitize_text_field( $in['title'] ?? $d['title'] ),
			'sub'      => sanitize_textarea_field( $in['sub'] ?? '' ),
			'style'    => in_array( $in['style'] ?? '', array( 'pill', 'round' ), true ) ? $in['style'] : 'pill',
			'color'    => in_array( $in['color'] ?? '', array( 'red', 'navy' ), true ) ? $in['color'] : 'navy',
			'position' => in_array( $in['position'] ?? '', array( 'end', 'start' ), true ) ? $in['position'] : 'end',
			'wa'       => preg_replace( '/[^\d+\s\-()]/', '', (string) ( $in['wa'] ?? '' ) ),
			'wa_title' => sanitize_text_field( $in['wa_title'] ?? $d['wa_title'] ),
			'wa_text'  => sanitize_text_field( $in['wa_text'] ?? '' ),
			'groups'   => array(),
			'hide_ids' => array_values( array_filter( array_map( 'absint', (array) ( $in['hide_ids'] ?? array() ) ) ) ),
		);
		$icons = array_keys( yalla_ac_contact_icon_choices() );
		foreach ( (array) ( $in['groups'] ?? array() ) as $g ) {
			$links = array();
			foreach ( (array) ( $g['links'] ?? array() ) as $l ) {
				$url = yalla_ac_contact_clean_url( $l['url'] ?? '' );
				$lab = sanitize_text_field( $l['label'] ?? '' );
				if ( '' === $url || '' === $lab ) {
					continue;
				}
				$links[] = array(
					'icon'  => in_array( $l['icon'] ?? '', $icons, true ) ? $l['icon'] : 'link',
					'label' => $lab,
					'sub'   => sanitize_text_field( $l['sub'] ?? '' ),
					'url'   => $url,
				);
			}
			$title = sanitize_text_field( $g['title'] ?? '' );
			if ( $links || '' !== $title ) {
				$out['groups'][] = array(
					'title' => $title,
					'links' => array_slice( $links, 0, 20 ),
				);
			}
		}
		$out['groups'] = array_slice( $out['groups'], 0, 10 );
		if ( isset( $_POST['reset'] ) ) {
			delete_option( 'yac_contact' );
		} else {
			update_option( 'yac_contact', $out, true );
		}
		wp_safe_redirect(
			add_query_arg(
				array(
					'page'    => 'yac-contact',
					'updated' => 1,
				),
				admin_url( function_exists( 'yac_suite_pages' ) ? 'admin.php' : 'themes.php' )
			)
		);
		exit;
	}
);

/**
 * One link row.
 *
 * @param string $gi Group index (or __G__ for the template).
 * @param string $li Link index (or __L__).
 * @param array  $l  Link.
 * @return string
 */
function yalla_ac_contact_admin_row( $gi, $li, $l ) {
	$n   = 'c[groups][' . $gi . '][links][' . $li . ']';
	$sel = '<select name="' . esc_attr( $n . '[icon]' ) . '" aria-label="' . esc_attr__( 'Icon', 'yalla' ) . '">';
	foreach ( yalla_ac_contact_icon_choices() as $k => $v ) {
		$sel .= '<option value="' . esc_attr( $k ) . '"' . selected( $l['icon'] ?? 'link', $k, false ) . '>' . esc_html( $v ) . '</option>';
	}
	$sel .= '</select>';
	return '<div class="wca-row" data-row>'
		. '<span class="wca-ico">' . yalla_ac_contact_icon( $l['icon'] ?? 'link' ) . '</span>'
		. $sel
		. '<input type="text" name="' . esc_attr( $n . '[label]' ) . '" value="' . esc_attr( $l['label'] ?? '' ) . '" placeholder="' . esc_attr__( 'Label, e.g. Facebook page', 'yalla' ) . '" aria-label="' . esc_attr__( 'Label', 'yalla' ) . '">'
		. '<input type="text" name="' . esc_attr( $n . '[sub]' ) . '" value="' . esc_attr( $l['sub'] ?? '' ) . '" placeholder="' . esc_attr__( 'Short line (optional)', 'yalla' ) . '" aria-label="' . esc_attr__( 'Short line', 'yalla' ) . '">'
		. '<input type="text" class="wca-url" name="' . esc_attr( $n . '[url]' ) . '" value="' . esc_attr( $l['url'] ?? '' ) . '" placeholder="https://… / email / +61…" aria-label="' . esc_attr__( 'Link', 'yalla' ) . '">'
		. '<span class="wca-ctl"><button type="button" data-up aria-label="' . esc_attr__( 'Move up', 'yalla' ) . '">↑</button><button type="button" data-down aria-label="' . esc_attr__( 'Move down', 'yalla' ) . '">↓</button><button type="button" data-del aria-label="' . esc_attr__( 'Remove link', 'yalla' ) . '">✕</button></span>'
		. '</div>';
}

/**
 * One group card.
 *
 * @param string $gi Index.
 * @param array  $g  Group.
 * @return string
 */
function yalla_ac_contact_admin_group( $gi, $g ) {
	$rows = '';
	foreach ( array_values( (array) ( $g['links'] ?? array() ) ) as $li => $l ) {
		$rows .= yalla_ac_contact_admin_row( $gi, (string) $li, $l );
	}
	return '<div class="wca-group" data-group><div class="wca-group-h"><input type="text" class="wca-gtitle" name="c[groups][' . esc_attr( $gi ) . '][title]" value="' . esc_attr( $g['title'] ?? '' ) . '" placeholder="' . esc_attr__( 'Group title, e.g. Studio (optional)', 'yalla' ) . '" aria-label="' . esc_attr__( 'Group title', 'yalla' ) . '"><span class="wca-ctl"><button type="button" data-gup aria-label="' . esc_attr__( 'Move group up', 'yalla' ) . '">↑</button><button type="button" data-gdown aria-label="' . esc_attr__( 'Move group down', 'yalla' ) . '">↓</button><button type="button" data-gdel aria-label="' . esc_attr__( 'Remove group', 'yalla' ) . '">✕</button></span></div><div class="wca-rows" data-rows>' . $rows . '</div><button type="button" class="wca-add" data-add-row>+ ' . esc_html__( 'Add link', 'yalla' ) . '</button></div>';
}

/**
 * Render the screen.
 */
function yalla_ac_contact_admin_page() {
	if ( ! current_user_can( 'edit_theme_options' ) ) {
		return;
	}
	$c     = yalla_ac_contact_config();
	$suite = function_exists( 'yac_suite_page_open' );
	$chk   = function ( $k, $label, $sub = '' ) use ( $c ) {
		return '<label class="wca-toggle"><input type="checkbox" name="c[' . esc_attr( $k ) . ']" value="1"' . checked( ! empty( $c[ $k ] ), true, false ) . '><span><b>' . esc_html( $label ) . '</b>' . ( $sub ? '<i>' . esc_html( $sub ) . '</i>' : '' ) . '</span></label>';
	};
	$radio = function ( $k, $opts ) use ( $c ) {
		$h = '<div class="wca-seg">';
		foreach ( $opts as $v => $l ) {
			$h .= '<label><input type="radio" name="c[' . esc_attr( $k ) . ']" value="' . esc_attr( $v ) . '"' . checked( $c[ $k ], $v, false ) . '><span>' . esc_html( $l ) . '</span></label>';
		}
		return $h . '</div>';
	};
	$text  = function ( $k, $label, $hint = '' ) use ( $c ) {
		return '<label class="wca-field"><span>' . esc_html( $label ) . '</span><input type="text" name="c[' . esc_attr( $k ) . ']" value="' . esc_attr( (string) $c[ $k ] ) . '" data-live="' . esc_attr( $k ) . '">' . ( $hint ? '<em>' . esc_html( $hint ) . '</em>' : '' ) . '</label>';
	};
	if ( $suite ) {
		yac_suite_page_open(
			array(
				'kicker'  => __( 'Yalla LMS · on every page', 'yalla' ),
				'title'   => __( 'Contact button', 'yalla' ),
				'pills'   => array( array( $c['on'] ? __( 'Showing', 'yalla' ) : __( 'Hidden', 'yalla' ), $c['on'] ? 'ok' : 'mute' ) ),
				'actions' => '<button type="submit" form="wca-form" class="yacs-btn yacs-btn--red">' . esc_html__( 'Save changes', 'yalla' ) . '</button>',
			)
		);
	} else {
		echo '<div class="wrap yacs"><h1>' . esc_html__( 'Contact button', 'yalla' ) . '</h1>';
	}
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	if ( isset( $_GET['updated'] ) ) {
		echo '<div class="yacs-alert yacs-alert--ok">' . esc_html__( 'Saved. The button on the site is updated.', 'yalla' ) . '</div>';
	}
	$groups = '';
	foreach ( array_values( (array) $c['groups'] ) as $gi => $g ) {
		$groups .= yalla_ac_contact_admin_group( (string) $gi, $g );
	}
	$pages = get_pages( array( 'sort_column' => 'post_title' ) );
	$hide  = '<select name="c[hide_ids][]" multiple size="6" class="wca-multi" aria-label="' . esc_attr__( 'Also hide on these pages', 'yalla' ) . '">';
	foreach ( $pages as $pg ) {
		$hide .= '<option value="' . (int) $pg->ID . '"' . selected( in_array( (int) $pg->ID, array_map( 'intval', (array) $c['hide_ids'] ), true ), true, false ) . '>' . esc_html( $pg->post_title ) . '</option>';
	}
	$hide .= '</select>';
	?>
<form id="wca-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
	<?php wp_nonce_field( 'yac_contact_save' ); ?>
	<input type="hidden" name="action" value="yac_contact_save">
	<div class="wca-grid">
		<div class="wca-stack">
			<section class="wca-card">
				<h2><?php esc_html_e( 'Button', 'yalla' ); ?></h2>
				<?php echo $chk( 'on', __( 'Show the contact button', 'yalla' ), __( 'On every page except the student dashboard and the course-learning screens.', 'yalla' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<div class="wca-2"><?php echo $text( 'label', __( 'Button text', 'yalla' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<div class="wca-field"><span><?php esc_html_e( 'Shape', 'yalla' ); ?></span>
				<?php
				// phpcs:disable WordPress.Security.EscapeOutput -- $radio() escapes every value and label.
				echo $radio(
					'style',
					array(
						'pill'  => __( 'Icon + text', 'yalla' ),
						'round' => __( 'Round icon', 'yalla' ),
					)
				);
				// phpcs:enable
				?>
												</div></div>
				<div class="wca-2"><div class="wca-field"><span><?php esc_html_e( 'Colour', 'yalla' ); ?></span>
				<?php
				// phpcs:disable WordPress.Security.EscapeOutput -- $radio() escapes every value and label.
				echo $radio(
					'color',
					array(
						'navy' => __( 'Navy', 'yalla' ),
						'red'  => __( 'Red', 'yalla' ),
					)
				);
				// phpcs:enable
				?>
																</div>
				<div class="wca-field"><span><?php esc_html_e( 'Corner', 'yalla' ); ?></span>
				<?php
				// phpcs:disable WordPress.Security.EscapeOutput -- $radio() escapes every value and label.
				echo $radio(
					'position',
					array(
						'end'   => __( 'Right', 'yalla' ),
						'start' => __( 'Left', 'yalla' ),
					)
				);
				// phpcs:enable
				?>
												<em><?php esc_html_e( 'Flips automatically for Arabic and Urdu.', 'yalla' ); ?></em></div></div>
				<?php echo $chk( 'mini_wa', __( 'Small WhatsApp button above it', 'yalla' ), __( 'Opens the chat in one tap.', 'yalla' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<?php echo $chk( 'mobile', __( 'Show on phones', 'yalla' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
			</section>
			<section class="wca-card">
				<h2><?php esc_html_e( 'Panel', 'yalla' ); ?></h2>
				<?php echo $text( 'title', __( 'Title', 'yalla' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<label class="wca-field"><span><?php esc_html_e( 'Text', 'yalla' ); ?></span><textarea name="c[sub]" rows="2" data-live="sub"><?php echo esc_textarea( (string) $c['sub'] ); ?></textarea></label>
			</section>
			<section class="wca-card">
				<h2><?php esc_html_e( 'WhatsApp', 'yalla' ); ?></h2>
				<div class="wca-2"><?php echo $text( 'wa', __( 'Number with country code', 'yalla' ), __( 'Leave empty to hide the WhatsApp buttons.', 'yalla' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?><?php echo $text( 'wa_title', __( 'Button title', 'yalla' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
				<?php echo $text( 'wa_text', __( 'First message (pre-filled in the chat)', 'yalla' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
			</section>
			<section class="wca-card">
				<div class="wca-card-h"><h2><?php esc_html_e( 'Links', 'yalla' ); ?></h2><span><?php esc_html_e( 'Groups of links shown under WhatsApp. Any link: Facebook, Instagram, YouTube, Telegram, email, phone…', 'yalla' ); ?></span></div>
				<div data-groups><?php echo $groups; // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
				<button type="button" class="wca-add wca-add--group" data-add-group>+ <?php esc_html_e( 'Add group', 'yalla' ); ?></button>
			</section>
			<section class="wca-card">
				<h2><?php esc_html_e( 'Where it shows', 'yalla' ); ?></h2>
				<p class="wca-note"><?php esc_html_e( 'Always hidden on the student dashboard, lessons, quizzes and assignments. Hold Ctrl / ⌘ to choose more pages where it should be hidden too.', 'yalla' ); ?></p>
				<?php echo $hide; // phpcs:ignore WordPress.Security.EscapeOutput ?>
			</section>
		</div>
		<aside class="wca-preview-wrap">
			<div class="wca-card wca-sticky">
				<div class="wca-card-h"><h2><?php esc_html_e( 'Preview', 'yalla' ); ?></h2><a href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'View on site ↗', 'yalla' ); ?></a></div>
				<div class="wca-preview" data-preview><?php echo yalla_ac_contact_markup( $c, true ); // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
				<p class="wca-note"><?php esc_html_e( 'Texts update as you type; save to see new links and styles.', 'yalla' ); ?></p>
			</div>
		</aside>
	</div>
	<div class="wca-save"><button type="submit" name="reset" value="1" class="yacs-btn" data-wca-reset><?php esc_html_e( 'Reset to defaults', 'yalla' ); ?></button> <button type="submit" class="yacs-btn yacs-btn--red"><?php esc_html_e( 'Save changes', 'yalla' ); ?></button></div>
	<template id="wca-tpl-row"><?php echo yalla_ac_contact_admin_row( '__G__', '__L__', array( 'icon' => 'link' ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?></template>
	<template id="wca-tpl-group"><?php echo yalla_ac_contact_admin_group( '__G__', array() ); // phpcs:ignore WordPress.Security.EscapeOutput ?></template>
	<template id="wca-icons">
	<?php
	foreach ( array_keys( yalla_ac_contact_icon_choices() ) as $yalla_ac_icon_key ) {
		echo '<span data-icon="' . esc_attr( $yalla_ac_icon_key ) . '">' . yalla_ac_contact_icon( $yalla_ac_icon_key ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput -- the theme's own static SVG icons.
	}
	?>
	</template>
</form>
	<?php
	if ( $suite ) {
		yac_suite_page_close();
	} else {
		echo '</div>';
	}
}
