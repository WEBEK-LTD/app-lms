<?php
/**
 * The way out of the shop's emails, and back in.
 *
 * The link in an email only asks: mail scanners open every link, so nobody
 * may be taken off a list by a page that merely loads. The button on it, and
 * the "Unsubscribe" that mailboxes show beside the sender (RFC 8058), do it.
 * The page needs no script.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Answers ?yf-unsub=<address>&k=<proof>[&c=<token of the campaign's email>].
 */
function yf_cmp_unsub_route() {
	// phpcs:disable WordPress.Security.NonceVerification -- the key in the link is the proof.
	if ( empty( $_GET['yf-unsub'] ) || ! is_string( $_GET['yf-unsub'] ) ) {
		return;
	}
	$get   = function ( $k ) {
		return isset( $_GET[ $k ] ) && is_string( $_GET[ $k ] ) ? sanitize_text_field( wp_unslash( $_GET[ $k ] ) ) : '';
	};
	$email = strtolower( sanitize_email( $get( 'yf-unsub' ) ) );
	$token = preg_match( '/^[a-f0-9]{24}$/', $get( 'c' ) ) ? $get( 'c' ) : '';
	$ok    = is_email( $email ) && hash_equals( yf_mail_unsub_key( $email ), $get( 'k' ) );
	$post  = isset( $_SERVER['REQUEST_METHOD'] ) && 'POST' === $_SERVER['REQUEST_METHOD'];
	$self  = yf_mail_unsub_url( $email );
	$self  = yf_url( '' !== $token ? add_query_arg( 'c', $token, $self ) : $self, yf_lang() );

	if ( ! defined( 'DONOTCACHEPAGE' ) ) {
		define( 'DONOTCACHEPAGE', true );
	}
	nocache_headers();
	header( 'X-Robots-Tag: noindex, nofollow' );
	header( 'Referrer-Policy: no-referrer' );

	if ( $post && isset( $_POST['List-Unsubscribe'] ) ) {
		// The mailbox's own button: a plain answer, never a redirect.
		if ( $ok ) {
			yf_mail_unsubscribe( $email, $token );
		}
		status_header( $ok ? 200 : 400 );
		header( 'Content-Type: text/plain; charset=UTF-8' );
		echo $ok ? 'Unsubscribed' : 'This link is not valid';
		exit;
	}
	if ( $post && $ok ) {
		$back = isset( $_POST['do'] ) && 'back' === $_POST['do'];
		if ( $back ) {
			yf_cmp_return( $email, $token );
		} else {
			yf_mail_unsubscribe( $email, $token );
		}
		wp_safe_redirect( add_query_arg( 'done', $back ? 'back' : 'left', $self ), 303 );
		exit;
	}
	// phpcs:enable
	$out   = $ok && yf_mail_is_unsub( $email );
	$state = ! $ok ? 'bad' : ( $out ? 'left' : ( 'back' === $get( 'done' ) ? 'back' : 'ask' ) );
	status_header( $ok ? 200 : 400 );
	header( 'Content-Type: text/html; charset=UTF-8' );
	yf_cmp_lib();
	yf_cmp_unsub_page( $state, $email, $self, 'left' === $state && 'left' !== $get( 'done' ) );
	exit;
}
add_action( 'template_redirect', 'yf_cmp_unsub_route', 0 );

/**
 * Someone who left comes back, with their own click.
 *
 * @param string $email Address.
 * @param string $token Token of the campaign's email they had left from.
 */
function yf_cmp_return( $email, $token = '' ) {
	global $wpdb;
	yf_cmp_resubscribed( $email );
	if ( get_option( 'yf_db_version_layout' ) ) {
		$wpdb->update( yf_layout_nl_table(), array( 'status' => 'active', 'updated_at' => yf_cmp_now() ), array( 'email' => $email, 'status' => 'unsubscribed' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}
	$p = '' !== $token ? yf_cmp_person( $token ) : null;
	if ( $p && $p->unsub_at && $email === $p->email ) {
		$wpdb->update( yf_cmp_table( 'people' ), array( 'unsub_at' => null ), array( 'id' => $p->id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$wpdb->query( $wpdb->prepare( 'UPDATE ' . yf_cmp_table( 'campaigns' ) . ' SET unsubs = unsubs - 1 WHERE id = %d AND unsubs > 0', $p->campaign_id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	}
	/**
	 * After someone who had unsubscribed chose to receive the shop's emails again.
	 *
	 * @param string $email Email.
	 * @param string $token Campaign token, or ''.
	 */
	do_action( 'yf_mail_resubscribed', $email, $token );
}

/**
 * The flower of the page: rings of petals around a heart. Each petal knows
 * where it falls.
 *
 * @param array $s Style.
 * @return string
 */
function yf_cmp_unsub_flower( array $s ) {
	$dice  = function ( $i, $k ) {
		$v = sin( $i * 12.9898 + $k * 78.233 ) * 43758.5453;
		return $v - floor( $v );
	};
	$deep  = yf_cmp_mix( $s['petal'][2], $s['accent'], 45 );
	$rings = array( // Petals, size, first angle, colour, pose.
		array( 9, 0.52, 0, $s['petal'][1], 0 ),
		array( 8, 0.42, 22, yf_cmp_mix( $s['petal'][1], $s['petal'][2], 55 ), 0 ),
		array( 7, 0.33, 6, $s['petal'][2], 0 ),
		array( 5, 0.24, 30, $deep, 0 ),
		array( 4, 0.17, 12, yf_cmp_mix( $deep, $s['accent'], 60 ), 0 ),
	);
	$out   = '';
	$i     = 0;
	foreach ( $rings as $k => $r ) {
		for ( $n = 0; $n < $r[0]; $n++ ) {
			++$i;
			$a    = $r[2] + 360 / $r[0] * $n + ( $dice( $i, 1 ) - 0.5 ) * 12;
			$base = yf_cmp_unsub_shade( $r[3], $s['accent'] );
			$out .= sprintf(
				'<i style="--a:%.1Fdeg;--s:%.3F;--c:%s;--k:%s;--x:%.1Fvw;--u:%.1Fvh;--t:%ddeg;--d:%.2Fs;--l:%.2Fs"><b></b></i>',
				$a,
				$r[1] * ( 0.94 + 0.12 * $dice( $i, 2 ) ),
				yf_cmp_unsub_over( $r[3], $base ),
				$base,
				( $dice( $i, 3 ) - 0.5 ) * 54,
				$dice( $i, 4 ) * 7,
				(int) ( ( $dice( $i, 5 ) - 0.5 ) * 620 ),
				0.15 + ( 4 - $k ) * 0.1 + $dice( $i, 6 ) * 2.2,
				2.3 + $dice( $i, 7 ) * 1.6
			);
		}
	}
	$dots = '';
	for ( $n = 0; $n < 34; $n++ ) { // The heart: a sunflower's order.
		$t     = $n * 2.399963;
		$q     = 4.5 * sqrt( $n + 0.7 );
		$dots .= sprintf( '<circle cx="%.1F" cy="%.1F" r="%.1F"/>', 40 + $q * cos( $t ), 40 + $q * sin( $t ), 2.7 - $n * 0.034 );
	}
	$cup = '';
	for ( $n = 0; $n < 5; $n++ ) { // What holds the petals: seen once they are gone.
		$cup .= '<g transform="rotate(' . ( 72 * $n + 20 ) . ' 40 40)"><path d="M40 40C27 31 27 11 41 -4C52 12 52 31 40 40Z"/><path class="rib" d="M40 34C39 22 40 10 41 1"/></g>';
	}
	return '<div class="stem"></div><div class="f">' . $out . '<svg viewBox="0 0 80 80" overflow="visible"><defs><radialGradient id="dome" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="#eef0b4"/><stop offset=".62" stop-color="#c6d492"/><stop offset="1" stop-color="#93ad74"/></radialGradient></defs><g class="cup">' . $cup . '<circle cx="40" cy="40" r="25" fill="url(#dome)"/></g><g class="dots">' . $dots . '</g></svg></div>';
}

/**
 * The shade a petal has at its base: its own colour, on its way to the accent.
 *
 * @param string $hex    Colour of the petal.
 * @param string $accent Accent.
 * @return string #rrggbb.
 */
function yf_cmp_unsub_shade( $hex, $accent ) {
	$p = yf_cmp_rgb( $hex );
	$c = yf_cmp_rgb( yf_cmp_mix( $hex, $accent, 66 ) );
	foreach ( $c as $i => $v ) {
		$c[ $i ] = (int) min( $p[ $i ], $v * 0.93 ); // Never lighter than the petal itself.
	}
	return sprintf( '#%02x%02x%02x', $c[0], $c[1], $c[2] );
}

/**
 * The colour to lay over a base so that both together give the petal's own.
 * The page blends base, colour and the grey petal with "screen" and
 * "hard-light": the grey then runs from the base, through the petal's
 * colour, to white.
 *
 * @param string $hex  Colour wanted.
 * @param string $base Base.
 * @return string #rrggbb.
 */
function yf_cmp_unsub_over( $hex, $base ) {
	$c = yf_cmp_rgb( $hex );
	$b = yf_cmp_rgb( $base );
	foreach ( $c as $i => $v ) {
		$c[ $i ] = (int) round( max( 0, $v - $b[ $i ] ) / max( 1, 255 - $b[ $i ] ) * 255 );
	}
	return sprintf( '#%02x%02x%02x', $c[0], $c[1], $c[2] );
}

/**
 * The page.
 *
 * @param string $state ask | left | back | bad.
 * @param string $email Address.
 * @param string $self  Its own address.
 * @param bool   $still Nothing falls: they had left before.
 */
function yf_cmp_unsub_page( $state, $email, $self, $still = false ) {
	$l     = yf_lang();
	$s     = yf_cmp_style( array( 'look' => yf_cmp_shop_look() ), $l );
	$base  = yf_cmp_base();
	$shop  = $base['l'][ $l ]['site'];
	$home  = yf_url( home_url( '/' ), $l );
	$logo  = $base['logo'] ? (string) wp_get_attachment_image_url( $base['logo'], 'medium' ) : '';
	$who   = '<bdi dir="ltr">' . esc_html( $email ) . '</bdi>';
	$say   = array(
		'ask'  => array(
			__( 'Leaving our {letters}?', 'yalla-flora' ),
			/* translators: 1: email address, 2: shop name */
			__( '%1$s will no longer receive news and offers from %2$s. Messages about your orders still arrive.', 'yalla-flora' ),
		),
		'left' => array(
			__( 'You are {unsubscribed}', 'yalla-flora' ),
			/* translators: 1: email address, 2: shop name */
			__( '%1$s no longer receives news and offers from %2$s. Messages about your orders still arrive.', 'yalla-flora' ),
		),
		'back' => array(
			__( 'Good to have you {back}', 'yalla-flora' ),
			/* translators: 1: email address, 2: shop name */
			__( 'Letters from %2$s will find you at %1$s again.', 'yalla-flora' ),
		),
		'bad'  => array(
			__( 'This link is {incomplete}', 'yalla-flora' ),
			__( 'Open it again from the email itself. If it still does not work, reply to that email and we will take you off by hand.', 'yalla-flora' ),
		),
	);
	$say   = $say[ $state ];
	$plain = str_replace( array( '{', '}' ), '', $say[0] );
	$title = preg_replace( '/\{([^{}]+)\}/', '<em>$1</em>', esc_html( $say[0] ) );
	$text  = sprintf( esc_html( $say[1] ), $who, esc_html( $shop ) );
	$on    = yf_cmp_on( $s['bg'], $s );
	$faces = '';
	$files = yf_cmp_font_files();
	foreach ( yf_cmp_faces( $s ) as $x ) {
		$faces .= "@font-face{font-family:'" . $x[0] . "';font-style:" . $x[3] . ';font-weight:' . $x[2] . ';' . ( '' !== $x[4] ? 'font-stretch:' . $x[4] . ';' : '' ) . 'font-display:swap;src:url(' . esc_url( yf_asset( $files[ $x[1] ] ) ) . ") format('woff2')}";
	}
	$em    = 'italic' === $s['he'] ? 'font-style:italic' : ( 'light' === $s['he'] ? 'font-weight:' . (int) $s['hh'] : 'color:' . $on['big'] );
	$pic   = esc_url( yf_asset( 'mail/petals.png' ) );
	$icon  = get_site_icon_url( 64 );
	// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- colours and fonts come from the theme's own looks; texts are escaped above.
	?>
<!doctype html>
<html lang="<?php echo esc_attr( str_replace( '_', '-', yf_all_langs()[ $l ]['locale'] ) ); ?>" dir="<?php echo $s['rtl'] ? 'rtl' : 'ltr'; ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="<?php echo $s['bg']; ?>">
<title><?php echo esc_html( $plain . ' – ' . $shop ); ?></title>
<?php if ( $icon ) : ?>
<link rel="icon" href="<?php echo esc_url( $icon ); ?>">
<?php endif; ?>
<style>
<?php echo $faces; ?>

:root{--f:min(82vh,54vw);--cy:47vh;--cx:73vw;--floor:calc(100vh - var(--cy))}
[dir=rtl]{--cx:27vw}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;overflow-x:hidden;color:<?php echo $on['ink']; ?>;background:<?php echo $s['bg']; ?>;font:<?php echo (int) $s['tw']; ?> 18px/1.62 <?php echo $s['tf']; ?>;-webkit-font-smoothing:antialiased}
.sky{position:absolute;inset:0;min-height:100vh;overflow:hidden;background:radial-gradient(circle at var(--cx) var(--cy),<?php echo $s['paper']; ?>,transparent min(74vh,62vw)),linear-gradient(180deg,transparent 72%,<?php echo $s['tint']; ?>66)}
.f{position:absolute;left:var(--cx);top:var(--cy);width:0;height:0}
.f i{position:absolute;width:calc(var(--f)*var(--s));height:calc(var(--f)*var(--s));left:calc(var(--f)*var(--s)*-.507);top:calc(var(--f)*var(--s)*-.87);transform-origin:50.7% 87%;transform:rotate(var(--a))}
.f b{display:block;width:100%;height:100%;background:linear-gradient(var(--k),var(--k)),var(--c) url(<?php echo $pic; ?>) .35% .5%/408% 306%;background-blend-mode:screen,hard-light;-webkit-mask:url(<?php echo $pic; ?>) 0 0/400% 300%;mask:url(<?php echo $pic; ?>) 0 0/400% 300%}
.f svg{position:absolute;width:calc(var(--f)*.17);left:calc(var(--f)*-.085);top:calc(var(--f)*-.085);fill:<?php echo yf_cmp_mix( $s['petal'][1], '#ffcf6b', 62 ); ?>}
.cup{display:none}.cup path{fill:#7fa873}.cup .rib{fill:none;stroke:#a9c79a;stroke-width:1.1;stroke-linecap:round}
.left .cup{display:inline;transform-origin:50% 50%}.left .dots{fill:#f0b548}
.stem{position:absolute;left:var(--cx);top:var(--cy);width:max(5px,calc(var(--f)*.012));height:120vh;margin-inline-start:-3px;background:linear-gradient(90deg,#6f9a6a,#a9c79a 45%,#5d8560);border-radius:9px;transform-origin:50% 0;transform:rotate(<?php echo $s['rtl'] ? '-2.5' : '2.5'; ?>deg)}
.w{position:relative;z-index:2;min-height:100vh;display:flex;flex-direction:column;justify-content:space-between;gap:40px;width:min(52vw,760px);padding:clamp(24px,4.4vw,64px) clamp(24px,5vw,84px)}
.shop{align-self:flex-start;color:inherit;font:<?php echo (int) $s['tb']; ?> 17px/1.3 <?php echo $s['tf']; ?>;text-decoration:none}
.shop img{display:block;max-width:150px;max-height:56px}
h1{margin:0 0 .34em;font:<?php echo (int) $s['hw']; ?> clamp(<?php echo (int) ( 58 * $s['hk'] / 100 ); ?>px,<?php echo number_format( 7.6 * $s['hk'] / 100, 2, '.', '' ); ?>vw,<?php echo (int) ( 128 * $s['hk'] / 100 ); ?>px)/<?php echo number_format( max( $s['rtl'] ? 118 : 94, (int) $s['hl'] - 4 ) / 100, 2, '.', '' ); ?> <?php echo $s['hf']; ?>;<?php echo $s['hs'] ? 'font-stretch:' . (int) $s['hs'] . '%;' : ''; ?>letter-spacing:<?php echo number_format( $s['ht'] / 100, 2, '.', '' ); ?>em;text-wrap:balance}
em{font-style:normal;<?php echo $em; ?>}
p{margin:0 0 34px;max-width:27em;color:<?php echo $on['ink2']; ?>}
bdi{color:<?php echo $on['ink']; ?>;overflow-wrap:anywhere}
.do{display:flex;flex-wrap:wrap;align-items:center;gap:14px 26px;margin:0}
button,.go{display:inline-flex;align-items:center;min-height:58px;padding:10px 32px;border:0;border-radius:<?php echo (int) $s['br']; ?>px;background:<?php echo $s['btn']; ?>;color:<?php echo $s['btnt']; ?>;font:<?php echo (int) $s['tb']; ?> 17px/1.2 <?php echo $s['tf']; ?>;text-decoration:none;cursor:pointer;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
button:hover,.go:hover{transform:translateY(-3px)}
button:active,.go:active{transform:none}
.do a:not(.go){color:<?php echo $on['ink']; ?>;text-underline-offset:.28em;text-decoration-thickness:1px;padding:12px 0}
.do a:not(.go):hover{text-decoration-thickness:2px}
:focus-visible{outline:3px solid <?php echo $on['ink']; ?>;outline-offset:4px;border-radius:6px}
.left .f i{transform:translate(var(--x),calc(var(--floor) - var(--u) - 2vh)) rotate(calc(var(--a) + var(--t)))}
.left .f b{transform:rotateX(48deg)}
.bad .f i:nth-child(3n+1){transform:translate(var(--x),calc(var(--floor) - var(--u) - 2vh)) rotate(calc(var(--a) + var(--t)))}
@media (max-width:820px){
:root,[dir=rtl]{--f:min(112vw,66vh);--cx:50vw;--cy:min(35vw,21vh)}
.w{width:auto;justify-content:flex-end;padding-top:calc(var(--cy) + min(52vw,31vh));padding-bottom:max(40px,9vh);gap:24px}
.shop{position:absolute;top:18px;inset-inline-start:24px}
.do{gap:10px 22px}
.stem{-webkit-mask:linear-gradient(#000 min(50vw,29vh),transparent min(72vw,42vh));mask:linear-gradient(#000 min(50vw,29vh),transparent min(72vw,42vh))}
.left .w{padding-top:calc(var(--cy) + 76px);padding-bottom:max(150px,21vh)}
.left .stem{-webkit-mask:linear-gradient(#000 40px,transparent 21vh);mask:linear-gradient(#000 40px,transparent 21vh)}
.left .f i{transform:translate(var(--x),calc(var(--floor) - var(--u)*.6 + 3vh)) rotate(calc(var(--a) + var(--t))) scale(.72)}
}
@media (prefers-reduced-motion:no-preference){
.w>div>*{animation:rise .9s cubic-bezier(.2,.8,.2,1) backwards}.w p{animation-delay:.08s}.w .do{animation-delay:.16s}
.f i{animation:open 1.25s cubic-bezier(.2,.85,.25,1) backwards;animation-delay:calc((1 - var(--s))*.55s)}
.f b{transform-origin:50.7% 87%;animation:sway 5.4s ease-in-out infinite alternate;animation-delay:calc(var(--d)*-2)}
.stem{animation:grow 1.1s cubic-bezier(.2,.8,.2,1) backwards}
.left.now .f i{animation:fall var(--l) cubic-bezier(.45,.05,.6,.98) backwards;animation-delay:var(--d)}
.left.now .f b{animation:turn var(--l) ease-in-out backwards;animation-delay:var(--d)}
.left:not(.now) .f i,.left:not(.now) .f b{animation:none}
.left.now .cup{animation:cup 1s 2.1s cubic-bezier(.2,.8,.2,1) backwards}
.back .f i{animation:home calc(var(--l)*.72) cubic-bezier(.3,.1,.2,1) backwards;animation-delay:calc((1 - var(--s))*.9s)}
}
@keyframes rise{from{opacity:0;transform:translateY(26px)}}
@keyframes open{from{opacity:0;transform:rotate(calc(var(--a) - 70deg)) scale(.12)}}
@keyframes grow{from{transform:rotate(0) scaleY(0)}}
@keyframes sway{from{transform:rotate(-1.4deg) scale(.985)}to{transform:rotate(1.6deg) scale(1.02)}}
@keyframes fall{0%{transform:rotate(var(--a))}14%{transform:translateY(-1.2vh) rotate(calc(var(--a) + 5deg))}46%{transform:translate(calc(var(--x)*.72),calc(var(--floor)*.34)) rotate(calc(var(--a) + var(--t)*.5))}}
@keyframes turn{0%{transform:none}30%{transform:rotateY(64deg) rotateX(14deg)}58%{transform:rotateY(-46deg) rotateX(38deg)}80%{transform:rotateY(22deg) rotateX(30deg)}}
@keyframes cup{from{opacity:0;transform:scale(.55) rotate(-24deg)}}
@keyframes home{from{transform:translate(var(--x),calc(var(--floor) - var(--u) - 2vh)) rotate(calc(var(--a) + var(--t)))}55%{transform:translate(calc(var(--x)*.4),calc(var(--floor)*.2)) rotate(calc(var(--a) + var(--t)*.35))}}
</style>
</head>
<body class="<?php echo esc_attr( $state . ( $still ? '' : ' now' ) ); ?>">
<div class="sky" aria-hidden="true"><?php echo yf_cmp_unsub_flower( $s ); ?></div>
<main class="w">
	<a class="shop" href="<?php echo esc_url( $home ); ?>"><?php echo $logo ? '<img src="' . esc_url( $logo ) . '" alt="' . esc_attr( $shop ) . '">' : esc_html( $shop ); ?></a>
	<div>
		<h1><?php echo $title; ?></h1>
		<p><?php echo $text; ?></p>
		<?php if ( 'ask' === $state || 'left' === $state ) : ?>
		<form class="do" method="post" action="<?php echo esc_url( $self ); ?>">
			<?php if ( 'ask' === $state ) : ?>
			<button name="do" value="leave"><?php esc_html_e( 'Yes, unsubscribe me', 'yalla-flora' ); ?></button>
			<a href="<?php echo esc_url( $home ); ?>"><?php esc_html_e( 'No, keep my letters', 'yalla-flora' ); ?></a>
			<?php else : ?>
			<button name="do" value="back"><?php esc_html_e( 'I changed my mind', 'yalla-flora' ); ?></button>
			<a href="<?php echo esc_url( $home ); ?>"><?php esc_html_e( 'Back to the shop', 'yalla-flora' ); ?></a>
			<?php endif; ?>
		</form>
		<?php else : ?>
		<div class="do"><a class="go" href="<?php echo esc_url( $home ); ?>"><?php esc_html_e( 'Back to the shop', 'yalla-flora' ); ?></a></div>
		<?php endif; ?>
	</div>
</main>
</body>
</html>
	<?php
	// phpcs:enable
}
