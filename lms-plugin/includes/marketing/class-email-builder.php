<?php
/**
 * Campaign emails: the block editor's blocks turned into email-safe HTML,
 * the light text markup (**bold**, *italic*, [text](address)), merge tags,
 * the HTML-code mode's cleaning, and link tracking.
 *
 * The layout is a 600 px card made of tables with inline styles. Columns use
 * the fluid-hybrid pattern (inline blocks that wrap on a narrow screen, with
 * Outlook-only tables around them), buttons have an Outlook (VML) version,
 * and a media query tightens the spacing on phones. Right-to-left follows
 * the site's language.
 *
 * Everything here builds text; nothing is sent from this class.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Marketing;

defined( 'ABSPATH' ) || exit;

final class Email_Builder {

	/** Block types. */
	const TYPES = array( 'logo', 'hero', 'heading', 'text', 'list', 'article', 'button', 'image', 'course', 'cards', 'quote', 'stats', 'datetime', 'coupon', 'signature', 'social', 'divider', 'spacer', 'footer' );

	/** Merge tags. */
	const TAGS = array( 'first_name', 'last_name', 'display_name', 'email', 'site_name', 'site_url', 'unsubscribe_url', 'date' );

	/** Merge tags whose value is an address. */
	const URL_TAGS = array( 'site_url', 'unsubscribe_url' );

	/** Card width, side padding and the content width between them. */
	const W   = 600;
	const PAD = 40;
	const IN  = 518;

	const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Tahoma,'Helvetica Neue',Arial,sans-serif";

	/** Colours: ink, body text, muted, lines, soft panel. */
	const INK   = '#18181b';
	const BODY  = '#3f3f46';
	const MUTED = '#71717a';
	const LINE  = '#e4e4e7';
	const SOFT  = '#f6f6f7';

	/* ---------------------------------------------------------------- blocks */

	/**
	 * Keeps only known blocks and fields, cleaned.
	 *
	 * @param mixed $blocks Blocks (decoded JSON).
	 * @return array[]
	 */
	public static function clean_blocks( $blocks ) {
		$out = array();
		foreach ( is_array( $blocks ) ? $blocks : array() as $b ) {
			if ( ! is_array( $b ) || empty( $b['type'] ) || ! in_array( $b['type'], self::TYPES, true ) ) {
				continue;
			}
			$t = $b['type'];
			$c = array(
				'type'  => $t,
				'align' => isset( $b['align'] ) && in_array( $b['align'], array( 'start', 'center', 'end' ), true ) ? $b['align'] : ( in_array( $t, array( 'button', 'logo', 'stats', 'coupon', 'social', 'footer' ), true ) ? 'center' : 'start' ),
			);
			switch ( $t ) {
				case 'logo':
					$c['height'] = min( 72, max( 24, (int) ( $b['height'] ?? 36 ) ) );
					break;
				case 'hero':
					$c['layout']  = isset( $b['layout'] ) && in_array( $b['layout'], array( 'overlay', 'above', 'below', 'panel' ), true ) ? $b['layout'] : 'below';
					$c['src']     = self::url( $b['src'] ?? '' );
					$c['alt']     = self::line( $b['alt'] ?? '' );
					$c['eyebrow'] = self::line( $b['eyebrow'] ?? '' );
					$c['title']   = self::line( $b['title'] ?? '' );
					$c['text']    = self::para( $b['text'] ?? '' );
					$c['label']   = self::line( $b['label'] ?? '' );
					$c['url']     = self::url( $b['url'] ?? '' );
					break;
				case 'heading':
					$c['text']    = self::line( $b['text'] ?? '' );
					$c['eyebrow'] = self::line( $b['eyebrow'] ?? '' );
					$c['level']   = isset( $b['level'] ) && in_array( (int) $b['level'], array( 1, 2, 3 ), true ) ? (int) $b['level'] : 2;
					break;
				case 'text':
					$c['text'] = self::para( $b['text'] ?? '' );
					$c['size'] = isset( $b['size'] ) && in_array( $b['size'], array( 'small', 'normal', 'large' ), true ) ? $b['size'] : 'normal';
					break;
				case 'list':
					$c['items'] = self::para( $b['items'] ?? '' );
					$c['style'] = isset( $b['style'] ) && in_array( $b['style'], array( 'check', 'number', 'bullet' ), true ) ? $b['style'] : 'check';
					break;
				case 'button':
					$c['label'] = self::line( $b['label'] ?? '' );
					$c['url']   = self::url( $b['url'] ?? '' );
					$c['color'] = self::hex( $b['color'] ?? '' );
					$c['style'] = isset( $b['style'] ) && 'outline' === $b['style'] ? 'outline' : 'solid';
					$c['full']  = ! empty( $b['full'] );
					break;
				case 'image':
					$c['id']    = max( 0, (int) ( $b['id'] ?? 0 ) );
					$c['src']   = self::url( $b['src'] ?? '' );
					$c['alt']   = self::line( $b['alt'] ?? '' );
					$c['url']   = self::url( $b['url'] ?? '' );
					$c['width'] = min( 100, max( 20, (int) ( $b['width'] ?? 100 ) ) );
					$c['bleed'] = ! empty( $b['bleed'] );
					break;
				case 'course':
					$c['id']     = max( 0, (int) ( $b['id'] ?? 0 ) );
					$c['button'] = self::line( $b['button'] ?? '' );
					break;
				case 'article':
					$c['src']   = self::url( $b['src'] ?? '' );
					$c['title'] = self::line( $b['title'] ?? '' );
					$c['text']  = self::para( $b['text'] ?? '' );
					$c['url']   = self::url( $b['url'] ?? '' );
					$c['label'] = self::line( $b['label'] ?? '' );
					$c['meta']  = self::line( $b['meta'] ?? '' );
					break;
				case 'cards':
					$c['cards']  = self::clean_cards( $b['cards'] ?? array() );
					$c['button'] = self::line( $b['button'] ?? '' );
					break;
				case 'quote':
					$c['text']   = self::para( $b['text'] ?? '' );
					$c['name']   = self::line( $b['name'] ?? '' );
					$c['role']   = self::line( $b['role'] ?? '' );
					$c['src']    = self::url( $b['src'] ?? '' );
					$c['rating'] = min( 5, max( 0, (int) ( $b['rating'] ?? 0 ) ) );
					break;
				case 'stats':
					$c['items'] = self::para( $b['items'] ?? '' );
					$c['tone']  = isset( $b['tone'] ) && in_array( $b['tone'], array( 'plain', 'soft', 'brand' ), true ) ? $b['tone'] : 'soft';
					break;
				case 'datetime':
					$c['day']   = self::line( $b['day'] ?? '' );
					$c['month'] = self::line( $b['month'] ?? '' );
					$c['title'] = self::line( $b['title'] ?? '' );
					$c['time']  = self::line( $b['time'] ?? '' );
					$c['place'] = self::line( $b['place'] ?? '' );
					break;
				case 'coupon':
					$c['code'] = self::line( $b['code'] ?? '' );
					$c['note'] = self::line( $b['note'] ?? '' );
					break;
				case 'signature':
					$c['sign'] = self::line( $b['sign'] ?? '' );
					$c['name'] = self::line( $b['name'] ?? '' );
					$c['role'] = self::line( $b['role'] ?? '' );
					$c['src']  = self::url( $b['src'] ?? '' );
					break;
				case 'social':
					$c['links'] = self::para( $b['links'] ?? '' );
					break;
				case 'spacer':
					$c['size'] = min( 96, max( 8, (int) ( $b['size'] ?? 24 ) ) );
					break;
				case 'footer':
					$c['text'] = self::para( $b['text'] ?? '' );
					break;
			}
			$out[] = $c;
		}
		return array_slice( $out, 0, 60 );
	}

	/**
	 * Cards of a cards block (1 to 3).
	 *
	 * @param mixed $cards Cards.
	 * @return array[]
	 */
	private static function clean_cards( $cards ) {
		$out = array();
		foreach ( is_array( $cards ) ? array_slice( $cards, 0, 3 ) : array() as $k ) {
			if ( ! is_array( $k ) ) {
				continue;
			}
			$out[] = array(
				'id'    => max( 0, (int) ( $k['id'] ?? 0 ) ),
				'title' => self::line( $k['title'] ?? '' ),
				'text'  => self::line( $k['text'] ?? '' ),
				'src'   => self::url( $k['src'] ?? '' ),
				'url'   => self::url( $k['url'] ?? '' ),
				'meta'  => self::line( $k['meta'] ?? '' ),
			);
		}
		return $out;
	}

	/**
	 * The email's look.
	 *
	 * @param mixed $style Posted look.
	 * @return array{brand:string,bg:string,card:string,dir:string}
	 */
	public static function clean_style( $style ) {
		$style = is_array( $style ) ? $style : array();
		$brand = self::hex( $style['brand'] ?? '' );
		$bg    = self::hex( $style['bg'] ?? '' );
		$card  = self::hex( $style['card'] ?? '' );
		$dir   = isset( $style['dir'] ) && in_array( $style['dir'], array( 'auto', 'ltr', 'rtl' ), true ) ? $style['dir'] : 'auto';
		return array(
			'brand' => '' !== $brand ? $brand : self::default_brand(),
			'bg'    => '' !== $bg ? $bg : '#f2f2f4',
			'card'  => '' !== $card ? $card : '#ffffff',
			'dir'   => $dir,
		);
	}

	/** @return string The academy's brand colour (Settings › Design), else green. */
	public static function default_brand() {
		if ( function_exists( 'yalla_lms' ) && class_exists( '\YallaLMS\Core\Design' ) ) {
			return \YallaLMS\Core\Design::brand();
		}
		return '#0b8a5a';
	}

	/* ------------------------------------------------------------ rendering */

	/** @return array Defaults of the render meta. */
	private static function meta_defaults() {
		return array(
			'subject'     => '',
			'preheader'   => '',
			'footer'      => '',
			'site'        => '',
			'logo'        => '',
			'rtl'         => false,
			'lang'        => 'en',
			'unsubscribe' => 'Unsubscribe',
			'view'        => 'View course',
		);
	}

	/**
	 * The whole email from blocks. Merge tags stay as {tags}; the footer
	 * carries {unsubscribe_url}.
	 *
	 * @param array $blocks Clean blocks.
	 * @param array $style  Clean look.
	 * @param array $meta   { subject, preheader, footer, site, logo, rtl, lang, unsubscribe, view }.
	 * @return string HTML document.
	 */
	public static function render( array $blocks, array $style, array $meta = array() ) {
		$meta  = $meta + self::meta_defaults();
		$style = $style + self::clean_style( array() );
		$rtl   = 'rtl' === $style['dir'] || ( 'auto' === $style['dir'] && ! empty( $meta['rtl'] ) );
		$ctx   = array(
			'brand' => $style['brand'],
			'card'  => $style['card'],
			'rtl'   => $rtl,
			'start' => $rtl ? 'right' : 'left',
			'end'   => $rtl ? 'left' : 'right',
			'meta'  => $meta,
		);
		$rows  = '';
		$notes = array();
		foreach ( array_values( $blocks ) as $b ) {
			if ( 'footer' === $b['type'] ) {
				if ( '' !== trim( $b['text'] ) ) {
					$notes[] = $b['text'];
				}
				continue;
			}
			$rows .= self::block( $b, $ctx );
		}
		$rows .= '<tr><td style="height:24px;line-height:24px;font-size:0" aria-hidden="true">&nbsp;</td></tr>';
		$body  = self::outlook_open( self::W ) . '<table role="presentation" class="yl-w" width="' . self::W . '" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:' . self::W . 'px;background:' . $style['card'] . ';border:1px solid ' . self::LINE . ';border-radius:12px;border-collapse:separate;mso-table-lspace:0;mso-table-rspace:0">' . $rows . '</table>' . self::outlook_close();
		$body .= self::footer_html( $meta + array( 'notes' => $notes ), $rtl, false );
		return self::document( $body, $style['bg'], $meta, $rtl );
	}

	/**
	 * The document around a body: head with the phone styles and Outlook settings.
	 *
	 * @param string $body Body.
	 * @param string $bg   Background.
	 * @param array  $meta Meta.
	 * @param bool   $rtl  Right to left.
	 * @return string
	 */
	private static function document( $body, $bg, array $meta, $rtl ) {
		$dir  = $rtl ? 'rtl' : 'ltr';
		$css  = '@media only screen and (max-width:620px){'
			. '.yl-w{width:100%!important;max-width:100%!important}'
			. '.yl-px{padding-left:22px!important;padding-right:22px!important}'
			. '.yl-col{display:block!important;width:100%!important;max-width:100%!important}'
			. '.yl-gap{display:none!important}'
			. '.yl-img{width:100%!important;max-width:100%!important;height:auto!important}'
			. '.yl-stat{font-size:26px!important;line-height:30px!important}'
			. '.yl-h1{font-size:25px!important;line-height:32px!important}'
			. '.yl-hero-t{font-size:27px!important;line-height:34px!important}'
			. '.yl-fig{font-size:48px!important;line-height:54px!important}'
			. '.yl-hero-h{height:280px!important}'
			. '.yl-btn-full a{display:block!important}'
			. '}'
			. 'a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}'
			. 'u+#body a{color:inherit;text-decoration:none}';
		$head = '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="X-UA-Compatible" content="IE=edge"><meta name="x-apple-disable-message-reformatting"><meta name="format-detection" content="telephone=no,address=no,email=no,date=no"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">'
			. '<title>' . self::text( $meta['subject'] ) . '</title>'
			. '<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>table,td,div,h1,h2,h3,p,a{font-family:Arial,sans-serif!important}</style><![endif]-->'
			. '<style>' . $css . '</style>';
		return '<!doctype html><html lang="' . self::attr( $meta['lang'] ) . '" dir="' . $dir . '" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"><head>' . $head . '</head>'
			. '<body id="body" style="margin:0;padding:0;width:100%;background:' . $bg . ';-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%">'
			. self::preheader( $meta['preheader'] )
			. '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' . $bg . '" dir="' . $dir . '"><tr><td align="center" style="padding:32px 12px;font-family:' . self::FONT . '">'
			. $body
			. '</td></tr></table></body></html>';
	}

	/**
	 * Outlook: a fixed-width table around a fluid one.
	 *
	 * @param int $w Width.
	 * @return string
	 */
	private static function outlook_open( $w ) {
		return '<!--[if mso]><table role="presentation" width="' . (int) $w . '" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->';
	}

	/** @return string The end of outlook_open(). */
	private static function outlook_close() {
		return '<!--[if mso]></td></tr></table><![endif]-->';
	}

	/**
	 * The hidden line email apps show after the subject.
	 *
	 * @param string $text Preheader.
	 * @return string
	 */
	public static function preheader( $text ) {
		$text = trim( (string) $text );
		if ( '' === $text ) {
			return '';
		}
		return '<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">' . self::text( $text ) . str_repeat( '&#847;&zwnj;&nbsp;', 40 ) . '</div>';
	}

	/**
	 * The footer under the card: the footer blocks' text, Settings › Email's
	 * footer text, the unsubscribe link and the site's name.
	 *
	 * @param array $meta Meta (notes: footer block texts).
	 * @param bool  $rtl  Right to left.
	 * @param bool  $bare Without the outer table (HTML mode).
	 * @return string
	 */
	public static function footer_html( array $meta, $rtl, $bare ) {
		$meta  = $meta + self::meta_defaults() + array( 'notes' => array() );
		$style = 'margin:0 0 8px;font-family:' . self::FONT . ';font-size:12px;line-height:19px;color:' . self::MUTED . ';text-align:center';
		$out   = '';
		foreach ( (array) $meta['notes'] as $n ) {
			$out .= '<p style="' . $style . '">' . nl2br( self::text( trim( (string) $n ) ) ) . '</p>';
		}
		if ( '' !== trim( (string) $meta['footer'] ) ) {
			$out .= '<p style="' . $style . '">' . nl2br( self::text( trim( (string) $meta['footer'] ) ) ) . '</p>';
		}
		$out .= '<p style="' . $style . ';margin:0"><a href="{unsubscribe_url}" style="color:' . self::MUTED . ';text-decoration:underline">' . self::text( $meta['unsubscribe'] ) . '</a>';
		if ( '' !== $meta['site'] ) {
			$out .= '&nbsp;&nbsp;&middot;&nbsp;&nbsp;' . self::text( $meta['site'] );
		}
		$out .= '</p>';
		$dir  = $rtl ? 'rtl' : 'ltr';
		if ( $bare ) {
			return '<div dir="' . $dir . '" style="padding:28px 16px">' . $out . '</div>';
		}
		return self::outlook_open( self::W ) . '<table role="presentation" class="yl-w" width="' . self::W . '" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:' . self::W . 'px" dir="' . $dir . '"><tr><td class="yl-px" style="padding:24px ' . self::PAD . 'px 8px">' . $out . '</td></tr></table>' . self::outlook_close();
	}

	/**
	 * A row of the card with side padding.
	 *
	 * @param string $inner  Content.
	 * @param int    $top    Top padding (px).
	 * @param int    $bottom Bottom padding (px).
	 * @param string $align  left | center | right.
	 * @return string
	 */
	private static function row( $inner, $top = 12, $bottom = 12, $align = '' ) {
		return '<tr><td class="yl-px" style="padding:' . (int) $top . 'px ' . self::PAD . 'px ' . (int) $bottom . 'px' . ( '' !== $align ? ';text-align:' . $align : '' ) . '">' . $inner . '</td></tr>';
	}

	/**
	 * One block's rows.
	 *
	 * @param array $b   Block.
	 * @param array $ctx Context (brand, card, rtl, start, end, meta).
	 * @return string
	 */
	private static function block( array $b, array $ctx ) {
		$align = self::align( $b['align'] ?? 'start', $ctx['rtl'] );
		$f     = 'font-family:' . self::FONT . ';';
		switch ( $b['type'] ) {
			case 'logo':
				$logo = (string) $ctx['meta']['logo'];
				$site = (string) $ctx['meta']['site'];
				$h    = (int) $b['height'];
				$in   = '' !== $logo
					? '<img src="' . self::attr_url( $logo ) . '" alt="' . self::attr( $site ) . '" height="' . $h . '" style="display:inline-block;height:' . $h . 'px;width:auto;max-width:220px;border:0;outline:none">'
					: '<span style="' . $f . 'font-size:19px;line-height:24px;font-weight:700;color:' . self::INK . '">' . self::text( $site ) . '</span>';
				return '<tr><td class="yl-px" style="padding:26px ' . self::PAD . 'px 22px;text-align:' . $align . ';border-bottom:1px solid ' . self::LINE . '">' . $in . '</td></tr><tr><td style="height:8px;line-height:8px;font-size:0">&nbsp;</td></tr>';

			case 'hero':
				return self::hero( $b, $ctx );

			case 'heading':
				if ( '' === $b['text'] ) {
					return '';
				}
				$size = array(
					1 => array( 28, 36 ),
					2 => array( 22, 30 ),
					3 => array( 17, 25 ),
				);
				$lvl  = (int) $b['level'];
				$eye  = '' !== $b['eyebrow'] ? self::eyebrow( $b['eyebrow'], $ctx ) : '';
				return self::row( $eye . '<h' . $lvl . ( 1 === $lvl ? ' class="yl-h1"' : '' ) . ' style="margin:0;' . $f . 'font-size:' . $size[ $lvl ][0] . 'px;line-height:' . $size[ $lvl ][1] . 'px;font-weight:700;color:' . self::INK . ';letter-spacing:' . ( $ctx['rtl'] ? '0' : '-0.01em' ) . '">' . self::text( $b['text'] ) . '</h' . $lvl . '>', 1 === $lvl ? 20 : 16, 8, $align );

			case 'text':
				if ( '' === trim( $b['text'] ) ) {
					return '';
				}
				$sz = array(
					'small'  => array( 14, 22, self::MUTED ),
					'normal' => array( 16, 26, self::BODY ),
					'large'  => array( 18, 29, self::BODY ),
				);
				$s  = $sz[ $b['size'] ];
				return self::row( '<div style="' . $f . 'font-size:' . $s[0] . 'px;line-height:' . $s[1] . 'px;color:' . $s[2] . '">' . self::markup( $b['text'], $ctx['brand'] ) . '</div>', 8, 4, $align );

			case 'list':
				return self::items_list( $b, $ctx );

			case 'button':
				if ( '' === $b['label'] || '' === $b['url'] ) {
					return '';
				}
				$bg = '' !== $b['color'] ? $b['color'] : $ctx['brand'];
				return self::row( self::button( $b['label'], $b['url'], $bg, $b['style'], $b['full'], $align ), 16, 16, $align );

			case 'image':
				$src = $b['src'];
				if ( '' === $src ) {
					return '';
				}
				if ( $b['bleed'] ) {
					$img = '<img class="yl-img" src="' . self::attr_url( $src ) . '" alt="' . self::attr( $b['alt'] ) . '" width="' . ( self::W - 2 ) . '" style="display:block;width:100%;max-width:' . ( self::W - 2 ) . 'px;height:auto;border:0;outline:none">';
					$img = '' !== $b['url'] ? '<a href="' . self::attr_url( $b['url'] ) . '" style="text-decoration:none">' . $img . '</a>' : $img;
					return '<tr><td style="padding:8px 0;font-size:0;line-height:0">' . $img . '</td></tr>';
				}
				$w   = (int) round( self::IN * $b['width'] / 100 );
				$img = '<img class="yl-img" src="' . self::attr_url( $src ) . '" alt="' . self::attr( $b['alt'] ) . '" width="' . $w . '" style="display:inline-block;width:' . $b['width'] . '%;max-width:' . $w . 'px;height:auto;border:0;outline:none;border-radius:8px">';
				$img = '' !== $b['url'] ? '<a href="' . self::attr_url( $b['url'] ) . '" style="text-decoration:none">' . $img . '</a>' : $img;
				return self::row( $img, 12, 12, 'center' );

			case 'course':
				$c = self::card_data( array( 'id' => $b['id'] ) );
				if ( ! $c ) {
					return '';
				}
				return self::side( $c['src'], $c['title'], $c['text'], $c['url'], '' !== $b['button'] ? $b['button'] : (string) $ctx['meta']['view'], $c['meta'], $ctx, true );

			case 'article':
				if ( '' === $b['title'] ) {
					return '';
				}
				return self::side( $b['src'], $b['title'], $b['text'], $b['url'], $b['label'], $b['meta'], $ctx, false );

			case 'cards':
				return self::cards( $b, $ctx );

			case 'quote':
				return self::quote( $b, $ctx );

			case 'stats':
				return self::stats( $b, $ctx );

			case 'datetime':
				return self::datetime( $b, $ctx );

			case 'coupon':
				if ( '' === $b['code'] ) {
					return '';
				}
				$note = '' !== $b['note'] ? '<div style="' . $f . 'margin-top:8px;font-size:13px;line-height:20px;color:' . self::MUTED . '">' . self::text( $b['note'] ) . '</div>' : '';
				$in   = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate"><tr><td style="border:2px dashed ' . $ctx['brand'] . ';border-radius:10px;padding:18px 16px;text-align:center;background:' . self::SOFT . '"><div dir="ltr" style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,\'Courier New\',monospace;font-size:24px;line-height:30px;font-weight:700;letter-spacing:3px;color:' . self::INK . '">' . self::text( $b['code'] ) . '</div>' . $note . '</td></tr></table>';
				return self::row( $in, 14, 14 );

			case 'signature':
				return self::signature( $b, $ctx );

			case 'social':
				$links = array();
				foreach ( self::lines( $b['links'] ) as $l ) {
					list( $label, $url ) = array_pad( array_map( 'trim', explode( '|', $l, 2 ) ), 2, '' );
					$url                 = self::url( $url );
					if ( '' !== $label && '' !== $url ) {
						$links[] = '<a href="' . self::attr_url( $url ) . '" style="' . $f . 'font-size:13px;line-height:20px;font-weight:600;color:' . self::INK . ';text-decoration:none;display:inline-block;padding:7px 14px;border:1px solid ' . self::LINE . ';border-radius:999px;margin:4px">' . self::text( $label ) . '</a>';
					}
				}
				return $links ? self::row( implode( ' ', $links ), 8, 8, $align ) : '';

			case 'divider':
				return self::row( '<div style="height:1px;line-height:1px;font-size:0;background:' . self::LINE . '">&nbsp;</div>', 16, 16 );

			case 'spacer':
				return '<tr><td style="height:' . (int) $b['size'] . 'px;line-height:' . (int) $b['size'] . 'px;font-size:0" aria-hidden="true">&nbsp;</td></tr>';
		}
		return '';
	}

	/**
	 * A small heading above a title.
	 *
	 * @param string $text  Text.
	 * @param array  $ctx   Context.
	 * @param string $color Colour.
	 * @return string
	 */
	private static function eyebrow( $text, array $ctx, $color = '' ) {
		$ls = $ctx['rtl'] ? '0' : '1.5px';
		$tt = $ctx['rtl'] ? 'none' : 'uppercase';
		$fs = $ctx['rtl'] ? 13 : 12;
		return '<div style="font-family:' . self::FONT . ';font-size:' . $fs . 'px;line-height:18px;font-weight:700;letter-spacing:' . $ls . ';text-transform:' . $tt . ';color:' . ( '' !== $color ? $color : self::accent_ink( $ctx['brand'] ) ) . ';margin:0 0 10px">' . self::text( $text ) . '</div>';
	}

	/**
	 * A button every email app draws: a link styled as a button, and an
	 * Outlook (VML) version of it.
	 *
	 * @param string $label Text.
	 * @param string $url   Address.
	 * @param string $bg    Colour.
	 * @param string $style solid | outline.
	 * @param bool   $full  Full width on phones.
	 * @param string $align left | center | right.
	 * @return string
	 */
	public static function button( $label, $url, $bg, $style = 'solid', $full = false, $align = 'center' ) {
		$solid = 'outline' !== $style;
		$ink   = $solid ? self::ink( $bg ) : self::INK;
		$w     = max( 160, min( 480, (int) ( mb_strlen( $label ) * 9.5 ) + 64 ) );
		$href  = self::attr_url( $url );
		$vml   = '<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="' . $href . '" style="height:50px;v-text-anchor:middle;width:' . $w . 'px" arcsize="16%" ' . ( $solid ? 'stroke="f" fillcolor="' . $bg . '"' : 'strokecolor="' . self::INK . '" strokeweight="1.5px" fillcolor="#ffffff"' ) . '><w:anchorlock/><center style="color:' . $ink . ';font-family:Arial,sans-serif;font-size:16px;font-weight:bold">' . self::text( $label ) . '</center></v:roundrect><![endif]-->';
		$css   = 'display:inline-block;padding:15px 30px;font-family:' . self::FONT . ';font-size:16px;line-height:20px;font-weight:600;text-decoration:none;border-radius:8px;mso-hide:all;' . ( $solid ? 'background:' . $bg . ';color:' . $ink . ';border:1px solid ' . $bg : 'background:#ffffff;color:' . self::INK . ';border:1.5px solid ' . self::INK );
		$link  = '<!--[if !mso]><!--><a href="' . $href . '" style="' . $css . '">' . self::text( $label ) . '</a><!--<![endif]-->';
		return '<div class="' . ( $full ? 'yl-btn-full' : '' ) . '" style="text-align:' . $align . '">' . $vml . $link . '</div>';
	}

	/**
	 * The hero: an image with a title over it, above it or below it, or a coloured panel.
	 *
	 * @param array $b   Block.
	 * @param array $ctx Context.
	 * @return string
	 */
	private static function hero( array $b, array $ctx ) {
		$f     = 'font-family:' . self::FONT . ';';
		$src   = $b['src'];
		$title = function ( $color ) use ( $b, $ctx, $f ) {
			return '' !== $b['title'] ? '<h1 class="yl-hero-t" style="margin:0;' . $f . 'font-size:34px;line-height:42px;font-weight:800;letter-spacing:' . ( $ctx['rtl'] ? '0' : '-0.02em' ) . ';color:' . $color . '">' . self::text( $b['title'] ) . '</h1>' : '';
		};
		$text  = function ( $color ) use ( $b, $ctx, $f ) {
			return '' !== trim( $b['text'] ) ? '<div style="' . $f . 'margin-top:12px;font-size:17px;line-height:27px;color:' . $color . '">' . self::markup( $b['text'], $ctx['brand'] ) . '</div>' : '';
		};
		$has   = '' !== $b['label'] && '' !== $b['url'];
		if ( 'overlay' === $b['layout'] && '' !== $src ) {
			$u   = self::attr_url( $src );
			$eye = '' !== $b['eyebrow'] ? self::eyebrow( $b['eyebrow'], $ctx, '#ffffff' ) : '';
			$btn = $has ? '<div style="margin-top:20px">' . self::button( $b['label'], $b['url'], $ctx['brand'], 'solid', true, $ctx['start'] ) . '</div>' : '';
			$in  = '<div style="background:#18181b;background:rgba(24,24,27,0.78);border-radius:10px;padding:24px 26px;text-align:' . $ctx['start'] . '">' . $eye . $title( '#ffffff' ) . $text( '#e4e4e7' ) . $btn . '</div>';
			return '<tr><td style="padding:8px 0 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
				. '<td class="yl-hero-h" background="' . $u . '" bgcolor="#27272a" valign="bottom" height="360" style="height:360px;background-color:#27272a;background-image:url(\'' . $u . '\');background-size:cover;background-position:center;padding:0">'
				. '<!--[if gte mso 9]><v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:' . ( self::W - 2 ) . 'px;height:360px"><v:fill type="frame" src="' . $u . '" color="#27272a"/><v:textbox inset="0,0,0,0"><![endif]-->'
				. '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="bottom" class="yl-px" style="padding:24px">' . $in . '</td></tr></table>'
				. '<!--[if gte mso 9]></v:textbox></v:rect><![endif]-->'
				. '</td></tr></table></td></tr>';
		}
		if ( 'panel' === $b['layout'] || '' === $src ) {
			$ink = self::ink( $ctx['brand'] );
			$sub = '#ffffff' === $ink ? '#f4f4f5' : self::BODY;
			$eye = '' !== $b['eyebrow'] ? self::eyebrow( $b['eyebrow'], $ctx, $ink ) : '';
			$btn = $has ? '<div style="margin-top:24px">' . self::button( $b['label'], $b['url'], '#ffffff' === $ink ? '#ffffff' : self::INK, 'solid', true, $ctx['start'] ) . '</div>' : '';
			return '<tr><td style="padding:8px 16px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate"><tr><td bgcolor="' . $ctx['brand'] . '" class="yl-px" style="background:' . $ctx['brand'] . ';border-radius:10px;padding:40px 32px;text-align:' . $ctx['start'] . '">' . $eye . $title( $ink ) . $text( $sub ) . $btn . '</td></tr></table></td></tr>';
		}
		$btn = $has ? '<div style="margin-top:22px">' . self::button( $b['label'], $b['url'], $ctx['brand'], 'solid', true, $ctx['start'] ) . '</div>' : '';
		$img = '<tr><td style="padding:8px 0;font-size:0;line-height:0"><img class="yl-img" src="' . self::attr_url( $src ) . '" alt="' . self::attr( '' !== $b['alt'] ? $b['alt'] : $b['title'] ) . '" width="' . ( self::W - 2 ) . '" style="display:block;width:100%;max-width:' . ( self::W - 2 ) . 'px;height:auto;border:0;outline:none"></td></tr>';
		$eye = '' !== $b['eyebrow'] ? self::eyebrow( $b['eyebrow'], $ctx ) : '';
		$txt = self::row( $eye . $title( self::INK ) . $text( self::BODY ) . $btn, 'above' === $b['layout'] ? 20 : 26, 'above' === $b['layout'] ? 18 : 8, $ctx['start'] );
		return 'above' === $b['layout'] ? $txt . $img : $img . $txt;
	}

	/**
	 * A list: checks, numbers (steps) or bullets. "Title | detail" makes a two-line item.
	 *
	 * @param array $b   Block.
	 * @param array $ctx Context.
	 * @return string
	 */
	private static function items_list( array $b, array $ctx ) {
		$items = self::lines( $b['items'] );
		if ( ! $items ) {
			return '';
		}
		$f    = 'font-family:' . self::FONT . ';';
		$rows = '';
		$ink  = self::ink( $ctx['brand'] );
		foreach ( $items as $i => $item ) {
			list( $head, $detail ) = array_pad( array_map( 'trim', explode( '|', $item, 2 ) ), 2, '' );
			if ( 'number' === $b['style'] ) {
				$mark = '<div style="width:32px;height:32px;line-height:32px;border-radius:16px;background:' . $ctx['brand'] . ';color:' . $ink . ';' . $f . 'font-size:15px;font-weight:700;text-align:center">' . ( $i + 1 ) . '</div>';
			} elseif ( 'check' === $b['style'] ) {
				$mark = '<div style="width:22px;height:22px;line-height:22px;border-radius:11px;background:' . $ctx['brand'] . ';color:' . $ink . ';font-family:Arial,sans-serif;font-size:13px;font-weight:700;text-align:center">&#10003;</div>';
			} else {
				$mark = '<div style="width:7px;height:7px;line-height:7px;font-size:0;border-radius:4px;background:' . $ctx['brand'] . ';margin:9px 7px 0">&nbsp;</div>';
			}
			$body  = '<div style="' . $f . 'font-size:16px;line-height:25px;color:' . self::INK . ';font-weight:' . ( '' !== $detail ? '700' : '400' ) . '">' . self::inline( $head, $ctx['brand'] ) . '</div>';
			$body .= '' !== $detail ? '<div style="' . $f . 'margin-top:2px;font-size:15px;line-height:23px;color:' . self::MUTED . '">' . self::inline( $detail, $ctx['brand'] ) . '</div>' : '';
			$num   = 'number' === $b['style'];
			$pad   = $num ? 18 : 10;
			$rows .= '<tr><td width="' . ( $num ? 48 : 34 ) . '" valign="top" style="padding:' . ( $num ? 0 : 2 ) . 'px 0 ' . $pad . 'px">' . $mark . '</td><td valign="top" style="padding:' . ( $num ? 3 : 0 ) . 'px 0 ' . $pad . 'px;text-align:' . $ctx['start'] . '">' . $body . '</td></tr>';
		}
		return self::row( '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' . $rows . '</table>', 10, 4 );
	}

	/**
	 * Inline markup in one line (bold, italic, links).
	 *
	 * @param string $text  Text.
	 * @param string $brand Link colour.
	 * @return string
	 */
	private static function inline( $text, $brand ) {
		$h = self::markup( $text, $brand );
		return (string) preg_replace( '#^<p[^>]*>(.*)</p>$#s', '$1', $h );
	}

	/**
	 * Columns: cells side by side on wide screens, one under another on phones.
	 *
	 * @param string[] $cells Cell HTML.
	 * @param int      $gap   Space between (px).
	 * @param int      $total  Width of the row.
	 * @param int[]    $widths Width of each cell (default: equal).
	 * @return string
	 */
	private static function columns( array $cells, $gap = 16, $total = self::IN, array $widths = array() ) {
		$n   = max( 1, count( $cells ) );
		$eq  = (int) floor( ( $total - $gap * ( $n - 1 ) ) / $n );
		$out = '<!--[if mso]><table role="presentation" width="' . (int) $total . '" cellpadding="0" cellspacing="0" border="0"><tr><![endif]-->';
		foreach ( array_values( $cells ) as $i => $cell ) {
			$w    = isset( $widths[ $i ] ) ? (int) $widths[ $i ] : $eq;
			$out .= '<!--[if mso]><td width="' . $w . '" valign="top"' . ( $i ? ' style="padding-left:' . (int) $gap . 'px"' : '' ) . '><![endif]-->';
			$out .= '<div class="yl-col" style="display:inline-block;width:100%;max-width:' . $w . 'px;vertical-align:top;font-size:16px;line-height:normal;margin:0 0 ' . (int) $gap . 'px">' . $cell . '</div>';
			if ( $i < $n - 1 ) {
				$out .= '<!--[if !mso]><!--><div class="yl-gap" style="display:inline-block;width:' . (int) $gap . 'px;max-width:' . (int) $gap . 'px;font-size:0;line-height:0;height:1px">&nbsp;</div><!--<![endif]-->';
			}
			$out .= '<!--[if mso]></td><![endif]-->';
		}
		$out .= '<!--[if mso]></tr></table><![endif]-->';
		return '<div style="font-size:0;line-height:0;text-align:' . ( $widths ? 'start' : 'center' ) . '">' . $out . '</div>';
	}

	/**
	 * A picture beside a title, text and link (an article, or one course):
	 * side by side on wide screens, picture on top on phones.
	 *
	 * @param string $src    Picture.
	 * @param string $title  Title.
	 * @param string $text   Text (light markup).
	 * @param string $url    Link.
	 * @param string $label  Link text.
	 * @param string $meta   Small line above the title.
	 * @param array  $ctx    Context.
	 * @param bool   $button A button (else a text link).
	 * @return string
	 */
	private static function side( $src, $title, $text, $url, $label, $meta, array $ctx, $button ) {
		$f   = 'font-family:' . self::FONT . ';';
		$tw  = 200;
		$gap = 20;
		$txt = '<div style="' . $f . 'text-align:' . $ctx['start'] . ';padding:2px 0 4px">';
		if ( '' !== $meta ) {
			$txt .= '<div style="font-size:13px;line-height:18px;font-weight:700;color:' . self::accent_ink( $ctx['brand'] ) . ';margin-bottom:6px">' . self::text( $meta ) . '</div>';
		}
		$txt .= '<div style="font-size:19px;line-height:26px;font-weight:700;color:' . self::INK . '">' . ( '' !== $url ? '<a href="' . self::attr_url( $url ) . '" style="color:' . self::INK . ';text-decoration:none">' . self::text( $title ) . '</a>' : self::text( $title ) ) . '</div>';
		if ( '' !== trim( $text ) ) {
			$txt .= '<div style="margin-top:6px;font-size:15px;line-height:23px;color:' . self::MUTED . '">' . self::markup( $text, $ctx['brand'] ) . '</div>';
		}
		if ( '' !== $url && '' !== $label ) {
			$txt .= $button
				? '<div style="margin-top:16px">' . self::button( $label, $url, $ctx['brand'], 'solid', false, $ctx['start'] ) . '</div>'
				: '<div style="margin-top:10px"><a href="' . self::attr_url( $url ) . '" style="font-size:14px;line-height:20px;font-weight:700;color:' . self::INK . ';text-decoration:underline;text-decoration-color:' . $ctx['brand'] . '">' . self::text( $label ) . '</a></div>';
		}
		$txt .= '</div>';
		if ( '' === $src ) {
			return self::row( $txt, 12, 12 );
		}
		$img   = '<img class="yl-img" src="' . self::attr_url( $src ) . '" alt="' . self::attr( $title ) . '" width="' . $tw . '" style="display:block;width:100%;max-width:' . $tw . 'px;height:auto;border:0;border-radius:8px">';
		$img   = '' !== $url ? '<a href="' . self::attr_url( $url ) . '" style="text-decoration:none">' . $img . '</a>' : $img;
		$cells = array( $img, $txt );
		return self::row( self::columns( $cells, $gap, self::IN, array( $tw, self::IN - $tw - $gap ) ), 14, 0 );
	}

	/**
	 * A course card.
	 *
	 * @param array  $c      Card data { title, text, src, url, meta }.
	 * @param array  $ctx    Context.
	 * @param string $label  Button or link text.
	 * @param int    $w      Card width.
	 * @param bool   $button A button (else a text link).
	 * @return string
	 */
	private static function card( array $c, array $ctx, $label, $w, $button ) {
		$f   = 'font-family:' . self::FONT . ';';
		$out = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ' . self::LINE . ';border-radius:10px;border-collapse:separate;background:#ffffff;text-align:' . $ctx['start'] . '">';
		if ( '' !== $c['src'] ) {
			$img  = '<img class="yl-img" src="' . self::attr_url( $c['src'] ) . '" alt="' . self::attr( $c['title'] ) . '" width="' . ( $w - 2 ) . '" style="display:block;width:100%;max-width:' . ( $w - 2 ) . 'px;height:auto;border:0;border-radius:9px 9px 0 0">';
			$out .= '<tr><td style="padding:0;font-size:0;line-height:0">' . ( '' !== $c['url'] ? '<a href="' . self::attr_url( $c['url'] ) . '">' . $img . '</a>' : $img ) . '</td></tr>';
		}
		$out .= '<tr><td style="padding:16px 18px 18px;' . $f . '">';
		if ( '' !== $c['meta'] ) {
			$out .= '<div style="font-size:13px;line-height:18px;font-weight:700;color:' . self::accent_ink( $ctx['brand'] ) . ';margin-bottom:6px">' . self::text( $c['meta'] ) . '</div>';
		}
		$out .= '<div style="font-size:17px;line-height:24px;font-weight:700;color:' . self::INK . '">' . self::text( $c['title'] ) . '</div>';
		if ( '' !== $c['text'] ) {
			$t    = $w < 200 && mb_strlen( $c['text'] ) > 64 ? rtrim( mb_substr( $c['text'], 0, 62 ) ) . '…' : $c['text'];
			$out .= '<div style="margin-top:6px;font-size:14px;line-height:21px;color:' . self::MUTED . '">' . self::text( $t ) . '</div>';
		}
		if ( '' !== $c['url'] && '' !== $label ) {
			if ( $button ) {
				$out .= '<div style="margin-top:16px">' . self::button( $label, $c['url'], $ctx['brand'], 'solid', false, $ctx['start'] ) . '</div>';
			} else {
				$out .= '<div style="margin-top:12px"><a href="' . self::attr_url( $c['url'] ) . '" style="font-size:14px;line-height:20px;font-weight:700;color:' . self::INK . ';text-decoration:underline">' . self::text( $label ) . '</a></div>';
			}
		}
		$out .= '</td></tr></table>';
		return $out;
	}

	/**
	 * One to three course cards side by side.
	 *
	 * @param array $b   Block.
	 * @param array $ctx Context.
	 * @return string
	 */
	private static function cards( array $b, array $ctx ) {
		$cards = array_values( array_filter( array_map( array( __CLASS__, 'card_data' ), $b['cards'] ) ) );
		if ( ! $cards ) {
			return '';
		}
		$n     = count( $cards );
		$w     = (int) floor( ( self::IN - 16 * ( $n - 1 ) ) / $n );
		$label = '' !== $b['button'] ? $b['button'] : (string) $ctx['meta']['view'];
		if ( 1 === $n ) {
			return self::row( self::card( $cards[0], $ctx, $label, self::IN, true ), 12, 12 );
		}
		$cells = array();
		foreach ( $cards as $c ) {
			$cells[] = self::card( $c, $ctx, $label, $w, false );
		}
		return self::row( self::columns( $cells, 16 ), 12, 0 );
	}

	/** @var callable|null Finds a course's details (tests replace it). */
	public static $course_data = null;

	/**
	 * A card's data: what the card says, with a course's details for the empty fields.
	 *
	 * @param array $k Card { id, title, text, src, url, meta }.
	 * @return array|null
	 */
	public static function card_data( array $k ) {
		$k = $k + array(
			'id'    => 0,
			'title' => '',
			'text'  => '',
			'src'   => '',
			'url'   => '',
			'meta'  => '',
		);
		if ( $k['id'] ) {
			$find = self::$course_data ? self::$course_data : array( __CLASS__, 'course_data' );
			$c    = call_user_func( $find, (int) $k['id'] );
			if ( $c ) {
				foreach ( array(
					'title' => 'title',
					'text'  => 'excerpt',
					'src'   => 'image',
					'url'   => 'url',
					'meta'  => 'price',
				) as $to => $from ) {
					if ( '' === $k[ $to ] ) {
						$k[ $to ] = (string) $c[ $from ];
					}
				}
			}
		}
		return '' !== $k['title'] ? $k : null;
	}

	/**
	 * A course's details from WordPress.
	 *
	 * @param int $id Course.
	 * @return array|null { title, excerpt, image, url, price }
	 */
	public static function course_data( $id ) {
		$post = get_post( (int) $id );
		if ( ! $post || 'yl_course' !== $post->post_type || 'publish' !== $post->post_status ) {
			return null;
		}
		$excerpt = trim( wp_strip_all_tags( has_excerpt( $post ) ? $post->post_excerpt : strip_shortcodes( $post->post_content ) ) );
		$excerpt = (string) preg_replace( '/\s+/u', ' ', $excerpt );
		$excerpt = mb_strlen( $excerpt ) > 110 ? rtrim( mb_substr( $excerpt, 0, 108 ) ) . '…' : $excerpt;
		$price   = '';
		$pid     = class_exists( '\\YallaLMS\\Payments\\WooCommerce' ) ? \YallaLMS\Payments\WooCommerce::product_of( $post->ID ) : 0;
		if ( $pid ) {
			$product = wc_get_product( $pid );
			$price   = $product ? trim( html_entity_decode( wp_strip_all_tags( (string) $product->get_price_html() ), ENT_QUOTES, 'UTF-8' ) ) : '';
		} elseif ( \YallaLMS\Courses\Course::is_free( $post->ID ) ) {
			$price = __( 'Free', 'yalla-lms' );
		}
		return array(
			'title'   => wp_strip_all_tags( get_the_title( $post ) ),
			'excerpt' => $excerpt,
			'image'   => (string) get_the_post_thumbnail_url( $post, 'medium_large' ),
			'url'     => (string) get_permalink( $post ),
			'price'   => $price,
		);
	}

	/**
	 * A quote from a student, with a rating.
	 *
	 * @param array $b   Block.
	 * @param array $ctx Context.
	 * @return string
	 */
	private static function quote( array $b, array $ctx ) {
		if ( '' === trim( $b['text'] ) ) {
			return '';
		}
		$f     = 'font-family:' . self::FONT . ';';
		$stars = $b['rating'] ? '<div style="font-family:Arial,sans-serif;font-size:18px;line-height:20px;letter-spacing:2px;color:#d4a017;margin-bottom:16px" aria-label="' . (int) $b['rating'] . '/5">' . str_repeat( '&#9733;', $b['rating'] ) . '<span style="color:' . self::LINE . '">' . str_repeat( '&#9733;', 5 - $b['rating'] ) . '</span></div>' : '';
		$who   = '';
		if ( '' !== $b['name'] ) {
			$photo = '' !== $b['src'] ? '<td width="58" valign="middle" style="padding:0"><img src="' . self::attr_url( $b['src'] ) . '" alt="" width="46" height="46" style="display:block;width:46px;height:46px;border-radius:23px;border:0"></td>' : '';
			$who   = '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px"><tr>' . $photo . '<td valign="middle" style="' . $f . 'text-align:' . $ctx['start'] . '"><div style="font-size:15px;line-height:21px;font-weight:700;color:' . self::INK . '">' . self::text( $b['name'] ) . '</div>' . ( '' !== $b['role'] ? '<div style="font-size:13px;line-height:19px;color:' . self::MUTED . '">' . self::text( $b['role'] ) . '</div>' : '' ) . '</td></tr></table>';
		}
		$in = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate"><tr><td style="background:' . self::SOFT . ';border-radius:10px;padding:28px 30px 26px;text-align:' . $ctx['start'] . ';border-' . $ctx['start'] . ':3px solid ' . $ctx['brand'] . '">' . $stars . '<div style="' . $f . 'font-size:19px;line-height:30px;color:' . self::INK . '">' . self::inline( $b['text'], $ctx['brand'] ) . '</div>' . $who . '</td></tr></table>';
		return self::row( $in, 14, 14 );
	}

	/**
	 * Big numbers with labels ("value | label" per line), one to three.
	 *
	 * @param array $b   Block.
	 * @param array $ctx Context.
	 * @return string
	 */
	private static function stats( array $b, array $ctx ) {
		$items = array_slice( self::lines( $b['items'] ), 0, 3 );
		if ( ! $items ) {
			return '';
		}
		$f     = 'font-family:' . self::FONT . ';';
		$one   = 1 === count( $items );
		$bg    = 'brand' === $b['tone'] ? $ctx['brand'] : ( 'soft' === $b['tone'] ? self::SOFT : '#ffffff' );
		$ink   = 'brand' === $b['tone'] ? self::ink( $ctx['brand'] ) : self::INK;
		$fig   = 'brand' === $b['tone'] ? $ink : self::accent_ink( $ctx['brand'] );
		$sub   = 'brand' === $b['tone'] ? $ink : self::MUTED;
		$cells = array();
		foreach ( $items as $item ) {
			list( $value, $label ) = array_pad( array_map( 'trim', explode( '|', $item, 2 ) ), 2, '' );
			$size                  = $one ? 64 : 34;
			$cells[]               = '<div style="text-align:center;padding:4px 0 12px"><div class="' . ( $one ? 'yl-fig' : 'yl-stat' ) . '" dir="ltr" style="' . $f . 'font-size:' . $size . 'px;line-height:' . ( $size + 6 ) . 'px;font-weight:800;letter-spacing:' . ( $one ? '-2px' : '-0.5px' ) . ';color:' . $fig . '">' . self::text( $value ) . '</div>' . ( '' !== $label ? '<div style="' . $f . 'margin-top:4px;font-size:14px;line-height:20px;color:' . $sub . '">' . self::text( $label ) . '</div>' : '' ) . '</div>';
		}
		if ( $one ) {
			$inner = $cells[0];
		} else {
			$tds = '';
			foreach ( $cells as $cell ) {
				$tds .= '<td width="' . (int) floor( 100 / count( $cells ) ) . '%" valign="top" style="padding:0 4px">' . $cell . '</td>';
			}
			$inner = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' . $tds . '</tr></table>';
		}
		return self::row( '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate"><tr><td bgcolor="' . $bg . '" style="background:' . $bg . ';border-radius:10px;padding:' . ( $one ? '26px 24px 14px' : '22px 24px 8px' ) . ';color:' . $ink . '">' . $inner . '</td></tr></table>', 14, 14 );
	}

	/**
	 * A date tile (day, month) with the date line, time and place.
	 *
	 * @param array $b   Block.
	 * @param array $ctx Context.
	 * @return string
	 */
	private static function datetime( array $b, array $ctx ) {
		if ( '' === $b['day'] && '' === $b['title'] ) {
			return '';
		}
		$f    = 'font-family:' . self::FONT . ';';
		$ink  = self::ink( $ctx['brand'] );
		$tile = '<table role="presentation" width="76" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;border:1px solid ' . self::LINE . ';border-radius:10px;background:#ffffff"><tr><td bgcolor="' . $ctx['brand'] . '" style="background:' . $ctx['brand'] . ';border-radius:9px 9px 0 0;padding:5px 0;text-align:center;' . $f . 'font-size:12px;line-height:16px;font-weight:700;color:' . $ink . '">' . self::text( $b['month'] ) . '</td></tr><tr><td dir="ltr" style="padding:8px 0 10px;text-align:center;' . $f . 'font-size:30px;line-height:34px;font-weight:800;color:' . self::INK . '">' . self::text( $b['day'] ) . '</td></tr></table>';
		$info = '<div style="' . $f . 'font-size:18px;line-height:25px;font-weight:700;color:' . self::INK . '">' . self::text( $b['title'] ) . '</div>';
		if ( '' !== $b['time'] ) {
			$info .= '<div style="' . $f . 'margin-top:6px;font-size:15px;line-height:22px;color:' . self::BODY . '">' . self::text( $b['time'] ) . '</div>';
		}
		if ( '' !== $b['place'] ) {
			$info .= '<div style="' . $f . 'margin-top:2px;font-size:14px;line-height:21px;color:' . self::MUTED . '">' . self::text( $b['place'] ) . '</div>';
		}
		$in = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate"><tr><td style="background:' . self::SOFT . ';border-radius:10px;padding:20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="96" valign="top">' . $tile . '</td><td valign="middle" style="text-align:' . $ctx['start'] . '">' . $info . '</td></tr></table></td></tr></table>';
		return self::row( $in, 14, 14 );
	}

	/**
	 * A signature: the sign-off, a name and a role, with an optional photo.
	 *
	 * @param array $b   Block.
	 * @param array $ctx Context.
	 * @return string
	 */
	private static function signature( array $b, array $ctx ) {
		if ( '' === $b['name'] ) {
			return '';
		}
		$f     = 'font-family:' . self::FONT . ';';
		$photo = '' !== $b['src'] ? '<td width="70" valign="middle"><img src="' . self::attr_url( $b['src'] ) . '" alt="" width="56" height="56" style="display:block;width:56px;height:56px;border-radius:28px;border:0"></td>' : '';
		$sign  = '' !== $b['sign'] ? '<div style="' . $f . 'font-size:16px;line-height:25px;color:' . self::BODY . ';margin-bottom:14px">' . self::text( $b['sign'] ) . '</div>' : '';
		$name  = $ctx['rtl'] ? $f . 'font-weight:700;font-size:20px;line-height:28px' : "font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:22px;line-height:28px";
		$who   = '<td valign="middle" style="' . $f . 'text-align:' . $ctx['start'] . '"><div style="' . $name . ';color:' . self::INK . '">' . self::text( $b['name'] ) . '</div>' . ( '' !== $b['role'] ? '<div style="font-size:13px;line-height:19px;color:' . self::MUTED . ';margin-top:2px">' . self::text( $b['role'] ) . '</div>' : '' ) . '</td>';
		return self::row( $sign . '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>' . $photo . $who . '</tr></table>', 12, 12, $ctx['start'] );
	}

	/**
	 * Light markup to HTML: **bold**, *italic*, [text](address), a blank line
	 * between paragraphs and a line break inside one. Everything else is text.
	 *
	 * @param string $text  Text.
	 * @param string $brand Link underline colour.
	 * @return string
	 */
	public static function markup( $text, $brand = '#0b8a5a' ) {
		$text  = str_replace( array( "\r\n", "\r" ), "\n", trim( (string) $text ) );
		$paras = preg_split( '/\n\s*\n/', $text );
		$out   = array();
		foreach ( $paras as $p ) {
			$p = trim( $p );
			if ( '' === $p ) {
				continue;
			}
			$h = self::text( $p );
			// Links first, so their text can still be bold.
			$h     = preg_replace_callback(
				'/\[([^\]\n]{1,200})\]\(([^)\s]{1,800})\)/u',
				function ( $m ) use ( $brand ) {
					$url = self::url( html_entity_decode( $m[2], ENT_QUOTES, 'UTF-8' ) );
					if ( '' === $url ) {
						return $m[1];
					}
					return '<a href="' . self::attr_url( $url ) . '" style="color:' . self::INK . ';text-decoration:underline;text-decoration-color:' . $brand . '">' . $m[1] . '</a>';
				},
				$h
			);
			$h     = preg_replace( '/\*\*(?=\S)(.+?)(?<=\S)\*\*/u', '<strong>$1</strong>', $h );
			$h     = preg_replace( '/(?<![*\w])\*(?=\S)([^*\n]+?)(?<=\S)\*(?![*\w])/u', '<em>$1</em>', $h );
			$h     = str_replace( "\n", '<br>', $h );
			$out[] = $h;
		}
		$html = '';
		$last = count( $out ) - 1;
		foreach ( $out as $i => $h ) {
			$html .= '<p style="margin:0' . ( $i < $last ? ' 0 16px' : '' ) . '">' . $h . '</p>';
		}
		return $html;
	}

	/* ------------------------------------------------------------ HTML mode */

	/**
	 * A pasted HTML email made ready: active content removed, the preheader
	 * after <body>, and the footer (with the unsubscribe link) before </body>
	 * unless the code already places {unsubscribe_url}.
	 *
	 * @param string $html HTML.
	 * @param array  $meta Meta (see render()).
	 * @return string
	 */
	public static function from_html( $html, array $meta = array() ) {
		$meta = $meta + self::meta_defaults();
		$html = self::strip_active( (string) $html );
		$pre  = self::preheader( $meta['preheader'] );
		if ( '' !== $pre && false === strpos( $html, $pre ) ) {
			$html = preg_match( '/<body\b[^>]*>/i', $html ) ? preg_replace( '/(<body\b[^>]*>)/i', '$1' . str_replace( '$', '\\$', $pre ), $html, 1 ) : $pre . $html;
		}
		if ( false === strpos( $html, '{unsubscribe_url}' ) ) {
			$foot = self::footer_html( $meta, ! empty( $meta['rtl'] ), true );
			$html = false !== stripos( $html, '</body>' ) ? preg_replace( '/<\/body>/i', str_replace( '$', '\\$', $foot ) . '</body>', $html, 1 ) : $html . $foot;
		}
		if ( false === stripos( $html, '<html' ) ) {
			$dir  = ! empty( $meta['rtl'] ) ? 'rtl' : 'ltr';
			$html = '<!doctype html><html lang="' . self::attr( $meta['lang'] ) . '" dir="' . $dir . '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . self::text( $meta['subject'] ) . '</title></head><body style="margin:0;padding:0">' . $html . '</body></html>';
		}
		return (string) $html;
	}

	/**
	 * Lays generated HTML out one row per line, so it is easier to edit in HTML mode.
	 *
	 * @param string $html HTML.
	 * @return string
	 */
	public static function pretty( $html ) {
		$html = (string) preg_replace( '#(</(?:tr|table|div|p|h[1-6]|head|style|title)>|<tr>|<head>|<body[^>]*>|<![^>]*-->|<!--<!\[endif\]-->)#i', "$1\n", (string) $html );
		return (string) preg_replace( "/\n{2,}/", "\n", $html );
	}

	/**
	 * Removes what could run: scripts, frames, objects, forms, event
	 * attributes and javascript: addresses. Email apps drop them anyway; the
	 * preview must not run them either.
	 *
	 * @param string $html HTML.
	 * @return string
	 */
	public static function strip_active( $html ) {
		$html = (string) $html;
		// Repeat until nothing changes: "<scr<script>ipt>" must not rebuild a tag after one pass.
		for ( $i = 0; $i < 10; $i++ ) {
			$before = $html;
			$html   = (string) preg_replace( '#<(script|iframe|object|embed|applet|form|frameset|frame|noembed|template|svg|math)\b[^>]*>.*?</\1\s*>#is', '', $html );
			$html   = (string) preg_replace( '#</?(script|iframe|object|embed|applet|form|frameset|frame|noembed|template|svg|math|base|input|button|textarea|select|link)\b[^>]*/?>#i', '', $html );
			$html   = (string) preg_replace( '#<meta\b[^>]*http-equiv\s*=\s*["\']?refresh[^>]*>#i', '', $html );
			// Event handlers after a space, a slash or a quote ("<img/onerror=…>", "<a x=""onclick=…>").
			$html = (string) preg_replace( '#([\s/"\'])on[a-z]+\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)#i', '$1', $html );
			$html = (string) preg_replace( '#\b(href|src|action|background|poster|xlink:href|formaction)\s*=\s*(["\']?)\s*(javascript|vbscript|data:text/html)[^"\'>\s]*\2#i', '$1="#"', $html );
			if ( $html === $before ) {
				break;
			}
		}
		return $html;
	}

	/** @return array The tags and attributes an HTML email may keep (for people without unfiltered HTML). */
	public static function allowed_html() {
		$common = array(
			'style' => true,
			'class' => true,
			'id'    => true,
			'dir'   => true,
			'lang'  => true,
			'align' => true,
			'title' => true,
			'role'  => true,
			'width' => true,
		);
		$cell   = $common + array(
			'height'     => true,
			'valign'     => true,
			'bgcolor'    => true,
			'background' => true,
			'colspan'    => true,
			'rowspan'    => true,
			'nowrap'     => true,
		);
		$tags   = array( 'div', 'span', 'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'b', 'em', 'i', 'u', 's', 'small', 'sup', 'sub', 'blockquote', 'ul', 'ol', 'li', 'center', 'pre', 'code', 'thead', 'tbody', 'tfoot', 'html', 'head', 'title' );
		$out    = array();
		foreach ( $tags as $t ) {
			$out[ $t ] = $common;
		}
		$out['body']  = $common + array( 'bgcolor' => true );
		$out['table'] = $common + array(
			'height'      => true,
			'border'      => true,
			'cellpadding' => true,
			'cellspacing' => true,
			'bgcolor'     => true,
			'background'  => true,
		);
		$out['tr']    = $cell;
		$out['td']    = $cell;
		$out['th']    = $cell;
		$out['a']     = $common + array(
			'href'   => true,
			'target' => true,
			'rel'    => true,
			'name'   => true,
		);
		$out['img']   = $common + array(
			'src'    => true,
			'alt'    => true,
			'height' => true,
			'border' => true,
		);
		$out['font']  = $common + array(
			'color' => true,
			'face'  => true,
			'size'  => true,
		);
		$out['meta']  = array(
			'charset' => true,
			'name'    => true,
			'content' => true,
		);
		return $out;
	}

	/* ------------------------------------------------------------- personal */

	/**
	 * Fills the merge tags.
	 *
	 * @param string $text  Text with {tags}.
	 * @param array  $vars  Tag => raw value.
	 * @param bool   $plain Plain text (the subject) instead of HTML.
	 * @return string
	 */
	public static function merge( $text, array $vars, $plain = false ) {
		$map = array();
		foreach ( self::TAGS as $tag ) {
			$v = isset( $vars[ $tag ] ) ? (string) $vars[ $tag ] : '';
			if ( $plain ) {
				$map[ '{' . $tag . '}' ] = $v;
			} else {
				$map[ '{' . $tag . '}' ] = in_array( $tag, self::URL_TAGS, true ) ? self::attr_url( $v ) : self::text( $v );
			}
		}
		return strtr( (string) $text, $map );
	}

	/**
	 * Web addresses linked in an email (decoded), each once.
	 *
	 * @param string $html HTML.
	 * @return string[]
	 */
	public static function links( $html ) {
		$out = array();
		if ( preg_match_all( '/<a\b[^>]*?\shref\s*=\s*(["\'])(.*?)\1/is', (string) $html, $m ) ) {
			foreach ( $m[2] as $href ) {
				$href = trim( html_entity_decode( $href, ENT_QUOTES, 'UTF-8' ) );
				if ( preg_match( '#^https?://#i', $href ) ) {
					$out[ $href ] = true;
				}
			}
		}
		return array_keys( $out );
	}

	/**
	 * Sends every web link through $wrap (click tracking), except those $skip names.
	 *
	 * @param string   $html HTML.
	 * @param callable $wrap Address => tracked address.
	 * @param string[] $skip Addresses left as they are (the unsubscribe link).
	 * @return string
	 */
	public static function track_links( $html, callable $wrap, array $skip = array() ) {
		return (string) preg_replace_callback(
			'/(<a\b[^>]*?\shref\s*=\s*)(["\'])(.*?)\2/is',
			function ( $m ) use ( $wrap, $skip ) {
				$href = trim( html_entity_decode( $m[3], ENT_QUOTES, 'UTF-8' ) );
				if ( ! preg_match( '#^https?://#i', $href ) || in_array( $href, $skip, true ) ) {
					return $m[0];
				}
				return $m[1] . $m[2] . self::attr_url( (string) call_user_func( $wrap, $href ) ) . $m[2];
			},
			(string) $html
		);
	}

	/* --------------------------------------------------------------- helpers */

	/**
	 * Non-empty lines of a text.
	 *
	 * @param string $text Text.
	 * @return string[]
	 */
	private static function lines( $text ) {
		return array_values( array_filter( array_map( 'trim', explode( "\n", str_replace( "\r", '', (string) $text ) ) ), 'strlen' ) );
	}

	/**
	 * Text for HTML.
	 *
	 * @param string $s Text.
	 * @return string
	 */
	public static function text( $s ) {
		return htmlspecialchars( (string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8', false );
	}

	/**
	 * Text for an attribute.
	 *
	 * @param string $s Text.
	 * @return string
	 */
	private static function attr( $s ) {
		return htmlspecialchars( (string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8' );
	}

	/**
	 * An address for an attribute: http, https, mailto and tel, or a {tag}.
	 *
	 * @param string $url Address.
	 * @return string
	 */
	private static function attr_url( $url ) {
		$url = self::url( $url );
		return '' === $url ? '#' : htmlspecialchars( $url, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8' );
	}

	/**
	 * A clean address, or '' when it is not one an email may link to.
	 *
	 * @param mixed $url Address.
	 * @return string
	 */
	public static function url( $url ) {
		$url = is_scalar( $url ) ? trim( (string) $url ) : '';
		if ( '' === $url ) {
			return '';
		}
		if ( preg_match( '/^\{(' . implode( '|', self::URL_TAGS ) . ')\}$/', $url ) ) {
			return $url;
		}
		$url = (string) preg_replace( '/[\x00-\x20\x7f"<>\\\\^`{|}]/u', '', $url );
		if ( ! preg_match( '#^(https?://[^/\s]+|mailto:[^\s]+|tel:[+0-9() -]+)#i', $url ) ) {
			return '';
		}
		return $url;
	}

	/**
	 * One line of text.
	 *
	 * @param mixed $s Text.
	 * @return string
	 */
	private static function line( $s ) {
		$s = is_scalar( $s ) ? (string) $s : '';
		$s = trim( (string) preg_replace( '/[\x00-\x1f\x7f]+/u', ' ', self::utf8( $s ) ) );
		return mb_substr( $s, 0, 300 );
	}

	/**
	 * Paragraph text (line breaks kept).
	 *
	 * @param mixed $s Text.
	 * @return string
	 */
	private static function para( $s ) {
		$s = is_scalar( $s ) ? (string) $s : '';
		$s = str_replace( array( "\r\n", "\r" ), "\n", self::utf8( $s ) );
		$s = (string) preg_replace( '/[\x00-\x08\x0b-\x1f\x7f]+/u', '', $s );
		return mb_substr( trim( $s ), 0, 5000 );
	}

	/**
	 * Valid UTF-8 (WordPress's check when it is loaded).
	 *
	 * @param string $s Text.
	 * @return string
	 */
	private static function utf8( $s ) {
		if ( function_exists( 'wp_check_invalid_utf8' ) ) {
			return wp_check_invalid_utf8( (string) $s, true );
		}
		return (string) mb_convert_encoding( (string) $s, 'UTF-8', 'UTF-8' );
	}

	/**
	 * A #rrggbb colour or ''.
	 *
	 * @param mixed $c Colour.
	 * @return string
	 */
	private static function hex( $c ) {
		$c = is_scalar( $c ) ? trim( (string) $c ) : '';
		if ( ! preg_match( '/^#([0-9a-f]{3}){1,2}$/i', $c ) ) {
			return '';
		}
		$c = strtolower( $c );
		return 4 === strlen( $c ) ? '#' . $c[1] . $c[1] . $c[2] . $c[2] . $c[3] . $c[3] : $c;
	}

	/**
	 * How light a colour is, 0–1.
	 *
	 * @param string $hex Colour.
	 * @return float
	 */
	private static function luma( $hex ) {
		$h = ltrim( (string) $hex, '#' );
		if ( 3 === strlen( $h ) ) {
			$h = $h[0] . $h[0] . $h[1] . $h[1] . $h[2] . $h[2];
		}
		if ( 6 !== strlen( $h ) || ! ctype_xdigit( $h ) ) {
			return 0.0;
		}
		return ( 0.299 * hexdec( substr( $h, 0, 2 ) ) + 0.587 * hexdec( substr( $h, 2, 2 ) ) + 0.114 * hexdec( substr( $h, 4, 2 ) ) ) / 255;
	}

	/**
	 * Text colour that reads on a background.
	 *
	 * @param string $hex Background.
	 * @return string
	 */
	public static function ink( $hex ) {
		return self::luma( $hex ) > 0.6 ? self::INK : '#ffffff';
	}

	/**
	 * The brand colour as text on white: a light brand colour is darkened so it stays readable.
	 *
	 * @param string $hex Brand colour.
	 * @return string
	 */
	public static function accent_ink( $hex ) {
		$l = self::luma( $hex );
		if ( $l <= 0.55 ) {
			return $hex;
		}
		$h = ltrim( (string) $hex, '#' );
		$k = 0.55 / $l * 0.85;
		$o = '#';
		for ( $i = 0; $i < 3; $i++ ) {
			$o .= str_pad( dechex( (int) round( hexdec( substr( $h, $i * 2, 2 ) ) * $k ) ), 2, '0', STR_PAD_LEFT );
		}
		return $o;
	}

	/**
	 * A block's alignment as left/center/right.
	 *
	 * @param string $a   start | center | end.
	 * @param bool   $rtl Right to left.
	 * @return string
	 */
	private static function align( $a, $rtl ) {
		if ( 'center' === $a ) {
			return 'center';
		}
		$end = 'end' === $a;
		return ( $end xor $rtl ) ? 'right' : 'left';
	}
}
