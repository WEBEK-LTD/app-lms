<?php
/**
 * Floating "Contact us" button: every page except the student dashboard and the learning pages.
 * Everything (links, texts, colour, shape, position, where it shows) is edited in
 * Appearance › Contact button.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Icons a link can use.
 *
 * @return array slug => label
 */
function yalla_ac_contact_icon_choices() {
	return array(
		'fb'       => 'Facebook',
		'group'    => 'Group / community',
		'wa'       => 'WhatsApp',
		'ig'       => 'Instagram',
		'yt'       => 'YouTube',
		'tg'       => 'Telegram',
		'tiktok'   => 'TikTok',
		'linkedin' => 'LinkedIn',
		'mail'     => 'Email',
		'phone'    => 'Phone',
		'pin'      => 'Location',
		'link'     => 'Link',
	);
}

/**
 * Default settings.
 *
 * @return array
 */
function yalla_ac_contact_defaults() {
	return array(
		'on'       => 1,
		'label'    => __( 'Contact us', 'yalla' ),
		'title'    => __( 'Talk to us', 'yalla' ),
		'sub'      => __( 'Questions about a course or your account? Message us and we usually reply the same day.', 'yalla' ),
		'style'    => 'pill',
		'color'    => 'navy',
		'position' => 'end',
		'mini_wa'  => 1,
		'mobile'   => 1,
		'wa'       => '',
		'wa_title' => __( 'Chat on WhatsApp', 'yalla' ),
		'wa_text'  => __( 'Hello, I have a question about your courses.', 'yalla' ),
		'groups'   => array(
			/* Used only until the settings are saved (a saved configuration keeps its own links). */
			array(
				'title' => '',
				'links' => array(
					array(
						'icon'  => 'link',
						'label' => __( 'Contact page', 'yalla' ),
						'sub'   => __( 'Send us a message', 'yalla' ),
						'url'   => function_exists( 'yalla_ac_contact_page_url' ) ? yalla_ac_contact_page_url() : home_url( '/' ),
					),
				),
			),
		),
		'hide_ids' => array(),
	);
}

/**
 * Current settings.
 *
 * @return array
 */
function yalla_ac_contact_config() {
	$saved = get_option( 'yac_contact', null );
	$cfg   = is_array( $saved ) ? array_merge( yalla_ac_contact_defaults(), $saved ) : yalla_ac_contact_defaults();
	/* Texts go through the translation dictionary on the front end (Yalla LMS → Languages → Strings). */
	if ( ! is_admin() ) {
		foreach ( array( 'label', 'title', 'sub', 'wa_title', 'wa_text' ) as $k ) {
			$cfg[ $k ] = yalla_ac_contact_tr( $cfg[ $k ] );
		}
		foreach ( $cfg['groups'] as $gi => $g ) {
			$cfg['groups'][ $gi ]['title'] = yalla_ac_contact_tr( $g['title'] ?? '' );
			foreach ( (array) ( $g['links'] ?? array() ) as $li => $l ) {
				$cfg['groups'][ $gi ]['links'][ $li ]['label'] = yalla_ac_contact_tr( $l['label'] ?? '' );
				$cfg['groups'][ $gi ]['links'][ $li ]['sub']   = yalla_ac_contact_tr( $l['sub'] ?? '' );
			}
		}
	}
	return apply_filters( 'yalla_ac_contact_config', $cfg );
}

/**
 * Translate a stored text through the theme's text domain (so the language dictionaries apply).
 *
 * @param string $t Text.
 * @return string
 */
function yalla_ac_contact_tr( $t ) {
	return '' === (string) $t ? '' : translate( (string) $t, 'yalla' ); // phpcs:ignore WordPress.WP.I18n
}

/**
 * Should the button show on this request?
 *
 * @return bool
 */
function yalla_ac_contact_visible() {
	$c = yalla_ac_contact_config();
	if ( empty( $c['on'] ) || is_admin() ) {
		return false;
	}
	if ( is_singular() && in_array( (int) get_queried_object_id(), array_map( 'intval', (array) $c['hide_ids'] ), true ) ) {
		return false;
	}
	/* The Yalla LMS dashboard and learning pages (lessons, exams, assignments, live classes). */
	if ( class_exists( '\\YallaLMS\\Courses\\Dashboard' ) && \YallaLMS\Courses\Dashboard::page_id() && is_page( \YallaLMS\Courses\Dashboard::page_id() ) ) {
		return false;
	}
	if ( is_singular( array( 'yl_lesson', 'yl_exam', 'yl_assignment', 'yl_live' ) ) ) {
		return false;
	}
	return (bool) apply_filters( 'yalla_ac_contact_visible', true );
}

/**
 * Icons.
 *
 * @param string $name Icon slug.
 * @return string
 */
function yalla_ac_contact_icon( $name ) {
	$fill   = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="%s"/></svg>';
	$stroke = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="%s"/></svg>';
	$i      = array(
		'wa'       => sprintf( str_replace( 'width="20" height="20"', 'width="22" height="22"', $fill ), 'M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.82 9.82 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41' ),
		'fb'       => sprintf( $fill, 'M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.62 23.1 24 18.1 24 12.07' ),
		'ig'       => sprintf( $stroke, 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17.5 6.5h.01' ),
		'yt'       => sprintf( $fill, 'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6z' ),
		'tg'       => sprintf( $fill, 'M21.9 3.4 18.6 19c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.2-8.3c.4-.4-.1-.6-.6-.2L6 12.5 1.1 11c-1.1-.3-1.1-1.1.2-1.6L20.5 2c.9-.3 1.7.2 1.4 1.4z' ),
		'tiktok'   => sprintf( $fill, 'M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7h-.8a5.7 5.7 0 1 0 5.7 5.7V9a7.3 7.3 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5z' ),
		'linkedin' => sprintf( $fill, 'M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5zM5.3 7.4a2.1 2.1 0 1 1 0-4.1 2.1 2.1 0 0 1 0 4.1zM7.1 20.5H3.6V9h3.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z' ),
		'group'    => sprintf( $stroke, 'M9 8a3.2 3.2 0 1 0 0-.01M3 19c.8-3 3.2-4.6 6-4.6s5.2 1.6 6 4.6M17 7a2.4 2.4 0 1 0 0-.01M15 15.2c2.6-.4 5 .9 6 3.8' ),
		'mail'     => sprintf( $stroke, 'M3 6h18v12H3zM3 7l9 6 9-6' ),
		'phone'    => sprintf( $stroke, 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2' ),
		'pin'      => sprintf( $stroke, 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' ),
		'link'     => sprintf( $stroke, 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1' ),
		'chat'     => '<svg class="yac-fab__chat" viewBox="0 0 28 28" width="26" height="26" aria-hidden="true" focusable="false"><path fill="currentColor" opacity=".42" d="M11 3.5h10.5A4.5 4.5 0 0 1 26 8v5a4.5 4.5 0 0 1-4.5 4.5h-.8l.9 3.4-4.6-3.4H11A4.5 4.5 0 0 1 6.5 13V8A4.5 4.5 0 0 1 11 3.5z"/><path fill="currentColor" d="M6 9.5h9.5A4 4 0 0 1 19.5 13.5v4.5a4 4 0 0 1-4 4H9.6l-4.3 3.3.8-3.3H6a4 4 0 0 1-4-4v-4.5a4 4 0 0 1 4-4z"/><circle class="yac-fab__dot" cx="7.2" cy="15.8" r="1.25"/><circle class="yac-fab__dot" cx="10.8" cy="15.8" r="1.25"/><circle class="yac-fab__dot" cx="14.4" cy="15.8" r="1.25"/></svg>',
		'close'    => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>',
		'arrow'    => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17L17 7M9 7h8v8"/></svg>',
	);
	return $i[ $name ] ?? $i['link'];
}

/**
 * Link target attributes for a URL.
 *
 * @param string $url URL.
 * @return string
 */
function yalla_ac_contact_target( $url ) {
	return preg_match( '#^(mailto|tel):#i', $url ) ? '' : ' target="_blank" rel="noopener nofollow"';
}

/**
 * The button + panel markup.
 *
 * @param array $c       Settings.
 * @param bool  $preview Admin preview (panel open, not fixed).
 * @return string
 */
function yalla_ac_contact_markup( $c, $preview = false ) {
	$wa     = preg_replace( '/\D+/', '', (string) $c['wa'] );
	$wa_url = $wa ? 'https://wa.me/' . $wa . ( $c['wa_text'] ? '?text=' . rawurlencode( (string) $c['wa_text'] ) : '' ) : '';
	$cls    = 'yac-fab yac-fab--' . sanitize_html_class( $c['color'] ) . ' yac-fab--' . sanitize_html_class( $c['style'] ) . ' yac-fab--pos-' . sanitize_html_class( $c['position'] ) . ( empty( $c['mobile'] ) ? ' yac-fab--no-mobile' : '' ) . ( $preview ? ' yac-fab--preview is-open' : '' );
	ob_start();
	?>
<div class="<?php echo esc_attr( $cls ); ?>" data-yac-fab>
	<div class="yac-fab__panel" id="yac-fab-panel" role="dialog" aria-modal="false" aria-labelledby="yac-fab-title"<?php echo $preview ? '' : ' hidden'; ?>>
		<div class="yac-fab__head">
			<div>
				<div class="yac-fab__title" id="yac-fab-title" data-p="title"><?php echo esc_html( (string) $c['title'] ); ?></div>
				<p class="yac-fab__sub" data-p="sub"><?php echo esc_html( (string) $c['sub'] ); ?></p>
			</div>
			<button type="button" class="yac-fab__x" data-yac-fab-close aria-label="<?php esc_attr_e( 'Close', 'yalla' ); ?>"><?php echo yalla_ac_contact_icon( 'close' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></button>
		</div>
		<?php if ( $wa_url ) : ?>
		<a class="yac-fab__wa" href="<?php echo esc_url( $wa_url ); ?>" target="_blank" rel="noopener nofollow">
			<span class="yac-fab__wa-i"><?php echo yalla_ac_contact_icon( 'wa' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
			<span class="yac-fab__wa-t"><b><?php echo esc_html( (string) $c['wa_title'] ); ?></b><span dir="ltr"><?php echo esc_html( (string) $c['wa'] ); ?></span></span>
			<span class="yac-fab__go"><?php echo yalla_ac_contact_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
		</a>
		<?php endif; ?>
		<?php
		foreach ( (array) $c['groups'] as $g ) :
			$links = array_filter(
				(array) ( $g['links'] ?? array() ),
				function ( $l ) {
					return ! empty( $l['url'] ) && ! empty( $l['label'] );
				}
			);
			if ( ! $links ) {
				continue;
			}
			?>
		<div class="yac-fab__group">
			<?php
			if ( ! empty( $g['title'] ) ) :
				?>
				<div class="yac-fab__glabel"><?php echo esc_html( $g['title'] ); ?></div><?php endif; ?>
			<?php foreach ( $links as $l ) : ?>
			<a class="yac-fab__row" href="<?php echo esc_url( $l['url'], array( 'http', 'https', 'mailto', 'tel' ) ); ?>"<?php echo yalla_ac_contact_target( $l['url'] ); // phpcs:ignore WordPress.Security.EscapeOutput ?>>
				<span class="yac-fab__ri yac-fab__ri--<?php echo esc_attr( $l['icon'] ); ?>"><?php echo yalla_ac_contact_icon( $l['icon'] ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
				<span class="yac-fab__rt"><b><?php echo esc_html( $l['label'] ); ?></b>
				<?php
				if ( ! empty( $l['sub'] ) ) :
					?>
					<span><?php echo esc_html( $l['sub'] ); ?></span><?php endif; ?></span>
				<span class="yac-fab__go"><?php echo yalla_ac_contact_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
			</a>
			<?php endforeach; ?>
		</div>
		<?php endforeach; ?>
	</div>
	<?php if ( $wa_url && ! empty( $c['mini_wa'] ) ) : ?>
	<a class="yac-fab__mini" href="<?php echo esc_url( $wa_url ); ?>" target="_blank" rel="noopener nofollow" aria-label="<?php echo esc_attr( (string) $c['wa_title'] ); ?>"><?php echo yalla_ac_contact_icon( 'wa' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
	<?php endif; ?>
	<button type="button" class="yac-fab__btn" data-yac-fab-toggle aria-expanded="<?php echo $preview ? 'true' : 'false'; ?>" aria-controls="yac-fab-panel"<?php echo 'round' === $c['style'] ? ' aria-label="' . esc_attr( (string) $c['label'] ) . '"' : ''; ?>>
		<span class="yac-fab__btn-i yac-fab__btn-i--open"><?php echo yalla_ac_contact_icon( 'chat' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
		<span class="yac-fab__btn-i yac-fab__btn-i--close"><?php echo yalla_ac_contact_icon( 'close' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
		<span class="yac-fab__label" data-p="label"><?php echo esc_html( (string) $c['label'] ); ?></span>
	</button>
</div>
	<?php
	return (string) ob_get_clean();
}

add_action(
	'wp_enqueue_scripts',
	function () {
		if ( ! yalla_ac_contact_visible() ) {
			return;
		}
		wp_enqueue_style( 'yac-contact', YALLA_AC_URI . '/assets/css/contact.css', array(), yalla_ac_asset_ver( 'assets/css/contact.css' ) );
		wp_enqueue_script( 'yac-contact', YALLA_AC_URI . '/assets/js/contact.js', array(), yalla_ac_asset_ver( 'assets/js/contact.js' ), true );
		wp_script_add_data( 'yac-contact', 'strategy', 'defer' );
	},
	30
);

add_action(
	'wp_footer',
	function () {
		if ( yalla_ac_contact_visible() ) {
			echo yalla_ac_contact_markup( yalla_ac_contact_config() ); // phpcs:ignore WordPress.Security.EscapeOutput
		}
	},
	50
);

if ( is_admin() ) {
	require_once YALLA_AC_DIR . '/inc/contact-admin.php';
}
