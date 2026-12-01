<?php
/**
 * Certificates: issued certificates (search, view, download, re-issue,
 * revoke) and the templates with live previews and the site default.
 *
 * @var \YallaLMS\Core\Settings $settings
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Admin\Certificates_Admin as CA;
use YallaLMS\Courses\Certificates;
use YallaLMS\Courses\Course;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only filters.
$cert_tab = isset( $_GET['tab'] ) && in_array( $_GET['tab'], array( 'templates', 'builder' ), true ) ? sanitize_key( $_GET['tab'] ) : 'issued';
$cert_tab = 'builder' === $cert_tab && ! current_user_can( 'manage_yalla_lms' ) ? 'templates' : $cert_tab;
$search   = isset( $_GET['s'] ) ? sanitize_text_field( wp_unslash( $_GET['s'] ) ) : '';
$paged    = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1;
// phpcs:enable
$scope = Course::ids_for( get_current_user_id(), array( 'publish', 'draft', 'pending', 'private', 'future' ) );
// Exam certificates (Exam › Issue a certificate when passed) of the exams this person manages.
$scope   = null === $scope ? null : array_merge( (array) $scope, (array) \YallaLMS\Exams\Exam_Admin::result_scope( get_current_user_id() ) );
$default = CA::default_template();
$brand   = sanitize_hex_color( (string) $settings->get( 'design.brand_color', '#3DDC97' ) );
$all     = CA::find( '', $scope, 1, 1 );
?>
<div class="yl-hd">
<div><div class="yl-mut" style="font-size:14px"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s certificate issued', '%s certificates issued', $all['total'], 'yalla-lms' ), number_format( $all['total'] ) ) ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Certificates', 'yalla-lms' ); ?></h1></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">
	<?php if ( current_user_can( 'manage_options' ) ) : ?>
	<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => 'certificate' ) ) ); ?>"><?php UI::e_icon( 'settings', 15 ); ?><?php esc_html_e( 'Certificate settings', 'yalla-lms' ); ?></a>
	<?php endif; ?>
</div>
</div>

<div class="yl-tabsbar">
<nav class="yl-ptabs" aria-label="<?php esc_attr_e( 'Certificates', 'yalla-lms' ); ?>">
	<a class="<?php echo 'issued' === $cert_tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'certificates' ) ); ?>"><?php esc_html_e( 'Issued', 'yalla-lms' ); ?> <span><?php echo esc_html( (string) $all['total'] ); ?></span></a>
	<a class="<?php echo 'templates' === $cert_tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'certificates', array( 'tab' => 'templates' ) ) ); ?>"><?php esc_html_e( 'Templates', 'yalla-lms' ); ?> <span><?php echo (int) count( CA::templates() ); ?></span></a>
	<?php if ( current_user_can( 'manage_yalla_lms' ) ) : ?>
	<a class="<?php echo 'builder' === $cert_tab ? 'on' : ''; ?>" href="<?php echo esc_url( Yalla_Admin::url( 'certificates', array( 'tab' => 'builder' ) ) ); ?>"><?php esc_html_e( 'Builder', 'yalla-lms' ); ?> <span><?php echo (int) count( \YallaLMS\Courses\Certificate_Builder::all() ); ?></span></a>
	<?php endif; ?>
</nav>
<?php if ( 'issued' === $cert_tab ) : ?>
<form class="yl-inline" method="get" action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>">
	<input type="hidden" name="page" value="yalla"><input type="hidden" name="view" value="certificates">
	<input class="yl-field" type="search" name="s" value="<?php echo esc_attr( $search ); ?>" placeholder="<?php esc_attr_e( 'ID, student or course', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Search certificates', 'yalla-lms' ); ?>">
	<button class="yl-btn" type="submit"><?php UI::e_icon( 'search', 15 ); ?><?php esc_html_e( 'Search', 'yalla-lms' ); ?></button>
</form>
<?php endif; ?>
</div>

<?php
if ( 'builder' === $cert_tab ) :
	// Certificate builder: the editor is drawn by assets/js/cert-builder.js.
	$yl_boot = array(
		'rest'      => esc_url_raw( rest_url( 'yalla-lms/v1/builder/cert-templates' ) ),
		'nonce'     => wp_create_nonce( 'wp_rest' ),
		'templates' => \YallaLMS\Courses\Certificate_Builder::for_editor_all(),
		'default'   => \YallaLMS\Courses\Certificate_Builder::default_id(),
		'starter'   => \YallaLMS\Courses\Certificate_Builder::starter(),
		'fonts'     => \YallaLMS\Courses\Certificate_Builder::fonts(),
		'readOnly'  => ! yalla_lms()->gate()->can_write(),
		'brand'     => $brand ? $brand : '#3DDC97',
		'images'    => array(
			'logo'      => get_theme_mod( 'custom_logo' ) ? (string) wp_get_attachment_image_url( (int) get_theme_mod( 'custom_logo' ), 'medium' ) : UI::asset( 'img/yalla-icon.svg' ),
			'signature' => (int) $settings->get( 'certificate.signature', 0 ) ? (string) wp_get_attachment_image_url( (int) $settings->get( 'certificate.signature', 0 ), 'medium' ) : '',
		),
		'sample'    => array(
			'student_name' => is_rtl() ? 'سارة أحمد' : 'Sara Ahmed',
			'course_title' => __( 'Course title', 'yalla-lms' ),
			'date'         => wp_date( 'j F Y' ),
			'grade'        => '92%',
			'code'         => 'YL-2026-00042',
			'instructor'   => __( 'Instructor name', 'yalla-lms' ),
			'signature'    => trim( (string) $settings->get( 'certificate.signer_a', '' ) ) ? trim( (string) $settings->get( 'certificate.signer_a', '' ) ) : get_bloginfo( 'name' ),
			'qr'           => Certificates::url( 'YL-2026-00042' ),
			'site_name'    => get_bloginfo( 'name' ),
		),
		'icons'     => array_map(
			function ( $n ) {
				return UI::icon( $n, 16 );
			},
			array_combine(
				array( 'type', 'image', 'line', 'rect', 'ellipse', 'qr', 'signature', 'trash', 'copy', 'plus', 'up', 'down', 'check', 'star' ),
				array( 'type', 'image', 'horizontal-rule', 'rectangle', 'circle', 'qr-code', 'pencil', 'trash-2', 'copy', 'plus', 'arrow-up', 'arrow-down', 'check', 'star' )
			)
		),
	);
	?>
<div id="yl-cert-builder" class="ycbx" aria-busy="true"></div>
	<?php
	wp_add_inline_script( 'yalla-cert-builder', 'window.yallaCertBuilder = ' . wp_json_encode( $yl_boot, JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before' );
	return;
endif;
if ( 'templates' === $cert_tab ) :
	$use  = CA::template_use();
	$site = get_bloginfo( 'name' );
	?>
<div class="yl-cert-tpls">
	<?php foreach ( CA::TEMPLATES as $key => $name ) : ?>
	<div class="yl-tile yl-cert-tpl<?php echo $key === $default ? ' is-default' : ''; ?>">
	<div class="yl-cert-prev<?php echo 'classicportrait' === $key ? ' portrait' : ''; ?>" style="--brand:<?php echo esc_attr( $brand ? $brand : '#3DDC97' ); ?>" aria-hidden="true">
		<article class="yc-cert t-<?php echo esc_attr( $key ); ?>">
		<i class="yc-c tl"></i><i class="yc-c tr"></i><i class="yc-c bl"></i><i class="yc-c br"></i>
		<div class="yc-head"><div class="yc-org"><span class="yc-logo sm"><?php echo esc_html( mb_strtoupper( mb_substr( $site, 0, 1 ) ) ); ?></span><div><b><?php echo esc_html( $site ); ?></b></div></div><div class="yc-id"><span><?php esc_html_e( 'Certificate ID', 'yalla-lms' ); ?></span><b>YL-2026-00042</b></div></div>
		<div class="yc-kicker"><?php esc_html_e( 'Certificate of completion', 'yalla-lms' ); ?></div>
		<p class="yc-small"><?php esc_html_e( 'This certifies that', 'yalla-lms' ); ?></p>
		<h1 class="yc-name"><?php esc_html_e( 'Student Name', 'yalla-lms' ); ?></h1>
		<p class="yc-small"><?php esc_html_e( 'has successfully completed the course', 'yalla-lms' ); ?></p>
		<h2 class="yc-course"><?php esc_html_e( 'Course title', 'yalla-lms' ); ?></h2>
		<dl class="yc-facts"><div><dt><?php esc_html_e( 'Completed', 'yalla-lms' ); ?></dt><dd><?php echo esc_html( wp_date( 'j F Y' ) ); ?></dd></div><div><dt><?php esc_html_e( 'Learning time', 'yalla-lms' ); ?></dt><dd>12 h 30 min</dd></div></dl>
		<div class="yc-foot">
		<div class="yc-sign">
		<?php
		$yl_sig = (int) $settings->get( 'certificate.signature', 0 ); if ( $yl_sig && wp_get_attachment_image_url( $yl_sig, 'medium' ) ) :
			?>
			<img class="yc-sig" src="<?php echo esc_url( wp_get_attachment_image_url( $yl_sig, 'medium' ) ); ?>" alt=""><?php endif; ?><b><?php echo esc_html( trim( (string) $settings->get( 'certificate.signer_a', '' ) ) ? trim( (string) $settings->get( 'certificate.signer_a', '' ) ) : $site ); ?></b><span><?php echo esc_html( trim( (string) $settings->get( 'certificate.signer_b', '' ) ) ? trim( (string) $settings->get( 'certificate.signer_b', '' ) ) : __( 'Issued by', 'yalla-lms' ) ); ?></span></div>
		<div class="yc-seal"><?php UI::e_icon( 'award', 26 ); ?><span><?php echo esc_html( mb_strtoupper( $site ) ); ?><br><?php esc_html_e( 'VERIFIED', 'yalla-lms' ); ?></span></div>
		<div class="yc-qr"><div data-yl-qr="<?php echo esc_attr( Certificates::url( 'YL-2026-00042' ) ); ?>"></div><span><?php esc_html_e( 'Scan to verify', 'yalla-lms' ); ?></span></div>
		</div>
		</article>
	</div>
	<div class="yl-cert-tpl-ft">
		<div><b><?php echo esc_html( $name ); ?></b><span>
		<?php
		$n = (int) ( $use[ $key ] ?? 0 ) + ( $key === $default ? (int) ( $use['default'] ?? 0 ) : 0 );
		/* translators: %d: courses */
		echo esc_html( sprintf( _n( 'Used by %d course', 'Used by %d courses', $n, 'yalla-lms' ), $n ) );
		?>
		</span></div>
		<?php if ( $key === $default ) : ?>
		<span class="yl-tag brand"><?php UI::e_icon( 'check', 13 ); ?><?php esc_html_e( 'Site default', 'yalla-lms' ); ?></span>
		<?php endif; ?>
	</div>
	</div>
	<?php endforeach; ?>
</div>
<div class="yl-tile yl-card" style="margin-top:14px">
	<div class="yl-h2"><?php esc_html_e( 'How courses choose a template', 'yalla-lms' ); ?></div>
	<div class="yl-li"><span class="yl-tag"><?php UI::e_icon( 'award', 13 ); ?></span><div class="t"><b><?php esc_html_e( 'Site default', 'yalla-lms' ); ?></b><span><?php esc_html_e( 'Courses use the default unless their course builder (Additional › Certificate) picks another template or “No certificate”.', 'yalla-lms' ); ?></span></div>
		<?php if ( current_user_can( 'manage_options' ) ) : ?>
		<a class="yl-btn" href="<?php echo esc_url( Yalla_Admin::url( 'settings', array( 'tab' => 'certificate' ) ) ); ?>"><?php esc_html_e( 'Change default', 'yalla-lms' ); ?></a>
		<?php endif; ?>
	</div>
	<div class="yl-li"><span class="yl-tag"><?php UI::e_icon( 'shield-check', 13 ); ?></span><div class="t"><b><?php esc_html_e( 'Verification', 'yalla-lms' ); ?></b><span>
	<?php
	/* translators: 1: example address 2: shortcode */
	echo esc_html( sprintf( __( 'Every certificate has its own public page, %1$s, that confirms it. Put %2$s on any page for an ID check box.', 'yalla-lms' ), str_replace( 'YLID', '{ID}', \YallaLMS\Courses\Certificates::url( 'YLID' ) ), '[yalla_verify_certificate]' ) );
	?>
	</span></div></div>
	<?php if ( (int) ( $use['none'] ?? 0 ) ) : ?>
	<div class="yl-li"><span class="yl-tag"><?php UI::e_icon( 'info', 13 ); ?></span><div class="t"><b><?php /* translators: %d: courses */ echo esc_html( sprintf( _n( '%d course gives no certificate', '%d courses give no certificate', (int) $use['none'], 'yalla-lms' ), (int) $use['none'] ) ); ?></b><span><?php esc_html_e( 'Set to “No certificate” in their course builder.', 'yalla-lms' ); ?></span></div></div>
	<?php endif; ?>
</div>
	<?php
	return;
endif;

/* ------------------------------------------------------------------ issued */
$res = CA::find( $search, $scope, $paged, Yalla_Admin::per_page() );
?>
<div class="yl-tile yl-card">
<?php if ( ! $res['rows'] ) : ?>
	<div class="yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'award', 24 ); ?></span><b><?php echo '' !== $search ? esc_html__( 'No certificates match', 'yalla-lms' ) : esc_html__( 'No certificates yet', 'yalla-lms' ); ?></b><?php echo '' !== $search ? esc_html__( 'Search by the certificate ID, the student’s name or the course.', 'yalla-lms' ) : esc_html__( 'Students get a certificate when they complete a course.', 'yalla-lms' ); ?></div>
<?php else : ?>
<div class="yl-tbl-wrap">
<table class="yl-tbl yl-tbl-min">
	<thead><tr><th><?php esc_html_e( 'Certificate ID', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Student', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Course', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Template', 'yalla-lms' ); ?></th><th><?php esc_html_e( 'Issued', 'yalla-lms' ); ?></th><th></th></tr></thead>
	<tbody>
	<?php
	foreach ( $res['rows'] as $c ) :
		$stu = get_userdata( (int) $c['user_id'] );
		$can = CA::can_manage( (int) $c['course_id'] );
		?>
	<tr>
	<td><code class="yl-code"><?php echo esc_html( $c['code'] ); ?></code></td>
	<td><span class="yl-person sm"><span class="t"><b><?php echo esc_html( $c['name'] ); ?></b><span><?php echo esc_html( $stu ? $stu->user_email : __( 'Account deleted', 'yalla-lms' ) ); ?></span></span></span></td>
	<td class="yl-wrap"><?php echo esc_html( get_the_title( (int) $c['course_id'] ) ); ?><?php echo Certificates::is_exam( $c ) ? ' <span class="yl-tag">' . esc_html__( 'Exam', 'yalla-lms' ) . '</span>' : ''; ?></td>
	<td><span class="yl-tag"><?php echo esc_html( CA::templates()[ $c['template'] ] ?? $c['template'] ); ?></span></td>
	<td><?php echo esc_html( wp_date( 'j M Y', strtotime( $c['issued_at'] . ' UTC' ) ) ); ?></td>
	<td class="yl-actions">
		<div class="yl-row-acts">
		<a class="yl-btn ghost" href="<?php echo esc_url( Certificates::url( $c['code'] ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'eye', 15 ); ?><?php esc_html_e( 'View', 'yalla-lms' ); ?></a>
		<a class="yl-btn ghost yl-icon-btn" href="<?php echo esc_url( Certificates::url( $c['code'] ) ); ?>" target="_blank" rel="noopener" title="<?php esc_attr_e( 'Download PDF from the certificate page', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Download', 'yalla-lms' ); ?>"><?php UI::e_icon( 'download', 16 ); ?></a>
		<?php if ( $can ) : ?>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_cert_reissue"><input type="hidden" name="id" value="<?php echo (int) $c['id']; ?>"><?php wp_nonce_field( 'yalla_cert_reissue' ); ?>
		<button class="yl-btn ghost yl-icon-btn" type="submit" title="<?php esc_attr_e( 'Re-issue with a new ID, the current name and template', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Re-issue', 'yalla-lms' ); ?>" data-yl-confirm="<?php esc_attr_e( 'Re-issue this certificate? The old ID stops verifying and a new one is made with the student’s current name.', 'yalla-lms' ); ?>"><?php UI::e_icon( 'refresh-cw', 16 ); ?></button></form>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_cert_revoke"><input type="hidden" name="id" value="<?php echo (int) $c['id']; ?>"><?php wp_nonce_field( 'yalla_cert_revoke' ); ?>
		<button class="yl-btn ghost yl-icon-btn danger" type="submit" title="<?php esc_attr_e( 'Revoke', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Revoke', 'yalla-lms' ); ?>" data-yl-confirm="<?php esc_attr_e( 'Revoke this certificate? Its page stops verifying it. This can’t be undone.', 'yalla-lms' ); ?>"><?php UI::e_icon( 'trash-2', 16 ); ?></button></form>
		<?php endif; ?>
		</div>
	</td>
	</tr>
	<?php endforeach; ?>
	</tbody>
</table>
</div>
	<?php
	$pages = (int) ceil( $res['total'] / Yalla_Admin::per_page() );
	if ( $pages > 1 ) :
		?>
<div class="yl-pager">
		<?php if ( $paged > 1 ) : ?>
	<a class="yl-btn" href="
			<?php
			echo esc_url(
				Yalla_Admin::url(
					'certificates',
					array(
						's' => $search,
						'p' => $paged - 1,
					)
				)
			);
			?>
							"><?php esc_html_e( 'Previous', 'yalla-lms' ); ?></a>
	<?php endif; ?>
	<span class="yl-mut"><?php echo esc_html( sprintf( /* translators: 1: page 2: pages */ __( 'Page %1$d of %2$d', 'yalla-lms' ), $paged, $pages ) ); ?></span>
		<?php if ( $paged < $pages ) : ?>
	<a class="yl-btn" href="
			<?php
			echo esc_url(
				Yalla_Admin::url(
					'certificates',
					array(
						's' => $search,
						'p' => $paged + 1,
					)
				)
			);
			?>
							"><?php esc_html_e( 'Next', 'yalla-lms' ); ?></a>
	<?php endif; ?>
</div>
	<?php endif; ?>
<?php endif; ?>
</div>
