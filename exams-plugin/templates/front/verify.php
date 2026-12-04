<?php
/**
 * Certificate check: a code, then what it belongs to.
 *
 * @var array      $a     Attributes (title).
 * @var string     $code  Code asked for.
 * @var array|null $found kind, name, title, date, percent, url, passed.
 * @var string     $here  This page.
 * @package YallaExams
 */

use YallaExams\Core\UI;
use YallaExams\Frontend\View;

defined( 'ABSPATH' ) || exit;

$yx_id = $a['_uid'];
?>
<?php echo View::head( isset( $a['title'] ) && '' !== (string) $a['title'] ? (string) $a['title'] : __( 'Check a certificate', 'yalla-exams' ), __( 'Enter the code printed on the certificate or the result.', 'yalla-exams' ), 'shield-check' ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
<form class="yxf-verify" method="get" action="<?php echo esc_url( $here ); ?>" role="search">
	<?php echo $here ? UI::query_fields( $here, array( 'code' ) ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput -- hidden fields, escaped inside. ?>
	<label class="screen-reader-text" for="<?php echo esc_attr( $yx_id . '-code' ); ?>"><?php esc_html_e( 'Certificate code', 'yalla-exams' ); ?></label>
	<input class="yxf-input" id="<?php echo esc_attr( $yx_id . '-code' ); ?>" name="code" value="<?php echo esc_attr( $code ); ?>" placeholder="K7QF-29TX" autocomplete="off" spellcheck="false" dir="ltr" maxlength="40" required>
	<button type="submit" class="yxf-btn yxf-btn-pri"<?php echo ! empty( $a['_edit'] ) ? ' disabled' : ''; ?>><?php UI::e_icon( 'search', 17 ); ?><span><?php esc_html_e( 'Check', 'yalla-exams' ); ?></span></button>
</form>
<?php if ( '' !== $code ) : ?>
	<div class="yxf-verify-out" role="status">
	<?php if ( $found ) : ?>
		<div class="yxf-vcard is-ok">
			<span class="yxf-vcard-ic" aria-hidden="true"><?php UI::e_icon( 'shield-check', 26 ); ?></span>
			<div>
				<p class="yxf-eyebrow"><?php echo 'certificate' === $found['kind'] ? esc_html__( 'Valid certificate', 'yalla-exams' ) : esc_html__( 'Valid result', 'yalla-exams' ); ?></p>
				<h3 class="yxf-h3"><?php echo esc_html( $found['title'] ); ?></h3>
				<dl class="yxf-facts">
					<div><dt><?php esc_html_e( 'Issued to', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( $found['name'] ); ?></dd></div>
					<div><dt><?php esc_html_e( 'Date', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( $found['date'] ); ?></dd></div>
					<?php if ( '' !== $found['percent'] ) : ?>
					<div><dt><?php esc_html_e( 'Score', 'yalla-exams' ); ?></dt><dd><?php echo esc_html( $found['percent'] ); ?></dd></div>
					<?php endif; ?>
					<?php if ( 'result' === $found['kind'] ) : ?>
					<div><dt><?php esc_html_e( 'Result', 'yalla-exams' ); ?></dt><dd><?php echo $found['passed'] ? esc_html__( 'Passed', 'yalla-exams' ) : esc_html__( 'Not passed', 'yalla-exams' ); ?></dd></div>
					<?php endif; ?>
					<div><dt><?php esc_html_e( 'Code', 'yalla-exams' ); ?></dt><dd><code dir="ltr"><?php echo esc_html( strtoupper( $code ) ); ?></code></dd></div>
				</dl>
				<?php if ( '' !== $found['url'] ) : ?>
				<a class="yxf-btn" href="<?php echo esc_url( $found['url'] ); ?>"><?php esc_html_e( 'View the certificate', 'yalla-exams' ); ?></a>
				<?php endif; ?>
			</div>
		</div>
	<?php else : ?>
		<div class="yxf-vcard is-bad">
			<span class="yxf-vcard-ic" aria-hidden="true"><?php UI::e_icon( 'triangle-alert', 26 ); ?></span>
			<div>
				<h3 class="yxf-h3"><?php esc_html_e( 'No match', 'yalla-exams' ); ?></h3>
				<p><?php esc_html_e( 'No certificate or result has this code. Check the characters and try again.', 'yalla-exams' ); ?></p>
			</div>
		</div>
	<?php endif; ?>
	</div>
<?php endif; ?>
