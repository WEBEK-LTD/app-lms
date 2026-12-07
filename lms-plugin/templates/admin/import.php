<?php
/**
 * Yalla Admin › Import: moves courses, students and their progress from Tutor LMS.
 * The page sends one course at a time, step by step (assets/js/import.js); Import\Tutor
 * does the work.
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Import\Tutor;

defined( 'ABSPATH' ) || exit;

$yi_found   = Tutor::present();
$yi_courses = $yi_found ? Tutor::courses() : array();
$yi_totals  = Tutor::totals( $yi_courses );
$yi_states  = array(
	'draft'   => __( 'Draft', 'yalla-lms' ),
	'pending' => __( 'Pending', 'yalla-lms' ),
	'private' => __( 'Private', 'yalla-lms' ),
	'future'  => __( 'Scheduled', 'yalla-lms' ),
);
?>
<div class="yl-hd">
<div>
	<h1 class="yl-h1"><?php esc_html_e( 'Import courses', 'yalla-lms' ); ?></h1>
	<div class="yl-mut" style="font-size:14px"><?php esc_html_e( 'Move your courses, students and their progress from another course plugin on this site.', 'yalla-lms' ); ?></div>
</div>
</div>

<?php if ( ! yalla_lms()->gate()->can_write() ) : ?>
<div class="yl-alert b" role="alert"><?php UI::e_icon( 'triangle-alert', 17 ); ?><span><?php esc_html_e( 'Your Yallapp plan has ended, so courses can’t be imported until you renew it.', 'yalla-lms' ); ?></span></div>
<?php endif; ?>

<?php if ( ! $yi_found ) : ?>
<div class="yl-tile yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'import', 26 ); ?></span><b><?php esc_html_e( 'No Tutor LMS courses on this site', 'yalla-lms' ); ?></b><?php esc_html_e( 'Install Yalla LMS on the site that has your Tutor LMS courses. Tutor LMS keeps its data in the site’s database even when it is turned off, so the import works either way.', 'yalla-lms' ); ?></div>
	<?php
	return;
endif;
?>

<template data-yi-ic="pencil"><?php UI::e_icon( 'pencil', 15 ); ?></template>
<div class="yi-grid" data-yi>
<div class="yl-tile yl-form">
	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Tutor LMS on this site', 'yalla-lms' ); ?></h2></div>
	<div class="yi-tot">
		<?php
		foreach ( array(
			'courses'     => __( 'Courses', 'yalla-lms' ),
			'lessons'     => __( 'Lessons', 'yalla-lms' ),
			'quizzes'     => __( 'Quizzes', 'yalla-lms' ),
			'assignments' => __( 'Assignments', 'yalla-lms' ),
			'students'    => __( 'Enrolments', 'yalla-lms' ),
		) as $yi_k => $yi_label ) :
			?>
		<div class="yi-n"><b><?php echo esc_html( number_format_i18n( $yi_totals[ $yi_k ] ) ); ?></b><span><?php echo esc_html( $yi_label ); ?></span></div>
		<?php endforeach; ?>
	</div>
	<div class="yi-what">
		<div>
			<div class="yi-wh"><?php UI::e_icon( 'circle-check', 16 ); ?><?php esc_html_e( 'What moves', 'yalla-lms' ); ?></div>
			<ul>
				<li><?php esc_html_e( 'Courses with their description, image, categories, tags, level, price and settings', 'yalla-lms' ); ?></li>
				<li><?php esc_html_e( 'Sections, lessons with their videos and files, and assignments, in the same order', 'yalla-lms' ); ?></li>
				<li><?php esc_html_e( 'Quizzes with their questions and settings, as exams', 'yalla-lms' ); ?></li>
				<li><?php esc_html_e( 'Students: enrolments, finished lessons, quiz scores, assignment answers and finished courses', 'yalla-lms' ); ?></li>
				<li><?php esc_html_e( 'Reviews, Q&A, announcements and co-instructors', 'yalla-lms' ); ?></li>
				<li><?php esc_html_e( 'Old course, lesson and quiz addresses send visitors to the new pages', 'yalla-lms' ); ?></li>
			</ul>
		</div>
		<div>
			<div class="yi-wh"><?php UI::e_icon( 'info', 16 ); ?><?php esc_html_e( 'Good to know', 'yalla-lms' ); ?></div>
			<ul>
				<li><?php esc_html_e( 'Tutor LMS’s data is only read, never changed or deleted.', 'yalla-lms' ); ?></li>
				<li><?php esc_html_e( 'You can run it again: what was moved before is skipped, and new students are added.', 'yalla-lms' ); ?></li>
				<li><?php esc_html_e( 'No email or message is sent to students.', 'yalla-lms' ); ?></li>
				<li><?php esc_html_e( 'Orders and payments stay where they are. Quiz scores move without each answer.', 'yalla-lms' ); ?></li>
				<li><?php esc_html_e( 'Live meetings and question types Yalla LMS doesn’t have are listed in the report.', 'yalla-lms' ); ?></li>
			</ul>
		</div>
	</div>

	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Courses', 'yalla-lms' ); ?><span class="yl-tag" data-yi-chosen>0</span></h2>
		<label class="yi-all"><input type="checkbox" data-yi-all><span><?php esc_html_e( 'All', 'yalla-lms' ); ?></span></label></div>
	<div class="yi-courses" role="group" aria-label="<?php esc_attr_e( 'Courses', 'yalla-lms' ); ?>">
		<?php foreach ( $yi_courses as $c ) : ?>
		<label class="yi-course">
			<input type="checkbox" name="yi_course" value="<?php echo (int) $c['id']; ?>" data-students="<?php echo (int) $c['students']; ?>"<?php checked( ! $c['moved'] ); ?>>
			<span class="t" dir="auto"><?php echo esc_html( '' !== $c['title'] ? $c['title'] : __( '(no title)', 'yalla-lms' ) ); ?></span>
			<span class="m">
				<?php
				/* translators: 1: lessons 2: quizzes 3: enrolments */
				echo esc_html( sprintf( __( 'Lessons: %1$d · Quizzes: %2$d · Enrolments: %3$d', 'yalla-lms' ), $c['lessons'], $c['quizzes'], $c['students'] ) );
				?>
			</span>
			<?php if ( isset( $yi_states[ $c['status'] ] ) ) : ?>
			<span class="yl-tag"><?php echo esc_html( $yi_states[ $c['status'] ] ); ?></span>
			<?php endif; ?>
			<?php if ( $c['moved'] ) : ?>
			<span class="yl-tag ok"><?php esc_html_e( 'Moved', 'yalla-lms' ); ?></span>
			<?php endif; ?>
		</label>
		<?php endforeach; ?>
	</div>

	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Options', 'yalla-lms' ); ?></h2></div>
	<div class="yl-f">
		<div class="lb"><b><?php esc_html_e( 'Students and their progress', 'yalla-lms' ); ?></b><span><?php esc_html_e( 'Enrolments, finished lessons, quiz scores, assignment answers and finished courses. Unpaid enrolments waiting for payment are left out.', 'yalla-lms' ); ?></span></div>
		<input class="yl-tg" type="checkbox" role="switch" data-yi-people checked aria-label="<?php esc_attr_e( 'Students and their progress', 'yalla-lms' ); ?>">
	</div>
	<div class="yl-f">
		<div class="lb"><b><?php esc_html_e( 'Reviews, Q&A and announcements', 'yalla-lms' ); ?></b><span><?php esc_html_e( 'Moved as they are, with their dates. Reviews waiting for approval stay waiting.', 'yalla-lms' ); ?></span></div>
		<input class="yl-tg" type="checkbox" role="switch" data-yi-community checked aria-label="<?php esc_attr_e( 'Reviews, Q&A and announcements', 'yalla-lms' ); ?>">
	</div>
	<div class="yl-savebar">
		<span class="note" data-yi-note></span>
		<button type="button" class="yl-btn pri" data-yi-go<?php disabled( ! yalla_lms()->gate()->can_write() ); ?>><?php UI::e_icon( 'import', 16 ); ?><?php esc_html_e( 'Start the import', 'yalla-lms' ); ?></button>
	</div>
</div>

<aside class="yl-tile yl-card yi-report" data-yi-report hidden aria-live="polite">
	<div class="yl-h2"><?php esc_html_e( 'Report', 'yalla-lms' ); ?></div>
	<div class="yi-prog"><div class="yl-meter"><i data-yi-bar></i></div><span data-yi-prog></span></div>
	<div class="yi-sum" data-yi-sum></div>
	<div class="yi-rows" data-yi-rows></div>
	<div class="yi-after" data-yi-after hidden>
		<b><?php esc_html_e( 'Next', 'yalla-lms' ); ?></b>
		<ol>
			<li><?php esc_html_e( 'Open a few courses and check them, as a student too.', 'yalla-lms' ); ?></li>
			<li><?php esc_html_e( 'Set a price for any course the report asks you to, then publish it.', 'yalla-lms' ); ?></li>
			<li><?php esc_html_e( 'Turn Tutor LMS off in Plugins. Keep it installed until you are sure; its data stays.', 'yalla-lms' ); ?></li>
		</ol>
	</div>
</aside>
</div>
