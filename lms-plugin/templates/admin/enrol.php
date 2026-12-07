<?php
/**
 * Yalla Admin › Students › Enrol students: add many students to courses at once, or
 * remove them. The list is built here and sent in batches by assets/js/bulk-enrol.js
 * (Admin\Bulk_Enrol does the work).
 *
 * @package YallaLMS
 */

use YallaLMS\UI;
use YallaLMS\Admin\Bulk_Enrol;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Auth\Phone;

defined( 'ABSPATH' ) || exit;

$ye_courses = Bulk_Enrol::courses();
$ye_states  = array(
	'draft'   => __( 'Draft', 'yalla-lms' ),
	'pending' => __( 'Pending', 'yalla-lms' ),
	'private' => __( 'Private', 'yalla-lms' ),
	'future'  => __( 'Scheduled', 'yalla-lms' ),
);
// "Add to courses" on a student's page: that student starts in the list.
$ye_first = array();
$ye_uid   = isset( $_GET['user'] ) ? absint( $_GET['user'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification
$ye_u     = $ye_uid ? get_userdata( $ye_uid ) : false;
if ( $ye_u ) {
	$ye_phone = (string) get_user_meta( $ye_u->ID, Phone::META, true );
	$ye_first = array(
		array(
			'id'    => (int) $ye_u->ID,
			'name'  => '' !== trim( $ye_u->display_name ) ? $ye_u->display_name : $ye_u->user_login,
			'email' => is_email( $ye_u->user_email ) ? $ye_u->user_email : '',
			'phone' => '' !== $ye_phone ? Phone::display( $ye_phone ) : '',
		),
	);
}
$ye_course = isset( $_GET['course'] ) ? absint( $_GET['course'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification
?>
<div class="yl-hd">
<div>
	<a class="yl-mut" style="font-size:14px" href="<?php echo esc_url( Yalla_Admin::url( 'students' ) ); ?>">← <?php esc_html_e( 'Students', 'yalla-lms' ); ?></a>
	<h1 class="yl-h1"><?php esc_html_e( 'Enrol students', 'yalla-lms' ); ?></h1>
</div>
</div>

<?php if ( ! yalla_lms()->gate()->can_write() ) : ?>
<div class="yl-alert b" role="alert"><?php UI::e_icon( 'triangle-alert', 17 ); ?><span><?php esc_html_e( 'Your Yallapp plan has ended, so enrolments can’t be changed until you renew it.', 'yalla-lms' ); ?></span></div>
<?php endif; ?>

<template data-ye-ic="x"><?php UI::e_icon( 'x', 13 ); ?></template>
<div class="ye-grid" data-ye data-first="<?php echo esc_attr( (string) wp_json_encode( $ye_first ) ); ?>">
<div class="yl-tile yl-form">
	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'What to do', 'yalla-lms' ); ?></h2></div>
	<div class="yl-f">
		<div class="lb"><b><?php esc_html_e( 'Action', 'yalla-lms' ); ?></b><span data-ye-mode-hint><?php esc_html_e( 'Students get the courses right away, free of charge, whatever the price.', 'yalla-lms' ); ?></span></div>
		<div class="yl-seg" role="radiogroup" aria-label="<?php esc_attr_e( 'Action', 'yalla-lms' ); ?>">
			<label><input type="radio" name="ye_mode" value="enrol" checked><span><?php esc_html_e( 'Enrol', 'yalla-lms' ); ?></span></label>
			<label><input type="radio" name="ye_mode" value="remove"><span><?php esc_html_e( 'Remove', 'yalla-lms' ); ?></span></label>
		</div>
	</div>
	<template data-ye-hint="enrol"><?php esc_html_e( 'Students get the courses right away, free of charge, whatever the price.', 'yalla-lms' ); ?></template>
	<template data-ye-hint="remove"><?php esc_html_e( 'Their access ends. Their progress is kept, so enrolling them again brings it back.', 'yalla-lms' ); ?></template>

	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Courses', 'yalla-lms' ); ?><span class="yl-tag" data-ye-chosen>0</span></h2></div>
	<?php if ( ! $ye_courses ) : ?>
	<div class="yl-empty"><b><?php esc_html_e( 'No courses yet', 'yalla-lms' ); ?></b></div>
	<?php else : ?>
	<input class="yl-field ye-filter" type="search" data-ye-filter placeholder="<?php esc_attr_e( 'Filter courses', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Filter courses', 'yalla-lms' ); ?>">
	<div class="ye-courses" role="group" aria-label="<?php esc_attr_e( 'Courses', 'yalla-lms' ); ?>">
		<?php foreach ( $ye_courses as $c ) : ?>
		<label class="ye-course" data-title="<?php echo esc_attr( mb_strtolower( $c['title'] ) ); ?>">
			<input type="checkbox" name="ye_course" value="<?php echo (int) $c['id']; ?>"<?php checked( $ye_course, $c['id'] ); ?>>
			<span class="t" dir="auto"><?php echo esc_html( '' !== $c['title'] ? $c['title'] : __( '(no title)', 'yalla-lms' ) ); ?></span>
			<?php if ( isset( $ye_states[ $c['status'] ] ) ) : ?>
			<span class="yl-tag"><?php echo esc_html( $ye_states[ $c['status'] ] ); ?></span>
			<?php endif; ?>
		</label>
		<?php endforeach; ?>
	</div>
	<?php endif; ?>

	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Students', 'yalla-lms' ); ?><span class="yl-tag" data-ye-count>0</span></h2>
		<div class="sd"><?php esc_html_e( 'Find students who have accounts, paste a list, or upload a CSV file. You can mix them.', 'yalla-lms' ); ?></div></div>
	<div class="yl-seg ye-tabs" role="tablist">
		<label><input type="radio" name="ye_src" value="find" checked><span><?php esc_html_e( 'Find students', 'yalla-lms' ); ?></span></label>
		<label><input type="radio" name="ye_src" value="paste"><span><?php esc_html_e( 'Paste a list', 'yalla-lms' ); ?></span></label>
		<label><input type="radio" name="ye_src" value="file"><span><?php esc_html_e( 'CSV file', 'yalla-lms' ); ?></span></label>
	</div>
	<div class="ye-src" data-ye-src="find">
		<input class="yl-field" type="search" data-ye-q placeholder="<?php esc_attr_e( 'Name, email or phone', 'yalla-lms' ); ?>" aria-label="<?php esc_attr_e( 'Find students', 'yalla-lms' ); ?>" autocomplete="off">
		<div class="ye-found" data-ye-found aria-live="polite"></div>
	</div>
	<div class="ye-src" data-ye-src="paste" hidden>
		<textarea class="yl-field mono" rows="8" data-ye-paste dir="ltr" aria-label="<?php esc_attr_e( 'Paste a list', 'yalla-lms' ); ?>" placeholder="sara@example.com&#10;+20 101 234 5678&#10;ahmed@example.com, Ahmed Ali"></textarea>
		<p class="ye-help"><?php esc_html_e( 'One student per line: an email or a phone number, and a name after a comma if you like.', 'yalla-lms' ); ?></p>
		<button type="button" class="yl-btn" data-ye-take><?php UI::e_icon( 'plus', 15 ); ?><?php esc_html_e( 'Add to the list', 'yalla-lms' ); ?></button>
	</div>
	<div class="ye-src" data-ye-src="file" hidden>
		<input class="yl-field" type="file" accept=".csv,text/csv,text/plain" data-ye-file aria-label="<?php esc_attr_e( 'CSV file', 'yalla-lms' ); ?>">
		<p class="ye-help"><?php esc_html_e( 'One student per row, with an email or a phone number and, if you like, a name. A first row with column titles is skipped. Save a sheet from Excel or Google Sheets as CSV.', 'yalla-lms' ); ?></p>
		<p class="ye-help" data-ye-file-msg aria-live="polite"></p>
	</div>
	<div class="ye-list" data-ye-list></div>

	<div class="yl-sec"><h2 class="yl-h2"><?php esc_html_e( 'Options', 'yalla-lms' ); ?></h2></div>
	<div class="yl-f" data-ye-create-row>
		<div class="lb"><b><?php esc_html_e( 'Make accounts for new emails', 'yalla-lms' ); ?></b><span><?php esc_html_e( 'An email with no account gets one. The student receives an email with a link to set a password. A phone number alone can’t make an account.', 'yalla-lms' ); ?></span></div>
		<input class="yl-tg" type="checkbox" role="switch" data-ye-create checked aria-label="<?php esc_attr_e( 'Make accounts for new emails', 'yalla-lms' ); ?>">
	</div>
	<div class="yl-f">
		<div class="lb"><b><?php esc_html_e( 'Tell the students', 'yalla-lms' ); ?></b><span><?php esc_html_e( 'The email, WhatsApp message and app notification turned on in Settings › Notifications. Instructors aren’t emailed for each student.', 'yalla-lms' ); ?></span></div>
		<input class="yl-tg" type="checkbox" role="switch" data-ye-notify checked aria-label="<?php esc_attr_e( 'Tell the students', 'yalla-lms' ); ?>">
	</div>
	<div class="yl-savebar">
		<span class="note" data-ye-note></span>
		<button type="button" class="yl-btn pri" data-ye-go<?php disabled( ! yalla_lms()->gate()->can_write() ); ?>><span data-ye-go-label="enrol"><?php esc_html_e( 'Enrol students', 'yalla-lms' ); ?></span><span data-ye-go-label="remove" hidden><?php esc_html_e( 'Remove students', 'yalla-lms' ); ?></span></button>
	</div>
</div>

<aside class="yl-tile yl-card ye-report" data-ye-report hidden aria-live="polite">
	<div class="yl-h2"><?php esc_html_e( 'Report', 'yalla-lms' ); ?></div>
	<div class="ye-prog"><div class="yl-meter"><i data-ye-bar></i></div><span data-ye-prog></span></div>
	<div class="ye-sum" data-ye-sum></div>
	<div class="ye-rows" data-ye-rows></div>
	<button type="button" class="yl-btn" data-ye-csv hidden><?php UI::e_icon( 'download', 15 ); ?><?php esc_html_e( 'Download the report (CSV)', 'yalla-lms' ); ?></button>
</aside>
</div>
