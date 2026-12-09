<?php
/**
 * A Yallapp Studio project's sign-in screen and account menu.
 *
 * @package Yallapp
 */

namespace Yallapp\Pages;

defined( 'ABSPATH' ) || exit;

/**
 * 121 The sign-in screen's look and the account menu the owner designed in Yallapp Studio
 * (`LicenseStatus.screens`), served to the app as `Config.screens`. Only the known fields
 * with well-formed values are kept: the platform checked them, and the plugin keeps what it
 * stores and serves within the shape the app reads. Pure.
 */
class Studio_Screens {

	const SIGN_IN_STYLES = array( 'classic', 'photo', 'card', 'minimal', 'premium', 'band' );
	const HEADERS        = array( 'plain', 'card', 'cover', 'tiles', 'night', 'academy', 'ledger' );
	const LOOKS          = array(
		'catalog'       => 'explore',
		'my_courses'    => 'premium',
		'lesson'        => 'premium',
		'code'          => 'premium',
		'cart'          => 'premium',
		// 258 C The notifications under New and Earlier.
		'notifications' => 'grouped',
	);
	// 130.21 The system screens' premium looks and the screens they apply to.
	const SYSTEM_LOOKS = array( 'large', 'glass', 'photo', 'brand', 'petal', 'band' );
	// 131.25 The store's checkout looks.
	const CHECKOUT_LOOKS = array( 'gift' );
	const SYSTEM_SCREENS = array( 'account', 'settings', 'notifications', 'language', 'edit_profile', 'help', 'lists', 'sign_in', 'code', 'states' );
	const LAUNCH_LOOKS   = array( 'signature', 'cinema', 'aurora', 'editorial', 'monogram', 'crest' );
	// 130.52 Studio's course screens: the looks, and each screen's options the app knows.
	const COURSE_LOOKS   = array( 'cinema', 'ring', 'index', 'on_air' );
	const COURSE_OPTIONS = array(
		'card'       => array(
			'layout' => array( 'poster', 'ticket', 'glass', 'row' ),
			'ratio'  => array( 'wide', 'tall', 'square' ),
		),
		'page'       => array(
			'hero' => array( 'cinema', 'framed', 'split', 'sheet' ),
			'bar'  => array( 'glass', 'solid', 'floating' ),
			'text' => array( 'muted' ),
		),
		'lesson'     => array(
			'player'   => array( 'cinema', 'framed' ),
			'progress' => array( 'bar', 'segments', 'ring' ),
			'layout'   => array( 'ledger' ),
			// 258 C The picture with a large play button until it plays.
			'start'    => array( 'poster' ),
		),
		'my_courses' => array(
			'layout'   => array( 'grid', 'list' ),
			'progress' => array( 'rings', 'bars' ),
		),
	);
	const COURSE_PARTS   = array(
		'card'       => array( 'teacher', 'rating', 'lessons', 'price', 'progress' ),
		'page'       => array( 'teacher', 'learn', 'curriculum', 'reviews', 'about' ),
		'lesson'     => array( 'progress', 'notes', 'resources', 'up_next' ),
		'my_courses' => array( 'continue', 'completed', 'week' ),
	);
	const LAUNCH_LOADERS = array(
		'signature' => 'bar',
		'cinema'    => 'bar',
		'aurora'    => 'dots',
		'editorial' => 'steps',
		'monogram'  => 'ring',
		'crest'     => 'bar',
	);
	const ITEMS          = array( 'orders', 'points', 'certificates', 'memberships', 'quiz_results', 'live_classes', 'learning_paths', 'achievements', 'wishlist', 'downloads', 'my_courses', 'restaurant', 'teachers', 'teacher', 'teach', 'shipments', 'food_orders', 'rides', 'chat', 'notifications', 'edit_profile', 'password', 'devices', 'language', 'appearance', 'settings', 'help', 'privacy', 'terms', 'link' );
	// 258 C The alerts Settings' cards show.
	const ALERTS = array( 'new_lessons', 'announcements', 'daily_reminder' );
	// A link never opens a page to buy, pay, order or call (App Store 3.1.1, Google Play payments): English words whole,
	// Turkish ones with their endings, Arabic ones whole with "the", "and", "with" or "for" before them.
	const SELLING_EN = '/(^|[^a-z])(checkout|cart|basket|payment|payments|pay|price|prices|pricing|buy|purchase|order|orders|subscribe|subscription|plans?|membership|shop|store|product|products|donate|tel|call|whatsapp)([^a-z]|$)/';
	const SELLING_TR = '/(^|[^a-zçğıöşüâîû])(sepet|ödeme|odeme|satın|satin|mağaza|magaza|abone|sipariş|siparis|fiyat|ürün|urun|bağış|bagis|kasa)([a-zçğıöşüâîû]*)([^a-zçğıöşüâîû]|$)/u';
	const SELLING_AR = '/(^|[^\x{0600}-\x{06FF}])(?:و|ف|ب|ل)?(?:ال|لل)?(سلة|سله|عربة|عربه|دفع|ادفع|الدفع|شراء|اشتر|اشتري|متجر|اشتراك|اشتراكات|طلب|طلبات|سعر|أسعار|اسعار|منتج|منتجات|تبرع|اتصل|واتساب|باقات|سداد)([^\x{0600}-\x{06FF}]|$)/u';
	// Query keys that open a post, a product or a cart by its number or name: the page can't be told from the address.
	const OPAQUE_KEYS = array( 'p', 'page_id', 'post', 'post_id', 'attachment_id', 'preview_id', 'post_type', 'name', 'pagename', 'product', 'product_id', 'product_cat', 'add-to-cart', 'add_to_cart', 'wc-ajax', 'wc-api', 'edd_action', 'download_id', 'level', 'plan', 'pmpro_level', 'membership' );

	/**
	 * The screens from a license status, or null without any.
	 *
	 * @param array       $result License status from the platform.
	 * @param string|null $site   The site's address (the sign-in's Create account page must be on it); null, this site's.
	 * @return array|null
	 */
	public static function of_status( array $result, $site = null ) {
		$raw = $result['screens'] ?? null;
		if ( ! is_array( $raw ) ) {
			return null;
		}
		if ( null === $site ) {
			$site = function_exists( 'home_url' ) ? (string) home_url() : '';
		}
		$out     = array();
		$sign_in = is_array( $raw['sign_in'] ?? null ) ? self::sign_in( $raw['sign_in'], (string) $site ) : null;
		if ( $sign_in ) {
			$out['sign_in'] = $sign_in;
		}
		$menu = is_array( $raw['account_menu'] ?? null ) ? self::menu( $raw['account_menu'] ) : null;
		if ( $menu ) {
			$out['account_menu'] = $menu;
		}
		// 122 The courses' card.
		$card = is_array( $raw['course_card'] ?? null ) ? self::course_card( $raw['course_card'] ) : null;
		if ( $card ) {
			$out['course_card'] = $card;
		}
		// 122 A course's page.
		$page = is_array( $raw['course_page'] ?? null ) ? self::course_page( $raw['course_page'] ) : null;
		if ( $page ) {
			$out['course_page'] = $page;
		}
		// 123 The screens drawn in a look of their own, each with its one look.
		$looks = array();
		$asked = is_array( $raw['looks'] ?? null ) ? $raw['looks'] : array();
		foreach ( self::LOOKS as $screen => $look ) {
			if ( isset( $asked[ $screen ] ) && $asked[ $screen ] === $look ) {
				$looks[ $screen ] = $look;
			}
		}
		// 258 B Or the catalog and My courses as a contact sheet (Bedo Pro's Courses and My learning).
		foreach ( array( 'catalog', 'my_courses' ) as $screen ) {
			if ( 'sheet' === ( $asked[ $screen ] ?? null ) ) {
				$looks[ $screen ] = 'sheet';
			}
		}
		if ( $looks ) {
			$out['looks'] = $looks;
		}
		// 124.15 The launch screen.
		$launch = is_array( $raw['launch'] ?? null ) ? self::launch( $raw['launch'] ) : null;
		if ( $launch ) {
			$out['launch'] = $launch;
		}
		// 130.21 The system screens' premium look.
		$system = is_array( $raw['system'] ?? null ) ? self::system( $raw['system'] ) : null;
		if ( $system ) {
			$out['system'] = $system;
		}
		// 130.52 The course screens' look.
		$courses = is_array( $raw['courses'] ?? null ) ? self::courses( $raw['courses'] ) : null;
		if ( $courses ) {
			$out['courses'] = $courses;
		}
		// 131 The store checkout's look (and the gift checkout; 131.25 its premium gift look).
		$checkout = is_array( $raw['checkout'] ?? null ) ? self::checkout( $raw['checkout'] ) : null;
		if ( $checkout ) {
			$out['checkout'] = $checkout;
		}
		// 258 C Settings as picture cards, and the academy's search on a page of its own.
		$settings = is_array( $raw['settings'] ?? null ) ? self::settings( $raw['settings'] ) : null;
		if ( $settings ) {
			$out['settings'] = $settings;
		}
		if ( is_array( $raw['search'] ?? null ) ) {
			$words = array();
			foreach ( is_array( $raw['search']['suggestions'] ?? null ) ? $raw['search']['suggestions'] : array() as $word ) {
				$word = self::texts( $word, 40 );
				if ( is_array( $word ) && count( $words ) < 8 ) {
					$words[] = $word;
				}
			}
			$out['search'] = array( 'suggestions' => $words );
		}
		return $out ? $out : null;
	}

	/**
	 * 258 C Settings' cards: the alerts in the owner's order with their names and lines.
	 *
	 * @param array $raw The platform's.
	 * @return array|null
	 */
	private static function settings( array $raw ) {
		if ( 'cards' !== ( $raw['look'] ?? null ) ) {
			return null;
		}
		$alerts = array();
		$seen   = array();
		foreach ( is_array( $raw['alerts'] ?? null ) ? $raw['alerts'] : array() as $alert ) {
			if ( ! is_array( $alert ) || ! in_array( $alert['key'] ?? null, self::ALERTS, true ) || isset( $seen[ $alert['key'] ] ) ) {
				continue;
			}
			$seen[ $alert['key'] ] = true;
			$alerts[]              = array(
				'key'    => $alert['key'],
				'hidden' => true === ( $alert['hidden'] ?? false ),
				'title'  => self::texts( $alert['title'] ?? null, 40 ),
				'line'   => self::texts( $alert['line'] ?? null, 80 ),
			);
		}
		return array(
			'look'   => 'cards',
			'alerts' => $alerts,
		);
	}

	/**
	 * 131 The store checkout's look: the gift checkout, the style, the chips, the surface, the
	 * accent (131.25 by night too), the corners, the photo and the title per language, and
	 * 131.25 the premium gift look (`look`); unknown values are left out.
	 *
	 * @param array $raw The platform's.
	 * @return array|null
	 */
	public static function checkout( array $raw ) {
		$out = array();
		if ( 'gift' === ( $raw['mode'] ?? null ) ) {
			$out['mode'] = 'gift';
		}
		// 131.25 The premium gift checkout in five steps: the gift checkout too.
		if ( in_array( $raw['look'] ?? null, self::CHECKOUT_LOOKS, true ) ) {
			$out['look'] = $raw['look'];
			$out['mode'] = 'gift';
		}
		foreach ( array(
			'style'   => array( 'classic', 'cards', 'steps' ),
			'chips'   => array( 'pill', 'square' ),
			'surface' => array( 'plain', 'glass' ),
		) as $key => $allowed ) {
			if ( in_array( $raw[ $key ] ?? null, $allowed, true ) ) {
				$out[ $key ] = $raw[ $key ];
			}
		}
		foreach ( array( 'accent', 'dark_accent' ) as $field ) {
			if ( is_string( $raw[ $field ] ?? null ) && preg_match( '/^#[0-9A-Fa-f]{6}$/', $raw[ $field ] ) ) {
				$out[ $field ] = strtoupper( $raw[ $field ] );
			}
		}
		if ( isset( $raw['radius'] ) && is_numeric( $raw['radius'] ) && $raw['radius'] >= 0 && $raw['radius'] <= 32 ) {
			$out['radius'] = (int) $raw['radius'];
		}
		if ( is_string( $raw['image_url'] ?? null ) && preg_match( '#^https://\S{1,1000}$#', $raw['image_url'] ) ) {
			$out['image_url'] = $raw['image_url'];
		}
		if ( is_array( $raw['title'] ?? null ) ) {
			$title = array();
			foreach ( $raw['title'] as $lang => $text ) {
				if ( is_string( $lang ) && preg_match( '/^[a-z]{2,3}$/', $lang ) && is_string( $text ) && '' !== trim( $text ) ) {
					$title[ $lang ] = function_exists( 'mb_substr' ) ? mb_substr( trim( $text ), 0, 40, 'UTF-8' ) : substr( trim( $text ), 0, 40 );
				}
			}
			if ( $title ) {
				$out['title'] = $title;
			}
		}
		return $out ? $out : null;
	}

	/**
	 * 130.52 Studio's course screens: the look, its accent, and each screen's known options (the
	 * card's layout, photo, shade and corners, the page's top and enrol bar, the lesson's player
	 * and progress, My courses' layout and progress), the parts each leaves out and its words;
	 * an unknown value is left out (the look's own), null for a look this plugin doesn't know.
	 *
	 * @param array $raw The platform's.
	 * @return array|null
	 */
	private static function courses( array $raw ) {
		if ( ! in_array( $raw['look'] ?? null, self::COURSE_LOOKS, true ) ) {
			return null;
		}
		$out    = array( 'look' => $raw['look'] );
		$accent = self::hex( $raw['accent'] ?? null );
		if ( null !== $accent ) {
			$out['accent'] = $accent;
		}
		// 258 B Its main buttons solid.
		if ( 'flat' === ( $raw['buttons'] ?? null ) ) {
			$out['buttons'] = 'flat';
		}
		// 258 B The looks' own words, each per language.
		if ( is_array( $raw['words'] ?? null ) ) {
			$words = array();
			foreach ( array( 'about', 'locked_title', 'locked_line', 'in_progress', 'completed', 'lesson_kicker', 'mark_done' ) as $key ) {
				$one = self::texts( $raw['words'][ $key ] ?? null, 80 );
				if ( is_array( $one ) ) {
					$words[ $key ] = $one;
				}
			}
			if ( $words ) {
				$out['words'] = $words;
			}
		}
		foreach ( self::COURSE_OPTIONS as $screen => $options ) {
			if ( ! is_array( $raw[ $screen ] ?? null ) ) {
				continue;
			}
			$asked = $raw[ $screen ];
			$one   = array();
			foreach ( $options as $option => $values ) {
				if ( in_array( $asked[ $option ] ?? null, $values, true ) ) {
					$one[ $option ] = $asked[ $option ];
				}
			}
			$hide        = is_array( $asked['hide'] ?? null ) ? $asked['hide'] : array();
			$one['hide'] = array_values( array_intersect( self::COURSE_PARTS[ $screen ], $hide ) );
			if ( 'card' === $screen ) {
				foreach ( array(
					'scrim'  => 90,
					'radius' => 32,
				) as $number => $max ) {
					if ( isset( $asked[ $number ] ) && is_int( $asked[ $number ] ) && $asked[ $number ] >= 0 && $asked[ $number ] <= $max ) {
						$one[ $number ] = $asked[ $number ];
					}
				}
			}
			if ( 'page' === $screen && is_array( $asked['cta'] ?? null ) ) {
				$one['cta'] = self::texts( $asked['cta'], 24 );
			}
			if ( 'my_courses' === $screen && is_array( $asked['headline'] ?? null ) ) {
				$one['headline'] = self::texts( $asked['headline'], 60 );
			}
			$out[ $screen ] = $one;
		}
		return $out;
	}

	/**
	 * 130.21 The premium look of the app's system screens: the look, another one (or `classic`) for
	 * a screen, and the photo look's photo; null for a look this plugin doesn't know.
	 *
	 * @param array $raw The platform's.
	 * @return array|null
	 */
	private static function system( array $raw ) {
		if ( ! in_array( $raw['look'] ?? null, self::SYSTEM_LOOKS, true ) ) {
			return null;
		}
		$out     = array( 'look' => $raw['look'] );
		$screens = array();
		$asked   = is_array( $raw['screens'] ?? null ) ? $raw['screens'] : array();
		foreach ( self::SYSTEM_SCREENS as $screen ) {
			$own = $asked[ $screen ] ?? null;
			if ( 'classic' === $own || ( in_array( $own, self::SYSTEM_LOOKS, true ) && $own !== $raw['look'] ) ) {
				$screens[ $screen ] = $own;
			}
		}
		if ( $screens ) {
			$out['screens'] = $screens;
		}
		$image = self::url( $raw['image_url'] ?? null );
		if ( null !== $image ) {
			$out['image_url'] = $image;
		}
		return $out;
	}

	/**
	 * 124.15 The launch screen: its look, its background in light and dark, the logo, the words,
	 * the loading sign, light and dark, and the colours; an unknown value becomes the look's own.
	 *
	 * @param array $raw The platform's.
	 * @return array|null
	 */
	private static function launch( array $raw ) {
		if ( ! in_array( $raw['look'] ?? null, self::LAUNCH_LOOKS, true ) ) {
			return null;
		}
		$look   = $raw['look'];
		$logo   = self::one_of( $raw['logo'] ?? null, array( 'icon', 'logo', 'picture' ), 'logo' );
		$logo_u = 'picture' === $logo ? self::url( $raw['logo_url'] ?? null ) : null;
		if ( 'picture' === $logo && null === $logo_u ) {
			$logo = 'logo';
		}
		$light = is_array( $raw['background'] ?? null ) ? $raw['background'] : array();
		return array(
			'look'            => $look,
			'background'      => self::launch_background( $light, $look ),
			'background_dark' => is_array( $raw['background_dark'] ?? null ) ? self::launch_background( $raw['background_dark'], $look ) : null,
			'logo'            => $logo,
			'logo_url'        => $logo_u,
			'logo_size'       => self::one_of( $raw['logo_size'] ?? null, array( 's', 'm', 'l', 'xl' ), 'l' ),
			'logo_shape'      => self::one_of( $raw['logo_shape'] ?? null, array( 'rounded', 'circle', 'as_is' ), 'rounded' ),
			'title'           => self::texts( $raw['title'] ?? null, 40 ),
			'subtitle'        => self::texts( $raw['subtitle'] ?? null, 80 ),
			'loader'          => self::one_of( $raw['loader'] ?? null, array( 'bar', 'ring', 'dots', 'steps', 'none' ), self::LAUNCH_LOADERS[ $look ] ),
			'theme'           => self::one_of( $raw['theme'] ?? null, array( 'system', 'light', 'dark' ), 'system' ),
			'main_color'      => self::hex( $raw['main_color'] ?? null ),
			'second_color'    => self::hex( $raw['second_color'] ?? null ),
		);
	}

	/**
	 * 124.15 A launch screen background: a colour, a gradient (two colours and a direction) or a
	 * photo (https, made 0 to 80% darker), and the words' colour.
	 *
	 * @param array  $raw  The platform's.
	 * @param string $look The launch screen's look.
	 * @return array
	 */
	private static function launch_background( array $raw, $look ) {
		$overlay = $raw['overlay'] ?? null;
		return array(
			'type'       => self::one_of( $raw['type'] ?? null, array( 'color', 'gradient', 'photo' ), in_array( $look, array( 'cinema', 'editorial' ), true ) ? 'photo' : 'color' ),
			'color'      => self::hex( $raw['color'] ?? null ),
			'from'       => self::hex( $raw['from'] ?? null ),
			'to'         => self::hex( $raw['to'] ?? null ),
			'direction'  => self::one_of( $raw['direction'] ?? null, array( 'vertical', 'diagonal', 'radial' ), 'diagonal' ),
			'image_url'  => self::url( $raw['image_url'] ?? null ),
			'overlay'    => ( is_int( $overlay ) || is_float( $overlay ) ) && $overlay >= 0 && $overlay <= 80 ? (int) round( $overlay ) : null,
			'text_color' => self::hex( $raw['text_color'] ?? null ),
		);
	}

	/**
	 * One of the values given, else the fallback.
	 *
	 * @param mixed  $raw      The platform's.
	 * @param array  $options  The values known.
	 * @param string $fallback The default.
	 * @return string
	 */
	private static function one_of( $raw, array $options, $fallback ) {
		return in_array( $raw, $options, true ) ? $raw : $fallback;
	}

	/**
	 * A #RRGGBB colour in capitals, or null.
	 *
	 * @param mixed $raw The platform's.
	 * @return string|null
	 */
	private static function hex( $raw ) {
		return is_string( $raw ) && preg_match( '/^#[0-9A-Fa-f]{6}$/', $raw ) ? strtoupper( $raw ) : null;
	}

	/**
	 * The sign-in screen's look, or null.
	 *
	 * @param array  $raw  The platform's.
	 * @param string $site The site's address.
	 * @return array|null
	 */
	private static function sign_in( array $raw, $site ) {
		if ( ! in_array( $raw['style'] ?? null, self::SIGN_IN_STYLES, true ) ) {
			return null;
		}
		$look = array(
			'style'     => $raw['style'],
			'image_url' => self::url( $raw['image_url'] ?? null ),
			'title'     => self::texts( $raw['title'] ?? null, 60 ),
			'subtitle'  => self::texts( $raw['subtitle'] ?? null, 140 ),
			'show_logo' => false !== ( $raw['show_logo'] ?? true ),
		);
		// 258 The band's line under the form and its page colours, when set.
		$note = self::texts( $raw['note'] ?? null, 140 );
		if ( is_array( $note ) ) {
			$look['note'] = $note;
		}
		foreach ( array( 'background', 'dark_background', 'accent', 'dark_accent' ) as $field ) {
			$colour = self::hex( $raw[ $field ] ?? null );
			if ( null !== $colour ) {
				$look[ $field ] = $colour;
			}
		}
		// 258 The band's first field's name and the page Create account opens.
		$email_label = self::texts( $raw['email_label'] ?? null, 40 );
		if ( is_array( $email_label ) ) {
			$look['email_label'] = $email_label;
		}
		// Only a page on this site, never one to buy, pay or order; per language too, when the site has one in each.
		$register = self::register_url( $raw['register_url'] ?? null, $site );
		if ( null !== $register ) {
			$look['register_url'] = $register;
			$urls                 = array();
			foreach ( is_array( $raw['register_urls'] ?? null ) ? $raw['register_urls'] : array() as $lang => $url ) {
				$url = self::register_url( $url, $site );
				if ( is_string( $lang ) && preg_match( '/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/', $lang ) && null !== $url ) {
					$urls[ $lang ] = $url;
				}
			}
			if ( $urls ) {
				$look['register_urls'] = $urls;
			}
		}
		return $look;
	}

	/**
	 * The account menu, or null.
	 *
	 * @param array $raw The platform's.
	 * @return array|null
	 */
	private static function menu( array $raw ) {
		if ( ! in_array( $raw['header'] ?? null, self::HEADERS, true ) ) {
			return null;
		}
		$items = array();
		foreach ( is_array( $raw['items'] ?? null ) ? $raw['items'] : array() as $item ) {
			if ( ! is_array( $item ) || ! in_array( $item['key'] ?? null, self::ITEMS, true ) || count( $items ) >= 40 ) {
				continue;
			}
			$entry = array(
				'key'    => $item['key'],
				'hidden' => true === ( $item['hidden'] ?? false ),
				'label'  => self::texts( $item['label'] ?? null, 40 ),
				'icon'   => isset( $item['icon'] ) && is_string( $item['icon'] ) && preg_match( '/^[a-z0-9_]{1,40}$/', $item['icon'] ) ? $item['icon'] : null,
			);
			if ( 'link' === $item['key'] ) {
				$entry['url']       = self::url( $item['url'] ?? null );
				$entry['page_slug'] = isset( $item['page_slug'] ) && is_string( $item['page_slug'] ) && preg_match( '/^[a-z0-9][a-z0-9-]{0,79}$/', $item['page_slug'] ) ? $item['page_slug'] : null;
				if ( null === $entry['url'] && null === $entry['page_slug'] ) {
					continue;
				}
			}
			// 258 C A heading that starts a group here.
			$section = self::texts( $item['section'] ?? null, 40 );
			if ( is_array( $section ) ) {
				$entry['section'] = $section;
			}
			$items[] = $entry;
		}
		$menu = array(
			'header' => $raw['header'],
			'items'  => $items,
		);
		if ( isset( $raw['accent'] ) && is_string( $raw['accent'] ) && preg_match( '/^#[0-9A-Fa-f]{6}$/', $raw['accent'] ) ) {
			$menu['accent'] = strtoupper( $raw['accent'] );
		}
		// 258 C The icons on tiles.
		if ( 'tiles' === ( $raw['list'] ?? null ) ) {
			$menu['list'] = 'tiles';
		}
		return $menu;
	}

	/**
	 * 122 The courses' card: its look, corners and the facts it leaves out; null when unknown.
	 *
	 * @param array $raw The platform's.
	 * @return array|null
	 */
	private static function course_card( array $raw ) {
		if ( ! in_array( $raw['style'] ?? null, array( 'classic', 'rich', 'cover', 'tile', 'premium' ), true ) ) {
			return null;
		}
		$card = array(
			'style' => $raw['style'],
			'hide'  => array_values( array_unique( array_intersect( is_array( $raw['hide'] ?? null ) ? $raw['hide'] : array(), array( 'teacher', 'rating', 'price', 'lessons' ) ) ) ),
		);
		if ( isset( $raw['radius'] ) && is_int( $raw['radius'] ) && $raw['radius'] >= 0 && $raw['radius'] <= 32 ) {
			$card['radius'] = $raw['radius'];
		}
		return $card;
	}

	/**
	 * 122 A course's page: its top, its purchase bar, the tab it opens on and what it leaves out.
	 *
	 * @param array $raw The platform's.
	 * @return array
	 */
	private static function course_page( array $raw ) {
		$page = array(
			'cover' => in_array( $raw['cover'] ?? null, array( 'classic', 'full' ), true ) ? $raw['cover'] : 'classic',
			'bar'   => in_array( $raw['bar'] ?? null, array( 'classic', 'glass' ), true ) ? $raw['bar'] : 'classic',
			'hide'  => array_values( array_unique( array_intersect( is_array( $raw['hide'] ?? null ) ? $raw['hide'] : array(), array( 'students', 'level', 'duration', 'certificate', 'reviews' ) ) ) ),
		);
		if ( in_array( $raw['first_tab'] ?? null, array( 'overview', 'curriculum' ), true ) ) {
			$page['first_tab'] = $raw['first_tab'];
		}
		// 123 The premium academy's page.
		if ( 'premium' === ( $raw['look'] ?? null ) ) {
			$page['look'] = 'premium';
		}
		return $page;
	}

	/**
	 * Texts per language code, each trimmed and at most `$max` characters.
	 *
	 * @param mixed $raw The platform's.
	 * @param int   $max Characters.
	 * @return array<string, string>|object An empty object when there are none, as the app reads it.
	 */
	private static function texts( $raw, $max ) {
		$out = array();
		foreach ( is_array( $raw ) ? $raw : array() as $lang => $text ) {
			if ( ! is_string( $lang ) || ! preg_match( '/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/', $lang ) || ! is_string( $text ) ) {
				continue;
			}
			$text = trim( wp_strip_all_tags( $text ) );
			if ( '' !== $text ) {
				$out[ $lang ] = function_exists( 'mb_substr' ) ? mb_substr( $text, 0, $max ) : substr( $text, 0, $max );
			}
		}
		return $out ? $out : new \stdClass();
	}

	/**
	 * The Create account page: an https page on the site (`www.` or not), never
	 * one to buy, pay or order; else null.
	 *
	 * @param mixed  $raw  The platform's.
	 * @param string $site The site's address.
	 * @return string|null
	 */
	private static function register_url( $raw, $site ) {
		$url = self::url( $raw );
		if ( null === $url ) {
			return null;
		}
		$host = static function ( $address ) {
			$h = wp_parse_url( (string) $address, PHP_URL_HOST );
			return is_string( $h ) ? preg_replace( '/^www\./', '', strtolower( $h ) ) : '';
		};
		$own  = $host( $site );
		if ( '' === $own || $host( $url ) !== $own || self::selling_url( $url ) ) {
			return null;
		}
		return $url;
	}

	/**
	 * Whether an address opens a page to buy, pay, order or call, in English,
	 * Arabic or Turkish, or a page by its number (`?page_id=`, `?p=`) that
	 * can't be told from its address (the platform's lib/links/selling.ts).
	 *
	 * @param string $url An address.
	 * @return bool
	 */
	public static function selling_url( $url ) {
		$query = (string) wp_parse_url( $url, PHP_URL_QUERY );
		if ( '' !== $query ) {
			foreach ( explode( '&', $query ) as $pair ) {
				$key = strtolower( trim( self::decode( (string) strtok( $pair, '=' ) ) ) );
				if ( in_array( $key, self::OPAQUE_KEYS, true ) ) {
					return true;
				}
			}
		}
		$path   = (string) wp_parse_url( $url, PHP_URL_PATH ) . '?' . str_replace( '+', ' ', $query ) . '#' . (string) wp_parse_url( $url, PHP_URL_FRAGMENT );
		$text   = self::decode( $path );
		$text   = function_exists( 'mb_strtolower' ) ? mb_strtolower( str_replace( array( 'I', 'İ' ), array( 'ı', 'i' ), $text ), 'UTF-8' ) : strtolower( $text );
		$latin  = str_replace( 'ı', 'i', $text );
		$arabic = preg_replace( '/[\x{064B}-\x{0652}\x{0640}]/u', '', $text );
		return (bool) preg_match( self::SELLING_EN, $text ) || (bool) preg_match( self::SELLING_EN, $latin )
			|| (bool) preg_match( self::SELLING_TR, $text ) || (bool) preg_match( self::SELLING_AR, (string) $arabic );
	}

	/**
	 * `%XX` escapes decoded where they can be (twice, for an address escaped
	 * twice); a bad one stays as it is.
	 *
	 * @param string $value Text.
	 * @return string
	 */
	private static function decode( $value ) {
		for ( $i = 0; $i < 2; $i++ ) {
			$next = preg_replace_callback(
				'/(?:%[0-9a-f]{2})+/i',
				static function ( $run ) {
					$text = rawurldecode( $run[0] );
					return preg_match( '//u', $text ) ? $text : $run[0];
				},
				$value
			);
			if ( null === $next || $next === $value ) {
				break;
			}
			$value = $next;
		}
		return $value;
	}

	/**
	 * An https address, or null.
	 *
	 * @param mixed $raw The platform's.
	 * @return string|null
	 */
	private static function url( $raw ) {
		if ( ! is_string( $raw ) || ! preg_match( '#^https://[^\s<>"]+$#', $raw ) ) {
			return null;
		}
		return esc_url_raw( $raw );
	}
}
