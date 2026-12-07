<?php
/**
 * Import: brings a Quiz Maker site's data into Yalla Exams. The page sends one
 * quiz at a time, step by step (assets/js/core/import.js); Import\Quiz_Maker
 * does the work.
 *
 * @package YallaExams
 */

use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Import\Quiz_Maker;
use YallaExams\Import\Screen;

defined( 'ABSPATH' ) || exit;

$ye_found   = Quiz_Maker::found();
$ye_scan    = $ye_found ? Quiz_Maker::scan() : array();
$ye_quizzes = $ye_found ? Quiz_Maker::quizzes() : array();
$ye_ro      = ! yalla_exams()->gate()->can_write() || ! Screen::allowed();
?>
<div class="yl-hd"><div><div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Exam settings', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Import', 'yalla-exams' ); ?></h1></div>
<div class="yl-hd-act"><a class="yl-btn ghost" href="<?php echo esc_url( Admin::url( 'exams-settings' ) ); ?>"><?php UI::e_icon( 'arrow-left', 16 ); ?><?php esc_html_e( 'Back to settings', 'yalla-exams' ); ?></a></div>
</div>

<?php if ( ! yalla_exams()->gate()->can_write() ) : ?>
<div class="yl-alert b" role="alert"><?php UI::e_icon( 'triangle-alert', 17 ); ?><span><?php esc_html_e( 'Your Yallapp plan for Yalla Exams isn’t active, so nothing can be imported until you renew it.', 'yalla-exams' ); ?></span></div>
<?php endif; ?>

<?php if ( ! $ye_found ) : ?>
<div class="yl-tile yl-empty"><?php UI::e_icon( 'import', 28 ); ?><b><?php esc_html_e( 'No Quiz Maker data on this site', 'yalla-exams' ); ?></b><p class="yl-mut"><?php esc_html_e( 'Its tables stay in the database after that plugin is removed. When they are here, this screen finds them.', 'yalla-exams' ); ?></p></div>
	<?php
	return;
endif;
?>

<template data-yq-ic="pencil"><?php UI::e_icon( 'pencil', 15 ); ?></template>
<div class="yq-grid" data-yq>
<div class="yl-tile yl-form">
	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Quiz Maker on this site', 'yalla-exams' ); ?></h2></div>
	<div class="yq-tot">
		<?php
		foreach ( array(
			'quizes'     => __( 'Quizzes', 'yalla-exams' ),
			'questions'  => __( 'Questions', 'yalla-exams' ),
			'categories' => __( 'Question categories', 'yalla-exams' ),
			'reports'    => __( 'Results', 'yalla-exams' ),
			'rates'      => __( 'Reviews', 'yalla-exams' ),
		) as $ye_k => $ye_label ) :
			?>
		<div class="yq-n"><b><?php echo esc_html( number_format_i18n( (int) ( $ye_scan[ $ye_k ] ?? 0 ) ) ); ?></b><span><?php echo esc_html( $ye_label ); ?></span></div>
		<?php endforeach; ?>
	</div>
	<div class="yq-what">
		<div>
			<div class="yq-wh"><?php UI::e_icon( 'circle-check', 16 ); ?><?php esc_html_e( 'What comes over', 'yalla-exams' ); ?></div>
			<ul>
				<li><?php esc_html_e( 'Quizzes as exams, with their settings, categories and images', 'yalla-exams' ); ?></li>
				<li><?php esc_html_e( 'Every question type, fill in the blanks, lists and matching included, with categories and tags', 'yalla-exams' ); ?></li>
				<li><?php esc_html_e( 'Results with each answer the student gave and its mark', 'yalla-exams' ); ?></li>
				<li><?php esc_html_e( 'Certificate settings and the certificates already given', 'yalla-exams' ); ?></li>
				<li><?php esc_html_e( 'Reviews, general settings and button texts', 'yalla-exams' ); ?></li>
			</ul>
		</div>
		<div>
			<div class="yq-wh"><?php UI::e_icon( 'info', 16 ); ?><?php esc_html_e( 'Good to know', 'yalla-exams' ); ?></div>
			<ul>
				<li><?php esc_html_e( 'Quiz Maker’s data is only read, never changed or deleted. It doesn’t need to be active.', 'yalla-exams' ); ?></li>
				<li><?php esc_html_e( 'You can run it again: what was imported before is skipped, and new results are added.', 'yalla-exams' ); ?></li>
				<li><?php esc_html_e( 'No email or message is sent to students.', 'yalla-exams' ); ?></li>
				<li><?php esc_html_e( 'Scores stay exactly as Quiz Maker gave them.', 'yalla-exams' ); ?></li>
				<li><?php esc_html_e( 'Each certificate gets a new, safer code. Quiz Maker’s code is kept with it as its old code.', 'yalla-exams' ); ?></li>
			</ul>
		</div>
	</div>

	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Quizzes', 'yalla-exams' ); ?><span class="yl-tag" data-yq-chosen>0</span></h2>
		<label class="yq-all"><input type="checkbox" data-yq-all><span><?php esc_html_e( 'All', 'yalla-exams' ); ?></span></label></div>
	<div class="yq-list" role="group" aria-label="<?php esc_attr_e( 'Quizzes', 'yalla-exams' ); ?>">
		<?php foreach ( $ye_quizzes as $ye_q ) : ?>
		<label class="yq-item">
			<input type="checkbox" name="yq_quiz" value="<?php echo (int) $ye_q['id']; ?>" data-results="<?php echo (int) $ye_q['results']; ?>"<?php checked( ! $ye_q['imported'] ); ?>>
			<span class="t" dir="auto"><?php echo esc_html( '' !== $ye_q['title'] ? $ye_q['title'] : __( '(no title)', 'yalla-exams' ) ); ?></span>
			<span class="m">
				<?php
				/* translators: 1: questions 2: results */
				echo esc_html( sprintf( __( 'Questions: %1$d · Results: %2$d', 'yalla-exams' ), $ye_q['questions'], $ye_q['results'] ) );
				?>
			</span>
			<?php if ( ! $ye_q['published'] ) : ?>
			<span class="yl-tag"><?php esc_html_e( 'Draft', 'yalla-exams' ); ?></span>
			<?php endif; ?>
			<?php if ( $ye_q['imported'] ) : ?>
			<span class="yl-tag ok"><?php esc_html_e( 'Imported', 'yalla-exams' ); ?></span>
			<?php endif; ?>
		</label>
		<?php endforeach; ?>
	</div>

	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Options', 'yalla-exams' ); ?></h2></div>
	<?php
	foreach ( array(
		'bank'     => array( __( 'The whole question bank', 'yalla-exams' ), __( 'Also the questions no quiz uses. The quizzes’ own questions always come with them.', 'yalla-exams' ), true ),
		'results'  => array( __( 'Results and reviews', 'yalla-exams' ), __( 'Each result with the answers given, its marks and its date. Results of students who no longer have an account stay as guest results.', 'yalla-exams' ), true ),
		'certs'    => array( __( 'Certificates Quiz Maker gave', 'yalla-exams' ), __( 'A Yalla Exams certificate for each one, dated as it was. Guests had no account, so their old certificate file stays linked to their result.', 'yalla-exams' ), true ),
		'earned'   => array( __( 'Certificates for every result that reached the certificate score', 'yalla-exams' ), __( 'Also for results Quiz Maker didn’t send a certificate for. Off: only the certificates that were given.', 'yalla-exams' ), false ),
		'settings' => array( __( 'General settings and button texts', 'yalla-exams' ), __( 'Replaces the matching Yalla Exams settings with Quiz Maker’s.', 'yalla-exams' ), true ),
	) as $ye_k => $ye_o ) :
		?>
	<div class="yl-f">
		<div class="lb"><b><?php echo esc_html( $ye_o[0] ); ?></b><span><?php echo esc_html( $ye_o[1] ); ?></span></div>
		<input class="yl-tg" type="checkbox" role="switch" data-yq-opt="<?php echo esc_attr( $ye_k ); ?>"<?php checked( $ye_o[2] ); ?> aria-label="<?php echo esc_attr( $ye_o[0] ); ?>">
	</div>
	<?php endforeach; ?>
	<div class="yl-savebar">
		<span class="note" data-yq-note></span>
		<button type="button" class="yl-btn pri" data-yq-go<?php disabled( $ye_ro ); ?>><?php UI::e_icon( 'import', 16 ); ?><?php esc_html_e( 'Start the import', 'yalla-exams' ); ?></button>
	</div>
</div>

<aside class="yl-tile yl-card yq-report" data-yq-report hidden aria-live="polite">
	<div class="yl-h2"><?php esc_html_e( 'Report', 'yalla-exams' ); ?></div>
	<div class="yq-prog"><div class="yl-meter"><i data-yq-bar></i></div><span data-yq-prog></span></div>
	<div class="yq-sum" data-yq-sum></div>
	<div class="yq-rows" data-yq-rows></div>
	<div class="yq-after" data-yq-after hidden>
		<b><?php esc_html_e( 'Next', 'yalla-exams' ); ?></b>
		<ol>
			<li><?php esc_html_e( 'Open a few exams and results and check them.', 'yalla-exams' ); ?></li>
			<li><?php esc_html_e( 'Put the new exams on your pages: old Quiz Maker shortcodes open the imported exams once Quiz Maker is off.', 'yalla-exams' ); ?></li>
			<li><?php esc_html_e( 'Turn Quiz Maker off in Plugins. Keep it installed until you are sure; its data stays.', 'yalla-exams' ); ?></li>
		</ol>
	</div>
</aside>
</div>
