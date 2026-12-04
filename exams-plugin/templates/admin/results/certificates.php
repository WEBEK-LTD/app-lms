<?php
/**
 * Exam certificates: every certificate issued for an exam, with its PDF,
 * its public page, delete, and a preview of an exam's design.
 *
 * @package YallaExams
 */

use YallaExams\Certificates\Certificates;
use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Models\Exam;
use YallaExams\Results\Filters;
use YallaExams\Results\Question_Reports;
use YallaExams\Results\Results;
use YallaExams\Results\Screens;

defined( 'ABSPATH' ) || exit;

// Certificates that got new codes (random part) after the update: what changed, and old codes on or off.
echo class_exists( '\\Yalla\\CertDesigner\\Codes' ) ? \Yalla\CertDesigner\Codes::notice_html() : ''; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.

$f     = Filters::read();
$paged = isset( $_GET['p'] ) ? max( 1, absint( $_GET['p'] ) ) : 1; // phpcs:ignore WordPress.Security.NonceVerification -- read-only.
$per   = Admin::per_page();
$res   = Certificates::find(
	$f + array(
		'limit'  => $per,
		'offset' => ( $paged - 1 ) * $per,
	)
);
$keep  = Filters::args( $f );
$write = yalla_exams()->gate()->can_write() && current_user_can( 'manage_yalla_exams' );
$here  = Admin::url( 'exams-certificates', $keep + ( $paged > 1 ? array( 'p' => $paged ) : array() ) );
// Exams that issue certificates, for the preview.
$with = array_values(
	array_filter(
		Filters::exams( $f ),
		function ( $e ) {
			$s = Exam::settings( $e->ID );
			return ! empty( $s['cert_on'] ) && Access::can_manage( $e->ID );
		}
	)
);
?>
<div class="yr-hd">
<div><div class="sub"><?php esc_html_e( 'Reports', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Certificates', 'yalla-exams' ); ?></h1></div>
<div class="yr-acts">
	<?php if ( $with ) : ?>
	<span class="yr-menu">
		<button class="yl-btn" type="button" aria-haspopup="true" aria-expanded="false"><?php UI::e_icon( 'eye', 15 ); ?><span><?php esc_html_e( 'Preview a design', 'yalla-exams' ); ?></span><?php UI::e_icon( 'chevron-down', 14 ); ?></button>
		<span class="yr-pop" role="menu">
			<?php foreach ( array_slice( $with, 0, 30 ) as $e ) : ?>
			<a role="menuitem" href="<?php echo esc_url( Certificates::preview_url( $e->ID ) ); ?>" target="_blank" rel="noopener"><?php echo esc_html( $e->post_title ); ?></a>
			<?php endforeach; ?>
		</span>
	</span>
	<?php endif; ?>
</div>
</div>
<?php
Screens::bar( 'exams-certificates', array_intersect_key( $keep, array_flip( array( 'exam', 'course', 'cat', 'from', 'to', 'range' ) ) ), array( 'exams-reports' => array_sum( Question_Reports::open_counts( $f['exams'] ) ) ) );
Filters::form(
	'exams-certificates',
	$f,
	array(
		'search' => __( 'Search ID, name or email…', 'yalla-exams' ),
		'cats'   => false,
	)
);
if ( ! $res['rows'] ) :
	?>
<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'award', 26 ); ?></span><b><?php esc_html_e( 'No certificates yet', 'yalla-exams' ); ?></b><?php esc_html_e( 'Turn on Exam › Email › Issue a certificate. Signed-in students who reach the certificate score get one, and it shows up here.', 'yalla-exams' ); ?></div>
	<?php
	return;
endif;
?>
<div class="yl-tile yr-list">
<div class="yr-tool"><span class="count"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s certificate', '%s certificates', $res['total'], 'yalla-exams' ), number_format_i18n( $res['total'] ) ) ); ?></span></div>
<div class="yl-tbl-wrap"><table class="yl-tbl">
<thead><tr><th><?php esc_html_e( 'Student', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Exam', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Certificate ID', 'yalla-exams' ); ?></th><th class="num"><?php esc_html_e( 'Score', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Issued', 'yalla-exams' ); ?></th><th><span class="screen-reader-text"><?php esc_html_e( 'Actions', 'yalla-exams' ); ?></span></th></tr></thead>
<tbody>
<?php
foreach ( $res['rows'] as $c ) :
	$p    = Certificates::person( $c );
	$name = '' !== (string) $c['name'] ? (string) $c['name'] : $p['name'];
	?>
<tr>
<td><span class="yr-person"><span class="yl-av"><?php echo esc_html( Results::initials( $name ) ); ?></span><span class="t"><b><?php echo esc_html( $name ); ?></b><span><?php echo esc_html( $p['email'] ); ?></span></span></span></td>
<td class="yr-wrap"><?php echo esc_html( get_the_title( (int) $c['exam_id'] ) ); ?></td>
<td><code class="yr-cert-code" dir="ltr"><?php echo esc_html( $c['code'] ); ?></code> <button class="yl-btn ghost" type="button" style="height:28px;padding:0 6px" data-yr-copy="<?php echo esc_attr( $c['code'] ); ?>" aria-label="<?php esc_attr_e( 'Copy the ID', 'yalla-exams' ); ?>"><?php UI::e_icon( 'copy', 14 ); ?></button></td>
<td class="num"><?php echo null !== $c['percent'] && '' !== (string) $c['percent'] ? esc_html( ( (float) $c['percent'] + 0 ) . '%' ) : '—'; ?></td>
<td class="yl-mut yr-num"><?php echo esc_html( Results::when( $c['issued_at'], 'M j, Y' ) ); ?></td>
<td class="yl-actions">
	<?php if ( ! empty( $c['attempt_id'] ) ) : ?>
	<a class="yl-btn ghost" href="<?php echo esc_url( Admin::url( 'results', array( 'attempt' => (int) $c['attempt_id'] ) ) ); ?>" data-tip="<?php esc_attr_e( 'Open the result', 'yalla-exams' ); ?>" aria-label="<?php esc_attr_e( 'Open the result', 'yalla-exams' ); ?>"><?php UI::e_icon( 'bar-chart', 15 ); ?></a>
	<?php endif; ?>
	<a class="yl-btn ghost" href="<?php echo esc_url( Certificates::url( $c ) ); ?>" target="_blank" rel="noopener" data-tip="<?php esc_attr_e( 'Public page', 'yalla-exams' ); ?>" aria-label="<?php esc_attr_e( 'Public page', 'yalla-exams' ); ?>"><?php UI::e_icon( 'external-link', 15 ); ?></a>
	<a class="yl-btn" href="<?php echo esc_url( Certificates::staff_pdf_url( $c ) ); ?>"><?php UI::e_icon( 'download', 15 ); ?><?php esc_html_e( 'PDF', 'yalla-exams' ); ?></a>
	<?php if ( $write && Access::can_manage( (int) $c['exam_id'] ) ) : ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="display:inline">
		<input type="hidden" name="action" value="yalla_exams_cert_delete"><input type="hidden" name="code" value="<?php echo esc_attr( $c['code'] ); ?>"><input type="hidden" name="back" value="<?php echo esc_url( $here ); ?>">
		<?php wp_nonce_field( 'yalla_exams_cert_delete' ); ?>
		<button class="yl-btn ghost danger" type="submit" data-yr-confirm="<?php esc_attr_e( 'Delete this certificate? Its ID will no longer verify.', 'yalla-exams' ); ?>" aria-label="<?php esc_attr_e( 'Delete', 'yalla-exams' ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?></button>
	</form>
	<?php endif; ?>
</td>
</tr>
<?php endforeach; ?>
</tbody></table></div>
<?php
Filters::pager(
	$res['total'],
	$per,
	$paged,
	function ( $n ) use ( $keep ) {
		return Admin::url( 'exams-certificates', $keep + ( $n > 1 ? array( 'p' => $n ) : array() ) );
	}
);
?>
</div>
