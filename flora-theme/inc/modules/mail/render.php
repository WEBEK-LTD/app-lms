<?php
/**
 * Email design: the wrapper shared by the theme's emails and WooCommerce's
 * (three layouts: Atelier, Classic, Minimal), and the template renderer.
 *
 * Emails are built with tables and inline styles (what email clients
 * understand), web-safe fonts with Georgia for headings, a dark-mode
 * friendly palette, and dir="rtl" with right alignment for Arabic.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * A valid language code for an email.
 *
 * @param string|null $lang Wanted language.
 * @return string
 */
function yf_mail_lang( $lang = null ) {
	$all = yf_all_langs();
	if ( is_string( $lang ) && isset( $all[ $lang ] ) ) {
		return $lang;
	}
	return yf_lang();
}

/**
 * Small fixed words of the email frame, in each language (they must not
 * depend on the WordPress locale of the request that sends the email).
 *
 * @param string $key  Word key.
 * @param string $lang Language.
 * @return string
 */
function yf_mail_word( $key, $lang ) {
	$words = array(
		'unsubscribe' => array(
			'en' => 'Unsubscribe from these emails',
			'fr' => 'Se désinscrire de ces e-mails',
			'ar' => 'إلغاء الاشتراك في هذه الرسائل',
		),
		'code'        => array(
			'en' => 'Your code',
			'fr' => 'Votre code',
			'ar' => 'رمزكم',
		),
		'anonymous'   => array(
			'en' => 'Someone who thinks of you',
			'fr' => 'Quelqu’un qui pense à vous',
			'ar' => 'شخص يفكّر فيكم',
		),
	);
	return isset( $words[ $key ] ) ? yf_pick( $words[ $key ], $lang ) : '';
}

/**
 * Everything the email frame needs for a language: layout, colours, fonts,
 * logo, footer.
 *
 * @param string $lang Language.
 * @return array
 */
function yf_mail_design( $lang ) {
	static $cache = array();
	if ( isset( $cache[ $lang ] ) ) {
		return $cache[ $lang ];
	}
	$all    = yf_all_langs();
	$rtl    = isset( $all[ $lang ] ) && 'rtl' === $all[ $lang ]['dir'];
	$layout = (string) yf_opt( 'mail.layout', 'atelier' );
	$layout = in_array( $layout, array( 'atelier', 'classic', 'minimal' ), true ) ? $layout : 'atelier';
	$brand  = sanitize_hex_color( (string) yf_opt( 'mail.brand', '#8e2c48' ) );
	$brand  = $brand ? $brand : '#8e2c48';

	$palettes = array(
		'atelier' => array( 'bg' => '#f3ece2', 'card' => '#faf6f0', 'line' => '#e3d8c9', 'soft' => '#ebe1d3' ),
		'classic' => array( 'bg' => '#f4f1ec', 'card' => '#ffffff', 'line' => '#e8e1d7', 'soft' => '#f6f1ea' ),
		'minimal' => array( 'bg' => '#ffffff', 'card' => '#ffffff', 'line' => '#ececec', 'soft' => '#f5f3f0' ),
	);

	$logo_id = (int) yf_opt( 'mail.logo', 0 );
	if ( ! $logo_id ) {
		$logo_id = (int) get_theme_mod( 'custom_logo' );
	}
	$logo   = $logo_id ? (string) wp_get_attachment_image_url( $logo_id, 'medium' ) : '';
	$head   = (int) yf_opt( 'mail.header_image', 0 );
	$header = $head ? (string) wp_get_attachment_image_url( $head, 'large' ) : '';

	$social = array();
	if ( yf_on( 'mail.social' ) && function_exists( 'yf_social_networks' ) ) {
		foreach ( yf_social_networks() as $k => $label ) {
			$url = (string) yf_opt( 'social.' . $k, '' );
			if ( '' !== $url ) {
				$social[ $label ] = $url;
			}
		}
	}
	$address = trim( (string) yf_opt_t( 'mail.address', '', $lang ) );
	if ( '' === $address ) {
		$address = trim( (string) yf_opt_t( 'store.address', '', $lang ) );
	}

	$d = array_merge(
		$palettes[ $layout ],
		array(
			'lang'    => $lang,
			'layout'  => $layout,
			'rtl'     => $rtl,
			'dir'     => $rtl ? 'rtl' : 'ltr',
			'start'   => $rtl ? 'right' : 'left',
			'end'     => $rtl ? 'left' : 'right',
			'brand'   => $brand,
			'ink'     => '#1f1a17',
			'ink2'    => '#5b524c',
			'ink3'    => '#8d847d',
			'head'    => $rtl ? "'Amiri','Times New Roman',Georgia,serif" : "Georgia,'Times New Roman',Times,serif",
			'body'    => $rtl ? "Tahoma,'Segoe UI',Arial,sans-serif" : "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif",
			'logo'    => $logo,
			'header'  => 'minimal' === $layout ? '' : $header,
			'site'    => yf_mail_site_name( $lang ),
			'footer'  => (string) yf_opt_t( 'mail.footer', '', $lang ),
			'address' => $address,
			'social'  => $social,
		)
	);
	/**
	 * Filters the email design for a language.
	 *
	 * @param array  $d    Design.
	 * @param string $lang Language.
	 */
	$cache[ $lang ] = (array) apply_filters( 'yf_mail_design', $d, $lang );
	return $cache[ $lang ];
}

/**
 * Wraps {accent} words of an already escaped heading in the accent style.
 *
 * @param string $html Escaped heading.
 * @param array  $d    Design.
 * @return string
 */
function yf_mail_accent( $html, array $d ) {
	$style = 'font-style:' . ( $d['rtl'] ? 'normal' : 'italic' ) . ';color:' . $d['brand'] . ';font-weight:400';
	return (string) preg_replace( '/\{([^{}]*)\}/u', '<em class="yfm-accent" style="' . $style . '">$1</em>', $html );
}

/**
 * Opening of the email frame, up to the content cell.
 *
 * @param array $a lang, title, preheader, heading (safe HTML).
 * @return string HTML.
 */
function yf_mail_open( array $a ) {
	$a      = wp_parse_args(
		$a,
		array(
			'lang'      => yf_lang(),
			'title'     => '',
			'preheader' => '',
			'heading'   => '',
		)
	);
	$d      = yf_mail_design( yf_mail_lang( $a['lang'] ) );
	$layout = $d['layout'];
	$center = 'atelier' === $layout;
	$align  = $center ? 'center' : $d['start'];
	$track  = $d['rtl'] ? '0' : '.2em';
	$upper  = $d['rtl'] ? 'none' : 'uppercase';

	ob_start();
	?>
<!DOCTYPE html>
<html lang="<?php echo esc_attr( $d['lang'] ); ?>" dir="<?php echo esc_attr( $d['dir'] ); ?>" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title><?php echo esc_html( $a['title'] ); ?></title>
<style type="text/css">
body{margin:0;padding:0;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
table{border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0}
img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic;max-width:100%;height:auto}
a{color:<?php echo esc_html( $d['brand'] ); ?>}
@media only screen and (max-width:620px){
.yfm-pad{padding-left:22px!important;padding-right:22px!important}
.yfm-h1{font-size:27px!important}
.yfm-outer{padding:16px 8px!important}
}
@media (prefers-color-scheme:dark){
.yfm-bg{background:#17110f!important}
.yfm-card{background:#221a18!important;border-color:#3a2e2a!important}
.yfm-ink,.yfm-ink p,.yfm-ink td{color:#f2e8df!important}
.yfm-ink2{color:#cbbcb1!important}
.yfm-tag{background:#2e2420!important;border-color:#4a3b35!important}
.yfm-accent{color:#e7a7b8!important}
.yfm-line{border-color:#3a2e2a!important}
}
[data-ogsc] .yfm-ink{color:#f2e8df!important}
[data-ogsb] .yfm-bg{background:#17110f!important}
</style>
</head>
<body class="yfm-bg" style="margin:0;padding:0;background:<?php echo esc_attr( $d['bg'] ); ?>;" dir="<?php echo esc_attr( $d['dir'] ); ?>">
<?php if ( '' !== $a['preheader'] ) : ?>
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;"><?php echo esc_html( $a['preheader'] ); ?><?php echo str_repeat( '&#847;&zwnj;&nbsp;', 40 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static entities. ?></div>
<?php endif; ?>
<div id="wrapper" dir="<?php echo esc_attr( $d['dir'] ); ?>">
<table role="presentation" class="yfm-bg" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:<?php echo esc_attr( $d['bg'] ); ?>;">
<tr><td class="yfm-outer" align="center" valign="top" style="padding:36px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
<?php if ( $d['logo'] ) : ?>
<tr><td align="<?php echo esc_attr( $align ); ?>" style="padding:0 <?php echo 'minimal' === $layout ? '0' : '8px'; ?> 22px;" id="template_header_image">
<a href="<?php echo esc_url( home_url( '/' ) ); ?>" style="text-decoration:none;"><img src="<?php echo esc_url( $d['logo'] ); ?>" alt="<?php echo esc_attr( $d['site'] ); ?>" width="150" style="display:inline-block;margin:0;width:150px;max-width:150px;height:auto;"></a>
</td></tr>
<?php else : ?>
<tr><td align="<?php echo esc_attr( $align ); ?>" style="padding:0 0 22px;font-family:<?php echo esc_attr( $d['head'] ); ?>;font-size:22px;line-height:1.2;color:<?php echo esc_attr( $d['ink'] ); ?>;" class="yfm-ink" id="template_header_image"><a href="<?php echo esc_url( home_url( '/' ) ); ?>" style="color:<?php echo esc_attr( $d['ink'] ); ?>;text-decoration:none;" class="yfm-ink"><?php echo esc_html( $d['site'] ); ?></a></td></tr>
<?php endif; ?>
<tr><td class="yfm-card" id="template_container" valign="top" style="background:<?php echo esc_attr( $d['card'] ); ?>;<?php echo 'minimal' === $layout ? '' : 'border:1px solid ' . esc_attr( $d['line'] ) . ';'; ?><?php echo 'classic' === $layout ? 'border-top:4px solid ' . esc_attr( $d['brand'] ) . ';border-radius:4px;' : ( 'atelier' === $layout ? 'border-radius:6px;' : '' ); ?>">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<?php if ( $d['header'] ) : ?>
<?php if ( 'atelier' === $layout ) : ?>
<tr><td align="center" style="padding:40px 40px 0;"><img src="<?php echo esc_url( $d['header'] ); ?>" alt="" width="240" style="display:block;margin:0 auto;width:240px;max-width:70%;height:auto;border-radius:200px 200px 6px 6px;"></td></tr>
<?php else : ?>
<tr><td style="padding:0;"><img src="<?php echo esc_url( $d['header'] ); ?>" alt="" width="600" style="display:block;margin:0 auto;width:100%;max-width:600px;height:auto;"></td></tr>
<?php endif; ?>
<?php endif; ?>
<tr><td class="yfm-pad" id="template_header" align="<?php echo esc_attr( $align ); ?>" style="padding:<?php echo 'minimal' === $layout ? '8px 0 4px' : '38px 48px 6px'; ?>;text-align:<?php echo esc_attr( $align ); ?>;">
<?php if ( 'atelier' === $layout ) : ?>
<p class="yfm-accent" style="margin:0 0 14px;font-family:<?php echo esc_attr( $d['body'] ); ?>;font-size:<?php echo $d['rtl'] ? '13' : '11'; ?>px;line-height:1.4;font-weight:600;letter-spacing:<?php echo esc_attr( $track ); ?>;text-transform:<?php echo esc_attr( $upper ); ?>;color:<?php echo esc_attr( $d['brand'] ); ?>;"><?php echo esc_html( $d['site'] ); ?></p>
<?php endif; ?>
<?php if ( '' !== $a['heading'] ) : ?>
<h1 class="yfm-h1 yfm-ink" style="margin:0;font-family:<?php echo esc_attr( $d['head'] ); ?>;font-size:<?php echo 'atelier' === $layout ? '34' : '29'; ?>px;line-height:1.18;font-weight:400;color:<?php echo esc_attr( $d['ink'] ); ?>;text-align:<?php echo esc_attr( $align ); ?>;"><?php echo wp_kses( $a['heading'], array( 'em' => array( 'class' => true, 'style' => true ) ) ); ?></h1>
<?php endif; ?>
<?php if ( 'atelier' === $layout ) : ?>
<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:22px auto 0;"><tr><td class="yfm-line" style="width:44px;height:1px;line-height:1px;font-size:0;border-top:1px solid <?php echo esc_attr( $d['brand'] ); ?>;">&nbsp;</td></tr></table>
<?php endif; ?>
</td></tr>
<tr><td class="yfm-pad yfm-ink" id="body_content" valign="top" style="padding:<?php echo 'minimal' === $layout ? '18px 0 30px' : '22px 48px 44px'; ?>;font-family:<?php echo esc_attr( $d['body'] ); ?>;font-size:16px;line-height:<?php echo $d['rtl'] ? '1.85' : '1.65'; ?>;color:<?php echo esc_attr( $d['ink'] ); ?>;text-align:<?php echo esc_attr( $d['start'] ); ?>;" dir="<?php echo esc_attr( $d['dir'] ); ?>">
<div id="body_content_inner" style="text-align:<?php echo esc_attr( $d['start'] ); ?>;">
	<?php
	return (string) ob_get_clean();
}

/**
 * Closing of the email frame, with the footer.
 *
 * @param array $a lang, unsubscribe (URL), extra_footer (safe HTML).
 * @return string HTML.
 */
function yf_mail_close( array $a ) {
	$a     = wp_parse_args(
		$a,
		array(
			'lang'         => yf_lang(),
			'unsubscribe'  => '',
			'extra_footer' => '',
		)
	);
	$d     = yf_mail_design( yf_mail_lang( $a['lang'] ) );
	$align = 'minimal' === $d['layout'] ? $d['start'] : 'center';
	$links = array();
	foreach ( $d['social'] as $label => $url ) {
		$links[] = '<a href="' . esc_url( $url ) . '" style="color:' . esc_attr( $d['ink2'] ) . ';text-decoration:none;" class="yfm-ink2">' . esc_html( $label ) . '</a>';
	}
	ob_start();
	?>
</div>
</td></tr>
</table>
</td></tr>
<tr><td id="template_footer" class="yfm-ink2" align="<?php echo esc_attr( $align ); ?>" style="padding:<?php echo 'minimal' === $d['layout'] ? '24px 0 0;border-top:1px solid ' . esc_attr( $d['line'] ) : '28px 28px 0'; ?>;font-family:<?php echo esc_attr( $d['body'] ); ?>;font-size:12.5px;line-height:1.7;color:<?php echo esc_attr( $d['ink3'] ); ?>;text-align:<?php echo esc_attr( $align ); ?>;">
<?php if ( $links ) : ?>
<p style="margin:0 0 12px;font-size:<?php echo $d['rtl'] ? '13' : '11.5'; ?>px;letter-spacing:<?php echo $d['rtl'] ? '0' : '.12em'; ?>;text-transform:<?php echo $d['rtl'] ? 'none' : 'uppercase'; ?>;"><?php echo implode( ' &nbsp;·&nbsp; ', $links ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above. ?></p>
<?php endif; ?>
<?php if ( '' !== trim( $d['footer'] ) ) : ?>
<p style="margin:0 0 10px;" id="credit"><?php echo nl2br( esc_html( $d['footer'] ) ); ?></p>
<?php endif; ?>
<?php if ( '' !== $a['extra_footer'] ) : ?>
<div style="margin:0 0 10px;"><?php echo wp_kses_post( $a['extra_footer'] ); ?></div>
<?php endif; ?>
<p style="margin:0 0 10px;"><?php echo esc_html( $d['site'] ); ?><?php echo '' !== $d['address'] ? '<br>' . nl2br( esc_html( $d['address'] ) ) : ''; ?></p>
<?php if ( '' !== $a['unsubscribe'] ) : ?>
<p style="margin:0 0 10px;"><a href="<?php echo esc_url( $a['unsubscribe'] ); ?>" style="color:<?php echo esc_attr( $d['ink3'] ); ?>;text-decoration:underline;"><?php echo esc_html( yf_mail_word( 'unsubscribe', $d['lang'] ) ); ?></a></p>
<?php endif; ?>
</td></tr>
</table>
</td></tr>
</table>
</div>
</body>
</html>
	<?php
	return (string) ob_get_clean();
}

/**
 * The body text as email HTML: merge tags, a few tags allowed, links made
 * clickable, paragraphs styled inline.
 *
 * @param string $text Template body.
 * @param array  $vars Values.
 * @param array  $d    Design.
 * @return string
 */
function yf_mail_body_html( $text, array $vars, array $d ) {
	$html = yf_mail_merge( (string) $text, $vars, true );
	$html = yf_mail_unbrace( $html );
	$html = wp_kses(
		$html,
		array(
			'a'      => array( 'href' => true ),
			'strong' => array(),
			'b'      => array(),
			'em'     => array(),
			'i'      => array(),
			'br'     => array(),
		)
	);
	$html = make_clickable( $html );
	$html = wpautop( $html );
	$html = str_replace( '<p>', '<p style="margin:0 0 16px;">', $html );
	$html = preg_replace( '/<a\s/i', '<a style="color:' . esc_attr( $d['brand'] ) . ';text-decoration:underline;" ', $html );
	return (string) $html;
}

/**
 * A code shown as a card tag (paper label with a punched hole).
 *
 * @param string $value Code.
 * @param array  $d     Design.
 * @return string
 */
function yf_mail_block_code( $value, array $d ) {
	return '<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:26px auto 26px;"><tr><td class="yfm-tag" align="center" style="background:' . esc_attr( $d['soft'] ) . ';border:1px solid ' . esc_attr( $d['line'] ) . ';border-radius:6px;padding:16px 34px 20px;text-align:center;">'
		. '<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 12px;"><tr><td style="width:9px;height:9px;border:1px solid ' . esc_attr( $d['ink3'] ) . ';border-radius:50%;font-size:0;line-height:0;">&nbsp;</td></tr></table>'
		. '<div class="yfm-ink2" style="font-family:' . esc_attr( $d['body'] ) . ';font-size:' . ( $d['rtl'] ? '13' : '11' ) . 'px;letter-spacing:' . ( $d['rtl'] ? '0' : '.18em' ) . ';text-transform:' . ( $d['rtl'] ? 'none' : 'uppercase' ) . ';color:' . esc_attr( $d['ink2'] ) . ';margin:0 0 8px;">' . esc_html( yf_mail_word( 'code', $d['lang'] ) ) . '</div>'
		. '<div class="yfm-ink" dir="ltr" style="font-family:Georgia,\'Times New Roman\',serif;font-size:34px;line-height:1.1;letter-spacing:8px;color:' . esc_attr( $d['ink'] ) . ';white-space:nowrap;">' . esc_html( $value ) . '</div>'
		. '</td></tr></table>';
}

/**
 * A photo block.
 *
 * @param string $url Image address.
 * @param array  $d   Design.
 * @return string
 */
function yf_mail_block_image( $url, array $d ) {
	$radius = 'atelier' === $d['layout'] ? '220px 220px 6px 6px' : '8px';
	return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 22px;"><tr><td align="center"><img src="' . esc_url( $url ) . '" alt="" width="460" style="display:block;margin:0 auto;width:100%;max-width:460px;height:auto;border-radius:' . esc_attr( $radius ) . ';"></td></tr></table>';
}

/**
 * The main button (bulletproof: a table cell with a link).
 *
 * @param string $label Label.
 * @param string $url   Address.
 * @param array  $d     Design.
 * @return string
 */
function yf_mail_block_button( $label, $url, array $d ) {
	$align = 'atelier' === $d['layout'] ? 'center' : $d['start'];
	return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 10px;"><tr><td align="' . esc_attr( $align ) . '">'
		. '<table role="presentation" cellpadding="0" cellspacing="0" border="0"' . ( 'center' === $align ? ' align="center"' : '' ) . '><tr><td bgcolor="' . esc_attr( $d['brand'] ) . '" style="border-radius:999px;background:' . esc_attr( $d['brand'] ) . ';">'
		. '<a href="' . esc_url( $url ) . '" target="_blank" style="display:inline-block;padding:15px 32px;font-family:' . esc_attr( $d['body'] ) . ';font-size:15px;line-height:1;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">' . esc_html( $label ) . '</a>'
		. '</td></tr></table></td></tr></table>';
}

/**
 * Builds a theme email.
 *
 * @param string     $id       Template id.
 * @param array      $vars     Merge values.
 * @param string     $lang     Language.
 * @param array|null $override Unsaved texts (part => lang => text), for previews and tests.
 * @return array{subject:string,html:string,text:string}|array Empty for an unknown template.
 */
function yf_mail_render( $id, array $vars = array(), $lang = null, $override = null ) {
	$t = yf_mail_template( $id );
	if ( ! $t ) {
		return array();
	}
	$lang = yf_mail_lang( $lang );
	if ( is_array( $override ) ) {
		foreach ( yf_mail_parts() as $part ) {
			if ( isset( $override[ $part ][ $lang ] ) && '' !== trim( (string) $override[ $part ][ $lang ] ) ) {
				$t[ $part ][ $lang ] = (string) $override[ $part ][ $lang ];
			}
		}
	}
	$vars = yf_mail_full_vars( $vars, $lang );
	$d    = yf_mail_design( $lang );

	$subject = yf_mail_unbrace( wp_strip_all_tags( yf_mail_merge( yf_pick( $t['subject'], $lang ), $vars ) ) );
	$subject = trim( preg_replace( '/\s+/u', ' ', $subject ) );
	$pre     = yf_mail_unbrace( wp_strip_all_tags( yf_mail_merge( yf_pick( $t['preheader'], $lang ), $vars ) ) );
	$heading = yf_mail_accent( yf_mail_merge( esc_html( yf_pick( $t['heading'], $lang ) ), $vars, true ), $d );
	$body    = yf_mail_body_html( yf_pick( $t['body'], $lang ), $vars, $d );

	$extra = '';
	$code  = '';
	if ( '' !== $t['highlight'] ) {
		$code = trim( yf_mail_merge( $t['highlight'], $vars ) );
		if ( '' !== $code && false === strpos( $code, '{' ) ) {
			$extra .= yf_mail_block_code( $code, $d );
		} else {
			$code = '';
		}
	}
	if ( '' !== $t['image'] ) {
		$img = trim( yf_mail_merge( $t['image'], $vars ) );
		if ( wp_http_validate_url( $img ) ) {
			$extra .= yf_mail_block_image( $img, $d );
		}
	}
	$label = trim( yf_mail_unbrace( yf_mail_merge( yf_pick( $t['button'], $lang ), $vars ) ) );
	$url   = '' !== $t['button_url'] ? trim( yf_mail_merge( $t['button_url'], $vars ) ) : '';
	if ( '' !== $label && '' !== $url && false === strpos( $url, '{' ) ) {
		$extra .= yf_mail_block_button( $label, $url, $d );
	} else {
		$url = '';
	}

	$html = yf_mail_open(
		array(
			'lang'      => $lang,
			'title'     => $subject,
			'preheader' => $pre,
			'heading'   => $heading,
		)
	) . $body . $extra . yf_mail_close(
		array(
			'lang'        => $lang,
			'unsubscribe' => isset( $vars['unsubscribe'] ) ? (string) $vars['unsubscribe'] : '',
		)
	);

	$text = wp_strip_all_tags( yf_mail_unbrace( yf_mail_merge( yf_pick( $t['heading'], $lang ), $vars ) ) ) . "\n\n"
		. wp_strip_all_tags( yf_mail_unbrace( yf_mail_merge( yf_pick( $t['body'], $lang ), $vars ) ) );
	if ( '' !== $code ) {
		$text .= "\n\n" . yf_mail_word( 'code', $lang ) . ': ' . $code;
	}
	if ( '' !== $url ) {
		$text .= "\n\n" . $label . ': ' . $url;
	}
	$text .= "\n\n— " . $d['site'];
	if ( ! empty( $vars['unsubscribe'] ) ) {
		$text .= "\n" . yf_mail_word( 'unsubscribe', $lang ) . ': ' . $vars['unsubscribe'];
	}

	return array(
		'subject' => $subject,
		'html'    => $html,
		'text'    => $text,
	);
}
