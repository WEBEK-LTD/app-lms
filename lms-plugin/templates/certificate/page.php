<?php
/**
 * Certificate page: the certificate, a verification banner, details,
 * download (print to PDF), share and a public ID check.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Courses\Certificates;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Builder_Rest;

defined( 'ABSPATH' ) || exit;

$code    = (string) get_query_var( Certificates::QUERY );
$row     = Certificates::current(); // Found once by the public lookup (Certificates::template()).
$code    = $row ? (string) $row['code'] : $code;
$s       = yalla_lms()->settings();
$brand   = sanitize_hex_color( (string) $s->get( 'design.brand_color', '#3DDC97' ) );
$brand   = $brand ? $brand : '#3DDC97';
$theme   = (string) $s->get( 'design.default_theme', 'Dark' );
$site    = get_bloginfo( 'name' );
$logo    = \YallaLMS\Core\Design::logo_url(); // Settings › Design › Brand Logo, else the Site Logo.
$mine    = $row && get_current_user_id() === (int) $row['user_id'];
$url     = $row ? Certificates::url( $row['code'] ) : '';
$tpl     = $row ? $row['template'] : 'noirlandscape';
$is_exam = $row && Certificates::is_exam( $row );
// A template from the certificate designer ("custom-{id}" / "design-{slug}"), drawn by its renderer.
$design      = $row && Certificates::designed( $row );
$design_vars = $design ? Certificates::design_vars( $row ) : array();
$design_lay  = $design ? \Yalla\CertDesigner\Render\Renderer::layout( $tpl, $design_vars ) : null;
$design      = $design && $design_lay;
// Else a template from the old certificate builder ("custom-{id}"); a deleted one falls back to Noir Landscape.
$custom = ! $design && 0 === strpos( (string) $tpl, 'custom-' ) ? \YallaLMS\Courses\Certificate_Builder::get( (int) substr( $tpl, 7 ) ) : null;
if ( ! $design && ! $custom && ! in_array( $tpl, array( 'noirlandscape', 'classicportrait', 'minimallandscape' ), true ) ) {
	$tpl = 'noirlandscape';
}
$course_title = $row ? Certificates::public_title( (int) $row['course_id'] ) : '';
$author       = $row ? get_userdata( (int) get_post_field( 'post_author', (int) $row['course_id'] ) ) : null;
$signer       = trim( (string) $s->get( 'certificate.signer_a', '' ) );
$signer_title = trim( (string) $s->get( 'certificate.signer_b', '' ) );
$issued       = $row ? strtotime( $row['issued_at'] . ' UTC' ) : 0;
$linkedin     = $row ? add_query_arg(
	array(
		'startTask'        => 'CERTIFICATION_NAME',
		'name'             => $course_title,
		'organizationName' => $site,
		'issueYear'        => gmdate( 'Y', $issued ),
		'issueMonth'       => gmdate( 'n', $issued ),
		'certUrl'          => $url,
		'certId'           => $row['code'],
	),
	'https://www.linkedin.com/profile/add'
) : '';
\YallaLMS\Core\Design::enqueue_fonts();
if ( $custom ) {
	// The fonts this builder template's texts use (they can differ from the site fonts).
	$yl_cert_fonts = \YallaLMS\Core\Design::font_families_url( wp_list_pluck( wp_list_filter( (array) $custom['elements'], array( 'type' => 'text' ) ), 'font' ) );
	if ( $yl_cert_fonts ) {
		wp_enqueue_style( 'yalla-cert-fonts', $yl_cert_fonts, array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- Google Fonts.
	}
}
wp_enqueue_style( 'yalla-cert', UI::asset( 'css/certificate.css' ), array(), YALLA_LMS_VERSION );
if ( ! $design ) {
	wp_enqueue_script( 'yalla-qr', UI::asset( 'vendor/qrcode/qrcode.js' ), array(), '1.4.4', true );
}
?><!doctype html>
<html <?php language_attributes(); ?> data-yl-theme="<?php echo esc_attr( 'Light' === $theme ? 'light' : ( 'Auto' === $theme ? 'auto' : 'dark' ) ); ?>">
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?php echo esc_html( $row ? sprintf( /* translators: 1: name 2: course */ __( '%1$s · %2$s certificate', 'yalla-lms' ), $row['name'], $course_title ) : __( 'Certificate not found', 'yalla-lms' ) ); ?></title>
<?php if ( $row ) : ?>
<meta property="og:title" content="<?php echo esc_attr( sprintf( /* translators: %s: course */ __( 'Certificate of completion: %s', 'yalla-lms' ), $course_title ) ); ?>">
<meta property="og:description" content="<?php echo esc_attr( sprintf( /* translators: 1: name 2: site */ __( 'Issued to %1$s by %2$s', 'yalla-lms' ), $row['name'], $site ) ); ?>">
<?php endif; ?>
<?php wp_head(); ?>
<?php \YallaLMS\Core\Design::head(); ?>
<?php if ( $custom ) : ?>
<style><?php echo wp_strip_all_tags( \YallaLMS\Courses\Certificate_Builder::print_css( $custom ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- numbers from a cleaned template. ?></style>
<?php endif; ?>
<?php if ( $design ) : ?>
<style><?php echo wp_strip_all_tags( \Yalla\CertDesigner\Render\Renderer::css( $design_lay ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- fixed rules and bundled font addresses. ?></style>
<?php endif; ?>
</head>
<body <?php body_class( 'yl-cert-page' ); ?>>
<header class="yc-top">
<a class="yc-back" href="<?php echo esc_url( is_user_logged_in() ? home_url( '/' ) : home_url( '/' ) ); ?>" aria-label="<?php esc_attr_e( 'Back', 'yalla-lms' ); ?>"><?php UI::e_icon( 'arrow-left', 18 ); ?></a>
<span class="yc-logo">
<?php
if ( $logo ) :
	?>
	<img src="<?php echo esc_url( $logo ); ?>" alt="">
	<?php
else :
	?>
	<?php echo esc_html( mb_strtoupper( mb_substr( $site, 0, 1 ) ) ); ?><?php endif; ?></span>
<div class="yc-tt"><span><?php echo esc_html( $site . ' · ' . __( 'Certificates', 'yalla-lms' ) ); ?></span><b><?php echo $row ? esc_html( sprintf( /* translators: %s: code */ __( 'Certificate %s', 'yalla-lms' ), $row['code'] ) ) : esc_html__( 'Certificate not found', 'yalla-lms' ); ?></b></div>
</header>

<main class="yc-wrap">
<?php if ( ! $row ) : ?>
<section class="yc-banner bad"><span class="yc-bic"><?php UI::e_icon( 'x', 22 ); ?></span><div><b><?php esc_html_e( 'We couldn’t find this certificate', 'yalla-lms' ); ?></b><span><?php echo esc_html( sprintf( /* translators: %s: code */ __( 'No certificate has the ID %s. Check it for typos and try again.', 'yalla-lms' ), strtoupper( $code ) ) ); ?></span></div></section>
<?php else : ?>
<section class="yc-banner"><span class="yc-bic"><?php UI::e_icon( 'circle-check', 22 ); ?></span><div><b><?php esc_html_e( 'Verified certificate', 'yalla-lms' ); ?></b><span><?php echo esc_html( sprintf( /* translators: 1: site 2: name 3: date */ __( 'Issued by %1$s to %2$s on %3$s. Checked against our records just now.', 'yalla-lms' ), "\u{2068}" . $site . "\u{2069}", "\u{2068}" . $row['name'] . "\u{2069}", "\u{2068}" . wp_date( 'j F Y', $issued ) . "\u{2069}" ) ); ?></span></div><span class="yc-valid"><?php UI::e_icon( 'shield-check', 15 ); ?><?php esc_html_e( 'Valid · does not expire', 'yalla-lms' ); ?></span></section>
<?php endif; ?>

<div class="yc-grid">
	<?php if ( $row ) : ?>
	<div class="yc-stage<?php echo $custom || $design ? ' is-custom' : ''; ?>">
		<?php
		if ( $design ) :
			$design_html = \Yalla\CertDesigner\Render\Renderer::html(
				$tpl,
				$design_vars,
				array(
					'css'   => false,
					'id'    => 'yl-certificate',
					'label' => __( 'Certificate', 'yalla-lms' ),
				)
			);
			echo $design_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Renderer::html() escapes every value.
		elseif ( $custom ) :
			echo \YallaLMS\Courses\Certificate_Builder::render( $custom, \YallaLMS\Courses\Certificate_Builder::values( $row, $custom ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
		else :
			?>
	<article class="yc-cert t-<?php echo esc_attr( $tpl ); ?>" id="yl-certificate" aria-label="<?php esc_attr_e( 'Certificate', 'yalla-lms' ); ?>">
	<i class="yc-c tl"></i><i class="yc-c tr"></i><i class="yc-c bl"></i><i class="yc-c br"></i>
	<div class="yc-head">
	<div class="yc-org"><span class="yc-logo sm">
			<?php
			if ( $logo ) :
				?>
			<img src="<?php echo esc_url( $logo ); ?>" alt="">
				<?php
else :
	?>
			<?php echo esc_html( mb_strtoupper( mb_substr( $site, 0, 1 ) ) ); ?><?php endif; ?></span><div><b><?php echo esc_html( $site ); ?></b>
			<?php
			if ( get_bloginfo( 'description' ) ) :
				?>
	<span><?php echo esc_html( get_bloginfo( 'description' ) ); ?></span><?php endif; ?></div></div>
	<div class="yc-id"><span><?php esc_html_e( 'Certificate ID', 'yalla-lms' ); ?></span><b><?php echo esc_html( $row['code'] ); ?></b></div>
	</div>
	<div class="yc-kicker"><?php esc_html_e( 'Certificate of completion', 'yalla-lms' ); ?></div>
	<p class="yc-small"><?php esc_html_e( 'This certifies that', 'yalla-lms' ); ?></p>
	<h1 class="yc-name"<?php echo UI::lang_attr( $row['name'] ); // phpcs:ignore WordPress.Security.EscapeOutput -- a fixed attribute. ?>><?php echo esc_html( $row['name'] ); ?></h1>
	<p class="yc-small"><?php echo $is_exam ? esc_html__( 'has passed the exam', 'yalla-lms' ) : esc_html__( 'has successfully completed the course', 'yalla-lms' ); ?></p>
	<h2 class="yc-course"><?php echo esc_html( $course_title ); ?></h2>
	<dl class="yc-facts">
			<?php
			foreach ( Certificates::facts( $row ) as $k => $v ) :
				?>
		<div><dt><?php echo esc_html( $k ); ?></dt><dd><?php echo esc_html( $v ); ?></dd></div><?php endforeach; ?></dl>
	<div class="yc-foot">
			<?php
			if ( $author ) :
				?>
			<div class="yc-sign"><b><?php echo esc_html( Builder_Rest::user_name( $author ) ); ?></b><span><?php esc_html_e( 'Course instructor', 'yalla-lms' ); ?></span></div><?php endif; ?>
	<div class="yc-sign">
			<?php
			$sig = (int) $s->get( 'certificate.signature', 0 );
			$sig = $sig ? wp_get_attachment_image_url( $sig, 'medium' ) : '';
			if ( $sig ) :
				?>
		<img class="yc-sig" src="<?php echo esc_url( $sig ); ?>" alt="<?php esc_attr_e( 'Signature', 'yalla-lms' ); ?>">
			<?php endif; ?>
		<b><?php echo esc_html( '' !== $signer ? $signer : $site ); ?></b><span><?php echo esc_html( '' !== $signer_title ? $signer_title : __( 'Issued by', 'yalla-lms' ) ); ?></span></div>
	<div class="yc-seal" aria-hidden="true"><?php UI::e_icon( 'award', 26 ); ?><span><?php echo esc_html( mb_strtoupper( $site ) ); ?><br><?php esc_html_e( 'VERIFIED', 'yalla-lms' ); ?></span></div>
	<div class="yc-qr"><div data-yl-qr="<?php echo esc_attr( $url ); ?>"></div><span><?php esc_html_e( 'Scan to verify', 'yalla-lms' ); ?></span></div>
	</div>
	</article>
		<?php endif; ?>
	</div>
	<?php endif; ?>

	<aside class="yc-side">
	<?php if ( $row ) : ?>
	<section class="yc-card">
	<h3><?php esc_html_e( 'Certificate details', 'yalla-lms' ); ?></h3>
	<dl class="yc-dl">
	<div><dt><?php esc_html_e( 'Issued to', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( $row['name'] ); ?></dd></div>
	<div><dt><?php echo $is_exam ? esc_html__( 'Exam', 'yalla-lms' ) : esc_html__( 'Course', 'yalla-lms' ); ?></dt><dd>
		<?php
		if ( '' !== $course_title ) :
			?>
		<a href="<?php echo esc_url( get_permalink( (int) $row['course_id'] ) ); ?>"><?php echo esc_html( $course_title ); ?></a>
			<?php
else :
	?>
		—<?php endif; ?></dd></div>
		<?php
		if ( $author ) :
			?>
			<div><dt><?php esc_html_e( 'Instructor', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( Builder_Rest::user_name( $author ) ); ?></dd></div><?php endif; ?>
	<div><dt><?php esc_html_e( 'Issue date', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( wp_date( 'j M Y', $issued ) ); ?></dd></div>
	</dl>
	<div class="yc-code"><?php UI::e_icon( 'award', 16 ); ?><span><?php echo esc_html( $row['code'] ); ?></span><button type="button" data-yl-copy="<?php echo esc_attr( $row['code'] ); ?>" aria-label="<?php esc_attr_e( 'Copy ID', 'yalla-lms' ); ?>"><?php UI::e_icon( 'copy', 15 ); ?></button></div>
	<div class="yc-acts">
		<?php if ( $design ) : ?>
	<a class="yc-btn brand" href="<?php echo esc_url( add_query_arg( 'pdf', 1, $url ) ); ?>" rel="nofollow"><?php UI::e_icon( 'download', 17 ); ?><?php esc_html_e( 'Download PDF', 'yalla-lms' ); ?></a>
	<?php else : ?>
	<button class="yc-btn brand" type="button" data-yl-print><?php UI::e_icon( 'download', 17 ); ?><?php esc_html_e( 'Download PDF', 'yalla-lms' ); ?></button>
	<?php endif; ?>
	<button class="yc-btn dark" type="button" data-yl-share data-title="<?php echo esc_attr( $course_title ); ?>" data-url="<?php echo esc_attr( $url ); ?>"><?php UI::e_icon( 'link', 17 ); ?><?php esc_html_e( 'Share', 'yalla-lms' ); ?></button>
	</div>
	<div class="yc-acts three">
	<button class="yc-btn ghost" type="button" data-yl-copy="<?php echo esc_attr( $url ); ?>"><?php UI::e_icon( 'link', 15 ); ?><?php esc_html_e( 'Copy link', 'yalla-lms' ); ?></button>
	<a class="yc-btn ghost" href="<?php echo esc_url( 'mailto:?subject=' . rawurlencode( $course_title ) . '&body=' . rawurlencode( $url ) ); ?>"><?php UI::e_icon( 'mail', 15 ); ?><?php esc_html_e( 'Email', 'yalla-lms' ); ?></a>
		<?php
		if ( $mine ) :
			?>
			<a class="yc-btn ghost" href="<?php echo esc_url( $linkedin ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'user-plus', 15 ); ?><?php esc_html_e( 'Add to LinkedIn', 'yalla-lms' ); ?></a><?php endif; ?>
	</div>
	<p class="yc-toast" role="status" hidden></p>
	</section>
	<?php endif; ?>
	<section class="yc-card yc-check">
	<span class="yc-eyebrow"><?php esc_html_e( 'Public check', 'yalla-lms' ); ?></span>
	<h3><?php esc_html_e( 'Verify a certificate', 'yalla-lms' ); ?></h3>
	<p><?php echo esc_html( sprintf( /* translators: %s: site */ __( 'Employers and schools can confirm any %s certificate with its ID.', 'yalla-lms' ), $site ) ); ?></p>
	<form class="yc-vform" data-yl-verify data-url="<?php echo esc_attr( Certificates::url( 'YLCODE' ) ); ?>">
	<?php UI::e_icon( 'search', 17 ); ?><input type="text" name="code" placeholder="<?php echo esc_attr( $row ? $row['code'] : 'YL-2026-00001' ); ?>" aria-label="<?php esc_attr_e( 'Certificate ID', 'yalla-lms' ); ?>" autocomplete="off" spellcheck="false"><button type="submit"><?php esc_html_e( 'Verify', 'yalla-lms' ); ?></button>
	</form>
	<small><?php esc_html_e( 'Or scan the QR code printed on the certificate.', 'yalla-lms' ); ?>
	<?php if ( Certificates::verify_url() ) : ?>
		<a href="<?php echo esc_url( Certificates::verify_url() ); ?>"><?php esc_html_e( 'Open the verification page', 'yalla-lms' ); ?></a>
	<?php endif; ?></small>
	</section>
	</aside>
</div>
</main>
<script>
(function () {
	function qr() {
	document.querySelectorAll('[data-yl-qr]').forEach(function (el) {
		if (!window.qrcode) return;
		var q = window.qrcode(0, 'M'); q.addData(el.getAttribute('data-yl-qr')); q.make();
		el.innerHTML = q.createSvgTag({ cellSize: 3, margin: 0, scalable: true });
	});
	}
	if (document.readyState === 'complete') qr(); else window.addEventListener('load', qr);
	var toast = document.querySelector('.yc-toast');
	function say(t) { if (!toast) return; toast.textContent = t; toast.hidden = false; setTimeout(function () { toast.hidden = true; }, 2400); }
	function copy(text) {
	var done = function () { say(<?php echo wp_json_encode( __( 'Copied', 'yalla-lms' ) ); ?>); };
	if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { window.prompt('', text); });
	else window.prompt('', text);
	}
	document.addEventListener('click', function (e) {
	var c = e.target.closest('[data-yl-copy]'); if (c) copy(c.getAttribute('data-yl-copy'));
	if (e.target.closest('[data-yl-print]')) window.print();
	var sh = e.target.closest('[data-yl-share]');
	if (sh) {
		var data = { title: sh.getAttribute('data-title'), url: sh.getAttribute('data-url') };
		if (navigator.share) navigator.share(data).catch(function () {}); else copy(data.url);
	}
	});
	var vf = document.querySelector('[data-yl-verify]');
	if (vf) vf.addEventListener('submit', function (e) {
	e.preventDefault(); var v = vf.code.value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
	if (v) window.location.href = vf.getAttribute('data-url').replace('YLCODE', encodeURIComponent(v));
	});
})();
</script>
<?php wp_footer(); ?>
</body>
</html>
