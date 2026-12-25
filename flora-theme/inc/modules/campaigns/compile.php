<?php
/**
 * The last steps before an email leaves: one finished message per language,
 * links that lead to the right language and can be counted, a version in
 * plain text, and the list of what still needs a look.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Finishes an email.
 *
 * With a campaign's id its links are counted, each open is noted, and the
 * email can be read in a browser. Without one (a test, a preview) the links
 * lead straight to their pages and nothing is counted.
 *
 * What is left to fill in per person: %%YFT%% (their token), %%YFU%% (their
 * way out) and the merge tags, see yf_cmp_send().
 *
 * @param array $design Design.
 * @param array $links  Filled with the addresses behind the counted links.
 * @param int   $id     Campaign, 0 for a test.
 * @return array<string,array> Language => subject, html, text.
 */
function yf_cmp_compile( array $design, array &$links, $id = 0 ) {
	yf_cmp_pics_later( false );
	$d    = yf_cmp_design_clean( $design );
	$data = array();
	$out  = array();
	foreach ( $d['langs'] as $l ) {
		$html      = yf_cmp_render( $d, $l, $data );
		$html      = yf_cmp_out_links( $html, $l, $links, (int) $id, $data['base']['root'] );
		$out[ $l ] = array(
			'subject' => yf_cmp_say_in( $d['subject'], $l, $d['langs'] ),
			'html'    => $html,
			'text'    => yf_cmp_text( $html, $l ),
		);
	}
	return $out;
}

/**
 * A text in a language, or in the first language of the email that has it.
 *
 * @param array    $map   Language => text.
 * @param string   $lang  Language.
 * @param string[] $langs The email's languages.
 * @return string
 */
function yf_cmp_say_in( array $map, $lang, array $langs ) {
	foreach ( array_merge( array( $lang ), $langs ) as $l ) {
		if ( isset( $map[ $l ] ) && '' !== $map[ $l ] ) {
			return $map[ $l ];
		}
	}
	return '';
}

/**
 * Finishes the links: the shop's own pages open in the email's language and
 * say which email the visit came from; every address gets its number.
 *
 * @param string $html  Email.
 * @param string $lang  Language.
 * @param array  $links Addresses so far.
 * @param int    $id    Campaign, 0 for a test.
 * @param string $root  The site's address, without a slash.
 * @return string
 */
function yf_cmp_out_links( $html, $lang, array &$links, $id, $root ) {
	$host = function ( $url ) {
		return preg_replace( '/^www\./', '', strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) ) );
	};
	$home  = $host( $root );
	$count = $id && yf_on( 'cmp.clicks' );
	$utm   = '';
	if ( $id ) {
		$c    = yf_cmp_get( $id, true );
		$slug = $c ? sanitize_title( $c['name'] ) : '';
		$utm  = 'email-' . $id . ( preg_match( '/^[a-z0-9-]{1,60}$/', $slug ) ? '-' . $slug : '' );
	}
	$html = (string) preg_replace_callback(
		'/(<a\b[^>]*?\shref\s*=\s*)("|\')(.*?)\2/is',
		function ( $m ) use ( $lang, &$links, $root, $host, $home, $count, $utm ) {
			$url = trim( html_entity_decode( $m[3], ENT_QUOTES, 'UTF-8' ) );
			if ( ! preg_match( '#^https?://#i', $url ) ) {
				return $m[0]; // The way out, mailto:, tel:.
			}
			if ( $home === $host( $url ) && ! yf_i18n_skip_path( (string) wp_parse_url( $url, PHP_URL_PATH ) ) ) {
				$url = yf_url( $url, $lang );
				if ( '' !== $utm && false === strpos( $url, 'utm_' ) ) {
					$url = add_query_arg(
						array(
							'utm_source'   => 'newsletter',
							'utm_medium'   => 'email',
							'utm_campaign' => $utm,
						),
						$url
					);
				}
			}
			if ( $count ) {
				$n = array_search( $url, $links, true );
				if ( false === $n ) {
					$n       = count( $links );
					$links[] = $url;
				}
				$url = $root . '/?yf-go=%%YFT%%-' . $n;
			}
			return $m[1] . '"' . yf_cmp_e( $url ) . '"';
		},
		$html
	);
	if ( ! $id ) {
		// Nothing is kept of a test, so it cannot be read again in a browser.
		return (string) preg_replace( '#<a href="%%YFV%%"[^>]*>.*?</a>(<span>.*?</span>)?#s', '', $html );
	}
	$html = str_replace( '%%YFV%%', $root . '/?yf-mail=%%YFT%%', $html );
	if ( yf_on( 'cmp.opens' ) ) {
		$html = str_replace( '</body>', '<img src="' . yf_cmp_e( $root ) . '/?yf-px=%%YFT%%" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0">' . "\n</body>", $html );
	}
	return $html;
}

/* -------------------------------------------------------------- plain text */

/**
 * The email in plain text, for the few mailboxes that ask for it and for
 * every spam filter that compares the two.
 *
 * @param string $html Finished email.
 * @param string $lang Language.
 * @return string
 */
function yf_cmp_text( $html, $lang ) {
	$void  = array( 'img', 'br', 'hr', 'col', 'wbr', 'area', 'input', 'meta', 'link' );
	$block = array( 'div', 'p', 'h1', 'h2', 'h3', 'h4', 'table', 'tr', 'td', 'th', 'ul', 'ol', 'li', 'blockquote', 'center' );
	$at    = stripos( $html, '<body' );
	$bits  = preg_split( '#(<!--.*?-->|<style\b.*?</style>|</?[a-z][^>]*>)#is', false === $at ? $html : substr( $html, $at ), -1, PREG_SPLIT_DELIM_CAPTURE );
	$said  = array(); // Addresses that have words of their own: a picture leading there too stays silent.
	preg_match_all( '#<a\b[^>]*\shref="([^"]*)"[^>]*>(.*?)</a>#is', $html, $all, PREG_SET_ORDER );
	foreach ( $all as $m ) {
		if ( '' !== trim( wp_strip_all_tags( $m[2] ) ) ) {
			$said[ $m[1] ] = true;
		}
	}
	$out  = '';
	$open = array();
	$hide = 0;
	$line = function ( $n ) use ( &$out ) {
		$out = rtrim( $out, ' ' );
		$has = strlen( $out ) - strlen( rtrim( $out, "\n" ) );
		if ( '' !== $out && $has < $n ) {
			$out .= str_repeat( "\n", $n - $has );
		}
	};
	$close = function ( array $x ) use ( &$out, $line, $lang ) {
		if ( 'a' === $x['tag'] && '' !== $x['url'] ) {
			$text = trim( substr( $out, $x['from'] ) );
			$url  = preg_replace( '/^(mailto|tel):/i', '', $x['url'] );
			if ( '' !== $text && false === strpos( $text, $url ) ) {
				$out = rtrim( $out ) . ' <' . $url . '>';
			}
			if ( $x['own'] ) {
				$line( 1 );
			}
		} elseif ( 's' === $x['tag'] ) {
			$text = trim( substr( $out, $x['from'] ) );
			if ( '' !== $text ) {
				yf_switch_lang( $lang );
				/* translators: the price before a discount, in the plain text of an email: "490 MAD (was 590 MAD)" */
				$out = substr( $out, 0, $x['from'] ) . sprintf( __( '(was %s)', 'yalla-flora' ), $text );
				yf_restore_lang();
			}
		} elseif ( $x['block'] ) {
			$line( $x['gap'] );
		}
	};
	foreach ( (array) $bits as $i => $b ) {
		if ( 0 === $i % 2 ) { // Words.
			if ( ! $hide && '' !== $b ) {
				$t = preg_replace( array( '/[\x{200b}\x{feff}\x{034f}\x{2007}]/u', '/[\s\x{00a0}]+/u' ), array( '', ' ' ), html_entity_decode( $b, ENT_QUOTES, 'UTF-8' ) );
				$out .= '' === $out || preg_match( '/[\n ]$/', $out ) ? ltrim( (string) $t, ' ' ) : $t;
			}
			continue;
		}
		if ( ! preg_match( '#^<(/?)([a-z][a-z0-9]*)#i', $b, $m ) || 'style' === strtolower( $m[2] ) ) {
			continue;
		}
		$tag = strtolower( $m[2] );
		if ( '' !== $m[1] ) {
			if ( ! in_array( $tag, array_column( $open, 'tag' ), true ) ) {
				continue;
			}
			do {
				$x = array_pop( $open );
				if ( $x['hide'] ) {
					--$hide;
				} elseif ( ! $hide ) {
					$close( $x );
				}
			} while ( $x['tag'] !== $tag );
			continue;
		}
		if ( in_array( $tag, $void, true ) ) {
			if ( $hide ) {
				continue;
			}
			if ( 'br' === $tag ) {
				$out = rtrim( $out, ' ' ) . ( '' === $out || "\n\n" === substr( $out, -2 ) ? '' : "\n" );
			} elseif ( 'img' === $tag && preg_match( '/\salt="([^"]+)"/i', $b, $a ) ) {
				$in  = array_filter( $open, function ( $x ) {
					return 'a' === $x['tag'];
				} );
				$in  = $in ? end( $in ) : null;
				$alt = trim( html_entity_decode( $a[1], ENT_QUOTES, 'UTF-8' ) );
				if ( ! $in ) {
					$out .= '[' . $alt . ']';
				} elseif ( ! isset( $said[ $in['raw'] ] ) ) {
					$out .= $alt;
				}
			}
			continue;
		}
		$css = preg_match( '/\sstyle="([^"]*)"/i', $b, $a ) ? $a[1] : '';
		$gap = 'h1' === $tag || 'h2' === $tag || 'h3' === $tag || 'p' === $tag ? 2 : 1;
		if ( preg_match( '/(?:^|;)\s*padding-bottom:\s*(\d+)px/i', $css, $a ) || preg_match( '/(?:^|;)\s*padding:\s*(?:\S+\s+\S+\s+)?(\d+)px/i', $css, $a ) ) {
			$gap = (int) $a[1] >= 12 && 'a' !== $tag ? 2 : $gap;
		}
		$x = array(
			'tag'   => $tag,
			'block' => in_array( $tag, $block, true ),
			'gap'   => $gap,
			'hide'  => (bool) preg_match( '/\saria-hidden="true"|display:\s*none/i', $b ),
			'raw'   => '',
			'url'   => '',
			'own'   => false !== stripos( $css, 'display:inline-block' ) || false !== stripos( $css, 'display:block' ),
			'from'  => 0,
			'n'     => 0,
		);
		if ( $x['hide'] ) {
			++$hide;
		} elseif ( ! $hide ) {
			if ( $x['block'] ) {
				$line( 1 );
			}
			if ( 'li' === $tag ) {
				$list = 0;
				for ( $j = count( $open ) - 1; $j >= 0; $j-- ) {
					if ( 'ol' === $open[ $j ]['tag'] || 'ul' === $open[ $j ]['tag'] ) {
						$list = 'ol' === $open[ $j ]['tag'] ? ++$open[ $j ]['n'] : 0;
						break;
					}
				}
				$out .= $list ? $list . '. ' : '- ';
			}
			if ( 'a' === $tag && preg_match( '/\shref="([^"]*)"/i', $b, $a ) ) {
				$x['raw'] = $a[1];
				$x['url'] = html_entity_decode( $a[1], ENT_QUOTES, 'UTF-8' );
			}
			$x['from'] = strlen( $out );
		}
		$open[] = $x;
	}
	return trim( preg_replace( array( '/[ \t]+\n/', '/\n{3,}/' ), array( "\n", "\n\n" ), $out ) ) . "\n";
}

/* ------------------------------------------------------------- the checks */

/**
 * What still needs a look before an email leaves.
 *
 *   stop   It cannot leave like this.
 *   warn   It can, but something will not be as the shop expects.
 *   tip    It would do better with this.
 *
 * @param array $c    Campaign: design, audience, send_at (UTC, '' = now), repeats.
 * @param bool  $deep Also draw it, to weigh it.
 * @return array[] level, code, text, block (id of the block it is about), lang.
 */
function yf_cmp_check( array $c, $deep = true ) {
	$d    = yf_cmp_design_clean( (array) ( $c['design'] ?? array() ) );
	$at   = ! empty( $c['send_at'] ) ? max( time(), (int) strtotime( $c['send_at'] . ' UTC' ) ) : time();
	$some = '' !== (string) ( $c['repeats'] ?? '' );
	$all  = yf_all_langs();
	$out  = array();
	$add  = function ( $level, $code, $text, $block = '', $lang = '' ) use ( &$out ) {
		$out[] = array(
			'level' => $level,
			'code'  => $code,
			'text'  => $text,
			'block' => $block,
			'lang'  => $lang,
		);
	};
	$name = function ( $l ) use ( $all ) {
		return $all[ $l ]['native'] ?? $l;
	};

	// The subject.
	$miss = array_diff( $d['langs'], array_keys( $d['subject'] ) );
	if ( ! $d['subject'] || count( $miss ) === count( $d['langs'] ) ) {
		$add( 'stop', 'subject', __( 'Write the subject: it is the first thing people see in their inbox.', 'yalla-flora' ), '', $d['langs'][0] );
	} else {
		foreach ( $miss as $l ) {
			/* translators: %s: language */
			$add( 'warn', 'subject', sprintf( __( 'No subject in %s yet: those people see it in the email’s first language.', 'yalla-flora' ), $name( $l ) ), '', $l );
		}
		foreach ( $d['subject'] as $l => $t ) {
			if ( in_array( $l, $d['langs'], true ) && mb_strlen( $t ) > 60 ) {
				/* translators: %s: language */
				$add( 'tip', 'long', sprintf( __( 'The subject in %s is long. Phones show about 40 characters of it.', 'yalla-flora' ), $name( $l ) ), '', $l );
			}
		}
		if ( ! array_intersect( $d['langs'], array_keys( $d['pre'] ) ) ) {
			$add( 'tip', 'pre', __( 'Add the line that follows the subject in the inbox. Without it, mailboxes show the first words of the email.', 'yalla-flora' ), '', $d['langs'][0] );
		}
	}

	// The blocks.
	$body  = 0;
	$words = array_fill_keys( $d['langs'], 0 );
	$texts = 0;
	$bare  = 0;
	$first = '';
	yf_cmp_walk(
		$d,
		function ( $b ) use ( $d, $at, $some, $add, &$body, &$words, &$texts, &$bare, &$first ) {
			$t = $b['t'];
			if ( ! in_array( $t, array( 'logo', 'line', 'space', 'social', 'petals' ), true ) ) {
				$has = true;
				foreach ( array( 'heading' => 'text', 'text' => 'text', 'button' => 'text', 'card' => 'text', 'image' => 'img', 'html' => 'html', 'count' => 'until', 'date' => 'day', 'coupon' => 'code' ) as $k => $f ) {
					if ( $k === $t && ! $b[ $f ] ) {
						$has = false;
					}
				}
				$body += $has ? 1 : 0;
			}
			if ( in_array( $t, array( 'heading', 'text', 'button', 'card' ), true ) && $b['text'] ) {
				++$texts;
				foreach ( $d['langs'] as $l ) {
					$words[ $l ] += isset( $b['text'][ $l ] ) ? 1 : 0;
				}
			}
			if ( 'image' === $t && $b['img'] && ! $b['alt'] ) {
				++$bare;
				$first = '' !== $first ? $first : $b['id'];
			}
			if ( 'count' === $t && '' !== $b['until'] ) {
				$x = yf_cmp_fetch( 'm|' . $b['until'] );
				if ( $some ) {
					$add( 'warn', 'fixed', __( 'The countdown has a fixed date, and this email repeats: next time it will already have ended.', 'yalla-flora' ), $b['id'] );
				}
				if ( $x && $x['ok'] && $x['ts'] <= $at ) {
					$add( 'stop', 'count', __( 'The countdown will already have ended when the email leaves. Choose a later moment.', 'yalla-flora' ), $b['id'] );
				}
			}
			if ( 'date' === $t && '' !== $b['day'] ) {
				$x = yf_cmp_fetch( 'd|' . $b['day'] );
				if ( $x && $x['ok'] && $x['ts'] + 12 * HOUR_IN_SECONDS < $at ) {
					$add( 'warn', 'date', __( 'The date in the email will already have passed when it leaves.', 'yalla-flora' ), $b['id'] );
				} elseif ( $some ) {
					$add( 'warn', 'fixed', __( 'The email shows a fixed date, and it repeats: change the date before the next time.', 'yalla-flora' ), $b['id'] );
				}
			}
			if ( 'coupon' === $t ) {
				$x = '' !== $b['code'] ? yf_cmp_fetch( 'c|' . $b['code'] ) : null;
				if ( '' === $b['code'] ) {
					$add( 'stop', 'coupon', __( 'Choose which coupon the email gives, or remove that block.', 'yalla-flora' ), $b['id'] );
				} elseif ( ! $x || ! $x['ok'] ) {
					/* translators: %s: coupon code */
					$add( 'stop', 'coupon', sprintf( __( 'The coupon %s no longer exists.', 'yalla-flora' ), strtoupper( $b['code'] ) ), $b['id'] );
				} elseif ( $x['gone'] || ( $x['end'] && $x['end'] <= $at ) ) {
					/* translators: %s: coupon code */
					$add( 'stop', 'coupon', sprintf( __( 'The coupon %s will have ended when the email leaves.', 'yalla-flora' ), $x['code'] ), $b['id'] );
				}
			}
			if ( 'app' === $t && ( ! function_exists( 'yf_app_links' ) || ! yf_app_links() ) ) {
				$add( 'warn', 'app', __( 'The app block stays empty until a store address is set in Flora Admin › App.', 'yalla-flora' ), $b['id'] );
			}
			if ( 'review' === $t ) {
				$x = yf_cmp_fetch( 'r|' . $b['rv'] );
				if ( ! $x || ! $x['ok'] ) {
					$add( 'warn', 'review', __( 'There is no review to show yet, so that block stays out of the email.', 'yalla-flora' ), $b['id'] );
				}
			}
		}
	);
	if ( ! $body ) {
		$add( 'stop', 'empty', __( 'The email is still empty: add at least one block with something in it.', 'yalla-flora' ) );
	}
	if ( $texts ) {
		foreach ( $words as $l => $n ) {
			if ( ! $n && count( $d['langs'] ) > 1 ) {
				/* translators: %s: language */
				$add( 'warn', 'words', sprintf( __( 'Nothing is written in %s yet: those people read it in the email’s first language.', 'yalla-flora' ), $name( $l ) ), '', $l );
			}
		}
	}
	if ( $bare ) {
		/* translators: %s: how many pictures */
		$add( 'tip', 'alt', sprintf( _n( '%s picture has no description. Some mailboxes hide pictures, and people who cannot see them hear it read out.', '%s pictures have no description. Some mailboxes hide pictures, and people who cannot see them hear it read out.', $bare, 'yalla-flora' ), number_format_i18n( $bare ) ), $first );
	}

	// Its weight.
	if ( $deep && $body ) {
		$was  = yf_cmp_pics_later();
		$data = array();
		$max  = 0;
		yf_cmp_pics_later( true );
		foreach ( $d['langs'] as $l ) {
			$max = max( $max, strlen( yf_cmp_render( $d, $l, $data ) ) );
		}
		yf_cmp_pics_later( $was );
		if ( $max > 92 * KB_IN_BYTES ) {
			$add( 'warn', 'heavy', __( 'The email is very long. Gmail cuts emails above 102 KB and hides the rest behind a link: take a few blocks out.', 'yalla-flora' ) );
		}
	}

	// Who it goes to.
	if ( array_key_exists( 'audience', $c ) ) {
		$aud = yf_cmp_audience( (array) $c['audience'] );
		if ( ! $aud['who'] ) {
			$add( 'stop', 'people', __( 'Choose who receives it.', 'yalla-flora' ) );
		} elseif ( ! yf_cmp_people( $aud ) ) {
			$add( $some ? 'warn' : 'stop', 'people', __( 'Nobody matches the people you chose. Widen the choice, or add addresses.', 'yalla-flora' ) );
		}
	}

	return array_merge( $out, yf_cmp_check_shop() );
}

/**
 * What stands in the way of any email of this shop: the sender, the site's
 * address, the clock.
 *
 * @return array[] As yf_cmp_check(), with go: where to put it right.
 */
function yf_cmp_check_shop() {
	$out  = array();
	$mail = yf_admin_url( 'mail' );
	$add  = function ( $code, $text, $go = '' ) use ( &$out ) {
		$out[] = array(
			'level' => 'warn',
			'code'  => $code,
			'text'  => $text,
			'block' => '',
			'lang'  => '',
			'go'    => $go,
		);
	};
	if ( 'smtp' !== yf_opt( 'mail.mailer', 'php' ) || '' === trim( (string) yf_opt( 'mail.smtp_host', '' ) ) ) {
		$add( 'smtp', __( 'Your shop still sends through the web server, and mailboxes often put that in spam. Fill in your SMTP details in Emails › Sending first.', 'yalla-flora' ), $mail );
	}
	$from = (string) apply_filters( 'wp_mail_from', 'wordpress@' . preg_replace( '/^www\./', '', (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WordPress's own.
	if ( ! is_email( $from ) || yf_mail_is_wp_default_from( $from ) || yf_is_placeholder_email( $from ) ) {
		$add( 'from', __( 'Set the sender’s address in Emails › Sending: a real mailbox of your shop.', 'yalla-flora' ), $mail );
	}
	$host = strtolower( (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
	if ( false === strpos( $host, '.' ) || preg_match( '/\.(test|local|localhost|example|invalid|internal)$/', $host ) || ( filter_var( $host, FILTER_VALIDATE_IP ) && ! filter_var( $host, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE ) ) ) {
		$add( 'local', __( 'This site cannot be opened from outside, so the pictures and links of the email will not work for the people who receive it.', 'yalla-flora' ) );
	}
	$next = (int) wp_next_scheduled( 'yf_mail_hourly' );
	if ( $next && $next < time() - 2 * HOUR_IN_SECONDS ) {
		$add( 'clock', __( 'The site’s clock (WP-Cron) has not run for a while, so scheduled emails would wait. Keep this page open while it sends, or set up the clock in Settings.', 'yalla-flora' ), yf_admin_url( 'campaigns', array( 'tab' => 'settings' ) ) );
	}
	return $out;
}

/**
 * The reason an email cannot leave, or ''.
 *
 * @param array $c Campaign.
 * @return array|null The first "stop".
 */
function yf_cmp_stop( array $c ) {
	foreach ( yf_cmp_check( $c, false ) as $p ) {
		if ( 'stop' === $p['level'] ) {
			return $p;
		}
	}
	return null;
}
