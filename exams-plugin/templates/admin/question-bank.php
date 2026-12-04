<?php
/**
 * Question bank host: categories, search and the question editor
 * (assets/js/builder/builder.js in bank mode).
 *
 * @package YallaExams
 */

use YallaExams\Admin\Builder;

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.Security.NonceVerification -- read-only.
$open_q = isset( $_GET['q'] ) ? absint( $_GET['q'] ) : 0;
// phpcs:enable

$boot = Builder::boot(
	array(
		'mode' => 'bank',
		'open' => $open_q,
	)
);
?>
<div id="yl-bank" class="ye ye-bank" aria-busy="true"><div class="yb-loading"><?php esc_html_e( 'Loading…', 'yalla-exams' ); ?></div></div>
<?php Builder::print_boot( $boot ); ?>
