<?php
/**
 * Summary emails: scheduled emails with the results of a period, to staff
 * addresses and (optionally) to the takers. List, add/edit form, send now.
 *
 * @package YallaExams
 */

use YallaExams\Core\Admin;
use YallaExams\Core\UI;
use YallaExams\Mail\Summary_Emails;
use YallaExams\Results\Filters;
use YallaExams\Results\Question_Reports;
use YallaExams\Results\Results;
use YallaExams\Results\Screens;

defined( 'ABSPATH' ) || exit;

$f     = Filters::read();
$edit  = isset( $_GET['edit'] ) ? sanitize_key( $_GET['edit'] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- read-only.
$list  = Summary_Emails::all();
$write = yalla_exams()->gate()->can_write();
$days  = array(
	0 => __( 'Sunday', 'yalla-exams' ),
	1 => __( 'Monday', 'yalla-exams' ),
	2 => __( 'Tuesday', 'yalla-exams' ),
	3 => __( 'Wednesday', 'yalla-exams' ),
	4 => __( 'Thursday', 'yalla-exams' ),
	5 => __( 'Friday', 'yalla-exams' ),
	6 => __( 'Saturday', 'yalla-exams' ),
);
$freq  = array(
	'daily'   => __( 'Every day', 'yalla-exams' ),
	'weekly'  => __( 'Every week', 'yalla-exams' ),
	'monthly' => __( 'Every month', 'yalla-exams' ),
);
$hour  = function ( $h ) {
	return wp_date( get_option( 'time_format', 'g:i a' ), mktime( (int) $h, 0, 0, 1, 1, 2024 ), new DateTimeZone( 'UTC' ) );
};
$when  = function ( array $s ) use ( $days, $hour ) {
	if ( 'daily' === $s['frequency'] ) {
		/* translators: %s: time */
		return sprintf( __( 'Every day at %s', 'yalla-exams' ), $hour( $s['hour'] ) );
	}
	if ( 'monthly' === $s['frequency'] ) {
		/* translators: 1: day of the month 2: time */
		return sprintf( __( 'Day %1$s of every month at %2$s', 'yalla-exams' ), number_format_i18n( $s['monthday'] ), $hour( $s['hour'] ) );
	}
	/* translators: 1: weekday 2: time */
	return sprintf( __( 'Every %1$s at %2$s', 'yalla-exams' ), $days[ (int) $s['weekday'] ] ?? '', $hour( $s['hour'] ) );
};
?>
<div class="yr-hd">
<div><div class="sub"><?php esc_html_e( 'Reports', 'yalla-exams' ); ?></div><h1 class="yl-h1"><?php esc_html_e( 'Summary emails', 'yalla-exams' ); ?></h1></div>
<div class="yr-acts">
	<?php if ( $write && '' === $edit && $list ) : ?>
	<a class="yl-btn pri" href="<?php echo esc_url( Admin::url( 'exams-summary', array( 'edit' => 'new' ) ) ); ?>"><?php UI::e_icon( 'plus', 16 ); ?><span><?php esc_html_e( 'New summary email', 'yalla-exams' ); ?></span></a>
	<?php endif; ?>
</div>
</div>
<?php
Screens::bar( 'exams-summary', array(), array( 'exams-reports' => array_sum( Question_Reports::open_counts( $f['exams'] ) ) ) );

/* ---------------------------------------------------------------- form */
if ( '' !== $edit && $write ) :
	$s     = 'new' === $edit ? null : Summary_Emails::get( $edit );
	$s     = array_merge( Summary_Emails::defaults(), $s ? $s : array() );
	$exams = Filters::exams( $f );
	?>
<form class="yl-tile yl-card yr-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="padding:22px">
	<input type="hidden" name="action" value="yalla_exams_summary_save">
	<input type="hidden" name="id" value="<?php echo esc_attr( $s['id'] ); ?>">
	<?php wp_nonce_field( 'yalla_exams_summary_save' ); ?>
	<b class="yl-h2"><?php echo '' === $s['id'] ? esc_html__( 'New summary email', 'yalla-exams' ) : esc_html__( 'Edit summary email', 'yalla-exams' ); ?></b>
	<label class="f"><?php esc_html_e( 'Name', 'yalla-exams' ); ?>
		<input class="yl-field" type="text" name="s[name]" maxlength="80" value="<?php echo esc_attr( $s['name'] ); ?>" placeholder="<?php esc_attr_e( 'Weekly summary', 'yalla-exams' ); ?>">
	</label>
	<label class="yr-check"><input type="checkbox" name="s[on]" value="1" <?php checked( ! empty( $s['on'] ) ); ?>><?php esc_html_e( 'Send this summary', 'yalla-exams' ); ?></label>

	<div class="f" style="display:grid;gap:8px"><span style="font-size:13.5px;font-weight:600"><?php esc_html_e( 'How often', 'yalla-exams' ); ?></span>
		<span class="yr-pick" role="radiogroup" aria-label="<?php esc_attr_e( 'How often', 'yalla-exams' ); ?>">
		<?php foreach ( $freq as $k => $l ) : ?>
			<label><input type="radio" name="s[frequency]" value="<?php echo esc_attr( $k ); ?>" data-yr-freq <?php checked( $s['frequency'], $k ); ?>><span><?php echo esc_html( $l ); ?></span></label>
		<?php endforeach; ?>
		</span>
	</div>
	<div class="row2">
		<label class="f" data-yr-show="weekly"><?php esc_html_e( 'Day of the week', 'yalla-exams' ); ?>
			<select class="yl-field" name="s[weekday]">
			<?php foreach ( $days as $k => $l ) : ?>
				<option value="<?php echo (int) $k; ?>" <?php selected( (int) $s['weekday'], $k ); ?>><?php echo esc_html( $l ); ?></option>
			<?php endforeach; ?>
			</select>
		</label>
		<label class="f" data-yr-show="monthly"><?php esc_html_e( 'Day of the month', 'yalla-exams' ); ?>
			<select class="yl-field" name="s[monthday]">
			<?php for ( $i = 1; $i <= 28; $i++ ) : ?>
				<option value="<?php echo (int) $i; ?>" <?php selected( (int) $s['monthday'], $i ); ?>><?php echo esc_html( number_format_i18n( $i ) ); ?></option>
			<?php endfor; ?>
			</select>
		</label>
		<label class="f"><?php esc_html_e( 'Time', 'yalla-exams' ); ?>
			<select class="yl-field" name="s[hour]">
			<?php for ( $i = 0; $i < 24; $i++ ) : ?>
				<option value="<?php echo (int) $i; ?>" <?php selected( (int) $s['hour'], $i ); ?>><?php echo esc_html( $hour( $i ) ); ?></option>
			<?php endfor; ?>
			</select>
			<small><?php esc_html_e( 'Site time. Sent within the hour after this time.', 'yalla-exams' ); ?></small>
		</label>
	</div>

	<div class="f" style="display:grid;gap:8px"><span style="font-size:13.5px;font-weight:600"><?php esc_html_e( 'Exams', 'yalla-exams' ); ?></span>
		<span class="yr-pick" role="radiogroup" aria-label="<?php esc_attr_e( 'Exams', 'yalla-exams' ); ?>">
			<label><input type="radio" name="s[scope]" value="all" data-yr-scope <?php checked( $s['scope'], 'all' ); ?>><span><?php esc_html_e( 'All exams', 'yalla-exams' ); ?></span></label>
			<label><input type="radio" name="s[scope]" value="some" data-yr-scope <?php checked( $s['scope'], 'some' ); ?>><span><?php esc_html_e( 'Chosen exams', 'yalla-exams' ); ?></span></label>
		</span>
	</div>
	<label class="f" data-yr-show-scope="some"><?php esc_html_e( 'Chosen exams', 'yalla-exams' ); ?>
		<select class="yl-field" name="s[exams][]" multiple size="<?php echo (int) min( 8, max( 3, count( $exams ) ) ); ?>" style="height:auto">
		<?php foreach ( $exams as $e ) : ?>
			<option value="<?php echo (int) $e->ID; ?>" <?php selected( in_array( (int) $e->ID, array_map( 'intval', (array) $s['exams'] ), true ) ); ?>><?php echo esc_html( '' !== $e->post_title ? $e->post_title : '#' . $e->ID ); ?></option>
		<?php endforeach; ?>
		</select>
		<small><?php esc_html_e( 'Hold Ctrl (or Cmd) to choose more than one.', 'yalla-exams' ); ?></small>
	</label>
	<div class="f" style="display:grid;gap:8px"><span style="font-size:13.5px;font-weight:600"><?php esc_html_e( 'Emails', 'yalla-exams' ); ?></span>
		<span class="yr-pick" role="radiogroup" aria-label="<?php esc_attr_e( 'Emails', 'yalla-exams' ); ?>">
			<label><input type="radio" name="s[mode]" value="general" <?php checked( $s['mode'], 'general' ); ?>><span><?php esc_html_e( 'One email for all exams', 'yalla-exams' ); ?></span></label>
			<label><input type="radio" name="s[mode]" value="individual" <?php checked( $s['mode'], 'individual' ); ?>><span><?php esc_html_e( 'One email per exam', 'yalla-exams' ); ?></span></label>
		</span>
	</div>
	<label class="f"><?php esc_html_e( 'Send to', 'yalla-exams' ); ?>
		<textarea class="yl-field" name="s[recipients]" rows="2" dir="ltr" placeholder="<?php echo esc_attr( get_option( 'admin_email' ) ); ?>"><?php echo esc_textarea( $s['recipients'] ); ?></textarea>
		<small><?php esc_html_e( 'Email addresses, separated by commas.', 'yalla-exams' ); ?></small>
	</label>
	<label class="yr-check"><input type="checkbox" name="s[takers]" value="1" <?php checked( ! empty( $s['takers'] ) ); ?>><?php esc_html_e( 'Also send each signed-in student their own results of the period', 'yalla-exams' ); ?></label>
	<div style="display:flex;gap:8px;flex-wrap:wrap">
		<button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save', 'yalla-exams' ); ?></button>
		<a class="yl-btn ghost" href="<?php echo esc_url( Admin::url( 'exams-summary' ) ); ?>"><?php esc_html_e( 'Cancel', 'yalla-exams' ); ?></a>
	</div>
</form>
	<?php
	return;
endif;

/* ---------------------------------------------------------------- list */
if ( ! $list ) :
	?>
<div class="yl-tile yl-card yl-empty yl-empty-lg"><span class="yl-empty-ic"><?php UI::e_icon( 'mail', 26 ); ?></span><b><?php esc_html_e( 'No summary emails yet', 'yalla-exams' ); ?></b><?php esc_html_e( 'Get the results of the day, week or month in one email: finished exams, average score and pass rate, exam by exam.', 'yalla-exams' ); ?>
	<?php if ( $write ) : ?>
	<a class="yl-btn pri" style="margin-top:14px" href="<?php echo esc_url( Admin::url( 'exams-summary', array( 'edit' => 'new' ) ) ); ?>"><?php UI::e_icon( 'plus', 16 ); ?><span><?php esc_html_e( 'New summary email', 'yalla-exams' ); ?></span></a>
	<?php endif; ?>
</div>
	<?php
	return;
endif;
$next = wp_next_scheduled( Summary_Emails::HOOK );
?>
<div class="yl-tile yr-list">
<div class="yr-tool"><span class="count"><?php echo esc_html( sprintf( /* translators: %s: number */ _n( '%s summary email', '%s summary emails', count( $list ), 'yalla-exams' ), number_format_i18n( count( $list ) ) ) ); ?></span>
	<?php if ( $next ) : ?>
	<span class="yl-mut" style="font-size:13px"><?php echo esc_html( sprintf( /* translators: %s: time */ __( 'Next check: %s', 'yalla-exams' ), Results::when( gmdate( 'Y-m-d H:i:s', $next ) ) ) ); ?></span>
	<?php endif; ?>
</div>
<div class="yl-tbl-wrap"><table class="yl-tbl">
<thead><tr><th><?php esc_html_e( 'Name', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'When', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Exams', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Send to', 'yalla-exams' ); ?></th><th><?php esc_html_e( 'Last sent', 'yalla-exams' ); ?></th><th><span class="screen-reader-text"><?php esc_html_e( 'Actions', 'yalla-exams' ); ?></span></th></tr></thead>
<tbody>
<?php
foreach ( $list as $s ) :
	$s  = array_merge( Summary_Emails::defaults(), $s );
	$to = array_filter( array_map( 'trim', explode( ',', $s['recipients'] ) ) );
	?>
<tr>
<td><b style="font-weight:600"><?php echo esc_html( $s['name'] ); ?></b> <?php echo $s['on'] ? '' : '<span class="yl-tag">' . esc_html__( 'Off', 'yalla-exams' ) . '</span>'; ?></td>
<td><?php echo esc_html( $when( $s ) ); ?></td>
<td class="yr-wrap">
	<?php
	if ( 'some' === $s['scope'] ) {
		$names = array_filter( array_map( 'get_the_title', array_slice( $s['exams'], 0, 3 ) ) );
		echo esc_html( implode( ', ', $names ) . ( count( $s['exams'] ) > 3 ? ' +' . number_format_i18n( count( $s['exams'] ) - 3 ) : '' ) );
	} else {
		esc_html_e( 'All exams', 'yalla-exams' );
	}
	echo '<div class="yl-mut" style="font-size:12.5px">' . esc_html( 'individual' === $s['mode'] ? __( 'One email per exam', 'yalla-exams' ) : __( 'One email for all exams', 'yalla-exams' ) ) . '</div>';
	?>
</td>
<td class="yr-wrap" dir="auto">
	<?php
	echo esc_html( $to ? implode( ', ', array_slice( $to, 0, 2 ) ) . ( count( $to ) > 2 ? ' +' . number_format_i18n( count( $to ) - 2 ) : '' ) : '—' );
	if ( $s['takers'] ) {
		echo '<div class="yl-mut" style="font-size:12.5px">' . esc_html__( 'and the students', 'yalla-exams' ) . '</div>';
	}
	?>
</td>
<td class="yl-mut yr-num"><?php echo $s['last_sent'] ? esc_html( Results::when( $s['last_sent'] ) ) : '—'; ?></td>
<td class="yl-actions">
	<?php if ( $write ) : ?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="display:inline"><input type="hidden" name="action" value="yalla_exams_summary_send"><input type="hidden" name="id" value="<?php echo esc_attr( $s['id'] ); ?>"><?php wp_nonce_field( 'yalla_exams_summary_send' ); ?><button class="yl-btn ghost" type="submit" data-tip="<?php esc_attr_e( 'Send it to me now', 'yalla-exams' ); ?>" aria-label="<?php esc_attr_e( 'Send it to me now', 'yalla-exams' ); ?>"><?php UI::e_icon( 'mail', 15 ); ?></button></form>
	<a class="yl-btn" href="<?php echo esc_url( Admin::url( 'exams-summary', array( 'edit' => $s['id'] ) ) ); ?>"><?php esc_html_e( 'Edit', 'yalla-exams' ); ?></a>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="display:inline"><input type="hidden" name="action" value="yalla_exams_summary_delete"><input type="hidden" name="id" value="<?php echo esc_attr( $s['id'] ); ?>"><?php wp_nonce_field( 'yalla_exams_summary_delete' ); ?><button class="yl-btn ghost danger" type="submit" data-yr-confirm="<?php esc_attr_e( 'Delete this summary email?', 'yalla-exams' ); ?>" aria-label="<?php esc_attr_e( 'Delete', 'yalla-exams' ); ?>"><?php UI::e_icon( 'trash-2', 15 ); ?></button></form>
	<?php endif; ?>
</td>
</tr>
<?php endforeach; ?>
</tbody></table></div>
</div>
