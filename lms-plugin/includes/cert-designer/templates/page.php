<?php
/**
 * Public verification page of a certificate (for hosts without their own):
 * a verified banner, the certificate as designed, its details, the PDF,
 * share and copy-link actions and a form to check another ID. Revoked and
 * not-found codes get their own banner. Standalone: no theme styles.
 *
 * Expects $ycd from Render\Renderer::page().
 *
 * @package YallaCertDesigner
 */

use Yalla\CertDesigner\Icons\Icons;
use Yalla\CertDesigner\Render\Renderer;

defined( 'ABSPATH' ) || exit;

$ycd_row    = is_array( $ycd['issued'] ) ? $ycd['issued'] : null;
$ycd_host   = $ycd['host'] instanceof \Yalla\CertDesigner\Host ? $ycd['host'] : null;
$ycd_site   = $ycd_host ? (string) $ycd_host->site_name() : wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
$ycd_logo   = $ycd_host ? (string) $ycd_host->logo_url() : '';
$ycd_brand  = $ycd_host ? (array) $ycd_host->brand() : array();
$ycd_accent = sanitize_hex_color( (string) ( $ycd_brand['primary'] ?? '' ) );
$ycd_accent = $ycd_accent ? $ycd_accent : '#0B8A5A';
$ycd_code   = $ycd_row ? (string) $ycd_row['code'] : (string) $ycd['code'];
$ycd_status = $ycd_row ? ( 'revoked' === ( $ycd_row['status'] ?? '' ) ? 'revoked' : 'valid' ) : 'missing';
$ycd_exam   = $ycd_row && 'exam' === ( $ycd_row['kind'] ?? '' );
$ycd_ts     = $ycd_row && ! empty( $ycd_row['date'] ) ? strtotime( $ycd_row['date'] . ' UTC' ) : 0;
$ycd_date   = $ycd_ts ? wp_date( 'j F Y', $ycd_ts ) : '';
$ycd_vars   = $ycd_row ? ( is_array( $ycd['vars'] ) ? $ycd['vars'] : Renderer::vars( $ycd_row, $ycd_host ) ) : array();
if ( $ycd_row && '' !== (string) $ycd['url'] ) {
	$ycd_vars['verify_url'] = (string) $ycd['url'];
}
$ycd_tpl  = $ycd_row ? Renderer::template( null !== $ycd['template'] ? $ycd['template'] : (string) ( $ycd_row['template'] ?? '' ) ) : null;
$ycd_lay  = $ycd_tpl && 'valid' === $ycd_status ? Renderer::layout( $ycd_tpl, $ycd_vars ) : null;
$ycd_rtl  = is_rtl();
$ycd_name = $ycd_row ? (string) $ycd_row['name'] : '';
$ycd_ttl  = $ycd_row ? (string) $ycd_row['title'] : '';
$ycd_ic   = function ( $name, $size = 18, $fill = false ) {
	echo Icons::ui( $name, $size, $fill ); // phpcs:ignore WordPress.Security.EscapeOutput -- SVG built from bundled paths, escaped inside.
};
// The certificate keeps its own look; texts in the page follow the reader's language.
$ycd_iso = function ( $s ) {
	return "\u{2068}" . $s . "\u{2069}";
};
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<title>
<?php
if ( $ycd_row ) {
	/* translators: 1: name 2: course or exam */
	echo esc_html( sprintf( __( '%1$s · %2$s certificate', 'yalla-cert' ), $ycd_name, $ycd_ttl ) );
} else {
	esc_html_e( 'Certificate not found', 'yalla-cert' );
}
?>
</title>
<?php if ( $ycd_row && 'valid' === $ycd_status ) : ?>
<meta property="og:title" content="<?php /* translators: %s: course or exam */ echo esc_attr( sprintf( __( 'Certificate: %s', 'yalla-cert' ), $ycd_ttl ) ); ?>">
<meta property="og:description" content="<?php /* translators: 1: name 2: site */ echo esc_attr( sprintf( __( 'Issued to %1$s by %2$s', 'yalla-cert' ), $ycd_name, $ycd_site ) ); ?>">
<?php endif; ?>
<style>
:root{--ac:<?php echo esc_html( $ycd_accent ); ?>;--bg:#F4F4F2;--card:#FFFFFF;--ink:#141414;--mut:#5F6166;--line:#E3E3E0;--soft:#ECECE9;--ok:#13795B;--ok-bg:#E6F4EE;--bad:#B42318;--bad-bg:#FDECEA;--warn:#9A5B00;--warn-bg:#FFF4E0;--r:14px}
@media (prefers-color-scheme:dark){:root{--bg:#0F0F10;--card:#18181A;--ink:#F2F2F0;--mut:#A3A3A8;--line:#2A2A2D;--soft:#222225;--ok:#4CC38A;--ok-bg:#13261D;--bad:#F97066;--bad-bg:#2A1513;--warn:#F5B65B;--warn-bg:#2A2012}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,Tahoma,"Noto Sans Arabic",sans-serif}
a{color:inherit}
.ycd-ic{display:block;flex:none}
.top{display:flex;align-items:center;gap:12px;max-width:1240px;margin:0 auto;padding:18px 24px}
.top .back{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card);text-decoration:none;color:var(--ink)}
[dir=rtl] .top .back svg{transform:scaleX(-1)}
.logo{display:grid;place-items:center;width:40px;height:40px;border-radius:10px;overflow:hidden;background:var(--soft);font-weight:700}
.logo img{width:100%;height:100%;object-fit:contain}
.tt{display:flex;flex-direction:column;min-width:0}
.tt span{color:var(--mut);font-size:13px}
.tt b{font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
main{max-width:1240px;margin:0 auto;padding:0 24px 48px}
.banner{display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:var(--r);background:var(--ok-bg);color:var(--ink);border:1px solid color-mix(in srgb,var(--ok) 30%,transparent);margin-bottom:20px}
.banner .bic{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--ok);color:#fff;flex:none}
.banner div{display:flex;flex-direction:column;min-width:0;flex:1}
.banner b{font-size:16px}
.banner span{color:var(--mut)}
.banner .pill{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;background:var(--card);color:var(--ok);font-weight:600;font-size:13px;white-space:nowrap}
.banner.bad{background:var(--bad-bg);border-color:color-mix(in srgb,var(--bad) 30%,transparent)}
.banner.bad .bic{background:var(--bad)}
.banner.warn{background:var(--warn-bg);border-color:color-mix(in srgb,var(--warn) 30%,transparent)}
.banner.warn .bic{background:var(--warn)}
.grid{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:20px;align-items:start}
.stage{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px}
.stage .ycd-cert{box-shadow:0 1px 2px rgba(0,0,0,.08),0 10px 30px -18px rgba(0,0,0,.35)}
.stage.portrait{display:flex;justify-content:center}
.stage.portrait .ycd-cert{max-width:620px}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px;margin-bottom:20px}
.card h2{font-size:16px;margin:0 0 12px}
.dl{margin:0 0 16px;display:grid;gap:10px}
.dl div{display:flex;justify-content:space-between;gap:16px;border-bottom:1px solid var(--line);padding-bottom:10px}
.dl div:last-child{border-bottom:0;padding-bottom:0}
.dl dt{color:var(--mut)}
.dl dd{margin:0;font-weight:600;text-align:end;overflow-wrap:anywhere}
.code{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:var(--soft);margin-bottom:14px}
.code span{flex:1;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-weight:600;direction:ltr;text-align:start;overflow-wrap:anywhere}
.code button{display:grid;place-items:center;width:34px;height:34px;border:0;border-radius:8px;background:transparent;color:var(--ink);cursor:pointer}
.code button:hover{background:var(--card)}
.acts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}
.acts.main{grid-template-columns:minmax(0,1fr) auto}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 14px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-weight:600;text-decoration:none;cursor:pointer;text-align:center;white-space:nowrap}
.btn:hover{background:var(--soft)}
.btn.pri{background:var(--ac);border-color:var(--ac);color:#fff}
.btn.pri:hover{filter:brightness(.95)}
.btn.ink{background:var(--ink);border-color:var(--ink);color:var(--card)}
.btn:focus-visible,.code button:focus-visible,.vform input:focus-visible,.top .back:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.toast{margin:8px 0 0;color:var(--ok);font-weight:600;font-size:14px}
.eyebrow{display:block;color:var(--mut);font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;margin-bottom:4px}
:lang(ar) .eyebrow{letter-spacing:0;text-transform:none}
.check p{color:var(--mut);margin:0 0 12px}
.vform{display:flex;gap:8px}
.vform input{flex:1;min-width:0;height:44px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;direction:ltr;text-align:start;text-transform:uppercase}
.vform button{height:44px}
.empty{background:var(--card);border:1px dashed var(--line);border-radius:var(--r);padding:28px;color:var(--mut)}
.foot{margin-top:8px;color:var(--mut);font-size:13px}
@media (max-width:960px){.grid{grid-template-columns:minmax(0,1fr)}.stage{padding:12px}}
@media (max-width:560px){.top{padding:14px 16px}main{padding:0 16px 32px}.banner{flex-wrap:wrap}.banner div{flex:1 1 calc(100% - 56px)}.banner .pill{margin-inline-start:54px}.acts,.acts.main{grid-template-columns:1fr}.stage{padding:8px;border-radius:10px}}
@media print{.top,.side,.banner{display:none}.stage{border:0;padding:0}body{background:#fff}}
<?php
if ( $ycd_lay ) {
	echo Renderer::css( $ycd_lay ); // phpcs:ignore WordPress.Security.EscapeOutput -- CSS built from bundled font addresses and fixed rules.
}
?>
</style>
</head>
<body>
<header class="top">
	<a class="back" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="<?php esc_attr_e( 'Back to the site', 'yalla-cert' ); ?>"><?php $ycd_ic( 'arrow_back', 20 ); ?></a>
	<span class="logo">
	<?php if ( '' !== $ycd_logo ) : ?>
		<img src="<?php echo esc_url( $ycd_logo ); ?>" alt="">
	<?php else : ?>
		<?php echo esc_html( mb_strtoupper( mb_substr( $ycd_site, 0, 1 ) ) ); ?>
	<?php endif; ?>
	</span>
	<div class="tt"><span><?php echo esc_html( $ycd_site . ' · ' . __( 'Certificates', 'yalla-cert' ) ); ?></span><b>
	<?php
	if ( '' !== $ycd_code ) {
		/* translators: %s: certificate ID */
		echo esc_html( sprintf( __( 'Certificate %s', 'yalla-cert' ), $ycd_code ) );
	} else {
		esc_html_e( 'Verify a certificate', 'yalla-cert' );
	}
	?>
	</b></div>
</header>
<main>
<?php if ( 'missing' === $ycd_status && '' !== $ycd_code ) : ?>
	<section class="banner bad" role="status"><span class="bic"><?php $ycd_ic( 'cancel', 22, true ); ?></span><div><b><?php esc_html_e( 'We couldn’t find this certificate', 'yalla-cert' ); ?></b><span>
	<?php
	/* translators: %s: certificate ID */
	echo esc_html( sprintf( __( 'No certificate has the ID %s. Check it for typos and try again.', 'yalla-cert' ), $ycd_iso( $ycd_code ) ) );
	?>
	</span></div></section>
<?php elseif ( 'revoked' === $ycd_status ) : ?>
	<section class="banner warn" role="status"><span class="bic"><?php $ycd_ic( 'block', 22 ); ?></span><div><b><?php esc_html_e( 'This certificate was revoked', 'yalla-cert' ); ?></b><span>
	<?php
	/* translators: 1: site 2: certificate ID */
	echo esc_html( sprintf( __( '%1$s no longer confirms certificate %2$s. Contact them if you have questions.', 'yalla-cert' ), $ycd_iso( $ycd_site ), $ycd_iso( $ycd_code ) ) );
	?>
	</span></div></section>
<?php elseif ( $ycd_row ) : ?>
	<section class="banner" role="status"><span class="bic"><?php $ycd_ic( 'verified', 22, true ); ?></span><div><b><?php esc_html_e( 'Verified certificate', 'yalla-cert' ); ?></b><span>
	<?php
	/* translators: 1: site 2: name 3: date */
	echo esc_html( sprintf( __( 'Issued by %1$s to %2$s on %3$s. Checked against the records just now.', 'yalla-cert' ), $ycd_iso( $ycd_site ), $ycd_iso( $ycd_name ), $ycd_iso( $ycd_date ) ) );
	?>
	</span></div><span class="pill"><?php $ycd_ic( 'check_circle', 16, true ); ?><?php esc_html_e( 'Valid', 'yalla-cert' ); ?></span></section>
<?php endif; ?>

<div class="grid">
	<div class="main">
	<?php if ( $ycd_lay ) : ?>
		<div class="stage<?php echo $ycd_lay['h'] > $ycd_lay['w'] ? ' portrait' : ''; ?>">
		<?php
		$ycd_html = Renderer::html(
			$ycd_tpl,
			$ycd_vars,
			array(
				'css'   => false,
				'id'    => 'ycd-certificate',
				/* translators: %s: name */
				'label' => sprintf( __( 'Certificate of %s', 'yalla-cert' ), $ycd_name ),
			)
		);
		echo $ycd_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Renderer::html() escapes every value.
		?>
		</div>
	<?php elseif ( $ycd_row ) : ?>
		<div class="empty">
		<?php
		if ( 'revoked' === $ycd_status ) {
			esc_html_e( 'A revoked certificate isn’t shown.', 'yalla-cert' );
		} else {
			esc_html_e( 'This certificate’s design is available as a PDF.', 'yalla-cert' );
		}
		?>
		</div>
	<?php else : ?>
		<div class="empty"><?php esc_html_e( 'Enter the ID printed on the certificate (or scan its QR code) to check it.', 'yalla-cert' ); ?></div>
	<?php endif; ?>
	</div>

	<aside class="side">
	<?php if ( $ycd_row ) : ?>
		<section class="card">
			<h2><?php esc_html_e( 'Certificate details', 'yalla-cert' ); ?></h2>
			<dl class="dl">
				<div><dt><?php esc_html_e( 'Issued to', 'yalla-cert' ); ?></dt><dd><?php echo esc_html( $ycd_name ); ?></dd></div>
				<?php if ( '' !== $ycd_ttl ) : ?>
				<div><dt><?php echo $ycd_exam ? esc_html__( 'Exam', 'yalla-cert' ) : esc_html__( 'Course', 'yalla-cert' ); ?></dt><dd><?php echo esc_html( $ycd_ttl ); ?></dd></div>
				<?php endif; ?>
				<?php if ( ! empty( $ycd_row['instructor'] ) ) : ?>
				<div><dt><?php esc_html_e( 'Instructor', 'yalla-cert' ); ?></dt><dd><?php echo esc_html( (string) $ycd_row['instructor'] ); ?></dd></div>
				<?php endif; ?>
				<?php if ( '' !== $ycd_date ) : ?>
				<div><dt><?php esc_html_e( 'Issue date', 'yalla-cert' ); ?></dt><dd><?php echo esc_html( $ycd_date ); ?></dd></div>
				<?php endif; ?>
				<?php if ( ! empty( $ycd_row['score'] ) ) : ?>
				<div><dt><?php esc_html_e( 'Score', 'yalla-cert' ); ?></dt><dd dir="ltr"><?php echo esc_html( (string) $ycd_row['score'] ); ?></dd></div>
				<?php endif; ?>
				<?php if ( ! empty( $ycd_row['grade'] ) ) : ?>
				<div><dt><?php esc_html_e( 'Grade', 'yalla-cert' ); ?></dt><dd><?php echo esc_html( (string) $ycd_row['grade'] ); ?></dd></div>
				<?php endif; ?>
			</dl>
			<div class="code"><?php $ycd_ic( 'qr_code_2', 18 ); ?><span><?php echo esc_html( $ycd_code ); ?></span><button type="button" data-ycd-copy="<?php echo esc_attr( $ycd_code ); ?>" aria-label="<?php esc_attr_e( 'Copy the ID', 'yalla-cert' ); ?>" title="<?php esc_attr_e( 'Copy the ID', 'yalla-cert' ); ?>"><?php $ycd_ic( 'content_copy', 18 ); ?></button></div>
			<?php if ( 'valid' === $ycd_status ) : ?>
			<div class="acts main">
				<?php if ( '' !== (string) $ycd['pdf_url'] ) : ?>
				<a class="btn pri" href="<?php echo esc_url( $ycd['pdf_url'] ); ?>" rel="nofollow"><?php $ycd_ic( 'download', 18 ); ?><?php esc_html_e( 'Download PDF', 'yalla-cert' ); ?></a>
				<?php endif; ?>
				<button class="btn ink" type="button" data-ycd-share data-title="<?php echo esc_attr( $ycd_ttl ); ?>" data-url="<?php echo esc_attr( $ycd['url'] ); ?>"><?php $ycd_ic( 'share', 18 ); ?><?php esc_html_e( 'Share', 'yalla-cert' ); ?></button>
			</div>
			<div class="acts">
				<button class="btn" type="button" data-ycd-copy="<?php echo esc_attr( $ycd['url'] ); ?>"><?php $ycd_ic( 'link', 18 ); ?><?php esc_html_e( 'Copy link', 'yalla-cert' ); ?></button>
				<a class="btn" href="<?php echo esc_url( 'mailto:?subject=' . rawurlencode( $ycd_ttl ) . '&body=' . rawurlencode( (string) $ycd['url'] ) ); ?>"><?php $ycd_ic( 'mail', 18 ); ?><?php esc_html_e( 'Email', 'yalla-cert' ); ?></a>
			</div>
			<?php endif; ?>
			<p class="toast" role="status" aria-live="polite" hidden></p>
		</section>
	<?php endif; ?>
		<section class="card check">
			<span class="eyebrow"><?php esc_html_e( 'Public check', 'yalla-cert' ); ?></span>
			<h2><?php esc_html_e( 'Verify a certificate', 'yalla-cert' ); ?></h2>
			<p>
			<?php
			/* translators: %s: site */
			echo esc_html( sprintf( __( 'Employers and schools can confirm any %s certificate with its ID.', 'yalla-cert' ), $ycd_iso( $ycd_site ) ) );
			?>
			</p>
			<form class="vform" data-ycd-verify data-url="<?php echo esc_attr( $ycd['check_url'] ); ?>" action="<?php echo esc_url( home_url( '/' ) ); ?>" method="get">
				<input id="ycd-code" type="text" name="code" required placeholder="<?php echo esc_attr( '' !== $ycd_code ? $ycd_code : 'YL-2026-00001' ); ?>" aria-label="<?php esc_attr_e( 'Certificate ID', 'yalla-cert' ); ?>" autocomplete="off" spellcheck="false" maxlength="64">
				<button class="btn ink" type="submit"><?php $ycd_ic( 'search', 18 ); ?><?php esc_html_e( 'Verify', 'yalla-cert' ); ?></button>
			</form>
			<p class="foot"><?php esc_html_e( 'Or scan the QR code printed on the certificate.', 'yalla-cert' ); ?></p>
		</section>
	</aside>
</div>
</main>
<script>
(function () {
	var toast = document.querySelector('.toast'), timer = 0;
	function say(t) {
		if (!toast) { return; }
		toast.textContent = t; toast.hidden = false;
		clearTimeout(timer); timer = setTimeout(function () { toast.hidden = true; }, 2400);
	}
	function copy(text) {
		var done = function () { say(<?php echo wp_json_encode( __( 'Copied', 'yalla-cert' ) ); ?>); };
		if (navigator.clipboard && window.isSecureContext) {
			navigator.clipboard.writeText(text).then(done, function () { window.prompt('', text); });
		} else {
			window.prompt('', text);
		}
	}
	document.addEventListener('click', function (e) {
		var c = e.target.closest('[data-ycd-copy]');
		if (c) { copy(c.getAttribute('data-ycd-copy')); return; }
		var s = e.target.closest('[data-ycd-share]');
		if (s) {
			var data = { title: s.getAttribute('data-title'), url: s.getAttribute('data-url') };
			if (navigator.share) { navigator.share(data).catch(function () {}); } else { copy(data.url); }
		}
	});
	var f = document.querySelector('[data-ycd-verify]');
	if (f) {
		f.addEventListener('submit', function (e) {
			var tpl = f.getAttribute('data-url') || '';
			var v = f.elements.code.value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
			if (!tpl || tpl.indexOf('YCDCODE') < 0) { return; }
			e.preventDefault();
			if (v) { window.location.href = tpl.replace('YCDCODE', encodeURIComponent(v)); }
		});
	}
})();
</script>
</body>
</html>
