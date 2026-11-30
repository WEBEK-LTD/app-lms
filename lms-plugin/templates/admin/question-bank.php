<?php
/**
 * Question bank host: categories, search and the question editor
 * (assets/js/exam-builder.js in bank mode).
 *
 * @package YallaLMS
 */

use YallaLMS\Exams\Exam_Admin;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only.
$open_q = isset( $_GET['q'] ) ? absint( $_GET['q'] ) : 0;
// phpcs:enable

$boot = Exam_Admin::boot(
	array(
		'mode' => 'bank',
		'open' => $open_q,
	)
);
?>
<div id="yl-bank" class="ye ye-bank" aria-busy="true"><div class="yb-loading"><?php esc_html_e( 'Loading…', 'yalla-lms' ); ?></div></div>
<?php wp_add_inline_script( 'yalla-exam-builder', 'window.yallaExamBuilder = ' . wp_json_encode( $boot, JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before' ); ?>
