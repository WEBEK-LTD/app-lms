<?php
/**
 * Import: brings a Quiz Maker site's data into Yalla Exams.
 *
 * @package YallaExams
 */

use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Import\Quiz_Maker;
use YallaExams\Import\Screen;

defined( 'ABSPATH' ) || exit;

$ye_found  = Quiz_Maker::found();
$ye_scan   = $ye_found ? Quiz_Maker::scan() : array();
$ye_report = Screen::take_report();
$ye_ro     = ! yalla_exams()->gate()->can_write();
$ye_labels = array(
	'question_cat' => __( 'Question categories', 'yalla-exams' ),
	'tag'          => __( 'Question tags', 'yalla-exams' ),
	'question'     => __( 'Questions', 'yalla-exams' ),
	'exam_cat'     => __( 'Exam categories', 'yalla-exams' ),
	'exam'         => __( 'Exams', 'yalla-exams' ),
	'result'       => __( 'Results', 'yalla-exams' ),
	'review'       => __( 'Reviews', 'yalla-exams' ),
	'settings'     => __( 'Settings', 'yalla-exams' ),
);
?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Exam settings', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Import', 'yalla-exams' ); ?></h1></div>
<div class="yl-hd-act"><a class="yl-btn ghost" href="<?php echo esc_url( Admin::url( 'exams-settings' ) ); ?>"><?php UI::e_icon( 'arrow-left', 16 ); ?><?php esc_html_e( 'Back to settings', 'yalla-exams' ); ?></a></div>
</div>

<?php if ( $ye_report ) : ?>
<div class="yl-tile" style="margin-bottom:16px">
	<h2 class="yl-h2"><?php esc_html_e( 'Last import', 'yalla-exams' ); ?></h2>
	<?php if ( empty( $ye_report['count'] ) ) : ?>
	<p class="yl-mut"><?php esc_html_e( 'Nothing new: everything picked was imported before.', 'yalla-exams' ); ?></p>
	<?php else : ?>
	<table class="yl-tbl" style="width:100%"><tbody>
		<?php foreach ( (array) $ye_report['count'] as $ye_k => $ye_n ) : ?>
		<tr><td><?php echo esc_html( $ye_labels[ $ye_k ] ?? $ye_k ); ?></td><td style="text-align:end"><b><?php echo esc_html( number_format_i18n( (int) $ye_n ) ); ?></b></td></tr>
		<?php endforeach; ?>
	</tbody></table>
	<?php endif; ?>
	<?php foreach ( (array) ( $ye_report['notes'] ?? array() ) as $ye_note ) : ?>
	<p class="yl-note" style="display:flex;gap:8px;align-items:flex-start"><?php UI::e_icon( 'info', 16 ); ?><span><?php echo esc_html( $ye_note ); ?></span></p>
	<?php endforeach; ?>
</div>
<?php endif; ?>

<div class="yl-tile">
	<h2 class="yl-h2"><?php esc_html_e( 'From Quiz Maker', 'yalla-exams' ); ?></h2>
	<?php if ( ! $ye_found ) : ?>
	<div class="yl-empty"><?php UI::e_icon( 'import', 28 ); ?><b><?php esc_html_e( 'No Quiz Maker data on this site', 'yalla-exams' ); ?></b><p class="yl-mut"><?php esc_html_e( 'Its tables stay in the database after that plugin is removed. When they are here, this screen finds them.', 'yalla-exams' ); ?></p></div>
	<?php else : ?>
	<p class="yl-mut"><?php esc_html_e( 'Only the data is read: the other plugin doesn’t need to be active. Importing again only adds what is new.', 'yalla-exams' ); ?></p>
	<table class="yl-tbl" style="width:100%;margin:12px 0"><thead><tr><th><?php esc_html_e( 'Found', 'yalla-exams' ); ?></th><th style="text-align:end"><?php esc_html_e( 'Rows', 'yalla-exams' ); ?></th><th style="text-align:end"><?php esc_html_e( 'Imported before', 'yalla-exams' ); ?></th></tr></thead><tbody>
		<?php
		foreach ( array(
			'categories'     => 'question_cat',
			'question_tags'  => 'tag',
			'questions'      => 'question',
			'quizcategories' => 'exam_cat',
			'quizes'         => 'exam',
			'reports'        => 'result',
			'rates'          => 'review',
		) as $ye_t => $ye_k ) :
			?>
		<tr><td><?php echo esc_html( $ye_labels[ $ye_k ] ); ?></td><td style="text-align:end"><?php echo esc_html( number_format_i18n( (int) ( $ye_scan[ $ye_t ] ?? 0 ) ) ); ?></td><td style="text-align:end"><?php echo esc_html( number_format_i18n( count( (array) ( $ye_scan['imported'][ $ye_k ] ?? array() ) ) ) ); ?></td></tr>
		<?php endforeach; ?>
	</tbody></table>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="yalla_exams_qm_import">
		<?php wp_nonce_field( 'yalla_exams_qm_import' ); ?>
		<fieldset style="border:0;padding:0;margin:0;display:grid;gap:8px" <?php disabled( $ye_ro ); ?>>
			<label class="yl-check"><input type="checkbox" name="parts[]" value="settings" checked> <?php esc_html_e( 'General settings and button texts', 'yalla-exams' ); ?></label>
			<label class="yl-check"><input type="checkbox" name="parts[]" value="questions" checked> <?php esc_html_e( 'Question bank: categories, tags and questions', 'yalla-exams' ); ?></label>
			<label class="yl-check"><input type="checkbox" name="parts[]" value="exams" checked> <?php esc_html_e( 'Exams with their categories and settings', 'yalla-exams' ); ?></label>
			<label class="yl-check"><input type="checkbox" name="parts[]" value="results"> <?php esc_html_e( 'Results and reviews (scores only, without the answers given)', 'yalla-exams' ); ?></label>
		</fieldset>
		<div style="display:flex;justify-content:flex-end;padding-top:12px"><button class="yl-btn pri" type="submit" <?php disabled( $ye_ro ); ?>><?php UI::e_icon( 'import', 16 ); ?><?php esc_html_e( 'Import', 'yalla-exams' ); ?></button></div>
	</form>
	<?php endif; ?>
</div>
